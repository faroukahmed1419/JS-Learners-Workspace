import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { DEFAULT_ROOT } from './arena.mjs';
import { createStudioServer } from '../studio/server.mjs';

async function makeTempWorkspace() {
  const tmpRoot = await fs.mkdtemp(path.join(os.tmpdir(), 'js-studio-test-'));
  await fs.cp(path.join(DEFAULT_ROOT, 'arena'), path.join(tmpRoot, 'arena'), { recursive: true });
  await fs.cp(path.join(DEFAULT_ROOT, 'squad'), path.join(tmpRoot, 'squad'), { recursive: true });
  await fs.cp(path.join(DEFAULT_ROOT, 'guides'), path.join(tmpRoot, 'guides'), { recursive: true });
  return tmpRoot;
}

async function startServer(rootDir, fetchImpl) {
  const server = createStudioServer({ rootDir, fetchImpl });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();
  return { server, baseUrl: `http://127.0.0.1:${port}` };
}

test('Studio serves UI HTML and /api/state with 3 members and 10 challenges', async () => {
  const rootDir = await makeTempWorkspace();
  const { server, baseUrl } = await startServer(rootDir);
  try {
    const htmlRes = await fetch(`${baseUrl}/`);
    assert.strictEqual(htmlRes.status, 200);
    const html = await htmlRes.text();
    assert.match(html, /JS Squad Studio/);

    const stateRes = await fetch(`${baseUrl}/api/state?member=abokamal`);
    assert.strictEqual(stateRes.status, 200);
    const data = await stateRes.json();
    assert.strictEqual(data.ok, true);
    assert.strictEqual(data.member, 'abokamal');
    assert.deepStrictEqual(data.members, ['abokamal', 'basel', 'farouk']);
    assert.strictEqual(data.challenges.length, 10);
    assert.strictEqual(data.gemini.hasKey, false);
  } finally {
    server.close();
    await fs.rm(rootDir, { recursive: true, force: true });
  }
});

test('Studio blocks cross-origin POST and path traversal attempts', async () => {
  const rootDir = await makeTempWorkspace();
  const { server, baseUrl } = await startServer(rootDir);
  try {
    const crossOrigin = await fetch(`${baseUrl}/api/file/save`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Origin: 'https://evil.example.com',
      },
      body: JSON.stringify({ member: 'abokamal', category: 'playground', name: 'x.js', content: '1' }),
    });
    assert.strictEqual(crossOrigin.status, 403);

    const traversal = await fetch(`${baseUrl}/api/file?member=abokamal&category=playground&name=../../.env`);
    assert.strictEqual(traversal.status, 400);
  } finally {
    server.close();
    await fs.rm(rootDir, { recursive: true, force: true });
  }
});

test('Studio playground runs JS, strips GEMINI_API_KEY, and kills infinite loops on timeout', async () => {
  const rootDir = await makeTempWorkspace();
  const { server, baseUrl } = await startServer(rootDir);
  const prevKey = process.env.GEMINI_API_KEY;
  process.env.GEMINI_API_KEY = 'AIzaSECRET_SHOULD_NOT_LEAK';
  try {
    const runRes = await fetch(`${baseUrl}/api/playground/run`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        member: 'abokamal',
        name: 'envcheck.js',
        code: 'console.log("KEY=" + (process.env.GEMINI_API_KEY || "STRIPPED"));',
      }),
    });
    const runData = await runRes.json();
    assert.strictEqual(runData.ok, true);
    assert.match(runData.stdout, /KEY=STRIPPED/);

    const loopRes = await fetch(`${baseUrl}/api/playground/run`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        member: 'abokamal',
        name: 'loop.js',
        code: 'while (true) {}',
        timeoutMs: 250,
      }),
    });
    const loopData = await loopRes.json();
    assert.strictEqual(loopData.ok, false);
    assert.strictEqual(loopData.timedOut, true);
  } finally {
    if (prevKey === undefined) delete process.env.GEMINI_API_KEY;
    else process.env.GEMINI_API_KEY = prevKey;
    server.close();
    await fs.rm(rootDir, { recursive: true, force: true });
  }
});

