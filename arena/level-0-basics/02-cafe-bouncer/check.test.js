export const meta = {
  id: '02-cafe-bouncer',
  level: 'Level 0 - Basics',
  title: 'Workspace Cafe Bouncer',
  titleAr: 'أمن الكافيه ومقلب الـ ===',
  summaryAr: 'طبّق قواعد دخول كافيه المبرمجين باستخدام Strict Equality و Early Returns.',
  exports: ['checkCafeEntry'],
  hints: [
    'تأكد الأول إن visitor موجود وإن visitor.name عبارة عن نص مش فاضي بعد trim().',
    'استخدم === true دايمًا مع isMember و hasLaptop عشان نص زي "true" ميتحسبش boolean.',
    'ترتيب الفحص مهم: السن أقل من 16 يترفض حتى لو isMember === true.',
  ],
};

export const cases = [
  {
    name: 'returns INVALID for null, undefined, or blank name',
    run: (mod, assert) => {
      assert.strictEqual(mod.checkCafeEntry(null), 'INVALID');
      assert.strictEqual(mod.checkCafeEntry({ name: '   ', age: 20, hasLaptop: true }), 'INVALID');
    },
    hint: 'Guard against !visitor and check typeof visitor.name === "string" && visitor.name.trim() !== "".',
  },
  {
    name: 'returns DENIED_AGE for visitors under 16 (even if VIP)',
    run: (mod, assert) => {
      assert.strictEqual(
        mod.checkCafeEntry({ name: 'Omar', age: 15, hasLaptop: true, isMember: true }),
        'DENIED_AGE'
      );
    },
    hint: 'Age check must come before VIP check.',
  },
  {
    name: 'returns VIP for members even without a laptop',
    run: (mod, assert) => {
      assert.strictEqual(
        mod.checkCafeEntry({ name: 'Farouk', age: 21, hasLaptop: false, isMember: true }),
        'VIP'
      );
    },
    hint: 'Check visitor.isMember === true before checking hasLaptop.',
  },
  {
    name: 'returns ALLOWED with laptop and DENIED_LAPTOP without (and rejects string "true")',
    run: (mod, assert) => {
      assert.strictEqual(
        mod.checkCafeEntry({ name: 'Basel', age: 20, hasLaptop: true, isMember: false }),
        'ALLOWED'
      );
      assert.strictEqual(
        mod.checkCafeEntry({ name: 'AboKamal', age: 22, hasLaptop: false, isMember: false }),
        'DENIED_LAPTOP'
      );
      assert.strictEqual(
        mod.checkCafeEntry({ name: 'Tricky', age: 22, hasLaptop: 'true', isMember: 'true' }),
        'DENIED_LAPTOP'
      );
    },
    hint: 'Use strict equality (=== true) so truthy strings like "true" do not sneak in!',
  },
];
