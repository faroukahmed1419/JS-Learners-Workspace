// Complete Visual JavaScript Learning Roadmap (Zero to Real-World)
// Structured for Egyptian Arabic learners with Bits & Pixels under-the-hood intuition.

export const JS_ROADMAP = [
  {
    id: 'stage-1-basics',
    number: '01',
    title: 'أساسيات التفكير البرمجي',
    subtitle: 'Fundamentals · فك عقدة الشاشة السوداء',
    summary: 'إزاي تتكلم مع JavaScript، تخزن بيانات في الذاكرة، تاخد قرارات بالشروط، وتكرر خطوات بالـ Loops.',
    arenaLinks: ['01-shawarma-bill', '02-cafe-bouncer', '03-tea-countdown'],
    diagramTitle: 'الذاكرة: let vs const',
    diagramSvg: `<svg viewBox="0 0 420 116" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="رسمة توضيحية للفرق بين const و let في الذاكرة">
      <rect x="8" y="14" width="184" height="88" rx="8" stroke="currentColor" stroke-opacity="0.22" fill="var(--surface-canvas)"/>
      <text x="24" y="38" fill="var(--accent)" font-family="var(--font-code)" font-size="12" font-weight="600">const price = 80;</text>
      <rect x="24" y="50" width="152" height="36" rx="6" fill="var(--accent-tint)" stroke="var(--accent)" stroke-opacity="0.5"/>
      <text x="42" y="73" fill="var(--ink-primary)" font-family="var(--font-code)" font-size="13">80  (locked box)</text>
      <rect x="228" y="14" width="184" height="88" rx="8" stroke="currentColor" stroke-opacity="0.22" fill="var(--surface-canvas)"/>
      <text x="244" y="38" fill="var(--syn-kw)" font-family="var(--font-code)" font-size="12" font-weight="600">let count = 1;</text>
      <rect x="244" y="50" width="152" height="36" rx="6" fill="var(--surface-hover)" stroke="var(--hairline-strong)"/>
      <text x="260" y="73" fill="var(--ink-primary)" font-family="var(--font-code)" font-size="13">1 -&gt; 2 -&gt; 3</text>
    </svg>`,
    topics: [
      { id: 'b1', title: 'المتغيرات (const و let) وأنواع البيانات الأساسية (Primitives)' },
      { id: 'b2', title: 'العمليات الحسابية، النصوص، و Template Literals (`...`)' },
      { id: 'b3', title: 'المقارنات الصارمة (===) وقيم الـ Falsy الستة' },
      { id: 'b4', title: 'اتخاذ القرار بـ if / else و Early Return (Guard Clauses)' },
      { id: 'b5', title: 'الحلقات التكرارية (for / while) وكتابة Functions نظيفة' },
    ],
    project: {
      title: 'حاسبة مصاريف الخروجة (Outing Budget CLI)',
      description: 'اكتب برنامج صغير يحسب مصاريف خروجة (أكل + مواصلات + كافيه) ويقول لكل واحد هيدفع كام وهل الميزانية كفت ولا لأ.',
      fileName: 'outing-budget.js',
      starterCode: `// Mini-Project 01: Outing Budget Calculator
const budgetPerPerson = 250;
const expenses = [
  { label: "Shawarma", cost: 360 },
  { label: "Coffee", cost: 180 },
  { label: "Uber", cost: 120 },
];
const friends = 3;

// TODO: Calculate total cost, per-person share, and whether it fits the budget!
console.log("Ready to build your Outing Budget Calculator!");
`,
    },
    quiz: [
      {
        q: 'إيه نوع (`typeof`) القيمة اللي بترجع من `(100 / 3).toFixed(2)`؟',
        options: ['number', 'string', 'undefined', 'object'],
        answer: 1,
        explain: 'دالة toFixed(2) دايمًا بترجع String ("33.33") عشان التنسيق — لازم تلفّها بـ Number(...) لو هتكمل حسابات بيها.',
      },
      {
        q: 'إيه ناتج المقارنة `"5" === 5` في JavaScript؟',
        options: ['true', 'false', 'NaN', 'TypeError'],
        answer: 1,
        explain: 'علامة === بتقارن القيمة والنوع مع بعض؛ هنا واحد String والتاني Number فبتطلع false بأمان.',
      },
      {
        q: 'أي قيمة من دول بتتعامل كـ Truthy في جملة if؟',
        options: ['0', '"" (نص فاضي)', '"false" (نص جواه كلمة false)', 'null'],
        answer: 2,
        explain: 'أي نص مش فاضي (حتى لو جواه كلمة "false" أو "0") يعتبر Truthy في JS!',
      },
    ],
  },
  {
    id: 'stage-2-data',
    number: '02',
    title: 'البيانات و ES6 الحديث',
    subtitle: 'Arrays · Objects · Immutability',
    summary: 'إزاي تتعامل مع قوائم وبيانات حقيقية زي الـ APIs باستخدام map و filter و reduce و Spread من غير ما تبوّظ الأصل.',
    arenaLinks: ['04-playlist-dj', '05-bug-detective'],
    diagramTitle: 'Pipeline البيانات بدون Mutation',
    diagramSvg: `<svg viewBox="0 0 420 96" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="رسمة توضيحية لمسار filter ثم map ثم reduce">
      <rect x="8" y="24" width="84" height="48" rx="8" fill="var(--surface-canvas)" stroke="var(--hairline-strong)"/>
      <text x="24" y="53" fill="var(--ink-primary)" font-family="var(--font-code)" font-size="12">songs[]</text>
      <path d="M96 48H124" stroke="var(--accent)" stroke-width="1.75"/>
      <rect x="128" y="24" width="84" height="48" rx="8" fill="var(--accent-tint)" stroke="var(--accent)" stroke-opacity="0.5"/>
      <text x="142" y="53" fill="var(--accent)" font-family="var(--font-code)" font-size="12">.filter()</text>
      <path d="M216 48H244" stroke="var(--accent)" stroke-width="1.75"/>
      <rect x="248" y="24" width="76" height="48" rx="8" fill="var(--surface-canvas)" stroke="var(--syn-kw)" stroke-opacity="0.6"/>
      <text x="262" y="53" fill="var(--syn-kw)" font-family="var(--font-code)" font-size="12">.map()</text>
      <path d="M328 48H352" stroke="var(--ok)" stroke-width="1.75"/>
      <rect x="356" y="24" width="56" height="48" rx="8" fill="var(--ok-tint)" stroke="var(--ok)" stroke-opacity="0.6"/>
      <text x="369" y="53" fill="var(--ok)" font-family="var(--font-code)" font-size="12">new[]</text>
    </svg>`,
    topics: [
      { id: 'd1', title: 'المصفوفات (Arrays) وطرقها الحديثة: map, filter, find, some, every' },
      { id: 'd2', title: 'التجميع بـ reduce وبناء ملخصات من قوائم بيانات' },
      { id: 'd3', title: 'الكائنات (Objects)، الوصول الديناميكي، و Object.keys / entries' },
      { id: 'd4', title: 'الـ Destructuring و Spread / Rest (...)' },
      { id: 'd5', title: 'الموديولز (ES Modules: import / export) وتنظيم الملفات' },
    ],
    project: {
      title: 'منظّم مهام الـ Squad (Task Board Engine)',
      description: 'ابني دوال بتضيف مهمة، بتفلتر المهام المتأخرة، وبتحسب نسبة الإنجاز لكل عضو بدون أي Mutation.',
      fileName: 'squad-tasks.js',
      starterCode: `// Mini-Project 02: Immutable Squad Task Engine
const tasks = [
  { id: 1, owner: "abokamal", title: "Finish Level 0", done: true },
  { id: 2, owner: "farouk", title: "Try Array map", done: false },
  { id: 3, owner: "basel", title: "Learn Spread", done: true },
];

// TODO: Write addTask(list, newTask), toggleTask(list, id), and getStats(list)
console.log("Total tasks:", tasks.length);
`,
    },
    quiz: [
      {
        q: 'لو عملت const b = a على Object، وبعدين غيرت b.name = "Ali" — إيه اللي هيحصل لـ a.name؟',
        options: ['هيفضل زي ما هو', 'هيتغير لـ "Ali" لأن الاتنين بيشاوروا على نفس المكان في الـ Heap', 'هيرمي TypeError', 'هيبقى undefined'],
        answer: 1,
        explain: 'الـ Objects بتتنسخ بالـ Reference! لو عايز نسخة مستقلة استخدم { ...a, name: "Ali" }.',
      },
      {
        q: 'إيه الفرق الأساسي بين map و forEach؟',
        options: ['مفيش فرق', 'map بترجع Array جديدة بنفس الطول، و forEach بترجع undefined', 'forEach أسرع دايمًا وممنوع تستخدم map', 'map بتعدّل الـ Array الأصلية'],
        answer: 1,
        explain: 'استخدم map لما تحب تحوّل عناصر لـ Array جديدة، و forEach لو بتعمل Side Effect بس زي console.log.',
      },
      {
        q: 'ليه بنبعت 0 كـ تاني parameter في arr.reduce((sum, x) => sum + x, 0)؟',
        options: ['عشان الكود يطول', 'عشان لو الـ Array فاضية ترجع 0 بدل ما ترمي TypeError', 'عشان تبدأ من العنصر رقم 0 بس', 'اختياري ومبيفرقش'],
        answer: 1,
        explain: 'من غير قيمة ابتدائية، reduce على Array فاضية بترمي TypeError فورًا!',
      },
    ],
  },
  {
    id: 'stage-3-hood',
    number: '03',
    title: 'تحت الكبوت (أسرار JS)',
    subtitle: 'Scope · Call Stack · Closures · Prototypes',
    summary: 'المرحلة اللي بتفرق بين "واحد بيكتب كود شغال بالبركة" وبين مهندس فاهم الـ JS Engine بيعمل إيه خطوة بخطوة.',
    arenaLinks: ['06-secret-stash'],
    diagramTitle: 'الـ Closure: شنطة الدالة السرية',
    diagramSvg: `<svg viewBox="0 0 420 106" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="رسمة توضيحية للـ Closure">
      <rect x="12" y="14" width="166" height="78" rx="8" fill="var(--surface-canvas)" stroke="var(--hairline-strong)"/>
      <text x="26" y="38" fill="var(--ink-muted)" font-family="var(--font-code)" font-size="11">createStash() [finished]</text>
      <rect x="26" y="48" width="138" height="32" rx="6" fill="var(--accent-tint)" stroke="var(--accent)" stroke-opacity="0.5"/>
      <text x="38" y="69" fill="var(--accent)" font-family="var(--font-code)" font-size="12">let balance = 100</text>
      <path d="M182 64H234" stroke="var(--accent)" stroke-width="1.75" stroke-dasharray="4 3"/>
      <rect x="238" y="14" width="170" height="78" rx="8" fill="var(--surface-canvas)" stroke="var(--syn-kw)" stroke-opacity="0.6"/>
      <text x="254" y="42" fill="var(--syn-kw)" font-family="var(--font-code)" font-size="12">deposit(50)</text>
      <text x="254" y="64" fill="var(--syn-kw)" font-family="var(--font-code)" font-size="12">withdraw(20)</text>
      <text x="254" y="82" fill="var(--ink-muted)" font-family="var(--font-code)" font-size="11">still reads balance!</text>
    </svg>`,
    topics: [
      { id: 'h1', title: 'الـ Execution Context والـ Call Stack (الكاشير بتاع JS)' },
      { id: 'h2', title: 'الـ Scope (Global / Function / Block) ومقلب var vs let' },
      { id: 'h3', title: 'الـ Hoisting والـ Temporal Dead Zone (TDZ)' },
      { id: 'h4', title: 'الـ Closures وإزاي تحفظ State خاص داخل دالة' },
      { id: 'h5', title: 'قيمة this والـ Arrow Functions ومفهوم الـ Prototype Chain' },
    ],
    project: {
      title: 'عداد سبرنتات المذاكرة بالـ Closure (Rate-Limited Counter)',
      description: 'اعمل دالة createTimerLog() بتسجل جلسات المذاكرة وتمنع التعديل المباشر من بره وتقدر تحسب الإجمالي.',
      fileName: 'closure-tracker.js',
      starterCode: `// Mini-Project 03: Private Study Session Tracker using Closures
function createStudyTracker(name) {
  const sessions = [];
  return {
    log(minutes) {
      if (minutes > 0) sessions.push(minutes);
    },
    summary() {
      const total = sessions.reduce((a, b) => a + b, 0);
      return \`\${name}: \${sessions.length} sessions (\${total} mins)\`;
    },
  };
}

const ahmed = createStudyTracker("Abo Kamal");
ahmed.log(45);
ahmed.log(30);
console.log(ahmed.summary());
`,
    },
    quiz: [
      {
        q: 'ليه بنفضّل let و const على var في JS الحديثة؟',
        options: ['عشان حروفهم أقل', 'لأن var بتتجاهل الـ Block Scope (زي if و for) وبتعمل Bugs غريبة', 'لأن var اتلغت من اللغة ومبتشتغلش', 'لأن let أسرع 10 مرات'],
        answer: 1,
        explain: 'var بتشتغل Function-scoped مش Block-scoped، فبتسرب بره الـ if والـ for loops وتعمل مقالب شهيرة.',
      },
      {
        q: 'إيه هو الـ Closure ببساطة؟',
        options: ['قفل الملف بعد ما يخلص', 'دالة بتفتكر المتغيرات اللي في الـ Scope اللي اتولدت فيه حتى بعد ما الدالة الأب تخلص', 'طريقة لإغلاق المتصفح', 'نوع من الـ Arrays'],
        answer: 1,
        explain: 'بالظبط — الدالة الداخلية بتفضل ماسكة مرجع للـ Lexical Environment بتاعها (زي شنطة على ضهرها).',
      },
      {
        q: 'إيه اللي بيحصل لما تطبع متغير معرّف بـ let قبل سطر تعريفه؟',
        options: ['بيطبع undefined', 'بيرمي ReferenceError بسبب الـ Temporal Dead Zone', 'بيطبع null', 'بيطبع 0'],
        answer: 1,
        explain: 'على عكس var اللي بتدي undefined، الـ let و const بيفضلوا في الـ TDZ لحد سطر التعريف ويرموا ReferenceError عشان يكشفوا الغلطة بدري.',
      },
    ],
  },
  {
    id: 'stage-4-async',
    number: '04',
    title: 'الـ Async و Promises',
    subtitle: 'Event Loop · Promises · async/await · Fetch',
    summary: 'إزاي تتعامل مع الإنترنت، الـ APIs، والـ Timers من غير ما الشاشة تتجمد، وتتعامل مع أخطاء الشبكة باحترافية.',
    arenaLinks: ['07-talabat-tracker'],
    diagramTitle: 'الـ Event Loop (المطبخ وطابور التسليم)',
    diagramSvg: `<svg viewBox="0 0 420 100" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="رسمة توضيحية للـ Event Loop">
      <rect x="8" y="18" width="116" height="64" rx="8" fill="var(--surface-canvas)" stroke="var(--accent)" stroke-opacity="0.6"/>
      <text x="26" y="46" fill="var(--accent)" font-family="var(--font-code)" font-size="12">Call Stack</text>
      <text x="26" y="65" fill="var(--ink-muted)" font-family="var(--font-code)" font-size="11">runs sync JS</text>
      <path d="M128 50H154" stroke="var(--ink-muted)" stroke-width="1.5"/>
      <rect x="158" y="18" width="112" height="64" rx="8" fill="var(--surface-canvas)" stroke="var(--syn-kw)" stroke-opacity="0.6"/>
      <text x="176" y="46" fill="var(--syn-kw)" font-family="var(--font-code)" font-size="12">Web/Node API</text>
      <text x="176" y="65" fill="var(--ink-muted)" font-family="var(--font-code)" font-size="11">fetch, timer</text>
      <path d="M274 50H298" stroke="var(--ink-muted)" stroke-width="1.5"/>
      <rect x="302" y="18" width="110" height="64" rx="8" fill="var(--ok-tint)" stroke="var(--ok)" stroke-opacity="0.6"/>
      <text x="318" y="46" fill="var(--ok)" font-family="var(--font-code)" font-size="12">Task Queue</text>
      <text x="318" y="65" fill="var(--ink-muted)" font-family="var(--font-code)" font-size="11">waits turn</text>
    </svg>`,
    topics: [
      { id: 'a1', title: 'إزاي JS Single-Threaded وبتعمل Async؟ (الـ Event Loop و Microtasks)' },
      { id: 'a2', title: 'الـ Promises: Pending / Fulfilled / Rejected و .then / .catch' },
      { id: 'a3', title: 'كتابة كود نظيف بـ async / await ومعالجة الأخطاء بـ try / catch' },
      { id: 'a4', title: 'تشغيل طلبات بالتوازي بـ Promise.all و Promise.allSettled' },
      { id: 'a5', title: 'التعامل مع APIs حقيقية بـ fetch() و JSON' },
    ],
    project: {
      title: 'مختبر سرعة APIs مع Retry (Async Fetcher)',
      description: 'اعمل دالة Async بتجيب بيانات من 3 مصادر بالتوازي بـ Promise.allSettled وتعرض مين نجح ومين وقع.',
      fileName: 'async-race.js',
      starterCode: `// Mini-Project 04: Parallel Async Runner (Zero network needed!)
const fakeApi = (name, ms, shouldFail = false) =>
  new Promise((resolve, reject) =>
    setTimeout(() => (shouldFail ? reject(new Error(name + " failed")) : resolve(name + " OK")), ms)
  );

const results = await Promise.allSettled([
  fakeApi("Users API", 80),
  fakeApi("Orders API", 50, true),
  fakeApi("Menu API", 40),
]);

console.log(results);
`,
    },
    quiz: [
      {
        q: 'إيه ترتيب الطباعة: console.log("A"); setTimeout(() => console.log("B"), 0); console.log("C");؟',
        options: ['A ثم B ثم C', 'A ثم C ثم B', 'B ثم A ثم C', 'C ثم B ثم A'],
        answer: 1,
        explain: 'حتى لو الـ timeout صفر، setTimeout بتروح للـ Task Queue وتستنى الـ Call Stack يفضى — فـ C بتطبع قبل B دايمًا!',
      },
      {
        q: 'أي طابور ليه أولوية أعلى عند الـ Event Loop؟',
        options: ['setTimeout (Macrotask Queue)', 'Promise.then / await (Microtask Queue)', 'الاثنين نفس الأولوية', 'العشوائي'],
        answer: 1,
        explain: 'الـ Microtasks (زي Promises) بتتفرّغ بالكامل قبل ما الـ Event Loop يسحب أي Macrotask (زي setTimeout).',
      },
      {
        q: 'لو نسيت تكتب await قبل دالة async بترجع قيمة، إيه اللي هيمسكه المتغير؟',
        options: ['القيمة النهائية عادي', 'Promise Object (Pending)', 'null', 'SyntaxError'],
        answer: 1,
        explain: 'أي دالة async بترجع Promise دايمًا — من غير await هيمسك الـ Promise نفسه مش النتيجة اللي جواه.',
      },
    ],
  },
  {
    id: 'stage-5-dom',
    number: '05',
    title: 'المتصفح والـ DOM والتفاعل',
    subtitle: 'DOM Tree · Events · LocalStorage',
    summary: 'إزاي تحوّل صفحات HTML/CSS الصامتة لتطبيقات ويب تفاعلية بتحس بضغطات المستخدم وتحفظ بياناته.',
    arenaLinks: [],
    diagramTitle: 'شجرة الـ DOM وتدفق الـ Events',
    diagramSvg: `<svg viewBox="0 0 420 96" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="رسمة توضيحية لشجرة الـ DOM">
      <rect x="160" y="10" width="100" height="28" rx="6" fill="var(--accent-tint)" stroke="var(--accent)" stroke-opacity="0.6"/>
      <text x="180" y="29" fill="var(--accent)" font-family="var(--font-code)" font-size="12">document</text>
      <path d="M210 38V50M110 50H310M110 50V60M210 50V60M310 50V60" stroke="var(--hairline-strong)" stroke-width="1.5"/>
      <rect x="64" y="60" width="92" height="26" rx="6" fill="var(--surface-canvas)" stroke="var(--hairline-strong)"/>
      <text x="86" y="77" fill="var(--ink-primary)" font-family="var(--font-code)" font-size="11.5">&lt;header&gt;</text>
      <rect x="164" y="60" width="92" height="26" rx="6" fill="var(--surface-canvas)" stroke="var(--syn-kw)" stroke-opacity="0.6"/>
      <text x="190" y="77" fill="var(--syn-kw)" font-family="var(--font-code)" font-size="11.5">&lt;main&gt;</text>
      <rect x="264" y="60" width="92" height="26" rx="6" fill="var(--surface-canvas)" stroke="var(--hairline-strong)"/>
      <text x="284" y="77" fill="var(--ink-primary)" font-family="var(--font-code)" font-size="11.5">&lt;button&gt;</text>
    </svg>`,
    topics: [
      { id: 'm1', title: 'اختيار العناصر وتعديلها: querySelector, textContent, classList' },
      { id: 'm2', title: 'الـ Events و Event Delegation (ليسنر واحد بدل 100 ليسنر!)' },
      { id: 'm3', title: 'التعامل مع الـ Forms و preventDefault() و Validation' },
      { id: 'm4', title: 'حفظ حالة المستخدم في المتصفح بـ localStorage + JSON.stringify' },
      { id: 'm5', title: 'الأمان في الـ DOM: ليه textContent أأمن من innerHTML (منع XSS)' },
    ],
    project: {
      title: 'محاكي LocalStorage + فلتر بحث (Search Filter Logic)',
      description: 'جرّب منطق البحث الفوري (Debounce + Case-insensitive filter) في Node قبل ما تركّبه على صفحة HTML.',
      fileName: 'search-filter.js',
      starterCode: `// Mini-Project 05: Instant Search Filter Logic
const topics = ["Closures", "Event Loop", "Promises", "Array Reduce", "DOM Events"];

function searchTopics(list, query) {
  const q = query.trim().toLowerCase();
  if (!q) return list;
  return list.filter((item) => item.toLowerCase().includes(q));
}

console.log('Search "ev":', searchTopics(topics, "ev"));
`,
    },
    quiz: [
      {
        q: 'ليه textContent أأمن من innerHTML لما تعرض نص كتبه المستخدم؟',
        options: ['عشان textContent أسرع في الكتابة بس', 'لأن innerHTML ممكن ينفذ كود <script> خبيث (ثغرة XSS)، أما textContent بيعرضه كنص صافي', 'مفيش فرق أمني بينهم', 'innerHTML مبيشتغلش في Chrome'],
        answer: 1,
        explain: 'إوعى تحط مدخلات مستخدم مباشرة جوه innerHTML بدون Escaping عشان تحمي موقعك من الـ XSS!',
      },
      {
        q: 'إيه فايدة e.preventDefault() جوه submit event بتاع <form>؟',
        options: ['بيمسح بيانات الفورم', 'بيمنع المتصفح يعمل Reload للصفحة عشان تعالج البيانات بـ JS', 'بيقفل التاب', 'بيبعت البيانات مرتين'],
        answer: 1,
        explain: 'السلوك الافتراضي للـ Form إنه يعمل Reload للصفحة؛ preventDefault() بتديك التحكم الكامل بـ JS.',
      },
      {
        q: 'عشان تحفظ Object جوه localStorage لازم تعمل إيه الأول؟',
        options: ['تحفظه مباشرة عادي', 'تحوّله لنص بـ JSON.stringify() ولما تقراه ترجّعه بـ JSON.parse()', 'تحوّله لـ Array', 'تشفّره بـ Base64'],
        answer: 1,
        explain: 'localStorage بتخزّن Strings بس — لو حفظت Object مباشر هيتسجل "[object Object]"!',
      },
    ],
  },
  {
    id: 'stage-6-realworld',
    number: '06',
    title: 'الشغل الحقيقي والمشاريع',
    subtitle: 'Debugging · Testing · Clean Code · Git',
    summary: 'الخطوة الأخيرة اللي بتنقلك من "بذاكر كورسات" لـ "بعرف أبني مشاريع نضيفة وأختبرها وأشتغل في تيم".',
    arenaLinks: [],
    diagramTitle: 'دورة المهندس المحترف',
    diagramSvg: `<svg viewBox="0 0 420 88" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="دورة البناء والاختبار والمراجعة">
      <rect x="10" y="20" width="88" height="46" rx="8" fill="var(--surface-canvas)" stroke="var(--hairline-strong)"/>
      <text x="30" y="48" fill="var(--ink-primary)" font-family="var(--font-code)" font-size="12">1. Plan</text>
      <path d="M102 43H118" stroke="var(--accent)" stroke-width="1.5"/>
      <rect x="122" y="20" width="88" height="46" rx="8" fill="var(--accent-tint)" stroke="var(--accent)" stroke-opacity="0.6"/>
      <text x="140" y="48" fill="var(--accent)" font-family="var(--font-code)" font-size="12">2. Build</text>
      <path d="M214 43H230" stroke="var(--accent)" stroke-width="1.5"/>
      <rect x="234" y="20" width="84" height="46" rx="8" fill="var(--ok-tint)" stroke="var(--ok)" stroke-opacity="0.6"/>
      <text x="250" y="48" fill="var(--ok)" font-family="var(--font-code)" font-size="12">3. Test</text>
      <path d="M322 43H336" stroke="var(--accent)" stroke-width="1.5"/>
      <rect x="340" y="20" width="72" height="46" rx="8" fill="var(--surface-canvas)" stroke="var(--syn-kw)" stroke-opacity="0.6"/>
      <text x="352" y="48" fill="var(--syn-kw)" font-family="var(--font-code)" font-size="12">4. PR</text>
    </svg>`,
    topics: [
      { id: 'r1', title: 'الـ Debugging الذكي (DevTools Breakpoints و console.table)' },
      { id: 'r2', title: 'كتابة اختبارات تلقائية بـ node:test و assert' },
      { id: 'r3', title: 'مبادئ الكود النظيف: أسماء واضحة، دوال صغيرة، و YAGNI' },
      { id: 'r4', title: 'الشغل الجماعي بـ Git Branches و Pull Requests و Code Review' },
      { id: 'r5', title: 'بناء مشروع تخرج صغير للـ Squad (تطبيق ويب أو CLI كامل)' },
    ],
    project: {
      title: 'مشروع التخرج: اختبر دوالك بـ node:assert',
      description: 'اكتب دالة صغيرة لحساب معدل المذاكرة الأسبوعي واكتب جنبها 3 اختبارات assert بتتأكد إنها شغالة صح.',
      fileName: 'capstone-assert.js',
      starterCode: `// Mini-Project 06: Write Code + Self-Tests using built-in node:assert
import assert from "node:assert/strict";

function weeklyAverage(hoursPerDay) {
  if (hoursPerDay.length === 0) return 0;
  const total = hoursPerDay.reduce((sum, h) => sum + h, 0);
  return Number((total / hoursPerDay.length).toFixed(2));
}

assert.strictEqual(weeklyAverage([2, 2, 2]), 2);
assert.strictEqual(weeklyAverage([]), 0);
console.log("All capstone assertions passed!");
`,
    },
    quiz: [
      {
        q: 'إيه أحسن طريقة تكتشف بيها Bug معقد في كود طويل؟',
        options: ['تغيّر سطور عشوائية لحد ما يشتغل', 'تقرأ الـ Error/Stack Trace، تعزل الجزء المشكوك فيه، وتفحص القيم بـ Breakpoints أو console', 'تمسح الملف كله وتبدأ من الأول', 'تنسخ حل من النت من غير ما تفهمه'],
        answer: 1,
        explain: 'الـ Systematic Debugging (قراءة السبب الجذري + عزل المشكلة) بيوفر ساعات وبيخليك تتعلم من كل Bug.',
      },
      {
        q: 'ليه بنكتب Unit Tests صغيرة على الدوال المهمة؟',
        options: ['عشان نزود عدد الملفات', 'عشان لو عدّلنا الكود بعدين نكتشف فورًا لو حاجة قديمة باظت', 'عشان الكود يشتغل أسرع', 'ملهاش فايدة في JS'],
        answer: 1,
        explain: 'الاختبارات هي شبكة الأمان بتاعتك — بتخليك تعدّل وتحسّن كودك بثقة من غير خوف.',
      },
      {
        q: 'مبدأ YAGNI في هندسة البرمجيات معناه إيه؟',
        options: ['You Are Gonna Need It', 'You Aren’t Gonna Need It — متبنيش تعقيد ومميزات مش محتاجها دلوقتي', 'اكتب كل حاجة في سطر واحد', 'ممنوع تستخدم دوال'],
        answer: 1,
        explain: 'أبسط كود واضح وشغال دايمًا أحسن من كود معقد مليان افتراضات مش محتاجها دلوقتي!',
      },
    ],
  },
];
