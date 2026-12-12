export const meta = {
  id: '04-playlist-dj',
  level: 'Level 1 - Data & ES6',
  title: 'Study Playlist DJ',
  titleAr: 'DJ بلاي ليست المذاكرة',
  summaryAr: 'نظّم تراكات المذاكرة باستخدام filter و map و reduce من غير ما تعدّل الأصل.',
  exports: ['getFocusTracks', 'getTotalMinutes'],
  hints: [
    'استخدم songs.filter(...) للشرط (mood === "focus" && minutes >= 2) وبعدها .map(s => s.title).',
    'في getTotalMinutes استخدم reduce((sum, song) => sum + song.minutes, 0).',
    'اتأكد إنك مبتعملش push/splice/pop على songs نفسها عشان متعملش Mutation.',
  ],
};

export const cases = [
  {
    name: 'filters focus tracks with minutes >= 2 and returns only titles',
    run: (mod, assert) => {
      const playlist = [
        { title: 'Lo-Fi Cairo', mood: 'focus', minutes: 3.5 },
        { title: 'Quick Intro', mood: 'focus', minutes: 1.2 },
        { title: 'Festival Hype', mood: 'party', minutes: 4 },
        { title: 'Rainy Code', mood: 'focus', minutes: 2 },
      ];
      const snapshot = JSON.stringify(playlist);
      assert.deepStrictEqual(mod.getFocusTracks(playlist), ['Lo-Fi Cairo', 'Rainy Code']);
      assert.strictEqual(JSON.stringify(playlist), snapshot, 'Original playlist must not be mutated!');
    },
    hint: 'Keep songs where song.mood === "focus" && song.minutes >= 2, then map to song.title.',
  },
  {
    name: 'sums total minutes accurately across all tracks',
    run: (mod, assert) => {
      const playlist = [
        { title: 'A', mood: 'focus', minutes: 3 },
        { title: 'B', mood: 'chill', minutes: 4.5 },
      ];
      assert.strictEqual(mod.getTotalMinutes(playlist), 7.5);
    },
    hint: 'Use reduce((acc, song) => acc + song.minutes, 0).',
  },
  {
    name: 'handles empty playlists cleanly',
    run: (mod, assert) => {
      assert.deepStrictEqual(mod.getFocusTracks([]), []);
      assert.strictEqual(mod.getTotalMinutes([]), 0);
    },
    hint: 'Passing 0 as the second argument to reduce prevents crashes on empty arrays.',
  },
];
