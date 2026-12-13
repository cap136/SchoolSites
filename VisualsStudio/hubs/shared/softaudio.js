/* Soft sounds for the sensory activities (Bottle, Slime, Tray, Bin, Breathe).
   Everything goes through one gentle "bus": rounded starts and ends (no clicks),
   high hiss taken off, a soft limiter so taps that stack up never get loud,
   and notes snapped to a calm pentatonic scale so chimes always sound nice together.
   The spoken guide picks the most natural voice the device has. */
(function () {
  var buses = typeof WeakMap === "function" ? new WeakMap() : null, noiseBuf = null;

  function bus(a) {
    var b = buses && buses.get(a);
    if (b) return b;
    var comp = a.createDynamicsCompressor();
    comp.threshold.value = -26; comp.knee.value = 18; comp.ratio.value = 6;
    comp.attack.value = 0.004; comp.release.value = 0.25;
    var warm = a.createBiquadFilter(); warm.type = "lowpass"; warm.frequency.value = 4200; warm.Q.value = 0.5;
    var out = a.createGain(); out.gain.value = 0.7;
    warm.connect(comp); comp.connect(out); out.connect(a.destination);
    if (buses) buses.set(a, warm);
    return warm;
  }

  /* pink noise (softer than plain white noise), made once and reused */
  function pink(a) {
    if (noiseBuf && noiseBuf.sampleRate === a.sampleRate) return noiseBuf;
    var n = Math.floor(a.sampleRate * 2), buf = a.createBuffer(1, n, a.sampleRate), d = buf.getChannelData(0);
    var b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
    for (var i = 0; i < n; i++) {
      var w = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + w * 0.0555179; b1 = 0.99332 * b1 + w * 0.0750759; b2 = 0.969 * b2 + w * 0.153852;
      b3 = 0.8665 * b3 + w * 0.3104856; b4 = 0.55 * b4 + w * 0.5329522; b5 = -0.7616 * b5 - w * 0.016898;
      d[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * 0.5362) * 0.11; b6 = w * 0.115926;
    }
    return (noiseBuf = buf);
  }

  /* a soft rustle / squish / pour: same arguments the activities already use */
  function noise(a, dur, freq, q, vol) {
    try {
      var t = a.currentTime, len = Math.max(0.05, dur * 1.25);
      var s = a.createBufferSource(); s.buffer = pink(a);
      var f = a.createBiquadFilter(); f.type = "bandpass";
      f.frequency.value = Math.min(2600, Math.max(180, freq * 0.75)); f.Q.value = Math.min(1.4, Math.max(0.5, q || 1));
      var g = a.createGain(), peak = Math.min(0.8, (vol || 0.2) * 3), atk = Math.min(0.025, len * 0.3);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(peak, t + atk);
      g.gain.setTargetAtTime(0.0001, t + atk, Math.max(0.02, (len - atk) / 3.5));
      s.connect(f); f.connect(g); g.connect(bus(a));
      s.start(t, Math.random() * 1.5); s.stop(t + len + 0.15);
    } catch (e) {}
  }

  /* calm pentatonic notes (C D E G A) so any chime fits with any other */
  var PENTA = [0, 2, 4, 7, 9];
  function snap(fr) {
    var m = 12 * Math.log(fr / 440) / Math.LN2 + 69, oct = Math.floor(m / 12), best = 0, bd = 99;
    for (var k = -1; k <= 1; k++) for (var i = 0; i < PENTA.length; i++) {
      var c = (oct + k) * 12 + PENTA[i], dd = Math.abs(c - m);
      if (dd < bd) { bd = dd; best = c; }
    }
    return 440 * Math.pow(2, (best - 69) / 12);
  }

  /* a soft bell: rounded start, gentle fade, a little shimmer on top */
  function tone(a, fr, vol, dur) {
    try {
      var t = a.currentTime, f0 = snap(fr || 660), len = dur || 0.9, peak = Math.min(0.3, vol || 0.12);
      [[1, 1], [2, 0.18], [3, 0.05]].forEach(function (p) {
        var o = a.createOscillator(), g = a.createGain();
        o.type = "sine"; o.frequency.value = f0 * p[0];
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(peak * p[1], t + 0.012);
        g.gain.setTargetAtTime(0.0001, t + 0.012, len / (3 + p[0]));
        o.connect(g); g.connect(bus(a)); o.start(t); o.stop(t + len + 0.2);
      });
    } catch (e) {}
  }

  /* a round "bloop" for popping bubbles or finding things */
  function pop(a, vol) {
    try {
      var t = a.currentTime, o = a.createOscillator(), g = a.createGain();
      o.type = "sine"; o.frequency.setValueAtTime(380, t); o.frequency.exponentialRampToValueAtTime(900, t + 0.09);
      g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol || 0.16, t + 0.008);
      g.gain.setTargetAtTime(0.0001, t + 0.02, 0.04);
      o.connect(g); g.connect(bus(a)); o.start(t); o.stop(t + 0.3);
    } catch (e) {}
  }

  /* the most natural-sounding voice on this device (skips the silly novelty voices) */
  var ODD = /bells|boing|bubbles|cellos|bad news|good news|jester|organ|superstar|trinoids|whisper|wobble|zarvox|albert|bahh|fred|junior|ralph|deranged|hysterical|pipe|grandma|grandpa|eddy|flo|reed|rocko|sandy|shelley/i;
  var GOOD = [/natural/i, /premium/i, /enhanced/i, /siri/i, /samantha/i, /ava/i, /allison/i, /google us english/i, /aria|jenny|michelle/i, /zira/i, /karen|moira|tessa|serena/i];
  var picked = null;
  function voice() {
    if (picked) return picked;
    try {
      var vs = (speechSynthesis.getVoices() || []).filter(function (v) { return /^en/i.test(v.lang) && !ODD.test(v.name); });
      if (!vs.length) return null;
      var score = function (v) {
        var s = 0;
        GOOD.forEach(function (r, i) { if (r.test(v.name)) s += 40 - i; });
        if (/en[-_]US/i.test(v.lang)) s += 5;
        if (v.localService) s += 2;
        return s;
      };
      vs.sort(function (x, y) { return score(y) - score(x); });
      return (picked = vs[0]);
    } catch (e) { return null; }
  }
  try { if ("speechSynthesis" in window) speechSynthesis.addEventListener("voiceschanged", function () { picked = null; }); } catch (e) {}

  /* a calm spoken line: natural voice, unhurried, normal pitch */
  function utter(text) {
    var u = new SpeechSynthesisUtterance(text), v = voice();
    if (v) { u.voice = v; u.lang = v.lang; }
    u.rate = 0.9; u.pitch = 1; u.volume = 0.95;
    return u;
  }

  window.VSSoft = { noise: noise, tone: tone, pop: pop, snap: snap, voice: voice, utter: utter };
})();
