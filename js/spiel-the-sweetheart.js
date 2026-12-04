/* =====================================================================
   DARLINGS – «Sweetheart – Ein Herz voller Mut»

   A story adventure in ten chapters around the big DARLINGS festival.
   Sweetheart walks through the town, talks to his friends, looks at
   things and decides. Nothing is scored and nothing is timed: what he
   does changes what the others say and do, sometimes chapters later.

   This file is the game itself: the town and the rooms, walking, the
   dialogue box, the heart, the Inspirationsbuch, saving. The story is in
   spiel-the-sweetheart-geschichte.js (the frame) and the three
   spiel-the-sweetheart-kapitel-*.js files (the chapters).

   Controls: arrow keys and the space bar, or tapping. Nothing else.

   For trying things out:
     ?kapitel=0..9   start at that chapter (earlier choices are filled in)
     ?ort=…          start in that place (museum, cafe, atelier, theater,
                     festplatz, bibliothek, werkstatt, zimmer)
     ?auto=1|2|3     the story plays by itself on three different paths
     ?tempo=1..10    speeds that up
     ?halt=name      stops the automatic run when that window opens
                     (kapitel, stueck, kompliment, ende, buch, menu, spieltipp)
     ?haltk=N        stops the automatic run when chapter N begins
     ?fest=glanz|wir|frei|klein   forces one of the four festivals
     ?weiter=1       carries on from the saved story without the start screen
     ?tasten=1       shows the touch buttons on a computer
   ===================================================================== */
