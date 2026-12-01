// Sunny Acres — main: boot the game, run the loop, and drive screenshot
// scenes when the page is opened with ?shot=...&seed=...

'use strict';

(function () {
  var canvas = document.getElementById('garden');
  var ctx = canvas.getContext('2d');
  var params = new URLSearchParams(window.location.search);
  var shotName = params.get('shot');
  var seedParam = Number(params.get('seed'));
  var seed = Number.isFinite(seedParam) ? seedParam : 20261202;

  var world;
  var frozenTime = null;

  function freshWorld(nextSeed) {
    world = SunnyWorld.newWorld(nextSeed);
    if (!freshWorld.attached) {
      SunnyInput.attach(canvas, world, restart);
      freshWorld.attached = true;
    } else {
      SunnyInput.setWorld(world, restart);
    }
    return world;
  }

  function restart() {
    freshWorld(world.seed + 1);
  }

  function playEndSound(state) {
    if (state === 'won') SunnySound.win();
    if (state === 'lost') SunnySound.lose();
  }

  if (shotName) {
    // Screenshot mode: play the real rules forward, freeze, draw once.
    var shot = SunnyShots.runScene(shotName, seed);
    world = shot.world;
    frozenTime = shot.time;
    world.state = 'play';
    SunnyInput.attach(canvas, world, function () {});
    SunnyRender.draw(ctx, world, frozenTime);
    document.title = 'Sunny Acres — shot ' + shotName;
    window.__sunnyShotDone = true;
    return;
  }

  // Normal play: a fresh garden, a fixed-step loop, sounds on state changes.
  freshWorld(seed);
  var lastState = world.state;
  var last = performance.now();
  var acc = 0;
  var STEP = 1 / 60;

  function frame(now) {
    var dt = Math.min(0.1, (now - last) / 1000);
    last = now;
    acc += dt;
    while (acc >= STEP) {
      SunnyWorld.update(world, STEP);
      acc -= STEP;
    }
    if (world.state !== lastState) {
      playEndSound(world.state);
      lastState = world.state;
    }
    SunnyRender.draw(ctx, world, world.elapsed);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
