/* =====================================================================
   DARLINGS – mini game «Dough Vincis Meisterwerk»

   Dough Vinci sneaks through the museum at night. He walks along the
   famous paintings, stops at one and turns to it. In another hall Choc
   Noir hears him and sets off. Then the painting gets "improved": mix a
   colour, aim, hold the space bar to load up power, let go to throw.
   Every circle wants exactly its own colour. After 90 seconds Choc Noir
   is there. Finished in time: Dough Vinci signs the picture and escapes.
   Too slow: Choc Noir catches him and he has to clean: the buttons for
   another round lie under big splats of paint until he has scrubbed
   them all away.

   Things you can safely change are at the top: the time, the colours
   and the paintings.
   ===================================================================== */
(function () {
  "use strict";

  var SECONDS = 90;
  /* dough-vinci.html?mini=1: only the classic night in the museum, as the mini game on the
     cookie card (no atelier, no story). The big game is reached from DARLINGS World. */
  var MINI = /[?&]mini=1(?:&|$)/.test(window.location.search);
  window.DV_MINI = MINI;
  var MINI_KEY = "darlings-mini-dough-vinci-v1";      // only the best night of the mini game
  /* For trying things out: dough-vinci.html?zeit=20 plays with 20 seconds (5 to 300). */
  var wish = Number((/[?&]zeit=(\d+)/.exec(window.location.search) || [])[1]);
  if (wish >= 5 && wish <= 300) SECONDS = wish;
  /* And dough-vinci.html?saal=3 starts in hall 3 (1 to 30). */
  var firstHall = Number((/[?&]saal=(\d+)/.exec(window.location.search) || [])[1]);
  firstHall = firstHall >= 1 && firstHall <= 30 ? firstHall - 1 : 0;

  /* Paint pots. Two pots mixed give a new colour (see MIXES). */
  var POTS = {
    R: { name: "Rot", hex: "#E53B2E" },
    Y: { name: "Gelb", hex: "#F7C52B" },
    B: { name: "Blau", hex: "#2F6FDE" },
    W: { name: "Weiss", hex: "#FFFFFF" }
  };
  /* The key is the two pot letters in alphabetical order (B, R, W, Y). */
  var MIXES = {
    RY: { name: "Orange", hex: "#F28A1E" },
    BY: { name: "Grün", hex: "#3FA64B" },
    BR: { name: "Violett", hex: "#8A4BC9" },
    RW: { name: "Rosa", hex: "#F59AB5" },
    BW: { name: "Hellblau", hex: "#8CC4F2" },
    WY: { name: "Hellgelb", hex: "#FBE79A" }
  };

  /* The paintings in the museum (all old enough to be free to use).
     spots: x, y (middle) and r (size) on the 900 x 600 picture, c = the colour it wants. */
  var PAINTINGS = [
    { title: "Mona Lisa", artist: "Leonardo da Vinci", file: "mona-lisa.webp", spots: [
      { x: 372, y: 205, r: 40, c: "BW" },     // sunglasses, left
      { x: 462, y: 205, r: 40, c: "BW" },     // sunglasses, right
      { x: 412, y: 268, r: 32, c: "R" },      // clown nose
      { x: 330, y: 305, r: 38, c: "RW" },     // cheek
      { x: 505, y: 295, r: 38, c: "RW" },     // cheek
      { x: 245, y: 160, r: 58, c: "BY" },     // hair, left
      { x: 595, y: 175, r: 58, c: "BR" },     // hair, right
      { x: 420, y: 52, r: 62, c: "RY" },      // hat
      { x: 780, y: 95, r: 62, c: "Y" }        // sun
    ] },
    { title: "Sternennacht", artist: "Vincent van Gogh", file: "sternennacht.webp", spots: [
      { x: 810, y: 78, r: 66, c: "RW" },      // moon
      { x: 215, y: 68, r: 50, c: "R" },
      { x: 635, y: 112, r: 46, c: "BY" },
      { x: 296, y: 180, r: 42, c: "BR" },
      { x: 440, y: 190, r: 62, c: "Y" },      // the big swirl
      { x: 320, y: 322, r: 58, c: "RY" },
      { x: 112, y: 288, r: 46, c: "W" },
      { x: 190, y: 440, r: 58, c: "BW" },     // cypress
      { x: 512, y: 468, r: 46, c: "R" }       // church
    ] },
    { title: "Der Schrei", artist: "Edvard Munch", file: "der-schrei.webp", spots: [
      { x: 462, y: 225, r: 66, c: "BY" },     // the face
      { x: 235, y: 45, r: 55, c: "BW" },
      { x: 640, y: 62, r: 58, c: "RW" },
      { x: 62, y: 95, r: 50, c: "BR" },       // the two people
      { x: 425, y: 445, r: 68, c: "Y" },      // the coat
      { x: 205, y: 255, r: 50, c: "R" },
      { x: 650, y: 290, r: 62, c: "B" },
      { x: 838, y: 300, r: 48, c: "RY" },
      { x: 700, y: 505, r: 52, c: "W" }
    ] },
    { title: "Die grosse Welle", artist: "Katsushika Hokusai", file: "die-welle.webp", spots: [
      { x: 505, y: 398, r: 46, c: "RW" },     // Mount Fuji
      { x: 270, y: 150, r: 68, c: "BY" },     // the wave
      { x: 435, y: 172, r: 48, c: "BR" },
      { x: 660, y: 150, r: 66, c: "W" },      // a cloud
      { x: 825, y: 62, r: 50, c: "Y" },       // the sun
      { x: 62, y: 92, r: 48, c: "R" },
      { x: 112, y: 372, r: 48, c: "RY" },     // boat
      { x: 648, y: 412, r: 44, c: "BW" },     // boat
      { x: 780, y: 480, r: 60, c: "B" }
    ] },
    /* The paintings of the later halls have no fixed circles: the game places them itself. */
    { title: "Mädchen mit dem Perlenohrring", artist: "Jan Vermeer", file: "perle.webp" },
    { title: "Sonnenblumen", artist: "Vincent van Gogh", file: "sonnenblumen.webp" },
    { title: "American Gothic", artist: "Grant Wood", file: "gothic.webp" },
    { title: "Das Schlafzimmer", artist: "Vincent van Gogh", file: "zimmer.webp" },
    { title: "Die Erschaffung Adams", artist: "Michelangelo", file: "adam.webp" },
    { title: "Der Kuss", artist: "Gustav Klimt", file: "kuss.webp" },
    { title: "Ein Sonntagnachmittag", artist: "Georges Seurat", file: "jatte.webp" },
    { title: "Der Turmbau zu Babel", artist: "Pieter Bruegel", file: "babel.webp" },
    { title: "Die Nachtwache", artist: "Rembrandt", file: "nachtwache.webp" },
    { title: "Der Wanderer über dem Nebelmeer", artist: "Caspar David Friedrich", file: "wanderer.webp" },
    { title: "Seerosen", artist: "Claude Monet", file: "seerosen.webp" }
  ];
  /* Which paintings hang in which hall (numbers = position in the list above, starting at 0).
     After the last hall it starts again with the first one, but harder. */
  var HALLS = [[0, 1, 2, 3], [4, 5, 6, 7], [8, 9, 10, 11], [12, 13, 14]];

  /* How hard a hall is. level 0 = the first hall. */
  function spotCount(level) { return Math.min(14, 9 + level); }                 // circles to hit
  function spotScale(level) { return Math.max(0.6, 1 - 0.08 * level); }         // how big the circles are
  function frameScale(level) { return [1, 1.12, 1.22, 1.3][Math.min(3, level)]; }   // the paintings get bigger

  /* ---------- fixed sizes (drawn 800 x 600, shown at any size) ---------- */
  var W = 800, H = 600;
  var FLOOR = 478;                                  // where the wall ends in the painting scene
  var PIC = { x: 70, y: 20, w: 660, h: 440 };       // the big painting while painting
  var HAND = { x: 400, y: 492 };
  var REACH = 640;                                  // how far the hardest throw flies
  var PULL = 230;                                   // how far you drag for the hardest throw
  var PREVIEW = 0.5;                                // how much of the flight the arrow shows
  var FLIGHT = 430;                                 // milliseconds in the air

  var GAP = 520;                                    // museum: distance between two paintings
  var FIRST = 430;                                  // museum: where the first painting hangs
  var WORLD = 0;                                    // how long the hall is (set for every hall)
  var NEAR = 120;                                   // how close Dough Vinci must stand to choose
  var SPEED = 270;                                  // walking speed, pixels per second

  function $(id) { return document.getElementById(id); }

  var canvas = $("wand");
  var ctx = canvas.getContext("2d");
  var SCALE = canvas.width / W;

  function picture(src) { var p = new Image(); p.src = src; return p; }
  var vinciBack = picture("../images/run/dough-vinci-turn-3.svg");
  var vinciHalf = picture("../images/run/dough-vinci-turn-2.svg");
  var vinciSide = picture("../images/spiel/dough-vinci-seite.webp");
  var noir = picture("../images/spiel/choc-noir-vorn.webp");
  var noirSide = picture("../images/spiel/choc-noir-seite.webp");
  var vinciPutzt = picture("../images/spiel/dv/dv-putzt.webp");   // scrubbing with the soapy sponge (349 x 420)
  /* The lettering for the signature: load it early so it is there when he signs. */
  if (document.fonts && document.fonts.load) document.fonts.load("400 40px 'Londrina Solid'", "DOUGH ViNCi");

  var level = 0;                      // how many masterpieces are finished = which hall he is in
  var hall = [];                      // the paintings hanging in this hall
  function loadHall(n) {
    return HALLS[n % HALLS.length].map(function (i) {
      var p = PAINTINGS[i];
      if (!p.img) p.img = picture("../images/spiel/" + p.file);
      return p;
    });
  }
  function setHall() {
    hall = loadHall(level);
    loadHall(level + 1);              // fetch the next hall's pictures already
    WORLD = FIRST + GAP * (hall.length - 1) + 430;
  }
  setHall();
  function ready(img) { return img.complete && img.naturalWidth > 0; }

  var CHARGE = 1400;                  // milliseconds of holding the space bar for full power

  var phase = "start";                // start | walk | cut | paint | putzen (cleaning up) | over
  var cut = null;                     // a little film scene: { name, t0, dur, next }
  var charging = null;                // when the space bar went down
  var lastPower = 0;                  // how hard the last throw was (a mark on the meter)
  var signed = 0;                     // how much of the signature is sprayed (0 to 1)
  var held = {};                      // keys and buttons that are held down right now
  var walker = { x: 170, dir: 1, moving: false };
  var chosen = null;                  // the painting being improved
  var spots = [], splats = [], pot = [];
  var aim = { angle: -Math.PI / 2, power: 0.5 };
  var drag = null, blob = null;
  var POT_ORDER = ["R", "Y", "B", "W"];
  var potSel = 0;                     // which paint pot is marked (arrow down moves on, arrow up takes it)
  function potAt(i) { return { x: 29, y: 92 + i * 86, r: 25 }; }   // the pots stand in a column left of the painting
  var hallAt = 0;                     // when he entered this hall
  var startedAt = 0, endsAt = 0, misses = 0, lastShown = -1, lastTime = 0, caught = false;
  var putz = null;                    // the cleaning after being caught (see startCleaning)
  /* Started from the art adventure (js/spiel-dough-vinci-kern.js) instead of the museum walk:
     { onEnde, sekunden, saal, laut, kanone, ... }, see window.DVKlassik at the end. */
  var extern = null;
  var STANDARD_SEKUNDEN = SECONDS;
  /* Creative Chaos: 5 hits in a row without a miss give 10 seconds of bigger splashes. */
  var streak = 0, chaosUntil = 0, chaosCount = 0;
  var CHAOS_NEED = 5, CHAOS_MS = 10000;
  function chaos(now) { return (now || performance.now()) < chaosUntil; }

  /* ---------- colours ---------- */

  function potKey() { return pot.slice().sort().join(""); }
  function colourOf(key) { return POTS[key] || MIXES[key] || null; }
  function say(text) { $("meldung").textContent = text; $("glas-text").textContent = text; }

  function showPot() {
    var colour = colourOf(potKey());
    var swatch = $("topf-farbe");
    swatch.style.backgroundColor = colour ? colour.hex : "";
    swatch.classList.toggle("is-voll", !!colour);
    $("topf-name").textContent = colour ? colour.name : "leer";
  }

  /* The four paint pots, drawn beside the painting. The marked one has a bright ring. */
  function drawPots(now) {
    for (var i = 0; i < POT_ORDER.length; i++) {
      var b = potAt(i), letter = POT_ORDER[i], inside = pot.indexOf(letter) !== -1, marked = i === potSel;
      if (marked) {
        ctx.strokeStyle = "#FFE14A"; ctx.lineWidth = 5;
        ctx.beginPath(); ctx.arc(b.x, b.y, b.r + 7 + Math.sin(now / 180) * 1.5, 0, Math.PI * 2); ctx.stroke();
      }
      ctx.fillStyle = "#3A1D12"; ctx.beginPath(); ctx.arc(b.x, b.y + 3, b.r + 3, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = POTS[letter].hex; ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "#3A1D12"; ctx.lineWidth = 3.5; ctx.stroke();
      if (inside) {                                   // already in the mixing pot: a tick
        ctx.strokeStyle = letter === "W" || letter === "Y" ? "#3A1D12" : "#FFFFFF"; ctx.lineWidth = 5; ctx.lineCap = "round"; ctx.lineJoin = "round";
        ctx.beginPath(); ctx.moveTo(b.x - 10, b.y + 1); ctx.lineTo(b.x - 3, b.y + 9); ctx.lineTo(b.x + 11, b.y - 8); ctx.stroke();
      }
    }
    label(ctx, "↓ wählen", 30, 414, 10.5, "#FFF6E1");
    label(ctx, "↑ nehmen", 30, 431, 10.5, "#FFF6E1");
  }

  function addToPot(letter) {
    if (phase !== "paint") return;
    var at = pot.indexOf(letter);
    if (at !== -1) {                                 // taken a second time: out it goes again
      pot.splice(at, 1);
      showPot();
      say(pot.length ? POTS[letter].name + " ist wieder draussen. Im Topf: " + colourOf(potKey()).name + "." : "Der Topf ist wieder leer.");
      return;
    }
    if (pot.length >= 2) pot = [];                   // a full pot starts fresh
    pot.push(letter);
    showPot();
    var colour = colourOf(potKey());
    say(pot.length === 2 ? "Gemischt: " + colour.name + "!" : colour.name + " ist im Topf.");
  }

  /* ---------- drawing helpers ---------- */

  /* A number between 0 and 1 that is always the same for the same seed. */
  function rnd(seed) { var v = Math.sin(seed * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); }

  /* A wobbly paint blob with drops around it and a drip running down. */
  function drawSplat(c, x, y, r, hex, seed) {
    var i, a, rr;
    c.fillStyle = hex;
    c.strokeStyle = "rgba(58,29,18,0.6)";
    c.lineWidth = 2;
    // a soft outline: curves through the middle between 14 wobbly points
    var pts = [];
    for (i = 0; i < 14; i++) {
      a = i / 14 * Math.PI * 2;
      rr = r * (0.84 + 0.3 * rnd(seed + i * 3.3));
      pts.push([x + Math.cos(a) * rr, y + Math.sin(a) * rr]);
    }
    c.beginPath();
    c.moveTo((pts[13][0] + pts[0][0]) / 2, (pts[13][1] + pts[0][1]) / 2);
    for (i = 0; i < 14; i++) {
      var nx = pts[(i + 1) % 14];
      c.quadraticCurveTo(pts[i][0], pts[i][1], (pts[i][0] + nx[0]) / 2, (pts[i][1] + nx[1]) / 2);
    }
    c.closePath(); c.fill(); c.stroke();
    for (i = 0; i < 6; i++) {
      a = rnd(seed + i * 7.7) * Math.PI * 2;
      rr = r * (1.15 + 0.5 * rnd(seed + i * 1.9));
      c.beginPath();
      c.arc(x + Math.cos(a) * rr, y + Math.sin(a) * rr, r * (0.07 + 0.1 * rnd(seed + i)), 0, Math.PI * 2);
      c.fill(); c.stroke();
    }
    var dx = x + (rnd(seed + 5) - 0.5) * r, len = r * (1.2 + 0.5 * rnd(seed + 9));
    c.beginPath();
    c.moveTo(dx - r * 0.09, y + r * 0.5);
    c.lineTo(dx - r * 0.07, y + len);
    c.arc(dx, y + len, r * 0.08, Math.PI, 0, true);
    c.lineTo(dx + r * 0.09, y + r * 0.5);
    c.fill();
    // a little shine
    c.fillStyle = "rgba(255,255,255,0.35)";
    c.beginPath(); c.ellipse(x - r * 0.3, y - r * 0.35, r * 0.22, r * 0.12, -0.6, 0, Math.PI * 2); c.fill();
  }

  function roundRect(c, x, y, w, h, r) {
    c.beginPath();
    c.moveTo(x + r, y); c.lineTo(x + w - r, y); c.quadraticCurveTo(x + w, y, x + w, y + r);
    c.lineTo(x + w, y + h - r); c.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    c.lineTo(x + r, y + h); c.quadraticCurveTo(x, y + h, x, y + h - r);
    c.lineTo(x, y + r); c.quadraticCurveTo(x, y, x + r, y);
    c.closePath();
  }

  /* The museum wall: deep red with a soft pattern. */
  function drawMuseumWall(c, floorY, shift) {
    var g = c.createLinearGradient(0, 0, 0, floorY);
    g.addColorStop(0, "#5E1F2B"); g.addColorStop(1, "#8A3340");
    c.fillStyle = g; c.fillRect(0, 0, W, floorY);
    c.strokeStyle = "rgba(255,220,160,0.07)"; c.lineWidth = 14;
    for (var x = -((shift || 0) % 80) - 80; x < W + 80; x += 80) {
      c.beginPath(); c.moveTo(x, 0); c.lineTo(x, floorY); c.stroke();
    }
  }

  /* Wooden floor with planks. */
  function drawFloor(c, floorY, shift) {
    var g = c.createLinearGradient(0, floorY, 0, H);
    g.addColorStop(0, "#A8743F"); g.addColorStop(1, "#C99257");
    c.fillStyle = g; c.fillRect(0, floorY, W, H - floorY);
    c.strokeStyle = "rgba(58,29,18,0.22)"; c.lineWidth = 2;
    for (var y = floorY + 26; y < H; y += 34) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); }
    for (var i = -2; i < 12; i++) {
      var x = i * 110 - ((shift || 0) % 110);
      c.beginPath(); c.moveTo(x, floorY); c.lineTo(x - 40, H); c.stroke();
    }
    c.fillStyle = "#3A1D12"; c.fillRect(0, floorY - 10, W, 10);          // skirting board
    c.fillStyle = "#E7C98A"; c.fillRect(0, floorY - 8, W, 3);
  }

  /* A golden frame around a rectangle. */
  function drawFrame(c, x, y, w, h, t) {
    c.fillStyle = "#3A1D12"; roundRect(c, x - t - 3, y - t - 3, w + 2 * t + 6, h + 2 * t + 6, 6); c.fill();
    var g = c.createLinearGradient(x - t, y - t, x + w + t, y + h + t);
    g.addColorStop(0, "#F6D774"); g.addColorStop(0.5, "#D9A22B"); g.addColorStop(1, "#F2C24A");
    c.fillStyle = g; roundRect(c, x - t, y - t, w + 2 * t, h + 2 * t, 4); c.fill();
    c.strokeStyle = "rgba(58,29,18,0.45)"; c.lineWidth = 2;
    c.strokeRect(x - t * 0.5, y - t * 0.5, w + t, h + t);
    c.fillStyle = "#3A1D12"; c.fillRect(x - 2, y - 2, w + 4, h + 4);
  }

  /* A warm cone of light from the ceiling. */
  function drawSpot(c, x, top, bottom, half, strength) {
    var g = c.createLinearGradient(0, top, 0, bottom);
    g.addColorStop(0, "rgba(255,236,170," + (0.42 * strength) + ")");
    g.addColorStop(1, "rgba(255,236,170,0)");
    c.fillStyle = g;
    c.beginPath(); c.moveTo(x - 16, top); c.lineTo(x + 16, top); c.lineTo(x + half, bottom); c.lineTo(x - half, bottom); c.closePath(); c.fill();
    c.fillStyle = "#2A130C"; roundRect(c, x - 20, top - 6, 40, 14, 5); c.fill();
  }

  function label(c, text, x, y, size, colour, font) {
    c.font = (font || "700") + " " + size + "px " + (font ? "'Bagel Fat One', sans-serif" : "Andika, Verdana, sans-serif");
    c.textAlign = "center"; c.textBaseline = "middle";
    c.fillStyle = colour; c.fillText(text, x, y);
  }

  /* A speech bubble with its text; tail = "down" points at the speaker below it. */
  function bubble(c, text, x, y, size, fill) {
    c.font = "400 " + (size || 18) + "px 'Bagel Fat One', sans-serif";
    var w = c.measureText(text).width + 30, h = (size || 18) + 22;
    x = Math.max(w / 2 + 6, Math.min(W - w / 2 - 6, x));
    c.fillStyle = "#3A1D12"; roundRect(c, x - w / 2 - 3, y - h / 2 - 3, w + 6, h + 6, h / 2 + 3); c.fill();
    c.beginPath(); c.moveTo(x - 12, y + h / 2); c.lineTo(x, y + h / 2 + 16); c.lineTo(x + 12, y + h / 2); c.fill();
    c.fillStyle = fill || "#FFFFFF"; roundRect(c, x - w / 2, y - h / 2, w, h, h / 2); c.fill();
    c.beginPath(); c.moveTo(x - 8, y + h / 2 - 2); c.lineTo(x, y + h / 2 + 10); c.lineTo(x + 8, y + h / 2 - 2); c.fill();
    c.fillStyle = "#3A1D12"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(text, x, y + 1);
  }

  /* Dough Vinci from the side (the painted picture looks to the right).
     x, y = where his feet stand, size = his height, dir = 1 looks right, -1 left,
     step = walking position: any number makes him bob and sway, 0 stands still. */
  function drawSideVinci(c, x, y, size, dir, step) {
    if (!ready(vinciSide)) return;
    var w = size * vinciSide.naturalWidth / vinciSide.naturalHeight;
    c.save();
    c.translate(x, y - (step ? Math.abs(Math.sin(step)) * size * 0.07 : 0));
    c.rotate(step ? Math.sin(step) * 0.06 * dir : 0);
    c.scale(dir, 1);
    c.drawImage(vinciSide, -w * 0.5, -size, w, size);
    c.restore();
  }

  /* Choc Noir from the side (his picture looks to the right), walking like Dough Vinci. */
  function drawSideNoir(c, x, y, size, dir, step) {
    if (!ready(noirSide)) return;
    var w = size * noirSide.naturalWidth / noirSide.naturalHeight;
    c.fillStyle = "rgba(20,8,10,0.3)";
    c.beginPath(); c.ellipse(x, y, size * 0.3, size * 0.055, 0, 0, Math.PI * 2); c.fill();
    c.save();
    // a calm, sneaking walk: small bob, hardly any sway (fast big steps looked like shaking)
    c.translate(x, y - (step ? Math.abs(Math.sin(step)) * size * 0.035 : 0));
    c.rotate(step ? Math.sin(step) * 0.025 * dir : 0);
    c.scale(dir, 1);
    c.drawImage(noirSide, -w * 0.5, -size, w, size);
    c.restore();
  }

  /* Choc Noir. dir = 1 looks right. He is a painted picture, so he hops instead of walking. */
  function drawNoir(c, x, y, size, dir, hop, tilt) {
    if (!ready(noir)) return;
    var w = size * noir.naturalWidth / noir.naturalHeight;
    c.fillStyle = "rgba(20,8,10,0.3)";
    c.beginPath(); c.ellipse(x, y, size * 0.33, size * 0.06, 0, 0, Math.PI * 2); c.fill();
    c.save(); c.translate(x, y - (hop || 0)); c.rotate(tilt || 0); c.scale(dir, 1);
    c.drawImage(noir, -w / 2, -size, w, size); c.restore();
  }

  /* ---------- scene 1: walking through the museum ---------- */

  function nearest() {
    var best = null, dist = Infinity;
    hall.forEach(function (p, i) {
      var d = Math.abs(walker.x - (FIRST + i * GAP));
      if (d < dist) { dist = d; best = i; }
    });
    return dist <= NEAR ? best : null;
  }

  /* The gallery. extra (optional) is called before the floor is done, with the camera position:
     the film scenes use it to place the characters themselves. */
  function drawMuseum(now, scene) {
    scene = scene || {};
    var cam = scene.cam !== undefined ? scene.cam : Math.max(0, Math.min(WORLD - W, walker.x - W / 2));
    var floorY = 440, near = scene.lit !== undefined ? scene.lit : nearest(), i, x;
    drawMuseumWall(ctx, floorY, cam);

    // a window with the night outside, at the entrance
    x = 110 - cam;
    ctx.fillStyle = "#3A1D12"; roundRect(ctx, x - 62, 96, 124, 190, 60); ctx.fill();
    ctx.fillStyle = "#1D2A5C"; roundRect(ctx, x - 54, 104, 108, 174, 54); ctx.fill();
    ctx.fillStyle = "#FBE79A"; ctx.beginPath(); ctx.arc(x + 14, 150, 20, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#1D2A5C"; ctx.beginPath(); ctx.arc(x + 23, 144, 18, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#FFFFFF";
    [[-28, 135], [-10, 205], [30, 225], [-34, 250], [8, 120]].forEach(function (s) { ctx.fillRect(x + s[0], s[1], 3, 3); });
    ctx.strokeStyle = "#3A1D12"; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(x, 104); ctx.lineTo(x, 278); ctx.moveTo(x - 54, 200); ctx.lineTo(x + 54, 200); ctx.stroke();

    // the exit at the far end
    x = WORLD - 120 - cam;
    ctx.fillStyle = "#3A1D12"; roundRect(ctx, x - 58, 150, 116, 290, 8); ctx.fill();
    ctx.fillStyle = scene.doorOpen ? "#160A10" : "#6B4A2E"; roundRect(ctx, x - 50, 158, 100, 282, 5); ctx.fill();
    if (!scene.doorOpen) { ctx.fillStyle = "#F2B632"; ctx.beginPath(); ctx.arc(x + 32, 310, 6, 0, Math.PI * 2); ctx.fill(); }
    ctx.fillStyle = "#2E8B4F"; roundRect(ctx, x - 44, 112, 88, 28, 6); ctx.fill();
    label(ctx, "AUSGANG", x, 127, 15, "#FFFFFF");

    // the paintings
    var fs = frameScale(level), fw = 300 * fs, fh = 200 * fs, rope = Math.max(190, fw / 2 + 30);
    for (i = 0; i < hall.length; i++) {
      var p = hall[i];
      x = FIRST + i * GAP - cam;
      if (x < -260 || x > W + 260) continue;
      var lit = near === i;
      drawSpot(ctx, x, 4, 330, 215 * fs, lit ? 1 : 0.45);
      drawFrame(ctx, x - fw / 2, 278 - fh, fw, fh, lit ? 15 : 12);          // later halls: bigger paintings
      if (ready(p.img)) ctx.drawImage(p.img, x - fw / 2, 278 - fh, fw, fh);
      // the little sign under it (long titles are written smaller)
      ctx.fillStyle = "#3A1D12"; roundRect(ctx, x - 112, 302, 224, 50, 8); ctx.fill();
      ctx.fillStyle = "#FFF6E1"; roundRect(ctx, x - 109, 305, 218, 44, 6); ctx.fill();
      label(ctx, p.title, x, 319, Math.min(17, 330 / p.title.length), "#3A1D12", "400");
      label(ctx, p.artist, x, 339, 12.5, "#6A4435");
      // rope in front of it
      ctx.strokeStyle = "#B3202B"; ctx.lineWidth = 6; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(x - rope, 392); ctx.quadraticCurveTo(x, 432, x + rope, 392); ctx.stroke();
      [x - rope, x + rope].forEach(function (px) {
        ctx.fillStyle = "#3A1D12"; ctx.fillRect(px - 6, 380, 12, 70);
        ctx.fillStyle = "#E3B341"; ctx.fillRect(px - 4, 382, 8, 66);
        ctx.beginPath(); ctx.arc(px, 378, 9, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = "#3A1D12"; ctx.lineWidth = 2; ctx.stroke();
        ctx.fillStyle = "#3A1D12"; roundRect(ctx, px - 14, 446, 28, 8, 4); ctx.fill();
        ctx.strokeStyle = "#B3202B"; ctx.lineWidth = 6;
      });
    }

    drawFloor(ctx, floorY, cam);

    if (scene.actors) { scene.actors(cam); return; }

    // Dough Vinci, seen from the side
    var vx = walker.x - cam;
    ctx.fillStyle = "rgba(58,29,18,0.28)";
    ctx.beginPath(); ctx.ellipse(vx, 578, 40, 8, 0, 0, Math.PI * 2); ctx.fill();
    drawSideVinci(ctx, vx, 580, 160, walker.dir, walker.moving ? now / 95 : 0);

    // speech bubble when he stands in front of a painting
    if (phase === "walk" && near !== null) bubble(ctx, "Dieses Bild? Leertaste!", vx, 388 + Math.sin(now / 300) * 3, 19);
    // a banner for a moment when he enters a new hall
    if (phase === "walk" && now - hallAt < 3200) {
      var fade = Math.min(1, (3200 - (now - hallAt)) / 500);
      ctx.globalAlpha = fade;
      ctx.fillStyle = "rgba(20,8,10,0.82)"; roundRect(ctx, 170, 140, 460, 76, 18); ctx.fill();
      label(ctx, "Saal " + (level + 1) + (level ? ": grössere Bilder!" : ""), 400, 180, 34, "#FBE79A", "400");
      ctx.globalAlpha = 1;
    }
    // arrows at the edges show that there is more
    if (phase === "walk") {
      var pulse = 0.55 + 0.35 * Math.sin(now / 260);
      ctx.fillStyle = "rgba(255,246,225," + pulse + ")";
      if (cam > 4) { ctx.beginPath(); ctx.moveTo(14, 240); ctx.lineTo(44, 216); ctx.lineTo(44, 264); ctx.closePath(); ctx.fill(); }
      if (cam < WORLD - W - 4) { ctx.beginPath(); ctx.moveTo(W - 14, 240); ctx.lineTo(W - 44, 216); ctx.lineTo(W - 44, 264); ctx.closePath(); ctx.fill(); }
    }
  }

  /* ---------- scene 2: improving the painting ---------- */

  /* The painting with everything that was thrown at it. final = for the reveal. */
  function drawCanvasArt(c, x, y, w, h, final) {
    var k = w / PIC.w, i, s;
    if (chosen && ready(chosen.img)) c.drawImage(chosen.img, x, y, w, h);
    else { c.fillStyle = "#EDE3CF"; c.fillRect(x, y, w, h); }
    c.save();
    c.beginPath(); c.rect(x, y, w, h); c.clip();
    for (i = 0; i < splats.length; i++) {
      s = splats[i];
      drawSplat(c, x + (s.x - PIC.x) * k, y + (s.y - PIC.y) * k, s.r * k, s.hex, s.seed);
    }
    for (i = 0; i < spots.length; i++) {
      s = spots[i];
      if (s.done) drawSplat(c, x + (s.x - PIC.x) * k, y + (s.y - PIC.y) * k, s.r * 1.06 * k, colourOf(s.c).hex, i * 13.7 + 2);
    }
    c.restore();
    if (signed > 0) drawSignature(c, x, y, w, h);
    if (final) return;
    for (i = 0; i < spots.length; i++) {              // the circles still to hit
      s = spots[i];
      if (s.done) continue;
      c.fillStyle = "rgba(255,255,255,0.28)";
      c.beginPath(); c.arc(s.x, s.y, s.r, 0, Math.PI * 2); c.fill();
      c.setLineDash([10, 7]);
      c.lineWidth = 6; c.strokeStyle = "#3A1D12"; c.stroke();
      c.lineWidth = 2.5; c.strokeStyle = "#FFFFFF"; c.stroke();
      c.setLineDash([]);
      c.fillStyle = "#FFFFFF"; c.beginPath(); c.arc(s.x, s.y, 14.5, 0, Math.PI * 2); c.fill();
      c.fillStyle = colourOf(s.c).hex; c.strokeStyle = "#3A1D12"; c.lineWidth = 2.5;
      c.beginPath(); c.arc(s.x, s.y, 11.5, 0, Math.PI * 2); c.fill(); c.stroke();
    }
  }

  /* «DOUGH ViNCi», sprayed in the corner in the style of the DARLINGS logo: fat graffiti
     letters, every one in its own colours, black edge, pink spray cloud and drips.
     Only the part up to "signed" is there yet. */
  var SIGN = "DOUGH ViNCi";
  var SIGN_COLOURS = [["#45D6DC", "#9B5DE5"], ["#35C4E0", "#4A7BE8"], ["#F58A7C", "#E5262B"], ["#FFE94A", "#F28A1E"],
                      ["#B4E23C", "#1FA37A"], ["#9BDC3A", "#2FA6D9"], ["#F58BB4", "#3FA9E0"], ["#FFE14A", "#F7A21E"]];
  function drawSignature(c, x, y, w, h) {
    var k = w / PIC.w, size = 50 * k, i, pass;
    c.save();
    c.font = "400 " + size + "px 'Londrina Solid', 'Bagel Fat One', sans-serif";
    c.textAlign = "left"; c.textBaseline = "alphabetic"; c.lineJoin = "round";
    var widths = [], width = 0;
    for (i = 0; i < SIGN.length; i++) { widths.push(c.measureText(SIGN[i]).width + (SIGN[i] === " " ? -4 * k : 1.5 * k)); width += widths[i]; }
    var left = x + w - width - 30 * k, base = y + h - 30 * k;
    c.translate(left, base);
    c.rotate(-0.06);
    c.beginPath(); c.rect(-26 * k, -size * 1.5, (width + 52 * k) * signed, size * 2.6); c.clip();

    // the pink spray cloud with splashes and drips
    c.fillStyle = "#EE86E2";
    for (i = 0; i < 16; i++) {
      c.beginPath();
      c.arc(rnd(i * 3.1) * (width + 30 * k) - 15 * k, -size * 0.36 + (rnd(i * 5.7) - 0.5) * size * 1.5, (2 + rnd(i) * 5) * k, 0, Math.PI * 2);
      c.fill();
    }
    [0.07, 0.33, 0.58, 0.86].forEach(function (f, n) {
      var len = size * (0.35 + 0.4 * rnd(n + 2));
      c.fillRect(width * f, 0, 4 * k, len);
      c.beginPath(); c.arc(width * f + 2 * k, len, 3.2 * k, 0, Math.PI * 2); c.fill();
    });
    for (pass = 0; pass < 4; pass++) {
      var at = 0;
      for (i = 0; i < SIGN.length; i++) {
        var ch = SIGN[i], cw = widths[i];
        if (ch !== " ") {
          c.save();
          c.translate(at + cw / 2, (rnd(i * 2.3) - 0.5) * 7 * k);           // every letter dances a little
          c.rotate((rnd(i * 4.1) - 0.5) * 0.16);
          c.textAlign = "center";
          if (pass === 0) { c.strokeStyle = "#EE86E2"; c.lineWidth = 19 * k; c.strokeText(ch, 0, 0); }
          else if (pass === 1) {                                           // black edge with a shadow to the lower left
            c.strokeStyle = "#111111"; c.lineWidth = 9 * k;
            c.strokeText(ch, -3 * k, 3.5 * k); c.strokeText(ch, 0, 0);
          } else if (pass === 2) {
            var pair = SIGN_COLOURS[i % SIGN_COLOURS.length];
            var g = c.createLinearGradient(0, -size * 0.72, 0, 0);
            g.addColorStop(0, pair[0]); g.addColorStop(0.45, pair[0]); g.addColorStop(1, pair[1]);
            c.fillStyle = g; c.fillText(ch, 0, 0);
          } else {                                                          // the white shine inside the letters
            c.translate(-1 * k, -size * 0.36); c.scale(0.8, 0.8); c.translate(0, size * 0.36);
            c.strokeStyle = "rgba(255,255,255,0.75)"; c.lineWidth = 1.7 * k; c.strokeText(ch, 0, 0);
          }
          c.restore();
        }
        at += cw;
      }
    }
    c.restore();
    canAt = { x: left + width * signed, y: base - size * 0.4 };   // where the spray can is
  }

  function landing() {
    var d = aim.power * REACH;
    return { x: HAND.x + Math.cos(aim.angle) * d, y: HAND.y + Math.sin(aim.angle) * d };
  }

  /* The aim: a fat arrow that grows and turns from yellow to red with the power,
     and a rocket flame behind the paint that grows with it too. */
  function drawAim(now) {
    var a = aim.angle, loading = charging !== null || drag !== null;
    var p = loading ? aim.power : 0;

    if (!loading) {                                   // nothing loaded: just a thin pointer for the direction
      ctx.save();
      ctx.translate(HAND.x, HAND.y); ctx.rotate(a);
      ctx.setLineDash([3, 11]); ctx.lineCap = "round";
      ctx.strokeStyle = "#3A1D12"; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(22, 0); ctx.lineTo(120, 0); ctx.stroke();
      ctx.strokeStyle = "#FFFFFF"; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(22, 0); ctx.lineTo(120, 0); ctx.stroke();
      ctx.restore();
    }

    var len = Math.max(34, p * REACH * PREVIEW);
    var wide = 7 + 13 * p, head = 16 + 16 * p;
    var hue = 52 - 50 * p;                                  // yellow -> red
    var flick = 0.85 + 0.15 * Math.sin(now / 45);

    if (loading) {
    ctx.save();
    ctx.translate(HAND.x, HAND.y);
    ctx.rotate(a);

    // the flame, pointing backwards
    var fl = (22 + 95 * p) * flick;
    ctx.fillStyle = "rgba(255,120,30,0.8)";
    ctx.beginPath(); ctx.moveTo(-10, -wide * 0.9); ctx.quadraticCurveTo(-fl * 0.55, -wide * 1.5, -fl, 0);
    ctx.quadraticCurveTo(-fl * 0.55, wide * 1.5, -10, wide * 0.9); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "rgba(255,225,90,0.9)";
    ctx.beginPath(); ctx.moveTo(-10, -wide * 0.5); ctx.quadraticCurveTo(-fl * 0.4, -wide * 0.8, -fl * 0.62, 0);
    ctx.quadraticCurveTo(-fl * 0.4, wide * 0.8, -10, wide * 0.5); ctx.closePath(); ctx.fill();

    // the arrow
    ctx.beginPath();
    ctx.moveTo(8, -wide / 2); ctx.lineTo(len - head, -wide / 2); ctx.lineTo(len - head, -head * 0.75);
    ctx.lineTo(len, 0); ctx.lineTo(len - head, head * 0.75); ctx.lineTo(len - head, wide / 2); ctx.lineTo(8, wide / 2);
    ctx.closePath();
    ctx.lineJoin = "round"; ctx.lineWidth = 7; ctx.strokeStyle = "#3A1D12"; ctx.stroke();
    ctx.lineWidth = 3; ctx.strokeStyle = "#FFFFFF"; ctx.stroke();
    ctx.fillStyle = "hsl(" + hue + ", 95%, 54%)"; ctx.fill();
    ctx.restore();
    }

    // power meter, with a little mark for the last throw
    // (in the full-screen view it moves to the right, out from under the glass arrow buttons)
    var mx = full ? 212 : 0;
    ctx.fillStyle = "#3A1D12"; roundRect(ctx, mx + 22, 486, 44, 106, 10); ctx.fill();
    ctx.fillStyle = "#FFF6E1"; roundRect(ctx, mx + 26, 490, 36, 98, 7); ctx.fill();
    if (p > 0) { ctx.fillStyle = "hsl(" + hue + ", 95%, 54%)"; roundRect(ctx, mx + 29, 585 - 92 * p, 30, Math.max(6, 92 * p), 5); ctx.fill(); }
    if (lastPower > 0) { ctx.fillStyle = "#3A1D12"; ctx.fillRect(mx + 20, 584 - 92 * lastPower, 48, 3); }
    label(ctx, "KRAFT", mx + 108, 520, 17, "#FFF6E1", "400");
    label(ctx, Math.round(p * 100) + " %", mx + 108, 548, 24, "#FFF6E1", "400");
  }

  /* Little rainbow stars around a point (Creative Chaos). */
  function sparkle(x, y, now, spread) {
    for (var i = 0; i < 6; i++) {
      var a = now / 160 + i * 1.05, d = spread * (0.6 + 0.4 * Math.sin(now / 90 + i));
      ctx.fillStyle = "hsl(" + ((now / 4 + i * 60) % 360) + ",95%,60%)";
      ctx.beginPath(); ctx.arc(x + Math.cos(a) * d, y + Math.sin(a) * d, 3.5, 0, Math.PI * 2); ctx.fill();
    }
  }
  /* The Creative Chaos meter at the top: five dots for five hits in a row, then a rainbow. */
  function drawChaos(now) {
    var on = chaos(now), x = 300, y = 6;
    if (on) {                                        // a glowing rainbow frame round the painting
      var g = ctx.createLinearGradient(PIC.x, 0, PIC.x + PIC.w, 0);
      for (var k = 0; k <= 6; k++) g.addColorStop(k / 6, "hsl(" + ((k * 60 + now / 6) % 360) + ",95%,58%)");
      ctx.strokeStyle = g; ctx.lineWidth = 8 + 3 * Math.sin(now / 120);
      roundRect(ctx, PIC.x - 6, PIC.y - 6, PIC.w + 12, PIC.h + 12, 14); ctx.stroke();
    }
    ctx.fillStyle = "rgba(20,8,10,0.72)"; roundRect(ctx, x, y, 200, 26, 13); ctx.fill();
    if (on) {
      var left = (chaosUntil - now) / CHAOS_MS;
      var gr = ctx.createLinearGradient(x, 0, x + 200, 0);
      ["#EE5C8F", "#F7C52B", "#3FA64B", "#2F6FDE", "#8A4BC9"].forEach(function (c, i) { gr.addColorStop(i / 4, c); });
      ctx.fillStyle = gr; roundRect(ctx, x + 3, y + 3, 194 * left, 20, 10); ctx.fill();
      label(ctx, "KREATIVES CHAOS!", x + 100, y + 14, 13, "#FFFFFF", "400");
    } else {
      label(ctx, "Chaos", x + 34, y + 14, 12.5, "#FFF6E1", "400");
      for (var i = 0; i < CHAOS_NEED; i++) {
        ctx.fillStyle = i < streak ? "hsl(" + (i * 60 + 320) % 360 + ",90%,60%)" : "rgba(255,246,225,0.25)";
        ctx.beginPath(); ctx.arc(x + 82 + i * 25, y + 13, 8, 0, Math.PI * 2); ctx.fill();
      }
    }
  }

  /* Dough Vinci from behind (or half turned), standing on y. */
  function drawBackVinci(x, y, width, img) {
    if (!ready(img)) return;
    var h = width * img.naturalHeight / img.naturalWidth;
    ctx.drawImage(img, x - width / 2, y - h, width, h);
  }

  function drawStudio(now, scene) {
    var i;
    scene = scene || {};
    drawMuseumWall(ctx, FLOOR, 0);
    drawSpot(ctx, 400, 0, 470, 420, 1);
    drawFrame(ctx, PIC.x, PIC.y, PIC.w, PIC.h, 14);
    drawCanvasArt(ctx, PIC.x, PIC.y, PIC.w, PIC.h, false);

    // paint that missed the picture and hit the wall
    for (i = 0; i < splats.length; i++) {
      var s = splats[i];
      var onPicture = s.x > PIC.x && s.x < PIC.x + PIC.w && s.y > PIC.y && s.y < PIC.y + PIC.h;
      if (!onPicture && s.y < FLOOR) drawSplat(ctx, s.x, s.y, s.r, s.hex, s.seed);
    }
    drawFloor(ctx, FLOOR, 0);
    for (i = 0; i < splats.length; i++) {
      if (splats[i].y >= FLOOR) drawSplat(ctx, splats[i].x, splats[i].y + 14, splats[i].r * 0.8, splats[i].hex, splats[i].seed);
    }
    // darker corners, like a museum at night
    var shade = ctx.createRadialGradient(400, 250, 260, 400, 250, 560);
    shade.addColorStop(0, "rgba(20,8,10,0)"); shade.addColorStop(1, "rgba(20,8,10,0.5)");
    ctx.fillStyle = shade; ctx.fillRect(0, 0, W, H);

    // Choc Noir creeps closer from the right while the time runs
    if (phase === "paint") {
      var gone = Math.min(1, (now - startedAt) / (SECONDS * 1000));
      var nx = 850 - (850 - 478) * gone, hop = Math.abs(Math.sin(now / 130)) * 5;
      hop = 0;
      drawSideNoir(ctx, nx, 594, 112, -1, now / (340 - 100 * gone));
      var lx = Math.min(nx, W - 84);                  // the sign stays inside the picture
      ctx.fillStyle = "#3A1D12"; roundRect(ctx, lx - 76, 462 - hop, 152, 30, 14); ctx.fill();
      ctx.fillStyle = gone > 0.83 ? "#FDE3DF" : "#FFFFFF"; roundRect(ctx, lx - 73, 465 - hop, 146, 24, 11); ctx.fill();
      label(ctx, gone > 0.83 ? "Gleich hab ich dich!" : "Choc Noir kommt!", lx, 478 - hop, 13.5, "#3A1D12");
    }

    if (scene.actors) { scene.actors(); return; }

    // Dough Vinci, seen from behind
    drawBackVinci(HAND.x, 598, 112, vinciBack);

    if (phase === "paint") { drawPots(now); drawAim(now); drawChaos(now); }

    // the paint in his hand
    var colour = colourOf(potKey());
    if (phase === "paint" && !blob) {
      ctx.fillStyle = colour ? colour.hex : "#FFF6E1";
      ctx.strokeStyle = "#3A1D12"; ctx.lineWidth = 3;
      if (!colour) ctx.setLineDash([5, 5]);
      ctx.beginPath(); ctx.arc(HAND.x, HAND.y, 16, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.setLineDash([]);
    }
    // the paint in the air
    if (blob) {
      var t = Math.min(1, (now - blob.t0) / (blob.big ? FLIGHT * 0.7 : FLIGHT));
      var x = blob.from.x + (blob.to.x - blob.from.x) * t;
      var y = blob.from.y + (blob.to.y - blob.from.y) * t - Math.sin(t * Math.PI) * 46;
      ctx.fillStyle = blob.hex; ctx.strokeStyle = "#3A1D12"; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(x, y, (16 - 5 * t) * (blob.big ? 1.6 : 1), 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      if (blob.big) sparkle(x, y, now, 26);
      if (t >= 1) land();
    }
  }

  /* ---------- music ----------
     Made by the browser itself, no sound files: a sneaking bass line with a ticking
     clock. It starts quietly and gets louder and faster the closer Choc Noir comes;
     near the end nervous high notes join in. */
  var music = (function () {
    var ac = null, master = null, playing = false, next = 0, step = 0, level = 0;
    var BASS = [110, 0, 110, 0, 130.81, 0, 123.47, 0, 110, 0, 110, 0, 164.81, 0, 155.56, 0];   // A A C B | A A E D#

    function note(freq, at, length, type, loud) {
      var osc = ac.createOscillator(), gain = ac.createGain();
      osc.type = type; osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.0001, at);
      gain.gain.exponentialRampToValueAtTime(loud, at + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, at + length);
      osc.connect(gain); gain.connect(master);
      osc.start(at); osc.stop(at + length + 0.05);
    }
    return {
      /* Browsers only allow sound after a click or key press: call this from one. */
      unlock: function () {
        try {
          if (!ac) {
            var Ctor = window.AudioContext || window.webkitAudioContext;
            if (!Ctor) return;
            ac = new Ctor();
            master = ac.createGain(); master.gain.value = 0; master.connect(ac.destination);
          }
          if (ac.state !== "running" && ac.resume) ac.resume();
        } catch (err) { ac = null; }
      },
      start: function () { if (ac) { playing = true; step = 0; next = ac.currentTime + 0.1; } },
      stop: function () {
        playing = false;
        if (ac) master.gain.setTargetAtTime(0, ac.currentTime, 0.08);
      },
      /* Call every frame while painting. near = 0 (Choc Noir far away) to 1 (he is here). */
      tick: function (near) {
        if (!ac || !playing) return;
        near = near > 0 ? Math.min(1, near) : 0;         // never below 0: the sound code refuses odd numbers
        level = 0.14 + 0.36 * Math.pow(near, 1.4);
        master.gain.setTargetAtTime(level, ac.currentTime, 0.2);
        var beat = 60 / (96 + 60 * near) / 2;            // faster and faster
        while (next < ac.currentTime + 0.15) {
          var f = BASS[step % 16];
          if (f) note(f, next, beat * 1.6, "triangle", 0.9);
          if (step % 2 === 1) note(1800, next, 0.03, "square", 0.12);                    // tick
          if (near > 0.45 && step % 4 === 2) note(f ? f * 4 : 440, next, beat * 0.9, "sine", 0.25);
          if (near > 0.75) note(step % 2 ? 659.25 : 698.46, next, beat * 0.95, "sawtooth", 0.1);   // nervous E and F
          next += beat; step++;
        }
      },
      /* A short tune for the ending: happy (true) or caught (false). */
      sting: function (happy) {
        if (!ac) return;
        var t = ac.currentTime + 0.12;
        master.gain.cancelScheduledValues(t); master.gain.setTargetAtTime(0.28, t, 0.02);
        (happy ? [523.25, 659.25, 783.99, 1046.5] : [392, 311.13, 261.63, 196]).forEach(function (f, i) {
          note(f, t + i * (happy ? 0.13 : 0.2), happy ? 0.35 : 0.5, happy ? "triangle" : "sawtooth", happy ? 0.8 : 0.4);
        });
        master.gain.setTargetAtTime(0, t + 1.6, 0.2);
      },
      /* Little sounds while cleaning: "schrubb" (the sponge squeaks), "pling" (a splat is gone),
         "fertig" (all clean). */
      fx: function (kind) {
        if (!ac) return;
        var t = ac.currentTime + 0.01;
        if (!playing) { master.gain.cancelScheduledValues(t); master.gain.setTargetAtTime(0.3, t, 0.01); }
        if (kind === "schrubb") {
          var f = 950 + Math.random() * 350;
          note(f, t, 0.06, "triangle", 0.22); note(f * 1.3, t + 0.05, 0.05, "triangle", 0.16);
        } else if (kind === "pling") {
          note(1046.5, t, 0.2, "sine", 0.5); note(1567.98, t + 0.08, 0.3, "sine", 0.4);
        } else if (kind === "fertig") {
          [783.99, 987.77, 1174.66, 1567.98].forEach(function (fr, i) { note(fr, t + i * 0.09, 0.3, "sine", 0.45); });
        }
      }
    };
  })();

  /* Wake the sound with the very first click, tap or key press on the page. */
  ["pointerdown", "touchend", "keydown"].forEach(function (name) {
    document.addEventListener(name, function () { music.unlock(); }, true);
  });

  /* ---------- the little film scenes ---------- */

  var BIG = { x: 25, y: 46, w: 750, h: 500 };          // the painting, zoomed in
  var canAt = null;                                    // where the spray can is while he signs

  function ease(t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function part(p, from, to) { return Math.max(0, Math.min(1, (p - from) / (to - from))); }

  function shadow(x, y, r) {
    ctx.fillStyle = "rgba(58,29,18,0.28)";
    ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.2, 0, 0, Math.PI * 2); ctx.fill();
  }

  /* The painting big on the screen, for the happy ending. */
  function drawBig(grow) {
    drawStudio(0, { actors: function () {} });
    ctx.fillStyle = "rgba(20,8,10," + (0.78 * grow) + ")"; ctx.fillRect(0, 0, W, H);
    var e = ease(grow);
    var x = PIC.x + (BIG.x - PIC.x) * e, y = PIC.y + (BIG.y - PIC.y) * e;
    var w = PIC.w + (BIG.w - PIC.w) * e, h = PIC.h + (BIG.h - PIC.h) * e;
    drawFrame(ctx, x, y, w, h, 14 + 4 * e);
    drawCanvasArt(ctx, x, y, w, h, true);
  }

  /* Another hall of the museum: Choc Noir on his night round. */
  function drawNoirHall(now, p) {
    var g = ctx.createLinearGradient(0, 0, 0, 440), i;
    g.addColorStop(0, "#12363F"); g.addColorStop(1, "#2B6672");
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, 440);
    ctx.strokeStyle = "rgba(255,255,255,0.05)"; ctx.lineWidth = 14;
    for (i = 30; i < W; i += 80) { ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, 440); ctx.stroke(); }

    // the way to the paintings
    ctx.fillStyle = "#3A1D12"; roundRect(ctx, 648, 120, 132, 322, 66); ctx.fill();
    ctx.fillStyle = "#140A12"; roundRect(ctx, 658, 130, 112, 312, 56); ctx.fill();
    ctx.fillStyle = "#E7C98A"; roundRect(ctx, 630, 80, 168, 30, 6); ctx.fill();
    label(ctx, "GEMÄLDE →", 714, 96, 15, "#3A1D12");

    // statues on their stands
    [130, 330].forEach(function (sx, n) {
      ctx.fillStyle = "#3A1D12"; roundRect(ctx, sx - 44, 300, 88, 142, 6); ctx.fill();
      ctx.fillStyle = "#D8CDB8"; roundRect(ctx, sx - 40, 304, 80, 138, 4); ctx.fill();
      ctx.fillStyle = "#3A1D12"; ctx.fillRect(sx - 48, 296, 96, 12);
      ctx.fillStyle = "#EFE7D6"; ctx.strokeStyle = "#3A1D12"; ctx.lineWidth = 4;
      if (n === 0) {                                   // a bust
        ctx.beginPath(); ctx.moveTo(sx - 34, 296); ctx.quadraticCurveTo(sx - 30, 252, sx, 250); ctx.quadraticCurveTo(sx + 30, 252, sx + 34, 296); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.arc(sx, 222, 30, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      } else {                                         // a vase
        ctx.beginPath(); ctx.moveTo(sx - 16, 190); ctx.lineTo(sx + 16, 190); ctx.quadraticCurveTo(sx + 8, 215, sx + 34, 245);
        ctx.quadraticCurveTo(sx + 40, 285, sx + 18, 296); ctx.lineTo(sx - 18, 296); ctx.quadraticCurveTo(sx - 40, 285, sx - 34, 245);
        ctx.quadraticCurveTo(sx - 8, 215, sx - 16, 190); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.strokeStyle = "#2F6FDE"; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(sx - 30, 256); ctx.lineTo(sx + 30, 256); ctx.stroke();
      }
    });
    drawFloor(ctx, 440, 0);

    // Choc Noir looks left, looks right, listens, and then he is off
    var running = part(p, 0.74, 1);
    var x = 440 + ease(running) * 380;
    var listening = p >= 0.36 && p < 0.74;
    var dir = p < 0.12 ? -1 : p < 0.24 ? 1 : p < 0.36 ? -1 : 1;
    var hop = listening ? Math.abs(Math.sin(now / 380)) * 3 : 0;

    // his torch
    if (!listening) {
      var cone = ctx.createLinearGradient(x, 0, x + dir * 300, 0);
      cone.addColorStop(0, "rgba(255,240,170,0.5)"); cone.addColorStop(1, "rgba(255,240,170,0)");
      ctx.fillStyle = cone;
      ctx.beginPath(); ctx.moveTo(x + dir * 40, 500); ctx.lineTo(x + dir * 330, 400); ctx.lineTo(x + dir * 330, 590); ctx.closePath(); ctx.fill();
    }

    if (listening) drawNoir(ctx, x, 580, 170, 1, hop);                      // he stops and listens, facing us
    else drawSideNoir(ctx, x, 582, 176, dir, running > 0 ? now / 120 : 0);

    // a noise from the paintings
    if (p > 0.36 && p < 0.78) {
      ctx.strokeStyle = "rgba(255,246,225,0.9)"; ctx.lineWidth = 4; ctx.lineCap = "round";
      for (i = 0; i < 3; i++) {
        var r = 22 + i * 20 + ((now / 14) % 20);
        ctx.beginPath(); ctx.arc(700, 330, r, Math.PI * 0.8, Math.PI * 1.2); ctx.stroke();
      }
      label(ctx, "PLATSCH!", 610, 250 + Math.sin(now / 90) * 3, 22, "#FBE79A", "400");
    }
    if (p < 0.36) bubble(ctx, level ? "Wo steckt er nur?" : "Alles ruhig im Museum …", x, 372, 18);
    else if (p < 0.74) bubble(ctx, level ? "Schon wieder dieses Platschen!" : "Hm? Was war das?", x, 372, 20);
    else bubble(ctx, level ? "Diesmal krieg ich dich!" : "Da ist jemand bei den Bildern!", x, 372, 19, "#FDE3DF");

    ctx.fillStyle = "rgba(20,8,10,0.75)"; roundRect(ctx, 16, 14, 356, 40, 12); ctx.fill();
    label(ctx, "Währenddessen im Saal nebenan …", 194, 35, 17, "#FFF6E1");
  }

  /* A bucket of water standing on y; sponge = true puts the sponge on its rim. */
  function drawBucket(bx, by, sponge) {
    shadow(bx, by, 30);
    ctx.fillStyle = "#3A1D12"; ctx.beginPath(); ctx.moveTo(bx - 30, by - 52); ctx.lineTo(bx + 30, by - 52); ctx.lineTo(bx + 23, by + 2); ctx.lineTo(bx - 23, by + 2); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#9FB6C4"; ctx.beginPath(); ctx.moveTo(bx - 26, by - 49); ctx.lineTo(bx + 26, by - 49); ctx.lineTo(bx + 20, by - 1); ctx.lineTo(bx - 20, by - 1); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#3A1D12"; ctx.beginPath(); ctx.ellipse(bx, by - 51, 30, 8, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#8CC4F2"; ctx.beginPath(); ctx.ellipse(bx, by - 51, 26, 5.5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#3A1D12"; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(bx, by - 50, 30, Math.PI, 0); ctx.stroke();
    if (!sponge) return;
    ctx.fillStyle = "#3A1D12"; roundRect(ctx, bx - 22, by - 70, 38, 22, 7); ctx.fill();
    ctx.fillStyle = "#F7C52B"; roundRect(ctx, bx - 19, by - 67, 32, 16, 5); ctx.fill();
    ctx.fillStyle = "#D9A22B"; [[-12, -62], [-2, -58], [6, -63]].forEach(function (d) { ctx.beginPath(); ctx.arc(bx + d[0], by + d[1], 2, 0, Math.PI * 2); ctx.fill(); });
  }

  /* The unhappy ending. p runs from 0 to 1 while Choc Noir jumps and «ERWISCHT!» flashes;
     then the cleaning starts (drawPutzen). */
  function drawCaught(now, p) {
    // one short, soft bump when he lands (no long rattling)
    var shake = p > 0.3 && p < 0.4 ? Math.sin((p - 0.3) / 0.1 * Math.PI * 2) * 3 * (1 - (p - 0.3) / 0.1) : 0;
    ctx.save(); ctx.translate(shake, 0);
    drawStudio(now, { actors: function () {
      var jump = part(p, 0, 0.3), settle = part(p, 0.75, 1);
      // Dough Vinci turns round, caught
      if (settle > 0) { shadow(318, 592, 36); drawSideVinci(ctx, 318, 594, 128, 1, 0); }
      else drawBackVinci(HAND.x - 82 * part(p, 0.3, 0.75), 598, 112, vinciBack);

      // the bucket of water with the sponge
      if (settle > 0) drawBucket(408, 592, true);

      // Choc Noir jumps in
      var nx = 478 + 22 * settle;
      drawNoir(ctx, nx - ease(jump) * 40 * (1 - settle), 592 - Math.sin(jump * Math.PI) * 70, 104 + ease(jump) * 26, settle > 0 ? 1 : -1, 0, 0);

      if (p > 0.3 && p < 0.92) {
        var grow = Math.min(1, (p - 0.3) * 6) * (p > 0.8 ? 1 - (p - 0.8) / 0.12 : 1);
        ctx.save(); ctx.translate(400, 250); ctx.rotate(-0.08); ctx.scale(Math.max(0.01, grow), Math.max(0.01, grow));
        ctx.fillStyle = "#F2B632"; ctx.strokeStyle = "#3A1D12"; ctx.lineWidth = 6; ctx.beginPath();
        for (var q = 0; q < 28; q++) { var rr = q % 2 ? 150 : 215, aa = q / 28 * Math.PI * 2; ctx.lineTo(Math.cos(aa) * rr * 1.35, Math.sin(aa) * rr * 0.62); }
        ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.font = "400 " + (78 + Math.sin(now / 100) * 2) + "px 'Bagel Fat One', sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
        ctx.lineJoin = "round"; ctx.strokeStyle = "#FFFFFF"; ctx.lineWidth = 10; ctx.strokeText("ERWISCHT!", 0, 4);
        ctx.fillStyle = "#A8231B"; ctx.fillText("ERWISCHT!", 0, 4);
        ctx.restore();
      }
    } });
    ctx.restore();
  }

  function drawCut(now) {
    var p = Math.max(0, Math.min(1, (now - cut.t0) / cut.dur));
    var name = cut.name, index = hall.indexOf(chosen), ms = now - cut.t0;

    if (name === "turn") {                             // he turns to his painting
      drawMuseum(now, { lit: index, actors: function (cam) {
        var x = walker.x - cam;
        shadow(x, 578, 40);
        // he turns in under a second and then stands in front of his painting for three more
        if (ms < 450) drawSideVinci(ctx, x, 580, 160, walker.dir, 0);
        // the turned pictures have some empty space around the figure: drawn this big they match the side view
        else if (ms < 900) drawBackVinci(x, 594, 160, vinciHalf);
        else drawBackVinci(x, 594, 160, vinciBack);
        if (ms > 700) bubble(ctx, "Das hier wird ein Meisterwerk!", x, 384, 18);
      } });
    } else if (name === "noir") {
      drawNoirHall(now, p);
    } else if (name === "zoom") {                      // finished: closer to the painting
      drawBig(p);
    } else if (name === "fertig") {
      drawBig(1);
      var pop = Math.min(1, p * 4), size = 86 * (0.5 + 0.5 * pop) + Math.sin(now / 120) * 2;
      ctx.save(); ctx.translate(400, 440); ctx.rotate(-0.07);
      ctx.font = "400 " + size + "px 'Bagel Fat One', sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.lineJoin = "round"; ctx.strokeStyle = "#3A1D12"; ctx.lineWidth = 20; ctx.strokeText("Fertig!", 0, 0);
      ctx.strokeStyle = "#FFFFFF"; ctx.lineWidth = 9; ctx.strokeText("Fertig!", 0, 0);
      ctx.fillStyle = "#F2B632"; ctx.fillText("Fertig!", 0, 0);
      ctx.restore();
    } else if (name === "sign") {                      // he signs it with the spray can
      signed = Math.min(1, ease(part(p, 0.1, 0.85)));
      drawBig(1);
      if (canAt && p < 0.92) {
        var cx = canAt.x + 26, cy = canAt.y + 30 + Math.sin(now / 60) * 3;
        ctx.fillStyle = "rgba(238,92,143,0.35)";       // the mist
        for (var m = 0; m < 9; m++) { ctx.beginPath(); ctx.arc(canAt.x + rnd(m + Math.floor(now / 60)) * 26 - 6, canAt.y + rnd(m * 3 + Math.floor(now / 60)) * 30 - 15, 3 + rnd(m) * 5, 0, Math.PI * 2); ctx.fill(); }
        ctx.save(); ctx.translate(cx, cy); ctx.rotate(-0.5);
        ctx.fillStyle = "#3A1D12"; roundRect(ctx, -15, -6, 30, 62, 8); ctx.fill(); roundRect(ctx, -8, -20, 16, 18, 4); ctx.fill();
        ctx.fillStyle = "#EE5C8F"; roundRect(ctx, -12, -3, 24, 56, 6); ctx.fill();
        ctx.fillStyle = "#FFFFFF"; roundRect(ctx, -12, 14, 24, 14, 0); ctx.fill();
        ctx.fillStyle = "#D8D8D8"; roundRect(ctx, -5, -17, 10, 13, 3); ctx.fill();
        ctx.fillStyle = "#C98B4D"; ctx.strokeStyle = "#3A1D12"; ctx.lineWidth = 3;      // his hand
        ctx.beginPath(); ctx.arc(4, 44, 15, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.restore();
      }
    } else if (name === "escape") {                    // he runs for the exit, Choc Noir is too late
      drawMuseum(now, { cam: WORLD - W, lit: null, doorOpen: true, actors: function () {
        var run = part(p, 0, 0.3);
        if (run < 1) {
          var vx = 130 + run * 560;
          shadow(vx, 578, 40);
          drawSideVinci(ctx, vx, 580, 160, 1, now / 55);
          if (run > 0.15) bubble(ctx, "Ab in den nächsten Saal!", vx, 388, 18);
        }
        var come = part(p, 0.22, 0.5);
        if (come > 0) {
          var nx = -80 + ease(come) * 470;
          var sad = p > 0.5 && p < 0.78, cheeky = p >= 0.78;
          var hop = come < 1 ? Math.abs(Math.sin(now / 70)) * 16 : cheeky ? Math.abs(Math.sin(now / 200)) * 12 : 0;
          if (come < 1) drawSideNoir(ctx, nx, 582, 176, 1, now / 120);
          else drawNoir(ctx, nx, 580, 170, 1, hop, sad ? 0.1 : 0);
          if (sad) {
            ctx.fillStyle = "#8CC4F2"; ctx.strokeStyle = "#3A1D12"; ctx.lineWidth = 2.5;       // a drop of sweat
            ctx.beginPath(); ctx.moveTo(nx + 62, 426); ctx.quadraticCurveTo(nx + 74, 446, nx + 62, 452); ctx.quadraticCurveTo(nx + 50, 446, nx + 62, 426); ctx.fill(); ctx.stroke();
            bubble(ctx, "Mist! Schon wieder entwischt …", nx, 372, 18);
          }
          if (cheeky) bubble(ctx, "Nächstes Mal krieg ich dich, Dough Vinci!", nx + 40, 368 - hop, 18, "#FBE6AE");
        }
      } });
    } else if (name === "caught") {                    // Choc Noir jumps on him
      drawCaught(now, p);
    }

    // a small hint that the scene can be skipped
    ctx.fillStyle = "rgba(20,8,10,0.6)"; roundRect(ctx, W - 214, H - 36, 204, 26, 13); ctx.fill();
    label(ctx, "Leertaste oder Tippen: weiter", W - 112, H - 22, 13, "#FFF6E1");
  }

  /* ---------- caught: Dough Vinci has to clean up ----------
     A card with «Nochmal ins Museum» and «Zurück zu den Cookies» hangs on the wall, covered
     with big splats of paint. The arrow keys move the sponge on its long handle, the space
     bar scrubs (one press is one scrub, holding it keeps scrubbing); on a touch screen the
     finger simply rubs over the paint. Each splat needs about three scrubs. Only when all
     of them are gone can a button be pressed. */
  var CARD = { x: 190, y: 34, w: 420, h: 388 };
  var EXITS = MINI ? [                                 // the buttons on the card (a third one in the mini game)
    { x: 230, y: 204, w: 340, h: 62, text: "Nochmal ins Museum", size: 26, fill: "#F2B632" },
    { x: 230, y: 284, w: 340, h: 52, text: "Zurück zu den Cookies", size: 21, fill: "#FFFFFF" },
    { x: 230, y: 352, w: 340, h: 50, text: "Mehr in der DARLINGS World", size: 19, fill: "#CFE7C4" }
  ] : [
    { x: 230, y: 214, w: 340, h: 68, text: "Nochmal ins Museum", size: 27, fill: "#F2B632" },
    { x: 230, y: 306, w: 340, h: 60, text: "Zurück zu den Cookies", size: 23, fill: "#FFFFFF" }
  ];
  /* The splats: x, y, size and how much wider than high (the four on the buttons hide them completely). */
  var MESS = [[322, 250, 78, 1.35], [482, 244, 76, 1.35], [318, 340, 72, 1.35], [486, 334, 74, 1.35], [400, 150, 50, 1.1]];
  var DIRT = ["#E53B2E", "#F7C52B", "#2F6FDE", "#3FA64B", "#8A4BC9", "#F28A1E", "#EE5C8F"];
  var SCRUB = 0.34;                                    // one press of the space bar: a third of a splat
  var SCRUB_HELD = 0.75;                               // holding the space bar: this much per second
  var RUB = 300;                                       // finger or mouse: pixels of rubbing for a whole splat
  var SPONGE_SPEED = 340;                              // pixels per second with the arrow keys

  function fleckText(n) { return n === 1 ? "Noch 1 Fleck" : "Noch " + n + " Flecken"; }

  /* The cleaning pose: where the sponge sits in the picture (share of width from the
     middle, share of height above the feet), so that it lands on the splat. */
  var PUTZ_H = 200, PUTZ_HAND_X = 0.277 * 349 / 420 * 200, PUTZ_HAND_Y = 0.785;

  /* A wooden ladder from the floor up to his feet. */
  function drawLadder(x, top, floor) {
    var y0 = top - 6, rails = [x - 30, x + 30];
    ctx.lineCap = "round";
    ctx.strokeStyle = "#3A1D12"; ctx.lineWidth = 9;
    for (var y = floor - 26; y > y0 + 10; y -= 34) { ctx.beginPath(); ctx.moveTo(rails[0], y); ctx.lineTo(rails[1], y); ctx.stroke(); }
    ctx.strokeStyle = "#B97A3E"; ctx.lineWidth = 4.5;
    for (y = floor - 26; y > y0 + 10; y -= 34) { ctx.beginPath(); ctx.moveTo(rails[0], y); ctx.lineTo(rails[1], y); ctx.stroke(); }
    rails.forEach(function (rx) {
      ctx.strokeStyle = "#3A1D12"; ctx.lineWidth = 13; ctx.beginPath(); ctx.moveTo(rx, y0); ctx.lineTo(rx, floor); ctx.stroke();
      ctx.strokeStyle = "#D9A05A"; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(rx, y0); ctx.lineTo(rx, floor); ctx.stroke();
    });
  }

  function drawPutzen(now) {
    var clean = phase === "over", sp = putz.sponge, since = now - putz.t0, touch = !!(T && T.touch);
    drawMuseumWall(ctx, FLOOR, 0);
    drawSpot(ctx, 400, 0, 470, 420, 1);
    drawFloor(ctx, FLOOR, 0);

    // the card on the wall
    ctx.fillStyle = "rgba(20,8,10,0.35)"; roundRect(ctx, CARD.x + 6, CARD.y + 10, CARD.w, CARD.h, 28); ctx.fill();
    ctx.fillStyle = "#3A1D12"; roundRect(ctx, CARD.x - 5, CARD.y - 5, CARD.w + 10, CARD.h + 10, 31); ctx.fill();
    ctx.fillStyle = "#FFF6E1"; roundRect(ctx, CARD.x, CARD.y, CARD.w, CARD.h, 26); ctx.fill();
    label(ctx, "ERWISCHT!", 400, 88, 52, "#A8231B", "400");
    label(ctx, putz.lines[0], 400, 142, 21, "#3A1D12");
    label(ctx, putz.lines[1], 400, 172, 19, "#6B4A3A");
    EXITS.forEach(function (b, n) {
      var on = clean && putz.sel === n, lift = on ? 2 + Math.sin(now / 180) * 2 : 0;
      if (on) {
        ctx.strokeStyle = "#FFE14A"; ctx.lineWidth = 8;
        roundRect(ctx, b.x - 11, b.y - 11 - lift, b.w + 22, b.h + 22, b.h / 2 + 11); ctx.stroke();
      }
      ctx.fillStyle = "#3A1D12"; roundRect(ctx, b.x - 4, b.y - 4 - lift, b.w + 8, b.h + 12 + lift, b.h / 2 + 4); ctx.fill();
      ctx.fillStyle = b.fill; roundRect(ctx, b.x, b.y - lift, b.w, b.h, b.h / 2); ctx.fill();
      label(ctx, b.text, b.x + b.w / 2, b.y + b.h / 2 + 1 - lift, b.size, "#3A1D12", "400");
    });

    // the paint: it fades and shrinks with every scrub, and wobbles while it is scrubbed
    putz.splats.forEach(function (s) {
      if (s.dirt <= 0) return;
      var k = 0.55 + 0.45 * s.dirt, wob = now - s.rubbed < 220 ? Math.sin(now / 25) * 0.03 : 0;
      ctx.save();
      ctx.globalAlpha = 0.3 + 0.7 * s.dirt;
      ctx.translate(s.x, s.y); ctx.scale((k + wob) * s.wide, k - wob);
      drawSplat(ctx, 0, 0, s.r, s.hex, s.seed);
      ctx.restore();
    });

    drawBucket(92, 592, clean);

    // Choc Noir keeps an eye on him
    drawNoir(ctx, 712, 592, 124, -1, 0, Math.sin(now / 260) * 0.04);

    // Dough Vinci: while cleaning he holds his soapy sponge right where the paint is
    // (standing on a ladder for the high splats); once it is clean he walks off again.
    var vx = putz.vx, face = clean ? 1 : putz.face;
    shadow(vx, 592, 34);
    if (!clean && vinciPutzt.complete && vinciPutzt.naturalWidth) {
      var busy = now - putz.scrubAt < 220;
      var ph = PUTZ_H, pw = ph * vinciPutzt.naturalWidth / vinciPutzt.naturalHeight;
      var feet = Math.min(594, sp.y + PUTZ_HAND_Y * ph);
      var wx = vx + (busy ? Math.sin(now / 30) * 5 : 0), wy = feet + (busy ? Math.abs(Math.cos(now / 30)) * 2 : 0);
      if (feet < 584) drawLadder(vx, feet, 594);
      ctx.save(); ctx.translate(wx, wy); ctx.scale(face, 1);
      ctx.drawImage(vinciPutzt, -pw / 2, -ph, pw, ph);
      ctx.restore();
    } else drawSideVinci(ctx, vx, 594, 128, face, putz.walking ? now / 55 : 0);

    // soap bubbles
    putz.foam = putz.foam.filter(function (f) { return now - f.t0 < f.life; });
    putz.foam.forEach(function (f) {
      var a = (now - f.t0) / f.life, x = f.x + f.vx * a, y = f.y + f.vy * a, r = f.r * (0.7 + 0.5 * a);
      ctx.globalAlpha = 1 - a * a;
      ctx.fillStyle = "rgba(255,255,255,0.55)"; ctx.strokeStyle = "rgba(90,150,200,0.9)"; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#FFFFFF"; ctx.beginPath(); ctx.arc(x - r * 0.35, y - r * 0.35, r * 0.25, 0, Math.PI * 2); ctx.fill();
    });
    ctx.globalAlpha = 1;

    // what they say
    if (!clean) {
      if (since < 3800) bubble(ctx, "Jetzt wird geputzt!", 680, 446, 19, "#FDE3DF");
      else if (now - putz.scrubAt > 5000) bubble(ctx, "Na? Da ist noch Farbe!", 680, 446, 17, "#FDE3DF");
    } else {
      var t = now - putz.doneAt;
      if (t < 3200) bubble(ctx, "Blitzblank!", vx + 10, 438, 19, "#FBE6AE");
      if (t > 1200) bubble(ctx, "Na also. Ich hab dich im Auge!", 680, 446, 16, "#FDE3DF");
    }

    // how many are left, and how it works
    var chip = clean ? "Alles sauber!" : fleckText(putz.splats.filter(function (s) { return s.dirt > 0; }).length);
    ctx.fillStyle = "rgba(20,8,10,0.75)"; roundRect(ctx, 14, 14, 160, 40, 12); ctx.fill();
    label(ctx, chip, 94, 35, 17, clean ? "#B8F07A" : "#FFF6E1", "400");
    var help = clean ? (touch ? ["Knopf", "antippen"] : ["← → wählen", "Leertaste: los"])
      : (touch ? ["Mit dem Finger", "über die Farbe reiben"] : ["Pfeile: Schwamm", "Leertaste: schrubben"]);
    ctx.fillStyle = "rgba(20,8,10,0.75)"; roundRect(ctx, 626, 14, 160, 56, 12); ctx.fill();
    label(ctx, help[0], 706, 32, 13.5, "#FFF6E1");
    label(ctx, help[1], 706, 52, 13.5, "#FFF6E1");
  }

  /* ---------- the game ---------- */

  function hits() { return spots.filter(function (s) { return s.done; }).length; }
  function showScore() { $("treffer").textContent = hits() + " / " + spots.length; }

  function show(what) {                               // which controls are visible beside the picture
    $("gehen").hidden = what !== "walk";
    $("malen").hidden = what !== "paint";
    showFullButton();
  }

  /* ---------- touch screens: the picture fills the screen, glass buttons lie on top ---------- */

  var T = window.DarlingsTasten || null;
  var stage = document.querySelector(".spiel__stage");
  var full = false;                                   // the stage fills the screen right now
  var fullWanted = !!(T && T.touch);                  // switched off with the ✕, on again with the button
  var standShown = "";

  function showFullButton() {
    $("vollbild-an").hidden = !(T && T.touch) || full || phase === "start";
  }
  function setFull(on) {
    full = !!on && !!T && T.touch;
    if (!T) return;
    T.voll(stage, full);
    if (!full) T.aus();
    fitFull();
    showFullButton();
  }
  /* The picture as big as the screen allows, minus the glass strip when it lies above the picture. */
  function fitFull() {
    if (!full) return;
    var strip = stage.querySelector(".spiel__glas");
    var above = strip && window.getComputedStyle(strip).position !== "absolute" ? strip.offsetHeight : 0;
    var width = Math.floor(Math.min(window.innerWidth, (window.innerHeight - above) * W / H));
    canvas.style.setProperty("width", width + "px", "important");
    canvas.style.setProperty("height", Math.floor(width * H / W) + "px", "important");
  }
  window.addEventListener("resize", fitFull);
  window.addEventListener("orientationchange", function () { window.setTimeout(fitFull, 350); });
  /* Which glass buttons the scene needs. */
  function showKeys() {
    if (!T || !full) return;
    if (phase === "walk") T.zeige({ pfeile: "lr", leer: nearest() === null ? "Leertaste" : "Bild wählen" });
    else if (phase === "paint") T.zeige({ pfeile: "alle", leer: "Kraft" });
    else if (phase === "cut") T.zeige({ leer: "Weiter" });
    else if (phase === "putzen") T.zeige({ pfeile: "alle", leer: "Schrubben" });
    else if (phase === "over") T.zeige({ pfeile: "lr", leer: "Los" });
    else T.aus();
  }
  /* The numbers from beside the picture, as one line in the glass strip. */
  function showStand() {
    if (!full) return;
    var html = "Saal <b>" + (level + 1) + "</b> · Meisterwerke <b>" + level + "</b>";
    if (putz && phase === "putzen") html += " · " + fleckText(putz.splats.filter(function (s) { return s.dirt > 0; }).length);
    if (phase === "paint") {
      var left = Math.max(0, Math.ceil((endsAt - performance.now()) / 1000));
      html += " · Zeit <b" + (left <= 10 ? ' class="is-knapp"' : "") + ">" + left + "</b> · Treffer <b>" + hits() + " / " + spots.length + "</b>";
    }
    if (html !== standShown) { standShown = html; $("glas-stand").innerHTML = html; }
  }

  /* Play a film scene, then carry on with next(). */
  function play(name, dur, next) {
    phase = "cut";
    cut = { name: name, t0: performance.now(), dur: dur, next: next };
    held = {}; drag = null; charging = null; blob = null;
    show("none");
  }
  function endCut(skipped) {
    if (phase !== "cut" || !cut) return;
    if (skipped && performance.now() - cut.t0 < 300) return;     // not by the same key press that started it
    var scene = cut;
    cut = null;
    if (scene.name === "sign") signed = 1;
    scene.next();
  }

  function throwBlob(now) {
    if (phase !== "paint" || blob) return;
    var colour = colourOf(potKey());
    if (!colour) { say("Dein Topf ist leer. Nimm zuerst eine Farbe: ↓ wählen, ↑ nehmen."); return; }
    if (aim.power < 0.06) { say("Zu schwach! Halte die Leertaste länger gedrückt."); return; }
    lastPower = aim.power;
    blob = { from: { x: HAND.x, y: HAND.y }, to: landing(), hex: colour.hex, key: potKey(), t0: now, big: chaos(now) };
    if (extern && extern.laut && aim.power > 0.86) {
      try { var minus = extern.laut(); if (minus) { endsAt -= minus * 1000; say("Laut! Choc Noir hat etwas gehört und kommt schneller."); } } catch (err) {}
    }
  }

  function land() {
    var b = blob, i, s, target = null;
    blob = null;
    var reach = b.big ? 1.6 : extern && extern.kanone ? 1.25 : 1;
    for (i = 0; i < spots.length; i++) {
      s = spots[i];
      if (!s.done && Math.hypot(b.to.x - s.x, b.to.y - s.y) <= s.r * reach) { target = s; break; }
    }
    if (target && target.c === b.key) {
      target.done = true;
      if (b.big) {                                     // Creative Chaos: the big splash also catches a neighbour of the same colour
        spots.forEach(function (o) { if (!o.done && o.c === b.key && Math.hypot(o.x - b.to.x, o.y - b.to.y) < o.r + 90) o.done = true; });
        splats.push({ x: b.to.x, y: b.to.y, r: 30, hex: b.hex, seed: splats.length * 7.3 + 2, glitter: true });
      }
      if (!chaos()) {
        streak++;
        if (streak >= CHAOS_NEED) {
          streak = 0; chaosUntil = performance.now() + CHAOS_MS; chaosCount++;
          music.fx("fertig");
          say("KREATIVES CHAOS! 10 Sekunden lang grössere Kleckse!");
        }
      }
      showScore();
      if (hits() === spots.length) { say("Alle getroffen! Schnell noch unterschreiben!"); window.setTimeout(win, 600); }
      else if (!chaos() || chaosUntil - performance.now() < CHAOS_MS - 600) say(chaos() ? "Chaos-Treffer!" : streak >= 3 ? "Treffer! Noch " + (CHAOS_NEED - streak) + " für das Kreative Chaos." : "Treffer! Weiter so.");
      return;
    }
    misses++;
    if (!chaos()) streak = 0;
    if (b.to.x > -20 && b.to.x < W + 20 && b.to.y > -20) {
      splats.push({ x: b.to.x, y: b.to.y, r: 24, hex: b.hex, seed: splats.length * 9.1 + 4 });
    }
    if (target) say("Fast! Dieser Kreis will " + colourOf(target.c).name + ".");
    else say("Daneben! Ziel nochmal.");
  }

  /* Into the museum: walk and pick a painting. */
  function enterMuseum() {
    phase = "walk";
    chosen = null; cut = null; held = {}; blob = null; drag = null; charging = null; signed = 0; putz = null;
    level = firstHall; setHall();
    walker = { x: 170, dir: 1, moving: false };
    hallAt = performance.now();
    music.unlock(); music.stop();
    $("start").hidden = true;
    setFull(fullWanted);
    show("walk");
    showLevel();
    say("Geh durchs Museum und such dir ein Bild aus.");
    canvas.focus({ preventScroll: true });
  }

  /* Stop at a painting: he turns to it, Choc Noir hears something, then the painting starts. */
  function choose(index) {
    if (phase !== "walk" || index === null) return;
    chosen = hall[index];
    var k = PIC.w / 900;
    spots = (level === 0 && chosen.spots ? chosen.spots : makeSpots(level)).map(function (s) {
      return { x: PIC.x + s.x * k, y: PIC.y + s.y * k, r: s.r * k, c: s.c, done: false };
    });
    splats = []; pot = []; potSel = 0; misses = 0; lastShown = -1; caught = false; signed = 0; lastPower = 0;
    aim = { angle: -Math.PI / 2, power: 0 };
    showPot(); showScore();
    say("Dough Vinci hat sein Bild gefunden: «" + chosen.title + "».");
    play("turn", 3900, function () {
      say(level ? "Choc Noir sucht ihn überall …" : "In einem anderen Saal dreht Choc Noir seine Runde …");
      play("noir", level ? 6000 : 9500, startPainting);
    });
  }

  /* Circles for a painting without fixed ones: spread over the picture, not touching each other,
     in all the colours. Higher levels: more and smaller circles. */
  function makeSpots(lv) {
    var keys = Object.keys(POTS).concat(Object.keys(MIXES)), want = spotCount(lv), scale = spotScale(lv);
    var list = [], tries = 0, i, ok, s;
    keys.sort(function () { return Math.random() - 0.5; });
    while (list.length < want && tries++ < 4000) {
      s = { r: (40 + Math.random() * 26) * scale };
      s.x = s.r + 14 + Math.random() * (900 - 2 * s.r - 28);
      s.y = s.r + 14 + Math.random() * (600 - 2 * s.r - 28);
      for (ok = true, i = 0; i < list.length; i++) {
        if (Math.hypot(s.x - list[i].x, s.y - list[i].y) < s.r + list[i].r + 12) { ok = false; break; }
      }
      if (ok) { s.c = keys[list.length % keys.length]; list.push(s); }
    }
    return list;
  }

  function startPainting() {
    phase = "paint";
    show("paint");
    $("zeit").parentNode.classList.remove("is-knapp");
    say("Los! Farbe nehmen (↓ wählen, ↑ nehmen), mit ← → zielen und die Leertaste halten für die Kraft.");
    startedAt = performance.now();
    endsAt = startedAt + SECONDS * 1000;
    music.start();
    canvas.focus({ preventScroll: true });
  }

  /* All circles hit in time: look closer, «Fertig!», he signs, he escapes. */
  function win() {
    if (phase !== "paint") return;
    grabForBook();
    music.stop(); music.sting(true);
    say("Geschafft, bevor Choc Noir da ist!");
    play("zoom", 1400, function () {
      play("fertig", 1600, function () {
        say("Dough Vinci unterschreibt sein Meisterwerk.");
        play("sign", 2600, function () {
          say("Und jetzt nichts wie weg!");
          play("escape", 6200, extern && !extern.endlos ? function () { finish({ gewonnen: true, treffer: hits(), gesamt: spots.length, fehl: misses, chaos: chaosCount }); } : nextHall);
        });
      });
    });
  }

  /* The painted picture, small, for Dough Vinci's art book (kept in this browser). */
  function grabForBook() {
    try {
      if (MINI || !chosen || !window.DVHooks || !window.DVHooks.gemalt) return;   // the mini game keeps nothing
      var c = document.createElement("canvas"); c.width = 300; c.height = 200;
      c.getContext("2d").drawImage(canvas, PIC.x * SCALE, PIC.y * SCALE, PIC.w * SCALE, PIC.h * SCALE, 0, 0, 300, 200);
      window.DVHooks.gemalt(chosen.file, c.toDataURL("image/jpeg", 0.78));
    } catch (err) { /* only a keepsake */ }
  }

  /* Back to the art adventure with the result. */
  function finish(result) {
    var job = extern;
    extern = null;
    SECONDS = STANDARD_SEKUNDEN;
    phase = "start"; cut = null; held = {}; blob = null; drag = null; charging = null; putz = null;
    music.stop();
    show("none");
    if (T) T.aus();
    if (job && job.onEnde) job.onEnde(result || {});
  }

  /* Escaped: on to the next hall, where the paintings are bigger and the job is harder. */
  function nextHall() {
    level++;
    setHall();
    walker = { x: 170, dir: 1, moving: false };
    phase = "walk";
    chosen = null; cut = null; held = {}; blob = null; drag = null; charging = null; signed = 0;
    hallAt = performance.now();
    show("walk");
    showLevel();
    say("Saal " + (level + 1) + "! Hier hängen grössere Bilder mit mehr und kleineren Kreisen. Such dir eins aus.");
    canvas.focus({ preventScroll: true });
  }
  function showLevel() {
    $("stand").hidden = false;
    $("saal").textContent = String(level + 1);
    $("werke").textContent = String(level);
  }

  /* Time is up: Choc Noir has him, and he has to clean up before he may play again. */
  function lose() {
    if (phase !== "paint") return;
    say("Oh nein, Choc Noir ist da!");
    music.stop(); music.sting(false);
    play("caught", 2600, startCleaning);
  }

  function startCleaning() {
    var seed = Math.random() * 100, first = Math.floor(Math.random() * DIRT.length);
    phase = "putzen";
    caught = true;
    held = {}; drag = null; charging = null; blob = null;
    EXITS[0].text = extern ? "Nochmal versuchen" : "Nochmal ins Museum";
    EXITS[1].text = extern ? "Zurück ins Atelier" : "Zurück zu den Cookies";
    putz = {
      lines: extern && extern.zeilen ? extern.zeilen : extern && !extern.endlos ? ["«" + (chosen ? chosen.title : "") + "» · " + hits() + " von " + spots.length + " Kreisen", "Beim nächsten Mal klappt's!"] : ["Saal " + (level + 1) + " · " + hits() + " von " + spots.length + " Kreisen",
        (level === 0 ? "Noch kein Meisterwerk fertig." : level === 1 ? "1 Meisterwerk ist fertig." : level + " Meisterwerke sind fertig.") + (!extern && MINI ? miniRekord(level) : "")],
      splats: MESS.map(function (m, i) {
        return { x: m[0] + (rnd(seed + i) - 0.5) * 8, y: m[1] + (rnd(seed + i * 2.7) - 0.5) * 8, r: m[2], wide: m[3],
          hex: DIRT[(first + i * 2) % DIRT.length], seed: seed + i * 13.7, dirt: 1, rubbed: -1e9 };
      }),
      sponge: { x: 400, y: 400 }, vx: 300, face: 1, walking: false,
      foam: [], scrubAt: -1e9, soundAt: 0, spaceAt: 0, rub: null, doneAt: 0, sel: 0, t0: performance.now()
    };
    show("none");
    say(T && T.touch
      ? "Choc Noir: «Jetzt wird geputzt!» Reib mit dem Finger über die Farbe, bis alle " + MESS.length + " Flecken weg sind."
      : "Choc Noir: «Jetzt wird geputzt!» Die Knöpfe sind voller Farbe. Mach alle " + MESS.length + " Flecken weg, dann darfst du nochmal. Pfeile bewegen den Schwamm, die Leertaste schrubbt.");
    canvas.focus({ preventScroll: true });
  }

  /* The mini game remembers only its best night (how many masterpieces before Choc Noir came). */
  function miniRekord(n) {
    var best = 0;
    try { best = Number(window.localStorage.getItem(MINI_KEY)) || 0; } catch (err) { /* private window */ }
    if (n > best) {
      try { window.localStorage.setItem(MINI_KEY, String(n)); } catch (err) { /* only a record */ }
      return best ? " Neuer Rekord!" : "";
    }
    return best ? " Rekord: " + best + "." : "";
  }

  function dirtLeft() { return putz.splats.filter(function (s) { return s.dirt > 0; }).length; }

  /* Scrub where the sponge is. amount = how much of a splat comes off;
     quiet = it comes from holding or rubbing (fewer sounds and bubbles, no telling off). */
  function scrub(amount, quiet) {
    if (phase !== "putzen") return;
    var now = performance.now(), sp = putz.sponge, best = null, bestD = Infinity;
    putz.splats.forEach(function (s) {
      var d = Math.hypot((sp.x - s.x) / s.wide, sp.y - s.y);
      if (s.dirt > 0 && d < s.r * (0.55 + 0.45 * s.dirt) + 26 && d < bestD) { best = s; bestD = d; }
    });
    putz.scrubAt = now;
    if (!best) {
      if (!quiet) say("Hier ist es schon sauber. Fahr mit dem Schwamm zu einem Fleck!");
      return;
    }
    best.dirt = Math.max(0, best.dirt - amount);
    best.rubbed = now;
    if (!quiet || now - putz.soundAt > 170) {
      putz.soundAt = now;
      music.fx("schrubb");
      foam(sp.x, sp.y, quiet ? 2 : 5);
    }
    if (best.dirt > 0.02) return;
    best.dirt = 0;
    foam(best.x, best.y, 12);
    music.fx("pling");
    var left = dirtLeft();
    if (left) say(left === 1 ? "Super! Nur noch 1 Fleck." : "Ein Fleck ist weg! Noch " + left + ".");
    else allClean();
  }

  function foam(x, y, n) {
    for (var i = 0; i < n; i++) {
      putz.foam.push({ x: x + (Math.random() - 0.5) * 44, y: y + (Math.random() - 0.5) * 28, r: 4 + Math.random() * 9,
        vx: (Math.random() - 0.5) * 40, vy: -20 - Math.random() * 50, t0: performance.now(), life: 700 + Math.random() * 800 });
    }
    if (putz.foam.length > 160) putz.foam.splice(0, putz.foam.length - 160);
  }

  function allClean() {
    phase = "over";
    held = {};
    putz.doneAt = performance.now();
    putz.sel = 0;
    EXITS.forEach(function (b) { foam(b.x + b.w / 2, b.y + b.h / 2, 10); });
    music.fx("fertig");
    say("Blitzblank! " + putz.lines[0] + ". " + putz.lines[1] + " " +
      (T && T.touch ? "Tipp auf «" + EXITS[0].text + "»." : "Leertaste: «" + EXITS[0].text + "». Mit ← → wählst du einen anderen Knopf."));
  }

  /* Which button on the card is at point p (-1: none). */
  function exitAt(p) {
    for (var i = 0; i < EXITS.length; i++) {
      var b = EXITS[i];
      if (p.x > b.x - 8 && p.x < b.x + b.w + 8 && p.y > b.y - 8 && p.y < b.y + b.h + 8) return i;
    }
    return -1;
  }

  /* Press a button on the card, only once everything is clean. */
  function leave(i) {
    if (phase !== "over" || !putz || performance.now() - putz.doneAt < 600) return;
    if (extern) {
      var job = extern;
      if (i === 0 && job.endlos) { enterMuseum(); return; }
      if (i === 0 && !job.nurPutzen) { DVKlassik.malen(job); return; }
      finish({ gewonnen: false, nochmal: i === 0, treffer: hits(), gesamt: spots.length });
      return;
    }
    if (i === 0) enterMuseum();
    else if (i === 2) window.location.href = "../welt.html";
    else window.location.href = "../index.html#cookies";
  }

  /* Dough Vinci walks along so that his sponge is on the paint; when it is clean he goes back to the bucket. */
  function moveVinci(dt) {
    var target, fast = 400;
    if (phase === "over") target = 168;
    else {
      var sx = putz.sponge.x;
      if (sx > 440) putz.face = 1; else if (sx < 360) putz.face = -1;
      target = sx - putz.face * PUTZ_HAND_X;
      fast = 900;                                  // he follows the sponge closely
    }
    target = Math.max(60, Math.min(740, target));
    var d = target - putz.vx, step = fast * dt;
    putz.walking = Math.abs(d) > 3;
    putz.vx += Math.abs(d) <= step ? d : step * (d > 0 ? 1 : -1);
  }

  function tick() {
    window.requestAnimationFrame(tick);       // first of all, so that nothing below can ever stop the game
    // The game's own clock everywhere: the browser's frame time can lag a little behind it.
    var now = performance.now();
    var dt = Math.min(0.05, (now - lastTime) / 1000 || 0);
    lastTime = now;

    if (phase === "walk") {
      var go = (held.right ? 1 : 0) - (held.left ? 1 : 0);
      walker.moving = go !== 0;
      if (go) {
        walker.dir = go;
        walker.x = Math.max(70, Math.min(WORLD - 70, walker.x + go * SPEED * dt));
      }
    }

    if (phase === "paint") {
      // held arrow keys turn the aim; the held space bar loads up the power
      if (held.left) aim.angle = Math.max(-Math.PI + 0.08, aim.angle - 1.5 * dt);
      if (held.right) aim.angle = Math.min(-0.08, aim.angle + 1.5 * dt);
      if (charging !== null) aim.power = Math.min(1, (now - charging) / CHARGE);

      var left = Math.max(0, Math.ceil((endsAt - now) / 1000));
      if (left !== lastShown) {
        lastShown = left;
        $("zeit").textContent = String(left);
        $("zeit").parentNode.classList.toggle("is-knapp", left <= 10);
      }
      // the music must never be able to stop the game
      try { music.tick((now - startedAt) / (SECONDS * 1000)); } catch (err) {}
      if (now >= endsAt) lose();
    }

    if (phase === "putzen") {
      // held arrow keys move the sponge; the held space bar keeps scrubbing
      var mx = (held.right ? 1 : 0) - (held.left ? 1 : 0), my = (held.down ? 1 : 0) - (held.up ? 1 : 0);
      if (mx || my) {
        var k = SPONGE_SPEED * dt / (mx && my ? Math.SQRT2 : 1);
        putz.sponge.x = Math.max(50, Math.min(750, putz.sponge.x + mx * k));
        putz.sponge.y = Math.max(40, Math.min(450, putz.sponge.y + my * k));
      }
      if (held.space && now - putz.spaceAt > 280) scrub(SCRUB_HELD * dt, true);
    }
    if (putz && (phase === "putzen" || phase === "over")) moveVinci(dt);

    if (phase === "cut" && cut && now - cut.t0 >= cut.dur) endCut(false);
    showKeys(); showStand();

    ctx.setTransform(SCALE, 0, 0, SCALE, 0, 0);
    ctx.clearRect(0, 0, W, H);
    if (phase === "cut" && cut) drawCut(now);
    else if (putz && (phase === "putzen" || phase === "over")) drawPutzen(now);
    else if (phase === "start" || phase === "walk") drawMuseum(now);
    else drawStudio(now);
  }

  /* ---------- controls ---------- */

  function point(event) {
    var box = canvas.getBoundingClientRect();
    return { x: (event.clientX - box.left) / box.width * W, y: (event.clientY - box.top) / box.height * H };
  }

  /* Mouse and finger: pull back like a slingshot, the paint flies the opposite way. */
  function pull(event) {
    var p = point(event);
    var dx = drag.x - p.x, dy = drag.y - p.y;
    var length = Math.hypot(dx, dy);
    if (length < 4) return;
    var angle = Math.atan2(dy, dx);
    if (angle > 0) angle = dx >= 0 ? -0.08 : -Math.PI + 0.08;   // never downwards
    aim.angle = Math.max(-Math.PI + 0.08, Math.min(-0.08, angle));
    aim.power = Math.min(1, length / PULL);
  }

  canvas.addEventListener("pointerdown", function (event) {
    event.preventDefault();
    if (canvas.setPointerCapture) canvas.setPointerCapture(event.pointerId);
    var p = point(event);
    if (phase === "cut") { endCut(true); return; }
    if (phase === "putzen") {                        // the sponge goes where the finger is, and rubbing cleans
      putz.sponge = spongeAt(p); putz.rub = p;
      scrub(SCRUB * 0.4, true);
      return;
    }
    if (phase === "over") {
      var b = exitAt(p);
      if (b !== -1) { putz.sel = b; leave(b); }
      return;
    }
    if (phase === "walk") {
      // a tap on the painting he stands at picks it; otherwise hold left or right to walk
      var near = nearest(), cam = Math.max(0, Math.min(WORLD - W, walker.x - W / 2));
      if (near !== null && Math.abs(p.x - (FIRST + near * GAP - cam)) < 150 * frameScale(level) + 15 && p.y > 10 && p.y < 360) { choose(near); return; }
      held.left = p.x < walker.x - cam;
      held.right = !held.left;
    } else if (phase === "paint" && charging === null) {
      for (var i = 0; i < POT_ORDER.length; i++) {
        var b = potAt(i);
        if (Math.hypot(p.x - b.x, p.y - b.y) <= b.r + 16) { potSel = i; addToPot(POT_ORDER[i]); return; }
      }
      drag = p; aim.power = 0;
    }
  });
  function spongeAt(p) { return { x: Math.max(50, Math.min(750, p.x)), y: Math.max(40, Math.min(450, p.y)) }; }
  canvas.addEventListener("pointermove", function (event) {
    if (drag && phase === "paint") pull(event);
    if (phase === "putzen" && putz.rub) {
      var p = point(event), moved = Math.hypot(p.x - putz.rub.x, p.y - putz.rub.y);
      putz.sponge = spongeAt(p); putz.rub = p;
      if (moved > 0.5) scrub(moved / RUB, true);
    }
    if (phase === "over" && event.pointerType === "mouse") {   // the mouse marks the button it is over
      var b = exitAt(point(event));
      if (b !== -1) putz.sel = b;
    }
  });
  function release(event) {
    if (putz) putz.rub = null;
    if (phase === "walk") { held.left = held.right = false; return; }
    if (!drag) return;
    var moved = Math.hypot(drag.x - point(event).x, drag.y - point(event).y);
    drag = null;
    if (moved >= 12) throwBlob(performance.now());
    else if (phase === "paint") say("Drücken, gedrückt halten, nach hinten ziehen und dann loslassen.");
  }
  canvas.addEventListener("pointerup", release);
  canvas.addEventListener("pointercancel", function () { drag = null; held.left = held.right = false; if (putz) putz.rub = null; });

  /* Keyboard: the arrow keys and the space bar, nothing else. */
  var KEYS = { ArrowLeft: "left", ArrowRight: "right" };
  var ARROWS = { ArrowLeft: "left", ArrowRight: "right", ArrowUp: "up", ArrowDown: "down" };
  function isSpace(event) { return event.key === " " || event.key === "Spacebar" || event.code === "Space"; }

  /* While cleaning: arrows move the sponge, space scrubs. Clean: arrows pick a button, space presses it. */
  function cleanKey(event) {
    var name = ARROWS[event.key];
    if (name) {
      event.preventDefault();
      if (phase === "putzen") held[name] = true;
      else if (!event.repeat) putz.sel = Math.max(0, Math.min(EXITS.length - 1, putz.sel + (name === "left" || name === "up" ? -1 : 1)));
      return;
    }
    if (!isSpace(event)) return;
    event.preventDefault();
    if (event.repeat) return;
    if (phase === "putzen") { held.space = true; putz.spaceAt = performance.now(); scrub(SCRUB); }
    else leave(putz.sel);
  }

  document.addEventListener("keydown", function (event) {
    if (putz && (phase === "putzen" || phase === "over")) { cleanKey(event); return; }
    if (MINI && phase === "start" && !$("start").hidden && isSpace(event)) {   // the title screen: space starts
      event.preventDefault();
      if (!event.repeat) enterMuseum();
      return;
    }
    if (phase !== "walk" && phase !== "paint" && phase !== "cut") return;
    var name = KEYS[event.key];
    if (name) { held[name] = true; event.preventDefault(); return; }
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      if (event.repeat || phase !== "paint") return;
      if (event.key === "ArrowDown") potSel = (potSel + 1) % POT_ORDER.length;      // mark the next pot
      else addToPot(POT_ORDER[potSel]);                                             // take the marked one
      return;
    }
    // The space bar always belongs to the game, even if a button was clicked last.
    if (!isSpace(event)) return;
    event.preventDefault();
    if (event.repeat) return;
    if (phase === "cut") endCut(true);
    else if (phase === "walk") choose(nearest());
    else if (charging === null) {                             // start loading up the power
      if (blob && performance.now() - blob.t0 < FLIGHT + 200) return;   // the last paint is still in the air
      blob = null;
      drag = null;
      if (!colourOf(potKey())) { say("Dein Topf ist leer. Nimm zuerst eine Farbe: ↓ wählen, ↑ nehmen."); return; }
      charging = performance.now();
      aim.power = 0;
    }
  });
  document.addEventListener("keyup", function (event) {
    var name = ARROWS[event.key];
    if (name) held[name] = false;
    if (!isSpace(event)) return;
    held.space = false;
    if (phase !== "start") event.preventDefault();   // so a focused button is not pressed
    if (charging !== null) {                                   // let go: throw
      aim.power = Math.min(1, (performance.now() - charging) / CHARGE);
      charging = null;
      if (phase === "paint") throwBlob(performance.now());
    }
  });
  window.addEventListener("blur", function () { held = {}; charging = null; });
  document.addEventListener("visibilitychange", function () { if (document.hidden) music.stop(); });

  document.addEventListener("click", function (event) {
    var t = event.target;
    if (t.closest("#vollbild-aus")) { fullWanted = false; setFull(false); return; }
    if (t.closest("#vollbild-an")) { fullWanted = true; setFull(true); canvas.focus({ preventScroll: true }); return; }
    if (t.closest("#los")) enterMuseum();
  });

  /* For automatic tests only: dough-vinci.html?probe=1 lets a test script look inside. */
  if (/[?&]probe=1/.test(window.location.search)) {
    window.__spiel = function () { return { phase: phase, spots: spots, aim: aim, pot: pot, potSel: potSel, level: level, walker: walker, near: nearest(), blob: blob, full: full, putz: putz }; };
  }

  /* ---------- for the art adventure (js/spiel-dough-vinci-kern.js) ----------
     malen(opts): straight to one painting. opts.bild = number in PAINTINGS, opts.sekunden,
       opts.saal (how hard), opts.noir (show Choc Noir setting off first), opts.laut(): called
       for very loud throws, opts.kanone: bigger target circles, opts.onEnde(result).
     endlos(opts): the classic night in the museum, hall after hall.
     putzen(opts): only the cleaning-up (caught somewhere else). opts.zeilen = two lines. */
  window.DVKlassik = {
    bilder: PAINTINGS,
    malen: function (opts) {
      extern = opts || {};
      SECONDS = extern.sekunden || STANDARD_SEKUNDEN;
      level = extern.saal || 0; setHall();
      chosen = PAINTINGS[extern.bild || 0];
      if (!chosen.img) chosen.img = picture("../images/spiel/" + chosen.file);
      var k = PIC.w / 900;
      spots = (level === 0 && chosen.spots ? chosen.spots : makeSpots(level)).map(function (s) {
        return { x: PIC.x + s.x * k, y: PIC.y + s.y * k, r: s.r * k, c: s.c, done: false };
      });
      splats = []; pot = []; potSel = 0; misses = 0; lastShown = -1; caught = false; signed = 0; lastPower = 0;
      streak = 0; chaosUntil = 0; chaosCount = 0; putz = null;
      walker = { x: FIRST + Math.max(0, hall.indexOf(chosen)) * GAP, dir: 1, moving: false };
      aim = { angle: -Math.PI / 2, power: 0 };
      showPot(); showScore(); showLevel();
      $("start").hidden = true;
      setFull(fullWanted);
      music.unlock();
      say("«" + chosen.title + "» von " + chosen.artist + ". Choc Noir ist unterwegs …");
      if (extern.noir) play("noir", 5200, startPainting); else startPainting();
      canvas.focus({ preventScroll: true });
    },
    endlos: function (opts) { extern = opts || {}; extern.endlos = true; streak = 0; chaosUntil = 0; enterMuseum(); },
    putzen: function (opts) {
      extern = opts || {}; extern.nurPutzen = true;
      spots = []; level = 0;
      $("start").hidden = true;
      setFull(fullWanted);
      startCleaning();
    },
    phase: function () { return phase; },
    /* for test runs only: skip a film scene, or hit every circle at once */
    weiter: function () { if (phase === "cut") endCut(false); },
    autoGewinn: function () { if (phase === "paint") { spots.forEach(function (s) { s.done = true; }); showScore(); win(); } },
    autoPutzen: function () { if (phase === "putzen") { putz.splats.forEach(function (s) { s.dirt = 0; }); allClean(); putz.doneAt -= 1000; } },
    autoAusgang: function (i) { if (phase === "over") leave(i); }
  };

  show("none");
  showPot();
  window.requestAnimationFrame(tick);
})();
