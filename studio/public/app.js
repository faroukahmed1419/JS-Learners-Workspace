import { JS_ROADMAP } from './roadmap-data.js';
import { VISUAL_LAB_SCENARIOS, mountVisualLab } from './visual-lab.js';

const MEMBER_LABELS = {
  abokamal: 'أبو كمال',
  farouk: 'فاروق',
  basel: 'باسل',
};

const LEVEL_LABELS = {
  'Level 0 - Basics': 'المستوى 0 · الأساسيات',
  'Level 1 - Data & ES6': 'المستوى 1 · البيانات و ES6',
  'Level 2 - Under the Hood': 'المستوى 2 · تحت الكبوت',
  'Level 3 - Real-World JS': 'المستوى 3 · الشغل الحقيقي',
};

const JS_TOKEN_RE =
  /(\/\/[^\n]*|\/\*[\s\S]*?\*\/)|(`(?:\\.|[^`\\])*`|'(?:\\.|[^'\\])*'|"(?:\\.|[^"\\])*")|\b(const|let|var|function|return|if|else|for|while|of|in|async|await|try|catch|finally|throw|new|export|import|from|default|true|false|null|undefined)\b|\b(\d+(?:\.\d+)?)\b|\b([A-Za-z_$][\w$]*)(?=\s*\()/g;

const state = {
  tab: 'arena',
  member: localStorage.getItem('js_squad_member') || 'abokamal',
  members: [],
  challenges: [],
  passedIds: new Set(),
  files: { playground: [], notes: [] },
  git: null,
  gemini: { hasKey: false, keyPreview: '', model: 'auto' },
  activeChallengeId: null,
  activeStageId: JS_ROADMAP[0].id,
  openTopics: new Set(),
  guides: [],
  activeGuide: null,
  isVisualLabActive: false,
  activeVisualLabScenario: 'event-loop',
  visualLabInstance: null,
  cmdSelectedIndex: 0,
  cmdItemsCache: [],
  focusRemainingSec: 25 * 60,
  focusInterval: null,
  squadProgress: [],
  progress: { completedTopics: [], passedQuizzes: {}, passedChallenges: [] },
  quizSelections: {},
  activeFile: null,
  notePreviewOpen: false,
  revealedHints: 0,
  dirty: false,
  lastOutput: '',
  chatHistory: [],
  editorFontSize: Number(localStorage.getItem('js_squad_font_size')) || 16,
};

const el = (id) => document.getElementById(id);

function normalizeSearch(str) {
  return String(str || '')
    .toLowerCase()
    .replace(/[\u064B-\u065F\u0670\u0640]/g, '')
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .replace(/\s+/g, ' ')
    .trim();
}

function showToast(msg) {
  const toast = el('toast');
  toast.textContent = msg;
  toast.hidden = false;
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => {
    toast.hidden = true;
  }, 2600);
}

async function api(url, options = {}) {
  const res = await fetch(url, {
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
    ...options,
  });
  const data = await res.json().catch(() => ({ ok: false, error: 'Invalid server response' }));
  if (!res.ok && data.ok !== false) {
    throw new Error(data.error || `HTTP ${res.status}`);
  }
  return data;
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function highlightJs(code) {
  let out = '';
  let lastIndex = 0;
  JS_TOKEN_RE.lastIndex = 0;
  let match;
  while ((match = JS_TOKEN_RE.exec(code)) !== null) {
    if (match.index > lastIndex) {
      out += escapeHtml(code.slice(lastIndex, match.index));
    }
    const [full, comment, str, kw, num, fn] = match;
    if (comment) out += `<span class="tok-com">${escapeHtml(comment)}</span>`;
    else if (str) out += `<span class="tok-str">${escapeHtml(str)}</span>`;
    else if (kw) out += `<span class="tok-kw">${escapeHtml(kw)}</span>`;
    else if (num) out += `<span class="tok-num">${escapeHtml(num)}</span>`;
    else if (fn) out += `<span class="tok-fn">${escapeHtml(fn)}</span>`;
    else out += escapeHtml(full);
    lastIndex = match.index + full.length;
  }
  if (lastIndex < code.length) {
    out += escapeHtml(code.slice(lastIndex));
  }
  // Trailing newline keeps pre scrollHeight synced with textarea
  return `${out}\n`;
}

function renderSimpleMarkdown(text) {
  const blocks = [];
  const withPlaceholders = String(text).replace(/```[a-z]*\r?\n([\s\S]*?)```/g, (_, code) => {
    const idx = blocks.length;
    blocks.push(`<pre><code>${escapeHtml(code.trimEnd())}</code></pre>`);
    return `@@BLOCK_${idx}@@`;
  });

  const lines = withPlaceholders.split(/\r?\n/);
  const htmlLines = [];
  for (const raw of lines) {
    const line = raw.trim();
    if (/^@@BLOCK_\d+@@$/.test(line)) {
      htmlLines.push(line);
    } else if (/^---+$/.test(line)) {
      htmlLines.push('<hr />');
    } else if (/^###\s+/.test(line)) {
      htmlLines.push(`<h4>${inlineMd(line.replace(/^###\s+/, ''))}</h4>`);
    } else if (/^##\s+/.test(line)) {
      htmlLines.push(`<h3>${inlineMd(line.replace(/^##\s+/, ''))}</h3>`);
    } else {
      htmlLines.push(inlineMd(raw));
    }
  }

  let html = htmlLines.join('\n');
  blocks.forEach((b, i) => {
    html = html.replace(`@@BLOCK_${i}@@`, b);
  });
  return html;
}

function inlineMd(str) {
  return escapeHtml(str)
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
}

