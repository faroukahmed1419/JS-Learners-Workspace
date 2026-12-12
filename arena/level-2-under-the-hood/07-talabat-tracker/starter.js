/**
 * Challenge 07: Order Tracker (Async/Await + Retry)
 * Call `await fetchStatus(orderId)`.
 * - If it resolves with `{ status, etaMinutes }`, return `{ ok: true, orderId, status, etaMinutes }`.
 * - If it rejects, retry ONCE (max 2 attempts total).
 * - If both attempts fail, return `{ ok: false, orderId, error: err.message }`.
 *
 * @param {string} orderId
 * @param {(id: string) => Promise<{ status: string, etaMinutes: number }>} fetchStatus
 */
export async function trackOrder(orderId, fetchStatus) {
  // TODO: Use async/await + try/catch with 1 retry!
}
