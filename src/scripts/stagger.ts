// Entrance delay for the card at a given visible position. The first six
// (two rows on desktop) step in one after another; the rest share the last
// delay so a long list doesn't keep trickling in.
const STEP = 0.1;
const STAGGERED = 6;

export function staggerDelay(index: number): string {
  return ((Math.min(index, STAGGERED - 1) + 1) * STEP).toFixed(1);
}