test('Studio saves Gemini key to .env, masks it in GET, auto-picks Flash model, and proxies Socratic chat', async () => {
  const rootDir = await makeTempWorkspace();
  const fakeFetch = async (url, opts) => {
    assert.strictEqual(opts?.headers?.['x-goog-api-key'], 'AIzaFakeTestKey123456789');
    if (String(url).includes('/models?')) {
      return new Response(
        JSON.stringify({
          models: [
            { name: 'models/gemini-2.5-pro', displayName: 'Pro', supportedGenerationMethods: ['generateContent'] },
            { name: 'models/gemini-2.5-flash', displayName: 'Flash', supportedGenerationMethods: ['generateContent'] },
          ],
        }),
        { status: 200 }
      );
    }
    return new Response(
      JSON.stringify({
        candidates: [{ content: { parts: [{ text: 'فكّر الأول: إيه اللي بيرجع من toFixed(2)؟' }] } }],
      }),
      { status: 200 }
    );
  };

  const { server, baseUrl } = await startServer(rootDir, fakeFetch);
  try {
    const saveRes = await fetch(`${baseUrl}/api/gemini/config`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ apiKey: 'AIzaFakeTestKey123456789', model: 'auto' }),
    });
    const saveData = await saveRes.json();
    assert.strictEqual(saveData.ok, true);
    assert.strictEqual(saveData.model, 'gemini-2.5-flash');
    assert.strictEqual(saveData.keyPreview, 'AIzaFa...6789');

    const cfgRes = await fetch(`${baseUrl}/api/gemini/config`);
    const cfgData = await cfgRes.json();
    assert.strictEqual(cfgData.hasKey, true);
    assert.strictEqual(cfgData.keyPreview, 'AIzaFa...6789');
    assert.strictEqual('apiKey' in cfgData, false, 'Full API key must never be returned to browser');

    const chatRes = await fetch(`${baseUrl}/api/gemini/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        message: 'ليه الاختبار بيقول string مش number؟',
        mode: 'hint',
        context: { member: 'abokamal', fileName: '01-shawarma-bill.js', code: 'return total.toFixed(2);' },
      }),
    });
    const chatData = await chatRes.json();
    assert.strictEqual(chatData.ok, true);
    assert.match(chatData.reply, /toFixed/);

    // Also verify /api/progress persistence
    const p1 = await (await fetch(`${baseUrl}/api/progress?member=abokamal`)).json();
    assert.deepStrictEqual(p1.completedTopics, []);
    assert.deepStrictEqual(p1.passedChallenges, []);

    const pSave = await (
      await fetch(`${baseUrl}/api/progress`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ member: 'abokamal', completedTopics: ['b1', 'b2'], passedQuizzes: { 'stage-1-basics': 3 } }),
      })
    ).json();
    assert.deepStrictEqual(pSave.completedTopics, ['b1', 'b2']);
    assert.strictEqual(pSave.passedQuizzes['stage-1-basics'], 3);

    // Passing arena check auto-persists passedChallenges and shows in /api/squad-progress & /api/arena/peer
    const checkRes = await (
      await fetch(`${baseUrl}/api/arena/check`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          member: 'abokamal',
          challengeId: '01-shawarma-bill',
          code: 'export function splitShawarmaBill(s, t, p) { if (p <= 0 || s < 0 || t < 0) return null; const total = Number((s * (1 + t / 100)).toFixed(2)); return { total, perPerson: Number((total / p).toFixed(2)) }; }',
        }),
      })
    ).json();
    assert.strictEqual(checkRes.ok, true);

    const p2 = await (await fetch(`${baseUrl}/api/progress?member=abokamal`)).json();
    assert.deepStrictEqual(p2.passedChallenges, ['01-shawarma-bill']);

    const squadProg = await (await fetch(`${baseUrl}/api/squad-progress`)).json();
    assert.strictEqual(squadProg.ok, true);
    assert.strictEqual(squadProg.totalChallenges, 10);
    const ahmedRow = squadProg.squad.find((s) => s.member === 'abokamal');
    assert.strictEqual(ahmedRow.completedTopicsCount, 2);
    assert.deepStrictEqual(ahmedRow.passedChallenges, ['01-shawarma-bill']);

    const peerRes = await (await fetch(`${baseUrl}/api/arena/peer?member=abokamal&challengeId=01-shawarma-bill`)).json();
    assert.strictEqual(peerRes.ok, true);
    assert.strictEqual(peerRes.exists, true);
    assert.match(peerRes.content, /splitShawarmaBill/);

    // Guides allowlist + traversal rejection
    const guidesList = await (await fetch(`${baseUrl}/api/guides`)).json();
    assert.strictEqual(guidesList.guides.length, 4);
    const guideOk = await (await fetch(`${baseUrl}/api/guide?name=js-under-the-hood`)).json();
    assert.strictEqual(guideOk.ok, true);
    assert.match(guideOk.content, /Event Loop/);
    const guideBad = await fetch(`${baseUrl}/api/guide?name=../.env`);
    assert.strictEqual(guideBad.status, 400);

    // Scoped file delete works in playground/notes and rejects challenges/
    await fetch(`${baseUrl}/api/file/save`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ member: 'abokamal', category: 'playground', name: 'temp.js', content: 'console.log(1);' }),
    });
    const delOk = await (
      await fetch(`${baseUrl}/api/file/delete`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ member: 'abokamal', category: 'playground', name: 'temp.js' }),
      })
    ).json();
    assert.strictEqual(delOk.ok, true);

    const delBlocked = await fetch(`${baseUrl}/api/file/delete`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ member: 'abokamal', category: 'challenges', name: '01-shawarma-bill.js' }),
    });
    assert.strictEqual(delBlocked.status, 400);
  } finally {
    server.close();
    await fs.rm(rootDir, { recursive: true, force: true });
  }
});
