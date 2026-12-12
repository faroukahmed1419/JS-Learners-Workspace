<div dir="rtl">

# 02 — أمن الـ Workspace Cafe ☕ (`checkCafeEntry`)

**المستوى:** Level 0 — Basics  
**المفهوم:** Conditions، `===` vs `==`، Truthy / Falsy، و Early Return.

## القصة
فتحتوا كافيه مذاكرة للمبرمجين، وعايزين دالة `checkCafeEntry(visitor)` تقرر مين يدخل بناءً على القواعد بالترتيب ده:

## المطلوب (بالترتيب!)
المدخل `visitor` عبارة عن Object: `{ name, age, hasLaptop, isMember }`.
1. لو `visitor` مش موجود (`null` / `undefined`) أو `name` فاضي بعد `.trim()` → رجّع `'INVALID'`.
2. لو `age < 16` (أو `typeof age !== 'number'`) → رجّع `'DENIED_AGE'`.
3. لو `isMember === true` → رجّع `'VIP'` (الـ VIP يدخل حتى من غير لابتوب!).
4. لو `hasLaptop === true` → رجّع `'ALLOWED'`.
5. غير كده → رجّع `'DENIED_LAPTOP'`.

## تحت الكبوت (Bits & Pixels) 🔬
</div>

```text
// Strict equality beats loose equality:
if ("true" == true)    // false!
if ("false")           // true! (non-empty string is truthy)
visitor.isMember === true  // Safe & exact!
```

<div dir="rtl">

<details>
<summary>💡 Hint 1</summary>
استخدم Early Return: كل قاعدة `if` بترجع النتيجة على طول من غير ما تحتاج `else if` متداخلة!
</details>

<details>
<summary>💡 Hint 2</summary>
اتأكد إن `typeof visitor.name === 'string' && visitor.name.trim().length > 0` عشان تتفادى أي Crash لو `name` كان `undefined`.
</details>

</div>
