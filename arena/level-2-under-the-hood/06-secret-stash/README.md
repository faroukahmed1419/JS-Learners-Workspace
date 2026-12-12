<div dir="rtl">

# 06 — الحصّالة السرية 🐷 (`createStash`)

**المستوى:** Level 2 — Under the Hood  
**المفهوم:** Lexical Scope & **Closures** (الشنطة السحرية اللي الفانكشن بتاخدها معاها!).

## القصة
عايزين نعمل "حصّالة" لكل واحد منكم يحوش فيها للابتوب جديد — بس بشرط: محدش يقدر يعدّل الرصيد من بره غير عن طريق `deposit` و `withdraw` بس!

## المطلوب
اكتب دالة `createStash(initialBalance = 0)` بترجع Object فيه 3 دوال:
1. `balance()` → ترجع الرصيد الحالي.
2. `deposit(amount)` → لو `amount > 0` تزوده على الرصيد، وفي كل الأحوال ترجع الرصيد الجديد. (تتجاهل الأرقام `<= 0`).
3. `withdraw(amount)` → لو `amount > 0 && amount <= current` تخصمه وترجع `{ ok: true, balance: current }`؛ غير كده متخصمش وترجع `{ ok: false, balance: current }`.

## تحت الكبوت (Bits & Pixels) 🔬
</div>

```text
createStash(100) بتخلص تنفيذها...
بس الدوال اللي رجعت (deposit, withdraw, balance)
لسه ماسكة "شنطة سرية" (Closure) جواها:
  ┌──────────────────────────┐
  │  let current = 100;      │  ◄── محدش بره يقدر يلمسه مباشرة!
  └──────────────────────────┘
```

<div dir="rtl">

<details>
<summary>💡 Hint 1</summary>
عرّف `let current = initialBalance;` جوّه `createStash`، ورجّع Object فيه الدوال التلاتة اللي بتقرأ وتعدّل `current`.
</details>

<details>
<summary>💡 Hint 2</summary>
كل نداء لـ `createStash()` بيعمل `current` مستقل تمامًا — يعني حصّالة أبو كمال منفصلة عن حصّالة فاروق!
</details>

</div>
