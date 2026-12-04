/* =====================================================================
   DARLINGS – mini game «Gold Standard – The Golden Café»

   Gold Standard runs his café: he walks through the rooms, carries one
   thing at a time and works at the stations. Machines keep running while
   he does something else. Over 8 chapters the café grows (bakery,
   terrace, kitchen, store room, jazz club, catering, festival), he bakes
   the real DARLINGS cookies, prepares before opening, buys upgrades with
   café coins and learns that his friends can help.

   The story, rooms, recipes and upgrades are in js/spiel-golden-standard-daten.js,
   the pictures in js/spiel-golden-standard-bild.js, the menus in
   js/spiel-golden-standard-menue.js. This file plays one shift.

   For trying things out (add to the address):
     ?level=3      start a shift straight away (1 … 5, 1-6, 2-1 … 8-6, b1 … b6, z1 … z3, endlos, frei)
     ?alle=1       everything is open (all chapters, team members and modes)
     ?team=biscoff-break,choc-noir   helpers for a shift started with ?level
     ?auto=1       a built-in helper plays the shift by itself (opens the café, too)
     ?zeit=40      the shift lasts 40 seconds        ?tempo=3  the game runs 3 times as fast (1 … 8)
     ?tasten=1     glass touch buttons on a computer ?probe=1  window.__gs() reports the state
     ?muenzen=2000 start with café coins (only with ?alle=1)
   ===================================================================== */
