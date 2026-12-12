export const meta = {
  id: '01-shawarma-bill',
  level: 'Level 0 - Basics',
  title: 'Shawarma Bill Splitter',
  titleAr: 'فاتورة الشاورما',
  summaryAr: 'احسب فاتورة الشاورما مع الـ Tip وقسّمها على صحابك بدقة رقمين عشريين.',
  exports: ['splitShawarmaBill'],
  hints: [
    'ابدأ بـ Guard Clause في أول الدالة: لو peopleCount <= 0 أو subtotal < 0 أو tipPercent < 0 رجّع null فورًا.',
    'خلي بالك: toFixed(2) بترجع String مش Number! لفّها جوه Number(...) عشان تفضل رقم.',
    'احسب total = subtotal * (1 + tipPercent / 100) وبعدين perPerson = total / peopleCount وقرّب الاتنين.',
  ],
};

export const cases = [
  {
    name: 'splits a clean bill evenly among 3 friends',
    run: (mod, assert) => {
      assert.deepStrictEqual(mod.splitShawarmaBill(300, 10, 3), {
        total: 330,
        perPerson: 110,
      });
    },
    hint: 'With subtotal=300, tip=10%, people=3 -> total is 330 and perPerson is 110.',
  },
  {
    name: 'rounds repeating decimals to 2 decimal numbers (not strings)',
    run: (mod, assert) => {
      const res = mod.splitShawarmaBill(100, 0, 3);
      assert.strictEqual(typeof res?.perPerson, 'number');
      assert.deepStrictEqual(res, { total: 100, perPerson: 33.33 });
    },
    hint: 'Remember toFixed(2) returns a string! Convert it back with Number(...).',
  },
  {
    name: 'handles 0% tip and 0 subtotal gracefully',
    run: (mod, assert) => {
      assert.deepStrictEqual(mod.splitShawarmaBill(0, 0, 2), {
        total: 0,
        perPerson: 0,
      });
    },
    hint: 'Zero subtotal or zero tip is valid — only negative values or peopleCount <= 0 return null.',
  },
  {
    name: 'returns null for invalid inputs (0 people or negative amounts)',
    run: (mod, assert) => {
      assert.strictEqual(mod.splitShawarmaBill(200, 10, 0), null);
      assert.strictEqual(mod.splitShawarmaBill(200, 10, -2), null);
      assert.strictEqual(mod.splitShawarmaBill(-50, 10, 2), null);
      assert.strictEqual(mod.splitShawarmaBill(200, -5, 2), null);
    },
    hint: 'Add a guard clause at the top for peopleCount <= 0 || subtotal < 0 || tipPercent < 0.',
  },
];
