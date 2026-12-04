/* =====================================================================
   DARLINGS – Biscoff Break: Alles verdreht!
   A puzzle machine of turning wheels. The rules and the levels are in
   js/spiel-biscoff-break-level.js; this file draws, animates and listens.

   Keys: ← → choose a wheel (or a switch or a button), space bar or ↓ turns
   it clockwise, ↑ turns it back. Tap a wheel: right half clockwise, left
   half the other way. On a touch screen there are no glass buttons: a tap
   beside the wheels turns the glowing wheel (right side ↻, left side ↺).
   On an upright screen the picture is tall (560 wide), see relayout().

   For trying things out:
     ?level=2-4   start in this level      ?welt=3   start in this world
     ?alle=1      every level open         ?auto=1   the machine solves itself
     ?duell=choc-noir   start a duel        ?tasten=1 glass buttons on a computer
     ?probe=1     window.__bb() for test scripts
   ===================================================================== */
(function () {
  "use strict";

  var BB = window.BB;
  var T = window.DarlingsTasten || null;
  /* Wide screens: 800 × 600, the machine on the left, Biscoff on the right.
     Upright screens (phones): 560 wide, the machine fills the width, the
     level card above it, the buttons and Biscoff below. MX/MY is where the
     machine (always 560 × 600 inside) is drawn. */
  var W = 800, H = 600, SCALE = 2, HOCH = false, MX = 0, MY = 0;
  var canvas = document.getElementById("wand");
  var ctx = canvas.getContext("2d");
  var stage = document.querySelector(".spiel__stage");
  function $(id) { return document.getElementById(id); }
  var Q = window.location.search;
  function param(name) { var m = new RegExp("[?&]" + name + "=([^&]*)").exec(Q); return m ? decodeURIComponent(m[1]) : null; }
  var AUTO = param("auto") === "1";
  var ALLE = param("alle") === "1";
  /* ?mini=1: the game from the cookie card = the whole first chapter, world 1
     «Die Keksmaschine», with the same save as the big game. No other worlds,
     Fest, duels or Cup. When world 1 is done, the story goes on in DARLINGS
     World (the big game, opened from there, continues with world 2). */
  var MINI = param("mini") === "1";
  (function () {
    var back = document.querySelector(".spiel__back");
    if (MINI) {
      document.body.classList.add("bb--mini");
      if (back) { back.href = "../index.html#cookies"; back.textContent = "Zurück zu den Cookies"; }
    } else if (back) { back.href = "../welt.html"; back.textContent = "Zur DARLINGS World"; }
  })();

  /* ---------- pictures ---------- */
  function img(src) { var i = new Image(); i.src = src; return i; }
  var PIC = {
    figur: img("../images/spiel/sh/biscoff-break-figur.webp"),
    kopf: img("../images/spiel/sh/biscoff-break-kopf.webp"),
    schraubt: img("../images/spiel/bb/biscoff-schraubt.webp")
  };
  var toolUntil = 0;          // until then Biscoff stands at the board with his spanner
  function ready(i) { return i && i.complete && i.naturalWidth > 0; }

  /* the friends for the DARLINGS-Cup */
  var GEGNER = [
    { id: "biscoff-break", name: "Biscoff Break", art: "anfaenger", kopf: "biscoff-break", rang: "Der freundliche Anfänger",
      text: { start: "Ich gegen … mich selbst? Oh! Das wird lustig.", gut: "Oh! Das hat funktioniert?", du: "Wow! Wie hast du das gemacht?",
        sieg: "Ups, gewonnen. Das war Zufall. Glaube ich.", niederlage: "Du bist richtig gut! Noch eine Runde?", nichts: "Ich drehe einfach mal hier …" } },
    { id: "the-sweetheart", name: "Sweetheart", art: "eigen", bilder: ["herz", "jubelt", "denkt", "erroetet"], rang: "Denkt nur an seine eigenen Kekse",
      text: { start: "Ich gebe mein Bestes. Und du bestimmt auch!", gut: "Juhu, einer von meinen ist durch!", du: "Schön gemacht! Wirklich.",
        sieg: "Gut gespielt, ehrlich. Du warst ganz knapp dran!", niederlage: "Du hast gewonnen! Das freut mich für dich.", nichts: "Hm, wo rutscht meiner hin?" } },
    { id: "dough-vinci", name: "Dough Vinci", art: "wild", kopf: "dough-vinci", rang: "Risikofreudig und unberechenbar",
      text: { start: "Pass auf. Jetzt kommt Kunst.", gut: "Genial. Wie immer.", du: "Das war … gar nicht so schlecht.",
        sieg: "Ein Meisterwerk. Signiert von Dough Vinci.", niederlage: "Pff. Die Maschine versteht einfach keine Kunst.",
        nichts: "Das war kein Fehler. Das war künstlerische Freiheit." } },
    { id: "charming-churro", name: "Charming Churro", art: "show", kopf: "charming-churro", rang: "Liebt überraschende Kombinationen",
      text: { start: "Vorhang auf, Bühne frei!", gut: "Und … Applaus, bitte!", du: "Oh là là, nicht schlecht!",
        sieg: "Verbeugung! Danke, danke.", niederlage: "Bravo! Heute bekommst du den Applaus.", nichts: "Eine kleine Drehung, ganz elegant." } },
    { id: "golden-standard", name: "Gold Standard", art: "plan2", kopf: "golden-standard", rang: "Plant zwei Züge voraus",
      text: { start: "Ich habe mir drei Strategien überlegt. Mindestens.", gut: "Genau nach Plan.", du: "Hm. Das stand nicht auf meiner Liste.",
        sieg: "Gut gespielt! Aber ich hatte einen Plan.", niederlage: "Gratuliere! Das schreibe ich mir auf. Für nächstes Mal.", nichts: "Alles läuft nach Plan." } },
    { id: "choc-noir", name: "Choc Noir", art: "plan3", kopf: "choc-noir", rang: "Analytisch und taktisch",
      text: { start: "Ich behalte den Überblick. Immer.", gut: "Wie berechnet.", du: "Hm. Das habe ich kommen sehen. Fast.",
        sieg: "Fall gelöst.", niederlage: "Respekt. Das habe ich nicht kommen sehen.",
        nichts: "Interessanter Zug. Nicht besonders sinnvoll, aber interessant." } }
  ];
  GEGNER.forEach(function (g) {
    if (g.kopf) g.pic = img("../images/spiel/sh/" + g.kopf + "-kopf.webp");
    if (g.bilder) g.pics = g.bilder.map(function (b) { return img("../images/spiel/sh/" + b + ".webp"); });
  });
  /* the cookies one can play with in a duel (each looks different in the machine) */
  var KEKSE = ["golden-standard", "biscoff-break", "choc-noir", "dough-vinci", "charming-churro", "the-sweetheart"];
  function charOf(id) { for (var i = 0; i < GEGNER.length; i++) if (GEGNER[i].id === id) return GEGNER[i]; return GEGNER[0]; }

  /* ---------- saved progress ---------- */
  var SAVE_KEY = "darlings-biscoff-v1";        // the mini game (world 1) shares it with the big game
  var save = { best: {}, stars: {}, cup: {}, welt: {} };
  try { var raw = window.localStorage.getItem(SAVE_KEY); if (raw) { var p = JSON.parse(raw); if (p && p.best) save = p; } } catch (e) { /* no storage */ }
  save.cup = save.cup || {}; save.welt = save.welt || {}; save.stars = save.stars || {}; save.best = save.best || {};
  function store() { try { window.localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch (e) { /* no storage */ } }

  var LV = MINI ? BB.LEVELS.filter(function (l) { return l.welt === 1 && !l.fest; }) : BB.LEVELS;
  if (MINI) {                                   // name the page after world 1
    var W1 = BB.WORLDS[0].name;
    document.title = "Biscoff Break – " + W1 + " – DARLINGS Cookies";
    var h1 = document.querySelector(".spiel__title"); if (h1) h1.textContent = "Biscoff Break – " + W1;
    var ober = document.querySelector(".bb__ober"); if (ober) ober.textContent = "BISCOFF BREAK · WELT 1";
    var h2 = document.querySelector("#start h2"); if (h2) h2.textContent = W1.toUpperCase();
  }
  var TUNED = window.BB_TUNED || {};
  function optOf(id) { return TUNED[id] ? TUNED[id].opt : 0; }
  function unlocked(i) { return ALLE || i === 0 || (save.stars[LV[i - 1].id] || 0) > 0 || (!!LV[i].fest && (save.stars[LV[0].id] || 0) > 0); }   // «Das grosse Fest» (js/fest-biscoff-break.js) opens after the first level
  function worldOf(n) { for (var i = 0; i < BB.WORLDS.length; i++) if (BB.WORLDS[i].id === n) return BB.WORLDS[i]; return BB.WORLDS[0]; }

  /* ---------- sound ---------- */
  var AC = null, master = null, musicOn = false, nextBeat = 0, beat = 0;
  function audio() {
    if (AC) { if (AC.state === "suspended") { try { AC.resume(); } catch (e) {} } return AC; }
    try {
      var C = window.AudioContext || window.webkitAudioContext;
      if (!C) return null;
      AC = new C();
      master = AC.createGain(); master.gain.value = 0.55; master.connect(AC.destination);
      var b = AC.createBuffer(1, 1, 22050), s = AC.createBufferSource(); s.buffer = b; s.connect(AC.destination); s.start(0);
    } catch (e) { AC = null; }
    return AC;
  }
  function fin(v, d) { return typeof v === "number" && isFinite(v) ? v : d; }
  function tone(f, t, len, vol, type, slide) {
    if (!AC) return;
    try {
      var o = AC.createOscillator(), g = AC.createGain(), at = Math.max(AC.currentTime, fin(t, AC.currentTime));
      o.type = type || "sine";
      o.frequency.setValueAtTime(fin(f, 440), at);
      if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, fin(slide, f)), at + fin(len, 0.2));
      g.gain.setValueAtTime(0.0001, at);
      g.gain.exponentialRampToValueAtTime(Math.max(0.0002, fin(vol, 0.1)), at + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, at + fin(len, 0.2));
      o.connect(g); g.connect(master);
      o.start(at); o.stop(at + fin(len, 0.2) + 0.05);
    } catch (e) {}
  }
  function noise(t, len, vol, freq) {
    if (!AC) return;
    try {
      var n = Math.floor(AC.sampleRate * fin(len, 0.05)), b = AC.createBuffer(1, Math.max(1, n), AC.sampleRate), d = b.getChannelData(0);
      for (var i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
      var s = AC.createBufferSource(), f = AC.createBiquadFilter(), g = AC.createGain(), at = Math.max(AC.currentTime, fin(t, AC.currentTime));
      s.buffer = b; f.type = "bandpass"; f.frequency.value = fin(freq, 1800); f.Q.value = 1.2; g.gain.value = fin(vol, 0.1);
      s.connect(f); f.connect(g); g.connect(master); s.start(at);
    } catch (e) {}
  }
  var SFX = {
    turn: function () { if (!AC) return; var t = AC.currentTime; noise(t, 0.04, 0.22, 2600); noise(t + 0.09, 0.04, 0.18, 2200); tone(140, t, 0.12, 0.08, "triangle"); },
    slide: function () { if (!AC) return; noise(AC.currentTime, 0.18, 0.06, 900); },
    plop: function () { if (!AC) return; tone(520, AC.currentTime, 0.14, 0.14, "sine", 260); },
    box: function () { if (!AC) return; var t = AC.currentTime; tone(660, t, 0.18, 0.12, "triangle"); tone(990, t + 0.08, 0.22, 0.1, "triangle"); },
    nope: function () { if (!AC) return; tone(180, AC.currentTime, 0.18, 0.12, "square", 120); },
    switchit: function () { if (!AC) return; noise(AC.currentTime, 0.05, 0.2, 3500); tone(320, AC.currentTime, 0.08, 0.06, "square"); },
    key: function () { if (!AC) return; var t = AC.currentTime; [784, 988, 1175, 1568].forEach(function (f, i) { tone(f, t + i * 0.07, 0.25, 0.09, "triangle"); }); },
    win: function () { if (!AC) return; var t = AC.currentTime; [523, 659, 784, 1047, 784, 1047].forEach(function (f, i) { tone(f, t + i * 0.11, 0.35, 0.12, "triangle"); }); },
    hint: function () { if (!AC) return; var t = AC.currentTime; tone(880, t, 0.2, 0.08, "sine"); tone(1320, t + 0.1, 0.3, 0.06, "sine"); }
  };
  /* gentle music-box clockwork */
  var MELODY = [0, 4, 7, 12, 11, 7, 4, 7, 5, 9, 12, 9, 7, 4, 2, 4, 0, 4, 7, 12, 14, 12, 11, 7, 9, 5, 4, 2, 0, -1, 0, -5];
  function music() {
    if (!AC || !musicOn) return;
    var step = 60 / 92 / 2;
    if (nextBeat < AC.currentTime) nextBeat = AC.currentTime + 0.05;
    while (nextBeat < AC.currentTime + 0.25) {
      var b = beat % MELODY.length;
      if (b % 2 === 0 || Math.random() < 0.55) tone(523.25 * Math.pow(2, MELODY[b] / 12), nextBeat, 0.9, 0.035, "sine");
      if (b % 4 === 0) tone(130.8 * Math.pow(2, [0, 0, -3, -5][Math.floor(b / 8) % 4] / 12), nextBeat, 1.2, 0.03, "triangle");
      noise(nextBeat, 0.015, b % 2 ? 0.025 : 0.04, b % 2 ? 4200 : 3000);
      nextBeat += step; beat++;
    }
  }
  function wake() { audio(); musicOn = true; }
  document.addEventListener("pointerdown", wake, true);
  document.addEventListener("keydown", wake, true);

  /* ---------- game state ---------- */
  var mode = "menu";            // menu | level | duel
  var L = null, S = null, S0 = null, levelIndex = 0, history = [], movesUsed = 0;
  var anim = null, queued = null, sel = 0, boxOf = {}, hintMove = null, hintUntil = 0;
  var say = { text: "", until: 0, face: 2 }, faceUntil = 0, react = 2;
  var duel = null;              // { board, gegner, turn, human:[bool,bool], movesLeft, over }
  var BTN = [];                 // canvas buttons
  var lastNow = performance.now(), solvedShown = false;
  var layout = null;            // where things are drawn (computed per level)

  function message(t) { var m = $("meldung"); if (m) m.textContent = t; }
  function speak(t, face, ms) { say.text = t; say.until = performance.now() + (ms || 6000); if (face != null) { react = face; faceUntil = performance.now() + 1800; } message(t); }

  /* ---------- layout of a machine ---------- */
  function computeLayout() {
    var lay = { boxes: [], hoppers: [] };
    /* boxes at the bottom: under their chute, pushed apart so they do not overlap */
    L.exits.forEach(function (e, i) {
      var x = e.x;
      if (e.src) x = BB.pointOf(L, e.src).x;
      lay.boxes.push({ i: i, x: x == null ? 280 : x, y: 516, w: 64, h: 46 });
    });
    spread(lay.boxes, 70, 66, 494);
    /* hoppers at the top */
    L.inputs.forEach(function (n, i) {
      var p = BB.pointOf(L, n.to);
      lay.hoppers.push({ i: i, x: p.x, y: 30, tx: p.x, ty: p.y });
    });
    spread(lay.hoppers, 112, 80, 480);
    return lay;
  }
  function spread(list, gap, lo, hi) {
    var s = list.slice().sort(function (a, b) { return a.x - b.x; }), k;
    for (k = 1; k < s.length; k++) if (s[k].x - s[k - 1].x < gap) s[k].x = s[k - 1].x + gap;
    if (s.length && s[s.length - 1].x > hi) { var sh = s[s.length - 1].x - hi; s.forEach(function (b) { b.x -= sh; }); }
    for (k = s.length - 2; k >= 0; k--) if (s[k + 1].x - s[k].x < gap) s[k].x = s[k + 1].x - gap;
    if (s.length && s[0].x < lo) { var sh2 = lo - s[0].x; s.forEach(function (b) { b.x += sh2; }); }
  }
  /* where a chute end is */
  function endPoint(e, rim) {
    if (e.t === "w") return BB.pointOf(L, e, rim == null ? 1 : rim);
    if (e.t === "e") { var b = layout.boxes[e.i]; return { x: b.x, y: b.y + 4 }; }
    var h = layout.hoppers[e.i]; return { x: h.x, y: h.y + 76 };
  }

  /* ---------- starting a level ---------- */
  function startLevel(i) {
    levelIndex = Math.max(0, Math.min(LV.length - 1, i));
    var raw = LV[levelIndex];
    mode = "level"; duel = null;
    L = BB.prepare(raw);
    layout = computeLayout();
    S0 = BB.initial(L);
    var st = BB.steps(L, S0, { t: "start" });
    S0 = st.S;
    S = BB.clone(st.from);
    history = []; movesUsed = 0; boxOf = {}; hintMove = null; solvedShown = false; queued = null;
    sel = 0;
    runAnim(st, true);
    speak(raw.t, 1, 9000);
    if (levelIndex === 0 || LV[levelIndex - 1].welt !== raw.welt) toolUntil = performance.now() + 7000;
    hideLayers();
    buildButtons();
    playView(true);
    if (AUTO) autoPlay();
  }
  function restartLevel() {
    if (mode === "duel") { startDuel(duel.gegner, duel.board, duel.chars); return; }
    startLevel(levelIndex);
    speak("Alles auf Anfang. Neue Runde, neues Glück!", 0, 3500);
  }

  /* ---------- moves and animation ---------- */
  var TURN_MS = 300, SLIDE_MS = 330;
  function runAnim(st, quick) {
    anim = { st: st, t0: performance.now(), phase: st.turned.length ? "turn" : "slide", tick: 0, quick: quick, start: !!quick };
    if (st.turned.length) SFX.turn();
    if (!st.turned.length && st.snaps.length) SFX.slide();
  }
  function tryMove(mv) {
    if (mode === "menu") return;
    if (anim) { queued = mv; return; }
    if (mode === "level" && BB.solved(L, S)) return;
    if (mode === "duel" && (duel.over || !duel.human[duel.turn])) return;
    if (!BB.canMove(L, S, mv)) {
      SFX.nope();
      var locked = false, w = mv.w;
      if (mv.t === "w") L.groups[mv.w].forEach(function (x) { if (S.lock[x[0]]) locked = true; });
      speak(locked ? "Abgeschlossen! Hier muss zuerst der goldene Schlüssel ins Schlüsselloch." : "Dieses Rad dreht der Motor ganz allein.", 0, 3500);
      return;
    }
    var st = BB.steps(L, S, mv);
    if (!st) return;
    if (mode === "level") { history.push({ S: BB.clone(S), moves: movesUsed, boxOf: JSON.stringify(boxOf) }); movesUsed++; }
    hintMove = null;
    if (mv.t === "s") SFX.switchit();
    runAnim(st);
    if (mode === "duel") duelAfterMove(mv, st);
  }
  function undo() {
    if (mode !== "level" || !history.length) { if (mode === "level") speak("Noch nichts zum Zurücknehmen.", 0, 2500); return; }
    anim = null; queued = null;
    var h = history.pop();
    S = h.S; movesUsed = h.moves; boxOf = JSON.parse(h.boxOf); hintMove = null;
    SFX.turn();
    speak(["Rückwärts! Wie ein Film.", "Ups, nochmal anders.", "Zurückgedreht."][Math.floor(Math.random() * 3)], 0, 2200);
  }
  function hint() {
    if (mode !== "level" || anim) return;
    var stored = TUNED[LV[levelIndex].id], res;
    if (!history.length && stored && stored.sol) res = { path: stored.sol.split(" ").filter(Boolean).map(BB.strMv) };
    else res = BB.solve(L, S, 60000);
    if (res && res.path && res.path.length) {
      hintMove = res.path[0]; hintUntil = performance.now() + 6000; toolUntil = hintUntil;
      var target = hintMove.t === "w" ? L.selectable.findIndex(function (s) { return s.t === "w" && s.i === hintMove.w; })
        : L.selectable.findIndex(function (s) { return s.t === "s" && s.i === hintMove.s; });
      if (target >= 0) sel = target;
      SFX.hint();
      speak(hintMove.t === "w" ? (hintMove.d > 0 ? "Ich würde dieses Rad mit der Uhr drehen. Ohne Gewähr!" : "Ich würde dieses Rad zurückdrehen, gegen die Uhr.")
        : "Ich würde diese Weiche umstellen.", 2, 5000);
    } else if (res && !res.path) {
      speak("Oh-oh. So geht es nicht mehr weiter. Drück «Zurück» oder «Neu».", 0, 6000);
    } else {
      speak("Puh, das ist mir zu verzwickt zum Vorrechnen. Probier mal «Zurück».", 0, 6000);
    }
  }

  function finishAnim() {
    var st = anim.st, wasStart = anim.start;
    S = st.S;
    anim = null;
    if (wasStart) { if (mode === "duel") aiTurn(); return; }
    if (mode === "level" && BB.solved(L, S) && !solvedShown) { solvedShown = true; window.setTimeout(levelDone, 650); return; }
    if (mode === "duel") { duelCheck(); return; }
    if (queued) { var q = queued; queued = null; tryMove(q); }
  }
  function onSlideMoves(moves) {
    var anyBox = false, key = false;
    moves.forEach(function (m) {
      if (m.to.t === "e") {
        boxOf[m.it] = m.to.i; anyBox = true;
        if (L.exits[m.to.i].key) key = true;
      }
    });
    if (key) { SFX.key(); speak("Klick! Das Schloss ist offen!", 1, 3000); }
    else if (anyBox) {
      SFX.box();
      if (mode === "level" && Math.random() < 0.45) speak(["Plopp! Genau richtig.", "Oh! Das hat funktioniert?", "Ab in die Schachtel!", "Juhu, einer mehr!"][Math.floor(Math.random() * 4)], 1, 2200);
      else { react = 1; faceUntil = performance.now() + 1400; }
    } else SFX.plop();
  }

  /* ---------- level done ---------- */
  function levelDone() {
    var raw = LV[levelIndex], opt = optOf(raw.id) || movesUsed, stars = BB.starsFor(opt, movesUsed);
    var before = save.best[raw.id];
    if (!before || movesUsed < before) save.best[raw.id] = movesUsed;
    save.stars[raw.id] = Math.max(save.stars[raw.id] || 0, stars);
    store();
    SFX.win();
    speak(stars === 3 ? "Wahnsinn! Kürzer geht es nicht!" : stars === 2 ? "Geschafft! Und fast auf dem kürzesten Weg." : "Geschafft! Mit ein bisschen Chaos. Wie ich!", 3, 9000);
    $("fertig-titel").textContent = "Level " + raw.id + " geschafft!";
    $("fertig-sterne").textContent = "★★★".slice(0, stars) + "☆☆☆".slice(0, 3 - stars);
    $("fertig-sterne").setAttribute("aria-label", stars + " von 3 Sternen");
    $("fertig-zuege").textContent = movesUsed;
    $("fertig-rekord").textContent = save.best[raw.id];
    var two = opt + Math.max(2, Math.ceil(opt * 0.4));
    $("fertig-ziel").textContent = "★★★ bei " + opt + " Zügen, ★★ bis " + two + " Zügen, ★ immer.";
    $("fertig-weiter").hidden = !MINI && levelIndex >= LV.length - 1;
    $("fertig-ende").hidden = MINI || levelIndex < LV.length - 1;
    showLayer("fertig");
    if (raw.fest && window.DarlingsGemeinsam) window.DarlingsGemeinsam.festEnde("bb", function () { showLayer("fertig"); });
    if (AUTO) window.setTimeout(function () { if (levelIndex < LV.length - 1 && !$("fertig").hidden) nextLevel(); }, 1400);
  }
  function nextLevel() {
    var n = levelIndex + 1;
    if (MINI && n >= LV.length) { miniEnde(); return; }
    if (n >= LV.length) { showLayer("welten"); return; }
    if (LV[n].welt !== LV[levelIndex].welt) { showWorld(LV[n].welt, n); return; }
    startLevel(n);
  }
  /* ?mini=1: world 1 is done. The save already has it; world 2 waits in DARLINGS World. */
  function worldOneDone() { return (save.stars[LV[LV.length - 1].id] || 0) > 0; }
  function miniEnde() {
    mode = "menu";
    var total = 0; LV.forEach(function (l) { total += save.stars[l.id] || 0; });
    $("mini-sterne").textContent = "★ " + total + " von " + LV.length * 3;
    $("mini-sterne").setAttribute("aria-label", total + " von " + LV.length * 3 + " Sternen in Welt 1");
    SFX.win();
    showLayer("mini-ende");
  }
  /* a level button (start panel in the mini game, level list in the big game). The first
     level of a world shows its intro the first time, as the story did before. */
  function waehle(i) {
    var l = LV[i];
    if ((i === 0 || LV[i - 1].welt !== l.welt) && !save.welt[l.welt]) showWorld(l.welt, i);
    else startLevel(i);
  }
  function levelButton(i) {
    var l = LV[i], b = document.createElement("button"); b.type = "button"; b.className = "bb__level";
    var st = save.stars[l.id] || 0, open = unlocked(i);
    b.disabled = !open;
    b.innerHTML = "<b>" + l.id + "</b><span>" + (open ? "★★★".slice(0, st) + "☆☆☆".slice(0, 3 - st) : "🔒") + "</span>";
    b.setAttribute("aria-label", "Level " + l.id + ", " + l.name + (open ? ", " + st + " Sterne" : ", noch zu"));
    b.title = l.name;
    b.onclick = function () { waehle(i); };
    return b;
  }
  function showWorld(welt, index) {
    var w = worldOf(welt);
    $("welt-titel").textContent = "Welt " + w.id + ": " + w.name;
    $("welt-neu").textContent = w.neu;
    $("welt-text").textContent = "«" + w.text + "»";
    $("welt-los").onclick = function () { save.welt[welt] = 1; store(); startLevel(index); };
    showLayer("welt");
    if (AUTO) window.setTimeout(function () { $("welt-los").click(); }, 900);
  }
  function autoPlay() {
    var sol = TUNED[LV[levelIndex].id];
    if (!sol) return;
    var moves = sol.sol ? sol.sol.split(" ").filter(Boolean).map(BB.strMv) : [], k = 0, id = LV[levelIndex].id;
    (function step() {
      if (mode !== "level" || LV[levelIndex].id !== id) return;
      if (anim) { window.setTimeout(step, 120); return; }
      if (k >= moves.length) return;
      var mv = moves[k++];
      sel = Math.max(0, L.selectable.findIndex(function (s) { return mv.t === "w" ? s.t === "w" && s.i === mv.w : s.t === "s" && s.i === mv.s; }));
      tryMove(mv);
      window.setTimeout(step, 200);
    })();
  }

  /* ---------- duels ---------- */
  function defaultChars(g) {
    var mine = (save.keks && save.keks[0]) || "golden-standard";
    if (g && mine === g.id) mine = KEKSE[0] === g.id ? KEKSE[1] : KEKSE[0];
    var other = g ? g.id : (save.keks && save.keks[1] && save.keks[1] !== mine ? save.keks[1] : (mine === "choc-noir" ? "golden-standard" : "choc-noir"));
    return [mine, other];
  }
  function startDuel(g, boardIndex, chars) {
    var board = boardIndex != null ? boardIndex : Math.floor(Math.random() * BB.DUELS.length);
    mode = "duel";
    L = BB.prepare(BB.DUELS[board]);
    layout = computeLayout();
    var st = BB.steps(L, BB.initial(L), { t: "start" });
    S = BB.clone(st.from);
    chars = chars || defaultChars(g);
    duel = { board: board, gegner: g, chars: chars, turn: 0, human: [!AUTO, !g && !AUTO], movesLeft: 40, over: false, thinking: false };
    history = []; movesUsed = 0; boxOf = {}; hintMove = null; queued = null; sel = 0;
    runAnim(st, true);
    hideLayers();
    buildButtons();
    playView(true);
    if (g) speak(g.text.start, 0, 5000);
    else speak("Freundschaftsduell! Spieler 1 spielt " + charOf(chars[0]).name + ", Spieler 2 " + charOf(chars[1]).name +
      ". Wer zuerst alle drei Kekse unten hat, gewinnt.", 1, 7000);
  }

  /* before a duel: each player picks a cookie (← → and space, or tap) */
  var wahl = null;            // { g, step, chars }
  function chooseChars(g) {
    wahl = { g: g, step: 0, chars: defaultChars(g) };
    showWahl();
  }
  function showWahl() {
    var g = wahl.g, box = $("wahl-liste"), taken = wahl.step === 1 ? wahl.chars[0] : (g ? g.id : null);
    $("wahl-titel").textContent = g ? "Welcher Keks bist du?" : "Spieler " + (wahl.step + 1) + ": Welcher Keks bist du?";
    $("wahl-text").textContent = g ? "Du spielst gegen " + g.name + ". Deine Kekse haben einen blauen Rand."
      : wahl.step === 0 ? "Die Kekse von Spieler 1 haben einen blauen Rand." : "Die Kekse von Spieler 2 haben einen roten, gestrichelten Rand.";
    box.textContent = "";
    var pre = wahl.chars[wahl.step];
    if (pre === taken) pre = null;
    KEKSE.forEach(function (id) {
      var c = charOf(id), b = document.createElement("button");
      b.type = "button"; b.className = "bb__keks";
      b.disabled = id === taken;
      if (id === pre) b.setAttribute("data-erst", "");
      var pic = document.createElement("img");
      pic.src = "../images/" + id + ".webp"; pic.alt = ""; pic.className = "bb__keksbild";
      b.appendChild(pic);
      var name = document.createElement("b"); name.textContent = c.name; b.appendChild(name);
      var cv = document.createElement("canvas"); cv.width = 84; cv.height = 84; cv.className = "bb__stein";
      paintPiece(cv, id, wahl.g ? 0 : wahl.step);
      b.appendChild(cv);
      if (id === taken) { var s = document.createElement("small"); s.textContent = g ? "Gegner" : "Spieler 1"; b.appendChild(s); }
      b.setAttribute("aria-label", c.name + (id === taken ? ", schon vergeben" : ""));
      b.onclick = function () { pickChar(id); };
      box.appendChild(b);
    });
    showLayer("wahl");
  }
  function pickChar(id) {
    wahl.chars[wahl.step] = id;
    if (!wahl.g && wahl.step === 0) {
      if (wahl.chars[1] === id) wahl.chars[1] = id === "choc-noir" ? "golden-standard" : "choc-noir";
      wahl.step = 1; showWahl(); return;
    }
    save.keks = wahl.chars.slice(); store();
    startDuel(wahl.g, null, wahl.chars.slice());
  }
  function paintPiece(cv, id, own) {
    var keep = ctx, c2 = cv.getContext("2d");
    ctx = c2;
    try { c2.translate(cv.width / 2, cv.height / 2 - 1); drawPiece(id, cv.width * 0.34, 3, own); }
    finally { ctx = keep; }
  }
  function owned(p) { var n = 0; L.items.forEach(function (it) { if (it.own === p) n++; }); return n; }
  function scored(St, p) { var n = 0; L.items.forEach(function (it, i) { if (it.own === p && St.done[i]) n++; }); return n; }
  function duelAfterMove(mv, st) {
    duel.lastMover = duel.turn;
    duel.lastGain = [scored(st.S, 0) - scored(S, 0), scored(st.S, 1) - scored(S, 1)];
    duel.movesLeft--;
  }
  function duelCheck() {
    var a = scored(S, 0), b = scored(S, 1), na = owned(0), nb = owned(1), g = duel.gegner;
    var gain = duel.lastGain || [0, 0];
    if (g && duel.lastMover === 0 && gain[0] > 0) speak(g.text.du, 3, 3500);
    if (g && duel.lastMover === 1 && duel.human[0]) {
      if (gain[1] > 0) speak(g.text.gut, 1, 3500);
      else if (duel.wild) speak(g.text.nichts, 2, 3500);
    }
    duel.wild = false;
    var end = null;
    if (a >= na && b >= nb) end = "remis"; else if (a >= na) end = 0; else if (b >= nb) end = 1;
    else if (duel.movesLeft <= 0) end = a > b ? 0 : b > a ? 1 : "remis";
    if (end !== null) { duel.over = true; window.setTimeout(function () { duelEnd(end); }, 700); return; }
    duel.turn = 1 - duel.turn;
    if (!duel.human[duel.turn]) aiTurn();
    else if (!g) speak("Spieler " + (duel.turn + 1) + " ist dran.", null, 2500);
  }
  function aiTurn() {
    if (!duel || duel.over || duel.human[duel.turn]) return;
    var me = duel.turn, who = me === 1 ? duel.gegner : GEGNER[0], id = duel.id = (duel.id || 0) + 1;
    duel.thinking = true;
    window.setTimeout(function () {
      if (mode !== "duel" || duel.over || duel.id !== id) return;
      var mv = aiMove(who, me);
      duel.thinking = false;
      var st = BB.steps(L, S, mv);
      runAnim(st);
      duelAfterMove(mv, st);
    }, AUTO ? 250 : 750 + Math.random() * 450);
  }
  function duelEnd(end) {
    var g = duel.gegner, t, face;
    if (g) {
      if (end === 0) { t = "Du hast gegen " + g.name + " gewonnen!"; save.cup[g.id] = 1; store(); speak(g.text.niederlage, 3, 8000); SFX.win(); }
      else if (end === 1) { t = g.name + " hat gewonnen."; speak(g.text.sieg, 1, 8000); SFX.nope(); }
      else { t = "Unentschieden!"; speak("Unentschieden! Das gibt es auch.", 2, 6000); }
    } else {
      t = end === "remis" ? "Unentschieden!" : "Spieler " + (end + 1) + " (" + charOf(duel.chars[end]).name + ") hat gewonnen!";
      SFX.win();
    }
    $("duell-titel").textContent = t;
    podium(end);
    var a = scored(S, 0), b = scored(S, 1);
    $("duell-text").textContent = (g ? "Du " + a + " : " + b + " " + g.name : charOf(duel.chars[0]).name + " " + a + " : " + b + " " + charOf(duel.chars[1]).name) +
      (g && end === 0 ? ". Im DARLINGS-Cup hast du jetzt " + cupCount() + " von " + GEGNER.length + " Freunden besiegt." : ".");
    showLayer("duell-ende");
  }
  /* the winner on the podium, the other one beside */
  function headStyle(el, who, frame) {
    el.className = el.className.replace(/ bb__platz--ganz/g, "");
    if (!who) { el.removeAttribute("style"); return; }
    if (who.bilder) {
      el.className += " bb__platz--ganz";
      el.style.backgroundImage = "url('../images/spiel/sh/" + who.bilder[frame === 1 ? 1 : 3] + ".webp')";
      el.style.backgroundPosition = "";
    } else {
      el.style.backgroundImage = "url('../images/spiel/sh/" + (who.kopf || "biscoff-break") + "-kopf.webp')";
      el.style.backgroundPosition = (frame * 100 / 3) + "% 0";
    }
  }
  function podium(end) {
    var me = charOf(duel.chars[0]), other = duel.gegner || charOf(duel.chars[1]);
    var first = null, second = null, third = null;
    if (end === 0) { first = me; second = other; }
    else if (end === 1) { first = other; second = me; }
    else { second = me; third = other; }
    headStyle($("platz-1"), first, 1);
    headStyle($("platz-2"), second, first ? 3 : 1);
    headStyle($("platz-3"), third, 1);
  }
  function cupCount() { var n = 0; GEGNER.forEach(function (g) { if (save.cup[g.id]) n++; }); return n; }

  /* the computer friends */
  function wheelDist() {
    var dist = L.wheels.map(function () { return 9; }), changed = true;
    L.chutes.forEach(function (c) { if (c.from.t === "w" && c.to.some(function (t) { return t.t === "e"; })) dist[c.from.i] = 0; });
    while (changed) {
      changed = false;
      L.chutes.forEach(function (c) {
        if (c.from.t !== "w") return;
        c.to.forEach(function (t) { if (t.t === "w" && dist[t.i] + 1 < dist[c.from.i]) { dist[c.from.i] = dist[t.i] + 1; changed = true; } });
      });
    }
    return dist;
  }
  function cost(St, it, dist) {
    if (St.done[it]) return 0;
    for (var w = 0; w < L.wheels.length; w++) {
      var p = St.pk[w].indexOf(it);
      if (p < 0) continue;
      var d = BB.dirOf(L, St, w, p), n = L.wheels[w].n, best = 9;
      L.chutes.forEach(function (c) {
        if (c.from.t !== "w" || c.from.i !== w) return;
        var good = c.to.some(function (t) { return t.t === "e" || (t.t === "w" && dist[t.i] < dist[w]); });
        if (!good) return;
        var s = Math.abs(d - c.from.d) % n; s = Math.min(s, n - s);
        if (s < best) best = s;
      });
      return 2 + best + dist[w] * 3;
    }
    return 14;      // still in the hopper
  }
  function evaluate(St, me, ownOnly) {
    var dist = duel.dist, v = 0;
    L.items.forEach(function (it, i) {
      if (it.own === me) v += St.done[i] ? 60 : -cost(St, i, dist);
      else if (!ownOnly) v -= St.done[i] ? 60 : -cost(St, i, dist);
    });
    if (scored(St, me) >= owned(me)) v += 1000;
    if (!ownOnly && scored(St, 1 - me) >= owned(1 - me)) v -= 1000;
    return v;
  }
  function search(St, depth, me, mover, alpha, beta) {
    if (depth === 0 || scored(St, 0) >= owned(0) || scored(St, 1) >= owned(1)) return evaluate(St, me, false);
    var best = mover === me ? -1e9 : 1e9;
    for (var k = 0; k < L.moves.length; k++) {
      var r = BB.apply(L, St, L.moves[k]);
      if (!r) continue;
      var v = search(r.S, depth - 1, me, 1 - mover, alpha, beta);
      if (mover === me) { if (v > best) best = v; if (best > alpha) alpha = best; }
      else { if (v < best) best = v; if (best < beta) beta = best; }
      if (beta <= alpha) break;
    }
    return best;
  }
  function aiMove(g, me) {
    duel.dist = duel.dist || wheelDist();
    var art = g.art, moves = L.moves.filter(function (m) { return BB.canMove(L, S, m); });
    function rnd() { return moves[Math.floor(Math.random() * moves.length)]; }
    if (art === "anfaenger" && Math.random() < 0.5) return rnd();
    if (art === "wild" && Math.random() < 0.35) { duel.wild = true; return rnd(); }
    var depth = art === "plan3" ? 4 : art === "plan2" ? 2 : art === "show" ? 2 : 1;
    var scoredMoves = moves.map(function (m) {
      var r = BB.apply(L, S, m), v;
      if (art === "eigen" || art === "anfaenger" || art === "wild") v = evaluate(r.S, me, art === "eigen");
      else v = search(r.S, depth - 1, me, 1 - me, -1e9, 1e9);
      if (art === "show") { var moved = 0; r.ticks.forEach(function (t) { moved += t.length; }); v += moved * 4 + Math.random() * 6; }
      return { m: m, v: v + Math.random() * 0.5 };
    });
    scoredMoves.sort(function (a, b) { return b.v - a.v; });
    return scoredMoves[0].m;
  }

  /* ---------- the canvas buttons (also reachable with ← →) ---------- */
  function buildButtons() {
    BTN = [];
    var x0 = 566, y0 = 132, bw = 108, bh = 46, g = 8;
    if (HOCH) {
      /* one row under the machine */
      var list = mode === "level" ? [["zurueck", "↶ Zurück", undo], ["neu", "⟲ Neu", restartLevel], ["tipp", "Tipp", hint], ["menue", "Menü", openMenu]]
        : [["neu", "⟲ Neu", restartLevel], ["menue", "Menü", openMenu]];
      var bw2 = (536 - (list.length - 1) * 10) / list.length;
      list.forEach(function (b, k) { BTN.push({ id: b[0], label: b[1], x: 12 + k * (bw2 + 10), y: MY + 606, w: bw2, h: 52, run: b[2] }); });
      return;
    }
    if (mode === "level") {
      BTN.push({ id: "zurueck", label: "↶ Zurück", x: x0, y: y0, w: bw, h: bh, run: undo });
      BTN.push({ id: "neu", label: "⟲ Neu", x: x0 + bw + g, y: y0, w: bw, h: bh, run: restartLevel });
      BTN.push({ id: "tipp", label: "Tipp", x: x0, y: y0 + bh + g, w: bw, h: bh, run: hint });
      BTN.push({ id: "menue", label: "Menü", x: x0 + bw + g, y: y0 + bh + g, w: bw, h: bh, run: openMenu });
    } else {
      BTN.push({ id: "neu", label: "⟲ Neu", x: x0, y: y0 + 26, w: bw, h: bh, run: restartLevel });
      BTN.push({ id: "menue", label: "Menü", x: x0 + bw + g, y: y0 + 26, w: bw, h: bh, run: openMenu });
    }
  }
  function selCount() { return L.selectable.length + BTN.length; }
  function current() {
    if (sel < L.selectable.length) return { kind: "part", part: L.selectable[sel] };
    return { kind: "btn", btn: BTN[sel - L.selectable.length] };
  }
  function act(dir) {
    if (mode === "duel" && (duel.over || !duel.human[duel.turn]) && sel < L.selectable.length) return;
    var c = current();
    if (c.kind === "btn") { if (c.btn) c.btn.run(); return; }
    if (c.part.t === "w") tryMove({ t: "w", w: c.part.i, d: dir });
    else tryMove({ t: "s", s: c.part.i });
  }

  /* ---------- drawing ---------- */
  var COL = { b: ["#C67B37", "#8C4E1D"], s: ["#E4AA5C", "#9A6227"], w: ["#EED6A2", "#B88B4A"], d: ["#5E321E", "#2C140A"],
    i: ["#E4AA5C", "#9A6227"], k: ["#5A3118", "#2E170A"], m: ["#FFFDF6", "#B9AE9A"], c: ["#DE8C22", "#8F520E"], K: ["#F2C230", "#9A6E08"] };
  var PAINT = { r: "#E5262B", y: "#FFD23A", u: "#2F7DE1", o: "#F28A1E", g: "#3BB54A", v: "#8E44C9" };

  function roundRect(x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
  }
  function shape(form, x, y, s, fill) {
    ctx.fillStyle = fill || "#3A1D12";
    ctx.beginPath();
    if (form === "kreis") ctx.arc(x, y, s * 0.8, 0, Math.PI * 2);
    else if (form === "dreieck") { ctx.moveTo(x, y - s); ctx.lineTo(x + s * 0.95, y + s * 0.75); ctx.lineTo(x - s * 0.95, y + s * 0.75); ctx.closePath(); }
    else if (form === "quadrat") ctx.rect(x - s * 0.75, y - s * 0.75, s * 1.5, s * 1.5);
    else if (form === "raute") { ctx.moveTo(x, y - s); ctx.lineTo(x + s, y); ctx.lineTo(x, y + s); ctx.lineTo(x - s, y); ctx.closePath(); }
    else if (form === "kreuz") { ctx.rect(x - s * 0.3, y - s, s * 0.6, s * 2); ctx.rect(x - s, y - s * 0.3, s * 2, s * 0.6); }
    else if (form === "stern") {
      for (var k = 0; k < 10; k++) { var a = -Math.PI / 2 + k * Math.PI / 5, r = k % 2 ? s * 0.45 : s; ctx[k ? "lineTo" : "moveTo"](x + Math.cos(a) * r, y + Math.sin(a) * r); }
      ctx.closePath();
    } else if (form === "schluessel") {
      ctx.arc(x - s * 0.4, y, s * 0.5, 0, Math.PI * 2); ctx.rect(x - s * 0.1, y - s * 0.18, s * 1.1, s * 0.36); ctx.rect(x + s * 0.55, y, s * 0.2, s * 0.5);
    }
    ctx.fill();
  }
  function rnd(seed) { var x = Math.sin(seed * 127.1) * 43758.5453; return x - Math.floor(x); }

  /* ---------- duel cookies: every DARLING has its own shape and pattern ----------
     Gold Standard round and golden with a rosette, Biscoff a square speculoos,
     Choc Noir dark with a mask, Dough Vinci with a paint-splashed beanie,
     Charming Churro a sugared churro star with a bow, Sweetheart a heart.
     Player 1 has a solid blue rim, player 2 a dashed red one. */
  var PIECE_COL = {
    "golden-standard": ["#FFEFB8", "#EDC163", "#B8811F"], "biscoff-break": ["#F4BC75", "#C97B36", "#8A4A18"],
    "choc-noir": ["#6E4029", "#3A1C10", "#1A0A04"], "dough-vinci": ["#F8D49A", "#E3A65C", "#B0702E"],
    "charming-churro": ["#F6D79C", "#D9933F", "#9E5A1C"], "the-sweetheart": ["#FFB3BF", "#EC5E75", "#B32D44"]
  };
  function piecePath(id, r) {
    ctx.beginPath();
    var k, a;
    if (id === "biscoff-break") {                    /* square biscuit with a scalloped edge */
      var s = r * 0.78, n = 3, b = s / n;
      for (k = 0; k < n; k++) ctx.arc(-s + (2 * k + 1) * b, -s, b, Math.PI, 0);
      for (k = 0; k < n; k++) ctx.arc(s, -s + (2 * k + 1) * b, b, -Math.PI / 2, Math.PI / 2);
      for (k = 0; k < n; k++) ctx.arc(s - (2 * k + 1) * b, s, b, 0, Math.PI);
      for (k = 0; k < n; k++) ctx.arc(-s, s - (2 * k + 1) * b, b, Math.PI / 2, Math.PI * 1.5);
      ctx.closePath();
    } else if (id === "charming-churro") {           /* a churro seen from the end: a ridged star */
      for (k = 0; k < 16; k++) { a = -Math.PI / 2 + k * Math.PI / 8; var rr2 = k % 2 ? r * 0.74 : r * 1.04; ctx[k ? "lineTo" : "moveTo"](Math.cos(a) * rr2, Math.sin(a) * rr2); }
      ctx.closePath();
    } else if (id === "the-sweetheart") {            /* a heart */
      ctx.moveTo(0, r * 0.98);
      ctx.bezierCurveTo(-r * 0.5, r * 0.62, -r * 1.12, r * 0.22, -r * 1.06, -r * 0.3);
      ctx.bezierCurveTo(-r * 1.0, -r * 0.92, -r * 0.3, -r * 1.06, 0, -r * 0.5);
      ctx.bezierCurveTo(r * 0.3, -r * 1.06, r * 1.0, -r * 0.92, r * 1.06, -r * 0.3);
      ctx.bezierCurveTo(r * 1.12, r * 0.22, r * 0.5, r * 0.62, 0, r * 0.98);
      ctx.closePath();
    } else {
      ctx.arc(0, 0, r, 0, Math.PI * 2);
    }
  }
  function dot(x, y, s, col) { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y, s, 0, Math.PI * 2); ctx.fill(); }
  function chips(r, seed, col, n, size) {
    ctx.fillStyle = col;
    for (var k = 0; k < n; k++) {
      var a = rnd(seed + k * 3.7) * Math.PI * 2, d = r * (0.25 + 0.45 * rnd(seed * 1.3 + k * 5.1)), z = Math.max(1.2, r * size);
      roundRect(Math.cos(a) * d - z, Math.sin(a) * d - z, z * 2, z * 2, z * 0.5); ctx.fill();
    }
  }
  function drawPiece(id, r, seed, own) {
    var c = PIECE_COL[id] || PIECE_COL["golden-standard"];
    ctx.save();
    ctx.save(); ctx.translate(r * 0.08, r * 0.17); piecePath(id, r); ctx.fillStyle = "rgba(40,18,8,0.3)"; ctx.fill(); ctx.restore();
    piecePath(id, r);
    var g = ctx.createRadialGradient(-r * 0.35, -r * 0.4, r * 0.08, 0, 0, r * 1.1);
    g.addColorStop(0, c[0]); g.addColorStop(0.55, c[1]); g.addColorStop(1, c[2]);
    ctx.fillStyle = g; ctx.fill();
    ctx.save(); piecePath(id, r); ctx.clip();
    if (id === "golden-standard") {
      chips(r * 0.9, seed, "#4A2614", 5, 0.12);
      /* the blue first-place rosette */
      ctx.fillStyle = "#1F4E9C"; ctx.beginPath(); ctx.moveTo(r * 0.3, r * 0.5); ctx.lineTo(r * 0.22, r * 1.0); ctx.lineTo(r * 0.42, r * 0.85); ctx.lineTo(r * 0.55, r * 1.0); ctx.lineTo(r * 0.52, r * 0.5); ctx.fill();
      for (var q = 0; q < 10; q++) { var aq = q / 10 * Math.PI * 2; dot(r * 0.42 + Math.cos(aq) * r * 0.22, r * 0.3 + Math.sin(aq) * r * 0.22, r * 0.11, "#2E64C2"); }
      dot(r * 0.42, r * 0.3, r * 0.2, "#2E64C2"); dot(r * 0.42, r * 0.3, r * 0.12, "#F4D46A");
    } else if (id === "biscoff-break") {
      ctx.strokeStyle = "rgba(110,50,12,0.65)"; ctx.lineWidth = Math.max(1, r * 0.08);
      roundRect(-r * 0.56, -r * 0.56, r * 1.12, r * 1.12, r * 0.12); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-r * 0.32, -r * 0.18); ctx.lineTo(r * 0.32, -r * 0.18); ctx.moveTo(-r * 0.32, r * 0.18); ctx.lineTo(r * 0.32, r * 0.18); ctx.stroke();
      dot(-r * 0.32, -r * 0.36, r * 0.07, "rgba(110,50,12,0.65)"); dot(r * 0.32, r * 0.36, r * 0.07, "rgba(110,50,12,0.65)");
    } else if (id === "choc-noir") {
      chips(r * 0.95, seed, "#FFF8EA", 4, 0.09);
      /* the black mask with two eye holes */
      ctx.fillStyle = "#0B0402"; ctx.beginPath();
      ctx.moveTo(-r * 1.1, -r * 0.42); ctx.quadraticCurveTo(0, -r * 0.62, r * 1.1, -r * 0.42); ctx.lineTo(r * 1.1, r * 0.02);
      ctx.quadraticCurveTo(0, -r * 0.08, -r * 1.1, r * 0.02); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#E9C9A0";
      ctx.beginPath(); ctx.ellipse(-r * 0.36, -r * 0.24, r * 0.2, r * 0.12, 0.25, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(r * 0.36, -r * 0.24, r * 0.2, r * 0.12, -0.25, 0, Math.PI * 2); ctx.fill();
      dot(-r * 0.32, -r * 0.24, r * 0.07, "#1A0A04"); dot(r * 0.4, -r * 0.24, r * 0.07, "#1A0A04");
    } else if (id === "dough-vinci") {
      chips(r * 0.6, seed, "#5A3018", 3, 0.1);
      ctx.save(); ctx.translate(0, r * 0.35); chips(r * 0.5, seed + 9, "#5A3018", 2, 0.09); ctx.restore();
      /* paint dripping from under the beanie */
      ctx.fillStyle = "#FF4FA0"; roundRect(-r * 0.75, -r * 0.3, r * 0.2, r * 0.55, r * 0.1); ctx.fill(); dot(-r * 0.65, r * 0.27, r * 0.12, "#FF4FA0");
      ctx.fillStyle = "#7ED321"; roundRect(-r * 0.32, -r * 0.3, r * 0.18, r * 0.4, r * 0.09); ctx.fill(); dot(-r * 0.23, r * 0.12, r * 0.11, "#7ED321");
      ctx.fillStyle = "#FF4FA0"; roundRect(r * 0.5, -r * 0.3, r * 0.2, r * 0.45, r * 0.1); ctx.fill(); dot(r * 0.6, r * 0.17, r * 0.12, "#FF4FA0");
      /* the olive beanie with paint spots */
      ctx.fillStyle = "#7D7A3A"; ctx.fillRect(-r * 1.2, -r * 1.2, r * 2.4, r * 0.92);
      ctx.fillStyle = "#62602B"; ctx.fillRect(-r * 1.2, -r * 0.5, r * 2.4, r * 0.24);
      ctx.strokeStyle = "rgba(40,30,10,0.35)"; ctx.lineWidth = Math.max(1, r * 0.05);
      for (var v = -4; v <= 4; v++) { ctx.beginPath(); ctx.moveTo(v * r * 0.24, -r * 0.5); ctx.lineTo(v * r * 0.24, -r * 0.26); ctx.stroke(); }
      dot(-r * 0.35, -r * 0.8, r * 0.16, "#FFD23A"); dot(r * 0.2, -r * 0.72, r * 0.14, "#FF4FA0"); dot(r * 0.55, -r * 0.88, r * 0.1, "#2BB3A0");
    } else if (id === "charming-churro") {
      ctx.strokeStyle = "rgba(120,60,15,0.55)"; ctx.lineWidth = Math.max(1, r * 0.07);
      for (var k = 0; k < 8; k++) { var ak = -Math.PI / 2 + k * Math.PI / 4; ctx.beginPath(); ctx.moveTo(Math.cos(ak) * r * 0.3, Math.sin(ak) * r * 0.3); ctx.lineTo(Math.cos(ak) * r * 0.9, Math.sin(ak) * r * 0.9); ctx.stroke(); }
      dot(0, 0, r * 0.3, "#F6DDA8");
      for (var z = 0; z < 12; z++) { var az = rnd(seed + z * 2.3) * Math.PI * 2, dz = r * (0.35 + 0.5 * rnd(seed + z * 4.1)); dot(Math.cos(az) * dz, Math.sin(az) * dz, Math.max(0.7, r * 0.05), "#FFFFFF"); }
      /* the red bow */
      ctx.fillStyle = "#D91E36";
      ctx.beginPath(); ctx.moveTo(r * 0.45, -r * 0.55); ctx.lineTo(r * 0.08, -r * 0.82); ctx.lineTo(r * 0.12, -r * 0.3); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(r * 0.45, -r * 0.55); ctx.lineTo(r * 0.85, -r * 0.8); ctx.lineTo(r * 0.8, -r * 0.28); ctx.closePath(); ctx.fill();
      dot(r * 0.45, -r * 0.55, r * 0.12, "#A3122A");
    } else if (id === "the-sweetheart") {
      for (var y2 = 0; y2 < 7; y2++) { var ay = rnd(seed + y2 * 1.9) * Math.PI * 2, dy = r * (0.2 + 0.45 * rnd(seed + y2 * 3.3)); dot(Math.cos(ay) * dy, Math.sin(ay) * dy + r * 0.1, Math.max(0.8, r * 0.07), "#FFF3E8"); }
      ctx.strokeStyle = "rgba(255,255,255,0.7)"; ctx.lineWidth = Math.max(1, r * 0.1); ctx.lineCap = "round";
      ctx.beginPath(); ctx.arc(-r * 0.45, -r * 0.35, r * 0.3, Math.PI * 1.05, Math.PI * 1.5); ctx.stroke();
    }
    ctx.restore();
    /* the rim: dark line, then the player's colour (solid blue, or dashed red) */
    ctx.lineJoin = "round";
    var lw = Math.max(2.2, r * 0.2);
    piecePath(id, r);
    ctx.strokeStyle = "#2A1208"; ctx.lineWidth = lw + 2; ctx.stroke();
    if (own === 0 || own === 1) {
      ctx.strokeStyle = own === 0 ? "#2F7DE1" : "#E5262B"; ctx.lineWidth = lw;
      if (own === 1 && ctx.setLineDash) ctx.setLineDash([r * 0.38, r * 0.24]);
      ctx.stroke();
      if (ctx.setLineDash) ctx.setLineDash([]);
    }
    ctx.restore();
  }

  function drawItem(it, x, y, r, St) {
    var I = L.items[it], c = COL[I.k] || COL.s, so = BB.SORTS[I.k];
    if (I.own >= 0 && duel && duel.chars && mode === "duel") {
      ctx.save(); ctx.translate(x, y);
      drawPiece(duel.chars[I.own], r * 0.95, it * 7 + 3, I.own);
      ctx.restore();
      return;
    }
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = "rgba(40,18,8,0.28)"; ctx.beginPath(); ctx.ellipse(1.5, 3, r, r * 0.92, 0, 0, Math.PI * 2); ctx.fill();
    if (so.drink) {
      var g = ctx.createRadialGradient(-r * 0.35, -r * 0.4, r * 0.1, 0, 0, r);
      g.addColorStop(0, I.k === "m" ? "#FFFFFF" : "rgba(255,255,255,0.75)"); g.addColorStop(0.25, c[0]); g.addColorStop(1, c[1]);
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "#3A1D12"; ctx.lineWidth = 2; ctx.stroke();
      if (I.k === "k") { ctx.fillStyle = "rgba(214,160,98,0.85)"; ctx.beginPath(); ctx.ellipse(0, -r * 0.1, r * 0.55, r * 0.35, 0, 0, Math.PI * 2); ctx.fill(); }
    } else if (I.k === "K") {
      var gk = ctx.createRadialGradient(-r * 0.3, -r * 0.35, 1, 0, 0, r);
      gk.addColorStop(0, "#FFF4B8"); gk.addColorStop(0.5, c[0]); gk.addColorStop(1, c[1]);
      ctx.fillStyle = gk; ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "#5A3A00"; ctx.lineWidth = 2; ctx.stroke();
      shape("schluessel", 0, 0, r * 0.6, "#5A3A00");
    } else {
      ctx.fillStyle = c[0]; ctx.beginPath();
      for (var k = 0; k <= 18; k++) { var a = k / 18 * Math.PI * 2, rr = r * (0.94 + 0.06 * rnd(it * 7 + k)); ctx[k ? "lineTo" : "moveTo"](Math.cos(a) * rr, Math.sin(a) * rr); }
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = "#3A1D12"; ctx.lineWidth = 2; ctx.stroke();
      if (I.k === "b") {
        ctx.strokeStyle = "rgba(110,55,15,0.55)"; ctx.lineWidth = 1.4;
        for (var m = -2; m <= 2; m++) { ctx.beginPath(); ctx.moveTo(-r * 0.7, m * r * 0.28); ctx.lineTo(r * 0.7, m * r * 0.28); ctx.stroke(); }
      } else if (I.k === "i") {
        var col = St && St.col[it] ? PAINT[St.col[it]] : "#FFF8EE";
        ctx.fillStyle = col; ctx.beginPath();
        for (var q = 0; q <= 14; q++) { var a2 = q / 14 * Math.PI * 2, r2 = r * (0.7 + 0.08 * Math.sin(q * 2.3)); ctx[q ? "lineTo" : "moveTo"](Math.cos(a2) * r2, Math.sin(a2) * r2); }
        ctx.closePath(); ctx.fill();
        ctx.strokeStyle = "rgba(58,29,18,0.5)"; ctx.lineWidth = 1.2; ctx.stroke();
      } else {
        var chip = I.k === "w" ? "#FFF8EA" : I.k === "d" ? "#1E0C05" : "#4A2614";
        ctx.fillStyle = chip;
        for (var n = 0; n < 6; n++) { var aa = rnd(it * 3 + n) * Math.PI * 2, dd = r * (0.3 + 0.45 * rnd(it + n * 5)); ctx.fillRect(Math.cos(aa) * dd - 2.2, Math.sin(aa) * dd - 2.2, 4.4, 4.4); }
      }
    }
    /* badge: number or shape (so the sort is clear without colour too) */
    if (I.k !== "K") {
      var form = I.k === "i" ? (St && St.col[it] ? BB.COLOURS[St.col[it]].form : null) : so.form;
      if (I.n) {
        ctx.fillStyle = "rgba(255,250,240,0.95)"; ctx.beginPath(); ctx.arc(0, 0, r * 0.5, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = "#3A1D12"; ctx.lineWidth = 1.5; ctx.stroke();
        ctx.fillStyle = "#3A1D12"; ctx.font = "400 " + Math.round(r * 0.78) + "px 'Bagel Fat One', sans-serif";
        ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(String(I.n), 0, 1);
        if (form) { ctx.fillStyle = "rgba(255,250,240,0.95)"; ctx.beginPath(); ctx.arc(r * 0.62, r * 0.62, r * 0.32, 0, Math.PI * 2); ctx.fill(); shape(form, r * 0.62, r * 0.62, r * 0.2); }
      } else if (form) {
        ctx.fillStyle = "rgba(255,250,240,0.9)"; ctx.beginPath(); ctx.arc(0, 0, r * 0.38, 0, Math.PI * 2); ctx.fill();
        shape(form, 0, 0, r * 0.24);
      }
    }
    if (I.own >= 0) {
      ctx.strokeStyle = I.own === 0 ? "#2F7DE1" : "#E5262B"; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(0, 0, r + 2.5, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.restore();
  }

  var bgCache = null;
  function drawBackground() {
    if (!bgCache || bgCache.width !== W * SCALE || bgCache.height !== H * SCALE) {
      bgCache = document.createElement("canvas"); bgCache.width = W * SCALE; bgCache.height = H * SCALE;
      var b = bgCache.getContext("2d"); b.scale(SCALE, SCALE);
      var g = b.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#5B3624"); g.addColorStop(1, "#3E2216");
      b.fillStyle = g; b.fillRect(0, 0, W, H);
      for (var y = 0; y < H; y += 40) { b.fillStyle = "rgba(0,0,0,0.12)"; b.fillRect(0, y, W, 2); }
      for (var k = 0; k < 160; k++) { b.strokeStyle = "rgba(255,220,170," + (0.03 + rnd(k) * 0.05) + ")"; b.lineWidth = 1; b.beginPath(); var yy = rnd(k * 3) * H; b.moveTo(rnd(k * 5) * W, yy); b.lineTo(rnd(k * 5) * W + 60 + rnd(k) * 120, yy + rnd(k * 7) * 4 - 2); b.stroke(); }
      /* the machine frame */
      b.translate(MX, MY);
      b.save();
      b.shadowColor = "rgba(0,0,0,0.45)"; b.shadowBlur = 18; b.shadowOffsetY = 6;
      b.fillStyle = "#8A5A36"; rr(b, 12, 10, 536, 580, 34); b.fill();
      b.restore();
      var gf = b.createLinearGradient(12, 0, 548, 0); gf.addColorStop(0, "#9C6A42"); gf.addColorStop(0.5, "#B07C50"); gf.addColorStop(1, "#8E5E39");
      b.fillStyle = gf; rr(b, 12, 10, 536, 580, 34); b.fill();
      for (var q = 0; q < 70; q++) { b.strokeStyle = "rgba(70,35,15," + (0.08 + rnd(q + 9) * 0.1) + ")"; b.lineWidth = 1 + rnd(q) * 1.5; b.beginPath(); var x0 = 12 + rnd(q * 11) * 536; b.moveTo(x0, 12); b.bezierCurveTo(x0 + 10, 200, x0 - 12, 400, x0 + 6, 588); b.stroke(); }
      b.strokeStyle = "#4A2A16"; b.lineWidth = 5; rr(b, 12, 10, 536, 580, 34); b.stroke();
      b.fillStyle = "#D9A86C"; rr(b, 28, 26, 504, 548, 22); b.fill();
      var gp = b.createRadialGradient(280, 260, 40, 280, 300, 420); gp.addColorStop(0, "#FBEBCB"); gp.addColorStop(1, "#EFD3A2");
      b.fillStyle = gp; rr(b, 36, 34, 488, 532, 18); b.fill();
      b.strokeStyle = "rgba(120,70,30,0.35)"; b.lineWidth = 2; rr(b, 36, 34, 488, 532, 18); b.stroke();
      /* brass screws */
      [[24, 22], [536, 22], [24, 578], [536, 578]].forEach(function (p) {
        var gs = b.createRadialGradient(p[0] - 2, p[1] - 2, 1, p[0], p[1], 7); gs.addColorStop(0, "#FFF0B0"); gs.addColorStop(1, "#A0761E");
        b.fillStyle = gs; b.beginPath(); b.arc(p[0], p[1], 6, 0, Math.PI * 2); b.fill();
        b.strokeStyle = "#6A4A10"; b.lineWidth = 1.5; b.beginPath(); b.moveTo(p[0] - 4, p[1]); b.lineTo(p[0] + 4, p[1]); b.stroke();
      });
      /* the tray at the bottom */
      b.fillStyle = "#7A4A2A"; rr(b, 44, 506, 472, 60, 14); b.fill();
      b.fillStyle = "rgba(0,0,0,0.18)"; rr(b, 48, 510, 464, 12, 8); b.fill();
    }
    ctx.drawImage(bgCache, 0, 0, W, H);
  }
  function rr(b, x, y, w, h, r) { b.beginPath(); b.moveTo(x + r, y); b.arcTo(x + w, y, x + w, y + h, r); b.arcTo(x + w, y + h, x, y + h, r); b.arcTo(x, y + h, x, y, r); b.arcTo(x, y, x + w, y, r); b.closePath(); }

  /* chutes: wooden slides with a groove and small arrows */
  function slide(a, b, active, paint) {
    var dx = b.x - a.x, dy = b.y - a.y, len = Math.sqrt(dx * dx + dy * dy);
    ctx.lineCap = "round";
    ctx.strokeStyle = active === false ? "rgba(120,80,50,0.35)" : "#8F5B34"; ctx.lineWidth = 22;
    ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
    ctx.strokeStyle = active === false ? "rgba(230,200,160,0.35)" : "#E9C891"; ctx.lineWidth = 13;
    ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
    if (len > 26 && active !== false) {
      var ux = dx / len, uy = dy / len;
      ctx.strokeStyle = "rgba(140,90,50,0.55)"; ctx.lineWidth = 2;
      for (var s = 14; s < len - 10; s += 22) {
        var cx = a.x + ux * s, cy = a.y + uy * s;
        ctx.beginPath(); ctx.moveTo(cx - ux * 4 - uy * 4, cy - uy * 4 + ux * 4); ctx.lineTo(cx + ux * 2, cy + uy * 2); ctx.lineTo(cx - ux * 4 + uy * 4, cy - uy * 4 - ux * 4); ctx.stroke();
      }
    }
    if (paint) {
      var mx = a.x + dx * 0.5, my = a.y + dy * 0.5;
      ctx.fillStyle = "#5C5C66"; roundRect(mx - 13, my - 22, 26, 14, 4); ctx.fill();
      ctx.fillStyle = PAINT[paint]; ctx.beginPath(); ctx.arc(mx, my - 2, 10, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "#3A1D12"; ctx.lineWidth = 2; ctx.stroke();
      shape(BB.COLOURS[paint].form, mx, my - 2, 5.5, "#FFFFFF");
      ctx.fillStyle = PAINT[paint]; ctx.beginPath(); ctx.ellipse(mx + 6, my + 11, 3, 5, 0, 0, Math.PI * 2); ctx.fill();
    }
  }
  var badges = [];
  function drawChutes() {
    var pairs = {};
    badges = [];
    L.chutes.forEach(function (c, ci) {
      if (c.from.t === "w" && c.to[0].t === "w") pairs[c.from.i + "." + c.from.d + ">" + c.to[0].i + "." + c.to[0].d] = 1;
    });
    L.chutes.forEach(function (c, ci) {
      var a = endPoint(c.from, 1);
      if (c.kind === "sw") {
        var on = S.sw[c.sw];
        c.to.forEach(function (t, k) { if (k !== on) slide(a, endPoint(t, 1), false); });
        slide(a, endPoint(c.to[on], 1), true, c.paint);
        return;
      }
      var b = endPoint(c.to[0], 1);
      if (c.from.t === "i") { slide({ x: a.x, y: a.y - 6 }, b, true, c.paint); return; }
      var dx = b.x - a.x, dy = b.y - a.y;
      if (Math.sqrt(dx * dx + dy * dy) < 26) {
        var both = c.to[0].t === "w" && pairs[c.to[0].i + "." + c.to[0].d + ">" + c.from.i + "." + c.from.d];
        if (both && c.from.i > c.to[0].i) return;
        badges.push({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, t: both ? "⇄" : (dx >= 0 ? "→" : "←") });
        return;
      }
      slide(a, b, true, c.paint);
    });
  }
  function drawBelts() {
    L.gears.forEach(function (g) {
      if (g[2] !== 1) return;
      var A = L.wheels[g[0]], B = L.wheels[g[1]], dx = B.x - A.x, dy = B.y - A.y, len = Math.sqrt(dx * dx + dy * dy);
      var nx = -dy / len, ny = dx / len, ra = A.r * 0.55, rb = B.r * 0.55;
      ctx.strokeStyle = "#3B2A22"; ctx.lineWidth = 9; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(A.x + nx * ra, A.y + ny * ra); ctx.lineTo(B.x + nx * rb, B.y + ny * rb); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(A.x - nx * ra, A.y - ny * ra); ctx.lineTo(B.x - nx * rb, B.y - ny * rb); ctx.stroke();
      ctx.strokeStyle = "rgba(255,255,255,0.15)"; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(A.x + nx * ra, A.y + ny * ra); ctx.lineTo(B.x + nx * rb, B.y + ny * rb); ctx.stroke();
    });
  }

  function wheelAngle(w, St, frac) {
    /* frac: animation offset in positions */
    return (St.rot[w] + (frac || 0));
  }
  function meshed(w) { return L.gears.some(function (g) { return g[2] === -1 && (g[0] === w || g[1] === w); }); }
  function belted(w) { return L.gears.some(function (g) { return g[2] === 1 && (g[0] === w || g[1] === w); }); }

  function drawWheel(w, St, off, now, hidden) {
    var Wh = L.wheels[w], r = Wh.r, rotPos = St.rot[w] + off, base = (rotPos * 360 / Wh.n) * Math.PI / 180;
    var selected = currentPart() && currentPart().t === "w" && currentPart().i === w;
    var locked = St.lock[w];
    ctx.save();
    ctx.translate(Wh.x, Wh.y);
    /* glow when chosen */
    if (selected && !(mode === "duel" && !duel.human[duel.turn])) {
      ctx.fillStyle = "rgba(255,214,70," + (0.35 + 0.15 * Math.sin(now / 220)) + ")";
      ctx.beginPath(); ctx.arc(0, 0, r + 15, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = "rgba(40,18,8,0.3)"; ctx.beginPath(); ctx.arc(3, 5, r + 3, 0, Math.PI * 2); ctx.fill();
    ctx.rotate(base);
    /* gear teeth */
    if (meshed(w)) {
      ctx.fillStyle = "#8C6A2E";
      var teeth = Math.round(r / 4.2);
      for (var t = 0; t < teeth; t++) { ctx.save(); ctx.rotate(t / teeth * Math.PI * 2); roundRect(-4.5, -r - 7, 9, 10, 2); ctx.fill(); ctx.restore(); }
    }
    /* brass rim, wooden disc */
    var gr = ctx.createRadialGradient(-r * 0.3, -r * 0.3, r * 0.2, 0, 0, r + 3);
    gr.addColorStop(0, "#FFE9A6"); gr.addColorStop(0.6, "#D9A93E"); gr.addColorStop(1, "#8F6A1E");
    ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(0, 0, r + 3, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#5A3A10"; ctx.lineWidth = 2; ctx.stroke();
    var gw = ctx.createRadialGradient(0, 0, r * 0.2, 0, 0, r);
    gw.addColorStop(0, locked ? "#B5AFA6" : "#D59A5C"); gw.addColorStop(1, locked ? "#8D867C" : "#B5743E");
    ctx.fillStyle = gw; ctx.beginPath(); ctx.arc(0, 0, r - 3, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "rgba(90,45,15,0.25)"; ctx.lineWidth = 1.2;
    for (var g2 = 1; g2 < 5; g2++) { ctx.beginPath(); ctx.arc(r * 0.06, -r * 0.04, r * g2 * 0.19, 0, Math.PI * 2); ctx.stroke(); }
    /* pockets */
    for (var k = 0; k < Wh.n; k++) {
      var a = (-90 + Wh.off + k * 360 / Wh.n) * Math.PI / 180, px = Math.cos(a) * r * 0.6, py = Math.sin(a) * r * 0.6;
      if (Wh.pat.charAt(k) !== "1") {
        ctx.fillStyle = "rgba(90,45,15,0.25)"; ctx.beginPath(); ctx.arc(px, py, 3, 0, Math.PI * 2); ctx.fill();
        continue;
      }
      ctx.save(); ctx.translate(px, py); ctx.rotate(a + Math.PI / 2);
      ctx.fillStyle = "#6E3E1C"; roundRect(-6, -r * 0.42 - 2, 12, r * 0.3, 3); ctx.fill();
      ctx.fillStyle = "#FBEBCB"; roundRect(-r * 0.27, -r * 0.27, r * 0.54, r * 0.54, 7); ctx.fill();
      ctx.strokeStyle = "#6E3E1C"; ctx.lineWidth = 2.5; ctx.stroke();
      ctx.restore();
    }
    /* hub */
    var gh = ctx.createRadialGradient(-3, -3, 1, 0, 0, r * 0.22);
    gh.addColorStop(0, "#FFF0B8"); gh.addColorStop(1, "#A57A22");
    ctx.fillStyle = gh; ctx.beginPath(); ctx.arc(0, 0, r * 0.2, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#5A3A10"; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = "#5A3A10"; ctx.fillRect(-r * 0.1, -2, r * 0.2, 4); ctx.fillRect(-2, -r * 0.1, 4, r * 0.2);
    ctx.restore();
    /* items */
    for (var p = 0; p < Wh.n; p++) {
      var it = St.pk[w][p];
      if (it < 0 || (hidden && hidden[it])) continue;
      var aa = (-90 + Wh.off + (p + rotPos) * 360 / Wh.n) * Math.PI / 180;
      drawItem(it, Wh.x + Math.cos(aa) * r * 0.6, Wh.y + Math.sin(aa) * r * 0.6, Math.min(17, r * 0.3), St);
    }
    /* lock, motor */
    if (locked) {
      ctx.save(); ctx.translate(Wh.x, Wh.y);
      ctx.strokeStyle = "#555"; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(0, -8, 10, Math.PI, 0); ctx.stroke();
      ctx.fillStyle = "#C9A03A"; roundRect(-14, -8, 28, 22, 5); ctx.fill(); ctx.strokeStyle = "#5A3A10"; ctx.lineWidth = 2; ctx.stroke();
      ctx.fillStyle = "#3A2408"; ctx.beginPath(); ctx.arc(0, 1, 3.5, 0, Math.PI * 2); ctx.fill(); ctx.fillRect(-1.5, 2, 3, 7);
      ctx.restore();
    }
    if (Wh.auto) {
      ctx.save(); ctx.translate(Wh.x + r * 0.78, Wh.y - r * 0.78);
      ctx.fillStyle = "#4F6E7A"; roundRect(-16, -11, 32, 22, 6); ctx.fill(); ctx.strokeStyle = "#22343B"; ctx.lineWidth = 2; ctx.stroke();
      ctx.fillStyle = "#FFE36A"; ctx.font = "700 11px Andika, sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillText("↻ " + "M", 0, 1);
      ctx.restore();
    }
    /* turning arrows on the chosen wheel */
    if (selected && !locked && !Wh.auto && mode !== "menu" && !(mode === "duel" && !duel.human[duel.turn])) {
      var hintHere = hintMove && hintMove.t === "w" && hintMove.w === w && now < hintUntil;
      arrowArc(Wh.x, Wh.y, r + 22, 1, hintHere && hintMove.d > 0, now);
      arrowArc(Wh.x, Wh.y, r + 22, -1, hintHere && hintMove.d < 0, now);
    }
  }
  function arrowArc(x, y, R, dir, strong, now) {
    var a0 = dir > 0 ? -Math.PI / 2 + 0.25 : -Math.PI / 2 - 0.25, a1 = dir > 0 ? a0 + 0.9 : a0 - 0.9;
    ctx.strokeStyle = strong ? "rgba(255,90,40," + (0.7 + 0.3 * Math.sin(now / 120)) + ")" : "rgba(58,29,18,0.55)";
    ctx.lineWidth = strong ? 6 : 4; ctx.lineCap = "round";
    ctx.beginPath(); ctx.arc(x, y, R, Math.min(a0, a1), Math.max(a0, a1)); ctx.stroke();
    var ex = x + Math.cos(a1) * R, ey = y + Math.sin(a1) * R, tx = -Math.sin(a1) * dir, ty = Math.cos(a1) * dir;
    ctx.fillStyle = ctx.strokeStyle; ctx.beginPath();
    ctx.moveTo(ex + tx * 9, ey + ty * 9); ctx.lineTo(ex - ty * 7, ey + tx * 7); ctx.lineTo(ex + ty * 7, ey - tx * 7); ctx.closePath(); ctx.fill();
  }
  function currentPart() { return L && sel < L.selectable.length ? L.selectable[sel] : null; }

  function drawSwitches(now) {
    L.switches.forEach(function (ci, s) {
      var c = L.chutes[ci], a = endPoint(c.from, 1), b = endPoint(c.to[S.sw[s]], 1);
      var dx = b.x - a.x, dy = b.y - a.y, len = Math.sqrt(dx * dx + dy * dy) || 1, cx = a.x + dx / len * 24, cy = a.y + dy / len * 24;
      var chosen = currentPart() && currentPart().t === "s" && currentPart().i === s;
      var hintHere = hintMove && hintMove.t === "s" && hintMove.s === s && now < hintUntil;
      if (chosen || hintHere) { ctx.fillStyle = hintHere ? "rgba(255,90,40,0.5)" : "rgba(255,214,70,0.55)"; ctx.beginPath(); ctx.arc(cx, cy, 24, 0, Math.PI * 2); ctx.fill(); }
      ctx.fillStyle = "#4F6E7A"; ctx.beginPath(); ctx.arc(cx, cy, 15, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "#22343B"; ctx.lineWidth = 2.5; ctx.stroke();
      ctx.strokeStyle = "#FFE36A"; ctx.lineWidth = 5; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + dx / len * 12, cy + dy / len * 12); ctx.stroke();
      ctx.fillStyle = "#FFE36A"; ctx.beginPath(); ctx.arc(cx, cy, 4, 0, Math.PI * 2); ctx.fill();
      c.sx = cx; c.sy = cy;
    });
  }

  function drawHoppers(St, hidden) {
    layout.hoppers.forEach(function (h) {
      var n = L.inputs[h.i], q = n.q.slice(St.inq[h.i]).filter(function (it) { return !(hidden && hidden[it]); });
      ctx.fillStyle = "#B98454"; ctx.strokeStyle = "#5A341A"; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(h.x - 52, h.y); ctx.lineTo(h.x + 52, h.y); ctx.lineTo(h.x + 14, h.y + 72); ctx.lineTo(h.x - 14, h.y + 72); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "rgba(255,240,210,0.25)"; ctx.beginPath(); ctx.moveTo(h.x - 44, h.y + 4); ctx.lineTo(h.x - 30, h.y + 4); ctx.lineTo(h.x - 8, h.y + 66); ctx.lineTo(h.x - 12, h.y + 66); ctx.closePath(); ctx.fill();
      var rows = [[0], [1, 2], [3, 4, 5]], ys = [h.y + 56, h.y + 34, h.y + 12];
      rows.forEach(function (row, ri) {
        row.forEach(function (qi, ci) {
          if (qi >= q.length) return;
          var x = h.x + (ci - (row.length - 1) / 2) * 30;
          drawItem(q[qi], x, ys[ri], 13, St);
        });
      });
      if (q.length > 6) { ctx.fillStyle = "#3A1D12"; ctx.font = "700 12px Andika"; ctx.textAlign = "center"; ctx.fillText("+" + (q.length - 6), h.x + 48, h.y + 10); }
    });
  }

  function drawBoxes(St) {
    layout.boxes.forEach(function (b) {
      var E = L.exits[b.i], x = b.x - b.w / 2, y = b.y;
      ctx.fillStyle = E.key ? "#8D8F96" : "#C98F55"; roundRect(x, y, b.w, b.h, 7); ctx.fill();
      ctx.strokeStyle = "#4A2A16"; ctx.lineWidth = 2.5; ctx.stroke();
      ctx.fillStyle = E.key ? "#6C6E75" : "#A86F3A"; roundRect(x - 3, y - 5, b.w + 6, 10, 4); ctx.fill(); ctx.stroke();
      /* what goes in */
      var inside = [];
      L.items.forEach(function (it, i) { if (St.done[i] && boxOf[i] === b.i) inside.push(i); });
      inside.slice(-4).forEach(function (it, k) { drawItem(it, x + 14 + k * 12, y + 8, 9, St); });
      var lx = b.x, ly = y + 30;
      ctx.fillStyle = "#FFF6E1"; roundRect(x + 6, y + 16, b.w - 12, 26, 6); ctx.fill();
      if (E.key) {
        ctx.fillStyle = "#3A2408"; ctx.beginPath(); ctx.arc(lx, ly - 3, 5, 0, Math.PI * 2); ctx.fill(); ctx.fillRect(lx - 2, ly - 1, 4, 9);
      } else if (E.seq) {
        var list = L.items.map(function (I, i) { return i; }).filter(function (i) { return L.items[i].k !== "K" && (!E.k || L.items[i].k === E.k); })
          .sort(function (a, c) { return L.items[a].n - L.items[c].n; });
        ctx.font = "400 13px 'Bagel Fat One', sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
        var step = Math.min(13, (b.w - 18) / Math.max(1, list.length));
        list.forEach(function (i, k) {
          ctx.fillStyle = St.done[i] ? "#2E7D4F" : "#3A1D12";
          ctx.fillText(String(L.items[i].n), lx - (list.length - 1) * step / 2 + k * step, ly - (E.k ? 4 : 0));
        });
        if (E.k) shape(BB.SORTS[E.k].form, lx, ly + 8, 4);
      } else if (E.c) {
        if (E.c === "-") { ctx.fillStyle = "#FFF8EE"; ctx.beginPath(); ctx.arc(lx - 16, ly, 8, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = "#3A1D12"; ctx.lineWidth = 1.5; ctx.stroke(); ctx.fillStyle = "#3A1D12"; ctx.font = "700 10px Andika"; ctx.textAlign = "left"; ctx.textBaseline = "middle"; ctx.fillText("weiss", lx - 6, ly); }
        else { ctx.fillStyle = PAINT[E.c]; ctx.beginPath(); ctx.arc(lx - 16, ly, 8, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = "#3A1D12"; ctx.lineWidth = 1.5; ctx.stroke(); shape(BB.COLOURS[E.c].form, lx - 16, ly, 4.5, "#FFFFFF"); ctx.fillStyle = "#3A1D12"; ctx.font = "700 " + (BB.COLOURS[E.c].name.length > 5 ? 8.5 : 10) + "px Andika"; ctx.textAlign = "left"; ctx.textBaseline = "middle"; ctx.fillText(BB.COLOURS[E.c].name, lx - 6, ly); }
      } else if (E.k) {
        var so = BB.SORTS[E.k], c = COL[E.k];
        ctx.fillStyle = c[0]; ctx.beginPath(); ctx.arc(lx - 14, ly, 8, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = "#3A1D12"; ctx.lineWidth = 1.5; ctx.stroke();
        shape(so.form, lx + 8, ly, 7);
      } else {
        ctx.fillStyle = "#3A1D12"; ctx.font = "700 11px Andika"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("alle", lx, ly);
      }
    });
  }

  /* where an item is drawn while it slides */
  function itemPos(St, it) {
    for (var w = 0; w < L.wheels.length; w++) {
      var p = St.pk[w].indexOf(it);
      if (p >= 0) { var d = BB.dirOf(L, St, w, p); return BB.pointOf(L, { i: w, d: d }, 0.6); }
    }
    return null;
  }
  function pathFor(m, before) {
    var pts = [];
    if (m.from.t === "i") { var h = layout.hoppers[m.from.i]; pts.push({ x: h.x, y: h.y + 56 }); pts.push({ x: h.x, y: h.y + 76 }); }
    else { pts.push(BB.pointOf(L, m.from, 0.6)); pts.push(BB.pointOf(L, m.from, 1)); }
    if (m.to.t === "w") { pts.push(BB.pointOf(L, m.to, 1)); pts.push(BB.pointOf(L, m.to, 0.6)); }
    else { var b = layout.boxes[m.to.i]; pts.push({ x: b.x, y: b.y + 2 }); pts.push({ x: b.x, y: b.y + 18 }); }
    return pts;
  }
  function along(pts, t) {
    var lens = [], tot = 0;
    for (var i = 1; i < pts.length; i++) { var l = Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y); lens.push(l); tot += l; }
    var d = t * tot;
    for (var k = 0; k < lens.length; k++) {
      if (d <= lens[k] || k === lens.length - 1) { var f = lens[k] ? Math.min(1, d / lens[k]) : 1; return { x: pts[k].x + (pts[k + 1].x - pts[k].x) * f, y: pts[k].y + (pts[k + 1].y - pts[k].y) * f }; }
      d -= lens[k];
    }
    return pts[pts.length - 1];
  }
  function ease(t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }

  function drawMachine(now) {
    var St = S, off = {}, moving = null, frac = 0, hidden = null;
    if (anim) {
      var st = anim.st, el = now - anim.t0, speed = AUTO ? 0.6 : 1;
      if (anim.phase === "turn") {
        frac = Math.min(1, el / (TURN_MS * speed));
        St = st.from;
        st.turned.forEach(function (t) { off[t[0]] = t[1] * ease(frac); });
        if (frac >= 1) { anim.phase = "slide"; anim.t0 = now; anim.tick = 0; if (st.snaps.length) SFX.slide(); }
      }
      if (anim.phase === "slide") {
        if (anim.tick >= st.snaps.length) { finishAnim(); St = S; }
        else {
          var sn = st.snaps[anim.tick], p = Math.min(1, (now - anim.t0) / (SLIDE_MS * (anim.quick ? 0.7 : 1) * speed));
          St = sn.before; hidden = {}; sn.moves.forEach(function (m) { hidden[m.it] = 1; });
          moving = { moves: sn.moves, p: ease(p) };
          if (p >= 1) { onSlideMoves(sn.moves); anim.tick++; anim.t0 = now; }
        }
      }
    }
    drawBelts();
    drawChutes();
    drawBoxes(St);
    drawHoppers(St, hidden);
    for (var w = 0; w < L.wheels.length; w++) drawWheel(w, St, off[w] || 0, now, hidden);
    badges.forEach(function (g) {
      ctx.fillStyle = "#E9C891"; ctx.strokeStyle = "#8F5B34"; ctx.lineWidth = 2.5;
      roundRect(g.x - 13, g.y - 10, 26, 20, 8); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#6A3E1E"; ctx.font = "700 14px Andika, sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillText(g.t, g.x, g.y + 1);
    });
    drawSwitches(now);
    if (moving) moving.moves.forEach(function (m) { var pt = along(pathFor(m), moving.p); drawItem(m.it, pt.x, pt.y, 15, St); });
  }

  function wrap(text, maxW, font) {
    ctx.font = font;
    var words = String(text).split(" "), lines = [], line = "";
    words.forEach(function (w) { var t = line ? line + " " + w : w; if (ctx.measureText(t).width > maxW && line) { lines.push(line); line = w; } else line = t; });
    if (line) lines.push(line);
    return lines;
  }
  /* the level card: wide (beside the machine) or flat (above it on a phone) */
  function drawInfo(x, y, w, h) {
    ctx.fillStyle = "#FFF6E1"; roundRect(x, y, w, h, 16); ctx.fill();
    ctx.strokeStyle = "#3A1D12"; ctx.lineWidth = 3; ctx.stroke();
    ctx.textAlign = "left"; ctx.textBaseline = "alphabetic";
    var flat = w > 400, fs;
    if (mode === "level") {
      var raw = LV[levelIndex], opt = optOf(raw.id), rec = save.best[raw.id], two = opt + Math.max(2, Math.ceil(opt * 0.4));
      ctx.fillStyle = "#B4532A"; ctx.font = "700 " + (flat ? 14 : 12) + "px Andika, sans-serif";
      ctx.fillText("WELT " + raw.welt + " · LEVEL " + raw.id, x + 14, y + 20);
      ctx.fillStyle = "#3A1D12";
      var maxName = flat ? w - 220 : w - 28;
      fs = flat ? 23 : 17;
      do { ctx.font = "400 " + fs + "px 'Bagel Fat One', sans-serif"; } while (ctx.measureText(raw.name).width > maxName && --fs > 11);
      ctx.fillText(raw.name, x + 14, y + (flat ? 50 : 42));
      if (flat) {
        ctx.textAlign = "right";
        ctx.font = "700 19px Andika, sans-serif"; ctx.fillText("Züge: " + movesUsed + (rec ? "  (Rekord " + rec + ")" : ""), x + w - 14, y + 24);
        ctx.fillStyle = "#C88A10"; ctx.font = "700 16px Andika, sans-serif";
        ctx.fillText("★★★ bei " + opt + " · ★★ bis " + two, x + w - 14, y + 50);
        ctx.textAlign = "left";
        return;
      }
      ctx.font = "700 15px Andika, sans-serif";
      ctx.fillText("Züge: " + movesUsed, x + 14, y + 68);
      ctx.fillStyle = "#6A4435"; ctx.font = "700 13px Andika, sans-serif";
      if (rec) ctx.fillText("Rekord: " + rec, x + 120, y + 68);
      ctx.fillStyle = "#C88A10"; ctx.font = "700 14px Andika, sans-serif";
      ctx.fillText("★★★ bei " + opt + " Zügen", x + 14, y + 92);
      ctx.fillStyle = "#6A4435"; ctx.font = "700 12px Andika, sans-serif";
      ctx.fillText("★★ bis " + two, x + 150, y + 92);
    } else if (mode === "duel") {
      var g = duel.gegner, a = scored(S, 0), b = scored(S, 1);
      var who = duel.over ? "Fertig!" : duel.turn === 0 ? (g ? "Du bist dran" : "Spieler 1 ist dran") : (g ? (duel.thinking ? g.name + " überlegt …" : g.name + " ist dran") : "Spieler 2 ist dran");
      var names = [g ? "Du" : "1: " + charOf(duel.chars[0]).name, g ? g.name : "2: " + charOf(duel.chars[1]).name];
      var rows = flat ? [[x + 14, y + 22], [x + 14, y + 50]] : [[x + 14, y + 52], [x + 14, y + 76]];
      ctx.font = "700 12px Andika, sans-serif"; ctx.fillStyle = "#B4532A";
      if (!flat) ctx.fillText(g ? "DARLINGS-CUP" : "DUELL ZU ZWEIT", x + 14, y + 20);
      [0, 1].forEach(function (p) {
        var rx = rows[p][0], ry = rows[p][1], on = !duel.over && duel.turn === p;
        if (on) { ctx.fillStyle = "rgba(255,214,70,0.55)"; roundRect(rx - 6, ry - 15, flat ? 290 : w - 16, 22, 8); ctx.fill(); }
        ctx.save(); ctx.translate(rx + 9, ry - 4); drawPiece(duel.chars[p], 8.5, 3, p); ctx.restore();
        ctx.fillStyle = p === 0 ? "#2F64B8" : "#B8302A"; ctx.font = "700 " + (flat ? 17 : 14) + "px Andika, sans-serif"; ctx.textAlign = "left";
        ctx.fillText(names[p], rx + 24, ry);
        ctx.textAlign = "right"; ctx.fillText(a * (1 - p) + b * p + " / " + owned(p), flat ? rx + 278 : x + w - 14, ry);
        ctx.textAlign = "left";
      });
      ctx.fillStyle = "#3A1D12";
      if (flat) {
        ctx.textAlign = "right"; ctx.font = "700 12px Andika, sans-serif"; ctx.fillStyle = "#B4532A";
        ctx.fillText(g ? "DARLINGS-CUP" : "FREUNDSCHAFTSDUELL", x + w - 14, y + 18);
        ctx.fillStyle = "#3A1D12"; ctx.font = "700 16px Andika, sans-serif"; ctx.fillText(who, x + w - 14, y + 40);
        ctx.fillStyle = "#6A4435"; ctx.font = "700 13px Andika, sans-serif"; ctx.fillText("noch " + Math.max(0, duel.movesLeft) + " Züge", x + w - 14, y + 58);
        ctx.textAlign = "left";
        return;
      }
      ctx.font = (who.length > 24 ? "700 12px" : "700 13px") + " Andika, sans-serif";
      ctx.fillText(who, x + 14, y + 100);
      ctx.textAlign = "right"; ctx.fillStyle = "#6A4435"; ctx.font = "700 12px Andika, sans-serif";
      ctx.fillText("noch " + Math.max(0, duel.movesLeft) + " Züge", x + w - 14, y + 20);
      ctx.textAlign = "left";
    }
  }
  function drawButtons() {
    var big = HOCH;
    BTN.forEach(function (b, k) {
      var chosen = !T || !T.touch ? sel === L.selectable.length + k : false;
      if (chosen) { ctx.fillStyle = "rgba(255,214,70,0.7)"; roundRect(b.x - 5, b.y - 5, b.w + 10, b.h + 10, 16); ctx.fill(); }
      ctx.fillStyle = b.id === "tipp" ? "#F2B632" : "#FFF6E1"; roundRect(b.x, b.y, b.w, b.h, 13); ctx.fill();
      ctx.strokeStyle = "#3A1D12"; ctx.lineWidth = 3; ctx.stroke();
      ctx.fillStyle = "#3A1D12"; ctx.font = "400 " + (big ? 20 : 16) + "px 'Bagel Fat One', sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillText(b.label, b.x + b.w / 2, b.y + b.h / 2 + 1);
    });
  }
  /* the speech bubble; tail "down" (to Biscoff below) or "right" (to Biscoff beside) */
  function drawBubble(x, y, w, maxH, tail, fsz) {
    if (!say.text) return 0;
    var lh = Math.round(fsz * 1.36), lines = wrap(say.text, w - 30, "700 " + fsz + "px Andika, sans-serif");
    var maxLines = Math.max(1, Math.floor((maxH - 22) / lh));
    lines = lines.slice(0, maxLines);
    var bh = 22 + lines.length * lh;
    if (tail === "right") { bh = Math.max(bh, Math.min(maxH, 90)); }
    ctx.fillStyle = "#FFFFFF"; roundRect(x, y, w, bh, 16); ctx.fill();
    ctx.strokeStyle = "#3A1D12"; ctx.lineWidth = 3; ctx.stroke();
    ctx.beginPath();
    if (tail === "right") { var ty = y + Math.min(bh - 24, 40); ctx.moveTo(x + w - 1, ty); ctx.lineTo(x + w + 18, ty + 10); ctx.lineTo(x + w - 1, ty + 22); }
    else { ctx.moveTo(x + 90, y + bh - 1); ctx.lineTo(x + 104, y + bh + 16); ctx.lineTo(x + 120, y + bh - 1); }
    ctx.closePath(); ctx.fillStyle = "#FFFFFF"; ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#FFFFFF";
    if (tail === "right") ctx.fillRect(x + w - 5, ty - 2, 6, 26); else ctx.fillRect(x + 88, y + bh - 4, 34, 5);
    ctx.fillStyle = "#3A1D12"; ctx.textAlign = "left"; ctx.textBaseline = "top"; ctx.font = "700 " + fsz + "px Andika, sans-serif";
    lines.forEach(function (l, i) { ctx.fillText(l, x + 14, y + 11 + i * lh); });
    ctx.textBaseline = "alphabetic";
    return bh;
  }
  /* who speaks: Biscoff, or the friend in a duel */
  function drawSpeaker(now, cx, fy, maxH, maxW) {
    var face = now < faceUntil ? react : 2;
    var other = null;
    if (mode === "duel") {
      if (duel.gegner) other = duel.gegner.id !== "biscoff-break" ? duel.gegner : null;
      else other = charOf(duel.chars[duel.over ? 0 : duel.turn]);
      if (other && other.id === "biscoff-break") other = null;
    }
    if (other) { drawFriend(other, face, cx, fy, maxH, maxW); return; }
    var fr = face === 0 ? 0 : face === 1 ? 1 : face === 3 ? 3 : 2;
    var bob = Math.sin(now / 500) * 2;
    if (mode === "level" && now < toolUntil && ready(PIC.schraubt)) {
      var th = Math.min(210, maxH), tw = th * PIC.schraubt.naturalWidth / PIC.schraubt.naturalHeight;
      if (tw > maxW) { tw = maxW; th = tw * PIC.schraubt.naturalHeight / PIC.schraubt.naturalWidth; }
      ctx.save(); ctx.translate(cx, fy + th);
      ctx.rotate(Math.sin(now / 160) * 0.012);
      ctx.drawImage(PIC.schraubt, -tw / 2, -th, tw, th);
      ctx.restore();
    } else if (ready(PIC.figur)) {
      var fw = PIC.figur.naturalWidth / 4, fh = PIC.figur.naturalHeight, hh = Math.min(200, maxH), ww = hh * fw / fh;
      if (ww > maxW) { ww = maxW; hh = ww * fh / fw; }
      ctx.drawImage(PIC.figur, fr * fw, 0, fw, fh, cx - ww / 2, fy + bob, ww, hh);
    }
  }
  function drawSide(now) {
    if (HOCH) {
      drawInfo(12, 6, 536, 64);
      drawButtons();
      var top = MY + 606 + 52 + 12, room = H - top - 6;
      drawBubble(12, top, 372, room, "right", 17);
      drawSpeaker(now, 470, top, room, 158);
      return;
    }
    var x = 560, w = 230;
    drawInfo(x, 12, w, 110);
    drawButtons();
    var by = 246, bh = drawBubble(x, by, w, 170, "down", 14) || 140;
    var fy = by + bh + 14;
    drawSpeaker(now, x + w / 2, fy, H - fy - 2, 220);
  }
  function drawFriend(g, face, cx, y, h, maxW) {
    var map = [0, 1, 2, 3];   // neutral, happy, thinking, worried
    var k = face === 0 ? 2 : face === 1 ? 1 : face === 3 ? 3 : 0;
    maxW = maxW || 220;
    if (g.pic && ready(g.pic)) {
      var fw = g.pic.naturalWidth / 4, fh = g.pic.naturalHeight, ww = h * fw / fh;
      if (ww > maxW) { ww = maxW; h = ww * fh / fw; }
      ctx.drawImage(g.pic, map[k] * fw, 0, fw, fh, cx - ww / 2, y, ww, h);
    } else if (g.pics) {
      var im = g.pics[[0, 1, 2, 3][k]];
      if (ready(im)) { var w2 = h * im.naturalWidth / im.naturalHeight; if (w2 > maxW) { w2 = maxW; h = w2 * im.naturalHeight / im.naturalWidth; } ctx.drawImage(im, cx - w2 / 2, y, w2, h); }
    }
  }

  function drawPlaying(now) {
    drawBackground();
    if (!L) return;
    ctx.save();
    ctx.translate(MX, MY);
    try {
      drawMachine(now);
      /* small hint how it works, for the first levels */
      if (mode === "level" && levelIndex < 2 && movesUsed < 2 && !anim) {
        var touchy = T && T.touch, tw = touchy ? 360 : 300;
        ctx.fillStyle = "rgba(58,29,18,0.8)"; roundRect(46, 466, tw, 34, 10); ctx.fill();
        ctx.fillStyle = "#FFF6E1"; ctx.font = "700 " + (touchy ? 16 : 13) + "px Andika, sans-serif"; ctx.textAlign = "left"; ctx.textBaseline = "middle";
        ctx.fillText(touchy ? "Rechts tippen dreht ↻   links tippen ↺" : "Leertaste dreht ↻   ↑ dreht zurück ↺", 58, 484);
      }
    } finally { ctx.restore(); }
    drawSide(now);
  }

  function frame() {
    window.requestAnimationFrame(frame);
    step();
  }
  /* if the browser holds back animation frames, moves and duels still finish */
  window.setInterval(function () { if (performance.now() - lastNow > 300) step(); }, 250);
  function step() {
    var now = performance.now();
    lastNow = now;
    try { music(); } catch (e) {}
    ctx.setTransform(SCALE, 0, 0, SCALE, 0, 0);
    try { drawPlaying(now); } catch (err) { if (window.console) window.console.error(err); anim = null; }
  }

  /* ---------- keys ---------- */
  function isSpace(e) { return e.key === " " || e.key === "Spacebar" || e.code === "Space"; }
  document.addEventListener("keydown", function (e) {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    var layer = openLayer();
    if (layer) { panelKey(e, layer); return; }
    if (mode === "menu" || !L) return;
    var n = selCount();
    if (e.key === "ArrowRight") { e.preventDefault(); sel = (sel + 1) % n; return; }
    if (e.key === "ArrowLeft") { e.preventDefault(); sel = (sel - 1 + n) % n; return; }
    if (isSpace(e) || e.key === "ArrowDown") { e.preventDefault(); if (!e.repeat) act(1); return; }
    if (e.key === "ArrowUp") { e.preventDefault(); if (!e.repeat) act(-1); return; }
  });
  document.addEventListener("keyup", function (e) { if (isSpace(e)) e.preventDefault(); });

  /* ---------- taps and clicks ---------- */
  /* A tap on a wheel turns it: right half ↻, left half ↺. On a touch screen a
     tap anywhere else turns the glowing wheel: right side of the screen ↻,
     left side ↺. Buttons, switches and the menu are tapped directly. */
  stage.addEventListener("pointerdown", function (e) {
    if (mode === "menu" || !L || openLayer()) return;
    var finger = e.pointerType === "touch" || e.pointerType === "pen" || (T && T.touch);
    var r = canvas.getBoundingClientRect();
    var inside = e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
    if (!inside && !finger) return;
    e.preventDefault();
    if (inside) {
      var x = (e.clientX - r.left) / r.width * W, y = (e.clientY - r.top) / r.height * H;
      for (var k = 0; k < BTN.length; k++) {
        var b = BTN[k];
        if (x >= b.x - 3 && x <= b.x + b.w + 3 && y >= b.y - 3 && y <= b.y + b.h + 3) { if (!finger) sel = L.selectable.length + k; b.run(); return; }
      }
      var mx = x - MX, my = y - MY;
      for (var s = 0; s < L.switches.length; s++) {
        var c = L.chutes[L.switches[s]];
        if (c.sx != null && Math.hypot(mx - c.sx, my - c.sy) < 28) { sel = L.selectable.findIndex(function (q) { return q.t === "s" && q.i === s; }); act(1); return; }
      }
      for (var w = 0; w < L.wheels.length; w++) {
        var Wh = L.wheels[w];
        if (Math.hypot(mx - Wh.x, my - Wh.y) <= Wh.r + 14) {
          var idx = L.selectable.findIndex(function (q) { return q.t === "w" && q.i === w; });
          if (idx < 0) { tryMove({ t: "w", w: w, d: 1 }); return; }
          sel = idx;
          act(mx < Wh.x ? -1 : 1);
          return;
        }
      }
    }
    if (!finger) return;
    /* anywhere else: the glowing wheel turns, by the side of the screen */
    if (!currentPart()) sel = 0;
    if (!currentPart()) return;
    act(e.clientX < window.innerWidth / 2 ? -1 : 1);
  });

  /* ---------- panels (menus) ---------- */
  var LAYERS = ["start", "welten", "welt", "fertig", "cup", "wahl", "duell-ende", "mini-ende"];
  function openLayer() { for (var i = 0; i < LAYERS.length; i++) { var el = $(LAYERS[i]); if (el && !el.hidden) return el; } return null; }
  function hideLayers() { LAYERS.forEach(function (id) { var el = $(id); if (el) el.hidden = true; }); }
  function showLayer(id) {
    hideLayers();
    var el = $(id);
    el.hidden = false;
    playView(false);
    var first = Array.prototype.filter.call(el.querySelectorAll("[data-erst]:not([hidden]):not(:disabled)"), function (b) { return b.offsetParent !== null; })[0] || panelButtons(el)[0];   // skip buttons hidden by CSS (the mini game hides the big game's ones)
    markButton(el, first);
  }
  function panelButtons(el) {
    return Array.prototype.filter.call(el.querySelectorAll("button, a.btn"), function (b) { return !b.disabled && !b.hidden && b.offsetParent !== null; });
  }
  function markButton(el, b) {
    Array.prototype.forEach.call(el.querySelectorAll(".is-gewaehlt"), function (x) { x.classList.remove("is-gewaehlt"); });
    if (!b) return;
    b.classList.add("is-gewaehlt");
    try { b.focus({ preventScroll: false }); } catch (e) { b.focus(); }
    if (b.scrollIntoView) { try { b.scrollIntoView({ block: "nearest" }); } catch (e2) {} }
  }
  function panelKey(e, layer) {
    var list = panelButtons(layer);
    if (!list.length) return;
    var cur = list.indexOf(document.activeElement);
    if (cur < 0) cur = list.indexOf(layer.querySelector(".is-gewaehlt"));
    if (e.key === "ArrowRight" || e.key === "ArrowDown") { e.preventDefault(); markButton(layer, list[(cur + 1) % list.length]); }
    else if (e.key === "ArrowLeft" || e.key === "ArrowUp") { e.preventDefault(); markButton(layer, list[(cur - 1 + list.length) % list.length]); }
    else if (isSpace(e)) { e.preventDefault(); if (!e.repeat) (list[cur] || list[0]).click(); }
  }

  /* full screen with glass buttons while playing on a phone or tablet */
  /* Full screen while playing on a phone or tablet. No glass buttons here:
     the wheels and the buttons in the picture are tapped directly. */
  function playView(on) {
    if (!T || !T.touch) return;
    T.aus();
    T.voll(stage, !!on);
  }
  /* upright screen: a tall picture with the machine across the whole width */
  function relayout() {
    var vw = window.innerWidth || 800, vh = window.innerHeight || 600, hoch = vh > vw * 1.05;
    var nw = hoch ? 560 : 800, nh = hoch ? Math.round(Math.max(880, Math.min(1080, 560 * vh / vw))) : 600;
    if (nw === W && nh === H) return;
    W = nw; H = nh; HOCH = hoch; MX = 0; MY = hoch ? 74 : 0;
    canvas.width = W * SCALE; canvas.height = H * SCALE;
    stage.style.setProperty("--bb-ratio", (W / H).toFixed(4));
    stage.classList.toggle("bb__stage--hoch", hoch);
    if (L && mode !== "menu") buildButtons();
    if (T && T.touch && stage.classList.contains("tasten-voll")) T.voll(stage, true);
    step();
  }
  window.addEventListener("resize", relayout);
  window.addEventListener("orientationchange", function () { window.setTimeout(relayout, 300); });
  function openMenu() {
    if (anim) { S = anim.st.S; anim = null; }
    queued = null;
    mode = "menu"; refreshStart(); showLayer("start");
  }

  /* The start panel has no «Weiterspielen»: the player picks the level. The big game
     opens the level list («Level wählen»); the mini game shows world 1's levels right here. */
  function refreshStart() {
    var total = 0; LV.forEach(function (l) { total += save.stars[l.id] || 0; });
    var welt = $("start-welt");
    if (MINI) {
      var row = $("start-levels"), next = -1;
      row.textContent = "";
      LV.forEach(function (l, i) {
        var b = levelButton(i);
        if (next < 0 && unlocked(i) && !save.stars[l.id]) { next = i; b.setAttribute("data-erst", ""); }
        row.appendChild(b);
      });
      var done = worldOneDone();
      if (next < 0 && row.firstChild && !done) row.firstChild.setAttribute("data-erst", "");
      if (done) welt.setAttribute("data-erst", ""); else welt.removeAttribute("data-erst");   // world 1 done: the way on is chosen first
      $("start-geschafft").hidden = !done;
      welt.hidden = !done;
      welt.textContent = "Weiter in der DARLINGS World";
      welt.classList.remove("btn--plain");
      $("start-sterne").textContent = total ? "Deine Sterne in Welt 1: " + total + " von " + LV.length * 3 : "";
      return;
    }
    welt.hidden = false;
    $("start-sterne").textContent = total ? "Deine Sterne: " + total + " von " + LV.length * 3 : "";
  }
  function buildLevelList() {
    var box = $("level-liste");
    box.textContent = "";
    BB.WORLDS.forEach(function (w) {
      var lv = LV.map(function (l, i) { return { l: l, i: i }; }).filter(function (x) { return x.l.welt === w.id; });
      if (!lv.length) return;
      var sec = document.createElement("section"); sec.className = "bb__welt";
      var h = document.createElement("h3"); h.textContent = "Welt " + w.id + ": " + w.name; sec.appendChild(h);
      var p = document.createElement("p"); p.textContent = w.neu; sec.appendChild(p);
      var row = document.createElement("div"); row.className = "bb__levels";
      lv.forEach(function (x) { row.appendChild(levelButton(x.i)); });
      sec.appendChild(row);
      box.appendChild(sec);
    });
  }
  function buildCup() {
    var box = $("cup-liste");
    box.textContent = "";
    GEGNER.forEach(function (g, i) {
      var b = document.createElement("button"); b.type = "button"; b.className = "bb__gegner";
      var open = ALLE || i === 0 || save.cup[GEGNER[i - 1].id];
      b.disabled = !open;
      var src = g.kopf ? "../images/spiel/sh/" + g.kopf + "-kopf.webp" : "../images/spiel/sh/" + g.bilder[0] + ".webp";
      b.innerHTML = "<span class='bb__kopf" + (g.kopf ? "" : " bb__kopf--ganz") + "' style=\"background-image:url('" + src + "')\"></span><span><b>" + g.name +
        "</b><small>" + (open ? g.rang : "Zuerst " + GEGNER[i - 1].name + " besiegen") + "</small></span><span class='bb__haken'>" + (save.cup[g.id] ? "✓" : "") + "</span>";
      b.onclick = function () { chooseChars(g); };
      box.appendChild(b);
    });
    $("cup-stand").textContent = cupCount() === GEGNER.length ? "Du hast den DARLINGS-Cup gewonnen! Alle Freunde besiegt." : "Besiegt: " + cupCount() + " von " + GEGNER.length;
  }

  document.addEventListener("click", function (e) {
    var t = e.target.closest ? e.target.closest("[data-zeige]") : null;
    if (!t) return;
    var id = t.getAttribute("data-zeige");
    if (MINI && id === "welten") id = "start";          // the mini game has its levels on the start panel
    if (id === "welten") buildLevelList();
    if (id === "cup") buildCup();
    if (id === "start") { mode = "menu"; refreshStart(); }
    showLayer(id);
  });
  $("fertig-weiter").onclick = nextLevel;
  $("fertig-nochmal").onclick = function () { startLevel(levelIndex); };
  $("freund").onclick = function () { chooseChars(null); };
  $("duell-nochmal").onclick = function () { startDuel(duel.gegner, duel.board, duel.chars); };
  $("wahl-zurueck").onclick = function () {
    if (wahl && !wahl.g && wahl.step === 1) { wahl.step = 0; showWahl(); return; }
    if (wahl && wahl.g) { buildCup(); showLayer("cup"); return; }
    mode = "menu"; refreshStart(); showLayer("start");
  };


  /* ---------- test hook ---------- */
  if (param("probe") === "1") {
    window.__bb = function () {
      return { mode: mode, level: L && mode === "level" ? LV[levelIndex].id : null, moves: movesUsed, solved: L ? BB.solved(L, S) : false,
        anim: !!anim, sel: sel, selectable: L ? L.selectable.length : 0, buttons: BTN.map(function (b) { return b.id; }),
        layer: (openLayer() || {}).id || null, duel: duel ? { turn: duel.turn, over: duel.over, a: scored(S, 0), b: scored(S, 1), left: duel.movesLeft } : null,
        rot: S ? S.rot.slice() : null };
    };
  }

  /* ---------- start ---------- */
  canvas.width = W * SCALE; canvas.height = H * SCALE;
  relayout();
  window.requestAnimationFrame(frame);
  refreshStart();
  var startAt = param("level"), welt = MINI ? null : param("welt"), du = MINI ? null : param("duell");
  if (startAt) {
    var idx = LV.findIndex(function (l) { return l.id === startAt; });
    if (idx < 0 && /^\d+$/.test(startAt)) idx = +startAt - 1;
    startLevel(Math.max(0, idx));
  } else if (welt) {
    var wi = LV.findIndex(function (l) { return String(l.welt) === welt; });
    startLevel(Math.max(0, wi));
  } else if (du) {
    var gg = GEGNER.filter(function (g) { return g.id === du; })[0];
    startDuel(gg || null, 0);
  } else if (AUTO) {
    startLevel(0);
  } else {
    showLayer("start");
    /* a picture behind the start panel */
    L = BB.prepare(LV[MINI ? LV.length - 1 : 6]); layout = computeLayout(); S = BB.initial(L); BB.settle(L, S);
    BTN = []; sel = 99;
  }
})();
