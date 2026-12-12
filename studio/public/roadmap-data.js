// Complete Visual JavaScript Learning Roadmap (Zero to Real-World)
// All 6 SVGs use explicit LTR + text-anchor="middle" math so zero text ever clips or reverses in RTL pages.

export const JS_ROADMAP = [
  {
    id: 'stage-1-basics',
    number: '01',
    title: 'أساسيات التفكير البرمجي',
    subtitle: 'Fundamentals · فك عقدة الشاشة السوداء',
    summary: 'إزاي تتكلم مع JavaScript، تخزن بيانات في الذاكرة، تاخد قرارات بالشروط، وتكرر خطوات بالـ Loops.',
    arenaLinks: ['01-shawarma-bill', '02-cafe-bouncer', '03-tea-countdown'],
    diagramTitle: 'الذاكرة: const vs let',
    diagramSvg: `<svg dir="ltr" style="direction:ltr" viewBox="0 0 520 124" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Memory comparison between const and let">
      <rect x="20" y="14" width="220" height="96" rx="10" stroke="currentColor" stroke-opacity="0.22" fill="var(--surface-canvas)"/>
      <text x="130" y="40" text-anchor="middle" fill="var(--accent)" font-family="var(--font-code)" font-size="13" font-weight="600">const price = 80;</text>
      <rect x="44" y="54" width="172" height="40" rx="7" fill="var(--accent-tint)" stroke="var(--accent)" stroke-opacity="0.55"/>
      <text x="130" y="79" text-anchor="middle" fill="var(--ink-primary)" font-family="var(--font-code)" font-size="13">80 (locked box)</text>

      <rect x="280" y="14" width="220" height="96" rx="10" stroke="currentColor" stroke-opacity="0.22" fill="var(--surface-canvas)"/>
      <text x="390" y="40" text-anchor="middle" fill="var(--syn-kw)" font-family="var(--font-code)" font-size="13" font-weight="600">let count = 1;</text>
      <rect x="304" y="54" width="172" height="40" rx="7" fill="var(--surface-hover)" stroke="var(--hairline-strong)"/>
      <text x="390" y="79" text-anchor="middle" fill="var(--ink-primary)" font-family="var(--font-code)" font-size="13">1 -&gt; 2 -&gt; 3</text>
    </svg>`,
    topics: [
      {
        id: 'b1',
        title: 'المتغيرات (const و let) وأنواع البيانات الأساسية (Primitives)',
        explain: 'في JavaScript المتغير زي صندوق عليه اسم في الذاكرة. استخدم const دايمًا افتراضيًا عشان تمنع أي تغيير غير مقصود، واستخدم let بس لما القيمة فعلاً هتتغير زي العدادات.',
        code: `const squadName = "JS Squad"; // won't be reassigned
let solvedCount = 0;          // changes as we learn
solvedCount += 1;

console.log(typeof squadName, typeof solvedCount, solvedCount);`,
        gotcha: 'إوعى تستخدم var في الكود الجديد؛ ومش كل أنواع البيانات زي بعض: typeof null بيرجع "object" وده خطأ تاريخي شهير في JS من 1995!',
      },
      {
        id: 'b2',
        title: 'العمليات الحسابية، النصوص، و Template Literals (`...`)',
        explain: 'بدل ما توصل النصوص بعلامة + وتتلخبط في المسافات، Template Literals بالـ backticks (`) بتخليك تحط المتغيرات جوه النص مباشرة بـ ${...}.',
        code: `const item = "Shawarma";
const price = 85;
const qty = 3;

const receipt = \`Order: \${qty}x \${item} = \${price * qty} EGP\`;
console.log(receipt);`,
        gotcha: 'لو استعملت علامة + بين رقم ونص (زي "5" + 2)، JS بتلزقهم في بعض ("52") بدل ما تجمعهم! حوّل النص الأول بـ Number().',
      },
      {
        id: 'b3',
        title: 'المقارنات الصارمة (===) وقيم الـ Falsy الستة',
        explain: 'علامة === بتقارن القيمة والنوع مع بعض من غير تحوير. وكمان في JS مفيش غير 6 قيم بس بيتعاملوا كـ false جوه الـ if: false و 0 و "" و null و undefined و NaN.',
        code: `console.log("5" == 5);   // true  (loose coercion trap!)
console.log("5" === 5);  // false (safe strict check)

const userInput = "";
if (!userInput) {
  console.log("Input is empty (falsy)!");
}`,
        gotcha: 'النص الفاضي "" Falsy، لكن النص "false" أو المصفوفة الفاضية [] الاتنين Truthy! فدايمًا قارن بوضوح زي arr.length === 0.',
      },
      {
        id: 'b4',
        title: 'اتخاذ القرار بـ if / else و Early Return (Guard Clauses)',
        explain: 'بدل ما تكتب شجرة if جوه if جوه if (Pyramid of Doom)، اعمل Guard Clauses في أول الدالة ترجع النتيجة فورًا للحالات المرفوضة، وكودك هيبقى خط مستقيم نضيف.',
        code: `function checkTicket(age, hasPass) {
  if (age < 16) return "DENIED_AGE";
  if (!hasPass) return "DENIED_PASS";
  return "WELCOME";
}

console.log(checkTicket(20, true));`,
        gotcha: 'ترتيب الـ Guard Clauses مهم جدًا: افحص null و undefined الأول قبل ما تقرأ أي خاصية زي user.age عشان متاكلش TypeError.',
      },
      {
        id: 'b5',
        title: 'الحلقات التكرارية (for / while) وكتابة Functions نظيفة',
        explain: 'الدالة (Function) مصنع صغير بياخد مدخلات (Parameters) ويرجع مخرجات بـ return. والـ Loop بتخليك تعيد نفس الشغل على أرقام أو قوايم من غير تكرار سطور.',
        code: `function sumUpTo(limit) {
  let total = 0;
  for (let i = 1; i <= limit; i++) {
    total += i;
  }
  return total;
}

console.log("1..5 =", sumUpTo(5));`,
        gotcha: 'لو نسيت تكتب return جوه الدالة، JS هترجع undefined تلقائيًا! ولو شرط الـ while مبيتغيرش، هتدخل في Infinite Loop.',
      },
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
    diagramSvg: `<svg dir="ltr" style="direction:ltr" viewBox="0 0 520 100" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Immutable data pipeline from filter to map">
      <rect x="14" y="24" width="104" height="52" rx="8" fill="var(--surface-canvas)" stroke="var(--hairline-strong)"/>
      <text x="66" y="55" text-anchor="middle" fill="var(--ink-primary)" font-family="var(--font-code)" font-size="13">songs[]</text>

      <path d="M124 50H148" stroke="var(--accent)" stroke-width="2"/>
      <rect x="152" y="24" width="108" height="52" rx="8" fill="var(--accent-tint)" stroke="var(--accent)" stroke-opacity="0.55"/>
      <text x="206" y="55" text-anchor="middle" fill="var(--accent)" font-family="var(--font-code)" font-size="13">.filter()</text>

      <path d="M266 50H290" stroke="var(--accent)" stroke-width="2"/>
      <rect x="294" y="24" width="104" height="52" rx="8" fill="var(--surface-canvas)" stroke="var(--syn-kw)" stroke-opacity="0.65"/>
      <text x="346" y="55" text-anchor="middle" fill="var(--syn-kw)" font-family="var(--font-code)" font-size="13">.map()</text>

      <path d="M404 50H426" stroke="var(--ok)" stroke-width="2"/>
      <rect x="430" y="24" width="76" height="52" rx="8" fill="var(--ok-tint)" stroke="var(--ok)" stroke-opacity="0.65"/>
      <text x="468" y="55" text-anchor="middle" fill="var(--ok)" font-family="var(--font-code)" font-size="13">new[]</text>
    </svg>`,
    topics: [
      {
        id: 'd1',
        title: 'المصفوفات (Arrays) وطرقها الحديثة: map, filter, find, some, every',
        explain: 'بدل الـ for loop الطويلة، filter بتنقّي العناصر اللي محتاجها، و map بتحوّل كل عنصر لشكل جديد، و find بترجع أول عنصر يطابق الشرط — وكلهم بيرجعوا نسخة جديدة نضيفة.',
        code: `const prices = [40, 120, 75, 200];
const affordable = prices.filter((p) => p <= 100);
const withTax = affordable.map((p) => Number((p * 1.14).toFixed(2)));

console.log({ original: prices, withTax });`,
        gotcha: 'دالة Array.prototype.sort() بتعدّل الـ Array الأصلية وكمان بترتب الأرقام كحروف أبجدية! دايمًا ابعتلها (a, b) => a - b على نسخة [...arr].',
      },
      {
        id: 'd2',
        title: 'التجميع بـ reduce وبناء ملخصات من قوائم بيانات',
        explain: 'reduce بتلف على عناصر الـ Array وتجمّعهم في قيمة واحدة: ممكن تكون مجموع أرقام، أو Object بيعد التكرار، أو تقرير كامل.',
        code: `const cart = [
  { item: "Tea", price: 15 },
  { item: "Koshary", price: 55 },
  { item: "Water", price: 10 },
];

const total = cart.reduce((sum, row) => sum + row.price, 0);
console.log("Total:", total);`,
        gotcha: 'إوعى تنسى تبعت قيمة ابتدائية (زي 0 أو {}) كـ تاني parameter لـ reduce؛ لو الـ Array فاضية من غيرها، JS بترمي TypeError.',
      },
      {
        id: 'd3',
        title: 'الكائنات (Objects)، الوصول الديناميكي، و Object.keys / entries',
        explain: 'الـ Object بيخزن بيانات مرتبطة بأسماء (Key -> Value). لو اسم المفتاح متغير في variable، بنستخدم الأقواس المربعة obj[key] بدل النقطة.',
        code: `const scores = { abokamal: 9, farouk: 8, basel: 10 };
const member = "basel";
console.log(member, "score:", scores[member]);

for (const [name, pts] of Object.entries(scores)) {
  console.log(\`\${name}: \${pts} pts\`);
}`,
        gotcha: 'استخدم Optional Chaining (?.) لما تقرأ خاصية جوّه Object ممكن يكون مش موجود (زي user?.profile?.bio) عشان متاكلش TypeError.',
      },
      {
        id: 'd4',
        title: 'الـ Destructuring و Spread / Rest (...)',
        explain: 'الـ Destructuring بيسحب القيم من الـ Objects والـ Arrays في متغيرات بسطر واحد، والـ Spread (...) بينسخ المحتوى لصندوق جديد تمامًا من غير Reference مشترك.',
        code: `const order = { item: "Pizza", price: 120, couponUsed: false };
const { item, price } = order;

const discounted = { ...order, couponUsed: true, price: 96 };
console.log({ item, oldPrice: order.price, newPrice: discounted.price });`,
        gotcha: 'الـ Spread (...) بيعمل Shallow Copy بس — يعني لو جواه Object تاني متداخل، الـ Object الداخلي هيفضل نفس الـ Reference.',
      },
      {
        id: 'd5',
        title: 'الموديولز (ES Modules: import / export) وتنظيم الملفات',
        explain: 'في مشاريع JS الحقيقية بنقسّم الكود لملفات صغيرة كل ملف مسؤول عن حاجة، ونصدر الدوال بـ export عشان أي ملف تاني يستوردها بـ import.',
        code: `// In utils.js:
export function greet(name) {
  return \`Ahlan \${name}!\`;
}

// In main.js:
// import { greet } from "./utils.js";
console.log(greet("Squad"));`,
        gotcha: 'لازم في Node.js تحط امتداد .js في مسار الـ import النسبي (زي "./utils.js") وكمان "type": "module" في package.json.',
      },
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
        q: 'لو عملت `const b = a` على Object، وبعدين غيرت `b.name = "Ali"` — إيه اللي هيحصل لـ `a.name`؟',
        options: ['هيفضل زي ما هو', 'هيتغير لـ "Ali" لأن الاتنين بيشاوروا على نفس المكان في الـ Heap', 'هيرمي TypeError', 'هيبقى undefined'],
        answer: 1,
        explain: 'الـ Objects بتتنسخ بالـ Reference! لو عايز نسخة مستقلة استخدم { ...a, name: "Ali" }.',
      },
      {
        q: 'إيه الفرق الأساسي بين `map` و `forEach`؟',
        options: ['مفيش فرق', 'map بترجع Array جديدة بنفس الطول، و forEach بترجع undefined', 'forEach أسرع دايمًا وممنوع تستخدم map', 'map بتعدّل الـ Array الأصلية'],
        answer: 1,
        explain: 'استخدم map لما تحب تحوّل عناصر لـ Array جديدة، و forEach لو بتعمل Side Effect بس زي console.log.',
      },
      {
        q: 'ليه بنبعت `0` كـ تاني parameter في `arr.reduce((sum, x) => sum + x, 0)`؟',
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
    diagramSvg: `<svg dir="ltr" style="direction:ltr" viewBox="0 0 520 120" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Closure preserving private lexical scope">
      <rect x="18" y="16" width="212" height="88" rx="10" fill="var(--surface-canvas)" stroke="var(--hairline-strong)"/>
      <text x="124" y="40" text-anchor="middle" fill="var(--ink-muted)" font-family="var(--font-code)" font-size="12">createStash() [finished]</text>
      <rect x="38" y="54" width="172" height="36" rx="7" fill="var(--accent-tint)" stroke="var(--accent)" stroke-opacity="0.55"/>
      <text x="124" y="77" text-anchor="middle" fill="var(--accent)" font-family="var(--font-code)" font-size="12.5">let balance = 100</text>

      <path d="M236 62H286" stroke="var(--accent)" stroke-width="2" stroke-dasharray="4 3"/>

      <rect x="292" y="16" width="210" height="88" rx="10" fill="var(--surface-canvas)" stroke="var(--syn-kw)" stroke-opacity="0.65"/>
      <text x="397" y="44" text-anchor="middle" fill="var(--syn-kw)" font-family="var(--font-code)" font-size="12.5">deposit(50)</text>
      <text x="397" y="66" text-anchor="middle" fill="var(--syn-kw)" font-family="var(--font-code)" font-size="12.5">withdraw(20)</text>
      <text x="397" y="90" text-anchor="middle" fill="var(--ink-muted)" font-family="var(--font-code)" font-size="11.5">keeps private closure!</text>
    </svg>`,
    topics: [
      {
        id: 'h1',
        title: 'الـ Execution Context والـ Call Stack (الكاشير بتاع JS)',
        explain: 'كل دالة بتتنادى بتتحط فوق رصة اسمها Call Stack، وأول ما تخلص بـ return بتتشال من فوق الرصة (LIFO). لو دالة نادت نفسها للأبد بتحصل أزمة Stack Overflow.',
        code: `function makeTea() {
  return "Tea ready!";
}
function startMorning() {
  const drink = makeTea(); // pushed on top of Call Stack
  return drink;
}
console.log(startMorning());`,
        gotcha: 'الـ Stack Trace اللي بيظهرلك في الـ Error هو حرفيًا صورة من الـ Call Stack في لحظة الكراش — اقرأه من فوق لتحت!',
      },
      {
        id: 'h2',
        title: 'الـ Scope (Global / Function / Block) ومقلب var vs let',
        explain: 'الـ Scope هو حدود رؤية المتغير. المتغير المعرّف بـ let أو const جوه { } زي if أو for مبيتشفش براها، على عكس var اللي بتسرب بره الـ Block.',
        code: `if (true) {
  let blockSecret = "only inside";
  var leaked = "escaped outside!";
}
console.log(leaked);
// console.log(blockSecret); // ReferenceError!`,
        gotcha: 'استخدام var جوه for loop مع setTimeout بيعمل الباج الكلاسيكية اللي كل الـ callbacks تطبع نفس الرقم الأخير!',
      },
      {
        id: 'h3',
        title: 'الـ Hoisting والـ Temporal Dead Zone (TDZ)',
        explain: 'قبل ما JS تشغّل الكود، بتقرأ أسماء المتغيرات والدوال الأول (Creation Phase). الدوال العادية (function declaration) بتشتغل قبل سطرها، لكن let و const بيفضلوا محبوسين في الـ TDZ لحد سطرهم.',
        code: `console.log(sayHi()); // works! hoisted function declaration

function sayHi() {
  return "Ahlan!";
}
// console.log(x); // ReferenceError (TDZ)
const x = 10;`,
        gotcha: 'الـ Arrow Functions المحفوظة جوه const (زي const f = () => {}) مش بتشتغل قبل سطر تعريفها — هترمي ReferenceError.',
      },
      {
        id: 'h4',
        title: 'الـ Closures وإزاي تحفظ State خاص داخل دالة',
        explain: 'لما دالة داخلية تستخدم متغير من الدالة الأب وتخرج برّاها، JS بتسيب لها "شنطة سرية" (Closure) تحفظ المتغير ده حي وخاص محدش يقدر يلمسه غيرها.',
        code: `function createCounter() {
  let count = 0;
  return () => ++count;
}

const counterA = createCounter();
console.log(counterA(), counterA()); // 1, 2`,
        gotcha: 'كل نداء للدالة الأب بيعمل Closure جديد مستقل تمامًا — فلو ناديتها مرتين كل واحد ليه متغيره الخاص.',
      },
      {
        id: 'h5',
        title: 'قيمة this والـ Arrow Functions ومفهوم الـ Prototype Chain',
        explain: 'في الدوال العادية، قيمة this بتتحدد حسب "مين نادى الدالة" (اللي قبل النقطة). أما الـ Arrow Function معندهاش this خاص بيها وبتاخدها من الـ Scope اللي حواليها.',
        code: `const player = {
  name: "Basel",
  score: 10,
  announce() {
    console.log(\`\${this.name}: \${this.score}\`);
  },
};
player.announce();`,
        gotcha: 'لو نقلت method لمتغير لوحده (const fn = player.announce; fn();)، قيمة this بتضيع وتبقى undefined في Strict Mode!',
      },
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
        q: 'ليه بنفضّل `let` و `const` على `var` في JS الحديثة؟',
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
        q: 'إيه اللي بيحصل لما تطبع متغير معرّف بـ `let` قبل سطر تعريفه؟',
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
    diagramSvg: `<svg dir="ltr" style="direction:ltr" viewBox="0 0 520 110" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="JavaScript Event Loop architecture">
      <rect x="14" y="20" width="142" height="70" rx="9" fill="var(--surface-canvas)" stroke="var(--accent)" stroke-opacity="0.6"/>
      <text x="85" y="49" text-anchor="middle" fill="var(--accent)" font-family="var(--font-code)" font-size="13" font-weight="600">Call Stack</text>
      <text x="85" y="71" text-anchor="middle" fill="var(--ink-muted)" font-family="var(--font-code)" font-size="11.5">runs sync JS</text>

      <path d="M162 55H184" stroke="var(--ink-muted)" stroke-width="2"/>

      <rect x="188" y="20" width="144" height="70" rx="9" fill="var(--surface-canvas)" stroke="var(--syn-kw)" stroke-opacity="0.6"/>
      <text x="260" y="49" text-anchor="middle" fill="var(--syn-kw)" font-family="var(--font-code)" font-size="13" font-weight="600">Web / Node API</text>
      <text x="260" y="71" text-anchor="middle" fill="var(--ink-muted)" font-family="var(--font-code)" font-size="11.5">fetch, timers</text>

      <path d="M338 55H360" stroke="var(--ink-muted)" stroke-width="2"/>

      <rect x="364" y="20" width="142" height="70" rx="9" fill="var(--ok-tint)" stroke="var(--ok)" stroke-opacity="0.6"/>
      <text x="435" y="49" text-anchor="middle" fill="var(--ok)" font-family="var(--font-code)" font-size="13" font-weight="600">Task Queue</text>
      <text x="435" y="71" text-anchor="middle" fill="var(--ink-muted)" font-family="var(--font-code)" font-size="11.5">waits turn</text>
    </svg>`,
    topics: [
      {
        id: 'a1',
        title: 'إزاي JS Single-Threaded وبتعمل Async؟ (الـ Event Loop و Microtasks)',
        explain: 'JS عندها Thread واحد للـ Call Stack، لكنها بتبعت المهام البطيئة (Timers, Network) للمتصفح أو Node. ولما تخلص، الـ Event Loop يدخلها طابور التنفيذ بس بعد ما الـ Stack يفضى.',
        code: `console.log("1. Start");
setTimeout(() => console.log("3. Timeout (Macrotask)"), 0);
Promise.resolve().then(() => console.log("2. Promise (Microtask)"));
console.log("1b. Sync end");`,
        gotcha: 'الـ Microtasks (Promises) دايمًا بتسبق الـ Macrotasks (setTimeout) حتى لو الـ timeout مكتوب 0ms!',
      },
      {
        id: 'a2',
        title: 'الـ Promises: Pending / Fulfilled / Rejected و .then / .catch',
        explain: 'الـ Promise زي إيصال مطعم: يا إما الطلب يجهز (Fulfilled) يا إما يترفض لسبب (Rejected). بنستقبل النتيجة بـ .then ونتعامل مع الخطأ بـ .catch.',
        code: `const checkWifi = (online) =>
  new Promise((resolve, reject) => {
    if (online) resolve("Connected!");
    else reject(new Error("No WiFi"));
  });

checkWifi(true)
  .then((msg) => console.log("OK:", msg))
  .catch((err) => console.log("ERR:", err.message));`,
        gotcha: 'Promise بدون .catch() لو عملت Reject بتعمل UnhandledRejection crash في Node — لازم دايمًا تمسك الخطأ.',
      },
      {
        id: 'a3',
        title: 'كتابة كود نظيف بـ async / await ومعالجة الأخطاء بـ try / catch',
        explain: 'async/await بتخلي كود الـ Promises يتقرأ من فوق لتحت كأنه كود عادي متسلسل، وبنلفّه جوه try / catch عشان لو حصل فشل نمسكه بنظافة.',
        code: `async function loadProfile() {
  try {
    const data = await Promise.resolve({ name: "Farouk", level: 2 });
    console.log("Loaded:", data.name);
  } catch (err) {
    console.log("Failed cleanly:", err.message);
  }
}
await loadProfile();`,
        gotcha: 'جوه دالة async، لو رميت Error أو نسيت try/catch، الـ Error مبيوقفش بس — ده بيحوّل نتيجة الدالة كلها لـ Rejected Promise.',
      },
      {
        id: 'a4',
        title: 'تشغيل طلبات بالتوازي بـ Promise.all و Promise.allSettled',
        explain: 'لو عندك 3 طلبات API ملهاش علاقة ببعض، متستناش واحد ورا التاني! شغّلهم مع بعض بـ Promise.all عشان توفر الوقت، أو Promise.allSettled لو عايز تعرف نتيجة كل واحد حتى لو واحد وقع.',
        code: `const tasks = [Promise.resolve("A"), Promise.reject(new Error("B down"))];
const report = await Promise.allSettled(tasks);
console.log(report.map((r) => r.status));`,
        gotcha: 'Promise.all بتفشل كلها فورًا لو عنصر واحد فقط عمل Reject؛ استخدم Promise.allSettled لما تحتاج الباقي يكمل.',
      },
      {
        id: 'a5',
        title: 'التعامل مع APIs حقيقية بـ fetch() و JSON',
        explain: 'دالة fetch() بترجع Promise لـ Response Object. محتاجين الأول نفحص res.ok وبعدين نعمل await res.json() عشان نفك البيانات.',
        code: `// Pattern for real API calls:
async function safeFetchJson(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(\`HTTP \${res.status}\`);
  return res.json();
}
console.log("safeFetchJson ready:", typeof safeFetchJson);`,
        gotcha: 'مقلب fetch الشهير: الـ 404 أو 500 مش بتعمل Reject لـ fetch! لازم إنت تفحص if (!res.ok) بنفسك.',
      },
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
        q: 'إيه ترتيب الطباعة: `console.log("A"); setTimeout(() => console.log("B"), 0); console.log("C");`؟',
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
        q: 'لو نسيت تكتب `await` قبل دالة `async` بترجع قيمة، إيه اللي هيمسكه المتغير؟',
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
    arenaLinks: ['08-error-decoder', '09-mini-router'],
    diagramTitle: 'شجرة الـ DOM وتدفق الـ Events',
    diagramSvg: `<svg dir="ltr" style="direction:ltr" viewBox="0 0 520 112" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="DOM tree structure from document to elements">
      <rect x="195" y="10" width="130" height="32" rx="7" fill="var(--accent-tint)" stroke="var(--accent)" stroke-opacity="0.65"/>
      <text x="260" y="31" text-anchor="middle" fill="var(--accent)" font-family="var(--font-code)" font-size="13" font-weight="600">document</text>

      <path d="M260 42V56M110 56H410M110 56V68M260 56V68M410 56V68" stroke="var(--hairline-strong)" stroke-width="1.75"/>

      <rect x="45" y="68" width="130" height="32" rx="7" fill="var(--surface-canvas)" stroke="var(--hairline-strong)"/>
      <text x="110" y="89" text-anchor="middle" fill="var(--ink-primary)" font-family="var(--font-code)" font-size="12.5">&lt;header&gt;</text>

      <rect x="195" y="68" width="130" height="32" rx="7" fill="var(--surface-canvas)" stroke="var(--syn-kw)" stroke-opacity="0.65"/>
      <text x="260" y="89" text-anchor="middle" fill="var(--syn-kw)" font-family="var(--font-code)" font-size="12.5">&lt;main&gt;</text>

      <rect x="345" y="68" width="130" height="32" rx="7" fill="var(--surface-canvas)" stroke="var(--hairline-strong)"/>
      <text x="410" y="89" text-anchor="middle" fill="var(--ink-primary)" font-family="var(--font-code)" font-size="12.5">&lt;button&gt;</text>
    </svg>`,
    topics: [
      {
        id: 'm1',
        title: 'اختيار العناصر وتعديلها: querySelector, textContent, classList',
        explain: 'المتصفح بيحوّل الـ HTML لشجرة اسمها DOM. بنمسك أي عنصر بـ document.querySelector ونعدّل نصه بـ textContent أو نبدّل كلاساته بـ classList.toggle.',
        code: `// Browser DOM manipulation pattern:
const fakeBtn = { text: "Dark", classes: new Set(["btn"]) };
fakeBtn.classes.add("is-active");
fakeBtn.text = "Light";
console.log(fakeBtn.text, [...fakeBtn.classes]);`,
        gotcha: 'لو الـ <script> محطوط في <head> من غير defer أو type="module"، querySelector هترجع null لأن العناصر لسه متقرأتش!',
      },
      {
        id: 'm2',
        title: 'الـ Events و Event Delegation (ليسنر واحد بدل 100 ليسنر!)',
        explain: 'الأحداث بتطلع لفوق في الشجرة (Bubbling). بدل ما تحط click listener على 100 زرار في قائمة، حط listener واحد على الأب واسأل e.target.closest("button")!',
        code: `// Event Delegation concept:
function handleListClick(clickedTag, itemId) {
  if (clickedTag !== "BUTTON") return "ignored";
  return \`Handled item #\${itemId}\`;
}
console.log(handleListClick("BUTTON", 42));`,
        gotcha: 'لو دست على أيقونة <svg> جوه زرار، e.target بيكون الـ SVG مش الزرار نفسه! دايمًا استخدم e.target.closest("button").',
      },
      {
        id: 'm3',
        title: 'التعامل مع الـ Forms و preventDefault() و Validation',
        explain: 'أي <form> في HTML افتراضيًا بتعمل Reload للصفحة لما تضغط Submit. بنستخدم e.preventDefault() عشان نمسك البيانات ونفحصها بـ JS على مزاجنا.',
        code: `function validateEmail(raw) {
  const email = String(raw || "").trim();
  if (!email.includes("@")) return { ok: false, error: "Missing @" };
  return { ok: true, email };
}
console.log(validateEmail("  farouk@js.dev "));`,
        gotcha: 'معتمدش على validation المتصفح لوحده أو placeholder كبديل عن <label>؛ الـ label الواضح أساسي للـ Accessibility.',
      },
      {
        id: 'm4',
        title: 'حفظ حالة المستخدم في المتصفح بـ localStorage + JSON.stringify',
        explain: 'localStorage مخزن صغير جوه متصفح المستخدم مبيتمسحش مع الـ Refresh. عشان تخزّن فيه Array أو Object لازم تحوله لـ JSON نصي الأول.',
        code: `const prefs = { theme: "dark", fontSize: 16 };
const serialized = JSON.stringify(prefs);
const restored = JSON.parse(serialized);
console.log("Restored:", restored.theme, restored.fontSize);`,
        gotcha: 'لو البيانات في localStorage اتعدلت وبقت بايظة، JSON.parse هترمي SyntaxError — لفّها دايمًا جوه try/catch!',
      },
      {
        id: 'm5',
        title: 'الأمان في الـ DOM: ليه textContent أأمن من innerHTML (منع XSS)',
        explain: 'لو حطيت نص جاي من مستخدم جوه innerHTML ممكن يكتب <img onerror="..."> ويشغّل كود خبيث! أما textContent بيعرضه كنص آمن 100%.',
        code: `const escapeHtml = (s) =>
  String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

console.log(escapeHtml('<script>alert("xss")</script>'));`,
        gotcha: 'حتى مع الـ URLs لو جاية من مستخدم، اتأكد إنها بتبدأ بـ https:// أو http:// مش javascript:!',
      },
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
        q: 'ليه `textContent` أأمن من `innerHTML` لما تعرض نص كتبه المستخدم؟',
        options: ['عشان textContent أسرع في الكتابة بس', 'لأن innerHTML ممكن ينفذ كود <script> خبيث (ثغرة XSS)، أما textContent بيعرضه كنص صافي', 'مفيش فرق أمني بينهم', 'innerHTML مبيشتغلش في Chrome'],
        answer: 1,
        explain: 'إوعى تحط مدخلات مستخدم مباشرة جوه innerHTML بدون Escaping عشان تحمي موقعك من الـ XSS!',
      },
      {
        q: 'إيه فايدة `e.preventDefault()` جوه submit event بتاع `<form>`؟',
        options: ['بيمسح بيانات الفورم', 'بيمنع المتصفح يعمل Reload للصفحة عشان تعالج البيانات بـ JS', 'بيقفل التاب', 'بيبعت البيانات مرتين'],
        answer: 1,
        explain: 'السلوك الافتراضي للـ Form إنه يعمل Reload للصفحة؛ preventDefault() بتديك التحكم الكامل بـ JS.',
      },
      {
        q: 'عشان تحفظ Object جوه `localStorage` لازم تعمل إيه الأول؟',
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
    arenaLinks: ['10-study-analytics'],
    diagramTitle: 'دورة المهندس المحترف',
    diagramSvg: `<svg dir="ltr" style="direction:ltr" viewBox="0 0 520 96" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Engineering workflow: Plan, Build, Test, Review">
      <rect x="14" y="22" width="102" height="50" rx="8" fill="var(--surface-canvas)" stroke="var(--hairline-strong)"/>
      <text x="65" y="52" text-anchor="middle" fill="var(--ink-primary)" font-family="var(--font-code)" font-size="13">1. Plan</text>

      <path d="M122 47H140" stroke="var(--accent)" stroke-width="2"/>
      <rect x="144" y="22" width="102" height="50" rx="8" fill="var(--accent-tint)" stroke="var(--accent)" stroke-opacity="0.6"/>
      <text x="195" y="52" text-anchor="middle" fill="var(--accent)" font-family="var(--font-code)" font-size="13">2. Build</text>

      <path d="M252 47H270" stroke="var(--accent)" stroke-width="2"/>
      <rect x="274" y="22" width="102" height="50" rx="8" fill="var(--ok-tint)" stroke="var(--ok)" stroke-opacity="0.6"/>
      <text x="325" y="52" text-anchor="middle" fill="var(--ok)" font-family="var(--font-code)" font-size="13">3. Test</text>

      <path d="M382 47H400" stroke="var(--accent)" stroke-width="2"/>
      <rect x="404" y="22" width="102" height="50" rx="8" fill="var(--surface-canvas)" stroke="var(--syn-kw)" stroke-opacity="0.6"/>
      <text x="455" y="52" text-anchor="middle" fill="var(--syn-kw)" font-family="var(--font-code)" font-size="13">4. PR</text>
    </svg>`,
    topics: [
      {
        id: 'r1',
        title: 'الـ Debugging الذكي (DevTools Breakpoints و console.table)',
        explain: 'بدل ما تحط console.log في 20 مكان، استخدم console.table() لعرض الـ Arrays/Objects كجدول منظم، أو debugger; عشان توقف التنفيذ وتتفرج على المتغيرات لايف.',
        code: `const squad = [
  { name: "Abo Kamal", level: 2 },
  { name: "Farouk", level: 2 },
  { name: "Basel", level: 1 },
];
console.table(squad);`,
        gotcha: 'لما تطبع Object بـ console.log(obj) في المتصفح وتعدّله بعدها بسطر، الكونسول ساعات بيعرضلك القيمة الجديدة لما تفتح السهم — اطبع JSON.stringify أو {...obj} للقطة ثابتة!',
      },
      {
        id: 'r2',
        title: 'كتابة اختبارات تلقائية بـ node:test و assert',
        explain: 'Node.js جاي معاه Test Runner جاهز بدون ما تثبت أي مكتبة خارجية! اكتب assert.deepStrictEqual على دوالك عشان تتأكد إنها شغالة حتى بعد أي تعديل مستقبلي.',
        code: `import assert from "node:assert/strict";

const add = (a, b) => a + b;
assert.strictEqual(add(2, 3), 5);
console.log("Assertion passed cleanly!");`,
        gotcha: 'في الاختبارات استخدم deepStrictEqual مع الـ Objects والـ Arrays — لأن strictEqual({a:1}, {a:1}) بتفشل لأنهم عنوانين مختلفين في الذاكرة.',
      },
      {
        id: 'r3',
        title: 'مبادئ الكود النظيف: أسماء واضحة، دوال صغيرة، و YAGNI',
        explain: 'الكود بيتقري أكتر ما بيتكتب بـ 10 مرات. سمّي المتغيرات بأسماء تشرح معناها، اقسم الدالة الطويلة، وطبق YAGNI: متبنيش تعقيدات مش محتاجها دلوقتي.',
        code: `// Clear & boring beats clever & cryptic:
const isEligibleForDiscount = (total, isVip) => isVip || total >= 300;
console.log(isEligibleForDiscount(350, false));`,
        gotcha: 'تجنب أسماء المتغيرات الغامضة زي x و data2 و temp — بعد أسبوعين إنت نفسك مش هتفتكر كانت بتعمل إيه.',
      },
      {
        id: 'r4',
        title: 'الشغل الجماعي بـ Git Branches و Pull Requests و Code Review',
        explain: 'في التيم، كل ميزة بتتعمل على Branch مستقل وتترفع في Pull Request عشان صحابك يقرأوا الكود ويدّوك ملاحظات قبل الدمج في main.',
        code: `// Typical team rhythm:
// 1. git pull --rebase
// 2. git checkout -b feat/my-task
// 3. commit -> push -> open PR -> Code Review!
console.log("Team Git workflow ready!");`,
        gotcha: 'إوعى ترفع ملفات الأسرار (.env) أو node_modules على GitHub — اتأكد دايمًا من .gitignore قبل أول commit.',
      },
      {
        id: 'r5',
        title: 'بناء مشروع تخرج صغير للـ Squad (تطبيق ويب أو CLI كامل)',
        explain: 'أحسن طريقة تثبّت بيها كل اللي اتعلمته إنكم تختاروا مشكلة حقيقية صغيرة (حاسبة مصاريف، Tracker مذاكرة، أو Quiz App) وتبنوها من الصفر بـ HTML/CSS/JS أو Node.',
        code: `const roadmapComplete = true;
const nextStep = roadmapComplete ? "Build something real together!" : "Keep going!";
console.log(nextStep);`,
        gotcha: 'متقعش في فخ "مشروع ضخم يخلص في شهرين" — ابني نسخة صغيرة شغالة في يومين، وجرّبها، وبعدين كبّرها.',
      },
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