(function () {
  "use strict";
  var GOLD = window.GOLD, D = GOLD.D, B = GOLD.B;

  function query(name) { return (new RegExp("[?&]" + name + "=([^&#]*)").exec(window.location.search) || [])[1]; }
  var AUTO = query("auto") === "1";
  var TEMPO = Math.max(1, Math.min(8, Number(query("tempo")) || 1));
  var WISH_TIME = Number(query("zeit")) || 0;
  var ALLE = query("alle") === "1";
  /* ?mini=1: the simple mini game «Alles im Griff!» from the cookie card on the homepage.
     One classic shift; the café's own save stays untouched (only a best score is kept). */
  var MINI = query("mini") === "1";
  var MINI_KEY = "darlings-mini-gs-v1";

  var DISHES = D.DISHES, SORT = {};
  D.SORTS.forEach(function (s) { SORT[s.id] = s; });
  var INGS = {
    broetchen: { name: "Brötchen", chop: false },
    kaese:     { name: "Käse",     chop: false },
    tomate:    { name: "Tomate",   chop: true },
    salat:     { name: "Salat",    chop: true },
    zwiebel:   { name: "Zwiebel",  chop: true },
    ei:        { name: "Ei",       chop: false }
  };
  /* what comes out of the jars on the shelf */
  var JARS = {};
  var JARTAG = { gs: "Gold", bb: "Biscoff", cn: "Noir", dv: "Vinci", sh: "Sweet", cc: "Churro" };
  D.SORTS.forEach(function (s) { JARS[s.id] = { name: "Zutaten «" + s.name + "»", kurz: s.kurz, tag: JARTAG[s.id], pic: s.glas, mix: true, keks: true }; });
  JARS.pancake = { name: "Pancake-Teig", kurz: "Pancakes", tag: "Teig", pic: "glas-mehl", mix: true, pan: true };
  JARS.croissant = { name: "Croissant-Blech", kurz: "Croissants", tag: "Croiss.", pic: "glas-butter", oven: true };
  var CAST = [
    { id: "biscoff-break", name: "Biscoff Break", likes: ["kaffee", "kuchen", "keks-bb", "cappuccino"], hello: "Kaffee und Kuchen, bitte!", sort: "bb" },
    { id: "charming-churro", name: "Charming Churro", likes: ["kuchen", "salat", "saft", "keks-cc", "kakao"], hello: "Bitte schön angerichtet!", sort: "cc" },
    { id: "the-sweetheart", name: "Sweetheart", likes: ["keks-sh", "kakao"], hello: "Nur keine Eile!", sort: "sh" },
    { id: "dough-vinci", name: "Dough Vinci", likes: ["burger", "suppe", "keks-dv", "pancakes"], hello: "Ein Teller ist auch eine Leinwand!", sort: "dv" },
    { id: "choc-noir", name: "Choc Noir", likes: ["keks-cn", "kaffee"], hello: "Ich behalte das im Auge.", sort: "cn" }
  ];
  var WHO = {};
  CAST.forEach(function (c) { WHO[c.id] = c; });

  /* ---------- basics ---------- */
  var W = 800, H = 600, FLOOR = 236, TOP = FLOOR - 70, ISL_Y = 306, ISL_H = 56, TAB_Y = 444;
  var DOOR = [372, 462], DOOR2 = [246, 300];
  function $(id) { return document.getElementById(id); }
  var canvas = $("wand"), ctx = canvas.getContext("2d"), SCALE = canvas.width / W;
  var CHOC = "#3A1D12";
  function rand(n) { return Math.floor(Math.random() * n); }
  function pickOne(list) { return list[rand(list.length)]; }
  function between(a, b) { return a + Math.random() * (b - a); }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function rnd(seed) { var v = Math.sin(seed * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); }
  function say(text) { $("meldung").textContent = text; said = text; saidAt = performance.now(); }
  var said = "", saidAt = 0;
  function picture(src) { var p = new Image(); p.src = src; return p; }
  var ready = B.ready;

  var front = picture("../images/golden-standard.webp");
  /* Gold Standard in his apron and headband: walking (front, side, back) and working
     (cutting, cooking, washing up, wiping). One picture each; the walk is a bob.
     hoch = how tall the figure stands compared with the walking picture. */
  var GSP = { vorn: 1, seite: 0.98, hinten: 1, schneiden: 1, kochen: 1, spuelen: 1, putzen: 0.93 };
  var gsPic = {};
  Object.keys(GSP).forEach(function (n) { gsPic[n] = picture("../images/spiel/gs/gs-" + (/^(vorn|seite|hinten)$/.test(n) ? "gehen-" + n : n) + ".webp"); });
  CAST.forEach(function (c) { c.img = picture("../images/" + c.id + ".webp"); c.seat = picture("../images/spiel/gs/gast-" + c.id + ".webp"); });
  var WALK = {};                               // the five helpers walking (all face right)
  ["biscoff-break", "dough-vinci", "choc-noir", "charming-churro", "the-sweetheart"].forEach(function (id) { WALK[id] = picture("../images/spiel/gs/geht-" + id + ".webp"); });
  var CHURRO = {};
  ["schritt-a", "schritt-b", "wirbel", "kusshand", "offen", "knicks"].forEach(function (n) { CHURRO[n] = picture("../images/spiel/cc/churro-" + n + ".webp"); });
  var biscoffDance = picture("../images/spiel/cc/biscoff-tanzt.webp");

  /* ---------- what is saved in this browser ---------- */
  var KEY = "darlings-gold-standard";
  var save = { best: {}, stars: {}, ribbons: {}, meals: 0, mute: false, coins: 0, earned: 0, upg: {}, upgOff: {}, deko: {}, dekoPos: {}, layout: {}, team: {}, cnt: {}, done: {}, traum: null };
  try {
    var raw = JSON.parse(window.localStorage.getItem(KEY) || "null");
    if (MINI) { if (raw && typeof raw.mute === "boolean") save.mute = raw.mute; }   // the mini game only borrows the sound setting
    else if (raw && typeof raw === "object") Object.keys(save).forEach(function (k) { if (raw[k] !== undefined && raw[k] !== null && typeof raw[k] === typeof save[k]) save[k] = raw[k]; });
  } catch (err) {}
  if (ALLE && Number(query("muenzen")) > 0) save.coins = Number(query("muenzen"));
  function store() { if (MINI) return; try { window.localStorage.setItem(KEY, JSON.stringify(save)); } catch (err) {} }
  /* the mini game's best score, in its own small save; true when this score is a new best */
  function miniBest(score) {
    var best = 0;
    try { best = Number(JSON.parse(window.localStorage.getItem(MINI_KEY) || "{}").best) || 0; } catch (err) {}
    if (score > best) { try { window.localStorage.setItem(MINI_KEY, JSON.stringify({ best: score })); } catch (err) {} return true; }
    return false;
  }
  function up(id) { return !!save.upg[id] && !save.upgOff[id]; }
  function cnt(k, n) { save.cnt[k] = (save.cnt[k] || 0) + (n === undefined ? 1 : n); }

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
    kaffee: [[1318, 0, 0.12], [1760, 0.1, 0.22]],
    topf:   [[880, 0, 0.1], [880, 0.16, 0.1], [880, 0.32, 0.18]],
    ofen:   [[988, 0, 0.12], [1319, 0.14, 0.12], [988, 0.28, 0.2]],
    spueler: [[659, 0, 0.14], [784, 0.12, 0.14], [1047, 0.24, 0.3]],
    gast:   [[784, 0, 0.12], [988, 0.12, 0.2]],
    gut:    [[523, 0, 0.1], [659, 0.08, 0.1], [784, 0.16, 0.1], [1047, 0.24, 0.3]],
    nein:   [[220, 0, 0.2], [196, 0.12, 0.28]],
    tick:   [[660, 0, 0.06]],
    hack:   [[180, 0, 0.05]],
    fokus:  [[523, 0, 0.12], [784, 0.08, 0.12], [1047, 0.16, 0.12], [1568, 0.24, 0.4]],
    rauch:  [[150, 0, 0.3], [120, 0.15, 0.4]],
    glocke: [[1568, 0, 0.3], [1976, 0.02, 0.5]],
    show:   [[523, 0, 0.12], [659, 0.12, 0.12], [784, 0.24, 0.12], [1047, 0.36, 0.12], [784, 0.48, 0.12], [1047, 0.6, 0.3]]
  };
  function sfx(name) {
    try {
      if (!ac || ac.state !== "running" || save.mute || !SOUNDS[name]) return;
      var t = ac.currentTime + 0.01;
      SOUNDS[name].forEach(function (n) { tone(n[0], t + n[1], n[2], name === "nein" || name === "rauch" ? "sawtooth" : "triangle", name === "hack" ? 0.25 : 0.16); });
    } catch (err) {}
  }
  var CHORDS = [[261.6, 329.6, 392], [220, 261.6, 329.6], [174.6, 220, 261.6], [196, 246.9, 293.7]];
  var JAZZ = [[220, 261.6, 329.6, 392], [293.7, 349.2, 440, 523.3], [196, 246.9, 293.7, 349.2], [261.6, 329.6, 392, 493.9]];
  var MELODY = [0, 2, 1, 2, 0, 1, 2, 1, 2, 0, 1, 0, 2, 1, 0, -1];
  function music(busy) {
    if (!ac || ac.state !== "running" || save.mute || (phase !== "play" && phase !== "prep")) return;
    var jazz = !!(cfg && (cfg.tpl === "jazz" || cfg.licht === "nacht"));
    var beat = 60 / ((jazz ? 92 : 100) + 22 * clamp(busy, 0, 1)) / 2;
    if (!(musicNext > ac.currentTime - 0.5)) musicNext = ac.currentTime + 0.05;
    while (musicNext < ac.currentTime + 0.15) {
      var chord = (jazz ? JAZZ : CHORDS)[Math.floor(musicStep / 8) % 4], k = musicStep % 8, m = MELODY[musicStep % 16];
      var swing = jazz && k % 2 === 1 ? beat * 0.3 : 0;
      if (k === 0 || k === 4) tone(chord[0] / 2, musicNext, beat * 1.8, "triangle", 0.11);
      if (k === 3 || k === 6) tone(chord[1] / 2, musicNext + swing, beat * 0.9, "triangle", 0.07);
      if (m >= 0) tone(chord[m] * 2, musicNext + swing, beat * 0.9, "sine", phase === "prep" ? 0.035 : 0.055);
      if (k % 2 === 1) tone(chord[2], musicNext + swing, beat * 0.5, "triangle", 0.03);
      musicNext += beat; musicStep++;
    }
  }

  /* ---------- little pictures of food and dishes ---------- */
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
    pastaX: function () { oval(0, 2, 11, 7, "#F2D27A"); ctx.strokeStyle = "#C99A3A"; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(-3, 2, 4, 0, Math.PI * 1.5); ctx.arc(4, 1, 3.5, Math.PI, Math.PI * 2.6); ctx.stroke(); },
    cookie: function () { oval(0, 1, 10, 9.5, "#DFA043"); ctx.fillStyle = "#6B3A1E"; [[-4, -2], [3, -4], [4, 3], [-2, 5], [0, 0]].forEach(function (c) { ctx.beginPath(); ctx.arc(c[0], c[1], 1.7, 0, Math.PI * 2); ctx.fill(); }); },
    cup: function () {
      ctx.lineWidth = 2.2; ctx.strokeStyle = CHOC; ctx.beginPath(); ctx.arc(11, 1, 5, -1.2, 1.2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-10, -7); ctx.lineTo(10, -7); ctx.lineTo(7, 9); ctx.lineTo(-7, 9); ctx.closePath(); ctx.fillStyle = "#FFFFFF"; ctx.fill(); ctx.stroke();
    },
    espresso: function () { ICONS.cup(); oval(0, -6, 9, 2.6, "#5A3219", 1.6); },
    burnt: function () { oval(0, 3, 11, 7, "#2A2422"); ctx.strokeStyle = "rgba(90,90,90,0.9)"; ctx.lineWidth = 2.5; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(-4, -5); ctx.quadraticCurveTo(-8, -10, -3, -15); ctx.moveTo(4, -5); ctx.quadraticCurveTo(8, -10, 3, -15); ctx.stroke(); },
    dirtyPlate: function () { ICONS.plate(); ctx.fillStyle = "#B9884A"; [[-4, 1, 3], [4, 3, 2.4], [1, -1, 1.6]].forEach(function (d) { ctx.beginPath(); ctx.arc(d[0], d[1], d[2], 0, Math.PI * 2); ctx.fill(); }); },
    dirtyCup: function () { ICONS.cup(); ctx.fillStyle = "#8A5A33"; ctx.beginPath(); ctx.moveTo(-4, -6); ctx.lineTo(-2, 4); ctx.lineTo(-5, 4); ctx.closePath(); ctx.fill(); },
    sandwich: function () { ICONS.plate(); ctx.save(); ctx.translate(0, -3); box(-10, 0, 20, 5, 2, "#E2A85A", 1.8); box(-10, -3, 20, 3, 1, "#E53B2E", 1.4); box(-10, -6, 20, 3, 1, "#F7C52B", 1.4); box(-10, -11, 20, 5, 2.5, "#E2A85A", 1.8); ctx.restore(); },
    salatM: function () { ICONS.plate(); oval(0, -2, 10, 6, "#5DBB54", 1.8); oval(-3, -3, 3, 2.4, "#E53B2E", 1.3); oval(4, -1, 3, 2.4, "#E53B2E", 1.3); },
    pastaM: function () { ICONS.plate(); oval(0, -2, 10, 6, "#F2D27A", 1.8); oval(0, -4, 5, 3, "#E53B2E", 1.3); },
    cookieM: function () { ICONS.plate(); ctx.save(); ctx.translate(0, -2); ctx.scale(0.8, 0.8); ICONS.cookie(); ctx.restore(); },
    egg: function () { oval(0, 1, 9, 11, "#FFF6E6"); },
    eggX: function () { oval(0, 1, 12, 9, "#FFFFFF", 1.6); oval(0, 0, 4.5, 4, "#FFC21A", 1.4); },
    pancakeX: function () { oval(0, 3, 12, 5, "#E8B05A", 1.6); oval(0, -1, 12, 5, "#EDBB66", 1.6); ctx.fillStyle = "#B8651E"; ctx.fillRect(-3, -4, 6, 3); }
  };
  ICONS.zwiebel = function () { oval(0, 2, 10, 9, "#C98AC0"); ctx.strokeStyle = "#8A4B86"; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(0, -7); ctx.quadraticCurveTo(-6, 2, 0, 11); ctx.moveTo(0, -7); ctx.quadraticCurveTo(6, 2, 0, 11); ctx.stroke(); };
  ICONS.zwiebelX = function () { [[-5, 2], [5, 0]].forEach(function (p) { oval(p[0], p[1], 7, 5, "#E7C3E2", 1.6); oval(p[0], p[1], 3.5, 2.4, "#FFFFFF", 1.2); }); };
  /* the painted pictures (images/spiel/gs/dinge); the simple drawings above stand in until they have arrived */
  var PAINTED = { kuchenM: "kuchen", kuchen: "kuchen", kaffee: "kaffee", saft: "saft", burger: "burger", salatM: "salat", suppeM: "suppe", suppe: "suppe",
    broetchen: "broetchen", kaese: "kaesescheibe", salat: "salatblatt", tomateX: "tomate", zwiebelX: "zwiebel", dirtyPlate: "teller-schmutzig", stack: "teller-sauber",
    cappuccino: "d-cappuccino", kakao: "d-kakao", "kakao~zimt": "d-kakao-zimt", limonade: "d-limonade", pancakes: "d-pancakes", fruehstueck: "d-fruehstueck", croissant: "d-croissant",
    croissantX: "d-croissant", pancakeX: "d-pancakes", ei: "ei", box: "d-box", teig: "d-teig-hell", teigS: "d-teig-schoko", teigD: "d-teig-dunkel", roh: "d-blech-roh", blech: "d-blech", tablett: "d-tablett", kiste: "d-kiste", togo: "d-togo" };
  var SIMPLE = { kuchenM: "cookieM", kuchen: "cookie", kaffee: "espresso", saft: "cup", burger: "sandwich", suppeM: "pastaM", suppe: "pastaX", broetchen: "brot", stack: "plate",
    cappuccino: "espresso", kakao: "espresso", "kakao~zimt": "espresso", limonade: "cup", pancakes: "cookieM", fruehstueck: "cookieM", croissant: "cookie", croissantX: "cookie", pancakeX: "pancakeX", ei: "egg", spiegeleiX: "eggX" };
  function ding(name) { return B.pic(name); }
  var MEAL_ICON = { kuchen: "kuchenM", kaffee: "kaffee", saft: "saft", burger: "burger", salat: "salatM", suppe: "suppeM", cappuccino: "cappuccino", kakao: "kakao",
    limonade: "limonade", pancakes: "pancakes", fruehstueck: "fruehstueck", croissant: "croissant" };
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
  function star(x, y, r) {
    ctx.beginPath();
    for (var i = 0; i < 10; i++) { var a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r; ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
    ctx.closePath(); ctx.fill(); ctx.lineWidth = Math.max(1, r * 0.16); ctx.strokeStyle = CHOC; ctx.lineJoin = "round"; ctx.stroke();
  }
  /* A small sign on an order: ✦ = decorated (pink), cinnamon star = with cinnamon (brown). */
  function variantBadge(v, x, y, s) {
    if (v === "deko") { ctx.fillStyle = "#FF6FAE"; star(x, y, s); ctx.fillStyle = "#FFFFFF"; ctx.beginPath(); ctx.arc(x, y, s * 0.18, 0, Math.PI * 2); ctx.fill(); }
    else if (v === "zimt") { ctx.fillStyle = "#B8651E"; star(x, y, s); ctx.strokeStyle = "#FFF3D6"; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(x, y, s * 0.28, 0, Math.PI * 1.5); ctx.stroke(); }
  }
  /* Everything that can be ordered has a code: "kaffee", "kakao~zimt", "keks-gs~deko", "box:gs,gs,sh". */
  function baseOf(code) { return String(code).split("~")[0]; }
  function varOf(code) { var i = String(code).indexOf("~"); return i < 0 ? "" : code.slice(i + 1); }
  function boxSorts(code) { return code.slice(4).split(",").filter(function (x) { return !!x; }); }
  function codeName(code) {
    if (code.indexOf("box:") === 0) {
      var c = {}; boxSorts(code).forEach(function (s) { c[s] = (c[s] || 0) + 1; });
      return "Box mit " + Object.keys(c).map(function (s) { return c[s] + "× " + SORT[s].kurz; }).join(", ");
    }
    var b = DISHES[baseOf(code)], v = varOf(code);
    return (b ? b.name : code) + (v ? " " + D.VARIANTS[v].name : "");
  }
  function drawCode(code, x, y, size) {
    if (code.indexOf("box:") === 0) {
      var s = boxSorts(code);
      drawIcon("box", x, y + size * 0.08, size * 0.95);
      s.forEach(function (id, i) { B.keks(ctx, id, x - size * 0.3 + (i % 2) * size * 0.6, y - size * 0.32 + Math.floor(i / 2) * size * 0.34, size * 0.4); });
      return;
    }
    var b = baseOf(code), v = varOf(code);
    if (b.indexOf("keks-") === 0) {
      drawIcon("plate", x, y + size * 0.12, size * 0.95);
      B.keks(ctx, b.slice(5), x, y - size * 0.02, size * 0.7, { deko: v === "deko" });
    } else if (b === "kakao" && v === "zimt") drawIcon("kakao~zimt", x, y, size);
    else {
      drawIcon(MEAL_ICON[b] || b, x, y, size);
      if (v === "deko") B.deko(ctx, x, y - size * 0.05, size * 0.8);
    }
    if (v) variantBadge(v, x + size * 0.42, y - size * 0.36, size * 0.2);
  }
  function ingIcon(key) {
    if (key.indexOf("keks-") === 0) return key;
    if (key === "spiegelei") return "spiegeleiX";
    if (key === "pancake") return "pancakeX";
    if (key === "croissant") return "croissantX";
    return INGS[key] && INGS[key].chop ? key + "X" : key;
  }
  function drawKey(key, x, y, size) {
    if (key.indexOf("keks-") === 0) B.keks(ctx, key.slice(5), x, y, size);
    else drawIcon(ingIcon(key), x, y, size);
  }
  function jarIcon(id, x, y, size) {
    if (!B.centre(ctx, ding(JARS[id].pic), x, y, size)) drawIcon("cookie", x, y, size * 0.8);
    if (id === "dv") { ctx.fillStyle = "#2B2220"; ctx.beginPath(); ctx.arc(x, y + size * 0.1, size * 0.16, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = "#FFFDF6"; ctx.fillRect(x - size * 0.16, y + size * 0.08, size * 0.32, size * 0.05); }
    if (SORT[id]) { ctx.fillStyle = SORT[id].farbe; ctx.beginPath(); ctx.arc(x + size * 0.32, y + size * 0.32, size * 0.13, 0, Math.PI * 2); ctx.fill(); ctx.lineWidth = 1.5; ctx.strokeStyle = CHOC; ctx.stroke(); }
  }
  function teigIcon(id, x, y, size) {
    drawIcon(id === "cn" || id === "dv" ? "teigD" : id === "gs" || id === "cc" ? "teigS" : "teig", x, y, size);
    if (SORT[id]) { ctx.fillStyle = SORT[id].farbe; ctx.beginPath(); ctx.arc(x + size * 0.36, y - size * 0.2, size * 0.13, 0, Math.PI * 2); ctx.fill(); ctx.lineWidth = 1.5; ctx.strokeStyle = CHOC; ctx.stroke(); }
  }
  function trayIcon(id, x, y, size, hot) {
    if (id === "croissant") { drawIcon(hot ? "blech" : "roh", x, y, size); drawIcon("croissant", x, y - 2, size * 0.55); return; }
    drawIcon(hot ? "blech" : "roh", x, y, size);
    if (SORT[id] && hot) for (var i = 0; i < 3; i++) B.keks(ctx, id, x - size * 0.26 + i * size * 0.26, y - size * 0.04, size * 0.26);
    else if (SORT[id]) { ctx.fillStyle = SORT[id].farbe; ctx.beginPath(); ctx.arc(x + size * 0.4, y - size * 0.2, size * 0.12, 0, Math.PI * 2); ctx.fill(); ctx.lineWidth = 1.5; ctx.strokeStyle = CHOC; ctx.stroke(); }
  }
  /* The picture for anything that can be carried or parked. */
  function drawItem(it, x, y, size) {
    var i;
    if (!it) return;
    if (it.t === "ing") drawIcon(it.chopped ? it.id + "X" : it.id, x, y, size);
    else if (it.t === "cup") drawCode(it.drink + (it.zimt ? "~zimt" : ""), x, y, size);
    else if (it.t === "burnt") drawIcon("burnt", x, y, size);
    else if (it.t === "zut") jarIcon(it.id, x, y, size);
    else if (it.t === "teig") teigIcon(it.id, x, y, size);
    else if (it.t === "roh") trayIcon(it.id, x, y, size, false);
    else if (it.t === "blech") { trayIcon(it.id, x, y, size, true); ctx.fillStyle = "rgba(255,255,255,0.8)"; for (i = 0; i < 2; i++) { ctx.beginPath(); ctx.arc(x - 6 + i * 12, y - size * 0.45 - (performance.now() / 300 + i) % 1 * 6, 2.5, 0, Math.PI * 2); ctx.fill(); } }
    else if (it.t === "kiste") drawIcon("kiste", x, y, size);
    else if (it.t === "box") {
      drawIcon("box", x, y + 2, size);
      it.items.forEach(function (s, n) { B.keks(ctx, s, x - size * 0.28 + (n % 2) * size * 0.56, y - size * 0.34 + Math.floor(n / 2) * size * 0.3, size * 0.36); });
    } else if (it.t === "tablett") {
      drawIcon("tablett", x, y + size * 0.2, size * 1.15);
      it.items.forEach(function (s, n) { drawItem(s, x - size * 0.34 + n * size * 0.34, y - size * 0.05, size * 0.5); });
    } else if (it.t === "dirty") {
      if (it.p) drawIcon("dirtyPlate", x - (it.c ? 4 : 0), y + 1, size * (0.8 + 0.07 * Math.min(4, it.p)));
      for (i = 0; i < Math.min(4, it.c); i++) drawIcon("dirtyCup", x + (it.p ? 12 : -6 + i * 8), y - i * 6 - (it.p ? 8 : 0), size * 0.6);
    } else if (it.t === "clean") {
      for (i = 0; i < Math.min(4, it.p); i++) drawIcon("plate", x - 3, y + 4 - i * 5, size * 0.9);
      for (i = 0; i < Math.min(4, it.c); i++) drawIcon("cup", x + 8 + (it.p ? 4 : -8), y - i * 7 - (it.p ? 6 : 0), size * 0.7);
      ctx.fillStyle = "#FFE14A"; star(x + size * 0.45, y - size * 0.45, 5);
    } else if (it.t === "plate") {
      if (it.meal) drawCode(codeOf(it), x, y, size);
      else {
        drawIcon("plate", x, y, size);
        for (i = 0; i < it.items.length; i++) drawKey(it.items[i], x - 6 + i * 7, y - 3 - i * 2, size * 0.55);
      }
    }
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
  var phase = "menu";               // menu | prep | play | pause | done | arrange
  var cfg = D.CHAPTERS[0].shifts[0], opts = {};
  var T = 0, playT = 0, lastNow = 0; // T = game time; playT = time since the café opened
  var ST = [], S = {}, tables = [], custs = [], spills = [], floats = [], areas = [], walls = [];
  var stock = { cups: 0 };
  var chefs = [], ME = null, P = null, carry = null, lock = null;
  var stat = null, TM = {}, BATCH = 6;
  var keys = {}, nearSt = null, nextGuest = 0, cheerUntil = 0, hint = null, warnAt = -99, wave = 1, waveQueue = [];
  var team = [], showState = null, events = [], inspector = null, kunstUntil = -1, menuCodes = [];
  var pausedFrom = "play";

  function addSt(o) { ST.push(o); S[o.id] = o; return o; }
  function onMenu(id) { return cfg.menu.indexOf(id) !== -1; }
  function inTeam(id) { return team.indexOf(id) !== -1; }
  function cookieSorts() { return cfg.menu.filter(function (id) { return id.indexOf("keks-") === 0; }).map(function (id) { return id.slice(5); }); }
  function vitrineOnly(s) { return !!(cfg.vitrine && cfg.vitrine[s] !== undefined); }
  function bakedSorts() { return cookieSorts().filter(function (s) { return !vitrineOnly(s); }); }
  function needsIng(k) { return cfg.menu.some(function (id) { return DISHES[id] && (DISHES[id].needs || []).indexOf(k) !== -1; }); }

  /* ---------- building the café for this shift ---------- */
  var BW = { washer: 96, plates: 58, crate: 46, broetchen: 48, board: 90, stove: 86, pfanne: 78, ei: 44, coffee: 54, kakao: 52, juice: 46, limo: 46, milch: 44, zimt: 40, cake: 100, jar: 44, mixer: 62, form: 86, oven: 88 };
  function groupBack(g, has) {
    var list = [];
    function add(kind, o) { o = o || {}; o.kind = kind; o.w = o.w || BW[kind] || 60; list.push(o); }
    var soup = onMenu("suppe");
    if (g === "spuele") { add("washer", { id: "washer", name: "Geschirrspüler", tag: "Spüle", state: "idle", p: 0, c: 0, cp: 0, cc: 0, t: 0 }); add("plates", { id: "plates", name: "Tellerregal", tag: "Teller", n: cfg.plates + (up("teller") ? 2 : 0) }); }
    else if (g === "zutaten") {
      var tubs = ["salat", "tomate", "zwiebel", "kaese"], anyTub = tubs.some(needsIng) || soup;
      if (anyTub) tubs.forEach(function (k, n) { add("crate", { id: "crate-" + k, ing: k, name: INGS[k].name, tag: INGS[k].name, off: !(needsIng(k) || (k === "tomate" && soup)), tub: n }); });
      if (needsIng("broetchen")) add("crate", { id: "crate-broetchen", ing: "broetchen", name: "Brötchen", tag: "Brot", w: BW.broetchen });
      if (needsIng("tomate") || needsIng("salat") || needsIng("zwiebel")) add("board", { id: "board", name: "Schneidebrett", tag: "Schneiden", item: null });
    } else if (g === "herd") { if (soup) add("stove", { id: "stove", name: "Herd", tag: "Suppe", pot: "empty", t: 0 }); }
    else if (g === "pfanne") {
      if (onMenu("pancakes") || onMenu("fruehstueck")) add("pfanne", { id: "pfanne", name: "Pfanne", tag: "Pfanne", pan: "empty", what: null, t: 0 });
      if (onMenu("fruehstueck")) add("crate", { id: "crate-ei", ing: "ei", name: "Eier", tag: "Eier", w: BW.ei, n: cfg.vorrat && cfg.vorrat.ei !== undefined ? cfg.vorrat.ei : Infinity });
    } else if (g === "getraenke") {
      var zimt = (cfg.zimt || 0) > 0;
      if (onMenu("kaffee") || onMenu("cappuccino")) add("coffee", { id: "coffee", name: "Kaffeemaschine", tag: "Kaffee", state: "empty", t: 0, drink: "kaffee" });
      if (onMenu("cappuccino")) add("milch", { id: "milch", name: "Milchschaum-Düse", tag: "Milch" });
      if (onMenu("kakao")) add("kakao", { id: "kakao", name: "Kakaomaschine", tag: "Kakao", state: "empty", t: 0, drink: "kakao" });
      if (zimt) add("zimt", { id: "zimt", name: "Zimtstreuer", tag: "Zimt" });
      if (onMenu("saft")) add("juice", { id: "juice", name: "Saftspender", tag: "Saft" });
      if (onMenu("limonade")) add("limo", { id: "limo", name: "Limonadenhahn", tag: "Limo" });
    } else if (g === "kuchen") { if (onMenu("kuchen")) add("cake", { id: "cake", name: "Kuchentheke", tag: "Kuchen" }); }
    else if (g === "backen" || g === "vorrat") {
      var jarsHere = g === "vorrat" || !has.vorrat;
      var sorts = bakedSorts(), jars = sorts.slice();
      if (onMenu("pancakes")) jars.push("pancake");
      if (onMenu("croissant")) jars.push("croissant");
      if (jarsHere) jars.forEach(function (j) {
        var n = cfg.vorrat && cfg.vorrat[j] !== undefined ? cfg.vorrat[j] + (up("vorrat") ? 1 : 0) : Infinity;
        add("jar", { id: "jar-" + j, what: j, name: JARS[j].name, tag: JARS[j].tag, n: n, base: n });
      });
      if (g === "backen") {
        if (sorts.length || onMenu("pancakes")) add("mixer", { id: "mixer", name: "Mixer", tag: "Mixer", state: "empty", what: null, t: 0 });
        if (sorts.length) add("form", { id: "form", name: "Formtisch", tag: "Formen", item: null });
        if (sorts.length || onMenu("croissant")) {
          var n2 = cfg.oefen || (up("ofen2") ? 2 : 1);
          for (var i = 0; i < n2; i++) add("oven", { id: "oven" + i, name: n2 > 1 ? "Ofen " + (i + 1) : "Ofen", tag: n2 > 1 ? "Ofen " + (i + 1) : "Ofen", state: "empty", what: null, t: 0 });
        }
      }
    }
    return list;
  }
  function groupIsle(g) {
    var list = [], i;
    function add(kind, o) { o.kind = kind; list.push(o); }
    var boxes = (cfg.box || 0) > 0 || !!cfg.catering;
    if (g === "anrichte") { for (i = 0; i < 3 + (up("flaeche") ? 1 : 0); i++) add("slot", { id: "slot" + i, name: "Anrichte", w: up("flaeche") ? 90 : 104, item: null }); }
    else if (g === "kuehlen") {
      var n = Math.min(6, bakedSorts().length + (onMenu("croissant") ? 1 : 0));
      for (i = 0; i < n; i++) add("pos", { id: "rack" + i, name: "Kühlgitter", w: n > 4 ? 46 : n > 3 ? 48 : 54, sort: null, n: 0, hot: 0 });
      if (n && boxes) add("boxen", { id: "boxen", name: "Boxen", w: 50 });
    } else if (g === "vitrine") {
      if (!cfg.vitrine) return list;
      Object.keys(cfg.vitrine).forEach(function (s, k) { add("pos", { id: "vit" + k, name: "Vitrine", vitrine: true, w: 56, sort: s, n: cfg.vitrine[s], hot: 0 }); });
      if (boxes && !S.boxen) add("boxen", { id: "boxen", name: "Boxen", w: 50 });
    } else if (g === "deko") { if ((cfg.deko || 0) > 0 || (cfg.extra || []).indexOf("kunst") !== -1) add("deko", { id: "deko", name: "Dekotisch", w: 84, item: null }); }
    else if (g === "korb") { if (cfg.catering) add("korb", { id: "korb", name: "Catering-Korb", w: 92, list: cfg.catering.map(function (b) { return { code: "box:" + b.slice().sort().join(","), done: false }; }) }); }
    else if (g === "buehne") { if (inTeam("charming-churro") || (cfg.extra || []).indexOf("auftritt") !== -1) add("buehne", { id: "buehne", name: "Bühne", w: 82 }); }
    return list;
  }
  function buildWorld() {
    var tpl = D.TEMPLATES[cfg.tpl] || D.TEMPLATES.cafe, has = {}, saved = save.layout[cfg.tpl] || {};
    ST = []; S = {}; tables = []; custs = []; spills = []; floats = []; walls = [];
    areas = tpl.areas.map(function (a) { return { room: a.room, x0: a.x0, x1: a.x1, src: a }; });
    tpl.areas.forEach(function (a) { a.back.concat(a.isle).forEach(function (g) { has[g] = true; }); });
    areas.forEach(function (area, ai) {
      var a = area.src, A = area.x1 - area.x0;
      // the back wall
      var back = []; a.back.forEach(function (g) { back = back.concat(groupBack(g, has)); });
      var order = saved["back" + ai];
      if (order && order.length === back.length) {
        var sorted = order.map(function (id) { return back.filter(function (s) { return s.id === id; })[0]; }).filter(Boolean);
        if (sorted.length === back.length) back = sorted;
      }
      var total = 0; back.forEach(function (s) { total += s.w; });
      var k = Math.min(1, (A - 16) / Math.max(1, total)), x = area.x0 + (A - total * k) / 2;
      back.forEach(function (s) { s.w = s.w * k; s.x = x; s.y = TOP; s.h = 70; s.area = ai; s.back = true; x += s.w; addSt(s); });
      // the counters on the floor
      /* walkways: 50 px on every side with a door (and both sides in a café with one room),
         so the back wall can always be reached from the floor in front */
      var leftW = ai > 0 || tpl.areas.length === 1 ? 52 : 16, rightW = ai < tpl.areas.length - 1 || tpl.areas.length === 1 ? 52 : 16, room = A - leftW - rightW;
      /* with more than four sorts the bakery needs every place for cooling racks: the decorating table moves next to the Anrichte */
      var moveDeko = bakedSorts().length > 4 && tpl.areas.some(function (o) { return o.isle.indexOf("kuehlen") !== -1 && o.isle.indexOf("deko") !== -1; });
      var groups = a.isle.filter(function (g) { return !(moveDeko && g === "deko" && a.isle.indexOf("kuehlen") !== -1); });
      if (moveDeko && a.isle.indexOf("anrichte") !== -1 && groups.indexOf("deko") === -1) groups.push("deko");
      var isle = []; groups.forEach(function (g) { if (g !== "theke" && !(g === "buehne" && a.tables)) isle = isle.concat(groupIsle(g)); });
      total = 0; isle.forEach(function (s) { total += s.w; });
      var gap = isle.length > 1 ? Math.max(0, Math.min(14, (room - total) / (isle.length - 1))) : 0;
      k = Math.min(1, room / Math.max(1, total + gap * Math.max(0, isle.length - 1)));
      x = area.x0 + leftW + (room - (total + gap * Math.max(0, isle.length - 1)) * k) / 2;
      var prev = null;
      isle.forEach(function (s) {
        if (prev && prev.kind !== s.kind) x += gap * k;
        s.w = s.w * k; s.x = x; s.y = ISL_Y; s.h = ISL_H; s.area = ai; s.isle = true; x += s.w; prev = s; addSt(s);
      });
      // guest tables and the takeaway counter
      var row = [];
      if (a.isle.indexOf("theke") !== -1 && ((cfg.box || 0) > 0)) row.push({ kind: "theke", id: "theke", name: "Theke", w: 112, cust: null, p: 0, c: 0, stand: true });
      if (a.isle.indexOf("buehne") !== -1 && a.tables) groupIsle("buehne").forEach(function (b) { b.w = 78; row.push(b); });
      var nt = 0;
      if (a.tables) {
        nt = Math.min(a.tables, cfg.tables || a.tables) + (up("tisch") && cfg.story !== false ? 1 : 0);
        nt = Math.max(1, Math.min(nt, Math.floor((A - (row.length ? 120 : 0)) / 104)));
        for (var t = 0; t < nt; t++) row.push({ kind: "table", id: "t" + tables.length + t, w: 88, cust: null, p: 0, c: 0 });
        if (cfg.gruppe) { var big = row[row.length - 1]; big.w = 150; big.big = true; big.reserved = true; }
      }
      if (row.length) {
        /* a walkway (at least 50 px) on the side of the door, so the floor below the tables can be reached;
           a room that is too narrow gets one table less */
        var sp, walkL = ai > 0 ? 50 : 0, walkR = ai < tpl.areas.length - 1 ? 50 : 0;
        for (;;) {
          total = 0; row.forEach(function (s) { total += s.w; });
          sp = (A - total - walkL - walkR) / (row.length + 1);
          var normal = row.filter(function (s) { return s.kind === "table" && !s.big; });
          if (sp >= 16 || normal.length <= 1) break;
          row.splice(row.indexOf(normal[normal.length - 1]), 1);
        }
        if (sp < 12) {                     // still too wide: everything in this row gets a little narrower
          var shrink = (A - walkL - walkR - 12 * (row.length + 1)) / total;
          row.forEach(function (s) { s.w = Math.round(s.w * shrink); });
          sp = 12;
        }
        x = area.x0 + sp + walkL;
        row.forEach(function (s) {
          s.x = x; s.y = TAB_Y; s.h = 90; s.cx = x + s.w / 2; s.area = ai; x += s.w + sp; addSt(s);
          if (s.kind === "table") { tables.push(s); s.n = tables.length; s.name = "Tisch " + s.n; }
        });
      }
      if (a.bin) addSt({ id: "bin", kind: "bin", name: "Abfalleimer", x: area.x0 + 8, y: 392, w: 46, h: 52, area: ai });
      if (a.door) addSt({ id: "schild", kind: "schild", name: "Café-Schild", x: area.x1 - 44, y: 386, w: 36, h: 56, area: ai });
    });
    // moved by the player in «Einrichten»: floor things keep their places
    ST.forEach(function (s) { var p = saved[s.id]; if (p && !s.back && s.kind !== "bin") { s.x = p.x; s.y = p.y; if (s.cx !== undefined) s.cx = s.x + s.w / 2; } });
    for (var i = 0; i + 1 < areas.length; i++) walls.push({ x: areas[i].x1, doors: up("tuer") ? [DOOR, DOOR2] : [DOOR] });
    tables.forEach(function (t) { t.dirtyMax = 4; });
    stock.cups = cfg.cups + (up("tassen") ? 2 : 0);
    grid = null;
    // fetch the pictures this shift needs
    ["station-spuele", "station-getraenke", "station-pass", "teller-sauber", "teller-schmutzig", "station-zutaten", "station-schneiden", "station-herd",
      "st-ofen-zu", "st-ofen-auf", "st-mixer", "st-arbeitstisch", "st-vitrine", "st-theke", "st-etagere", "st-abfall", "deko-tafel", "d-box", "d-keks", "d-tablett", "d-blech", "d-blech-roh", "st-stahltisch", "st-tisch-rund", "st-kuehlgitter", "st-tisch-gross", "st-tisch-klein", "st-tisch-holz"].forEach(ding);
    menuCodes = cfg.menu.slice();
    areas.forEach(function (a) { B.roomPic(D.ROOMS[a.room].img); });
  }

  /* ---------- walking: walls, counters and tables are in the way ---------- */
  var R = 12, grid = null, CELL = 16, GW = W / CELL, GH = Math.ceil(H / CELL);
  function rectDist(px, py, r) {
    var dx = Math.max(r.x - px, 0, px - (r.x + r.w)), dy = Math.max(r.y - py, 0, py - (r.y + r.h));
    return Math.hypot(dx, dy);
  }
  function blockedByWall(x, y) {
    for (var i = 0; i < walls.length; i++) {
      if (Math.abs(x - walls[i].x) > 13) continue;
      var open = walls[i].doors.some(function (d) { return y > d[0] + 6 && y < d[1] - 6; });
      if (!open) return true;
    }
    return false;
  }
  function free(x, y) {
    if (x < 16 || x > W - 16 || y < FLOOR + 14 || y > H - 12) return false;
    if (blockedByWall(x, y)) return false;
    for (var i = 0; i < ST.length; i++) if (!ST[i].back && rectDist(x, y, ST[i]) < R) return false;
    return true;
  }
  function makeGrid() {
    grid = [];
    for (var gy = 0; gy < GH; gy++) for (var gx = 0; gx < GW; gx++) grid.push(free(gx * CELL + CELL / 2, gy * CELL + CELL / 2));
  }
  /* Where someone can stand to use a station. */
  function stands(st) {
    var cx = st.x + st.w / 2, cy = st.y + st.h / 2;
    if (st.kind === "spill" || st.kind === "spur" || st.kind === "kiste") return [{ x: cx, y: cy }];
    if (st.back) return [{ x: cx, y: FLOOR + 22 }];
    if (st.kind === "bin") return [{ x: st.x + st.w + 20, y: cy }, { x: cx, y: st.y + st.h + 20 }];
    if (st.kind === "schild") return [{ x: st.x - 20, y: cy }, { x: cx, y: st.y + st.h + 20 }];
    if (st.isle) return [{ x: cx, y: st.y + st.h + 20 }, { x: cx, y: st.y - 20 }];
    return [{ x: cx, y: st.y + st.h + 20 }, { x: st.x - 20, y: cy + 22 }, { x: st.x + st.w + 20, y: cy + 22 }];
  }
  function findPath(goals, from) {
    from = from || P;
    if (!grid) makeGrid();
    var want = {}, i, start, queue, prev = {}, cur, head = 0, found = -1;
    function cellOf(x, y) { return clamp(Math.floor(y / CELL), 0, GH - 1) * GW + clamp(Math.floor(x / CELL), 0, GW - 1); }
    function nearestFree(c) {
      if (grid[c]) return c;
      var cx = c % GW, cy = Math.floor(c / GW), best = -1, bd = 1e9;
      for (var y = cy - 3; y <= cy + 3; y++) for (var x = cx - 3; x <= cx + 3; x++) {
        if (x < 0 || y < 0 || x >= GW || y >= GH || !grid[y * GW + x]) continue;
        var d = Math.hypot(x - cx, y - cy); if (d < bd) { bd = d; best = y * GW + x; }
      }
      return best;
    }
    goals.forEach(function (g) { var c = nearestFree(cellOf(g.x, g.y)); if (c >= 0) want[c] = g; });
    start = nearestFree(cellOf(from.x, from.y));
    if (start < 0) return null;
    queue = [start]; prev[start] = -1;
    while (head < queue.length) {
      cur = queue[head++];
      if (want[cur]) { found = cur; break; }
      var x0 = cur % GW, y0 = Math.floor(cur / GW);
      var steps = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1]];
      for (i = 0; i < 8; i++) {
        var nx = x0 + steps[i][0], ny = y0 + steps[i][1], n = ny * GW + nx;
        if (nx < 0 || ny < 0 || nx >= GW || ny >= GH || !grid[n] || prev[n] !== undefined) continue;
        if (i > 3 && (!grid[y0 * GW + nx] || !grid[ny * GW + x0])) continue;
        prev[n] = cur; queue.push(n);
      }
    }
    if (found < 0) return null;
    var path = [{ x: want[found].x, y: want[found].y }];
    for (cur = found; cur !== -1; cur = prev[cur]) path.push({ x: (cur % GW) * CELL + CELL / 2, y: Math.floor(cur / GW) * CELL + CELL / 2 });
    path.reverse();
    path.shift();
    return path;
  }
  function walkTo(st, then) {
    var path = findPath(stands(st));
    if (path) { P.path = path; P.then = then || null; }
  }

  /* ---------- the cooks: Gold Standard, a second player, and the helpers from the team ----------
     The functions below always work on the cook that is "loaded" (ME, P, carry, lock). */
  function newChef(who, x, y, role) {
    return { who: who, role: role || "", P: { x: x, y: y, dir: 1, up: false, down: false, moving: false, path: null, then: null }, carry: null, lock: null,
      botWait: 0, botGoal: null, forPot: false, says: "", saysUntil: -1, tasks: 0, idleAt: null };
  }
  function load(c) { ME = c; P = c.P; carry = c.carry; lock = c.lock; }
  function keep(c) { c.carry = carry; c.lock = lock; }
  function main() { return chefs[0]; }

  /* ---------- small helpers for things on plates ---------- */
  function needsOf(id) { return DISHES[id] && DISHES[id].needs ? DISHES[id].needs : []; }
  function fits(plate, key) {
    if (!plate || plate.t !== "plate" || plate.meal || plate.items.indexOf(key) !== -1) return false;
    var want = plate.items.concat([key]);
    return cfg.menu.some(function (id) {
      var n = needsOf(id);
      return n.length > 0 && want.every(function (k) { return n.indexOf(k) !== -1; });
    });
  }
  function addTo(plate, key) {
    plate.items.push(key);
    cfg.menu.forEach(function (id) {
      var n = needsOf(id);
      if (n.length && n.length === plate.items.length && n.every(function (k) { return plate.items.indexOf(k) !== -1; })) plate.meal = id;
    });
    sfx("tick");
  }
  function codeOf(it) {
    if (!it) return "";
    if (it.t === "plate") return it.meal ? it.meal + (it.deko ? "~deko" : "") : "";
    if (it.t === "cup") return it.drink + (it.zimt ? "~zimt" : "");
    if (it.t === "box") return "box:" + it.items.slice().sort().join(",");
    return "";
  }
  function finished(it) { return !!it && ((it.t === "plate" && it.meal) || it.t === "cup" || (it.t === "box" && it.items.length > 0)); }
  function readyKey(it) {
    if (!it || it.t !== "ing") return null;
    return INGS[it.id].chop && !it.chopped ? null : it.id;
  }
  function itemName(it) {
    if (!it) return "";
    if (it.t === "ing") return INGS[it.id].name;
    if (it.t === "cup") return codeName(codeOf(it));
    if (it.t === "plate") return it.meal ? codeName(codeOf(it)) : "Teller";
    if (it.t === "dirty") return "Schmutziges Geschirr";
    if (it.t === "clean") return "Sauberes Geschirr";
    if (it.t === "zut") return JARS[it.id].name;
    if (it.t === "teig") return "Teig «" + JARS[it.id].kurz + "»";
    if (it.t === "roh") return it.id === "croissant" ? "Croissant-Blech" : "Blech «" + JARS[it.id].kurz + "»";
    if (it.t === "blech") return "Heisses Blech";
    if (it.t === "box") return it.items.length ? "Cookie-Box (" + it.items.length + ")" : "Leere Box";
    if (it.t === "tablett") return "Tablett";
    if (it.t === "kiste") return "Lieferkiste";
    return "Angebranntes";
  }
  function focusOn() { return !!stat && T < stat.focusUntil; }
  function busyFor(kind, seconds, done) {
    lock = { kind: kind, t0: T, until: T + seconds * (focusOn() && ME === main() ? 0.55 : 1), done: done };
    P.path = null; P.moving = false;
  }
  function points(n, x, y, text) {
    stat.score = Math.max(0, stat.score + n);
    floats.push({ x: x, y: y, t0: T, text: (n > 0 ? "+" + n : String(n)) + (text ? " " + text : ""), good: n >= 0 });
  }
  function rep(d) { stat.rep = clamp(stat.rep + d, 0, 5); }
  function helperDid(n) { if (ME && ME !== main() && !ME.p2) { stat.team += n || 1; ME.tasks += n || 1; } }
  function chefSay(c, text) { c.says = text; c.saysUntil = T + 2.6; }
  function canTablett(it) { return up("tablett") && finished(it); }
  function addToTablett(item) {
    if (!carry) { carry = item; return; }
    if (carry.t !== "tablett") carry = { t: "tablett", items: [carry] };
    carry.items.push(item);
  }
  function tablettRoom() { return !carry || (carry.t === "tablett" ? carry.items.length < 3 : canTablett(carry)); }

  /* ---------- what the space bar (E) and F do at a station ----------
     Returns { e: { text, run }, f: { text, run }, hint }. */
  function restock(c) { var s = S.plates; if (s) s.n += c.p; stock.cups += c.c; carry = null; sfx("tick"); }
  function machineBroken(st, o, F) {
    if (!st.kaputt) return false;
    F(st.name + " reparieren", function () { busyFor("repair", TM.repair, function () { st.kaputt = false; stat.repaired++; helperDid(); points(20, st.x + st.w / 2, FLOOR + 30, "repariert"); sfx("gut"); say(st.name + " läuft wieder!"); }); });
    o.hint = st.name + " ist kaputt. Mit F reparieren!";
    return true;
  }
  function options(st) {
    var c = carry, o = { e: null, f: null, hint: null }, key = readyKey(c), i;
    function E(text, run) { o.e = { text: text, run: run }; }
    function F(text, run) { o.f = { text: text, run: run }; }
    if (phase === "prep" && st.kind === "schild") { E("Café öffnen!", openCafe); return o; }
    if (c && c.t === "clean" && (st.kind === "plates" || st.kind === "coffee" || st.kind === "juice" || st.kind === "kakao" || st.kind === "limo")) { E("Sauberes Geschirr einräumen", function () { restock(c); }); return o; }
    if (st.kind === "crate") {
      if (st.off) o.hint = st.name + " brauchst du in dieser Schicht nicht.";
      else if (!c && st.n !== undefined && st.n <= 0) o.hint = "Keine Eier mehr!";
      else if (!c) E(st.name + " nehmen", function () { carry = { t: "ing", id: st.ing, chopped: false }; if (st.n !== undefined) st.n--; sfx("tick"); });
      else if (c.t === "plate" && !INGS[st.ing].chop && st.ing !== "ei" && fits(c, st.ing)) E(st.name + " auf den Teller legen", function () { addTo(c, st.ing); });
      else if (c.t === "ing" && c.id === st.ing && !c.chopped) E(st.name + " zurücklegen", function () { carry = null; if (st.n !== undefined) st.n++; });
      else if (c.t === "plate" && INGS[st.ing].chop) o.hint = st.name + " muss zuerst aufs Schneidebrett. Stell den Teller auf der Anrichte ab.";
    } else if (st.kind === "board") {
      if (c && c.t === "ing" && INGS[c.id].chop && !c.chopped && !st.item) E(INGS[c.id].name + " aufs Brett legen", function () { st.item = c; carry = null; sfx("tick"); });
      else if (!c && st.item) E(INGS[st.item.id].name + " nehmen", function () { carry = st.item; st.item = null; });
      else if (c && c.t === "plate" && st.item && st.item.chopped && fits(c, st.item.id)) E(INGS[st.item.id].name + " auf den Teller legen", function () { addTo(c, st.item.id); st.item = null; });
      else if (c && c.t === "ing" && !INGS[c.id].chop) o.hint = INGS[c.id].name + " muss man nicht schneiden.";
      if (st.item && !st.item.chopped) F(INGS[st.item.id].name + " schneiden", function () {
        busyFor("chop", TM.chop, function () { if (st.item) st.item.chopped = true; sfx("tick"); });
      });
    } else if (st.kind === "stove") {
      if (st.pot === "empty" && c && c.t === "ing" && c.id === "tomate" && !c.chopped) E("Tomate in den Topf geben", function () { carry = null; st.pot = "cooking"; st.t = T; busyFor("stir", 0.7, function () {}); });
      else if (st.pot === "empty" && c && c.t === "ing" && c.id === "tomate") o.hint = "In die Suppe kommt eine ganze Tomate, keine geschnittene.";
      else if (st.pot === "empty") o.hint = "Für die Suppe kommt eine ganze Tomate in den Topf.";
      else if (st.pot === "ready" && c && c.t === "plate" && fits(c, "suppe")) E("Suppe in den Teller schöpfen", function () { addTo(c, "suppe"); st.pot = "empty"; });
      else if (st.pot === "ready") o.hint = "Die Suppe ist fertig! Hol sie mit einem Teller ab.";
      else if (st.pot === "burnt" && !c) E("Angebranntes herausnehmen", function () { carry = { t: "burnt" }; st.pot = "empty"; helperDid(); });
      else if (st.pot === "burnt") o.hint = "Angebrannt! Mit leeren Händen herausnehmen und in den Abfalleimer.";
      else if (st.pot === "cooking") o.hint = "Die Suppe kocht. Du kannst solange etwas anderes machen.";
      if (st.pot === "ready") F("Suppe warmhalten", function () { st.t = T; sfx("tick"); helperDid(); });
    } else if (st.kind === "pfanne") {
      if (st.pan === "empty" && c && c.t === "ing" && c.id === "ei") E("Ei in die Pfanne", function () { carry = null; st.pan = "cooking"; st.what = "spiegelei"; st.t = T; sfx("tick"); });
      else if (st.pan === "empty" && c && c.t === "teig" && c.id === "pancake") E("Teig in die Pfanne", function () { carry = null; st.pan = "cooking"; st.what = "pancake"; st.t = T; sfx("tick"); });
      else if (st.pan === "ready" && c && c.t === "plate" && fits(c, st.what)) E((st.what === "pancake" ? "Pancakes" : "Spiegelei") + " auf den Teller", function () { addTo(c, st.what); st.pan = "empty"; st.what = null; });
      else if (st.pan === "ready") o.hint = "Fertig! Mit einem Teller abholen, bevor es anbrennt.";
      else if (st.pan === "burnt" && !c) E("Angebranntes herausnehmen", function () { carry = { t: "burnt" }; st.pan = "empty"; st.what = null; helperDid(); });
      else if (st.pan === "cooking") o.hint = "Es brät. Du kannst solange etwas anderes machen.";
      else if (st.pan === "empty") o.hint = "In die Pfanne kommt ein Ei oder Pancake-Teig aus dem Mixer.";
      if (st.pan === "ready") F("Warmhalten", function () { st.t = T; sfx("tick"); helperDid(); });
    } else if (st.kind === "coffee" || st.kind === "kakao") {
      if (machineBroken(st, o, F)) return o;
      var dn = DISHES[st.drink].name;
      if (st.state === "ready" && !c) E(dn + " nehmen", function () { carry = { t: "cup", drink: st.drink }; st.state = "empty"; sfx("tick"); helperDid(); });
      else if (st.state === "ready" && canTablett(c) && tablettRoom()) E(dn + " aufs Tablett", function () { addToTablett({ t: "cup", drink: st.drink }); st.state = "empty"; sfx("tick"); });
      else if (st.state === "ready") o.hint = dn + " ist fertig. Zum Nehmen brauchst du freie Hände.";
      else if (st.state === "brewing") o.hint = dn + " läuft. Du kannst solange etwas anderes machen.";
      if (st.state === "empty") {
        if (stock.cups > 0) F(st.kind === "coffee" ? "Kaffee kochen" : "Kakao machen", function () { stock.cups--; st.state = "brewing"; st.t = T; sfx("tick"); helperDid(); });
        else o.hint = "Keine sauberen Tassen mehr! Ab zum Geschirrspüler.";
      }
    } else if (st.kind === "juice" || st.kind === "limo") {
      var dr = st.kind === "juice" ? "saft" : "limonade";
      if (!c && stock.cups > 0) E(DISHES[dr].name + " einschenken", function () { stock.cups--; carry = { t: "cup", drink: dr }; sfx("tick"); helperDid(); });
      else if (canTablett(c) && tablettRoom() && stock.cups > 0) E(DISHES[dr].name + " aufs Tablett", function () { stock.cups--; addToTablett({ t: "cup", drink: dr }); sfx("tick"); });
      else if (!c) o.hint = "Keine sauberen Gläser mehr! Ab zum Geschirrspüler.";
      else o.hint = "Zum Einschenken brauchst du freie Hände.";
    } else if (st.kind === "milch") {
      if (c && c.t === "cup" && c.drink === "kaffee") E("Milchschaum: Cappuccino!", function () { busyFor("milk", TM.milk, function () { if (carry && carry.t === "cup") { carry.drink = "cappuccino"; sfx("tick"); helperDid(); } }); });
      else o.hint = "Bring einen Kaffee, dann wird ein Cappuccino daraus.";
    } else if (st.kind === "zimt") {
      if (c && c.t === "cup" && !c.zimt && ["kaffee", "cappuccino", "kakao"].indexOf(c.drink) !== -1) E("Zimt darüberstreuen", function () { c.zimt = true; sfx("tick"); helperDid(); });
      else o.hint = "Zimt passt auf Kaffee, Cappuccino und Kakao.";
    } else if (st.kind === "cake") {
      if (c && fits(c, "kuchen")) E("Kuchen auf den Teller legen", function () { addTo(c, "kuchen"); });
      else if (!c) o.hint = "Für ein Stück Kuchen brauchst du zuerst einen Teller vom Tellerregal.";
    } else if (st.kind === "plates") {
      if (!c && st.n > 0) E("Teller nehmen", function () { st.n--; carry = { t: "plate", items: [], meal: null }; sfx("tick"); });
      else if (!c) o.hint = "Keine sauberen Teller mehr! Ab zum Geschirrspüler.";
      else if (c.t === "plate" && !c.items.length) E("Teller zurückstellen", function () { st.n++; carry = null; });
    } else if (st.kind === "jar") {
      if (c && c.t === "kiste") E("Lieferung einräumen", function () { carry = null; ST.forEach(function (j) { if (j.kind === "jar") { j.fehlt = false; j.n = j.n === Infinity ? Infinity : Math.max(j.n, 0) + 2; } }); stat.delivered = true; points(40, st.x + st.w / 2, FLOOR + 30, "Lieferung"); sfx("gut"); say("Die Regale sind wieder voll!"); helperDid(); });
      else if (st.fehlt) o.hint = "Die Zutaten sind weg! Irgendwo gibt es eine Spur … (funkelnder Fleck am Boden)";
      else if (!c && st.n > 0) E(JARS[st.what].name + " nehmen", function () { st.n--; carry = st.what === "croissant" ? { t: "roh", id: "croissant" } : { t: "zut", id: st.what }; sfx("tick"); });
      else if (!c) o.hint = "Leer! Mehr gibt es erst mit einer Lieferung.";
      else if ((c.t === "zut" && c.id === st.what) || (c.t === "roh" && c.id === "croissant" && st.what === "croissant")) E("Zurück ins Regal", function () { carry = null; st.n++; });
    } else if (st.kind === "mixer") {
      if (machineBroken(st, o, F)) return o;
      if (st.state === "empty" && c && c.t === "zut" && JARS[c.id].mix) E(JARS[c.id].kurz + " in den Mixer", function () { carry = null; st.state = "loaded"; st.what = c.id; sfx("tick"); });
      else if (st.state === "empty") o.hint = "In den Mixer kommen Zutaten aus dem Regal.";
      else if (st.state === "loaded") F("Mixer starten", function () { st.state = "running"; st.t = T; sfx("tick"); helperDid(); });
      else if (st.state === "running") o.hint = "Der Mixer rührt. Du kannst solange etwas anderes machen.";
      else if (st.state === "done" && !c) E("Teig nehmen", function () { carry = { t: "teig", id: st.what }; st.state = "empty"; st.what = null; sfx("tick"); });
      else if (st.state === "done") o.hint = "Der Teig ist fertig. Mit leeren Händen nehmen.";
    } else if (st.kind === "form") {
      if (!st.item && c && c.t === "teig" && SORT[c.id]) E("Teig auf den Formtisch", function () { st.item = c; carry = null; sfx("tick"); });
      else if (!st.item && c && c.t === "teig") o.hint = "Pancake-Teig kommt in die Pfanne, nicht auf den Formtisch.";
      else if (st.item && st.item.t === "teig") F("Cookies formen", function () { busyFor("form", TM.form, function () { if (st.item) { st.item = { t: "roh", id: st.item.id }; sfx("tick"); helperDid(); } }); });
      else if (st.item && st.item.t === "roh" && !c) E("Blech nehmen", function () { carry = st.item; st.item = null; sfx("tick"); });
      else if (!st.item) o.hint = "Auf den Formtisch kommt Cookie-Teig aus dem Mixer.";
    } else if (st.kind === "oven") {
      if (machineBroken(st, o, F)) return o;
      if (st.state === "empty" && c && c.t === "roh") E("Blech in den Ofen", function () { carry = null; st.state = "baking"; st.what = c.id; st.t = T; sfx("tick"); helperDid(); });
      else if (st.state === "empty") o.hint = "In den Ofen kommt ein Blech mit geformten Cookies oder Croissants.";
      else if (st.state === "baking") o.hint = "Es backt! Du kannst solange etwas anderes machen.";
      else if (st.state === "ready" && !c) E("Heisses Blech herausnehmen", function () { carry = { t: "blech", id: st.what, n: st.what === "croissant" ? 4 : BATCH }; st.state = "empty"; st.what = null; sfx("tick"); helperDid(); });
      else if (st.state === "ready") o.hint = "Fertig gebacken! Mit leeren Händen herausnehmen, bevor es anbrennt.";
      else if (st.state === "burnt" && !c) E("Angebranntes herausnehmen", function () { carry = { t: "burnt" }; st.state = "empty"; st.what = null; helperDid(); });
    } else if (st.kind === "pos") {
      var what = st.sort, cool = T >= st.hot, plateKey = what === "croissant" ? "croissant" : "keks-" + what;
      if (c && c.t === "blech" && (!what || (what === c.id && st.n + c.n <= BATCH * 3))) E("Blech " + (st.vitrine ? "in die Vitrine" : "aufs Kühlgitter"), function () {
        st.sort = c.id; st.n += c.n; st.hot = T + TM.cool; carry = null; sfx("tick"); helperDid();
      });
      else if (what && st.n > 0 && !cool) o.hint = "Noch heiss! Kurz abkühlen lassen.";
      else if (what && st.n > 0 && c && c.t === "plate" && fits(c, plateKey)) E((what === "croissant" ? "Croissant" : SORT[what].kurz + "-Cookie") + " auf den Teller", function () { addTo(c, plateKey); st.n--; if (!st.n && !st.vitrine) st.sort = null; });
      else if (what && st.n > 0 && c && c.t === "box" && SORT[what] && c.items.length < 4) E(SORT[what].kurz + "-Cookie in die Box", function () { c.items.push(what); st.n--; if (!st.n && !st.vitrine) st.sort = null; sfx("tick"); helperDid(); });
      else if (what && st.n > 0 && !c) o.hint = "Hol einen Teller oder eine Box.";
      else if (!what || !st.n) o.hint = st.vitrine ? "Die Vitrine ist hier leer." : "Hier kühlen frisch gebackene Bleche ab.";
    } else if (st.kind === "boxen") {
      if (!c) E("Leere Cookie-Box nehmen", function () { carry = { t: "box", items: [] }; sfx("tick"); });
      else if (c.t === "box" && !c.items.length) E("Box zurücklegen", function () { carry = null; });
    } else if (st.kind === "deko") {
      if (!st.item && c && c.t === "plate" && c.meal && !c.deko) E("Teller auf den Dekotisch", function () { st.item = c; st.since = T; carry = null; sfx("tick"); });
      else if (st.item && !st.item.deko && !inTeam("dough-vinci")) F("Verzieren", function () { busyFor("deko", TM.deko, function () { if (st.item) { st.item.deko = true; sfx("gut"); } }); });
      else if (st.item && !st.item.deko) o.hint = "Dough Vinci verziert gerade …";
      else if (st.item && !c) E("Verzierten Teller nehmen", function () { carry = st.item; st.item = null; });
      else if (!st.item) o.hint = "Stell einen fertigen Teller hierher, dann wird er verziert.";
    } else if (st.kind === "slot") {
      if (c && st.item && st.item.t === "plate" && key && fits(st.item, key)) E(itemName(c) + " auf den Teller legen", function () { addTo(st.item, key); carry = null; });
      else if (c && c.t === "plate" && st.item && readyKey(st.item) && fits(c, readyKey(st.item))) E(itemName(st.item) + " auf den Teller legen", function () { addTo(c, readyKey(st.item)); st.item = null; });
      else if (c && st.item && canTablett(st.item) && tablettRoom() && carry.t !== "box" && finished(carry) || (c && c.t === "tablett" && st.item && finished(st.item) && c.items.length < 3)) E("Aufs Tablett", function () { addToTablett(st.item); st.item = null; sfx("tick"); });
      else if (c && !st.item) E(itemName(c) + " abstellen", function () { st.item = c; carry = null; sfx("tick"); });
      else if (!c && st.item) E(itemName(st.item) + " nehmen", function () { carry = st.item; st.item = null; });
      else if (c && st.item) o.hint = "Hier steht schon etwas.";
    } else if (st.kind === "washer") {
      if (machineBroken(st, o, F)) return o;
      var room = (up("spueler1") ? 6 : 4) - st.p - st.c;
      if (st.state === "done" && !c) E("Sauberes Geschirr ausräumen", function () { carry = { t: "clean", p: st.cp, c: st.cc }; st.cp = st.cc = 0; st.state = "idle"; sfx("tick"); helperDid(); });
      else if (st.state === "done") o.hint = "Fertig gespült! Mit leeren Händen ausräumen.";
      else if (st.state === "idle" && c && c.t === "dirty" && room > 0) E("Geschirr einräumen", function () {
        var n = Math.min(room, c.p); st.p += n; c.p -= n; room -= n;
        n = Math.min(room, c.c); st.c += n; c.c -= n;
        if (c.p + c.c === 0) carry = null;
        helperDid();
        busyFor("wash", 0.6, function () {});
      });
      else if (st.state === "idle" && c && c.t === "dirty") o.hint = "Der Geschirrspüler ist voll. Starte ihn mit F.";
      else if (st.state === "running") o.hint = "Der Geschirrspüler läuft. Du kannst solange etwas anderes machen.";
      if (st.state === "idle" && st.p + st.c > 0) F("Geschirrspüler starten", function () { st.state = "running"; st.t = T; sfx("tick"); helperDid(); });
    } else if (st.kind === "bin") {
      if (c && c.t === "burnt") E("Angebranntes wegwerfen", function () { carry = null; helperDid(); });
      else if (c && c.t === "box" && !c.items.length) E("Leere Box weglegen", function () { carry = null; });
      else if (c && c.t === "kiste") o.hint = "Die Lieferkiste gehört ins Regal!";
      else if (c && (c.t === "ing" || c.t === "zut" || c.t === "teig" || c.t === "roh" || c.t === "blech" || c.t === "box")) E(itemName(c) + " wegwerfen", function () { stat.waste++; carry = null; });
      else if (c && c.t === "plate" && c.items.length) E("Essen wegwerfen", function () { stat.waste++; carry = { t: "dirty", p: 1, c: 0 }; });
      else if (c && c.t === "cup") E(itemName(c) + " wegschütten", function () { stat.waste++; carry = { t: "dirty", p: 0, c: 1 }; });
      else if (c && c.t === "tablett") E("Tablett leeren", function () { stat.waste += c.items.length; carry = null; });
    } else if (st.kind === "table" || st.kind === "theke") {
      var tb = st.cust;
      var serveable = c && (finished(c) || c.t === "tablett");
      if (serveable && tb && tb.state === "wait") E(c.t === "tablett" ? "Servieren" : codeName(codeOf(c)) + " servieren", function () { serve(st); });
      else if (serveable && tb && tb.state === "think") o.hint = tb.who.name + " überlegt noch.";
      else if (st.kind === "table" && st.p + st.c > 0 && (!c || (c.t === "dirty" && c.p + c.c < (up("rollwagen") ? 6 : 4)))) E("Tisch abräumen", function () {
        var max = up("rollwagen") ? 6 : 4;
        if (!carry) carry = { t: "dirty", p: 0, c: 0 };
        while (carry.p + carry.c < max && st.p > 0) { st.p--; carry.p++; }
        while (carry.p + carry.c < max && st.c > 0) { st.c--; carry.c++; }
        sfx("tick"); helperDid();
      });
      else if (st.p + st.c > 0) o.hint = "Zum Abräumen brauchst du freie Hände.";
      else if (st.reserved && !tb) o.hint = "Reserviert für die Gruppe um " + clock(cfg.gruppe.at) + ".";
      else if (tb && tb.state === "wait" && !c) o.hint = tb.who.name + " wartet auf: " + tb.order.filter(function (it) { return !it.done; }).map(function (it) { return codeName(it.code); }).join(" und ") + ".";
    } else if (st.kind === "korb") {
      var openC = st.list.filter(function (l) { return !l.done; });
      if (c && c.t === "box" && c.items.length) {
        var cc = codeOf(c), hit = openC.filter(function (l) { return l.code === cc; })[0];
        if (hit) E("Box in den Catering-Korb", function () { hit.done = true; carry = null; stat.catering++; points(80, st.x + st.w / 2, st.y - 10, "Catering"); sfx("gut"); helperDid(); if (st.list.every(function (l) { return l.done; })) { points(200, st.x + st.w / 2, st.y - 34, "Korb voll!"); say("Der Catering-Korb ist voll. Pünktlich geliefert!"); cnt("catering"); } });
        else o.hint = "Diese Box steht nicht auf der Catering-Liste (oben rechts).";
      } else if (openC.length) o.hint = "Noch " + openC.length + " Boxen für den Korb: " + openC.map(function (l) { return codeName(l.code); }).join("; ") + ".";
      else o.hint = "Der Korb ist voll!";
    } else if (st.kind === "spill") {
      F(st.konfetti ? "Konfetti zusammenfegen" : st.prints ? "Farbspuren aufwischen" : "Pfütze aufwischen", function () {
        busyFor("mop", TM.mop, function () {
          i = spills.indexOf(st); if (i !== -1) spills.splice(i, 1);
          stat.helped++; points(30, st.x + 22, st.y, "geholfen"); rep(0.1); sfx("gut"); helperDid();
        });
      });
    } else if (st.kind === "spur") {
      F("Spur untersuchen", function () {
        busyFor("mop", 1.4, function () {
          i = spills.indexOf(st); if (i !== -1) spills.splice(i, 1);
          ST.forEach(function (j) { if (j.kind === "jar" && j.fehlt) j.fehlt = false; });
          points(50, st.x + 22, st.y, "gefunden"); sfx("gut"); helperDid();
          say(ME.who === "choc-noir" ? "Choc Noir: «Fall gelöst. Die Zutaten standen hinter den Mehlsäcken.»" : "Gefunden! Die Zutaten standen hinter den Mehlsäcken.");
        });
      });
    } else if (st.kind === "kiste") {
      if (!c) E("Lieferkiste nehmen", function () { i = spills.indexOf(st); if (i !== -1) spills.splice(i, 1); carry = { t: "kiste" }; sfx("tick"); });
      else o.hint = "Für die Lieferkiste brauchst du freie Hände.";
    } else if (st.kind === "schatz") {
      E("Was liegt denn da?", function () {
        i = spills.indexOf(st); if (i !== -1) spills.splice(i, 1);
        sfx("gut"); say("Ein Pinsel? Der gehört doch Dough Vinci!");
        if (window.DarlingsGemeinsam) window.DarlingsGemeinsam.findeSchatz(st.schatz);
      });
    } else if (st.kind === "schild") {
      o.hint = phase === "play" ? "Das Café ist offen!" : "";
    }
    return o;
  }

  /* ---------- guests ---------- */
  function clock(s) { s = Math.max(0, Math.round(s)); return Math.floor(s / 60) + ":" + ("0" + s % 60).slice(-2); }
  function serve(table) {
    var g = table.cust, items = carry.t === "tablett" ? carry.items.slice() : [carry], served = 0, i, wrongOne = null;
    items.forEach(function (it) {
      var code = codeOf(it), hit = null;
      for (i = 0; i < g.order.length; i++) if (!g.order[i].done && g.order[i].code === code) { hit = g.order[i]; break; }
      if (!hit) { wrongOne = it; return; }
      hit.done = true; served++;
      if (carry.t === "tablett") carry.items.splice(carry.items.indexOf(it), 1); else carry = null;
      stat.items++; save.meals++;
      if (it.t === "cup") g.cups++; else if (it.t === "plate") g.plates++;
      if (it.t === "box") { stat.boxes++; cnt("boxen"); }
      if (it.deko) { stat.deko++; cnt("deko"); if (inTeam("dough-vinci") || kunstUntil > T) points(25, table.cx, table.y - 54, "Kunstwerk"); }
      if (it.zimt) { stat.zimt++; cnt("zimt"); }
      points(25, table.cx, table.y - 10);
    });
    if (carry && carry.t === "tablett" && carry.items.length === 1) carry = carry.items[0];
    else if (carry && carry.t === "tablett" && !carry.items.length) carry = null;
    if (!served && wrongOne) {
      var code = codeOf(wrongOne), near = g.order.filter(function (it) { return !it.done && baseOf(it.code) === baseOf(code); })[0];
      if (inTeam("choc-noir")) { say("Choc Noir: «Moment! Das ist nicht, was bestellt wurde.»" + (near ? " Gesucht: " + codeName(near.code) + "." : "")); sfx("nein"); return; }
      points(-5, table.cx, table.y - 10); stat.wrong++;
      say(near ? "Fast! " + g.who.name + " wollte: " + codeName(near.code) + "." : "Das hat " + g.who.name + " nicht bestellt. Schau auf den Zettel.");
      sfx("nein");
      return;
    }
    if (g.order.every(function (it) { return it.done; })) {
      var part = cfg.relaxed ? 1 : clamp(g.patience / g.patienceMax, 0, 1);
      var bonus = Math.round(75 * (1 + 0.1 * Math.min(stat.combo, 10)) + 50 * part);
      stat.combo++; stat.bestCombo = Math.max(stat.bestCombo, stat.combo);
      stat.orders++; stat.happy += part; stat.happyN++;
      if (up("trinkgeld") && part > 0.5) stat.tips += 5;
      points(bonus, table.cx, table.y - 32, stat.combo > 1 ? "Serie ×" + stat.combo : "");
      rep(0.2 + 0.15 * part);
      stat.focus = Math.min(1, stat.focus + (up("musik") ? 0.26 : 0.2));
      cheerUntil = T + 1.2; sfx("gut");
      if (g.group) { stat.gruppe = "ok"; points(150, table.cx, table.y - 56, "Gruppe!"); say("Die ganze Gruppe ist bedient. Was für ein Fest!"); }
      if (table.kind === "theke") { leave(g, false); say("Zum Mitnehmen: fertig! Danke und bis bald."); return; }
      g.state = "eat"; g.t = T;
      if (g.who.id === "charming-churro" && part > 0.5) { points(40, table.cx, table.y - 54, "Auftritt"); talk(g, "Das nenne ich einen Auftritt!"); }
      else if (g.who.id === "the-sweetheart") talk(g, "Danke, dass du dir so viel Mühe gibst!");
      else if (g.who.id === "choc-noir") talk(g, "Genau wie bestellt.");
      else talk(g, "Danke!");
      if (!g.group) say(table.name + " ist bedient. Weiter so!");
      if (cfg.events >= 2 && g.who.id === "biscoff-break" && g.cups > 0 && Math.random() < 0.5 && !up("boden")) g.spillAt = T + 2.5;
    } else { sfx("tick"); say("Serviert! " + g.who.name + " wartet noch auf mehr."); }
  }
  function talk(g, text) { g.says = text; g.saysUntil = T + 3; }
  function tableFree(t) {
    if (t.cust || t.p + t.c > 0) return false;
    if (t.reserved) return false;
    for (var i = 0; i < spills.length; i++) if (spills[i].table === t) return false;
    return true;
  }
  function addSpill(table, prints) {
    var x = table.cx + (Math.random() < 0.5 ? -62 : 62), y = Math.min(H - 20, table.y + 100 + rand(10));
    x = clamp(x, 40, W - 40);
    if (!free(x, y)) { x = table.cx; y = table.y + 104; }
    spills.push({ kind: "spill", name: prints ? "Farbspuren" : "Pfütze", prints: !!prints, table: table, x: x - 22, y: y - 12, w: 44, h: 24, t: T, seed: Math.random() * 40 });
  }
  /* What can be served right now (or soon): only order those. */
  function available(id) {
    if (id.indexOf("keks-") === 0) {
      var s = id.slice(5);
      if (!vitrineOnly(s)) return stockOf(s) + comingOf(s) > 0 || rackRoom(s) || !ST.some(function (p) { return p.kind === "pos"; });
      var left = 0; ST.forEach(function (p) { if (p.kind === "pos" && p.sort === s) left += p.n; });
      custs.forEach(function (g) { g.order.forEach(function (it) { if (!it.done && (baseOf(it.code) === id || (it.code.indexOf("box:") === 0 && boxSorts(it.code).indexOf(s) !== -1))) left -= it.code.indexOf("box:") === 0 ? boxSorts(it.code).filter(function (x) { return x === s; }).length : 1; }); });
      return left > 0;
    }
    if (id === "pancakes" && S["jar-pancake"] && S["jar-pancake"].n <= 0 && !(S.pfanne && S.pfanne.what === "pancake")) return false;
    if (id === "fruehstueck" && S["crate-ei"] && S["crate-ei"].n <= 0 && !(S.pfanne && S.pfanne.what === "spiegelei")) return false;
    return true;
  }
  function decorate(id) {
    var drink = DISHES[id] && DISHES[id].cup;
    if (!drink && S.deko && (Math.random() < (kunstUntil > T ? 0.7 : (cfg.deko || 0)))) return id + "~deko";
    if (drink && S.zimt && ["kaffee", "cappuccino", "kakao"].indexOf(id) !== -1 && Math.random() < (cfg.zimt || 0)) return id + "~zimt";
    return id;
  }
  function makeOrder(who, n) {
    var pool = cfg.menu.filter(available), order = [], id, i;
    if (!pool.length) return null;
    if (cfg.lieblinge) {
      var own = "keks-" + who.sort;
      if (pool.indexOf(own) !== -1) { order.push({ code: decorate(own), done: false }); n--; }
      pool = pool.filter(function (x) { return DISHES[x].cup; });
    }
    for (i = 0; i < n && pool.length; i++) {
      var liked = who.likes.filter(function (k) { return pool.indexOf(k) !== -1; });
      var readyNow = up("tafel") ? pool.filter(function (k) { return k.indexOf("keks-") === 0 && ST.some(function (p) { return p.kind === "pos" && p.sort === k.slice(5) && p.n > 0; }); }) : [];
      id = readyNow.length && Math.random() < 0.5 ? pickOne(readyNow) : liked.length && Math.random() < 0.7 ? pickOne(liked) : pickOne(pool);
      if (cfg.hints && stat.arrived === 0) id = pool[0];
      if (cfg.hints && stat.arrived === 1 && pool.length > 1) id = pool[1];
      pool.splice(pool.indexOf(id), 1);
      order.push({ code: decorate(id), done: false });
    }
    return order.length ? order : null;
  }
  function boxOrder() {
    var sorts = cookieSorts().filter(function (s) { return available("keks-" + s); });
    if (!sorts.length) return null;
    var n = 2 + (Math.random() < 0.5 ? 1 : 0) + (cfg.ch >= 5 && Math.random() < 0.4 ? 1 : 0), list = [];
    for (var i = 0; i < n; i++) list.push(Math.random() < 0.6 && list.length ? list[0] : pickOne(sorts));
    return "box:" + list.sort().join(",");
  }
  function seatGuest(t, who, order, group) {
    var n = order.length;
    var max = (cfg.patience || 60) * (inTeam("the-sweetheart") ? 1.25 : 1) * (who.id === "the-sweetheart" ? 1.5 : 1) * (1 + 0.25 * (n - 1)) * (up("stuehle") ? 1.1 : 1) * (up("blumen") ? 1.05 : 1);
    if (group) max *= 1.3;
    var g = { who: who, table: t, state: "think", t: T, order: order, patience: max, patienceMax: max, plates: 0, cups: 0, says: who.hello, saysUntil: T + 2.6, born: T, group: group || null };
    if (cfg.events >= 2 && who.id === "dough-vinci" && cfg.menu.length > n && !group && t.kind === "table") g.changeAt = T + 9 + Math.random() * 5;
    t.cust = g; custs.push(g);
    stat.arrived++;
    sfx("gast");
    if (inTeam("the-sweetheart")) { var sh = chefs.filter(function (c) { return c.who === "the-sweetheart"; })[0]; if (sh && Math.random() < 0.5) chefSay(sh, pickOne(["Herzlich willkommen!", "Schön, dass du da bist!", "Setz dich, es kommt gleich!"])); }
    return g;
  }
  function newGuest() {
    var open = tables.filter(tableFree), th = S.theke, i, who, busy = custs.map(function (g) { return g.who; });
    var pool = CAST.filter(function (c) { return busy.indexOf(c) === -1; });
    if (!pool.length) pool = CAST.slice();
    // the takeaway counter
    if (th && !th.cust && (cfg.box || 0) > 0 && (Math.random() < cfg.box || !open.length)) {
      var code = boxOrder();
      if (code) {
        who = pickOne(pool);
        var order = [{ code: code, done: false }];
        if (Math.random() < 0.3) { var drinks = cfg.menu.filter(function (x) { return DISHES[x].cup; }); if (drinks.length) order.push({ code: decorate(pickOne(drinks)), done: false }); }
        seatGuest(th, who, order);
        return true;
      }
    }
    if (!open.length) return false;
    who = pickOne(pool);
    var n = 1 + (Math.random() < 0.55 ? 1 : 0) + (cfg.maxItems > 2 && Math.random() < 0.35 ? 1 : 0);
    n = Math.min(n, cfg.maxItems, cfg.menu.length);
    if (cfg.hints && stat.arrived === 0) n = 1;
    var ord = makeOrder(who, n);
    if (!ord) return false;
    seatGuest(pickOne(open), who, ord);
    return true;
  }
  function seatGroup() {
    var t = tables.filter(function (x) { return x.big; })[0];
    if (!t || t.cust) return;
    t.reserved = false;
    if (t.p + t.c > 0) { t.p = 0; t.c = 0; }
    var pair = CAST.slice().sort(function () { return Math.random() - 0.5; }).slice(0, 2);
    var pool = cfg.menu.filter(available), order = [];
    for (var i = 0; i < cfg.gruppe.n; i++) order.push({ code: decorate(pool[i % pool.length]), done: false });
    var g = seatGuest(t, pair[0], order, { other: pair[1] });
    g.says = "Wir hatten reserviert!";
    stat.gruppe = "da";
    say("Die Gruppe ist da: " + pair[0].name + " und " + pair[1].name + " bestellen " + order.length + " Sachen!");
  }
  function leave(g, angry) {
    var t = g.table, i = custs.indexOf(g);
    if (i !== -1) custs.splice(i, 1);
    t.cust = null;
    if (t.kind === "table") { t.p += g.plates; t.c += g.cups; }
    if (angry) {
      stat.lost++; stat.combo = 0;
      if (g.group) stat.gruppe = "weg";
      points(-30, t.cx, t.y - 10);
      rep(-0.6);
      say(g.who.name + " hat zu lange gewartet und ist gegangen. Das nächste Mal klappt's!");
      sfx("nein");
      return;
    }
    if (t.kind !== "table") return;
    var wa = S.washer;
    if (cfg.events >= 1 && g.who.id === "choc-noir" && wa && wa.state === "idle" && Math.random() < 0.7) {
      var room = (up("spueler1") ? 6 : 4) - wa.p - wa.c, n;
      n = Math.min(room, t.p); wa.p += n; t.p -= n; room -= n;
      n = Math.min(room, t.c); wa.c += n; t.c -= n;
      if (t.p + t.c === 0) say("Choc Noir hat sein Geschirr gleich selbst in den Geschirrspüler geräumt. Ordnung muss sein!");
    }
    if (cfg.events >= 2 && g.who.id === "dough-vinci" && Math.random() < (up("boden") ? 0.35 : 0.6)) {
      addSpill(t, true);
      say("Dough Vinci hat bunte Farbspuren hinterlassen. Wisch sie mit F auf!");
    }
  }
  function showOn() { return !!showState && T < showState.until; }
  function updateGuests(dt) {
    var i, g, slow = (focusOn() ? 0.4 : 1) * (showOn() ? 0 : 1);
    for (i = custs.length - 1; i >= 0; i--) {
      g = custs[i];
      if (g.state === "think" && T - g.t > (up("glocke") ? 1.2 : 2)) { g.state = "wait"; g.t = T; }
      else if (g.state === "wait") {
        if (!cfg.relaxed) g.patience -= dt * slow;
        if (g.changeAt && T > g.changeAt) {
          g.changeAt = 0;
          var open = g.order.filter(function (it) { return !it.done && it.code.indexOf("box:") !== 0; });
          var other = cfg.menu.filter(function (id) { return available(id) && !g.order.some(function (it) { return baseOf(it.code) === id; }); });
          if (open.length && other.length) {
            open[0].code = decorate(pickOne(other));
            talk(g, "Ich hab's mir anders überlegt!");
            g.patience = Math.min(g.patienceMax, g.patience + 12);
            say("Dough Vinci hat seine Bestellung geändert: Schau auf den Zettel.");
            sfx("gast");
          }
        }
        if (!cfg.relaxed && g.patience <= 0) leave(g, true);
      } else if (g.state === "eat") {
        if (g.spillAt && T > g.spillAt) {
          g.spillAt = 0; addSpill(g.table, false);
          talk(g, "Ups … das war keine Absicht!");
          var bb = chefs.filter(function (c) { return c.who === "biscoff-break"; })[0];
          if (bb) { chefSay(bb, "Ups, das war mein Kaffee! Ich wische!"); say("Biscoff Break hat Kaffee verschüttet und wischt es gleich selbst auf."); }
          else say("Biscoff Break hat seinen Kaffee verschüttet. Wisch die Pfütze mit F auf!");
        }
        if (T - g.t > TM.eat) leave(g, false);
      }
    }
    // new guests: waves, the group, and the normal stream
    if (cfg.gruppe && playT >= cfg.gruppe.at && stat.gruppe === "") seatGroup();
    if (waveQueue.length && playT >= waveQueue[0]) { if (newGuest()) waveQueue.shift(); else waveQueue[0] = playT + 1; }
    var closing = !(cfg.endless || cfg.relaxed) && playT > cfg.time - 12;
    if (playT >= nextGuest && !closing) {
      var quick = cfg.endless ? Math.max(0.45, 1 - 0.1 * (wave - 1)) : 1;
      if (cfg.wellen) quick *= 2.4;
      if (showOn() && inTeam("charming-churro")) quick *= 0.7;
      if (newGuest()) nextGuest = playT + between(cfg.gap[0], cfg.gap[1]) * quick;
      else nextGuest = playT + 1.5;
    }
    for (i = 0; i < spills.length; i++) if (spills[i].kind === "spill" && T - spills[i].t > 14) { rep(-0.012 * dt); }
    stat.spillSecs += spills.filter(function (s) { return s.kind === "spill"; }).length * dt;
  }

  /* ---------- the machines run by themselves ---------- */
  function updateStations(dt) {
    var burn = cfg.burn + (up("eieruhr") ? 4 : 0) + (cfg.relaxed ? 30 : 0);
    var guard = inTeam("choc-noir");
    ST.forEach(function (st) {
      if (st.kind === "stove") {
        if (st.pot === "cooking" && T - st.t >= TM.cook) { st.pot = "ready"; st.t = T; sfx("topf"); say("Die Suppe ist fertig! Hol sie mit einem Teller, bevor sie anbrennt."); }
        else if (st.pot === "ready" && T - st.t >= burn) { st.pot = "burnt"; burnt(st, "Die Suppe ist angebrannt!"); }
      } else if (st.kind === "pfanne") {
        if (st.pan === "cooking" && T - st.t >= TM.pan) { st.pan = "ready"; st.t = T; sfx("topf"); say((st.what === "pancake" ? "Die Pancakes sind" : "Das Spiegelei ist") + " fertig! Mit einem Teller abholen."); }
        else if (st.pan === "ready" && T - st.t >= burn) { st.pan = "burnt"; burnt(st, "In der Pfanne ist etwas angebrannt!"); }
      } else if (st.kind === "coffee" || st.kind === "kakao") {
        if (st.state === "brewing" && T - st.t >= (st.kind === "coffee" ? TM.brew : TM.kakao)) { st.state = "ready"; sfx("kaffee"); }
      } else if (st.kind === "mixer") {
        if (st.state === "running" && T - st.t >= TM.mix) { st.state = "done"; sfx("tick"); }
      } else if (st.kind === "oven") {
        if (st.state === "baking" && T - st.t >= TM.bake) {
          st.state = "ready"; st.t = T; sfx("ofen");
          var n = st.what === "croissant" ? 4 : BATCH;
          stat.baked += SORT[st.what] ? n : 0;
          if (SORT[st.what]) { stat.sorts[st.what] = true; cnt("gebacken", n); save.cnt["sorte-" + st.what] = 1; if (phase === "prep") stat.prepTrays++; }
          say((st.what === "croissant" ? "Die Croissants sind" : "Die Cookies sind") + " fertig! Heraus damit, bevor sie anbrennen.");
        } else if (st.state === "ready" && T - st.t >= burn + 4 && !guard) { st.state = "burnt"; burnt(st, "Oh nein, ein Blech ist angebrannt!"); }
      } else if (st.kind === "washer") {
        if (st.state === "running" && T - st.t >= cfg.wash * (up("spueler2") ? 0.67 : 1)) {
          st.state = "done"; st.cp = st.p; st.cc = st.c;
          stat.washed += st.p + st.c; points(10 * (st.p + st.c), st.x + 60, FLOOR + 20);
          st.p = st.c = 0;
          sfx("spueler"); say("Der Geschirrspüler ist fertig. Ausräumen und ins Regal stellen!");
        }
      } else if (st.kind === "deko") {
        if (st.item && !st.item.deko && inTeam("dough-vinci") && T - st.since > 0.8) {
          st.item.deko = true; stat.team++; sfx("gut");
          var dv = chefs.filter(function (c) { return c.who === "dough-vinci"; })[0];
          if (dv) { dv.tasks++; chefSay(dv, pickOne(["Voilà, ein Meisterwerk!", "Kunst zum Essen!", "Noch ein Tupfer Rosa …", "Perfekt verziert!"])); }
        }
      }
      // Choc Noir keeps an eye on everything that is ready
      if (guard && (st.kind === "stove" && st.pot === "ready" || st.kind === "pfanne" && st.pan === "ready") && T - st.t > burn - 2) {
        st.t = T - burn * 0.4; stat.team++;
        var cn = chefs.filter(function (c) { return c.who === "choc-noir"; })[0];
        if (cn) { cn.tasks++; chefSay(cn, "Ich halte es warm. Hol es ab!"); }
      }
    });
    var co = S.coffee, wa = S.washer, pot = S.stove;
    if (co && wa && pot && co.state === "brewing" && wa.state === "running" && pot.pot === "cooking") stat.multi = true;
    if (S.plates && wa && (S.plates.n === 0 || stock.cups === 0) && T - warnAt > 12 && wa.state !== "running" && phase === "play") {
      warnAt = T; stat.warnings++;
      say(S.plates.n === 0 ? "Achtung: keine sauberen Teller mehr! Tische abräumen und den Geschirrspüler starten." : "Achtung: keine sauberen Tassen mehr! Tische abräumen und den Geschirrspüler starten.");
    }
  }
  function burnt(st, text) {
    stat.burnt++; stat.combo = 0;
    points(-10, st.x + st.w / 2, FLOOR + 20); rep(-0.15);
    sfx("rauch"); say(text + " Herausnehmen, in den Abfalleimer und nochmal.");
  }

  /* ---------- special events of a shift ---------- */
  function planEvents() {
    events = [];
    var tm = cfg.time || 240, ex = cfg.extra || [];
    if (ex.indexOf("inspektion") !== -1) events.push({ at: tm * 0.62, run: startInspection });
    if (ex.indexOf("kunst") !== -1 && S.deko) events.push({ at: tm * 0.35, run: function () { kunstUntil = T + 45; say("Dough Vinci hat eine Idee: Für eine Weile wollen alle verzierte Teller. Sie bringen doppelt Trinkgeld!"); sfx("show"); } });
    if (ex.indexOf("spur") !== -1) events.push({ at: tm * 0.3, run: startSpur });
    if (ex.indexOf("auftritt") !== -1) events.push({ at: tm * 0.5, run: function () { startShow(true); } });
    if (ex.indexOf("kaputt") !== -1) { events.push({ at: tm * 0.28, run: breakSomething }); events.push({ at: tm * 0.66, run: breakSomething }); }
    if (ex.indexOf("lieferung") !== -1) events.push({ at: tm * 0.4, run: startDelivery });
    if ((cfg.events || 0) >= 1 && !inTeam("the-sweetheart") && cfg.story && cfg.ch >= 3 && Math.random() < 0.5) events.push({ at: tm * 0.55, run: sweetheartHelps, busy: true });
  }
  function runEvents() {
    for (var i = events.length - 1; i >= 0; i--) {
      var e = events[i];
      if (playT < e.at) continue;
      if (e.busy && custs.filter(function (g) { return g.state === "wait"; }).length < 2 && playT < e.at + 30) continue;
      events.splice(i, 1);
      try { e.run(); } catch (err) { if (window.console) window.console.error(err); }
    }
  }
  function startInspection() {
    inspector = { t0: T, done: false };
    say("Choc Noir kommt zur Inspektion! Er schaut sich mit der Lupe überall um …");
    sfx("glocke");
  }
  function finishInspection() {
    var score = 100, dirty = 0;
    tables.forEach(function (t) { dirty += t.p + t.c; });
    ST.forEach(function (s) { if (s.kind === "slot" && s.item && s.item.t === "dirty") dirty += 2; if (s.pot === "burnt" || s.state === "burnt" || s.pan === "burnt") score -= 20; });
    score -= spills.filter(function (s) { return s.kind === "spill"; }).length * 15 + dirty * 6;
    stat.inspect = clamp(score, 0, 100);
    inspector.done = true; inspector.until = T + 4;
    if (stat.inspect >= 90) { say("Choc Noir: «Tadellos. " + stat.inspect + " % Sauberkeit.» Er nickt zufrieden."); points(150, 400, 300, "Inspektion"); sfx("fokus"); }
    else if (stat.inspect >= 60) { say("Choc Noir: «" + stat.inspect + " %. Nicht schlecht, aber ich habe Krümel gesehen.»"); points(60, 400, 300, "Inspektion"); sfx("gut"); }
    else { say("Choc Noir: «" + stat.inspect + " %. Hier muss dringend geputzt werden!»"); sfx("nein"); }
  }
  function startSpur() {
    var jars = ST.filter(function (j) { return j.kind === "jar" && j.n > 0; });
    if (!jars.length) return;
    var j = pickOne(jars); j.fehlt = true;
    var a = areas[j.area] || areas[0], x = clamp(a.x0 + 40 + Math.random() * (a.x1 - a.x0 - 80), 40, W - 40), y = 410 + Math.random() * 30;
    for (var k = 0; k < 20 && !free(x, y); k++) { x = a.x0 + 30 + Math.random() * (a.x1 - a.x0 - 60); y = 380 + Math.random() * 80; }
    spills.push({ kind: "spur", name: "Spur", x: x - 18, y: y - 12, w: 36, h: 24, t: T, seed: Math.random() * 40 });
    say("Die Zutaten «" + JARS[j.what].kurz + "» sind verschwunden! Da funkelt eine Spur am Boden: hingehen und F drücken.");
    sfx("glocke");
  }
  function breakSomething() {
    var list = ST.filter(function (s) { return ["coffee", "kakao", "mixer", "oven", "washer"].indexOf(s.kind) !== -1 && !s.kaputt && (s.state === "empty" || s.state === "idle"); });
    if (!list.length) return;
    var s = pickOne(list); s.kaputt = true;
    say(s.name + " raucht und macht komische Geräusche! Hingehen und mit F reparieren.");
    sfx("rauch");
  }
  function startDelivery() {
    var a = areas[0], x = a.x0 + Math.min(70, (a.x1 - a.x0) / 2), y = 440;
    for (var k = 0; k < 20 && !free(x, y); k++) { x = a.x0 + 30 + Math.random() * (a.x1 - a.x0 - 60); y = 400 + Math.random() * 60; }
    spills.push({ kind: "kiste", name: "Lieferkiste", x: x - 20, y: y - 16, w: 40, h: 32, t: T });
    say("Die Lieferung ist da! Kiste nehmen und ins Regal räumen.");
    sfx("glocke");
  }
  function startShow(surprise) {
    showState = { t0: T, until: T + 8 };
    sfx("show");
    if (surprise) {
      say("Überraschung! Charming Churro gibt eine kleine Vorstellung. Alle sind begeistert, und es kommen neue Gäste.");
      for (var i = 0; i < 3; i++) waveQueue.push(playT + 1 + i * 1.5);
      waveQueue.sort(function (a, b) { return a - b; });
    } else say("Charming Churro tritt auf! Alle Gäste schauen zu und warten ganz geduldig.");
    rep(0.15); stat.team += inTeam("charming-churro") ? 1 : 0;
    var cc = chefs.filter(function (c) { return c.who === "charming-churro"; })[0];
    if (cc) cc.tasks++;
  }
  function sweetheartHelps() {
    if (chefs.some(function (c) { return c.who === "the-sweetheart"; })) return;
    var c = newChef("the-sweetheart", areas[areas.length - 1].x1 - 60, 420, "dishes");
    c.until = T + 40; c.guest = true;
    chefs.push(c);
    chefSay(c, "Ich helfe kurz mit!");
    say("Sweetheart kommt vorbei und hilft beim Abräumen. Wie lieb!");
  }

  /* ---------- the helper that knows what to do next ----------
     plan(mode) looks at the café and names the next sensible step for the loaded cook:
     mode "all" (the tips and ?auto=1), "drinks" (Biscoff Break), "dishes" (Sweetheart), "guard" (Choc Noir). */
  function demand() {
    var list = [];
    custs.filter(function (g) { return g.state === "wait" || g.state === "think"; }).sort(function (a, b) { return a.patience - b.patience; })
      .forEach(function (g) { g.order.forEach(function (it) { if (!it.done) list.push({ code: it.code, target: g.table, wait: g.state === "wait" }); }); });
    if (S.korb) S.korb.list.forEach(function (l) { if (!l.done) list.push({ code: l.code, target: S.korb, wait: true }); });
    if (cfg.gruppe && stat.gruppe === "" && playT > cfg.gruppe.at - 50) {
      var pool = cfg.menu.filter(available);
      for (var i = 0; i < cfg.gruppe.n; i++) list.push({ code: pool[i % pool.length], target: null, wait: false, soon: true });
    }
    return list;
  }
  function targetFor(code, list) {
    list = list || demand();
    for (var i = 0; i < list.length; i++) if (list[i].code === code && list[i].wait && list[i].target) return list[i].target;
    return null;
  }
  function slots() { return ST.filter(function (s) { return s.kind === "slot"; }); }
  function act(st, key) { return st ? { st: st, key: key } : null; }
  function park() { var s = slots().filter(function (x) { return !x.item; })[0]; return s ? act(s, "e") : act(S.bin, "e"); }
  function machines(kind) { return ST.filter(function (s) { return s.kind === kind && !s.kaputt; }); }
  function stockOf(sort) { var n = 0; ST.forEach(function (p) { if (p.kind === "pos" && p.sort === sort && T >= p.hot) n += p.n; }); return n; }
  function comingOf(sort) {
    var n = 0, batch = sort === "croissant" ? 4 : BATCH;
    ST.forEach(function (s) {
      if (s.kind === "pos" && s.sort === sort && T < s.hot) n += s.n;
      if (s.kind === "oven" && s.what === sort && s.state !== "burnt") n += batch;
      if (s.kind === "form" && s.item && s.item.id === sort) n += batch;
      if (s.kind === "mixer" && s.what === sort) n += batch;
      if (s.kind === "slot" && s.item && (s.item.t === "zut" || s.item.t === "teig" || s.item.t === "roh" || s.item.t === "blech") && s.item.id === sort) n += batch;
    });
    chefs.forEach(function (c) { var it = c === ME ? carry : c.carry; if (it && (it.t === "zut" || it.t === "teig" || it.t === "roh" || it.t === "blech") && it.id === sort) n += batch; });
    return n;
  }
  function wantedOf(sort, list) {
    var n = 0;
    list.forEach(function (d) {
      if (d.code.indexOf("box:") === 0) n += boxSorts(d.code).filter(function (x) { return x === sort; }).length;
      else if (baseOf(d.code) === "keks-" + sort || (sort === "croissant" && baseOf(d.code) === "croissant")) n++;
    });
    return n;
  }
  function posWith(sort) { return ST.filter(function (p) { return p.kind === "pos" && p.sort === sort && p.n > 0 && T >= p.hot; })[0] || null; }
  function sourceNow(m) {
    if (m === "kuchen") return S.cake;
    if (m === "broetchen" || m === "kaese") return S["crate-" + m];
    if (m === "suppe") return S.stove && S.stove.pot === "ready" ? S.stove : null;
    if (m === "spiegelei" || m === "pancake") return S.pfanne && S.pfanne.pan === "ready" && S.pfanne.what === m ? S.pfanne : null;
    if (m.indexOf("keks-") === 0) return posWith(m.slice(5));
    if (m === "croissant") return posWith("croissant");
    if (S.board && S.board.item && S.board.item.chopped && S.board.item.id === m) return S.board;
    return slots().filter(function (s) { return s.item && s.item.t === "ing" && s.item.chopped && s.item.id === m; })[0] || null;
  }
  function isCut(m) { return !!INGS[m] && INGS[m].chop; }
  /* Is there a place on the cooling racks for one more tray of this sort (counting what is on its way)? */
  var WIP = ["zut", "teig", "roh", "blech"];
  function rackRoom(sort) {
    var racks = ST.filter(function (p) { return p.kind === "pos" && !p.vitrine; });
    if (racks.some(function (p) { return p.sort === sort && p.n + BATCH <= BATCH * 3; })) return true;
    if (ST.some(function (p) { return p.kind === "pos" && p.vitrine && p.sort === sort; })) return true;
    var empty = racks.filter(function (p) { return !p.sort; }).length, coming = {};
    ST.forEach(function (s) {
      if ((s.kind === "oven" || s.kind === "mixer") && s.what) coming[s.what] = 1;
      if (s.kind === "form" && s.item) coming[s.item.id] = 1;
      if (s.kind === "slot" && s.item && WIP.indexOf(s.item.t) !== -1) coming[s.item.id] = 1;
    });
    chefs.forEach(function (c) { var it = c === ME ? carry : c.carry; if (it && WIP.indexOf(it.t) !== -1) coming[it.id] = 1; });
    var need = Object.keys(coming).filter(function (x) { return x !== sort && x !== "pancake" && !racks.some(function (p) { return p.sort === x; }); }).length;
    return empty - need >= 1;
  }
  function hasPlace(it) {
    if (!it) return false;
    if (it.t === "blech") return ST.some(function (p) { return p.kind === "pos" && ((p.sort === it.id && p.n + it.n <= BATCH * 3) || (!p.sort && !p.vitrine)); });
    if (it.t === "roh") return machines("oven").some(function (o) { return o.state === "empty"; });
    if (it.t === "zut") return machines("mixer").some(function (m) { return m.state === "empty"; });
    if (it.t === "teig") return it.id === "pancake" ? !!(S.pfanne && S.pfanne.pan === "empty") : !!(S.form && !S.form.item);
    return it.t === "burnt";
  }
  function freeSlot() { return slots().some(function (s) { return !s.item; }); }
  function jarFor(what) { var j = S["jar-" + what]; return j && j.n > 0 && !j.fehlt ? j : null; }
  /* Start making something that is missing (a cookie sort, pancakes, an egg, soup, chopped things). */
  function produce(m, list) {
    var mixer = machines("mixer")[0];
    if (isCut(m)) return S.board && !S.board.item ? act(S["crate-" + m], "e") : null;
    if (m === "suppe" && S.stove && S.stove.pot === "empty") { ME.forPot = true; return act(S["crate-tomate"], "e"); }
    if (m === "spiegelei") return S.pfanne && S.pfanne.pan === "empty" && S["crate-ei"] && S["crate-ei"].n > 0 ? act(S["crate-ei"], "e") : null;
    if (m === "pancake") {
      if (!S.pfanne || S.pfanne.pan !== "empty") return null;
      var parked = slots().filter(function (s) { return s.item && s.item.t === "teig" && s.item.id === "pancake"; })[0];
      if (parked) return act(parked, "e");
      if (mixer && mixer.state === "done" && mixer.what === "pancake") return act(mixer, "e");
      if (mixer && mixer.state === "empty" && jarFor("pancake")) return act(jarFor("pancake"), "e");
      return null;
    }
    var sort = m.indexOf("keks-") === 0 ? m.slice(5) : m === "croissant" ? "croissant" : null;
    if (!sort) return null;
    if (vitrineOnly(sort)) return null;
    if (stockOf(sort) + comingOf(sort) >= wantedOf(sort, list)) return null;
    if (!rackRoom(sort)) return null;
    if (sort === "croissant") return machines("oven").some(function (o) { return o.state === "empty"; }) && jarFor("croissant") ? act(jarFor("croissant"), "e") : null;
    if (mixer && mixer.state === "empty" && jarFor(sort)) return act(jarFor(sort), "e");
    return null;
  }
  function dishJob(urgent) {
    var wa = S.washer, i;
    if (!wa) return null;
    if (wa.kaputt) return act(wa, "f");
    if (wa.state === "done") return act(wa, "e");
    for (i = 0; i < tables.length; i++) if (tables[i].p + tables[i].c > 0) return act(tables[i], "e");
    var s = slots().filter(function (x) { return x.item && x.item.t === "dirty"; })[0];
    if (s && wa.state === "idle" && wa.p + wa.c < (up("spueler1") ? 6 : 4)) return act(s, "e");
    if (wa.state === "idle" && wa.p + wa.c > 0 && (urgent || wa.p + wa.c >= 3 || S.plates.n <= 1 || stock.cups <= 1)) return act(wa, "f");
    return null;
  }
  function goalFor(plate, need) {
    for (var i = 0; i < need.length; i++) {
      var n = needsOf(baseOf(need[i]));
      if (n.length && plate.items.every(function (k) { return n.indexOf(k) !== -1; })) return need.splice(i, 1)[0];
    }
    return null;
  }
  function routeCup(c, list) {
    var code = codeOf(c), st = targetFor(code, list);
    if (st) return act(st, "e");
    var want = list.map(function (d) { return d.code; });
    if (c.drink === "kaffee" && !c.zimt && S.milch && want.some(function (w) { return baseOf(w) === "cappuccino"; })) return act(S.milch, "e");
    if (!c.zimt && S.zimt && want.indexOf(c.drink + "~zimt") !== -1) return act(S.zimt, "e");
    if (c.drink === "kaffee" && c.zimt === undefined && S.milch && want.indexOf("cappuccino~zimt") !== -1) return act(S.milch, "e");
    return null;
  }
  function plan(mode) {
    mode = mode || "all";
    var c = carry, list = demand(), need = list.map(function (d) { return d.code; }), i, st, goal, miss, job, it;
    var wa = S.washer, pot = S.stove, bd = S.board, sl = slots(), all = mode === "all";
    function missing(plate, id) { return needsOf(baseOf(id)).filter(function (k) { return plate.items.indexOf(k) === -1; }); }
    if (phase === "prep" && all && prepDone()) return act(S.schild, "e");
    if (c) {
      if (c.t === "dirty") { if (wa && wa.state === "idle" && wa.p + wa.c < (up("spueler1") ? 6 : 4) && !wa.kaputt) return act(wa, "e"); if (wa && wa.state === "idle" && !wa.kaputt) return act(wa, "f"); return park(); }
      if (c.t === "clean") return S.plates ? act(S.plates, "e") : park();
      if (c.t === "burnt") return act(S.bin, "e");
      if (c.t === "kiste") return act(ST.filter(function (j) { return j.kind === "jar"; })[0], "e");
      if (c.t === "cup") { job = routeCup(c, list); return job || (mode === "drinks" ? (freeSlot() ? park() : act(S.bin, "e")) : park()); }
      if (c.t === "tablett") { for (i = 0; i < c.items.length; i++) { st = targetFor(codeOf(c.items[i]), list); if (st) return act(st, "e"); } return park(); }
      if (c.t === "zut") { st = machines("mixer").filter(function (m) { return m.state === "empty"; })[0]; return st ? act(st, "e") : act(S["jar-" + c.id], "e"); }
      if (c.t === "teig") {
        if (c.id === "pancake") return S.pfanne && S.pfanne.pan === "empty" ? act(S.pfanne, "e") : park();
        return S.form && !S.form.item ? act(S.form, "e") : park();
      }
      if (c.t === "roh") { st = machines("oven").filter(function (o) { return o.state === "empty"; })[0]; return st ? act(st, "e") : park(); }
      if (c.t === "blech") {
        st = ST.filter(function (p) { return p.kind === "pos" && p.sort === c.id && p.n + c.n <= BATCH * 3; })[0] || ST.filter(function (p) { return p.kind === "pos" && !p.sort && !p.vitrine; })[0];
        return st ? act(st, "e") : park();
      }
      if (c.t === "ing") {
        if (c.id === "ei") return S.pfanne && S.pfanne.pan === "empty" ? act(S.pfanne, "e") : park();
        if (c.id === "tomate" && !c.chopped && ME.forPot && pot && pot.pot === "empty") return act(pot, "e");
        if (INGS[c.id].chop && !c.chopped) return bd && !bd.item ? act(bd, "e") : park();
        st = sl.filter(function (s) { return s.item && s.item.t === "plate" && fits(s.item, c.id); })[0];
        return st ? act(st, "e") : park();
      }
      if (c.t === "box") {
        var targets = list.filter(function (d) { return d.code.indexOf("box:") === 0; });
        var cc = codeOf(c);
        for (i = 0; i < targets.length; i++) {
          var wantS = boxSorts(targets[i].code), have = c.items.slice(), ok = true;
          have.forEach(function (s) { var k = wantS.indexOf(s); if (k < 0) ok = false; else wantS.splice(k, 1); });
          if (!ok) continue;
          if (!wantS.length && targets[i].target && targets[i].code === cc) return act(targets[i].target, "e");
          for (var k2 = 0; k2 < wantS.length; k2++) { st = posWith(wantS[k2]); if (st) return act(st, "e"); }
          return freeSlot() ? park() : null;
        }
        return c.items.length ? park() : act(S.boxen || S.bin, "e");
      }
      if (c.t === "plate") {
        if (c.meal) {
          var pc = codeOf(c);
          st = targetFor(pc, list); if (st) return act(st, "e");
          if (!c.deko && S.deko && !S.deko.item && need.indexOf(pc + "~deko") !== -1) return act(S.deko, "e");
          return park();
        }
        goal = goalFor(c, need.slice());
        if (!goal) return c.items.length ? act(S.bin, "e") : act(S.plates, "e");
        miss = missing(c, goal);
        for (i = 0; i < miss.length; i++) { st = sourceNow(miss[i]); if (st) return act(st, "e"); }
        return park();
      }
      return null;
    }
    ME.forPot = false;
    if (mode === "dishes") return dishJob(true);
    if (mode === "guard" || all) {
      for (i = 0; i < ST.length; i++) { st = ST[i]; if (st.pot === "burnt" || st.state === "burnt" || st.pan === "burnt") return act(st, "e"); }
      st = machines("oven").filter(function (o) { return o.state === "ready"; })[0];
      if (st && ST.some(function (p) { return p.kind === "pos" && (!p.sort && !p.vitrine || p.sort === st.what); })) return act(st, "e");
      st = spills.filter(function (s) { return s.kind === "spur"; })[0]; if (st) return act(st, "f");
      st = ST.filter(function (s) { return s.kaputt; })[0]; if (st) return act(st, "f");
      if (mode === "guard") return null;
    }
    if (mode === "drinks") {
      for (i = 0; i < list.length; i++) {
        var b = baseOf(list[i].code);
        if (!DISHES[b] || !DISHES[b].cup || !list[i].wait) continue;
        if (b === "kaffee" || b === "cappuccino") { st = S.coffee; if (st && !st.kaputt) { if (st.state === "ready") return act(st, "e"); if (st.state === "empty" && stock.cups > 0) return act(st, "f"); } }
        if (b === "kakao") { st = S.kakao; if (st && !st.kaputt) { if (st.state === "ready") return act(st, "e"); if (st.state === "empty" && stock.cups > 0) return act(st, "f"); } }
        if (b === "saft" && S.juice && stock.cups > 0) return act(S.juice, "e");
        if (b === "limonade" && S.limo && stock.cups > 0) return act(S.limo, "e");
      }
      st = sl.filter(function (s) { return s.item && s.item.t === "cup" && targetFor(codeOf(s.item), list); })[0];
      return st ? act(st, "e") : null;
    }
    // everything else ("all")
    if (spills.length) { st = spills.filter(function (s) { return s.kind === "spill"; })[0]; if (st) return act(st, "f"); st = spills.filter(function (s) { return s.kind === "kiste"; })[0]; if (st) return act(st, "e"); }
    if (bd && bd.item && !bd.item.chopped) return act(bd, "f");
    if (S.form && S.form.item && S.form.item.t === "teig") return act(S.form, "f");
    if (S.form && S.form.item && S.form.item.t === "roh" && machines("oven").some(function (o) { return o.state === "empty"; })) return act(S.form, "e");
    st = machines("mixer")[0];
    if (st && st.state === "loaded") return act(st, "f");
    if (st && st.state === "done" && (st.what === "pancake" ? S.pfanne && S.pfanne.pan === "empty" : S.form && !S.form.item)) return act(st, "e");
    if (S.deko && S.deko.item && !S.deko.item.deko && !inTeam("dough-vinci")) return act(S.deko, "f");
    if (S.deko && S.deko.item && S.deko.item.deko) return act(S.deko, "e");
    ["coffee", "kakao"].forEach(function (k) { if (!job && S[k] && S[k].state === "ready" && need.some(function (w) { return baseOf(w) === S[k].drink || (k === "coffee" && baseOf(w) === "cappuccino"); })) job = act(S[k], "e"); });
    if (job) return job;
    for (i = 0; i < sl.length; i++) {
      it = sl[i].item;
      if (finished(it) && targetFor(codeOf(it), list)) return act(sl[i], "e");
      if (it && it.t === "plate" && it.meal && !it.deko && S.deko && !S.deko.item && need.indexOf(codeOf(it) + "~deko") !== -1) return act(sl[i], "e");
      if (it && it.t === "cup" && routeCup(it, list)) return act(sl[i], "e");
      if (it && it.t === "box" && list.some(function (d) { return d.code.indexOf("box:") === 0; })) return act(sl[i], "e");
      if (it && (WIP.indexOf(it.t) !== -1 || it.t === "burnt") && hasPlace(it)) return act(sl[i], "e");
    }
    if (S.coffee && S.coffee.state !== "empty") { need = need.filter(function (w) { return baseOf(w) !== "kaffee"; }); }
    if (S.plates && (S.plates.n === 0 || stock.cups === 0) && (job = dishJob(true))) return job;
    for (i = 0; i < sl.length; i++) {
      it = sl[i].item;
      if (!it || it.t !== "plate" || it.meal) continue;
      goal = goalFor(it, need.slice());
      if (!goal) continue;
      miss = missing(it, goal);
      if (miss.some(function (m) { return !!sourceNow(m); })) return act(sl[i], "e");
      for (var k = 0; k < miss.length; k++) { job = produce(miss[k], list); if (job) return job; }
    }
    for (i = 0; i < list.length; i++) {
      var code = list[i].code, base = baseOf(code);
      if (code.indexOf("box:") === 0) {
        var sorts = boxSorts(code);
        if (S.boxen && sorts.some(function (s) { return stockOf(s) > 0; }) && (freeSlot() || list[i].wait)) return act(S.boxen, "e");
        for (k = 0; k < sorts.length; k++) { job = produce("keks-" + sorts[k], list); if (job) return job; }
        continue;
      }
      if (!list[i].wait && !list[i].soon) continue;
      if (base === "kaffee" || base === "cappuccino") { if (S.coffee && S.coffee.state === "empty" && stock.cups > 0 && !S.coffee.kaputt) return act(S.coffee, "f"); if (S.coffee && S.coffee.kaputt) return act(S.coffee, "f"); continue; }
      if (base === "kakao") { if (S.kakao && S.kakao.state === "empty" && stock.cups > 0 && !S.kakao.kaputt) return act(S.kakao, "f"); if (S.kakao && S.kakao.kaputt) return act(S.kakao, "f"); continue; }
      if (base === "saft") { if (S.juice && stock.cups > 0) return act(S.juice, "e"); continue; }
      if (base === "limonade") { if (S.limo && stock.cups > 0) return act(S.limo, "e"); continue; }
      var needs = needsOf(base);
      if (needs.some(function (m) { return !sourceNow(m) && !isCut(m) && m !== "broetchen" && m !== "kaese" && m !== "kuchen"; })) {
        for (k = 0; k < needs.length; k++) if (!sourceNow(needs[k])) { job = produce(needs[k], list); if (job) return job; }
        if (needs.every(function (m) { return m.indexOf("keks-") === 0 || m === "croissant" || m === "pancake" || m === "spiegelei"; })) continue;
      }
      if (S.plates && S.plates.n > 0 && freeSlot()) return act(S.plates, "e");
    }
    if (bd && bd.item && bd.item.chopped) return act(bd, "e");
    if (cfg.ziel && cfg.ziel.art === "backen" && stat.baked < cfg.ziel.n) {          // a baking goal: keep the oven busy
      var mx = machines("mixer")[0], sorts2 = bakedSorts().slice().sort(function (a, b) { return (stat.sorts[a] ? 1 : 0) - (stat.sorts[b] ? 1 : 0) || stockOf(a) - stockOf(b); });
      if (mx && mx.state === "empty") for (i = 0; i < sorts2.length; i++) if (jarFor(sorts2[i]) && ST.some(function (p) { return p.kind === "pos" && (!p.sort || p.sort === sorts2[i]) && p.n < BATCH * 2; })) return act(jarFor(sorts2[i]), "e");
    }
    return dishJob(false);
  }
  /* In the preparation: is there anything sensible left to prepare? (for the tips and ?auto=1) */
  function prepDone() {
    if (T - stat.prepT0 > 120) return true;
    var sorts = bakedSorts(), mixer = S.mixer;
    if (!sorts.length) return true;
    var list = demand();
    var stocked = sorts.every(function (s) { return stockOf(s) + comingOf(s) >= Math.max(BATCH, wantedOf(s, list)) || !rackRoom(s) || !jarFor(s); });
    return stocked && (!mixer || mixer.state === "empty") && ST.every(function (o) { return o.kind !== "oven" || o.state === "empty"; }) && !carry;
  }
  function prepPlan() {
    var c = carry, i, st;
    if (c) return plan("all");
    st = machines("oven").filter(function (o) { return o.state === "ready"; })[0]; if (st) return act(st, "e");
    if (S.form && S.form.item && S.form.item.t === "teig") return act(S.form, "f");
    if (S.form && S.form.item && S.form.item.t === "roh" && machines("oven").some(function (o) { return o.state === "empty"; })) return act(S.form, "e");
    var m = S.mixer;
    if (m && m.state === "loaded") return act(m, "f");
    if (m && m.state === "done" && S.form && !S.form.item) return act(m, "e");
    var sorts = bakedSorts();
    var list = demand();
    for (i = 0; i < sorts.length; i++) if (stockOf(sorts[i]) + comingOf(sorts[i]) < Math.max(BATCH, wantedOf(sorts[i], list)) && m && m.state === "empty" && jarFor(sorts[i]) && rackRoom(sorts[i])) return act(jarFor(sorts[i]), "e");
    if (prepDone()) return act(S.schild, "e");
    return null;
  }
  function press(key, st) {
    if (!st || lock || (phase !== "play" && phase !== "prep")) return;
    var o = options(st);
    if (o[key]) o[key].run();
    else if (key === "e" && !o.e && o.f && !o.hint) say("Hier hilft die Taste F: " + o.f.text + ".");
    else if (o.hint) say(o.hint);
  }
  function botStep(mode) {
    if (lock || T < ME.botWait) return;
    var a = mode === "prep" ? prepPlan() : plan(mode);
    if (!a || !a.st) { ME.botGoal = null; idle(); return; }
    if (rectDist(P.x, P.y, a.st) <= 30) { var before = carry; press(a.key, a.st); ME.botWait = T + (ME === main() ? 0.22 : 0.45); ME.botGoal = null; P.path = null; if (before === carry && !lock && ME !== main()) ME.botWait = T + 1.2; return; }
    if (ME.botGoal !== a.st || !P.path) { ME.botGoal = a.st; walkTo(a.st); if (!P.path) ME.botWait = T + 0.4; }
  }
  /* Helpers without work stand near their place. */
  function idle() {
    if (ME === main() || P.path) return;
    var home = ME.who === "biscoff-break" ? (S.coffee || S.kakao || S.juice || S.limo) : ME.who === "the-sweetheart" ? S.washer : ME.who === "choc-noir" ? (S.oven0 || S.stove || S.pfanne || S.washer) : null;
    if (!home) return;
    var spot = { x: home.x + home.w / 2 + (ME.who === "choc-noir" ? 30 : -24), y: FLOOR + 46 };
    if (Math.hypot(P.x - spot.x, P.y - spot.y) > 30) { var path = findPath([spot]); if (path) { P.path = path; P.then = null; } }
  }

  /* ---------- running a shift ---------- */
  var TASTEN = window.DarlingsTasten || null, fullOn = false;
  var GLAS = { pfeile: "alle", leer: "Leertaste", extra: [
    { key: "f", label: "F", text: "machen", name: "F: schneiden, kochen, starten, wischen" },
    { key: "r", label: "R", text: "Rezepte", name: "R: Rezeptbuch" },
    { key: "q", label: "Q", text: "Fokus", name: "Q: Gold-Fokus" }] };
  var GLAS_EIN = { pfeile: "alle", leer: "Leertaste" };
  function show(id) {
    ["start", "level", "hilfe", "rezepte", "pause", "ergebnis"].concat(GOLD.menue ? GOLD.menue.panels : []).forEach(function (n) { if ($(n)) $(n).hidden = n !== id; });
    document.body.classList.toggle("is-live", phase === "play" || phase === "pause" || phase === "prep" || phase === "arrange");
    syncTouch();
    if (id) {
      var first = $(id).querySelector(".btn--big:not([hidden]):not([disabled])") || menuItems()[0];
      if (first) { try { first.focus({ preventScroll: true }); } catch (err) {} }
    }
  }
  function syncTouch() {
    if (!TASTEN || !TASTEN.touch) return;
    var on = phase === "play" || phase === "prep" || phase === "arrange";
    var sig = on ? phase : "";
    if (sig === fullOn) return;
    fullOn = sig;
    TASTEN.voll(document.querySelector(".golden__stage"), !!on);
    if (on) TASTEN.zeige(phase === "arrange" ? GLAS_EIN : GLAS); else TASTEN.aus();
    $("pause-glas").hidden = !on;
    fitFull();
  }
  function fitFull() {
    if (!fullOn) { canvas.style.removeProperty("width"); canvas.style.removeProperty("height"); return; }
    var w = Math.floor(Math.min(window.innerWidth, window.innerHeight * 4 / 3));
    canvas.style.setProperty("width", w + "px", "important");
    canvas.style.setProperty("height", Math.floor(w * 0.75) + "px", "important");
  }
  window.addEventListener("resize", fitFull);
  window.addEventListener("orientationchange", function () { window.setTimeout(fitFull, 250); });
  function openPanel() {
    var ids = ["rezepte", "start", "level", "hilfe", "pause", "ergebnis"].concat(GOLD.menue ? GOLD.menue.panels : []), open = null;
    ids.forEach(function (n) { if (!open && $(n) && !$(n).hidden) open = $(n); });
    return open;
  }
  function menuItems() {
    var open = openPanel();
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
      var next = list[at < 0 ? 0 : (at + step + list.length) % list.length];
      next.focus();
      try { next.scrollIntoView({ block: "nearest" }); } catch (err) {}
    } else if (isSpace(event)) {
      event.preventDefault();
      if (!event.repeat) (at < 0 ? list[0] : list[at]).click();
    }
  }
  function withTimes() {
    TM = { brew: up("kaffee2") ? 2.5 : up("kaffee1") ? 3.5 : 5, kakao: up("kakao1") ? 4 : 6, mix: up("mixer") ? 2.5 : 4, form: up("form") ? 0.8 : 1.5,
      bake: up("heissluft") ? 6.5 : 9, cool: up("gitter") ? 2.5 : 5, pan: up("pfanne") ? 4.5 : 6, chop: up("messer") ? 1 : 1.5, milk: up("milch") ? 0.25 : 1,
      deko: 2.5, repair: 2.5, cook: 9, mop: 1.8, eat: 7, focus: 8 };
    BATCH = up("blech") ? 9 : 6;
  }
  /* opts: { team: [...], coop: true, traum: true } */
  function startShift(level, o) {
    cfg = level; opts = o || {};
    if (WISH_TIME >= 10 && cfg.time) { cfg = Object.create(cfg); cfg.time = WISH_TIME; }
    team = (opts.team || []).slice();
    withTimes();
    buildWorld();
    T = 0; playT = 0; lock = null; keys = {}; nearSt = null; cheerUntil = 0; hint = null; warnAt = -99; wave = 1; kunstUntil = -1; showState = null; inspector = null;
    stat = { score: 0, rep: 3.5 + (up("lichter") ? 0.25 : 0), combo: 0, bestCombo: 0, orders: 0, items: 0, arrived: 0, lost: 0, washed: 0, helped: 0, burnt: 0, wrong: 0, waste: 0,
      focus: 0, focusUntil: -1, focusUses: 0, multi: false, baked: 0, sorts: {}, prepTrays: 0, boxes: 0, deko: 0, zimt: 0, gruppe: "", catering: 0, team: 0, warnings: 0, spillSecs: 0,
      happy: 0, happyN: 0, inspect: -1, tips: 0, repaired: 0, delivered: false, prepT0: 0 };
    // the cooks: Gold Standard, maybe a second player, and the team
    var home = areas.filter(function (a) { return a.src.tables; })[0] || areas[0];
    chefs = [newChef("golden-standard", (home.x0 + home.x1) / 2, 420)];
    chefs[0].main = true;
    if (opts.coop) { var p2 = newChef("biscoff-break", (home.x0 + home.x1) / 2 + 60, 430); p2.p2 = true; chefs.push(p2); }
    team.forEach(function (id, i) {
      var role = { "biscoff-break": "drinks", "the-sweetheart": "dishes", "choc-noir": "guard", "dough-vinci": "deko", "charming-churro": "show" }[id];
      var c = newChef(id, home.x0 + 40 + i * 50, 440, role);
      if (role === "deko" && S.deko) { c.P.x = S.deko.x + S.deko.w + 18; c.P.y = S.deko.y + S.deko.h - 4; }
      if (role === "show" && S.buehne) { c.P.x = S.buehne.x + S.buehne.w / 2; c.P.y = S.buehne.y + 34; }
      chefs.push(c);
      save.cnt["team-" + id] = 1;
    });
    load(chefs[0]);
    waveQueue = [];
    (cfg.wellen || []).forEach(function (w) { for (var i = 0; i < w[1]; i++) waveQueue.push(w[0] + i * 1.4); });
    waveQueue.sort(function (a, b) { return a - b; });
    nextGuest = cfg.wellen ? 18 : 2.5; musicNext = 0;
    planEvents();
    for (var kf = 0; kf < (cfg.konfetti || 0); kf++) konfettiHaufen();
    schatzVerstecken();
    var prep = !!(cfg.story && cfg.ch >= 2) || !!opts.traum || !!opts.coop || (cfg.key && /^[bz]/.test(cfg.key));
    phase = prep ? "prep" : "play";
    show(null);
    $("feierabend").hidden = !(cfg.relaxed || cfg.endless);
    $("oeffnen-knopf").hidden = phase !== "prep";
    syncButtons();
    if (phase === "prep") {
      say("Vorbereitung: Das Café ist noch zu. Bereite in Ruhe vor" + (bakedSorts().length ? " und backe vor" : "") + ". Zum Öffnen: Schild an der Tür (Leertaste).");
      if (cfg.neu) window.setTimeout(function () { if (phase === "prep") say(cfg.neu); }, 3500);
    } else say(cfg.konfetti ? "Konfetti überall! Lauf zu einem bunten Haufen und drück F zum Fegen. Und vergiss die Gäste nicht." :
      cfg.hints ? "Guten Morgen! Gleich kommen die ersten Gäste. Die gelben Tipps unten helfen dir." : "«" + cfg.name + "»: Das Café ist offen!");
    canvas.focus({ preventScroll: true });
  }
  /* «Das grosse Fest» (js/fest-golden-standard.js): the café is full of confetti.
     A heap is a kind of puddle: F sweeps it, and it costs reputation if it stays. */
  function konfettiHaufen() {
    var a = areas.filter(function (x) { return x.src.tables; })[0] || areas[0], x = 0, y = 0;
    for (var k = 0; k < 60; k++) {
      x = a.x0 + 50 + Math.random() * (a.x1 - a.x0 - 100); y = 390 + Math.random() * 170;
      if (free(x, y) && !spills.some(function (o) { return Math.abs(o.x + o.w / 2 - x) < 70 && Math.abs(o.y + o.h / 2 - y) < 44; })) break;
    }
    spills.push({ kind: "spill", konfetti: true, name: "Konfetti", x: x - 24, y: y - 12, w: 48, h: 24, t: T, seed: Math.random() * 40 });
  }
  /* Dough Vinci's brush, one of the six treasures (js/darlings-gemeinsam.js): it lies on the
     café floor in the corner by the wall until somebody finds it. */
  function schatzVerstecken() {
    var Gm = window.DarlingsGemeinsam;
    if (MINI || !Gm || Gm.hatSchatz("pinsel") || cfg.tpl !== "cafe" || opts.coop || opts.traum || AUTO) return;
    var a = areas[0], plaetze = [[a.x0 + 36, 572], [a.x0 + 36, 540], [a.x1 - 36, 572], [a.x0 + 80, 572]];
    for (var k = 0; k < plaetze.length; k++) {
      if (free(plaetze[k][0], plaetze[k][1])) { spills.push({ kind: "schatz", schatz: "pinsel", name: "Etwas Buntes", x: plaetze[k][0] - 14, y: plaetze[k][1] - 12, w: 28, h: 24, t: T }); return; }
    }
  }
  function openCafe() {
    if (phase !== "prep") return;
    phase = "play"; playT = 0; nextGuest = cfg.wellen ? 18 : 2.5;
    $("oeffnen-knopf").hidden = true;
    sfx("glocke");
    say(cfg.neu && cfg.hints ? cfg.neu : "«" + cfg.name + "»: Das Café ist offen! " + (cfg.text || ""));
    syncTouch(); syncButtons();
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
    $("pause-knopf").hidden = phase === "arrange";
    $("rezepte-knopf").hidden = phase === "arrange";
    $("fokus-knopf").hidden = phase === "arrange";
    document.documentElement.classList.toggle("fokus-bereit", !b.disabled);
    syncTouch();
  }
  function useFocus() {
    if (phase !== "play" || !stat || stat.focus < 1 || focusOn()) return;
    stat.focus = 0; stat.focusUntil = T + TM.focus; stat.focusUses++;
    sfx("fokus"); say("Gold-Fokus! Gold Standard ist schneller, und die Gäste bleiben geduldig.");
    syncButtons();
  }
  function pause() { if (phase !== "play" && phase !== "prep") return; pausedFrom = phase; phase = "pause"; keys = {}; show("pause"); syncButtons(); }
  function resume() { if (phase !== "pause" || recipesPaused) return; phase = pausedFrom; show(null); syncButtons(); canvas.focus({ preventScroll: true }); }
  function dirtyLeft() {
    var n = S.washer ? S.washer.p + S.washer.c : 0;
    chefs.forEach(function (c) { var it = c === ME ? carry : c.carry; if (it && it.t === "dirty") n++; });
    tables.forEach(function (t) { n += t.p + t.c; });
    slots().forEach(function (s) { if (s.item && s.item.t === "dirty") n++; });
    custs.forEach(function (g) { n += g.plates + g.cups; });
    return n;
  }
  function goalState() {
    var z = cfg.ziel || { art: "ruf" }, n = z.n || 0;
    switch (z.art) {
      case "bestellungen": return { ok: stat.orders >= n, text: stat.orders + " / " + n + " Bestellungen" };
      case "backen": var sorts = Object.keys(stat.sorts).length; return { ok: stat.baked >= n && (!z.sorten || sorts >= z.sorten), text: stat.baked + " / " + n + " Cookies gebacken" + (z.sorten ? " · " + sorts + "/" + z.sorten + " Sorten" : "") };
      case "boxen": return { ok: stat.boxes >= n, text: stat.boxes + " / " + n + " Boxen abgegeben" };
      case "gruppe": return { ok: stat.gruppe === "ok", text: stat.gruppe === "ok" ? "Gruppe bedient!" : stat.gruppe === "da" ? "Die Gruppe ist da!" : stat.gruppe === "weg" ? "Die Gruppe ist gegangen" : "Gruppe um " + clock(cfg.gruppe.at) };
      case "catering": var all = S.korb ? S.korb.list.length : 0; return { ok: all > 0 && stat.catering >= all, text: stat.catering + " / " + all + " Catering-Boxen" };
      case "sauber": return { ok: stat.inspect >= n, text: stat.inspect < 0 ? "Inspektion kommt …" : "Inspektion: " + stat.inspect + " %" };
      case "nullabfall": return { ok: stat.waste === 0 && stat.orders >= 5, text: (stat.waste ? stat.waste + "× weggeworfen" : "Nichts weggeworfen") + " · " + stat.orders + "/5" };
      case "team": return { ok: stat.team >= n, text: "Team: " + stat.team + " / " + n + " Aufgaben" };
      default: return { ok: stat.rep >= 3, text: "Guter Ruf: mindestens 3 Sterne" };
    }
  }
  function ratings() {
    var r = {};
    var served = stat.orders, lost = stat.lost;
    r.service = served + lost ? Math.round(100 * served / (served + lost)) : (stat.arrived ? 50 : 100);
    r.qualitaet = clamp(Math.round(100 - stat.wrong * 8 - stat.burnt * 12 + stat.deko * 2), 0, 100);
    r.organisation = clamp(Math.round(100 - stat.warnings * 10 - stat.waste * 8 + (stat.prepTrays ? 5 : 0)), 0, 100);
    r.sauberkeit = stat.inspect >= 0 ? stat.inspect : clamp(Math.round(100 - stat.spillSecs / 2 - dirtyLeft() * 3), 0, 100);
    var helpers = chefs.filter(function (c) { return !c.main && !c.p2 && !c.guest; }).length;
    r.teamarbeit = helpers ? clamp(Math.round(100 * stat.team / Math.max(4, helpers * 5)), 0, 100) : null;
    r.zufriedenheit = cfg.relaxed ? 100 : stat.happyN ? Math.round(100 * (0.35 + 0.65 * stat.happy / stat.happyN)) : (stat.lost ? 30 : 60);
    return r;
  }
  function finish() {
    if (phase !== "play" && phase !== "pause" && phase !== "prep") return;
    if (phase === "pause" && pausedFrom === "prep") pausedFrom = "play";
    phase = "done";
    var g = goalState(), r = ratings(), list = [], sum = 0;
    Object.keys(r).forEach(function (k) { if (r[k] !== null) { list.push(r[k]); sum += r[k]; } });
    var avg = list.length ? sum / list.length : 0;
    var stars = avg >= 88 ? 5 : avg >= 74 ? 4 : avg >= 58 ? 3 : avg >= 40 ? 2 : 1;
    if (cfg.endless) stars = clamp(1 + Math.floor(stat.orders / 5), 1, 5);
    if (!g.ok && !cfg.endless && !cfg.relaxed) stars = Math.min(stars, 2);
    if (stat.orders === 0 && !(cfg.ziel && (cfg.ziel.art === "backen" || cfg.ziel.art === "catering") && g.ok)) stars = 1;
    if (!cfg.relaxed && !cfg.endless) points(100 + Math.round(stat.rep * 40), 400, 300);
    var coins = Math.max(20, Math.round(stat.score / 8)) + stat.tips;
    if (up("kasse")) coins = Math.round(coins * 1.1);
    if (cfg.relaxed) coins = Math.round(coins / 2);
    save.coins += coins; save.earned += coins;
    var got = [], give = function (id, ok) { if (ok && !save.ribbons[id]) { save.ribbons[id] = true; got.push(id); } };
    give("griff", !cfg.relaxed);
    give("blitz", stat.orders >= 3 && dirtyLeft() === 0);
    give("profi", save.meals >= 10);
    give("multi", stat.multi);
    give("gast", !cfg.relaxed && stat.lost === 0 && stat.orders >= 5);
    give("hilf", stat.helped >= 3);
    give("gold", stars === 5 && (cfg.key === "4" || cfg.key === "5"));
    give("ofenfrisch", (save.cnt.gebacken || 0) > 0);
    give("baecker", (save.cnt.gebacken || 0) >= 100);
    give("alle6", D.SORTS.every(function (s) { return save.cnt["sorte-" + s.id]; }));
    give("vorbereitet", stat.prepTrays >= 2);
    give("boxen", (save.cnt.boxen || 0) >= 10);
    give("gruppe", stat.gruppe === "ok");
    give("kunst", (save.cnt.deko || 0) >= 5);
    give("zimt", (save.cnt.zimt || 0) >= 5);
    give("pfanne", cfg.tpl === "brunch" && stat.burnt === 0 && stat.orders >= 5);
    give("null", stat.waste === 0 && stat.orders >= 5);
    give("sauber", stat.inspect >= 90);
    give("team", stat.team >= 15);
    give("alleteam", D.TEAM.every(function (t) { return save.cnt["team-" + t.id]; }));
    give("catering", (save.cnt.catering || 0) > 0);
    give("jazz", cfg.tpl === "jazz" && stars === 5);
    give("muenzen", save.earned >= 1000);
    give("zusammen", !!opts.coop);
    give("fest", !!cfg.finale && g.ok);
    var key = cfg.key, record = MINI ? miniBest(stat.score) : !cfg.relaxed && key && stat.score > (save.best[key] || 0);
    if (record) save.best[key] = stat.score;
    if (!cfg.relaxed && key) { save.stars[key] = Math.max(save.stars[key] || 0, stars); save.done[key] = true; }
    var all48 = D.CHAPTERS.every(function (c) { return c.shifts.every(function (s) { return (save.stars[s.key] || 0) >= 3; }); });
    give("alle48", all48);
    store();
    var res = { cfg: cfg, stars: stars, goal: g, ratings: r, coins: coins, score: stat.score, record: record, ribbons: got, stat: stat, team: team.slice(), coop: !!opts.coop,
      teamTasks: chefs.filter(function (c) { return !c.main && !c.p2; }).map(function (c) { return { who: c.who, tasks: c.tasks }; }) };
    cheerUntil = 1e9;
    syncButtons();
    window.setTimeout(function () { if (GOLD.menue) GOLD.menue.result(res); }, AUTO ? 50 : 1200);
    sfx(stars >= 3 ? "fokus" : "gut");
  }
  function quit() { phase = "menu"; stat = null; keys = {}; chefs = []; syncButtons(); }

  /* ---------- «Einrichten»: move tables, counters and decorations ---------- */
  var arr = null;
  function startArrange(tplKey, done) {
    var tpl = D.TEMPLATES[tplKey];
    var menu = ["kuchen", "kaffee", "saft", "keks-gs", "keks-bb", "cappuccino"];
    cfg = { key: "", name: "Einrichten", tpl: tplKey, time: 0, tables: 4, menu: menu, gap: [9, 13], maxItems: 2, patience: 80, plates: 5, cups: 5, wash: 12, burn: 12, events: 0, box: 0.3, deko: 0.3, story: true };
    opts = {}; team = []; withTimes(); buildWorld();
    stat = { score: 0, rep: 3, focus: 0, focusUntil: -1, combo: 0 }; chefs = [newChef("golden-standard", 400, 420)]; load(chefs[0]); chefs[0].main = true;
    var dekos = (save.dekoPos[tplKey] || []).filter(function (d) { return save.deko[d.id]; });
    arr = { tpl: tplKey, done: done, sel: 0, hold: null, dekos: dekos, items: [] };
    arr.cmds = [{ label: "✓ Fertig", run: endArrange }];
    if (Object.keys(save.deko).length) arr.cmds.push({ label: "+ Deko", run: function () { if (GOLD.menue) GOLD.menue.dekoWahl(); } }, { label: "Deko weg", run: arrangeRemoveDeko });
    arr.cmds.push({ label: "Wie am Anfang", run: arrangeReset });
    refreshArrange();
    phase = "arrange"; show(null); syncButtons();
    say("Einrichten: Pfeile wählen, Leertaste nimmt etwas auf und stellt es wieder hin. Oder antippen und an den neuen Platz tippen.");
    canvas.focus({ preventScroll: true });
  }
  function refreshArrange() {
    arr.items = ST.filter(function (s) { return !s.back && s.kind !== "bin"; }).map(function (s) { return { st: s }; })
      .concat(arr.dekos.map(function (d) { return { deko: d }; }));
    arr.items.sort(function (a, b) { var A = a.st || a.deko, B2 = b.st || b.deko; return (A.y - B2.y) || (A.x - B2.x); });
    ST.filter(function (s) { return s.back; }).forEach(function (s) { arr.items.push({ st: s, back: true }); });
    arr.cmds.forEach(function (c, k) { c.x = 10 + k * 130; c.y = 14; c.w = 120; c.h = 40; arr.items.unshift({ cmd: c }); });
    arr.items.sort(function (a, b) { return (a.cmd ? 0 : 1) - (b.cmd ? 0 : 1); });
    if (arr.sel >= arr.items.length) arr.sel = 0;
  }
  function arrRect(it) { if (it.cmd) return it.cmd; if (it.st) return it.st; var D2 = D.DEKO.filter(function (x) { return x.id === it.deko.id; })[0]; var h = D2 ? D2.h : 50; return { x: it.deko.x - h * 0.4, y: it.deko.y - h, w: h * 0.8, h: h }; }
  function arrValid(st) {
    if (st.x < areaOf(st).x0 + 4 || st.x + st.w > areaOf(st).x1 - 4 || st.y < FLOOR + 40 || st.y + st.h > H - 30) return false;
    for (var i = 0; i < ST.length; i++) { var o = ST[i]; if (o === st || o.back) continue; if (st.x < o.x + o.w + 26 && st.x + st.w + 26 > o.x && st.y < o.y + o.h + 26 && st.y + st.h + 26 > o.y) return false; }
    // everything must still be reachable from where Gold Standard starts
    grid = null;
    var ok = true, home = areas.filter(function (a) { return a.src.tables; })[0] || areas[0], start = { x: (home.x0 + home.x1) / 2, y: 420 };
    for (i = 0; i < ST.length && ok; i++) if (!findPath(stands(ST[i]), start)) ok = false;
    grid = null;
    return ok;
  }
  function areaOf(st) { return areas[st.area] || areas[0]; }
  function arrangeKey(event) {
    var dir = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[event.key], it = arr.items[arr.sel];
    if (dir) {
      event.preventDefault();
      if (arr.hold) moveHeld(dir[0] * 10, dir[1] * 10);
      else { arr.sel = (arr.sel + (dir[0] + dir[1] > 0 ? 1 : -1) + arr.items.length) % arr.items.length; }
      return;
    }
    if (isSpace(event)) { event.preventDefault(); if (!event.repeat) arrangePick(it); }
  }
  function moveHeld(dx, dy) {
    var h = arr.hold;
    if (h.back) {                       // the back wall: swap with the neighbour
      var row = ST.filter(function (s) { return s.back && s.area === h.st.area; }).sort(function (a, b) { return a.x - b.x; }), i = row.indexOf(h.st), j = i + (dx > 0 ? 1 : dx < 0 ? -1 : 0);
      if (j < 0 || j >= row.length || j === i) return;
      var a = row[i], b = row[j], ax = a.x, bx = b.x;
      if (j > i) { b.x = ax; a.x = ax + b.w; } else { a.x = bx; b.x = bx + a.w; }
      sfx("tick"); return;
    }
    if (h.deko) { h.deko.x = clamp(h.deko.x + dx, 20, W - 20); h.deko.y = clamp(h.deko.y + dy, 120, H - 20); return; }
    h.st.x += dx; h.st.y += dy; if (h.st.cx !== undefined) h.st.cx = h.st.x + h.st.w / 2;
  }
  function arrangePick(it) {
    if (!it) return;
    if (it.cmd && !arr.hold) { sfx("tick"); it.cmd.run(); return; }
    if (!arr.hold) { arr.hold = it; arr.from = { x: (it.st || it.deko).x, y: (it.st || it.deko).y }; say(it.back ? "Mit ← → tauschst du den Platz an der Wand. Leertaste: fertig." : "Mit den Pfeilen verschieben, Leertaste stellt es hin."); sfx("tick"); return; }
    var h = arr.hold;
    if (h.st && !h.back && !arrValid(h.st)) { say("Hier geht es nicht: zu nah an etwas anderem, oder ein Weg wäre versperrt."); sfx("nein"); return; }
    arr.hold = null; sfx("gut");
    if (h.deko) { save.ribbons.traum || (save.cnt.dekoGestellt = 1); }
    saveArrange();
  }
  function saveArrange() {
    var lay = {};
    ST.forEach(function (s) { if (!s.back && s.kind !== "bin" && s.kind !== "schild") lay[s.id] = { x: Math.round(s.x), y: Math.round(s.y) }; });
    areas.forEach(function (a, ai) { lay["back" + ai] = ST.filter(function (s) { return s.back && s.area === ai; }).sort(function (x, y) { return x.x - y.x; }).map(function (s) { return s.id; }); });
    save.layout[arr.tpl] = lay;
    save.dekoPos[arr.tpl] = arr.dekos;
    if (arr.dekos.length && !save.ribbons.traum) save.ribbons.traum = true;
    store();
  }
  function arrangeAddDeko(id) {
    if (!arr) return;
    var info = D.DEKO.filter(function (x) { return x.id === id; })[0] || {};
    var a0 = areas.filter(function (a) { return a.src.tables; })[0] || areas[0];
    arr.dekos.push({ id: id, x: (a0.x0 + a0.x1) / 2, y: info.wand ? FLOOR - 60 : 440 });
    phase = "arrange"; show(null);
    refreshArrange();
    arr.sel = arr.items.map(function (x) { return x.deko; }).indexOf(arr.dekos[arr.dekos.length - 1]);
    arr.hold = arr.items[arr.sel];
    say("Neue Dekoration: mit den Pfeilen an ihren Platz bringen, dann Leertaste.");
  }
  function arrangeRemoveDeko() {
    if (!arr) return;
    var it = arr.hold || arr.items[arr.sel];
    if (!it || !it.deko) { say("Wähle zuerst eine Dekoration aus."); return; }
    arr.dekos.splice(arr.dekos.indexOf(it.deko), 1); arr.hold = null; refreshArrange(); saveArrange();
  }
  function arrangeReset() {
    if (!arr) return;
    delete save.layout[arr.tpl]; store();
    var t = arr.tpl, d = arr.done; arr = null; startArrange(t, d);
  }
  function endArrange() {
    if (!arr) return;
    if (arr.hold && arr.hold.st && !arr.hold.back && !arrValid(arr.hold.st)) { arr.hold.st.x = arr.from.x; arr.hold.st.y = arr.from.y; }
    arr.hold = null; saveArrange();
    var done = arr.done; arr = null; quit();
    if (done) done();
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
    var mainOne = ME === main();
    var vx = mainOne ? (keys.right ? 1 : 0) - (keys.left ? 1 : 0) : 0, vy = mainOne ? (keys.down ? 1 : 0) - (keys.up ? 1 : 0) : 0;
    var speed = (mainOne || ME.p2 ? (focusOn() ? 230 : 178) * (up("schuhe") ? 1.12 : 1) : 150) * dt, d;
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
    if (phase === "play") playT += dt;
    if (phase === "prep" && !stat.prepT0) stat.prepT0 = T;
    var i;
    for (i = chefs.length - 1; i >= 0; i--) {
      var c = chefs[i];
      load(c);
      if (c.main) { if (AUTO) botStep(phase === "prep" ? "prep" : "all"); }
      else if (c.p2) { /* the second player: only taps */ }
      else if (c.role === "drinks" || c.role === "dishes" || c.role === "guard") { if (phase === "play" || c.role === "guard") botStep(c.role); }
      updatePlayer(dt);
      keep(c);
      if (c.until && T > c.until && !carry) { chefs.splice(i, 1); say("Sweetheart winkt: «Ich muss weiter. Viel Glück!»"); }
    }
    load(main());
    if (phase === "play") {
      updateGuests(dt);
      runEvents();
      if (inTeam("charming-churro") && S.buehne && !showOn() && (!showState || T - showState.t0 > 34)) startShow(false);
      if (inspector && !inspector.done && T - inspector.t0 > 5) finishInspection();
    }
    updateStations(dt);
    nearSt = findNear();
    if (cfg.endless) { var w = 1 + Math.floor(playT / 60); if (w !== wave) { wave = w; say("Ansturm " + wave + "! Jetzt kommen die Gäste schneller."); sfx("gast"); } }
    if (cfg.hints) {
      var a = phase === "prep" ? prepPlan() : plan("all"), o = a ? options(a.st) : null;
      hint = a && o && o[a.key] ? { st: a.st, text: a.st.name + ": " + (a.key === "e" ? "Leertaste" : "Taste F") + " – " + o[a.key].text } : null;
    }
    for (i = floats.length - 1; i >= 0; i--) if (T - floats[i].t0 > 1.4) floats.splice(i, 1);
    if (!lock && Math.floor(T * 3) !== Math.floor((T - dt) * 3)) syncButtons();
    if (phase === "play") {
      if (cfg.time && !cfg.endless && !cfg.relaxed && playT >= cfg.time) finish();
      else if (cfg.endless && playT > 25 && stat.rep <= 0.3) finish();
    }
  }

  /* ---------- drawing ---------- */
  /* One of his pictures standing on (x, y): lift = hop up, tilt = lean, flip = look left. */
  function drawPose(name, x, y, h, flip, lift, tilt, sq) {
    var img = gsPic[name];
    if (!ready(img)) return false;
    h = h * GSP[name];
    var s = sq || 0, w = h * img.naturalWidth / img.naturalHeight;
    ctx.save(); ctx.translate(x, y - (lift || 0)); if (tilt) ctx.rotate(tilt); ctx.scale((flip ? -1 : 1) * (1 + s), 1 - s);
    ctx.drawImage(img, -w / 2, -h, w, h); ctx.restore();
    return true;
  }
  function shadow(x, y, r) { ctx.fillStyle = "rgba(58,29,18,0.22)"; ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.3, 0, 0, Math.PI * 2); ctx.fill(); }
  function stressed() {
    var waiting = custs.filter(function (g) { return g.state === "wait"; });
    return waiting.length >= 3 || waiting.some(function (g) { return !cfg.relaxed && g.patience / g.patienceMax < 0.25; });
  }
  function carryBubble(it, x, cy) {
    ctx.fillStyle = "rgba(255,255,255,0.94)"; ctx.beginPath(); ctx.arc(x, cy, 23, 0, Math.PI * 2); ctx.fill();
    ctx.lineWidth = 2.5; ctx.strokeStyle = CHOC; ctx.stroke();
    drawItem(it, x, cy, 32);
  }
  function drawGold(c, now) {
    var x = c.P.x, y = c.P.y + 6, h = 84, drawn = false, w, lk = c.lock, it = c.carry;
    shadow(x, y, 22);
    if (focusOn()) {
      var glow = ctx.createRadialGradient(x, y - 36, 8, x, y - 36, 62);
      glow.addColorStop(0, "rgba(255,225,74,0.75)"); glow.addColorStop(1, "rgba(255,225,74,0)");
      ctx.fillStyle = glow; ctx.fillRect(x - 64, y - 100, 128, 128);
    }
    if (lk) {
      // the working pictures already hold their knife, pan, sink or cloth; the rest is done facing the station
      if (lk.kind === "chop") drawn = drawPose("schneiden", x, y, h, false, Math.floor(now / 160) % 2 ? 1.5 : 0);
      else if (lk.kind === "stir") drawn = drawPose("kochen", x, y, h, false, 0, Math.sin(now / 260) * 0.02);
      else if (lk.kind === "wash") drawn = drawPose("spuelen", x, y, h, false, 0, Math.sin(now / 240) * 0.02);
      else if (lk.kind === "mop") {
        // wiping the floor: he bends down a little and the cloth goes to and fro
        drawn = drawPose("vorn", x, y, h, false, 0, Math.sin(now / 200) * 0.05, 0.06);
        var cxw = x + Math.sin(now / 200) * 14;
        ctx.fillStyle = "#FFFFFF"; ctx.strokeStyle = "#6F9BD1"; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.ellipse(cxw, y - 2, 11, 5, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        if (Math.floor(now / 300) % 2) { ctx.fillStyle = "#FFE14A"; star(cxw + 14, y - 14, 4); }
      }
      else drawn = drawPose("hinten", x, y, h, false, Math.abs(Math.sin(now / 150)) * 1.5);
    } else if (c.P.moving) {
      var ph = now / 140, lift = Math.abs(Math.sin(ph)) * 3, lean = Math.sin(ph) * 0.035;
      if (c.P.up) drawn = drawPose("hinten", x, y, h, false, lift, lean);
      else if (c.P.down) drawn = drawPose("vorn", x, y, h, false, lift, lean);
      else drawn = drawPose("seite", x, y, h, c.P.dir < 0, lift, lean * c.P.dir);
    }
    else if (T < cheerUntil && phase !== "pause") {
      drawn = drawPose("vorn", x, y, h, false, Math.abs(Math.sin(now / 170)) * 9);
      ctx.fillStyle = "#FFE14A";
      for (var sp = 0; sp < 3; sp++) star(x - 30 + sp * 30, y - h - 6 - ((now / 400 + sp * 0.33) % 1) * 16, 4 + sp % 2 * 2);
    }
    else if (!it && stressed()) {
      drawn = drawPose("vorn", x, y, h, false, 0, Math.sin(now / 320) * 0.03);
      var dy = ((now / 900) % 1) * 10;
      ctx.fillStyle = "#7FC4F0"; ctx.strokeStyle = CHOC; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(x + 26, y - h + 10 + dy); ctx.quadraticCurveTo(x + 32, y - h + 20 + dy, x + 26, y - h + 22 + dy); ctx.quadraticCurveTo(x + 20, y - h + 20 + dy, x + 26, y - h + 10 + dy); ctx.fill(); ctx.stroke();
    }
    else drawn = drawPose("vorn", x, y, h, false, 0, 0, Math.sin(now / 700) * 0.012);
    if (!drawn) {
      if (ready(front)) {
        w = h * front.naturalWidth / front.naturalHeight;
        ctx.save(); ctx.translate(x, y - (c.P.moving ? Math.abs(Math.sin(now / 80)) * 6 : 0)); ctx.rotate(c.P.moving ? Math.sin(now / 80) * 0.07 : 0);
        ctx.drawImage(front, -w / 2, -h, w, h); ctx.restore();
      } else { ctx.fillStyle = "#DFA043"; ctx.beginPath(); ctx.arc(x, y - 36, 28, 0, Math.PI * 2); ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = CHOC; ctx.stroke(); }
    }
    if (it) carryBubble(it, x, y - h - 20 + Math.sin(now / 260) * 2);
  }
  /* The helpers: their walking picture while they walk (it looks right, so it is mirrored
     for walking left), their usual picture when they stand or work. */
  function drawHelper(c, now) {
    var who = WHO[c.who], x = c.P.x, y = c.P.y + 6, h = 70, img = who ? who.img : null, walk = c.P.moving && ready(WALK[c.who]);
    if (c.role === "show") return;              // Charming Churro is drawn on her stage
    shadow(x, y, 18);
    if (walk) img = WALK[c.who];
    else if (c.who === "biscoff-break" && c.P.moving === false && T < cheerUntil && ready(biscoffDance)) img = biscoffDance;
    if (ready(img)) {
      var ph = now / 140 + x * 0.01, w = h * img.naturalWidth / img.naturalHeight;
      var bob = c.P.moving ? Math.abs(Math.sin(ph)) * 3 : (c.lock ? Math.abs(Math.sin(now / 150)) * 2 : 0);
      ctx.save(); ctx.translate(x, y - bob); ctx.rotate(c.P.moving ? Math.sin(ph) * 0.035 : 0);
      if (walk ? c.P.dir < 0 : (c.P.dir < 0 && c.who !== "dough-vinci")) ctx.scale(-1, 1);
      ctx.drawImage(img, -w / 2, -h, w, h); ctx.restore();
    }
    if (c.p2) { ctx.fillStyle = "#2B4E9B"; box(x - 16, y + 4, 32, 14, 7, "#2B4E9B", 1.5); label("P2", x, y + 11, 9.5, "#FFFFFF", true); }
    if (c.lock) ring(x + 22, y - h + 6, 7, (T - c.lock.t0) / Math.max(0.01, c.lock.until - c.lock.t0), "#F2B632");
    if (c.carry) carryBubble(c.carry, x, y - h - 18);
    if (c.says && T < c.saysUntil) sayBubble(c.says, x, y - h - (c.carry ? 50 : 14));
  }
  function sayBubble(text, x, y) {
    ctx.font = "700 11.5px Andika, Verdana, sans-serif";
    var w = ctx.measureText(text).width + 16, bx = clamp(x, w / 2 + 4, W - w / 2 - 4);
    box(bx - w / 2, y - 22, w, 22, 11, "#FFF6D8", 2);
    label(text, bx, y - 11, 11.5, CHOC);
  }
  function drawChurroShow(now) {
    var st = S.buehne; if (!st) return;
    var cx = st.x + st.w / 2, by = st.y + 40, on = showOn();
    // the little round stage
    ctx.fillStyle = "rgba(58,29,18,0.25)"; ctx.beginPath(); ctx.ellipse(cx, by + 4, st.w / 2 + 4, 14, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#B8392E"; ctx.beginPath(); ctx.ellipse(cx, by, st.w / 2, 12, 0, 0, Math.PI * 2); ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = "#E8B52E"; ctx.stroke();
    for (var i = 0; i < 6; i++) { ctx.fillStyle = Math.floor(now / 300 + i) % 2 ? "#FFE14A" : "#FFF6D8"; ctx.beginPath(); ctx.arc(cx - st.w / 2 + 6 + i * (st.w - 12) / 5, by + 2, 2.6, 0, Math.PI * 2); ctx.fill(); }
    if (!inTeam("charming-churro") && !on) return;
    var poses = on ? ["schritt-a", "wirbel", "schritt-b", "kusshand"] : ["offen"];
    var img = CHURRO[poses[Math.floor(now / 520) % poses.length]];
    if (on) {
      var sp = ctx.createRadialGradient(cx, by - 40, 6, cx, by - 30, 90);
      sp.addColorStop(0, "rgba(255,240,170,0.6)"); sp.addColorStop(1, "rgba(255,240,170,0)");
      ctx.fillStyle = sp; ctx.fillRect(cx - 90, by - 130, 180, 160);
      ctx.fillStyle = "#3A1D12"; ["♪", "♫", "♪"].forEach(function (n, k) { label(n, cx - 40 + k * 40, by - 90 - ((now / 600 + k * 0.3) % 1) * 30, 16, "#C8392D", true); });
    }
    if (ready(img)) { var h = 74, w = h * img.naturalWidth / img.naturalHeight; ctx.drawImage(img, cx - w / 2, by - h + 4, w, h); }
  }
  function drawBack(now) {
    var zut = false, drinks = null;
    ST.forEach(function (st) {
      if (!st.back) return;
      var cx = st.x + st.w / 2, part, i, top = TOP, fl = FLOOR;
      if (st.kind === "washer") {
        if (!B.stand(ctx, ding("station-spuele"), cx, fl, st.w, 74)) box(st.x + 4, top + 8, st.w - 8, 60, 7, "#6FB9B0");
        for (i = 0; i < st.p + st.c; i++) drawIcon(i < st.p ? "dirtyPlate" : "dirtyCup", st.x + 16 + i * 18, top - 4, 17);
        if (st.state === "running") {
          ctx.fillStyle = "rgba(255,255,255,0.9)";
          for (i = 0; i < 5; i++) { ctx.beginPath(); ctx.arc(st.x + st.w * 0.55 + rnd(i) * 30 + Math.sin(now / 150 + i) * 3, top + 22 + ((now / 700 + rnd(i + 5)) % 1) * 30, 3.2, 0, Math.PI * 2); ctx.fill(); }
          ring(st.x + st.w - 14, top - 4, 10, (T - st.t) / (cfg.wash * (up("spueler2") ? 0.67 : 1)), "#F2B632");
        } else if (st.state === "done") {
          for (i = 0; i < st.cp + st.cc; i++) drawIcon(i < st.cp ? "plate" : "cup", st.x + 16 + i * 18, top - 4, 17);
          ctx.fillStyle = "#3FA64B"; star(st.x + st.w - 14, top - 4, 11 + Math.sin(now / 130) * 1.5);
        }
      } else if (st.kind === "plates") {
        box(st.x + 3, top + 36, st.w - 6, 30, 4, "#C98B4D");
        ctx.fillStyle = "#B47A36"; ctx.fillRect(st.x + 5, top + 50, st.w - 10, 14);
        if (st.n > 0) drawIcon("stack", cx, top + 28 + (4 - Math.min(4, st.n)) * 3, 30 + Math.min(4, st.n) * 3);
        badge(st.x + st.w - 12, top + 4, st.n);
      } else if (st.kind === "crate" && st.tub !== undefined) {
        if (!zut) { zut = true; var first = S["crate-salat"]; if (!B.stand(ctx, ding("station-zutaten"), first.x + first.w * 2, fl, first.w * 4, 70)) box(first.x + 2, top + 16, first.w * 4 - 4, 52, 6, "#C98B4D"); }
        if (st.off) { ctx.fillStyle = "rgba(58,29,18,0.55)"; ctx.fillRect(st.x + 3, top - 14, st.w - 5, 24); }
        else if (!ready(ding("station-zutaten"))) drawIcon(st.ing, cx, top + 32, 26);
      } else if (st.kind === "crate") {
        box(st.x + 3, top + 30, st.w - 6, 38, 6, "#C98B4D");
        ctx.fillStyle = "rgba(58,29,18,0.25)"; ctx.fillRect(st.x + 6, top + 46, st.w - 12, 2); ctx.fillRect(st.x + 6, top + 56, st.w - 12, 2);
        if (st.ing === "ei") { if (!B.centre(ctx, ding("d-eier"), cx, top + 30, st.w * 0.95)) { drawIcon("egg", cx - 6, top + 26, 22); drawIcon("egg", cx + 7, top + 30, 22); } if (st.n !== Infinity) badge(st.x + st.w - 8, top + 4, Math.max(0, st.n)); }
        else { drawIcon(st.ing, cx - 6, top + 26, 26); drawIcon(st.ing, cx + 7, top + 30, 26); }
      } else if (st.kind === "board") {
        if (!B.stand(ctx, ding("station-schneiden"), cx, fl, st.w, 70)) box(st.x + 6, top + 16, st.w - 12, 52, 6, "#F1CF95");
        if (st.item) { bubbleItem(st.item, cx, top - 2, st.item.chopped ? "#3FA64B" : CHOC); }
      } else if (st.kind === "stove") {
        if (!B.stand(ctx, ding("station-herd"), cx, fl, st.w, 70)) box(st.x + 4, top + 12, st.w - 8, 56, 5, "#5E6B73");
        if (st.pot === "cooking") { steam(st.x + 18, top + 4, now); ring(st.x + st.w - 14, top - 4, 10, (T - st.t) / TM.cook, "#F2B632"); }
        else if (st.pot === "ready") { bubbleItem({ t: "ing", id: "suppe" }, st.x + 24, top - 4, CHOC, "suppe"); readyRing(st, now); }
        else if (st.pot === "burnt") smoke(st.x + 14, top + 10, now, st.x + st.w - 16, top - 2);
      } else if (st.kind === "pfanne") {
        if (!B.stand(ctx, ding("station-herd"), cx, fl, st.w, 70)) box(st.x + 4, top + 12, st.w - 8, 56, 5, "#5E6B73");
        ctx.fillStyle = "#3A3A3A"; ctx.beginPath(); ctx.ellipse(cx - 4, top + 14, 20, 7, 0, 0, Math.PI * 2); ctx.fill(); ctx.fillRect(cx + 14, top + 12, 18, 4);
        if (st.pan === "cooking") { drawKey(st.what, cx - 4, top + 10, 20); steam(cx - 12, top + 2, now); ring(st.x + st.w - 12, top - 4, 10, (T - st.t) / TM.pan, "#F2B632"); }
        else if (st.pan === "ready") { bubbleItem(null, cx - 4, top - 6, "#3FA64B"); drawKey(st.what, cx - 4, top - 6, 24); readyRing(st, now); }
        else if (st.pan === "burnt") smoke(cx - 14, top + 8, now, st.x + st.w - 14, top - 2);
      } else if (st.kind === "coffee" || st.kind === "kakao" || st.kind === "juice" || st.kind === "limo" || st.kind === "milch" || st.kind === "zimt") {
        if (!drinks || drinks.area !== st.area) {
          drinks = st;
          var row = ST.filter(function (s) { return s.back && s.area === st.area && ["coffee", "kakao", "juice", "limo", "milch", "zimt"].indexOf(s.kind) !== -1; });
          var x0 = row[0].x, x1 = row[row.length - 1].x + row[row.length - 1].w;
          box(x0 + 2, top + 36, x1 - x0 - 4, 32, 5, "#C98B4D");
          ctx.fillStyle = "#B47A36"; ctx.fillRect(x0 + 4, top + 52, x1 - x0 - 8, 14);
          badge(x1 - 10, top - 6, stock.cups);
        }
        drawDrinkStation(st, cx, top, now);
      } else if (st.kind === "cake") {
        if (!B.stand(ctx, ding("station-pass"), cx, fl, st.w, 70)) box(st.x + 4, top + 24, st.w - 8, 44, 6, "#D99A4E");
        drawIcon("kuchen", cx - st.w * 0.2, top + 32, 24); drawIcon("kuchen", cx + st.w * 0.14, top + 32, 24);
      } else if (st.kind === "jar") {
        box(st.x + 2, top + 44, st.w - 4, 24, 4, "#B47A36");
        ctx.fillStyle = "#8A5A33"; ctx.fillRect(st.x + 2, top + 40, st.w - 4, 6);
        if (st.fehlt) { ctx.globalAlpha = 0.25; jarIcon(st.what, cx, top + 20, st.w * 0.95); ctx.globalAlpha = 1; label("?", cx, top + 20, 22, "#C8392D", true); }
        else jarIcon(st.what, cx, top + 20, st.w * 0.95);
        if (st.n !== Infinity) badge(st.x + st.w - 8, top - 4, Math.max(0, st.n));
      } else if (st.kind === "mixer") {
        if (!B.stand(ctx, ding("st-mixer"), cx, fl, st.w + 6, 74)) box(st.x + 6, top + 10, st.w - 12, 58, 8, "#F1E3CF");
        if (st.state === "loaded") { bubbleItem({ t: "zut", id: st.what }, cx, top - 6, CHOC); }
        else if (st.state === "running") { ring(st.x + st.w - 10, top - 4, 10, (T - st.t) / TM.mix, "#F2B632"); ctx.save(); ctx.translate(cx - 4, top + 34); ctx.rotate(now / 60); ctx.strokeStyle = "rgba(255,255,255,0.8)"; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0, 0, 9, 0, 4); ctx.stroke(); ctx.restore(); }
        else if (st.state === "done") { bubbleItem({ t: "teig", id: st.what }, cx, top - 6, "#3FA64B"); }
        brokenSmoke(st, now);
      } else if (st.kind === "form") {
        if (!B.stand(ctx, ding("st-arbeitstisch"), cx, fl, st.w, 66)) box(st.x + 4, top + 22, st.w - 8, 46, 6, "#C98B4D");
        if (st.item) { if (st.item.t === "teig") teigIcon(st.item.id, cx, top + 12, 30); else trayIcon(st.item.id, cx, top + 14, 44, false); }
      } else if (st.kind === "oven") {
        var img = st.state === "ready" || st.state === "burnt" ? "st-ofen-auf" : "st-ofen-zu";
        if (!B.stand(ctx, ding(img), cx, fl, st.w, 74)) box(st.x + 4, top + 4, st.w - 8, 64, 10, "#C25B3A");
        if (st.state === "baking") {
          var gl = ctx.createRadialGradient(cx, top + 34, 2, cx, top + 34, 30); gl.addColorStop(0, "rgba(255,170,60," + (0.35 + 0.15 * Math.sin(now / 200)) + ")"); gl.addColorStop(1, "rgba(255,170,60,0)");
          ctx.fillStyle = gl; ctx.fillRect(cx - 30, top + 4, 60, 60);
          ring(st.x + st.w - 12, top - 4, 10, (T - st.t) / TM.bake, "#F2B632");
        } else if (st.state === "ready") { bubbleItem(null, cx, top - 8, "#3FA64B"); trayIcon(st.what, cx, top - 8, 30, true); if (!inTeam("choc-noir")) readyRing(st, now, 4); }
        else if (st.state === "burnt") smoke(cx - 14, top + 14, now, cx, top - 6);
        brokenSmoke(st, now);
      }
      if (st.kaputt && st.kind !== "mixer" && st.kind !== "oven") brokenSmoke(st, now);
      if (st.w >= 34 || st.kind !== "jar") tag(st.tag || st.name, cx);
    });
  }
  function drawDrinkStation(st, cx, top, now) {
    if (st.kind === "coffee" || st.kind === "kakao") {
      if (!B.centre(ctx, ding(st.kind === "coffee" ? "st-kaffeestand" : "st-warmhalte"), cx, top + 36, st.w * 1.15)) box(st.x + 6, top + 10, st.w - 12, 44, 8, "#5E6B73");
      if (st.state === "brewing") ring(st.x + 14, top - 6, 10, (T - st.t) / (st.kind === "coffee" ? TM.brew : TM.kakao), "#F2B632");
      if (st.state === "ready") { bubbleItem(null, cx, top - 6, "#3FA64B"); drawCode(st.drink, cx, top - 6, 24); }
      brokenSmoke(st, now);
    } else if (st.kind === "juice" || st.kind === "limo") {
      drawIcon(st.kind === "juice" ? "saft" : "limonade", cx, top + 30, 34);
    } else if (st.kind === "milch") {
      if (!B.centre(ctx, ding("d-milch"), cx, top + 28, 40)) box(cx - 8, top + 10, 16, 36, 4, "#FFFFFF");
      ctx.fillStyle = "rgba(255,255,255,0.8)"; ctx.beginPath(); ctx.arc(cx + 10, top + 6 - (now / 400 % 1) * 6, 3, 0, Math.PI * 2); ctx.fill();
    } else if (st.kind === "zimt") {
      if (!B.centre(ctx, ding("glas-zimt"), cx, top + 30, 36)) box(cx - 8, top + 12, 16, 30, 4, "#B8651E");
    }
  }
  function bubbleItem(it, x, y, ringCol, iconName) {
    ctx.fillStyle = "rgba(255,255,255,0.94)"; ctx.beginPath(); ctx.arc(x, y, 17, 0, Math.PI * 2); ctx.fill(); ctx.lineWidth = 2.2; ctx.strokeStyle = ringCol || CHOC; ctx.stroke();
    if (iconName) drawIcon(iconName, x, y, 24); else if (it) drawItem(it, x, y, 25);
  }
  function readyRing(st, now, extra) {
    var burn = cfg.burn + (up("eieruhr") ? 4 : 0) + (cfg.relaxed ? 30 : 0) + (extra || 0), part = 1 - (T - st.t) / burn;
    ring(st.x + st.w - 14, TOP - 4, 10 + Math.sin(now / 120) * 1.5, part, part < 0.35 ? "#E5392B" : "#3FA64B");
  }
  function steam(x, y, now) {
    ctx.fillStyle = "rgba(255,255,255,0.85)";
    for (var b = 0; b < 3; b++) { var by = ((now / 500 + b * 0.33) % 1); ctx.globalAlpha = 1 - by; ctx.beginPath(); ctx.arc(x + b * 7 + Math.sin(now / 200 + b) * 2, y - by * 20, 3 + by * 3, 0, Math.PI * 2); ctx.fill(); }
    ctx.globalAlpha = 1;
  }
  function smoke(x, y, now, ix, iy) {
    ctx.fillStyle = "rgba(50,45,42,0.8)";
    for (var q = 0; q < 5; q++) { var qy = ((now / 900 + q * 0.2) % 1); ctx.globalAlpha = 0.85 * (1 - qy); ctx.beginPath(); ctx.arc(x + q * 8 + Math.sin(now / 300 + q * 2) * 4, y - qy * 34, 6 + qy * 8, 0, Math.PI * 2); ctx.fill(); }
    ctx.globalAlpha = 1;
    drawIcon("burnt", ix, iy, 22);
  }
  function brokenSmoke(st, now) {
    if (!st.kaputt) return;
    smoke(st.x + st.w / 2 - 14, TOP + 14, now, st.x + st.w / 2, TOP - 4);
    ctx.fillStyle = "#FFE14A"; box(st.x + st.w / 2 - 22, TOP + 22, 44, 16, 6, "#FFE14A", 1.6); label("kaputt", st.x + st.w / 2, TOP + 30, 10, CHOC);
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
  /* The counters on the floor (Anrichte, cooling racks, display case, boxes, decorating table, catering basket). */
  function drawIsle(st, now) {
    var cx = st.x + st.w / 2, y = st.y, i;
    if (st.kind === "slot") {
      box(st.x + 2, y - 6, st.w - 4, 46, 8, "#D99A4E");
      ctx.fillStyle = "#B47A36"; ctx.fillRect(st.x + 4, y + 40, st.w - 8, 12); ctx.lineWidth = 2; ctx.strokeStyle = CHOC; ctx.strokeRect(st.x + 3, y + 40, st.w - 6, 12);
      box(cx - Math.min(34, st.w / 2 - 6), y + 1, Math.min(68, st.w - 12), 34, 8, "#F1CF95", 1.6);
      if (st.item) drawItem(st.item, cx, y + 18, 32);
      label("Anrichte", cx, y + 46, 8.5, "#FFF3D6");
    } else if (st.kind === "pos") {
      if (st.vitrine) {
        if (!B.stand(ctx, ding("st-vitrine"), cx, y + ISL_H, st.w + 8, 58)) box(st.x + 2, y, st.w - 4, ISL_H, 6, "#CFE6E2");
      } else if (!B.stand(ctx, ding("st-kuehlgitter"), cx, y + 54, st.w - 2, 40)) {
        box(st.x + 3, y + 18, st.w - 6, 30, 6, "#8E979C");
        ctx.strokeStyle = "#5E6B73"; ctx.lineWidth = 1.5;
        for (i = 1; i < 6; i++) { ctx.beginPath(); ctx.moveTo(st.x + 3 + i * (st.w - 6) / 6, y + 20); ctx.lineTo(st.x + 3 + i * (st.w - 6) / 6, y + 46); ctx.stroke(); }
        ctx.beginPath(); ctx.moveTo(st.x + 5, y + 33); ctx.lineTo(st.x + st.w - 5, y + 33); ctx.stroke();
        ctx.fillStyle = "#5E6B73"; ctx.fillRect(st.x + 6, y + 48, 4, 8); ctx.fillRect(st.x + st.w - 10, y + 48, 4, 8);
      }
      if (st.sort && st.n > 0) {
        var show2 = Math.min(st.n, 6);
        for (i = 0; i < show2; i++) {
          var kx = st.x + 12 + (i % 3) * (st.w - 24) / 2, ky = y + (st.vitrine ? 20 : 26) + Math.floor(i / 3) * 12;
          if (st.sort === "croissant") drawIcon("croissant", kx, ky, 18); else B.keks(ctx, st.sort, kx, ky, 17);
        }
        badge(st.x + st.w - 6, y - 4, st.n);
        if (T < st.hot) { steam(cx - 8, y + 12, now); ring(st.x + 8, y - 4, 8, 1 - (st.hot - T) / TM.cool, "#E5392B"); }
      }
      var same = ST.filter(function (p) { return p.kind === "pos" && !!p.vitrine === !!st.vitrine && p.area === st.area; });
      if (same[0] === st) { var gx = (same[0].x + same[same.length - 1].x + same[same.length - 1].w) / 2; label(st.vitrine ? "Vitrine" : "Kühlgitter", gx, y + ISL_H + 6, 8.5, "#FFF3D6"); }
    } else if (st.kind === "boxen") {
      box(st.x + 4, y + 22, st.w - 8, 28, 5, "#C98B4D");
      for (i = 0; i < 3; i++) drawIcon("box", cx - 6 + i * 6, y + 20 - i * 9, 30);
      label("Boxen", cx, y + ISL_H + 6, 8.5, "#FFF3D6");
    } else if (st.kind === "deko") {
      if (!B.stand(ctx, ding("st-stahltisch"), cx, y + ISL_H, st.w, 52)) box(st.x + 2, y + 10, st.w - 4, 40, 6, "#B9BEC6");
      ["#FF6FAE", "#4FC3F7", "#FFE14A"].forEach(function (col, k) { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(st.x + 10 + k * 9, y + 14, 4, 0, Math.PI * 2); ctx.fill(); ctx.lineWidth = 1.2; ctx.strokeStyle = CHOC; ctx.stroke(); });
      if (st.item) { drawItem(st.item, cx + 8, y + 16, 32); if (!st.item.deko && inTeam("dough-vinci")) { ctx.fillStyle = "#FF6FAE"; star(cx + 22, y + 2, 6 + Math.sin(now / 90) * 2); } }
      label("Dekotisch", cx, y + ISL_H + 6, 8.5, "#FFF3D6");
    } else if (st.kind === "korb") {
      if (!B.stand(ctx, ding("st-etagere"), cx, y + ISL_H, st.w * 0.7, 64)) box(st.x + 10, y, st.w - 20, ISL_H, 8, "#E8B52E");
      var done = st.list.filter(function (l) { return l.done; }).length;
      box(st.x + 2, y + ISL_H - 8, st.w - 4, 16, 8, "#FFF6E1", 1.6);
      label("Korb " + done + "/" + st.list.length, cx, y + ISL_H, 10, CHOC, true);
    } else if (st.kind === "buehne") {
      /* drawn with Charming Churro */
    }
  }
  function drawSchild(st, now) {
    var cx = st.x + st.w / 2, open = phase !== "prep";
    if (!B.stand(ctx, ding("deko-tafel"), cx, st.y + st.h, st.w + 14, st.h + 8)) box(st.x, st.y, st.w, st.h, 4, "#3A2A22");
    box(cx - 22, st.y + 10, 44, 18, 6, open ? "#3FA64B" : "#C8392D", 1.6);
    label(open ? "Offen" : "Zu", cx, st.y + 19, 10.5, "#FFFFFF", true);
    if (!open && Math.floor(now / 500) % 2) { ctx.fillStyle = "#FFE14A"; star(cx + 22, st.y + 4, 6); }
  }
  function drawBin(st) {
    if (!B.stand(ctx, ding("st-abfall"), st.x + st.w / 2, st.y + st.h, st.w + 4, st.h + 6)) {
      box(st.x + 6, st.y + 8, st.w - 12, st.h - 10, 6, "#8E979C"); box(st.x + 2, st.y + 2, st.w - 4, 10, 4, "#5E6B73");
    }
    label("Abfall", st.x + st.w / 2, st.y + st.h + 6, 8.5, "#FFF3D6");
  }
  /* The guest tables: picture, width (part of the table's space), height squeeze, where the top is. */
  var TABLES = { gross: { pic: "st-tisch-gross", w: 0.8, k: 0.75, top: 0.17 }, holz: { pic: "st-tisch-holz", w: 0.74, k: 0.78, top: 0.14 },
    klein: { pic: "st-tisch-klein", w: 0.64, k: 0.7, top: 0.11 } };
  function drawTable(t, now) {
    var g = t.cust, cx = t.cx, i, n, ty = t.y, dy = ty - 404;
    ctx.save(); ctx.translate(0, dy);
    if (t.kind === "theke") {
      // guests stand behind the takeaway counter
      if (g) {
        var pop = clamp((T - g.born) * 4, 0, 1), img = g.who.img, hh = 74 * pop;
        if (ready(img) && hh > 2) { var ww = hh * img.naturalWidth / img.naturalHeight; ctx.drawImage(img, cx - ww / 2, 478 - hh, ww, hh); }
      }
      if (!B.stand(ctx, ding("st-theke"), cx, 512, t.w, 62)) box(cx - t.w / 2, 456, t.w, 50, 8, "#5E8A7E");
      box(cx - 30, 498, 60, 16, 8, "#2B4E9B", 1.6); label("Theke", cx, 506, 10, "#FFFFFF", true);
      if (g) { n = 0; g.order.forEach(function (it) { if (it.done) { drawCode(it.code, cx - 18 + n * 22, 470, 22); n++; } }); }
      ctx.restore(); return;
    }
    if (g) {
      var pop2 = clamp((T - g.born) * 4, 0, 1), seat = g.who.seat, h = 84 * pop2;
      var who2 = g.group ? g.group.other : null;
      [[g.who, who2 ? -30 : 0], who2 ? [who2, 30] : null].forEach(function (pair, k) {
        if (!pair) return;
        var p = pair[0], img2 = p.seat, off = pair[1];
        if (ready(img2) && h > 2) {
          var look = [0, 0, 0, 1, 0, 0, 0, 3, 0, 1, 2, 1][Math.floor(now / 1100 + g.born * 3 + k) % 12];
          var f = g.state === "eat" ? (Math.floor(now / 500 + k) % 2 ? 1 : 0) : g.state === "think" ? 3 : look;
          var cw = img2.naturalWidth / 4, w = h * cw / img2.naturalHeight;
          ctx.drawImage(img2, f * cw, 0, cw, img2.naturalHeight, cx + off - w / 2, 486 - h, w, h);
        } else if (ready(p.img) && h > 2) {
          var w2 = h * 0.8 * p.img.naturalWidth / p.img.naturalHeight;
          ctx.drawImage(p.img, cx + off - w2 / 2, 470 - h * 0.8, w2, h * 0.8);
        }
      });
    }
    var half = t.w / 2 - 2, sy = 468;
    shadow(cx, 504, half);
    // the painted café tables: a big round one for groups, otherwise wood and small marble ones in turn
    var TT = t.big ? TABLES.gross : t.n % 2 ? TABLES.holz : TABLES.klein, timg = ding(TT.pic);
    if (ready(timg)) {
      var tw = half * 2 * TT.w, th = tw * timg.naturalHeight / timg.naturalWidth * TT.k;
      ctx.drawImage(timg, cx - tw / 2, 506 - th, tw, th);
      sy = 506 - th + th * TT.top;                // the middle of the table top
    } else {
      ctx.fillStyle = CHOC; ctx.fillRect(cx - 5, 484, 10, 20); if (t.big) { ctx.fillRect(cx - half + 12, 484, 8, 20); ctx.fillRect(cx + half - 20, 484, 8, 20); }
      box(cx - half, 460, half * 2, 28, 13, "#F6E6C2");
      ctx.fillStyle = "#E8C890"; ctx.fillRect(cx - half + 8, 476, half * 2 - 16, 3);
    }
    ctx.fillStyle = "#2B4E9B"; ctx.beginPath(); ctx.arc(cx - half + 12, 496, 10, 0, Math.PI * 2); ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = CHOC; ctx.stroke();
    label(String(t.n), cx - half + 12, 497, 12, "#FFFFFF", true);
    if (t.reserved) { box(cx - 40, 412, 80, 22, 6, "#FFF6E1", 2); label("Reserviert " + clock(cfg.gruppe.at), cx, 423, 10.5, "#C8392D", true); }
    if (g) {
      n = 0;
      g.order.forEach(function (it) { if (it.done) { drawCode(it.code, cx - 22 + n * 22, sy, 24); n++; } });
    }
    if (t.p > 0) drawIcon("dirtyPlate", cx - 12, sy - 2, 22 + Math.min(4, t.p) * 3);
    for (i = 0; i < Math.min(4, t.c); i++) drawIcon("dirtyCup", cx + 18 + i * 9, sy - 2, 18);
    if (t.p + t.c > 0 && Math.floor(now / 400) % 2) { ctx.fillStyle = "#F2B632"; star(cx + 34, sy - 16, 7); }
    ctx.restore();
  }
  function drawBubbles(now) {
    custs.forEach(function (g) {
      var t = g.table, cx = t.cx, dy = t.y - 404, open, w, i;
      ctx.save(); ctx.translate(0, dy - (t.kind === "theke" ? 12 : 0));
      if (g.state === "think") { bubble(cx, 374, 44); label("…", cx, 370, 20, CHOC, true); }
      else if (g.state === "wait") {
        open = g.order.filter(function (it) { return !it.done; });
        w = 16 + open.length * 30;
        bubble(cx, 372, w);
        for (i = 0; i < open.length; i++) drawCode(open[i].code, cx - (open.length - 1) * 15 + i * 30, 372, 25);
        if (!cfg.relaxed) {
          var part = clamp(g.patience / g.patienceMax, 0, 1);
          box(cx - 30, 392, 60, 8, 4, "#FFFFFF", 1.6);
          ctx.fillStyle = showOn() ? "#9FE3DA" : part > 0.5 ? "#3FA64B" : part > 0.25 ? "#F2B632" : "#E5392B";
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
      ctx.restore();
    });
  }
  function bubble(x, y, w) {
    box(x - w / 2, y - 17, w, 34, 14, "#FFFFFF", 2.2);
    ctx.fillStyle = "#FFFFFF"; ctx.beginPath(); ctx.moveTo(x - 6, y + 16); ctx.lineTo(x, y + 25); ctx.lineTo(x + 6, y + 16); ctx.fill();
    ctx.lineWidth = 2.2; ctx.strokeStyle = CHOC; ctx.beginPath(); ctx.moveTo(x - 6, y + 17); ctx.lineTo(x, y + 25); ctx.lineTo(x + 6, y + 17); ctx.stroke();
  }
  function drawSpills(now) {
    spills.forEach(function (s) {
      var cx = s.x + s.w / 2, cy = s.y + s.h / 2, i;
      if (s.kind === "spur") {
        for (i = 0; i < 5; i++) { ctx.fillStyle = "#FFE14A"; star(cx - 14 + i * 7, cy + Math.sin(now / 200 + i) * 4, 3 + (Math.floor(now / 250 + i) % 2) * 2); }
        ctx.fillStyle = "rgba(58,29,18,0.5)"; ctx.beginPath(); ctx.ellipse(cx - 6, cy + 6, 4, 6, 0.4, 0, Math.PI * 2); ctx.ellipse(cx + 8, cy + 2, 4, 6, 0.4, 0, Math.PI * 2); ctx.fill();
      } else if (s.kind === "kiste") {
        if (!B.centre(ctx, ding("d-kiste"), cx, cy, 46)) box(s.x, s.y, s.w, s.h, 4, "#C98B4D");
        if (Math.floor(now / 400) % 2) { ctx.fillStyle = "#FFE14A"; star(cx + 22, s.y - 4, 7); }
      } else if (s.kind === "schatz") {
        var sb = window.DarlingsGemeinsam ? window.DarlingsGemeinsam.schatzBild(s.schatz) : null;
        if (sb && sb.complete) { ctx.save(); ctx.translate(cx, cy); ctx.rotate(-0.6); ctx.drawImage(sb, -13, -13, 26, 26); ctx.restore(); }
        if (Math.floor(now / 650) % 4 === 0) { ctx.fillStyle = "#FFFFFF"; star(cx + 11, cy - 11, 4); }
      } else if (s.konfetti) {
        for (i = 0; i < 30; i++) {
          var r1 = rnd(s.seed + i), r2 = rnd(s.seed + i * 3.3);
          ctx.save(); ctx.translate(cx + (r1 - 0.5) * 48 * (0.4 + r2 * 0.6), cy + (r2 - 0.5) * 22); ctx.rotate(r1 * 6.3);
          ctx.fillStyle = ["#E53B6E", "#F2B632", "#3D6FD1", "#3FA64B", "#8E5BD0", "#F07A2E"][i % 6]; ctx.fillRect(-3.5, -2, 7, 4); ctx.restore();
        }
      } else if (s.prints) {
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
  function drawDeko(list, wall) {
    list.forEach(function (d) {
      var info = D.DEKO.filter(function (x) { return x.id === d.id; })[0];
      if (!info || !!info.wand !== wall) return;
      if (!wall) shadow(d.x, d.y, info.h * 0.3);
      B.stand(ctx, ding(info.bild), d.x, d.y, info.h * 1.6, info.h);
    });
  }
  /* The order tickets, the clock, points, reputation, the goal and the catering list. */
  function drawTickets(now) {
    ctx.fillStyle = "rgba(76,48,30,0.93)"; ctx.fillRect(0, 0, W, 74);
    ctx.fillStyle = "#C98B4D"; ctx.fillRect(0, 72, W, 3);
    var list = custs.slice().sort(function (a, b) { return (a.state === "eat") - (b.state === "eat") || a.patience / a.patienceMax - b.patience / b.patienceMax; }), i;
    for (i = 0; i < 4; i++) {
      var x = 6 + i * 146, g = list[i];
      if (!g) { box(x, 6, 140, 62, 8, "rgba(255,243,214,0.12)", 0); continue; }
      var part = cfg.relaxed ? 1 : clamp(g.patience / g.patienceMax, 0, 1), hurry = g.state === "wait" && part < 0.25 && Math.floor(now / 250) % 2;
      box(x, 6, 140, 62, 8, g.state === "eat" ? "#DDF2D8" : hurry ? "#FDE3DF" : "#FFF6E1", 2.5);
      if (g.table.kind === "theke") { box(x + 4, 9, 22, 22, 6, "#2B4E9B", 1.6); label("T", x + 15, 21, 12, "#FFFFFF", true); }
      else { ctx.fillStyle = "#2B4E9B"; ctx.beginPath(); ctx.arc(x + 15, 20, 11, 0, Math.PI * 2); ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = CHOC; ctx.stroke(); label(String(g.table.n), x + 15, 21, 13, "#FFFFFF", true); }
      if (ready(g.who.img)) { var h = 34, w = h * g.who.img.naturalWidth / g.who.img.naturalHeight; ctx.drawImage(g.who.img, x + 15 - w / 2 + 2, 30, w, h); }
      if (g.state === "think") label("überlegt …", x + 86, 30, 12, CHOC);
      else {
        var n = g.order.length, step = n > 3 ? 22 : 30;
        g.order.forEach(function (it, k) {
          var ix = x + 48 + k * step;
          ctx.globalAlpha = it.done ? 0.35 : 1; drawCode(it.code, ix, 28, n > 3 ? 22 : 26); ctx.globalAlpha = 1;
          if (it.done) { ctx.strokeStyle = "#2E8B4F"; ctx.lineWidth = 3.5; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(ix - 7, 28); ctx.lineTo(ix - 2, 34); ctx.lineTo(ix + 8, 21); ctx.stroke(); }
        });
      }
      if (g.state === "eat") label("isst gerade", x + 86, 56, 11, "#2E7D4F");
      else if (!cfg.relaxed) {
        box(x + 36, 51, 98, 10, 5, "#FFFFFF", 1.6);
        ctx.fillStyle = showOn() ? "#9FE3DA" : part > 0.5 ? "#3FA64B" : part > 0.25 ? "#F2B632" : "#E5392B";
        box(x + 38, 53, Math.max(4, 94 * part), 6, 3, ctx.fillStyle, 0);
      }
    }
    box(592, 6, 202, 62, 8, "#FFF6E1", 2.5);
    var timed = cfg.time && !cfg.endless && !cfg.relaxed;
    var left = timed ? Math.max(0, Math.ceil(cfg.time - playT)) : Math.floor(playT);
    if (phase === "prep") { label("Vorbereitung", 600, 21, 15, "#2B4E9B", true, "left"); label(timed ? clock(cfg.time) : "", 786, 21, 15, CHOC, true, "right"); }
    else {
      label(clock(left), 600, 21, 17, timed && left <= 20 ? "#C8392D" : CHOC, true, "left");
      label(cfg.endless ? "Ansturm " + wave : cfg.relaxed ? "ohne Uhr" : "", 652, 21, 10.5, "#6A4435", false, "left");
      label(money(stat.score), 786, 21, 17, CHOC, true, "right");
    }
    for (i = 0; i < 5; i++) {
      var fill = clamp(stat.rep - i, 0, 1);
      ctx.fillStyle = "#E8DCC3"; star(606 + i * 17, 39, 7.5);
      if (fill > 0) { ctx.save(); ctx.beginPath(); ctx.rect(606 + i * 17 - 8, 30, 16 * fill, 18); ctx.clip(); ctx.fillStyle = "#F2B632"; star(606 + i * 17, 39, 7.5); ctx.restore(); }
    }
    if (stat.combo > 1) label("Serie ×" + stat.combo, 786, 39, 11, "#C8392D", true, "right");
    if (!cfg.endless && !cfg.relaxed && cfg.ziel) {
      var gs = goalState();
      ctx.font = "700 9.5px Andika, Verdana, sans-serif";
      var gt = gs.text; while (ctx.measureText(gt).width > 180 && gt.length > 8) gt = gt.slice(0, -2);
      label((gs.ok ? "✓ " : "Ziel: ") + gt, 600, 53, 9.5, gs.ok ? "#2E7D4F" : "#6A4435", false, "left");
    }
    box(600, 60, 186, 5, 2.5, "#FFFFFF", 1.2);
    var fo = focusOn() ? (stat.focusUntil - T) / TM.focus : stat.focus;
    if (fo > 0) box(601.5, 61, Math.max(3, 183 * fo), 3, 1.5, focusOn() || stat.focus >= 1 ? "#FFC400" : "#E3B341", 0);
    // the catering list
    if (S.korb) {
      var L = S.korb.list, bx = W - 6 - 40 * L.length;
      box(bx - 6, 80, 40 * L.length + 8, 44, 8, "rgba(255,246,225,0.95)", 2);
      L.forEach(function (l, k) {
        ctx.globalAlpha = l.done ? 0.35 : 1; drawCode(l.code, bx + 18 + k * 40, 102, 30); ctx.globalAlpha = 1;
        if (l.done) { ctx.strokeStyle = "#2E8B4F"; ctx.lineWidth = 3.5; ctx.beginPath(); ctx.moveTo(bx + 10 + k * 40, 102); ctx.lineTo(bx + 16 + k * 40, 110); ctx.lineTo(bx + 28 + k * 40, 94); ctx.stroke(); }
      });
      label("Catering-Korb", bx + 20 * L.length, 128, 9.5, "#FFF6E1", true);
    }
  }
  function money(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, "'"); }
  function drawOverlays(now) {
    var st = nearSt, o, lines = [], y, w, i;
    if (st && (phase === "play" || phase === "prep") && !lock) {
      ctx.lineWidth = 4; ctx.strokeStyle = "#FFE14A"; ctx.lineJoin = "round";
      if (st.kind === "table" || st.kind === "theke") ctx.strokeRect(st.cx - st.w / 2 - 4, st.y + 52, st.w + 8, 36);
      else if (st.back) ctx.strokeRect(st.x + 1, TOP - 16, st.w - 2, 86);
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
        if (y < 80) y = P.y + 16;
        box(px - w / 2, y, w, lines.length * 20 + 8, 10, "#3A1D12", 0);
        for (i = 0; i < lines.length; i++) label(lines[i], px, y + 14 + i * 20, 13, i === 0 && o.e ? "#FFE14A" : "#9FE3DA");
      }
    }
    if (cfg.hints && hint && (phase === "play" || phase === "prep")) {
      var hs = hint.st, hx = hs.x + hs.w / 2, hy = (hs.kind === "table" || hs.kind === "theke" ? hs.y - 80 : hs.back ? TOP - 40 : hs.y - 26) + Math.sin(now / 160) * 5;
      ctx.fillStyle = "#FFE14A"; ctx.beginPath(); ctx.moveTo(hx - 13, hy); ctx.lineTo(hx + 13, hy); ctx.lineTo(hx, hy + 18); ctx.closePath(); ctx.fill();
      ctx.lineWidth = 3; ctx.strokeStyle = CHOC; ctx.lineJoin = "round"; ctx.stroke();
      ctx.font = "700 14px Andika, Verdana, sans-serif";
      w = Math.min(W - 16, ctx.measureText("Tipp: " + hint.text).width + 28);
      box(400 - w / 2, 566, w, 28, 12, "#FFE14A", 2.5);
      label("Tipp: " + hint.text, 400, 580, 14, CHOC);
    }
    if (phase === "prep" && !cfg.hints && !(fullOn && said && now - saidAt < 4500)) {
      var txt = "Vorbereitung: in Ruhe vorbacken. Öffnen: Schild an der Tür";
      ctx.font = "700 13px Andika, Verdana, sans-serif"; w = ctx.measureText(txt).width + 28;
      box(400 - w / 2, 568, w, 26, 12, "rgba(43,78,155,0.92)", 2);
      label(txt, 400, 581, 13, "#FFFFFF");
    }
    if (fullOn && said && now - saidAt < 4500 && (phase === "play" || phase === "prep" || phase === "arrange")) {
      ctx.font = "700 13px Andika, Verdana, sans-serif";
      var words = said.split(" "), rows = [""], maxW = 420;
      words.forEach(function (wd) { var t = rows[rows.length - 1]; if (t && ctx.measureText(t + " " + wd).width > maxW) rows.push(wd); else rows[rows.length - 1] = t ? t + " " + wd : wd; });
      w = 0; rows.forEach(function (l) { w = Math.max(w, ctx.measureText(l).width); }); w += 24;
      y = (cfg.hints && hint ? 556 : 560) - rows.length * 18 - 8;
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
    if (inspector && (!inspector.done || T < inspector.until)) drawInspector(now);
    if (kunstUntil > T) { box(8, 80, 150, 22, 10, "#FF6FAE", 2); label("✦ Kunst-Zeit: " + Math.ceil(kunstUntil - T) + " s", 83, 91, 11, "#FFFFFF", true); }
  }
  function drawInspector(now) {
    var cn = WHO["choc-noir"], p = clamp((T - inspector.t0) / 5, 0, 1), x = 60 + p * (W - 120), y = 420 + Math.sin(p * 9) * 30;
    if (inspector.done) { x = W - 60; y = 420; }
    shadow(x, y + 6, 16);
    if (ready(cn.img)) { var h = 70, w = h * cn.img.naturalWidth / cn.img.naturalHeight; ctx.drawImage(cn.img, x - w / 2, y + 6 - h, w, h); }
    ctx.strokeStyle = CHOC; ctx.lineWidth = 3; ctx.fillStyle = "rgba(200,230,255,0.5)";
    ctx.beginPath(); ctx.arc(x + 30, y - 46, 11, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.moveTo(x + 38, y - 38); ctx.lineTo(x + 48, y - 28); ctx.stroke();
    sayBubble(inspector.done ? "Sauberkeit: " + stat.inspect + " %" : "Hmm …", x, y - 72);
  }
  function drawArrange(now) {
    var it = arr.items[arr.sel], r;
    ctx.fillStyle = "rgba(76,48,30,0.93)"; ctx.fillRect(0, 0, W, 66);
    arr.cmds.forEach(function (c) { box(c.x, c.y, c.w, c.h, 14, c.label.indexOf("Fertig") >= 0 ? "#FFE14A" : "#FFF6E1", 2.5); label(c.label, c.x + c.w / 2, c.y + c.h / 2 + 1, 13, CHOC, true); });
    arr.items.forEach(function (x, k) {
      r = arrRect(x);
      if (x.cmd && k !== arr.sel) return;
      ctx.lineWidth = k === arr.sel ? 4 : 1.5; ctx.setLineDash(k === arr.sel ? [] : [5, 4]);
      ctx.strokeStyle = arr.hold === x ? "#3FA64B" : k === arr.sel ? "#FFE14A" : "rgba(255,255,255,0.7)";
      ctx.strokeRect(r.x - 3, (x.back ? TOP - 16 : r.y - 3), r.w + 6, (x.back ? 86 : r.h + 6));
      ctx.setLineDash([]);
    });
    if (it) {
      var nm = it.cmd ? it.cmd.label : it.deko ? (D.DEKO.filter(function (x) { return x.id === it.deko.id; })[0] || {}).name : it.st.name || it.st.kind;
      var txt = (arr.hold ? "Verschieben: " : "Ausgewählt: ") + nm;
      ctx.font = "700 13px Andika, Verdana, sans-serif"; var w = ctx.measureText(txt).width + 26;
      box(400 - w / 2, 84, w, 26, 12, arr.hold ? "#3FA64B" : "#2B4E9B", 2); label(txt, 400, 97, 13, "#FFFFFF");
    }
  }
  function draw(now) {
    var things = [], i;
    ctx.fillStyle = "#2B1A12"; ctx.fillRect(0, 0, W, H);
    areas.forEach(function (a) { B.drawArea(ctx, a, FLOOR, W, H); });
    walls.forEach(function (wl) { B.divider(ctx, wl.x, wl.doors, FLOOR, H); });
    var dekos = phase === "arrange" && arr ? arr.dekos : (save.dekoPos[cfg.tpl] || []).filter(function (d) { return save.deko[d.id]; });
    drawDeko(dekos, true);
    drawBack(now);
    drawSpills(now);
    ST.forEach(function (st) {
      if (st.back) return;
      if (st.kind === "table" || st.kind === "theke") things.push({ y: st.y + 96, run: function () { drawTable(st, now); } });
      else if (st.kind === "bin") things.push({ y: st.y + st.h, run: function () { drawBin(st); } });
      else if (st.kind === "schild") things.push({ y: st.y + st.h, run: function () { drawSchild(st, now); } });
      else if (st.kind === "buehne") things.push({ y: st.y + 42, run: function () { drawChurroShow(now); } });
      else things.push({ y: st.y + st.h, run: function () { drawIsle(st, now); } });
    });
    dekos.forEach(function (d) { things.push({ y: d.y, run: function () { drawDeko([d], false); } }); });
    chefs.forEach(function (c) {
      if (c.main && phase === "done" && ready(gsPic.putzen)) {
        // Feierabend: he wipes down his board on the Anrichte (the board in the picture lies on the counter)
        var s0 = slots()[0];
        if (s0) { things.push({ y: s0.y + s0.h + 1, run: function () { drawPose("putzen", s0.x + s0.w / 2, s0.y + 40, 84, false, 0, Math.sin(now / 300) * 0.015); } }); return; }
      }
      things.push({ y: c.P.y, run: function () { if (c.main) drawGold(c, now); else drawHelper(c, now); } });
    });
    things.sort(function (a, b) { return a.y - b.y; });
    for (i = 0; i < things.length; i++) things[i].run();
    B.drawLight(ctx, areas, cfg.licht, now, W, H, FLOOR);
    if (phase === "arrange") { drawArrange(now); return; }
    drawBubbles(now);
    chefs.forEach(function (c) { if (c.main && c.says && T < c.saysUntil) sayBubble(c.says, c.P.x, c.P.y - 100); });
    drawTickets(now);
    drawOverlays(now);
  }

  function tick() {
    window.requestAnimationFrame(tick);
    var now = performance.now();
    var dt = Math.min(0.05, (now - lastNow) / 1000 || 0);
    lastNow = now;
    if ((phase === "play" || phase === "prep") && !holdStill) {
      for (var n = 0; n < TEMPO && (phase === "play" || phase === "prep"); n++) { try { update(dt); } catch (err) { if (window.console) window.console.error(err); } }
      try { music(stat ? custs.length / Math.max(1, tables.length) : 0); } catch (err2) {}
    } else if (phase === "done") { T += dt; }
    ctx.setTransform(SCALE, 0, 0, SCALE, 0, 0);
    ctx.clearRect(0, 0, W, H);
    if (stat) { try { draw(now); } catch (err3) { if (window.console) window.console.error(err3); } }
    else { ctx.fillStyle = "#2B1A12"; ctx.fillRect(0, 0, W, H); }
  }

  /* ---------- controls ---------- */
  var MOVE = { ArrowUp: "up", ArrowDown: "down", ArrowLeft: "left", ArrowRight: "right" };
  function isSpace(event) { return event.key === " " || event.key === "Spacebar" || event.code === "Space"; }
  document.addEventListener("keydown", function (event) {
    var k = String(event.key).toLowerCase(), dir = MOVE[event.key];
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    if (recipesPaused && k === "r") { event.preventDefault(); if (!event.repeat) closeRecipes(); return; }
    if (phase === "arrange" && !openPanel()) { arrangeKey(event); return; }
    if (phase !== "play" && phase !== "prep") { menuKey(event); return; }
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
    if (isSpace(event)) event.preventDefault();
  });
  window.addEventListener("blur", function () { keys = {}; });
  document.addEventListener("visibilitychange", function () { if (document.hidden && (phase === "play" || phase === "prep") && !AUTO) pause(); });

  /* A tap or click: walk to that station and use it, or just walk to that spot on the floor.
     In «Zusammen schmeckt's besser» the taps steer the second cook (player 2). */
  function stationAt(x, y) {
    var i, st = null, d, bd = 14;
    for (i = 0; i < spills.length; i++) if (rectDist(x, y, spills[i]) < 14) st = spills[i];
    if (!st) for (i = 0; i < ST.length; i++) {
      var s = ST[i], rect = s.back ? { x: s.x, y: TOP - 16, w: s.w, h: 86 } : (s.kind === "table" || s.kind === "theke") ? { x: s.x, y: s.y - 30, w: s.w, h: s.h + 30 } : s;
      d = rectDist(x, y, rect); if (d < bd) { bd = d; st = s; }
    }
    return st;
  }
  canvas.addEventListener("pointerdown", function (event) {
    var r = canvas.getBoundingClientRect(), x = (event.clientX - r.left) / r.width * W, y = (event.clientY - r.top) / r.height * H;
    if (phase === "arrange" && arr) {
      event.preventDefault();
      if (arr.hold) {
        var h = arr.hold;
        if (h.back) { arrangePick(h); return; }
        var rr = arrRect(h);
        if (h.deko) { h.deko.x = x; h.deko.y = y; } else { h.st.x = x - rr.w / 2; h.st.y = y - rr.h / 2; if (h.st.cx !== undefined) h.st.cx = h.st.x + h.st.w / 2; }
        arrangePick(h); return;
      }
      for (var k = 0; k < arr.items.length; k++) { var rc = arrRect(arr.items[k]); if (rectDist(x, y, arr.items[k].back ? { x: rc.x, y: TOP - 16, w: rc.w, h: 86 } : rc) < 8) { arr.sel = k; arrangePick(arr.items[k]); return; } }
      return;
    }
    if ((phase !== "play" && phase !== "prep")) return;
    var c = opts.coop ? chefs[1] : chefs[0];
    if (!c || c.lock) return;
    event.preventDefault();
    var st = stationAt(x, y);
    load(c);
    if (st) {
      var go = function () { var cur = ME; load(c); var o = options(st); press(o.e ? "e" : o.f ? "f" : "e", st); keep(c); load(cur); };
      if (rectDist(P.x, P.y, st) <= 30) go(); else walkTo(st, go);
    } else if (y > FLOOR) { var path = findPath([{ x: x, y: y }]); if (path) { P.path = path; P.then = null; } }
    keep(c); load(main());
  });
  var recipesPaused = false;
  function fillRecipes() {
    var box0 = $("rezept-liste");
    box0.innerHTML = "";
    var saved = ctx;
    cfg.menu.forEach(function (id) {
      var r = DISHES[id], row = document.createElement("div"), cv = document.createElement("canvas"), p = document.createElement("p"), x = 30;
      row.className = "golden__rezept"; cv.width = 660; cv.height = 96;
      ctx = cv.getContext("2d"); ctx.scale(2, 2);
      var parts = r.cup ? [] : ["plate"].concat(r.needs);
      parts.forEach(function (k, n) {
        if (n) label("+", x - 23, 24, 18, CHOC, true);
        if (k === "plate") drawIcon("plate", x, 26, 30); else drawKey(k, x, 26, 30);
        x += 46;
        if (INGS[k] && INGS[k].chop) label("✂", x - 46, 44, 11, "#C8392D");
      });
      if (parts.length) label("=", x - 20, 24, 20, CHOC, true); else x = 18;
      drawCode(id, x + 12, 26, 36);
      p.innerHTML = "<b>" + r.name + "</b><br>" + r.how;
      row.appendChild(cv); row.appendChild(p); box0.appendChild(row);
    });
    ["deko", "zimt"].forEach(function (v) {
      if ((v === "deko" && !S.deko) || (v === "zimt" && !S.zimt)) return;
      var row = document.createElement("div"), cv = document.createElement("canvas"), p = document.createElement("p");
      row.className = "golden__rezept"; cv.width = 120; cv.height = 96; ctx = cv.getContext("2d"); ctx.scale(2, 2);
      drawCode(v === "deko" ? "keks-gs~deko" : "kakao~zimt", 30, 26, 36);
      p.innerHTML = "<b>" + D.VARIANTS[v].name + "</b><br>" + D.VARIANTS[v].how;
      row.appendChild(cv); row.appendChild(p); box0.appendChild(row);
    });
    ctx = saved;
  }
  function openRecipes() { if (phase !== "play" && phase !== "prep") return; fillRecipes(); pausedFrom = phase; phase = "pause"; recipesPaused = true; keys = {}; $("rezepte").hidden = false; syncTouch(); $("rezepte-zu").focus({ preventScroll: true }); }
  function closeRecipes() { $("rezepte").hidden = true; if (recipesPaused) { recipesPaused = false; phase = pausedFrom; syncTouch(); canvas.focus({ preventScroll: true }); } }

  document.addEventListener("click", function (event) {
    var t = event.target.closest ? event.target.closest("button, a") : null;
    if (!t) return;
    if (t.id === "pause-glas") { if (phase === "arrange") endArrange(); else pause(); return; }
    if (t.id === "pause-knopf") { if (recipesPaused) closeRecipes(); else if (phase === "play" || phase === "prep") pause(); else resume(); return; }
    if (t.id === "weiter") { resume(); return; }
    if (t.id === "feierabend") { finish(); return; }
    if (t.id === "oeffnen-knopf") { openCafe(); return; }
    if (t.id === "neu") { startShift(cfg, opts); return; }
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

  /* ---------- for the menus (js/spiel-golden-standard-menue.js) ---------- */
  function allShifts() { var l = []; D.CHAPTERS.forEach(function (c) { c.shifts.forEach(function (s) { l.push(s); }); }); return l; }
  function shiftByKey(key) {
    var all = allShifts().concat(D.BACKSTUBE, D.ZUSAMMEN, [D.MODES.endlos, D.MODES.frei]);
    return all.filter(function (s) { return s.key === key; })[0] || null;
  }
  function isDone(key) { return ALLE || !!save.done[key] || (save.stars[key] || 0) >= 1; }
  function shiftOpen(s) {
    if (ALLE) return true;
    var list = allShifts(), i = list.indexOf(s);
    if (i <= 0) return true;
    return isDone(list[i - 1].key);
  }
  function chapterOpen(c) { return shiftOpen(c.shifts[0]); }
  /* A team member can help once the shift where they join has been reached. */
  function teamOpen(t) { return ALLE || isDone(t.ab) || shiftOpen(shiftByKey(t.ab)); }
  function teamFor(s) {
    var list = allShifts(), at = list.indexOf(s);
    return D.TEAM.filter(function (t) {
      if (s.story) return ALLE || at >= list.indexOf(shiftByKey(t.ab));
      return teamOpen(t);
    });
  }
  function slotsFor(s) { if (s.slots) return s.slots; if (!s.ch || s.ch < 2) return 0; return s.ch <= 3 ? 1 : s.ch === 4 ? 2 : 3; }
  GOLD.core = {
    start: startShift, quit: quit, show: show, save: save, store: store, up: up, D: D, ALLE: ALLE, AUTO: AUTO, MINI: MINI,
    allShifts: allShifts, shiftByKey: shiftByKey, shiftOpen: shiftOpen, chapterOpen: chapterOpen, isDone: isDone, teamOpen: teamOpen, teamFor: teamFor, slotsFor: slotsFor,
    arrange: startArrange, arrangeEnd: endArrange, arrangeAddDeko: arrangeAddDeko, arrangeRemoveDeko: arrangeRemoveDeko, arrangeReset: arrangeReset,
    phase: function () { return phase; }, cfg: function () { return cfg; }, opts: function () { return opts; }, sfx: sfx, menuKey: menuKey, codeName: codeName,
    drawCodeTo: function (cv, code, size) { var saved = ctx; ctx = cv.getContext("2d"); ctx.clearRect(0, 0, cv.width, cv.height); drawCode(code, cv.width / 2, cv.height / 2, size || cv.width * 0.7); ctx = saved; }
  };

  /* ---------- go ---------- */
  if (query("probe") === "1") window.__gs = function () {
    return { x: P ? Math.round(P.x) : 0, y: P ? Math.round(P.y) : 0, carry: carry ? carry.t + (carry.drink ? ":" + carry.drink : "") : null, phase: phase, T: Math.round(T), playT: Math.round(playT),
      score: stat ? stat.score : 0, orders: stat ? stat.orders : 0, items: stat ? stat.items : 0, baked: stat ? stat.baked : 0, boxes: stat ? stat.boxes : 0, catering: stat ? stat.catering : 0,
      team: stat ? stat.team : 0, lost: stat ? stat.lost : 0, waste: stat ? stat.waste : 0, gruppe: stat ? stat.gruppe : "", inspect: stat ? stat.inspect : -1, wrong: stat ? stat.wrong : 0, burnt: stat ? stat.burnt : 0,
      goal: stat ? goalState() : null, plates: S.plates ? S.plates.n : -1, cups: stock.cups, full: fullOn, cfg: cfg ? cfg.key : "", chefs: chefs.map(function (c) { return c.who + ":" + (c.carry ? c.carry.t : "-") + "@" + Math.round(c.P.x) + "," + Math.round(c.P.y) + (c.P.path ? "~" + c.P.path.length : ""); }).join(" "),
      custs: custs.length, err: window.__gsErr || null };
  };
  window.addEventListener("error", function (e) { window.__gsErr = String(e.message); });
  if (query("probe") === "1") window.__gsDbg = function () {
    load(main()); var a = plan("all");
    return { plan: a ? a.st.id + ":" + a.key : null, near: nearSt ? nearSt.id : null, dist: a ? Math.round(rectDist(P.x, P.y, a.st)) : -1, path: a ? !!findPath(stands(a.st)) : null,
      opt: a ? JSON.stringify(Object.keys(options(a.st)).map(function (k) { var o = options(a.st)[k]; return k + "=" + (o && o.text ? o.text : o); })) : "",
      racks: ST.filter(function (p) { return p.kind === "pos"; }).map(function (p) { return p.id + "=" + p.sort + ":" + p.n; }).join(" "), mixer: S.mixer ? S.mixer.state + ":" + S.mixer.what : "", jars: ST.filter(function (j) { return j.kind === "jar"; }).map(function (j) { return j.what + j.n; }).join(","),
      demand: demand().map(function (d) { return d.code + "@" + (d.target ? d.target.id : "-") + (d.wait ? "" : "?"); }).join(" "), slots: slots().map(function (s) { return s.item ? s.item.t : "-"; }).join(",") };
  };
  /* for screenshots: put Gold Standard into a pose and stop the clock */
  var holdStill = false;
  if (query("probe") === "1") window.__gsLook = function (o) {
    var m = main(); load(m); holdStill = true;
    if (o.st) { var st = ST.filter(function (s) { return s.kind === o.st; })[0]; if (st) { var sp = stands(st)[0]; P.x = sp.x; P.y = sp.y; } }
    if (o.x !== undefined) { P.x = o.x; P.y = o.y; }
    lock = o.lock ? { kind: o.lock, t0: T, until: T + 999, done: function () {} } : null;
    P.path = null; P.moving = !!o.move; P.up = o.move === "up"; P.down = o.move === "down"; P.dir = o.move === "left" ? -1 : 1;
    if (o.cheer) cheerUntil = T + 999;
    keep(m);
    if (o.helpers) chefs.forEach(function (c, i) { if (!c.main) { c.P.moving = true; c.P.path = null; c.P.dir = i % 2 ? -1 : 1; c.P.x = o.helpers[0] + i * 80; c.P.y = o.helpers[1]; } });
    return window.__gs();
  };
  /* for automatic tests: run the game for some seconds of game time at once */
  if (query("probe") === "1") window.__gsRun = function (sec) {
    var n = Math.round(sec * 20);
    while (n-- > 0 && (phase === "play" || phase === "prep")) { try { update(0.05); } catch (err) { window.__gsErr = String(err && err.stack || err); return window.__gs(); } }
    return window.__gs();
  };
  syncButtons();
  window.requestAnimationFrame(tick);
  /* ?turbo=40: for automatic tests only, the game is stepped by a timer (40 steps of 1/20 s each time),
     because a hidden test browser hardly draws any frames. */
  var TURBO = Number(query("turbo")) || 0;
  if (TURBO) window.setInterval(function () {
    for (var n = 0; n < TURBO && (phase === "play" || phase === "prep"); n++) { try { update(0.05); } catch (err) { window.__gsErr = String(err && err.stack || err); } }
  }, 25);
  var wantLevel = query("level");
  if (wantLevel) {
    var chosen = shiftByKey(wantLevel);
    if (chosen) {
      var tq = query("team"), teamList = tq ? decodeURIComponent(tq).split(",") : (chosen.team || []);
      window.setTimeout(function () { startShift(chosen, { team: teamList, coop: /^z/.test(chosen.key) }); }, 30);
    }
  }
})();
