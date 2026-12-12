import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
export const DEFAULT_ROOT = path.resolve(__dirname, '..');

function isSafeSegment(name) {
  return typeof name === 'string' && /^[a-z0-9][a-z0-9-_]*$/i.test(name);
}

async function exists(targetPath) {
  try {
    await fs.access(targetPath);
    return true;
  } catch {
    return false;
  }
}

export async function discoverMembers(rootDir = DEFAULT_ROOT) {
  const squadDir = path.join(rootDir, 'squad');
  if (!(await exists(squadDir))) return [];
  const entries = await fs.readdir(squadDir, { withFileTypes: true });
  return entries
    .filter((e) => e.isDirectory() && isSafeSegment(e.name))
    .map((e) => e.name)
    .sort();
}

export async function resolveMember(rootDir, memberInput) {
  if (!memberInput || !isSafeSegment(memberInput)) {
    const valid = await discoverMembers(rootDir);
    throw new Error(`Unknown member "${memberInput ?? ''}". Valid members: ${valid.join(', ')}`);
  }
  const members = await discoverMembers(rootDir);
  const found = members.find((m) => m.toLowerCase() === memberInput.toLowerCase());
  if (!found) {
    throw new Error(`Unknown member "${memberInput}". Valid members: ${members.join(', ')}`);
  }
  return found;
}

export async function discoverChallenges(rootDir = DEFAULT_ROOT) {
  const arenaDir = path.join(rootDir, 'arena');
  if (!(await exists(arenaDir))) return [];
  const levels = (await fs.readdir(arenaDir, { withFileTypes: true }))
    .filter((e) => e.isDirectory() && e.name.startsWith('level-'))
    .map((e) => e.name)
    .sort();

  const challenges = [];
  for (const levelDir of levels) {
    const levelPath = path.join(arenaDir, levelDir);
    const items = (await fs.readdir(levelPath, { withFileTypes: true }))
      .filter((e) => e.isDirectory())
      .map((e) => e.name)
      .sort();

    for (const id of items) {
      const dir = path.join(levelPath, id);
      const testPath = path.join(dir, 'check.test.js');
      const starterPath = path.join(dir, 'starter.js');
      const readmePath = path.join(dir, 'README.md');
      if (!(await exists(testPath)) || !(await exists(starterPath))) continue;

      const testMod = await import(pathToFileURL(testPath).href);
      challenges.push({
        id,
        levelDir,
        dir,
        starterPath,
        testPath,
        readmePath,
        meta: testMod.meta,
        casesCount: Array.isArray(testMod.cases) ? testMod.cases.length : 0,
      });
    }
  }
  return challenges;
}

export async function resolveChallenge(rootDir, query) {
  const challenges = await discoverChallenges(rootDir);
  if (!query || typeof query !== 'string') {
    throw new Error(`Missing challenge id. Try one of: ${challenges.map((c) => c.id).join(', ')}`);
  }
  const q = query.trim().toLowerCase();
  const exact = challenges.find((c) => c.id.toLowerCase() === q);
  if (exact) return exact;

  const prefix = challenges.filter((c) => c.id.toLowerCase().startsWith(q));
  if (prefix.length === 1) return prefix[0];

  const partial = challenges.filter((c) => c.id.toLowerCase().includes(q));
  if (partial.length === 1) return partial[0];

  if (prefix.length > 1 || partial.length > 1) {
    const matches = (prefix.length > 1 ? prefix : partial).map((c) => c.id).join(', ');
    throw new Error(`Challenge "${query}" matched multiple items: ${matches}. Be slightly more specific.`);
  }
  throw new Error(`Challenge "${query}" not found. Available: ${challenges.map((c) => c.id).join(', ')}`);
}

export function getMemberSolutionPath(rootDir, member, challengeId) {
  return path.join(rootDir, 'squad', member, 'challenges', `${challengeId}.js`);
}

