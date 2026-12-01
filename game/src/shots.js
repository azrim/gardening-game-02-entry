// Sunny Acres — shots: scripted screenshot scenes. Each scene starts a fresh
// world from a seed and plays the REAL rules forward with a fixed-step
// autopilot (plant, water, harvest, squash, refill), then freezes the frame.
// Nothing here fakes a picture: every pixel is the game mid-play.

'use strict';

var SunnyShots = (function () {
  var STEP = 1 / 60;
  var DECIDE_EVERY = 15; // autopilot thinks every quarter second of game time

  // Pick the crop that pays best per watered second, this season.
  function bestCrop(world) {
    var season = SunnyWorld.seasonName(world);
    var best = null;
    var bestScore = -1;
    SunnyConfig.CROP_ORDER.forEach(function (name) {
      if (world.seeds[name] <= 0) return;
      var crop = SunnyConfig.CROPS[name];
      var score = (crop.sell / crop.growthSeconds) * SunnyWorld.seasonFactor(name, season);
      if (score > bestScore) {
        bestScore = score;
        best = name;
      }
    });
    return best;
  }

  function autopilotDecide(world, opts) {
    var allowHarvest = !opts || opts.harvest !== false;
    // Squash every aphid first.
    for (var i = 0; i < world.plots.length; i++) {
      if (world.plots[i].aphid) SunnyWorld.doSquash(world, i);
    }
    // Harvest every ripe crop, which also builds the combo.
    if (allowHarvest) {
      for (var j = 0; j < world.plots.length; j++) {
        if (SunnyWorld.isRipe(world.plots[j])) SunnyWorld.doHarvest(world, j);
      }
    }
    // Clear withered beds so they can be replanted.
    for (var k = 0; k < world.plots.length; k++) {
      if (world.plots[k].withered) SunnyWorld.doClear(world, k);
    }
    // Water the thirstiest growing plots — while ripening, finish the
    // closest-to-ripe ones first so they show as ripe at the freeze, and
    // spend the scarce water only on plots close to done.
    var thirsty = [];
    for (var m = 0; m < world.plots.length; m++) {
      var p = world.plots[m];
      if (p.crop === null || p.withered || p.growth >= 1) continue;
      if (opts && opts.harvest === false) {
        if (p.growth >= 0.5 && p.water < 1.5) thirsty.push(m);
      } else if (p.water < 1.5) {
        thirsty.push(m);
      }
    }
    if (opts && opts.harvest === false) {
      thirsty.sort(function (a, b) { return world.plots[b].growth - world.plots[a].growth; });
    } else {
      thirsty.sort(function (a, b) { return world.plots[a].water - world.plots[b].water; });
    }
    thirsty.forEach(function (idx) {
      if (world.canWater >= 1) SunnyWorld.doWater(world, idx);
    });
    // Plant in every empty bed.
    var crop = bestCrop(world);
    if (crop) {
      for (var n = 0; n < world.plots.length; n++) {
        if (world.plots[n].crop === null) SunnyWorld.doPlant(world, n, crop);
      }
    }
    // Keep the can full whenever it runs low.
    world.refilling = world.canWater < 2;
  }

  function simulate(world, seconds, opts) {
    var steps = Math.round(seconds / STEP);
    for (var s = 0; s < steps; s++) {
      if (s % DECIDE_EVERY === 0) autopilotDecide(world, opts);
      SunnyWorld.update(world, STEP);
      if (world.state !== 'play') break;
    }
  }

  function simulateUntil(world, test, maxSeconds, opts) {
    var steps = Math.round(maxSeconds / STEP);
    for (var s = 0; s < steps; s++) {
      if (s % DECIDE_EVERY === 0) autopilotDecide(world, opts);
      SunnyWorld.update(world, STEP);
      if (world.state !== 'play') break;
      if (test(world)) break;
    }
  }

  // Let crops finish ripening without harvesting, so ripe crops stay visible.
  function ripen(world, seconds) {
    simulate(world, seconds, { harvest: false });
  }

  // Harvest a few ripe crops in one burst so the combo badge shows.
  function comboBurst(world, count) {
    var done = 0;
    for (var i = 0; i < world.plots.length && done < count; i++) {
      if (SunnyWorld.isRipe(world.plots[i]) && SunnyWorld.doHarvest(world, i)) done++;
    }
    return done;
  }

  var SCENES = {
    cover: function (seed) {
      var world = SunnyWorld.newWorld(seed);
      SunnyWorld.startGame(world);
      simulate(world, 6);
      return world;
    },
    mid: function (seed) {
      var world = SunnyWorld.newWorld(seed);
      SunnyWorld.startGame(world);
      simulateUntil(world, function (w) { return w.coins >= 950 || w.day > 10; }, 220);
      ripen(world, 14);
      comboBurst(world, 3);
      return world;
    },
    late: function (seed) {
      var world = SunnyWorld.newWorld(seed);
      SunnyWorld.startGame(world);
      simulateUntil(world, function (w) { return w.coins >= 1250 || w.day > 19; }, 400);
      ripen(world, 14);
      comboBurst(world, 3);
      return world;
    },
    winter: function (seed) {
      var world = SunnyWorld.newWorld(seed);
      SunnyWorld.startGame(world);
      simulateUntil(world, function (w) { return w.day >= 18 && w.dayTime >= 12; }, 420);
      ripen(world, 12);
      comboBurst(world, 2);
      return world;
    }
  };

  function runScene(name, seed) {
    var scene = SCENES[name] || SCENES.cover;
    var world = scene(seed);
    // Freeze the clock: the frame the browser captures is this exact state.
    world.state = world.state === 'play' ? 'play' : world.state;
    return { world: world, time: world.elapsed, frozen: true };
  }

  return { runScene: runScene, SCENES: SCENES, autopilotDecide: autopilotDecide, simulate: simulate, simulateUntil: simulateUntil };
})();
