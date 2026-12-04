/* =====================================================================
   DARLINGS – mini game «The Charming Churro – Born to Perform»

   A rhythm game and a stage career. Notes run down four lanes towards the
   hit line; press the lane's number key (1 2 3 4, or tap the lane) exactly
   when a note arrives. Every note is one of her dance steps. Long notes are
   held (poses), two notes at once are pressed together (turns), star notes
   fill the Spotlight (space bar).

   The game is split into several files (all in js/):
     spiel-charming-churro-lieder.js     the songs
     spiel-charming-churro-karriere.js   chapters, levels, dance moves, dialogue
     spiel-charming-churro-musik.js      music, notes to hit, the band
     spiel-charming-churro-tanz.js       her dancing, the others, the stages
     spiel-charming-churro.js            this file: playing and scoring
     spiel-charming-churro-bild.js       drawing the highway and the scores
     spiel-charming-churro-menue.js      the screens: career, songs, results
     spiel-charming-churro-studio.js     the dance studio and the Tanzbuch

   Keys: 1 2 3 4 for the lanes, space bar for the Spotlight, arrows and space
   bar in the menus. Nothing else. On a phone or tablet the stage fills the
   screen and glass buttons with the same names lie on top (js/spiel-tasten.js).

   For trying things out, add to the address:
     ?alle=1            every level, song and dance move is open
     ?kapitel=4         the career opens at chapter 4
     ?level=4-3         start level 4-3 straight away (&szene=0: without talking)
     ?song=2&stufe=1    start song 2 of the list (or "probe") on difficulty 1 (0 to 2)
     ?modus=duett       with ?song=: duet; also duell, geist
     ?studio=1, ?tanzbuch=1
     ?auto=1            the game plays itself perfectly (?auto=2: but leaves the Spotlight to you)
     ?ab=40             start 40 seconds into the song
     ?tasten=1          show the touch buttons on a computer
   ===================================================================== */
