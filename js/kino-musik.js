/* =====================================================================
   DARLINGS Kino – music and little sounds

   Everything is made with Web Audio (no sound files): a quiet loop in
   the style of each film and a few short effects (a plop for each speech
   bubble, steam, applause, a fanfare). KinoMusik.an(false) mutes all.
   ===================================================================== */
(function () {
  "use strict";

  var ctx = null, master = null, musikBus = null, timer = null;
  var an = true, stil = null, schritt = 0, naechste = 0;

  function audio() {
    if (ctx) return ctx;
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    try { ctx = new AC(); } catch (e) { return null; }
    master = ctx.createGain(); master.gain.value = an ? 1 : 0; master.connect(ctx.destination);
    var warm = ctx.createBiquadFilter(); warm.type = "lowpass"; warm.frequency.value = 2600; warm.connect(master);
    musikBus = ctx.createGain(); musikBus.gain.value = 0.13; musikBus.connect(warm);
    return ctx;
  }
  function hz(midi) { return 440 * Math.pow(2, (midi - 69) / 12); }

  /* one soft note: oscillator through a short envelope */
  function ton(midi, zeit, dauer, art, laut, ziel) {
    if (!ctx) return;
    var o = ctx.createOscillator(), g = ctx.createGain();
    o.type = art || "triangle"; o.frequency.value = hz(midi);
    g.gain.setValueAtTime(0.0001, zeit);
    g.gain.exponentialRampToValueAtTime(laut || 0.5, zeit + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, zeit + dauer);
    o.connect(g); g.connect(ziel || musikBus);
    o.start(zeit); o.stop(zeit + dauer + 0.05);
  }

  /* ---------- the styles: chords (root, third-type), tempo, sounds ---------- */
  var DUR = [0, 4, 7], MOLL = [0, 3, 7];
  var STILE = {
    gemuetlich: { bpm: 92, swing: 0.18, akkorde: [[60, DUR], [57, MOLL], [53, DUR], [55, DUR]], skala: [0, 2, 4, 7, 9], mel: "sine", bass: "triangle", dichte: 0.45 },
    detektiv:   { bpm: 84, swing: 0.1,  akkorde: [[57, MOLL], [62, MOLL], [57, MOLL], [52, DUR]], skala: [0, 3, 5, 7, 10], mel: "triangle", bass: "sine", dichte: 0.35, pizz: true },
    swing:      { bpm: 126, swing: 0.3, akkorde: [[55, MOLL], [60, DUR], [53, DUR], [53, DUR]], skala: [0, 2, 4, 7, 9], mel: "triangle", bass: "triangle", dichte: 0.6 },
    marsch:     { bpm: 108, swing: 0,   akkorde: [[55, DUR], [60, DUR], [62, DUR], [55, DUR]], skala: [0, 2, 4, 7, 9], mel: "square", bass: "triangle", dichte: 0.5, leise: 0.35 },
    romantisch: { bpm: 72, swing: 0.08, akkorde: [[62, DUR], [66, MOLL], [55, DUR], [57, DUR]], skala: [0, 2, 4, 7, 9, 12], mel: "sine", bass: "sine", dichte: 0.4, glocke: true },
    fest:       { bpm: 128, swing: 0.12, akkorde: [[60, DUR], [65, DUR], [67, DUR], [60, DUR]], skala: [0, 2, 4, 7, 9, 12], mel: "triangle", bass: "triangle", dichte: 0.65 }
  };

  /* a fixed little random so each style always plays the same tune */
  function zufall(n) { var v = Math.sin(n * 91.17 + 7.3) * 43758.5453; return v - Math.floor(v); }

  function plane() {
    var s = STILE[stil]; if (!s || !ctx) return;
    var achtel = 60 / s.bpm / 2;
    while (naechste < ctx.currentTime + 0.25) {
      var takt = Math.floor(schritt / 8), im = schritt % 8;
      var ak = s.akkorde[takt % s.akkorde.length], root = ak[0], typ = ak[1];
      var t = naechste + (im % 2 ? s.swing * achtel : 0);
      if (im === 0 || im === 4) ton(root - 24 + (im === 4 && s.pizz ? 7 : 0), t, s.pizz ? 0.25 : achtel * 3, s.bass, 0.55);
      if (im === 2 || im === 6) typ.forEach(function (iv) { ton(root + iv, t, achtel * 1.4, "sine", 0.12); });
      if (zufall(schritt * 3.1 + takt) < s.dichte) {
        var stufe = s.skala[Math.floor(zufall(schritt * 1.7) * s.skala.length)];
        var note = root + 12 + stufe;
        ton(note, t, s.glocke ? 1.1 : achtel * 1.6, s.mel, (s.leise || 1) * (s.glocke ? 0.22 : 0.26));
        if (s.glocke) ton(note + 12, t, 0.6, "sine", 0.06);
      }
      naechste += achtel; schritt++;
    }
  }

  function start(neu) {
    if (!audio()) return;
    if (ctx.state === "suspended") { try { ctx.resume(); } catch (e) {} }
    stopp();
    stil = neu; schritt = 0; naechste = ctx.currentTime + 0.1;
    musikBus.gain.cancelScheduledValues(ctx.currentTime);
    musikBus.gain.setValueAtTime(0.0001, ctx.currentTime);
    musikBus.gain.exponentialRampToValueAtTime(0.13, ctx.currentTime + 1.2);
    timer = setInterval(plane, 60);
  }
  function stopp() {
    if (timer) { clearInterval(timer); timer = null; }
    stil = null;
  }
  function pause(p) {
    if (!ctx) return;
    try { if (p) ctx.suspend(); else ctx.resume(); } catch (e) {}
  }

  /* ---------- short effects ---------- */
  function rauschen(zeit, dauer, freq, laut) {
    var n = Math.floor(ctx.sampleRate * dauer), buf = ctx.createBuffer(1, n, ctx.sampleRate), d = buf.getChannelData(0);
    for (var i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
    var q = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    q.buffer = buf; f.type = "bandpass"; f.frequency.value = freq; f.Q.value = 0.8; g.gain.value = laut;
    q.connect(f); f.connect(g); g.connect(master); q.start(zeit);
  }
  function effekt(name) {
    if (!an || !audio() || ctx.state !== "running") return;
    var t = ctx.currentTime;
    if (name === "plop") { ton(84, t, 0.09, "sine", 0.08, master); ton(91, t + 0.03, 0.08, "sine", 0.05, master); }
    else if (name === "zisch") rauschen(t, 0.9, 3000, 0.12);
    else if (name === "rums") { ton(40, t, 0.35, "sine", 0.5, master); rauschen(t, 0.2, 200, 0.2); }
    else if (name === "klatsch") { for (var i = 0; i < 26; i++) rauschen(t + Math.random() * 1.6, 0.06, 1800 + Math.random() * 1500, 0.1); }
    else if (name === "tusch") { [60, 64, 67, 72].forEach(function (m, i) { ton(m, t + i * 0.07, 0.8, "triangle", 0.12, master); }); }
    else if (name === "bling") { ton(96, t, 0.3, "sine", 0.08, master); ton(100, t + 0.08, 0.35, "sine", 0.06, master); }
    else if (name === "hatschi") { rauschen(t + 0.25, 0.3, 1200, 0.25); ton(70, t, 0.25, "triangle", 0.08, master); }
    else if (name === "spray") rauschen(t, 0.6, 5000, 0.1);
  }

  /* called straight from a tap or key press: Safari only lets sound start there */
  function wecken() {
    if (!audio()) return;
    if (ctx.state === "suspended") { try { ctx.resume(); } catch (e) {} }
    try { var o = ctx.createOscillator(), g = ctx.createGain(); g.gain.value = 0; o.connect(g); g.connect(ctx.destination); o.start(); o.stop(ctx.currentTime + 0.01); } catch (e) {}
  }

  window.KinoMusik = {
    wecken: wecken, start: start, stopp: stopp, pause: pause, effekt: effekt,
    an: function (v) {
      an = !!v;
      if (master && ctx) master.gain.setTargetAtTime(an ? 1 : 0, ctx.currentTime, 0.05);
    },
    istAn: function () { return an; }
  };
})();
