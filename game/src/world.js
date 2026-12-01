// Sunny Acres — the world: garden state, growth, pests and scoring.
// Pure rules, no drawing and no DOM: the renderer reads this, the input
// layer calls its actions, and the screenshot autopilot plays through it.

'use strict';

var SunnyWorld = (function () {
  var C = SunnyConfig;
  var PLOT_COUNT = C.LAYOUT.cols * C.LAYOUT.rows;

  function emptyPlot() {
    return { crop: null, growth: 0, water: 0, dryTime: 0, aphid: false, withered: false };
  }

  function newWorld(seed) {
    var seeds = {};
    var harvest = {};
    C.CROP_ORDER.forEach(function (name) {
      seeds[name] = C.START_SEEDS;
      harvest[name] = 0;
    });
    var plots = [];
    for (var i = 0; i < PLOT_COUNT; i++) plots.push(emptyPlot());
    return {
      seed: seed,
      rng: SunnyRandom.makeRng(seed),
      state: 'title',
      day: 1,
      dayTime: 0,
      elapsed: 0,
      coins: C.START_COINS,
      seeds: seeds,
      harvest: harvest,
      plots: plots,
      canWater: C.CAN_CAPACITY,
      refilling: false,
      tool: 'can',
      selectedCrop: 'carrot',
      combo: { chain: 0, mult: 1, timer: 0 },
      aphidTimer: SunnyRandom.range(SunnyRandom.makeRng(seed + 101), C.APHID_MIN_GAP, C.APHID_MAX_GAP),
      message: 'Welcome to Sunny Acres. Plant something!',
      messageTimer: 6,
      totalHarvested: 0,
      totalEarned: 0,
      aphidsSquashed: 0,
      festival: false,
      lastWatered: -1,
      droplets: []
    };
  }

  function seasonName(world) {
    var idx = Math.min(C.SEASONS.length - 1, Math.floor((world.day - 1) / C.DAYS_PER_SEASON));
    return C.SEASONS[idx];
  }

  function dayOfSeason(world) {
    return ((world.day - 1) % C.DAYS_PER_SEASON) + 1;
  }

  function daysLeft(world) {
    return C.TOTAL_DAYS - world.day + 1;
  }

  function seasonFactor(cropName, season) {
    var crop = C.CROPS[cropName];
    return crop.affinity.indexOf(season) >= 0 ? 1 : 0.5;
  }

  function growthRate(cropName, season) {
    return seasonFactor(cropName, season) / C.CROPS[cropName].growthSeconds;
  }

  function isRipe(plot) {
    return plot.crop !== null && plot.growth >= 1 && !plot.withered;
  }

  function setMessage(world, text, seconds) {
    world.message = text;
    world.messageTimer = seconds || 4;
  }

  // -- actions: each returns true when it did something --------------------

  function doPlant(world, index, cropName) {
    var plot = world.plots[index];
    if (!plot || plot.crop !== null || world.seeds[cropName] <= 0) return false;
    plot.crop = cropName;
    plot.growth = 0;
    plot.water = 0;
    plot.dryTime = 0;
    plot.aphid = false;
    plot.withered = false;
    world.seeds[cropName] -= 1;
    return true;
  }

  function doWater(world, index) {
    var plot = world.plots[index];
    if (!plot || plot.crop === null || plot.withered) return false;
    if (world.canWater < 1 || plot.water >= C.WATER_PER_POUR) return false;
    plot.water = Math.min(C.WATER_PER_POUR, plot.water + C.WATER_PER_POUR);
    plot.dryTime = 0;
    world.canWater -= 1;
    world.lastWatered = index;
    spawnDroplets(world, index);
    return true;
  }

  function doHarvest(world, index) {
    var plot = world.plots[index];
    if (!plot || !isRipe(plot)) return false;
    var crop = C.CROPS[plot.crop];
    var combo = world.combo;
    if (combo.timer > 0) {
      combo.chain += 1;
    } else {
      combo.chain = 1;
    }
    combo.mult = 1 + Math.min(combo.chain - 1, 10) * C.COMBO_STEP;
    if (combo.mult > C.COMBO_MAX) combo.mult = C.COMBO_MAX;
    combo.timer = C.COMBO_WINDOW_SECONDS;
    var value = Math.round(crop.sell * combo.mult);
    world.coins += value;
    world.totalEarned += value;
    world.totalHarvested += 1;
    world.harvest[plot.crop] += 1;
    world.plots[index] = emptyPlot();
    if (world.coins >= C.GOAL_COINS && !world.festival) {
      world.festival = true;
      setMessage(world, 'Harvest Festival reached! Keep growing until winter ends.', 8);
    }
    return true;
  }

  function doSquash(world, index) {
    var plot = world.plots[index];
    if (!plot || !plot.aphid) return false;
    plot.aphid = false;
    world.coins += C.APHID_SQUASH_COINS;
    world.aphidsSquashed += 1;
    return true;
  }

  function doClear(world, index) {
    var plot = world.plots[index];
    if (!plot || !plot.withered) return false;
    world.plots[index] = emptyPlot();
    return true;
  }

  // -- droplets: a little splash feedback when the can pours --------------

  function plotCenter(index) {
    var L = C.LAYOUT;
    var col = index % L.cols;
    var row = Math.floor(index / L.cols);
    return {
      x: L.gardenX + col * (L.plotW + L.plotGapX) + L.plotW / 2,
      y: L.gardenY + row * (L.plotH + L.plotGapY) + L.plotH / 2
    };
  }

  function spawnDroplets(world, index) {
    var c = plotCenter(index);
    for (var i = 0; i < 10; i++) {
      world.droplets.push({
        x: c.x + (world.rng() - 0.5) * 70,
        y: c.y - 20 + (world.rng() - 0.5) * 20,
        vx: (world.rng() - 0.5) * 30,
        vy: 40 + world.rng() * 60,
        life: 0.6 + world.rng() * 0.3
      });
    }
  }

  // -- the clock: one fixed step of the garden ------------------------------

  function update(world, dt) {
    if (world.state !== 'play') return;
    world.elapsed += dt;
    world.dayTime += dt;

    if (world.messageTimer > 0) world.messageTimer -= dt;

    var combo = world.combo;
    if (combo.timer > 0) {
      combo.timer -= dt;
      if (combo.timer <= 0) {
        combo.chain = 0;
        combo.mult = 1;
      }
    }

    if (world.refilling && world.canWater < C.CAN_CAPACITY) {
      world.canWater = Math.min(C.CAN_CAPACITY, world.canWater + C.REFILL_PER_SECOND * dt);
      if (world.canWater >= C.CAN_CAPACITY) world.refilling = false;
    }

    var season = seasonName(world);
    for (var i = 0; i < world.plots.length; i++) {
      var plot = world.plots[i];
      if (plot.crop === null || plot.withered) continue;
      if (plot.aphid) {
        plot.growth = Math.max(0, plot.growth - 0.02 * dt);
        plot.water = Math.max(0, plot.water - dt / 6);
        continue;
      }
      if (plot.water > 0) {
        if (plot.growth < 1) {
          plot.growth = Math.min(1, plot.growth + growthRate(plot.crop, season) * dt);
        }
        plot.water = Math.max(0, plot.water - dt / C.WATER_DRAIN_SECONDS);
        plot.dryTime = 0;
      } else if (plot.growth < 1) {
        plot.dryTime += dt;
        if (plot.dryTime >= C.WITHER_DRY_SECONDS) {
          plot.withered = true;
          plot.aphid = false;
          setMessage(world, 'A crop withered! Clear it with the spade.', 4);
        }
      }
    }

    // Aphids arrive from day two onward, one at a time, on a growing plot.
    if (world.day >= C.APHID_FIRST_DAY) {
      world.aphidTimer -= dt;
      if (world.aphidTimer <= 0) {
        var candidates = [];
        for (var j = 0; j < world.plots.length; j++) {
          var p = world.plots[j];
          if (p.crop !== null && !p.withered && !p.aphid && p.growth < 1) candidates.push(j);
        }
        if (candidates.length > 0) {
          var pick = candidates[Math.floor(world.rng() * candidates.length)];
          world.plots[pick].aphid = true;
          setMessage(world, 'Aphids! Click the bug to squash it.', 4);
        }
        world.aphidTimer = SunnyRandom.range(world.rng, C.APHID_MIN_GAP, C.APHID_MAX_GAP);
      }
    }

    // Droplets fall and fade.
    for (var d = world.droplets.length - 1; d >= 0; d--) {
      var drop = world.droplets[d];
      drop.x += drop.vx * dt;
      drop.y += drop.vy * dt;
      drop.vy += 120 * dt;
      drop.life -= dt;
      if (drop.life <= 0) world.droplets.splice(d, 1);
    }

    // The day ends: seeds arrive, the season may turn, winter may close.
    if (world.dayTime >= C.DAY_SECONDS) {
      world.dayTime -= C.DAY_SECONDS;
      world.day += 1;
      if (world.day > C.TOTAL_DAYS) {
        world.state = world.coins >= C.GOAL_COINS ? 'won' : 'lost';
        return;
      }
      C.CROP_ORDER.forEach(function (name) { world.seeds[name] += 2; });
      if ((world.day - 1) % C.DAYS_PER_SEASON === 0) {
        C.CROP_ORDER.forEach(function (name) { world.seeds[name] += 4; });
        setMessage(world, seasonName(world) + ' arrives! Fresh seeds delivered.', 5);
      } else {
        setMessage(world, 'Day ' + world.day + ' — a new morning in the garden.', 4);
      }
    }
  }

  function startGame(world) {
    world.state = 'play';
    setMessage(world, 'Day 1 — plant seeds, water them, harvest before winter!', 5);
  }

  return {
    PLOT_COUNT: PLOT_COUNT,
    newWorld: newWorld,
    seasonName: seasonName,
    dayOfSeason: dayOfSeason,
    daysLeft: daysLeft,
    seasonFactor: seasonFactor,
    growthRate: growthRate,
    isRipe: isRipe,
    setMessage: setMessage,
    doPlant: doPlant,
    doWater: doWater,
    doHarvest: doHarvest,
    doSquash: doSquash,
    doClear: doClear,
    plotCenter: plotCenter,
    update: update,
    startGame: startGame
  };
})();
