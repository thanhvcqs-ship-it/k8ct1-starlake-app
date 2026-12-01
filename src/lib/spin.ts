/** Length of the suspense sequence before the payers are revealed. */
export const SPIN_DURATION_MS = 5000;

/** Milliseconds left in the suspense sequence, never below 0. */
export function remainingSpinMs(elapsedMs: number): number {
  return Math.max(0, SPIN_DURATION_MS - Math.max(0, elapsedMs));
}

/** Whole seconds shown in the countdown: 5, 4, 3, 2, 1, then 0. */
export function countdownSeconds(remainingMs: number): number {
  return Math.ceil(Math.max(0, remainingMs) / 1000);
}
