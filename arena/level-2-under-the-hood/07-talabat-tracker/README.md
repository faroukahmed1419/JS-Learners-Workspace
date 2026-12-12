<div dir="rtl">

# 07 — متابع أوردر الأكل 🛵 (`trackOrder`)

**المستوى:** Level 2 — Under the Hood  
**المفهوم:** Promises، `async / await`، و `try / catch` مع Retry ذكي.

## القصة
بتتابع أوردر الأكل أونلاين، بس الشبكة ساعات بتقع في أول محاولة وتشتغل في التانية!

## المطلوب
اكتب دالة `async function trackOrder(orderId, fetchStatus)`:
- `fetchStatus(orderId)` دالة Async بترجع Promise بتحل على `{ status, etaMinutes }` أو بترفض (Reject) بـ `Error`.
- نادِ `await fetchStatus(orderId)`:
  - لو نجحت → رجّع `{ ok: true, orderId, status, etaMinutes }`.
  - لو فشلت (رمت Error) → **حاول مرة تانية واحدة بس** (`max 2 attempts total`).
  - لو المحاولة التانية كمان فشلت → امسك الـ Error بـ `try/catch` ورجّع `{ ok: false, orderId, error: err.message }` (ممنوع الدالة ترمي Unhandled Error!).

## تحت الكبوت (Bits & Pixels) 🔬
</div>

```text
Attempt 1: await fetchStatus(orderId)
   ├── نجح؟ ──► return { ok: true, orderId, status, etaMinutes }
   └── فشل؟ ──► Attempt 2: await fetchStatus(orderId)
                  ├── نجح؟ ──► return { ok: true, orderId, status, etaMinutes }
                  └── فشل؟ ──► return { ok: false, orderId, error: err.message }
```

<div dir="rtl">

<details>
<summary>💡 Hint 1</summary>
تقدر تعمل `for (let attempt = 1; attempt <= 2; attempt++)` وجواها `try { ... return ...; } catch (err) { if (attempt === 2) return ...; }`.
</details>

<details>
<summary>💡 Hint 2</summary>
متنساش كلمة `async` قبل `function trackOrder` وكلمة `await` قبل `fetchStatus(orderId)`!
</details>

</div>
