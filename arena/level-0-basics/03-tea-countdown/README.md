<div dir="rtl">

# 03 — عداد الشاي وسبرنت المذاكرة 🍵 (`buildStudySprint`)

**المستوى:** Level 0 — Basics  
**المفهوم:** `for` Loops، باقي القسمة `%` (Modulo)، وبناء Array.

## القصة
ده تحدي FizzBuzz الكلاسيكي بس على الطريقة المصرية!  
عايزين دالة `buildStudySprint(rounds)` تعمل جدول لجولات المذاكرة من `1` لحد `rounds`:
- لو الجولة بتقبل القسمة على **3 و 5 مع بعض** → حط `'SHAI_BREAK'` (بريك شاي بلبن!).
- لو بتقبل القسمة على **3 بس** → حط `'STRETCH'`.
- لو بتقبل القسمة على **5 بس** → حط `'WATER'`.
- غير كده → حط رقم الجولة نفسه (`i`).
- لو `rounds <= 0` → رجّع Array فاضية `[]`.

## تحت الكبوت (Bits & Pixels) 🔬
</div>

```text
// Order matters! Check 15 BEFORE 3 or 5:
i = 15
  ├── i % 15 === 0  -> 'SHAI_BREAK'  (correct!)
  └── if i % 3 === 0 came first -> 'STRETCH' (bug!)
```

<div dir="rtl">

<details>
<summary>💡 Hint 1</summary>
اعمل `const result = [];` وامشي بـ `for (let i = 1; i <= rounds; i++)` واعمل `result.push(...)`.
</details>

<details>
<summary>💡 Hint 2</summary>
الشرط الأول يكون `i % 3 === 0 && i % 5 === 0` (أو `i % 15 === 0`).
</details>

</div>