export async function grabChallenge(rootDir, memberInput, challengeQuery, { force = false } = {}) {
  const member = await resolveMember(rootDir, memberInput);
  const challenge = await resolveChallenge(rootDir, challengeQuery);
  const destDir = path.join(rootDir, 'squad', member, 'challenges');
  await fs.mkdir(destDir, { recursive: true });
  const destPath = getMemberSolutionPath(rootDir, member, challenge.id);

  if ((await exists(destPath)) && !force) {
    return {
      created: false,
      alreadyExists: true,
      member,
      challengeId: challenge.id,
      destPath,
      message: `Solution already exists at squad/${member}/challenges/${challenge.id}.js (pass --force to reset it).`,
    };
  }

  const starterCode = await fs.readFile(challenge.starterPath, 'utf8');
  await fs.writeFile(destPath, starterCode, 'utf8');
  return {
    created: true,
    alreadyExists: false,
    member,
    challengeId: challenge.id,
    destPath,
    message: `Copied ${challenge.id} starter to squad/${member}/challenges/${challenge.id}.js`,
  };
}

async function runWithTimeout(fn, timeoutMs) {
  let timer;
  try {
    return await Promise.race([
      Promise.resolve().then(fn),
      new Promise((_, reject) => {
        timer = setTimeout(() => {
          reject(new Error(`Timed out after ${timeoutMs}ms (check for an unresolved Promise or infinite loop!).`));
        }, timeoutMs);
      }),
    ]);
  } finally {
    clearTimeout(timer);
  }
}

export async function checkSolutionFile(solutionPath, challenge, { timeoutMs = 3000 } = {}) {
  const testMod = await import(pathToFileURL(challenge.testPath).href);
  const { meta, cases } = testMod;

  if (!(await exists(solutionPath))) {
    return {
      ok: false,
      challengeId: challenge.id,
      passed: 0,
      total: cases.length,
      error: `File not found: ${path.basename(solutionPath)}. Grab the challenge first!`,
      results: [],
    };
  }

  let userMod;
  try {
    const bust = `?t=${Date.now()}-${Math.random().toString(36).slice(2)}`;
    userMod = await import(pathToFileURL(solutionPath).href + bust);
  } catch (err) {
    return {
      ok: false,
      challengeId: challenge.id,
      passed: 0,
      total: cases.length,
      error: `JS could not load your file (${err.name}: ${err.message}). Check syntax, brackets, or typos!`,
      results: [],
    };
  }

  const missingExports = (meta.exports || []).filter((fnName) => typeof userMod[fnName] !== 'function');
  if (missingExports.length > 0) {
    return {
      ok: false,
      challengeId: challenge.id,
      passed: 0,
      total: cases.length,
      error: `Missing exported function(s): ${missingExports.join(', ')}. Keep the "export function ..." name intact!`,
      results: [],
    };
  }

  const results = [];
  let passed = 0;

  for (const testCase of cases) {
    try {
      await runWithTimeout(() => testCase.run(userMod, assert), timeoutMs);
      passed++;
      results.push({ name: testCase.name, passed: true });
    } catch (err) {
      results.push({
        name: testCase.name,
        passed: false,
        message: err?.message || String(err),
        hint: testCase.hint || '',
      });
    }
  }

  return {
    ok: passed === cases.length,
    challengeId: challenge.id,
    passed,
    total: cases.length,
    error: null,
    results,
  };
}

export async function checkMemberChallenge(rootDir, memberInput, challengeQuery, options = {}) {
  const member = await resolveMember(rootDir, memberInput);
  const challenge = await resolveChallenge(rootDir, challengeQuery);
  const solutionPath = getMemberSolutionPath(rootDir, member, challenge.id);
  const report = await checkSolutionFile(solutionPath, challenge, options);
  return { member, ...report };
}

export async function getSquadStatus(rootDir = DEFAULT_ROOT) {
  const members = await discoverMembers(rootDir);
  const challenges = await discoverChallenges(rootDir);

  const matrix = [];
  for (const ch of challenges) {
    const perMember = {};
    for (const m of members) {
      const file = getMemberSolutionPath(rootDir, m, ch.id);
      perMember[m] = (await exists(file)) ? 'started' : 'not_started';
    }
    matrix.push({
      id: ch.id,
      level: ch.meta.level,
      title: ch.meta.title,
      titleAr: ch.meta.titleAr,
      summaryAr: ch.meta.summaryAr,
      exports: ch.meta.exports,
      hints: ch.meta.hints || [],
      casesCount: ch.casesCount,
      members: perMember,
    });
  }
  return { members, challenges: matrix };
}

