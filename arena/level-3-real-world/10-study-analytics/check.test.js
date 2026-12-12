export const meta = {
  id: '10-study-analytics',
  level: 'Level 3 - Real-World JS',
  title: 'Squad Study Analytics (Capstone)',
  titleAr: 'مشروع التخرج: تحليلات الفريق',
  summaryAr: 'اجمع كل مهاراتك (Arrays, Objects, Grouping, Sorting) لبناء تقرير مذاكرة متكامل للفريق.',
  exports: ['summarizeSquadStudy'],
  hints: [
    'تجاهل أي جلسة minutes <= 0 عشان متبوظش الإجمالي.',
    'جمّع الدقايق في byMember باستخدام byMember[m] = (byMember[m] || 0) + s.minutes.',
    'وقت التعادل في أعلى دقايق، قارن الأسماء بـ a[0].localeCompare(b[0]) عشان الترتيب الأبجدي يكسب.',
  ],
};

export const cases = [
  {
    name: 'aggregates totalMinutes, byMember, and picks topMember cleanly',
    run: (mod, assert) => {
      const data = [
        { member: 'abokamal', topic: 'Closures', minutes: 45 },
        { member: 'farouk', topic: 'Arrays', minutes: 60 },
        { member: 'abokamal', topic: 'Async', minutes: 35 },
        { member: 'basel', topic: 'Loops', minutes: 50 },
        { member: 'basel', topic: 'Invalid', minutes: -10 },
      ];
      const snap = JSON.stringify(data);
      assert.deepStrictEqual(mod.summarizeSquadStudy(data), {
        totalMinutes: 190,
        byMember: { abokamal: 80, farouk: 60, basel: 50 },
        topMember: 'abokamal',
      });
      assert.strictEqual(JSON.stringify(data), snap, 'Must not mutate original sessions array!');
    },
    hint: 'Filter out sessions with minutes <= 0 and accumulate per member.',
  },
  {
    name: 'breaks ties alphabetically',
    run: (mod, assert) => {
      const tied = [
        { member: 'farouk', topic: 'DOM', minutes: 40 },
        { member: 'basel', topic: 'DOM', minutes: 40 },
      ];
      assert.strictEqual(mod.summarizeSquadStudy(tied).topMember, 'basel');
    },
    hint: 'Sort by minutes descending, then by member name ascending (localeCompare).',
  },
  {
    name: 'handles empty or all-invalid sessions safely',
    run: (mod, assert) => {
      assert.deepStrictEqual(mod.summarizeSquadStudy([]), {
        totalMinutes: 0,
        byMember: {},
        topMember: null,
      });
      assert.deepStrictEqual(
        mod.summarizeSquadStudy([{ member: 'farouk', topic: 'Rest', minutes: 0 }]),
        { totalMinutes: 0, byMember: {}, topMember: null }
      );
    },
    hint: 'Return topMember: null when no valid sessions exist.',
  },
];
