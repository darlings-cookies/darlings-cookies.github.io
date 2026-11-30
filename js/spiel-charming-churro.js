/* =====================================================================
   DARLINGS – mini game «The Charming Churro – Bühne frei!»

   A rhythm game. Notes run down a four-lane highway towards the hit
   line; press the lane's number key (1 2 3 4, or tap the lane) exactly when
   a note arrives. Long notes are held, two notes at once are pressed
   together, star notes fill the Spotlight meter (space bar).

   Everything is made here, no sound files: each song is written down
   as a little composition (chords and melody), the browser plays it
   with drums, bass, chords and melody, and the notes to hit are taken
   from that same melody. So the notes always fit the music.

   Keys: 1 2 3 4 for the lanes, space bar for the Spotlight, arrows and
   space bar in the menus. Nothing else. On a phone or tablet the stage
   fills the screen and glass buttons with the same names lie on top
   (js/spiel-tasten.js).

   Things you can safely change are at the top: lanes, difficulties,
   scoring and the songs.

   For trying things out, add to the address:
     ?song=2&stufe=1   start song 2 (0 to 3, or "probe") on difficulty 1 (0 to 2) straight away
     ?auto=1           the game plays itself perfectly (?auto=2: but leaves the Spotlight to you)
     ?ab=40            start 40 seconds into the song
     ?tasten=1         show the touch buttons on a computer
   ===================================================================== */
