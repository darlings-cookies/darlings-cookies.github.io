/* =====================================================================
   DARLINGS – mini game «Gold Standard – Alles im Griff!»

   Gold Standard opens the DARLINGS Café and wants to do everything
   himself: cook, serve, clear the tables and wash up. He walks through
   the café, carries one thing at a time and works at the stations. The
   coffee machine, the pot on the stove and the dishwasher keep running
   while he does something else, and that is the whole game: keeping
   several simple things going at once.

   Things you can safely change are at the top: the shifts (LEVELS), the
   recipes and the times.

   For trying things out (add to the address):
     ?level=3      start shift 3 straight away (1 to 5, "endlos", "frei")
     ?auto=1       a built-in helper plays the shift by itself
     ?zeit=40      the shift lasts 40 seconds
     ?tempo=3      the game runs 3 times as fast (1 to 8)
     ?tasten=1     show the glass touch buttons on a computer
     ?probe=1      window.__gs() reports position and hands (for automatic checks)
   ===================================================================== */
(function () {
  "use strict";

  function query(name) { return (new RegExp("[?&]" + name + "=([^&#]*)").exec(window.location.search) || [])[1]; }
  var AUTO = query("auto") === "1";
  var TEMPO = Math.max(1, Math.min(8, Number(query("tempo")) || 1));
  var WISH_TIME = Number(query("zeit")) || 0;

  /* ---------- recipes: what has to be on the plate ----------
     Keys on a plate: kuchen, broetchen, kaese, tomate (cut), salat (cut), zwiebel (cut), suppe (from the pot).
     drink = it comes in a cup from the drinks station instead of on a plate. */
  var RECIPES = {
    kuchen: { name: "Kuchen", needs: ["kuchen"], how: "Teller nehmen und zur Kuchentheke gehen: fertig." },
    kaffee: { name: "Kaffee", needs: [], drink: true, how: "An der Kaffeemaschine F drücken. Der Kaffee läuft von allein durch. Dann mit der Leertaste nehmen." },
    saft:   { name: "Saft",   needs: [], drink: true, how: "Am Saftspender die Leertaste drücken: sofort fertig." },
    burger: { name: "Burger", needs: ["broetchen", "tomate", "kaese"], how: "Tomate aufs Brett und mit F schneiden. Dann mit dem Teller Brötchen, Tomate und Käse holen." },
    salat:  { name: "Salat",  needs: ["salat", "tomate"],              how: "Salat und Tomate nacheinander schneiden (F) und auf den Teller legen." },
    suppe:  { name: "Tomatensuppe", needs: ["suppe", "zwiebel"],       how: "Eine ganze Tomate in den Topf: Die Suppe kocht von allein, aber nicht vergessen, sonst brennt sie an! Zwiebel schneiden. Beides auf den Teller." }
  };
  var INGS = {
    broetchen: { name: "Brötchen", chop: false },
    kaese:     { name: "Käse",     chop: false },
    tomate:    { name: "Tomate",   chop: true },
    salat:     { name: "Salat",    chop: true },
    zwiebel:   { name: "Zwiebel",  chop: true }
  };

  /* ---------- the shifts ----------
     time = seconds, tables = how many, menu = what guests may order, gap = seconds between guests,
     maxItems = most things in one order, patience = seconds a guest waits, plates/cups = clean ones,
     wash = seconds the dishwasher runs, burn = seconds until ready soup burns,
     events: 0 none, 1 friendly little things, 2 also spills, footprints and changed orders. */
  var ALL = ["kuchen", "kaffee", "saft", "burger", "salat", "suppe"];
  var LEVELS = [
    { key: "1", name: "Ein perfekter Morgen", text: "2 Tische, Kuchen und Kaffee. Mit Tipps.", time: 150, tables: 2, menu: ["kuchen", "kaffee"],
      gap: [9, 13], maxItems: 2, patience: 85, plates: 6, cups: 6, wash: 10, burn: 14, events: 0, hints: true },
    { key: "2", name: "Frühstück für alle", text: "3 Tische. Neu: Saft und Burger, also schneiden!", time: 180, tables: 3, menu: ["kuchen", "kaffee", "saft", "burger"],
      gap: [9, 13], maxItems: 2, patience: 80, plates: 5, cups: 4, wash: 12, burn: 14, events: 1 },
    { key: "3", name: "Zeit fürs Mittagessen", text: "4 Tische. Neu: Salat und Tomatensuppe. Das Geschirr wird knapp.", time: 200, tables: 4, menu: ALL,
      gap: [9, 13], maxItems: 2, patience: 80, plates: 4, cups: 3, wash: 15, burn: 12, events: 1 },
    { key: "4", name: "Alles auf einmal", text: "Grosse Bestellungen, Pfützen und Farbspuren.", time: 220, tables: 4, menu: ALL,
      gap: [7, 11], maxItems: 3, patience: 78, plates: 4, cups: 3, wash: 15, burn: 11, events: 2 },
    { key: "5", name: "Das DARLINGS-Fest", text: "Volles Haus! Nur für echte Profis.", time: 240, tables: 4, menu: ALL,
      gap: [5, 9], maxItems: 3, patience: 70, plates: 4, cups: 3, wash: 15, burn: 10, events: 2 },
    { key: "endlos", name: "Endlos-Café", text: "Immer mehr Gäste. Wie lange hältst du den guten Ruf?", time: 0, tables: 4, menu: ALL,
      gap: [9, 13], maxItems: 3, patience: 78, plates: 4, cups: 3, wash: 15, burn: 11, events: 2, endless: true },
    { key: "frei", name: "Entspannter Modus", text: "Ohne Uhr und ohne Ungeduld: in Ruhe ausprobieren.", time: 0, tables: 4, menu: ALL,
      gap: [6, 9], maxItems: 2, patience: 0, plates: 5, cups: 4, wash: 10, burn: 40, events: 1, relaxed: true }
  ];
  var COOK_TIME = 9, BREW_TIME = 5, CHOP_TIME = 1.5, MOP_TIME = 1.8, EAT_TIME = 7, FOCUS_TIME = 8, WASH_ROOM = 4;

  /* The guests (only characters that are already introduced on the website). */
  var CAST = [
    { id: "biscoff-break", name: "Biscoff Break", likes: ["kaffee", "kuchen"], hello: "Kaffee und Kuchen, bitte!" },
    { id: "charming-churro", name: "Charming Churro", likes: ["kuchen", "salat", "saft"], hello: "Bitte schön angerichtet!" },
    { id: "the-sweetheart", name: "Sweetheart", likes: [], hello: "Nur keine Eile!" },
    { id: "dough-vinci", name: "Dough Vinci", likes: ["burger", "suppe"], hello: "Ein Burger ist auch eine Leinwand!" },
    { id: "choc-noir", name: "Choc Noir", likes: [], hello: "Ich behalte das im Auge." }
  ];

  /* The first-place ribbons to collect. */
  var RIBBONS = [
    { id: "griff", name: "Alles im Griff", text: "Eine Schicht zu Ende gebracht." },
    { id: "blitz", name: "Blitzblank", text: "Feierabend ohne ein einziges schmutziges Geschirr." },
    { id: "profi", name: "Küchenprofi", text: "Zehn Sachen richtig serviert (zusammengezählt)." },
    { id: "multi", name: "Multitasking-Meister", text: "Kaffee, Topf und Geschirrspüler liefen gleichzeitig." },
    { id: "gast", name: "Der perfekte Gastgeber", text: "Kein Gast ist in einer Schicht ungeduldig gegangen." },
    { id: "hilf", name: "Hilfsbereit", text: "In einer Schicht dreimal aufgewischt." },
    { id: "gold", name: "Gold Standard", text: "5 Sterne in «Alles auf einmal» oder im DARLINGS-Fest." }
  ];

  /* ---------- basics ---------- */
  var W = 800, H = 600;
  function $(id) { return document.getElementById(id); }
  var canvas = $("wand"), ctx = canvas.getContext("2d"), SCALE = canvas.width / W;
  var CHOC = "#3A1D12";
  function rand(n) { return Math.floor(Math.random() * n); }
  function between(a, b) { return a + Math.random() * (b - a); }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function rnd(seed) { var v = Math.sin(seed * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); }
  function say(text) { $("meldung").textContent = text; said = text; saidAt = performance.now(); }
  var said = "", saidAt = 0;
  function picture(src) { var p = new Image(); p.src = src; return p; }
  function ready(img) { return !!img && img.complete && img.naturalWidth > 0; }

  var front = picture("../images/golden-standard.webp");
  var back = picture("../images/run/golden-standard-turn-3.svg");
  var STRIPS = { jubel: 8, schneiden: 12, spuelen: 12, wischen: 12, stress: 15, kochen: 16, "gehen-seite": 4, "gehen-vorn": 4, "gehen-hinten": 4 };
  var strips = {};
  Object.keys(STRIPS).forEach(function (n) { strips[n] = picture("../images/spiel/gs/" + n + ".webp"); });
  CAST.forEach(function (c) { c.img = picture("../images/" + c.id + ".webp"); c.seat = picture("../images/spiel/gs/gast-" + c.id + ".webp"); });   // seat = four cells, sitting on a chair

  /* What is saved in this browser: stars and best scores per shift, ribbons, how much was served. */
  var save = { best: {}, stars: {}, ribbons: {}, meals: 0, mute: false };
  try {
    var raw = JSON.parse(window.localStorage.getItem("darlings-gold-standard") || "null");
    if (raw && typeof raw === "object") Object.keys(save).forEach(function (k) { if (raw[k] !== undefined && typeof raw[k] === typeof save[k]) save[k] = raw[k]; });
  } catch (err) {}
  function store() { try { window.localStorage.setItem("darlings-gold-standard", JSON.stringify(save)); } catch (err) {} }

  /* ---------- sound: a little café tune and short signals, made by the browser itself ---------- */
  var ac = null, master = null, musicNext = 0, musicStep = 0;
  function unlockAudio() {
    try {
      if (!ac) {
        var Ctor = window.AudioContext || window.webkitAudioContext;
        if (!Ctor) return;
        ac = new Ctor();
        master = ac.createGain(); master.gain.value = save.mute ? 0 : 0.5; master.connect(ac.destination);
      }
      if (ac.state !== "running" && ac.resume) ac.resume();
    } catch (err) {}
  }
  ["pointerdown", "touchend", "keydown"].forEach(function (name) { document.addEventListener(name, unlockAudio, true); });
  function tone(f, at, dur, type, vol) {
    if (!ac || !(f > 0) || !(dur > 0) || !isFinite(at) || !(vol > 0)) return;
    var osc = ac.createOscillator(), g = ac.createGain();
    osc.type = type; osc.frequency.value = f;
    g.gain.setValueAtTime(0.0001, at);
    g.gain.exponentialRampToValueAtTime(vol, at + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
    osc.connect(g); g.connect(master);
    osc.start(at); osc.stop(at + dur + 0.05);
  }
  var SOUNDS = {
    kaffee: [[1318, 0, 0.12], [1760, 0.1, 0.22]],                 // coffee is ready
    topf:   [[880, 0, 0.1], [880, 0.16, 0.1], [880, 0.32, 0.18]], // the pot is ready
    spueler: [[659, 0, 0.14], [784, 0.12, 0.14], [1047, 0.24, 0.3]],
    gast:   [[784, 0, 0.12], [988, 0.12, 0.2]],                   // a new order
    gut:    [[523, 0, 0.1], [659, 0.08, 0.1], [784, 0.16, 0.1], [1047, 0.24, 0.3]],
    nein:   [[220, 0, 0.2], [196, 0.12, 0.28]],
    tick:   [[660, 0, 0.06]],
    hack:   [[180, 0, 0.05]],
    fokus:  [[523, 0, 0.12], [784, 0.08, 0.12], [1047, 0.16, 0.12], [1568, 0.24, 0.4]],
    rauch:  [[150, 0, 0.3], [120, 0.15, 0.4]]
  };
  function sfx(name) {
    try {
      if (!ac || ac.state !== "running" || save.mute) return;
      var t = ac.currentTime + 0.01;
      SOUNDS[name].forEach(function (n) { tone(n[0], t + n[1], n[2], name === "nein" || name === "rauch" ? "sawtooth" : "triangle", name === "hack" ? 0.25 : 0.16); });
    } catch (err) {}
  }
  /* The tune: four chords, a walking bass and a plucked melody, a bit faster when the café is busy. */
  var CHORDS = [[261.6, 329.6, 392], [220, 261.6, 329.6], [174.6, 220, 261.6], [196, 246.9, 293.7]];
  var MELODY = [0, 2, 1, 2, 0, 1, 2, 1, 2, 0, 1, 0, 2, 1, 0, -1];
  function music(busy) {
    if (!ac || ac.state !== "running" || save.mute || phase !== "play") return;
    var beat = 60 / (100 + 22 * clamp(busy, 0, 1)) / 2;
    if (!(musicNext > ac.currentTime - 0.5)) musicNext = ac.currentTime + 0.05;
    while (musicNext < ac.currentTime + 0.15) {
      var chord = CHORDS[Math.floor(musicStep / 8) % 4], k = musicStep % 8, m = MELODY[musicStep % 16];
      if (k === 0 || k === 4) tone(chord[0] / 2, musicNext, beat * 1.8, "triangle", 0.11);
      if (k === 3 || k === 6) tone(chord[1] / 2, musicNext, beat * 0.9, "triangle", 0.07);
      if (m >= 0) tone(chord[m] * 2, musicNext, beat * 0.9, "sine", 0.055);
      if (k % 2 === 1) tone(chord[2], musicNext, beat * 0.5, "triangle", 0.03);
      musicNext += beat; musicStep++;
    }
  }

  /* ---------- little pictures of food and dishes ----------
     All drawn around (0, 0) inside about 32 x 32; drawIcon() moves and scales them. */
  function oval(x, y, rx, ry, fill, lw) {
    ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    ctx.lineWidth = lw || 2.2; ctx.strokeStyle = CHOC; ctx.stroke();
  }
  function box(x, y, w, h, r, fill, lw) {
    ctx.beginPath();
    ctx.moveTo(x + r, y); ctx.lineTo(x + w - r, y); ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r); ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h); ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r); ctx.quadraticCurveTo(x, y, x + r, y); ctx.closePath();
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (lw !== 0) { ctx.lineWidth = lw || 2.2; ctx.strokeStyle = CHOC; ctx.stroke(); }
  }
  var ICONS = {
    plate: function () { oval(0, 2, 15, 10, "#FFFFFF"); oval(0, 2, 9, 5.5, "#F1ECE2", 1.4); },
    brot: function () { box(-12, -7, 24, 15, 6, "#E2A85A"); ctx.fillStyle = "#F6DFA8"; ctx.beginPath(); ctx.ellipse(0, 1, 8, 4.5, 0, 0, Math.PI * 2); ctx.fill(); },
    kaese: function () {
      ctx.beginPath(); ctx.moveTo(-12, 7); ctx.lineTo(12, 7); ctx.lineTo(12, -3); ctx.lineTo(-12, 1); ctx.closePath(); ctx.fillStyle = "#F7C52B"; ctx.fill(); ctx.lineWidth = 2.2; ctx.strokeStyle = CHOC; ctx.stroke();
      ctx.fillStyle = "#D9A22B"; [[-5, 3], [4, 2], [8, 5]].forEach(function (h) { ctx.beginPath(); ctx.arc(h[0], h[1], 1.8, 0, Math.PI * 2); ctx.fill(); });
    },
    tomate: function () { oval(0, 1, 11, 10, "#E53B2E"); ctx.fillStyle = "#3FA64B"; ctx.beginPath(); ctx.moveTo(-5, -8); ctx.lineTo(0, -5); ctx.lineTo(5, -8); ctx.lineTo(2, -11); ctx.lineTo(-2, -11); ctx.closePath(); ctx.fill(); },
    tomateX: function () { [[-6, 2], [5, -1], [0, 5]].forEach(function (p) { oval(p[0], p[1], 7, 5, "#E53B2E", 1.8); ctx.fillStyle = "#F9A18F"; ctx.beginPath(); ctx.ellipse(p[0], p[1], 3.5, 2.2, 0, 0, Math.PI * 2); ctx.fill(); }); },
    salat: function () { oval(0, 1, 12, 10, "#5DBB54"); ctx.strokeStyle = "#2F7F35"; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(0, -7); ctx.lineTo(0, 9); ctx.moveTo(0, 0); ctx.lineTo(-7, -4); ctx.moveTo(0, 3); ctx.lineTo(7, -1); ctx.stroke(); },
    salatX: function () { [[-6, 2, 0.4], [5, -2, -0.5], [1, 5, 0.1], [-1, -4, 0.9]].forEach(function (p) { ctx.save(); ctx.translate(p[0], p[1]); ctx.rotate(p[2]); box(-6, -3.5, 12, 7, 3, "#5DBB54", 1.6); ctx.restore(); }); },
    pasta: function () { ctx.lineCap = "round"; [-8, -4, 0, 4, 8].forEach(function (x) { ctx.strokeStyle = CHOC; ctx.lineWidth = 4.5; ctx.beginPath(); ctx.moveTo(x - 2, 9); ctx.lineTo(x + 2, -9); ctx.stroke(); ctx.strokeStyle = "#F2D27A"; ctx.lineWidth = 2.2; ctx.stroke(); }); },
    pastaX: function () { oval(0, 2, 11, 7, "#F2D27A"); ctx.strokeStyle = "#C99A3A"; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(-3, 2, 4, 0, Math.PI * 1.5); ctx.arc(4, 1, 3.5, Math.PI, Math.PI * 2.6); ctx.stroke(); },
    cookie: function () { oval(0, 1, 10, 9.5, "#DFA043"); ctx.fillStyle = "#6B3A1E"; [[-4, -2], [3, -4], [4, 3], [-2, 5], [0, 0]].forEach(function (c) { ctx.beginPath(); ctx.arc(c[0], c[1], 1.7, 0, Math.PI * 2); ctx.fill(); }); },
    cup: function () {
      ctx.lineWidth = 2.2; ctx.strokeStyle = CHOC; ctx.beginPath(); ctx.arc(11, 1, 5, -1.2, 1.2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-10, -7); ctx.lineTo(10, -7); ctx.lineTo(7, 9); ctx.lineTo(-7, 9); ctx.closePath(); ctx.fillStyle = "#FFFFFF"; ctx.fill(); ctx.stroke();
    },
    espresso: function () { ICONS.cup(); oval(0, -6, 9, 2.6, "#5A3219", 1.6); ctx.strokeStyle = "rgba(255,255,255,0.9)"; ctx.lineWidth = 2; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(-3, -12); ctx.quadraticCurveTo(-6, -16, -3, -19); ctx.moveTo(3, -12); ctx.quadraticCurveTo(6, -16, 3, -19); ctx.stroke(); },
    burnt: function () { oval(0, 3, 11, 7, "#2A2422"); ctx.strokeStyle = "rgba(90,90,90,0.9)"; ctx.lineWidth = 2.5; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(-4, -5); ctx.quadraticCurveTo(-8, -10, -3, -15); ctx.moveTo(4, -5); ctx.quadraticCurveTo(8, -10, 3, -15); ctx.stroke(); },
    dirtyPlate: function () { ICONS.plate(); ctx.fillStyle = "#B9884A"; [[-4, 1, 3], [4, 3, 2.4], [1, -1, 1.6]].forEach(function (d) { ctx.beginPath(); ctx.arc(d[0], d[1], d[2], 0, Math.PI * 2); ctx.fill(); }); },
    dirtyCup: function () { ICONS.cup(); ctx.fillStyle = "#8A5A33"; ctx.beginPath(); ctx.moveTo(-4, -6); ctx.lineTo(-2, 4); ctx.lineTo(-5, 4); ctx.closePath(); ctx.fill(); },
    sandwich: function () { ICONS.plate(); ctx.save(); ctx.translate(0, -3); box(-10, 0, 20, 5, 2, "#E2A85A", 1.8); box(-10, -3, 20, 3, 1, "#E53B2E", 1.4); box(-10, -6, 20, 3, 1, "#F7C52B", 1.4); box(-10, -11, 20, 5, 2.5, "#E2A85A", 1.8); ctx.restore(); },
    salatM: function () { ICONS.plate(); oval(0, -2, 10, 6, "#5DBB54", 1.8); oval(-3, -3, 3, 2.4, "#E53B2E", 1.3); oval(4, -1, 3, 2.4, "#E53B2E", 1.3); },
    pastaM: function () { ICONS.plate(); oval(0, -2, 10, 6, "#F2D27A", 1.8); oval(0, -4, 5, 3, "#E53B2E", 1.3); },
    cookieM: function () { ICONS.plate(); ctx.save(); ctx.translate(0, -2); ctx.scale(0.8, 0.8); ICONS.cookie(); ctx.restore(); }
  };
  ICONS.zwiebel = function () { oval(0, 2, 10, 9, "#C98AC0"); ctx.strokeStyle = "#8A4B86"; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(0, -7); ctx.quadraticCurveTo(-6, 2, 0, 11); ctx.moveTo(0, -7); ctx.quadraticCurveTo(6, 2, 0, 11); ctx.stroke(); ctx.strokeStyle = CHOC; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0, -7); ctx.lineTo(1, -12); ctx.stroke(); };
  ICONS.zwiebelX = function () { [[-5, 2], [5, 0]].forEach(function (p) { oval(p[0], p[1], 7, 5, "#E7C3E2", 1.6); oval(p[0], p[1], 3.5, 2.4, "#FFFFFF", 1.2); }); };
  /* The painted pictures (images/spiel/gs/dinge). They are only fetched when a shift first needs them;
     until one has arrived, the simple drawing above with the same job is shown instead. */
  var PAINTED = { kuchenM: "kuchen", kuchen: "kuchen", kaffee: "kaffee", saft: "saft", burger: "burger", salatM: "salat", suppeM: "suppe", suppe: "suppe",
    broetchen: "broetchen", kaese: "kaesescheibe", salat: "salatblatt", tomateX: "tomate", zwiebelX: "zwiebel", dirtyPlate: "teller-schmutzig", stack: "teller-sauber" };
  var SIMPLE = { kuchenM: "cookieM", kuchen: "cookie", kaffee: "espresso", saft: "cup", burger: "sandwich", suppeM: "pastaM", suppe: "pastaX", broetchen: "brot", stack: "plate" };
  var dinge = {};
  function ding(name) { if (!dinge[name]) dinge[name] = picture("../images/spiel/gs/dinge/" + name + ".webp"); return dinge[name]; }
  var MEAL_ICON = { kuchen: "kuchenM", kaffee: "kaffee", saft: "saft", burger: "burger", salat: "salatM", suppe: "suppeM" };
  function drawIcon(name, x, y, size) {
    var img = PAINTED[name] ? ding(PAINTED[name]) : null;
    if (ready(img)) {
      var k = size * 1.18 / Math.max(img.naturalWidth, img.naturalHeight);
      ctx.drawImage(img, x - img.naturalWidth * k / 2, y - img.naturalHeight * k / 2, img.naturalWidth * k, img.naturalHeight * k);
      return;
    }
    var fn = ICONS[name] || ICONS[SIMPLE[name]];
    if (!fn) return;
    ctx.save(); ctx.translate(x, y); ctx.scale(size / 32, size / 32); ctx.lineJoin = "round";
    fn();
    ctx.restore();
  }
  /* How an ingredient looks once it lies on a plate. */
  function ingIcon(key) { return INGS[key] && INGS[key].chop ? key + "X" : key; }
  /* The picture for anything that can be carried or parked. */
  function drawItem(it, x, y, size) {
    var i;
    if (!it) return;
    if (it.t === "ing") drawIcon(it.chopped ? it.id + "X" : it.id, x, y, size);
    else if (it.t === "cup") drawIcon(it.drink, x, y, size);
    else if (it.t === "burnt") drawIcon("burnt", x, y, size);
    else if (it.t === "dirty") {
      if (it.p) drawIcon("dirtyPlate", x - (it.c ? 4 : 0), y + 1, size * (0.8 + 0.07 * it.p));
      for (i = 0; i < it.c; i++) drawIcon("dirtyCup", x + (it.p ? 12 : -6 + i * 8), y - i * 6 - (it.p ? 8 : 0), size * 0.6);
    } else if (it.t === "clean") {
      for (i = 0; i < it.p; i++) drawIcon("plate", x - 3, y + 4 - i * 5, size * 0.9);
      for (i = 0; i < it.c; i++) drawIcon("cup", x + 8 + (it.p ? 4 : -8), y - i * 7 - (it.p ? 6 : 0), size * 0.7);
      ctx.fillStyle = "#FFE14A"; star(x + size * 0.45, y - size * 0.45, 5);
    } else if (it.t === "plate") {
      if (it.meal) drawIcon(MEAL_ICON[it.meal], x, y, size);
      else {
        drawIcon("plate", x, y, size);
        for (i = 0; i < it.items.length; i++) drawIcon(ingIcon(it.items[i]), x - 6 + i * 7, y - 3 - i * 2, size * 0.55);
      }
    }
  }
  function star(x, y, r) {
    ctx.beginPath();
    for (var i = 0; i < 10; i++) { var a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r; ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
    ctx.closePath(); ctx.fill(); ctx.lineWidth = Math.max(1, r * 0.16); ctx.strokeStyle = CHOC; ctx.lineJoin = "round"; ctx.stroke();
  }
  function label(text, x, y, size, colour, display, align) {
    ctx.font = (display ? "400 " : "700 ") + size + "px " + (display ? "'Bagel Fat One', sans-serif" : "Andika, Verdana, sans-serif");
    ctx.textAlign = align || "center"; ctx.textBaseline = "middle";
    ctx.fillStyle = colour; ctx.fillText(text, x, y);
  }
  function ring(x, y, r, part, colour) {
    ctx.fillStyle = "#FFFFFF"; ctx.beginPath(); ctx.arc(x, y, r + 3, 0, Math.PI * 2); ctx.fill();
    ctx.lineWidth = 2; ctx.strokeStyle = CHOC; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x, y); ctx.arc(x, y, r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * clamp(part, 0, 1)); ctx.closePath();
    ctx.fillStyle = colour; ctx.fill();
  }

  /* ---------- the state of a shift ---------- */
  var phase = "menu";               // menu | play | pause | done
  var cfg = LEVELS[0];
  var T = 0, lastNow = 0;           // game time in seconds: stands still in a pause
  var ST = [], S = {}, tables = [], custs = [], spills = [], floats = [];
  var P = { x: 400, y: 380, dir: 1, up: false, moving: false, path: null, then: null };
  var carry = null, lock = null;    // lock = he is busy for a moment: { kind, t0, until, done }
  var stat = null;                  // score, reputation and what happened in this shift
  var keys = {}, nearSt = null, nextGuest = 0, cheerUntil = 0, hint = null, warnAt = -99, wave = 1;

  function addSt(o) { ST.push(o); S[o.id] = o; return o; }
  var stock = { cups: 0 };          // clean cups and glasses at the drinks station
  var FLOOR = 166;                  // where the back wall with the stations ends
  function buildWorld() {
    var i, cx;
    ST = []; S = {}; tables = []; custs = []; spills = []; floats = [];
    function need(k) { return cfg.menu.some(function (id) { return RECIPES[id].needs.indexOf(k) !== -1; }); }
    var soup = cfg.menu.indexOf("suppe") !== -1;
    var top = function (o) { o.y = 96; o.h = 70; return addSt(o); };
    top({ id: "washer", kind: "washer", name: "Geschirrspüler", tag: "Spüle", x: 4, w: 96, state: "idle", p: 0, c: 0, cp: 0, cc: 0, t: 0 });
    top({ id: "plates", kind: "plates", name: "Tellerregal", tag: "Teller", x: 104, w: 58, n: cfg.plates });
    // the four tubs of the ingredient counter, in the order they are painted
    ["salat", "tomate", "zwiebel", "kaese"].forEach(function (k, n) {
      var used = need(k) || (k === "tomate" && soup);
      if (need("salat") || need("tomate") || need("zwiebel") || need("kaese") || soup)
        top({ id: "crate-" + k, kind: "crate", ing: k, name: INGS[k].name, tag: INGS[k].name, x: 166 + n * 46, w: 46, off: !used, tub: n });
    });
    if (need("broetchen")) top({ id: "crate-broetchen", kind: "crate", ing: "broetchen", name: "Brötchen", tag: "Brot", x: 354, w: 48 });
    if (need("tomate") || need("salat") || need("zwiebel")) top({ id: "board", kind: "board", name: "Schneidebrett", tag: "Schneiden", x: 406, w: 90, item: null });
    if (soup) top({ id: "stove", kind: "stove", name: "Herd", tag: "Herd", x: 500, w: 86, pot: "empty", t: 0 });
    top({ id: "coffee", kind: "coffee", name: "Kaffeemaschine", tag: "Kaffee", x: 592, w: 48, state: "empty", t: 0 });
    if (cfg.menu.indexOf("saft") !== -1) top({ id: "juice", kind: "juice", name: "Saftspender", tag: "Saft", x: 640, w: 48 });
    top({ id: "cake", kind: "cake", name: "Kuchentheke", tag: "Kuchen", x: 694, w: 102 });
    addSt({ id: "bin", kind: "bin", name: "Abfalleimer", x: 8, y: 300, w: 50, h: 52 });
    for (i = 0; i < 3; i++) addSt({ id: "slot" + i, kind: "slot", name: "Anrichte", x: 230 + i * 114, y: 250, w: 112, h: 56, item: null });
    var xs = cfg.tables === 2 ? [290, 510] : cfg.tables === 3 ? [200, 400, 600] : [150, 330, 510, 690];
    for (i = 0; i < xs.length; i++) {
      cx = xs[i];
      tables.push(addSt({ id: "t" + i, kind: "table", name: "Tisch " + (i + 1), n: i + 1, cx: cx, x: cx - 44, y: 404, w: 88, h: 96, cust: null, p: 0, c: 0 }));
    }
    stock.cups = cfg.cups;
    grid = null;
    // fetch the painted pictures this shift needs
    ["station-spuele", "station-getraenke", "station-pass", "teller-sauber", "teller-schmutzig", "station-zutaten", "station-schneiden", "station-herd"].forEach(ding);
    cfg.menu.forEach(function (id) { ding(PAINTED[MEAL_ICON[id]]); RECIPES[id].needs.forEach(function (k) { if (PAINTED[ingIcon(k)]) ding(PAINTED[ingIcon(k)]); if (PAINTED[k]) ding(PAINTED[k]); }); });
  }

  /* ---------- walking: walls, counters and tables are in the way ---------- */
  var R = 12, grid = null, CELL = 16, GW = W / CELL, GH = Math.ceil(H / CELL);
  function rectDist(px, py, r) {
    var dx = Math.max(r.x - px, 0, px - (r.x + r.w)), dy = Math.max(r.y - py, 0, py - (r.y + r.h));
    return Math.hypot(dx, dy);
  }
  function free(x, y) {
    if (x < 16 || x > W - 16 || y < FLOOR + 14 || y > H - 12) return false;
    for (var i = 0; i < ST.length; i++) if (ST[i].y > FLOOR && rectDist(x, y, ST[i]) < R) return false;
    return true;
  }
  function makeGrid() {
    grid = [];
    for (var gy = 0; gy < GH; gy++) for (var gx = 0; gx < GW; gx++) grid.push(free(gx * CELL + CELL / 2, gy * CELL + CELL / 2));
  }
  /* Where he can stand to use a station. */
  function stands(st) {
    var cx = st.x + st.w / 2, cy = st.y + st.h / 2;
    if (st.kind === "spill") return [{ x: cx, y: cy }];
    if (st.y < FLOOR) return [{ x: cx, y: FLOOR + 22 }];
    if (st.kind === "bin") return [{ x: st.x + st.w + 20, y: cy }];
    if (st.kind === "slot") return [{ x: cx, y: st.y + st.h + 20 }, { x: cx, y: st.y - 20 }];
    return [{ x: cx, y: st.y + st.h + 20 }, { x: st.x - 20, y: cy + 22 }, { x: st.x + st.w + 20, y: cy + 22 }];
  }
  /* The shortest way over the floor squares to one of the goals (breadth-first search). */
  function findPath(goals) {
    if (!grid) makeGrid();
    var want = {}, i, start, queue, from = {}, cur, head = 0, found = -1;
    function cellOf(x, y) { return clamp(Math.floor(y / CELL), 0, GH - 1) * GW + clamp(Math.floor(x / CELL), 0, GW - 1); }
    function nearestFree(c) {                       // a blocked square: take a free one next to it
      if (grid[c]) return c;
      var cx = c % GW, cy = Math.floor(c / GW), best = -1, bd = 1e9;
      for (var y = cy - 3; y <= cy + 3; y++) for (var x = cx - 3; x <= cx + 3; x++) {
        if (x < 0 || y < 0 || x >= GW || y >= GH || !grid[y * GW + x]) continue;
        var d = Math.hypot(x - cx, y - cy); if (d < bd) { bd = d; best = y * GW + x; }
      }
      return best;
    }
    goals.forEach(function (g) { var c = nearestFree(cellOf(g.x, g.y)); if (c >= 0) want[c] = g; });
    start = nearestFree(cellOf(P.x, P.y));
    if (start < 0) return null;
    queue = [start]; from[start] = -1;
    while (head < queue.length) {
      cur = queue[head++];
      if (want[cur]) { found = cur; break; }
      var x0 = cur % GW, y0 = Math.floor(cur / GW);
      var steps = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1]];
      for (i = 0; i < 8; i++) {
        var nx = x0 + steps[i][0], ny = y0 + steps[i][1], n = ny * GW + nx;
        if (nx < 0 || ny < 0 || nx >= GW || ny >= GH || !grid[n] || from[n] !== undefined) continue;
        if (i > 3 && (!grid[y0 * GW + nx] || !grid[ny * GW + x0])) continue;      // no cutting corners
        from[n] = cur; queue.push(n);
      }
    }
    if (found < 0) return null;
    var path = [{ x: want[found].x, y: want[found].y }];
    for (cur = found; cur !== -1; cur = from[cur]) path.push({ x: (cur % GW) * CELL + CELL / 2, y: Math.floor(cur / GW) * CELL + CELL / 2 });
    path.reverse();
    path.shift();
    return path;
  }
  function walkTo(st, then) {
    var path = findPath(stands(st));
    if (path) { P.path = path; P.then = then || null; }
  }

  /* ---------- small helpers for things on plates ---------- */
  function fits(plate, key) {
    if (!plate || plate.t !== "plate" || plate.meal || plate.items.indexOf(key) !== -1) return false;
    var want = plate.items.concat([key]);
    return cfg.menu.some(function (id) {
      var n = RECIPES[id].needs;
      return n.length > 0 && want.every(function (k) { return n.indexOf(k) !== -1; });
    });
  }
  function addTo(plate, key) {
    plate.items.push(key);
    cfg.menu.forEach(function (id) {
      var n = RECIPES[id].needs;
      if (n.length === plate.items.length && n.every(function (k) { return plate.items.indexOf(k) !== -1; })) plate.meal = id;
    });
    sfx("tick");
  }
  /* The ingredient as it goes on a plate, or null if it still has to be chopped or cooked. */
  function readyKey(it) {
    if (!it || it.t !== "ing") return null;
    return INGS[it.id].chop && !it.chopped ? null : it.id;
  }
  function itemName(it) {
    if (!it) return "";
    if (it.t === "ing") return INGS[it.id].name;
    if (it.t === "cup") return RECIPES[it.drink].name;
    if (it.t === "plate") return it.meal ? RECIPES[it.meal].name : "Teller";
    if (it.t === "dirty") return "Schmutziges Geschirr";
    if (it.t === "clean") return "Sauberes Geschirr";
    return "Angebranntes";
  }
  function focusOn() { return !!stat && T < stat.focusUntil; }
  function busyFor(kind, seconds, done) {
    lock = { kind: kind, t0: T, until: T + seconds * (focusOn() ? 0.55 : 1), done: done };
    P.path = null; P.moving = false;
  }
  function points(n, x, y, text) {
    stat.score = Math.max(0, stat.score + n);
    floats.push({ x: x, y: y, t0: T, text: (n > 0 ? "+" + n : String(n)) + (text ? " " + text : ""), good: n >= 0 });
  }
  function rep(d) { stat.rep = clamp(stat.rep + d, 0, 5); }

  /* ---------- what E and F do at a station ----------
     Returns { e: { text, run }, f: { text, run }, hint }: whatever is possible right now. */
  function restock(c) { S.plates.n += c.p; stock.cups += c.c; carry = null; sfx("tick"); }
  function options(st) {
    var c = carry, o = { e: null, f: null, hint: null }, key = readyKey(c), tb, i;
    function E(text, run) { o.e = { text: text, run: run }; }
    function F(text, run) { o.f = { text: text, run: run }; }
    if (c && c.t === "clean" && (st.kind === "plates" || st.kind === "coffee" || st.kind === "juice")) {
      E("Sauberes Geschirr einräumen", function () { restock(c); });
      return o;
    }
    if (st.kind === "crate") {
      if (st.off) o.hint = st.name + " brauchst du in dieser Schicht nicht.";
      else if (!c) E(st.name + " nehmen", function () { carry = { t: "ing", id: st.ing, chopped: false }; sfx("tick"); });
      else if (c.t === "plate" && !INGS[st.ing].chop && fits(c, st.ing)) E(st.name + " auf den Teller legen", function () { addTo(c, st.ing); });
      else if (c.t === "plate" && INGS[st.ing].chop) o.hint = st.name + " muss zuerst aufs Schneidebrett. Stell den Teller auf der Anrichte ab.";
    } else if (st.kind === "board") {
      if (c && c.t === "ing" && INGS[c.id].chop && !c.chopped && !st.item) E(INGS[c.id].name + " aufs Brett legen", function () { st.item = c; carry = null; sfx("tick"); });
      else if (!c && st.item) E(INGS[st.item.id].name + " nehmen", function () { carry = st.item; st.item = null; });
      else if (c && c.t === "plate" && st.item && st.item.chopped && fits(c, st.item.id)) E(INGS[st.item.id].name + " auf den Teller legen", function () { addTo(c, st.item.id); st.item = null; });
      else if (c && c.t === "ing" && !INGS[c.id].chop) o.hint = INGS[c.id].name + " muss man nicht schneiden.";
      if (st.item && !st.item.chopped) F(INGS[st.item.id].name + " schneiden", function () {
        busyFor("chop", CHOP_TIME, function () { if (st.item) st.item.chopped = true; sfx("tick"); });
      });
    } else if (st.kind === "stove") {
      if (st.pot === "empty" && c && c.t === "ing" && c.id === "tomate" && !c.chopped) E("Tomate in den Topf geben", function () {
        carry = null; st.pot = "cooking"; st.t = T;
        busyFor("stir", 0.7, function () {});
      });
      else if (st.pot === "empty" && c && c.t === "ing" && c.id === "tomate") o.hint = "In die Suppe kommt eine ganze Tomate, keine geschnittene.";
      else if (st.pot === "empty") o.hint = "Für die Suppe kommt eine ganze Tomate in den Topf.";
      else if (st.pot === "ready" && c && c.t === "plate" && fits(c, "suppe")) E("Suppe in den Teller schöpfen", function () { addTo(c, "suppe"); st.pot = "empty"; });
      else if (st.pot === "ready") o.hint = "Die Suppe ist fertig! Hol sie mit einem Teller ab.";
      else if (st.pot === "burnt" && !c) E("Angebranntes herausnehmen", function () { carry = { t: "burnt" }; st.pot = "empty"; });
      else if (st.pot === "burnt") o.hint = "Angebrannt! Mit leeren Händen herausnehmen und in den Abfalleimer.";
      else if (st.pot === "cooking") o.hint = "Die Suppe kocht. Du kannst solange etwas anderes machen.";
    } else if (st.kind === "coffee") {
      if (st.state === "ready" && !c) E("Kaffee nehmen", function () { carry = { t: "cup", drink: "kaffee" }; st.state = "empty"; sfx("tick"); });
      else if (st.state === "ready") o.hint = "Der Kaffee ist fertig. Zum Nehmen brauchst du freie Hände.";
      else if (st.state === "brewing") o.hint = "Der Kaffee läuft. Du kannst solange etwas anderes machen.";
      if (st.state === "empty") {
        if (stock.cups > 0) F("Kaffee kochen", function () { stock.cups--; st.state = "brewing"; st.t = T; sfx("tick"); });
        else o.hint = "Keine sauberen Tassen mehr! Ab zum Geschirrspüler.";
      }
    } else if (st.kind === "juice") {
      if (!c && stock.cups > 0) E("Saft einschenken", function () { stock.cups--; carry = { t: "cup", drink: "saft" }; sfx("tick"); });
      else if (!c) o.hint = "Keine sauberen Gläser mehr! Ab zum Geschirrspüler.";
      else o.hint = "Zum Einschenken brauchst du freie Hände.";
    } else if (st.kind === "cake") {
      if (c && fits(c, "kuchen")) E("Kuchen auf den Teller legen", function () { addTo(c, "kuchen"); });
      else if (!c) o.hint = "Für ein Stück Kuchen brauchst du zuerst einen Teller vom Tellerregal.";
    } else if (st.kind === "plates") {
      if (!c && st.n > 0) E("Teller nehmen", function () { st.n--; carry = { t: "plate", items: [], meal: null }; sfx("tick"); });
      else if (!c) o.hint = "Keine sauberen Teller mehr! Ab zum Geschirrspüler.";
      else if (c.t === "plate" && !c.items.length) E("Teller zurückstellen", function () { st.n++; carry = null; });
    } else if (st.kind === "slot") {
      if (c && st.item && st.item.t === "plate" && key && fits(st.item, key)) E(itemName(c) + " auf den Teller legen", function () { addTo(st.item, key); carry = null; });
      else if (c && c.t === "plate" && st.item && readyKey(st.item) && fits(c, readyKey(st.item))) E(itemName(st.item) + " auf den Teller legen", function () { addTo(c, readyKey(st.item)); st.item = null; });
      else if (c && !st.item) E(itemName(c) + " abstellen", function () { st.item = c; carry = null; sfx("tick"); });
      else if (!c && st.item) E(itemName(st.item) + " nehmen", function () { carry = st.item; st.item = null; });
      else if (c && st.item) o.hint = "Hier steht schon etwas.";
    } else if (st.kind === "washer") {
      var room = WASH_ROOM - st.p - st.c;
      if (st.state === "done" && !c) E("Sauberes Geschirr ausräumen", function () { carry = { t: "clean", p: st.cp, c: st.cc }; st.cp = st.cc = 0; st.state = "idle"; sfx("tick"); });
      else if (st.state === "done") o.hint = "Fertig gespült! Mit leeren Händen ausräumen.";
      else if (st.state === "idle" && c && c.t === "dirty" && room > 0) E("Geschirr einräumen", function () {
        var n = Math.min(room, c.p); st.p += n; c.p -= n; room -= n;
        n = Math.min(room, c.c); st.c += n; c.c -= n;
        if (c.p + c.c === 0) carry = null;
        busyFor("wash", 0.6, function () {});
      });
      else if (st.state === "idle" && c && c.t === "dirty") o.hint = "Der Geschirrspüler ist voll. Starte ihn mit F.";
      else if (st.state === "running") o.hint = "Der Geschirrspüler läuft. Du kannst solange etwas anderes machen.";
      if (st.state === "idle" && st.p + st.c > 0) F("Geschirrspüler starten", function () { st.state = "running"; st.t = T; sfx("tick"); });
    } else if (st.kind === "bin") {
      if (c && (c.t === "ing" || c.t === "burnt")) E(itemName(c) + " wegwerfen", function () { if (c.t === "ing") stat.waste++; carry = null; });
      else if (c && c.t === "plate" && c.items.length) E("Essen wegwerfen", function () { stat.waste++; carry = { t: "dirty", p: 1, c: 0 }; });
      else if (c && c.t === "cup") E(itemName(c) + " wegschütten", function () { stat.waste++; carry = { t: "dirty", p: 0, c: 1 }; });
    } else if (st.kind === "table") {
      tb = st.cust;
      var id = c && c.t === "plate" && c.meal ? c.meal : c && c.t === "cup" ? c.drink : null;
      if (id && tb && tb.state === "wait") E(RECIPES[id].name + " servieren", function () { serve(st, id); });
      else if (id && tb && tb.state === "think") o.hint = tb.who.name + " überlegt noch.";
      else if (st.p + st.c > 0 && (!c || (c.t === "dirty" && c.p + c.c < 4))) E("Tisch abräumen", function () {
        if (!carry) carry = { t: "dirty", p: 0, c: 0 };
        while (carry.p + carry.c < 4 && st.p > 0) { st.p--; carry.p++; }
        while (carry.p + carry.c < 4 && st.c > 0) { st.c--; carry.c++; }
        sfx("tick");
      });
      else if (st.p + st.c > 0) o.hint = "Zum Abräumen brauchst du freie Hände.";
      else if (tb && tb.state === "wait" && !c) {
        var open = tb.order.filter(function (it) { return !it.done; }).map(function (it) { return RECIPES[it.id].name; });
        o.hint = tb.who.name + " wartet auf: " + open.join(" und ") + ".";
      }
    } else if (st.kind === "spill") {
      F(st.prints ? "Farbspuren aufwischen" : "Pfütze aufwischen", function () {
        busyFor("mop", MOP_TIME, function () {
          i = spills.indexOf(st); if (i !== -1) spills.splice(i, 1);
          stat.helped++; points(30, st.x + 22, st.y, "geholfen"); rep(0.1); sfx("gut");
        });
      });
    }
    return o;
  }

  /* ---------- guests ---------- */
  function serve(table, id) {
    var g = table.cust, i, item = null;
    for (i = 0; i < g.order.length; i++) if (!g.order[i].done && g.order[i].id === id) { item = g.order[i]; break; }
    if (!item) {
      points(-5, table.cx, table.y - 10);
      stat.wrong++;
      say("Das hat " + g.who.name + " nicht bestellt. Schau auf den Zettel von Tisch " + table.n + ".");
      sfx("nein");
      return;
    }
    item.done = true; carry = null;
    stat.items++; save.meals++;
    if (RECIPES[id].drink) g.cups++; else g.plates++;
    points(25, table.cx, table.y - 10);
    if (g.order.every(function (it) { return it.done; })) {
      var part = cfg.relaxed ? 1 : clamp(g.patience / g.patienceMax, 0, 1);
      var bonus = Math.round(75 * (1 + 0.1 * Math.min(stat.combo, 10)) + 50 * part);
      stat.combo++; stat.bestCombo = Math.max(stat.bestCombo, stat.combo);
      stat.orders++;
      points(bonus, table.cx, table.y - 32, stat.combo > 1 ? "Serie ×" + stat.combo : "");
      rep(0.2 + 0.15 * part);
      stat.focus = Math.min(1, stat.focus + 0.2);
      g.state = "eat"; g.t = T;
      cheerUntil = T + 1.2;
      sfx("gut");
      if (g.who.id === "charming-churro" && part > 0.5) { points(40, table.cx, table.y - 54, "Auftritt"); talk(g, "Das nenne ich einen Auftritt!"); }
      else if (g.who.id === "the-sweetheart") talk(g, "Danke, dass du dir so viel Mühe gibst!");
      else if (g.who.id === "choc-noir") talk(g, "Genau wie bestellt.");
      else talk(g, "Danke!");
      say("Tisch " + table.n + " ist bedient. Weiter so!");
      if (cfg.events >= 2 && g.who.id === "biscoff-break" && g.cups > 0 && Math.random() < 0.5) {
        g.spillAt = T + 2.5;
      }
    } else { sfx("tick"); say("Serviert! " + g.who.name + " wartet noch auf mehr."); }
  }
  function talk(g, text) { g.says = text; g.saysUntil = T + 3; }
  function tableFree(t) {
    if (t.cust || t.p + t.c > 0) return false;
    for (var i = 0; i < spills.length; i++) if (spills[i].table === t) return false;
    return true;
  }
  function addSpill(table, prints) {
    var x = table.cx + (Math.random() < 0.5 ? -62 : 62), y = 540 + rand(20);
    spills.push({ kind: "spill", name: prints ? "Farbspuren" : "Pfütze", prints: !!prints, table: table, x: x - 22, y: y - 12, w: 44, h: 24, t: T, seed: Math.random() * 40 });
  }
  function newGuest() {
    var open = tables.filter(tableFree), who, i, n, pool, order = [], id;
    if (!open.length) return false;
    var busy = custs.map(function (g) { return g.who; });
    pool = CAST.filter(function (c) { return busy.indexOf(c) === -1; });
    if (!pool.length) return false;
    who = pool[rand(pool.length)];
    n = 1 + (Math.random() < 0.55 ? 1 : 0) + (cfg.maxItems > 2 && Math.random() < 0.35 ? 1 : 0);
    n = Math.min(n, cfg.maxItems, cfg.menu.length);
    if (cfg.hints && stat.arrived === 0) n = 1;
    pool = cfg.menu.slice();
    for (i = 0; i < n; i++) {
      var liked = who.likes.filter(function (k) { return pool.indexOf(k) !== -1; });
      id = liked.length && Math.random() < 0.7 ? liked[rand(liked.length)] : pool[rand(pool.length)];
      if (cfg.hints && stat.arrived === 0) id = "kuchen";
      if (cfg.hints && stat.arrived === 1) id = "kaffee";
      pool.splice(pool.indexOf(id), 1);
      order.push({ id: id, done: false });
    }
    var t = open[rand(open.length)];
    var max = (cfg.patience || 60) * (who.id === "the-sweetheart" ? 1.5 : 1) * (1 + 0.25 * (n - 1));
    var g = { who: who, table: t, state: "think", t: T, order: order, patience: max, patienceMax: max, plates: 0, cups: 0, says: who.hello, saysUntil: T + 2.6, born: T };
    if (cfg.events >= 2 && who.id === "dough-vinci" && cfg.menu.length > n) g.changeAt = T + 9 + Math.random() * 5;
    t.cust = g; custs.push(g);
    stat.arrived++;
    sfx("gast");
    return true;
  }
  function leave(g, angry) {
    var t = g.table, i = custs.indexOf(g);
    if (i !== -1) custs.splice(i, 1);
    t.cust = null;
    t.p += g.plates; t.c += g.cups;
    if (angry) {
      stat.lost++; stat.combo = 0;
      points(-30, t.cx, t.y - 10);
      rep(-0.6);
      say(g.who.name + " hat zu lange gewartet und ist gegangen. Das nächste Mal klappt's!");
      sfx("nein");
      return;
    }
    if (cfg.events >= 1 && g.who.id === "choc-noir" && S.washer.state === "idle" && Math.random() < 0.7) {
      var room = WASH_ROOM - S.washer.p - S.washer.c, n;
      n = Math.min(room, t.p); S.washer.p += n; t.p -= n; room -= n;
      n = Math.min(room, t.c); S.washer.c += n; t.c -= n;
      if (t.p + t.c === 0) say("Choc Noir hat sein Geschirr gleich selbst in den Geschirrspüler geräumt. Ordnung muss sein!");
    }
    if (cfg.events >= 2 && g.who.id === "dough-vinci" && Math.random() < 0.6) {
      addSpill(t, true);
      say("Dough Vinci hat bunte Farbspuren hinterlassen. Wisch sie mit F auf!");
    }
  }

  function updateGuests(dt) {
    var i, g, slow = focusOn() ? 0.4 : 1;
    for (i = custs.length - 1; i >= 0; i--) {
      g = custs[i];
      if (g.state === "think" && T - g.t > 2) { g.state = "wait"; g.t = T; }
      else if (g.state === "wait") {
        if (!cfg.relaxed) g.patience -= dt * slow;
        if (g.changeAt && T > g.changeAt) {                      // Dough Vinci changes his mind once
          g.changeAt = 0;
          var open = g.order.filter(function (it) { return !it.done; });
          var other = cfg.menu.filter(function (id) { return !g.order.some(function (it) { return it.id === id; }); });
          if (open.length && other.length) {
            open[0].id = other[rand(other.length)];
            talk(g, "Ich hab's mir anders überlegt!");
            g.patience = Math.min(g.patienceMax, g.patience + 12);
            say("Dough Vinci hat seine Bestellung geändert: Schau auf den Zettel von Tisch " + g.table.n + ".");
            sfx("gast");
          }
        }
        if (!cfg.relaxed && g.patience <= 0) leave(g, true);
      } else if (g.state === "eat") {
        if (g.spillAt && T > g.spillAt) {
          g.spillAt = 0; addSpill(g.table, false);
          talk(g, "Ups … das war keine Absicht!");
          say("Biscoff Break hat seinen Kaffee verschüttet. Wisch die Pfütze mit F auf!");
        }
        if (T - g.t > EAT_TIME) leave(g, false);
      }
    }
    // new guests
    if (T >= nextGuest && (cfg.endless || cfg.relaxed || T < cfg.time - 12)) {
      var quick = cfg.endless ? Math.max(0.45, 1 - 0.1 * (wave - 1)) : 1;
      if (newGuest()) nextGuest = T + between(cfg.gap[0], cfg.gap[1]) * quick;
      else nextGuest = T + 1.5;
    }
    // a mess that stays too long costs a little reputation
    for (i = 0; i < spills.length; i++) if (T - spills[i].t > 14) rep(-0.012 * dt);
  }

  function updateStations() {
    var st = S.stove, co = S.coffee, wa = S.washer;
    if (st) {
      if (st.pot === "cooking" && T - st.t >= COOK_TIME) { st.pot = "ready"; st.t = T; sfx("topf"); say("Die Suppe ist fertig! Hol sie mit einem Teller, bevor sie anbrennt."); }
      else if (st.pot === "ready" && T - st.t >= cfg.burn) {
        st.pot = "burnt"; stat.burnt++; stat.combo = 0;
        points(-10, st.x + st.w / 2, 190); rep(-0.15);
        sfx("rauch"); say("Oh nein, die Suppe ist angebrannt! Herausnehmen, in den Abfalleimer und nochmal von vorn.");
      }
    }
    if (co.state === "brewing" && T - co.t >= BREW_TIME) { co.state = "ready"; sfx("kaffee"); }
    if (wa.state === "running" && T - wa.t >= cfg.wash) {
      wa.state = "done"; wa.cp = wa.p; wa.cc = wa.c;
      stat.washed += wa.p + wa.c; points(10 * (wa.p + wa.c), wa.x + 60, 190);
      wa.p = wa.c = 0;
      sfx("spueler"); say("Der Geschirrspüler ist fertig. Ausräumen und ins Regal stellen!");
    }
    if (co.state === "brewing" && wa.state === "running" && st && st.pot === "cooking") stat.multi = true;
    // a warning before the clean dishes run out
    if ((S.plates.n === 0 || stock.cups === 0) && T - warnAt > 12 && wa.state !== "running") {
      warnAt = T;
      say(S.plates.n === 0 ? "Achtung: keine sauberen Teller mehr! Tische abräumen und den Geschirrspüler starten." : "Achtung: keine sauberen Tassen mehr! Tische abräumen und den Geschirrspüler starten.");
    }
  }

  /* ---------- the helper that knows what to do next ----------
     plan() looks at the whole café and names the next sensible step: a station and a key.
     It writes the tips of the first shift, and with ?auto=1 it plays by itself (for testing). */
  function demand() {
    var list = [];
    custs.filter(function (g) { return g.state === "wait"; }).sort(function (a, b) { return a.patience - b.patience; })
      .forEach(function (g) { g.order.forEach(function (it) { if (!it.done) list.push({ id: it.id, table: g.table }); }); });
    return list;
  }
  function tableFor(id) { var d = demand(); for (var i = 0; i < d.length; i++) if (d[i].id === id) return d[i].table; return null; }
  function slots() { return [S.slot0, S.slot1, S.slot2]; }
  function act(st, key) { return st ? { st: st, key: key } : null; }
  function park() { var s = slots().filter(function (x) { return !x.item; })[0]; return s ? act(s, "e") : act(S.bin, "e"); }
  function drop(list, id) { var k = list.indexOf(id); if (k !== -1) list.splice(k, 1); }
  function goalFor(plate, need) {
    for (var i = 0; i < need.length; i++) {
      var n = RECIPES[need[i]].needs;
      if (n.length && plate.items.every(function (k) { return n.indexOf(k) !== -1; })) return need.splice(i, 1)[0];
    }
    return null;
  }
  function isCut(m) { return !!INGS[m] && INGS[m].chop; }
  function sourceNow(m) {
    if (m === "kuchen") return S.cake;
    if (m === "broetchen" || m === "kaese") return S["crate-" + m];
    if (m === "suppe") return S.stove && S.stove.pot === "ready" ? S.stove : null;
    if (S.board && S.board.item && S.board.item.chopped && S.board.item.id === m) return S.board;
    return slots().filter(function (s) { return s.item && s.item.t === "ing" && s.item.chopped && s.item.id === m; })[0] || null;
  }
  var forPot = false;               // the helper fetched this tomato for the soup pot
  function produce(m) {
    if (isCut(m)) return S.board && !S.board.item ? act(S["crate-" + m], "e") : null;
    if (m === "suppe" && S.stove && S.stove.pot === "empty") { forPot = true; return act(S["crate-tomate"], "e"); }
    return null;
  }
  function dishJob(urgent) {
    var wa = S.washer, i;
    if (wa.state === "done") return act(wa, "e");
    for (i = 0; i < tables.length; i++) if (tables[i].p + tables[i].c > 0) return act(tables[i], "e");
    var s = slots().filter(function (x) { return x.item && x.item.t === "dirty"; })[0];
    if (s && wa.state === "idle" && wa.p + wa.c < WASH_ROOM) return act(s, "e");
    if (wa.state === "idle" && wa.p + wa.c > 0 && (urgent || wa.p + wa.c >= 3 || S.plates.n <= 1 || stock.cups <= 1)) return act(wa, "f");
    return null;
  }
  function plan() {
    var c = carry, need = demand().map(function (d) { return d.id; }), i, st, goal, miss, job, it;
    var co = S.coffee, wa = S.washer, pot = S.stove, bd = S.board, sl = slots();
    function missing(plate, id) { return RECIPES[id].needs.filter(function (k) { return plate.items.indexOf(k) === -1; }); }
    if (c) {
      if (c.t === "dirty") {
        if (wa.state === "idle" && wa.p + wa.c < WASH_ROOM) return act(wa, "e");
        if (wa.state === "idle") return act(wa, "f");
        return park();
      }
      if (c.t === "clean") return act(S.plates, "e");
      if (c.t === "burnt") return act(S.bin, "e");
      if (c.t === "cup") { st = tableFor(c.drink); return st ? act(st, "e") : park(); }
      if (c.t === "ing") {
        if (c.id === "tomate" && !c.chopped && forPot && pot && pot.pot === "empty") return act(pot, "e");
        if (INGS[c.id].chop && !c.chopped) return bd && !bd.item ? act(bd, "e") : park();
        st = sl.filter(function (s) { return s.item && s.item.t === "plate" && fits(s.item, c.id); })[0];
        return st ? act(st, "e") : park();
      }
      if (c.t === "plate") {
        if (c.meal) { st = tableFor(c.meal); return st ? act(st, "e") : park(); }
        goal = goalFor(c, need);
        if (!goal) return c.items.length ? act(S.bin, "e") : act(S.plates, "e");
        miss = missing(c, goal);
        for (i = 0; i < miss.length; i++) { st = sourceNow(miss[i]); if (st) return act(st, "e"); }
        return park();
      }
      return null;
    }
    forPot = false;
    if (pot && pot.pot === "burnt") return act(pot, "e");
    if (spills.length) return act(spills[0], "f");
    if (bd && bd.item && !bd.item.chopped) return act(bd, "f");
    if (co.state === "ready" && need.indexOf("kaffee") !== -1) return act(co, "e");
    for (i = 0; i < sl.length; i++) {              // finished things parked on the counter
      it = sl[i].item;
      if (it && it.t === "plate" && it.meal && need.indexOf(it.meal) !== -1) return act(sl[i], "e");
      if (it && it.t === "cup" && need.indexOf(it.drink) !== -1) return act(sl[i], "e");
    }
    if (co.state !== "empty") drop(need, "kaffee");
    if ((S.plates.n === 0 || stock.cups === 0) && (job = dishJob(true))) return job;
    for (i = 0; i < sl.length; i++) {              // plates that are half done
      it = sl[i].item;
      if (!it || it.t !== "plate" || it.meal) continue;
      goal = goalFor(it, need);
      if (!goal) continue;
      miss = missing(it, goal);
      if (miss.some(function (m) { return !!sourceNow(m); })) return act(sl[i], "e");
      for (var k = 0; k < miss.length; k++) { job = produce(miss[k]); if (job) return job; }
    }
    for (i = 0; i < need.length; i++) {            // start something new
      if (need[i] === "kaffee") { if (co.state === "empty" && stock.cups > 0) return act(co, "f"); continue; }
      if (need[i] === "saft") { if (S.juice && stock.cups > 0) return act(S.juice, "e"); continue; }
      if (need[i] === "suppe" && pot && pot.pot === "empty") return produce("suppe");
      if (S.plates.n > 0 && sl.some(function (s) { return !s.item; })) return act(S.plates, "e");
    }
    if (bd && bd.item && bd.item.chopped) return act(bd, "e");       // nobody wants it any more: clear the board
    return dishJob(false);
  }
  function press(key, st) {
    if (!st || lock || phase !== "play") return;
    var o = options(st);
    if (o[key]) o[key].run();
    else if (key === "e" && !o.e && o.f && !o.hint) say("Hier hilft die Taste F: " + o.f.text + ".");
    else if (o.hint) say(o.hint);
  }
  var botWait = 0, botGoal = null;
  function bot() {
    if (lock || T < botWait) return;
    var a = plan();
    if (!a) { botGoal = null; return; }
    if (rectDist(P.x, P.y, a.st) <= 30) { press(a.key, a.st); botWait = T + 0.22; botGoal = null; P.path = null; return; }
    if (botGoal !== a.st || !P.path) { botGoal = a.st; walkTo(a.st); if (!P.path) botWait = T + 0.3; }
  }

  /* ---------- running a shift ---------- */
  function show(id) {
    ["start", "level", "hilfe", "rezepte", "schleifen", "pause", "ergebnis"].forEach(function (n) { $(n).hidden = n !== id; });
    document.body.classList.toggle("is-live", phase === "play" || phase === "pause");
    syncTouch();
    if (id) {                                    // so the arrow keys and the space bar work in every menu
      var first = $(id).querySelector(".btn--big:not([hidden]):not([disabled])") || menuItems()[0];
      if (first) { try { first.focus({ preventScroll: true }); } catch (err) {} }
    }
  }
  /* Phones and tablets: while a shift runs, the café fills the screen and glass buttons lie on top. */
  var TASTEN = window.DarlingsTasten || null, fullOn = false;
  var GLAS = { pfeile: "alle", leer: "Leertaste", extra: [
    { key: "f", label: "F", text: "machen", name: "F: schneiden, kochen, starten, wischen" },
    { key: "r", label: "R", text: "Rezepte", name: "R: Rezeptbuch" },
    { key: "q", label: "Q", text: "Fokus", name: "Q: Gold-Fokus" }] };
  function syncTouch() {
    if (!TASTEN || !TASTEN.touch) return;
    var on = phase === "play";
    if (on === fullOn) return;
    fullOn = on;
    TASTEN.voll(document.querySelector(".golden__stage"), on);
    if (on) TASTEN.zeige(GLAS); else TASTEN.aus();
    $("pause-glas").hidden = !on;
    fitFull();
  }
  /* Full screen: as big as the screen allows, measured here because browsers disagree about "vh". */
  function fitFull() {
    if (!fullOn) { canvas.style.removeProperty("width"); canvas.style.removeProperty("height"); return; }
    var w = Math.floor(Math.min(window.innerWidth, window.innerHeight * 4 / 3));
    canvas.style.setProperty("width", w + "px", "important");
    canvas.style.setProperty("height", Math.floor(w * 0.75) + "px", "important");
  }
  window.addEventListener("resize", fitFull);
  window.addEventListener("orientationchange", function () { window.setTimeout(fitFull, 250); });
  /* The buttons of the panel that is open, in reading order. */
  function menuItems() {
    var open = null;
    ["rezepte", "start", "level", "hilfe", "schleifen", "pause", "ergebnis"].forEach(function (n) { if (!open && !$(n).hidden) open = $(n); });
    if (!open) return [];
    return Array.prototype.filter.call(open.querySelectorAll("button, a"), function (b) { return !b.disabled && !b.hidden && b.offsetParent !== null; });
  }
  function menuKey(event) {
    var list = menuItems(), at, step = 0;
    if (!list.length) return;
    if (event.key === "ArrowDown" || event.key === "ArrowRight") step = 1;
    else if (event.key === "ArrowUp" || event.key === "ArrowLeft") step = -1;
    at = list.indexOf(document.activeElement);
    if (step) {
      event.preventDefault();
      list[at < 0 ? 0 : (at + step + list.length) % list.length].focus();
    } else if (isSpace(event)) {
      event.preventDefault();
      if (!event.repeat) (at < 0 ? list[0] : list[at]).click();
    }
  }
  function startShift(level) {
    cfg = level;
    buildWorld();
    T = 0; carry = null; lock = null; keys = {}; nearSt = null; cheerUntil = 0; hint = null; warnAt = -99; wave = 1;
    P = { x: 400, y: 368, dir: 1, up: false, moving: false, path: null, then: null };
    stat = { score: 0, rep: 3.5, combo: 0, bestCombo: 0, orders: 0, items: 0, arrived: 0, lost: 0, washed: 0, helped: 0, burnt: 0, wrong: 0, waste: 0, focus: 0, focusUntil: -1, focusUses: 0, multi: false };
    nextGuest = 2.5; botWait = 0; botGoal = null; musicNext = 0;
    phase = "play";
    show(null);
    $("feierabend").hidden = !(cfg.relaxed || cfg.endless);
    syncButtons();
    say(cfg.hints ? "Guten Morgen! Gleich kommen die ersten Gäste. Die gelben Tipps unten helfen dir." : "«" + cfg.name + "»: Das Café ist offen!");
    canvas.focus({ preventScroll: true });
  }
  function syncButtons() {
    var b = $("fokus-knopf");
    b.disabled = !(phase === "play" && stat && stat.focus >= 1 && !focusOn());
    b.classList.toggle("is-bereit", !b.disabled);
    b.classList.toggle("is-an", focusOn());
    $("ton-knopf").textContent = save.mute ? "Ton: aus" : "Ton: an";
    $("ton-knopf").setAttribute("aria-pressed", save.mute ? "false" : "true");
    $("pause-knopf").textContent = phase === "pause" ? "Weiter" : "Pause";
    document.documentElement.classList.toggle("fokus-bereit", !b.disabled);
    syncTouch();
  }
  function useFocus() {
    if (phase !== "play" || !stat || stat.focus < 1 || focusOn()) return;
    stat.focus = 0; stat.focusUntil = T + FOCUS_TIME; stat.focusUses++;
    sfx("fokus"); say("Gold-Fokus! Gold Standard ist schneller, und die Gäste bleiben geduldig.");
    syncButtons();
  }
  function pause() { if (phase !== "play") return; phase = "pause"; keys = {}; show("pause"); syncButtons(); }
  function resume() { if (phase !== "pause" || recipesPaused) return; phase = "play"; show(null); syncButtons(); canvas.focus({ preventScroll: true }); }
  function dirtyLeft() {
    var n = S.washer.p + S.washer.c + (carry && carry.t === "dirty" ? 1 : 0);
    tables.forEach(function (t) { n += t.p + t.c; });
    slots().forEach(function (s) { if (s.item && s.item.t === "dirty") n++; });
    custs.forEach(function (g) { n += g.plates + g.cups; });
    return n;
  }
  function finish() {
    if (phase !== "play" && phase !== "pause") return;
    phase = "done";
    var stars = cfg.endless ? clamp(1 + Math.floor(stat.orders / 5), 1, 5) : clamp(Math.round(stat.rep), 1, 5);
    if (stat.orders === 0) stars = 1;
    if (!cfg.relaxed && !cfg.endless) points(100 + Math.round(stat.rep * 40), 400, 300);
    var got = [], give = function (id, ok) { if (ok && !save.ribbons[id]) { save.ribbons[id] = true; got.push(id); } };
    give("griff", !cfg.relaxed);
    give("blitz", stat.orders >= 3 && dirtyLeft() === 0);
    give("profi", save.meals >= 10);
    give("multi", stat.multi);
    give("gast", !cfg.relaxed && stat.lost === 0 && stat.orders >= 5);
    give("hilf", stat.helped >= 3);
    give("gold", stars === 5 && (cfg.key === "4" || cfg.key === "5"));
    var record = !cfg.relaxed && stat.score > (save.best[cfg.key] || 0);
    if (record) save.best[cfg.key] = stat.score;
    if (!cfg.relaxed) save.stars[cfg.key] = Math.max(save.stars[cfg.key] || 0, stars);
    store();
    $("erg-titel").textContent = ["", "Morgen läuft's bestimmt noch besser!", "Ganz schön viel los heute!", "Ein richtig guter Service!", "Fast schon perfekt!", "Das ist Gold Standard!"][stars];
    $("erg-unter").textContent = "«" + cfg.name + "»" + (cfg.endless ? " · bis Ansturm " + wave : "");
    $("erg-sterne").textContent = "★★★★★".slice(0, stars) + "☆☆☆☆☆".slice(0, 5 - stars);
    $("erg-zahlen").innerHTML = [["Punkte", money(stat.score)], ["Bestellungen", stat.orders], ["Längste Serie", stat.bestCombo],
      ["Gespült", stat.washed], ["Geholfen", stat.helped], ["Gegangen", stat.lost]]
      .map(function (z) { return "<div><b>" + z[1] + "</b>" + z[0] + "</div>"; }).join("");
    $("erg-rekord").hidden = !record;
    $("erg-schleifen").innerHTML = got.map(function (id) { var r = RIBBONS.filter(function (x) { return x.id === id; })[0]; return "<li><span><b>Neue Schleife: " + r.name + "</b>" + r.text + "</span></li>"; }).join("");
    var next = nextLevel();
    $("erg-weiter").hidden = !next;
    show("ergebnis");
    sfx(stars >= 3 ? "fokus" : "gut");
    cheerUntil = 1e9;
    try { $("erg-titel").focus({ preventScroll: true }); } catch (err) {}
  }
  function money(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, "'"); }
  function unlocked(level) {
    var n = LEVELS.indexOf(level);
    if (level.relaxed || n === 0) return true;
    if (level.endless) return (save.stars["3"] || 0) >= 2;
    return (save.stars[LEVELS[n - 1].key] || 0) >= 2;
  }
  function nextLevel() {
    var n = LEVELS.indexOf(cfg) + 1;
    return n > 0 && n < 5 && unlocked(LEVELS[n]) ? LEVELS[n] : null;
  }
  function fillLevels() {
    $("level-liste").innerHTML = LEVELS.map(function (l, i) {
      var open = unlocked(l), s = save.stars[l.key] || 0, best = save.best[l.key];
      return "<button class=\"golden__level" + (l.relaxed ? " golden__level--frei" : "") + "\" type=\"button\" data-level=\"" + i + "\"" + (open ? "" : " disabled") + ">" +
        "<b>" + (i < 5 ? "Schicht " + (i + 1) + ": " : "") + l.name + "</b><small>" + (open ? l.text : "Noch zu. Schaffe zuerst 2 Sterne in " + (l.endless ? "Schicht 3" : "der Schicht davor") + ".") + "</small>" +
        (l.relaxed ? "" : "<i>" + "★★★★★".slice(0, s) + "☆☆☆☆☆".slice(0, 5 - s) + "</i>") + (best ? "<small>Bestleistung: " + money(best) + " Punkte</small>" : "") + "</button>";
    }).join("");
  }
  function fillRibbons() {
    $("schleifen-liste").innerHTML = RIBBONS.map(function (r) {
      return "<li class=\"" + (save.ribbons[r.id] ? "" : "is-zu") + "\"><span><b>" + r.name + "</b>" + r.text + "</span></li>";
    }).join("");
    var rows = LEVELS.filter(function (l) { return save.best[l.key]; }).map(function (l) { return "<li><b>" + l.name + ":</b> " + money(save.best[l.key]) + " Punkte</li>"; });
    $("best-liste").innerHTML = rows.length ? rows.join("") : "<li>Noch keine Schicht gespielt.</li>";
  }
  function fillRecipes() {
    var box0 = $("rezept-liste");
    box0.innerHTML = "";
    var saved = ctx;
    cfg.menu.forEach(function (id) {
      var r = RECIPES[id], row = document.createElement("div"), cv = document.createElement("canvas"), p = document.createElement("p"), x = 30;
      row.className = "golden__rezept"; cv.width = 660; cv.height = 96;
      ctx = cv.getContext("2d"); ctx.scale(2, 2);
      var parts = r.drink ? [] : ["plate"].concat(r.needs);
      parts.forEach(function (k, n) {
        if (n) label("+", x - 23, 24, 18, CHOC, true);
        drawIcon(k, x, 26, 30); x += 46;
        if (INGS[k] && INGS[k].chop) { label("✂", x - 46, 44, 11, "#C8392D"); }
      });
      if (parts.length) label("=", x - 20, 24, 20, CHOC, true); else x = 18;
      drawIcon(MEAL_ICON[id], x + 12, 26, 36);
      p.innerHTML = "<b>" + r.name + "</b><br>" + r.how;
      row.appendChild(cv); row.appendChild(p); box0.appendChild(row);
    });
    ctx = saved;
  }

  /* ---------- one step of the game ---------- */
  function move(dx, dy) {
    if (free(P.x + dx, P.y)) P.x += dx;
    if (free(P.x, P.y + dy)) P.y += dy;
  }
  function updatePlayer(dt) {
    if (lock) {
      if (T >= lock.until) { var done = lock.done; lock = null; done(); }
      else { if (lock.kind === "chop" && Math.floor(T * 6) !== Math.floor((T - dt) * 6)) sfx("hack"); P.moving = false; return; }
    }
    var vx = (keys.right ? 1 : 0) - (keys.left ? 1 : 0), vy = (keys.down ? 1 : 0) - (keys.up ? 1 : 0);
    var speed = (focusOn() ? 230 : 178) * dt, d;
    if (vx || vy) {
      d = Math.hypot(vx, vy); P.path = null; P.then = null;
      move(vx / d * speed, vy / d * speed);
      P.moving = true; if (vx) P.dir = vx; P.up = vy < 0 && !vx; P.down = vy > 0 && !vx;
    } else if (P.path && P.path.length) {
      var g = P.path[0], dx = g.x - P.x, dy = g.y - P.y;
      d = Math.hypot(dx, dy);
      if (d <= speed) {
        P.x = g.x; P.y = g.y; P.path.shift();
        if (!P.path.length) { P.path = null; var th = P.then; P.then = null; if (th) th(); }
      } else { P.x += dx / d * speed; P.y += dy / d * speed; if (Math.abs(dx) > 2) P.dir = dx > 0 ? 1 : -1; P.up = dy < 0 && Math.abs(dy) > Math.abs(dx) * 1.5; P.down = dy > 0 && Math.abs(dy) > Math.abs(dx) * 1.5; }
      P.moving = true;
    } else P.moving = false;
  }
  function findNear() {
    var best = null, bd = 34, i, d;
    for (i = 0; i < spills.length; i++) { d = rectDist(P.x, P.y, spills[i]); if (d < 26) return spills[i]; }
    for (i = 0; i < ST.length; i++) { d = rectDist(P.x, P.y, ST[i]); if (d < bd) { bd = d; best = ST[i]; } }
    return best;
  }
  function update(dt) {
    T += dt;
    if (AUTO) bot();
    updatePlayer(dt);
    updateGuests(dt);
    updateStations();
    nearSt = findNear();
    if (cfg.endless) { var w = 1 + Math.floor(T / 60); if (w !== wave) { wave = w; say("Ansturm " + wave + "! Jetzt kommen die Gäste schneller."); sfx("gast"); } }
    if (cfg.hints) {
      var a = plan(), o = a ? options(a.st) : null;
      hint = a && o && o[a.key] ? { st: a.st, text: a.st.name + ": " + (a.key === "e" ? "Leertaste" : "Taste F") + " – " + o[a.key].text } : null;
    }
    for (var i = floats.length - 1; i >= 0; i--) if (T - floats[i].t0 > 1.4) floats.splice(i, 1);
    if (!lock && Math.floor(T * 3) !== Math.floor((T - dt) * 3)) syncButtons();
    if (cfg.time && !cfg.endless && !cfg.relaxed && T >= cfg.time) finish();
    else if (cfg.endless && T > 25 && stat.rep <= 0.3) finish();
  }

  /* ---------- drawing ---------- */
  /* One cell of a picture strip. f = which cell; flip mirrors it (the side walk is painted to the right). */
  function drawCell(name, f, x, y, h, flip) {
    var img = strips[name], n = STRIPS[name];
    if (!ready(img)) return false;
    var cw = img.naturalWidth / n, w = h * cw / img.naturalHeight;
    f = clamp(Math.floor(f), 0, n - 1);
    if (flip) { ctx.save(); ctx.translate(x, 0); ctx.scale(-1, 1); ctx.drawImage(img, f * cw, 0, cw, img.naturalHeight, -w / 2, y - h, w, h); ctx.restore(); }
    else ctx.drawImage(img, f * cw, 0, cw, img.naturalHeight, x - w / 2, y - h, w, h);
    return true;
  }
  function drawStrip(name, part, x, y, h) { return drawCell(name, part * STRIPS[name], x, y, h, false); }
  function shadow(x, y, r) { ctx.fillStyle = "rgba(58,29,18,0.22)"; ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.3, 0, 0, Math.PI * 2); ctx.fill(); }
  function stressed() {
    var waiting = custs.filter(function (g) { return g.state === "wait"; });
    return waiting.length >= 3 || waiting.some(function (g) { return !cfg.relaxed && g.patience / g.patienceMax < 0.25; }) || (S.stove && S.stove.pot === "burnt");
  }
  function drawPlayer(now) {
    var x = P.x, y = P.y + 6, h = 84, drawn = false, w;
    shadow(x, y, 22);
    if (focusOn()) {
      var glow = ctx.createRadialGradient(x, y - 36, 8, x, y - 36, 62);
      glow.addColorStop(0, "rgba(255,225,74,0.75)"); glow.addColorStop(1, "rgba(255,225,74,0)");
      ctx.fillStyle = glow; ctx.fillRect(x - 64, y - 100, 128, 128);
    }
    if (lock) {
      var p = (T - lock.t0) / Math.max(0.01, lock.until - lock.t0);
      if (lock.kind === "chop") drawn = drawStrip("schneiden", (p * 2) % 1, x, y + 8, 104);
      else if (lock.kind === "mop") drawn = drawStrip("wischen", p, x, y + 4, 96);
      else if (lock.kind === "stir") drawn = drawStrip("kochen", 0.3 + p * 0.3, x + 10, y + 4, 100);
      else if (lock.kind === "wash") drawn = drawStrip("spuelen", 0.2 + p * 0.5, x - 12, y + 4, 100);
    } else if (P.moving) {
      var step = (now / 120) % 4;
      if (P.up) drawn = drawCell("gehen-hinten", step, x, y, h, false);
      else if (P.down) drawn = drawCell("gehen-vorn", step, x, y, h, false);
      else drawn = drawCell("gehen-seite", step, x, y, h, P.dir < 0);
    }
    else if (T < cheerUntil && phase !== "pause") drawn = drawStrip("jubel", (now / 900) % 1, x, y, 90);
    else if (!carry && stressed()) drawn = drawStrip("stress", ((now / 2600) % 1) * 0.66, x, y, 88);
    else drawn = drawCell("gehen-vorn", 1, x, y, h, false);
    if (!drawn) {                                // the pictures are still on their way: his shop picture
      if (ready(front)) {
        w = h * front.naturalWidth / front.naturalHeight;
        ctx.save();
        ctx.translate(x, y - (P.moving ? Math.abs(Math.sin(now / 80)) * 6 : 0));
        ctx.rotate(P.moving ? Math.sin(now / 80) * 0.07 : 0);
        ctx.drawImage(front, -w / 2, -h, w, h);
        ctx.restore();
      } else { ctx.fillStyle = "#DFA043"; ctx.beginPath(); ctx.arc(x, y - 36, 28, 0, Math.PI * 2); ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = CHOC; ctx.stroke(); }
    }
    if (carry) {
      var cy = y - h - 20 + Math.sin(now / 260) * 2;
      ctx.fillStyle = "rgba(255,255,255,0.94)"; ctx.beginPath(); ctx.arc(x, cy, 23, 0, Math.PI * 2); ctx.fill();
      ctx.lineWidth = 2.5; ctx.strokeStyle = CHOC; ctx.stroke();
      drawItem(carry, x, cy, 32);
    }
  }

  function drawRoom() {
    var x, y;
    // the floor: warm checkerboard tiles
    for (y = 0; y < 12; y++) for (x = 0; x < 20; x++) {
      ctx.fillStyle = (x + y) % 2 ? "#F3DDB4" : "#E9C993";
      ctx.fillRect(x * 40, FLOOR - 6 + y * 40, 40, 40);
    }
    // the back wall: cream with a wooden rail, the stations stand in front of it
    ctx.fillStyle = "#FFF3D6"; ctx.fillRect(0, 74, W, FLOOR - 74);
    ctx.fillStyle = "#F4DFB3"; for (x = 0; x < W; x += 50) ctx.fillRect(x, 74, 2, FLOOR - 74);
    ctx.fillStyle = "#C98B4D"; ctx.fillRect(0, 100, W, 7);
    ctx.fillStyle = "#B47A36"; ctx.fillRect(0, FLOOR - 9, W, 9);
    ctx.fillStyle = CHOC; ctx.fillRect(0, 74, W, 3); ctx.fillRect(0, FLOOR - 1, W, 3);
  }
  /* A painted station, standing on the floor line and as wide as its place. */
  function stationPic(name, x, w) {
    var img = ding(name);
    if (!ready(img)) return false;
    var h = w * img.naturalHeight / img.naturalWidth;
    ctx.drawImage(img, x, FLOOR - h, w, h);
    return true;
  }
  function tag(text, cx) {
    ctx.font = "700 10px Andika, Verdana, sans-serif";
    var w = ctx.measureText(text).width + 10;
    box(cx - w / 2, FLOOR + 2, w, 14, 7, "rgba(58,29,18,0.82)", 0);
    label(text, cx, FLOOR + 9.5, 10, "#FFF3D6");
  }
  function badge(x, y, n, text) {
    ctx.fillStyle = n === 0 ? "#E5392B" : n === 1 ? "#F2B632" : "#3FA64B";
    ctx.beginPath(); ctx.arc(x, y, 11, 0, Math.PI * 2); ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = CHOC; ctx.stroke();
    label(text || String(n), x, y + 1, 13, "#FFFFFF", true);
  }
  function drawTop(now) {
    var zut = false, drinks = false;
    ST.forEach(function (st) {
      if (st.y > FLOOR) return;
      var cx = st.x + st.w / 2, part, i;
      if (st.kind === "washer") {
        if (!stationPic("station-spuele", st.x, st.w)) { box(st.x + 4, 104, st.w - 8, 60, 7, "#6FB9B0"); }
        for (i = 0; i < st.p + st.c; i++) drawIcon(i < st.p ? "dirtyPlate" : "dirtyCup", st.x + 16 + i * 20, 92, 18);
        if (st.state === "running") {
          ctx.fillStyle = "rgba(255,255,255,0.9)";
          for (i = 0; i < 5; i++) { ctx.beginPath(); ctx.arc(st.x + 56 + rnd(i) * 30 + Math.sin(now / 150 + i) * 3, 118 + ((now / 700 + rnd(i + 5)) % 1) * 30, 3.2, 0, Math.PI * 2); ctx.fill(); }
          ring(st.x + st.w - 14, 92, 10, (T - st.t) / cfg.wash, "#F2B632");
        } else if (st.state === "done") {
          for (i = 0; i < st.cp + st.cc; i++) drawIcon(i < st.cp ? "plate" : "cup", st.x + 16 + i * 20, 92, 18);
          ctx.fillStyle = "#3FA64B"; star(st.x + st.w - 14, 92, 11 + Math.sin(now / 130) * 1.5);
        }
      } else if (st.kind === "plates") {
        box(st.x + 3, 132, st.w - 6, 30, 4, "#C98B4D");
        ctx.fillStyle = "#B47A36"; ctx.fillRect(st.x + 5, 146, st.w - 10, 14);
        if (st.n > 0) drawIcon("stack", cx, 124 + (4 - Math.min(4, st.n)) * 3, 30 + Math.min(4, st.n) * 3);
        badge(st.x + st.w - 12, 100, st.n);
      } else if (st.kind === "crate" && st.tub !== undefined) {
        if (!zut) {
          zut = true;
          if (!stationPic("station-zutaten", 166, 184)) box(168, 112, 180, 52, 6, "#C98B4D");
        }
        if (st.off) { ctx.fillStyle = "rgba(58,29,18,0.55)"; ctx.fillRect(st.x + 3, 82, st.w - 5, 24); }
        else if (!ready(ding("station-zutaten"))) drawIcon(st.ing, cx, 128, 26);
      } else if (st.kind === "crate") {
        box(st.x + 3, 126, st.w - 6, 38, 6, "#C98B4D");
        ctx.fillStyle = "rgba(58,29,18,0.25)"; ctx.fillRect(st.x + 6, 142, st.w - 12, 2); ctx.fillRect(st.x + 6, 152, st.w - 12, 2);
        drawIcon(st.ing, cx - 6, 122, 26); drawIcon(st.ing, cx + 7, 126, 26);
      } else if (st.kind === "board") {
        if (!stationPic("station-schneiden", st.x, st.w)) box(st.x + 6, 112, st.w - 12, 52, 6, "#F1CF95");
        if (st.item) {
          ctx.fillStyle = "rgba(255,255,255,0.94)"; ctx.beginPath(); ctx.arc(cx, 96, 17, 0, Math.PI * 2); ctx.fill(); ctx.lineWidth = 2.2; ctx.strokeStyle = st.item.chopped ? "#3FA64B" : CHOC; ctx.stroke();
          drawItem(st.item, cx, 96, 25);
        }
      } else if (st.kind === "stove") {
        if (!stationPic("station-herd", st.x, st.w)) box(st.x + 4, 108, st.w - 8, 56, 5, "#5E6B73");
        if (st.pot === "cooking") {
          part = (T - st.t) / COOK_TIME;
          ctx.fillStyle = "rgba(255,255,255,0.85)";
          for (var b = 0; b < 3; b++) { var by = ((now / 500 + b * 0.33) % 1); ctx.globalAlpha = 1 - by; ctx.beginPath(); ctx.arc(st.x + 18 + b * 7 + Math.sin(now / 200 + b) * 2, 100 - by * 20, 3 + by * 3, 0, Math.PI * 2); ctx.fill(); }
          ctx.globalAlpha = 1;
          ring(st.x + st.w - 14, 92, 10, part, "#F2B632");
        } else if (st.pot === "ready") {
          part = 1 - (T - st.t) / cfg.burn;
          ctx.fillStyle = "rgba(255,255,255,0.94)"; ctx.beginPath(); ctx.arc(st.x + 24, 92, 17, 0, Math.PI * 2); ctx.fill(); ctx.lineWidth = 2.2; ctx.strokeStyle = CHOC; ctx.stroke();
          drawIcon("suppe", st.x + 24, 92, 24);
          ring(st.x + st.w - 14, 92, 10 + Math.sin(now / 120) * 1.5, part, part < 0.35 ? "#E5392B" : "#3FA64B");
        } else if (st.pot === "burnt") {
          ctx.fillStyle = "rgba(50,45,42,0.8)";
          for (var q = 0; q < 5; q++) { var qy = ((now / 900 + q * 0.2) % 1); ctx.globalAlpha = 0.85 * (1 - qy); ctx.beginPath(); ctx.arc(st.x + 14 + q * 8 + Math.sin(now / 300 + q * 2) * 4, 106 - qy * 34, 6 + qy * 8, 0, Math.PI * 2); ctx.fill(); }
          ctx.globalAlpha = 1;
          drawIcon("burnt", st.x + st.w - 16, 94, 22);
        }
      } else if (st.kind === "coffee" || st.kind === "juice") {
        if (!drinks) {
          drinks = true;
          if (!stationPic("station-getraenke", 592, 96)) box(596, 108, 88, 56, 7, "#6FB9B0");
          badge(680, 84, stock.cups);
        }
        if (st.kind === "coffee" && st.state === "brewing") ring(st.x + 14, 88, 10, (T - st.t) / BREW_TIME, "#F2B632");
        if (st.kind === "coffee" && st.state === "ready") {
          ctx.fillStyle = "rgba(255,255,255,0.94)"; ctx.beginPath(); ctx.arc(st.x + 18, 90, 16 + Math.sin(now / 130) * 1.2, 0, Math.PI * 2); ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = "#3FA64B"; ctx.stroke();
          drawIcon("kaffee", st.x + 18, 90, 23);
        }
      } else if (st.kind === "cake") {
        if (!stationPic("station-pass", st.x, st.w)) box(st.x + 4, 120, st.w - 8, 44, 6, "#D99A4E");
        drawIcon("kuchen", cx - 20, 128, 24); drawIcon("kuchen", cx + 14, 128, 24);
      }
      tag(st.tag || st.name, cx);
    });
  }
  function drawSide() {
    var bin = S.bin;
    box(bin.x + 6, bin.y + 8, bin.w - 12, bin.h - 10, 6, "#8E979C");
    box(bin.x + 2, bin.y + 2, bin.w - 4, 10, 4, "#5E6B73");
    label("Abfall", bin.x + bin.w / 2, bin.y + 32, 9.5, "#FFFFFF");
  }
  function drawIsland() {
    box(230, 244, 340, 52, 8, "#D99A4E");
    ctx.fillStyle = "#B47A36"; ctx.fillRect(232, 296, 336, 12);
    ctx.lineWidth = 2.2; ctx.strokeStyle = CHOC; ctx.strokeRect(231, 296, 338, 12);
    slots().forEach(function (s) {
      var cx = s.x + s.w / 2;
      box(cx - 34, 251, 68, 38, 8, "#F1CF95", 1.6);
      if (s.item) drawItem(s.item, cx, 270, 34);
    });
    label("Anrichte", 400, 302, 9.5, "#FFF3D6");
  }
  function drawTable(t, now) {
    var g = t.cust, cx = t.cx, i, n;
    if (g) {
      var pop = clamp((T - g.born) * 4, 0, 1), img = g.who.seat, h = 84 * pop;
      if (ready(img) && h > 2) {
        // four cells: front, three-quarter, side, three-quarter. Mostly front, a glance now and then.
        var look = [0, 0, 0, 1, 0, 0, 0, 3, 0, 1, 2, 1][Math.floor(now / 1100 + g.born * 3) % 12];
        var f = g.state === "eat" ? (Math.floor(now / 500) % 2 ? 1 : 0) : g.state === "think" ? 3 : look;
        var cw = img.naturalWidth / 4, w = h * cw / img.naturalHeight;
        ctx.drawImage(img, f * cw, 0, cw, img.naturalHeight, cx - w / 2, 486 - h, w, h);
      } else if (ready(g.who.img) && h > 2) {
        var w2 = h * 0.8 * g.who.img.naturalWidth / g.who.img.naturalHeight;
        ctx.drawImage(g.who.img, cx - w2 / 2, 470 - h * 0.8, w2, h * 0.8);
      }
    }
    shadow(cx, 504, 40);
    ctx.fillStyle = CHOC; ctx.fillRect(cx - 5, 484, 10, 20);
    box(cx - 42, 460, 84, 28, 13, "#F6E6C2");
    ctx.fillStyle = "#2B4E9B"; ctx.beginPath(); ctx.arc(cx - 30, 496, 10, 0, Math.PI * 2); ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = CHOC; ctx.stroke();
    label(String(t.n), cx - 30, 497, 12, "#FFFFFF", true);
    if (g) {                                              // what has been served so far
      n = 0;
      g.order.forEach(function (it) { if (it.done) { drawIcon(MEAL_ICON[it.id], cx - 22 + n * 22, 468, 24); n++; } });
    }
    if (t.p > 0) drawIcon("dirtyPlate", cx - 12, 466, 22 + t.p * 3);
    for (i = 0; i < t.c; i++) drawIcon("dirtyCup", cx + 18 + i * 9, 466, 18);
    if (t.p + t.c > 0 && Math.floor(now / 400) % 2) { ctx.fillStyle = "#F2B632"; star(cx + 34, 452, 7); }
  }
  function drawBubbles(now) {
    custs.forEach(function (g) {
      var cx = g.table.cx, open, w, i;
      if (g.state === "think") { bubble(cx, 374, 44); label("…", cx, 370, 20, CHOC, true); }
      else if (g.state === "wait") {
        open = g.order.filter(function (it) { return !it.done; });
        w = 16 + open.length * 30;
        bubble(cx, 372, w);
        for (i = 0; i < open.length; i++) drawIcon(MEAL_ICON[open[i].id], cx - (open.length - 1) * 15 + i * 30, 372, 25);
        if (!cfg.relaxed) {
          var part = clamp(g.patience / g.patienceMax, 0, 1);
          box(cx - 30, 392, 60, 8, 4, "#FFFFFF", 1.6);
          ctx.fillStyle = part > 0.5 ? "#3FA64B" : part > 0.25 ? "#F2B632" : "#E5392B";
          ctx.fillRect(cx - 28, 394, 56 * part, 4);
        }
      }
      if (g.says && T < g.saysUntil) {
        ctx.font = "700 12px Andika, Verdana, sans-serif";
        w = ctx.measureText(g.says).width + 18;
        var bx = clamp(cx, w / 2 + 4, W - w / 2 - 4);
        box(bx - w / 2, 334, w, 24, 12, "#FFF6D8", 2);
        label(g.says, bx, 346, 12, CHOC);
      }
    });
  }
  function bubble(x, y, w) {
    box(x - w / 2, y - 17, w, 34, 14, "#FFFFFF", 2.2);
    ctx.fillStyle = "#FFFFFF"; ctx.beginPath(); ctx.moveTo(x - 6, y + 16); ctx.lineTo(x, y + 25); ctx.lineTo(x + 6, y + 16); ctx.fill();
    ctx.lineWidth = 2.2; ctx.strokeStyle = CHOC; ctx.beginPath(); ctx.moveTo(x - 6, y + 17); ctx.lineTo(x, y + 25); ctx.lineTo(x + 6, y + 17); ctx.stroke();
  }
  function drawSpills() {
    spills.forEach(function (s) {
      var cx = s.x + 22, cy = s.y + 12, i;
      if (s.prints) {
        ["#E53B2E", "#2F6FDE", "#3FA64B", "#F7C52B"].forEach(function (hex, n) {
          ctx.save(); ctx.translate(cx - 24 + n * 16, cy + (n % 2 ? 5 : -5)); ctx.rotate(n % 2 ? 0.3 : -0.3);
          oval(0, -3, 5, 7, hex, 1.5); oval(0, 7, 3.5, 3, hex, 1.5); ctx.restore();
        });
      } else {
        ctx.fillStyle = "#8A5A33"; ctx.beginPath();
        for (i = 0; i <= 12; i++) { var a = i / 12 * Math.PI * 2, r = 0.8 + 0.3 * rnd(s.seed + (i % 12)); ctx.lineTo(cx + Math.cos(a) * 24 * r, cy + Math.sin(a) * 11 * r); }
        ctx.closePath(); ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = CHOC; ctx.stroke();
        ctx.fillStyle = "rgba(255,255,255,0.35)"; ctx.beginPath(); ctx.ellipse(cx - 6, cy - 3, 7, 2.5, -0.3, 0, Math.PI * 2); ctx.fill();
      }
    });
  }
  function drawTickets(now) {
    ctx.fillStyle = "#6B4A2E"; ctx.fillRect(0, 0, W, 74);
    var list = custs.slice().sort(function (a, b) { return a.born - b.born; }), i;
    for (i = 0; i < 4; i++) {
      var x = 6 + i * 146, g = list[i];
      if (!g) { ctx.fillStyle = "rgba(255,243,214,0.12)"; box(x, 6, 140, 62, 8, "rgba(255,243,214,0.12)", 0); continue; }
      var part = cfg.relaxed ? 1 : clamp(g.patience / g.patienceMax, 0, 1), hurry = g.state === "wait" && part < 0.25 && Math.floor(now / 250) % 2;
      box(x, 6, 140, 62, 8, g.state === "eat" ? "#DDF2D8" : hurry ? "#FDE3DF" : "#FFF6E1", 2.5);
      ctx.fillStyle = "#2B4E9B"; ctx.beginPath(); ctx.arc(x + 15, 20, 11, 0, Math.PI * 2); ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = CHOC; ctx.stroke();
      label(String(g.table.n), x + 15, 21, 13, "#FFFFFF", true);
      if (ready(g.who.img)) { var h = 34, w = h * g.who.img.naturalWidth / g.who.img.naturalHeight; ctx.drawImage(g.who.img, x + 15 - w / 2 + 2, 30, w, h); }
      if (g.state === "think") label("überlegt …", x + 86, 30, 12, CHOC);
      else g.order.forEach(function (it, n) {
        var ix = x + 50 + n * 30;
        ctx.globalAlpha = it.done ? 0.35 : 1; drawIcon(MEAL_ICON[it.id], ix, 28, 26); ctx.globalAlpha = 1;
        if (it.done) { ctx.strokeStyle = "#2E8B4F"; ctx.lineWidth = 3.5; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(ix - 7, 28); ctx.lineTo(ix - 2, 34); ctx.lineTo(ix + 8, 21); ctx.stroke(); }
      });
      if (g.state === "eat") label("isst gerade", x + 86, 56, 11, "#2E7D4F");
      else if (!cfg.relaxed) {
        box(x + 36, 51, 98, 10, 5, "#FFFFFF", 1.6);
        ctx.fillStyle = part > 0.5 ? "#3FA64B" : part > 0.25 ? "#F2B632" : "#E5392B";
        box(x + 38, 53, Math.max(4, 94 * part), 6, 3, ctx.fillStyle, 0);
      }
    }
    // the board at the right: time, points, reputation, series, focus
    box(592, 6, 202, 62, 8, "#FFF6E1", 2.5);
    var left = cfg.time && !cfg.endless && !cfg.relaxed ? Math.max(0, Math.ceil(cfg.time - T)) : Math.floor(T);
    label(Math.floor(left / 60) + ":" + ("0" + (left % 60)).slice(-2), 600, 21, 17, cfg.time && left <= 20 && !cfg.endless && !cfg.relaxed ? "#C8392D" : CHOC, true, "left");
    label(cfg.endless ? "Ansturm " + wave : cfg.relaxed ? "ohne Uhr" : "", 652, 21, 10.5, "#6A4435", false, "left");
    label(money(stat.score), 786, 21, 17, CHOC, true, "right");
    for (i = 0; i < 5; i++) {
      var fill = clamp(stat.rep - i, 0, 1);
      ctx.fillStyle = "#E8DCC3"; star(608 + i * 19, 44, 8.5);
      if (fill > 0) { ctx.save(); ctx.beginPath(); ctx.rect(608 + i * 19 - 9, 34, 18 * fill, 20); ctx.clip(); ctx.fillStyle = "#F2B632"; star(608 + i * 19, 44, 8.5); ctx.restore(); }
    }
    if (stat.combo > 1) label("Serie ×" + stat.combo, 786, 44, 12, "#C8392D", true, "right");
    box(600, 57, 186, 7, 3.5, "#FFFFFF", 1.4);
    var fo = focusOn() ? (stat.focusUntil - T) / FOCUS_TIME : stat.focus;
    if (fo > 0) box(601.5, 58.5, Math.max(3, 183 * fo), 4, 2, focusOn() || stat.focus >= 1 ? "#FFC400" : "#E3B341", 0);
  }
  function drawOverlays(now) {
    var st = nearSt, o, lines = [], y, w, i;
    if (st && phase === "play" && !lock) {
      ctx.lineWidth = 4; ctx.strokeStyle = "#FFE14A"; ctx.lineJoin = "round";
      if (st.kind === "slot") ctx.strokeRect(st.x + 22, 249, st.w - 44, 42);
      else if (st.kind === "table") ctx.strokeRect(st.cx - 46, 456, 92, 36);
      else if (st.y < FLOOR) ctx.strokeRect(st.x + 1, 80, st.w - 2, FLOOR - 78);
      else ctx.strokeRect(st.x - 2, st.y - 2, st.w + 4, st.h + 4);
      o = options(st);
      if (o.e) lines.push("Leertaste – " + o.e.text);
      if (o.f) lines.push("F – " + o.f.text);
      if (lines.length) {
        ctx.font = "700 13px Andika, Verdana, sans-serif";
        w = 0; lines.forEach(function (l) { w = Math.max(w, ctx.measureText(l).width); });
        w += 22;
        var px = clamp(P.x, w / 2 + 4, W - w / 2 - 4);
        y = P.y - 122 - (carry ? 30 : 0) - lines.length * 20;
        if (y < FLOOR + 4) y = P.y + 16;
        box(px - w / 2, y, w, lines.length * 20 + 8, 10, "#3A1D12", 0);
        for (i = 0; i < lines.length; i++) label(lines[i], px, y + 14 + i * 20, 13, i === 0 && o.e ? "#FFE14A" : "#9FE3DA");
      }
    }
    if (cfg.hints && hint && phase === "play") {                 // the tips of the first shift
      var hs = hint.st, hx = hs.x + hs.w / 2, hy = (hs.kind === "table" ? 330 : hs.y < FLOOR ? 58 : hs.y - 26) + Math.sin(now / 160) * 5;
      ctx.fillStyle = "#FFE14A"; ctx.beginPath(); ctx.moveTo(hx - 13, hy); ctx.lineTo(hx + 13, hy); ctx.lineTo(hx, hy + 18); ctx.closePath(); ctx.fill();
      ctx.lineWidth = 3; ctx.strokeStyle = CHOC; ctx.lineJoin = "round"; ctx.stroke();
      ctx.font = "700 14px Andika, Verdana, sans-serif";
      w = Math.min(W - 16, ctx.measureText("Tipp: " + hint.text).width + 28);
      box(400 - w / 2, 566, w, 28, 12, "#FFE14A", 2.5);
      label("Tipp: " + hint.text, 400, 580, 14, CHOC);
    }
    if (fullOn && said && now - saidAt < 4500 && phase === "play") {     // full screen: the message line is not visible, so show it here
      ctx.font = "700 13px Andika, Verdana, sans-serif";
      var words = said.split(" "), rows = [""], maxW = 400;
      words.forEach(function (wd) { var t = rows[rows.length - 1]; if (t && ctx.measureText(t + " " + wd).width > maxW) rows.push(wd); else rows[rows.length - 1] = t ? t + " " + wd : wd; });
      w = 0; rows.forEach(function (l) { w = Math.max(w, ctx.measureText(l).width); }); w += 24;
      y = (cfg.hints && hint ? 556 : 590) - rows.length * 18 - 8;
      ctx.globalAlpha = Math.min(1, (4500 - (now - saidAt)) / 500);
      box(400 - w / 2, y, w, rows.length * 18 + 8, 10, "#FFF6E1", 2);
      for (i = 0; i < rows.length; i++) label(rows[i], 400, y + 13 + i * 18, 13, CHOC);
      ctx.globalAlpha = 1;
    }
    floats.forEach(function (f) {
      var p = (T - f.t0) / 1.4;
      ctx.globalAlpha = 1 - p * p;
      ctx.font = "400 17px 'Bagel Fat One', sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.lineWidth = 4; ctx.strokeStyle = "#FFFFFF"; ctx.lineJoin = "round"; ctx.strokeText(f.text, clamp(f.x, 50, W - 50), f.y - p * 26);
      ctx.fillStyle = f.good ? "#2E7D4F" : "#C8392D"; ctx.fillText(f.text, clamp(f.x, 50, W - 50), f.y - p * 26);
      ctx.globalAlpha = 1;
    });
    if (focusOn()) { ctx.strokeStyle = "rgba(255,196,0,0.7)"; ctx.lineWidth = 10; ctx.strokeRect(5, 79, W - 10, H - 84); }
  }
  function draw(now) {
    var things = [], i;
    drawRoom();
    drawTop(now);
    drawSide();
    drawSpills();
    things.push({ y: 306, run: drawIsland });
    tables.forEach(function (t) { things.push({ y: 500, run: function () { drawTable(t, now); } }); });
    things.push({ y: P.y, run: function () { drawPlayer(now); } });
    things.sort(function (a, b) { return a.y - b.y; });
    for (i = 0; i < things.length; i++) things[i].run();
    drawBubbles(now);
    drawTickets(now);
    drawOverlays(now);
  }

  function tick() {
    window.requestAnimationFrame(tick);          // first of all, so nothing below can ever stop the game
    var now = performance.now();
    var dt = Math.min(0.05, (now - lastNow) / 1000 || 0);
    lastNow = now;
    if (phase === "play") {
      for (var n = 0; n < TEMPO && phase === "play"; n++) { try { update(dt); } catch (err) { if (window.console) window.console.error(err); } }
      try { music(stat ? custs.length / Math.max(1, tables.length) : 0); } catch (err2) {}
    }
    ctx.setTransform(SCALE, 0, 0, SCALE, 0, 0);
    ctx.clearRect(0, 0, W, H);
    if (stat) { try { draw(now); } catch (err3) { if (window.console) window.console.error(err3); } }
    else { drawRoom(); }
  }

  /* ---------- controls ---------- */
  var MOVE = { ArrowUp: "up", ArrowDown: "down", ArrowLeft: "left", ArrowRight: "right" };
  function isSpace(event) { return event.key === " " || event.key === "Spacebar" || event.code === "Space"; }
  document.addEventListener("keydown", function (event) {
    var k = String(event.key).toLowerCase(), dir = MOVE[event.key];
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    if (recipesPaused && k === "r") { event.preventDefault(); if (!event.repeat) closeRecipes(); return; }
    if (phase !== "play") { menuKey(event); return; }             // menus: arrows choose, space bar presses
    if (dir) { event.preventDefault(); keys[dir] = true; return; }
    if (isSpace(event)) { event.preventDefault(); if (!event.repeat) press("e", nearSt); return; }
    if (event.repeat) return;
    if (k === "f") { event.preventDefault(); press("f", nearSt); }
    else if (k === "q") useFocus();
    else if (k === "r") openRecipes();
  });
  document.addEventListener("keyup", function (event) {
    var dir = MOVE[event.key];
    if (dir) keys[dir] = false;
    if (isSpace(event)) event.preventDefault();       // so a focused button is not pressed twice
  });
  window.addEventListener("blur", function () { keys = {}; });
  document.addEventListener("visibilitychange", function () { if (document.hidden && phase === "play" && !AUTO) pause(); });

  /* A tap or click: walk to that station and use it, or just walk to that spot on the floor. */
  canvas.addEventListener("pointerdown", function (event) {
    if (phase !== "play" || lock) return;
    event.preventDefault();
    var r = canvas.getBoundingClientRect(), x = (event.clientX - r.left) / r.width * W, y = (event.clientY - r.top) / r.height * H, i, st = null, d, bd = 14;
    for (i = 0; i < spills.length; i++) if (rectDist(x, y, spills[i]) < 12) st = spills[i];
    if (!st) for (i = 0; i < ST.length; i++) {
      var rect = ST[i].y < FLOOR ? { x: ST[i].x, y: 78, w: ST[i].w, h: FLOOR - 72 } : ST[i];
      d = rectDist(x, y, rect); if (d < bd) { bd = d; st = ST[i]; }
    }
    if (st) {
      var go = function () { var o = options(st); press(o.e ? "e" : o.f ? "f" : "e", st); };
      if (rectDist(P.x, P.y, st) <= 30) go(); else walkTo(st, go);
    } else if (y > FLOOR) { var path = findPath([{ x: x, y: y }]); if (path) { P.path = path; P.then = null; } }
  });
  var recipesPaused = false;
  function openRecipes() { if (phase !== "play") return; fillRecipes(); phase = "pause"; recipesPaused = true; keys = {}; $("rezepte").hidden = false; syncTouch(); $("rezepte-zu").focus({ preventScroll: true }); }
  function closeRecipes() { $("rezepte").hidden = true; if (recipesPaused) { recipesPaused = false; phase = "play"; syncTouch(); canvas.focus({ preventScroll: true }); } }

  function firstOpen() {
    for (var i = 0; i < 5; i++) if (!(save.stars[LEVELS[i].key] >= 2)) return LEVELS[i];
    return LEVELS[4];
  }
  function quit() { phase = "menu"; stat = null; keys = {}; syncButtons(); }
  document.addEventListener("click", function (event) {
    var t = event.target.closest ? event.target.closest("button, a") : null, n;
    if (!t) return;
    if (t.getAttribute("data-zeige")) {
      n = t.getAttribute("data-zeige");
      if (n === "level") fillLevels();
      if (n === "schleifen") fillRibbons();
      show(n); return;
    }
    if (t.getAttribute("data-level")) { startShift(LEVELS[Number(t.getAttribute("data-level"))]); return; }
    if (t.id === "spielen") { startShift(firstOpen()); return; }
    if (t.id === "pause-glas") { pause(); return; }
    if (t.id === "pause-knopf") { if (recipesPaused) closeRecipes(); else if (phase === "play") pause(); else resume(); return; }
    if (t.id === "weiter") { resume(); return; }
    if (t.id === "feierabend") { finish(); return; }
    if (t.id === "neu" || t.id === "erg-nochmal") { startShift(cfg); return; }
    if (t.id === "aufhoeren" || t.id === "erg-level") { quit(); fillLevels(); show("level"); return; }
    if (t.id === "erg-weiter") { n = nextLevel(); if (n) startShift(n); return; }
    if (t.id === "rezepte-knopf") { if (recipesPaused) closeRecipes(); else openRecipes(); return; }
    if (t.id === "rezepte-zu") { closeRecipes(); return; }
    if (t.id === "fokus-knopf") { useFocus(); canvas.focus({ preventScroll: true }); return; }
    if (t.id === "ton-knopf") {
      save.mute = !save.mute; store();
      try { if (master) master.gain.value = save.mute ? 0 : 0.5; } catch (err) {}
      syncButtons(); if (phase === "play") canvas.focus({ preventScroll: true });
      return;
    }
  });

  /* ---------- go ---------- */
  if (query("probe") === "1") window.__gs = function () {       // for automatic checks only
    return { x: P ? Math.round(P.x) : 0, y: P ? Math.round(P.y) : 0, carry: carry ? carry.t + (carry.drink ? ":" + carry.drink : "") : null, phase: phase,
      score: stat ? stat.score : 0, items: stat ? stat.items : 0, plates: S.plates ? S.plates.n : -1, cups: stock ? stock.cups : -1, full: fullOn, coffee: S.coffee ? S.coffee.state : "" };
  };
  syncButtons();
  try { $("spielen").focus({ preventScroll: true }); } catch (err) {}      // arrows and space bar work straight away
  window.requestAnimationFrame(tick);
  var wantLevel = query("level");
  if (wantLevel) {
    var chosen = LEVELS.filter(function (l) { return l.key === wantLevel; })[0];
    if (chosen) {
      if (WISH_TIME >= 10 && chosen.time) { chosen = Object.create(chosen); chosen.time = WISH_TIME; }
      startShift(chosen);
    }
  }
})();
