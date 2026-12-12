<div dir="rtl">

# 10 — مشروع التخرج: تحليلات مذاكرة الـ Squad 🏆 (`summarizeSquadStudy`)

**المستوى:** Level 3 — Real-World JS  
**المفهوم:** دمج كل اللي اتعلمته (Arrays، Objects، Grouping، Sorting، Immutability، و Edge Cases).

## القصة
ده تحدي التخرج بتاع الحلبة! عندك سجل جلسات مذاكرة للـ Squad، كل جلسة شكلها `{ member, topic, minutes }`. عايزين دالة `summarizeSquadStudy(sessions)` تطلع تقرير شامل بدون تعديل الـ Array الأصلية!

## المطلوب
رجّع Object بالشكل:
- `totalMinutes`: إجمالي دقايق المذاكرة لكل الفريق (تجاهل الجلسات اللي `minutes <= 0`).
- `byMember`: Object بيجمع دقايق كل عضو (مثال: `{ abokamal: 90, farouk: 60 }`).
- `topMember`: اسم العضو صاحب أعلى مجموع دقايق (ولو مفيش جلسات صالحة رجّع `null`؛ لو فيه تعادل، الأسبق أبجديًا يكسب).

## تحت الكبوت 🔬
</div>

```text
sessions[]
  ├── filter(s => s.minutes > 0)
  ├── group into byMember = { abokamal: 90, farouk: 60 }
  └── pick highest total -> { totalMinutes, byMember, topMember }
```

<div dir="rtl">

<details>
<summary>💡 Hint 1</summary>
اعمل Object فاضي `const byMember = {}` وامشي على الجلسات اللي `minutes > 0`: `byMember[s.member] = (byMember[s.member] || 0) + s.minutes`.
</details>

<details>
<summary>💡 Hint 2</summary>
عشان تختار `topMember` بترتيب ثابت وقت التعادل، اعمل `Object.entries(byMember).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))`.
</details>

</div>