(function () {
  "use strict";

  /* The four lanes: colour, symbol (so colour is never the only hint) and its number key. */
  var LANES = [
    { name: "Grün", hex: "#3FA64B", sym: "circle", key: "1" },
    { name: "Rot", hex: "#E53B2E", sym: "diamond", key: "2" },
    { name: "Gelb", hex: "#F7C52B", sym: "triangle", key: "3" },
    { name: "Blau", hex: "#2F6FDE", sym: "square", key: "4" }
  ];

  /* approach = seconds a note is on its way; win = timing windows in seconds for PERFEKT, SUPER, GUT. */
  var DIFFS = [
    { name: "Erster Auftritt", tag: "leicht", approach: 2.5, win: [0.075, 0.13, 0.2] },
    { name: "Bühnenstar", tag: "mittel", approach: 1.9, win: [0.055, 0.1, 0.16] },
    { name: "Queen of the Stage", tag: "schwer", approach: 1.5, win: [0.045, 0.085, 0.135] }
  ];
  var POINTS = [100, 75, 50];                 // PERFEKT, SUPER, GUT
  var HOLD_POINTS = 40;                       // per beat of a long note that is held
  var SPOT_SECONDS = 8;                       // how long Spotlight Mode lasts
  function multiplier(combo) { return combo >= 30 ? 4 : combo >= 20 ? 3 : combo >= 10 ? 2 : 1; }

  /* ---------- the songs ----------
     Every bar has 8 places (eighth notes). In a melody bar a number is a step of the
     scale (1 = key note, 8 = one octave up, "7#" = raised), "-" holds the note on,
     "." is a rest. "swing" pushes every second eighth note back for a swing feel. */
  var SONGS = [
    { id: "swing", title: "Cinnamon Swing", style: "Fröhlicher Swing", level: "leicht", bpm: 100, swing: 0.16, root: 60, scale: "major", feel: "swing", theme: 0,
      form: ["A", "B", "A2"],
      sections: {
        A: { chords: ["C", "C", "F", "C", "Dm", "G7", "C", "G7"],
             mel: ["5 . 6 . 5 . 3 .", "1 . 3 . 5 - - .", "6 . 8 . 6 . 4 .", "5 - - . 3 - . .", "4 . 4 5 6 . 4 .", "5 . 5 6 7 . 5 .", "8 - - . 5 . 3 .", "2 - - . . . 5 ."] },
        B: { chords: ["F", "F", "C", "C", "D7", "D7", "G7", "G7"],
             mel: ["6 . 6 . 8 . 6 .", "4 - - . . 4 5 6", "5 . 5 . 8 . 5 .", "3 - - . . 3 4 5", "6 . 6 . 9 . 6 .", "9 - . 8 6 - . .", "7 . 7 . 9 . 7 .", "5 - - - . 5 6 7"] },
        A2: { chords: ["C", "C", "F", "C", "Dm", "G7", "C", "C"],
              mel: ["5 . 6 . 5 . 3 .", "1 . 3 . 5 - - .", "6 . 8 . 6 . 4 .", "5 - - . 3 - . .", "4 . 4 5 6 . 4 .", "5 . 5 6 7 . 5 .", "8 . 5 . 3 . 5 .", "8 - - - - . . ."] }
      } },
    { id: "chacha", title: "Churro Cha-Cha", style: "Verspielter Cha-Cha-Cha", level: "mittel", bpm: 120, swing: 0, root: 57, scale: "minor", feel: "chacha", theme: 1,
      form: ["A", "A", "B", "A", "O"],
      sections: {
        A: { chords: ["Am", "Dm", "G7", "C", "Am", "Dm", "E7", "Am"],
             mel: ["1 . 3 . 5 . 5 5", "4 . . 4 6 . 6 6", "5 . . 5 7 . 7 7", "10 . 7 . 5 - . .", "1 . 3 . 5 . 5 5", "6 . . 6 4 . 4 4", "5 . 7# . 9 . 7# .", "8 - - - . . . ."] },
        B: { chords: ["F", "G", "C", "Am", "F", "G", "E7", "E7"],
             mel: ["6 . 8 . 10 . 8 .", "7 . 9 . 11 . 9 .", "10 - . 7 5 . 7 .", "8 - - . 5 . 3 .", "6 . 6 8 10 . 8 .", "7 . 7 9 11 . 9 .", "12 - - . 11 . 9 .", "7# - - - . 5 5 5"] },
        O: { chords: ["Am", "E7", "Am"], mel: ["8 . . . 5 . . .", "7# . 7# 7# 9 . . .", "8 - - - - - - ."] }
      } },
    { id: "serenade", title: "Sweetheart Serenade", style: "Romantische Serenade", level: "mittel", bpm: 110, swing: 0, root: 65, scale: "major", feel: "ballad", theme: 0,
      form: ["A", "A", "B", "A", "O"],
      sections: {
        A: { chords: ["F", "Dm", "Bb", "C7", "F", "Dm", "Gm", "C7"],
             mel: ["3 - - - 5 - 8 -", "6 - - - 8 - 6 -", "4 - - - 6 - 8 -", "7 - - - - . 5 -", "3 - - - 5 - 8 -", "10 - - - 8 - 6 -", "9 - 8 - 6 - 4 -", "5 - - - - - . ."] },
        B: { chords: ["Bb", "C", "Am", "Dm", "Bb", "C", "F", "C7"],
             mel: ["8 - 6 - 4 - 6 -", "9 - 7 - 5 - 7 -", "10 - 7 - 5 - 3 -", "6 - - - 3 - 6 -", "8 - 6 - 4 - 6 -", "9 - 7 - 9 - 11 -", "10 - - - 8 - - -", "9 - - - - - . ."] },
        O: { chords: ["F"], mel: ["8 - - - - - - ."] }
      } },
    { id: "queen", title: "Queen of the Stage", style: "Elektro-Swing mit Schwung", level: "schwer", bpm: 145, swing: 0.14, root: 62, scale: "minor", feel: "electro", theme: 2,
      form: ["A", "A", "B", "A", "C", "A", "O"],
      sections: {
        A: { chords: ["Dm", "Dm", "Gm", "A7", "Dm", "Bb", "A7", "Dm"],
             mel: ["1 . 3 5 . 5 3 .", "8 . 7 5 . 3 1 .", "4 . 6 8 . 8 6 .", "5 . 7# 9 . 7# 5 .", "1 3 5 8 . 8 5 .", "6 . 8 10 . 8 6 .", "9 . 7# 5 . 7# 9 .", "8 - - . 5 . 8 ."] },
        B: { chords: ["F", "C", "Dm", "A7", "F", "C", "A7", "A7"],
             mel: ["3 . 5 . 7 5 . 10", "7 . 9 . 11 9 . 7", "8 . 10 . 12 10 . 8", "9 - . 7# 5 - . .", "3 5 7 10 . 10 7 .", "7 9 11 9 . 7 5 .", "5 . 7# . 9 . 12 .", "12 - - - 11 . 9 ."] },
        C: { chords: ["Gm", "Dm", "A7", "Dm", "Gm", "Dm", "A7", "Dm"],
             mel: ["4 . . 4 6 . . 6", "8 . . 8 5 . . 5", "7# . 9 . 11 . 9 .", "8 - - - . . . .", "4 4 . 6 6 . 8 8", "5 5 . 8 8 . 10 10", "9 . 7# . 5 . 7# 9", "8 - - - . 5 8 ."] },
        O: { chords: ["Dm"], mel: ["8 . 8 . 8 - - ."] }
      } }
  ];

  /* The practice round: one new thing every four bars, with a line of help. */
  var PROBE = { id: "probe", probe: true, title: "Die Probe", style: "Zum Üben", level: "ganz leicht", bpm: 92, swing: 0, root: 60, scale: "major", feel: "ballad", theme: 0, spotFill: 1,
    form: ["T1", "T2", "T3", "T4"],
    sections: {
      T1: { chords: ["C", "F", "C", "G7"], mel: ["1 . . . 3 . . .", "4 . . . 6 . . .", "5 . . . 3 . . .", "2 . . . 5 . . ."],
            say: "Drück die Zahl der Bahn, wenn die Note auf der Linie ankommt." },
      T2: { chords: ["C", "F", "C", "G7"], mel: ["5 - - - - - . .", "6 - - - - - . .", "3 - - - - - . .", "2 - - - - - . ."],
            say: "Lange Note: Taste GEDRÜCKT HALTEN, bis der Schweif vorbei ist." },
      T3: { chords: ["C", "Am", "F", "G7"], mel: ["1 . . . 5 . . .", "3 . . . 6 . . .", "4 . . . 8 . . .", "5 . . . 2 . . ."], mark: "c",
            say: "Zwei Noten gleichzeitig: beide Tasten zusammen drücken." },
      T4: { chords: ["C", "F", "G7", "C"], mel: ["3 . 5 . 8 . 5 .", "4 . 6 . 8 . 6 .", "5 . . . 7 . . .", "8 - - - - - . ."], mark: "s",
            say: "Stern-Noten füllen das Rampenlicht. Ist es voll: LEERTASTE!" }
    } };

  var ACHIEVEMENTS = [
    { id: "erster", name: "Erster Auftritt", text: "Den ersten Song zu Ende gespielt." },
    { id: "takt", name: "Im richtigen Takt", text: "90 % der Noten getroffen." },
    { id: "star", name: "Bühnenstar", text: "30 Noten in Folge getroffen." },
    { id: "ovation", name: "Standing Ovation", text: "Fünf Sterne geholt." },
    { id: "makellos", name: "Makellos", text: "Einen Song ohne verpasste Note gespielt." },
    { id: "rampe", name: "Im Rampenlicht", text: "Das Rampenlicht eingeschaltet." }
  ];
  var STAR_LINES = ["", "Jeder grosse Auftritt beginnt mit Übung!", "Schon richtig gut im Takt!", "Das Publikum ist begeistert!", "Ein echter Bühnenstar!", "Was für ein Auftritt!"];

  function $(id) { return document.getElementById(id); }
  function query(name) { var m = new RegExp("[?&]" + name + "=([^&]+)").exec(window.location.search); return m ? m[1] : null; }
  var AUTO = query("auto") === "1" || query("auto") === "2";   // 2: plays the notes, but leaves the Spotlight to you
  var START_AT = Math.max(0, Number(query("ab")) || 0);

  /* ---------- what is remembered in this browser ---------- */
  var STORE = "darlings-churro-v1";
  var save = { best: {}, done: {}, ach: {}, keys: null, latency: 0 };
  try {
    var raw = JSON.parse(window.localStorage.getItem(STORE) || "null");
    if (raw && typeof raw === "object") {
      save.best = raw.best || {}; save.done = raw.done || {}; save.ach = raw.ach || {};
      if (isFinite(raw.latency)) save.latency = Math.max(-300, Math.min(300, Number(raw.latency)));
    }
  } catch (err) {}
  function store() { try { window.localStorage.setItem(STORE, JSON.stringify(save)); } catch (err) {} }
  function keyOf(lane) { return LANES[lane].key; }
  function keyLabel(k) { return k.toUpperCase(); }
  function unlocked(i) { return i === 0 || !!save.done[SONGS[i - 1].id]; }

  /* ---------- music theory in a nutshell ---------- */
  var SCALES = { major: [0, 2, 4, 5, 7, 9, 11], minor: [0, 2, 3, 5, 7, 8, 10] };
  var NOTE = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  function freq(midi) { return 440 * Math.pow(2, (midi - 69) / 12); }
  function degree(song, token) {
    var n = parseInt(token, 10), sc = SCALES[song.scale];
    var midi = song.root + 12 * Math.floor((n - 1) / 7) + sc[(n - 1) % 7];
    if (token.indexOf("#") !== -1) midi += 1;
    if (token.indexOf("b") !== -1) midi -= 1;
    return midi;
  }
  function chordTones(name) {                 // semitones above C for a chord like "Bb", "Am", "G7"
    var root = NOTE[name[0]], rest = name.slice(1);
    if (rest[0] === "b") { root -= 1; rest = rest.slice(1); } else if (rest[0] === "#") { root += 1; rest = rest.slice(1); }
    var steps = rest === "m" ? [0, 3, 7] : rest === "7" ? [0, 4, 7, 10] : rest === "m7" ? [0, 3, 7, 10] : [0, 4, 7];
    return steps.map(function (s) { return root + s; });
  }

  /* Turn a song into: everything the band plays (events) and the melody notes (for the chart). */
  function build(song) {
    if (song.built) return song.built;
    var spb = 60 / song.bpm, bars = [{ count: true }], events = [], melody = [], i;
    song.form.forEach(function (name, si) {
      var sec = song.sections[name];
      for (i = 0; i < sec.chords.length; i++) bars.push({ chord: sec.chords[i], mel: sec.mel[i], sec: si, idx: i, len: sec.chords.length, mark: sec.mark || "", say: sec.say || "" });
    });
    function at(bar, slot) {
      bar += Math.floor(slot / 8); slot %= 8;
      return (bar * 4 + Math.floor(slot / 2) + (slot % 2 ? 0.5 + song.swing : 0)) * spb;
    }
    function ev(bar, slot, kind, a, b, c) { events.push({ t: at(bar, slot), kind: kind, a: a, b: b, c: c }); }

    bars.forEach(function (bar, b) {
      var s;
      if (bar.count) { for (s = 0; s < 8; s += 2) ev(b, s, "click", s === 0 ? 1 : 0.7); return; }
      var tones = chordTones(bar.chord), low = 36 + ((tones[0] + 12) % 12), mid = 60 + ((tones[0] + 12) % 12);
      if (mid > 67) mid -= 12;
      var chord = tones.map(function (x) { return mid + (x - tones[0]); });
      var last = b === bars.length - 1, feel = song.feel;
      // drums
      if (feel === "swing") {
        for (s = 0; s < 8; s += 2) ev(b, s, "hat", 0.5);
        ev(b, 3, "hat", 0.35); ev(b, 7, "hat", 0.35);
        ev(b, 0, "kick", 0.8); ev(b, 4, "kick", 0.6); ev(b, 2, "snare", 0.5); ev(b, 6, "snare", 0.55);
      } else if (feel === "chacha") {
        for (s = 0; s < 8; s++) ev(b, s, "hat", s % 2 ? 0.25 : 0.4);
        for (s = 0; s < 8; s += 2) ev(b, s, "bell", 0.5);
        ev(b, 0, "kick", 0.9); ev(b, 4, "kick", 0.7); ev(b, 2, "snare", 0.35); ev(b, 6, "tom", 0.7); ev(b, 7, "tom", 0.6);
      } else if (feel === "ballad") {
        for (s = 0; s < 8; s++) ev(b, s, "hat", s % 2 ? 0.14 : 0.22);
        ev(b, 0, "kick", 0.7); ev(b, 4, "snare", 0.3); ev(b, 5, "kick", 0.4);
      } else {
        for (s = 0; s < 8; s += 2) ev(b, s, "kick", 1);
        ev(b, 2, "snare", 0.7); ev(b, 6, "snare", 0.75);
        for (s = 1; s < 8; s += 2) ev(b, s, "hat", 0.45);
      }
      // bass and chords
      var beat = spb, dur;
      if (feel === "swing") {
        [0, tones[1] - tones[0], 7, tones.length > 3 ? 10 : 9].forEach(function (step, n) { ev(b, n * 2, "bass", freq(low + step), beat * 0.9); });   // walking bass
        ev(b, 2, "chord", chord, beat * 0.35, 0.8); ev(b, 6, "chord", chord, beat * 0.35, 0.8);
      } else if (feel === "chacha") {
        ev(b, 0, "bass", freq(low), beat * 1.2); ev(b, 3, "bass", freq(low + 7), beat * 0.9); ev(b, 6, "bass", freq(low + 12), beat * 0.5); ev(b, 7, "bass", freq(low + 7), beat * 0.5);
        [1, 3, 4, 7].forEach(function (slot) { ev(b, slot, "chord", chord, beat * 0.3, 0.8); });
      } else if (feel === "ballad") {
        ev(b, 0, "bass", freq(low), beat * 1.9); ev(b, 4, "bass", freq(low + 7), beat * 1.9);
        [0, 1, 2, 3, 2, 1, 2, 1].forEach(function (n, slot) {
          var tone = n < chord.length ? chord[n] : chord[0] + 12;
          ev(b, slot, "pluck", freq(tone), beat * 0.9);
        });
      } else {
        for (s = 1; s < 8; s += 2) ev(b, s, "bass", freq(low + (s === 3 || s === 7 ? 12 : 0)), beat * 0.4);
        ev(b, 0, "bass", freq(low), beat * 0.4);
        ev(b, 1, "chord", chord, beat * 0.3, 1); ev(b, 5, "chord", chord, beat * 0.3, 1);
        if (!last) ev(b, 3, "chord", chord, beat * 0.2, 0.6);
      }
      // melody
      var tok = bar.mel.split(" ");
      for (s = 0; s < 8; s++) {
        if (tok[s] === "." || tok[s] === "-" || !tok[s]) continue;
        var len = 1;
        while (s + len < 8 && tok[s + len] === "-") len++;
        var t0 = at(b, s), t1 = at(b, s + len), midi = degree(song, tok[s]);
        dur = Math.max(0.08, (t1 - t0) * 0.94);
        events.push({ t: t0, kind: "lead", a: freq(midi), b: dur });
        melody.push({ t: t0, end: t1, slots: len, beats: (t1 - t0) / spb, midi: midi, bar: b, slot: s, sec: bar.sec, idx: bar.idx, len: bar.len, mark: bar.mark });
      }
    });
    events.sort(function (x, y) { return x.t - y.t; });
    song.built = { spb: spb, bars: bars, events: events, melody: melody, duration: bars.length * 4 * spb, at: at };
    return song.built;
  }

  /* The notes to hit, taken from the melody. Higher tones sit further right, like on a keyboard.
     Easy: fewer notes, three lanes, no long notes. Hard: everything, plus chords and drum accents. */
  function makeChart(song, diff) {
    var built = build(song), lanes = diff === 0 && !song.probe ? 3 : 4, notes = [];
    var lane = 1, prev = null, lastT = -9, busy = [-9, -9, -9, -9], level = song.probe ? 1 : diff;
    var gap = level === 0 ? 0.5 : level === 1 ? 0.24 : 0.15;
    function free(want, t) {                    // a lane that is not busy with a long note right now
      for (var n = 0; n < lanes; n++) { var l = (want + n) % lanes; if (busy[l] < t - 0.12) return l; }
      return want;
    }
    function add(t, l, end, star, phrase) {
      l = free(l, t);
      busy[l] = end || t;
      notes.push({ t: t, lane: l, end: end || 0, star: star, phrase: phrase });
      return l;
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
      var star = m.mark.indexOf("s") !== -1 || (m.len === 8 && m.idx >= 6);
      var phrase = star ? m.sec : -1;
      var long = level > 0 && m.beats >= 1.45 && m.mark.indexOf("c") === -1;
      var end = long ? m.end - Math.min(0.2, built.spb * 0.3) : 0;
      var l = add(m.t, lane, end, star, phrase);
      var chord = m.mark.indexOf("c") !== -1 ||
        (level === 1 && !song.probe && m.slot === 0 && (m.idx === 0 || m.idx === 4)) ||
        (level === 2 && (m.slot === 0 || (star && m.slot === 4)));
      if (chord) add(m.t, (l + 2) % lanes, 0, star, phrase);
    });
    if (level === 2) {                          // drum accents on beats 2 and 4 where the melody rests
      built.bars.forEach(function (bar, b) {
        if (bar.count || bar.len !== 8) return;
        [2, 6].forEach(function (slot) {
          var t = built.at(b, slot), near = false;
          notes.forEach(function (n) { if (Math.abs(n.t - t) < built.spb * 0.45) near = true; });
          if (!near) add(t, (b + (slot === 2 ? 0 : 3)) % 4, 0, false, -1);
        });
      });
    }
    notes.sort(function (x, y) { return x.t - y.t || x.lane - y.lane; });
    return notes;
  }

  /* ---------- the band (Web Audio) ---------- */
  var ac = null, out = null, bus = null, noise = null;
  function unlockAudio() {
    try {
      if (!ac) {
        var Ctor = window.AudioContext || window.webkitAudioContext;
        if (!Ctor) return;
        ac = new Ctor();
        out = ac.createDynamicsCompressor();
        out.connect(ac.destination);
        var len = Math.floor(ac.sampleRate * 0.6), data;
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
  var primed = false;
  /* Wake the sound with the very first click, tap or key press on the page, long before a song starts. */
  ["pointerdown", "touchend", "keydown", "click"].forEach(function (name) {
    document.addEventListener(name, function () { if (phase !== "pause") unlockAudio(); }, true);
  });
  /* All music goes through one volume knob. A new one silences whatever was still queued. */
  function newBus() {
    if (!ac) return;
    try {
      if (bus) { bus.gain.setTargetAtTime(0, ac.currentTime, 0.02); var old = bus; window.setTimeout(function () { try { old.disconnect(); } catch (err) {} }, 300); }
      bus = ac.createGain(); bus.gain.value = 0.55; bus.connect(out);
    } catch (err) {}
  }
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
  function hiss(at, dur, vol, type, f) {
    var src = ac.createBufferSource(), g = ac.createGain(), filter = ac.createBiquadFilter();
    src.buffer = noise; filter.type = type; filter.frequency.value = f;
    g.gain.setValueAtTime(vol, at); g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
    src.connect(filter); filter.connect(g); g.connect(bus);
    src.start(at); src.stop(at + dur + 0.02);
  }
  function drum(f0, f1, at, dur, vol) {
    var osc = ac.createOscillator(), g = ac.createGain();
    osc.frequency.setValueAtTime(f0, at); osc.frequency.exponentialRampToValueAtTime(f1, at + dur * 0.6);
    g.gain.setValueAtTime(vol, at); g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
    osc.connect(g); g.connect(bus); osc.start(at); osc.stop(at + dur + 0.02);
  }
  function playEvent(song, e, at) {
    var k = e.kind, feel = song.feel;
    if (k === "kick") drum(150, 45, at, 0.22, 0.9 * e.a);
    else if (k === "snare") { hiss(at, feel === "swing" ? 0.12 : 0.16, 0.4 * e.a, "bandpass", 1900); drum(190, 120, at, 0.08, 0.25 * e.a); }
    else if (k === "hat") hiss(at, 0.05, 0.22 * e.a, "highpass", 7000);
    else if (k === "click") { hiss(at, 0.03, 0.5 * e.a, "bandpass", 2600); drum(1200, 900, at, 0.04, 0.3 * e.a); }
    else if (k === "bell") { tone(830, at, 0.09, "square", 0.05 * e.a); tone(560, at, 0.09, "square", 0.04 * e.a); }
    else if (k === "tom") drum(260, 170, at, 0.16, 0.5 * e.a);
    else if (k === "bass") tone(e.a, at, e.b, feel === "electro" ? "sawtooth" : "triangle", feel === "electro" ? 0.28 : 0.42, feel === "electro" ? 500 : 0);
    else if (k === "chord") e.a.forEach(function (m) { tone(freq(m), at, e.b, feel === "electro" ? "sawtooth" : "triangle", 0.07 * e.c, feel === "electro" ? 2400 : 0); });
    else if (k === "pluck") { tone(e.a, at, e.b, "triangle", 0.09); tone(e.a * 2, at, e.b * 0.5, "sine", 0.03); }
    else if (k === "lead") {
      if (feel === "swing") tone(e.a, at, e.b, "square", 0.11, 1700, e.b > 0.4);
      else if (feel === "chacha") tone(e.a, at, e.b, "sawtooth", 0.13, 2300, e.b > 0.4);
      else if (feel === "ballad") { tone(e.a, at, e.b, "triangle", 0.2, 0, true); tone(e.a * 2, at, e.b, "sine", 0.05, 0, true); }
      else { tone(e.a, at, e.b, "sawtooth", 0.1, 3000); tone(e.a * 1.006, at, e.b, "square", 0.05, 2600); }
    }
  }
  function blip(kind) {                         // tiny sounds for buttons and Spotlight
    if (!ac || ac.state !== "running") return;
    try {
      var t = ac.currentTime + 0.01;
      if (kind === "spot") [523.25, 659.25, 783.99, 1046.5].forEach(function (f, i) { tone(f, t + i * 0.06, 0.25, "triangle", 0.14); });
      else tone(880, t, 0.08, "triangle", 0.08);
    } catch (err) {}
  }

  /* ---------- the picture: sizes for a wide screen and for an upright phone ---------- */
  var canvas = $("wand"), ctx = canvas.getContext("2d");
  var G = null, SCALE = 2;
  var TOUCH = window.DarlingsTasten && window.DarlingsTasten.touch ? window.DarlingsTasten : null;
  var stage = canvas.parentNode;
  function isFull() { return document.documentElement.classList.contains("tasten-vollbild"); }
  /* The picture: 4:3 on a computer, upright on a narrow phone. In the full-screen touch view it is
     as wide as the screen, and on a wide phone the highway moves left so two glass buttons fit beside it. */
  function layout() {
    var vw = window.innerWidth, vh = Math.max(1, window.innerHeight), full = isFull();
    var upright = vw < 700 && vh > vw, W = 800, cx = 596, hit = 508, mode = "";
    if (full && upright) mode = "reihe";
    else if (full) {
      W = Math.max(800, Math.min(1320, Math.round(600 * vw / vh)));
      var btn = Math.max(56, Math.min(84, vh * 0.17)), room = (2 * btn + 44) * 600 / vh;
      if (W >= 800 + room) { mode = "geteilt"; cx = W - 204 - room; }
      else { mode = "reihe"; cx = W - 204; hit = 478; }
    }
    var key = [upright, W, Math.round(cx), mode].join("|");
    if (!G || G.key !== key) {
      var shift = (cx - 596) / 2;
      G = upright
        ? { upright: true, W: 480, H: 640, cx: 240, top: 136, hit: 548, wTop: 60, wHit: 226, floor: 300,
            churro: { x: 84, y: 296, h: 176 }, fans: [{ who: 0, x: 410, y: 300, h: 92 }] }
        : { upright: false, W: W, H: 600, cx: cx, top: 84, hit: hit, wTop: 58, wHit: 178, floor: 474,
            churro: { x: 196 + shift, y: 466, h: 300 },
            fans: [{ who: 3, x: 44, y: 612, h: 116 }, { who: 1, x: 118, y: 614, h: 122 }, { who: 0, x: 196, y: 612, h: 134 }, { who: 2, x: 276, y: 614, h: 122 }, { who: 4, x: 350, y: 612, h: 112 }]
              .map(function (f) { f.x += shift; return f; }) };
      G.key = key; G.mode = mode;
      canvas.width = G.W * SCALE; canvas.height = G.H * SCALE;
      document.documentElement.style.setProperty("--churro-ratio", String(G.W / G.H));
      document.body.classList.toggle("is-hochkant", upright);
    }
    if (full) {                                     // as big as the screen allows; upright keeps room for the buttons below
      var room2 = upright ? Math.max(vh * 0.5, vh - 190) : vh, cw = Math.floor(Math.min(vw, room2 * G.W / G.H));
      canvas.style.setProperty("width", cw + "px", "important");
      canvas.style.setProperty("height", Math.floor(cw * G.H / G.W) + "px", "important");
    }
    placeKeys();
  }
  window.addEventListener("orientationchange", function () { window.setTimeout(layout, 400); });
  /* Where the glass buttons lie: under the four lanes, or (wide phone) in two pairs left and right. */
  function placeKeys() {
    var root = document.documentElement, on = isFull() && root.classList.contains("tasten-an");
    root.classList.toggle("churro-geteilt", on && G.mode === "geteilt");
    root.classList.toggle("churro-reihe", on && G.mode === "reihe");
    root.classList.toggle("churro-unten", on && G.upright);
    if (!on || G.mode !== "reihe") return;
    var box = canvas.getBoundingClientRect(), k = box.width / G.W, vh = window.innerHeight, lanes = laneCount();
    var slope = (G.wHit - G.wTop) / (G.hit - G.top), top, bottom, h, y;
    if (G.upright) {                                // under the picture
      bottom = 12; h = Math.max(56, Math.min(200, vh - box.bottom - 82)); y = G.H;
    } else {                                        // on the picture, below the hit line
      top = box.top + (G.hit + 32) * k; bottom = Math.max(6, vh - box.bottom + 6); h = Math.max(44, vh - bottom - top); y = G.H - 30;
    }
    var hw = (G.wHit + slope * (y - G.hit)) * k, left = box.left + G.cx * k - hw;
    root.style.setProperty("--reihe-l", Math.max(4, left) + "px");
    root.style.setProperty("--reihe-w", Math.min(window.innerWidth - 8, hw * 2 * lanes / 4) + "px");
    root.style.setProperty("--reihe-b", bottom + "px");
    root.style.setProperty("--reihe-h", h + "px");
    root.style.setProperty("--reihe-n", String(lanes));
  }
  function laneCount() { return diff === 0 && !song.probe ? 3 : 4; }
  /* Touch: the stage fills the screen and the glass buttons 1 2 3 4 and «Leertaste» lie on top. */
  function touchPlay(on) {
    if (!TOUCH) return;
    if (on) {
      TOUCH.voll(stage, true);
      TOUCH.zeige({ pfeile: false, leer: "★ Leertaste",
        extra: LANES.slice(0, laneCount()).map(function (l) { return { key: l.key, label: l.key, farbe: l.hex, name: l.name + "e Bahn, Taste " + l.key }; }) });
      document.documentElement.classList.toggle("churro-drei", laneCount() === 3);
    } else TOUCH.aus();
    layout();
  }
  function touchEnd() {
    if (!TOUCH) return;
    TOUCH.aus(); TOUCH.voll(stage, false);
    layout();
  }
  layout();
  window.addEventListener("resize", layout);

  function picture(src) { var p = new Image(); p.src = src; return p; }
  function ready(img) { return img.complete && img.naturalWidth > 0; }
  /* k = how big to draw this picture so the cookie is always the same size; ax = where her middle is. */
  var POSES = {
    stehen: { k: 1, ax: 0.5 }, gehen: { k: 0.84, ax: 0.57 }, kuss: { k: 1, ax: 0.58 },
    pose: { k: 0.84, ax: 0.56 }, dreh: { k: 1.08, ax: 0.5 }, zwinker: { k: 0.86, ax: 0.6 }
  };
  Object.keys(POSES).forEach(function (name) { POSES[name].img = picture("../images/spiel/churro-" + name + ".webp"); });
  var FANS = ["the-sweetheart", "golden-standard", "biscoff-break", "dough-vinci", "choc-noir"].map(function (n) { return picture("../images/" + n + ".webp"); });

  /* ---------- the state of a performance ---------- */
  var phase = "menu";               // menu | play | pause | done
  var song = SONGS[0], diff = 1, pickSong = 0;
  var run = null;                   // everything about the current performance
  var down = [false, false, false, false];
  var useAudio = false, t0 = 0, pausedTotal = 0, pauseAt = 0;

  function clock() { return useAudio ? ac.currentTime : performance.now() / 1000 - pausedTotal; }
  function songNow() {
    var lat = save.latency / 1000;
    if (useAudio) lat += Math.min(0.2, Math.max(0, ac.outputLatency || ac.baseLatency || 0));
    return clock() - t0 - lat;
  }

  /* Start a song. Browsers wake the sound up a moment after the first click, so wait for that
     (but never long: without sound the game simply runs on the computer's own clock). */
  var starting = false;
  function startSong(s, d) {
    if (starting) return;
    unlockAudio();
    if (ac && ac.state !== "running" && ac.resume) {
      starting = true;
      var go = function () { if (starting) { starting = false; beginSong(s, d); } };
      try { ac.resume().then(go, go); } catch (err) {}
      window.setTimeout(go, 2000);
    } else beginSong(s, d);
  }
  function beginSong(s, d) {
    song = s; diff = d;
    var built = build(song), chart = makeChart(song, diff);
    if (START_AT) chart = chart.filter(function (n) { return n.t >= START_AT + 1; });
    unlockAudio(); newBus();
    useAudio = !!ac && ac.state === "running";
    pausedTotal = 0;
    t0 = clock() + 0.7 - START_AT;
    run = {
      built: built, notes: chart, first: 0, ev: 0, total: chart.length,
      score: 0, combo: 0, maxCombo: 0, counts: [0, 0, 0, 0], applause: 0.5,
      spot: 0, spotUntil: -1, spotUses: 0, phrases: {}, holding: [null, null, null, null],
      say: null, sayAt: 0, flash: [-9, -9, -9, -9], rings: [], hearts: [],
      pose: "stehen", poseAt: 0, poseUntil: 0, missAt: -9, spotBeat: -1, ended: false
    };
    while (run.ev < built.events.length && built.events[run.ev].t < START_AT) run.ev++;
    chart.forEach(function (n) {
      n.state = 0;                                // 0 coming, 1 hit, 2 missed, 3 being held
      if (n.phrase >= 0) { var p = run.phrases[n.phrase] || (run.phrases[n.phrase] = { total: 0, hit: 0, failed: false }); p.total++; }
    });
    down = [false, false, false, false];
    phase = "play";
    showLayer(null);
    document.body.classList.add("is-live");
    touchPlay(true);
    syncButtons();
    canvas.focus({ preventScroll: true });
  }

  function setPose(name, ms) { run.pose = name; run.poseAt = performance.now(); run.poseUntil = run.poseAt + ms; }
  function sayJudge(text, colour) { run.say = { text: text, colour: colour }; run.sayAt = performance.now(); }
  function mult() { return multiplier(run.combo) * (songNow() < run.spotUntil ? 2 : 1); }

  function judge(note, delta, t) {
    var win = DIFFS[diff].win, a = Math.abs(delta), grade = a <= win[0] ? 0 : a <= win[1] ? 1 : 2;
    note.state = note.end ? 3 : 1;
    if (note.end) { run.holding[note.lane] = note; note.heldTo = t; }
    run.counts[grade]++;
    run.combo++; run.maxCombo = Math.max(run.maxCombo, run.combo);
    run.score += POINTS[grade] * mult();
    run.applause = Math.min(1, run.applause + (grade === 0 ? 0.03 : 0.02));
    sayJudge(["PERFEKT!", "SUPER!", "GUT!"][grade], ["#FFE14A", "#9BDC3A", "#8CC4F2"][grade]);
    run.rings.push({ lane: note.lane, at: performance.now(), big: grade === 0 });
    if (note.phrase >= 0) {
      var p = run.phrases[note.phrase];
      p.hit++;
      if (p.hit === p.total && !p.failed) { run.spot = Math.min(1, run.spot + (song.spotFill || 0.5)); syncButtons(); }
    }
    // her dance
    var chord = run.notes.some(function (n) { return n !== note && n.t === note.t; });
    if (songNow() < run.spotUntil) { /* the Spotlight routine runs by itself */ }
    else if (note.end) setPose("kuss", (note.end - note.t) * 1000 + 150);
    else if (chord) setPose("dreh", 520);
    else if (run.combo && run.combo % 10 === 0) setPose("dreh", 600);
    else setPose(["gehen", "zwinker", "pose", "zwinker"][note.lane], 420);
    if (run.combo >= 10 && run.combo % 5 === 0) run.hearts.push({ at: performance.now(), seed: run.combo });
  }

  function miss(note) {
    note.state = 2;
    run.counts[3]++;
    run.combo = 0;
    run.applause = Math.max(0.06, run.applause - 0.05);
    run.missAt = performance.now();
    if (note.phrase >= 0) run.phrases[note.phrase].failed = true;
    sayJudge("VERPASST!", "#FDE3DF");
  }

  function press(lane, t) {
    if (phase !== "play" || !run) return;
    if (t === undefined) t = songNow();
    run.flash[lane] = performance.now();
    var good = DIFFS[diff].win[2], i, n;
    for (i = run.first; i < run.notes.length; i++) {
      n = run.notes[i];
      if (n.t - t > good) break;
      if (n.lane === lane && n.state === 0 && Math.abs(n.t - t) <= good) { judge(n, t - n.t, t); return; }
    }
  }
  function release(lane, t) {
    if (!run) return;
    var n = run.holding[lane];
    if (!n) return;
    if (t === undefined) t = songNow();
    run.holding[lane] = null;
    n.state = 1;
    n.heldTo = Math.min(t, n.end);
    if (t < n.end - 0.15) n.cut = true;              // let go early: the rest of the bonus is lost
  }

  function spotlight() {
    if (phase !== "play" || !run || run.spot < 1 || songNow() < run.spotUntil) return;
    run.spot = 0; run.spotUses++;
    run.spotUntil = songNow() + SPOT_SECONDS;
    blip("spot");
    syncButtons();
  }

  /* The sound woke up late, after the song had started on the computer's own clock: let the band
     join in now, exactly where the song is. */
  function adoptAudio() {
    if (useAudio || !ac || ac.state !== "running" || phase !== "play" || !run) return;
    var pos = clock() - t0;
    useAudio = true;
    t0 = ac.currentTime - pos;
  }

  function step(t) {
    var built = run.built, good = DIFFS[diff].win[2], i, n, lane;
    // the band, a little ahead of time
    while (run.ev < built.events.length && built.events[run.ev].t < clock() - t0 + 0.25) {
      var e = built.events[run.ev++];
      if (useAudio) { try { var at = t0 + e.t; if (at > ac.currentTime - 0.03) playEvent(song, e, Math.max(at, ac.currentTime)); } catch (err) {} }
    }
    if (AUTO) {
      for (i = run.first; i < run.notes.length && run.notes[i].t <= t; i++) {
        n = run.notes[i];
        if (n.state === 0) { down[n.lane] = true; press(n.lane, n.t); if (!n.end) down[n.lane] = false; }
      }
      if (run.spot >= 1 && query("auto") === "1") spotlight();
    }
    // long notes: points while they are held
    for (lane = 0; lane < 4; lane++) {
      n = run.holding[lane];
      if (!n) continue;
      var until = Math.min(t, n.end);
      if (until > n.heldTo) { run.score += (until - n.heldTo) / built.spb * HOLD_POINTS * mult(); n.heldTo = until; }
      if (t >= n.end) { run.holding[lane] = null; n.state = 1; if (AUTO) down[lane] = false; run.rings.push({ lane: lane, at: performance.now(), big: true }); }
    }
    // notes that went by
    for (i = run.first; i < run.notes.length; i++) {
      n = run.notes[i];
      if (n.t > t - good) break;
      if (n.state === 0) miss(n);
    }
    while (run.first < run.notes.length && run.notes[run.first].state !== 0 && run.notes[run.first].state !== 3 &&
           (run.notes[run.first].end || run.notes[run.first].t) < t - 1) run.first++;
    if (!run.ended && t > built.duration + 0.4) finish();
  }

  function stars() {
    if (!run.total) return 1;
    var c = run.counts, q = (c[0] + c[1] * 0.75 + c[2] * 0.5) / run.total;
    return q >= 0.95 ? 5 : q >= 0.85 ? 4 : q >= 0.7 ? 3 : q >= 0.5 ? 2 : 1;
  }

  function finish() {
    run.ended = true;
    phase = "done";
    document.body.classList.remove("is-live");
    touchPlay(false);
    setPose("pose", 600000);
    var c = run.counts, hit = c[0] + c[1] + c[2], acc = run.total ? Math.round(hit / run.total * 100) : 0;
    var st = stars(), score = Math.round(run.score), full = run.total > 0 && c[3] === 0, fresh = [], record = false;
    if (!song.probe && !AUTO) {
      var id = song.id + "-" + diff, old = save.best[id];
      if (!old || score > old.score) { save.best[id] = { score: score, stars: Math.max(st, old ? old.stars : 0), acc: acc, combo: run.maxCombo, full: full || !!(old && old.full) }; record = true; }
      else { old.stars = Math.max(old.stars, st); old.full = old.full || full; }
      save.done[song.id] = true;
      var earned = { erster: true, takt: acc >= 90, star: run.maxCombo >= 30, ovation: st === 5, makellos: full, rampe: run.spotUses > 0 };
      ACHIEVEMENTS.forEach(function (a) { if (earned[a.id] && !save.ach[a.id]) { save.ach[a.id] = true; fresh.push(a); } });
      store();
    }
    $("erg-titel").textContent = song.probe ? "Probe geschafft!" : STAR_LINES[st];
    $("erg-song").textContent = "«" + song.title + "»" + (song.probe ? "" : " · " + DIFFS[diff].name);
    $("erg-sterne").textContent = song.probe ? "" : "★★★★★".slice(0, st) + "☆☆☆☆☆".slice(0, 5 - st);
    $("erg-sterne").setAttribute("aria-label", st + " von 5 Sternen");
    $("erg-punkte").textContent = score.toLocaleString("de-CH");
    $("erg-genau").textContent = acc + " %";
    $("erg-combo").textContent = String(run.maxCombo);
    $("erg-zahlen").textContent = "Perfekt " + c[0] + " · Super " + c[1] + " · Gut " + c[2] + " · Verpasst " + c[3];
    $("erg-rekord").hidden = !record;
    $("erg-rekord").textContent = full ? "Neuer Rekord, und keine einzige Note verpasst!" : "Neuer persönlicher Rekord!";
    $("erg-erfolge").innerHTML = "";
    fresh.forEach(function (a) {
      var li = document.createElement("li");
      li.textContent = "Neuer Erfolg: " + a.name + " – " + a.text;
      $("erg-erfolge").appendChild(li);
    });
    var next = SONGS.indexOf(song) + 1;
    $("erg-weiter").hidden = song.probe ? false : next >= SONGS.length;
    $("erg-weiter").textContent = song.probe ? "Zum ersten Song" : "Nächster Song";
    window.setTimeout(function () { if (phase === "done") showLayer("ergebnis"); }, 1500);
  }

  function pause() {
    if (phase !== "play") return;
    phase = "pause";
    pauseAt = performance.now() / 1000;
    run.holding.forEach(function (n, lane) { if (n) release(lane); });
    if (useAudio) { try { ac.suspend(); } catch (err) {} }
    touchPlay(false);
    showLayer("pause");
  }
  function resume() {
    if (phase !== "pause") return;
    pausedTotal += performance.now() / 1000 - pauseAt;
    if (useAudio) { try { ac.resume(); } catch (err) {} }
    phase = "play";
    showLayer(null);
    touchPlay(true);
    syncButtons();
    canvas.focus({ preventScroll: true });
  }
  function quit() {
    if (useAudio) { try { ac.resume(); } catch (err) {} }
    newBus();
    phase = "menu"; run = null;
    document.body.classList.remove("is-live");
    touchEnd();
  }

  /* ---------- drawing ---------- */

  function roundRect(x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y); ctx.lineTo(x + w - r, y); ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r); ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h); ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r); ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }
  function text(str, x, y, size, colour, display, align, edge) {
    ctx.font = (display ? "400 " : "700 ") + size + "px " + (display ? "'Bagel Fat One', sans-serif" : "Andika, Verdana, sans-serif");
    ctx.textAlign = align || "center"; ctx.textBaseline = "middle";
    if (edge) { ctx.lineJoin = "round"; ctx.strokeStyle = edge; ctx.lineWidth = Math.max(3, size * 0.22); ctx.strokeText(str, x, y); }
    ctx.fillStyle = colour; ctx.fillText(str, x, y);
  }
  function wrap(str, x, y, maxWidth, lineHeight, size, colour) {
    ctx.font = "700 " + size + "px Andika, Verdana, sans-serif";
    ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillStyle = colour;
    var words = str.split(" "), line = "", lines = [], i;
    for (i = 0; i < words.length; i++) {
      var test = line ? line + " " + words[i] : words[i];
      if (ctx.measureText(test).width > maxWidth && line) { lines.push(line); line = words[i]; } else line = test;
    }
    if (line) lines.push(line);
    y -= (lines.length - 1) * lineHeight / 2;
    lines.forEach(function (l, n) { ctx.fillText(l, x, y + n * lineHeight); });
  }
  function starPath(x, y, r, squash) {
    ctx.beginPath();
    for (var i = 0; i < 10; i++) { var a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.48 : r; ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr * (squash || 1)); }
    ctx.closePath();
  }

  /* Three stages: the grand theatre, a summer evening by the lake, the DARLINGS festival. */
  var THEMES = [
    { wall: ["#3B0F1B", "#6E1F2E"], curtain: ["#7A1526", "#B3202B"], floor: ["#8A5A2E", "#C99257"], glow: "255,220,140" },
    { wall: ["#16264F", "#3A6C9E"], curtain: ["#1E6E73", "#2FA6A0"], floor: ["#8A5A2E", "#C99257"], glow: "255,236,170" },
    { wall: ["#2A1245", "#6A2C86"], curtain: ["#B32672", "#EE5C8F"], floor: ["#6B4A2E", "#B88654"], glow: "255,190,230" }
  ];

  function drawStage(now, beat, spot) {
    var th = THEMES[song.theme || 0], W = G.W, H = G.H, fl = G.floor, i, g;
    g = ctx.createLinearGradient(0, 0, 0, fl); g.addColorStop(0, th.wall[0]); g.addColorStop(1, th.wall[1]);
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, fl);
    if (song.theme === 1) {                         // evening sky, lake and a string of lights
      ctx.fillStyle = "rgba(255,246,225,0.9)";
      for (i = 0; i < 26; i++) ctx.fillRect((i * 137.5) % W, 20 + (i * 53) % (fl * 0.45), 2, 2);
      ctx.fillStyle = "#24507A"; ctx.fillRect(0, fl * 0.72, W, fl * 0.28);
      ctx.fillStyle = "#1B2F4F"; ctx.beginPath(); ctx.moveTo(0, fl * 0.72);
      for (i = 0; i <= 8; i++) ctx.lineTo(i * W / 8, fl * (0.72 - 0.1 * (i % 2 ? 1 : 0.4)));
      ctx.lineTo(W, fl * 0.72); ctx.closePath(); ctx.fill();
      for (i = 0; i < 12; i++) {
        var lx = (i + 0.5) * W / 12, ly = (G.upright ? 96 : 70) + Math.sin(i / 11 * Math.PI) * 18;
        ctx.fillStyle = ["#FFE14A", "#F58BB4", "#8CC4F2", "#9BDC3A"][i % 4];
        ctx.globalAlpha = 0.65 + 0.35 * Math.sin(beat * Math.PI + i);
        ctx.beginPath(); ctx.arc(lx, ly, 5, 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalAlpha = 1;
    } else {
      ctx.strokeStyle = "rgba(255,220,160,0.07)"; ctx.lineWidth = 12;
      for (i = 20; i < W; i += 70) { ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, fl); ctx.stroke(); }
      if (song.theme === 2) {                       // festival flags
        for (i = 0; i < 14; i++) {
          var fx = (i + 0.5) * W / 14, fy = 74 + Math.sin(i / 13 * Math.PI) * 16;
          ctx.fillStyle = ["#FFE14A", "#45D6DC", "#F58BB4", "#9BDC3A"][i % 4];
          ctx.beginPath(); ctx.moveTo(fx - 12, fy); ctx.lineTo(fx + 12, fy); ctx.lineTo(fx, fy + 24); ctx.closePath(); ctx.fill();
        }
      }
    }
    // spotlights on her
    var cx = G.churro.x, strength = spot ? 0.5 : 0.26 + 0.05 * Math.sin(beat * Math.PI);
    [-1, 1].forEach(function (side) {
      g = ctx.createLinearGradient(0, 0, 0, fl);
      g.addColorStop(0, "rgba(" + th.glow + "," + strength + ")"); g.addColorStop(1, "rgba(" + th.glow + ",0.02)");
      ctx.fillStyle = g;
      var sway = spot ? Math.sin(now / 300 + side) * 30 : 0;
      ctx.beginPath(); ctx.moveTo(cx + side * G.churro.h * 0.75, 0); ctx.lineTo(cx + side * G.churro.h * 0.62, 0);
      ctx.lineTo(cx + G.churro.h * 0.42 + sway, fl); ctx.lineTo(cx - G.churro.h * 0.42 + sway, fl); ctx.closePath(); ctx.fill();
    });
    // the floor
    g = ctx.createLinearGradient(0, fl, 0, fl + 40); g.addColorStop(0, th.floor[0]); g.addColorStop(1, th.floor[1]);
    ctx.fillStyle = g; ctx.fillRect(0, fl - 26, W, 40);
    ctx.fillStyle = "#3A1D12"; ctx.fillRect(0, fl + 12, W, 6);
    ctx.fillStyle = "#E3B341"; ctx.fillRect(0, fl + 6, W, 6);
    // the hall in front of the stage
    g = ctx.createLinearGradient(0, fl + 18, 0, H); g.addColorStop(0, "#2A1420"); g.addColorStop(1, "#160A12");
    ctx.fillStyle = g; ctx.fillRect(0, fl + 18, W, H - fl - 18);
    // curtains with a golden pelmet
    var cw = G.upright ? 26 : 46;
    [0, 1].forEach(function (side) {
      var x0 = side ? W - cw : 0;
      g = ctx.createLinearGradient(x0, 0, x0 + cw, 0);
      g.addColorStop(0, th.curtain[side ? 1 : 0]); g.addColorStop(0.5, th.curtain[side ? 0 : 1]); g.addColorStop(1, th.curtain[side ? 1 : 0]);
      ctx.fillStyle = g; ctx.fillRect(x0, 0, cw, fl + 6);
      ctx.strokeStyle = "rgba(58,29,18,0.35)"; ctx.lineWidth = 2;
      for (i = 1; i < 4; i++) { ctx.beginPath(); ctx.moveTo(x0 + i * cw / 4, 0); ctx.lineTo(x0 + i * cw / 4, fl + 6); ctx.stroke(); }
      ctx.fillStyle = "#3A1D12"; ctx.fillRect(side ? x0 - 3 : x0 + cw, 0, 3, fl + 6);
    });
    ctx.fillStyle = "#3A1D12"; ctx.fillRect(0, 0, W, 9);
    ctx.fillStyle = "#E3B341"; ctx.fillRect(0, 0, W, 6);
  }

  function drawChurro(now, beat, spot) {
    var c = G.churro, name = run ? run.pose : "stehen";
    if (run && now > run.poseUntil) name = "stehen";
    if (run && spot) {                              // her signature routine, one move every two beats
      var moves = ["dreh", "kuss", "zwinker", "pose"], n = Math.floor(beat / 2);
      name = moves[((n % 4) + 4) % 4];
      if (n !== run.spotBeat) { run.spotBeat = n; run.poseAt = now; }
    }
    var p = POSES[name];
    if (!ready(p.img)) { p = POSES.stehen; if (!ready(p.img)) return; }
    var h = c.h * p.k, w = h * p.img.naturalWidth / p.img.naturalHeight;
    var pop = run ? Math.max(0, 1 - (now - run.poseAt) / 150) : 0;
    var bob = Math.abs(Math.sin(beat * Math.PI)) * c.h * (run && run.combo >= 20 ? 0.035 : 0.02);
    var tilt = Math.sin(beat * Math.PI) * (name === "stehen" ? 0.045 : 0.02);
    if (run) { var since = now - run.missAt; if (since < 450) tilt += Math.sin(since / 38) * 0.2 * (1 - since / 450); }
    if (phase === "done") { bob = 0; tilt = 0.1 * Math.min(1, Math.sin(Math.min(1, (now - run.poseAt) / 900) * Math.PI / 2)); }
    ctx.fillStyle = "rgba(20,8,10,0.35)";
    ctx.beginPath(); ctx.ellipse(c.x, c.y + 2, c.h * 0.26, c.h * 0.045, 0, 0, Math.PI * 2); ctx.fill();
    if (spot) {                                     // gold and pink sparkle around her
      for (var i = 0; i < 10; i++) {
        var a = now / 500 + i * 0.63, r = c.h * (0.42 + 0.08 * Math.sin(now / 200 + i));
        ctx.fillStyle = i % 2 ? "#FFE14A" : "#F58BB4";
        starPath(c.x + Math.cos(a) * r, c.y - c.h * 0.5 + Math.sin(a) * r * 0.9, c.h * 0.03, 1); ctx.fill();
      }
    }
    ctx.save();
    ctx.translate(c.x, c.y - bob); ctx.rotate(tilt); ctx.scale(1 + pop * 0.07, 1 - pop * 0.05);
    ctx.drawImage(p.img, -w * p.ax, -h, w, h);
    ctx.restore();
  }

  function drawFans(now, beat, spot) {
    var loud = run ? run.applause : 0.5, combo = run ? run.combo : 0;
    G.fans.forEach(function (f) {
      var img = FANS[f.who];
      if (!ready(img)) return;
      var w = f.h * img.naturalWidth / img.naturalHeight, b = beat, amp = f.h * 0.03 * (0.4 + loud), tilt = 0, grow = 1;
      if (f.who === 0) { amp *= 1.4; grow = 1 + (combo >= 10 || spot ? 0.05 + 0.03 * Math.sin(now / 120) : 0); }   // Sweetheart: enchanted
      if (f.who === 1 && (loud > 0.75 || phase === "done")) amp *= 2.6;                                              // Golden Standard: jumps for joy
      if (f.who === 2) b = beat + 0.37;                                                                              // Biscoff Break: a bit beside the beat
      if (f.who === 3) tilt = 0.08 + Math.sin(beat * Math.PI / 2) * 0.03;                                            // Dough Vinci: leaning back, smug
      if (f.who === 4) { amp = 0; tilt = combo >= 20 || spot ? Math.max(0, Math.sin(beat * Math.PI)) * 0.1 : 0; }    // Choc Noir: only a small nod
      var y = f.y - Math.abs(Math.sin(b * Math.PI)) * amp;
      ctx.save(); ctx.translate(f.x, y); ctx.rotate(tilt); ctx.scale(grow, grow);
      ctx.drawImage(img, -w / 2, -f.h, w, f.h); ctx.restore();
    });
    if (!run) return;
    // hearts rising from Sweetheart
    var s = G.fans.filter(function (f) { return f.who === 0; })[0];
    run.hearts = run.hearts.filter(function (h) { return now - h.at < 1500; });
    if (spot && Math.floor(now / 350) !== run.heartTick) { run.heartTick = Math.floor(now / 350); run.hearts.push({ at: now, seed: run.heartTick }); }
    run.hearts.forEach(function (h) {
      var k = (now - h.at) / 1500, x = s.x + Math.sin(h.seed * 2.3 + k * 5) * 16 + ((h.seed * 37) % 30 - 15), y = s.y - s.h - 6 - k * 70, r = 7 + (h.seed % 3) * 2;
      ctx.globalAlpha = 1 - k; ctx.fillStyle = "#E5262B"; ctx.strokeStyle = "#3A1D12"; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(x, y + r);
      ctx.bezierCurveTo(x - r * 1.7, y - r * 0.1, x - r * 0.8, y - r * 1.3, x, y - r * 0.45);
      ctx.bezierCurveTo(x + r * 0.8, y - r * 1.3, x + r * 1.7, y - r * 0.1, x, y + r);
      ctx.fill(); ctx.stroke(); ctx.globalAlpha = 1;
    });
  }

  /* ----- the highway ----- */
  var DEPTH = 3.4;
  function yOf(u) { return G.top + (G.hit - G.top) * (Math.pow(DEPTH, u) - 1) / (DEPTH - 1); }
  function half(y) { return G.wTop + (G.wHit - G.wTop) * (y - G.top) / (G.hit - G.top); }
  function xOf(lane, y) { return G.cx + ((lane + 0.5) / 2 - 1) * half(y); }

  function symbol(kind, x, y, r) {
    ctx.beginPath();
    if (kind === "circle") ctx.arc(x, y, r, 0, Math.PI * 2);
    else if (kind === "diamond") { ctx.moveTo(x, y - r * 1.15); ctx.lineTo(x + r * 1.15, y); ctx.lineTo(x, y + r * 1.15); ctx.lineTo(x - r * 1.15, y); ctx.closePath(); }
    else if (kind === "triangle") { ctx.moveTo(x, y - r * 1.15); ctx.lineTo(x + r * 1.1, y + r * 0.85); ctx.lineTo(x - r * 1.1, y + r * 0.85); ctx.closePath(); }
    else ctx.rect(x - r * 0.9, y - r * 0.9, r * 1.8, r * 1.8);
  }

  function drawNote(n, y, now) {
    var L = LANES[n.lane], x = xOf(n.lane, y), r = half(y) / 4 * 0.74;
    if (n.star) {
      ctx.fillStyle = "#3A1D12"; starPath(x, y, r * 1.5, 0.78); ctx.fill();
      ctx.fillStyle = "#FFE14A"; starPath(x, y, r * 1.3, 0.78); ctx.fill();
      ctx.fillStyle = L.hex; ctx.beginPath(); ctx.ellipse(x, y, r * 0.56, r * 0.44, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "#3A1D12"; ctx.lineWidth = 1.5; ctx.stroke();
      ctx.fillStyle = "#FFFFFF"; symbol(L.sym, x, y, r * 0.22); ctx.fill();
      if (Math.floor(now / 120 + n.t * 7) % 3 === 0) { ctx.fillStyle = "#FFFFFF"; starPath(x + r * 1.1, y - r * 0.8, r * 0.3, 1); ctx.fill(); }
      return;
    }
    ctx.fillStyle = "#3A1D12"; ctx.beginPath(); ctx.ellipse(x, y + r * 0.12, r * 1.08, r * 0.78, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = L.hex; ctx.beginPath(); ctx.ellipse(x, y, r * 0.96, r * 0.66, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,0.3)"; ctx.beginPath(); ctx.ellipse(x - r * 0.3, y - r * 0.28, r * 0.42, r * 0.16, -0.3, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#FFFFFF"; ctx.strokeStyle = "#3A1D12"; ctx.lineWidth = Math.max(1, r * 0.08);
    ctx.save(); ctx.translate(x, y); ctx.scale(1, 0.7); symbol(L.sym, 0, 0, r * 0.36); ctx.restore(); ctx.fill(); ctx.stroke();
  }

  function drawHighway(now, t) {
    var lane, i, n, y, approach = DIFFS[diff].approach, lanes = diff === 0 && !song.probe ? 3 : 4;
    var bottom = G.H, top = G.top, hit = G.hit;
    // the surface
    ctx.fillStyle = "#3A1D12";
    ctx.beginPath(); ctx.moveTo(G.cx - half(top) - 5, top - 4); ctx.lineTo(G.cx + half(top) + 5, top - 4);
    ctx.lineTo(G.cx + half(bottom) + 7, bottom); ctx.lineTo(G.cx - half(bottom) - 7, bottom); ctx.closePath(); ctx.fill();
    var g = ctx.createLinearGradient(0, top, 0, bottom);
    g.addColorStop(0, "#1C0D1E"); g.addColorStop(1, "#3B1C3A");
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.moveTo(G.cx - half(top), top); ctx.lineTo(G.cx + half(top), top);
    ctx.lineTo(G.cx + half(bottom), bottom); ctx.lineTo(G.cx - half(bottom), bottom); ctx.closePath(); ctx.fill();
    for (lane = 0; lane < 4; lane++) {
      var x0t = G.cx + (lane / 2 - 1) * half(top), x1t = G.cx + ((lane + 1) / 2 - 1) * half(top);
      var x0b = G.cx + (lane / 2 - 1) * half(bottom), x1b = G.cx + ((lane + 1) / 2 - 1) * half(bottom);
      ctx.beginPath(); ctx.moveTo(x0t, top); ctx.lineTo(x1t, top); ctx.lineTo(x1b, bottom); ctx.lineTo(x0b, bottom); ctx.closePath();
      if (lane >= lanes) { ctx.fillStyle = "rgba(0,0,0,0.45)"; ctx.fill(); }
      else if (run && (down[lane] || now - run.flash[lane] < 120)) { ctx.fillStyle = LANES[lane].hex; ctx.globalAlpha = 0.22; ctx.fill(); ctx.globalAlpha = 1; }
      if (lane) { ctx.strokeStyle = "rgba(255,246,225,0.22)"; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(x0t, top); ctx.lineTo(x0b, bottom); ctx.stroke(); }
    }
    // beat lines run down with the music
    if (run) {
      var spb = run.built.spb, firstBeat = Math.ceil(t / spb);
      for (i = firstBeat; i < firstBeat + 12; i++) {
        var u = 1 - (i * spb - t) / approach;
        if (u < 0) break;
        y = yOf(u);
        ctx.strokeStyle = i % 4 === 0 ? "rgba(255,246,225,0.3)" : "rgba(255,246,225,0.1)"; ctx.lineWidth = i % 4 === 0 ? 2 : 1;
        ctx.beginPath(); ctx.moveTo(G.cx - half(y), y); ctx.lineTo(G.cx + half(y), y); ctx.stroke();
      }
    }
    // the hit line and its four targets
    ctx.strokeStyle = "#FFF6E1"; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(G.cx - half(hit), hit); ctx.lineTo(G.cx + half(hit), hit); ctx.stroke();
    var r = half(hit) / 4 * 0.8;
    for (lane = 0; lane < lanes; lane++) {
      var x = xOf(lane, hit), on = run && (down[lane] || now - run.flash[lane] < 120);
      ctx.fillStyle = on ? LANES[lane].hex : "rgba(20,8,10,0.55)";
      ctx.beginPath(); ctx.ellipse(x, hit, r, r * 0.7, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "#3A1D12"; ctx.lineWidth = 6; ctx.stroke();
      ctx.strokeStyle = LANES[lane].hex; ctx.lineWidth = 3.5; ctx.stroke();
      ctx.fillStyle = on ? "#FFFFFF" : LANES[lane].hex; ctx.globalAlpha = on ? 1 : 0.55;
      ctx.save(); ctx.translate(x, hit); ctx.scale(1, 0.7); symbol(LANES[lane].sym, 0, 0, r * 0.3); ctx.restore(); ctx.fill(); ctx.globalAlpha = 1;
      if (G.mode === "reihe" && !G.upright) continue;   // a glass button with the number lies here
      // the key that belongs to the lane
      var ky = hit + (bottom - hit) * 0.62, kx = xOf(lane, ky), ks = G.upright ? 30 : 26;
      ctx.fillStyle = "#3A1D12"; roundRect(kx - ks / 2 - 2, ky - ks / 2 - 1, ks + 4, ks + 6, 7); ctx.fill();
      ctx.fillStyle = "#FFF6E1"; roundRect(kx - ks / 2, ky - ks / 2, ks, ks, 6); ctx.fill();
      text(keyLabel(keyOf(lane)), kx, ky + 1, ks * 0.62, "#3A1D12", true);
    }
    if (!run) return;
    // the notes, far ones first
    for (i = run.notes.length - 1; i >= run.first; i--) {
      n = run.notes[i];
      if (n.t - t > approach) continue;
      var uh = 1 - (n.t - t) / approach;
      if (n.end) {                                   // the tail of a long note
        var from = n.state === 3 ? t : n.state === 1 ? Math.max(n.t, n.heldTo || n.t) : n.t;
        var ua = Math.min(1.25, 1 - (from - t) / approach), ub = Math.max(0, 1 - (n.end - t) / approach);
        if (ua > ub && !(n.state === 1 && !n.cut)) {
          ctx.beginPath();
          var k, yy, steps = 8;
          for (k = 0; k <= steps; k++) { yy = yOf(ub + (ua - ub) * k / steps); ctx.lineTo(xOf(n.lane, yy) - half(yy) / 4 * 0.3, yy); }
          for (k = steps; k >= 0; k--) { yy = yOf(ub + (ua - ub) * k / steps); ctx.lineTo(xOf(n.lane, yy) + half(yy) / 4 * 0.3, yy); }
          ctx.closePath();
          ctx.fillStyle = LANES[n.lane].hex; ctx.globalAlpha = n.state === 3 ? 0.95 : n.state === 0 ? 0.7 : 0.25; ctx.fill(); ctx.globalAlpha = 1;
          ctx.strokeStyle = "#3A1D12"; ctx.lineWidth = 2; ctx.stroke();
          var ye = yOf(ub);
          ctx.fillStyle = "#FFF6E1"; ctx.beginPath(); ctx.ellipse(xOf(n.lane, ye), ye, half(ye) / 4 * 0.34, half(ye) / 4 * 0.2, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        }
      }
      if (n.state === 0 && uh < 1.3) drawNote(n, yOf(uh), now);
      else if (n.state === 2 && uh < 1.3) { ctx.globalAlpha = 0.3; drawNote(n, yOf(uh), now); ctx.globalAlpha = 1; }
      else if (n.state === 3) drawNote(n, hit, now);
    }
    // rings where a note was hit
    run.rings = run.rings.filter(function (q) { return now - q.at < 280; });
    run.rings.forEach(function (q) {
      var k = (now - q.at) / 280, x = xOf(q.lane, hit);
      ctx.strokeStyle = q.big ? "#FFE14A" : "#FFFFFF"; ctx.globalAlpha = 1 - k; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.ellipse(x, hit, r * (1 + k * 0.9), r * 0.7 * (1 + k * 0.9), 0, 0, Math.PI * 2); ctx.stroke(); ctx.globalAlpha = 1;
    });
    // PERFEKT! and friends
    if (run.say && now - run.sayAt < 520) {
      var a = (now - run.sayAt) / 520, size = (G.upright ? 30 : 26) * (1 + 0.25 * Math.max(0, 1 - a * 5));
      ctx.globalAlpha = 1 - a * a;
      text(run.say.text, G.cx, hit - (G.upright ? 150 : 128) - a * 14, size, run.say.colour, true, "center", "#3A1D12");
      ctx.globalAlpha = 1;
    }
  }

  function bar(x, y, w, h, amount, fill) {
    ctx.fillStyle = "#3A1D12"; roundRect(x - 3, y - 3, w + 6, h + 6, h / 2 + 3); ctx.fill();
    ctx.fillStyle = "rgba(255,246,225,0.2)"; roundRect(x, y, w, h, h / 2); ctx.fill();
    if (amount > 0.02) { ctx.fillStyle = fill; roundRect(x, y, Math.max(h, w * Math.min(1, amount)), h, h / 2); ctx.fill(); }
  }

  function drawHud(now, t, spot) {
    var W = G.W, score = Math.round(run.score).toLocaleString("de-CH"), m = mult(), ready2 = run.spot >= 1 && !spot;
    var done = Math.max(0, Math.min(1, t / run.built.duration));
    var clap = ctx.createLinearGradient(0, 0, W, 0); clap.addColorStop(0, "#F28A1E"); clap.addColorStop(1, "#FFE14A");
    if (G.upright) {
      text(score, 34, 30, 26, "#FFF6E1", true, "left", "#3A1D12");
      text("Combo " + run.combo, 34, 58, 15, "#FBE79A", false, "left", "#3A1D12");
      ctx.fillStyle = "#3A1D12"; ctx.beginPath(); ctx.arc(196, 34, 23, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = spot ? "#FFE14A" : m > 1 ? "#F58BB4" : "#FFF6E1"; ctx.beginPath(); ctx.arc(196, 34, 19, 0, Math.PI * 2); ctx.fill();
      text("×" + m, 196, 35, 19, "#3A1D12", true);
      text("Applaus", 250, 20, 12, "#FFF6E1", false, "left", "#3A1D12");
      bar(306, 14, 140, 12, run.applause, clap);
      text("★", 258, 46, 16, "#FFE14A", false, "center", "#3A1D12");
      bar(274, 40, 172, 12, spot ? (run.spotUntil - t) / SPOT_SECONDS : run.spot, ready2 && Math.floor(now / 250) % 2 ? "#FFFFFF" : "#FFE14A");
      ctx.fillStyle = "rgba(255,246,225,0.25)"; ctx.fillRect(30, 76, W - 60, 4);
      ctx.fillStyle = "#F58BB4"; ctx.fillRect(30, 76, (W - 60) * done, 4);
    } else {
      text("Punkte", 62, 26, 13, "#FBE79A", false, "left", "#3A1D12");
      text(score, 62, 50, 30, "#FFF6E1", true, "left", "#3A1D12");
      ctx.fillStyle = "#3A1D12"; ctx.beginPath(); ctx.arc(262, 42, 27, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = spot ? "#FFE14A" : m > 1 ? "#F58BB4" : "#FFF6E1"; ctx.beginPath(); ctx.arc(262, 42, 23, 0, Math.PI * 2); ctx.fill();
      text("×" + m, 262, 43, 23, "#3A1D12", true);
      text("Combo", 340, 26, 13, "#FBE79A", false, "center", "#3A1D12");
      text(String(run.combo), 340, 50, 28, run.combo >= 10 ? "#FFE14A" : "#FFF6E1", true, "center", "#3A1D12");
      text("Applaus", 432, 30, 13, "#FFF6E1", false, "left", "#3A1D12");
      bar(498, 23, 246, 14, run.applause, clap);
      text("«" + song.title + "»", 432, 58, 12, "#FBE79A", false, "left", "#3A1D12");
      ctx.fillStyle = "rgba(255,246,225,0.25)"; roundRect(580, 55, 164, 6, 3); ctx.fill();
      ctx.fillStyle = "#F58BB4"; roundRect(580, 55, Math.max(6, 164 * done), 6, 3); ctx.fill();
      // the Spotlight meter stands beside the highway
      var mh = 250, mx = G.cx - 198, my = 150, amount = spot ? (run.spotUntil - t) / SPOT_SECONDS : run.spot;
      ctx.fillStyle = "#3A1D12"; roundRect(mx - 3, my - 3, 20, mh + 6, 10); ctx.fill();
      ctx.fillStyle = "rgba(255,246,225,0.2)"; roundRect(mx, my, 14, mh, 7); ctx.fill();
      if (amount > 0.02) { ctx.fillStyle = ready2 && Math.floor(now / 250) % 2 ? "#FFFFFF" : "#FFE14A"; roundRect(mx, my + mh * (1 - Math.min(1, amount)), 14, Math.max(14, mh * Math.min(1, amount)), 7); ctx.fill(); }
      ctx.fillStyle = "#3A1D12"; starPath(mx + 7, my - 24, 19, 1); ctx.fill();
      ctx.fillStyle = "#FFE14A"; starPath(mx + 7, my - 24, 14, 1); ctx.fill();
    }
    if (ready2) {
      var bx = G.upright ? 240 : G.churro.x, by = G.upright ? 104 : 104, pulse = 1 + 0.04 * Math.sin(now / 130);
      ctx.save(); ctx.translate(bx, by); ctx.scale(pulse, pulse);
      ctx.fillStyle = "#3A1D12"; roundRect(-150, -19, 300, 42, 21); ctx.fill();
      ctx.fillStyle = "#FFE14A"; roundRect(-147, -19, 294, 36, 18); ctx.fill();
      text("Rampenlicht bereit: LEERTASTE!", 0, 0, 16, "#3A1D12", true);
      ctx.restore();
    } else if (spot) {
      text("IM RAMPENLICHT! Punkte ×2", G.upright ? 240 : G.churro.x, 104, G.upright ? 19 : 22, "#FFE14A", true, "center", "#3A1D12");
    }
    // help lines of the practice round, and the count-in
    var b = Math.floor(t / (run.built.spb * 4)), info = run.built.bars[b];
    var line = t < run.built.spb * 4 ? (song.probe ? "Gleich geht's los. Tasten: " : "Bühne frei in " + Math.max(1, 4 - Math.floor(Math.max(0, t) / run.built.spb)) + " … Tasten: ") +
      LANES.slice(0, laneCount()).map(function (l, i) { return keyLabel(keyOf(i)); }).join(" ") : info && info.say ? info.say : "";
    if (line && !ready2) {
      var lx = G.upright ? 240 : G.churro.x, ly = G.upright ? 104 : 112, lw = G.upright ? 430 : 330;
      ctx.fillStyle = "rgba(20,8,10,0.8)"; roundRect(lx - lw / 2, ly - 26, lw, 52, 14); ctx.fill();
      wrap(line, lx, ly, lw - 24, 19, 14.5, "#FFF6E1");
    }
  }

  function tick() {
    window.requestAnimationFrame(tick);         // first of all, so nothing below can ever stop the game
    try { adoptAudio(); } catch (err) {}
    var now = performance.now();
    var t = run ? (phase === "pause" ? run.shownT : songNow()) : now / 1000;
    if (run) run.shownT = t;
    if (phase === "play") { try { step(t); } catch (err) { if (window.console) window.console.error(err); } }
    var spb = run ? run.built.spb : 0.6, beat = t / spb, spot = !!run && t < run.spotUntil;
    if (run && phase === "play" && !spot && run.wasSpot) syncButtons();
    if (run) run.wasSpot = spot;
    ctx.setTransform(SCALE, 0, 0, SCALE, 0, 0);
    ctx.clearRect(0, 0, G.W, G.H);
    drawStage(now, beat, spot);
    drawFans(now, beat, spot);
    drawChurro(now, beat, spot);
    if (run) {
      if (phase !== "done") drawHighway(now, t);
      drawHud(now, t, spot);
    }
  }

  /* ---------- screens and buttons ---------- */

  var LAYERS = ["start", "songs", "hilfe", "einstellungen", "rekorde", "ergebnis", "pause"];
  function showLayer(name) {
    LAYERS.forEach(function (id) { $(id).hidden = id !== name; });
    if (name) {                                     // ready for the arrows and the space bar
      var first = name === "ergebnis" ? $("erg-titel") : $(name).querySelector("[data-haupt]") || menuItems($(name))[0];   // result: no button yet, so a late key press starts nothing
      if (first) { try { first.focus({ preventScroll: true }); } catch (err) {} }
    }
    if (name === "songs") fillSongs();
    if (name === "rekorde") fillRecords();
    if (name === "einstellungen") fillSettings();
  }
  function syncButtons() {
    var ok = !!run && phase === "play" && run.spot >= 1 && songNow() >= run.spotUntil;
    var glass = document.querySelector(".taste--leer");
    if (glass) glass.classList.toggle("is-bereit", ok);
  }
  /* Menus: the arrows walk through the buttons of the open screen, the space bar presses one. */
  function openLayer() { for (var i = 0; i < LAYERS.length; i++) if (!$(LAYERS[i]).hidden) return $(LAYERS[i]); return null; }
  function menuItems(layer) {
    return Array.prototype.filter.call(layer.querySelectorAll("button, a.btn"), function (b) { return !b.disabled && !b.hidden && b.getClientRects().length > 0; });
  }
  function seconds(s) { var d = Math.round(build(s).duration); return Math.floor(d / 60) + ":" + ("0" + (d % 60)).slice(-2); }

  function fillSongs() {
    var list = $("song-liste");
    list.innerHTML = "";
    Array.prototype.forEach.call(document.querySelectorAll("[data-stufe]"), function (b) {
      var on = Number(b.getAttribute("data-stufe")) === diff;
      b.classList.toggle("is-an", on); b.setAttribute("aria-pressed", on ? "true" : "false");
    });
    SONGS.forEach(function (s, i) {
      var open = unlocked(i), best = save.best[s.id + "-" + diff], b = document.createElement("button");
      b.type = "button"; b.className = "songkarte" + (i === pickSong ? " is-an" : "") + (open ? "" : " is-zu");
      b.setAttribute("data-song", String(i));
      b.setAttribute("aria-pressed", i === pickSong ? "true" : "false");
      if (!open) b.disabled = true;
      var stars = best ? "★★★★★".slice(0, best.stars) + "☆☆☆☆☆".slice(0, 5 - best.stars) : "☆☆☆☆☆";
      b.innerHTML = '<span class="songkarte__nr">' + (open ? i + 1 : "?") + '</span>' +
        '<span class="songkarte__titel"></span><span class="songkarte__stil"></span>' +
        '<span class="songkarte__best"></span>';
      b.querySelector(".songkarte__titel").textContent = s.title;
      b.querySelector(".songkarte__stil").textContent = open ? s.style + " · " + s.level + " · " + s.bpm + " BPM · " + seconds(s) + " Min." : "Noch zu: spiel zuerst «" + SONGS[i - 1].title + "» zu Ende.";
      b.querySelector(".songkarte__best").textContent = open ? stars + (best ? "  Rekord: " + best.score.toLocaleString("de-CH") + (best.full ? " · makellos" : "") : "  noch kein Rekord") : "";
      list.appendChild(b);
    });
    $("song-start").textContent = "«" + SONGS[pickSong].title + "» spielen";
  }

  var previewTimer = 0;
  function preview(s) {                           // a few bars of the song, after a click
    unlockAudio();
    if (!ac || ac.state !== "running") return;
    newBus();
    window.clearTimeout(previewTimer);
    try {
      var built = build(s), start = ac.currentTime + 0.08 - built.spb * 4, stop = built.spb * 4 * 5;
      built.events.forEach(function (e) { if (e.t >= built.spb * 4 && e.t < stop) playEvent(s, e, start + e.t); });
    } catch (err) {}
  }

  function fillRecords() {
    var box = $("rekord-liste"), any = false;
    box.innerHTML = "";
    SONGS.forEach(function (s) {
      DIFFS.forEach(function (d, di) {
        var best = save.best[s.id + "-" + di];
        if (!best) return;
        any = true;
        var li = document.createElement("li");
        li.textContent = "«" + s.title + "», " + d.name + ": " + best.score.toLocaleString("de-CH") + " Punkte, " + best.stars + " von 5 Sternen, " + best.acc + " % getroffen, längste Serie " + best.combo + (best.full ? ", makellos" : "");
        box.appendChild(li);
      });
    });
    if (!any) { var none = document.createElement("li"); none.textContent = "Noch keine Bestleistung. Der erste Auftritt wartet!"; box.appendChild(none); }
    var ach = $("erfolg-liste");
    ach.innerHTML = "";
    ACHIEVEMENTS.forEach(function (a) {
      var li = document.createElement("li");
      li.className = save.ach[a.id] ? "is-da" : "";
      li.textContent = (save.ach[a.id] ? "★ " : "☆ ") + a.name + ": " + a.text;
      ach.appendChild(li);
    });
  }

  function fillSettings() {
    $("latenz-wert").textContent = (save.latency > 0 ? "+" : "") + save.latency + " ms";
  }

  document.addEventListener("click", function (event) {
    var t = event.target.closest ? event.target.closest("button, a") : null;
    if (!t) return;
    unlockAudio();
    var go = t.getAttribute("data-zeige"), n;
    if (go) { if (phase !== "pause") { if (run && phase !== "play") quit(); showLayer(go); } blip(); return; }
    if (t.hasAttribute("data-stufe")) { diff = Number(t.getAttribute("data-stufe")); fillSongs(); blip(); return; }
    if (t.hasAttribute("data-song")) {
      pickSong = Number(t.getAttribute("data-song")); fillSongs(); preview(SONGS[pickSong]);
      var again = document.querySelector('[data-song="' + pickSong + '"]');
      if (again) again.focus({ preventScroll: true });
      return;
    }
    if (t.id === "song-start") { window.clearTimeout(previewTimer); startSong(SONGS[pickSong], diff); return; }
    if (t.id === "probe" || t.id === "probe-2") { startSong(PROBE, 1); return; }
    if (t.hasAttribute("data-latenz")) { save.latency = Math.max(-300, Math.min(300, save.latency + Number(t.getAttribute("data-latenz")))); store(); fillSettings(); return; }
    if (t.id === "pause-knopf") { if (phase === "play") pause(); else resume(); return; }
    if (t.id === "weiter") { resume(); return; }
    if (t.id === "neu" || t.id === "erg-nochmal") { var s = song, d = diff; quit(); startSong(s, d); return; }
    if (t.id === "aufhoeren") { quit(); showLayer("songs"); return; }
    if (t.id === "erg-weiter") { n = song.probe ? 0 : SONGS.indexOf(song) + 1; quit(); pickSong = Math.min(n, SONGS.length - 1); startSong(SONGS[pickSong], song.probe ? 0 : diff); return; }
    if (t.id === "erg-songs") { quit(); showLayer("songs"); return; }
  });

  /* keys: 1 2 3 4 for the lanes (top row or number pad), space bar, and the arrows in the menus */
  function laneOfKey(event) {
    var k = String(event.key), m = /^(?:Digit|Numpad)([1-4])$/.exec(event.code || "");
    var n = /^[1-4]$/.test(k) ? Number(k) : m ? Number(m[1]) : 0;
    return n >= 1 && n <= laneCount() ? n - 1 : n ? -2 : -1;      // -2: a lane that is closed on this difficulty
  }
  function isSpace(event) { return event.key === " " || event.code === "Space"; }
  var ARROW = { ArrowLeft: -1, ArrowUp: -1, ArrowRight: 1, ArrowDown: 1 };
  document.addEventListener("keydown", function (event) {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    if (phase === "play") {
      if (isSpace(event)) { event.preventDefault(); if (!event.repeat) spotlight(); return; }   // always, whatever was clicked last
      var lane = laneOfKey(event);
      if (lane !== -1) event.preventDefault();
      if (lane >= 0 && !event.repeat && !down[lane]) { down[lane] = true; press(lane); }
      return;
    }
    var layer = openLayer();
    if (!layer) return;
    var items = menuItems(layer), at = items.indexOf(document.activeElement), dir = ARROW[event.key];
    if (dir) {
      event.preventDefault();
      if (!items.length) return;
      var next = items[at < 0 ? (dir > 0 ? 0 : items.length - 1) : (at + dir + items.length) % items.length];
      next.focus(); blip();
    } else if (isSpace(event)) {
      event.preventDefault();
      if (event.repeat) return;
      if (at >= 0) items[at].click(); else if (items.length) items[0].focus();
    }
  });
  document.addEventListener("keyup", function (event) {
    if (isSpace(event)) event.preventDefault();     // so a focused button is not pressed a second time
    var lane = laneOfKey(event);
    if (lane >= 0 && down[lane]) { down[lane] = false; release(lane); }
  });
  function allUp() { for (var i = 0; i < 4; i++) if (down[i]) { down[i] = false; release(i); } }
  window.addEventListener("blur", allUp);
  document.addEventListener("visibilitychange", function () { if (document.hidden) { allUp(); pause(); } });

  /* tapping the lanes on the picture works too */
  var fingers = {};
  canvas.addEventListener("pointerdown", function (event) {
    if (phase !== "play") return;
    event.preventDefault();
    var box = canvas.getBoundingClientRect(), x = (event.clientX - box.left) / box.width * G.W, y = (event.clientY - box.top) / box.height * G.H;
    if (y < G.top) return;
    var lane = Math.floor(((x - G.cx) / half(Math.min(y, G.H)) + 1) * 2);
    if (lane < 0 || lane > 3) return;
    fingers[event.pointerId] = lane;
    if (!down[lane]) { down[lane] = true; press(lane); }
  });
  function fingerUp(event) {
    var lane = fingers[event.pointerId];
    if (lane === undefined) return;
    delete fingers[event.pointerId];
    if (down[lane]) { down[lane] = false; release(lane); }
  }
  canvas.addEventListener("pointerup", fingerUp);
  canvas.addEventListener("pointercancel", fingerUp);

  showLayer("start");
  window.requestAnimationFrame(tick);

  /* straight into a song, for trying things out */
  var wantSong = query("song"), wantDiff = Number(query("stufe"));
  if (wantSong !== null) {
    var chosen = wantSong === "probe" ? PROBE : SONGS[Math.max(0, Math.min(SONGS.length - 1, Number(wantSong) || 0))];
    startSong(chosen, wantDiff >= 0 && wantDiff <= 2 ? wantDiff : 1);
  }
})();
