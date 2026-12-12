<div dir="rtl">

# 05 — المحقق ومقلب الـ Reference 🕵️ (`applyDiscount`)

**المستوى:** Level 1 — Data & ES6  
**المفهوم:** Objects، Destructuring، Spread (`{ ...order }`)، و Immutability.

## القصة
مطعم أونلاين عنده Bug غريب: لما زبون يطبّق كود خصم على الأوردر، الأوردر الأصلي بيتعدل في الذاكرة ويبوّظ سجل الفواتير!

## المطلوب
اكتب دالة `applyDiscount(order, discountPercent)`:
- `order` شكله `{ item, price, quantity, couponUsed }`.
- احسب `baseTotal = order.price * order.quantity`.
- **لو `order.couponUsed === true`:** الكوبون استُخدم قبل كده! رجّع **نسخة جديدة** من `order` فيها `finalPrice: Number(baseTotal.toFixed(2))` بدون خصم إضافي.
- **لو `order.couponUsed` مش `true`:**
  - احصر `discountPercent` بين `0` و `100` (يعني أقل من `0` يبقى `0`، وأكبر من `100` يبقى `100`).
  - احسب `finalPrice = Number((baseTotal * (1 - clamped / 100)).toFixed(2))`.
  - رجّع **Object جديد** فيه كل خصائص `order` + `couponUsed: true` + `finalPrice`.
- ⚠️ **شرط أساسي:** الـ `order` الأصلي ممنوع يتعدل نهائيًا!

## تحت الكبوت (Bits & Pixels) 🔬
</div>

```text
غلط (Mutation):              صح (Immutable Copy):
order.couponUsed = true;     return { ...order, couponUsed: true, finalPrice };
return order;                // عملنا Object جديد في مكان جديد في الـ Heap!
```

<div dir="rtl">

<details>
<summary>💡 Hint 1</summary>
استخدم `Math.min(100, Math.max(0, discountPercent))` عشان تحصر نسبة الخصم بين 0 و 100 في سطر واحد!
</details>

<details>
<summary>💡 Hint 2</summary>
الـ Spread Operator `{ ...order, couponUsed: true, finalPrice }` بيعمل Object جديد تمامًا من غير ما يلمس الأصلي.
</details>

</div>
