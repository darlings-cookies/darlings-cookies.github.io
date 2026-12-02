/* =====================================================================
   DARLINGS – «The Charming Churro – Born to Perform»: the music

   Turns a song (js/spiel-charming-churro-lieder.js) into
     – everything the band plays (events),
     – the melody notes, from which the notes to hit are made (chart),
     – the beats, for the beat lines and her dancing,
   and plays it with the Web Audio band (no sound files).
   Used by js/spiel-charming-churro.js as window.ChurroMusik.
   ===================================================================== */
(function () {
  "use strict";

  /* ---------- music theory in a nutshell ---------- */
  var SCALES = {
    major: [0, 2, 4, 5, 7, 9, 11], minor: [0, 2, 3, 5, 7, 8, 10], dorian: [0, 2, 3, 5, 7, 9, 10],
    mixo: [0, 2, 4, 5, 7, 9, 10], harm: [0, 2, 3, 5, 7, 8, 11]
  };
  var NOTE = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  function freq(midi) { return 440 * Math.pow(2, (midi - 69) / 12); }
  function degree(bar, token) {
    var n = parseInt(token, 10), sc = SCALES[bar.scale] || SCALES.major;
    var midi = bar.root + 12 * Math.floor((n - 1) / 7) + sc[(n - 1) % 7];
    if (token.indexOf("#") !== -1) midi += 1;
    if (token.indexOf("b") !== -1) midi -= 1;
    return midi;
  }
  function chordTones(name) {                 // semitones above C for a chord like "Bb", "Am", "G7", "Fmaj7"
    var root = NOTE[name[0]], rest = name.slice(1);
    if (rest[0] === "b") { root -= 1; rest = rest.slice(1); } else if (rest[0] === "#") { root += 1; rest = rest.slice(1); }
    var steps = rest === "m" ? [0, 3, 7] : rest === "7" ? [0, 4, 7, 10] : rest === "m7" ? [0, 3, 7, 10] :
      rest === "maj7" ? [0, 4, 7, 11] : rest === "dim" ? [0, 3, 6] : rest === "6" ? [0, 4, 7, 9] : [0, 4, 7];
    return steps.map(function (s) { return root + s; });
  }

  /* A song may be made of parts (a medley, an encore). Without parts it is one part: itself. */
  function partsOf(song) { return song.parts || [{ src: song, form: song.form, bpmAdd: 0 }]; }

  function params(src, sec, part) {
    var bpm = (sec.bpm || src.bpm) + (part.bpmAdd || 0), meter = src.meter || 4;
    return { feel: sec.feel || src.feel, bpm: bpm, spb: 60 / bpm, meter: meter,
      swing: sec.swing !== undefined ? sec.swing : (src.swing || 0), root: sec.root || src.root, scale: sec.scale || src.scale };
  }

  /* Turn a song into bars, beats, band events and melody notes. */
  function build(song) {
    if (song.built) return song.built;
    var parts = partsOf(song), bars = [], events = [], melody = [], beats = [];
    var t = 0, b0 = 0, si = 0;
    var p0 = parts[0], q0 = params(p0.src, p0.src.sections[p0.form[0]], p0);
    bars.push({ count: true, t0: 0, spb: q0.spb, beats: q0.meter, slots: q0.meter * 2, swing: 0, b0: 0, feel: q0.feel, title: p0.src.title, mark: "", root: q0.root, scale: q0.scale, chord: null });
    t = q0.meter * q0.spb; b0 = q0.meter;
    parts.forEach(function (p, pi) {
      p.form.forEach(function (name) {
        var sec = p.src.sections[name], q = params(p.src, sec, p);
        var mark = (sec.mark || "") + ((song.marks && song.marks[name]) || "");
        for (var i = 0; i < sec.chords.length; i++) {
          bars.push({ chord: sec.chords[i], mel: sec.mel[i], sec: si, name: name, idx: i, len: sec.chords.length, mark: mark, say: i === 0 ? (sec.say || "") : "",
            feel: q.feel, swing: q.swing, root: q.root, scale: q.scale, spb: q.spb, beats: q.meter, slots: q.meter * 2, t0: t, b0: b0,
            part: pi, title: p.src.title, src: p.src.id, brk: mark.indexOf("b") !== -1 });
          t += q.meter * q.spb; b0 += q.meter;
        }
        si++;
      });
    });
    var duration = t;
    bars.forEach(function (bar, b) { for (var k = 0; k < bar.beats; k++) beats.push({ t: bar.t0 + k * bar.spb, down: k === 0, bar: b }); });

    function at(b, slot) {
      while (b < bars.length && slot >= bars[b].slots) { slot -= bars[b].slots; b++; }
      if (b >= bars.length) { var lb = bars[bars.length - 1]; return duration + slot / 2 * lb.spb; }
      var bar = bars[b];
      return bar.t0 + (Math.floor(slot / 2) + (slot % 2 ? 0.5 + bar.swing : 0)) * bar.spb;
    }
    function ev(b, slot, kind, a, x, y, z) { events.push({ t: at(b, slot), kind: kind, a: a, b: x, c: y, d: z, f: bars[Math.min(b, bars.length - 1)].feel }); }

    bars.forEach(function (bar, b) {
      if (bar.count) { for (var s = 0; s < bar.slots; s += 2) ev(b, s, "click", s === 0 ? 1 : 0.7); return; }
      band(bar, b, bars, ev);
      var tok = bar.mel.split(" ");
      for (s = 0; s < bar.slots; s++) {
        if (tok[s] === "." || tok[s] === "-" || !tok[s]) continue;
        var len = 1;
        while (s + len < bar.slots && tok[s + len] === "-") len++;
        var t0 = at(b, s), t1 = at(b, s + len), midi = degree(bar, tok[s]);
        events.push({ t: t0, kind: "lead", a: freq(midi), b: Math.max(0.08, (t1 - t0) * 0.94), f: bar.feel });
        melody.push({ t: t0, end: t1, slots: len, beats: (t1 - t0) / bar.spb, midi: midi, bar: b, slot: s, sec: bar.sec, idx: bar.idx, len: bar.len, mark: bar.mark, nslots: bar.slots });
      }
    });
    events.sort(function (x, y) { return x.t - y.t; });
    song.built = { spb: bars.length > 1 ? bars[1].spb : q0.spb, bars: bars, events: events, melody: melody, beats: beats, duration: duration, at: at };
    return song.built;
  }

  /* Where in the music is time t? (a bar number and a running beat count) */
  function barAt(built, t) {
    var bars = built.bars, lo = 0, hi = bars.length - 1;
    if (t <= 0) return 0;
    while (lo < hi) { var mid = (lo + hi + 1) >> 1; if (bars[mid].t0 <= t) lo = mid; else hi = mid - 1; }
    return lo;
  }
  function beatAt(built, t) {
    if (t < 0) return t / built.bars[0].spb;
    var bar = built.bars[barAt(built, t)];
    return bar.b0 + (t - bar.t0) / bar.spb;
  }

  /* ---------- what the band plays in a bar ---------- */
  function band(bar, b, bars, ev) {
    var tones = chordTones(bar.chord), low = 36 + ((tones[0] + 12) % 12), mid = 60 + ((tones[0] + 12) % 12);
    if (mid > 67) mid -= 12;
    if (low > 43) low -= 12;
    var chord = tones.map(function (x) { return mid + (x - tones[0]); });
    var third = tones[1] - tones[0], fifth = tones[2] - tones[0], seventh = tones.length > 3 ? tones[3] - tones[0] : 10;
    var next = bars[b + 1] && bars[b + 1].chord ? chordTones(bars[b + 1].chord)[0] : tones[0];
    var beat = bar.spb, feel = bar.feel, s, last = b === bars.length - 1;
    var secLast = bar.idx === bar.len - 1, secFirst = bar.idx === 0;
    function bass(slot, semis, beats, inst) { ev(b, slot, "bass", freq(low + semis), beat * beats, inst); }
    function chords(slot, beats, inst, vol) { ev(b, slot, "chord", chord, beat * beats, vol || 1, inst); }

    if (bar.brk) {                                // a break: one hit, silence, a little pick-up at the end
      if (secFirst) { ev(b, 0, "kick", 1); ev(b, 0, "crash", 0.7); bass(0, 0, 0.6, "finger"); chords(0, 0.5, "brass", 1.2); }
      if (secLast) { ev(b, bar.slots - 2, "snare", 0.6); ev(b, bar.slots - 1, "snare", 0.8); }
      return;
    }

    if (feel === "swing") {                       // the four songs of the first version keep their sound
      for (s = 0; s < 8; s += 2) ev(b, s, "hat", 0.5);
      ev(b, 3, "hat", 0.35); ev(b, 7, "hat", 0.35);
      ev(b, 0, "kick", 0.8); ev(b, 4, "kick", 0.6); ev(b, 2, "snare", 0.5); ev(b, 6, "snare", 0.55);
      [0, third, 7, tones.length > 3 ? 10 : 9].forEach(function (step, n) { bass(n * 2, step, 0.9, "old"); });
      chords(2, 0.35, "old", 0.8); chords(6, 0.35, "old", 0.8);
    } else if (feel === "chacha") {
      for (s = 0; s < 8; s++) ev(b, s, "hat", s % 2 ? 0.25 : 0.4);
      for (s = 0; s < 8; s += 2) ev(b, s, "bell", 0.5);
      ev(b, 0, "kick", 0.9); ev(b, 4, "kick", 0.7); ev(b, 2, "snare", 0.35); ev(b, 6, "tom", 0.7); ev(b, 7, "tom", 0.6);
      bass(0, 0, 1.2, "old"); bass(3, 7, 0.9, "old"); bass(6, 12, 0.5, "old"); bass(7, 7, 0.5, "old");
      [1, 3, 4, 7].forEach(function (slot) { chords(slot, 0.3, "old", 0.8); });
    } else if (feel === "ballad") {
      for (s = 0; s < 8; s++) ev(b, s, "hat", s % 2 ? 0.14 : 0.22);
      ev(b, 0, "kick", 0.7); ev(b, 4, "snare", 0.3); ev(b, 5, "kick", 0.4);
      bass(0, 0, 1.9, "old"); bass(4, 7, 1.9, "old");
      [0, 1, 2, 3, 2, 1, 2, 1].forEach(function (n, slot) {
        var tone = n < chord.length ? chord[n] : chord[0] + 12;
        ev(b, slot, "pluck", freq(tone), beat * 0.9);
      });
    } else if (feel === "electro") {
      for (s = 0; s < 8; s += 2) ev(b, s, "kick", 1);
      ev(b, 2, "snare", 0.7); ev(b, 6, "snare", 0.75);
      for (s = 1; s < 8; s += 2) ev(b, s, "hat", 0.45);
      for (s = 1; s < 8; s += 2) bass(s, s === 3 || s === 7 ? 12 : 0, 0.4, "electro");
      bass(0, 0, 0.4, "electro");
      chords(1, 0.3, "electro", 1); chords(5, 0.3, "electro", 1);
      if (!last) chords(3, 0.2, "electro", 0.6);
    } else if (feel === "pop") {
      ev(b, 0, "kick", 0.9); ev(b, 4, "kick", 0.8); if (bar.idx % 2) ev(b, 5, "kick", 0.4);
      ev(b, 2, "snare", 0.55); ev(b, 6, "snare", 0.6);
      for (s = 0; s < 8; s++) ev(b, s, "hat", s % 2 ? 0.18 : 0.3);
      bass(0, 0, 1.4, "finger"); bass(3, 0, 0.45, "finger"); bass(4, 0, 0.9, "finger"); bass(6, fifth, 0.45, "finger"); bass(7, 0, 0.4, "finger");
      chords(0, 1.8, "piano", 0.9); chords(4, 1.8, "piano", 0.8);
      chords(0, 3.8, "pad", 0.45);
    } else if (feel === "disco") {
      for (s = 0; s < 8; s += 2) ev(b, s, "kick", 0.9);
      ev(b, 2, "clap", 0.6); ev(b, 6, "clap", 0.6);
      for (s = 1; s < 8; s += 2) ev(b, s, "ohat", 0.35);
      for (s = 0; s < 8; s++) bass(s, s % 2 ? 12 : 0, 0.45, "finger");
      chords(0, 3.8, "pad", 0.8);
      [3, 7].forEach(function (slot) { chords(slot, 0.25, "clav", 0.7); });
      if (secFirst) ev(b, 0, "crash", 0.5);
    } else if (feel === "funk") {
      ev(b, 0, "kick", 1); ev(b, 3, "kick", 0.6); ev(b, 5, "kick", 0.7);
      ev(b, 2, "snare", 0.7); ev(b, 6, "snare", 0.75); ev(b, 7, "snare", 0.18);
      for (s = 0; s < 8; s++) ev(b, s, "hat", s % 2 ? 0.2 : 0.38);
      [[0, 0, 0.45], [1, 12, 0.25], [3, 0, 0.4], [4, fifth, 0.3], [6, seventh, 0.3], [7, 12, 0.25]].forEach(function (x) { bass(x[0], x[1], x[2], "slap"); });
      [1, 3, 5].forEach(function (slot) { chords(slot, 0.22, "clav", 0.9); });
      if (secLast) chords(6, 0.5, "brass", 1.2);
    } else if (feel === "hiphop") {
      ev(b, 0, "sub", 1); ev(b, 3, "sub", 0.6); ev(b, 5, "sub", 0.8);
      ev(b, 2, "snare", 0.6); ev(b, 2, "clap", 0.4); ev(b, 6, "snare", 0.65); ev(b, 6, "clap", 0.45);
      for (s = 0; s < 8; s++) ev(b, s, "hat", s % 2 ? 0.15 : 0.28);
      bass(0, 0, 1.4, "sub"); bass(3, 0, 0.4, "sub"); bass(5, 0, 0.9, "sub");
      chords(0, 3.6, "epiano", 0.9);
    } else if (feel === "breakbeat") {
      ev(b, 0, "kick", 1); ev(b, 5, "kick", 0.8); if (bar.idx % 2) ev(b, 1, "kick", 0.5);
      ev(b, 2, "snare", 0.75); ev(b, 6, "snare", 0.8); ev(b, 3, "snare", 0.22); ev(b, 7, "snare", 0.2);
      for (s = 0; s < 8; s++) ev(b, s, "hat", s % 2 ? 0.2 : 0.35);
      ev(b, 7, "ohat", 0.3);
      [[0, 0, 0.4], [2, 0, 0.2], [3, 12, 0.2], [5, 0, 0.4], [7, fifth, 0.2]].forEach(function (x) { bass(x[0], x[1], x[2], "saw"); });
      chords(0, 3.8, "pad", 0.7);
      if (secFirst) ev(b, 0, "crash", 0.5);
    } else if (feel === "samba") {
      ev(b, 0, "surdo", 0.45); ev(b, 2, "surdo", 0.9); ev(b, 4, "surdo", 0.45); ev(b, 6, "surdo", 0.9);
      for (s = 0; s < 8; s++) ev(b, s, "shaker", s % 2 ? 0.25 : 0.4);
      [0, 2, 3, 5, 6].forEach(function (slot) { ev(b, slot, "rim", 0.45); });
      ev(b, 0, "agogo", 1); ev(b, 3, "agogo", 0.6); ev(b, 4, "agogo", 0.8); ev(b, 6, "agogo", 0.6);
      bass(0, 0, 0.7, "finger"); bass(3, fifth, 0.3, "finger"); bass(4, 0, 0.7, "finger"); bass(7, fifth, 0.3, "finger");
      [0, 2, 3, 5, 6].forEach(function (slot) { chords(slot, 0.35, "guitar", 0.8); });
      if (secLast) chords(7, 0.4, "brass", 1);
    } else if (feel === "jazz") {
      [[0, 0.45], [2, 0.45], [3, 0.3], [4, 0.45], [6, 0.45], [7, 0.3]].forEach(function (x) { ev(b, x[0], "ride", x[1]); });
      ev(b, 2, "hat", 0.25); ev(b, 6, "hat", 0.25); ev(b, 0, "kick", 0.25);
      walk(0);
      chords(0, 0.6, "piano", 0.8); chords(3, 0.4, "piano", 0.7);
    } else if (feel === "noir") {
      for (s = 0; s < 8; s += 2) ev(b, s, "brush", 0.3);
      ev(b, 6, "rim", 0.2); ev(b, 0, "kick", 0.25);
      bass(0, 0, 1.8, "upright"); bass(4, fifth, 1.6, "upright"); bass(7, (next - tones[0] + 13) % 12 - 1, 0.4, "upright");
      chords(0, 3.6, "epiano", 0.7);
    } else if (feel === "manouche") {
      [0, 2, 4, 6].forEach(function (slot) { chords(slot, 0.2, "guitar", slot === 2 || slot === 6 ? 1.1 : 0.7); });
      ev(b, 2, "brush", 0.25); ev(b, 6, "brush", 0.25);
      bass(0, 0, 0.9, "upright"); bass(4, fifth, 0.9, "upright");
    } else if (feel === "groove") {
      ev(b, 0, "kick", 0.9); ev(b, 3, "kick", 0.5); ev(b, 5, "kick", 0.4);
      ev(b, 4, "snare", 0.55); ev(b, 4, "clap", 0.35);
      for (s = 0; s < 8; s++) ev(b, s, "hat", s % 2 ? 0.12 : 0.2);
      bass(0, 0, 1.3, "sub"); bass(3, 0, 0.4, "sub"); bass(5, fifth, 0.8, "sub");
      chords(0, 3.6, "epiano", 0.9);
    } else if (feel === "tango") {
      if (bar.idx % 2 === 0) {
        [0, 2, 4, 6].forEach(function (slot) { bass(slot, 0, 0.35, "upright"); chords(slot, 0.22, "strings", slot ? 0.7 : 1.1); });
        ev(b, 0, "kick", 0.6);
      } else {
        bass(0, 0, 0.6, "upright"); bass(3, fifth, 0.3, "upright"); bass(4, 0, 0.5, "upright"); bass(6, fifth, 0.4, "upright");
        chords(0, 0.4, "strings", 1); chords(4, 0.4, "strings", 0.9);
        ev(b, 0, "kick", 0.5); ev(b, 3, "rim", 0.35); ev(b, 4, "kick", 0.4);
      }
      if (secLast) chords(6, 0.6, "strings", 1.3);
    } else if (feel === "march") {
      [[0, 0.5], [2, 0.6], [3, 0.3], [4, 0.5], [6, 0.6], [7, 0.3]].forEach(function (x) { ev(b, x[0], "snare", x[1]); });
      ev(b, 0, "kick", 0.9); ev(b, 4, "kick", 0.8);
      if (secFirst) ev(b, 0, "crash", 0.6);
      bass(0, 0, 0.8, "tuba"); bass(4, fifth, 0.8, "tuba");
      chords(2, 0.35, "brass", 0.9); chords(6, 0.35, "brass", 0.9);
    } else if (feel === "festival") {
      for (s = 0; s < 8; s += 2) ev(b, s, "kick", 1);
      ev(b, 2, "clap", 0.65); ev(b, 6, "clap", 0.65);
      for (s = 1; s < 8; s += 2) ev(b, s, "ohat", 0.35);
      for (s = 0; s < 8; s += 2) ev(b, s, "hat", 0.2);
      for (s = 1; s < 8; s += 2) bass(s, 0, 0.4, "saw");
      chords(0, 3.8, "pad", 0.7); chords(3, 0.25, "clav", 0.8); chords(7, 0.25, "clav", 0.8);
      if (secFirst) ev(b, 0, "crash", 0.5);
    } else if (feel === "anthem") {
      ev(b, 0, "kick", 1); ev(b, 4, "kick", 0.9); ev(b, 5, "kick", 0.4);
      ev(b, 2, "snare", 0.75); ev(b, 2, "clap", 0.5); ev(b, 6, "snare", 0.8); ev(b, 6, "clap", 0.55);
      for (s = 0; s < 8; s++) ev(b, s, "hat", s % 2 ? 0.18 : 0.3);
      if (secFirst) ev(b, 0, "crash", 0.7);
      if (secLast) { ev(b, 4, "tom", 0.6); ev(b, 5, "tom", 0.55); ev(b, 6, "tom", 0.6); ev(b, 7, "tom", 0.7); }
      for (s = 0; s < 8; s++) bass(s, 0, 0.42, "finger");
      chords(0, 3.8, "pad", 0.8); chords(0, 1.5, "piano", 0.8); chords(4, 1.5, "piano", 0.7);
    } else if (feel === "bossa") {
      (bar.idx % 2 ? [2, 4] : [0, 3, 6]).forEach(function (slot) { ev(b, slot, "rim", 0.4); });
      for (s = 0; s < 8; s++) ev(b, s, "shaker", s % 2 ? 0.15 : 0.25);
      ev(b, 0, "kick", 0.4); ev(b, 3, "kick", 0.3); ev(b, 4, "kick", 0.4); ev(b, 7, "kick", 0.3);
      bass(0, 0, 1.4, "upright"); bass(3, fifth, 0.5, "upright"); bass(4, 0, 1.4, "upright"); bass(7, fifth, 0.5, "upright");
      [0, 2, 3, 5, 6].forEach(function (slot) { chords(slot, 0.4, "guitar", 0.7); });
    } else if (feel === "waltz") {
      ev(b, 0, "kick", 0.45); ev(b, 2, "brush", 0.22); ev(b, 4, "brush", 0.22);
      bass(0, b % 2 ? fifth : 0, 0.9, "upright");
      chords(2, 0.6, "guitar", 0.8); chords(4, 0.6, "guitar", 0.8);
      chords(0, 2.8, "pad", 0.45);
    } else if (feel === "ballroom") {
      for (s = 0; s < 8; s += 2) ev(b, s, "brush", 0.25);
      ev(b, 0, "kick", 0.3); ev(b, 4, "kick", 0.3);
      bass(0, 0, 1.8, "upright"); bass(4, fifth, 1.4, "upright"); bass(7, (next - tones[0] + 13) % 12 - 1, 0.4, "upright");
      chords(0, 1.6, "piano", 0.7); chords(4, 1.6, "piano", 0.6); chords(0, 3.8, "strings", 0.5);
    } else if (feel === "blues" || feel === "boogie") {
      ev(b, 0, "kick", 0.8); ev(b, 4, "kick", 0.7); ev(b, 2, "snare", 0.55); ev(b, 6, "snare", 0.6);
      for (s = 0; s < 8; s++) ev(b, s, feel === "boogie" ? "ride" : "hat", s % 2 ? 0.2 : 0.32);
      [0, 4, 7, 9, 10, 9, 7, 4].forEach(function (step, slot) { bass(slot, step, 0.45, feel === "boogie" ? "boogie" : "finger"); });
      if (feel === "boogie") [1, 3, 5, 7].forEach(function (slot) { chords(slot, 0.25, "piano", 0.8); });
      else { chords(2, 0.35, "piano", 0.8); chords(6, 0.35, "piano", 0.8); chords(0, 3.6, "organ", 0.35); }
    } else {                                          // anything unknown: a simple beat
      ev(b, 0, "kick", 0.8); ev(b, 4, "kick", 0.7); ev(b, 2, "snare", 0.5); ev(b, 6, "snare", 0.5);
      bass(0, 0, 1.8, "finger"); chords(0, 3.6, "pad", 0.7);
    }

    function walk(startSlot) {                      // a walking bass: four quarter notes leading to the next chord
      var to = next - tones[0]; while (to < 0) to += 12; while (to > 11) to -= 12;
      var approach = to === 0 ? -1 : to - 1;
      [0, third, fifth, approach].forEach(function (step, n) { bass(startSlot + n * 2, step, 0.9, "upright"); });
    }
  }

  /* ---------- the notes to hit ----------
     Taken from the melody: higher tones sit further right, like on a keyboard.
     Easy: fewer notes, three lanes, no long notes. Hard: everything, plus chords and drum accents.
     opts.duett: two players, player 1 on lanes 1–2 and player 2 on lanes 3–4. */
  function makeChart(song, diff, opts) {
    opts = opts || {};
    var built = build(song), lanes = opts.duett ? 4 : diff === 0 && !song.probe ? 3 : 4, notes = [];
    var lane = 1, prev = null, lastT = -9, busy = [-9, -9, -9, -9], level = song.probe ? 1 : diff;
    var gap = level === 0 ? 0.5 : level === 1 ? 0.24 : 0.15, callLane = {};
    function free(want, t) {
      for (var n = 0; n < lanes; n++) { var l = (want + n) % lanes; if (busy[l] < t - 0.12) return l; }
      return want;
    }
    function add(t, l, end, props) {
      if (opts.duett && props.side !== undefined) {
        l = props.side * 2 + (l % 2);
        if (busy[l] >= t - 0.12) l = props.side * 2 + ((l + 1) % 2);
      } else l = free(l, t);
      busy[l] = end || t;
      var n = { t: t, lane: l, end: end || 0 };
      for (var k in props) if (props.hasOwnProperty(k) && k !== "side") n[k] = props[k];
      if (opts.duett) n.spieler = l < 2 ? 1 : 2;
      notes.push(n);
      return n;
    }
    function demoBar(m) {
      return (m.mark.indexOf("r") !== -1 && m.idx % 2 === 0) || (m.mark.indexOf("e") !== -1 && m.idx % 4 < 2);
    }
    built.melody.forEach(function (m) {
      if (prev !== null) {
        var d = m.midi - prev;
        if (d > 0) lane += d > 4 ? 2 : 1; else if (d < 0) lane -= d < -4 ? 2 : 1;
        if (lane > lanes - 1) lane = lanes - 2; if (lane < 0) lane = 1;
      }
      prev = m.midi;
      if (level === 0 && m.slot % 2) return;
      if (m.t - lastT < gap - 0.001) return;
      lastT = m.t;
      var mk = m.mark, demo = demoBar(m), echo = mk.indexOf("e") !== -1;
      var key = m.sec + ":" + (m.idx % 2) + ":" + Math.floor(m.idx / 4) + ":" + m.slot, want = lane;
      if (echo && !demo && callLane[key] !== undefined) want = callLane[key];
      var star = !demo && (mk.indexOf("s") !== -1 || (m.len >= 8 && m.idx >= m.len - 2));
      var frei = !demo && mk.indexOf("f") !== -1;
      var long = level > 0 && !frei && m.beats >= 1.45 && mk.indexOf("c") === -1;
      var end = long ? m.end - Math.min(0.2, built.bars[m.bar].spb * 0.3) : 0;
      var props = { star: star, phrase: star ? m.sec : -1, sec: m.sec, bar: m.bar };
      if (demo) props.demo = true;
      if (echo && !demo) props.mem = true;
      if (frei) props.free = true;
      if (!demo && mk.indexOf("g") !== -1) props.gold = true;
      if (!demo && mk.indexOf("p") !== -1) props.duo = true;
      if (!demo && mk.indexOf("u") !== -1) props.hidden = true;
      if (!demo && mk.indexOf("o") !== -1) props.solo = m.sec;
      if (!demo && !frei && mk.indexOf("w") !== -1) props.wrong = true;
      if (opts.duett) props.side = m.slot < m.nslots / 2 ? 0 : 1;
      if (echo && !demo && callLane[key] !== undefined && !opts.duett) busy[want] = -9;
      var n = add(m.t, want, end, props);
      if (echo && demo) callLane[m.sec + ":" + (m.idx % 2) + ":" + Math.floor(m.idx / 4) + ":" + m.slot] = n.lane;
      if (n.wrong) n.from = (lanes - 1 - n.lane) === n.lane ? (n.lane + 1) % lanes : lanes - 1 - n.lane;
      var chord = !frei && (mk.indexOf("c") !== -1 ||
        (level === 1 && !song.probe && m.slot === 0 && (echo ? m.idx % 2 === 0 : (m.idx === 0 || m.idx === 4))) ||
        (level === 2 && (m.slot === 0 || (star && !echo && m.slot === 4))));
      if (chord) {
        var p2 = {}; for (var k in props) if (props.hasOwnProperty(k)) p2[k] = props[k];
        if (opts.duett) p2.side = 1 - props.side;
        var want2 = (n.lane + 2) % lanes;
        if (echo && !demo && callLane[key + ":c"] !== undefined && !opts.duett) { want2 = callLane[key + ":c"]; busy[want2] = -9; }
        var c = add(m.t, want2, 0, p2);
        if (echo && demo) callLane[key + ":c"] = c.lane;
        if (c.wrong) c.from = (lanes - 1 - c.lane) === c.lane ? (c.lane + 1) % lanes : lanes - 1 - c.lane;
      }
    });
    if (level === 2) {                          // drum accents on beats 2 and 4 where the melody rests
      built.bars.forEach(function (bar, b) {
        if (bar.count || bar.len < 8 || bar.slots !== 8 || bar.brk || /[ref]/.test(bar.mark)) return;
        [2, 6].forEach(function (slot) {
          var t = built.at(b, slot), near = false;
          notes.forEach(function (n) { if (Math.abs(n.t - t) < bar.spb * 0.45) near = true; });
          if (near) return;
          var want = (b + (slot === 2 ? 0 : 3)) % 4, lane2 = -1;
          for (var q = 0; q < 4 && lane2 < 0; q++) {
            var l2 = (want + q) % 4, taken = notes.some(function (n) { return n.lane === l2 && n.t <= t + 0.12 && (n.end || n.t) >= t - 0.12; });
            if (!taken) lane2 = l2;
          }
          if (lane2 < 0) return;
          busy[lane2] = -9;
          add(t, lane2, 0, { star: false, phrase: -1, sec: bar.sec, bar: b,
            hidden: bar.mark.indexOf("u") !== -1 || undefined, solo: bar.mark.indexOf("o") !== -1 ? bar.sec : undefined, duo: bar.mark.indexOf("p") !== -1 || undefined });
        });
      });
    }
    notes.sort(function (x, y) { return x.t - y.t || x.lane - y.lane; });
    return notes;
  }

  /* ---------- the band (Web Audio) ---------- */
  var ac = null, out = null, bus = null, noise = null, primed = false;
  function unlockAudio() {
    try {
      if (!ac) {
        var Ctor = window.AudioContext || window.webkitAudioContext;
        if (!Ctor) return;
        ac = new Ctor();
        out = ac.createDynamicsCompressor();
        out.connect(ac.destination);
        var len = Math.floor(ac.sampleRate * 1.2), data;
        noise = ac.createBuffer(1, len, ac.sampleRate); data = noise.getChannelData(0);
        for (var i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
        newBus();
      }
      if (ac.state !== "running" && ac.resume) ac.resume();
      if (!primed) {                              // a silent sound: some browsers only wake up once something has played
        primed = true;
        var src = ac.createBufferSource(); src.buffer = ac.createBuffer(1, 1, ac.sampleRate); src.connect(ac.destination); src.start(0);
      }
    } catch (err) { if (!ac || !out) ac = null; }
  }
  /* All music goes through one volume knob. A new one silences whatever was still queued. */
  function newBus() {
    if (!ac) return;
    try {
      if (bus) { bus.gain.setTargetAtTime(0, ac.currentTime, 0.02); var old = bus; window.setTimeout(function () { try { old.disconnect(); } catch (err) {} }, 300); }
      bus = ac.createGain(); bus.gain.value = 0.55; bus.connect(out);
    } catch (err) {}
  }
  function fadeOut(seconds) {
    if (!ac || !bus) return;
    try { bus.gain.setTargetAtTime(0, ac.currentTime, seconds / 3); } catch (err) {}
  }
  /* the simple voice of the first version */
  function tone(f, at, dur, type, vol, lp, vib) {
    if (!(f > 0) || !(dur > 0) || !isFinite(at)) return;
    var osc = ac.createOscillator(), g = ac.createGain(), last = g;
    osc.type = type; osc.frequency.value = f;
    if (vib) {
      var lfo = ac.createOscillator(), depth = ac.createGain();
      lfo.frequency.value = 5.5; depth.gain.value = f * 0.006;
      lfo.connect(depth); depth.connect(osc.frequency); lfo.start(at + 0.12); lfo.stop(at + dur + 0.1);
    }
    g.gain.setValueAtTime(0.0001, at);
    g.gain.exponentialRampToValueAtTime(vol, at + 0.02);
    g.gain.setValueAtTime(vol, at + Math.max(0.03, dur * 0.6));
    g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
    osc.connect(g);
    if (lp) { var filter = ac.createBiquadFilter(); filter.type = "lowpass"; filter.frequency.value = lp; g.connect(filter); last = filter; }
    last.connect(bus);
    osc.start(at); osc.stop(at + dur + 0.05);
  }
  /* A richer voice: several partials, an envelope (attack, decay, sustain, release), a filter that can open. */
  var INST = {
    piano: { h: [[1, 1, "triangle"], [2, 0.35, "sine"], [3, 0.1, "sine"]], a: 0.004, d: 0.7, s: 0.22, r: 0.25 },
    epiano: { h: [[1, 1, "sine"], [2, 0.22, "sine"], [4, 0.07, "sine"]], a: 0.004, d: 1.2, s: 0.4, r: 0.3, trem: 4.5 },
    pad: { h: [[1, 1, "sawtooth"], [1.006, 0.8, "sawtooth"]], a: 0.25, d: 0.3, s: 0.8, r: 0.45, lp: 1400 },
    strings: { h: [[1, 1, "sawtooth"], [1.004, 0.7, "sawtooth"]], a: 0.03, d: 0.15, s: 0.7, r: 0.12, lp: 2400 },
    brass: { h: [[1, 1, "sawtooth"], [1.004, 0.6, "sawtooth"]], a: 0.03, d: 0.15, s: 0.75, r: 0.1, lp: 1300, env: 2.4 },
    clav: { h: [[1, 1, "square"], [2, 0.3, "square"]], a: 0.003, d: 0.16, s: 0.05, r: 0.04, lp: 2600 },
    guitar: { h: [[1, 1, "triangle"], [2, 0.45, "triangle"], [3, 0.15, "sine"]], a: 0.003, d: 0.45, s: 0.12, r: 0.1, lp: 2400 },
    organ: { h: [[1, 1, "sine"], [2, 0.5, "sine"], [3, 0.3, "sine"]], a: 0.02, d: 0.1, s: 0.9, r: 0.08 },
    upright: { h: [[1, 1, "triangle"], [2, 0.25, "sine"]], a: 0.006, d: 0.4, s: 0.35, r: 0.08, lp: 900 },
    slap: { h: [[1, 1, "square"], [2, 0.3, "sawtooth"]], a: 0.003, d: 0.18, s: 0.4, r: 0.05, lp: 650, env: 3 },
    sub: { h: [[1, 1, "sine"], [2, 0.08, "sine"]], a: 0.01, d: 0.3, s: 0.85, r: 0.08 },
    finger: { h: [[1, 1, "triangle"], [1, 0.35, "square"]], a: 0.005, d: 0.25, s: 0.6, r: 0.06, lp: 620 },
    saw: { h: [[1, 1, "sawtooth"]], a: 0.005, d: 0.2, s: 0.6, r: 0.05, lp: 520, env: 2 },
    tuba: { h: [[1, 1, "square"], [2, 0.2, "sine"]], a: 0.03, d: 0.2, s: 0.8, r: 0.08, lp: 420 },
    boogie: { h: [[1, 1, "triangle"], [2, 0.4, "sine"], [3, 0.12, "sine"]], a: 0.004, d: 0.5, s: 0.3, r: 0.1 },
    mute: { h: [[1, 1, "square"], [2, 0.2, "sawtooth"]], a: 0.03, d: 0.2, s: 0.75, r: 0.1, lp: 1150, vib: true },
    trumpet: { h: [[1, 1, "sawtooth"], [1.003, 0.5, "sawtooth"]], a: 0.035, d: 0.15, s: 0.8, r: 0.1, lp: 2200, env: 1.6, vib: true },
    clarinet: { h: [[1, 1, "square"], [3, 0.25, "sine"]], a: 0.04, d: 0.2, s: 0.85, r: 0.1, lp: 1600, vib: true },
    violin: { h: [[1, 1, "sawtooth"], [1.003, 0.6, "sawtooth"]], a: 0.07, d: 0.2, s: 0.9, r: 0.12, lp: 2700, vib: true },
    bandoneon: { h: [[1, 1, "sawtooth"], [1.007, 0.8, "sawtooth"], [2, 0.2, "square"]], a: 0.03, d: 0.1, s: 0.85, r: 0.08, lp: 2000, vib: true },
    harp: { h: [[1, 1, "square"], [1.01, 0.5, "sawtooth"]], a: 0.04, d: 0.2, s: 0.8, r: 0.1, lp: 1700, vib: true },
    flute: { h: [[1, 1, "sine"], [2, 0.15, "sine"], [3, 0.05, "sine"]], a: 0.05, d: 0.2, s: 0.85, r: 0.12, vib: true },
    synth: { h: [[1, 1, "square"], [1.008, 0.6, "sawtooth"]], a: 0.01, d: 0.2, s: 0.7, r: 0.08, lp: 3000 },
    vibes: { h: [[1, 1, "sine"], [4, 0.15, "sine"]], a: 0.003, d: 1.1, s: 0.25, r: 0.3, trem: 5.5 },
    keys: { h: [[1, 1, "triangle"], [2, 0.2, "sine"]], a: 0.005, d: 0.35, s: 0.45, r: 0.12, lp: 1600 },
    lead: { h: [[1, 1, "sawtooth"], [1.006, 0.5, "square"]], a: 0.008, d: 0.2, s: 0.7, r: 0.08, lp: 2300 },
    glock: { h: [[1, 1, "sine"], [2.76, 0.4, "sine"], [5.4, 0.15, "sine"]], a: 0.002, d: 0.8, s: 0.0, r: 0.2 }
  };
  var LEAD = { pop: "synth", disco: "synth", funk: "trumpet", hiphop: "keys", breakbeat: "lead", samba: "flute", jazz: "mute", noir: "mute",
    manouche: "violin", groove: "vibes", tango: "bandoneon", march: "trumpet", festival: "synth", anthem: "trumpet", bossa: "flute",
    waltz: "violin", ballroom: "clarinet", blues: "harp", boogie: "boogie" };
  function voice(f, at, dur, vol, ins) {
    if (!(f > 0) || !(dur > 0) || !isFinite(at)) return;
    var g = ac.createGain(), end = at + dur, rel = ins.r || 0.08, peak = Math.max(0.0002, vol);
    var sus = Math.max(0.0002, peak * (ins.s === undefined ? 0.7 : ins.s));
    g.gain.setValueAtTime(0.0001, at);
    g.gain.exponentialRampToValueAtTime(peak, at + ins.a);
    g.gain.exponentialRampToValueAtTime(sus, Math.min(end, at + ins.a + (ins.d || 0.2)) + 0.001);
    g.gain.setValueAtTime(sus, end);
    g.gain.exponentialRampToValueAtTime(0.0001, end + rel);
    var last = g;
    if (ins.lp) {
      var filter = ac.createBiquadFilter(); filter.type = "lowpass";
      filter.frequency.setValueAtTime(ins.lp * (ins.env || 1), at);
      if (ins.env) filter.frequency.exponentialRampToValueAtTime(ins.lp, at + 0.18);
      g.connect(filter); last = filter;
    }
    if (ins.trem) {
      var tg = ac.createGain(), lfo2 = ac.createOscillator(), dep = ac.createGain();
      tg.gain.value = 0.85; lfo2.frequency.value = ins.trem; dep.gain.value = 0.15;
      lfo2.connect(dep); dep.connect(tg.gain); lfo2.start(at); lfo2.stop(end + rel + 0.05);
      last.connect(tg); last = tg;
    }
    last.connect(bus);
    ins.h.forEach(function (p) {
      var osc = ac.createOscillator(), pg = ac.createGain();
      osc.type = p[2]; osc.frequency.value = f * p[0]; pg.gain.value = p[1];
      if (ins.vib && dur > 0.35) {
        var lfo = ac.createOscillator(), depth = ac.createGain();
        lfo.frequency.value = 5.3; depth.gain.value = f * p[0] * 0.006;
        lfo.connect(depth); depth.connect(osc.frequency); lfo.start(at + 0.15); lfo.stop(end + rel + 0.05);
      }
      osc.connect(pg); pg.connect(g); osc.start(at); osc.stop(end + rel + 0.05);
    });
  }
  function hiss(at, dur, vol, type, f, q) {
    var src = ac.createBufferSource(), g = ac.createGain(), filter = ac.createBiquadFilter();
    src.buffer = noise; filter.type = type; filter.frequency.value = f; if (q) filter.Q.value = q;
    g.gain.setValueAtTime(Math.max(0.0002, vol), at); g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
    src.connect(filter); filter.connect(g); g.connect(bus);
    src.start(at, Math.random() * 0.5); src.stop(at + dur + 0.02);
  }
  function drum(f0, f1, at, dur, vol) {
    var osc = ac.createOscillator(), g = ac.createGain();
    osc.frequency.setValueAtTime(f0, at); osc.frequency.exponentialRampToValueAtTime(f1, at + dur * 0.6);
    g.gain.setValueAtTime(vol, at); g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
    osc.connect(g); g.connect(bus); osc.start(at); osc.stop(at + dur + 0.02);
  }
  function playEvent(e, at) {
    var k = e.kind, feel = e.f, v = e.a;
    if (k === "kick") drum(150, 45, at, 0.22, 0.9 * v);
    else if (k === "sub") { drum(110, 38, at, 0.5, 0.95 * v); hiss(at, 0.02, 0.15 * v, "lowpass", 1500); }
    else if (k === "snare") { hiss(at, feel === "swing" ? 0.12 : 0.16, 0.4 * v, "bandpass", 1900); drum(190, 120, at, 0.08, 0.25 * v); }
    else if (k === "hat") hiss(at, 0.05, 0.22 * v, "highpass", 7000);
    else if (k === "ohat") hiss(at, 0.22, 0.18 * v, "highpass", 6500);
    else if (k === "ride") { hiss(at, 0.3, 0.12 * v, "highpass", 5200); tone(4800, at, 0.12, "sine", 0.01 * v); }
    else if (k === "brush") hiss(at, 0.22, 0.12 * v, "bandpass", 2600, 0.7);
    else if (k === "clap") { hiss(at, 0.03, 0.3 * v, "bandpass", 1200, 1.2); hiss(at + 0.012, 0.03, 0.28 * v, "bandpass", 1300, 1.2); hiss(at + 0.024, 0.14, 0.3 * v, "bandpass", 1100, 1); }
    else if (k === "rim") tone(1750, at, 0.035, "square", 0.05 * v, 3200);
    else if (k === "shaker") hiss(at, 0.06, 0.12 * v, "highpass", 6000);
    else if (k === "surdo") drum(95, 58, at, 0.42, 0.85 * v);
    else if (k === "agogo") { tone(v >= 0.8 ? 880 : 660, at, 0.12, "square", 0.035, 2600); }
    else if (k === "crash") hiss(at, 1.3, 0.16 * v, "highpass", 4200);
    else if (k === "click") { hiss(at, 0.03, 0.5 * v, "bandpass", 2600); drum(1200, 900, at, 0.04, 0.3 * v); }
    else if (k === "bell") { tone(830, at, 0.09, "square", 0.05 * v); tone(560, at, 0.09, "square", 0.04 * v); }
    else if (k === "tom") drum(260, 170, at, 0.16, 0.5 * v);
    else if (k === "bass") {
      var bi = e.c;
      if (bi === "old") tone(e.a, at, e.b, "triangle", 0.42);
      else if (bi === "electro") tone(e.a, at, e.b, "sawtooth", 0.28, 500);
      else voice(e.a, at, e.b, bi === "sub" ? 0.5 : bi === "boogie" ? 0.26 : bi === "tuba" ? 0.32 : 0.36, INST[bi] || INST.finger);
    }
    else if (k === "chord") {
      var ci = e.d;
      if (ci === "old") e.a.forEach(function (m) { tone(freq(m), at, e.b, "triangle", 0.07 * e.c); });
      else if (ci === "electro") e.a.forEach(function (m) { tone(freq(m), at, e.b, "sawtooth", 0.07 * e.c, 2400); });
      else {
        var cv = ci === "pad" ? 0.035 : ci === "strings" ? 0.04 : ci === "brass" ? 0.05 : ci === "organ" ? 0.03 : 0.055;
        e.a.forEach(function (m) { voice(freq(m), at, e.b, cv * e.c, INST[ci] || INST.piano); });
      }
    }
    else if (k === "pluck") { tone(e.a, at, e.b, "triangle", 0.09); tone(e.a * 2, at, e.b * 0.5, "sine", 0.03); }
    else if (k === "glock") voice(e.a, at, 0.5, 0.06, INST.glock);
    else if (k === "lead") {
      if (feel === "swing") tone(e.a, at, e.b, "square", 0.11, 1700, e.b > 0.4);
      else if (feel === "chacha") tone(e.a, at, e.b, "sawtooth", 0.13, 2300, e.b > 0.4);
      else if (feel === "ballad") { tone(e.a, at, e.b, "triangle", 0.2, 0, true); tone(e.a * 2, at, e.b, "sine", 0.05, 0, true); }
      else if (feel === "electro") { tone(e.a, at, e.b, "sawtooth", 0.1, 3000); tone(e.a * 1.006, at, e.b, "square", 0.05, 2600); }
      else {
        var li = INST[LEAD[feel]] || INST.synth, lv = LEAD[feel] === "flute" || LEAD[feel] === "vibes" ? 0.2 : LEAD[feel] === "mute" ? 0.16 : 0.13;
        voice(e.a, at, e.b, lv, li);
        if (feel === "march" || feel === "anthem") voice(e.a * 2, at, Math.min(e.b, 0.4), 0.04, INST.glock);
      }
    }
  }
  /* tiny sounds for buttons, Spotlight and bonuses */
  function blip(kind) {
    if (!ac || ac.state !== "running") return;
    try {
      var t = ac.currentTime + 0.01;
      if (kind === "spot") [523.25, 659.25, 783.99, 1046.5].forEach(function (f, i) { tone(f, t + i * 0.06, 0.25, "triangle", 0.14); });
      else if (kind === "bonus") [783.99, 1046.5, 1318.5].forEach(function (f, i) { voice(f, t + i * 0.07, 0.2, 0.08, INST.glock); });
      else if (kind === "jubel") { hiss(t, 1.2, 0.08, "bandpass", 1400, 0.4); hiss(t + 0.1, 1.0, 0.06, "bandpass", 2400, 0.5); }
      else tone(880, t, 0.08, "triangle", 0.08);
    } catch (err) {}
  }

  window.ChurroMusik = {
    build: build, makeChart: makeChart, barAt: barAt, beatAt: beatAt, chordTones: chordTones, freq: freq, partsOf: partsOf,
    unlockAudio: unlockAudio, newBus: newBus, fadeOut: fadeOut, playEvent: playEvent, blip: blip,
    ctx: function () { return ac; }
  };
})();
