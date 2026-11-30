/* =====================================================================
   DARLINGS – mini game «Sweetheart – Ein Herz voller Mut»

   A small story adventure. Sweetheart walks through the town, talks to
   the others, looks at things and makes decisions. Nothing is scored and
   nothing is timed: what he does changes what the others say and do.
   Each finished story adds a piece to his heart. With a full heart he
   visits Charming Churro in the theatre and builds an honest compliment
   from what he really found out.

   This file is the game itself: the town and the rooms, walking, the
   dialogue box, the heart, the Inspirationsbuch, saving. The story (who
   says what, and what each answer leads to) is in
   spiel-the-sweetheart-geschichte.js.

   For trying things out: ?ort=museum|cafe|atelier|theater starts there,
   ?voll=1 starts with a full heart, ?auto=1 or ?auto=2 plays the whole
   story by itself on two different paths, ?tempo=1..10 speeds that up.
   ===================================================================== */
(function () {
  "use strict";

  var G = window.SWEETHEART_GESCHICHTE;
  if (!G) return;

  function $(id) { return document.getElementById(id); }
  function query(name) { var m = new RegExp("[?&]" + name + "=([^&]*)").exec(window.location.search); return m ? decodeURIComponent(m[1]) : ""; }

  var W = 800, H = 600;
  var canvas = $("wand"), ctx = canvas.getContext("2d");
  var SCALE = canvas.width / W;
  var INK = "#3A1D12";
  var KEY = "darlings-sweetheart-1";
  var AUTO = G.AUTO[query("auto")] ? query("auto") : "";
  var HALT = query("halt");
  var TEMPO = Math.max(1, Math.min(10, Number(query("tempo")) || (AUTO ? 6 : 1)));

  /* ---------- pictures ---------- */
  function picture(src) { var p = new Image(); p.src = src; return p; }
  function ready(img) { return !!img && img.complete && img.naturalWidth > 0; }
  var POSEN = {};
  ["geht-vorn", "geht-seite", "geht-hinten", "steht", "hoert-zu", "denkt", "spricht", "besorgt", "verwirrt", "sitzt",
   "traegt", "hilft", "entschuldigt", "erroetet", "herz", "jubelt", "mutig"].forEach(function (n) { POSEN[n] = picture("../images/spiel/sh/" + n + ".webp"); });
  var KOPF = {}, FIGUR = {}, SITZ = {};
  Object.keys(G.BILDER).forEach(function (id) {
    KOPF[id] = picture("../images/spiel/sh/" + G.BILDER[id] + "-kopf.webp");
    FIGUR[id] = picture("../images/spiel/sh/" + G.BILDER[id] + "-figur.webp");
  });
  SITZ.bb = picture("../images/spiel/gs/gast-biscoff-break.webp");
  function again() { if (lastPortrait && talking) portrait(lastPortrait[0], lastPortrait[1], lastPortrait[2]); }
  Object.keys(KOPF).forEach(function (id) { KOPF[id].addEventListener("load", again); });
  Object.keys(POSEN).forEach(function (n) { POSEN[n].addEventListener("load", again); });
  var DEKO = {};
  function deko(name, src) { if (!DEKO[name]) DEKO[name] = picture(src); return DEKO[name]; }
  var FARBE = { cc: "#F2B632", cn: "#5A3A2E", bb: "#D9903A", dv: "#8FA24B", gs: "#E3A94E", sh: "#F28A3C" };

  /* ---------- what is remembered ---------- */
  var S = null;                       // the saved state
  function neu() { return { f: {}, tasche: [], notizen: {}, ort: "stadt", x: 930, y: 925 }; }
  function hat(item) { return S.tasche.indexOf(item) !== -1; }
  function speichern() {
    if (AUTO) return;
    try { window.localStorage.setItem(KEY, JSON.stringify(S)); } catch (err) {}
  }
  function laden() {
    try {
      var raw = window.localStorage.getItem(KEY), o = raw ? JSON.parse(raw) : null;
      if (o && o.f && o.tasche && typeof o.x === "number" && ORTE[o.ort]) return o;
    } catch (err) {}
    return null;
  }

  /* ---------- drawing helpers ---------- */
  function rr(c, x, y, w, h, r) {
    c.beginPath();
    c.moveTo(x + r, y); c.lineTo(x + w - r, y); c.quadraticCurveTo(x + w, y, x + w, y + r);
    c.lineTo(x + w, y + h - r); c.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    c.lineTo(x + r, y + h); c.quadraticCurveTo(x, y + h, x, y + h - r);
    c.lineTo(x, y + r); c.quadraticCurveTo(x, y, x + r, y);
    c.closePath();
  }
  function box(x, y, w, h, r, fill, line) {
    rr(ctx, x, y, w, h, r); ctx.fillStyle = fill; ctx.fill();
    if (line !== 0) { ctx.strokeStyle = INK; ctx.lineWidth = line || 3; ctx.stroke(); }
  }
  function text(t, x, y, size, colour, display, align) {
    ctx.font = (display ? "400 " : "700 ") + size + "px " + (display ? "'Bagel Fat One', sans-serif" : "Andika, Verdana, sans-serif");
    ctx.textAlign = align || "center"; ctx.textBaseline = "middle"; ctx.fillStyle = colour; ctx.fillText(t, x, y);
  }
  function rnd(seed) { var v = Math.sin(seed * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); }
  function shadow(x, y, r) { ctx.fillStyle = "rgba(58,29,18,0.22)"; ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.3, 0, 0, Math.PI * 2); ctx.fill(); }
  function tree(x, y, s) {
    shadow(x, y + 2, 26 * s);
    ctx.fillStyle = "#8A5A3A"; ctx.strokeStyle = INK; ctx.lineWidth = 3;
    rr(ctx, x - 6 * s, y - 34 * s, 12 * s, 36 * s, 3); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#7FA36A";
    [[0, -62, 30], [-22, -46, 22], [22, -46, 22]].forEach(function (b) { ctx.beginPath(); ctx.arc(x + b[0] * s, y + b[1] * s, b[2] * s, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); });
    ctx.fillStyle = "#7FA36A"; ctx.beginPath(); ctx.arc(x, y - 52 * s, 24 * s, 0, Math.PI * 2); ctx.fill();
  }
  /* One cell of a strip of equal pictures, standing on (x, y). */
  function strip(img, frames, frame, x, y, h, flip) {
    if (!ready(img)) return false;
    var cw = img.naturalWidth / frames, w = h * cw / img.naturalHeight;
    ctx.save(); ctx.translate(x, y); if (flip) ctx.scale(-1, 1);
    ctx.drawImage(img, Math.round(frame * cw), 0, Math.floor(cw), img.naturalHeight, -w / 2, -h, w, h);
    ctx.restore();
    return true;
  }
  function blob(id, x, y, h) {                    // a simple stand-in while a picture is missing
    ctx.fillStyle = FARBE[id] || "#E3A94E"; ctx.strokeStyle = INK; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(x, y - h * 0.55, h * 0.36, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(x - h * 0.1, y - h * 0.6, 3, 0, Math.PI * 2); ctx.arc(x + h * 0.1, y - h * 0.6, 3, 0, Math.PI * 2); ctx.fill();
    ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x - h * 0.1, y - h * 0.2); ctx.lineTo(x - h * 0.1, y); ctx.moveTo(x + h * 0.1, y - h * 0.2); ctx.lineTo(x + h * 0.1, y); ctx.stroke();
  }

  /* The heart with its five pieces. have = list of ids, glow = id that was just won. */
  function drawHeart(c, cx, cy, size, have, glow, now) {
    function path() {
      c.beginPath();
      c.moveTo(cx, cy + size * 0.9);
      c.bezierCurveTo(cx - size * 1.5, cy - size * 0.1, cx - size * 0.75, cy - size * 1.15, cx, cy - size * 0.42);
      c.bezierCurveTo(cx + size * 0.75, cy - size * 1.15, cx + size * 1.5, cy - size * 0.1, cx, cy + size * 0.9);
      c.closePath();
    }
    c.save(); path(); c.clip();
    c.fillStyle = "#EFE3CF"; c.fillRect(cx - size * 1.3, cy - size * 1.1, size * 2.6, size * 2.2);
    var n = G.STUECKE.length, sw = size * 1.76 / n, x0 = cx - size * 0.88;
    for (var i = 0; i < n; i++) {
      var p = G.STUECKE[i], on = have.indexOf(p.id) !== -1;
      if (!on) continue;
      c.fillStyle = p.farbe;
      c.globalAlpha = glow === p.id ? 0.75 + 0.25 * Math.sin((now || 0) / 160) : 1;
      c.fillRect(x0 + i * sw - (i === 0 ? size : 0), cy - size * 1.1, sw + 1 + (i === 0 || i === n - 1 ? size : 0), size * 2.2);
      c.globalAlpha = 1;
    }
    c.strokeStyle = "rgba(58,29,18,0.35)"; c.lineWidth = Math.max(1.5, size * 0.03);
    for (i = 1; i < n; i++) { c.beginPath(); c.moveTo(x0 + i * sw, cy - size * 1.1); c.lineTo(x0 + i * sw, cy + size * 1.1); c.stroke(); }
    c.fillStyle = "rgba(255,255,255,0.3)"; c.beginPath(); c.ellipse(cx - size * 0.45, cy - size * 0.45, size * 0.22, size * 0.12, -0.6, 0, Math.PI * 2); c.fill();
    c.restore();
    path(); c.strokeStyle = INK; c.lineWidth = Math.max(3, size * 0.09); c.lineJoin = "round"; c.stroke();
  }
  function pieces() { return G.STUECKE.filter(function (p) { return S.f["s_" + p.id]; }).map(function (p) { return p.id; }); }

  /* =====================================================================
     The places. Each has: size, walls (x, y, w, h), where one arrives,
     how to leave, and how it is drawn (ground first, then the things that
     can stand in front of or behind somebody, sorted by their feet).
     ===================================================================== */
  var TUEREN = [
    { ort: "museum", x: 540, y: 262, name: "Kunstmuseum" },
    { ort: "cafe", x: 980, y: 262, name: "DARLINGS Café" },
    { ort: "atelier", x: 525, y: 880, name: "Atelier" },
    { ort: "theater", x: 990, y: 880, name: "Theater" }
  ];
  function raum(extra) {                          // the walls every room shares: back wall, sides, bottom with a gap for the door
    return [[0, 0, 800, 244], [-40, 0, 62, 640], [778, 0, 62, 640], [0, 592, 346, 60], [454, 592, 346, 60]].concat(extra || []);
  }
  var ORTE = {
    stadt: { w: 1240, h: 980, mauern: [[0, 0, 236, 980], [400, 60, 280, 202], [820, 60, 320, 202], [400, 372, 270, 222], [810, 372, 340, 222],
                                       [400, 712, 250, 168], [830, 700, 320, 180], [262, 458, 60, 24], [0, -40, 1240, 60], [0, 962, 1240, 60], [1218, 0, 60, 980]] },
    museum: { w: 800, h: 600, mauern: raum([[674, 300, 40, 44]]), name: "Kunstmuseum" },
    cafe: { w: 800, h: 600, mauern: raum([[0, 244, 800, 18], [104, 402, 92, 36], [604, 432, 92, 36]]), name: "DARLINGS Café" },
    atelier: { w: 800, h: 600, mauern: raum([[84, 330, 70, 30]]), name: "Atelier" },
    theater: { w: 800, h: 600, mauern: raum([[0, 244, 800, 58], [60, 404, 250, 150], [490, 404, 250, 150]]), name: "Theater" }
  };

  /* ----- the town ----- */
  function house(x, y, w, h, o) {
    var roof = o.roof || 62;
    ctx.fillStyle = "rgba(58,29,18,0.18)"; ctx.fillRect(x + 8, y + h - 6, w, 14);
    box(x, y + roof - 6, w, h - roof + 6, 6, o.wall, 4);
    ctx.fillStyle = o.roofColour; ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.lineJoin = "round";
    ctx.beginPath();
    if (o.flat) { rr(ctx, x - 8, y + 14, w + 16, roof - 14, 8); }
    else { ctx.moveTo(x - 14, y + roof); ctx.lineTo(x + w / 2, y); ctx.lineTo(x + w + 14, y + roof); ctx.closePath(); }
    ctx.fill(); ctx.stroke();
    if (o.stripes) {
      ctx.save(); rr(ctx, x - 8, y + 14, w + 16, roof - 14, 8); ctx.clip();
      ctx.fillStyle = "#FFF1DC";
      for (var sx = x - 8 + 20; sx < x + w + 8; sx += 40) ctx.fillRect(sx, y + 14, 20, roof);
      ctx.restore();
      rr(ctx, x - 8, y + 14, w + 16, roof - 14, 8); ctx.stroke();
    }
    (o.windows || []).forEach(function (wx) {
      box(x + wx, y + roof + 22, 44, 50, 5, "#9CC3C9", 3);
      ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x + wx + 22, y + roof + 22); ctx.lineTo(x + wx + 22, y + roof + 72); ctx.stroke();
    });
    var dx = x + o.door, dw = o.doorW || 46;
    box(dx - dw / 2, y + h - 64, dw, 64, 5, o.doorColour || "#8A5A3A", 3);
    if (o.curtain) { ctx.strokeStyle = "#F2B632"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(dx, y + h - 64); ctx.lineTo(dx, y + h); ctx.stroke(); }
    else { ctx.fillStyle = "#F2B632"; ctx.beginPath(); ctx.arc(dx + dw / 2 - 9, y + h - 30, 3.5, 0, Math.PI * 2); ctx.fill(); }
    box(x + w / 2 - o.signW / 2, y + roof - 2, o.signW, 26, 8, "#FFF6E1", 3);
    text(o.name, x + w / 2, y + roof + 12, 15, INK, true);
  }
  function closedPlace(x, y, w, h, ground, now) {
    box(x, y, w, h, 14, ground, 4);
    ctx.strokeStyle = "#8A5A3A"; ctx.lineWidth = 5;                       // a fence
    for (var fx = x + 14; fx < x + w - 6; fx += 26) { ctx.beginPath(); ctx.moveTo(fx, y + h - 34); ctx.lineTo(fx, y + h - 4); ctx.stroke(); }
    ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x + 6, y + h - 24); ctx.lineTo(x + w - 6, y + h - 24); ctx.stroke();
    var cx = x + w / 2, cy = y + h / 2 - 22;                               // somebody not yet introduced
    ctx.fillStyle = "#1B1210"; ctx.beginPath(); ctx.arc(cx, cy, 44, 0, Math.PI * 2); ctx.fill();
    ctx.fillRect(cx - 18, cy + 36, 10, 30); ctx.fillRect(cx + 8, cy + 36, 10, 30);
    text("???", cx, cy + 2 + Math.sin(now / 500) * 2, 34, "#FFF6E1", true);
    box(cx - 96, y + h - 4, 192, 30, 8, "#FFF6E1", 3);
    text("Hier ist bald etwas los …", cx, y + h + 12, 13, INK);
  }
  function drawTown(now, f) {
    var o = ORTE.stadt, y, i;
    ctx.fillStyle = "#C9CC9C"; ctx.fillRect(0, 0, o.w, o.h);
    for (i = 0; i < 70; i++) { ctx.fillStyle = "rgba(127,163,106,0.35)"; ctx.fillRect(360 + rnd(i) * 860, rnd(i + 50) * 960, 10, 3); }
    // the Limmat and its promenade
    var g = ctx.createLinearGradient(0, 0, 236, 0); g.addColorStop(0, "#7FB3C4"); g.addColorStop(1, "#9CC8D2");
    ctx.fillStyle = g; ctx.fillRect(0, 0, 236, o.h);
    ctx.strokeStyle = "rgba(255,255,255,0.55)"; ctx.lineWidth = 3; ctx.lineCap = "round";
    for (i = 0; i < 16; i++) {
      var wx = 30 + rnd(i * 3) * 150, wy = 30 + i * 60 + Math.sin(now / 900 + i) * 6;
      ctx.beginPath(); ctx.moveTo(wx, wy); ctx.quadraticCurveTo(wx + 22, wy - 8, wx + 44, wy); ctx.stroke();
    }
    ctx.save(); ctx.translate(120, 520); ctx.rotate(-Math.PI / 2); text("Limmat", 0, 0, 30, "rgba(255,255,255,0.75)", true); ctx.restore();
    ctx.fillStyle = "#3A1D12"; ctx.fillRect(230, 0, 8, o.h);
    ctx.fillStyle = "#EAD3AE"; ctx.fillRect(238, 0, 116, o.h);
    ctx.strokeStyle = "rgba(58,29,18,0.12)"; ctx.lineWidth = 2;
    for (y = 20; y < o.h; y += 46) { ctx.beginPath(); ctx.moveTo(238, y); ctx.lineTo(354, y); ctx.stroke(); }
    ctx.save(); ctx.translate(336, 180); ctx.rotate(-Math.PI / 2); text("Limmatpromenade", 0, 0, 14, "rgba(58,29,18,0.55)"); ctx.restore();
    // streets
    ctx.fillStyle = "#E6CDAA";
    [[354, 262, 866, 82], [354, 612, 866, 82], [354, 880, 866, 82], [700, 262, 84, 700], [1150, 262, 70, 700]].forEach(function (r) { ctx.fillRect(r[0], r[1], r[2], r[3]); });
    ctx.fillStyle = "rgba(255,246,225,0.6)";
    for (i = 0; i < 12; i++) { ctx.fillRect(380 + i * 72, 301, 34, 4); ctx.fillRect(380 + i * 72, 651, 34, 4); ctx.fillRect(380 + i * 72, 919, 34, 4); }
  }
  function townProps(now, f) {
    return [
      { y: 262, draw: function () { house(400, 60, 280, 202, { name: "Kunstmuseum", signW: 150, wall: "#EDD9BE", roofColour: "#B9705A", door: 140, windows: [36, 200], doorColour: "#6B4A2E" }); } },
      { y: 262, draw: function () { house(820, 60, 320, 202, { name: "DARLINGS Café", signW: 170, wall: "#F3E2C3", roofColour: "#C65A4B", flat: true, stripes: true, door: 160, windows: [40, 236] }); } },
      { y: 594, draw: function () { closedPlace(400, 372, 270, 216, "#CDB9A3", now); } },
      { y: 594, draw: function () { closedPlace(810, 372, 340, 216, "#AFC48F", now); } },
      { y: 880, draw: function () { house(400, 712, 250, 168, { name: "Atelier", signW: 100, wall: "#E9C39B", roofColour: "#A8654B", door: 125, windows: [28, 178] }); } },
      { y: 880, draw: function () { house(830, 700, 320, 180, { name: "Theater", signW: 110, wall: "#B98A78", roofColour: "#8C4A42", door: 160, doorW: 76, doorColour: "#7C3345", curtain: true, windows: [] }); } },
      { y: 482, draw: function () {                                       // the bench by the river
        shadow(292, 484, 44);
        box(256, 452, 72, 12, 4, "#B9824E", 3); box(256, 440, 72, 9, 4, "#C9925A", 3);
        ctx.fillStyle = INK; ctx.fillRect(262, 464, 6, 16); ctx.fillRect(316, 464, 6, 16);
      } },
      { y: 380, draw: function () { tree(740, 378, 1); } },
      { y: 720, draw: function () { tree(742, 716, 1.1); } },
      { y: 150, draw: function () { tree(300, 150, 0.9); } },
      { y: 800, draw: function () { tree(298, 800, 1); } },
      { y: 590, draw: function () { tree(1186, 500, 0.8); } }
    ];
  }

  /* ----- the rooms ----- */
  function roomFloor(top, a, b) {
    var g = ctx.createLinearGradient(0, top, 0, H); g.addColorStop(0, a); g.addColorStop(1, b);
    ctx.fillStyle = g; ctx.fillRect(0, top, W, H - top);
    ctx.strokeStyle = "rgba(58,29,18,0.16)"; ctx.lineWidth = 2;
    for (var y = top + 30; y < H; y += 40) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
    ctx.fillStyle = INK; ctx.fillRect(0, top - 8, W, 8);
    // the way out
    box(346, 574, 108, 30, 6, "#C8392D", 3); text("AUSGANG ▾", 400, 590, 13, "#FFF6E1");
  }
  function frame(x, y, w, h, img) {
    box(x - 10, y - 10, w + 20, h + 20, 5, "#D9A22B", 4);
    ctx.fillStyle = "#EDE3CF"; ctx.fillRect(x, y, w, h);
    if (ready(img)) ctx.drawImage(img, x, y, w, h);
    ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.strokeRect(x, y, w, h);
  }
  function drawMuseum(now, f) {
    var g = ctx.createLinearGradient(0, 0, 0, 240); g.addColorStop(0, "#5E1F2B"); g.addColorStop(1, "#8A3340");
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, 240);
    frame(90, 60, 180, 120, deko("stern", "../images/spiel/sternennacht.webp"));
    frame(310, 46, 180, 134, deko("mona", "../images/spiel/mona-lisa.webp"));
    frame(530, 60, 180, 120, deko("welle", "../images/spiel/die-welle.webp"));
    if (!f.m_geputzt) {                                                   // Dough Vinci's improvements
      ctx.fillStyle = "#1B1210"; ctx.strokeStyle = "#FFF6E1"; ctx.lineWidth = 1.5;
      rr(ctx, 371, 86, 22, 14, 5); ctx.fill(); ctx.stroke(); rr(ctx, 397, 86, 22, 14, 5); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#E53B2E"; ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(396, 108, 7, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#F59AB5"; ctx.beginPath(); ctx.arc(458, 150, 9, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }
    [180, 400, 620].forEach(function (x, i) { box(x - 56, 196, 112, 22, 5, "#FFF6E1", 2); text(["Sternennacht", "Mona Lisa", "Die grosse Welle"][i], x, 207, 11.5, INK); });
    roomFloor(240, "#A8743F", "#C99257");
  }
  function museumProps(now, f) {
    var list = [{ y: 346, draw: function () {                             // the column Dough Vinci hides behind
      shadow(694, 346, 34);
      box(672, 96, 44, 250, 6, "#E6DAC6", 3); box(662, 84, 64, 18, 5, "#EFE7D6", 3); box(662, 336, 64, 14, 5, "#EFE7D6", 3);
    } }];
    if (!f.m_geputzt) list.push({ y: 302, draw: function () {
      shadow(92, 302, 22);
      ctx.fillStyle = "#9FB6C4"; ctx.strokeStyle = INK; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(72, 268); ctx.lineTo(112, 268); ctx.lineTo(106, 302); ctx.lineTo(78, 302); ctx.closePath(); ctx.fill(); ctx.stroke();
      box(80, 256, 24, 12, 4, "#F7C52B", 2.5);
    } });
    if (f.a_pinsel && !hat("pinsel") && !f.a_pinsel_da) list.push({ y: 372, draw: function () {
      ctx.save(); ctx.translate(742, 366); ctx.rotate(-0.6);
      box(-18, -3, 30, 6, 3, "#B9824E", 2); ctx.fillStyle = "#F59AB5"; ctx.strokeStyle = INK; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(18, 0, 8, 4, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.restore();
    } });
    return list;
  }
  function drawCafe(now, f) {
    ctx.fillStyle = "#F6E7CB"; ctx.fillRect(0, 0, W, 240);
    ctx.fillStyle = "#EBD5AE"; ctx.fillRect(0, 150, W, 90);
    box(250, 40, 300, 70, 10, "#3A2A22", 4); text("DARLINGS Café", 400, 62, 24, "#FFF6E1", true); text("Kuchen · Saft · Kaffee", 400, 90, 14, "#F2B632");
    var st = [["station-spuele", 100], ["station-getraenke", 660]];
    st.forEach(function (s) {
      var img = deko(s[0], "../images/spiel/gs/dinge/" + s[0] + ".webp");
      if (ready(img)) { var h = 150, w = h * img.naturalWidth / img.naturalHeight; ctx.drawImage(img, s[1] - w / 2, 250 - h, w, h); }
    });
    box(190, 196, 420, 58, 8, "#C9925A", 4); ctx.fillStyle = "#E3B37A"; ctx.fillRect(194, 200, 412, 12);
    var cake = deko("kuchen", "../images/spiel/gs/dinge/kuchen.webp");
    if (ready(cake)) { ctx.drawImage(cake, 232, 160, 62, 48); ctx.drawImage(cake, 296, 160, 62, 48); }
    if (!f.c_fertig) {                                                    // the order slip
      ctx.save(); ctx.translate(590, 214); ctx.rotate(0.08); box(-18, -22, 36, 44, 3, "#FFFFFF", 2);
      ctx.strokeStyle = "rgba(58,29,18,0.5)"; ctx.lineWidth = 2; for (var i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(-11, -12 + i * 9); ctx.lineTo(11, -12 + i * 9); ctx.stroke(); }
      ctx.restore();
    }
    roomFloor(250, "#E9CFA2", "#F3DFB8");
    ctx.fillStyle = "rgba(201,146,90,0.28)";
    for (var cx = 0; cx < 10; cx++) for (var cy = 0; cy < 5; cy++) if ((cx + cy) % 2) ctx.fillRect(cx * 80, 262 + cy * 64, 80, 64);
    box(346, 574, 108, 30, 6, "#C8392D", 3); text("AUSGANG ▾", 400, 590, 13, "#FFF6E1");
  }
  function table(x, y, messy) {
    shadow(x, y + 8, 50);
    ctx.fillStyle = INK; ctx.fillRect(x - 5, y - 12, 10, 22);
    box(x - 46, y - 34, 92, 26, 12, "#FFF6E1", 3);
    if (messy) {
      var img = deko("schmutz", "../images/spiel/gs/dinge/teller-schmutzig.webp");
      if (ready(img)) ctx.drawImage(img, x - 30, y - 78, 60, 56);
    }
  }
  function cafeProps(now, f) {
    return [
      { y: 440, draw: function () { table(150, 438, !f.c_fertig); } },
      { y: 470, draw: function () { table(650, 468, false); } }
    ];
  }
  var painting = null;                                                    // Dough Vinci's new masterpiece, made once
  function makePainting() {
    var c = document.createElement("canvas"); c.width = 600; c.height = 360;
    var p = c.getContext("2d"), i, cols = ["#F28A1E", "#8A4BC9", "#3FA64B", "#F59AB5", "#F7C52B", "#2F6FDE", "#E53B2E"];
    p.fillStyle = "#FBE9C8"; p.fillRect(0, 0, 600, 360);
    for (i = 0; i < 26; i++) {
      p.fillStyle = cols[i % (i < 12 ? 4 : cols.length)]; p.globalAlpha = 0.85;
      p.beginPath(); p.ellipse(rnd(i) * (i < 12 ? 220 : 600), rnd(i + 9) * 360, 30 + rnd(i + 3) * 46, 22 + rnd(i + 5) * 40, rnd(i) * 3, 0, Math.PI * 2); p.fill();
    }
    p.globalAlpha = 1; p.lineCap = "round";
    for (i = 0; i < 5; i++) {                                              // the swirl in the middle
      p.strokeStyle = ["#2F6FDE", "#FFFFFF", "#8CC4F2", "#1D4FA8", "#FFFFFF"][i]; p.lineWidth = 12 - i * 2; p.beginPath();
      for (var a = 0; a < 15; a += 0.2) { var r = 8 + a * (6.5 + i * 0.5); p.lineTo(300 + Math.cos(a + i) * r, 172 + Math.sin(a + i) * r * 0.72); }
      p.stroke();
    }
    ["#E3A94E", "#F28A3C", "#F2B632", "#5A3A2E", "#D9903A", "#8FA24B"].forEach(function (col, n) {   // six tiny faces
      var x = 478 + (n % 3) * 34, y = 286 + Math.floor(n / 3) * 32;
      p.fillStyle = col; p.strokeStyle = "#3A1D12"; p.lineWidth = 2.5; p.beginPath(); p.arc(x, y, 12, 0, Math.PI * 2); p.fill(); p.stroke();
      p.fillStyle = "#3A1D12"; p.beginPath(); p.arc(x - 4, y - 2, 1.6, 0, Math.PI * 2); p.arc(x + 4, y - 2, 1.6, 0, Math.PI * 2); p.fill();
      p.beginPath(); p.arc(x, y + 2, 5, 0.2, Math.PI - 0.2); p.stroke();
    });
    return c;
  }
  function drawAtelier(now, f) {
    ctx.fillStyle = "#EADCC4"; ctx.fillRect(0, 0, W, 240);
    box(40, 50, 130, 130, 8, "#9CC3C9", 4); ctx.strokeStyle = INK; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(105, 50); ctx.lineTo(105, 180); ctx.moveTo(40, 115); ctx.lineTo(170, 115); ctx.stroke();
    if (!painting) painting = makePainting();
    box(238, 24, 324, 204, 6, "#D9A22B", 4);
    ctx.drawImage(painting, 250, 36, 300, 180); ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.strokeRect(250, 36, 300, 180);
    box(620, 70, 140, 14, 4, "#B9824E", 3);
    ["#E53B2E", "#F7C52B", "#2F6FDE", "#3FA64B"].forEach(function (c, i) { box(630 + i * 32, 44, 24, 26, 4, c, 3); });
    roomFloor(240, "#C9A77C", "#DBBE95");
    [["#F59AB5", 210, 420, 20], ["#3FA64B", 560, 500, 16], ["#F28A1E", 640, 430, 13], ["#8A4BC9", 300, 520, 12]].forEach(function (s) {
      ctx.fillStyle = s[0]; ctx.globalAlpha = 0.8; ctx.beginPath(); ctx.ellipse(s[1], s[2], s[3] * 1.5, s[3] * 0.6, 0, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = 1;
    });
  }
  function atelierProps() {
    return [{ y: 360, draw: function () {                                 // an easel
      shadow(120, 362, 40);
      ctx.strokeStyle = "#8A5A3A"; ctx.lineWidth = 6; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(96, 360); ctx.lineTo(120, 236); ctx.lineTo(144, 360); ctx.stroke();
      box(84, 256, 72, 62, 3, "#FFFDF6", 3);
      ctx.fillStyle = "#F7C52B"; ctx.beginPath(); ctx.arc(120, 286, 14, 0, Math.PI * 2); ctx.fill();
    } }];
  }
  function drawTheater(now, f) {
    ctx.fillStyle = "#3B1E2B"; ctx.fillRect(0, 0, W, 300);
    var g = ctx.createLinearGradient(0, 30, 0, 230); g.addColorStop(0, "rgba(255,236,170,0.5)"); g.addColorStop(1, "rgba(255,236,170,0)");
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(384, 20); ctx.lineTo(416, 20); ctx.lineTo(540, 250); ctx.lineTo(260, 250); ctx.closePath(); ctx.fill();
    box(150, 196, 500, 104, 6, "#B9824E", 4); ctx.fillStyle = "#C9925A"; ctx.fillRect(154, 200, 492, 62);
    [[130, 1], [670, -1]].forEach(function (s) {                           // the curtains
      ctx.fillStyle = "#A8231B"; ctx.strokeStyle = INK; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(s[0] - s[1] * 30, 14); ctx.lineTo(s[0] + s[1] * 110, 14); ctx.quadraticCurveTo(s[0] + s[1] * 40, 120, s[0] + s[1] * 26, 298); ctx.lineTo(s[0] - s[1] * 30, 298); ctx.closePath(); ctx.fill(); ctx.stroke();
    });
    box(100, 4, 600, 22, 6, "#D9A22B", 4);
    ctx.save(); ctx.translate(92, 150); ctx.rotate(-0.05); box(-26, -34, 52, 68, 3, "#FFFDF6", 2.5);   // her note
    ctx.strokeStyle = "rgba(200,57,45,0.7)"; ctx.lineWidth = 2; for (var i = 0; i < 5; i++) { ctx.beginPath(); ctx.moveTo(-18, -22 + i * 11); ctx.lineTo(18 - (i % 2) * 8, -22 + i * 11); ctx.stroke(); }
    ctx.fillStyle = "#C8392D"; ctx.beginPath(); ctx.arc(0, -34, 5, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    roomFloor(300, "#5A2F3A", "#6E3B47");
    box(346, 574, 108, 30, 6, "#C8392D", 3); text("AUSGANG ▾", 400, 590, 13, "#FFF6E1");
  }
  function theaterProps() {
    var list = [];
    [404, 454, 504].forEach(function (y, row) {
      list.push({ y: y + 50, draw: function () {
        for (var s = 0; s < 5; s++) [64 + s * 50, 494 + s * 50].forEach(function (x) {
          box(x, y, 42, 26, 8, "#A8231B", 3); box(x + 3, y + 22, 36, 22, 5, "#8C1C17", 3);
        });
      } });
    });
    return list;
  }
  ORTE.stadt.boden = drawTown; ORTE.stadt.props = townProps;
  ORTE.museum.boden = drawMuseum; ORTE.museum.props = museumProps;
  ORTE.cafe.boden = drawCafe; ORTE.cafe.props = cafeProps;
  ORTE.atelier.boden = drawAtelier; ORTE.atelier.props = atelierProps;
  ORTE.theater.boden = drawTheater; ORTE.theater.props = theaterProps;

  /* =====================================================================
     Who and what is here right now
     ===================================================================== */
  function hier() {
    var list = [];
    G.LEUTE.forEach(function (p) {
      var at = p.wo(S.f, hat);
      if (at && at.ort === S.ort) list.push({ id: p.id, wer: p.id, x: at.x, y: at.y, b: at.b || 0, sitz: at.sitz, rede: p.rede, neu: p.neu });
    });
    G.DINGE.forEach(function (d) {
      if (d.ort === S.ort && (!d.da || d.da(S.f, hat))) list.push({ id: d.id, x: d.x, y: d.y, name: d.name, rede: function () { return d.rede; }, neu: d.neu });
    });
    return list;
  }
  function nearest(list) {
    var best = null, dist = 92;
    list.forEach(function (t) {
      var d = Math.hypot(t.x - S.x, t.y - S.y);
      if (d < dist) { dist = d; best = t; }
    });
    return best;
  }
  /* Is something new waiting inside a building? Then its door gets a mark. */
  function doorMark(ort) {
    var f = S.f, yes = false;
    G.LEUTE.forEach(function (p) { var at = p.wo(f, hat); if (at && at.ort === ort && p.neu && p.neu(f, hat)) yes = true; });
    G.DINGE.forEach(function (d) { if (d.ort === ort && (!d.da || d.da(f, hat)) && d.neu && d.neu(f, hat)) yes = true; });
    return yes;
  }

  /* =====================================================================
     Walking
     ===================================================================== */
  var held = {}, ziel = null, dir = "vorn", flip = false, moving = false, stuck = 0, wasAt = null;
  var lastTime = 0, pose = null, linePose = null;

  function frei(x, y) {
    var o = ORTE[S.ort], m = o.mauern, i;
    for (i = 0; i < m.length; i++) if (x + 13 > m[i][0] && x - 13 < m[i][0] + m[i][2] && y + 4 > m[i][1] && y - 10 < m[i][1] + m[i][3]) return false;
    return x > 10 && x < o.w - 10 && y > 10 && y < o.h + 30;
  }
  function wechsel(ort, x, y, still) {             // go to another place
    S.ort = ort; S.x = x; S.y = y; ziel = null; held = {};
    speichern();
    if (still) return;
    var auto = G.betreten(ort, S.f, hat);
    if (auto) sprich(auto);
  }
  function step(dt) {
    var vx = (held.right ? 1 : 0) - (held.left ? 1 : 0), vy = (held.down ? 1 : 0) - (held.up ? 1 : 0);
    if (vx || vy) ziel = null;
    else if (ziel) {
      var dx = ziel.x - S.x, dy = ziel.y - S.y, d = Math.hypot(dx, dy);
      if (d < 6) { var done = ziel; ziel = null; if (done.then) done.then(); }
      else { vx = dx / d; vy = dy / d; }
    }
    moving = !!(vx || vy);
    if (!moving) return;
    var len = Math.hypot(vx, vy), sp = 185 * dt;
    vx = vx / len * sp; vy = vy / len * sp;
    if (Math.abs(vx) > Math.abs(vy)) { dir = "seite"; flip = vx < 0; } else dir = vy < 0 ? "hinten" : "vorn";
    var ox = S.x, oy = S.y;
    if (frei(S.x + vx, S.y)) S.x += vx;
    if (frei(S.x, S.y + vy)) S.y += vy;
    if (ziel) { stuck = Math.hypot(S.x - ox, S.y - oy) < sp * 0.3 ? stuck + dt : 0; if (stuck > 0.5) { var z = ziel; ziel = null; stuck = 0; if (z.then && z.nah) z.then(); } }
    // doors
    if (S.ort === "stadt") {
      if (vy < 0) TUEREN.forEach(function (t) { if (Math.abs(S.x - t.x) < 26 && S.y < t.y + 16 && S.y > t.y - 6) wechsel(t.ort, 400, 556); });
    } else if (vy > 0 && S.y > 590 && S.x > 346 && S.x < 454) {
      var back = TUEREN.filter(function (t) { return t.ort === S.ort; })[0];
      wechsel("stadt", back.x, back.y + 36);
    }
  }

  /* =====================================================================
     Talking: the little story machine
     ===================================================================== */
  var stack = [];                     // conversations in progress: { steps, i }
  var wait = null;                    // what the game waits for: "zeile" | "wahl" | "fenster"
  var optionen = [], wahlIndex = 0, wahlStep = null;
  var talking = false;

  function val(v) { return typeof v === "function" ? v(S.f, hat) : v; }
  function sprich(name) {
    var steps = G.REDEN[name];
    if (!steps) return;
    stack = [{ steps: steps, i: 0 }];
    talking = true; ziel = null; held = {};
    weiter();
  }
  function schluss() {
    stack = []; talking = false; wait = null; linePose = null;
    $("dialog").hidden = true;
    showSide(); speichern();
    canvas.focus({ preventScroll: true });
  }
  /* Run steps until one needs the player. */
  function weiter() {
    wait = null;
    var guard = 0;
    while (guard++ < 400) {
      var top = stack[stack.length - 1];
      if (!top) { schluss(); return; }
      if (top.i >= top.steps.length) {
        stack.pop();
        if (top.loop) { stack.push({ steps: [top.loop], i: 0 }); }
        continue;
      }
      var s = top.steps[top.i++];
      if (s.t !== undefined && s.w !== undefined) { zeile(s); return; }
      if (s.wahl) {
        optionen = s.wahl.filter(function (o) { return !o.wenn || o.wenn(S.f, hat); });
        if (!optionen.length) continue;
        wahlStep = s; wahlIndex = 0; zeigeWahl(); return;
      }
      if (s.setze) { for (var k in s.setze) S.f[k] = s.setze[k]; continue; }
      if (s.wenn && (s.dann || s.sonst)) { var branch = s.wenn(S.f, hat) ? s.dann : s.sonst; if (branch && branch.length) stack.push({ steps: branch, i: 0 }); continue; }
      if (s.nimm) { if (!hat(s.nimm)) S.tasche.push(s.nimm); klang("nimm"); hinweis("In die Tasche: " + G.SACHEN[s.nimm]); continue; }
      if (s.gib) { S.tasche = S.tasche.filter(function (x) { return x !== s.gib; }); continue; }
      if (s.notiz) { notiere(s.notiz); continue; }
      if (s.pose !== undefined) { pose = s.pose; continue; }
      if (s.zu) { stack = [{ steps: G.REDEN[s.zu] || [], i: 0 }]; continue; }
      if (s.stueck) { zeigeStueck(s); return; }
      if (s.kompliment) { zeigeKompliment(); return; }
      if (s.ende) { zeigeEnde(); return; }
    }
    schluss();
  }
  function notiere(n) {
    var list = S.notizen[n[0]] || (S.notizen[n[0]] = []);
    for (var i = 0; i < list.length; i++) if (list[i][0] === n[1]) return;
    list.push([n[1], n[2]]);
    hinweis("Neu im Inspirationsbuch: " + G.NAMEN[n[0]]);
  }
  var hinweisText = "", hinweisBis = 0;
  function hinweis(t) { hinweisText = t; hinweisBis = performance.now() + 3600; }

  /* The dialogue box. */
  var lastPortrait = null;
  function portrait(who, m, p) {
    var c = $("kopf"), k = c.getContext("2d"), img, cw;
    lastPortrait = [who, m, p];
    k.clearRect(0, 0, c.width, c.height);
    if (who === "sh") {
      img = POSEN[p || "spricht"];
      if (ready(img)) { var s = Math.min(c.width / img.naturalWidth, c.height / img.naturalHeight); k.drawImage(img, (c.width - img.naturalWidth * s) / 2, c.height - img.naturalHeight * s, img.naturalWidth * s, img.naturalHeight * s); return; }
    } else if (KOPF[who]) {
      img = KOPF[who];
      if (ready(img)) { cw = img.naturalWidth / 4; var sc = Math.min(c.width / cw, c.height / img.naturalHeight); k.drawImage(img, Math.round((m || 0) * cw), 0, Math.floor(cw), img.naturalHeight, (c.width - cw * sc) / 2, c.height - img.naturalHeight * sc, cw * sc, img.naturalHeight * sc); return; }
    }
    k.fillStyle = FARBE[who] || "#E3A94E"; k.beginPath(); k.arc(c.width / 2, c.height / 2, c.width * 0.36, 0, Math.PI * 2); k.fill();
    k.strokeStyle = INK; k.lineWidth = 6; k.stroke();
  }
  function zeile(s) {
    var erz = s.w === "*";
    wait = "zeile";
    linePose = s.w === "sh" ? (s.p || "spricht") : null;
    $("dialog").hidden = false;
    $("dialog").classList.toggle("ist-erzaehler", erz);
    $("kopf").hidden = erz;
    if (!erz) portrait(s.w, s.m, s.p);
    $("wer").textContent = erz ? "" : G.NAMEN[s.w];
    $("wer").hidden = erz;
    $("text").textContent = val(s.t);
    $("wahl").innerHTML = "";
    $("weiter").hidden = false;
    klang("zeile");
  }
  function zeigeWahl() {
    wait = "wahl"; linePose = "denkt";
    $("dialog").hidden = false;
    $("dialog").classList.remove("ist-erzaehler");
    $("kopf").hidden = false; portrait("sh", 0, "denkt");
    $("wer").hidden = false; $("wer").textContent = "Sweetheart";
    $("text").textContent = "Was machst du?";
    $("weiter").hidden = true;
    var wrap = $("wahl"); wrap.innerHTML = "";
    optionen.forEach(function (o, i) {
      var b = document.createElement("button");
      b.type = "button"; b.className = "sh__option"; b.setAttribute("data-wahl", String(i));
      var n = document.createElement("span"); n.className = "sh__zahl"; n.textContent = String(i + 1);
      b.appendChild(n); b.appendChild(document.createTextNode(" " + val(o.t)));
      wrap.appendChild(b);
    });
    markiere();
  }
  function markiere() {
    Array.prototype.forEach.call($("wahl").children, function (b, i) { b.classList.toggle("ist-gewaehlt", i === wahlIndex); });
  }
  function waehle(i) {
    if (wait !== "wahl" || !optionen[i]) return;
    var o = optionen[i], s = wahlStep;
    klang("wahl");
    var entry = { steps: o.tun || [], i: 0 };
    if (s.schleife && !o.raus) entry.loop = s;       // show the same choices again afterwards
    stack.push(entry);
    weiter();
  }
  function vor() {                                    // Space, Enter, E or a tap while a line is shown
    if (wait === "zeile") weiter();
    else if (wait === "wahl") waehle(wahlIndex);
  }

  /* ---------- windows on top of the game ---------- */
  var fenster = null;                 // "start" | "stueck" | "buch" | "kompliment" | "ende" | "menu"
  function zeige(name) {
    fenster = name;
    ["start", "stueck", "buch", "kompliment", "ende", "menu"].forEach(function (n) { $(n).hidden = n !== name; });
    if (name) { held = {}; ziel = null; }
    else canvas.focus({ preventScroll: true });
  }
  var stueckNeu = null;
  function zeigeStueck(s) {
    var p = G.STUECKE.filter(function (x) { return x.id === s.stueck; })[0];
    S.f["s_" + s.stueck] = true;
    G.nachStueck(S.f);
    stueckNeu = s.stueck; wait = "fenster";
    $("dialog").hidden = true;
    $("stueck-name").textContent = p.name;
    $("stueck-name").style.color = p.farbe;
    $("stueck-satz").textContent = p.satz;
    $("stueck-text").textContent = val(s.t);
    var n = pieces().length;
    $("stueck-zahl").textContent = n === G.STUECKE.length ? "Dein Herz ist voll! Charming Churro probt im Theater." : n + " von " + G.STUECKE.length + " Herzstücken";
    zeige("stueck"); klang("stueck"); showSide(); speichern();
    $("stueck-weiter").focus({ preventScroll: true });
  }
  function zeigeBuch() {
    var wrap = $("buch-liste"); wrap.innerHTML = "";
    Object.keys(G.BILDER).forEach(function (id) {
      var li = document.createElement("div"); li.className = "sh__eintrag";
      var c = document.createElement("canvas"); c.width = 120; c.height = 120; li.appendChild(c);
      var img = KOPF[id], k = c.getContext("2d");
      if (ready(img)) { var cw = img.naturalWidth / 4, sc = Math.min(120 / cw, 120 / img.naturalHeight); k.drawImage(img, 0, 0, Math.floor(cw), img.naturalHeight, (120 - cw * sc) / 2, 120 - img.naturalHeight * sc, cw * sc, img.naturalHeight * sc); }
      else { k.fillStyle = FARBE[id]; k.beginPath(); k.arc(60, 60, 44, 0, Math.PI * 2); k.fill(); }
      var d = document.createElement("div"), h = document.createElement("h3"); h.textContent = G.NAMEN[id]; d.appendChild(h);
      var list = S.notizen[id] || [];
      if (!list.length) { var p0 = document.createElement("p"); p0.className = "sh__leer"; p0.textContent = "Noch zu entdecken …"; d.appendChild(p0); }
      list.forEach(function (n) {
        var p = document.createElement("p"), b = document.createElement("strong"); b.textContent = n[0] + ": ";
        p.appendChild(b); p.appendChild(document.createTextNode("«" + n[1] + "»")); d.appendChild(p);
      });
      li.appendChild(d); wrap.appendChild(li);
    });
    var known = Object.keys(G.BILDER).filter(function (id) { return (S.notizen[id] || []).length; }).length;
    $("buch-zahl").textContent = known + " von " + Object.keys(G.BILDER).length + " Freunden entdeckt. Zwei Seiten sind noch leer: ??? und ???";
    zeige("buch");
    $("buch-zu").focus({ preventScroll: true });
  }
  /* The compliment: three parts, the middle ones depend on what was really discovered. */
  var komp = { a: 0, m: -1, s: 0 }, kompMitte = [];
  function zeigeKompliment() {
    wait = "fenster"; $("dialog").hidden = true;
    kompMitte = G.KOMPLIMENT.mitte.filter(function (m) { return !m.wenn || m.wenn(S.f, hat); });
    komp = { a: 0, m: 0, s: 0 };
    function fill(id, list, key, label) {
      var wrap = $(id); wrap.innerHTML = "";
      list.forEach(function (t, i) {
        var b = document.createElement("button"); b.type = "button"; b.className = "sh__teil"; b.textContent = label(t);
        b.setAttribute("data-teil", key); b.setAttribute("data-nr", String(i)); wrap.appendChild(b);
      });
    }
    fill("komp-a", G.KOMPLIMENT.anfang, "a", function (t) { return t; });
    fill("komp-m", kompMitte, "m", function (t) { return t.t; });
    fill("komp-s", G.KOMPLIMENT.schluss, "s", function (t) { return t; });
    kompZeigen(); zeige("kompliment");
  }
  function kompSatz() { return G.KOMPLIMENT.anfang[komp.a] + " " + kompMitte[komp.m].t + ". " + G.KOMPLIMENT.schluss[komp.s]; }
  function kompZeigen() {
    ["a", "m", "s"].forEach(function (key) {
      Array.prototype.forEach.call($("komp-" + key).children, function (b, i) { b.classList.toggle("ist-gewaehlt", i === komp[key]); b.setAttribute("aria-pressed", i === komp[key] ? "true" : "false"); });
    });
    $("komp-satz").textContent = "«" + kompSatz() + "»";
  }
  function kompFertig(sagen) {
    if (sagen) { S.f.komp_mitte = kompMitte[komp.m].id; S.f.komp_satz = kompSatz(); }
    else S.f.komp_mitte = null;
    zeige(null); weiter();
  }
  function zeigeEnde() {
    wait = "fenster"; $("dialog").hidden = true;
    $("ende-satz").textContent = "«" + (S.f.komp_satz || "") + "»";
    zeige("ende"); klang("stueck"); showSide(); speichern();
    $("ende-weiter").focus({ preventScroll: true });
  }

  /* ---------- beside the game ---------- */
  function showSide() {
    if (!S) return;
    $("ziel").textContent = G.ziel(S.f, hat);
    var have = pieces();
    var c = $("herz"), k = c.getContext("2d");
    k.clearRect(0, 0, c.width, c.height);
    drawHeart(k, c.width / 2, c.height / 2 + 4, c.height * 0.4, have, null, 0);
    Array.prototype.forEach.call(document.querySelectorAll("[data-stueck]"), function (li) { li.classList.toggle("ist-da", have.indexOf(li.getAttribute("data-stueck")) !== -1); });
    $("tasche").textContent = S.tasche.length ? S.tasche.map(function (t) { return G.SACHEN[t]; }).join(", ") : "leer";
  }

  /* ---------- sound: a quiet tune and soft signals ---------- */
  var ac = null, bus = null, ton = true, nextNote = 0, noteStep = 0;
  function wecken() {
    try {
      if (!ac) {
        var Ctor = window.AudioContext || window.webkitAudioContext;
        if (!Ctor) return;
        ac = new Ctor(); bus = ac.createGain(); bus.gain.value = ton ? 0.5 : 0; bus.connect(ac.destination);
      }
      if (ac.state !== "running" && ac.resume) ac.resume();
    } catch (err) { ac = null; }
  }
  function note(freq, at, len, type, vol) {
    if (!ac || !(freq > 0) || !isFinite(at) || !(len > 0)) return;
    var o = ac.createOscillator(), g = ac.createGain();
    o.type = type; o.frequency.value = freq;
    g.gain.setValueAtTime(0.0001, at); g.gain.exponentialRampToValueAtTime(vol, at + 0.03); g.gain.exponentialRampToValueAtTime(0.0001, at + len);
    o.connect(g); g.connect(bus); o.start(at); o.stop(at + len + 0.05);
  }
  var CHORDS = [[261.63, 329.63, 392, 523.25], [220, 261.63, 329.63, 440], [174.61, 220, 261.63, 349.23], [196, 246.94, 293.66, 392]];
  function musik() {
    if (!ac || ac.state !== "running" || !ton) return;
    if (nextNote < ac.currentTime - 1) nextNote = ac.currentTime + 0.1;
    while (nextNote < ac.currentTime + 0.2) {
      var ch = CHORDS[Math.floor(noteStep / 8) % 4], n = noteStep % 8;
      if (n === 0) note(ch[0] / 2, nextNote, 2.6, "sine", 0.09);
      note(ch[[0, 2, 1, 3, 2, 1, 3, 2][n]], nextNote, 0.9, "triangle", 0.035);
      nextNote += 0.42; noteStep++;
    }
  }
  function klang(kind) {
    try {
      if (!ac || ac.state !== "running" || !ton) return;
      var t = ac.currentTime + 0.01;
      if (kind === "zeile") note(660, t, 0.07, "sine", 0.05);
      else if (kind === "wahl") { note(523.25, t, 0.09, "triangle", 0.07); note(783.99, t + 0.07, 0.12, "triangle", 0.07); }
      else if (kind === "nimm") { note(783.99, t, 0.1, "triangle", 0.08); note(1046.5, t + 0.09, 0.16, "triangle", 0.08); }
      else if (kind === "stueck") [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach(function (f, i) { note(f, t + i * 0.12, 0.5, "triangle", 0.1); });
    } catch (err) {}
  }
  ["pointerdown", "touchend", "keydown"].forEach(function (name) { document.addEventListener(name, wecken, true); });

  /* =====================================================================
     Drawing a frame
     ===================================================================== */
  function drawPerson(t, now) {
    var h = t.sitz ? 112 : 122;
    shadow(t.x, t.y + 2, 30);
    var bob = Math.sin(now / 600 + t.x) * 1.5;
    var ok = t.sitz ? strip(SITZ[t.wer], 4, 0, t.x, t.y + 14, h) : strip(FIGUR[t.wer], 4, t.b, t.x, t.y + bob, h);
    if (!ok) blob(t.wer, t.x, t.y, h);
  }
  function drawSweetheart(now) {
    var name = talking ? (pose || linePose || "hoert-zu") : pose ? pose : moving ? "geht-" + dir : "steht";
    var img = POSEN[name], h = name === "sitzt" ? 104 : 102, x = S.x, y = S.y;
    var bob = moving && !talking ? Math.abs(Math.sin(now / 95)) * 5 : 0, tilt = moving && !talking ? Math.sin(now / 95) * 0.05 : 0;
    shadow(x, y + 2, 26);
    if (!ready(img)) { blob("sh", x, y - bob, h); return; }
    var w = h * img.naturalWidth / img.naturalHeight;
    ctx.save(); ctx.translate(x, y - bob + (name === "sitzt" ? 10 : 0)); ctx.rotate(tilt);
    if (name === "geht-seite" && flip) ctx.scale(-1, 1);
    ctx.drawImage(img, -w / 2, -h, w, h); ctx.restore();
  }
  function mark(x, y, now) {
    var b = Math.sin(now / 240) * 4;
    ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(x, y + b, 15, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#F2B632"; ctx.beginPath(); ctx.arc(x, y + b, 12, 0, Math.PI * 2); ctx.fill();
    text("!", x, y + b + 1, 18, INK, true);
  }
  var cam = { x: 0, y: 0 };
  function render(now) {
    var o = ORTE[S.ort], f = S.f, list = hier(), near = !talking && !fenster ? nearest(list) : null;
    var tx = Math.max(0, Math.min(o.w - W, S.x - W / 2)), ty = Math.max(0, Math.min(o.h - H + (talking ? 180 : 0), S.y - (talking ? 250 : H / 2)));   // while talking the view moves up, so the box hides nobody
    if (wasAt !== S.ort) { cam.x = tx; cam.y = ty; wasAt = S.ort; }
    cam.x += (tx - cam.x) * 0.15; cam.y += (ty - cam.y) * 0.15;
    ctx.setTransform(SCALE, 0, 0, SCALE, 0, 0);
    ctx.fillStyle = S.ort === "stadt" ? "#C9CC9C" : "#3A2430"; ctx.fillRect(0, 0, W, H);
    ctx.save(); ctx.translate(-Math.round(cam.x), -Math.round(cam.y));
    o.boden(now, f);
    var draws = o.props(now, f).slice();
    list.forEach(function (t) { if (t.wer) draws.push({ y: t.y, draw: function () { drawPerson(t, now); } }); });
    draws.push({ y: S.y, draw: function () { drawSweetheart(now); } });
    draws.sort(function (a, b) { return a.y - b.y; });
    draws.forEach(function (d) { d.draw(); });
    // marks for things that are new, and for doors with something new behind them
    if (!talking) {
      list.forEach(function (t) { if (t.neu && t.neu(f, hat)) mark(t.x, t.y - (t.wer ? 140 : 96), now); });
      if (S.ort === "stadt") TUEREN.forEach(function (t) { if (doorMark(t.ort)) mark(t.x, t.y - 96, now); });
    }
    // what E would do here
    if (near) {
      var label = "E – " + (near.wer ? "mit " + G.NAMEN[near.wer] + " reden" : near.name);
      ctx.font = "700 15px Andika, Verdana, sans-serif";
      var lw = ctx.measureText(label).width + 22, lx = Math.max(cam.x + lw / 2 + 6, Math.min(cam.x + W - lw / 2 - 6, near.x)), ly = near.y - (near.wer ? 158 : 64);
      if (ly < cam.y + 22) ly = near.y + 30;
      box(lx - lw / 2, ly - 15, lw, 30, 12, "#FFF6E1", 3); text(label, lx, ly + 1, 15, INK);
    }
    if (S.ort === "stadt" && !talking) {                 // a hint at the doors
      TUEREN.forEach(function (t) { if (Math.abs(S.x - t.x) < 60 && Math.abs(S.y - t.y - 30) < 40) { box(t.x - 74, t.y + 60, 148, 26, 10, "rgba(58,29,18,0.85)", 0); text("↑ hineingehen", t.x, t.y + 74, 14, "#FFF6E1"); } });
    }
    ctx.restore();
    if (o.name) { box(14, 12, 178, 32, 12, "rgba(58,29,18,0.85)", 0); text(o.name, 103, 29, 16, "#FFF6E1", true); }
    if (now < hinweisBis) {
      ctx.font = "700 15px Andika, Verdana, sans-serif";
      var hw = ctx.measureText(hinweisText).width + 30;
      ctx.globalAlpha = Math.min(1, (hinweisBis - now) / 400);
      box(W - hw - 12, 12, hw, 32, 12, "#F2B632", 3); text(hinweisText, W - hw / 2 - 12, 29, 15, INK);
      ctx.globalAlpha = 1;
    }
  }

  function tick() {
    window.requestAnimationFrame(tick);
    var now = performance.now(), dt = Math.min(0.05, (now - lastTime) / 1000 || 0);
    lastTime = now;
    try { musik(); } catch (err) {}
    if (!S) return;
    if (!talking && !fenster) {
      step(dt * (AUTO ? 1 : 1));
      if (!talking) { var auto = G.wache(S.ort, S.f, S.x, S.y); if (auto) sprich(auto); }
    } else moving = false;
    if (AUTO) { try { bot(now); } catch (err) { if (window.console) window.console.error(err); } }
    render(now);
    if (fenster === "stueck") {
      var c = $("stueck-herz"), k = c.getContext("2d");
      k.clearRect(0, 0, c.width, c.height);
      drawHeart(k, c.width / 2, c.height / 2 + 6, c.height * 0.4, pieces(), stueckNeu, now);
    }
  }

  /* =====================================================================
     Controls
     ===================================================================== */
  function benutze(t) {
    if (!t || talking || fenster) return;
    var name = t.rede(S.f, hat);
    if (name) sprich(name);
  }
  var KEYS = { ArrowLeft: "left", ArrowRight: "right", ArrowUp: "up", ArrowDown: "down", a: "left", d: "right", w: "up", s: "down" };
  function isSpace(e) { return e.key === " " || e.key === "Spacebar" || e.code === "Space"; }

  document.addEventListener("keydown", function (e) {
    if (!S || e.metaKey || e.ctrlKey || e.altKey) return;
    var k = String(e.key), low = k.toLowerCase(), onButton = e.target.closest && e.target.closest("button, a");
    if (fenster) {
      if (k === "Escape" && (fenster === "buch" || fenster === "menu")) { e.preventDefault(); zeige(null); }
      else if ((low === "j") && fenster === "buch") { e.preventDefault(); zeige(null); }
      else if ((isSpace(e) || k === "Enter") && !onButton) {
        e.preventDefault();
        if (e.repeat) return;
        if (fenster === "stueck") $("stueck-weiter").click();
        else if (fenster === "buch") zeige(null);
      }
      return;
    }
    if (talking) {
      if (isSpace(e) || k === "Enter" || low === "e") {
        e.preventDefault();
        if (!e.repeat) vor();
      } else if (wait === "wahl" && (k === "ArrowDown" || k === "ArrowUp" || low === "s" || low === "w")) {
        e.preventDefault(); wahlIndex = (wahlIndex + (k === "ArrowDown" || low === "s" ? 1 : optionen.length - 1)) % optionen.length; markiere();
      } else if (wait === "wahl" && /^[1-9]$/.test(k)) { e.preventDefault(); if (!e.repeat) waehle(Number(k) - 1); }
      else if (KEYS[k] || KEYS[low]) e.preventDefault();
      return;
    }
    var name = KEYS[k] || KEYS[low];
    if (name) { e.preventDefault(); held[name] = true; return; }
    if (isSpace(e) || low === "e" || (k === "Enter" && !onButton)) { e.preventDefault(); if (!e.repeat) benutze(nearest(hier())); return; }
    if (low === "j") { e.preventDefault(); zeigeBuch(); }
    else if (k === "Escape" || low === "p") { e.preventDefault(); zeige("menu"); }
  });
  document.addEventListener("keyup", function (e) {
    var name = KEYS[e.key] || KEYS[String(e.key).toLowerCase()];
    if (name) held[name] = false;
    if (isSpace(e) && (talking || !fenster)) e.preventDefault();
  });
  window.addEventListener("blur", function () { held = {}; });

  /* Tap or click: on somebody = go there and talk, on the floor = walk there. */
  canvas.addEventListener("pointerdown", function (e) {
    e.preventDefault();
    if (!S || fenster) return;
    if (talking) { if (wait === "zeile") vor(); return; }
    var r = canvas.getBoundingClientRect();
    var x = (e.clientX - r.left) / r.width * W + cam.x, y = (e.clientY - r.top) / r.height * H + cam.y;
    var hit = null, best = 70;
    hier().forEach(function (t) {
      var d = Math.hypot(t.x - x, (t.y - (t.wer ? 60 : 20)) - y);
      if (d < best) { best = d; hit = t; }
    });
    if (hit) {
      var id = hit.id;
      // stand beside a person (not on their feet), in front of a thing
      ziel = { x: hit.x + (hit.wer ? (S.x < hit.x ? -62 : 62) : 0), y: Math.max(hit.y + (hit.wer ? 8 : 26), S.ort === "stadt" ? 0 : S.ort === "theater" ? 312 : 262), nah: true, then: function () {
        var t = hier().filter(function (q) { return q.id === id; })[0];
        if (t && Math.hypot(t.x - S.x, t.y - S.y) < 130) benutze(t);
      } };
      return;
    }
    var door = null;
    if (S.ort === "stadt") TUEREN.forEach(function (t) { if (Math.abs(x - t.x) < 44 && y > t.y - 80 && y < t.y + 20) door = t; });
    ziel = door ? { x: door.x, y: door.y + 2 } : { x: x, y: y };
  });

  document.addEventListener("click", function (e) {
    var t = e.target, b = t.closest ? t.closest("button") : null;
    if (!b) return;
    if (b.hasAttribute("data-wahl")) { wahlIndex = Number(b.getAttribute("data-wahl")); waehle(wahlIndex); canvas.focus({ preventScroll: true }); return; }
    if (b.hasAttribute("data-teil")) { komp[b.getAttribute("data-teil")] = Number(b.getAttribute("data-nr")); kompZeigen(); return; }
    var id = b.id;
    if (id === "neu-spiel" || id === "menu-neu") {
      if (id === "menu-neu" && !b.classList.contains("ist-sicher")) { b.classList.add("ist-sicher"); b.textContent = "Wirklich neu beginnen? Nochmals drücken"; return; }
      beginne(neu(), true);
    } else if (id === "weiter-spiel") { var old = laden(); beginne(old || neu(), !old); }
    else if (id === "stueck-weiter") { stueckNeu = null; zeige(null); weiter(); }
    else if (id === "buch-knopf") { if (!talking && !fenster) zeigeBuch(); }
    else if (id === "buch-zu" || id === "menu-zu") zeige(null);
    else if (id === "menu-knopf") { if (!talking && !fenster) { $("menu-neu").classList.remove("ist-sicher"); $("menu-neu").textContent = "Neu beginnen"; zeige("menu"); } }
    else if (id === "ton") { ton = !ton; b.textContent = ton ? "Ton: an" : "Ton: aus"; b.setAttribute("aria-pressed", ton ? "true" : "false"); try { if (bus) bus.gain.setTargetAtTime(ton ? 0.5 : 0, ac.currentTime, 0.05); } catch (err) {} }
    else if (id === "komp-sagen") kompFertig(true);
    else if (id === "komp-zurueck") kompFertig(false);
    else if (id === "ende-weiter") { zeige(null); weiter(); }
    else if (id === "weiter") vor();
    if (!fenster) canvas.focus({ preventScroll: true });
  });
  $("dialog").addEventListener("pointerdown", function (e) { if (wait === "zeile" && !(e.target.closest && e.target.closest("button"))) { e.preventDefault(); vor(); } });

  /* On-screen arrows for touch. */
  Array.prototype.forEach.call(document.querySelectorAll("[data-gehen]"), function (b) {
    var side = b.getAttribute("data-gehen");
    function on(e) { e.preventDefault(); if (!talking && !fenster) held[side] = true; }
    function off() { held[side] = false; }
    b.addEventListener("pointerdown", on); b.addEventListener("pointerup", off); b.addEventListener("pointerleave", off); b.addEventListener("pointercancel", off);
  });
  $("tun").addEventListener("click", function () { if (talking) vor(); else benutze(nearest(hier())); canvas.focus({ preventScroll: true }); });

  /* ---------- starting ---------- */
  function beginne(state, fresh) {
    S = state; stack = []; talking = false; wait = null; pose = null; wasAt = null;
    zeige(null); $("dialog").hidden = true;
    $("spielfeld").hidden = false;
    if (fresh) {
      var ort = query("ort");
      if (ORTE[ort] && ort !== "stadt") { S.f.prolog = true; S.ort = ort; S.x = 400; S.y = 556; }
      if (query("voll") === "1") { S.f.prolog = true; G.STUECKE.forEach(function (p) { S.f["s_" + p.id] = true; }); S.f.m_weg = "zusammen"; S.f.m_geputzt = true; S.f.c_fertig = true; S.f.w_fertig = true; S.f.k_fertig = true; S.f.a_fertig = true; S.f.a_gesehen = true; S.f.m_begonnen = true; S.f.c_begonnen = true; }
    }
    showSide(); speichern();
    canvas.focus({ preventScroll: true });
    if (fresh && S.ort !== "stadt") { var auto = G.betreten(S.ort, S.f, hat); if (auto) sprich(auto); }
  }

  /* ---------- ?auto=…: the story plays by itself (for testing) ---------- */
  var botAt = 0, botWait = 0, botWords = [], botDone = false, botLog = [];
  function bot(now) {
    if (botDone || now < botWait) return;
    if (HALT && fenster === HALT) { botDone = true; return; }
    botWait = now + 420 / TEMPO;
    if (fenster === "start") { beginne(neu(), true); return; }
    if (fenster === "stueck") { botLog.push("Stück: " + stueckNeu); $("stueck-weiter").click(); return; }
    if (fenster === "kompliment") {
      var want = AUTO === "2" && !S.f.f_schleife ? "schleife" : null, pick = 0;
      kompMitte.forEach(function (m, i) { if (m.id === want) pick = i; });
      komp.m = pick; komp.a = AUTO === "2" ? 2 : 0; komp.s = AUTO === "2" ? 1 : 0; kompZeigen(); $("komp-sagen").click(); return;
    }
    if (fenster === "ende") { botLog.push("Ende: " + S.f.komp_satz); $("ende-weiter").click(); return; }
    if (fenster) { zeige(null); return; }
    if (talking) {
      if (wait === "zeile") { vor(); return; }
      if (wait === "wahl") {
        var chosen = -1;
        for (var w = 0; w < botWords.length && chosen < 0; w++) {
          for (var i = 0; i < optionen.length; i++) if (String(val(optionen[i].t)).indexOf(botWords[w]) !== -1) { chosen = i; botWords.splice(w, 1); break; }
        }
        if (chosen < 0) chosen = optionen.length - 1;
        botLog.push("  > " + val(optionen[chosen].t));
        waehle(chosen);
      }
      return;
    }
    var plan = G.AUTO[AUTO];
    if (botAt >= plan.length) {
      botDone = true;
      if (HALT === "buch") { zeigeBuch(); return; }
      document.title = "AUTO fertig";
      var out = document.createElement("pre"); out.id = "auto-bericht";
      out.textContent = "AUTO " + AUTO + " fertig. Herz: " + pieces().join(", ") + " | Ende: " + (S.f.ende ? "ja" : "nein") + " | Tasche: " + S.tasche.join(",") +
        " | Buch: " + Object.keys(S.notizen).map(function (k) { return k + ":" + S.notizen[k].length; }).join(" ") + "\n" + botLog.join("\n");
      document.body.appendChild(out);
      return;
    }
    var st = plan[botAt++];
    botWords = (st[2] || []).slice();
    if (S.ort !== st[0]) {
      if (st[0] === "stadt") wechsel("stadt", 700, 650, true); else wechsel(st[0], 400, 556);
      if (talking) { botAt--; return; }                 // something started by itself: finish it first, then do this step
    }
    if (!st[1]) return;
    var t = hier().filter(function (q) { return q.id === st[1]; })[0];
    botLog.push(st[0] + " / " + st[1] + (t ? "" : " (nicht da)"));
    if (!t) return;
    S.x = t.x - 30; S.y = Math.max(t.y + 30, S.ort === "stadt" ? 0 : S.ort === "theater" ? 312 : 266);
    benutze(t);
  }

  /* ---------- go ---------- */
  $("weiter-spiel").hidden = !laden();
  zeige("start");
  if (query("ort") || query("voll") || AUTO) beginne(neu(), true);
  window.requestAnimationFrame(tick);
})();
