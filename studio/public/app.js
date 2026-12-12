const MEMBER_LABELS = {
  abokamal: 'أحمد (أبو كمال)',
  farouk: 'فاروق',
  basel: 'باسل',
};

const state = {
  tab: 'arena',
  member: localStorage.getItem('js_squad_member') || 'abokamal',
  members: [],
  challenges: [],
  files: { playground: [], notes: [] },
  git: null,
  gemini: { hasKey: false, keyPreview: '', model: 'auto' },
  activeChallengeId: null,
  activeFile: null, // { category: 'challenges' | 'playground' | 'notes', name: string }
  revealedHints: 0,
  dirty: false,
  lastOutput: '',
  chatHistory: [],
};

const el = (id) => document.getElementById(id);

function showToast(msg) {
  const toast = el('toast');
  toast.textContent = msg;
  toast.hidden = false;
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => {
    toast.hidden = true;
  }, 3000);
}

async function api(url, options = {}) {
  const res = await fetch(url, {
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
    ...options,
  });
  const data = await res.json().catch(() => ({ ok: false, error: 'Invalid JSON response' }));
  if (!res.ok && data.ok !== false) {
    throw new Error(data.error || `HTTP ${res.status}`);
  }
  return data;
}

function initTheme() {
  const saved = localStorage.getItem('js_squad_theme') || 'dark';
  applyTheme(saved);
  el('themeToggleBtn').addEventListener('click', () => {
    const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    applyTheme(next);
  });
}

function applyTheme(theme) {
  document.documentElement.dataset.theme = theme;
  localStorage.setItem('js_squad_theme', theme);
  el('themeIconDark').hidden = theme === 'light';
  el('themeIconLight').hidden = theme === 'dark';
}

async function loadState({ keepSelection = true } = {}) {
  const data = await api(`/api/state?member=${encodeURIComponent(state.member)}`);
  if (!data.ok) {
    showToast(data.error || 'حصل خطأ في تحميل البيانات');
    return;
  }

  state.member = data.member;
  state.members = data.members;
  state.challenges = data.challenges;
  state.files = data.files;
  state.git = data.git;
  state.gemini = data.gemini;
  localStorage.setItem('js_squad_member', state.member);

  renderTopbar();
  renderChallengeList();
  renderPersonalLists();

  if (state.tab === 'arena') {
    const targetId =
      keepSelection && state.activeChallengeId && state.challenges.some((c) => c.id === state.activeChallengeId)
        ? state.activeChallengeId
        : state.challenges[0]?.id;
    if (targetId) await selectChallenge(targetId);
  } else {
    const targetFile =
      keepSelection && state.activeFile && state.activeFile.category !== 'challenges'
        ? state.activeFile
        : { category: 'playground', name: state.files.playground[0] || 'hello.js' };
    await openPersonalFile(targetFile.category, targetFile.name);
  }
}

function renderTopbar() {
  const select = el('memberSelect');
  select.innerHTML = '';
  for (const m of state.members) {
    const opt = document.createElement('option');
    opt.value = m;
    opt.textContent = MEMBER_LABELS[m] || m;
    opt.selected = m === state.member;
    select.appendChild(opt);
  }

  const branch = state.git?.branch || 'local';
  el('branchBadge').textContent = `branch: ${branch}`;

  const changesCount = state.git?.memberChanges?.length || 0;
  const badge = el('changesBadge');
  badge.textContent = String(changesCount);
  badge.hidden = changesCount === 0;

  if (state.gemini.hasKey) {
    el('geminiBtnLabel').textContent = 'الـ Mentor متصل';
    el('mentorModelTag').textContent = `متصل (${state.gemini.model})`;
  } else {
    el('geminiBtnLabel').textContent = 'مفتاح جوجل';
    el('mentorModelTag').textContent = 'غير متصل — اربط مفتاح جوجل المجاني';
  }
}