(function () {
  "use strict";

  var M = window.ChurroMusik, T = window.ChurroTanz, LI = window.ChurroLieder, KA = window.ChurroKarriere;
  var C = window.ChurroSpiel = window.ChurroSpiel || {};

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
  var BONUS = { stille: 300, solo: 1000, gold: 100, gleich: 100 };
  function multiplier(combo) { return combo >= 30 ? 4 : combo >= 20 ? 3 : combo >= 10 ? 2 : 1; }

  var ACHIEVEMENTS = [
    { id: "erster", name: "Erster Auftritt", text: "Den ersten Song zu Ende gespielt." },
    { id: "takt", name: "Im richtigen Takt", text: "90 % der Noten getroffen." },
    { id: "star", name: "Bühnenstar", text: "30 Noten in Folge getroffen." },
    { id: "ovation", name: "Standing Ovation", text: "Fünf Sterne geholt." },
    { id: "makellos", name: "Makellos", text: "Einen Song ohne verpasste Note gespielt." },
    { id: "rampe", name: "Im Rampenlicht", text: "Das Rampenlicht eingeschaltet." },
    { id: "echo", name: "Echo-Profi", text: "Einen Echo-Tanz ohne Fehler nachgetanzt." },
    { id: "stille", name: "Stille ist Gold", text: "Bei allen Pausen eines Songs stillgehalten." },
    { id: "solo", name: "Solo-Star", text: "Ein Solo ganz geschafft." },
    { id: "partner", name: "Tanzpartnerin", text: "Mit allen fünf DARLINGS getanzt." },
    { id: "zugabe", name: "Zugabe!", text: "Eine Zugabe getanzt." },
    { id: "choreo", name: "Choreografin", text: "Eine eigene Choreografie getanzt." },
    { id: "duett", name: "Gemeinsam stark", text: "Ein Tanzduett zu zweit gespielt." },
    { id: "geist", name: "Schneller als der Geist", text: "Den eigenen Rekord-Geist geschlagen." },
    { id: "queen", name: "Queen of the Stage", text: "Die ganze Karriere geschafft." },
    { id: "tanzbuch", name: "Volles Tanzbuch", text: "Alle Tänze entdeckt." }
  ];
  var STAR_LINES = ["", "Jeder grosse Auftritt beginnt mit Übung!", "Schon richtig gut im Takt!", "Das Publikum ist begeistert!", "Ein echter Bühnenstar!", "Was für ein Auftritt!"];
  var MOOD_WORDS = [[0.2, "Ruhig"], [0.4, "Neugierig"], [0.6, "Gut gelaunt"], [0.8, "Begeistert"], [0.95, "Jubel!"], [9, "Standing Ovation!"]];

  function $(id) { return document.getElementById(id); }
  function query(name) { var m = new RegExp("[?&]" + name + "=([^&]+)").exec(window.location.search); return m ? decodeURIComponent(m[1]) : null; }
  var AUTO = query("auto") === "1" || query("auto") === "2";
  var ALLE = query("alle") === "1";
  var START_AT = Math.max(0, Number(query("ab")) || 0);
  var TEMPO = Math.max(1, Number(query("tempo")) || 1);          // for the automatic tests: time runs faster, without sound

  var SONGS = LI.SONGS, SONG = {}, LVL = {}, ZUG = {};
  SONGS.forEach(function (s) { SONG[s.id] = s; });
  KA.LEVEL.forEach(function (l, i) { LVL[l.id] = l; l.nr = i; });
  KA.ZUEGE.forEach(function (z, i) { ZUG[z.id] = z; z.nr = i; });

  /* ---------- what is remembered in this browser ---------- */
  /* ?mini=1: the simple mini game «Bühne frei!» from the cookie card on the homepage.
     It keeps its own small save (best scores), so the career's save stays untouched;
     only the sound delay from the settings is borrowed. */
  var MINI = query("mini") === "1";
  var STORE = MINI ? "darlings-mini-cc-v1" : "darlings-churro-v1";
  var save = { best: {}, done: {}, ach: {}, latency: 0, kar: {}, zuege: {}, heard: {}, choreos: [], geist: {}, stufe: MINI ? 0 : 1 };
  try {
    if (MINI) { var full0 = JSON.parse(window.localStorage.getItem("darlings-churro-v1") || "null"); if (full0 && isFinite(full0.latency)) save.latency = Math.max(-300, Math.min(300, Number(full0.latency))); }
    var raw = JSON.parse(window.localStorage.getItem(STORE) || "null");
    if (raw && typeof raw === "object") {
      ["best", "done", "ach", "kar", "zuege", "heard", "geist"].forEach(function (k) { if (raw[k] && typeof raw[k] === "object") save[k] = raw[k]; });
      if (Array.isArray(raw.choreos)) save.choreos = raw.choreos.slice(0, 6);
      if (isFinite(raw.latency)) save.latency = Math.max(-300, Math.min(300, Number(raw.latency)));
      if (raw.stufe === 0 || raw.stufe === 1 || raw.stufe === 2) save.stufe = raw.stufe;
    }
  } catch (err) {}
  function store() { try { window.localStorage.setItem(STORE, JSON.stringify(save)); } catch (err) {} }

  function hasMove(id) { var z = ZUG[id]; return !!z && (ALLE || z.kap === 0 || !!save.zuege[id]); }
  function levelOpen(i) { return ALLE || i === 0 || !!save.kar[KA.LEVEL[i - 1].id]; }
  function songOpen(s) {
    var i = SONGS.indexOf(s);
    if (ALLE || save.heard[s.id] || save.done[s.id]) return true;
    return i === 0 || (i < 4 && !!save.done[SONGS[i - 1].id]);
  }

  /* ---------- songs made for a level, an encore or a choreography ---------- */
  function levelSong(l) {
    var parts = l.medley ? l.medley.map(function (p) { return { src: SONG[p.song], form: p.form, bpmAdd: 0 }; })
      : [{ src: SONG[l.song], form: SONG[l.song].form, bpmAdd: 0 }];
    return { id: "level-" + l.id, title: l.titel, level: l, parts: parts, marks: l.marks || {}, stage: l.buehne, licht: l.licht, spotFill: 0.5 };
  }
  function zugabeSong(l) {
    var z = l.zugabe, src = SONG[z.song];
    return { id: "zugabe-" + l.id, title: "Zugabe: " + src.title, level: l, parts: [{ src: src, form: z.form, bpmAdd: z.bpm || 0 }], marks: {}, stage: l.buehne, licht: l.licht, spotFill: 1 };
  }
  function freiSong(s) { return { id: s.id, title: s.title, parts: M.partsOf(s), marks: {}, stage: s.stage, licht: s.stage === "museum" ? "nacht" : s.stage === "see" ? "" : "abend", spotFill: s.spotFill || 0.5, probe: s.probe, src: s }; }

  /* ---------- the picture: sizes for a wide screen and for an upright phone ---------- */
  var canvas = $("wand"), ctx = canvas.getContext("2d");
  var G = null, SCALE = 2;
  var TOUCH = window.DarlingsTasten && window.DarlingsTasten.touch ? window.DarlingsTasten : null;
  var stage = canvas.parentNode;
  function isFull() { return document.documentElement.classList.contains("tasten-vollbild"); }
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
            churro: { x: 84, y: 296, h: 176 }, partner: { x: 410, y: 300, h: 120 }, fans: [{ x: 410, y: 300, h: 92 }] }
        : { upright: false, W: W, H: 600, cx: cx, top: 84, hit: hit, wTop: 58, wHit: 178, floor: 474,
            churro: { x: 196 + shift, y: 466, h: 300 }, partner: { x: 88 + shift, y: 470, h: 214 },
            fans: [{ x: 44, y: 612, h: 116 }, { x: 118, y: 614, h: 122 }, { x: 196, y: 612, h: 134 }, { x: 276, y: 614, h: 122 }, { x: 350, y: 612, h: 112 }]
              .map(function (f) { f.x += shift; return f; }) };
      G.key = key; G.mode = mode;
      canvas.width = G.W * SCALE; canvas.height = G.H * SCALE;
      document.documentElement.style.setProperty("--churro-ratio", String(G.W / G.H));
      document.body.classList.toggle("is-hochkant", upright);
    }
    if (full) {
      var room2 = upright ? Math.max(vh * 0.5, vh - 190) : vh, cw = Math.floor(Math.min(vw, room2 * G.W / G.H));
      canvas.style.setProperty("width", cw + "px", "important");
      canvas.style.setProperty("height", Math.floor(cw * G.H / G.W) + "px", "important");
    }
    placeKeys();
  }
  window.addEventListener("orientationchange", function () { window.setTimeout(layout, 400); });
  function placeKeys() {
    var root = document.documentElement, on = isFull() && root.classList.contains("tasten-an") && phase === "play";
    root.classList.toggle("churro-geteilt", on && G.mode === "geteilt");
    root.classList.toggle("churro-reihe", on && G.mode === "reihe");
    root.classList.toggle("churro-unten", on && G.upright);
    if (!on || G.mode !== "reihe") return;
    var box = canvas.getBoundingClientRect(), k = box.width / G.W, vh = window.innerHeight, lanes = laneCount();
    var slope = (G.wHit - G.wTop) / (G.hit - G.top), top, bottom, h, y;
    if (G.upright) { bottom = 12; h = Math.max(56, Math.min(200, vh - box.bottom - 82)); y = G.H; }
    else { top = box.top + (G.hit + 32) * k; bottom = Math.max(6, vh - box.bottom + 6); h = Math.max(44, vh - bottom - top); y = G.H - 30; }
    var hw = (G.wHit + slope * (y - G.hit)) * k, left = box.left + G.cx * k - hw;
    root.style.setProperty("--reihe-l", Math.max(4, left) + "px");
    root.style.setProperty("--reihe-w", Math.min(window.innerWidth - 8, hw * 2 * lanes / 4) + "px");
    root.style.setProperty("--reihe-b", bottom + "px");
    root.style.setProperty("--reihe-h", h + "px");
    root.style.setProperty("--reihe-n", String(lanes));
  }
  function laneCount() { return run && run.lanes ? run.lanes : 4; }
  function touchPlay(on) {
    if (!TOUCH) return;
    if (on) {
      TOUCH.voll(stage, true);
      if (phase === "show") TOUCH.zeige({ pfeile: false, leer: "Stopp" });
      else TOUCH.zeige({ pfeile: false, leer: "★ Leertaste",
        extra: LANES.slice(0, laneCount()).map(function (l) { return { key: l.key, label: l.key, farbe: l.hex, name: l.name + "e Bahn, Taste " + l.key }; }) });
      document.documentElement.classList.toggle("churro-drei", laneCount() === 3);
    } else TOUCH.aus();
    layout();
  }
  function touchEnd() { if (!TOUCH) return; TOUCH.aus(); TOUCH.voll(stage, false); layout(); }

  /* ---------- the state of a performance ---------- */
  var phase = "menu";               // menu | play | show | pause | done
  var run = null;
  var down = [false, false, false, false];
  var useAudio = false, t0 = 0, pausedTotal = 0, pauseAt = 0;
  function ac() { return M.ctx(); }
  function clock() { return useAudio ? ac().currentTime : (performance.now() / 1000 - pausedTotal) * TEMPO; }
  function songNow() {
    var lat = save.latency / 1000, a = ac();
    if (useAudio) lat += Math.min(0.2, Math.max(0, a.outputLatency || a.baseLatency || 0));
    return clock() - t0 - lat;
  }

  /* Start something. cfg: { song (made by levelSong, zugabeSong, freiSong, or a choreography), diff,
     modus: frei | karriere | zugabe | probe | duell | duett | geist | studio | show, level, spieler, choreo, notes, endAt }
     Browsers wake the sound up a moment after the first click, so wait for that (never long). */
  var starting = false;
  function start(cfg) {
    if (starting) return;
    M.unlockAudio();
    var a = ac();
    if (a && a.state !== "running" && a.resume) {
      starting = true;
      var go = function () { if (starting) { starting = false; begin(cfg); } };
      try { a.resume().then(go, go); } catch (err) {}
      window.setTimeout(go, 2000);
    } else begin(cfg);
  }
  function begin(cfg) {
    var song = cfg.song, built = M.build(song), diff = cfg.diff;
    var lanes = cfg.modus === "duett" ? 4 : diff === 0 && !song.probe ? 3 : 4;
    var chart = cfg.notes ? cfg.notes.map(function (n) { var c = {}; for (var k in n) if (n.hasOwnProperty(k)) c[k] = n[k]; return c; })
      : cfg.modus === "show" ? [] : M.makeChart(song, diff, { duett: cfg.modus === "duett" });
    if (START_AT) chart = chart.filter(function (n) { return n.t >= START_AT + 1; });
    M.unlockAudio(); M.newBus();
    useAudio = TEMPO === 1 && !!ac() && ac().state === "running";
    pausedTotal = 0;
    t0 = clock() + 0.7 - START_AT;
    var level = cfg.level || null, partner = level && level.partner ? level.partner : null;
    run = {
      cfg: cfg, song: song, built: built, notes: chart, diff: diff, lanes: lanes, first: 0, ev: 0,
      total: chart.filter(function (n) { return !n.demo; }).length,
      score: 0, combo: 0, maxCombo: 0, counts: [0, 0, 0, 0], mood: 0.5,
      spot: 0, spotUntil: -1, spotUses: 0, spotBeat: -1, phrases: {}, holding: [null, null, null, null],
      say: null, sayAt: 0, flash: [-9, -9, -9, -9], pflash: [-9, -9, -9, -9], rings: [], toasts: [], fx: new T.Effekte(),
      move: null, pm: {}, missAt: -9, lastImpro: -9, ended: false, endAt: cfg.endAt || 0,
      partner: partner, breaks: [], solos: {}, duoRun: 0, echoNotes: 0, echoMiss: 0, beatSeen: -1, barSeen: 0, timeline: [],
      ghost: null, tanz: tanzset(level), seed: 1, banner: null, stolper: 0
    };
    run.spiegel = !!(level && !partner && !level.rufer && /e/.test(JSON.stringify(level.marks || {})));
    if (cfg.modus === "geist" || cfg.modus === "frei" || cfg.modus === "karriere") {
      var g = save.geist[bestKey(cfg)];
      if (Array.isArray(g) && g.length) run.ghost = g;
    }
    built.bars.forEach(function (bar) {
      if (!bar.brk) return;
      var last = run.breaks[run.breaks.length - 1];
      if (last && last.sec === bar.sec) last.t1 = bar.t0 + bar.beats * bar.spb;
      else run.breaks.push({ sec: bar.sec, t0: bar.t0, t1: bar.t0 + bar.beats * bar.spb, pressed: false, done: false });
    });
    while (run.ev < built.events.length && built.events[run.ev].t < START_AT) run.ev++;
    chart.forEach(function (n) {
      n.state = 0;                                // 0 coming, 1 hit, 2 missed, 3 being held, 4 played by the partner
      if (n.demo) return;
      if (n.phrase >= 0) { var p = run.phrases[n.phrase] || (run.phrases[n.phrase] = { total: 0, hit: 0, failed: false }); p.total++; }
      if (n.solo !== undefined) { var s = run.solos[n.solo] || (run.solos[n.solo] = { total: 0, hit: 0, failed: false, done: false }); s.total++; }
      if (n.mem) run.echoNotes++;
    });
    down = [false, false, false, false];
    phase = cfg.modus === "show" ? "show" : "play";
    if (C.ui) C.ui.zeige(null);
    document.body.classList.add("is-live");
    touchPlay(true);
    syncButtons();
    try { canvas.focus({ preventScroll: true }); } catch (err) {}
  }
  function bestKey(cfg) { return (cfg.level && cfg.modus !== "zugabe" ? "level-" + cfg.level.id : cfg.song.id) + "-" + cfg.diff; }

  /* Which of her moves fit this level: the ones she has learned up to here. */
  function tanzset(level) {
    var kap = level ? level.kap : 9, own = KA.ZUEGE.filter(function (z) { return hasMove(z.id) && z.kap <= kap; });
    function latest(test, fallback) { var l = own.filter(test); return l.length ? l.slice(-3).map(function (z) { return z.id; }) : fallback; }
    var steps = latest(function (z) { return Array.isArray(z.noten) && z.noten.length === 1 && z.id.indexOf("schritt") !== 0; }, ["dreh", "pose"]);
    return {
      lanes: ["schritt-l", steps[steps.length - 1], steps[Math.max(0, steps.length - 2)], "schritt-r"],
      chord: latest(function (z) { return Array.isArray(z.noten) && z.noten.length === 2; }, ["dreh"]),
      hold: latest(function (z) { return !Array.isArray(z.noten); }, ["pose"]),
      routine: own.slice(-5).map(function (z) { return z.id; }).concat(["dreh"])
    };
  }
  function pick(list, seed) { return list[Math.abs(seed) % list.length]; }

  /* her dance */
  function churroPos() {
    var c = G.churro, p = run && ((run.partner && run.partner !== "alle") || run.spiegel) && !G.upright;
    return { x: c.x + (p ? 46 : 0), y: c.y, h: c.h };
  }
  function startMove(id, ms) {
    run.move = { id: id, at: performance.now(), dur: Math.max(220, ms) };
    var f = T.zugForm(id, 0.5), c = churroPos();
    if (f.fx) run.fx.emit(f.fx, c.x, c.y - c.h * 0.55, f.fx === "konfetti" ? 14 : 7, G.upright ? 0.7 : 1);
  }
  function partnerMove(who, ms) { run.seed++; run.pm[who] = { at: performance.now(), dur: Math.max(260, ms), seed: run.seed }; }
  function caller(n) {
    var l = run.cfg.level, r = l && l.rufer;
    if (r === "reihum") return ["gs", "bb", "dv", "noir", "sh"][Math.floor(n.bar / 2) % 5];
    if (r) return r;
    if (run.partner && run.partner !== "alle") return run.partner;
    return "spiegel";
  }
  function nextGap(n) {
    for (var i = run.notes.indexOf(n) + 1; i < run.notes.length; i++) { var m = run.notes[i]; if (!m.demo && m.t > n.t + 0.01) return m.t - n.t; }
    return 1;
  }
  function danceFor(n, chord) {
    var spb = run.built.bars[n.bar] ? run.built.bars[n.bar].spb : run.built.spb, z = run.tanz, id, ms;
    if (n.zug) { id = n.zug; ms = n.end ? (n.end - n.t) * 1000 + 120 : spb * 1000 * (chord ? 1.1 : 0.95); }
    else if (n.end) { id = pick(z.hold, run.combo); ms = (n.end - n.t) * 1000 + 120; }
    else if (chord) { id = pick(z.chord, run.combo); ms = Math.max(400, spb * 1000 * 1.1); }
    else if (n.free) { id = pick(z.routine, Math.floor(Math.random() * 99)); ms = spb * 1000; }
    else if (run.combo && run.combo % 8 === 0) { id = pick(z.routine, run.combo / 8); ms = spb * 2000; toast("Routine: «" + ZUG[id].name + "»", "#FBE79A"); }
    else { id = z.lanes[Math.min(3, n.lane === run.lanes - 1 ? 3 : n.lane)]; ms = Math.min(spb * 1000 * 1.05, Math.max(280, nextGap(n) * 950)); }
    startMove(id, ms);
  }
  function toast(text, colour) { run.toasts.push({ text: text, colour: colour || "#FFE14A", at: performance.now() }); if (run.toasts.length > 4) run.toasts.shift(); }

  function sayJudge(text, colour, lane) { run.say = { text: text, colour: colour, lane: lane }; run.sayAt = performance.now(); }
  function mult() { return multiplier(run.combo) * (songNow() < run.spotUntil ? 2 : 1); }

  function judge(note, delta, t) {
    var win = DIFFS[run.diff].win, a = Math.abs(delta), grade = a <= win[0] ? 0 : a <= win[1] ? 1 : 2;
    note.state = note.end ? 3 : 1;
    if (note.end) { run.holding[note.lane] = note; note.heldTo = t; }
    run.counts[grade]++;
    run.combo++; run.maxCombo = Math.max(run.maxCombo, run.combo);
    run.score += POINTS[grade] * mult();
    run.mood = Math.min(1, run.mood + (grade === 0 ? 0.03 : 0.02));
    var spot = songNow() < run.spotUntil;
    sayJudge(note.free ? "FREESTYLE!" : ["PERFEKT!", "SUPER!", "GUT!"][grade], note.free ? "#F58BB4" : ["#FFE14A", "#9BDC3A", "#8CC4F2"][grade], note.lane);
    run.rings.push({ lane: note.lane, at: performance.now(), big: grade === 0 });
    if (note.gold && grade === 0) { run.score += BONUS.gold * mult(); toast("GOLDRICHTIG! +" + BONUS.gold * mult(), "#FFE14A"); M.blip("bonus"); }
    if (note.phrase >= 0) {
      var p = run.phrases[note.phrase];
      p.hit++;
      if (p.hit === p.total && !p.failed) { run.spot = Math.min(1, run.spot + (run.song.spotFill || 0.5)); syncButtons(); }
    }
    if (note.solo !== undefined) {
      var s = run.solos[note.solo];
      s.hit++;
      if (s.hit === s.total && !s.failed && !s.done) {
        s.done = true; run.score += BONUS.solo; run.soloDone = true; var jubel = true;
        toast("SOLO GEMEISTERT! +" + BONUS.solo, "#FFE14A"); M.blip("bonus");
        var c0 = churroPos(); run.fx.regen(0, G.cx - G.wTop, 0, 40); run.fx.emit("stern", c0.x, c0.y - c0.h * 0.6, 16);
      }
    }
    var chord = run.notes.some(function (n) { return n !== note && !n.demo && Math.abs(n.t - note.t) < 0.001; });
    if (!spot) {
      danceFor(note, chord);
      var spb = run.built.bars[note.bar] ? run.built.bars[note.bar].spb : run.built.spb;
      if (jubel) startMove("jubel", spb * 2000);                                       // a mastered solo: her spin with the golden rings
      else if (run.combo % 25 === 0 && !note.end) startMove("kuss", spb * 1600);      // every 25 in a row: a kiss to the audience
    }
    if (note.duo) {
      run.duoRun++;
      if (run.partner === "alle") ["gs", "bb", "dv", "noir", "sh"].forEach(function (w) { partnerMove(w, 520); });
      else if (run.partner) partnerMove(run.partner, run.move ? run.move.dur : 450);
      if (run.duoRun % 4 === 0) { run.score += BONUS.gleich; toast("Im Gleichschritt! +" + BONUS.gleich, "#F58BB4"); }
    } else if (run.partner === "alle" && run.combo % 2 === 0) partnerMove(pick(["gs", "bb", "dv", "noir", "sh"], run.combo), 480);
    if (run.combo >= 10 && run.combo % 5 === 0) { var c = churroPos(); run.fx.emit("herz", c.x + c.h * 0.3, c.y - c.h, 2, 0.8); }
  }

  function miss(note) {
    note.state = 2;
    run.counts[3]++;
    run.combo = 0; run.duoRun = 0;
    run.mood = Math.max(0.06, run.mood - 0.05);
    run.missAt = performance.now();
    if (note.phrase >= 0) run.phrases[note.phrase].failed = true;
    if (note.solo !== undefined) run.solos[note.solo].failed = true;
    if (note.mem) run.echoMiss++;
    sayJudge("VERPASST!", "#FDE3DF", note.lane);
    if (run.partner === "sh") run.stolper = performance.now();
    // she is far too professional to stop: she improvises
    if (performance.now() - run.lastImpro > 1800 && Math.random() < 0.6) {
      run.lastImpro = performance.now();
      var r = run;
      window.setTimeout(function () { if (run === r && phase === "play") { startMove(Math.random() < 0.5 ? "huefte" : "zwinker", 520); toast("Improvisiert!", "#FBE79A"); } }, 260);
    }
  }

  function inBreak(t) { for (var i = 0; i < run.breaks.length; i++) { var b = run.breaks[i]; if (t >= b.t0 && t < b.t1) return b; } return null; }

  function press(lane, t) {
    if (phase !== "play" || !run) return;
    if (t === undefined) t = songNow();
    run.flash[lane] = performance.now();
    var b = inBreak(t);
    if (b && !b.pressed) { b.pressed = true; toast("Psst! Ganz still …", "#FDE3DF"); }
    var good = DIFFS[run.diff].win[2], i, n;
    for (i = run.first; i < run.notes.length; i++) {
      n = run.notes[i];
      if (n.t - t > good) break;
      if (!n.demo && n.state === 0 && (n.lane === lane || n.free) && Math.abs(n.t - t) <= good) { judge(n, t - n.t, t); return; }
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
    M.blip("spot"); M.blip("jubel");
    run.fx.regen(0, G.cx - G.wTop - 10, 0, 50);
    syncButtons();
  }
  function syncButtons() {
    var ok = !!run && phase === "play" && run.spot >= 1 && songNow() >= run.spotUntil;
    var glass = document.querySelector(".taste--leer");
    if (glass) glass.classList.toggle("is-bereit", ok);
  }

  /* The sound woke up late: let the band join in now, exactly where the song is. */
  function adoptAudio() {
    var a = ac();
    if (TEMPO > 1 || useAudio || !a || a.state !== "running" || (phase !== "play" && phase !== "show") || !run) return;
    var pos = clock() - t0;
    useAudio = true;
    t0 = a.currentTime - pos;
  }

  function step(t) {
    var built = run.built, good = DIFFS[run.diff].win[2], i, n, lane, now = performance.now();
    // the band, a little ahead of time
    while (run.ev < built.events.length && built.events[run.ev].t < clock() - t0 + 0.25) {
      var e = built.events[run.ev++];
      if (run.endAt && e.t > run.endAt) continue;
      if (useAudio) { try { var at = t0 + e.t; if (at > ac().currentTime - 0.03) M.playEvent(e, Math.max(at, ac().currentTime)); } catch (err) {} }
    }
    // in the Spotlight: a little glockenspiel on every beat
    var beat = Math.floor(M.beatAt(built, t));
    if (beat !== run.beatSeen) {
      run.beatSeen = beat;
      if (t < run.spotUntil && useAudio) {
        var bar = built.bars[M.barAt(built, t)];
        if (bar && bar.chord) { var tones = M.chordTones(bar.chord); try { M.playEvent({ kind: "glock", a: M.freq(72 + ((tones[beat % tones.length] + 12) % 12)), f: "" }, ac().currentTime + 0.01); } catch (err) {} }
      }
    }
    if (phase === "show") { if (t > run.endAt) finish(); return; }
    if (AUTO) {
      for (i = run.first; i < run.notes.length && run.notes[i].t <= t; i++) {
        n = run.notes[i];
        if (n.state === 0 && !n.demo) { down[n.lane] = true; press(n.lane, n.t); if (!n.end) down[n.lane] = false; }
      }
      if (run.spot >= 1 && query("auto") === "1") spotlight();
    }
    // notes the partner plays (call and response, echo)
    for (i = run.first; i < run.notes.length && run.notes[i].t <= t; i++) {
      n = run.notes[i];
      if (n.demo && n.state === 0) {
        n.state = 4; run.pflash[n.lane] = now;
        var who = caller(n);
        if (who === "spiegel") { run.mirror = { id: run.tanz.lanes[Math.min(3, n.lane === run.lanes - 1 ? 3 : n.lane)], at: now, dur: 420 }; }
        else partnerMove(who, 420);
      }
    }
    // long notes: points while they are held
    for (lane = 0; lane < 4; lane++) {
      n = run.holding[lane];
      if (!n) continue;
      var until = Math.min(t, n.end), spb = built.bars[n.bar] ? built.bars[n.bar].spb : built.spb;
      if (until > n.heldTo) { run.score += (until - n.heldTo) / spb * HOLD_POINTS * mult(); n.heldTo = until; }
      if (t >= n.end) { run.holding[lane] = null; n.state = 1; if (AUTO) down[lane] = false; run.rings.push({ lane: lane, at: now, big: true }); }
    }
    // notes that went by
    for (i = run.first; i < run.notes.length; i++) {
      n = run.notes[i];
      if (n.t > t - good) break;
      if (n.state === 0 && !n.demo) miss(n);
    }
    while (run.first < run.notes.length && run.notes[run.first].state !== 0 && run.notes[run.first].state !== 3 &&
           (run.notes[run.first].end || run.notes[run.first].t) < t - 1) run.first++;
    // breaks that are over
    run.breaks.forEach(function (b) {
      if (b.done || t < b.t1) return;
      b.done = true;
      if (!b.pressed) { run.score += BONUS.stille; toast("Stille gehalten! +" + BONUS.stille, "#9BDC3A"); M.blip("bonus"); }
    });
    // a new bar: remember the score for the record ghost
    var bi = M.barAt(built, t);
    while (run.barSeen < bi) { run.timeline[run.barSeen] = Math.round(run.score); run.barSeen++; }
    var end = run.endAt || built.duration + 0.4;
    if (run.endAt && t > run.endAt - 0.3) M.fadeOut(0.3);
    if (!run.ended && t > end) finish();
  }

  function stars() {
    if (!run.total) return 1;
    var c = run.counts, q = (c[0] + c[1] * 0.75 + c[2] * 0.5) / run.total;
    return q >= 0.95 ? 5 : q >= 0.85 ? 4 : q >= 0.7 ? 3 : q >= 0.5 ? 2 : 1;
  }

  function grant(id, fresh) { if (!save.ach[id]) { save.ach[id] = true; fresh.push(ACHIEVEMENTS.filter(function (a) { return a.id === id; })[0]); } }

  function finish() {
    run.ended = true;
    var cfg = run.cfg, wasShow = phase === "show";
    phase = "done";
    document.body.classList.remove("is-live");
    touchPlay(false);
    if (wasShow) { M.newBus(); var r0 = run; window.setTimeout(function () { if (run === r0 && C.ui) C.ui.ende({ cfg: cfg, show: true }); }, 400); return; }
    startMove("verbeugung", 1400);
    var c = run.counts, hit = c[0] + c[1] + c[2], acc = run.total ? Math.round(hit / run.total * 100) : 0;
    var st = stars(), score = Math.round(run.score), full = run.total > 0 && c[3] === 0, fresh = [], record = false, ghostBeaten = false;
    var res = { cfg: cfg, score: score, stars: st, acc: acc, combo: run.maxCombo, counts: c.slice(), full: full, fresh: fresh, line: STAR_LINES[st] };
    if (!AUTO && !cfg.song.probe && cfg.modus !== "duell" && cfg.modus !== "show") {
      run.timeline[run.barSeen] = score;
      if (cfg.modus !== "duett" && cfg.modus !== "studio") {
        var key = bestKey(cfg), old = save.best[key];
        if (run.ghost && score > run.ghost[run.ghost.length - 1]) ghostBeaten = true;
        if (!old || score > old.score) { save.best[key] = { score: score, stars: Math.max(st, old ? old.stars : 0), acc: acc, combo: run.maxCombo, full: full || !!(old && old.full) }; record = !!old || cfg.modus === "frei" || cfg.modus === "geist"; save.geist[key] = run.timeline.slice(); }
        else { old.stars = Math.max(old.stars, st); old.full = old.full || full; }
      }
      M.partsOf(cfg.song).forEach(function (p) { if (p.src && p.src.id) save.heard[p.src.id] = true; });
      if (cfg.song.src) save.done[cfg.song.src.id] = true;
      grant("erster", fresh);
      if (acc >= 90) grant("takt", fresh);
      if (run.maxCombo >= 30) grant("star", fresh);
      if (st === 5) grant("ovation", fresh);
      if (full) grant("makellos", fresh);
      if (run.spotUses > 0) grant("rampe", fresh);
      if (run.echoNotes > 0 && run.echoMiss === 0) grant("echo", fresh);
      if (run.breaks.length && run.breaks.every(function (b) { return !b.pressed; })) grant("stille", fresh);
      if (run.soloDone) grant("solo", fresh);
      if (cfg.modus === "zugabe") grant("zugabe", fresh);
      if (cfg.modus === "duett") grant("duett", fresh);
      if (cfg.modus === "studio") grant("choreo", fresh);
      if (ghostBeaten) grant("geist", fresh);
      if (cfg.modus === "karriere" && cfg.level) {
        var l = cfg.level, prev = save.kar[l.id];
        save.kar[l.id] = { stars: Math.max(st, prev ? prev.stars : 0), score: Math.max(score, prev ? prev.score : 0) };
        if (l.zug && !save.zuege[l.zug] && ZUG[l.zug].kap > 0) { save.zuege[l.zug] = true; res.neuerZug = ZUG[l.zug]; }
        res.zugabeOk = !!l.zugabe && st >= 3;
        res.erstesMal = !prev;
        var duos = { gs: 0, bb: 0, dv: 0, noir: 0, sh: 0 };
        KA.LEVEL.forEach(function (x) { if (save.kar[x.id] && duos[x.partner] !== undefined) duos[x.partner] = 1; });
        if (Object.keys(duos).every(function (k) { return duos[k]; })) grant("partner", fresh);
        if (KA.LEVEL.every(function (x) { return save.kar[x.id]; })) grant("queen", fresh);
      }
      if (KA.ZUEGE.every(function (z) { return z.kap === 0 || save.zuege[z.id]; })) grant("tanzbuch", fresh);
      store();
    }
    res.record = record; res.ghostBeaten = ghostBeaten;
    var r1 = run;
    window.setTimeout(function () { if (run === r1 && phase === "done" && C.ui) C.ui.ende(res); }, 1500);
  }

  function pause() {
    if (phase !== "play" && phase !== "show") return;
    if (phase === "show") { stopShow(); return; }
    phase = "pause";
    pauseAt = performance.now() / 1000;
    run.holding.forEach(function (n, lane) { if (n) release(lane); });
    if (useAudio) { try { ac().suspend(); } catch (err) {} }
    touchPlay(false);
    if (C.ui) C.ui.zeige("pause");
  }
  function resume() {
    if (phase !== "pause") return;
    pausedTotal += performance.now() / 1000 - pauseAt;
    if (useAudio) { try { ac().resume(); } catch (err) {} }
    phase = "play";
    if (C.ui) C.ui.zeige(null);
    touchPlay(true);
    syncButtons();
    try { canvas.focus({ preventScroll: true }); } catch (err) {}
  }
  function quit() {
    if (useAudio) { try { ac().resume(); } catch (err) {} }
    M.newBus();
    phase = "menu"; run = null;
    document.body.classList.remove("is-live");
    touchEnd();
  }
  function stopShow() { if (phase !== "show") return; run.endAt = Math.min(run.endAt, songNow()); finish(); }

  /* ---------- keys and fingers while playing ---------- */
  function laneOfKey(event) {
    var k = String(event.key), m = /^(?:Digit|Numpad)([1-4])$/.exec(event.code || "");
    var n = /^[1-4]$/.test(k) ? Number(k) : m ? Number(m[1]) : 0;
    return n >= 1 && n <= laneCount() ? n - 1 : n ? -2 : -1;      // -2: a lane that is closed on this difficulty
  }
  function isSpace(event) { return event.key === " " || event.code === "Space"; }
  document.addEventListener("keydown", function (event) {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    if (phase === "show") { if (isSpace(event)) { event.preventDefault(); if (!event.repeat) stopShow(); } return; }
    if (phase !== "play") return;
    if (isSpace(event)) { event.preventDefault(); if (!event.repeat) spotlight(); return; }
    var lane = laneOfKey(event);
    if (lane !== -1) event.preventDefault();
    if (lane >= 0 && !event.repeat && !down[lane]) { down[lane] = true; press(lane); }
    if (/^Arrow/.test(event.key)) event.preventDefault();
  }, true);
  document.addEventListener("keyup", function (event) {
    var lane = laneOfKey(event);
    if (lane >= 0 && down[lane]) { down[lane] = false; release(lane); }
  });
  function allUp() { for (var i = 0; i < 4; i++) if (down[i]) { down[i] = false; release(i); } }
  window.addEventListener("blur", allUp);
  document.addEventListener("visibilitychange", function () { if (document.hidden) { allUp(); pause(); } });
  var fingers = {};
  canvas.addEventListener("pointerdown", function (event) {
    if (phase === "show") { event.preventDefault(); stopShow(); return; }
    if (phase !== "play") return;
    event.preventDefault();
    var box = canvas.getBoundingClientRect(), x = (event.clientX - box.left) / box.width * G.W, y = (event.clientY - box.top) / box.height * G.H;
    if (y < G.top) return;
    var half = G.wTop + (G.wHit - G.wTop) * (Math.min(y, G.H) - G.top) / (G.hit - G.top);
    var lane = Math.floor(((x - G.cx) / half + 1) * 2);
    if (lane < 0 || lane >= laneCount()) return;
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

  layout();
  window.addEventListener("resize", layout);

  /* ---------- shared with the drawing, the screens and the studio ---------- */
  C.fehler = [];
  window.addEventListener("error", function (e) { C.fehler.push(String(e.message) + " @" + (e.filename || "").split("/").pop() + ":" + e.lineno); });
  C.LANES = LANES; C.DIFFS = DIFFS; C.SPOT_SECONDS = SPOT_SECONDS; C.ACHIEVEMENTS = ACHIEVEMENTS; C.MOOD_WORDS = MOOD_WORDS;
  C.SONGS = SONGS; C.SONG = SONG; C.LVL = LVL; C.ZUG = ZUG; C.PROBE = LI.PROBE; C.ALBEN = LI.ALBEN;
  C.KAPITEL = KA.KAPITEL; C.LEVEL = KA.LEVEL; C.ZUEGE = KA.ZUEGE; C.LEUTE = KA.LEUTE;
  C.save = save; C.store = store; C.query = query; C.AUTO = AUTO; C.ALLE = ALLE; C.MINI = MINI;
  C.hasMove = hasMove; C.levelOpen = levelOpen; C.songOpen = songOpen; C.bestKey = bestKey;
  C.levelSong = levelSong; C.zugabeSong = zugabeSong; C.freiSong = freiSong;
  C.start = start; C.pause = pause; C.resume = resume; C.quit = quit; C.stopShow = stopShow;
  C.canvas = canvas; C.ctx = ctx; C.SCALE = SCALE;
  C.G = function () { return G; };
  C.run = function () { return run; };
  C.phase = function () { return phase; };
  C.down = down;
  C.songNow = songNow; C.churroPos = churroPos; C.syncButtons = syncButtons; C.layout = layout;
  C.adoptAudio = adoptAudio; C.step = step; C.laneCount = laneCount;
  C.tick = function (now) {                    // called by the drawing on every frame
    try { adoptAudio(); } catch (err) {}
    var t = run ? (phase === "pause" ? run.shownT : songNow()) : now / 1000;
    if (run) run.shownT = t;
    if (phase === "play" || phase === "show") { try { step(t); } catch (err) { C.fehler.push(String(err && err.stack || err)); if (window.console) window.console.error(err); } }
    var spot = !!run && t < run.spotUntil;
    if (run && phase === "play" && !spot && run.wasSpot) syncButtons();
    if (run) run.wasSpot = spot;
    return t;
  };
})();