function parseChallengeReadme(md) {
  if (!md) return { story: '', bullets: [], diagram: '' };
  const diagramMatch = md.match(/```text\r?\n([\s\S]*?)```/);
  const diagram = diagramMatch ? diagramMatch[1].trim() : '';

  const lines = md.split(/\r?\n/);
  let section = '';
  const storyLines = [];
  const bullets = [];

  for (const raw of lines) {
    const t = raw.trim();
    if (/^##\s+/.test(t)) {
      section = t.replace(/^##\s+/, '');
      continue;
    }
    if (t.startsWith('<details') || t.startsWith('```')) {
      section = 'ignore';
      continue;
    }
    if (section.includes('القصة')) {
      if (t) storyLines.push(t);
    } else if (section.includes('المطلوب')) {
      if (/^(- |\d+\. )/.test(t)) {
        bullets.push(t.replace(/^(- |\d+\. )/, ''));
      } else if (t && bullets.length > 0 && !t.startsWith('⚠️')) {
        bullets[bullets.length - 1] += ` (${t.replace(/^- /, '')})`;
      } else if (t) {
        bullets.push(t);
      }
    }
  }

  return {
    story: storyLines.join(' '),
    bullets,
    diagram,
  };
}

function renderMarkdownDocument(md) {
  const cleaned = String(md || '').replace(/<\/?div[^>]*>/gi, '');
  const blocks = [];
  const withPlaceholders = cleaned.replace(/```([a-z]*)\r?\n([\s\S]*?)```/g, (_, lang, code) => {
    const idx = blocks.length;
    const isRtlPrompt =
      (lang === '' || lang === 'text') && /[\u0600-\u06FF]/.test(code) && !/[│┌─└├►◄]/.test(code);
    if (isRtlPrompt) {
      blocks.push(`<pre class="prose-prompt" dir="rtl"><code>${escapeHtml(code.trimEnd())}</code></pre>`);
    } else {
      const inner = lang === 'js' || lang === 'javascript' ? highlightJs(code.trimEnd()) : escapeHtml(code.trimEnd());
      blocks.push(`<pre dir="ltr"><code>${inner}</code></pre>`);
    }
    return `\n@@CODE_${idx}@@\n`;
  });

  const lines = withPlaceholders.split(/\r?\n/);
  const out = [];
  let inList = false;
  let tableRows = [];

  const flushList = () => {
    if (inList) {
      out.push('</ul>');
      inList = false;
    }
  };
  const flushTable = () => {
    if (tableRows.length === 0) return;
    const [head, ...rest] = tableRows;
    const body = rest.filter((r) => !r.every((c) => /^[-:]+$/.test(c)));
    out.push(
      `<table><thead><tr>${head.map((c) => `<th>${inlineMd(c)}</th>`).join('')}</tr></thead><tbody>${body
        .map((r) => `<tr>${r.map((c) => `<td>${inlineMd(c)}</td>`).join('')}</tr>`)
        .join('')}</tbody></table>`
    );
    tableRows = [];
  };

  for (const raw of lines) {
    const t = raw.trim();
    if (!t) {
      flushList();
      flushTable();
      continue;
    }
    if (/^@@CODE_\d+@@$/.test(t)) {
      flushList();
      flushTable();
      out.push(t);
      continue;
    }
    if (t.startsWith('|') && t.endsWith('|')) {
      flushList();
      tableRows.push(t.slice(1, -1).split('|').map((c) => c.trim()));
      continue;
    }
    flushTable();
    if (/^---+$/.test(t)) {
      flushList();
      out.push('<hr />');
    } else if (/^#\s+/.test(t)) {
      flushList();
      out.push(`<h1>${inlineMd(t.replace(/^#\s+/, ''))}</h1>`);
    } else if (/^##\s+/.test(t)) {
      flushList();
      out.push(`<h2>${inlineMd(t.replace(/^##\s+/, ''))}</h2>`);
    } else if (/^###\s+/.test(t)) {
      flushList();
      out.push(`<h3>${inlineMd(t.replace(/^###\s+/, ''))}</h3>`);
    } else if (/^(- |\d+\. )/.test(t)) {
      if (!inList) {
        out.push('<ul>');
        inList = true;
      }
      out.push(`<li>${inlineMd(t.replace(/^(- |\d+\. )/, ''))}</li>`);
    } else if (t.startsWith('>')) {
      flushList();
      out.push(`<p><strong>${inlineMd(t.replace(/^>\s*/, ''))}</strong></p>`);
    } else {
      flushList();
      out.push(`<p>${inlineMd(t)}</p>`);
    }
  }
  flushList();
  flushTable();

  let html = out.join('\n');
  blocks.forEach((b, i) => {
    html = html.replace(`@@CODE_${i}@@`, b);
  });
  return html;
}

function syncEditorView() {
  const editor = el('codeEditor');
  const gutter = el('lineNumbers');
  const highlight = el('codeHighlight');
  const code = editor.value;

  const lines = code.split('\n').length;
  let nums = '';
  for (let i = 1; i <= lines; i++) nums += (i === 1 ? '' : '\n') + i;
  gutter.textContent = nums;

  const isJs = Boolean(state.activeFile?.name?.endsWith('.js'));
  if (isJs) {
    editor.classList.remove('is-plain-rtl');
    editor.dir = 'ltr';
    editor.wrap = 'off';
    highlight.hidden = false;
    gutter.hidden = false;
    highlight.innerHTML = highlightJs(code);
    highlight.scrollTop = editor.scrollTop;
    highlight.scrollLeft = editor.scrollLeft;
    gutter.scrollTop = editor.scrollTop;
  } else {
    editor.classList.add('is-plain-rtl');
    editor.dir = 'rtl';
    editor.wrap = 'soft';
    highlight.hidden = true;
    gutter.hidden = true;
  }
  updateCursorPos();
}

function updateCursorPos() {
  const editor = el('codeEditor');
  const before = editor.value.slice(0, editor.selectionStart);
  const lines = before.split('\n');
  el('cursorPos').textContent = `Ln ${lines.length}, Col ${lines[lines.length - 1].length + 1}`;
}

function applyEditorFontSize(size) {
  const clamped = Math.min(22, Math.max(13, size));
  state.editorFontSize = clamped;
  document.documentElement.style.setProperty('--editor-font-size', `${clamped}px`);
  el('fontSizeLabel').textContent = `${clamped}px`;
  localStorage.setItem('js_squad_font_size', String(clamped));
}

function setConsoleExpanded(expanded) {
  el('consolePane').classList.toggle('is-collapsed', !expanded);
  el('toggleConsoleBtn').setAttribute('aria-expanded', String(expanded));
}

function setMentorOpen(open) {
  el('mentorDrawer').hidden = !open;
  el('drawerBackdrop').hidden = !open;
  el('toggleMentorBtn').classList.toggle('is-active', open);
  el('toggleMentorBtn').setAttribute('aria-expanded', String(open));
  if (open && !state.gemini.hasKey) {
    el('geminiSetupPanel').hidden = false;
  }
}

function initTheme() {
  const saved = localStorage.getItem('js_squad_theme') || 'dark';
  applyTheme(saved);
  applyEditorFontSize(state.editorFontSize);
  el('themeToggleBtn').addEventListener('click', () => {
    const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    applyTheme(next);
  });
}

function applyTheme(theme) {
  document.documentElement.dataset.theme = theme;
  localStorage.setItem('js_squad_theme', theme);
  el('themeIconDark').toggleAttribute('hidden', theme === 'light');
  el('themeIconLight').toggleAttribute('hidden', theme === 'dark');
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

  const [prog, squadRes, guidesRes] = await Promise.all([
    api(`/api/progress?member=${encodeURIComponent(state.member)}`).catch(() => null),
    api('/api/squad-progress').catch(() => null),
    state.guides.length ? Promise.resolve(null) : api('/api/guides').catch(() => null),
  ]);

  if (prog?.ok) {
    state.progress = {
      completedTopics: prog.completedTopics || [],
      passedQuizzes: prog.passedQuizzes || {},
      passedChallenges: prog.passedChallenges || [],
    };
    for (const chId of state.progress.passedChallenges) {
      state.passedIds.add(`${state.member}:${chId}`);
    }
  }
  if (squadRes?.ok) {
    state.squadProgress = squadRes.squad || [];
  }
  if (guidesRes?.ok) {
    state.guides = guidesRes.guides || [];
  }

  renderTopbar();
  renderMentorSetupState();
  renderChallengeList();
  renderRoadmapSidebar();
  renderGuidesList();
  renderPersonalLists();

  if (state.tab === 'arena') {
    el('roadmapView').hidden = true;
    el('guideView').hidden = true;
    el('visualLabView').hidden = true;
    destroyVisualLab();
    const targetId =
      keepSelection && state.activeChallengeId && state.challenges.some((c) => c.id === state.activeChallengeId)
        ? state.activeChallengeId
        : state.challenges[0]?.id;
    if (targetId) await selectChallenge(targetId);
  } else if (state.tab === 'roadmap') {
    el('challengeIntroView').hidden = true;
    el('codingView').hidden = true;
    if (state.isVisualLabActive) {
      el('roadmapView').hidden = true;
      el('guideView').hidden = true;
      el('visualLabView').hidden = false;
      ensureVisualLabMounted();
    } else if (state.activeGuide) {
      el('roadmapView').hidden = true;
      el('visualLabView').hidden = true;
      el('guideView').hidden = false;
      destroyVisualLab();
    } else {
      el('guideView').hidden = true;
      el('visualLabView').hidden = true;
      el('roadmapView').hidden = false;
      destroyVisualLab();
      renderRoadmapStage(state.activeStageId);
    }
  } else {
    el('roadmapView').hidden = true;
    el('guideView').hidden = true;
    el('visualLabView').hidden = true;
    destroyVisualLab();
    const targetFile =
      keepSelection && state.activeFile && state.activeFile.category !== 'challenges'
        ? state.activeFile
        : { category: 'playground', name: state.files.playground[0] || 'hello.js' };
    await openPersonalFile(targetFile.category, targetFile.name);
  }
}

function setMemberMenuOpen(open) {
  el('memberMenu').hidden = !open;
  el('memberMenuBtn').setAttribute('aria-expanded', String(open));
}

function renderTopbar() {
  const currentLabel = MEMBER_LABELS[state.member] || state.member;
  el('memberLabel').textContent = currentLabel;
  el('memberAvatar').textContent = currentLabel.trim().charAt(0);

  const menu = el('memberMenu');
  menu.innerHTML = '';
  for (const m of state.members) {
    const label = MEMBER_LABELS[m] || m;
    const selected = m === state.member;
    const item = document.createElement('button');
    item.type = 'button';
    item.role = 'menuitemradio';
    item.setAttribute('aria-checked', String(selected));
    item.className = `dropdown-item ${selected ? 'is-selected' : ''}`;
    item.innerHTML = `
      <span class="dropdown-item-left">
        <span class="member-avatar">${escapeHtml(label.trim().charAt(0))}</span>
        <span>${escapeHtml(label)}</span>
      </span>
      ${selected ? '<svg class="dropdown-check" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>' : ''}
    `;
    item.addEventListener('click', async () => {
      setMemberMenuOpen(false);
      if (m === state.member) return;
      state.member = m;
      state.activeFile = null;
      await loadState({ keepSelection: false });
      showToast(`مساحة ${label}`);
    });
    menu.appendChild(item);
  }

  el('branchBadge').textContent = `branch: ${state.git?.branch || 'local'}`;
  el('syncScopePath').textContent = `squad/${state.member}/`;

  const changesCount = state.git?.memberChanges?.length || 0;
  const badge = el('changesBadge');
  badge.textContent = String(changesCount);
  badge.hidden = changesCount === 0;
}

function renderMentorSetupState() {
  const connected = Boolean(state.gemini?.hasKey);
  el('mentorStatusDot').classList.toggle('is-online', connected);
  el('mentorDrawerDot').classList.toggle('is-online', connected);
  el('mentorModelTag').textContent = connected ? state.gemini.model : 'غير متصل';
  el('geminiSetupPanel').hidden = connected;
  el('closeKeySetupBtn').hidden = !connected;
}

function renderChallengeList() {
  const container = el('challengeList');
  container.innerHTML = '';
  const grabbedCount = state.challenges.filter((c) => c.grabbed).length;
  el('arenaProgressText').textContent = `${grabbedCount} / ${state.challenges.length}`;

  const grouped = new Map();
  for (const ch of state.challenges) {
    if (!grouped.has(ch.level)) grouped.set(ch.level, []);
    grouped.get(ch.level).push(ch);
  }

  for (const [level, items] of grouped) {
    const groupEl = document.createElement('div');
    groupEl.className = 'level-group';
    const heading = document.createElement('div');
    heading.className = 'level-title';
    heading.textContent = LEVEL_LABELS[level] || level;
    groupEl.appendChild(heading);

    for (const ch of items) {
      const btn = document.createElement('button');
      btn.type = 'button';
      const isSelected = state.tab === 'arena' && state.activeChallengeId === ch.id;
      const isPassed = state.passedIds.has(`${state.member}:${ch.id}`);
      btn.className = `rail-item ${isSelected ? 'is-selected' : ''}`;
      btn.innerHTML = `
        <span class="rail-item-main">
          <span class="rail-num">${ch.id.slice(0, 2)}</span>
          <span class="rail-label">${escapeHtml(ch.titleAr || ch.title)}</span>
        </span>
        <span class="rail-dot ${isPassed ? 'is-passed' : ch.grabbed ? 'is-grabbed' : ''}"></span>
      `;
      btn.addEventListener('click', () => selectChallenge(ch.id));
      groupEl.appendChild(btn);
    }
    container.appendChild(groupEl);
  }
}

function renderPersonalLists() {
  const renderList = (containerId, category, names) => {
    const container = el(containerId);
    container.innerHTML = '';
    if (names.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'level-title';
      empty.textContent = 'مفيش ملفات لسه';
      container.appendChild(empty);
      return;
    }
    for (const name of names) {
      const btn = document.createElement('button');
      btn.type = 'button';
      const selected =
        state.tab === 'myspace' && state.activeFile?.category === category && state.activeFile?.name === name;
      btn.className = `rail-item ${selected ? 'is-selected' : ''}`;
      btn.innerHTML = `<span class="rail-label" dir="ltr">${escapeHtml(name)}</span>`;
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
  state.notePreviewOpen = false;
  const ch = state.challenges.find((c) => c.id === challengeId);
  if (!ch) return;

  const { story, bullets, diagram } = parseChallengeReadme(ch.readme);
  const bulletsHtml = bullets.length ? `<ul>${bullets.map((b) => `<li>${renderSimpleMarkdown(b)}</li>`).join('')}</ul>` : '';

  if (!ch.grabbed) {
    el('challengeIntroView').hidden = false;
    el('codingView').hidden = true;
    el('introLevel').textContent = LEVEL_LABELS[ch.level] || ch.level;
    el('introExports').textContent = `export: ${(ch.exports || []).join(', ')}`;
    el('introTitle').textContent = ch.titleAr || ch.title;
    el('introSummary').innerHTML = inlineMd(story || ch.summaryAr || '');
    el('introBullets').innerHTML = bulletsHtml;
    el('introDiagramWrap').hidden = !diagram;
    el('introDiagram').textContent = diagram;
    el('introPathHint').textContent = `squad/${state.member}/challenges/${ch.id}.js`;
    state.activeFile = null;
    renderChallengeList();
    return;
  }

  el('challengeIntroView').hidden = true;
  el('codingView').hidden = false;
  el('notePreview').hidden = true;
  el('editorScrollWrap').hidden = false;
  el('peerPanel').hidden = true;

  el('activeTitle').textContent = ch.titleAr || ch.title;
  el('activeFilePath').textContent = `squad/${state.member}/challenges/${ch.id}.js`;
  el('toggleBriefBtn').hidden = false;
  el('togglePeerBtn').hidden = false;
  el('resetStarterBtn').hidden = false;
  el('deleteFileBtn').hidden = true;
  el('challengeBrief').hidden = true;

  if (story) {
    el('challengeStory').hidden = false;
    el('challengeStory').innerHTML = inlineMd(story);
  } else {
    el('challengeStory').hidden = true;
  }
  el('challengeSummary').textContent = ch.summaryAr || '';
  el('challengeDetails').innerHTML = bulletsHtml;
  el('challengeDiagramWrap').hidden = !diagram;
  el('challengeDiagram').textContent = diagram;
  el('exportsMeta').textContent = `export: ${(ch.exports || []).join(', ')}`;

  el('hintsBox').hidden = true;
  el('hintsBox').innerHTML = '';
  el('hintCounter').textContent = `0/${(ch.hints || []).length}`;
  el('primaryRunBtn').disabled = false;
  el('primaryRunIcon').toggleAttribute('hidden', false);
  el('primaryRunLabel').textContent = 'فحص الحل';
  el('consolePane').hidden = false;

  state.activeFile = { category: 'challenges', name: `${ch.id}.js` };
  const fileRes = await api(
    `/api/file?member=${encodeURIComponent(state.member)}&category=challenges&name=${encodeURIComponent(`${ch.id}.js`)}`
  );
  el('codeEditor').value = fileRes.content || '';
  syncEditorView();
  setDirty(false);
  setOutput('جاهز', 'اضغط Ctrl+Enter أو "فحص الحل" لتشغيل الاختبارات.', 'neutral', 'rtl');
  setConsoleExpanded(false);
  renderChallengeList();
}

async function openPersonalFile(category, name) {
  state.activeFile = { category, name };
  state.notePreviewOpen = false;
  el('challengeIntroView').hidden = true;
  el('codingView').hidden = false;
  el('notePreview').hidden = true;
  el('editorScrollWrap').hidden = false;
  el('peerPanel').hidden = true;

  el('toggleBriefBtn').hidden = true;
  el('togglePeerBtn').hidden = true;
  el('resetStarterBtn').hidden = true;
  el('deleteFileBtn').hidden = false;
  el('challengeBrief').hidden = true;

  const isNote = category === 'notes';
  el('activeTitle').textContent = name;
  el('activeFilePath').textContent = `squad/${state.member}/${category}/${name}`;
  el('primaryRunBtn').disabled = false;
  el('primaryRunIcon').toggleAttribute('hidden', isNote);
  el('primaryRunLabel').textContent = isNote ? 'معاينة' : 'تشغيل';
  el('consolePane').hidden = isNote;

  const fileRes = await api(
    `/api/file?member=${encodeURIComponent(state.member)}&category=${encodeURIComponent(category)}&name=${encodeURIComponent(name)}`
  );
  el('codeEditor').value = fileRes.ok ? fileRes.content : '';
  syncEditorView();
  setDirty(false);
  setOutput(
    'جاهز',
    category === 'playground'
      ? 'اضغط Ctrl+Enter لتشغيل الملف في Node.js.'
      : 'ملف ملخصات Markdown — اضغط "معاينة" للقراءة أو Ctrl+S للحفظ.',
    'neutral',
    'rtl'
  );
  setConsoleExpanded(false);
  renderPersonalLists();
}

function setDirty(isDirty) {
  state.dirty = isDirty;
  el('saveStateLabel').textContent = isDirty ? 'غير محفوظ' : 'محفوظ';
}

function setOutput(badgeText, text, variant = 'neutral', dir = 'ltr') {
  const badge = el('outputStatusBadge');
  badge.textContent = badgeText;
  badge.className = `result-badge ${variant === 'pass' ? 'is-pass' : variant === 'fail' ? 'is-fail' : ''}`;
  const body = el('outputBody');
  body.dir = dir;
  body.textContent = text;
  el('askErrorBtn').hidden = variant !== 'fail';
  state.lastOutput = text;
}

async function saveCurrentFile({ silent = false } = {}) {
  if (!state.activeFile) return false;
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
    if (!silent) showToast('تم الحفظ');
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
    setConsoleExpanded(true);
    setOutput('جاري الفحص...', 'Running tests...', 'neutral', 'ltr');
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
      setOutput('خطأ في الكود', report.error, 'fail', 'ltr');
      return;
    }

    if (report.ok) {
      state.passedIds.add(`${state.member}:${ch.id}`);
      renderChallengeList();
    }

    const badge = el('outputStatusBadge');
    badge.textContent = report.ok ? `عاش! ${report.passed}/${report.total}` : `${report.passed}/${report.total}`;
    badge.className = `result-badge ${report.ok ? 'is-pass' : 'is-fail'}`;
    el('askErrorBtn').hidden = report.ok;

    const body = el('outputBody');
    body.dir = 'ltr';
    body.innerHTML = '';
    const summaryLines = [];
    for (const item of report.results) {
      const div = document.createElement('div');
      div.className = `case-row ${item.passed ? 'is-pass' : 'is-fail'}`;
      div.textContent = `${item.passed ? '[PASS]' : '[FAIL]'} ${item.name}`;
      summaryLines.push(`${item.passed ? 'PASS' : 'FAIL'}: ${item.name}${item.message ? ` -> ${item.message}` : ''}`);
      if (!item.passed) {
        const sub = document.createElement('div');
        sub.className = 'case-sub';
        sub.textContent = `${item.message || ''}${item.hint ? `\nHint: ${item.hint}` : ''}`;
        div.appendChild(sub);
      }
      body.appendChild(div);
    }
    if (report.ok) {
      const chIndex = state.challenges.findIndex((c) => c.id === ch.id);
      const nextCh = chIndex >= 0 ? state.challenges[chIndex + 1] : null;
      const banner = document.createElement('div');
      banner.className = 'pass-banner pass-banner-enter';
      banner.dir = 'rtl';
      const msg = document.createElement('span');
      msg.className = 'pass-banner-text';
      msg.textContent = `عاش يا ${MEMBER_LABELS[state.member] || state.member}! كل الاختبارات عدت بنجاح.`;
      banner.appendChild(msg);
      if (nextCh) {
        const nextBtn = document.createElement('button');
        nextBtn.type = 'button';
        nextBtn.className = 'btn-primary btn-xs';
        nextBtn.textContent = `التحدي اللي بعده: ${nextCh.titleAr || nextCh.title}`;
        nextBtn.addEventListener('click', () => selectChallenge(nextCh.id));
        banner.appendChild(nextBtn);
      }
      body.appendChild(banner);
    }
    state.lastOutput = summaryLines.join('\n');
    return;
  }

  if (state.activeFile?.category === 'notes') {
    state.notePreviewOpen = !state.notePreviewOpen;
    if (state.notePreviewOpen) {
      el('notePreview').innerHTML = renderMarkdownDocument(el('codeEditor').value);
      el('notePreview').hidden = false;
      el('editorScrollWrap').hidden = true;
      el('primaryRunLabel').textContent = 'تحرير';
    } else {
      el('notePreview').hidden = true;
      el('editorScrollWrap').hidden = false;
      el('primaryRunLabel').textContent = 'معاينة';
    }
    return;
  }

  if (state.activeFile?.category === 'playground') {
    setConsoleExpanded(true);
    setOutput('جاري التشغيل...', 'Executing in Node.js...', 'neutral', 'ltr');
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
      res.ok ? `تم (${res.durationMs}ms)` : res.timedOut ? 'Timeout 3s' : 'خطأ',
      combined,
      res.ok ? 'pass' : 'fail',
      'ltr'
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

async function saveProgress() {
  const res = await api('/api/progress', {
    method: 'POST',
    body: JSON.stringify({
      member: state.member,
      completedTopics: state.progress.completedTopics,
      passedQuizzes: state.progress.passedQuizzes,
    }),
  });
  if (res.ok) {
    refreshGitBadge();
    const squadRes = await api('/api/squad-progress').catch(() => null);
    if (squadRes?.ok) {
      state.squadProgress = squadRes.squad || [];
      renderSquadStrip();
    }
  }
}

function renderSquadStrip() {
  const strip = el('squadProgressStrip');
  if (!strip) return;
  strip.innerHTML = '';
  const totalTopics = JS_ROADMAP.reduce((s, st) => s + st.topics.length, 0);
  for (const row of state.squadProgress) {
    const chip = document.createElement('div');
    chip.className = `squad-chip ${row.member === state.member ? 'is-me' : ''}`;
    chip.innerHTML = `
      <strong>${escapeHtml(MEMBER_LABELS[row.member] || row.member)}</strong>
      <span>${row.completedTopicsCount}/${totalTopics} درس</span>
      <span>·</span>
      <span>${(row.passedChallenges || []).length}/${state.challenges.length} تحدي</span>
    `;
    strip.appendChild(chip);
  }
}

function renderGuidesList() {
  const list = el('guidesList');
  if (!list) return;
  list.innerHTML = '';
  for (const g of state.guides) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `rail-item ${state.tab === 'roadmap' && state.activeGuide === g.slug ? 'is-selected' : ''}`;
    btn.innerHTML = `<span class="rail-label">${escapeHtml(g.title)}</span>`;
    btn.addEventListener('click', () => openGuide(g.slug));
    list.appendChild(btn);
  }
}

function destroyVisualLab() {
  if (state.visualLabInstance) {
    state.visualLabInstance.destroy();
    state.visualLabInstance = null;
  }
}

function ensureVisualLabMounted() {
  const mount = el('visualLabMount');
  if (!mount) return;
  if (!state.visualLabInstance) {
    state.visualLabInstance = mountVisualLab(mount, state.activeVisualLabScenario);
  } else {
    state.visualLabInstance.setScenario(state.activeVisualLabScenario);
  }
  const labBtn = el('openVisualLabBtn');
  if (labBtn) labBtn.classList.toggle('is-selected', state.tab === 'roadmap' && state.isVisualLabActive);
}

async function openVisualLab(scenarioId = 'event-loop') {
  state.activeVisualLabScenario = scenarioId;
  state.isVisualLabActive = true;
  state.activeGuide = null;
  if (state.tab !== 'roadmap') {
    await switchTab('roadmap');
    return;
  }
  el('roadmapView').hidden = true;
  el('guideView').hidden = true;
  el('visualLabView').hidden = false;
  ensureVisualLabMounted();
  renderRoadmapSidebar();
  renderGuidesList();
}

async function openGuide(slug) {
  const res = await api(`/api/guide?name=${encodeURIComponent(slug)}`);
  if (!res.ok) {
    showToast(res.error || 'تعذر فتح الدليل');
    return;
  }
  state.isVisualLabActive = false;
  state.activeGuide = slug;
  destroyVisualLab();
  el('visualLabView').hidden = true;
  el('roadmapView').hidden = true;
  el('guideView').hidden = false;
  el('guideSlugLabel').textContent = `guides/${slug}.md`;
  el('guideContent').innerHTML = renderMarkdownDocument(res.content);
  renderRoadmapSidebar();
  renderGuidesList();
}

function getMomentumMessage(doneCount, totalCount) {
  if (doneCount === 0) return 'ابدأ بأول موضوع في المرحلة الأولى — كل مهندس كبير بدأ من هنا!';
  if (doneCount < 10) return `بداية جامدة يا ${MEMBER_LABELS[state.member] || state.member}! الاستمرارية أهم من السرعة.`;
  if (doneCount < 20) return 'إنت كده دخلت في الجد! كمّل بنفس الرتم وهتفرق معاك جدًا.';
  if (doneCount < totalCount) return 'قربت تقفّل الخريطة كلها — فاضل تكة وتبقى جاهز لمشاريع حقيقية!';
  return 'قفّلت خريطة JavaScript بالكامل! عاش يا بطل!';
}

function renderRoadmapSidebar() {
  const totalTopics = JS_ROADMAP.reduce((s, st) => s + st.topics.length, 0);
  const doneSet = new Set(state.progress.completedTopics);
  const doneCount = doneSet.size;
  el('roadmapProgressText').textContent = `${doneCount} / ${totalTopics}`;

  const list = el('roadmapStageList');
  list.innerHTML = '';
  for (const st of JS_ROADMAP) {
    const stageDone = st.topics.filter((t) => doneSet.has(t.id)).length;
    const allDone = stageDone === st.topics.length;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `rail-item ${state.tab === 'roadmap' && !state.activeGuide && !state.isVisualLabActive && state.activeStageId === st.id ? 'is-selected' : ''}`;
    btn.innerHTML = `
      <span class="rail-item-main">
        <span class="rail-num">${st.number}</span>
        <span class="rail-label">${escapeHtml(st.title)}</span>
      </span>
      <span class="mono-meta">${stageDone}/${st.topics.length}</span>
    `;
    if (allDone) btn.querySelector('.mono-meta').style.color = 'var(--ok)';
    btn.addEventListener('click', () => {
      state.isVisualLabActive = false;
      state.activeGuide = null;
      state.activeStageId = st.id;
      destroyVisualLab();
      el('visualLabView').hidden = true;
      el('guideView').hidden = true;
      el('roadmapView').hidden = false;
      renderRoadmapSidebar();
      renderGuidesList();
      renderRoadmapStage(st.id);
    });
    list.appendChild(btn);
  }
  const labBtn = el('openVisualLabBtn');
  if (labBtn) labBtn.classList.toggle('is-selected', state.tab === 'roadmap' && state.isVisualLabActive);
}

function renderRoadmapStage(stageId) {
  const st = JS_ROADMAP.find((s) => s.id === stageId) || JS_ROADMAP[0];
  state.activeStageId = st.id;

  const totalTopics = JS_ROADMAP.reduce((s, item) => s + item.topics.length, 0);
  const doneSet = new Set(state.progress.completedTopics);
  const passedQuizzesCount = Object.values(state.progress.passedQuizzes).filter((v) => v >= 2).length;
  const pct = totalTopics ? Math.round((doneSet.size / totalTopics) * 100) : 0;

  el('momentumLine').textContent = getMomentumMessage(doneSet.size, totalTopics);
  el('momentumStats').textContent = `${doneSet.size} / ${totalTopics} موضوع · ${passedQuizzesCount} / ${JS_ROADMAP.length} امتحانات`;
  el('roadmapBarFill').style.width = `${pct}%`;
  renderSquadStrip();

  el('rmStageSubtitle').textContent = `المرحلة ${st.number} · ${st.subtitle}`;
  el('rmStageTitle').textContent = st.title;
  el('rmStageSummary').textContent = st.summary;
  el('rmDiagramTitle').textContent = st.diagramTitle;
  el('rmDiagramSvg').innerHTML = st.diagramSvg;

  // Interactive Accordion Micro-Lessons
  const topicsEl = el('rmTopicsList');
  topicsEl.innerHTML = '';
  for (const topic of st.topics) {
    const checked = doneSet.has(topic.id);
    const isOpen = state.openTopics.has(topic.id);
    const card = document.createElement('div');
    card.className = `topic-card ${checked ? 'is-done' : ''} ${isOpen ? 'is-open' : ''}`;
    card.dataset.topicId = topic.id;

    const head = document.createElement('div');
    head.className = 'topic-head';

    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.className = 'topic-check';
    checkbox.checked = checked;
    checkbox.setAttribute('aria-label', `تحديد ${topic.title} كمكتمل`);
    checkbox.addEventListener('change', async (e) => {
      if (e.target.checked) {
        if (!state.progress.completedTopics.includes(topic.id)) state.progress.completedTopics.push(topic.id);
      } else {
        state.progress.completedTopics = state.progress.completedTopics.filter((id) => id !== topic.id);
      }
      renderRoadmapSidebar();
      renderRoadmapStage(st.id);
      await saveProgress();
    });

    const toggle = document.createElement('button');
    toggle.type = 'button';
    toggle.className = 'topic-toggle';
    toggle.setAttribute('aria-expanded', String(isOpen));
    toggle.innerHTML = `
      <span class="topic-text">${escapeHtml(topic.title)}</span>
      <svg class="topic-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>
    `;
    toggle.addEventListener('click', () => {
      if (state.openTopics.has(topic.id)) state.openTopics.delete(topic.id);
      else state.openTopics.add(topic.id);
      renderRoadmapStage(st.id);
    });

    head.appendChild(checkbox);
    head.appendChild(toggle);
    card.appendChild(head);

    if (isOpen) {
      const drawer = document.createElement('div');
      drawer.className = 'topic-drawer';
      drawer.innerHTML = `
        <p class="topic-explain">${escapeHtml(topic.explain)}</p>
        <pre class="topic-code" dir="ltr"><code>${highlightJs(topic.code)}</code></pre>
        <div class="topic-gotcha"><strong>مقلب شهير:</strong> ${escapeHtml(topic.gotcha)}</div>
        <div class="topic-actions">
          <button class="btn-quiet btn-xs js-try-lesson" type="button">جرّب المثال في Playground</button>
          <button class="btn-quiet btn-xs js-ask-lesson" type="button">اسأل المرشد عنه</button>
        </div>
      `;
      drawer.querySelector('.js-try-lesson').addEventListener('click', async () => {
        const res = await api('/api/file/save', {
          method: 'POST',
          body: JSON.stringify({
            member: state.member,
            category: 'playground',
            name: `lesson-${topic.id}.js`,
            content: `// Lesson: ${topic.title}\n${topic.code}\n`,
          }),
        });
        if (res.ok) {
          state.activeFile = { category: 'playground', name: res.fileName };
          showToast(`تم تجهيز ${res.fileName}`);
          await switchTab('myspace');
        }
      });
      drawer.querySelector('.js-ask-lesson').addEventListener('click', () => {
        sendMentorPrompt(
          `اشرحلي درس "${topic.title}" أكتر بمثال مصري واسألني سؤال سريع أتأكد إني فهمته.\nالكود:\n${topic.code}`,
          'chat'
        );
      });
      card.appendChild(drawer);
    }

    topicsEl.appendChild(card);
  }

  // Linked Arena challenges + Visual Lab deep-link
  const STAGE_LAB_MAP = {
    'stage-1-basics': { id: 'memory', label: 'جرّب المختبر البصري: الذاكرة (Stack vs Heap)' },
    'stage-2-data': { id: 'memory', label: 'جرّب المختبر البصري: Value vs Reference' },
    'stage-3-hood': { id: 'closure', label: 'جرّب المختبر البصري: الـ Closure' },
    'stage-4-async': { id: 'event-loop', label: 'جرّب المختبر البصري: الـ Event Loop' },
  };
  const stageLab = STAGE_LAB_MAP[st.id] || null;
  const linksEl = el('rmArenaLinks');
  linksEl.innerHTML = '';
  if (st.arenaLinks.length > 0 || stageLab) {
    linksEl.hidden = false;
    if (st.arenaLinks.length > 0) {
      const tag = document.createElement('span');
      tag.className = 'mono-meta';
      tag.textContent = 'تحديات مرتبطة:';
      linksEl.appendChild(tag);
      for (const chId of st.arenaLinks) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.dir = 'ltr';
        btn.className = 'btn-quiet btn-xs';
        btn.textContent = chId;
        btn.addEventListener('click', async () => {
          state.activeChallengeId = chId;
          switchTab('arena');
        });
        linksEl.appendChild(btn);
      }
    }
    if (stageLab) {
      const labBtn = document.createElement('button');
      labBtn.type = 'button';
      labBtn.className = 'btn-quiet btn-xs';
      labBtn.textContent = stageLab.label;
      labBtn.addEventListener('click', () => openVisualLab(stageLab.id));
      linksEl.appendChild(labBtn);
    }
  } else {
    linksEl.hidden = true;
  }

  // Project box
  el('rmProjectTitle').textContent = st.project.title;
  el('rmProjectDesc').textContent = st.project.description;
  el('rmStartProjectBtn').onclick = async () => {
    const res = await api('/api/file/save', {
      method: 'POST',
      body: JSON.stringify({
        member: state.member,
        category: 'playground',
        name: st.project.fileName,
        content: st.project.starterCode,
      }),
    });
    if (res.ok) {
      state.activeFile = { category: 'playground', name: res.fileName };
      showToast(`تم تجهيز ${res.fileName} في مساحتك!`);
      await switchTab('myspace');
    }
  };

  // Interactive Quiz + Retake
  const savedScore = state.progress.passedQuizzes[st.id];
  const scoreBadge = el('rmQuizScore');
  const picks = state.quizSelections[st.id] || {};
  const hasPicks = Object.keys(picks).length > 0;
  el('rmRetakeQuizBtn').hidden = !hasPicks && typeof savedScore !== 'number';
  el('rmRetakeQuizBtn').onclick = () => {
    state.quizSelections[st.id] = {};
    renderRoadmapStage(st.id);
  };

  if (typeof savedScore === 'number') {
    scoreBadge.textContent = `النتيجة: ${savedScore}/${st.quiz.length}`;
    scoreBadge.className = `result-badge ${savedScore >= 2 ? 'is-pass' : 'is-fail'}`;
  } else {
    scoreBadge.textContent = 'لم يُحل بعد';
    scoreBadge.className = 'result-badge';
  }

  const quizEl = el('rmQuizList');
  quizEl.innerHTML = '';
  st.quiz.forEach((item, qIdx) => {
    const card = document.createElement('div');
    card.className = 'quiz-card';
    const qTitle = document.createElement('div');
    qTitle.className = 'quiz-q';
    qTitle.innerHTML = `${qIdx + 1}. ${inlineMd(item.q)}`;
    card.appendChild(qTitle);

    const optsWrap = document.createElement('div');
    optsWrap.className = 'quiz-options';
    const chosen = picks[qIdx];

    item.options.forEach((optText, oIdx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'quiz-opt';
      if (chosen !== undefined) {
        btn.disabled = true;
        if (oIdx === item.answer) btn.classList.add('is-correct');
        else if (oIdx === chosen) btn.classList.add('is-wrong');
      }
      btn.textContent = optText;
      btn.addEventListener('click', async () => {
        if (!state.quizSelections[st.id]) state.quizSelections[st.id] = {};
        state.quizSelections[st.id][qIdx] = oIdx;
        const answeredCount = Object.keys(state.quizSelections[st.id]).length;
        if (answeredCount === st.quiz.length) {
          const score = st.quiz.filter((qq, i) => state.quizSelections[st.id][i] === qq.answer).length;
          state.progress.passedQuizzes[st.id] = score;
          await saveProgress();
          showToast(score >= 2 ? `عاش! جبت ${score}/${st.quiz.length} في اختبار المرحلة!` : `جبت ${score}/${st.quiz.length} — راجع الشرح وجرّب تاني!`);
        }
        renderRoadmapStage(st.id);
      });
      optsWrap.appendChild(btn);
    });
    card.appendChild(optsWrap);

    if (chosen !== undefined) {
      const exp = document.createElement('div');
      exp.className = 'quiz-explain';
      exp.textContent = `${chosen === item.answer ? 'صح! ' : 'خلي بالك: '}${item.explain}`;
      card.appendChild(exp);
    }
    quizEl.appendChild(card);
  });
}

function appendChatMessage(role, text) {
  const box = el('mentorMessages');
  const div = document.createElement('div');
  div.className = `chat-msg ${role === 'user' ? 'is-user' : 'is-mentor'}`;
  const sender = role === 'user' ? (MEMBER_LABELS[state.member] || 'أنت') : 'المرشد الذكي';
  const bodyHtml = role === 'user' ? escapeHtml(text) : renderSimpleMarkdown(text);
  div.innerHTML = `<span class="chat-sender">${escapeHtml(sender)}</span><div class="chat-body">${bodyHtml}</div>`;
  box.appendChild(div);
  box.scrollTop = box.scrollHeight;
  return div;
}

function createTypingIndicator() {
  const box = el('mentorMessages');
  const div = document.createElement('div');
  div.className = 'chat-msg is-mentor';
  div.innerHTML = `
    <span class="chat-sender">المرشد الذكي</span>
    <div class="typing-row">
      <span class="typing-dots"><span></span><span></span><span></span></span>
      <span class="typing-text">المرشد بيكتب...</span>
    </div>
  `;
  box.appendChild(div);
  box.scrollTop = box.scrollHeight;
  const started = Date.now();
  const timer = setInterval(() => {
    const secs = Math.floor((Date.now() - started) / 1000);
    if (secs >= 3) {
      const label = div.querySelector('.typing-text');
      if (label) label.textContent = `المرشد بيفكر ويكتب... (${secs}ث)`;
    }
  }, 1000);
  return () => {
    clearInterval(timer);
    div.remove();
  };
}

async function sendMentorPrompt(message, mode = 'chat') {
  setMentorOpen(true);
  if (!state.gemini.hasKey) {
    el('geminiSetupPanel').hidden = false;
    el('geminiKeyInput').focus();
    return;
  }

  const cleanMsg = message.trim();
  if (!cleanMsg) return;

  appendChatMessage('user', cleanMsg);
  const sendBtn = el('mentorSendBtn');
  const inputEl = el('mentorInput');
  sendBtn.disabled = true;
  inputEl.disabled = true;
  const stopTyping = createTypingIndicator();

  try {
    const ch = state.challenges.find((c) => c.id === state.activeChallengeId);
    const activeCode =
      state.activeFile && !el('codingView').hidden
        ? el('codeEditor').value
        : ch
          ? `// Challenge not grabbed yet: ${ch.id}\n// Summary: ${ch.summaryAr || ch.title}\n`
          : '';
    const res = await api('/api/gemini/chat', {
      method: 'POST',
      body: JSON.stringify({
        message: cleanMsg,
        mode,
        history: state.chatHistory,
        context: {
          member: state.member,
          surface: state.tab,
          fileName: state.activeFile?.name || (ch ? `${ch.id}.js` : ''),
          challengeTitle: state.tab === 'arena' && ch ? `${ch.id} (${ch.title})` : '',
          code: activeCode,
          lastOutput: state.lastOutput,
        },
      }),
    });

    stopTyping();
    if (!res.ok) {
      appendChatMessage('model', `تنبيه: ${res.error}`);
      return;
    }

    state.chatHistory.push({ role: 'user', text: cleanMsg }, { role: 'model', text: res.reply });
    appendChatMessage('model', res.reply);
  } catch (err) {
    stopTyping();
    appendChatMessage('model', `تنبيه: ${err?.message || 'حصلت مشكلة في الاتصال بالسيرفر.'}`);
  } finally {
    sendBtn.disabled = false;
    inputEl.disabled = false;
    inputEl.focus();
  }
}

async function switchTab(nextTab) {
  if (nextTab !== 'roadmap') state.isVisualLabActive = false;
  state.tab = nextTab;
  document.querySelectorAll('.nav-tab').forEach((b) => {
    const active = b.dataset.tab === nextTab;
    b.classList.toggle('is-active', active);
    b.setAttribute('aria-selected', String(active));
  });
  el('arenaSidebar').hidden = nextTab !== 'arena';
  el('roadmapSidebar').hidden = nextTab !== 'roadmap';
  el('myspaceSidebar').hidden = nextTab !== 'myspace';
  await loadState({ keepSelection: true });
}

function wireEvents() {
  document.querySelectorAll('.nav-tab').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const nextTab = btn.dataset.tab;
      if (nextTab === state.tab) return;
      await switchTab(nextTab);
    });
  });

  el('memberMenuBtn').addEventListener('click', (e) => {
    e.stopPropagation();
    setMemberMenuOpen(el('memberMenu').hidden);
  });
  document.addEventListener('click', (e) => {
    if (!el('memberDropdown').contains(e.target)) {
      setMemberMenuOpen(false);
    }
  });

  window.addEventListener('focus', async () => {
    if (!state.activeFile || state.dirty) return;
    const res = await api(
      `/api/file?member=${encodeURIComponent(state.member)}&category=${encodeURIComponent(state.activeFile.category)}&name=${encodeURIComponent(state.activeFile.name)}`
    ).catch(() => null);
    if (res?.ok && res.content !== el('codeEditor').value) {
      el('codeEditor').value = res.content;
      syncEditorView();
      showToast('تم تحديث الملف تلقائيًا من الهارد');
    }
  });

  el('fontDecBtn').addEventListener('click', () => applyEditorFontSize(state.editorFontSize - 1));
  el('fontIncBtn').addEventListener('click', () => applyEditorFontSize(state.editorFontSize + 1));

  el('toggleMentorBtn').addEventListener('click', () => setMentorOpen(el('mentorDrawer').hidden));
  el('closeMentorBtn').addEventListener('click', () => setMentorOpen(false));
  el('drawerBackdrop').addEventListener('click', () => setMentorOpen(false));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (!el('mentorDrawer').hidden) setMentorOpen(false);
      if (!el('memberMenu').hidden) setMemberMenuOpen(false);
    }
  });

  el('toggleBriefBtn').addEventListener('click', () => {
    el('challengeBrief').hidden = !el('challengeBrief').hidden;
    if (!el('challengeBrief').hidden) el('peerPanel').hidden = true;
  });

  el('backToRoadmapBtn').addEventListener('click', () => {
    state.isVisualLabActive = false;
    state.activeGuide = null;
    destroyVisualLab();
    el('visualLabView').hidden = true;
    el('guideView').hidden = true;
    el('roadmapView').hidden = false;
    renderRoadmapSidebar();
    renderGuidesList();
    renderRoadmapStage(state.activeStageId);
  });

  el('openVisualLabBtn')?.addEventListener('click', () => openVisualLab(state.activeVisualLabScenario));

  el('introAskMentorBtn')?.addEventListener('click', () => {
    const ch = state.challenges.find((c) => c.id === state.activeChallengeId);
    if (!ch) return;
    sendMentorPrompt(
      `اشرحلي فكرة تحدي "${ch.titleAr || ch.title}" (${ch.id}) وإزاي أفكر فيه خطوة بخطوة من غير ما تكتبلي الحل.`,
      'hint'
    );
  });

  // Peer Solutions Comparison (with Spoiler Guard)
  const loadPeerSolution = async (peerMember) => {
    const chId = state.activeChallengeId;
    if (!chId) return;
    const body = el('peerBody');
    const res = await api(`/api/arena/peer?member=${encodeURIComponent(peerMember)}&challengeId=${encodeURIComponent(chId)}`);
    if (!res.ok || !res.exists) {
      body.innerHTML = `<p class="dialog-note">${escapeHtml(MEMBER_LABELS[peerMember] || peerMember)} لسه مبدأش التحدي ده.</p>`;
      return;
    }
    body.innerHTML = `
      <div class="dialog-note">اضغط كشف عشان تشوف حل ${escapeHtml(MEMBER_LABELS[peerMember] || peerMember)} (للمقارنة بعد ما تحاول بنفسك):</div>
      <button id="revealPeerCodeBtn" class="btn-quiet btn-xs" type="button">كشف الكود</button>
      <pre id="peerCodePre" class="peer-code" hidden><code>${highlightJs(res.content)}</code></pre>
    `;
    el('revealPeerCodeBtn').addEventListener('click', () => {
      el('peerCodePre').hidden = false;
      el('revealPeerCodeBtn').hidden = true;
    });
  };

  el('togglePeerBtn').addEventListener('click', async () => {
    const panel = el('peerPanel');
    panel.hidden = !panel.hidden;
    if (panel.hidden) return;
    el('challengeBrief').hidden = true;

    const others = state.members.filter((m) => m !== state.member);
    const tabs = el('peerTabs');
    tabs.innerHTML = '';
    others.forEach((m, idx) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = `btn-quiet btn-xs ${idx === 0 ? 'is-selected' : ''}`;
      b.textContent = MEMBER_LABELS[m] || m;
      b.addEventListener('click', () => loadPeerSolution(m));
      tabs.appendChild(b);
    });
    if (others[0]) await loadPeerSolution(others[0]);
  });

  el('closePeerBtn').addEventListener('click', () => {
    el('peerPanel').hidden = true;
  });

  // 2-Click Inline Confirmation Helper (zero ugly window.confirm!)
  const bindTwoClickAction = (btnId, defaultLabel, armedLabel, onConfirm) => {
    let armed = false;
    let timer = null;
    const btn = el(btnId);
    btn.addEventListener('click', async () => {
      if (!armed) {
        armed = true;
        btn.textContent = armedLabel;
        btn.classList.add('btn-confirm-arm');
        timer = setTimeout(() => {
          armed = false;
          btn.textContent = defaultLabel;
          btn.classList.remove('btn-confirm-arm');
        }, 3000);
        return;
      }
      clearTimeout(timer);
      armed = false;
      btn.textContent = defaultLabel;
      btn.classList.remove('btn-confirm-arm');
      await onConfirm();
    });
  };

  bindTwoClickAction('resetStarterBtn', 'إعادة للبداية', 'متأكد؟ اضغط تاني', async () => {
    if (!state.activeChallengeId) return;
    const res = await api('/api/arena/grab', {
      method: 'POST',
      body: JSON.stringify({ member: state.member, challengeId: state.activeChallengeId, force: true }),
    });
    if (res.ok) {
      el('codeEditor').value = res.content;
      syncEditorView();
      setDirty(false);
      showToast('تمت إعادة التحدي لنقطة البداية');
      refreshGitBadge();
    }
  });

  bindTwoClickAction('deleteFileBtn', 'حذف', 'تأكيد الحذف؟', async () => {
    if (!state.activeFile || state.activeFile.category === 'challenges') return;
    const res = await api('/api/file/delete', {
      method: 'POST',
      body: JSON.stringify({
        member: state.member,
        category: state.activeFile.category,
        name: state.activeFile.name,
      }),
    });
    if (res.ok) {
      showToast(`تم حذف ${res.deleted}`);
      state.activeFile = null;
      await loadState({ keepSelection: false });
    } else {
      showToast(res.error || 'تعذر الحذف');
    }
  });

  el('toggleConsoleBtn').addEventListener('click', () => {
    setConsoleExpanded(el('consolePane').classList.contains('is-collapsed'));
  });

  const editor = el('codeEditor');
  const gutter = el('lineNumbers');
  const highlight = el('codeHighlight');
  editor.addEventListener('input', () => {
    setDirty(true);
    syncEditorView();
  });
  editor.addEventListener('scroll', () => {
    gutter.scrollTop = editor.scrollTop;
    highlight.scrollTop = editor.scrollTop;
    highlight.scrollLeft = editor.scrollLeft;
  });
  editor.addEventListener('click', updateCursorPos);
  editor.addEventListener('keyup', updateCursorPos);
  editor.addEventListener('keydown', async (e) => {
    if (e.key === 'Tab') {
      e.preventDefault();
      const start = editor.selectionStart;
      const end = editor.selectionEnd;
      editor.value = `${editor.value.slice(0, start)}  ${editor.value.slice(end)}`;
      editor.selectionStart = editor.selectionEnd = start + 2;
      setDirty(true);
      syncEditorView();
      return;
    }
    if ((e.ctrlKey || e.metaKey) && (e.code === 'KeyS' || e.key.toLowerCase() === 's')) {
      e.preventDefault();
      await saveCurrentFile();
      return;
    }
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault();
      await runPrimaryAction();
      return;
    }
    if (editor.classList.contains('is-plain-rtl')) return;

    const val = editor.value;
    const start = editor.selectionStart;
    const end = editor.selectionEnd;
    const pairs = { '(': ')', '[': ']', '{': '}', '"': '"', "'": "'", '`': '`' };
    const closers = new Set([')', ']', '}']);

    if (e.key === 'Enter' && !e.shiftKey && !e.ctrlKey && !e.metaKey) {
      e.preventDefault();
      const lineStart = val.lastIndexOf('\n', start - 1) + 1;
      const lineBefore = val.slice(lineStart, start);
      const indentMatch = lineBefore.match(/^(\s*)/);
      const baseIndent = indentMatch ? indentMatch[1] : '';
      const charBefore = val[start - 1] || '';
      const charAfter = val[end] || '';
      if (charBefore === '{' && charAfter === '}') {
        const inner = `\n${baseIndent}  \n${baseIndent}`;
        editor.value = val.slice(0, start) + inner + val.slice(end);
        editor.selectionStart = editor.selectionEnd = start + 1 + baseIndent.length + 2;
      } else {
        const extra = charBefore === '{' ? '  ' : '';
        const insertion = `\n${baseIndent}${extra}`;
        editor.value = val.slice(0, start) + insertion + val.slice(end);
        editor.selectionStart = editor.selectionEnd = start + insertion.length;
      }
      setDirty(true);
      syncEditorView();
      return;
    }

    if (Object.hasOwn(pairs, e.key) && !e.ctrlKey && !e.metaKey && !e.altKey) {
      const closeChar = pairs[e.key];
      if (start !== end) {
        e.preventDefault();
        const selected = val.slice(start, end);
        editor.value = val.slice(0, start) + e.key + selected + closeChar + val.slice(end);
        editor.selectionStart = start + 1;
        editor.selectionEnd = end + 1;
        setDirty(true);
        syncEditorView();
        return;
      }
      const isQuote = e.key === '"' || e.key === "'" || e.key === '`';
      if (isQuote && val[start] === e.key) {
        e.preventDefault();
        editor.selectionStart = editor.selectionEnd = start + 1;
        updateCursorPos();
        return;
      }
      const nextChar = val[start] || '';
      if (isQuote && nextChar && !/[\s)\]},;:]/.test(nextChar)) return;
      e.preventDefault();
      editor.value = val.slice(0, start) + e.key + closeChar + val.slice(end);
      editor.selectionStart = editor.selectionEnd = start + 1;
      setDirty(true);
      syncEditorView();
      return;
    }

    if (closers.has(e.key) && start === end && val[start] === e.key && !e.ctrlKey && !e.metaKey) {
      e.preventDefault();
      editor.selectionStart = editor.selectionEnd = start + 1;
      updateCursorPos();
      return;
    }

    if (e.key === 'Backspace' && start === end && start > 0 && !e.ctrlKey && !e.metaKey) {
      const prevChar = val[start - 1];
      const nextChar = val[start];
      if (pairs[prevChar] === nextChar) {
        e.preventDefault();
        editor.value = val.slice(0, start - 1) + val.slice(start + 1);
        editor.selectionStart = editor.selectionEnd = start - 1;
        setDirty(true);
        syncEditorView();
      }
    }
  });

  el('saveFileBtn').addEventListener('click', () => saveCurrentFile());
  el('primaryRunBtn').addEventListener('click', () => runPrimaryAction());
  el('askErrorBtn').addEventListener('click', () => {
    sendMentorPrompt('فهمني الخطأ اللي طلع في النتيجة دي سببه إيه من غير ما تحرقلي الحل.', 'error');
  });

  el('grabBtn').addEventListener('click', async () => {
    if (!state.activeChallengeId) return;
    const res = await api('/api/arena/grab', {
      method: 'POST',
      body: JSON.stringify({ member: state.member, challengeId: state.activeChallengeId }),
    });
    if (res.ok) {
      showToast('تم نسخ التحدي — ابدأ حل!');
      await loadState({ keepSelection: true });
    }
  });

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
      .map((h, i) => `<div><strong>Hint ${i + 1}:</strong> ${escapeHtml(h)}</div>`)
      .join('');
  });

  const bindInlineCreate = (btnId, formId, inputId, category, starter) => {
    el(btnId).addEventListener('click', () => {
      const form = el(formId);
      form.hidden = !form.hidden;
      if (!form.hidden) el(inputId).focus();
    });
    el(formId).addEventListener('submit', async (e) => {
      e.preventDefault();
      const raw = el(inputId).value.trim();
      if (!raw) return;
      const res = await api('/api/file/save', {
        method: 'POST',
        body: JSON.stringify({ member: state.member, category, name: raw, content: starter }),
      });
      if (res.ok) {
        el(inputId).value = '';
        el(formId).hidden = true;
        await loadState({ keepSelection: false });
        await openPersonalFile(category, res.fileName);
        showToast(`تم إنشاء ${res.fileName}`);
      } else {
        showToast(res.error || 'اسم الملف غير صالح');
      }
    });
  };

  bindInlineCreate(
    'showNewPlaygroundBtn',
    'newPlaygroundForm',
    'newPlaygroundInput',
    'playground',
    '// Try any JS snippet here and press Ctrl+Enter\nconsole.log("Hello JS!");\n'
  );
  bindInlineCreate('showNewNoteBtn', 'newNoteForm', 'newNoteInput', 'notes', '# ملخص جديد\n\n- ');

  el('toggleKeySetupBtn').addEventListener('click', () => {
    const panel = el('geminiSetupPanel');
    panel.hidden = !panel.hidden;
    if (!panel.hidden) {
      el('geminiFormFeedback').textContent = state.gemini.hasKey
        ? `مفتاح محفوظ (${state.gemini.keyPreview}) · ${state.gemini.model}`
        : '';
      el('geminiFormFeedback').className = 'form-note';
      el('geminiKeyInput').focus();
    }
  });
  el('closeKeySetupBtn').addEventListener('click', () => {
    el('geminiSetupPanel').hidden = true;
  });

  el('geminiForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = el('saveGeminiBtn');
    const fb = el('geminiFormFeedback');
    btn.disabled = true;
    btn.textContent = 'جاري الاختبار...';
    fb.textContent = 'بنتأكد من المفتاح ونختار أسرع موديل Flash...';
    fb.className = 'form-note';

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
        fb.className = 'form-note is-error';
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
      renderMentorSetupState();
      showToast(`المرشد جاهز (${res.model})`);
    } finally {
      btn.disabled = false;
      btn.textContent = 'اختبار وتفعيل المرشد';
    }
  });

  el('mentorForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const input = el('mentorInput');
    const msg = input.value;
    input.value = '';
    await sendMentorPrompt(msg, 'chat');
  });

  document.querySelectorAll('.pill-action').forEach((btn) => {
    btn.addEventListener('click', () => {
      const prompts = {
        hint: 'اديني تلميح ذكي على الكود اللي فاتحه دلوقتي من غير الحل الكامل.',
        error: 'فهمني الـ Error أو نتيجة الاختبار اللي طلعتلي دي.',
        under_hood: 'ارسملي بالـ ASCII إيه اللي بيحصل تحت الكبوت في الكود ده.',
        roast: 'اعمل مراجعة لطيفة للكود ده وقولي إزاي أنضّفه.',
      };
      const mode = btn.dataset.mode;
      sendMentorPrompt(prompts[mode] || 'ساعدني أفهم الكود ده', mode);
    });
  });

  el('clearChatBtn').addEventListener('click', () => {
    state.chatHistory = [];
    el('mentorMessages').innerHTML =
      '<div class="chat-msg is-mentor"><div class="chat-sender">المرشد الذكي</div><div class="chat-body">صفحة جديدة! اسألني في أي وقت.</div></div>';
  });

  document.querySelectorAll('[data-close-dialog]').forEach((btn) => {
    btn.addEventListener('click', () => el(btn.dataset.closeDialog).close());
  });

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

  el('openSyncBtn').addEventListener('click', async () => {
    if (state.dirty) await saveCurrentFile({ silent: true });
    const git = await api(`/api/git/status?member=${encodeURIComponent(state.member)}`);
    state.git = git;
    renderTopbar();

    const list = el('syncFilesList');
    list.innerHTML = '';
    const changes = git.memberChanges || [];
    if (changes.length === 0) {
      list.innerHTML = '<div class="dialog-note">مفيش تعديلات جديدة في فولدرك دلوقتي.</div>';
    } else {
      for (const item of changes) {
        const row = document.createElement('div');
        row.className = 'sync-row';
        row.innerHTML = `<span dir="ltr">${escapeHtml(item.path)}</span><span class="mono-meta">${escapeHtml(item.status)}</span>`;
        list.appendChild(row);
      }
    }
    el('syncCommitInput').value = git.suggestedMessage || `${state.member}: study update`;
    el('syncFeedback').textContent = '';
    el('syncFeedback').className = 'form-note';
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
    fb.className = 'form-note';
    try {
      const res = await api('/api/git/sync', {
        method: 'POST',
        body: JSON.stringify({
          member: state.member,
          message: el('syncCommitInput').value,
        }),
      });
      fb.textContent = res.message || (res.ok ? 'تم الرفع!' : 'فشل الرفع');
      fb.className = `form-note ${res.ok ? '' : 'is-error'}`;
      if (res.ok) {
        showToast(res.message);
        await refreshGitBadge();
      }
    } finally {
      btn.disabled = false;
      btn.textContent = 'حفظ ورفع الشغل';
    }
  });

  // Focus Timer (25:00 study session)
  const formatTimer = (sec) => {
    const m = String(Math.floor(sec / 60)).padStart(2, '0');
    const s = String(sec % 60).padStart(2, '0');
    return `${m}:${s}`;
  };
  const renderFocusTimer = () => {
    const btn = el('focusTimerBtn');
    const resetBtn = el('focusTimerResetBtn');
    if (!btn) return;
    btn.textContent = formatTimer(state.focusRemainingSec);
    btn.classList.toggle('is-running', state.focusInterval !== null);
    if (resetBtn) resetBtn.hidden = state.focusRemainingSec === 25 * 60 && state.focusInterval === null;
  };
  const stopFocusTimer = () => {
    if (state.focusInterval !== null) {
      clearInterval(state.focusInterval);
      state.focusInterval = null;
    }
  };
  el('focusTimerBtn')?.addEventListener('click', () => {
    if (state.focusInterval !== null) {
      stopFocusTimer();
      renderFocusTimer();
      return;
    }
    state.focusInterval = setInterval(() => {
      if (state.focusRemainingSec > 0) {
        state.focusRemainingSec -= 1;
        renderFocusTimer();
      } else {
        stopFocusTimer();
        state.focusRemainingSec = 25 * 60;
        renderFocusTimer();
        showToast('انتهت جلسة التركيز (25 دقيقة)! خدلك بريك سريع.');
      }
    }, 1000);
    renderFocusTimer();
  });
  el('focusTimerResetBtn')?.addEventListener('click', () => {
    stopFocusTimer();
    state.focusRemainingSec = 25 * 60;
    renderFocusTimer();
  });
  renderFocusTimer();

  // Command Palette (Ctrl+K / Cmd+K)
  const buildCommandItems = () => {
    const items = [];
    for (const ch of state.challenges) {
      items.push({
        group: 'التحديات',
        kind: 'تحدي',
        label: `${ch.id.slice(0, 2)} · ${ch.titleAr || ch.title}`,
        sub: ch.summaryAr || LEVEL_LABELS[ch.level] || ch.level,
        keywords: `${ch.id} ${ch.title} ${ch.titleAr || ''} ${ch.summaryAr || ''} ${(ch.exports || []).join(' ')} ${ch.level}`,
        run: async () => {
          state.activeChallengeId = ch.id;
          if (state.tab === 'arena') await selectChallenge(ch.id);
          else await switchTab('arena');
        },
      });
    }
    for (const sc of VISUAL_LAB_SCENARIOS) {
      items.push({
        group: 'المختبر البصري',
        kind: 'مختبر بصري',
        label: sc.label,
        sub: sc.title,
        keywords: `${sc.id} ${sc.label} ${sc.title} ${sc.subtitle} visual lab محاكاة تحت الكبوت`,
        run: () => openVisualLab(sc.id),
      });
    }
    for (const st of JS_ROADMAP) {
      items.push({
        group: 'خريطة JS',
        kind: 'مرحلة',
        label: `${st.number} · ${st.title}`,
        sub: st.subtitle,
        keywords: `${st.title} ${st.subtitle} ${st.summary} ${st.id}`,
        run: async () => {
          state.isVisualLabActive = false;
          state.activeGuide = null;
          state.activeStageId = st.id;
          destroyVisualLab();
          if (state.tab === 'roadmap') {
            el('visualLabView').hidden = true;
            el('guideView').hidden = true;
            el('roadmapView').hidden = false;
            renderRoadmapSidebar();
            renderGuidesList();
            renderRoadmapStage(st.id);
          } else {
            await switchTab('roadmap');
          }
        },
      });
      for (const topic of st.topics) {
        items.push({
          group: 'دروس الخريطة',
          kind: 'درس',
          label: topic.title,
          sub: `${st.number} · ${st.title}`,
          keywords: `${topic.title} ${topic.id} ${topic.explain} ${topic.gotcha} ${topic.code} ${st.title}`,
          run: async () => {
            state.isVisualLabActive = false;
            state.activeGuide = null;
            state.activeStageId = st.id;
            state.openTopics.add(topic.id);
            destroyVisualLab();
            if (state.tab === 'roadmap') {
              el('visualLabView').hidden = true;
              el('guideView').hidden = true;
              el('roadmapView').hidden = false;
              renderRoadmapSidebar();
              renderGuidesList();
              renderRoadmapStage(st.id);
            } else {
              await switchTab('roadmap');
            }
            requestAnimationFrame(() => {
              document
                .querySelector(`.topic-card[data-topic-id="${CSS.escape(topic.id)}"]`)
                ?.scrollIntoView({ behavior: 'smooth', block: 'center' });
            });
          },
        });
      }
    }
    for (const g of state.guides) {
      items.push({
        group: 'المكتبة والمراجع',
        kind: 'دليل',
        label: g.title,
        sub: `guides/${g.slug}.md`,
        keywords: `${g.title} ${g.slug} دليل مرجع guide`,
        run: async () => {
          if (state.tab !== 'roadmap') await switchTab('roadmap');
          await openGuide(g.slug);
        },
      });
    }
    for (const name of state.files.playground || []) {
      items.push({
        group: 'مساحتي',
        kind: 'Playground',
        label: name,
        dir: 'ltr',
        sub: `squad/${state.member}/playground/${name}`,
        keywords: `${name} playground كود`,
        run: async () => {
          state.activeFile = { category: 'playground', name };
          if (state.tab === 'myspace') await openPersonalFile('playground', name);
          else await switchTab('myspace');
        },
      });
    }
    for (const name of state.files.notes || []) {
      items.push({
        group: 'مساحتي',
        kind: 'ملخص',
        label: name,
        dir: 'ltr',
        sub: `squad/${state.member}/notes/${name}`,
        keywords: `${name} notes ملخص`,
        run: async () => {
          state.activeFile = { category: 'notes', name };
          if (state.tab === 'myspace') await openPersonalFile('notes', name);
          else await switchTab('myspace');
        },
      });
    }
    items.push(
      {
        group: 'أوامر سريعة',
        kind: 'أمر',
        label: 'فتح / إغلاق المرشد الذكي',
        keywords: 'mentor ai gemini مرشد ذكي',
        run: () => setMentorOpen(el('mentorDrawer').hidden),
      },
      {
        group: 'أوامر سريعة',
        kind: 'أمر',
        label: 'Git Sync — رفع وسحب الشغل',
        keywords: 'git sync push pull رفع سحب',
        run: () => el('openSyncBtn').click(),
      },
      {
        group: 'أوامر سريعة',
        kind: 'أمر',
        label: 'تبديل المظهر (داكن / فاتح)',
        keywords: 'theme dark light مظهر داكن فاتح',
        run: () => el('themeToggleBtn').click(),
      }
    );
    return items;
  };

  const runCommandItem = async (item) => {
    if (!item) return;
    el('cmdPalette').close();
    if (state.dirty) await saveCurrentFile({ silent: true });
    await item.run();
  };

  const updateCmdSelection = (nextIndex) => {
    const count = state.cmdItemsCache.length;
    if (count === 0) return;
    state.cmdSelectedIndex = ((nextIndex % count) + count) % count;
    const buttons = el('cmdResults').querySelectorAll('.cmd-item');
    buttons.forEach((btn, idx) => {
      const selected = idx === state.cmdSelectedIndex;
      btn.classList.toggle('is-selected', selected);
      btn.setAttribute('aria-selected', String(selected));
      if (selected) btn.scrollIntoView({ block: 'nearest' });
    });
  };

  const renderCmdResults = (query) => {
    const normQuery = normalizeSearch(query);
    const clearBtn = el('cmdClearBtn');
    if (clearBtn) clearBtn.hidden = !query.trim();

    const all = buildCommandItems();
    let results = [];
    if (!normQuery) {
      const pick = (group, max) => all.filter((it) => it.group === group).slice(0, max);
      results = [
        ...pick('المختبر البصري', 3),
        ...pick('التحديات', 5),
        ...pick('خريطة JS', 4),
        ...pick('المكتبة والمراجع', 4),
        ...pick('مساحتي', 4),
        ...pick('أوامر سريعة', 3),
      ];
    } else {
      const tokens = normQuery.split(' ').filter(Boolean);
      const scored = [];
      for (const it of all) {
        const normLabel = normalizeSearch(it.label);
        const normSub = normalizeSearch(it.sub);
        const normKw = normalizeSearch(it.keywords);
        const normKind = normalizeSearch(it.kind);
        const haystack = `${normLabel} ${normSub} ${normKw} ${normKind}`;
        if (!tokens.every((t) => haystack.includes(t))) continue;
        let score = 0;
        if (normLabel.startsWith(normQuery)) score = 3;
        else if (normLabel.includes(normQuery)) score = 2;
        else if (tokens.every((t) => normLabel.includes(t))) score = 1;
        scored.push({ it, score });
      }
      scored.sort((a, b) => b.score - a.score);
      results = scored.slice(0, 24).map((s) => s.it);
    }

    state.cmdItemsCache = results;
    if (state.cmdSelectedIndex >= state.cmdItemsCache.length) state.cmdSelectedIndex = 0;

    const countEl = el('cmdCount');
    if (countEl) {
      countEl.textContent =
        state.cmdItemsCache.length === 0
          ? 'مفيش نتائج'
          : normQuery
            ? `${state.cmdItemsCache.length} نتيجة`
            : `اقتراحات سريعة (${state.cmdItemsCache.length})`;
    }

    const listEl = el('cmdResults');
    listEl.innerHTML = '';
    if (state.cmdItemsCache.length === 0) {
      listEl.innerHTML = '<div class="cmd-empty">مفيش نتائج مطابقة — جرّب كلمة تانية (زي Closure أو Async أو فاتورة).</div>';
      return;
    }

    let lastGroup = null;
    state.cmdItemsCache.forEach((item, idx) => {
      if (!normQuery && item.group !== lastGroup) {
        lastGroup = item.group;
        const header = document.createElement('div');
        header.className = 'cmd-group-label';
        header.textContent = item.group;
        listEl.appendChild(header);
      }

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.role = 'option';
      btn.setAttribute('aria-selected', String(idx === state.cmdSelectedIndex));
      btn.className = `cmd-item ${idx === state.cmdSelectedIndex ? 'is-selected' : ''}`;
      btn.innerHTML = `
        <span class="cmd-item-main">
          <span class="cmd-item-title"${item.dir === 'ltr' ? ' dir="ltr"' : ''}>${escapeHtml(item.label)}</span>
          ${item.sub ? `<span class="cmd-item-sub"${item.dir === 'ltr' ? ' dir="ltr"' : ''}>${escapeHtml(item.sub)}</span>` : ''}
        </span>
        <span class="cmd-kind">${escapeHtml(item.kind)}</span>
      `;
      btn.addEventListener('pointerenter', () => {
        if (state.cmdSelectedIndex !== idx) updateCmdSelection(idx);
      });
      btn.addEventListener('click', () => runCommandItem(item));
      listEl.appendChild(btn);
    });
  };

  const openCommandPalette = () => {
    const dialog = el('cmdPalette');
    const input = el('cmdInput');
    if (!dialog || !input) return;
    if (document.activeElement === el('openCmdBtn')) el('openCmdBtn').blur();
    state.cmdSelectedIndex = 0;
    input.value = '';
    renderCmdResults('');
    if (!dialog.open) dialog.showModal();
    input.focus();
  };

  el('openCmdBtn')?.addEventListener('click', openCommandPalette);
  el('cmdCloseBtn')?.addEventListener('click', () => el('cmdPalette')?.close());
  el('cmdClearBtn')?.addEventListener('click', () => {
    const input = el('cmdInput');
    if (!input) return;
    input.value = '';
    state.cmdSelectedIndex = 0;
    renderCmdResults('');
    input.focus();
  });
  for (const dialogId of ['cmdPalette', 'syncDialog']) {
    el(dialogId)?.addEventListener('click', (e) => {
      if (e.target === e.currentTarget) e.currentTarget.close();
    });
  }
  el('cmdInput')?.addEventListener('input', (e) => {
    state.cmdSelectedIndex = 0;
    renderCmdResults(e.target.value);
  });
  el('cmdInput')?.addEventListener('keydown', async (e) => {
    const count = state.cmdItemsCache.length;
    if (e.key === 'ArrowDown' && count > 0) {
      e.preventDefault();
      updateCmdSelection(state.cmdSelectedIndex + 1);
    } else if (e.key === 'ArrowUp' && count > 0) {
      e.preventDefault();
      updateCmdSelection(state.cmdSelectedIndex - 1);
    } else if (e.key === 'Enter' && count > 0) {
      e.preventDefault();
      e.stopPropagation();
      const chosen = state.cmdItemsCache[state.cmdSelectedIndex] || state.cmdItemsCache[0];
      await runCommandItem(chosen);
    }
  });
  document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && (e.code === 'KeyK' || e.key.toLowerCase() === 'k')) {
      e.preventDefault();
      const dialog = el('cmdPalette');
      if (dialog?.open) dialog.close();
      else openCommandPalette();
    }
  });
}

initTheme();
wireEvents();
loadState();
