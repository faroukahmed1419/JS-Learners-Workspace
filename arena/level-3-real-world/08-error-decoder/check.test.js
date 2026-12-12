export const meta = {
  id: '08-error-decoder',
  level: 'Level 3 - Real-World JS',
  title: 'Input Guardian (Error Handling)',
  titleAr: 'حارس البيانات ومعالجة الأخطاء',
  summaryAr: 'نظّف مدخلات المستخدم وارمي Errors واضحة بدل ما تقبل NaN أو أرقام غلط.',
  exports: ['parseUserAge'],
  hints: [
    'خلي بالك من مقلب JS: Number("") بترجع 0 و Number(true) بترجع 1 — افحص النوع الأول!',
    'استخدم Number.isInteger(num) لرفض الأرقام العشرية و NaN مرة واحدة.',
    'بعد ما تتأكد إنه عدد صحيح، افحص age < 13 || age > 120 وارمي Error("OUT_OF_RANGE").',
  ],
};

export const cases = [
  {
    name: 'parses valid numbers and trimmed numeric strings',
    run: (mod, assert) => {
      assert.strictEqual(mod.parseUserAge(21), 21);
      assert.strictEqual(mod.parseUserAge(' 19 '), 19);
      assert.strictEqual(mod.parseUserAge(13), 13);
      assert.strictEqual(mod.parseUserAge(120), 120);
    },
    hint: 'Trim string inputs before converting with Number(...).',
  },
  {
    name: 'throws INVALID_FORMAT for blank strings, booleans, null, decimals, or words',
    run: (mod, assert) => {
      for (const bad of ['', '   ', null, undefined, true, false, 'twenty', 18.5, NaN]) {
        assert.throws(() => mod.parseUserAge(bad), /INVALID_FORMAT/);
      }
    },
    hint: 'Reject non-string/non-number types and blank strings before Number(), then check Number.isInteger().',
  },
  {
    name: 'throws OUT_OF_RANGE for ages below 13 or above 120',
    run: (mod, assert) => {
      assert.throws(() => mod.parseUserAge(12), /OUT_OF_RANGE/);
      assert.throws(() => mod.parseUserAge(-5), /OUT_OF_RANGE/);
      assert.throws(() => mod.parseUserAge('150'), /OUT_OF_RANGE/);
    },
    hint: 'Check age < 13 || age > 120 and throw new Error("OUT_OF_RANGE").',
  },
];
