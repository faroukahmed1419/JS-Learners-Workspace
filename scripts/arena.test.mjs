import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import {
  DEFAULT_ROOT,
  checkMemberChallenge,
  checkSolutionFile,
  discoverChallenges,
  discoverMembers,
  grabChallenge,
  runDoctor,
} from './arena.mjs';

const REFERENCE_SOLUTIONS = {
  '01-shawarma-bill': `
export function splitShawarmaBill(subtotal, tipPercent, peopleCount) {
  if (peopleCount <= 0 || subtotal < 0 || tipPercent < 0) return null;
  const total = Number((subtotal * (1 + tipPercent / 100)).toFixed(2));
  const perPerson = Number((total / peopleCount).toFixed(2));
  return { total, perPerson };
}
`,
  '02-cafe-bouncer': `
export function checkCafeEntry(visitor) {
  if (!visitor || typeof visitor.name !== 'string' || visitor.name.trim().length === 0) return 'INVALID';
  if (typeof visitor.age !== 'number' || visitor.age < 16) return 'DENIED_AGE';
  if (visitor.isMember === true) return 'VIP';
  if (visitor.hasLaptop === true) return 'ALLOWED';
  return 'DENIED_LAPTOP';
}
`,
  '03-tea-countdown': `
export function buildStudySprint(rounds) {
  const out = [];
  for (let i = 1; i <= rounds; i++) {
    if (i % 15 === 0) out.push('SHAI_BREAK');
    else if (i % 3 === 0) out.push('STRETCH');
    else if (i % 5 === 0) out.push('WATER');
    else out.push(i);
  }
  return out;
}
`,
  '04-playlist-dj': `
export function getFocusTracks(songs) {
  return songs.filter((s) => s.mood === 'focus' && s.minutes >= 2).map((s) => s.title);
}
export function getTotalMinutes(songs) {
  return songs.reduce((sum, s) => sum + s.minutes, 0);
}
`,
  '05-bug-detective': `
export function applyDiscount(order, discountPercent) {
  const baseTotal = order.price * order.quantity;
  if (order.couponUsed === true) {
    return { ...order, finalPrice: Number(baseTotal.toFixed(2)) };
  }
  const pct = Math.min(100, Math.max(0, discountPercent));
  const finalPrice = Number((baseTotal * (1 - pct / 100)).toFixed(2));
  return { ...order, couponUsed: true, finalPrice };
}
`,
  '06-secret-stash': `
export function createStash(initialBalance = 0) {
  let current = initialBalance;
  return {
    balance: () => current,
    deposit(amount) {
      if (amount > 0) current += amount;
      return current;
    },
    withdraw(amount) {
      if (amount > 0 && amount <= current) {
        current -= amount;
        return { ok: true, balance: current };
      }
      return { ok: false, balance: current };
    },
  };
}
`,
  '07-talabat-tracker': `
export async function trackOrder(orderId, fetchStatus) {
  for (let attempt = 1; attempt <= 2; attempt++) {
    try {
      const { status, etaMinutes } = await fetchStatus(orderId);
      return { ok: true, orderId, status, etaMinutes };
    } catch (err) {
      if (attempt === 2) {
        return { ok: false, orderId, error: err.message };
      }
    }
  }
}
`,
  '08-error-decoder': `
export function parseUserAge(rawInput) {
  if (rawInput === null || rawInput === undefined || typeof rawInput === 'boolean') {
    throw new Error('INVALID_FORMAT');
  }
  const normalized = typeof rawInput === 'string' ? rawInput.trim() : rawInput;
  if (normalized === '' || typeof normalized === 'object') {
    throw new Error('INVALID_FORMAT');
  }
  const age = Number(normalized);
  if (!Number.isInteger(age)) {
    throw new Error('INVALID_FORMAT');
  }
  if (age < 13 || age > 120) {
    throw new Error('OUT_OF_RANGE');
  }
  return age;
}
`,
  '09-mini-router': `
export function parseQueryParams(urlOrQuery) {
  if (typeof urlOrQuery !== 'string' || !urlOrQuery.trim()) return {};
  const withoutHash = urlOrQuery.split('#')[0];
  if (/^https?:\\/\\//i.test(withoutHash) && !withoutHash.includes('?')) return {};
  const qIndex = withoutHash.indexOf('?');
  const query = qIndex !== -1 ? withoutHash.slice(qIndex + 1) : withoutHash;
  if (!query) return {};
  return Object.fromEntries(new URLSearchParams(query).entries());
}
`,
  '10-study-analytics': `
export function summarizeSquadStudy(sessions) {
  const byMember = {};
  let totalMinutes = 0;
  for (const s of sessions) {
    if (!s || typeof s.minutes !== 'number' || s.minutes <= 0) continue;
    totalMinutes += s.minutes;
    byMember[s.member] = (byMember[s.member] || 0) + s.minutes;
  }
  const entries = Object.entries(byMember).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
  const topMember = entries.length > 0 ? entries[0][0] : null;
  return { totalMinutes, byMember, topMember };
}
`,
};