(function () {
  "use strict";

  var G = window.SWEETHEART_GESCHICHTE;
  if (!G) return;
  var T = window.DarlingsTasten || { touch: false, zeige: function () {}, aus: function () {}, voll: function () {} };

  function $(id) { return document.getElementById(id); }
  function query(name) { var m = new RegExp("[?&]" + name + "=([^&]*)").exec(window.location.search); return m ? decodeURIComponent(m[1]) : ""; }

  var W = 800, H = 600;
  var canvas = $("wand"), ctx = canvas.getContext("2d"), stage = $("buehne");
  var SCALE = canvas.width / W;
  var INK = "#3A1D12";
  var MINI = !!G.MINI;                 // ?mini=1: the short adventure of the cookie card (prologue and chapter 1)
  var KEY = MINI ? "darlings-mini-sweetheart-v1" : "darlings-sweetheart-2", OLDKEY = "darlings-sweetheart-1";
  var AUTO = G.AUTO[query("auto")] ? query("auto") : "";
  var HALT = query("halt"), HALTK = query("haltk") === "" ? -1 : Number(query("haltk"));
  var TEMPO = Math.max(1, Math.min(10, Number(query("tempo")) || (AUTO ? 6 : 1)));
  var M = 1.1;                         // the painted town map is drawn this much larger than the picture
  var KLEIN = 0.74;                    // and figures in the town are drawn this much smaller than in a room

  /* ---------- pictures ---------- */
  function picture(src) { var p = new Image(); p.src = src; return p; }
  function ready(img) { return !!img && img.complete && img.naturalWidth > 0; }
  var POSEN = {};
  ["geht-vorn", "geht-seite", "geht-hinten", "geht-vorn-2", "geht-seite-2", "geht-hinten-2", "steht", "hoert-zu", "denkt", "spricht", "besorgt",
   "verwirrt", "traegt", "entschuldigt", "erroetet", "herz", "jubelt", "mutig"].forEach(function (n) { POSEN[n] = picture("../images/spiel/sh/" + n + ".webp"); });
  var KOPF = {}, FIGUR = {}, SITZ = {};
  Object.keys(G.BILDER).forEach(function (id) {
    KOPF[id] = picture("../images/spiel/sh/" + G.BILDER[id] + "-kopf.webp");
    FIGUR[id] = picture("../images/spiel/sh/" + G.BILDER[id] + "-figur.webp");
    SITZ[id] = picture("../images/spiel/gs/gast-" + G.BILDER[id] + ".webp");
  });
  var MALEREI = {
    stadt: picture("../images/spiel/sh/stadt.webp"), festplatz: picture("../images/spiel/sh/ort-promenade.webp"),
    zimmer: picture("../images/spiel/sh/ort-zimmer.webp"), theater: picture("../images/spiel/sh/ort-theater.webp"),
    cafe: picture("../images/spiel/sh/ort-terrasse.webp")
  };
  /* Single pictures of the friends for special moments (t.bild). */
  var EXTRA = {};
  ["churro-erschoepft", "churro-heiser", "biscoff-mikro", "biscoff-mikro-tasse", "choc-noir-sitzt"].forEach(function (n) { EXTRA[n] = picture("../images/spiel/sh/" + n + ".webp"); });
  var THEKE = picture("../images/spiel/gs/theke.webp"), TANZ = picture("../images/spiel/sh/churro-tanzt.webp");
  function again() { if (lastPortrait && talking) portrait(lastPortrait[0], lastPortrait[1], lastPortrait[2]); }
  Object.keys(KOPF).forEach(function (id) { KOPF[id].addEventListener("load", again); });
  Object.keys(POSEN).forEach(function (n) { POSEN[n].addEventListener("load", again); });
  var DEKO = {};
  function deko(name, src) { if (!DEKO[name]) DEKO[name] = picture(src); return DEKO[name]; }
  var FARBE = { cc: "#F2B632", cn: "#5A3A2E", bb: "#D9903A", dv: "#8FA24B", gs: "#E3A94E", sh: "#F28A3C" };

  /* ---------- what is remembered ---------- */
  var S = null;                       // the saved state
  function neu() { return { v: 2, k: 0, f: {}, tasche: [], notizen: {}, ort: "stadt", x: 640 * M, y: 1130 * M }; }
  function hat(item) { return S.tasche.indexOf(item) !== -1; }
  var miniFertig = false;              // the mini game is over: nothing more is saved
  function speichern() {
    if (AUTO || miniFertig) return;
    try { window.localStorage.setItem(KEY, JSON.stringify(S)); } catch (err) {}
  }
  function laden() {
    try {
      var raw = window.localStorage.getItem(KEY), o = raw ? JSON.parse(raw) : null;
      if (o && o.v === 2 && o.f && o.tasche && typeof o.x === "number" && ORTE[o.ort] && G.KAPITEL[o.k]) return o;
    } catch (err) {}
    return null;
  }
  function altesSpiel() { if (MINI) return false; try { return !!window.localStorage.getItem(OLDKEY); } catch (err) { return false; } }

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
  }

  /* The heart with its eight pieces. have = list of ids, glow = id that was just won. */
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
    var n = G.STUECKE.length, cols = n / 2, sw = size * 1.9 / cols, x0 = cx - size * 0.95, mid = cy - size * 0.02;
    for (var i = 0; i < n; i++) {
      var p = G.STUECKE[i], col = i % cols, row = Math.floor(i / cols);
      if (have.indexOf(p.id) === -1) continue;
      c.fillStyle = p.farbe;
      c.globalAlpha = glow === p.id ? 0.7 + 0.3 * Math.sin((now || 0) / 160) : 1;
      c.fillRect(x0 + col * sw - (col === 0 ? size : 0), row ? mid : cy - size * 1.2, sw + 1 + (col === 0 || col === cols - 1 ? size : 0), size * 1.25);
      c.globalAlpha = 1;
    }
    c.strokeStyle = "rgba(58,29,18,0.35)"; c.lineWidth = Math.max(1.5, size * 0.03);
    for (i = 1; i < cols; i++) { c.beginPath(); c.moveTo(x0 + i * sw, cy - size * 1.1); c.lineTo(x0 + i * sw, cy + size * 1.1); c.stroke(); }
    c.beginPath(); c.moveTo(cx - size * 1.4, mid); c.lineTo(cx + size * 1.4, mid); c.stroke();
    c.fillStyle = "rgba(255,255,255,0.3)"; c.beginPath(); c.ellipse(cx - size * 0.45, cy - size * 0.45, size * 0.22, size * 0.12, -0.6, 0, Math.PI * 2); c.fill();
    c.restore();
    path(); c.strokeStyle = INK; c.lineWidth = Math.max(3, size * 0.09); c.lineJoin = "round"; c.stroke();
  }
  function pieces() { return G.STUECKE.filter(function (p) { return S.f["s_" + p.id]; }).map(function (p) { return p.id; }); }

  /* =====================================================================
     The places. The town is the painted map (world = picture × M). Rooms
     are 800 × 600: four are paintings, four are drawn here.
     mauern = where nobody can walk (x, y, w, h); tuer = where the place is
     entered on the town map (picture coordinates); aus = the gap in the
     bottom edge through which one leaves; gross = how tall figures are at
     the back and at the front of a painted scene [y, factor, y, factor].
     ===================================================================== */
  function raum(aus, top, extra) {
    return [[0, 0, 800, top], [-40, 0, 62, 640], [778, 0, 62, 640], [0, 592, aus[0], 60], [aus[1], 592, 800 - aus[1], 60]].concat(extra || []);
  }
  var ORTE = {
    stadt: { w: 1254 * M, h: 1254 * M, name: "" },
    museum: { name: "Kunstmuseum", aus: [346, 454], mauern: raum([346, 454], 244, [[674, 300, 40, 44]]), tuer: [452, 400] },
    cafe: { name: "DARLINGS Café", bild: "cafe", aus: [226, 334], gross: [450, 1.12, 590, 1.32],
            mauern: raum([226, 334], 446, [[352, 400, 450, 200], [60, 380, 200, 78], [0, 500, 74, 100]]), tuer: [965, 408] },
    atelier: { name: "Atelier", aus: [346, 454], mauern: raum([346, 454], 244, [[84, 330, 70, 30]]), tuer: [405, 706] },
    theater: { name: "Theater", bild: "theater", aus: [346, 454], gross: [430, 1.0, 590, 1.28],
               mauern: raum([346, 454], 428, [[0, 420, 182, 140], [690, 400, 110, 84]]), tuer: [935, 710] },
    festplatz: { name: "Festplatz", bild: "festplatz", aus: [346, 454], gross: [345, 0.84, 590, 1.24], taste: true,
                 mauern: raum([346, 454], 338, [[0, 300, 240, 320], [200, 352, 78, 74], [528, 330, 272, 148]]), tuer: [628, 928] },
    bibliothek: { name: "Bibliothek", aus: [346, 454], mauern: raum([346, 454], 250, [[560, 318, 160, 50]]), tuer: [272, 1158] },
    werkstatt: { name: "Werkstatt", aus: [346, 454], mauern: raum([346, 454], 250, [[110, 250, 300, 66]]), tuer: [990, 1158] },
    zimmer: { name: "Sweethearts Zimmer", bild: "zimmer", aus: [196, 324], gross: [462, 1.4, 590, 1.6],
              mauern: raum([196, 324], 458, [[414, 440, 390, 160], [0, 440, 56, 110]]), tuer: [640, 1236], unten: true }
  };
  ["museum", "cafe", "atelier", "theater", "festplatz", "bibliothek", "werkstatt", "zimmer"].forEach(function (n) { ORTE[n].w = 800; ORTE[n].h = 600; });
  var TUEREN = Object.keys(ORTE).filter(function (n) { return ORTE[n].tuer; }).map(function (n) {
    return { ort: n, x: ORTE[n].tuer[0] * M, y: ORTE[n].tuer[1] * M, name: ORTE[n].name, unten: ORTE[n].unten, taste: ORTE[n].taste };
  });
  /* Where nobody can walk on the town map (picture coordinates). */
  var STADTMAUERN = [
    [0, 0, 1254, 372], [268, 0, 374, 392], [755, 0, 400, 398], [698, 330, 128, 86], [1140, 0, 114, 384],
    [252, 500, 336, 192], [330, 440, 190, 62], [718, 455, 438, 242], [640, 470, 84, 110], [1140, 440, 114, 300],
    [498, 772, 266, 122], [190, 745, 214, 108], [930, 752, 325, 100],
    [15, 940, 478, 210], [140, 868, 250, 74], [470, 1000, 66, 140], [772, 944, 440, 206], [880, 878, 220, 68], [742, 1085, 56, 66], [1150, 1090, 80, 66], [714, 992, 60, 96],
    [0, 1150, 40, 104], [1215, 880, 40, 374], [0, 372, 268, 28]
  ].map(function (r) { return [r[0] * M, r[1] * M, r[2] * M, r[3] * M]; });
  ORTE.stadt.mauern = STADTMAUERN;

  function tiefe(ort, y) {                        // how tall a figure is drawn at this depth of a painted scene
    var g = ORTE[ort].gross;
    if (!g) return 1;
    var t = Math.max(0, Math.min(1, (y - g[0]) / (g[2] - g[0])));
    return g[1] + (g[3] - g[1]) * t;
  }

  /* ----- the town: the painted map and what the festival adds to it ----- */
  function drawTown(now, f) {
    var img = MALEREI.stadt, o = ORTE.stadt;
    if (ready(img)) ctx.drawImage(img, 0, 0, o.w, o.h);
    else { ctx.fillStyle = "#E6CDAA"; ctx.fillRect(0, 0, o.w, o.h); }
    if (f.b_wimpel) {                               // bunting between the lamps around the fountain
      wimpel(250 * M, 700 * M, 520 * M, 742 * M, f.b_wimpel === "schief" ? 30 : 16, 9, now);
      wimpel(740 * M, 742 * M, 1010 * M, 706 * M, 16, 9, now);
    }
  }
  function wimpel(x0, y0, x1, y1, sag, n, now) {
    var cols = ["#E5483B", "#F2B632", "#5AA0C8", "#8FB84E", "#F59AB5"];
    ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo((x0 + x1) / 2, (y0 + y1) / 2 + sag * 2, x1, y1); ctx.stroke();
    for (var i = 1; i < n; i++) {
      var t = i / n, x = (1 - t) * (1 - t) * x0 + 2 * t * (1 - t) * (x0 + x1) / 2 + t * t * x1, y = (1 - t) * (1 - t) * y0 + 2 * t * (1 - t) * ((y0 + y1) / 2 + sag * 2) + t * t * y1;
      var sw = Math.sin(now / 500 + i) * 2;
      ctx.fillStyle = cols[i % cols.length]; ctx.strokeStyle = INK; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(x - 8, y); ctx.lineTo(x + 8, y); ctx.lineTo(x + sw, y + 18); ctx.closePath(); ctx.fill(); ctx.stroke();
    }
  }
  function townProps() { return []; }

  /* ----- rooms drawn here ----- */
  function exitSign(o) {
    var mid = (o.aus[0] + o.aus[1]) / 2;
    box(mid - 54, 574, 108, 30, 6, "#C8392D", 3); text("AUSGANG ▾", mid, 590, 13, "#FFF6E1");
  }
  function roomFloor(top, a, b, o) {
    var g = ctx.createLinearGradient(0, top, 0, H); g.addColorStop(0, a); g.addColorStop(1, b);
    ctx.fillStyle = g; ctx.fillRect(0, top, W, H - top);
    ctx.strokeStyle = "rgba(58,29,18,0.16)"; ctx.lineWidth = 2;
    for (var y = top + 30; y < H; y += 40) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
    ctx.fillStyle = INK; ctx.fillRect(0, top - 8, W, 8);
    exitSign(o);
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
    [180, 400, 620].forEach(function (x, i) { box(x - 56, 196, 112, 22, 5, "#FFF6E1", 2); text(["Sternennacht", "Mona Lisa", "Die grosse Welle"][i], x, 207, 11.5, INK); });
    roomFloor(240, "#A8743F", "#C99257", ORTE.museum);
  }
  function museumProps(now, f) {
    var list = [{ y: 346, draw: function () {
      shadow(694, 346, 34);
      box(672, 96, 44, 250, 6, "#E6DAC6", 3); box(662, 84, 64, 18, 5, "#EFE7D6", 3); box(662, 336, 64, 14, 5, "#EFE7D6", 3);
    } }, { y: 300, draw: function () {                                     // Choc Noir's desk with his lists
      shadow(150, 302, 60);
      box(90, 262, 120, 14, 4, "#8A5A3A", 3); ctx.fillStyle = INK; ctx.fillRect(98, 276, 7, 26); ctx.fillRect(195, 276, 7, 26);
      box(108, 246, 34, 18, 2, "#FFFDF6", 2); box(150, 240, 30, 24, 2, "#2B2B33", 2);
      ctx.fillStyle = "#F2B632"; ctx.beginPath(); ctx.arc(196, 250, 8, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
    } }];
    if (G.zeig("pinsel", S.k, f, hat)) list.push({ y: 372, draw: function () {
      ctx.save(); ctx.translate(742, 366); ctx.rotate(-0.6);
      box(-18, -3, 30, 6, 3, "#B9824E", 2); ctx.fillStyle = "#F59AB5"; ctx.strokeStyle = INK; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(18, 0, 8, 4, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.restore();
    } });
    return list;
  }
  var painting = null;                                                    // a wild picture by Dough Vinci, made once
  function makePainting(wd, hg, faces) {
    var c = document.createElement("canvas"); c.width = wd; c.height = hg;
    var p = c.getContext("2d"), i, cols = ["#F28A1E", "#8A4BC9", "#3FA64B", "#F59AB5", "#F7C52B", "#2F6FDE", "#E53B2E"];
    p.fillStyle = "#FBE9C8"; p.fillRect(0, 0, wd, hg);
    for (i = 0; i < 26; i++) {
      p.fillStyle = cols[i % (i < 12 ? 4 : cols.length)]; p.globalAlpha = 0.85;
      p.beginPath(); p.ellipse(rnd(i) * (i < 12 ? wd * 0.37 : wd), rnd(i + 9) * hg, wd * 0.05 + rnd(i + 3) * wd * 0.08, hg * 0.06 + rnd(i + 5) * hg * 0.11, rnd(i) * 3, 0, Math.PI * 2); p.fill();
    }
    p.globalAlpha = 1; p.lineCap = "round";
    for (i = 0; i < 5; i++) {
      p.strokeStyle = ["#2F6FDE", "#FFFFFF", "#8CC4F2", "#1D4FA8", "#FFFFFF"][i]; p.lineWidth = (12 - i * 2) * wd / 600; p.beginPath();
      for (var a = 0; a < 15; a += 0.2) { var r = (8 + a * (6.5 + i * 0.5)) * wd / 600; p.lineTo(wd / 2 + Math.cos(a + i) * r, hg * 0.48 + Math.sin(a + i) * r * 0.72); }
      p.stroke();
    }
    if (faces) ["#E3A94E", "#F28A3C", "#F2B632", "#5A3A2E", "#D9903A", "#8FA24B"].forEach(function (col, n) {
      var s = wd / 600, x = wd * 0.8 + (n % 3) * 34 * s, y = hg * 0.8 + Math.floor(n / 3) * 32 * s;
      p.fillStyle = col; p.strokeStyle = "#3A1D12"; p.lineWidth = 2.5 * s; p.beginPath(); p.arc(x, y, 12 * s, 0, Math.PI * 2); p.fill(); p.stroke();
      p.fillStyle = "#3A1D12"; p.beginPath(); p.arc(x - 4 * s, y - 2 * s, 1.6 * s, 0, Math.PI * 2); p.arc(x + 4 * s, y - 2 * s, 1.6 * s, 0, Math.PI * 2); p.fill();
    });
    return c;
  }
  function drawAtelier(now, f) {
    ctx.fillStyle = "#EADCC4"; ctx.fillRect(0, 0, W, 240);
    box(40, 50, 130, 130, 8, "#9CC3C9", 4); ctx.strokeStyle = INK; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(105, 50); ctx.lineTo(105, 180); ctx.moveTo(40, 115); ctx.lineTo(170, 115); ctx.stroke();
    if (!painting) painting = makePainting(600, 360, true);
    box(238, 24, 324, 204, 6, "#D9A22B", 4);
    ctx.drawImage(painting, 250, 36, 300, 180); ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.strokeRect(250, 36, 300, 180);
    box(620, 70, 140, 14, 4, "#B9824E", 3);
    ["#E53B2E", "#F7C52B", "#2F6FDE", "#3FA64B"].forEach(function (c, i) { box(630 + i * 32, 44, 24, 26, 4, c, 3); });
    roomFloor(240, "#C9A77C", "#DBBE95", ORTE.atelier);
    [["#F59AB5", 210, 420, 20], ["#3FA64B", 560, 500, 16], ["#F28A1E", 640, 430, 13], ["#8A4BC9", 300, 520, 12]].forEach(function (s) {
      ctx.fillStyle = s[0]; ctx.globalAlpha = 0.8; ctx.beginPath(); ctx.ellipse(s[1], s[2], s[3] * 1.5, s[3] * 0.6, 0, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = 1;
    });
  }
  function atelierProps() {
    return [{ y: 360, draw: function () {
      shadow(120, 362, 40);
      ctx.strokeStyle = "#8A5A3A"; ctx.lineWidth = 6; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(96, 360); ctx.lineTo(120, 236); ctx.lineTo(144, 360); ctx.stroke();
      box(84, 256, 72, 62, 3, "#FFFDF6", 3);
      ctx.fillStyle = "#F7C52B"; ctx.beginPath(); ctx.arc(120, 286, 14, 0, Math.PI * 2); ctx.fill();
    } }];
  }
  function drawBibliothek(now, f) {
    ctx.fillStyle = "#E9D7B4"; ctx.fillRect(0, 0, W, 250);
    var cols = ["#B9705A", "#86A47C", "#749CBE", "#DBA946", "#8C4A6B", "#C5604F", "#5E7E8C"];
    for (var s = 0; s < 3; s++) {                                         // three tall shelves
      var sx = 40 + s * 250;
      box(sx, 20, 220, 222, 6, "#8A5A3A", 4);
      for (var r = 0; r < 4; r++) {
        ctx.fillStyle = "#5E3A22"; ctx.fillRect(sx + 8, 30 + r * 52, 204, 44);
        for (var b = 0; b < 12; b++) {
          var bh = 30 + rnd(s * 50 + r * 13 + b) * 12, bw = 12 + rnd(s * 7 + r * 3 + b) * 5;
          ctx.fillStyle = cols[Math.floor(rnd(s * 31 + r * 17 + b * 5) * cols.length)];
          ctx.fillRect(sx + 12 + b * 16.6, 30 + r * 52 + 44 - bh, bw, bh);
        }
      }
    }
    roomFloor(250, "#B98A5A", "#D2A878", ORTE.bibliothek);
    box(250, 420, 300, 120, 60, "rgba(140,74,107,0.35)", 0);              // a carpet
  }
  function bibliothekProps(now, f) {
    return [{ y: 368, draw: function () {                                 // the reading desk with the festival book
      shadow(640, 370, 90);
      box(560, 318, 160, 16, 4, "#8A5A3A", 3); ctx.fillStyle = INK; ctx.fillRect(570, 334, 8, 34); ctx.fillRect(702, 334, 8, 34);
      box(596, 300, 60, 20, 3, "#C5604F", 3); box(600, 296, 52, 6, 2, "#FFFDF6", 2);
      ctx.fillStyle = "#F2B632"; ctx.strokeStyle = INK; ctx.lineWidth = 2.5;                    // a lamp
      ctx.beginPath(); ctx.moveTo(680, 318); ctx.lineTo(690, 286); ctx.stroke(); ctx.beginPath(); ctx.arc(692, 280, 12, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
    } }, { y: 300, draw: function () {                                    // a ladder
      ctx.strokeStyle = "#B9824E"; ctx.lineWidth = 6; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(214, 300); ctx.lineTo(236, 110); ctx.moveTo(250, 300); ctx.lineTo(262, 110); ctx.stroke();
      ctx.lineWidth = 4; for (var i = 0; i < 6; i++) { ctx.beginPath(); ctx.moveTo(218 + i * 3.6, 270 - i * 30); ctx.lineTo(252 + i * 2, 270 - i * 30); ctx.stroke(); }
    } }];
  }
  function drawWerkstatt(now, f) {
    ctx.fillStyle = "#D9C2A0"; ctx.fillRect(0, 0, W, 250);
    ctx.strokeStyle = "rgba(58,29,18,0.18)"; ctx.lineWidth = 2;
    for (var x = 0; x < W; x += 64) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 250); ctx.stroke(); }
    box(120, 50, 280, 120, 6, "#B9824E", 4);                              // the tool board
    ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.lineCap = "round";
    [[160, 80, 160, 140], [200, 80, 200, 130], [190, 80, 210, 80], [250, 84, 250, 142], [300, 80, 320, 140], [360, 84, 360, 140], [348, 84, 372, 84]].forEach(function (l) { ctx.beginPath(); ctx.moveTo(l[0], l[1]); ctx.lineTo(l[2], l[3]); ctx.stroke(); });
    box(520, 40, 230, 14, 4, "#8A5A3A", 3); box(520, 120, 230, 14, 4, "#8A5A3A", 3);    // shelves with boxes
    [["#86A47C", 532, 66], ["#DBA946", 600, 66], ["#C5604F", 668, 66], ["#749CBE", 548, 146 - 80 + 80], ["#B9705A", 640, 146]].forEach(function (b, i) {
      box(b[1], i < 3 ? 66 : 146 - 14, 56, i < 3 ? 54 : 48, 4, b[0], 3);
    });
    ctx.fillStyle = "#F2B632"; ctx.strokeStyle = INK; ctx.lineWidth = 3;                // the gear sign
    ctx.beginPath(); ctx.arc(60, 90, 26, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.fillStyle = "#D9C2A0"; ctx.beginPath(); ctx.arc(60, 90, 10, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    roomFloor(250, "#9C8A76", "#B7A48C", ORTE.werkstatt);
  }
  function werkstattProps(now, f) {
    return [{ y: 316, draw: function () {                                 // the workbench
      shadow(260, 318, 170);
      box(110, 262, 300, 20, 4, "#B9824E", 4); ctx.fillStyle = "#8A5A3A"; ctx.fillRect(122, 282, 12, 34); ctx.fillRect(386, 282, 12, 34);
      if (G.zeig("lichter", S.k, f, hat)) lichter(130, 256, 380, 250, f.b_lichter ? now : -1, 9);
      box(330, 240, 40, 22, 3, "#C8392D", 3);
    } }];
  }
  function lichter(x0, y0, x1, y1, now, n) {       // a string of lights; now < 0 = dark and broken
    ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo((x0 + x1) / 2, Math.max(y0, y1) + 14, x1, y1); ctx.stroke();
    var cols = ["#FFE27A", "#FF9E8A", "#A9E08A", "#8AC8FF"];
    for (var i = 0; i <= n; i++) {
      var t = i / n, x = (1 - t) * (1 - t) * x0 + 2 * t * (1 - t) * (x0 + x1) / 2 + t * t * x1, y = (1 - t) * (1 - t) * y0 + 2 * t * (1 - t) * (Math.max(y0, y1) + 14) + t * t * y1;
      if (now >= 0) { ctx.fillStyle = "rgba(255,226,122," + (0.25 + 0.15 * Math.sin(now / 300 + i)) + ")"; ctx.beginPath(); ctx.arc(x, y + 5, 11, 0, Math.PI * 2); ctx.fill(); }
      ctx.fillStyle = now >= 0 ? cols[i % 4] : "#8C857C"; ctx.strokeStyle = INK; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(x, y + 5, 5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }
  }

  /* ----- the four painted scenes ----- */
  function malen(name) {
    var img = MALEREI[name];
    if (!ready(img)) { ctx.fillStyle = "#E6CDAA"; ctx.fillRect(0, 0, W, H); return; }
    var s = Math.max(W / img.naturalWidth, H / img.naturalHeight), w = img.naturalWidth * s, h = img.naturalHeight * s;
    ctx.drawImage(img, (W - w) / 2, (H - h) / 2, w, h);
  }
  function drawGemalt(now, f) { malen(ORTE[S.ort].bild); if (S.ort === "festplatz") festBoden(now, f); exitSign(ORTE[S.ort]); }

  /* The festival grows on the Festplatz: what is drawn depends on what has happened. */
  var wand = {};
  function wandbild(stufe) {                       // Dough Vinci's mural in its different states
    if (wand[stufe]) return wand[stufe];
    var c = document.createElement("canvas"); c.width = 428; c.height = 330;
    var p = c.getContext("2d"), full = makePainting(428, 330, true), i;
    if (stufe === "skizze") {
      p.strokeStyle = "rgba(58,29,18,0.55)"; p.lineWidth = 4; p.lineCap = "round";
      p.beginPath(); for (var a = 0; a < 13; a += 0.2) { var r = 8 + a * 9; p.lineTo(214 + Math.cos(a) * r, 160 + Math.sin(a) * r * 0.7); } p.stroke();
      [[70, 70, 44], [90, 240, 36], [350, 80, 30]].forEach(function (b) { p.beginPath(); p.arc(b[0], b[1], b[2], 0, Math.PI * 2); p.stroke(); });
      for (i = 0; i < 6; i++) { p.beginPath(); p.arc(340 + (i % 3) * 26, 262 + Math.floor(i / 3) * 26, 10, 0, Math.PI * 2); p.stroke(); }
    } else if (stufe === "halb") {
      p.drawImage(full, 0, 0); p.clearRect(214, 0, 214, 330);
      p.strokeStyle = "rgba(58,29,18,0.5)"; p.lineWidth = 4; p.beginPath(); p.arc(330, 120, 50, 0, Math.PI * 2); p.stroke();
    } else {
      p.drawImage(full, 0, 0);
      if (stufe === "regen") {                      // the rain has run through the colours
        p.globalAlpha = 0.55;
        for (i = 0; i < 26; i++) { var x = rnd(i * 3) * 428, y = rnd(i * 7) * 200, d = p.getImageData(Math.floor(x), Math.floor(y), 1, 1).data;
          p.fillStyle = "rgb(" + d[0] + "," + d[1] + "," + d[2] + ")"; p.fillRect(x, y, 5 + rnd(i) * 5, 60 + rnd(i + 2) * 110); }
        p.globalAlpha = 1;
      }
      if (stufe === "plan") {                       // the festival plan has become part of the picture
        p.fillStyle = "rgba(255,253,246,0.92)"; p.fillRect(26, 30, 150, 110); p.strokeStyle = "#3A1D12"; p.lineWidth = 3; p.strokeRect(26, 30, 150, 110);
        p.fillStyle = "#3A1D12"; p.font = "700 20px Andika, Verdana, sans-serif"; p.fillText("FESTPLAN", 44, 58);
        p.lineWidth = 2; for (i = 0; i < 4; i++) { p.beginPath(); p.moveTo(40, 76 + i * 15); p.lineTo(160 - (i % 2) * 22, 76 + i * 15); p.stroke(); }
      }
    }
    wand[stufe] = c; return c;
  }
  function festBoden(now, f) {
    var st = G.wand(S.k, f);
    if (st) {
      ctx.save();                                    // the front of the wall in the painting
      ctx.beginPath(); ctx.moveTo(0, 436); ctx.lineTo(229, 376); ctx.lineTo(229, 600); ctx.lineTo(0, 600); ctx.closePath(); ctx.clip();
      if (st === "halb") { ctx.beginPath(); ctx.rect(0, 370, 132, 230); ctx.clip(); }
      if (st !== "skizze") { ctx.fillStyle = "#EFE3CF"; ctx.fillRect(0, 370, 232, 230); }
      ctx.drawImage(wandbild(st === "halb" ? "fertig" : st), -18, 376, 290, 224);
      ctx.restore();
      if (st === "halb") {                           // the wet edge where he stopped
        ctx.fillStyle = "#F28A1E"; [[132, 440, 14], [128, 500, 18], [136, 556, 12], [124, 470, 9]].forEach(function (b) { ctx.beginPath(); ctx.arc(b[0], b[1], b[2], 0, Math.PI * 2); ctx.fill(); });
      }
    }
    if (G.zeig("kreideplan", S.k, f, hat)) {        // Choc Noir's chalk plan, half painted over
      ctx.save(); ctx.globalAlpha = 0.9; ctx.fillStyle = "#3D6FB0"; ctx.font = "700 12px Andika, Verdana, sans-serif"; ctx.textAlign = "left";
      ctx.fillText("…PLAN", 156, 430); ctx.fillText("…tag: Bühne", 152, 448); ctx.fillText("…stag: Essen", 150, 466); ctx.fillText("Wer: ____", 160, 500); ctx.restore();
    }
    if (f.b_wimpel) { wimpel(250, 96, 520, f.b_wimpel === "schief" ? 150 : 110, 10, 10, now); wimpel(520, f.b_wimpel === "schief" ? 150 : 110, 800, 70, 10, 10, now); }
    if (f.b_lichter && !G.zeig("sturm", S.k, f, hat)) lichter(300, 200, 620, 190, now, 12);
    if (G.zeig("sturm", S.k, f, hat)) {             // puddles after the storm
      ctx.fillStyle = "rgba(120,170,200,0.45)";
      [[330, 520, 60], [560, 560, 44], [140, 560, 36]].forEach(function (p) { ctx.beginPath(); ctx.ellipse(p[0], p[1], p[2], p[2] * 0.3, 0, 0, Math.PI * 2); ctx.fill(); });
    }
    var art = S.k >= 9 ? G.festArt(S.f) : "";
    if (art === "wir") {                             // one long table for everybody
      box(250, 500, 300, 16, 6, "#FFF6E1", 3); ctx.fillStyle = "#E5483B"; for (var i = 0; i < 10; i++) if (i % 2) ctx.fillRect(254 + i * 29.2, 502, 29.2, 12);
    }
    if (art === "klein") { ctx.fillStyle = "#E5483B"; ctx.globalAlpha = 0.85; ctx.beginPath(); ctx.ellipse(400, 520, 120, 34, 0, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = 1;
      ctx.strokeStyle = "#FFF6E1"; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(400, 520, 100, 26, 0, 0, Math.PI * 2); ctx.stroke(); }
  }
  function festProps(now, f) {
    var list = [];
    if (f.b_schild) list.push({ y: 432, draw: function () {            // the festival plan as a sign
      ctx.fillStyle = "#8A5A3A"; ctx.fillRect(598, 372, 8, 60); box(566, 330, 74, 54, 6, "#FFF6E1", 3);
      text("FEST", 603, 346, 13, "#C8392D", true); ctx.strokeStyle = INK; ctx.lineWidth = 2;
      for (var i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(576, 358 + i * 8); ctx.lineTo(630 - (i % 2) * 12, 358 + i * 8); ctx.stroke(); }
    } });
    if (f.b_stand) list.push({ y: 580, draw: function () {             // Gold Standard's festival stand
      var img = deko("kuchen", "../images/spiel/gs/dinge/kuchen.webp"), nass = G.zeig("sturm", S.k, f, hat) && !f.k8_essen;
      shadow(690, 582, 80);
      box(620, 520, 140, 18, 5, "#C9925A", 3); ctx.fillStyle = "#8A5A3A"; ctx.fillRect(630, 538, 10, 42); ctx.fillRect(740, 538, 10, 42);
      ctx.fillStyle = "#E5483B"; ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(610, 470); ctx.lineTo(770, 470); ctx.lineTo(760, 446); ctx.lineTo(620, 446); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#8A5A3A"; ctx.fillRect(622, 470, 5, 52); ctx.fillRect(753, 470, 5, 52);
      if (ready(img) && !nass) { ctx.drawImage(img, 632, 486, 50, 38); ctx.drawImage(img, 694, 486, 50, 38); }
    } });
    if (f.b_buehne) list.push({ y: 436, draw: function () {            // the little stage in front of the fountain
      var kaputt = G.zeig("sturm", S.k, f, hat) && !f.k8_buehne;
      box(336, 392, 190, 30, 6, "#B9824E", 4); ctx.fillStyle = "#C9925A"; ctx.fillRect(340, 396, 182, 10);
      if (!kaputt) {
        ctx.fillStyle = "#8A5A3A"; ctx.fillRect(340, 296, 7, 98); ctx.fillRect(515, 296, 7, 98);
        box(334, 280, 194, 28, 8, "#C8392D", 3); text("DARLINGS-FEST", 431, 295, 15, "#FFF6E1", true);
      } else {
        ctx.save(); ctx.translate(430, 384); ctx.rotate(0.12); box(-97, -14, 194, 28, 8, "#C8392D", 3); text("DARLINGS-FEST", 0, 1, 15, "#FFF6E1", true); ctx.restore();
      }
    } });
    return list;
  }
  function cafeProps(now, f) { return []; }
  function leer() { return []; }

  ORTE.stadt.boden = drawTown; ORTE.stadt.props = townProps;
  ORTE.museum.boden = drawMuseum; ORTE.museum.props = museumProps;
  ORTE.atelier.boden = drawAtelier; ORTE.atelier.props = atelierProps;
  ORTE.bibliothek.boden = drawBibliothek; ORTE.bibliothek.props = bibliothekProps;
  ORTE.werkstatt.boden = drawWerkstatt; ORTE.werkstatt.props = werkstattProps;
  ORTE.cafe.boden = drawGemalt; ORTE.cafe.props = cafeProps;
  ORTE.theater.boden = drawGemalt; ORTE.theater.props = leer;
  ORTE.zimmer.boden = drawGemalt; ORTE.zimmer.props = leer;
  ORTE.festplatz.boden = drawGemalt; ORTE.festplatz.props = festProps;

  /* The light of the time of day, laid over the finished scene. Only fills and gradients with
     multiply / screen / lighter, so it looks the same in Safari (no ctx.filter). */
  var LICHTER = {                                   // lamps and lit windows per place [x, y, radius] (room or map picture coordinates)
    stadt: [[262, 262, 130], [155, 492, 130], [680, 258, 130], [1195, 265, 130], [628, 760, 130], [965, 408, 110], [452, 400, 90], [935, 710, 110]],
    festplatz: [[455, 215, 150], [660, 420, 90], [610, 150, 70]],
    cafe: [[322, 60, 150], [640, 190, 200], [700, 110, 90]],
    zimmer: [[650, 230, 170], [300, 40, 90], [520, 60, 90], [430, 470, 120]],
    theater: [[330, 90, 110], [430, 80, 110], [530, 80, 110], [620, 90, 110], [80, 160, 120], [470, 430, 200]],
    andere: [[400, 120, 260]]
  };
  function glow(x, y, r, colour, alpha) {
    var g = ctx.createRadialGradient(x, y, 2, x, y, r);
    g.addColorStop(0, "rgba(" + colour + "," + alpha + ")"); g.addColorStop(1, "rgba(" + colour + ",0)");
    ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }
  function licht(now) {
    var zeit = S.k >= 9 ? "fest" : G.KAPITEL[S.k].zeit, innen = S.ort !== "stadt" && S.ort !== "festplatz" && S.ort !== "cafe";
    var stadt = S.ort === "stadt", lamps = (LICHTER[S.ort] || LICHTER.andere).map(function (l) {
      return stadt ? [l[0] * M - cam.x, l[1] * M - cam.y, l[2]] : [l[0] - cam.x, l[1] - cam.y, l[2]];
    });
    var figs = [[S.x - cam.x, S.y - cam.y]].concat(hier().filter(function (t) { return t.wer; }).map(function (t) { return [t.x - cam.x, t.y - cam.y]; }));
    function verlauf(top, bottom) { var g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, top); g.addColorStop(1, bottom); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
    ctx.save();
    if (zeit === "morgen") { ctx.globalCompositeOperation = "soft-light"; ctx.fillStyle = "rgba(255,226,170," + (innen ? 0.18 : 0.32) + ")"; ctx.fillRect(0, 0, W, H); }
    else if (zeit === "abend" || zeit === "fest") {
      // dusk: warm orange-pink and clearly darker, a little violet in the sky
      ctx.globalCompositeOperation = "multiply";
      if (innen) verlauf("#C98466", "#9C6E7A"); else verlauf("#BD6E5C", "#86607C");
      ctx.globalCompositeOperation = "screen";
      if (!innen) verlauf("rgba(150,70,140,0.18)", "rgba(255,150,90,0.08)");
      ctx.globalCompositeOperation = "lighter";
      lamps.forEach(function (l) { glow(l[0], l[1], l[2], "255,190,110", zeit === "fest" ? 0.45 : 0.36); });
      figs.forEach(function (p) { glow(p[0], p[1] - 50, 95, "255,200,150", 0.16); });
    } else if (zeit === "nacht") {
      // night: deep blue, lamps and windows glowing, the figures softly lit
      ctx.globalCompositeOperation = "multiply";
      if (innen) verlauf("#55609C", "#6E6FA6"); else verlauf("#2E3A78", "#46508E");
      ctx.globalCompositeOperation = "lighter";
      lamps.forEach(function (l) {
        glow(l[0], l[1], l[2] * 1.2, "255,180,90", innen ? 0.34 : 0.4);
        glow(l[0], l[1], l[2] * 0.35, "255,230,170", 0.45);
      });
      figs.forEach(function (p) { glow(p[0], p[1] - 50, 100, "200,190,255", 0.16); });
    }
    ctx.restore();
    if (G.zeig("regen", S.k, S.f, hat) && !innen) {  // the storm
      ctx.strokeStyle = "rgba(220,235,255,0.55)"; ctx.lineWidth = 2;
      for (var i = 0; i < 70; i++) { var x = (rnd(i) * 900 + now * 0.25) % 900 - 50, y = (rnd(i + 40) * 700 + now * 0.9) % 700 - 50; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 8, y + 22); ctx.stroke(); }
    }
    if (S.k >= 9 && S.ort === "festplatz") {         // the festival evening
      var art = G.festArt(S.f);
      for (var c = 0; c < (art === "klein" ? 10 : 34); c++) {
        var cx = rnd(c) * W, cy = (rnd(c + 9) * H + now * (0.02 + rnd(c) * 0.03)) % H;
        ctx.fillStyle = ["#F2B632", "#E5483B", "#5AA0C8", "#8FB84E", "#F59AB5"][c % 5];
        if (art === "klein") { ctx.globalAlpha = 0.5 + 0.4 * Math.sin(now / 400 + c); ctx.beginPath(); ctx.arc(cx, 80 + rnd(c + 3) * 200, 3, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = 1; }
        else ctx.fillRect(cx, cy, 6, 4);
      }
      if (art === "glanz") for (var s = 0; s < 3; s++) {     // fireworks
        var ph = (now / 1600 + s * 0.37) % 1, fx = 160 + s * 240, fy = 90 + s % 2 * 40;
        ctx.strokeStyle = ["#FFE27A", "#FF9E8A", "#8AC8FF"][s]; ctx.lineWidth = 3; ctx.globalAlpha = 1 - ph;
        for (var r = 0; r < 12; r++) { var an = r / 12 * Math.PI * 2; ctx.beginPath(); ctx.moveTo(fx + Math.cos(an) * ph * 30, fy + Math.sin(an) * ph * 30); ctx.lineTo(fx + Math.cos(an) * ph * 62, fy + Math.sin(an) * ph * 62); ctx.stroke(); }
        ctx.globalAlpha = 1;
      }
    }
  }

  /* =====================================================================
     Who and what is here right now
     ===================================================================== */
  function leute(ort) {
    var list = [];
    Object.keys(G.BILDER).forEach(function (id) {
      var at = G.wo(id, S.k, S.f, hat);
      if (at && at.ort === ort) list.push({ id: id, wer: id, x: at.x, y: at.y, b: at.b || 0, sitz: at.sitz, theke: at.theke, bild: at.bild, tanzt: at.tanzt, rede: at.rede, neu: !!at.neu });
    });
    G.dinge(S.k, S.f, hat).forEach(function (d) {
      if (d.ort === ort) list.push({ id: d.id, x: d.x, y: d.y, name: d.name, rede: d.rede, neu: !!d.neu, bild: d.bild, bildSrc: d.bildSrc, hoch: d.hoch });
    });
    return list;
  }
  function hier() { return leute(S.ort); }
  function reichweite() { return S.ort === "stadt" ? 84 : 96 * tiefe(S.ort, S.y); }
  function nearest(list) {
    var best = null, dist = reichweite();
    list.forEach(function (t) {
      var d = Math.hypot(t.x - S.x, t.y - S.y);
      if (d < dist) { dist = d; best = t; }
    });
    return best;
  }
  function naheTuer() {
    if (S.ort !== "stadt") return null;
    var best = null;
    TUEREN.forEach(function (t) { if (Math.abs(S.x - t.x) < 60 && Math.abs(S.y - t.y - (t.unten ? -30 : 26)) < 46) best = t; });
    return best;
  }
  function doorMark(ort) { return leute(ort).some(function (t) { return t.neu; }); }

  /* =====================================================================
     Walking
     ===================================================================== */
  var held = {}, ziel = null, dir = "vorn", flip = false, moving = false, stuck = 0, wasAt = null;
  var lastTime = 0, pose = null, linePose = null;

  function frei(x, y) {
    var o = ORTE[S.ort], m = o.mauern, i, r = S.ort === "stadt" ? 12 : 13;
    for (i = 0; i < m.length; i++) if (x + r > m[i][0] && x - r < m[i][0] + m[i][2] && y + 4 > m[i][1] && y - 10 < m[i][1] + m[i][3]) return false;
    if (S.ort === "stadt") {
      if (y > 395 * M && y < 880 * M && x < (268 - (y / M - 395) * 0.55) * M) return false;      // the Limmat and its railing
      return x > 14 && x < o.w - 14 && y > 14 && y < o.h - 10;
    }
    if (S.ort === "festplatz" && S.f.b_buehne && x > 326 && x < 536 && y > 384 && y < 440) return false;
    return x > 10 && x < o.w - 10 && y > 10 && y < o.h + 30;
  }
  function wechsel(ort, x, y, still) {             // go to another place
    S.ort = ort; S.x = x; S.y = y; ziel = null; held = {};
    dir = "vorn";
    speichern();
    if (still) return;
    var auto = G.betreten(ort, S.k, S.f, hat);
    if (auto) sprich(auto);
  }
  function hinein(t) {
    var o = ORTE[t.ort], mid = (o.aus[0] + o.aus[1]) / 2;
    klang("tuer"); wechsel(t.ort, mid, 560);
  }
  function hinaus() {
    var back = TUEREN.filter(function (t) { return t.ort === S.ort; })[0];
    klang("tuer"); wechsel("stadt", back.x, back.y + (back.unten ? -46 : 38));
  }
  function step(dt) {
    var vx = (held.right ? 1 : 0) - (held.left ? 1 : 0), vy = (held.down ? 1 : 0) - (held.up ? 1 : 0);
    if (vx || vy) ziel = null;
    else if (ziel) {
      var dx = ziel.x - S.x, dy = ziel.y - S.y, d = Math.hypot(dx, dy);
      if (d < 7) { var done = ziel; ziel = null; if (done.then) done.then(); return; }
      vx = dx / d; vy = dy / d;
    }
    moving = !!(vx || vy);
    if (!moving) return;
    var len = Math.hypot(vx, vy), sp = (S.ort === "stadt" ? 210 : 190 * tiefe(S.ort, S.y)) * dt;
    vx = vx / len * sp; vy = vy / len * sp;
    if (Math.abs(vx) > Math.abs(vy)) { dir = "seite"; flip = vx < 0; } else dir = vy < 0 ? "hinten" : "vorn";
    var ox = S.x, oy = S.y;
    if (frei(S.x + vx, S.y)) S.x += vx;
    if (frei(S.x, S.y + vy)) S.y += vy;
    if (ziel) { stuck = Math.hypot(S.x - ox, S.y - oy) < sp * 0.3 ? stuck + dt : 0; if (stuck > 0.5) { var z = ziel; ziel = null; stuck = 0; if (z.then && z.nah) z.then(); } }
    // doors
    if (S.ort === "stadt") {
      for (var i = 0; i < TUEREN.length; i++) {
        var t = TUEREN[i];
        if (t.taste) continue;                      // the Festplatz is entered with the space bar only: one walks past it too often
        if (t.unten ? (vy > 0 && Math.abs(S.x - t.x) < 56 && S.y > t.y - 10) : (vy < 0 && Math.abs(S.x - t.x) < 28 && S.y < t.y + 16 && S.y > t.y - 10)) { hinein(t); return; }
      }
    } else {
      var o = ORTE[S.ort];
      if (vy > 0 && S.y > 590 && S.x > o.aus[0] && S.x < o.aus[1]) hinaus();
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
    var steps = typeof name === "string" ? G.REDEN[name] : name;
    if (!steps) return;
    stack = [{ steps: steps, i: 0 }];
    talking = true; ziel = null; held = {};
    weiter();
  }
  function schluss() {
    stack = []; talking = false; wait = null; linePose = null;
    $("dialog").hidden = true;
    showSide(); speichern(); tasten();
    canvas.focus({ preventScroll: true });
  }
  /* Run steps until one needs the player. */
  function weiter() {
    wait = null;
    var guard = 0;
    while (guard++ < 600) {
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
        optionen = s.wahl.filter(function (o) { return (!o.herz || S.f["s_" + o.herz]) && (!o.wenn || o.wenn(S.f, hat)); });
        if (!optionen.length) continue;
        wahlStep = s; wahlIndex = 0; zeigeWahl(); return;
      }
      if (s.setze) { for (var k in s.setze) S.f[k] = s.setze[k]; continue; }
      if (s.plus) { S.f["p_" + s.plus] = (S.f["p_" + s.plus] || 0) + 1; continue; }
      if (s.wenn && (s.dann || s.sonst)) { var branch = s.wenn(S.f, hat) ? s.dann : s.sonst; if (branch && branch.length) stack.push({ steps: branch, i: 0 }); continue; }
      if (s.nimm) { if (!hat(s.nimm)) S.tasche.push(s.nimm); klang("nimm"); hinweis("In die Tasche: " + G.SACHEN[s.nimm]); continue; }
      if (s.gib) { S.tasche = S.tasche.filter(function (x) { return x !== s.gib; }); continue; }
      if (s.notiz) { notiere(s.notiz); continue; }
      if (s.pose !== undefined) { pose = s.pose; continue; }
      if (s.zu) { stack = [{ steps: G.REDEN[s.zu] || [], i: 0 }]; continue; }
      if (s.geh) { S.ort = s.geh[0]; S.x = s.geh[1]; S.y = s.geh[2]; wasAt = null; continue; }
      if (s.stueck) { zeigeStueck(s); return; }
      if (s.kapitel !== undefined) { if (MINI && s.kapitel > 1) { zeigeMiniEnde(); return; } zeigeKapitel(s.kapitel); return; }
      if (s.spiel) { if (MINI) continue; zeigeSpieltipp(s); return; }
      if (s.buch) { wait = "fenster"; $("dialog").hidden = true; zeigeBuch(true); return; }
      if (s.kompliment) { zeigeKompliment(); return; }
      if (s.ende) { zeigeEnde(); return; }
      if (typeof s.tun === "function") { s.tun(S.f, hat); continue; }   // a step that does something (js/fest-the-sweetheart.js)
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
    klang("zeile"); tasten();
  }
  function zeigeWahl() {
    wait = "wahl"; linePose = "denkt";
    $("dialog").hidden = false;
    $("dialog").classList.remove("ist-erzaehler");
    $("kopf").hidden = false; portrait("sh", 0, "denkt");
    $("wer").hidden = false; $("wer").textContent = "Sweetheart";
    $("text").textContent = wahlStep.frage || "Was machst du?";
    $("weiter").hidden = true;
    var wrap = $("wahl"); wrap.innerHTML = "";
    optionen.forEach(function (o, i) {
      var b = document.createElement("button");
      b.type = "button"; b.className = "sh__option"; b.setAttribute("data-wahl", String(i)); b.tabIndex = -1;
      if (o.herz) {
        var p = G.STUECKE.filter(function (x) { return x.id === o.herz; })[0], tag = document.createElement("span");
        tag.className = "sh__herzwort"; tag.style.background = p.farbe; tag.textContent = "♥ " + p.name; b.appendChild(tag);
      }
      b.appendChild(document.createTextNode(val(o.t)));
      wrap.appendChild(b);
    });
    markiere(); tasten();
  }
  function markiere() {
    Array.prototype.forEach.call($("wahl").children, function (b, i) {
      b.classList.toggle("ist-gewaehlt", i === wahlIndex);
      if (i === wahlIndex && b.scrollIntoView) { try { b.scrollIntoView({ block: "nearest" }); } catch (err) {} }
    });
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
  function vor() {                                    // the space bar or a tap
    if (wait === "zeile") weiter();
    else if (wait === "wahl") waehle(wahlIndex);
  }

  /* ---------- windows on top of the game ---------- */
  var FENSTER = ["start", "kapitel", "stueck", "buch", "kompliment", "ende", "menu", "spieltipp", "miniende"];
  var fenster = null, buchWeiter = false;
  function knoepfe() {                                 // what arrows and space can reach in the open window
    if (!fenster) return [];
    return Array.prototype.filter.call($(fenster).querySelectorAll("button, a.btn"), function (b) { return !b.hidden && b.offsetParent !== null; });
  }
  function zeige(name, fokus) {
    fenster = name;
    FENSTER.forEach(function (n) { $(n).hidden = n !== name; });
    if (name) {
      held = {}; ziel = null;
      var f = fokus ? $(fokus) : knoepfe()[0];
      if (f) f.focus({ preventScroll: true });
    } else canvas.focus({ preventScroll: true });
    tasten();
  }
  var stueckNeu = null;
  function zeigeStueck(s) {
    var p = G.STUECKE.filter(function (x) { return x.id === s.stueck; })[0];
    S.f["s_" + s.stueck] = true;
    stueckNeu = s.stueck; wait = "fenster";
    $("dialog").hidden = true;
    $("stueck-name").textContent = p.name;
    $("stueck-name").style.color = p.farbe;
    $("stueck-satz").textContent = p.satz;
    $("stueck-text").textContent = val(s.t);
    $("stueck-kann").textContent = p.kann;
    var n = pieces().length;
    $("stueck-zahl").textContent = n === G.STUECKE.length ? "Sweethearts Herz ist voll." : n + " von " + G.STUECKE.length + " Erfahrungen";
    showSide(); speichern();
    zeige("stueck", "stueck-weiter"); klang("stueck");
  }
  function zeigeKapitel(n) {
    var kap = G.KAPITEL[n];
    S.k = n; wait = "fenster"; pose = null;
    if (kap.ort) { S.ort = kap.ort[0]; S.x = kap.ort[1]; S.y = kap.ort[2]; wasAt = null; }
    $("dialog").hidden = true;
    $("kapitel-nr").textContent = "Kapitel " + (n < 10 ? "0" : "") + n + " · " + G.ZEIT[kap.zeit];
    $("kapitel-titel").textContent = kap.titel;
    $("kapitel-thema").textContent = kap.thema;
    $("kapitel-text").textContent = kap.text;
    $("kapitel").setAttribute("data-zeit", kap.zeit);
    showSide(); speichern();
    zeige("kapitel", "kapitel-weiter"); klang("kapitel");
  }
  function zeigeSpieltipp(s) {
    wait = "fenster"; $("dialog").hidden = true;
    $("spieltipp-text").textContent = s.t;
    $("spieltipp-ja").textContent = s.ja;
    $("spieltipp-ja").setAttribute("href", s.spiel + ".html");
    speichern();
    zeige("spieltipp", "spieltipp-nein");
  }
  function zeigeBuch(inStory) {
    buchWeiter = !!inStory;
    var wrap = $("buch-liste"); wrap.innerHTML = "";
    function eintrag(id, name, list, leerText) {
      var li = document.createElement("div"); li.className = "sh__eintrag";
      var c = document.createElement("canvas"); c.width = 120; c.height = 120; li.appendChild(c);
      var k = c.getContext("2d"), img = id === "sh" ? POSEN.herz : KOPF[id];
      if (ready(img)) { var cw = id === "sh" ? img.naturalWidth : img.naturalWidth / 4, sc = Math.min(120 / cw, 120 / img.naturalHeight); k.drawImage(img, 0, 0, Math.floor(cw), img.naturalHeight, (120 - cw * sc) / 2, 120 - img.naturalHeight * sc, cw * sc, img.naturalHeight * sc); }
      else { k.fillStyle = FARBE[id]; k.beginPath(); k.arc(60, 60, 44, 0, Math.PI * 2); k.fill(); }
      var d = document.createElement("div"), h = document.createElement("h3"); h.textContent = name; d.appendChild(h);
      if (!list.length) { var p0 = document.createElement("p"); p0.className = "sh__leer"; p0.textContent = leerText; d.appendChild(p0); }
      list.forEach(function (n) {
        var p = document.createElement("p"), b = document.createElement("strong"); b.textContent = n[0] + ": ";
        p.appendChild(b); p.appendChild(document.createTextNode("«" + n[1] + "»")); d.appendChild(p);
      });
      li.appendChild(d); wrap.appendChild(li);
    }
    if ((S.notizen.sh || []).length) eintrag("sh", "Sweetheart – was die anderen über mich geschrieben haben", S.notizen.sh, "");
    Object.keys(G.BILDER).forEach(function (id) { eintrag(id, G.NAMEN[id], S.notizen[id] || [], "Noch zu entdecken …"); });
    var known = Object.keys(G.BILDER).filter(function (id) { return (S.notizen[id] || []).length; }).length;
    $("buch-zahl").textContent = known + " von " + Object.keys(G.BILDER).length + " Freunden entdeckt.";
    $("buch").querySelector(".spiel__panel").scrollTop = 0;
    zeige("buch", "buch-zu");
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
    kompZeigen(); zeige("kompliment", "komp-sagen");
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
    var art = G.FESTE[G.festArt(S.f)];
    wait = "fenster"; $("dialog").hidden = true;
    $("ende-fest").textContent = art.name;
    $("ende-festtext").textContent = art.text;
    $("ende-satz").textContent = "«" + (S.f.komp_satz || "") + "»";
    showSide(); speichern();
    zeige("ende", "ende-weiter"); klang("stueck");
  }
  /* The end of the mini game: chapter 1 is done. Its save is cleared, so the next visit starts afresh. */
  function zeigeMiniEnde() {
    wait = "fenster"; $("dialog").hidden = true; stack = []; talking = false;
    var n = pieces().length;
    $("miniende-herz").textContent = n === 1 ? "1 von 8 Erfahrungen ist in Sweethearts Herz." : n + " von 8 Erfahrungen sind in Sweethearts Herz.";
    miniFertig = true;
    try { window.localStorage.removeItem(KEY); } catch (err) {}
    $("spielfeld").hidden = true; $("hud").hidden = true;
    zeige("miniende", "miniende-nochmal"); klang("stueck");
  }
  function zeigeMenu() {
    if (talking || fenster) return;
    $("menu-neu").classList.remove("ist-sicher"); $("menu-neu").textContent = "Neu beginnen";
    showSide();
    zeige("menu", "menu-zu");
  }

  /* ---------- beside the game and in the menu ---------- */
  function showSide() {
    if (!S) return;
    var kap = G.KAPITEL[S.k], goal = G.ziel(S.k, S.f, hat), have = pieces();
    var chip = "Kapitel " + (S.k < 10 ? "0" : "") + S.k + " · " + kap.titel;
    ["ziel", "menu-ziel"].forEach(function (id) { $(id).textContent = goal; });
    ["kap", "menu-kap"].forEach(function (id) { $(id).textContent = chip; });
    ["herz", "menu-herz"].forEach(function (id) {
      var c = $(id), k = c.getContext("2d");
      k.clearRect(0, 0, c.width, c.height);
      drawHeart(k, c.width / 2, c.height / 2 + 4, c.height * 0.4, have, null, 0);
    });
    Array.prototype.forEach.call(document.querySelectorAll("[data-stueck]"), function (li) { li.classList.toggle("ist-da", have.indexOf(li.getAttribute("data-stueck")) !== -1); });
    var bag = S.tasche.length ? S.tasche.map(function (t) { return G.SACHEN[t]; }).join(", ") : "leer";
    $("tasche").textContent = bag; $("menu-tasche").textContent = bag;
  }
  /* The glass buttons on touch screens: arrows and the space bar while playing, nothing over a window. */
  var vollbild = false;
  function tasten() {
    if (!T.touch || !S) return;
    if (!vollbild) { T.voll(stage, true); vollbild = true; stage.classList.add("sh--voll"); }
    if (fenster) T.aus(); else T.zeige({ pfeile: "alle", leer: true });
  }

  /* ---------- sound: a quiet tune and soft signals ---------- */
  var ac = null, bus = null, nextNote = 0, noteStep = 0;
  function wecken() {
    try {
      if (!ac) {
        var Ctor = window.AudioContext || window.webkitAudioContext;
        if (!Ctor) return;
        ac = new Ctor(); bus = ac.createGain(); bus.gain.value = 0.5; bus.connect(ac.destination);
      }
      if (ac.state !== "running" && ac.resume) ac.resume();
    } catch (err) { ac = null; }
  }
  function note(freq, at, len, type, vol) {
    if (!ac || !(freq > 0) || !isFinite(at) || !(len > 0) || !(vol > 0)) return;
    var o = ac.createOscillator(), g = ac.createGain();
    o.type = type; o.frequency.value = freq;
    g.gain.setValueAtTime(0.0001, at); g.gain.exponentialRampToValueAtTime(vol, at + 0.03); g.gain.exponentialRampToValueAtTime(0.0001, at + len);
    o.connect(g); g.connect(bus); o.start(at); o.stop(at + len + 0.05);
  }
  var CHORDS = {
    tag: [[261.63, 329.63, 392, 523.25], [220, 261.63, 329.63, 440], [174.61, 220, 261.63, 349.23], [196, 246.94, 293.66, 392]],
    nacht: [[220, 261.63, 329.63, 440], [174.61, 220, 261.63, 349.23], [146.83, 174.61, 220, 293.66], [164.81, 207.65, 246.94, 329.63]]
  };
  function musik() {
    if (!ac || ac.state !== "running" || !S) return;
    if (nextNote < ac.currentTime - 1) nextNote = ac.currentTime + 0.1;
    var zeit = G.KAPITEL[S.k].zeit, set = zeit === "nacht" || zeit === "abend" ? CHORDS.nacht : CHORDS.tag, takt = zeit === "nacht" ? 0.52 : S.k >= 9 ? 0.34 : 0.42;
    while (nextNote < ac.currentTime + 0.2) {
      var ch = set[Math.floor(noteStep / 8) % 4], n = noteStep % 8;
      if (n === 0) note(ch[0] / 2, nextNote, 2.6, "sine", 0.09);
      note(ch[[0, 2, 1, 3, 2, 1, 3, 2][n]], nextNote, 0.9, "triangle", 0.035);
      nextNote += takt; noteStep++;
    }
  }
  function klang(kind) {
    try {
      if (!ac || ac.state !== "running") return;
      var t = ac.currentTime + 0.01;
      if (kind === "zeile") note(660, t, 0.07, "sine", 0.05);
      else if (kind === "wahl") { note(523.25, t, 0.09, "triangle", 0.07); note(783.99, t + 0.07, 0.12, "triangle", 0.07); }
      else if (kind === "nimm") { note(783.99, t, 0.1, "triangle", 0.08); note(1046.5, t + 0.09, 0.16, "triangle", 0.08); }
      else if (kind === "tuer") { note(196, t, 0.12, "sine", 0.08); note(261.63, t + 0.08, 0.14, "sine", 0.07); }
      else if (kind === "kapitel") [392, 523.25, 659.25].forEach(function (f, i) { note(f, t + i * 0.16, 0.7, "sine", 0.09); });
      else if (kind === "stueck") [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach(function (f, i) { note(f, t + i * 0.12, 0.5, "triangle", 0.1); });
    } catch (err) {}
  }
  ["pointerdown", "touchend", "keydown"].forEach(function (name) { document.addEventListener(name, wecken, true); });

  /* =====================================================================
     Drawing a frame
     ===================================================================== */
  function drawPerson(t, now) {
    var sc = S.ort === "stadt" ? KLEIN : tiefe(S.ort, t.y) * (ORTE[S.ort].gross ? 1.05 : 1), h = (t.sitz ? 112 : 122) * sc, ok;
    var bob = Math.sin(now / 600 + t.x) * 1.5;
    if (t.theke) {                                  // Gold Standard behind his counter
      if (ready(THEKE)) { var th = 196, tw = th * THEKE.naturalWidth / THEKE.naturalHeight; ctx.drawImage(THEKE, t.x - tw / 2, t.y - th, tw, th); return; }
    }
    if (t.bild && ready(EXTRA[t.bild])) {          // a special picture for this moment
      var img = EXTRA[t.bild], sitzt = t.bild === "choc-noir-sitzt", bh = (sitzt ? 100 : 132) * sc, bw = bh * img.naturalWidth / img.naturalHeight;
      shadow(t.x, t.y + 2, 32 * sc);
      ctx.drawImage(img, t.x - bw / 2, t.y + bob * 0.5 - bh + (sitzt ? 6 * sc : 0), bw, bh);
      return;
    }
    if (t.tanzt && ready(TANZ)) {                   // Charming Churro dancing
      var dh = 150 * sc, dw = dh * TANZ.naturalWidth / TANZ.naturalHeight, sway = Math.sin(now / 320) * 0.07;
      shadow(t.x, t.y + 2, 30 * sc);
      ctx.save(); ctx.translate(t.x, t.y - Math.abs(Math.sin(now / 320)) * 8); ctx.rotate(sway); ctx.drawImage(TANZ, -dw / 2, -dh, dw, dh); ctx.restore();
      return;
    }
    shadow(t.x, t.y + 2, 30 * sc);
    ok = t.sitz ? strip(SITZ[t.wer], 4, 0, t.x, t.y + 14 * sc, h) : strip(FIGUR[t.wer], 4, t.b, t.x, t.y + bob, h);
    if (!ok) blob(t.wer, t.x, t.y, h);
  }
  function drawSweetheart(now) {
    var walk = moving && !talking, name = talking ? (pose || linePose || "hoert-zu") : pose ? pose : walk ? "geht-" + dir : G.traegt(S.f, hat) ? "traegt" : "steht";
    if (walk && !pose && Math.floor(now / 170) % 2) name += "-2";
    var sc = S.ort === "stadt" ? KLEIN : tiefe(S.ort, S.y) * (ORTE[S.ort].gross ? 1.05 : 1);
    var img = POSEN[name], h = (name === "sitzt" ? 104 : 102) * sc, x = S.x, y = S.y;
    var bob = walk ? Math.abs(Math.sin(now / 170 * Math.PI)) * 4 * sc : 0;
    shadow(x, y + 2, 26 * sc);
    if (!ready(img)) { blob("sh", x, y - bob, h); return; }
    var w = h * img.naturalWidth / img.naturalHeight;
    ctx.save(); ctx.translate(x, y - bob + (name === "sitzt" ? 10 * sc : 0));
    if (name.indexOf("geht-seite") === 0 && flip) ctx.scale(-1, 1);
    ctx.drawImage(img, -w / 2, -h, w, h); ctx.restore();
  }
  function mark(x, y, now) {
    var b = Math.sin(now / 240) * 4;
    ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(x, y + b, 15, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#F2B632"; ctx.beginPath(); ctx.arc(x, y + b, 12, 0, Math.PI * 2); ctx.fill();
    text("!", x, y + b + 1, 18, INK, true);
  }
  /* A thing with a picture on the ground (js/fest-the-sweetheart.js): a trail of confetti,
     or one of the six treasures (js/darlings-gemeinsam.js). */
  var KONFETTI = ["#E53B6E", "#F2B632", "#3D6FD1", "#3FA64B", "#8E5BD0", "#F07A2E"];
  function drawDing(t, now) {
    var i;
    if (t.bild === "konfetti") {
      for (i = 0; i < 46; i++) {
        var r1 = rnd(i * 1.7 + 3), r2 = rnd(i * 4.1 + 9), sx = t.x - 70 + r1 * 140 + Math.sin(i) * 6, sy = t.y - 14 - r2 * 90 + (r1 - 0.5) * 30;
        ctx.save(); ctx.translate(sx, sy); ctx.rotate(r1 * 6.3); ctx.fillStyle = KONFETTI[i % 6]; ctx.fillRect(-4, -2.5, 8, 5); ctx.restore();
      }
      return;
    }
    if (t.bildSrc) {                                 // a painted friend in a special pose (Biscoff on his crate)
      var p = deko(t.bild, t.bildSrc);
      if (!ready(p)) return;
      var sc = S.ort === "stadt" ? KLEIN : tiefe(S.ort, t.y), ph = (t.hoch || 100) * sc, pw = ph * p.naturalWidth / p.naturalHeight;
      shadow(t.x, t.y + 2, 30 * sc);
      ctx.drawImage(p, t.x - pw / 2, t.y - ph + 4 * sc, pw, ph);
      return;
    }
    var Gm = window.DarlingsGemeinsam, img = Gm ? Gm.schatzBild(t.bild) : null;
    if (img && ready(img)) { ctx.save(); ctx.translate(t.x, t.y - 16); ctx.rotate(-0.25 + Math.sin(now / 800) * 0.06); ctx.drawImage(img, -15, -15, 30, 30); ctx.restore(); }
    if (Math.floor(now / 650) % 4 === 0) { ctx.fillStyle = "#FFFFFF"; ctx.beginPath(); ctx.arc(t.x + 11, t.y - 30, 3.5, 0, Math.PI * 2); ctx.fill(); }
  }
  function schildchen(label, x, y) {
    ctx.font = "700 15px Andika, Verdana, sans-serif";
    var lw = ctx.measureText(label).width + 22, lx = Math.max(cam.x + lw / 2 + 6, Math.min(cam.x + W - lw / 2 - 6, x));
    if (y < cam.y + 22) y = cam.y + 24;
    box(lx - lw / 2, y - 15, lw, 30, 12, "#FFF6E1", 3); text(label, lx, y + 1, 15, INK);
  }
  var cam = { x: 0, y: 0 };
  function dialogOben() { return vollbild && window.innerWidth > window.innerHeight; }
  function render(now) {
    var o = ORTE[S.ort], f = S.f, list = hier(), near = !talking && !fenster ? nearest(list) : null;
    var tx = Math.max(0, Math.min(o.w - W, S.x - W / 2)), ty;
    if (S.ort === "stadt") ty = Math.max(0, Math.min(o.h - H + (talking && !vollbild ? 200 : 0), S.y - (talking ? (dialogOben() ? 440 : vollbild ? 320 : 210) : H / 2 + 20)));   // while talking the view shifts, so the box hides nobody
    else ty = talking && !vollbild ? (wait === "wahl" ? 210 : 160) : 0;
    if (wasAt !== S.ort) { cam.x = tx; cam.y = ty; wasAt = S.ort; }
    cam.x += (tx - cam.x) * 0.15; cam.y += (ty - cam.y) * 0.15;
    ctx.setTransform(SCALE, 0, 0, SCALE, 0, 0);
    ctx.fillStyle = "#3A2430"; ctx.fillRect(0, 0, W, H);
    ctx.save(); ctx.translate(-Math.round(cam.x), -Math.round(cam.y));
    o.boden(now, f);
    var draws = o.props(now, f).slice();
    list.forEach(function (t) {
      if (t.wer) draws.push({ y: t.theke ? t.y - 30 : t.y, draw: function () { drawPerson(t, now); } });
      else if (t.bild) draws.push({ y: t.y, draw: function () { drawDing(t, now); } });
    });
    draws.push({ y: S.y, draw: function () { drawSweetheart(now); } });
    draws.sort(function (a, b) { return a.y - b.y; });
    draws.forEach(function (d) { d.draw(); });
    ctx.restore();

    ctx.save(); ctx.translate(Math.round(cam.x) * 0, 0); licht(now); ctx.restore();

    ctx.save(); ctx.translate(-Math.round(cam.x), -Math.round(cam.y));
    // marks for things that are new, and for doors with something new behind them
    if (!talking) {
      list.forEach(function (t) { if (t.neu) mark(t.x, t.y - (t.wer ? (t.theke ? 210 : 140 * (S.ort === "stadt" ? KLEIN : tiefe(S.ort, t.y))) : 70), now); });
      if (S.ort === "stadt") TUEREN.forEach(function (t) { if (doorMark(t.ort)) mark(t.x, t.y - (t.unten ? 56 : 112), now); });
    }
    // what the space bar would do here
    var door = !near && !talking && !fenster ? naheTuer() : null;
    if (near) schildchen("Leertaste: " + (near.wer ? "mit " + G.NAMEN[near.wer] + " reden" : near.name), near.x, near.y - (near.wer ? (near.theke ? 226 : 158 * (S.ort === "stadt" ? KLEIN : tiefe(S.ort, near.y))) : 96));
    else if (door) schildchen("Leertaste: " + (door.unten ? "nach Hause gehen" : door.ort === "festplatz" ? "auf den Festplatz gehen" : "hineingehen"), door.x, door.y + (door.unten ? -100 : 74));
    ctx.restore();

    var name = o.name || "Stadt der DARLINGS";
    ctx.font = "400 16px 'Bagel Fat One', sans-serif";
    var nw = ctx.measureText(name).width + 30;
    box(12, 12, nw, 32, 12, "rgba(58,29,18,0.85)", 0); text(name, 12 + nw / 2, 29, 16, "#FFF6E1", true);
    var zt = G.ZEIT[G.KAPITEL[S.k].zeit];
    ctx.font = "700 13px Andika, Verdana, sans-serif";
    var zw = ctx.measureText(zt).width + 22;
    box(18 + nw, 14, zw, 28, 12, "rgba(255,246,225,0.9)", 0); text(zt, 18 + nw + zw / 2, 29, 13, INK);
    if (now < hinweisBis) {
      ctx.font = "700 15px Andika, Verdana, sans-serif";
      var hw = ctx.measureText(hinweisText).width + 30;
      ctx.globalAlpha = Math.min(1, (hinweisBis - now) / 400);
      box(W - hw - 12, 52, hw, 32, 12, "#F2B632", 3); text(hinweisText, W - hw / 2 - 12, 69, 15, INK);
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
      step(dt);
      if (!talking && !fenster) { var auto = G.wache(S.ort, S.k, S.f, S.x, S.y, hat); if (auto) sprich(auto); }
    } else moving = false;
    if (AUTO) { try { bot(now); } catch (err) { botFehler(err); } }
    try { render(now); } catch (err2) { if (window.console) window.console.error(err2); }
    if (fenster === "stueck") {
      var c = $("stueck-herz"), k = c.getContext("2d");
      k.clearRect(0, 0, c.width, c.height);
      drawHeart(k, c.width / 2, c.height / 2 + 6, c.height * 0.4, pieces(), stueckNeu, now);
    }
  }

  /* =====================================================================
     Controls: arrow keys and the space bar, or tapping
     ===================================================================== */
  function benutze(t) {
    if (!t || talking || fenster) return;
    if (t.wer && !t.theke) {                          // do not stand right on top of the friend he talks to
      var sc = S.ort === "stadt" ? KLEIN : tiefe(S.ort, t.y), gap = 58 * sc, side = S.x < t.x ? -1 : 1;
      if (Math.abs(S.x - t.x) < gap * 0.8 && Math.abs(S.y - t.y) < 34 * sc) {
        if (frei(t.x + side * gap, S.y)) S.x = t.x + side * gap; else if (frei(t.x - side * gap, S.y)) S.x = t.x - side * gap;
      }
      dir = "seite"; flip = S.x > t.x;
    }
    if (t.rede) sprich(t.rede);
  }
  function leertaste() {                              // while walking around
    var t = nearest(hier()), door;
    if (t) { benutze(t); return; }
    door = naheTuer();
    if (door) { hinein(door); return; }
    zeigeMenu();                                      // nobody near: Sweetheart looks into his bag
  }
  var KEYS = { ArrowLeft: "left", ArrowRight: "right", ArrowUp: "up", ArrowDown: "down" };
  function isSpace(e) { return e.key === " " || e.key === "Spacebar" || e.code === "Space"; }

  document.addEventListener("keydown", function (e) {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    var k = String(e.key), arrow = KEYS[k];
    if (!arrow && !isSpace(e)) return;
    if (fenster) {
      var list = knoepfe(), at = list.indexOf(document.activeElement);
      e.preventDefault();
      if (isSpace(e)) { if (!e.repeat) (at >= 0 ? list[at] : list[0]).click(); return; }
      if (fenster === "buch" && (arrow === "up" || arrow === "down")) { $("buch").querySelector(".spiel__panel").scrollTop += arrow === "down" ? 80 : -80; return; }
      if (!list.length) return;
      at = at < 0 ? 0 : (at + (arrow === "right" || arrow === "down" ? 1 : list.length - 1)) % list.length;
      list[at].focus();
      return;
    }
    if (!S) return;
    e.preventDefault();
    if (talking) {
      if (isSpace(e)) { if (!e.repeat) vor(); }
      else if (wait === "wahl" && (arrow === "down" || arrow === "up")) { wahlIndex = (wahlIndex + (arrow === "down" ? 1 : optionen.length - 1)) % optionen.length; markiere(); }
      return;
    }
    if (arrow) { held[arrow] = true; return; }
    if (!e.repeat) leertaste();
  });
  document.addEventListener("keyup", function (e) {
    var name = KEYS[e.key];
    if (name) held[name] = false;
    if (isSpace(e) && S) e.preventDefault();           // a focused button must not be clicked a second time
  });
  window.addEventListener("blur", function () { held = {}; });

  /* Tap or click: on somebody = go there and talk, on a door = go in, on the floor = walk there. */
  canvas.addEventListener("pointerdown", function (e) {
    e.preventDefault();
    if (!S || fenster) return;
    if (talking) { if (wait === "zeile") vor(); return; }
    var r = canvas.getBoundingClientRect();
    var x = (e.clientX - r.left) / r.width * W + cam.x, y = (e.clientY - r.top) / r.height * H + cam.y;
    var hit = null, best = S.ort === "stadt" ? 64 : 80, o = ORTE[S.ort];
    hier().forEach(function (t) {
      var d = Math.hypot(t.x - x, (t.y - (t.wer ? 60 : 20)) - y);
      if (d < best) { best = d; hit = t; }
    });
    if (hit) {
      var id = hit.id, top = S.ort === "stadt" ? 0 : (o.mauern[0][3] + 12);
      // stand beside a person (not on their feet), in front of a thing
      ziel = { x: hit.x + (hit.wer ? (S.x < hit.x ? -62 : 62) * (S.ort === "stadt" ? KLEIN : 1) : 0), y: Math.max(hit.y + (hit.wer ? 8 : 26), top), nah: true, then: function () {
        var t = hier().filter(function (q) { return q.id === id; })[0];
        if (t && Math.hypot(t.x - S.x, t.y - S.y) < reichweite() * 1.6) benutze(t);
      } };
      return;
    }
    if (S.ort === "stadt") {
      var door = null;
      TUEREN.forEach(function (t) { if (Math.abs(x - t.x) < 70 && (t.unten ? y > t.y - 60 : (y > t.y - 140 && y < t.y + 30))) door = t; });
      if (door) { ziel = { x: door.x, y: door.y + (door.unten ? -24 : 24), nah: true, then: function () { var d = naheTuer(); if (d) hinein(d); } }; return; }
    } else if (y > 560 && x > o.aus[0] - 30 && x < o.aus[1] + 30) { ziel = { x: (o.aus[0] + o.aus[1]) / 2, y: 588, nah: true, then: hinaus }; return; }
    ziel = { x: x, y: y };
  });

  document.addEventListener("click", function (e) {
    var t = e.target, b = t.closest ? t.closest("button, a.btn") : null;
    if (!b) return;
    if (b.hasAttribute("data-wahl")) { wahlIndex = Number(b.getAttribute("data-wahl")); waehle(wahlIndex); return; }
    if (b.hasAttribute("data-teil")) { komp[b.getAttribute("data-teil")] = Number(b.getAttribute("data-nr")); kompZeigen(); return; }
    var id = b.id;
    if (id === "neu-spiel" || id === "menu-neu") {
      if (!b.classList.contains("ist-sicher") && (id === "menu-neu" || laden())) { b.classList.add("ist-sicher"); b.textContent = "Wirklich von vorn beginnen? Nochmals drücken"; return; }
      beginne(neu(), true);
    } else if (id === "weiter-spiel") { var old = laden(); beginne(old || neu(), !old); }
    else if (id === "stueck-weiter") { stueckNeu = null; zeige(null); weiter(); }
    else if (id === "kapitel-weiter") { zeige(null); weiter(); }
    else if (id === "spieltipp-nein") { zeige(null); weiter(); }
    else if (id === "buch-knopf" || id === "menu-buch") { if (!talking) zeigeBuch(false); }
    else if (id === "buch-zu") { zeige(null); if (buchWeiter) { buchWeiter = false; weiter(); } }
    else if (id === "menu-zu") zeige(null);
    else if (id === "menu-knopf" || id === "hud") zeigeMenu();
    else if (id === "komp-sagen") kompFertig(true);
    else if (id === "komp-zurueck") kompFertig(false);
    else if (id === "ende-weiter") { zeige(null); weiter(); }
    else if (id === "miniende-nochmal") beginne(neu(), true);
    else if (id === "weiter") vor();
    if (!fenster) canvas.focus({ preventScroll: true });
  });
  $("dialog").addEventListener("pointerdown", function (e) { if (wait === "zeile" && !(e.target.closest && e.target.closest("button"))) { e.preventDefault(); vor(); } });
  window.addEventListener("pagehide", function () { if (S && !talking && !fenster) speichern(); });

  /* The page as the mini game of the cookie card, or as the big story reached from DARLINGS World. */
  if (MINI) {
    document.title = "Sweetheart – Ein ganz besonderer Tag – DARLINGS Cookies";
    $("titel").textContent = "Sweetheart – Ein ganz besonderer Tag";
    Array.prototype.forEach.call(document.querySelectorAll(".spiel__back, .sh__zurueck"), function (a) { a.href = "../index.html#cookies"; a.textContent = "Zurück zu den Cookies"; });
    $("start-titel").textContent = "Ein ganz besonderer Tag";
    $("start-text").textContent = "In drei Tagen feiern die DARLINGS ihr grosses Fest. Sweetheart besucht seine Freunde und findet heraus, was sie vorhaben. Hör gut zu, schau genau hin und entscheide selbst.";
    $("start-dauer").textContent = "Ein kurzes Abenteuer, keine Punkte, keine Uhr. Es gibt kein Richtig und kein Falsch.";
    $("start-welt").hidden = false;
    $("neu-spiel").textContent = "Spielen";
  }

  /* ---------- starting ---------- */
  function beginne(state, fresh) {
    S = state; stack = []; talking = false; wait = null; pose = null; wasAt = null; miniFertig = false;
    if (!frei(S.x, S.y)) {                          // a save from another map version: put him somewhere he can stand
      if (S.ort === "stadt") { S.x = 640 * M; S.y = 1000 * M; }
      else { S.x = (ORTE[S.ort].aus[0] + ORTE[S.ort].aus[1]) / 2; S.y = 556; }
    }
    $("dialog").hidden = true;
    $("spielfeld").hidden = false; $("hud").hidden = false;
    zeige(null);
    if (fresh) {
      var kq = query("kapitel"), ort = query("ort");
      if (kq !== "" && G.KAPITEL[Number(kq)]) { G.springe(S, Number(kq), query("pfad") || "1"); if (query("fest")) S.f.fest_zwang = query("fest"); }
      if (ORTE[ort] && ort !== "stadt") { S.ort = ort; S.x = (ORTE[ort].aus[0] + ORTE[ort].aus[1]) / 2; S.y = 556; }
      if (query("fest")) S.f.fest_zwang = query("fest");
    }
    showSide(); speichern(); tasten();
    canvas.focus({ preventScroll: true });
    if (fresh && !query("ort") && (query("kapitel") !== "" || (S.k === 0 && !S.f.prolog))) zeigeKapitel(S.k);
    else if (fresh && S.ort !== "stadt") { var auto = G.betreten(S.ort, S.k, S.f, hat); if (auto) sprich(auto); }
  }

  /* ---------- ?auto=…: the story plays by itself (for testing) ---------- */
  var botAt = 0, botWait = 0, botWords = [], botDone = false, botLog = [], botLeer = 0;
  function botBericht(kopf) {
    botDone = true;
    document.title = kopf;
    var out = document.createElement("pre"); out.id = "auto-bericht";
    out.textContent = kopf + " | Kapitel " + S.k + " | Herz: " + pieces().length + "/8 | Fest: " + G.festArt(S.f) + " (glanz " + (S.f.p_glanz || 0) + ", wir " + (S.f.p_wir || 0) + ", frei " + (S.f.p_frei || 0) + ", klein " + (S.f.p_klein || 0) + ")" +
      " | Ende: " + (S.f.ende ? "ja" : "nein") + " | Tasche: " + S.tasche.join(",") + " | Buch: " + Object.keys(S.notizen).map(function (k) { return k + ":" + S.notizen[k].length; }).join(" ") +
      (query("log") ? "\n" + botLog.join("\n") : "\n" + botLog.filter(function (l) { return l.indexOf("(nicht da)") !== -1 || l.indexOf("FEHLER") !== -1; }).join("\n"));
    document.body.appendChild(out);
  }
  function botFehler(err) { botLog.push("FEHLER " + (err && err.message)); botBericht("AUTO FEHLER"); }
  function bot(now) {
    if (botDone || now < botWait) return;
    if (HALT && fenster === HALT && (HALT !== "kapitel" || HALTK < 0 || S.k === HALTK)) { botDone = true; return; }
    if (HALTK >= 0 && !HALT && S.k === HALTK && !fenster && !talking) { botDone = true; return; }
    botWait = now + 420 / TEMPO;
    if (fenster === "start") { beginne(neu(), true); return; }
    if (fenster === "stueck") { botLog.push("Stück: " + stueckNeu); $("stueck-weiter").click(); return; }
    if (fenster === "kapitel") { botLog.push("== Kapitel " + S.k); $("kapitel-weiter").click(); return; }
    if (fenster === "spieltipp") { $("spieltipp-nein").click(); return; }
    if (fenster === "buch") { $("buch-zu").click(); return; }
    if (fenster === "kompliment") {
      var want = G.AUTOKOMP[AUTO] || [], pick = 0;
      kompMitte.forEach(function (m, i) { if (m.id === want[1] && !(m.id === "schleife" && S.f.f_schleife)) pick = i; });
      komp.m = pick; komp.a = want[0] || 0; komp.s = want[2] || 0; kompZeigen(); $("komp-sagen").click(); return;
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
        if (chosen < 0) { chosen = optionen.length - 1; botLeer++; if (botLeer > 40) { botLog.push("FEHLER Schleife bei: " + val(optionen[chosen].t)); botBericht("AUTO FEHLER"); return; } }
        else botLeer = 0;
        botLog.push("  > " + val(optionen[chosen].t));
        waehle(chosen);
      }
      return;
    }
    var plan = G.AUTO[AUTO];
    if (botAt >= plan.length) { if (HALT === "buch") { zeigeBuch(false); botDone = true; return; } botBericht("AUTO fertig"); return; }
    var st = plan[botAt++];
    botWords = (st[2] || []).slice(); botLeer = 0;
    if (S.ort !== st[0]) {
      if (st[0] === "stadt") wechsel("stadt", 640 * M, 1000 * M, true);
      else wechsel(st[0], (ORTE[st[0]].aus[0] + ORTE[st[0]].aus[1]) / 2, 556);
      if (talking || fenster) { botAt--; return; }       // something started by itself: finish it first, then do this step
    }
    if (!st[1]) return;
    var t = hier().filter(function (q) { return q.id === st[1]; })[0];
    botLog.push("K" + S.k + " " + st[0] + " / " + st[1] + (t ? "" : " (nicht da)"));
    if (!t) return;
    S.x = t.x - 24; S.y = Math.max(t.y + 16, S.ort === "stadt" ? 0 : ORTE[S.ort].mauern[0][3] + 14);
    benutze(t);
  }

  /* ---------- go ---------- */
  $("weiter-spiel").hidden = !laden();
  $("alt-hinweis").hidden = !!laden() || !altesSpiel();
  $("hud").hidden = true;
  zeige("start", laden() ? "weiter-spiel" : "neu-spiel");
  if (query("weiter") === "1" && laden()) beginne(laden(), false);      // for testing: carry on from the saved story at once
  else if (query("ort") || query("kapitel") !== "" || AUTO) beginne(neu(), true);
  window.requestAnimationFrame(tick);
})();
