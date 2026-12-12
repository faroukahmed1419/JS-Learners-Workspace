<div dir="rtl">

# 01 — فاتورة الشاورما 🌯 (`splitShawarmaBill`)

**المستوى:** Level 0 — Basics  
**المفهوم:** Variables (`const`/`let`)، العمليات الحسابية، التقريب لرقمين عشريين، و Guard Clauses.

## القصة
بعد قعدة مذاكرة طويلة، طلبتوا شاورما إنت وصحابك. عايزين دالة `splitShawarmaBill(subtotal, tipPercent, peopleCount)` تحسب الإجمالي بالـ Tip ونصيب كل واحد بالعدل!

## المطلوب
- لو `peopleCount <= 0` أو `subtotal < 0` أو `tipPercent < 0` → رجّع `null`.
- غير كده، احسب:
  - `total = subtotal + (subtotal * tipPercent / 100)`
  - `perPerson = total / peopleCount`
- قرّب `total` و `perPerson` لأقرب **رقمين عشريين** كأرقام (`number` مش `string`!).
- رجّع Object بالشكل: `{ total, perPerson }`.

## تحت الكبوت (Bits & Pixels) 🔬
</div>

```text
مقلب شائع في JS:
(100 / 3).toFixed(2)  ──►  "33.33"  (ده String مش Number!)
Number((100 / 3).toFixed(2))  ──►  33.33  (كده بقى Number مظبوط!)
```

<div dir="rtl">

<details>
<summary>💡 Hint 1</summary>
ابدأ بـ Guard Clause في أول الدالة: لو أي رقم مش منطقي (`peopleCount <= 0 || subtotal < 0 || tipPercent < 0`) اعمل `return null;` فورًا.
</details>

<details>
<summary>💡 Hint 2</summary>
عشان تقرب رقم وتخليه يفضل `number` استخدم `Number(value.toFixed(2))` أو `Math.round(value * 100) / 100`.
</details>

</div>
