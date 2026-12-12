export const meta = {
  id: '05-bug-detective',
  level: 'Level 1 - Data & ES6',
  title: 'Bug Detective (Immutability)',
  titleAr: 'المحقق ومقلب الـ Reference',
  summaryAr: 'طبّق خصم على أوردر ورجّع Object جديد من غير ما تعدّل الأصل في الذاكرة.',
  exports: ['applyDiscount'],
  hints: [
    'ممنوع تكتب order.couponUsed = true مباشرة؛ استخدم Spread Operator: { ...order, ... }.',
    'احصر نسبة الخصم بين 0 و 100 بـ Math.min(100, Math.max(0, discountPercent)).',
    'لو order.couponUsed === true بالفعل، رجّع نسخة جديدة بـ finalPrice = price * quantity من غير خصم جديد.',
  ],
};

export const cases = [
  {
    name: 'applies discount and returns a brand-new object without mutating original',
    run: (mod, assert) => {
      const original = { item: 'Koshary', price: 50, quantity: 2, couponUsed: false };
      const updated = mod.applyDiscount(original, 20);
      assert.notStrictEqual(updated, original, 'Must return a new object reference!');
      assert.strictEqual(original.couponUsed, false, 'Original object was mutated!');
      assert.strictEqual('finalPrice' in original, false, 'Do not add properties to original!');
      assert.deepStrictEqual(updated, {
        item: 'Koshary',
        price: 50,
        quantity: 2,
        couponUsed: true,
        finalPrice: 80,
      });
    },
    hint: 'Return { ...order, couponUsed: true, finalPrice } instead of modifying order directly.',
  },
  {
    name: 'does not double-discount when couponUsed is already true',
    run: (mod, assert) => {
      const original = { item: 'Hawawshi', price: 75, quantity: 2, couponUsed: true };
      const updated = mod.applyDiscount(original, 50);
      assert.notStrictEqual(updated, original);
      assert.strictEqual(updated.finalPrice, 150);
      assert.strictEqual(updated.couponUsed, true);
    },
    hint: 'Check if (order.couponUsed) first and return { ...order, finalPrice: baseTotal }.',
  },
  {
    name: 'clamps out-of-range discounts (< 0 or > 100)',
    run: (mod, assert) => {
      const base = { item: 'Tea', price: 20, quantity: 1, couponUsed: false };
      assert.strictEqual(mod.applyDiscount(base, 150).finalPrice, 0);
      assert.strictEqual(mod.applyDiscount(base, -25).finalPrice, 20);
    },
    hint: 'Clamp with const pct = Math.min(100, Math.max(0, discountPercent)).',
  },
];
