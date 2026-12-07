// A small seeded random generator (mulberry32): the same seed always paints the same
// fireflies, gulls and sparkles, so a screenshot scene is reproducible.
export function createRandom(seed) {
  let state = seed >>> 0;
  return function next() {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A deterministic pick from an array, using the generator above. */
export function pick(random, items) {
  return items[Math.floor(random() * items.length)];
}
