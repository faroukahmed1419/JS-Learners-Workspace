// Interactive execution visualizer for JS Squad Studio (zero dependencies).

export const VISUAL_LAB_SCENARIOS = [
  {
    id: 'event-loop',
    label: 'الـ Event Loop',
    title: 'تحت الكبوت: رحلة الـ Event Loop والـ Microtasks',
    subtitle: 'ليه Promise.then بيشتغل قبل setTimeout(..., 0) حتى لو الاتنين صفر؟ شوف بعينك خطوة بخطوة.',
    code: [
      "console.log('1: Start');",
      "setTimeout(() => console.log('2: Timeout'), 0);",
      "Promise.resolve().then(() => console.log('3: Microtask'));",
      "console.log('4: End');",
    ],
    steps: [
      {
        line: 0,
        boxes: [
          { title: 'Call Stack', tone: 'accent', items: ['main()', "console.log('1: Start')"] },
          { title: 'Web / Node API', items: [] },
          { title: 'Microtasks (VIP)', items: [] },
          { title: 'Task Queue', items: [] },
          { title: 'Console Output', tone: 'ok', fullWidth: true, items: ['1: Start'] },
        ],
        note: 'الخطوة 1: أي كود Sync بيدخل الـ Call Stack فوراً. console.log الأولى اشتغلت وطبعت "1: Start" على طول.',
      },
      {
        line: 1,
        boxes: [
          { title: 'Call Stack', tone: 'accent', items: ['main()', 'setTimeout(cb2, 0)'] },
          { title: 'Web / Node API', tone: 'warn', items: ['Timer 0ms -> cb2'] },
          { title: 'Microtasks (VIP)', items: [] },
          { title: 'Task Queue', items: ['cb2: Timeout'] },
          { title: 'Console Output', tone: 'ok', fullWidth: true, items: ['1: Start'] },
        ],
        note: 'الخطوة 2: setTimeout مش بيوقف التنفيذ! بيسيب الـ Callback للـ Timer API ولما يخلص (حتى لو 0ms) بينتقل لطابور الـ Task Queue يستنى دوره.',
      },
      {
        line: 2,
        boxes: [
          { title: 'Call Stack', tone: 'accent', items: ['main()', 'Promise.then(cb3)'] },
          { title: 'Web / Node API', items: [] },
          { title: 'Microtasks (VIP)', tone: 'warn', items: ['cb3: Microtask'] },
          { title: 'Task Queue', items: ['cb2: Timeout'] },
          { title: 'Console Output', tone: 'ok', fullWidth: true, items: ['1: Start'] },
        ],
        note: 'الخطوة 3: Promise.resolve().then() بيدخل طابور VIP اسمه Microtasks Queue — أولويته أعلى من الـ Task Queue العادي.',
      },
      {
        line: 3,
        boxes: [
          { title: 'Call Stack', items: ['(Empty)'] },
          { title: 'Web / Node API', items: [] },
          { title: 'Microtasks (VIP)', tone: 'warn', items: ['cb3: Microtask'] },
          { title: 'Task Queue', items: ['cb2: Timeout'] },
          { title: 'Console Output', tone: 'ok', fullWidth: true, items: ['1: Start', '4: End'] },
        ],
        note: 'الخطوة 4: السطر الرابع Sync فطبع "4: End" وخرج، وكده الـ Call Stack فضي تماماً. دلوقتي يبدأ دور الـ Event Loop!',
      },
      {
        line: 2,
        boxes: [
          { title: 'Call Stack', tone: 'accent', items: ['cb3: Microtask'] },
          { title: 'Web / Node API', items: [] },
          { title: 'Microtasks (VIP)', items: [] },
          { title: 'Task Queue', items: ['cb2: Timeout'] },
          { title: 'Console Output', tone: 'ok', fullWidth: true, items: ['1: Start', '4: End', '3: Microtask'] },
        ],
        note: 'الخطوة 5: قاعدة ذهبية — الـ Event Loop بيفضي طابور الـ Microtasks كله الأول قبل ما يبص على الـ Task Queue. فطبع "3: Microtask".',
      },
      {
        line: 1,
        boxes: [
          { title: 'Call Stack', tone: 'accent', items: ['cb2: Timeout'] },
          { title: 'Web / Node API', items: [] },
          { title: 'Microtasks (VIP)', items: [] },
          { title: 'Task Queue', items: [] },
          { title: 'Console Output', tone: 'ok', fullWidth: true, items: ['1: Start', '4: End', '3: Microtask', '2: Timeout'] },
        ],
        note: 'الخطوة 6: أخيراً الـ Stack و الـ Microtasks الاتنين فاضيين! فالـ Event Loop سحب cb2 وشغلها فطبعت "2: Timeout".',
      },
    ],
  },
  {
    id: 'memory',
    label: 'الذاكرة: Value vs Reference',
    title: 'Stack vs Heap: ليه تعديل نسخة Object بيغيّر الأصل؟',
    subtitle: 'الفرق الحقيقي بين Primitives (تتنسخ بالقيمة) والـ Objects/Arrays (تتنسخ بالعنوان).',
    code: [
      'let a = 10;',
      'let b = a;',
      'b = 20;',
      "const user1 = { name: 'Abokamal' };",
      'const user2 = user1;',
      "user2.name = 'Basel';",
    ],
    steps: [
      {
        line: 0,
        boxes: [
          { title: 'Stack (Variables)', tone: 'accent', items: ['a = 10'] },
          { title: 'Heap (Objects)', items: [] },
        ],
        note: 'الخطوة 1: الرقم 10 نوعه Primitive — بيتحجزله صندوق في الـ Stack مباشر بالقيمة 10.',
      },
      {
        line: 1,
        boxes: [
          { title: 'Stack (Variables)', tone: 'accent', items: ['a = 10', 'b = 10 (copy)'] },
          { title: 'Heap (Objects)', items: [] },
        ],
        note: 'الخطوة 2: let b = a نسخت القيمة 10 في صندوق جديد مستقل تماماً لـ b.',
      },
      {
        line: 2,
        boxes: [
          { title: 'Stack (Variables)', tone: 'ok', items: ['a = 10 (unchanged)', 'b = 20'] },
          { title: 'Heap (Objects)', items: [] },
        ],
        note: 'الخطوة 3: لمّا غيّرنا b لـ 20، المتغير a فضل 10 زي ما هو لأن كل واحد له صندوقه المستقل.',
      },
      {
        line: 3,
        boxes: [
          { title: 'Stack (Variables)', tone: 'accent', items: ['a = 10', 'b = 20', 'user1 -> @0x42'] },
          { title: 'Heap (Objects)', tone: 'warn', items: ["@0x42: { name: 'Abokamal' }"] },
        ],
        note: 'الخطوة 4: الـ Object كبير فبيتحط في الـ Heap (مثلاً عنوان @0x42)، والمتغير user1 في الـ Stack شايل العنوان ده بس!',
      },
      {
        line: 4,
        boxes: [
          { title: 'Stack (Variables)', tone: 'accent', items: ['a = 10', 'b = 20', 'user1 -> @0x42', 'user2 -> @0x42 (same ref!)'] },
          { title: 'Heap (Objects)', tone: 'warn', items: ["@0x42: { name: 'Abokamal' }"] },
        ],
        note: 'الخطوة 5: user2 = user1 نسخت العنوان @0x42 مش الـ Object نفسه! دلوقتي الاتنين بيشاوروا على نفس البيت في الـ Heap.',
      },
      {
        line: 5,
        boxes: [
          { title: 'Stack (Variables)', tone: 'accent', items: ['a = 10', 'b = 20', 'user1 -> @0x42', 'user2 -> @0x42'] },
          { title: 'Heap (Objects)', tone: 'ok', items: ["@0x42: { name: 'Basel' }  // user1.name === 'Basel'!"] },
        ],
        note: 'الخطوة 6: تعديل user2.name عدّل البيت @0x42 نفسه، فـ user1.name بقى "Basel" هو كمان! الحل لو عايز نسخة مستقلة: {...user1} أو structuredClone.',
      },
    ],
  },
  {
    id: 'closure',
    label: 'الـ Closure',
    title: 'الشنطة السرية: إزاي الدالة بتفتكر المتغيرات بعد ما أمها تموت؟',
    subtitle: 'شوف الـ [[Scope]] Backpack اللي بيتعلق في ضهر الدالة المرجوعة.',
    code: [
      'function makeCounter() {',
      '  let count = 0;',
      '  return () => ++count;',
      '}',
      'const inc = makeCounter();',
      'console.log(inc(), inc());',
    ],
    steps: [
      {
        line: 4,
        boxes: [
          { title: 'Call Stack', tone: 'accent', items: ['main()', 'makeCounter()'] },
          { title: 'Closure Backpack [[Scope]]', items: ['makeCounter local: count = 0'] },
          { title: 'Console Output', items: [] },
        ],
        note: 'الخطوة 1: استدعينا makeCounter() فدخلت الـ Call Stack وأنشأت متغير محلي count = 0.',
      },
      {
        line: 2,
        boxes: [
          { title: 'Call Stack', tone: 'accent', items: ['main()', 'makeCounter() -> returning fn'] },
          { title: 'Closure Backpack [[Scope]]', tone: 'warn', items: ['Backpack attached to inc: { count: 0 }'] },
          { title: 'Console Output', items: [] },
        ],
        note: 'الخطوة 2: قبل ما makeCounter ترجع الـ Arrow Function، الجافا سكريبت لقت إنها بتستخدم count فربطتها بشنطة سرية (Closure) فيها count = 0.',
      },
      {
        line: 4,
        boxes: [
          { title: 'Call Stack', items: ['main()  (makeCounter popped!)'] },
          { title: 'Closure Backpack [[Scope]]', tone: 'warn', items: ['inc.[[Scope]] -> { count: 0 }'] },
          { title: 'Console Output', items: [] },
        ],
        note: 'الخطوة 3: دالة makeCounter خلصت وخرجت من الـ Stack، بس الـ Garbage Collector ممسحش count لأن inc لسه ماسك الشنطة بتاعته!',
      },
      {
        line: 5,
        boxes: [
          { title: 'Call Stack', tone: 'accent', items: ['main()', 'inc()  // 1st call'] },
          { title: 'Closure Backpack [[Scope]]', tone: 'ok', items: ['inc.[[Scope]] -> { count: 1 }'] },
          { title: 'Console Output', items: ['1'] },
        ],
        note: 'الخطوة 4: أول نداء لـ inc() فتح الشنطة، زوّد count من 0 لـ 1 ورجّعه. الشنطة دي خاصة بـ inc ومحدش من بره يقدر يبوظها.',
      },
      {
        line: 5,
        boxes: [
          { title: 'Call Stack', items: ['main()'] },
          { title: 'Closure Backpack [[Scope]]', tone: 'ok', items: ['inc.[[Scope]] -> { count: 2 }'] },
          { title: 'Console Output', tone: 'ok', items: ['1', '2'] },
        ],
        note: 'الخطوة 5: تاني نداء لـ inc() لسه شايف نفس الشنطة (count = 1) فزوّدها لـ 2! لو عملنا makeCounter() تانية هتفتح شنطة جديدة لوحدها.',
      },
    ],
  },
];

