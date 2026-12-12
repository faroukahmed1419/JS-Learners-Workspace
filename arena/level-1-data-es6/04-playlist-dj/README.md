<div dir="rtl">

# 04 — DJ بلاي ليست المذاكرة 🎧 (`getFocusTracks` & `getTotalMinutes`)

**المستوى:** Level 1 — Data & ES6  
**المفهوم:** Array Methods (`filter`, `map`, `reduce`) بدون تعديل الـ Array الأصلية.

## القصة
عندك Array من الأغاني/التراكات بالشكل `{ title, mood, minutes }`. عايزين دالتين:
1. `getFocusTracks(songs)`: ترجع Array فيها **أسماء (`title`)** التراكات اللي `mood === 'focus'` **وكمان** `minutes >= 2`.
2. `getTotalMinutes(songs)`: ترجع مجموع الدقايق لكل التراكات (و `0` لو الـ Array فاضية).

⚠️ **ممنوع تعدّل (Mutate) الـ Array الأصلية `songs`!**

## تحت الكبوت (Bits & Pixels) 🔬
</div>

```text
songs
  .filter(s => s.mood === 'focus' && s.minutes >= 2)
  .map(s => s.title)           // -> brand new Array!

songs.reduce((sum, s) => sum + s.minutes, 0)  // -> single Number!
```

<div dir="rtl">

<details>
<summary>💡 Hint 1</summary>
`filter` بترجع Array جديدة فيها العناصر اللي عدّت الشرط، وبعدها `.map((s) => s.title)` بتحولها لأسماء بس.
</details>

<details>
<summary>💡 Hint 2</summary>
في `reduce` دايمًا ادّي قيمة ابتدائية `0` عشان لو الـ Array فاضية ترجع `0` بدل ما ترمي Error!
</details>

</div>
