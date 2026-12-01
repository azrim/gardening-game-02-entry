// Sunny Acres — sound: every effect is synthesized with WebAudio.
// No audio files, no network. The context starts on the first user gesture.

'use strict';

var SunnySound = (function () {
  var ctx = null;
  var muted = false;

  function ensure() {
    if (ctx) return ctx;
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    return ctx;
  }

  function unlock() {
    var c = ensure();
    if (c && c.state === 'suspended') c.resume();
  }

  function tone(freq, dur, type, vol, when, slideTo) {
    if (muted) return;
    var c = ensure();
    if (!c) return;
    var t0 = c.currentTime + (when || 0);
    var osc = c.createOscillator();
    var gain = c.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(vol || 0.12, t0 + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain);
    gain.connect(c.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }

  function noiseBurst(dur, vol, low) {
    if (muted) return;
    var c = ensure();
    if (!c) return;
    var len = Math.floor(c.sampleRate * dur);
    var buf = c.createBuffer(1, len, c.sampleRate);
    var data = buf.getChannelData(0);
    for (var i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    var src = c.createBufferSource();
    src.buffer = buf;
    var filter = c.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = low || 900;
    var gain = c.createGain();
    gain.gain.value = vol || 0.15;
    src.connect(filter);
    filter.connect(gain);
    gain.connect(c.destination);
    src.start();
  }

  function plant() { tone(520, 0.12, 'triangle', 0.14, 0, 760); }
  function water() { noiseBurst(0.35, 0.16, 1200); tone(300, 0.25, 'sine', 0.05, 0, 180); }
  function harvest() { tone(660, 0.12, 'triangle', 0.14); tone(880, 0.18, 'triangle', 0.14, 0.09); }
  function squash() { tone(180, 0.1, 'square', 0.1, 0, 90); }
  function aphid() { tone(220, 0.3, 'sawtooth', 0.05, 0, 160); }
  function error() { tone(140, 0.15, 'square', 0.07, 0, 110); }
  function dayChime() { tone(523, 0.15, 'sine', 0.1); tone(659, 0.15, 'sine', 0.1, 0.12); tone(784, 0.25, 'sine', 0.1, 0.24); }
  function win() {
    var notes = [523, 659, 784, 1047, 784, 1047];
    notes.forEach(function (f, i) { tone(f, 0.22, 'triangle', 0.13, i * 0.13); });
  }
  function lose() {
    var notes = [392, 330, 262, 196];
    notes.forEach(function (f, i) { tone(f, 0.3, 'sine', 0.1, i * 0.18); });
  }

  function toggleMute() {
    muted = !muted;
    return muted;
  }

  return {
    unlock: unlock,
    plant: plant,
    water: water,
    harvest: harvest,
    squash: squash,
    aphid: aphid,
    error: error,
    dayChime: dayChime,
    win: win,
    lose: lose,
    toggleMute: toggleMute,
    isMuted: function () { return muted; }
  };
})();
