// Sunny Acres — render: everything the player sees, drawn in code on one
// 1280x720 canvas. No images, no fonts from the network, no assets.

'use strict';

var SunnyRender = (function () {
  var C = SunnyConfig;
  var W = C.W;
  var H = C.H;

  function rr(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function circle(ctx, x, y, r) {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
  }

  function leaf(ctx, x, y, len, angle, color) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.ellipse(0, -len / 2, len * 0.32, len / 2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // -- the garden itself ---------------------------------------------------

  function drawSky(ctx, world, time) {
    var style = C.SEASON_STYLE[SunnyWorld.seasonName(world)];
    var g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, style.skyTop);
    g.addColorStop(1, style.skyBottom);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);

    // Sun and slow clouds, placed by the clock so scenes are reproducible.
    var sunX = 1150;
    var sunY = 62;
    ctx.fillStyle = '#ffd94d';
    circle(ctx, sunX, sunY, 30);
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 236, 150, 0.5)';
    circle(ctx, sunX, sunY, 42);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    for (var i = 0; i < 3; i++) {
      var cx = ((i * 430 + time * 6) % (W + 240)) - 120;
      var cy = 40 + i * 26;
      circle(ctx, cx, cy, 22); ctx.fill();
      circle(ctx, cx + 24, cy + 4, 17); ctx.fill();
      circle(ctx, cx - 26, cy + 5, 15); ctx.fill();
    }

    // Grass.
    ctx.fillStyle = style.ground;
    ctx.fillRect(0, C.LAYOUT.topBar + C.LAYOUT.timerBar, W, H - C.LAYOUT.topBar - C.LAYOUT.timerBar);
    ctx.fillStyle = 'rgba(0,0,0,0.06)';
    for (var s = 0; s < 40; s++) {
      var gx = (s * 173) % W;
      var gy = 90 + ((s * 97) % 600);
      ctx.fillRect(gx, gy, 26, 4);
    }
  }

  function drawCrop(ctx, plot, cx, cy, time) {
    var crop = C.CROPS[plot.crop];
    var g = plot.growth;
    if (plot.withered) {
      ctx.strokeStyle = '#7a5a33';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(cx - 12, cy + 8); ctx.lineTo(cx - 4, cy - 8);
      ctx.moveTo(cx + 10, cy + 8); ctx.lineTo(cx + 2, cy - 12);
      ctx.moveTo(cx, cy + 8); ctx.lineTo(cx + 8, cy - 4);
      ctx.stroke();
      return;
    }
    if (g < 0.25) {
      leaf(ctx, cx - 4, cy, 14, -0.5, crop.leaf);
      leaf(ctx, cx + 4, cy, 14, 0.5, crop.leaf);
      return;
    }
    var size = 14 + g * 26;
    if (plot.crop === 'carrot') {
      leaf(ctx, cx - 8, cy - 6, size * 0.9, -0.6, crop.leaf);
      leaf(ctx, cx + 8, cy - 6, size * 0.9, 0.6, crop.leaf);
      leaf(ctx, cx, cy - 8, size, 0, crop.leaf);
      if (g >= 1) {
        ctx.fillStyle = crop.color;
        ctx.beginPath();
        ctx.ellipse(cx, cy + 12, 13, 9, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (plot.crop === 'tomato') {
      ctx.strokeStyle = crop.leaf;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(cx, cy + 14); ctx.lineTo(cx, cy - size * 0.5);
      ctx.stroke();
      leaf(ctx, cx - 10, cy - 4, size * 0.7, -0.7, crop.leaf);
      leaf(ctx, cx + 10, cy - 4, size * 0.7, 0.7, crop.leaf);
      if (g >= 0.6) {
        ctx.fillStyle = crop.color;
        circle(ctx, cx - 10, cy + 2, 7); ctx.fill();
        circle(ctx, cx + 11, cy - 2, 7); ctx.fill();
        circle(ctx, cx, cy - 10, 7); ctx.fill();
        if (g >= 1) {
          ctx.fillStyle = 'rgba(255,255,255,0.45)';
          circle(ctx, cx - 12, cy, 2.5); ctx.fill();
          circle(ctx, cx + 9, cy - 4, 2.5); ctx.fill();
        }
      }
    } else if (plot.crop === 'pumpkin') {
      leaf(ctx, cx - 14, cy - 2, size * 0.8, -0.8, crop.leaf);
      leaf(ctx, cx + 14, cy - 2, size * 0.8, 0.8, crop.leaf);
      if (g >= 0.6) {
        ctx.fillStyle = crop.color;
        circle(ctx, cx, cy + 6, 12 + g * 12);
        ctx.fill();
        ctx.strokeStyle = '#c85f0e';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(cx, cy + 6, 12 + g * 12, -1.2, 1.2);
        ctx.stroke();
        if (g >= 1) {
          ctx.fillStyle = '#5d8a3c';
          ctx.fillRect(cx - 2, cy - 10 - g * 12, 5, 10);
        }
      }
    } else if (plot.crop === 'kale') {
      for (var i = 0; i < 5; i++) {
        var a = -1.1 + i * 0.55;
        leaf(ctx, cx, cy + 4, size * (0.8 + (i % 2) * 0.2), a, i % 2 ? crop.color : crop.leaf);
      }
      if (g >= 1) {
        ctx.fillStyle = 'rgba(255,255,255,0.35)';
        circle(ctx, cx - 6, cy - 6, 3); ctx.fill();
        circle(ctx, cx + 7, cy - 10, 3); ctx.fill();
      }
    }
  }

  function drawPlot(ctx, world, index, time) {
    var L = C.LAYOUT;
    var col = index % L.cols;
    var row = Math.floor(index / L.cols);
    var x = L.gardenX + col * (L.plotW + L.plotGapX);
    var y = L.gardenY + row * (L.plotH + L.plotGapY);
    var plot = world.plots[index];
    var cx = x + L.plotW / 2;
    var cy = y + L.plotH / 2;

    // Wooden bed frame.
    ctx.fillStyle = '#8a6b42';
    rr(ctx, x - 4, y - 4, L.plotW + 8, L.plotH + 8, 10);
    ctx.fill();
    // Soil, darker while it holds water.
    ctx.fillStyle = plot.water > 0 ? '#5d3f22' : '#7d5a35';
    rr(ctx, x, y, L.plotW, L.plotH, 8);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.08)';
    ctx.fillRect(x + 8, y + 6, L.plotW - 16, 5);

    if (plot.crop !== null) drawCrop(ctx, plot, cx, cy - 4, time);

    // Ripe glow, so a ready crop reads at a glance.
    if (SunnyWorld.isRipe(plot)) {
      var pulse = 0.5 + 0.3 * Math.sin(time * 4 + index);
      ctx.strokeStyle = 'rgba(255, 210, 62, ' + pulse.toFixed(2) + ')';
      ctx.lineWidth = 4;
      rr(ctx, x + 2, y + 2, L.plotW - 4, L.plotH - 4, 8);
      ctx.stroke();
      ctx.fillStyle = '#ffd23e';
      ctx.font = 'bold 13px Verdana, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('RIPE!', cx, y + 20);
    }

    // Aphid: a dark bug, wiggling, on top of the plant.
    if (plot.aphid) {
      var wig = Math.sin(time * 10 + index) * 3;
      var ax = cx + wig;
      var ay = cy - 26;
      ctx.fillStyle = '#2b2b2b';
      circle(ctx, ax, ay, 9);
      ctx.fill();
      ctx.strokeStyle = '#2b2b2b';
      ctx.lineWidth = 2;
      for (var l = 0; l < 3; l++) {
        ctx.beginPath();
        ctx.moveTo(ax - 8, ay - 4 + l * 4); ctx.lineTo(ax - 14, ay - 8 + l * 5);
        ctx.moveTo(ax + 8, ay - 4 + l * 4); ctx.lineTo(ax + 14, ay - 8 + l * 5);
        ctx.stroke();
      }
      ctx.fillStyle = '#fff';
      circle(ctx, ax - 3, ay - 2, 2); ctx.fill();
      circle(ctx, ax + 3, ay - 2, 2); ctx.fill();
    }

    // Withered label.
    if (plot.withered) {
      ctx.fillStyle = '#f2e3c6';
      ctx.font = 'bold 13px Verdana, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('WITHERED', cx, y + 20);
    }

    // Growth and water meters under the soil.
    if (plot.crop !== null && !plot.withered) {
      ctx.fillStyle = 'rgba(0,0,0,0.35)';
      ctx.fillRect(x + 10, y + L.plotH - 16, L.plotW - 20, 6);
      ctx.fillStyle = '#8be06a';
      ctx.fillRect(x + 10, y + L.plotH - 16, (L.plotW - 20) * plot.growth, 6);
      ctx.fillStyle = 'rgba(0,0,0,0.35)';
      ctx.fillRect(x + 10, y + L.plotH - 8, L.plotW - 20, 4);
      ctx.fillStyle = '#4db2e8';
      ctx.fillRect(x + 10, y + L.plotH - 8, (L.plotW - 20) * (plot.water / C.WATER_PER_POUR), 4);
    }

    // Hover ring.
    if (SunnyInput.hoverPlot() === index && world.state === 'play') {
      ctx.strokeStyle = 'rgba(255,255,255,0.9)';
      ctx.lineWidth = 3;
      rr(ctx, x - 2, y - 2, L.plotW + 4, L.plotH + 4, 10);
      ctx.stroke();
    }
  }

  function drawPond(ctx, world, time) {
    var p = C.LAYOUT.pond;
    ctx.fillStyle = '#3f8fd2';
    circle(ctx, p.x, p.y, p.r);
    ctx.fill();
    ctx.fillStyle = '#6fb7ea';
    circle(ctx, p.x - 8, p.y - 8, p.r - 16);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.7)';
    ctx.lineWidth = 2;
    for (var i = 0; i < 2; i++) {
      var rr2 = 14 + ((time * 10 + i * 20) % 30);
      circle(ctx, p.x, p.y, rr2);
      ctx.stroke();
    }
    ctx.fillStyle = '#123a5c';
    ctx.font = 'bold 13px Verdana, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('POND', p.x, p.y - 2);
    ctx.font = '11px Verdana, sans-serif';
    ctx.fillText(world.refilling ? 'refilling...' : 'click: refill', p.x, p.y + 14);
  }

  function drawSnow(ctx, time) {
    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    for (var i = 0; i < 70; i++) {
      var fx = (i * 173 + time * (10 + (i % 3) * 6)) % (W + 40) - 20;
      var fy = (i * 97 + time * (22 + (i % 4) * 7)) % (H + 20) - 10;
      circle(ctx, fx, fy, 2 + (i % 3));
      ctx.fill();
    }
  }

  // -- HUD -----------------------------------------------------------------

  function drawTopBar(ctx, world) {
    ctx.fillStyle = '#2c4a22';
    ctx.fillRect(0, 0, W, C.LAYOUT.topBar);
    ctx.fillStyle = '#ffd23e';
    ctx.font = 'bold 26px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.fillText('SUNNY ACRES', 16, 30);
    ctx.fillStyle = '#cfe8b8';
    ctx.font = '13px Verdana, sans-serif';
    ctx.fillText('Four Seasons', 16, 50);

    // Coins and the goal.
    var coinsText = world.coins + ' / ' + C.GOAL_COINS;
    ctx.fillStyle = '#ffd23e';
    circle(ctx, 330, 26, 11);
    ctx.fill();
    ctx.fillStyle = '#b8860b';
    ctx.font = 'bold 12px Verdana, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('$', 330, 30);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 22px Verdana, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(coinsText, 350, 33);
    ctx.font = '12px Verdana, sans-serif';
    ctx.fillStyle = '#cfe8b8';
    ctx.fillText('coins — Harvest Festival goal', 350, 52);
    ctx.fillStyle = 'rgba(255,255,255,0.25)';
    ctx.fillRect(350, 56, 180, 5);
    ctx.fillStyle = '#ffd23e';
    ctx.fillRect(350, 56, 180 * Math.min(1, world.coins / C.GOAL_COINS), 5);
    if (world.festival) {
      ctx.fillStyle = '#ff7a3d';
      rr(ctx, 545, 14, 82, 26, 8);
      ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 12px Verdana, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('FESTIVAL!', 586, 32);
      ctx.textAlign = 'left';
    }

    // Season calendar: four chips, five day pips each.
    var season = SunnyWorld.seasonName(world);
    var dayNo = SunnyWorld.dayOfSeason(world);
    var chipX = 640;
    C.SEASONS.forEach(function (name, i) {
      var x = chipX + i * 118;
      var current = name === season;
      ctx.fillStyle = current ? '#ffd23e' : 'rgba(255,255,255,0.14)';
      rr(ctx, x, 10, 108, 44, 8);
      ctx.fill();
      ctx.fillStyle = current ? '#2c4a22' : '#dfeeda';
      ctx.font = 'bold 13px Verdana, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(name, x + 10, 28);
      for (var d = 0; d < C.DAYS_PER_SEASON; d++) {
        var done = i < C.SEASONS.indexOf(season) || (current && d < dayNo);
        ctx.fillStyle = done ? (current ? '#2c4a22' : '#8be06a') : 'rgba(255,255,255,0.35)';
        circle(ctx, x + 16 + d * 17, 42, 5);
        ctx.fill();
      }
    });
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 14px Verdana, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('Day ' + world.day + '/20 · ' + SunnyWorld.daysLeft(world) + ' left', 1116, 33);

    // Day timer bar.
    ctx.fillStyle = 'rgba(255,255,255,0.18)';
    ctx.fillRect(0, C.LAYOUT.topBar, W, C.LAYOUT.timerBar);
    ctx.fillStyle = '#ff9d2e';
    ctx.fillRect(0, C.LAYOUT.topBar, W * (world.dayTime / C.DAY_SECONDS), C.LAYOUT.timerBar);
  }

  function drawSidebar(ctx, world, time) {
    ctx.fillStyle = 'rgba(28, 52, 22, 0.92)';
    ctx.fillRect(0, C.LAYOUT.topBar + C.LAYOUT.timerBar, C.LAYOUT.side, H - C.LAYOUT.topBar - C.LAYOUT.timerBar);

    ctx.fillStyle = '#ffd23e';
    ctx.font = 'bold 14px Verdana, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('SEEDS  (keys 1-4)', 12, 92);

    var season = SunnyWorld.seasonName(world);
    SunnyInput.UI.packets.forEach(function (p) {
      var crop = C.CROPS[p.crop];
      var selected = world.tool === 'seed' && world.selectedCrop === p.crop;
      ctx.fillStyle = selected ? '#ffd23e' : 'rgba(255,255,255,0.12)';
      rr(ctx, p.x, p.y, p.w, p.h, 8);
      ctx.fill();
      ctx.fillStyle = crop.color;
      rr(ctx, p.x + 8, p.y + 10, 30, 30, 6);
      ctx.fill();
      ctx.fillStyle = selected ? '#2c4a22' : '#fff';
      ctx.font = 'bold 14px Verdana, sans-serif';
      ctx.fillText(crop.name, p.x + 46, p.y + 20);
      ctx.font = '12px Verdana, sans-serif';
      ctx.fillStyle = selected ? '#2c4a22' : '#cfe8b8';
      ctx.fillText('x' + world.seeds[p.crop] + ' seeds  ·  $' + crop.sell, p.x + 46, p.y + 37);
      var loves = crop.affinity.indexOf(season) >= 0;
      ctx.font = '11px Verdana, sans-serif';
      ctx.fillStyle = loves ? (selected ? '#2c4a22' : '#8be06a') : (selected ? '#7a5a33' : '#e8b88a');
      ctx.fillText(loves ? 'loves ' + season : 'slow in ' + season, p.x + 46, p.y + 51);
      ctx.fillStyle = selected ? '#2c4a22' : 'rgba(255,255,255,0.6)';
      ctx.font = 'bold 12px Verdana, sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText('[' + crop.key + ']', p.x + p.w - 8, p.y + 20);
      ctx.textAlign = 'left';
    });

    // Tools: the watering can with its meter, and the spade.
    ctx.fillStyle = '#ffd23e';
    ctx.font = 'bold 14px Verdana, sans-serif';
    ctx.fillText('TOOLS', 12, 378);
    var can = SunnyInput.UI.toolCan;
    var spade = SunnyInput.UI.toolSpade;
    ctx.fillStyle = world.tool === 'can' ? '#ffd23e' : 'rgba(255,255,255,0.12)';
    rr(ctx, can.x, can.y, can.w, can.h, 8);
    ctx.fill();
    ctx.fillStyle = world.tool === 'can' ? '#2c4a22' : '#fff';
    ctx.font = 'bold 13px Verdana, sans-serif';
    ctx.fillText('CAN [5]', can.x + 8, can.y + 20);
    ctx.fillStyle = 'rgba(0,0,0,0.3)';
    ctx.fillRect(can.x + 8, can.y + 30, can.w - 16, 8);
    ctx.fillStyle = '#4db2e8';
    ctx.fillRect(can.x + 8, can.y + 30, (can.w - 16) * (world.canWater / C.CAN_CAPACITY), 8);
    ctx.fillStyle = world.tool === 'spade' ? '#ffd23e' : 'rgba(255,255,255,0.12)';
    rr(ctx, spade.x, spade.y, spade.w, spade.h, 8);
    ctx.fill();
    ctx.fillStyle = world.tool === 'spade' ? '#2c4a22' : '#fff';
    ctx.font = 'bold 13px Verdana, sans-serif';
    ctx.fillText('SPADE [6]', spade.x + 8, spade.y + 20);
    ctx.font = '11px Verdana, sans-serif';
    ctx.fillText('clears withered', spade.x + 8, spade.y + 38);

    var refill = SunnyInput.UI.refill;
    ctx.fillStyle = world.refilling ? '#4db2e8' : 'rgba(255,255,255,0.12)';
    rr(ctx, refill.x, refill.y, refill.w, refill.h, 8);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 13px Verdana, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(world.refilling ? 'REFILLING... (R)' : 'REFILL AT POND (R)', refill.x + refill.w / 2, refill.y + 22);
    ctx.textAlign = 'left';

    // Harvest inventory.
    ctx.fillStyle = '#ffd23e';
    ctx.font = 'bold 14px Verdana, sans-serif';
    ctx.fillText('HARVEST', 12, 512);
    var hy = 528;
    C.CROP_ORDER.forEach(function (name) {
      var crop = C.CROPS[name];
      ctx.fillStyle = crop.color;
      circle(ctx, 22, hy, 7);
      ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.font = '13px Verdana, sans-serif';
      ctx.fillText(crop.name + ': ' + world.harvest[name], 36, hy + 5);
      hy += 24;
    });
    ctx.fillStyle = '#cfe8b8';
    ctx.font = '12px Verdana, sans-serif';
    ctx.fillText('Total harvested: ' + world.totalHarvested, 12, hy + 6);
    ctx.fillText('Total earned: $' + world.totalEarned, 12, hy + 24);

    // Combo badge.
    if (world.combo.chain > 1) {
      var pulse = 0.6 + 0.4 * Math.sin(time * 6);
      ctx.fillStyle = 'rgba(255, 210, 62, ' + pulse.toFixed(2) + ')';
      rr(ctx, 12, 650, 176, 40, 8);
      ctx.fill();
      ctx.fillStyle = '#2c4a22';
      ctx.font = 'bold 15px Verdana, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('COMBO x' + world.combo.mult.toFixed(1) + ' (' + world.combo.chain + ')', 100, 675);
      ctx.textAlign = 'left';
    }
  }

  function drawMessage(ctx, world) {
    if (world.messageTimer <= 0 || !world.message) return;
    ctx.fillStyle = 'rgba(20, 36, 16, 0.85)';
    rr(ctx, C.LAYOUT.gardenX, 618, 880, 34, 8);
    ctx.fill();
    ctx.fillStyle = '#ffe9a8';
    ctx.font = '14px Verdana, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(world.message, C.LAYOUT.gardenX + 14, 640);
  }

  // The watering can that follows the cursor while the can is in hand.
  // With no mouse (a screenshot), it rests over the last plot watered.
  function drawCanCursor(ctx, world) {
    if (world.tool !== 'can' || world.state !== 'play') return;
    var m = SunnyInput.mouse;
    var px;
    var py;
    if (m.inside) {
      px = m.x;
      py = m.y - 8;
    } else if (world.lastWatered >= 0) {
      var c = SunnyWorld.plotCenter(world.lastWatered);
      px = c.x;
      py = c.y - 46;
    } else {
      return;
    }
    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(-0.25);
    ctx.fillStyle = '#5b7fa6';
    ctx.beginPath();
    ctx.moveTo(-14, -6); ctx.lineTo(14, -6); ctx.lineTo(10, 14); ctx.lineTo(-10, 14);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#5b7fa6';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(14, -2); ctx.lineTo(30, -14);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-14, 0); ctx.arc(-18, 4, 8, Math.PI * 0.5, Math.PI * 1.5);
    ctx.stroke();
    ctx.fillStyle = '#4db2e8';
    circle(ctx, 32, -16, 3); ctx.fill();
    ctx.restore();
  }

  function drawOverlay(ctx, world) {
    var panel = function (title, lines, accent) {
      ctx.fillStyle = 'rgba(16, 30, 12, 0.78)';
      ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = '#fff8e6';
      rr(ctx, 330, 130, 620, 440, 16);
      ctx.fill();
      ctx.fillStyle = accent;
      ctx.font = 'bold 44px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText(title, W / 2, 210);
      ctx.fillStyle = '#2c4a22';
      ctx.font = '16px Verdana, sans-serif';
      var y = 260;
      lines.forEach(function (line) {
        ctx.fillText(line, W / 2, y);
        y += 30;
      });
      ctx.font = 'bold 18px Verdana, sans-serif';
      ctx.fillStyle = '#b06a00';
      ctx.fillText('Click or press Enter', W / 2, 520);
      ctx.textAlign = 'left';
    };
    if (world.state === 'title') {
      panel('SUNNY ACRES', [
        'Four Seasons — a timed garden in twenty days.',
        '',
        'Plant with keys 1-4 or by clicking seed packets.',
        'Water with the can — the pond refills it, 1 a second.',
        'Squash aphids, dig out withered crops with the spade.',
        'Chain harvests within 3 seconds for combos up to x2.',
        'Earn 1,200 coins before winter ends to win the festival.'
      ], '#2c7a3a');
    } else if (world.state === 'won') {
      panel('HARVEST FESTIVAL!', [
        'You earned ' + world.coins + ' coins — the festival is yours!',
        'Days used: ' + (world.day - 1) + ' of 20  ·  Harvested: ' + world.totalHarvested + ' crops',
        'Aphids squashed: ' + world.aphidsSquashed,
        '',
        'Sunny Acres thanks its gardener.'
      ], '#d98a00');
    } else if (world.state === 'lost') {
      panel('WINTER CAME...', [
        'The garden sleeps with ' + world.coins + ' coins — the festival needed 1,200.',
        'Harvested: ' + world.totalHarvested + ' crops  ·  Earned: $' + world.totalEarned,
        '',
        'Next spring, plant earlier and water the crops that pay.'
      ], '#5b7fa6');
    } else if (world.state === 'paused') {
      panel('PAUSED', ['The garden waits. Press P or Enter to keep growing.'], '#2c7a3a');
    }
  }

  function draw(ctx, world, time) {
    drawSky(ctx, world, time);
    for (var i = 0; i < world.plots.length; i++) drawPlot(ctx, world, i, time);
    world.droplets.forEach(function (d) {
      ctx.fillStyle = 'rgba(77, 178, 232, 0.85)';
      circle(ctx, d.x, d.y, 3);
      ctx.fill();
    });
    drawPond(ctx, world, time);
    if (SunnyWorld.seasonName(world) === 'Winter') drawSnow(ctx, time);
    drawSidebar(ctx, world, time);
    drawTopBar(ctx, world);
    drawMessage(ctx, world);
    drawCanCursor(ctx, world);
    if (world.state !== 'play') drawOverlay(ctx, world);
  }

  return { draw: draw };
})();