function renderChallengeList() {
  const container = el('challengeList');
  container.innerHTML = '';
  const grabbedCount = state.challenges.filter((c) => c.grabbed).length;
  el('arenaProgressText').textContent = `${grabbedCount} / ${state.challenges.length} بدأتهم`;

  for (const ch of state.challenges) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `list-item ${state.tab === 'arena' && state.activeChallengeId === ch.id ? 'is-selected' : ''}`;
    btn.innerHTML = `
      <div class="item-row">
        <span class="item-title">${ch.titleAr || ch.title}</span>
        <span class="item-tag ${ch.grabbed ? 'is-grabbed' : ''}">${ch.grabbed ? 'في فولدرك' : 'جديد'}</span>
      </div>
      <span class="item-sub" dir="ltr">${ch.id} · ${ch.level}</span>
    `;
    btn.addEventListener('click', () => selectChallenge(ch.id));
    container.appendChild(btn);
  }
}

function renderPersonalLists() {
  const renderList = (containerId, category, names) => {
    const container = el(containerId);
    container.innerHTML = '';
    if (names.length === 0) {
      const empty = document.createElement('p');
      empty.className = 'meta-text';
      empty.textContent = 'مفيش ملفات لسه — اعمل أول ملف من فوق.';
      container.appendChild(empty);
      return;
    }
    for (const name of names) {
      const btn = document.createElement('button');
      btn.type = 'button';
      const selected =
        state.tab === 'myspace' && state.activeFile?.category === category && state.activeFile?.name === name;
      btn.className = `list-item ${selected ? 'is-selected' : ''}`;
      btn.innerHTML = `
        <span class="item-title" dir="ltr">${name}</span>
        <span class="item-sub" dir="ltr">squad/${state.member}/${category}/${name}</span>
      `;
      btn.addEventListener('click', () => openPersonalFile(category, name));
      container.appendChild(btn);
    }
  };

  renderList('playgroundList', 'playground', state.files.playground || []);
  renderList('notesList', 'notes', state.files.notes || []);
}

async function selectChallenge(challengeId) {
  state.activeChallengeId = challengeId;
  state.revealedHints = 0;
  const ch = state.challenges.find((c) => c.id === challengeId);
  if (!ch) return;

  el('activeTitle').textContent = `${ch.titleAr || ch.title}`;
  el('activeSubtitle').textContent = `${ch.level} · الدوال المطلوبة: ${(ch.exports || []).join(', ')}`;
  el('challengeBrief').hidden = false;
  el('challengeSummary').textContent = ch.summaryAr || '';
  el('hintsBox').hidden = true;
  el('hintsBox').innerHTML = '';
  el('hintCounter').textContent = `0/${(ch.hints || []).length}`;

  el('grabBtn').hidden = ch.grabbed;
  el('primaryRunBtn').textContent = 'فحص الحل (Ctrl+Enter)';
  el('primaryRunBtn').disabled = !ch.grabbed;
  el('saveFileBtn').disabled = !ch.grabbed;

  state.activeFile = { category: 'challenges', name: `${ch.id}.js` };
  el('activeFilePath').textContent = `squad/${state.member}/challenges/${ch.id}.js`;

  if (ch.grabbed) {
    const fileRes = await api(
      `/api/file?member=${encodeURIComponent(state.member)}&category=challenges&name=${encodeURIComponent(`${ch.id}.js`)}`
    );
    el('codeEditor').value = fileRes.content || '';
    el('codeEditor').readOnly = false;
    setDirty(false);
  } else {
    el('codeEditor').value = `// اضغط "ابدأ التحدي في فولدري" فوق عشان ننسخلك قالب ${ch.id} في فولدرك وتبدأ تحل!\n`;
    el('codeEditor').readOnly = true;
    setDirty(false);
  }

  setOutput('جاهز للفحص', 'اضغط "فحص الحل" (أو Ctrl+Enter) لتشغيل الاختبارات ورؤية النتيجة فورًا.', 'neutral');
  renderChallengeList();
}

