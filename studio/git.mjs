import { execFile } from 'node:child_process';
import { promisify } from 'node:util';

const execFileAsync = promisify(execFile);

function isSafeMember(member) {
  return typeof member === 'string' && /^[a-z0-9][a-z0-9-_]*$/i.test(member);
}

async function runGit(rootDir, args) {
  const { stdout, stderr } = await execFileAsync('git', args, {
    cwd: rootDir,
    timeout: 20000,
    maxBuffer: 1024 * 1024,
  });
  return { stdout: stdout.trim(), stderr: stderr.trim() };
}

export async function getGitStatus(rootDir, member) {
  if (!isSafeMember(member)) {
    return { ok: false, error: 'Invalid member name.' };
  }

  try {
    const { stdout: branch } = await runGit(rootDir, ['rev-parse', '--abbrev-ref', 'HEAD']);
    const { stdout: porcelain } = await runGit(rootDir, ['status', '--porcelain', '-uall']);
    const prefix = `squad/${member}/`;
    const memberChanges = [];
    let otherChangesCount = 0;

    for (const line of porcelain.split(/\r?\n/)) {
      if (!line.trim()) continue;
      const status = line.slice(0, 2).trim() || 'M';
      const filePath = line.slice(3).trim().replace(/^"|"$/g, '');
      if (filePath.startsWith(prefix)) {
        memberChanges.push({ status, path: filePath });
      } else {
        otherChangesCount++;
      }
    }

    return {
      ok: true,
      branch,
      member,
      memberChanges,
      otherChangesCount,
      suggestedMessage:
        memberChanges.length === 1
          ? `${member}: update ${memberChanges[0].path.split('/').pop()}`
          : `${member}: study progress update`,
    };
  } catch (err) {
    return {
      ok: false,
      error: err?.stderr?.trim() || err?.message || 'Git is not available in this directory.',
      memberChanges: [],
      otherChangesCount: 0,
    };
  }
}

export async function pullUpdates(rootDir) {
  try {
    const { stdout, stderr } = await runGit(rootDir, ['pull', '--rebase', '--autostash']);
    return {
      ok: true,
      message: 'تم سحب أحدث تحديثات صحابك بنجاح!',
      output: [stdout, stderr].filter(Boolean).join('\n'),
    };
  } catch (err) {
    return {
      ok: false,
      message: 'مقدرناش نسحب التحديثات من GitHub دلوقتي — اتأكد من الإنترنت وتسجيل الدخول في Git.',
      output: err?.stderr?.trim() || err?.message || '',
    };
  }
}

export async function syncMemberFolder(rootDir, member, commitMessage) {
  if (!isSafeMember(member)) {
    throw new Error('Invalid member name.');
  }

  const memberScope = `squad/${member}`;
  const cleanMsg =
    typeof commitMessage === 'string' && commitMessage.trim().length > 0
      ? commitMessage.trim().slice(0, 140)
      : `${member}: study update`;

  await runGit(rootDir, ['add', '--', memberScope]);
  const { stdout: stagedRaw } = await runGit(rootDir, ['diff', '--cached', '--name-only', '--', memberScope]);
  const stagedFiles = stagedRaw
    .split(/\r?\n/)
    .map((s) => s.trim())
    .filter(Boolean);

  if (stagedFiles.length === 0) {
    return {
      ok: true,
      pushed: false,
      files: [],
      message: `مفيش تعديلات جديدة داخل ${memberScope}/ عشان تترفع دلوقتي.`,
    };
  }

  await runGit(rootDir, ['commit', '-m', cleanMsg, '--', memberScope]);

  try {
    await runGit(rootDir, ['pull', '--rebase', '--autostash']);
  } catch (pullErr) {
    return {
      ok: false,
      pushed: false,
      files: stagedFiles,
      message: 'تم حفظ الـ Commit محليًا، لكن خطوة الـ pull --rebase احتاجت مراجعة.',
      output: pullErr?.stderr?.trim() || pullErr?.message || '',
    };
  }

  try {
    const { stdout, stderr } = await runGit(rootDir, ['push']);
    return {
      ok: true,
      pushed: true,
      files: stagedFiles,
      commitMessage: cleanMsg,
      message: `عاش! تم رفع ${stagedFiles.length} ملف من فولدر ${member} على GitHub.`,
      output: [stdout, stderr].filter(Boolean).join('\n'),
    };
  } catch (pushErr) {
    return {
      ok: false,
      pushed: false,
      files: stagedFiles,
      message: 'تم حفظ الـ Commit محليًا، لكن الـ Push فشل (اتأكد من الإنترنت أو صلاحيات GitHub).',
      output: pushErr?.stderr?.trim() || pushErr?.message || '',
    };
  }
}
