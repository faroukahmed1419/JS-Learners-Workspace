/**
 * Challenge 02: Workspace Cafe Bouncer
 * Check visitor rules in order:
 * 1. Missing visitor or blank name -> 'INVALID'
 * 2. Age not a number or < 16      -> 'DENIED_AGE'
 * 3. isMember === true             -> 'VIP'
 * 4. hasLaptop === true            -> 'ALLOWED'
 * 5. Otherwise                     -> 'DENIED_LAPTOP'
 *
 * @param {{ name?: string, age?: number, hasLaptop?: boolean, isMember?: boolean } | null} visitor
 * @returns {'INVALID' | 'DENIED_AGE' | 'VIP' | 'ALLOWED' | 'DENIED_LAPTOP'}
 */
export function checkCafeEntry(visitor) {
  // TODO: Implement the bouncer rules with strict equality (===)!
}
