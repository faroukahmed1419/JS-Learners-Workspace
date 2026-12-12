export const meta = {
  id: '06-secret-stash',
  level: 'Level 2 - Under the Hood',
  title: 'The Secret Stash (Closures)',
  titleAr: 'الحصّالة السرية (Closures)',
  summaryAr: 'احفظ رصيد سري جوّه Closure بحيث محدش يقدر يعدّله من بره غير بالدوال المسموحة.',
  exports: ['createStash'],
  hints: [
    'عرّف متغير محلي let current = initialBalance جوه createStash ومتحطوش كخاصية على الـ Object اللي هيرجع.',
    'في withdraw(amount) افحص إن amount > 0 && amount <= current قبل الخصم.',
    'كل استدعاء لـ createStash() بيخلق Closure مستقل بذاته.',
  ],
};

export const cases = [
  {
    name: 'supports deposit, withdraw, and balance accurately',
    run: (mod, assert) => {
      const stash = mod.createStash(100);
      assert.strictEqual(stash.balance(), 100);
      assert.strictEqual(stash.deposit(50), 150);
      assert.deepStrictEqual(stash.withdraw(40), { ok: true, balance: 110 });
      assert.strictEqual(stash.balance(), 110);
    },
    hint: 'Update the closure variable inside deposit/withdraw and return the new balance.',
  },
  {
    name: 'rejects overdrafts and ignores non-positive amounts',
    run: (mod, assert) => {
      const stash = mod.createStash(50);
      assert.strictEqual(stash.deposit(-20), 50);
      assert.strictEqual(stash.deposit(0), 50);
      assert.deepStrictEqual(stash.withdraw(200), { ok: false, balance: 50 });
      assert.deepStrictEqual(stash.withdraw(-10), { ok: false, balance: 50 });
    },
    hint: 'Only allow positive amounts, and only withdraw when amount <= current.',
  },
  {
    name: 'keeps instances isolated and balance truly private',
    run: (mod, assert) => {
      const ahmed = mod.createStash(10);
      const basel = mod.createStash(500);
      ahmed.deposit(90);
      assert.strictEqual(ahmed.balance(), 100);
      assert.strictEqual(basel.balance(), 500);
      ahmed.current = 999999;
      assert.strictEqual(ahmed.balance(), 100, 'Balance should live in closure scope, not as a public property!');
    },
    hint: 'Use a local `let` variable inside createStash, not `this.balance`.',
  },
];
