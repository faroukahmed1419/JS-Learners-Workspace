<div dir="rtl">

# 🔬 أسرار JavaScript تحت الكبوت (Cheat Sheet بصري)

ملخص سريع بأسلوب **Bits & Pixels** لأكتر 4 مفاهيم بتلخبط أي حد بيتعلم JS:

---

## 1) الصندوق vs العنوان (Primitives vs Objects) 📦

لما تنسخ رقم أو نص (`number`, `string`, `boolean`)، JS بتعمل **نسخة جديدة** في صندوق تاني.  
لكن لما تنسخ Object أو Array بـ `=`، إنت بتنسخ **العنوان (Reference)** لنفس المكان في الذاكرة!

</div>

```text
Primitives (Copy by Value):            Objects / Arrays (Copy by Reference):
let a = 10;                            const order1 = { price: 100 };
let b = a;                             const order2 = order1; // نفس العنوان!
b = 20;                                order2.price = 50;

[a: 10]   [b: 20]  <- منفصلين          order1 ──┐
                                                ├──► { price: 50 }  <- الاتنين اتغيروا!
                                       order2 ──┘

الحل لما تحب تعمل نسخة نضيفة (Immutable Copy):
const order2 = { ...order1, price: 50 };  // صندوق جديد تماماً!
```

<div dir="rtl">

---

## 2) مقلب `==` vs `===` والـ 6 Falsy Values 🎭

دايمًا استخدم `===` عشان JS متقعدش تخمّن وتحوّل الأنواع من وراك (`"5" == 5` بتدي `true`، لكن `"5" === 5` بتدي `false`!).

واحفظ القيم الـ **6** الوحيدة اللي بتتعامل كـ `false` في الـ `if`:
</div>

```text
Falsy (6 فقط):   false  |  0  |  ""  |  null  |  undefined  |  NaN
Truthy (الباقي): "0"  |  "false"  |  []  |  {}  |  42  |  "hello"
```

<div dir="rtl">

---

## 3) قاموس أشهر 5 Errors في JS (متخافش منهم!) 🚨

| الـ Error | معناه بالمصري | أشهر سبب |
|---|---|---|
| `SyntaxError` | JS مش عارفة تقرأ الجملة أصلًا قبل ما تشغّلها | ناسي قوس `}` أو `)` أو فاصلة أو علامة تنصيص |
| `ReferenceError` | بتنده على متغير مش موجود في الـ Scope ده | غلطة إملائية في اسم المتغير أو استخدمته قبل ما تعرّفه |
| `TypeError` | بتحاول تعمل حاجة على نوع بيانات ميقبلهاش | بتعمل `user.name` و `user` طلع `undefined` أو بتنادي متغير كأنه function |
| `RangeError` | الرقم أو التكرار خرج بره الحدود المسموحة | Recursive function بتنده على نفسها للأبد (`Maximum call stack size exceeded`) |
| `NaN` (مش Error، بس مقلب!) | "Not a Number" — نتيجة عملية حسابية بايظة | ضربت `"أحمد" * 2` أو جمعت رقم مع `undefined` |

---

## 4) الـ Event Loop ببساطة (مطعم الشاورما 🌯)

JavaScript عندها **كاشير واحد بس (Single-Threaded Call Stack)** — بس ليه مبتوقفش لما تطلب بيانات من النت (`fetch` / `setTimeout`)؟

</div>

```text
  [ Call Stack ]          [ Web APIs / Node ]          [ Task Queue ]
  (الكاشير الواحد)         (المطبخ بيجهّز الطلب)        (طابور التسليم)
        │                          │                          │
  1. console.log("A")              │                          │
  2. setTimeout(..., 0) ─────────► يستنى في المطبخ            │
  3. console.log("C")              │                          │
        │                          └──── جهّز الطلب ────────► () => log("B")
        │                                                     │
  4. الكاشير فاضي؟ ◄────────────── Event Loop يسحب ───────────┘
  5. console.log("B")

  الناتج دايمًا:  A  ثم  C  ثم  B  !
```
