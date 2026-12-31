(function (global) {
  "use strict";

  var ctx = null;
  var enabled = false;
  var master = null;

  function ensure() {
    if (ctx) return ctx;
    var AC = global.AudioContext || global.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = 0.22;
    master.connect(ctx.destination);
    return ctx;
  }

  function noiseBuffer(duration) {
    var audio = ensure();
    if (!audio) return null;
    var length = Math.floor(audio.sampleRate * duration);
    var buffer = audio.createBuffer(1, length, audio.sampleRate);
    var data = buffer.getChannelData(0);
    for (var i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    return buffer;
  }

  function envGain(audio, start, attack, hold, release, peak) {
    var g = audio.createGain();
    g.gain.setValueAtTime(0.0001, start);
    g.gain.exponentialRampToValueAtTime(peak, start + attack);
    g.gain.setValueAtTime(peak, start + attack + hold);
    g.gain.exponentialRampToValueAtTime(0.0001, start + attack + hold + release);
    g.connect(master);
    return g;
  }

  function launch() {
    if (!enabled) return;
    var audio = ensure();
    if (!audio) return;
    if (audio.state === "suspended") audio.resume();
    var t = audio.currentTime;
    var osc = audio.createOscillator();
    osc.type = "sine";
    osc.frequency.setValueAtTime(180, t);
    osc.frequency.exponentialRampToValueAtTime(520, t + 0.28);
    var g = envGain(audio, t, 0.02, 0.08, 0.22, 0.18);
    osc.connect(g);
    osc.start(t);
    osc.stop(t + 0.34);
  }

  function explode(intensity) {
    if (!enabled) return;
    var audio = ensure();
    if (!audio) return;
    if (audio.state === "suspended") audio.resume();
    var t = audio.currentTime;
    var boom = audio.createOscillator();
    boom.type = "triangle";
    boom.frequency.setValueAtTime(90 + Math.random() * 30, t);
    boom.frequency.exponentialRampToValueAtTime(38, t + 0.45);
    var bg = envGain(audio, t, 0.01, 0.05, 0.5, 0.55 * (intensity || 1));
    boom.connect(bg);
    boom.start(t);
    boom.stop(t + 0.6);

    var buffer = noiseBuffer(0.45);
    if (!buffer) return;
    var src = audio.createBufferSource();
    src.buffer = buffer;
    var filter = audio.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = 1400 + Math.random() * 900;
    filter.Q.value = 0.7;
    var ng = envGain(audio, t, 0.005, 0.04, 0.38, 0.28 * (intensity || 1));
    src.connect(filter);
    filter.connect(ng);
    src.start(t);
    src.stop(t + 0.46);
  }

  function sparkle() {
    if (!enabled) return;
    var audio = ensure();
    if (!audio) return;
    var t = audio.currentTime;
    var osc = audio.createOscillator();
    osc.type = "sine";
    osc.frequency.setValueAtTime(1200 + Math.random() * 800, t);
    var g = envGain(audio, t, 0.005, 0.02, 0.12, 0.08);
    osc.connect(g);
    osc.start(t);
    osc.stop(t + 0.16);
  }

  function setEnabled(on) {
    enabled = !!on;
    if (enabled) {
      var audio = ensure();
      if (audio && audio.state === "suspended") audio.resume();
    }
  }

  function isEnabled() {
    return enabled;
  }

  global.NYAudio = {
    setEnabled: setEnabled,
    isEnabled: isEnabled,
    launch: launch,
    explode: explode,
    sparkle: sparkle
  };
})(window);
