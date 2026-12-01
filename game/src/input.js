// Sunny Acres — input: keyboard and mouse, translated into world actions.
// Hit areas live here so the renderer can draw exactly what is clickable.

'use strict';

var SunnyInput = (function () {
  var C = SunnyConfig;

  // Sidebar geometry, shared with the renderer.
  var UI = {
    packets: [],
    toolCan: { x: 12, y: 386, w: 84, h: 52 },
    toolSpade: { x: 104, y: 386, w: 84, h: 52 },
    refill: { x: 12, y: 446, w: 176, h: 34 }
  };
  C.CROP_ORDER.forEach(function (name, i) {
    UI.packets.push({ crop: name, x: 12, y: 100 + i * 66, w: 176, h: 58 });
  });

  var mouse = { x: -1, y: -1, inside: false };
  var hoverPlot = -1;
  var world = null;
  var onRestart = null;

  function setWorld(gameWorld, restartFn) {
    world = gameWorld;
    if (restartFn) onRestart = restartFn;
  }

  function attach(canvas, gameWorld, restartFn) {
    world = gameWorld;
    onRestart = restartFn;
    canvas.addEventListener('mousemove', function (ev) {
      var r = canvas.getBoundingClientRect();
      mouse.x = (ev.clientX - r.left) * (C.W / r.width);
      mouse.y = (ev.clientY - r.top) * (C.H / r.height);
      mouse.inside = true;
      hoverPlot = plotAt(mouse.x, mouse.y);
    });
    canvas.addEventListener('mouseleave', function () {
      mouse.inside = false;
      hoverPlot = -1;
    });
    canvas.addEventListener('mousedown', function (ev) {
      SunnySound.unlock();
      var r = canvas.getBoundingClientRect();
      var x = (ev.clientX - r.left) * (C.W / r.width);
      var y = (ev.clientY - r.top) * (C.H / r.height);
      clickAt(x, y);
    });
    window.addEventListener('keydown', function (ev) {
      keyDown(ev.key);
    });
  }

  function inRect(x, y, r) {
    return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
  }

  function plotAt(x, y) {
    var L = C.LAYOUT;
    if (x < L.gardenX || y < L.gardenY) return -1;
    var col = Math.floor((x - L.gardenX) / (L.plotW + L.plotGapX));
    var row = Math.floor((y - L.gardenY) / (L.plotH + L.plotGapY));
    if (col < 0 || col >= L.cols || row < 0 || row >= L.rows) return -1;
    var px = L.gardenX + col * (L.plotW + L.plotGapX);
    var py = L.gardenY + row * (L.plotH + L.plotGapY);
    if (x > px + L.plotW || y > py + L.plotH) return -1;
    return row * L.cols + col;
  }

  function clickAt(x, y) {
    if (!world) return;
    if (world.state === 'title') {
      SunnyWorld.startGame(world);
      SunnySound.dayChime();
      return;
    }
    if (world.state === 'won' || world.state === 'lost') {
      if (onRestart) onRestart();
      return;
    }
    if (world.state !== 'play') return;

    // The pond refills the can.
    var pond = C.LAYOUT.pond;
    var dx = x - pond.x;
    var dy = y - pond.y;
    if (dx * dx + dy * dy <= pond.r * pond.r) {
      world.refilling = !world.refilling;
      if (world.refilling) SunnySound.water();
      return;
    }

    // Seed packets select a crop.
    for (var i = 0; i < UI.packets.length; i++) {
      var p = UI.packets[i];
      if (inRect(x, y, p)) {
        world.selectedCrop = p.crop;
        world.tool = 'seed';
        SunnySound.plant();
        return;
      }
    }
    if (inRect(x, y, UI.toolCan)) { world.tool = 'can'; SunnySound.water(); return; }
    if (inRect(x, y, UI.toolSpade)) { world.tool = 'spade'; SunnySound.plant(); return; }
    if (inRect(x, y, UI.refill)) {
      world.refilling = !world.refilling;
      if (world.refilling) SunnySound.water();
      return;
    }

    var index = plotAt(x, y);
    if (index < 0) return;
    var plot = world.plots[index];
    if (plot.aphid) {
      if (SunnyWorld.doSquash(world, index)) SunnySound.squash();
      return;
    }
    if (SunnyWorld.isRipe(plot)) {
      if (SunnyWorld.doHarvest(world, index)) {
        SunnySound.harvest();
      }
      return;
    }
    if (world.tool === 'seed') {
      if (SunnyWorld.doPlant(world, index, world.selectedCrop)) {
        SunnySound.plant();
      } else {
        SunnySound.error();
      }
      return;
    }
    if (world.tool === 'can') {
      if (SunnyWorld.doWater(world, index)) {
        SunnySound.water();
      } else {
        SunnySound.error();
      }
      return;
    }
    if (world.tool === 'spade') {
      if (SunnyWorld.doClear(world, index)) {
        SunnySound.squash();
      } else {
        SunnySound.error();
      }
    }
  }

  function keyDown(key) {
    if (!world) return;
    var k = (key || '').toLowerCase();
    if (k === 'enter' || k === ' ') {
      SunnySound.unlock();
      if (world.state === 'title') {
        SunnyWorld.startGame(world);
        SunnySound.dayChime();
      } else if (world.state === 'won' || world.state === 'lost') {
        if (onRestart) onRestart();
      } else if (world.state === 'play') {
        world.state = 'paused';
      } else if (world.state === 'paused') {
        world.state = 'play';
      }
      return;
    }
    if (world.state !== 'play') return;
    if (k >= '1' && k <= '4') {
      var crop = C.CROP_ORDER[Number(k) - 1];
      if (crop) {
        world.selectedCrop = crop;
        world.tool = 'seed';
        SunnySound.plant();
      }
      return;
    }
    if (k === '5') { world.tool = 'can'; SunnySound.water(); return; }
    if (k === '6') { world.tool = 'spade'; SunnySound.plant(); return; }
    if (k === 'r') {
      world.refilling = !world.refilling;
      if (world.refilling) SunnySound.water();
      return;
    }
    if (k === 'p') { world.state = 'paused'; return; }
    if (k === 'm') { SunnySound.toggleMute(); return; }
    if (k === 'escape' && world.state === 'paused') { world.state = 'play'; }
  }

  return {
    UI: UI,
    attach: attach,
    setWorld: setWorld,
    plotAt: plotAt,
    clickAt: clickAt,
    keyDown: keyDown,
    mouse: mouse,
    hoverPlot: function () { return hoverPlot; }
  };
})();
