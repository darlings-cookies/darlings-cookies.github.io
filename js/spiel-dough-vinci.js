/* =====================================================================
   DARLINGS – mini game «Dough Vincis Meisterwerk»

   Dough Vinci sneaks through the museum at night. He walks along the
   famous paintings, stops at one and "improves" it: mix a colour, aim
   like a slingshot, throw. Every circle wants exactly its own colour.
   Choc Noir is on his way: after 60 seconds he is there and the picture
   is revealed, finished or not.

   Things you can safely change are at the top: the time, the colours
   and the paintings.
   ===================================================================== */
(function () {
  "use strict";

  var SECONDS = 60;
  /* For trying things out: dough-vinci.html?zeit=20 plays with 20 seconds (5 to 300). */
  var wish = Number((/[?&]zeit=(\d+)/.exec(window.location.search) || [])[1]);
  if (wish >= 5 && wish <= 300) SECONDS = wish;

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
    ] }
  ];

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
  var WORLD = FIRST + GAP * (PAINTINGS.length - 1) + 430;
  var NEAR = 120;                                   // how close Dough Vinci must stand to choose
  var SPEED = 270;                                  // walking speed, pixels per second

  function $(id) { return document.getElementById(id); }

  var canvas = $("wand");
  var ctx = canvas.getContext("2d");
  var SCALE = canvas.width / W;

  function picture(src) { var p = new Image(); p.src = src; return p; }
  var vinciBack = picture("../images/run/dough-vinci-turn-3.svg");
  var vinciFront = picture("../images/dough-vinci.webp");
  var noir = picture("../images/choc-noir.webp");
  PAINTINGS.forEach(function (p) { p.img = picture("../images/spiel/" + p.file); });
  function ready(img) { return img.complete && img.naturalWidth > 0; }

  var phase = "start";                // start | walk | paint | reveal
  var held = {};                      // keys and buttons that are held down right now
  var walker = { x: 170, dir: 1, moving: false };
  var chosen = null;                  // the painting being improved
  var spots = [], splats = [], pot = [];
  var aim = { angle: -Math.PI / 2, power: 0.5 };
  var drag = null, blob = null;
  var startedAt = 0, endsAt = 0, misses = 0, lastShown = -1, lastTime = 0, caught = false;

  /* ---------- colours ---------- */

  function potKey() { return pot.slice().sort().join(""); }
  function colourOf(key) { return POTS[key] || MIXES[key] || null; }
  function say(text) { $("meldung").textContent = text; }

  function showPot() {
    var colour = colourOf(potKey());
    var swatch = $("topf-farbe");
    swatch.style.backgroundColor = colour ? colour.hex : "";
    swatch.classList.toggle("is-voll", !!colour);
    $("topf-name").textContent = colour ? colour.name : "leer";
    Array.prototype.forEach.call(document.querySelectorAll(".eimer"), function (b) {
      var inside = pot.indexOf(b.getAttribute("data-farbe")) !== -1;
      b.classList.toggle("is-drin", inside);
      b.setAttribute("aria-pressed", inside ? "true" : "false");
    });
  }

  function addToPot(letter) {
    if (phase !== "paint" || pot.indexOf(letter) !== -1) return;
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
    c.beginPath();
    for (i = 0; i <= 14; i++) {
      a = (i % 14) / 14 * Math.PI * 2;
      rr = r * (0.84 + 0.3 * rnd(seed + (i % 14) * 3.3));
      if (i === 0) c.moveTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
      else c.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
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

  /* ---------- scene 1: walking through the museum ---------- */

  function nearest() {
    var best = null, dist = Infinity;
    PAINTINGS.forEach(function (p, i) {
      var d = Math.abs(walker.x - (FIRST + i * GAP));
      if (d < dist) { dist = d; best = i; }
    });
    return dist <= NEAR ? best : null;
  }

  function drawMuseum(now) {
    var cam = Math.max(0, Math.min(WORLD - W, walker.x - W / 2));
    var floorY = 440, near = nearest(), i, x;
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
    ctx.fillStyle = "#6B4A2E"; roundRect(ctx, x - 50, 158, 100, 282, 5); ctx.fill();
    ctx.fillStyle = "#F2B632"; ctx.beginPath(); ctx.arc(x + 32, 310, 6, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#2E8B4F"; roundRect(ctx, x - 44, 112, 88, 28, 6); ctx.fill();
    label(ctx, "AUSGANG", x, 127, 15, "#FFFFFF");

    // the paintings
    for (i = 0; i < PAINTINGS.length; i++) {
      var p = PAINTINGS[i];
      x = FIRST + i * GAP - cam;
      if (x < -260 || x > W + 260) continue;
      var lit = near === i;
      drawSpot(ctx, x, 8, 330, 215, lit ? 1 : 0.45);
      drawFrame(ctx, x - 150, 78, 300, 200, lit ? 15 : 12);
      if (ready(p.img)) ctx.drawImage(p.img, x - 150, 78, 300, 200);
      // the little sign under it
      ctx.fillStyle = "#3A1D12"; roundRect(ctx, x - 112, 302, 224, 50, 8); ctx.fill();
      ctx.fillStyle = "#FFF6E1"; roundRect(ctx, x - 109, 305, 218, 44, 6); ctx.fill();
      label(ctx, p.title, x, 319, 17, "#3A1D12", "400");
      label(ctx, p.artist, x, 339, 12.5, "#6A4435");
      // rope in front of it
      ctx.strokeStyle = "#B3202B"; ctx.lineWidth = 6; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(x - 190, 392); ctx.quadraticCurveTo(x, 432, x + 190, 392); ctx.stroke();
      [x - 190, x + 190].forEach(function (px) {
        ctx.fillStyle = "#3A1D12"; ctx.fillRect(px - 6, 380, 12, 70);
        ctx.fillStyle = "#E3B341"; ctx.fillRect(px - 4, 382, 8, 66);
        ctx.beginPath(); ctx.arc(px, 378, 9, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = "#3A1D12"; ctx.lineWidth = 2; ctx.stroke();
        ctx.fillStyle = "#3A1D12"; roundRect(ctx, px - 14, 446, 28, 8, 4); ctx.fill();
        ctx.strokeStyle = "#B3202B"; ctx.lineWidth = 6;
      });
    }

    drawFloor(ctx, floorY, cam);

    // Dough Vinci, tiptoeing
    var vx = walker.x - cam, bob = walker.moving ? Math.abs(Math.sin(now / 95)) * 9 : 0;
    ctx.fillStyle = "rgba(58,29,18,0.28)";
    ctx.beginPath(); ctx.ellipse(vx, 574, 46 - bob, 9, 0, 0, Math.PI * 2); ctx.fill();
    if (ready(vinciFront)) {
      var hgt = 150, wid = hgt * vinciFront.naturalWidth / vinciFront.naturalHeight;
      ctx.save();
      ctx.translate(vx, 576 - bob);
      ctx.rotate(walker.moving ? Math.sin(now / 95) * 0.05 : 0);
      ctx.scale(walker.dir, 1);
      ctx.drawImage(vinciFront, -wid / 2, -hgt, wid, hgt);
      ctx.restore();
    }

    // speech bubble when he stands in front of a painting
    if (phase === "walk" && near !== null) {
      var by = 392 + Math.sin(now / 300) * 3;
      ctx.fillStyle = "#3A1D12"; roundRect(ctx, vx - 133, by - 25, 266, 50, 22); ctx.fill();
      ctx.fillStyle = "#FFFFFF"; roundRect(ctx, vx - 130, by - 22, 260, 44, 20); ctx.fill();
      label(ctx, "Dieses Bild? Leertaste!", vx, by + 1, 19, "#3A1D12", "400");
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

  function landing() {
    var d = aim.power * REACH;
    return { x: HAND.x + Math.cos(aim.angle) * d, y: HAND.y + Math.sin(aim.angle) * d };
  }

  /* The aim: a fat arrow that grows and turns from yellow to red with the power,
     and a rocket flame behind the paint that grows with it too. */
  function drawAim(now) {
    var p = aim.power, a = aim.angle;
    var len = Math.max(34, p * REACH * PREVIEW);
    var wide = 7 + 13 * p, head = 16 + 16 * p;
    var hue = 52 - 50 * p;                                  // yellow -> red
    var flick = 0.85 + 0.15 * Math.sin(now / 45);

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

    // power meter
    ctx.fillStyle = "#3A1D12"; roundRect(ctx, 22, 486, 44, 106, 10); ctx.fill();
    ctx.fillStyle = "#FFF6E1"; roundRect(ctx, 26, 490, 36, 98, 7); ctx.fill();
    ctx.fillStyle = "hsl(" + hue + ", 95%, 54%)"; roundRect(ctx, 29, 585 - 92 * p, 30, Math.max(6, 92 * p), 5); ctx.fill();
    label(ctx, "KRAFT", 110, 520, 17, "#FFF6E1", "400");
    label(ctx, Math.round(p * 100) + " %", 110, 548, 24, "#FFF6E1", "400");
  }

  function drawStudio(now) {
    var i;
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
    if (ready(noir) && (phase === "paint" || phase === "reveal")) {
      var gone = phase === "reveal" ? (caught ? 1 : 0.999) : Math.min(1, (now - startedAt) / (SECONDS * 1000));
      if (phase !== "reveal" || caught) {
        var nh = 104, nw = nh * noir.naturalWidth / noir.naturalHeight;
        var nx = 850 - (850 - 478) * gone, hop = Math.abs(Math.sin(now / 130)) * 5;
        ctx.fillStyle = "rgba(20,8,10,0.3)";
        ctx.beginPath(); ctx.ellipse(nx, 592, 34, 6, 0, 0, Math.PI * 2); ctx.fill();
        ctx.save(); ctx.translate(nx, 592 - hop); ctx.scale(-1, 1);
        ctx.drawImage(noir, -nw / 2, -nh, nw, nh); ctx.restore();
        if (phase === "paint") {
          var lx = Math.min(nx, W - 84);              // the sign stays inside the picture
          ctx.fillStyle = "#3A1D12"; roundRect(ctx, lx - 76, 462 - hop, 152, 30, 14); ctx.fill();
          ctx.fillStyle = gone > 0.83 ? "#FDE3DF" : "#FFFFFF"; roundRect(ctx, lx - 73, 465 - hop, 146, 24, 11); ctx.fill();
          label(ctx, gone > 0.83 ? "Gleich hab ich dich!" : "Choc Noir kommt!", lx, 478 - hop, 13.5, "#3A1D12");
        }
      }
    }

    // Dough Vinci, seen from behind
    if (ready(vinciBack)) ctx.drawImage(vinciBack, HAND.x - 56, 486, 112, 112 * vinciBack.naturalHeight / vinciBack.naturalWidth);

    if (phase === "paint") drawAim(now);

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
      var t = Math.min(1, (now - blob.t0) / FLIGHT);
      var x = blob.from.x + (blob.to.x - blob.from.x) * t;
      var y = blob.from.y + (blob.to.y - blob.from.y) * t - Math.sin(t * Math.PI) * 46;
      ctx.fillStyle = blob.hex; ctx.strokeStyle = "#3A1D12"; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(x, y, 16 - 5 * t, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      if (t >= 1) land();
    }
  }

  /* ---------- the game ---------- */

  function hits() { return spots.filter(function (s) { return s.done; }).length; }
  function showScore() { $("treffer").textContent = hits() + " / " + spots.length; }

  function show(what) {                               // which controls are visible beside the picture
    $("gehen").hidden = what !== "walk";
    $("malen").hidden = what !== "paint";
  }

  function throwBlob(now) {
    if (phase !== "paint" || blob) return;
    var colour = colourOf(potKey());
    if (!colour) { say("Dein Topf ist leer. Tippe zuerst auf eine Farbe!"); return; }
    if (aim.power < 0.06) return;
    blob = { from: { x: HAND.x, y: HAND.y }, to: landing(), hex: colour.hex, key: potKey(), t0: now };
  }

  function land() {
    var b = blob, i, s, target = null;
    blob = null;
    for (i = 0; i < spots.length; i++) {
      s = spots[i];
      if (!s.done && Math.hypot(b.to.x - s.x, b.to.y - s.y) <= s.r) { target = s; break; }
    }
    if (target && target.c === b.key) {
      target.done = true;
      showScore();
      if (hits() === spots.length) { say("Alle getroffen! Schnell weg hier!"); window.setTimeout(function () { reveal(false); }, 700); }
      else say("Treffer! Weiter so.");
      return;
    }
    misses++;
    if (b.to.x > -20 && b.to.x < W + 20 && b.to.y > -20) {
      splats.push({ x: b.to.x, y: b.to.y, r: 24, hex: b.hex, seed: splats.length * 9.1 + 4 });
    }
    if (target) say("Fast! Dieser Kreis will " + colourOf(target.c).name + ".");
    else say("Daneben! Ziel nochmal.");
  }

  /* Into the museum: walk and pick a painting. */
  function enterMuseum() {
    phase = "walk";
    chosen = null; held = {}; blob = null; drag = null;
    $("start").hidden = true;
    $("ende").hidden = true;
    show("walk");
    say("Geh durchs Museum und such dir ein Bild aus.");
    canvas.focus({ preventScroll: true });
  }

  /* Stop at a painting and start improving it. */
  function choose(index) {
    if (phase !== "walk" || index === null) return;
    chosen = PAINTINGS[index];
    var k = PIC.w / 900;
    spots = chosen.spots.map(function (s) {
      return { x: PIC.x + s.x * k, y: PIC.y + s.y * k, r: s.r * k, c: s.c, done: false };
    });
    splats = []; pot = []; blob = null; drag = null; held = {}; misses = 0; lastShown = -1; caught = false;
    aim = { angle: -Math.PI / 2, power: 0.5 };
    showPot(); showScore(); show("paint");
    $("zeit").parentNode.classList.remove("is-knapp");
    say("«" + chosen.title + "» kann noch besser werden! Misch eine Farbe und wirf.");
    phase = "paint";
    startedAt = performance.now();
    endsAt = startedAt + SECONDS * 1000;
  }

  function reveal(byNoir) {
    if (phase !== "paint") return;
    phase = "reveal";
    caught = byNoir;
    blob = null; drag = null; held = {};
    var done = hits(), all = spots.length;

    var out = $("bild").getContext("2d");
    out.setTransform(1, 0, 0, 1, 0, 0);
    drawCanvasArt(out, 0, 0, PIC.w, PIC.h, true);

    $("ende-noir").hidden = !byNoir;
    $("ende-titel").textContent = byNoir ? "Erwischt! Choc Noir ist da!" : "Fertig! Und Choc Noir kam zu spät!";
    $("ende-name").textContent = "«" + chosen.title + "», verbessert von Dough Vinci";
    $("ende-text").textContent = done === all
      ? "Ein echtes Meisterwerk! Dough Vinci ruft: «Jetzt hängt es endlich richtig!»"
      : done >= all / 2
        ? "Nicht ganz fertig, aber Dough Vinci sagt: «Das ist Kunst. Das muss so!»"
        : "Sehr moderne Kunst! Dough Vinci findet: «Genau so habe ich es geplant.»";
    $("ende-punkte").textContent = done + " von " + all + " Kreisen getroffen, " +
      misses + " " + (misses === 1 ? "Klecks" : "Kleckse") + " daneben.";
    $("ende").hidden = false;
    $("ende-titel").focus({ preventScroll: true });
    say("Das Bild ist enthüllt.");
  }

  function tick(now) {
    var dt = Math.min(0.05, (now - lastTime) / 1000 || 0);
    lastTime = now;

    if (phase === "walk") {
      var go = (held.right ? 1 : 0) - (held.left ? 1 : 0);
      walker.moving = go !== 0;
      if (go) {
        walker.dir = go;
        walker.x = Math.max(70, Math.min(WORLD - 70, walker.x + go * SPEED * dt));
      }
      var near = nearest();
      var button = $("waehlen");
      button.disabled = near === null;
      button.textContent = near === null ? "Stell dich vor ein Bild" : "«" + PAINTINGS[near].title + "» übermalen";
    }

    if (phase === "paint") {
      // held arrow keys turn the aim and change the power smoothly
      if (held.left) aim.angle = Math.max(-Math.PI + 0.08, aim.angle - 1.5 * dt);
      if (held.right) aim.angle = Math.min(-0.08, aim.angle + 1.5 * dt);
      if (held.up) aim.power = Math.min(1, aim.power + 0.6 * dt);
      if (held.down) aim.power = Math.max(0.08, aim.power - 0.6 * dt);

      var left = Math.max(0, Math.ceil((endsAt - now) / 1000));
      if (left !== lastShown) {
        lastShown = left;
        $("zeit").textContent = String(left);
        $("zeit").parentNode.classList.toggle("is-knapp", left <= 10);
      }
      if (now >= endsAt) reveal(true);
    }

    ctx.setTransform(SCALE, 0, 0, SCALE, 0, 0);
    ctx.clearRect(0, 0, W, H);
    if (phase === "start" || phase === "walk") drawMuseum(now); else drawStudio(now);
    window.requestAnimationFrame(tick);
  }

  /* ---------- controls ---------- */

  function point(event) {
    var box = canvas.getBoundingClientRect();
    return { x: (event.clientX - box.left) / box.width * W, y: (event.clientY - box.top) / box.height * H };
  }

  /* Pulling back like a slingshot: the paint flies the opposite way. */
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
    if (phase === "walk") {
      // a tap on the painting he stands at picks it; otherwise hold left or right to walk
      var near = nearest(), cam = Math.max(0, Math.min(WORLD - W, walker.x - W / 2));
      if (near !== null && Math.abs(p.x - (FIRST + near * GAP - cam)) < 165 && p.y > 60 && p.y < 360) { choose(near); return; }
      held.left = p.x < walker.x - cam;
      held.right = !held.left;
    } else if (phase === "paint") {
      drag = p;
    }
  });
  canvas.addEventListener("pointermove", function (event) {
    if (drag && phase === "paint") pull(event);
  });
  function release(event) {
    if (phase === "walk") { held.left = held.right = false; return; }
    if (!drag) return;
    var moved = Math.hypot(drag.x - point(event).x, drag.y - point(event).y);
    drag = null;
    if (moved >= 12) throwBlob(performance.now());
    else if (phase === "paint") say("Drücken, gedrückt halten, nach hinten ziehen und dann loslassen.");
  }
  canvas.addEventListener("pointerup", release);
  canvas.addEventListener("pointercancel", function () { drag = null; held.left = held.right = false; });

  var KEYS = { ArrowLeft: "left", ArrowRight: "right", ArrowUp: "up", ArrowDown: "down", a: "left", d: "right", w: "up", s: "down" };

  document.addEventListener("keydown", function (event) {
    if (phase !== "walk" && phase !== "paint") return;
    var name = KEYS[event.key] || KEYS[String(event.key).toLowerCase()];
    if (name) { held[name] = true; event.preventDefault(); return; }
    var onButton = event.target.closest && event.target.closest("button, a");
    if ((event.key === " " || event.key === "Enter") && !onButton) {
      event.preventDefault();
      if (event.repeat) return;
      if (phase === "walk") choose(nearest()); else throwBlob(performance.now());
      return;
    }
    var letter = { "1": "R", "2": "Y", "3": "B", "4": "W" }[event.key];
    if (letter) addToPot(letter);
  });
  document.addEventListener("keyup", function (event) {
    var name = KEYS[event.key] || KEYS[String(event.key).toLowerCase()];
    if (name) held[name] = false;
  });
  window.addEventListener("blur", function () { held = {}; });

  // the two walking buttons: walk for as long as they are held
  Array.prototype.forEach.call(document.querySelectorAll("[data-gehen]"), function (button) {
    var side = button.getAttribute("data-gehen");
    function on(event) { event.preventDefault(); if (phase === "walk") held[side] = true; }
    function off() { held[side] = false; }
    button.addEventListener("pointerdown", on);
    button.addEventListener("pointerup", off);
    button.addEventListener("pointerleave", off);
    button.addEventListener("pointercancel", off);
    button.addEventListener("keydown", function (event) { if (event.key === " " || event.key === "Enter") on(event); });
    button.addEventListener("keyup", off);
  });

  document.addEventListener("click", function (event) {
    var t = event.target;
    var bucket = t.closest(".eimer");
    if (bucket) { addToPot(bucket.getAttribute("data-farbe")); return; }
    if (t.closest("#topf-leeren")) { pot = []; showPot(); say("Der Topf ist leer."); return; }
    if (t.closest("#waehlen")) { choose(nearest()); return; }
    if (t.closest("#los") || t.closest("#nochmal")) enterMuseum();
  });

  show("none");
  showPot();
  window.requestAnimationFrame(tick);
})();
