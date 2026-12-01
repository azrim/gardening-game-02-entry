// Sunny Acres — the game's only source of randomness: a small seeded
// generator, so a scene, a replay or a screenshot can be reproduced exactly
// from its seed. Nothing in the game calls Math.random.

'use strict';

var SunnyRandom = (function () {
  // mulberry32: tiny, fast, and good enough for garden weather.
  function makeRng(seed) {
    var a = seed >>> 0;
    return function () {
      a |= 0;
      a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function range(rng, low, high) {
    return low + rng() * (high - low);
  }

  function pick(rng, list) {
    return list[Math.floor(rng() * list.length)];
  }

  function shuffle(rng, list) {
    var copy = list.slice();
    for (var i = copy.length - 1; i > 0; i--) {
      var j = Math.floor(rng() * (i + 1));
      var tmp = copy[i];
      copy[i] = copy[j];
      copy[j] = tmp;
    }
    return copy;
  }

  // A stable hash of a string, for turning a scene name into a seed.
  function hashString(text) {
    var h = 2166136261;
    for (var i = 0; i < text.length; i++) {
      h ^= text.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  return {
    makeRng: makeRng,
    range: range,
    pick: pick,
    shuffle: shuffle,
    hashString: hashString
  };
})();
