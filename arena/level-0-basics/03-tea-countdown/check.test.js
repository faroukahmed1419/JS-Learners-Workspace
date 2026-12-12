export const meta = {
  id: '03-tea-countdown',
  level: 'Level 0 - Basics',
  title: 'Study Sprint Countdown',
  titleAr: 'عداد الشاي وسبرنت المذاكرة',
  summaryAr: 'ابني جدول جولات المذاكرة بالـ Loops وباقي القسمة (FizzBuzz بالمصري).',
  exports: ['buildStudySprint'],
  hints: [
    'ابدأ بـ const result = [] وامشي بـ for (let i = 1; i <= rounds; i++).',
    'لازم تفحص قابلية القسمة على 3 و 5 مع بعض قبل ما تفحص 3 لوحدها أو 5 لوحدها!',
    'لو rounds <= 0 الـ loop مش هتلف أصلاً وهترجع [] تلقائيًا.',
  ],
};

export const cases = [
  {
    name: 'builds 1..15 with STRETCH, WATER, and SHAI_BREAK in the right spots',
    run: (mod, assert) => {
      assert.deepStrictEqual(mod.buildStudySprint(15), [
        1,
        2,
        'STRETCH',
        4,
        'WATER',
        'STRETCH',
        7,
        8,
        'STRETCH',
        'WATER',
        11,
        'STRETCH',
        13,
        14,
        'SHAI_BREAK',
      ]);
    },
    hint: 'Check i % 15 === 0 first, then i % 3 === 0, then i % 5 === 0.',
  },
  {
    name: 'handles small sprint (rounds = 2)',
    run: (mod, assert) => {
      assert.deepStrictEqual(mod.buildStudySprint(2), [1, 2]);
    },
    hint: 'Numbers not divisible by 3 or 5 stay as plain numbers.',
  },
  {
    name: 'returns empty array when rounds <= 0',
    run: (mod, assert) => {
      assert.deepStrictEqual(mod.buildStudySprint(0), []);
      assert.deepStrictEqual(mod.buildStudySprint(-5), []);
    },
    hint: 'Make sure you return an empty array [] for 0 or negative counts.',
  },
];