function escapeHtml(str) {
  return String(str)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

export function mountVisualLab(containerEl, initialScenarioId = 'event-loop') {
  let scenarioId = VISUAL_LAB_SCENARIOS.some((s) => s.id === initialScenarioId)
    ? initialScenarioId
    : VISUAL_LAB_SCENARIOS[0].id;
  let stepIndex = 0;
  let timerId = null;

  function stopAuto() {
    if (timerId !== null) {
      clearInterval(timerId);
      timerId = null;
    }
  }

  function currentScenario() {
    return VISUAL_LAB_SCENARIOS.find((s) => s.id === scenarioId) || VISUAL_LAB_SCENARIOS[0];
  }

  function render() {
    const scenario = currentScenario();
    if (stepIndex >= scenario.steps.length) stepIndex = scenario.steps.length - 1;
    if (stepIndex < 0) stepIndex = 0;
    const step = scenario.steps[stepIndex];
    const isFirst = stepIndex === 0;
    const isLast = stepIndex === scenario.steps.length - 1;

    containerEl.innerHTML = `
      <header class="vlab-header">
        <div>
          <h1>${escapeHtml(scenario.title)}</h1>
          <p class="lead">${escapeHtml(scenario.subtitle)}</p>
        </div>
        <div class="vlab-pills" role="tablist" aria-label="سيناريوهات المختبر البصري">
          ${VISUAL_LAB_SCENARIOS.map(
            (s) =>
              `<button class="vlab-pill ${s.id === scenarioId ? 'is-active' : ''}" type="button" role="tab" aria-selected="${s.id === scenarioId}" data-vlab-scenario="${s.id}">${escapeHtml(s.label)}</button>`
          ).join('')}
        </div>
      </header>

      <div class="vlab-controls">
        <div class="vlab-controls-group">
          <button class="btn-quiet" type="button" data-vlab-action="prev" ${isFirst ? 'disabled' : ''}>السابق</button>
          <button class="btn-primary" type="button" data-vlab-action="next" ${isLast ? 'disabled' : ''}>الخطوة الجاية</button>
          <button class="btn-quiet" type="button" data-vlab-action="auto">${timerId !== null ? 'إيقاف التلقائي' : 'تشغيل تلقائي'}</button>
          <button class="btn-quiet" type="button" data-vlab-action="reset">إعادة</button>
        </div>
        <span class="vlab-counter">الخطوة ${stepIndex + 1} / ${scenario.steps.length}</span>
      </div>

      <div class="vlab-grid">
        <section class="vlab-panel" aria-label="الكود قيد التنفيذ">
          <div class="vlab-panel-head">
            <span>الكود</span>
            <span class="badge-muted" dir="ltr">execution-trace.js</span>
          </div>
          <div class="vlab-code" dir="ltr">
            ${scenario.code
              .map((line, idx) => {
                const active = idx === step.line;
                return `<div class="vlab-line ${active ? 'is-active' : ''}">
                  <span class="vlab-lnum">${idx + 1}</span>
                  <code class="vlab-lcode">${escapeHtml(line)}</code>
                </div>`;
              })
              .join('')}
          </div>
        </section>

        <section class="vlab-boxes" aria-label="حالة المحرك والذاكرة">
          ${step.boxes
            .map(
              (box) => `
              <div class="vlab-box ${box.tone ? `tone-${box.tone}` : ''} ${box.fullWidth ? 'is-wide' : ''}" dir="ltr">
                <div class="vlab-box-title">${escapeHtml(box.title)}</div>
                <div class="vlab-box-items">
                  ${
                    box.items.length
                      ? box.items.map((item) => `<div class="vlab-item">${escapeHtml(item)}</div>`).join('')
                      : '<div class="vlab-empty">empty</div>'
                  }
                </div>
              </div>
            `
            )
            .join('')}
        </section>
      </div>

      <div class="vlab-narration" role="status" aria-live="polite">
        <strong class="vlab-note-label">اللي بيحصل دلوقتي</strong>
        <p>${escapeHtml(step.note)}</p>
      </div>
    `;

    containerEl.querySelectorAll('[data-vlab-scenario]').forEach((btn) => {
      btn.addEventListener('click', () => {
        stopAuto();
        scenarioId = btn.dataset.vlabScenario;
        stepIndex = 0;
        render();
      });
    });

    containerEl.querySelector('[data-vlab-action="prev"]')?.addEventListener('click', () => {
      stopAuto();
      if (stepIndex > 0) {
        stepIndex -= 1;
        render();
      }
    });

    containerEl.querySelector('[data-vlab-action="next"]')?.addEventListener('click', () => {
      stopAuto();
      if (stepIndex < scenario.steps.length - 1) {
        stepIndex += 1;
        render();
      }
    });

    containerEl.querySelector('[data-vlab-action="reset"]')?.addEventListener('click', () => {
      stopAuto();
      stepIndex = 0;
      render();
    });

    containerEl.querySelector('[data-vlab-action="auto"]')?.addEventListener('click', () => {
      if (timerId !== null) {
        stopAuto();
        render();
        return;
      }
      if (stepIndex >= scenario.steps.length - 1) {
        stepIndex = 0;
      }
      timerId = setInterval(() => {
        const activeScenario = currentScenario();
        if (stepIndex < activeScenario.steps.length - 1) {
          stepIndex += 1;
          render();
        } else {
          stopAuto();
          render();
        }
      }, 1400);
      render();
    });
  }

  render();

  return {
    setScenario(id) {
      if (VISUAL_LAB_SCENARIOS.some((s) => s.id === id)) {
        stopAuto();
        scenarioId = id;
        stepIndex = 0;
        render();
      }
    },
    destroy() {
      stopAuto();
    },
  };
}