test('doctor and discovery find all 3 squad members and 10 challenges', async () => {
  const doctor = await runDoctor(DEFAULT_ROOT);
  assert.strictEqual(doctor.ok, true);
  assert.strictEqual(doctor.hasDayZero, true);
  assert.deepStrictEqual(await discoverMembers(DEFAULT_ROOT), ['abokamal', 'basel', 'farouk']);
  const challenges = await discoverChallenges(DEFAULT_ROOT);
  assert.strictEqual(challenges.length, 10);
});

test('all 10 starter files fail gracefully without crashing', async () => {
  const challenges = await discoverChallenges(DEFAULT_ROOT);
  for (const ch of challenges) {
    const result = await checkSolutionFile(ch.starterPath, ch);
    assert.strictEqual(result.ok, false, `Starter for ${ch.id} should not pass!`);
    assert.strictEqual(result.error, null, `Starter for ${ch.id} should load cleanly without syntax error`);
    assert.ok(result.total > 0);
  }
});

test('all 10 reference solutions pass 100%', async () => {
  const tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), 'js-arena-ref-'));
  try {
    const challenges = await discoverChallenges(DEFAULT_ROOT);
    for (const ch of challenges) {
      const refPath = path.join(tmpDir, `${ch.id}.mjs`);
      await fs.writeFile(refPath, REFERENCE_SOLUTIONS[ch.id], 'utf8');
      const result = await checkSolutionFile(refPath, ch);
      assert.strictEqual(result.ok, true, `Reference solution failed for ${ch.id}: ${JSON.stringify(result)}`);
      assert.strictEqual(result.passed, result.total);
    }
  } finally {
    await fs.rm(tmpDir, { recursive: true, force: true });
  }
});

test('grab protects existing work unless --force, and rejects path traversal', async () => {
  const tmpRoot = await fs.mkdtemp(path.join(os.tmpdir(), 'js-arena-grab-'));
  try {
    await fs.mkdir(path.join(tmpRoot, 'squad', 'abokamal', 'challenges'), { recursive: true });
    await fs.cp(path.join(DEFAULT_ROOT, 'arena'), path.join(tmpRoot, 'arena'), { recursive: true });

    const first = await grabChallenge(tmpRoot, 'AboKamal', '01');
    assert.strictEqual(first.created, true);

    await fs.writeFile(first.destPath, '// custom learner progress\n', 'utf8');
    const second = await grabChallenge(tmpRoot, 'abokamal', '01-shawarma-bill');
    assert.strictEqual(second.alreadyExists, true);
    assert.strictEqual(await fs.readFile(first.destPath, 'utf8'), '// custom learner progress\n');

    const forced = await grabChallenge(tmpRoot, 'abokamal', '01', { force: true });
    assert.strictEqual(forced.created, true);

    await assert.rejects(() => grabChallenge(tmpRoot, '../evil', '01'), /Unknown member/);
  } finally {
    await fs.rm(tmpRoot, { recursive: true, force: true });
  }
});

test('handles syntax error, missing export, and hanging async promise timeout gracefully', async () => {
  const tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), 'js-arena-edge-'));
  try {
    const challenges = await discoverChallenges(DEFAULT_ROOT);
    const ch01 = challenges.find((c) => c.id === '01-shawarma-bill');
    const ch07 = challenges.find((c) => c.id === '07-talabat-tracker');

    const badSyntax = path.join(tmpDir, 'bad-syntax.js');
    await fs.writeFile(badSyntax, 'export function splitShawarmaBill( {', 'utf8');
    const syntaxRes = await checkSolutionFile(badSyntax, ch01);
    assert.strictEqual(syntaxRes.ok, false);
    assert.match(syntaxRes.error, /SyntaxError/);

    const missingExport = path.join(tmpDir, 'no-export.js');
    await fs.writeFile(missingExport, 'function wrongName() {}', 'utf8');
    const exportRes = await checkSolutionFile(missingExport, ch01);
    assert.strictEqual(exportRes.ok, false);
    assert.match(exportRes.error, /Missing exported function/);

    const hangingAsync = path.join(tmpDir, 'hanging.js');
    await fs.writeFile(hangingAsync, 'export async function trackOrder() { return new Promise(() => {}); }', 'utf8');
    const timeoutRes = await checkSolutionFile(hangingAsync, ch07, { timeoutMs: 80 });
    assert.strictEqual(timeoutRes.ok, false);
    assert.match(timeoutRes.results[0].message, /Timed out/);
  } finally {
    await fs.rm(tmpDir, { recursive: true, force: true });
  }
});

test('checkMemberChallenge rejects unknown member cleanly', async () => {
  await assert.rejects(() => checkMemberChallenge(DEFAULT_ROOT, 'ghost', '01'), /Unknown member/);
});
