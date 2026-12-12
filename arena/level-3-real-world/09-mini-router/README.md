<div dir="rtl">

# 09 — محرك روابط صغير 🧭 (`parseQueryParams`)

**المستوى:** Level 3 — Real-World JS  
**المفهوم:** استخدام أدوات الـ Standard Library (`URLSearchParams`) + تحويل البيانات لـ Object نظيف.

## القصة
عايزين دالة `parseQueryParams(urlOrQuery)` تفك أي رابط أو Query String وتطلع منه Parameters جاهزة زي اللي السيرفرات بتعملها!

## المطلوب
- المدخل ممكن يكون رابط كامل (`"https://squad.dev/search?topic=closures&level=2"`) أو Query String (`"?topic=closures&level=2"` أو `"topic=closures"`).
- لو مفيش Query parameters أو النص فاضي → رجّع `{}`.
- فك الـ URL encoding (مثل `%20` أو `+` تبقى مسافة) ورجّع Object بسيط `{ key: value }` (لو المفتاح اتكرر، آخر قيمة تكسب).

## تحت الكبوت 🔬
</div>

```text
// Don't reinvent URL parsing with fragile .split('&')!
// Use the built-in URLSearchParams API:
const params = new URLSearchParams("topic=js%20loops&level=1");
Object.fromEntries(params.entries());
// -> { topic: "js loops", level: "1" }
```

<div dir="rtl">

<details>
<summary>💡 Hint 1</summary>
لو النص فيه علامة `?`، خد الجزء اللي بعدها بس (مثلًا `input.includes('?') ? input.split('?')[1] : input`) وتجاهل أي `#hash` في الآخر.
</details>

<details>
<summary>💡 Hint 2</summary>
`Object.fromEntries(new URLSearchParams(query))` بيفك الـ encoding ويبني الـ Object في سطر واحد!
</details>

</div>
