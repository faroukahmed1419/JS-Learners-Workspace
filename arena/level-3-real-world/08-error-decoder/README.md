<div dir="rtl">

# 08 — حارس البيانات ومعالجة الأخطاء 🛡️ (`parseUserAge`)

**المستوى:** Level 3 — Real-World JS  
**المفهوم:** `throw new Error()`، التحقق من المدخلات عند الحدود (Input Validation)، و `Number.isInteger`.

## القصة
في الشغل الحقيقي، بيانات المستخدمين اللي جاية من الفورمز والـ APIs دايمًا فيها مفاجآت (`"abc"`، `""`، `NaN`، `-5`، `25.7`). عايزين دالة `parseUserAge(rawInput)` تنظف المدخل أو ترمي Error واضح!

## المطلوب
- اقبل رقم (`22`) أو نص رقمي (`" 22 "` بعد `.trim()`).
- لو المدخل فاضي (`""` أو `null` أو `undefined` أو `boolean`) → ارمي `Error` برسالة فيها `'INVALID_FORMAT'`.
- حوّل القيمة لرقم وتأكد إنها **عدد صحيح (`Number.isInteger`)** — لو مش عدد صحيح ارمي `Error('INVALID_FORMAT')`.
- لو السن أقل من `13` أو أكبر من `120` → ارمي `Error('OUT_OF_RANGE')`.
- غير كده → رجّع السن كـ `number`.

## تحت الكبوت 🔬
</div>

```text
// Careful! In JavaScript:
Number("")     // -> 0   (trap! empty string becomes 0)
Number(true)   // -> 1   (trap! boolean becomes 1)
Number(" 22 ") // -> 22  (valid!)
```

<div dir="rtl">

<details>
<summary>💡 Hint 1</summary>
ارفض الـ `boolean` و `null` و `undefined` والنص الفاضي الأول قبل ما تنادي `Number(...)`.
</details>

<details>
<summary>💡 Hint 2</summary>
استخدم `Number.isInteger(age)` عشان ترفض `NaN` و `Infinity` والأرقام العشرية زي `22.5` في خطوة واحدة!
</details>

</div>