export async function runDoctor(rootDir = DEFAULT_ROOT) {
  const nodeMajor = Number(process.versions.node.split('.')[0]);
  const members = await discoverMembers(rootDir);
  const challenges = await discoverChallenges(rootDir);
  const hasDayZero = await exists(path.join(rootDir, 'Practices', 'main.js'));
  const ok = nodeMajor >= 18 && members.length > 0 && challenges.length > 0;
  return {
    ok,
    nodeVersion: process.versions.node,
    members,
    challengesCount: challenges.length,
    hasDayZero,
  };
}

function printUsage() {
  console.log(`
JS Learners Arena CLI
---------------------
  npm run studio                  Launch JS Squad Studio in your browser
  npm run arena                   List all challenges & squad status
  npm run grab <member> <id>      Copy starter to squad/<member>/challenges/<id>.js
  npm run check <member> <id>     Run tests on your solution
  npm run doctor                  Verify Node.js and workspace health
`);
}

export async function runCli(argv = process.argv.slice(2), rootDir = DEFAULT_ROOT) {
  const flags = new Set(argv.filter((a) => a.startsWith('--')));
  const args = argv.filter((a) => !a.startsWith('--'));
  const cmd = args[0] || 'list';

  try {
    if (cmd === 'doctor') {
      const info = await runDoctor(rootDir);
      console.log(`Node.js:    v${info.nodeVersion} ${info.ok ? '[OK]' : '[NEEDS >= 18]'}`);
      console.log(`Squad:      ${info.members.join(', ')} (${info.members.length})`);
      console.log(`Challenges: ${info.challengesCount} ready in arena/`);
      console.log(`Day-0 Relic: Practices/main.js ${info.hasDayZero ? '[INTACT]' : '[MISSING]'}`);
      return info.ok ? 0 : 1;
    }

    if (cmd === 'list') {
      const { members, challenges } = await getSquadStatus(rootDir);
      console.log(`\nJS Learners Arena — ${challenges.length} Progressive Challenges\n`);
      for (const ch of challenges) {
        const badges = members
          .map((m) => `${m}:${ch.members[m] === 'started' ? '[GRABBED]' : '[ ]'}`)
          .join('  ');
        console.log(`  ${ch.id.padEnd(20)} | ${ch.level.padEnd(24)} | ${badges}`);
      }
      console.log('\nNext: npm run grab <member> 01   |   npm run check <member> 01   |   npm run studio\n');
      return 0;
    }

    if (cmd === 'grab') {
      const [, member, query] = args;
      if (!member || !query) {
        printUsage();
        return 1;
      }
      const res = await grabChallenge(rootDir, member, query, { force: flags.has('--force') });
      console.log(res.alreadyExists ? `[PROTECTED] ${res.message}` : `[READY] ${res.message}`);
      return res.alreadyExists ? 1 : 0;
    }

    if (cmd === 'check') {
      const [, member, query] = args;
      if (!member || !query) {
        printUsage();
        return 1;
      }
      const res = await checkMemberChallenge(rootDir, member, query);
      console.log(`\nChecking ${res.challengeId} for ${res.member}...`);
      if (res.error) {
        console.log(`  [ERROR] ${res.error}\n`);
        return 1;
      }
      for (const item of res.results) {
        if (item.passed) {
          console.log(`  [PASS] ${item.name}`);
        } else {
          console.log(`  [FAIL] ${item.name}`);
          console.log(`         Reason: ${item.message}`);
          if (item.hint) console.log(`         Hint:   ${item.hint}`);
        }
      }
      console.log(
        res.ok
          ? `\nAll ${res.total}/${res.total} tests passed! Clean work, ${res.member}!\n`
          : `\nScore: ${res.passed}/${res.total}. Keep tinkering — every error is a free clue!\n`
      );
      return res.ok ? 0 : 1;
    }

    printUsage();
    return 1;
  } catch (err) {
    console.error(`[ERROR] ${err.message}`);
    return 1;
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  const code = await runCli(process.argv.slice(2));
  process.exitCode = code;
}