async function openPersonalFile(category, name) {
  state.activeFile = { category, name };
  el('challengeBrief').hidden = true;
  el('activeTitle').textContent = name;
  el('activeSubtitle').textContent =
    category === 'playground'
      ? 'Playground حر — اكتب أي كود JS وشغّله في Node وشوف console.log لايف.'
      : 'ملف ملخصات Markdown محفوظ في فولدرك الشخصي.';
  el('activeFilePath').textContent = `squad/${state.member}/${category}/${name}`;
  el('saveFileBtn').disabled = false;
  el('primaryRunBtn').disabled = category !== 'playground';
  el('primaryRunBtn').textContent = category === 'playground' ? 'تشغيل الكود (Ctrl+Enter)' : 'ملف ملخصات';

  const fileRes = await api(
    `/api/file?member=${encodeURIComponent(state.member)}&category=${encodeURIComponent(category)}&name=${encodeURIComponent(name)}`
  );
  el('codeEditor').readOnly = false;
  el('codeEditor').value = fileRes.ok ? fileRes.content : '';
  setDirty(false);
  renderPersonalLists();
}

function setDirty(isDirty) {
  state.dirty = isDirty;
  el('saveStateLabel').textContent = isDirty ? 'تعديلات غير محفوظة' : 'محفوظ على الهارد';
}

function setOutput(badgeText, text, variant = 'neutral') {
  const badge = el('outputStatusBadge');
  badge.textContent = badgeText;
  badge.className = `status-pill ${variant === 'pass' ? 'is-pass' : variant === 'fail' ? 'is-fail' : ''}`;
  const body = el('outputBody');
  body.textContent = text;
  state.lastOutput = text;
}

async function saveCurrentFile({ silent = false } = {}) {
  if (!state.activeFile || el('codeEditor').readOnly) return false;
  const res = await api('/api/file/save', {
    method: 'POST',
    body: JSON.stringify({
      member: state.member,
      category: state.activeFile.category,
      name: state.activeFile.name,
      content: el('codeEditor').value,
    }),
  });
  if (res.ok) {
    setDirty(false);
    if (!silent) showToast('تم الحفظ على الهارد');
    refreshGitBadge();
    return true;
  }
  showToast(res.error || 'فشل الحفظ');
  return false;
}

async function runPrimaryAction() {
  if (state.tab === 'arena') {
    const ch = state.challenges.find((c) => c.id === state.activeChallengeId);
    if (!ch || !ch.grabbed) return;
    setOutput('جاري الفحص...', 'Running tests...', 'neutral');
    const report = await api('/api/arena/check', {
      method: 'POST',
      body: JSON.stringify({
        member: state.member,
        challengeId: ch.id,
        code: el('codeEditor').value,
      }),
    });
    setDirty(false);
    refreshGitBadge();

    if (report.error) {
      setOutput('خطأ في الكود', report.error, 'fail');
      return;
    }

    const badge = el('outputStatusBadge');
    badge.textContent = report.ok ? `عاش! ${report.passed}/${report.total} نجحوا` : `نجح ${report.passed} من ${report.total}`;
    badge.className = `status-pill ${report.ok ? 'is-pass' : 'is-fail'}`;

    const body = el('outputBody');
    body.innerHTML = '';
    const summaryLines = [];
    for (const item of report.results) {
      const div = document.createElement('div');
      div.className = `case-line ${item.passed ? 'is-pass' : 'is-fail'}`;
      div.textContent = `${item.passed ? '[PASS]' : '[FAIL]'} ${item.name}`;
      summaryLines.push(`${item.passed ? 'PASS' : 'FAIL'}: ${item.name}${item.message ? ` -> ${item.message}` : ''}`);
      if (!item.passed) {
        const detail = document.createElement('div');
        detail.className = 'case-detail';
        detail.textContent = `${item.message || ''}${item.hint ? `\nHint: ${item.hint}` : ''}`;
        div.appendChild(detail);
      }
      body.appendChild(div);
    }
    state.lastOutput = summaryLines.join('\n');
    return;
  }

  if (state.activeFile?.category === 'playground') {
    setOutput('جاري التشغيل...', 'Executing in Node...', 'neutral');
    const res = await api('/api/playground/run', {
      method: 'POST',
      body: JSON.stringify({
        member: state.member,
        name: state.activeFile.name,
        code: el('codeEditor').value,
      }),
    });
    setDirty(false);
    refreshGitBadge();
    const combined = [res.stdout, res.stderr].filter(Boolean).join('\n') || '(No console.log output)';
    setOutput(
      res.ok ? `تم التشغيل (${res.durationMs}ms)` : res.timedOut ? 'توقف (Timeout 3s)' : 'طلع Error',
      combined,
      res.ok ? 'pass' : 'fail'
    );
  }
}

