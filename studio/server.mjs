import { execFile } from 'node:child_process';
import fs from 'node:fs/promises';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import {
  DEFAULT_ROOT,
  checkMemberChallenge,
  discoverChallenges,
  discoverMembers,
  getMemberSolutionPath,
  getSquadStatus,
  grabChallenge,
  resolveMember,
} from '../scripts/arena.mjs';
import { askGeminiMentor, getGeminiConfig, saveAndVerifyGeminiKey } from './gemini.mjs';
import { getGitStatus, pullUpdates, syncMemberFolder } from './git.mjs';

const execFileAsync = promisify(execFile);
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PUBLIC_DIR = path.join(__dirname, 'public');

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
};

const ALLOWED_CATEGORIES = {
  playground: '.js',
  notes: '.md',
  challenges: '.js',
};

function sendJson(res, status, data) {
  const body = JSON.stringify(data);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
  });
  res.end(body);
}

async function readJsonBody(req, maxBytes = 512 * 1024) {
  let total = 0;
  const chunks = [];
  for await (const chunk of req) {
    total += chunk.length;
    if (total > maxBytes) {
      throw new Error('Request body too large.');
    }
    chunks.push(chunk);
  }
  const raw = Buffer.concat(chunks).toString('utf8');
  return raw ? JSON.parse(raw) : {};
}

function isAllowedOrigin(req) {
  const origin = req.headers.origin;
  if (!origin) return true;
  try {
    const parsed = new URL(origin);
    return parsed.hostname === '127.0.0.1' || parsed.hostname === 'localhost';
  } catch {
    return false;
  }
}

export async function resolveScopedFile(rootDir, memberInput, category, fileName) {
  const member = await resolveMember(rootDir, memberInput);
  const expectedExt = ALLOWED_CATEGORIES[category];
  if (!expectedExt) {
    throw new Error(`Invalid category "${category}".`);
  }
  if (typeof fileName !== 'string' || !/^[a-z0-9][a-z0-9._-]{0,60}$/i.test(fileName)) {
    throw new Error('Invalid file name. Use letters, numbers, dashes, or underscores.');
  }
  const normalizedName = fileName.endsWith(expectedExt) ? fileName : `${fileName}${expectedExt}`;
  const baseDir = path.resolve(rootDir, 'squad', member, category);
  const target = path.resolve(baseDir, normalizedName);
  if (!target.startsWith(baseDir + path.sep)) {
    throw new Error('Path traversal blocked.');
  }
  return { member, category, fileName: normalizedName, baseDir, absPath: target };
}

async function listCategoryFiles(rootDir, member, category) {
  const ext = ALLOWED_CATEGORIES[category];
  const dir = path.join(rootDir, 'squad', member, category);
  try {
    const entries = await fs.readdir(dir, { withFileTypes: true });
    return entries
      .filter((e) => e.isFile() && e.name.endsWith(ext))
      .map((e) => e.name)
      .sort();
  } catch {
    return [];
  }
}

export async function runPlaygroundFile(rootDir, absFile, { timeoutMs = 3000 } = {}) {
  const cleanEnv = { ...process.env };
  delete cleanEnv.GEMINI_API_KEY;
  delete cleanEnv.GEMINI_MODEL;

  const startedAt = Date.now();
  try {
    const { stdout, stderr } = await execFileAsync(process.execPath, [absFile], {
      cwd: rootDir,
      timeout: timeoutMs,
      maxBuffer: 256 * 1024,
      env: cleanEnv,
    });
    return {
      ok: true,
      durationMs: Date.now() - startedAt,
      stdout,
      stderr,
      timedOut: false,
    };
  } catch (err) {
    const timedOut = Boolean(err.killed && err.signal === 'SIGTERM');
    return {
      ok: false,
      durationMs: Date.now() - startedAt,
      stdout: err.stdout || '',
      stderr: timedOut
        ? `Execution stopped after ${timeoutMs}ms (check for an infinite loop like while(true)!).`
        : err.stderr || err.message || 'Execution failed.',
      timedOut,
    };
  }
}

