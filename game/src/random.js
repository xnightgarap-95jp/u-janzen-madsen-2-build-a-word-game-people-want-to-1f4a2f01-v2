// A small seeded random number generator (mulberry32): the same seed gives the same
// board, the same gold tile and the same screenshot, which is what makes the staged
// scenes repeatable.

export function createRandom(seed) {
  let state = seed | 0;
  return function random() {
    state = (state + 0x6d2b79f5) | 0;
    let value = Math.imul(state ^ (state >>> 15), 1 | state);
    value = (value + Math.imul(value ^ (value >>> 7), 61 | value)) ^ value;
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

/** Pick one key of a weight table, with probability proportional to its weight. */
export function weightedPick(random, weights) {
  let total = 0;
  for (const key of Object.keys(weights)) total += weights[key];
  let roll = random() * total;
  for (const key of Object.keys(weights)) {
    roll -= weights[key];
    if (roll <= 0) return key;
  }
  return Object.keys(weights)[0];
}