async function refreshGitBadge() {
  const git = await api(`/api/git/status?member=${encodeURIComponent(state.member)}`);
  if (git.ok) {
    state.git = git;
    renderTopbar();
  }
}

function appendChatMessage(role, text) {
  const box = el('mentorMessages');
  const div = document.createElement('div');
  div.className = `msg ${role === 'user' ? 'msg-user' : 'msg-mentor'}`;
  div.textContent = text;
  box.appendChild(div);
  box.scrollTop = box.scrollHeight;
}

async function sendMentorPrompt(message, mode = 'chat') {
  if (!state.gemini.hasKey) {
    el('geminiDialog').showModal();
    return;
  }
  const cleanMsg = message.trim();
  if (!cleanMsg) return;

  appendChatMessage('user', cleanMsg);
  const sendBtn = el('mentorSendBtn');
  sendBtn.disabled = true;
  sendBtn.textContent = '...';

  try {
    const ch = state.challenges.find((c) => c.id === state.activeChallengeId);
    const res = await api('/api/gemini/chat', {
      method: 'POST',
      body: JSON.stringify({
        message: cleanMsg,
        mode,
        history: state.chatHistory,
        context: {
          member: state.member,
          surface: state.tab,
          fileName: state.activeFile?.name || '',
          challengeTitle: state.tab === 'arena' && ch ? `${ch.id} (${ch.title})` : '',
          code: el('codeEditor').value,
          lastOutput: state.lastOutput,
        },
      }),
    });

    if (!res.ok) {
      appendChatMessage('model', `تنبيه: ${res.error}`);
      return;
    }

    state.chatHistory.push({ role: 'user', text: cleanMsg }, { role: 'model', text: res.reply });
    appendChatMessage('model', res.reply);
  } finally {
    sendBtn.disabled = false;
    sendBtn.textContent = 'إرسال';
  }
}