export function createStudioServer({ rootDir = DEFAULT_ROOT, fetchImpl = fetch } = {}) {
  return http.createServer(async (req, res) => {
    try {
      const url = new URL(req.url || '/', 'http://127.0.0.1');
      const pathname = url.pathname;

      if (req.method === 'POST' && !isAllowedOrigin(req)) {
        return sendJson(res, 403, { ok: false, error: 'Cross-origin POST requests are blocked.' });
      }

      if (pathname === '/api/state' && req.method === 'GET') {
        const members = await discoverMembers(rootDir);
        const requestedMember = url.searchParams.get('member') || members[0] || 'abokamal';
        const member = members.includes(requestedMember) ? requestedMember : members[0];
        const status = await getSquadStatus(rootDir);
        const rawChallenges = await discoverChallenges(rootDir);

        const challenges = await Promise.all(
          status.challenges.map(async (item) => {
            const raw = rawChallenges.find((c) => c.id === item.id);
            const readme = raw ? await fs.readFile(raw.readmePath, 'utf8').catch(() => '') : '';
            const solutionPath = getMemberSolutionPath(rootDir, member, item.id);
            let grabbed = false;
            try {
              await fs.access(solutionPath);
              grabbed = true;
            } catch {
              grabbed = false;
            }
            return { ...item, readme, grabbed };
          })
        );

        const [playgroundFiles, noteFiles, git, gemini] = await Promise.all([
          listCategoryFiles(rootDir, member, 'playground'),
          listCategoryFiles(rootDir, member, 'notes'),
          getGitStatus(rootDir, member),
          getGeminiConfig(rootDir),
        ]);

        return sendJson(res, 200, {
          ok: true,
          member,
          members,
          challenges,
          files: {
            playground: playgroundFiles,
            notes: noteFiles,
          },
          git,
          gemini,
        });
      }

      if (pathname === '/api/file' && req.method === 'GET') {
        const member = url.searchParams.get('member');
        const category = url.searchParams.get('category');
        const name = url.searchParams.get('name');
        const scoped = await resolveScopedFile(rootDir, member, category, name);
        const content = await fs.readFile(scoped.absPath, 'utf8');
        return sendJson(res, 200, { ok: true, ...scoped, content });
      }

      if (pathname === '/api/file/save' && req.method === 'POST') {
        const body = await readJsonBody(req);
        const scoped = await resolveScopedFile(rootDir, body.member, body.category, body.name);
        await fs.mkdir(scoped.baseDir, { recursive: true });
        await fs.writeFile(scoped.absPath, String(body.content ?? ''), 'utf8');
        return sendJson(res, 200, { ok: true, fileName: scoped.fileName, savedAt: new Date().toISOString() });
      }

      if (pathname === '/api/arena/grab' && req.method === 'POST') {
        const body = await readJsonBody(req);
        const grabbed = await grabChallenge(rootDir, body.member, body.challengeId, {
          force: Boolean(body.force),
        });
        const content = await fs.readFile(grabbed.destPath, 'utf8');
        return sendJson(res, 200, { ok: true, ...grabbed, content });
      }

      if (pathname === '/api/arena/check' && req.method === 'POST') {
        const body = await readJsonBody(req);
        const member = await resolveMember(rootDir, body.member);
        if (typeof body.code === 'string') {
          const scoped = await resolveScopedFile(rootDir, member, 'challenges', `${body.challengeId}.js`);
          await fs.mkdir(scoped.baseDir, { recursive: true });
          await fs.writeFile(scoped.absPath, body.code, 'utf8');
        }
        const report = await checkMemberChallenge(rootDir, member, body.challengeId);
        return sendJson(res, 200, report);
      }

      if (pathname === '/api/playground/run' && req.method === 'POST') {
        const body = await readJsonBody(req);
        const scoped = await resolveScopedFile(rootDir, body.member, 'playground', body.name);
        if (typeof body.code === 'string') {
          await fs.mkdir(scoped.baseDir, { recursive: true });
          await fs.writeFile(scoped.absPath, body.code, 'utf8');
        }
        const result = await runPlaygroundFile(rootDir, scoped.absPath, {
          timeoutMs: Number(body.timeoutMs) > 0 && Number(body.timeoutMs) <= 5000 ? Number(body.timeoutMs) : 3000,
        });
        return sendJson(res, 200, result);
      }

      if (pathname === '/api/git/status' && req.method === 'GET') {
        const member = url.searchParams.get('member') || 'abokamal';
        return sendJson(res, 200, await getGitStatus(rootDir, member));
      }

      if (pathname === '/api/git/pull' && req.method === 'POST') {
        return sendJson(res, 200, await pullUpdates(rootDir));
      }

      if (pathname === '/api/git/sync' && req.method === 'POST') {
        const body = await readJsonBody(req);
        const member = await resolveMember(rootDir, body.member);
        const result = await syncMemberFolder(rootDir, member, body.message);
        return sendJson(res, 200, result);
      }

      if (pathname === '/api/gemini/config' && req.method === 'GET') {
        return sendJson(res, 200, { ok: true, ...(await getGeminiConfig(rootDir)) });
      }

      if (pathname === '/api/gemini/config' && req.method === 'POST') {
        const body = await readJsonBody(req);
        const saved = await saveAndVerifyGeminiKey(rootDir, body, fetchImpl);
        return sendJson(res, 200, saved);
      }

      if (pathname === '/api/gemini/chat' && req.method === 'POST') {
        const body = await readJsonBody(req);
        const result = await askGeminiMentor(rootDir, body, fetchImpl);
        return sendJson(res, 200, result);
      }

      if (pathname === '/api/progress' && req.method === 'GET') {
        const member = await resolveMember(rootDir, url.searchParams.get('member') || 'abokamal');
        const progressPath = path.join(rootDir, 'squad', member, 'progress.json');
        try {
          const raw = await fs.readFile(progressPath, 'utf8');
          const parsed = JSON.parse(raw);
          return sendJson(res, 200, {
            ok: true,
            completedTopics: Array.isArray(parsed.completedTopics) ? parsed.completedTopics : [],
            passedQuizzes: parsed.passedQuizzes && typeof parsed.passedQuizzes === 'object' ? parsed.passedQuizzes : {},
          });
        } catch {
          return sendJson(res, 200, { ok: true, completedTopics: [], passedQuizzes: {} });
        }
      }

      if (pathname === '/api/progress' && req.method === 'POST') {
        const body = await readJsonBody(req);
        const member = await resolveMember(rootDir, body.member);
        const completedTopics = Array.isArray(body.completedTopics)
          ? [...new Set(body.completedTopics.filter((t) => typeof t === 'string' && t.length <= 80))]
          : [];
        const passedQuizzes = {};
        if (body.passedQuizzes && typeof body.passedQuizzes === 'object') {
          for (const [k, v] of Object.entries(body.passedQuizzes)) {
            if (typeof k === 'string' && k.length <= 60 && typeof v === 'number') {
              passedQuizzes[k] = v;
            }
          }
        }
        const progressPath = path.join(rootDir, 'squad', member, 'progress.json');
        await fs.writeFile(progressPath, JSON.stringify({ completedTopics, passedQuizzes }, null, 2) + '\n', 'utf8');
        return sendJson(res, 200, { ok: true, completedTopics, passedQuizzes });
      }

      // Static frontend files
      const safeAsset = pathname === '/' ? '/index.html' : pathname;
      const assetPath = path.resolve(PUBLIC_DIR, `.${safeAsset}`);
      if (!assetPath.startsWith(PUBLIC_DIR + path.sep)) {
        return sendJson(res, 403, { ok: false, error: 'Forbidden' });
      }

      try {
        const content = await fs.readFile(assetPath);
        const ext = path.extname(assetPath);
        res.writeHead(200, { 'Content-Type': MIME_TYPES[ext] || 'application/octet-stream' });
        res.end(content);
      } catch {
        sendJson(res, 404, { ok: false, error: 'Not found' });
      }
    } catch (err) {
      sendJson(res, 400, { ok: false, error: err?.message || 'Unexpected error' });
    }
  });
}

function openBrowser(targetUrl) {
  if (process.platform === 'win32') {
    execFile('cmd', ['/c', 'start', '', targetUrl], () => {});
  } else if (process.platform === 'darwin') {
    execFile('open', [targetUrl], () => {});
  } else {
    execFile('xdg-open', [targetUrl], () => {});
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  const port = Number(process.env.PORT) || 3333;
  const server = createStudioServer({ rootDir: DEFAULT_ROOT });
  server.listen(port, '127.0.0.1', () => {
    const url = `http://127.0.0.1:${port}`;
    console.log(`\nJS Squad Studio is live at ${url}`);
    console.log('Press Ctrl+C to stop the server.\n');
    if (process.argv.includes('--open')) {
      openBrowser(url);
    }
  });
}
