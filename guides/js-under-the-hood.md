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
let b = a;                             const order2 = order1; // Same reference!
b = 20;                                order2.price = 50;

[a: 10]   [b: 20]  (separate boxes)    order1 --+
                                                +--> { price: 50 }  (both mutated!)
                                       order2 --+

// Clean Immutable Copy (Spread Operator):
const order3 = { ...order1, price: 50 };  // Brand-new box in Heap
```

<div dir="rtl">

---

## 2) مقلب المقارنة (`==` مقابل `===`) والقيم الـ 6 الفالسي 🎭

دايمًا استخدم `===` عشان JS متقعدش تخمّن وتحوّل الأنواع من وراك (`"5" == 5` بتدي `true`، لكن `"5" === 5` بتدي `false`!).

القيم الـ **6** الوحيدة في اللغة اللي بتتعامل كـ `false` جوه `if` (وما عداها كله `Truthy`):
</div>

```text
Falsy (only 6):  false  |  0  |  ""  |  null  |  undefined  |  NaN
Truthy (all):    "0"    |  "false"  |  []  |  {}  |  42  |  "hello"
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

JavaScript عندها **كاشير واحد بس (`Single-Threaded Call Stack`)** — طب إزاي مبتقفش لما تطلب بيانات من النت عبر `fetch` أو `setTimeout`؟

الموضوع متقسم على 3 أماكن: الكاشير (`Call Stack`)، والمطبخ (`Web / Node APIs`)، وطابور التسليم (`Task Queue`).

</div>

```text
  [ Call Stack ]          [ Web / Node APIs ]          [ Task Queue ]
  (Single Cashier)        (Kitchen Prep / Timer)       (Delivery Line)
        |                          |                          |
  1. console.log("A")              |                          |
  2. setTimeout(..., 0) ---------> waits in kitchen           |
  3. console.log("C")              |                          |
        |                          +---- ready! ------------> () => log("B")
        |                                                     |
  4. Stack empty? <-------------- Event Loop pulls -----------+
  5. console.log("B")

  Always prints in order:  A  ->  C  ->  B
```
