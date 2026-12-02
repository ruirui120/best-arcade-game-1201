'use strict';

// Separate streams keep a change in exhaust particles from changing a pilot's route.
class OrbitRandom {
  constructor(seed) {
    this.value = (Math.trunc(seed) >>> 0) % 2147483646 + 1;
  }
  next() {
    this.value = (this.value * 48271) % 2147483647;
    return (this.value - 1) / 2147483646;
  }
  between(low, high) {
    return low + this.next() * (high - low);
  }
  index(count) {
    return Math.floor(this.next() * count);
  }
}
