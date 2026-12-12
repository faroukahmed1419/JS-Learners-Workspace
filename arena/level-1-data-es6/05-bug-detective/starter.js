/**
 * Challenge 05: Bug Detective (Immutability & Spread)
 * Return a NEW order object with `finalPrice` (rounded to 2 decimals) and `couponUsed: true`.
 * - If order.couponUsed is already true, apply NO extra discount (finalPrice = price * quantity).
 * - Clamp discountPercent between 0 and 100.
 * - NEVER mutate the original `order` object!
 *
 * @param {{ item: string, price: number, quantity: number, couponUsed: boolean }} order
 * @param {number} discountPercent
 */
export function applyDiscount(order, discountPercent) {
  // TODO: Return a fresh object using spread {...order} without mutating the original!
}
