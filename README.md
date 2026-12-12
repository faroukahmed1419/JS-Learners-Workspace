<div dir="rtl">

# JS Learners Workspace ⚡

أهلاً بيكم في **مقر المذاكرة الرسمي** لتلاتة صحاب قرروا يفهموا **JavaScript** صح — بدم خفيف، من غير جو الكتب الناشف، ومن غير حفظ أعمى.

> القاعدة الذهبية هنا (بروح **Bits & Pixels**): الكود مش طلاسم، والـ Error مش عدوك — الـ Error ده صاحبك اللي بيشاورلك على المكان الغلط ببلاش!

---

## تشغيل الاستوديو في خطوة واحدة 🚀

المستودع ده معاه واجهة ويب محلية خفيفة اسمها **JS Squad Studio** (مبنية بـ Node.js **بصفر مكتبات خارجية** — يعني مفيش `npm install` ولا وجع دماغ!).

</div>

```bash
# 1. نزّل الريبو (لو لسه منزلتهاش)
git clone https://github.com/faroukahmed1419/JS-Learners-Workspace.git
cd JS-Learners-Workspace

# 2. شغّل الاستوديو (هيفتح المتصفح لوحده على http://127.0.0.1:3333)
npm run studio
```

<div dir="rtl">

> 💡 **تسهيلة لويندوز:** لو مكسل تفتح التيرمينال، اعمل **دبل كليك** على ملف `start-studio.bat` وهيفتحلك الاستوديو على طول!

### الاستوديو بيديك إيه؟
- **🏆 حلبة التحديات (Arena):** 7 تحديات متدرجة من الصفر لحد الـ Closures والـ Async، بتكتب الحل وتدوس **Check** وتاخد Feedback فوري + Hints متدرجة.
- **⚡ مساحتي الحرة (My Space):** أيًا كان الكورس اللي بتذاكر منه، تقدر تكتب أي كود JS في الـ Playground وتشوف `console.log` والـ Errors لايف، وتحفظ ملخصاتك في `notes/` — وكل ده متزامن مع نفس الملفات لو فتحتها في VS Code!
- **🧠 AI Mentor مجاني (Google Gemini):** Mentor سقراطي بدم خفيف شايف كودك والـ Error بتاعك، يشرحلك اللي بيحصل تحت الكبوت ويديك Hints من غير ما يحرقلك المتعة. *(شوف خطوات تفعيل مفتاح جوجل المجاني من جوه الاستوديو أو من [`guides/gemini-setup.md`](guides/gemini-setup.md)).*
- **🚀 Git Sync بضغطة زر:** تختار اسمك فوق، تشوف الملفات اللي عدلتها في فولدرك بس، وتدوس Sync عشان يسحب شغل صحابك ويرفع شغلك بأمان من غير Merge Conflicts!

---

## فريق المذاكرة (The Squad) 👥

كل واحد ليه أوضته المستقلة، حر يذاكر من الكورس أو المصدر اللي يريحه:

| العضو | الفولدر الشخصي | شغال على إيه دلوقتي؟ |
|---|---|---|
| **أحمد (أبو كمال)** | [`squad/abokamal/`](squad/abokamal/) | عدّل في `squad/abokamal/README.md` |
| **فاروق** | [`squad/farouk/`](squad/farouk/) | عدّل في `squad/farouk/README.md` |
| **باسل** | [`squad/basel/`](squad/basel/) | عدّل في `squad/basel/README.md` |

---

## خريطة المكان 🗺️

</div>

```text
JS-Learners-Workspace/
├── studio/          # واجهة JS Squad Studio (السيرفر المحلي + الواجهة + Gemini + Git Sync)
├── arena/           # حلبة الـ 7 تحديات المتدرجة (قوالب جاهزة + اختبارات)
├── squad/           # مساحاتنا الشخصية (abokamal / farouk / basel) — صفر Merge Conflicts!
├── guides/          # أدلة سريعة بالمصري (توصيل Gemini، دستور الـ AI، Git، وأسرار JS)
├── scripts/         # محرك التحديات للـ CLI والاختبارات (arena.mjs)
├── Practices/       # متحف أول Commit في الريبو (main.js) 🏛️
└── AGENTS.md        # قواعد الـ AI Mentor لو فتحت الريبو في AI Editor
```

<div dir="rtl">

---

## أوامر التيرمينال السريعة (لو بتحب الـ CLI) ⌨️

</div>

```bash
npm run studio                # يفتح واجهة JS Squad Studio في المتصفح
npm run arena                 # يعرض التحديات الـ 7 ومين خلص إيه
npm run grab abokamal 01      # ينسخ التحدي 01 لفولدر abokamal بدون ما يمسح شغلك القديم
npm run check abokamal 01     # يصحح حلك للتحدي 01 في التيرمينال
npm run doctor                # يتأكد إن Node والريبو تمام 100%
```

<div dir="rtl">

---

## دستور المذاكرة الـ 3 📜

1. **مفيش سؤال غبي:** كلنا هنا عشان نتعلم. لو حاجة مش فاهمها، اسأل صحابك أو الـ Mentor لحد ما تنور في دماغك.
2. **الزم فولدرك تنام مرتاح:** كل واحد بيعدّل في `squad/<اسمه>/` بس، فمستحيل حد يمسح شغل التاني.
3. **الـ AI مسموح — بس عشان تفهم بجد:** استخدمه كـ Mentor يشرح ويسألك ويكشف أخطائك، مش كـ ماكينة Copy-Paste. *(اقرأ [`guides/ai-honor-code.md`](guides/ai-honor-code.md)).*

---

## أدلة سريعة هتحتاجها 📚
- 🔑 **[إزاي تجيب مفتاح Google Gemini المجاني في دقيقتين](guides/gemini-setup.md)**
- 🧠 **[دستور استخدام الـ AI + باقة البرومبتات الجاهزة](guides/ai-honor-code.md)**
- 🛟 **[دليل النجاة من Git في 3 دقايق](guides/git-survival.md)**
- 🔬 **[أسرار JS تحت الكبوت (رسومات ASCII)](guides/js-under-the-hood.md)**

</div>
