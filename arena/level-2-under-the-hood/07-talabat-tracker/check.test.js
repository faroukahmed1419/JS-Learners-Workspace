export const meta = {
  id: '07-talabat-tracker',
  level: 'Level 2 - Under the Hood',
  title: 'Order Tracker (Async & Retry)',
  titleAr: 'متابع أوردر الأكل (Async/Await)',
  summaryAr: 'تعامل مع Promises و async/await و try/catch مع إعادة محاولة مرة واحدة لو الشبكة وقعت.',
  exports: ['trackOrder'],
  hints: [
    'استخدم async/await مع loop من محاولتين (attempt = 1 إلى 2) وجواها try / catch.',
    'لو fetchStatus نجحت في المحاولة الأولى، اعمل return فورًا عشان متعملش محاولة تانية ملهاش لزمة.',
    'لو المحاولة التانية فشلت، رجّع { ok: false, orderId, error: err.message } بدل ما ترمي الـ Error.',
  ],
};

export const cases = [
  {
    name: 'returns ok:true on the first attempt without unnecessary retries',
    run: async (mod, assert) => {
      let calls = 0;
      const res = await mod.trackOrder('ORD-1', async () => {
        calls++;
        return { status: 'ON_THE_WAY', etaMinutes: 12 };
      });
      assert.strictEqual(calls, 1, 'Should not retry if first attempt succeeded!');
      assert.deepStrictEqual(res, {
        ok: true,
        orderId: 'ORD-1',
        status: 'ON_THE_WAY',
        etaMinutes: 12,
      });
    },
    hint: 'Return immediately inside the try block as soon as fetchStatus resolves.',
  },
  {
    name: 'retries once when the first attempt fails and succeeds on the second',
    run: async (mod, assert) => {
      let calls = 0;
      const res = await mod.trackOrder('ORD-2', async () => {
        calls++;
        if (calls === 1) throw new Error('WiFi blinked');
        return { status: 'DELIVERED', etaMinutes: 0 };
      });
      assert.strictEqual(calls, 2);
      assert.deepStrictEqual(res, {
        ok: true,
        orderId: 'ORD-2',
        status: 'DELIVERED',
        etaMinutes: 0,
      });
    },
    hint: 'Catch the first error and try calling fetchStatus(orderId) one more time.',
  },
  {
    name: 'returns ok:false gracefully after 2 failed attempts',
    run: async (mod, assert) => {
      let calls = 0;
      const res = await mod.trackOrder('ORD-3', async () => {
        calls++;
        throw new Error('Server offline');
      });
      assert.strictEqual(calls, 2, 'Should try at most 2 times total.');
      assert.deepStrictEqual(res, {
        ok: false,
        orderId: 'ORD-3',
        error: 'Server offline',
      });
    },
    hint: 'On attempt 2 inside catch(err), return { ok: false, orderId, error: err.message }.',
  },
];
