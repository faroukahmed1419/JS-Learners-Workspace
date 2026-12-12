export const meta = {
  id: '09-mini-router',
  level: 'Level 3 - Real-World JS',
  title: 'Mini URL Query Parser',
  titleAr: 'محرك الروابط (URL)',
  summaryAr: 'فك الـ Query Parameters من أي رابط باستخدام أداة URLSearchParams المدمجة في JS.',
  exports: ['parseQueryParams'],
  hints: [
    'لو النص رابط كامل بدون "?" (زي "https://example.com/home") يبقى مفيش query params وترجع {}.',
    'شيل أي #hash في آخر الرابط بـ split("#")[0] قبل ما تفك الـ query.',
    'استخدم Object.fromEntries(new URLSearchParams(queryString)) — نظيفة ومضمونة.',
  ],
};

export const cases = [
  {
    name: 'parses full URLs with encoded spaces and ignores hash fragments',
    run: (mod, assert) => {
      assert.deepStrictEqual(
        mod.parseQueryParams('https://squad.dev/learn?topic=event%20loop&member=abokamal#top'),
        { topic: 'event loop', member: 'abokamal' }
      );
    },
    hint: 'Strip #fragment first, take the part after "?", then pass it to new URLSearchParams().',
  },
  {
    name: 'parses raw query strings with or without leading "?"',
    run: (mod, assert) => {
      assert.deepStrictEqual(mod.parseQueryParams('?level=2&mode=dark'), {
        level: '2',
        mode: 'dark',
      });
      assert.deepStrictEqual(mod.parseQueryParams('a=1&b=2'), { a: '1', b: '2' });
    },
    hint: 'URLSearchParams handles a leading "?" automatically.',
  },
  {
    name: 'returns empty object for blank strings or URLs without query params',
    run: (mod, assert) => {
      assert.deepStrictEqual(mod.parseQueryParams(''), {});
      assert.deepStrictEqual(mod.parseQueryParams('https://squad.dev/arena'), {});
    },
    hint: 'If input starts with http(s):// and has no "?", return {}.',
  },
];