function wireEvents() {
  // Tabs
  document.querySelectorAll('.tab-btn').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const nextTab = btn.dataset.tab;
      if (nextTab === state.tab) return;
      state.tab = nextTab;
      document.querySelectorAll('.tab-btn').forEach((b) => {
        const active = b.dataset.tab === nextTab;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-selected', String(active));
      });
      el('arenaSidebar').hidden = nextTab !== 'arena';
      el('myspaceSidebar').hidden = nextTab !== 'myspace';
      await loadState({ keepSelection: false });
    });
  });

  // Member switcher
  el('memberSelect').addEventListener('change', async (e) => {
    state.member = e.target.value;
    state.activeFile = null;
    await loadState({ keepSelection: false });
    showToast(`أهلاً يا ${MEMBER_LABELS[state.member] || state.member}!`);
  });

  // Editor events (Tab indent, Ctrl+S, Ctrl+Enter)
  const editor = el('codeEditor');
  editor.addEventListener('input', () => setDirty(true));
  editor.addEventListener('keydown', async (e) => {
    if (e.key === 'Tab') {
      e.preventDefault();
      const start = editor.selectionStart;
      const end = editor.selectionEnd;
      editor.value = `${editor.value.slice(0, start)}  ${editor.value.slice(end)}`;
      editor.selectionStart = editor.selectionEnd = start + 2;
      setDirty(true);
    } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
      e.preventDefault();
      await saveCurrentFile();
    } else if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault();
      await runPrimaryAction();
    }
  });

  el('saveFileBtn').addEventListener('click', () => saveCurrentFile());
  el('primaryRunBtn').addEventListener('click', () => runPrimaryAction());
  el('reloadDiskBtn').addEventListener('click', async () => {
    if (!state.activeFile) return;
    const res = await api(
      `/api/file?member=${encodeURIComponent(state.member)}&category=${encodeURIComponent(state.activeFile.category)}&name=${encodeURIComponent(state.activeFile.name)}`
    );
    if (res.ok) {
      el('codeEditor').value = res.content;
      setDirty(false);
      showToast('تم تحميل أحدث نسخة من الهارد (متزامن مع VS Code)');
    }
  });

  // Grab challenge
  el('grabBtn').addEventListener('click', async () => {
    if (!state.activeChallengeId) return;
    const res = await api('/api/arena/grab', {
      method: 'POST',
      body: JSON.stringify({ member: state.member, challengeId: state.activeChallengeId }),
    });
    if (res.ok) {
      showToast('تم نسخ التحدي في فولدرك — ابدأ حل!');
      await loadState({ keepSelection: true });
    }
  });

  // Progressive hints
  el('hintBtn').addEventListener('click', () => {
    const ch = state.challenges.find((c) => c.id === state.activeChallengeId);
    const hints = ch?.hints || [];
    if (hints.length === 0) return;
    if (state.revealedHints < hints.length) state.revealedHints++;
    el('hintCounter').textContent = `${state.revealedHints}/${hints.length}`;
    const box = el('hintsBox');
    box.hidden = false;
    box.innerHTML = hints
      .slice(0, state.revealedHints)
      .map((h, i) => `<div><strong>Hint ${i + 1}:</strong> ${h}</div>`)
      .join('');
  });

  // New Playground / Note
  const createNewFile = async (category, defaultName, starter) => {
    const name = window.prompt(category === 'playground' ? 'اسم ملف الجافا سكريبت (مثال: loops.js):' : 'اسم ملف الملخص (مثال: arrays.md):', defaultName);
    if (!name || !name.trim()) return;
    const res = await api('/api/file/save', {
      method: 'POST',
      body: JSON.stringify({ member: state.member, category, name: name.trim(), content: starter }),
    });
    if (res.ok) {
      await loadState({ keepSelection: false });
      await openPersonalFile(category, res.fileName);
      showToast(`تم إنشاء ${res.fileName}`);
    } else {
      showToast(res.error || 'الاسم غير صالح');
    }
  };

  el('newPlaygroundBtn').addEventListener('click', () =>
    createNewFile('playground', 'practice.js', '// جرّب كودك هنا ودوس Ctrl+Enter!\nconsole.log("Hello from Playground!");\n')
  );
  el('newNoteBtn').addEventListener('click', () =>
    createNewFile('notes', 'study-notes.md', '# ملخص اليوم\n\n- حاجة جديدة فهمتها النهاردة:\n')
  );

  // Mentor chat & quick chips
  el('mentorForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const input = el('mentorInput');
    const msg = input.value;
    input.value = '';
    await sendMentorPrompt(msg, 'chat');
  });

  document.querySelectorAll('.chip-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const prompts = {
        hint: 'اديني Hint صغير على الكود اللي فاتحه دلوقتي من غير ما تديني الحل الكامل.',
        error: 'فهمني الـ Error أو نتيجة الاختبار اللي طلعتلي دي معناها إيه.',
        under_hood: 'ارسملي بالـ ASCII إيه اللي بيحصل تحت الكبوت في الكود ده.',
        roast: 'اعمل Friendly Code Roast للكود ده وقولي إزاي أنضّفه.',
      };
      const mode = btn.dataset.mode;
      sendMentorPrompt(prompts[mode] || 'ساعدني أفهم الكود ده', mode);
    });
  });

  el('clearChatBtn').addEventListener('click', () => {
    state.chatHistory = [];
    el('mentorMessages').innerHTML = '<div class="msg msg-mentor">صفحة جديدة! اسألني في أي وقت.</div>';
  });

  // Dialog close buttons
  document.querySelectorAll('[data-close-dialog]').forEach((btn) => {
    btn.addEventListener('click', () => el(btn.dataset.closeDialog).close());
  });

  // Gemini settings modal
  el('openGeminiBtn').addEventListener('click', () => {
    el('geminiFormFeedback').textContent = state.gemini.hasKey
      ? `في مفتاح محفوظ حاليًا (${state.gemini.keyPreview}) على موديل ${state.gemini.model}.`
      : '';
    el('geminiFormFeedback').className = 'feedback-line';
    el('geminiDialog').showModal();
  });

  el('geminiForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = el('saveGeminiBtn');
    const fb = el('geminiFormFeedback');
    btn.disabled = true;
    btn.textContent = 'جاري الاختبار...';
    fb.textContent = 'بنتأكد من المفتاح ونختار أسرع موديل Flash متاح...';
    fb.className = 'feedback-line';

    try {
      const res = await api('/api/gemini/config', {
        method: 'POST',
        body: JSON.stringify({
          apiKey: el('geminiKeyInput').value.trim(),
          model: el('geminiModelSelect').value,
        }),
      });
      if (!res.ok) {
        fb.textContent = res.error || 'المفتاح مشتغلش — اتأكد إنك نسخته كامل.';
        fb.className = 'feedback-line is-error';
        return;
      }
      state.gemini = { hasKey: true, keyPreview: res.keyPreview, model: res.model };
      const select = el('geminiModelSelect');
      select.innerHTML = '<option value="auto">auto (تلقائي)</option>';
      for (const m of res.models || []) {
        const opt = document.createElement('option');
        opt.value = m.id;
        opt.textContent = m.id;
        opt.selected = m.id === res.model;
        select.appendChild(opt);
      }
      el('geminiKeyInput').value = '';
      renderTopbar();
      fb.textContent = `تم الربط بنجاح! الموديل الشغال: ${res.model}`;
      showToast('الـ AI Mentor جاهز معاك!');
    } finally {
      btn.disabled = false;
      btn.textContent = 'اختبار وحفظ المفتاح';
    }
  });

  // Pull friends updates
  el('pullBtn').addEventListener('click', async () => {
    const btn = el('pullBtn');
    btn.disabled = true;
    try {
      const res = await api('/api/git/pull', { method: 'POST', body: '{}' });
      showToast(res.message || (res.ok ? 'تم التحديث!' : 'تعذر السحب'));
      await loadState({ keepSelection: true });
    } finally {
      btn.disabled = false;
    }
  });

  // Smart Scoped Git Sync modal
  el('openSyncBtn').addEventListener('click', async () => {
    if (state.dirty) await saveCurrentFile({ silent: true });
    const git = await api(`/api/git/status?member=${encodeURIComponent(state.member)}`);
    state.git = git;
    renderTopbar();

    const list = el('syncFilesList');
    list.innerHTML = '';
    const changes = git.memberChanges || [];
    if (changes.length === 0) {
      list.innerHTML = '<p class="meta-text">مفيش تعديلات جديدة في فولدرك دلوقتي — كل شغلك متسجل.</p>';
    } else {
      for (const item of changes) {
        const row = document.createElement('div');
        row.className = 'sync-file-row';
        row.innerHTML = `<span dir="ltr">${item.path}</span><span class="item-tag">${item.status}</span>`;
        list.appendChild(row);
      }
    }
    el('syncCommitInput').value = git.suggestedMessage || `${state.member}: study update`;
    el('syncFeedback').textContent = '';
    el('syncFeedback').className = 'feedback-line';
    el('confirmSyncBtn').disabled = changes.length === 0;
    el('syncDialog').showModal();
  });

  el('syncForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = el('confirmSyncBtn');
    const fb = el('syncFeedback');
    btn.disabled = true;
    btn.textContent = 'جاري الرفع...';
    fb.textContent = 'جاري حفظ التعديلات وسحب تحديثات صحابك ثم الرفع...';
    fb.className = 'feedback-line';
    try {
      const res = await api('/api/git/sync', {
        method: 'POST',
        body: JSON.stringify({
          member: state.member,
          message: el('syncCommitInput').value,
        }),
      });
      fb.textContent = res.message || (res.ok ? 'تم الرفع!' : 'فشل الرفع');
      fb.className = `feedback-line ${res.ok ? '' : 'is-error'}`;
      if (res.ok) {
        showToast(res.message);
        await refreshGitBadge();
      }
    } finally {
      btn.disabled = false;
      btn.textContent = 'Commit + Pull + Push';
    }
  });
}

initTheme();
wireEvents();
loadState();
