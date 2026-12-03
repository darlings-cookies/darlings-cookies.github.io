/* =====================================================================
   DARLINGS Together – the core (canvas, layout, keys, pictures, sound)

   The picture always fills the stage. Its short side is 600 units long,
   so a phone held upright is 600 wide and a laptop is 600 high; every
   screen lays itself out inside TG.V (the whole picture) and TG.V.P (the
   part the glass buttons on a phone do not cover).

   Keys: only the arrow keys and the space bar. Inside the game they are
   called "l", "r", "u", "d" and "s".
   ===================================================================== */
(function () {
  "use strict";

  var TG = window.TG = window.TG || {};
  var Q = window.location.search;
  TG.PROBE = /[?&]probe=1/.test(Q);
  TG.AUTO = /[?&]auto=1/.test(Q);
  TG.TEMPO = (function () { var m = /[?&]tempo=(\d+)/.exec(Q); return m ? Math.max(1, Math.min(12, Number(m[1]))) : 1; })();
  TG.INK = "#3A1D12";
  TG.PAPER = "#FFF6E1";
  TG.GOLD = "#F2B632";
  TG.FONT = '"Bagel Fat One", "Arial Rounded MT Bold", sans-serif';
  TG.BODY = '"Andika", Verdana, sans-serif';

  var stage = document.getElementById("buehne");
  var canvas = document.getElementById("together");
  var ctx = canvas.getContext("2d");
  var T = window.DarlingsTasten || null;
  TG.touch = !!(T && T.touch);
  TG.ctx = ctx;
  TG.canvas = canvas;
  TG.stage = stage;

  /* ---------- size and layout ---------- */
  var V = TG.V = { w: 960, h: 600, k: 1, hoch: false, cw: 960, ch: 600, dpr: 1, P: { x: 0, y: 0, w: 960, h: 600 } };
  TG.voll = TG.touch;

  function groesse() {
    var dpr = Math.min(2, window.devicePixelRatio || 1), w, h;
    if (TG.touch && TG.voll) { w = window.innerWidth; h = window.innerHeight; }
    else { var r = stage.getBoundingClientRect(); w = r.width; h = r.height; }
    w = Math.max(240, Math.round(w)); h = Math.max(240, Math.round(h));
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    }
    V.dpr = dpr; V.cw = w; V.ch = h;
    V.hoch = h > w * 1.05;
    if (V.hoch) { V.w = 600; V.h = 600 * h / w; } else { V.h = 600; V.w = 600 * w / h; }
    V.k = w / V.w;
    var P = { x: 0, y: 0, w: V.w, h: V.h };
    V.tb = 0;
    if (TG.touch && TG.voll) {
      /* the glass buttons: same size formula as css/spiel-tasten.css */
      var t = Math.max(52, Math.min(78, 0.13 * Math.min(w, h)));
      V.tb = (2 * t + 8 + 14 + 14) / V.k;
      if (V.hoch) P.h = V.h - (2 * t + 8 + 14 + 14) / V.k;
      else {
        var L = (3 * t + 16 + 14 + 10) / V.k, R = (2.3 * t + 36 + 14 + 10) / V.k;
        P.x = L; P.w = Math.max(420, V.w - L - R);
        if (P.x + P.w > V.w) P.x = (V.w - P.w) / 2;
      }
    }
    V.P = P;
    if (TG.touch && T) T.voll(stage, TG.voll);
  }
  TG.groesse = groesse;
  window.addEventListener("resize", function () { setTimeout(groesse, 30); });
  window.addEventListener("orientationchange", function () { setTimeout(groesse, 300); });

  /* ---------- pictures ---------- */
  var cache = {};
  TG.bild = function (p) {
    if (!p) return null;
    if (!cache[p]) { var i = new Image(); i.decoding = "async"; i.src = "../images/" + p; cache[p] = i; }
    return cache[p];
  };
  TG.ok = function (i) { return !!(i && i.complete && i.naturalWidth > 0); };

  /* ---------- the characters ----------
     strip: four poses side by side (320 high); kopf: four heads (260 high).
     The moods name the pose to use. Sweetheart has single pictures. */
  TG.FIG = {
    gs: { id: "golden-standard", name: "Gold Standard", farbe: "#F2B632", strip: "spiel/sh/golden-standard-figur.webp", fw: 278,
      kopf: "spiel/sh/golden-standard-kopf.webp", kw: 257,
      fm: { froh: 0, spricht: 1, lacht: 2, traurig: 3, denkt: 3 }, km: { froh: 0, lacht: 1, traurig: 2, denkt: 3, spricht: 0 },
      aktion: "spiel/gs/gs-zeigt.webp", kann: "organisiert und verteilt Aufgaben", stark: "plant alles", faehig: "organisieren",
      gabe: "Organisieren" },
    dv: { id: "dough-vinci", name: "Dough Vinci", farbe: "#8FA24B", strip: "spiel/sh/dough-vinci-figur.webp", fw: 266,
      kopf: "spiel/sh/dough-vinci-kopf.webp", kw: 248,
      fm: { froh: 0, spricht: 3, lacht: 2, traurig: 0, denkt: 0 }, km: { froh: 0, lacht: 1, traurig: 2, denkt: 3, spricht: 0 },
      aktion: "spiel/dv/dv-malt.webp", kann: "verwandelt Dinge in etwas Neues", stark: "malt und gestaltet", faehig: "verwandeln",
      gabe: "Verwandeln" },
    cn: { id: "choc-noir", name: "Choc Noir", farbe: "#5A3A2E", strip: "spiel/sh/choc-noir-figur.webp", fw: 217,
      kopf: "spiel/sh/choc-noir-kopf.webp", kw: 228,
      fm: { froh: 0, spricht: 1, lacht: 2, traurig: 0, denkt: 0 }, km: { froh: 1, lacht: 1, traurig: 3, denkt: 2, spricht: 0 },
      aktion: "spiel/dv/cn-lampe.webp", kann: "findet Spuren und geheime Wege", stark: "sucht und findet", faehig: "spuren",
      gabe: "Spuren finden" },
    bb: { id: "biscoff-break", name: "Biscoff Break", farbe: "#D9903A", strip: "spiel/sh/biscoff-break-figur.webp", fw: 286,
      kopf: "spiel/sh/biscoff-break-kopf.webp", kw: 286,
      fm: { froh: 0, spricht: 1, lacht: 2, traurig: 3, denkt: 3 }, km: { froh: 0, lacht: 1, denkt: 2, traurig: 3, spricht: 0 },
      aktion: "spiel/bb/biscoff-kurbelt.webp", kann: "baut aus allem eine Erfindung", stark: "baut und tüftelt", faehig: "erfinden",
      gabe: "Erfinden" },
    sh: { id: "the-sweetheart", name: "Sweetheart", farbe: "#F28A3C",
      posen: { froh: "spiel/sh/steht.webp", lacht: "spiel/sh/jubelt.webp", denkt: "spiel/sh/denkt.webp", traurig: "spiel/sh/besorgt.webp",
        spricht: "spiel/sh/spricht.webp", hoert: "spiel/sh/hoert-zu.webp" },
      aktion: "spiel/sh/hoert-zu-bank.webp", kann: "versteht, was andere fühlen", stark: "hört zu und tröstet", faehig: "verstehen",
      gabe: "Verstehen" },
    cc: { id: "charming-churro", name: "Charming Churro", farbe: "#D94B3B", strip: "spiel/sh/charming-churro-figur.webp", fw: 220,
      kopf: "spiel/sh/charming-churro-kopf.webp", kw: 287,
      fm: { froh: 0, spricht: 1, lacht: 2, traurig: 0, denkt: 0 }, km: { froh: 0, lacht: 1, denkt: 2, traurig: 3, spricht: 0 },
      aktion: "spiel/cc/churro-wirbel.webp", kann: "löst Probleme mit Rhythmus und Show", stark: "tanzt und unterhält", faehig: "rhythmus",
      gabe: "Rhythmus" }
  };
  TG.REIHE = ["gs", "dv", "cn", "bb", "sh", "cc"];

  /* a full figure, standing on footY, h units high */
  TG.figur = function (c, kurz, mood, cx, footY, h, flip) {
    var f = TG.FIG[kurz]; if (!f) return;
    var img, sx = 0, sw, sh;
    if (f.posen) { img = TG.bild(f.posen[mood] || f.posen.froh); if (!TG.ok(img)) return; sw = img.naturalWidth; sh = img.naturalHeight; }
    else {
      img = TG.bild(f.strip); if (!TG.ok(img)) return;
      var i = f.fm[mood] != null ? f.fm[mood] : 0;
      sw = img.naturalWidth / 4; sh = img.naturalHeight; sx = i * sw;
    }
    var w = h * sw / sh;
    c.save();
    c.translate(cx, footY);
    if (flip) c.scale(-1, 1);
    c.drawImage(img, sx, 0, sw, sh, -w / 2, -h, w, h);
    c.restore();
  };
  TG.figurBreite = function (kurz, h) {
    var f = TG.FIG[kurz]; if (!f) return h * 0.8;
    if (f.posen) return h * 0.88;
    return h * f.fw / 320;
  };

  /* a single picture standing on footY */
  TG.pose = function (c, pfad, cx, footY, h, flip, alpha) {
    var img = TG.bild(pfad); if (!TG.ok(img)) return 0;
    var w = h * img.naturalWidth / img.naturalHeight;
    c.save(); if (alpha != null) c.globalAlpha = alpha;
    c.translate(cx, footY); if (flip) c.scale(-1, 1);
    c.drawImage(img, -w / 2, -h, w, h);
    c.restore();
    return w;
  };

  /* a round head */
  TG.kopf = function (c, kurz, mood, cx, cy, d, o) {
    o = o || {};
    var f = TG.FIG[kurz]; if (!f) return;
    c.save();
    c.beginPath(); c.arc(cx, cy, d / 2, 0, Math.PI * 2);
    c.fillStyle = o.grund || mischen(f.farbe, "#FFF6E1", 0.62); c.fill();
    c.save(); c.clip();
    if (o.grau) c.globalAlpha = 0.35;
    if (f.posen) {
      var img = TG.bild(f.posen[mood] || f.posen.froh);
      if (TG.ok(img)) { var s = d * 1.05 / img.naturalHeight * 1.08, w = img.naturalWidth * s, hh = img.naturalHeight * s; c.drawImage(img, cx - w / 2, cy - d * 0.47, w, hh); }
    } else {
      var k = TG.bild(f.kopf);
      if (TG.ok(k)) {
        var i = f.km[mood] != null ? f.km[mood] : 0, sw = k.naturalWidth / 4, sh = k.naturalHeight;
        var hh2 = d * 1.12, ww = hh2 * sw / sh;
        c.drawImage(k, i * sw, 0, sw, sh, cx - ww / 2, cy - d * 0.5, ww, hh2);
      }
    }
    c.restore();
    c.lineWidth = o.rand || Math.max(3, d * 0.05); c.strokeStyle = o.farbe || TG.INK;
    c.beginPath(); c.arc(cx, cy, d / 2, 0, Math.PI * 2); c.stroke();
    if (o.grau) { c.fillStyle = "rgba(255,246,225,0.35)"; c.fill(); }
    c.restore();
  };

  function mischen(a, b, t) {
    var x = parseInt(a.slice(1), 16), y = parseInt(b.slice(1), 16);
    var r = Math.round(((x >> 16) & 255) * (1 - t) + ((y >> 16) & 255) * t);
    var g = Math.round(((x >> 8) & 255) * (1 - t) + ((y >> 8) & 255) * t);
    var bl = Math.round((x & 255) * (1 - t) + (y & 255) * t);
    return "rgb(" + r + "," + g + "," + bl + ")";
  }
  TG.mischen = mischen;

  /* ---------- drawing helpers ---------- */
  TG.rr = function (c, x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    c.beginPath();
    c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
  };
  TG.karte = function (c, x, y, w, h, o) {
    o = o || {};
    var r = o.r != null ? o.r : 18;
    if (o.schatten !== false) { c.fillStyle = "rgba(58,29,18,0.85)"; TG.rr(c, x + 4, y + 6, w, h, r); c.fill(); }
    c.fillStyle = o.fill || TG.PAPER; TG.rr(c, x, y, w, h, r); c.fill();
    c.lineWidth = o.lw || 4; c.strokeStyle = o.rand || TG.INK; TG.rr(c, x, y, w, h, r); c.stroke();
  };
  TG.cover = function (c, img, x, y, w, h, fy) {
    if (!TG.ok(img)) return false;
    var k = Math.max(w / img.naturalWidth, h / img.naturalHeight);
    var dw = img.naturalWidth * k, dh = img.naturalHeight * k;
    var ix = x + (w - dw) / 2, iy = y + (h - dh) * (fy == null ? 0.5 : fy);
    c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip();
    c.drawImage(img, ix, iy, dw, dh);
    c.restore();
    TG.RB = { x: ix, y: iy, w: dw, h: dh };
    return true;
  };
  TG.contain = function (c, img, x, y, w, h) {
    if (!TG.ok(img)) return null;
    var k = Math.min(w / img.naturalWidth, h / img.naturalHeight);
    var dw = img.naturalWidth * k, dh = img.naturalHeight * k;
    c.drawImage(img, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh);
    return { x: x + (w - dw) / 2, y: y + (h - dh) / 2, w: dw, h: dh };
  };
  /* a painted room filling the picture; evening and night are colour layers (no filters: Safari) */
  TG.raum = function (c, pfad, licht, fy) {
    var img = TG.bild(pfad);
    if (!TG.cover(c, img, 0, 0, V.w, V.h, fy == null ? 0.6 : fy)) { c.fillStyle = "#5A3324"; c.fillRect(0, 0, V.w, V.h); TG.RB = null; }
    else if (TG.SCHADEN[pfad] && !TG.heil) TG.SCHADEN[pfad](c);
    TG.licht(c, licht);
  };
  /* a point of the room picture (0 to 1 across the painting) on the screen */
  TG.bildPunkt = function (fx, fy) {
    var r = TG.RB || { x: 0, y: 0, w: V.w, h: V.h };
    return { x: r.x + fx * r.w, y: r.y + fy * r.h, s: r.w / 1448 };
  };

  /* storm damage, painted over a room until the place is saved */
  TG.heil = false;
  TG.SCHADEN = {
    // the footbridge: a barrier with a sign across the bridge, two planks gone
    "spiel/sh/ort-steg-fluss.webp": function (c) {
      var s = TG.bildPunkt(0, 0).s;
      c.save();
      c.lineJoin = "round";
      // two planks the storm tore off, floating in the stream
      [[0.635, 0.635, 0.35], [0.8, 0.915, -0.25]].forEach(function (l) {
        var p = TG.bildPunkt(l[0], l[1]);
        c.save(); c.translate(p.x, p.y); c.rotate(l[2]);
        c.fillStyle = "rgba(20,60,90,0.35)"; TG.rr(c, -62 * s, -4 * s, 124 * s, 26 * s, 8 * s); c.fill();
        c.fillStyle = "#B5743A"; TG.rr(c, -60 * s, -12 * s, 120 * s, 24 * s, 5 * s); c.fill();
        c.lineWidth = 3 * s; c.strokeStyle = TG.INK; c.stroke();
        c.strokeStyle = "rgba(58,29,18,0.5)"; c.lineWidth = 2 * s;
        c.beginPath(); c.moveTo(-48 * s, -3 * s); c.lineTo(30 * s, -3 * s); c.moveTo(-30 * s, 4 * s); c.lineTo(46 * s, 4 * s); c.stroke();
        c.restore();
      });
      // a striped barrier in front of the bridge, with a sign on top
      var e = TG.bildPunkt(0.405, 0.635), bw = 170 * s, bh = 30 * s, by = e.y - 70 * s;
      c.fillStyle = "#FFFFFF"; c.strokeStyle = TG.INK; c.lineWidth = 3 * s;
      [-1, 1].forEach(function (d) {
        c.beginPath(); c.moveTo(e.x + d * bw * 0.36, by + bh); c.lineTo(e.x + d * bw * 0.44, e.y); c.lineTo(e.x + d * bw * 0.36 + d * 8 * s, e.y); c.lineTo(e.x + d * bw * 0.3, by + bh); c.closePath();
        c.fillStyle = "#8A5A3A"; c.fill(); c.stroke();
      });
      c.save();
      TG.rr(c, e.x - bw / 2, by, bw, bh, 5 * s); c.fillStyle = "#FFFFFF"; c.fill(); c.clip();
      c.strokeStyle = "#E34B5A"; c.lineWidth = 14 * s;
      for (var k = -2; k < 10; k++) { var xx = e.x - bw / 2 + k * 30 * s; c.beginPath(); c.moveTo(xx, by + bh + 4 * s); c.lineTo(xx + 34 * s, by - 4 * s); c.stroke(); }
      c.restore();
      TG.rr(c, e.x - bw / 2, by, bw, bh, 5 * s); c.lineWidth = 3 * s; c.strokeStyle = TG.INK; c.stroke();
      var sw = 150 * s, sh = 42 * s, sy = by - sh - 6 * s;
      c.fillStyle = TG.INK; c.fillRect(e.x - 3 * s, sy + sh, 6 * s, 8 * s);
      TG.karte(c, e.x - sw / 2, sy, sw, sh, { fill: "#FFE14A", r: 9 * s, lw: 3 * s, schatten: false });
      TG.txt(c, "Gesperrt!", e.x, sy + 7 * s, 25 * s, TG.INK, "center", true);
      c.restore();
    }
  };

  /* how many lanterns already shine at the Lichterabend (0 to 6) */
  TG.lampen = 0;
  TG.licht = function (c, licht) {
    if (licht === "fest") {
      // the night Festplatz: dark while the lights are out, brighter with every step
      var dunkel = 0.7 * (1 - Math.min(6, TG.lampen) / 6);
      if (dunkel > 0.01) {
        c.fillStyle = "rgba(10,10,36," + dunkel + ")"; c.fillRect(0, 0, V.w, V.h);
      }
      return;
    }
    if (licht === "abend") {
      c.fillStyle = "rgba(255,140,60,0.16)"; c.fillRect(0, 0, V.w, V.h);
      var g = c.createLinearGradient(0, 0, 0, V.h); g.addColorStop(0, "rgba(40,20,60,0.38)"); g.addColorStop(1, "rgba(40,20,60,0.12)");
      c.fillStyle = g; c.fillRect(0, 0, V.w, V.h);
    } else if (licht === "nacht") {
      c.fillStyle = "rgba(14,16,48,0.68)"; c.fillRect(0, 0, V.w, V.h);
      var v = c.createRadialGradient(V.w / 2, V.h * 0.55, Math.min(V.w, V.h) * 0.2, V.w / 2, V.h * 0.55, Math.max(V.w, V.h) * 0.75);
      v.addColorStop(0, "rgba(10,8,30,0)"); v.addColorStop(1, "rgba(10,8,30,0.55)");
      c.fillStyle = v; c.fillRect(0, 0, V.w, V.h);
    }
  };
  TG.schleier = function (c, a) { c.fillStyle = "rgba(30,12,20," + a + ")"; c.fillRect(0, 0, V.w, V.h); };

  TG.font = function (c, size, display) { c.font = (display ? "" : "700 ") + size + "px " + (display ? TG.FONT : TG.BODY); };
  TG.txt = function (c, s, x, y, size, farbe, align, display, base) {
    TG.font(c, size, display);
    c.fillStyle = farbe || TG.INK; c.textAlign = align || "left"; c.textBaseline = base || "top";
    c.fillText(s, x, y);
  };
  /* text with a dark outline, for titles over pictures */
  TG.titel = function (c, s, x, y, size, farbe, align) {
    TG.font(c, size, true);
    c.textAlign = align || "center"; c.textBaseline = "top";
    c.lineJoin = "round"; c.lineWidth = Math.max(4, size * 0.16); c.strokeStyle = TG.INK; c.strokeText(s, x, y);
    c.fillStyle = farbe || TG.GOLD; c.fillText(s, x, y);
  };
  TG.zeilen = function (c, s, maxW, size, display) {
    TG.font(c, size, display);
    var out = [];
    String(s).split("\n").forEach(function (absatz) {
      var words = absatz.split(" "), line = "";
      words.forEach(function (w) {
        var test = line ? line + " " + w : w;
        if (c.measureText(test).width > maxW && line) { out.push(line); line = w; } else line = test;
      });
      out.push(line);
    });
    return out;
  };
  TG.wrap = function (c, s, x, y, maxW, size, farbe, align, lh, display) {
    var lines = TG.zeilen(c, s, maxW, size, display);
    lh = lh || size * 1.28;
    c.fillStyle = farbe || TG.INK; c.textAlign = align || "left"; c.textBaseline = "top";
    lines.forEach(function (l, i) { c.fillText(l, x, y + i * lh); });
    return lines.length * lh;
  };
  TG.wrapHoehe = function (c, s, maxW, size, lh, display) {
    return TG.zeilen(c, s, maxW, size, display).length * (lh || size * 1.28);
  };

  /* The instruction box at the top. Returns the y below it. */
  TG.sagBox = function (c, text, o) {
    o = o || {};
    var P = V.P;
    var w = V.hoch ? P.w - 24 - (TG.touch && TG.voll ? 60 / V.k : 0) : Math.min(980, V.w - 40);
    var x = V.hoch ? P.x + 12 : (V.w - w) / 2;
    var y = o.y != null ? o.y : 12;
    var size = o.size || (V.hoch ? 25 : 23);
    var kopf = o.wer ? (V.hoch ? 74 : 66) : 0;
    var innen = w - 32 - (kopf ? kopf + 14 : 0);
    var titelH = o.titel ? size * 1.3 : 0;
    var th = TG.wrapHoehe(c, text, innen, size);
    var h = Math.max(kopf + 20, th + titelH + 24);
    TG.karte(c, x, y, w, h, { fill: o.fill || "rgba(255,246,225,0.96)", r: 20 });
    var tx = x + 16 + (kopf ? kopf + 14 : 0);
    if (kopf) TG.kopf(c, o.wer, o.mood || "froh", x + 16 + kopf / 2, y + h / 2, kopf);
    if (o.titel) TG.txt(c, o.titel, tx, y + 12, size * 0.95, o.titelFarbe || "#B5651D", "left", true);
    TG.wrap(c, text, tx, y + 12 + titelH, innen, size, TG.INK, "left");
    return y + h;
  };

  /* a "press space" hint near the bottom */
  TG.weiter = function (c, text, y, now, cx) {
    var P = V.P;
    var s = V.hoch ? 24 : 22;
    text = text || "Weiter";
    TG.font(c, s, true);
    var w = c.measureText(text).width + 44, h = s + 22;
    var x = (cx != null ? cx : P.x + P.w / 2) - w / 2;
    y = y != null ? y : P.y + P.h - h - 16;
    var puls = 1 + Math.sin((now || 0) * 4) * 0.03;
    c.save(); c.translate(x + w / 2, y + h / 2); c.scale(puls, puls);
    TG.karte(c, -w / 2, -h / 2, w, h, { fill: TG.GOLD, r: h / 2 });
    TG.txt(c, text, 0, -s * 0.55, s, TG.INK, "center", true);
    c.restore();
    TG.zone(x, y, w, h, function () { TG.drueck("s"); });
    return y;
  };

  /* ---------- small painted and drawn things ---------- */
  var DINGE = {
    leiter: "spiel/dv/leiter.webp", koffer: "spiel/dv/koffer.webp", lampe: "spiel/dv/scheinwerfer.webp", schwamm: "spiel/dv/schwamm.webp",
    roller: "spiel/dv/roller-gross.webp", pinsel: "spiel/dv/pinsel-breit.webp", palette: "spiel/dv/palette.webp", staffelei: "spiel/dv/staffelei.webp",
    schere: "spiel/dv/schere.webp", spachtel: "spiel/dv/spachtel.webp", farbtopf: "spiel/dv/topf-gelb.webp", rahmen: "spiel/dv/rahmen-zier.webp",
    lichterkette: "spiel/gs/dinge/deko-lichterkette.webp", wandlampe: "spiel/gs/dinge/deko-wandlampe.webp", hocker: "spiel/gs/dinge/st-hocker.webp",
    holzkiste: "spiel/gs/dinge/d-kiste.webp", tafel: "spiel/gs/dinge/deko-tafel.webp", gitter: "spiel/gs/dinge/st-kuehlgitter.webp",
    croissant: "spiel/gs/dinge/d-croissant.webp", tasse: "spiel/gs/dinge/d-cappuccino.webp", limonade: "spiel/gs/dinge/d-limonade.webp",
    milch: "spiel/gs/dinge/d-milch.webp", kuchen: "spiel/gs/dinge/kuchen.webp", blumen: "spiel/gs/dinge/deko-hortensie.webp",
    fruehstueck: "spiel/gs/dinge/d-fruehstueck.webp", pancakes: "spiel/gs/dinge/d-pancakes.webp"
  };
  TG.DINGE = DINGE;

  TG.ding = function (c, name, cx, cy, s) {
    if (DINGE[name]) {
      var img = TG.bild(DINGE[name]);
      if (TG.ok(img)) { TG.contain(c, img, cx - s / 2, cy - s / 2, s, s); return; }
      return;
    }
    var f = ICON[name]; if (!f) f = ICON.stern;
    c.save(); c.translate(cx, cy); c.scale(s / 64, s / 64); c.translate(-32, -32);
    c.lineJoin = "round"; c.lineCap = "round"; c.strokeStyle = TG.INK; c.lineWidth = 3.5;
    f(c);
    c.restore();
  };
  function fs(c, fill) { c.fillStyle = fill; c.fill(); c.stroke(); }
  var ICON = {
    seil: function (c) {
      ["#D9A25A", "#C8873F", "#B5743A"].forEach(function (col, i) { c.beginPath(); c.ellipse(32, 26 + i * 8, 20 - i * 2, 9, 0, 0, Math.PI * 2); fs(c, col); });
      c.beginPath(); c.moveTo(48, 44); c.quadraticCurveTo(58, 52, 50, 60); c.lineWidth = 6; c.stroke(); c.lineWidth = 3.5;
    },
    rad: function (c) {
      c.beginPath(); c.arc(32, 32, 24, 0, Math.PI * 2); fs(c, "#5A3324");
      c.beginPath(); c.arc(32, 32, 17, 0, Math.PI * 2); fs(c, "#E8C48A");
      for (var i = 0; i < 6; i++) { var a = i * Math.PI / 3; c.beginPath(); c.moveTo(32, 32); c.lineTo(32 + Math.cos(a) * 17, 32 + Math.sin(a) * 17); c.stroke(); }
      c.beginPath(); c.arc(32, 32, 5, 0, Math.PI * 2); fs(c, "#B9BEC6");
    },
    hammer: function (c) {
      c.save(); c.translate(32, 32); c.rotate(-0.6);
      TG.rr(c, -4, -6, 8, 34, 3); fs(c, "#C8873F");
      TG.rr(c, -16, -18, 32, 14, 3); fs(c, "#8A96A6");
      c.restore();
    },
    zahnrad: function (c) {
      c.beginPath();
      for (var i = 0; i < 16; i++) { var a = i * Math.PI / 8, r = i % 2 ? 19 : 25; c.lineTo(32 + Math.cos(a) * r, 32 + Math.sin(a) * r); }
      c.closePath(); fs(c, "#B9BEC6");
      c.beginPath(); c.arc(32, 32, 7, 0, Math.PI * 2); fs(c, "#FFF6E1");
    },
    blitz: function (c) { c.beginPath(); c.moveTo(36, 4); c.lineTo(14, 36); c.lineTo(30, 36); c.lineTo(24, 60); c.lineTo(50, 24); c.lineTo(34, 24); c.closePath(); fs(c, "#FFD23F"); },
    schalter: function (c) {
      TG.rr(c, 12, 8, 40, 48, 6); fs(c, "#D9D2C4");
      TG.rr(c, 24, 18, 16, 28, 4); fs(c, "#5A3324");
      TG.rr(c, 26, 20, 12, 12, 3); fs(c, "#E34B5A");
    },
    fahrrad: function (c) {
      c.lineWidth = 3.5;
      [[16, 42], [48, 42]].forEach(function (p) { c.beginPath(); c.arc(p[0], p[1], 12, 0, Math.PI * 2); fs(c, "rgba(255,255,255,0.4)"); });
      c.beginPath(); c.moveTo(16, 42); c.lineTo(28, 24); c.lineTo(44, 24); c.lineTo(48, 42); c.moveTo(28, 24); c.lineTo(34, 42); c.lineTo(44, 24); c.strokeStyle = "#E34B5A"; c.lineWidth = 4; c.stroke();
      c.strokeStyle = TG.INK; c.lineWidth = 3.5; c.beginPath(); c.moveTo(24, 20); c.lineTo(32, 20); c.stroke(); c.beginPath(); c.moveTo(44, 24); c.lineTo(42, 14); c.lineTo(50, 14); c.stroke();
    },
    platte: function (c) {
      TG.rr(c, 8, 14, 48, 36, 6); fs(c, "#8A96A6");
      c.beginPath(); c.arc(32, 32, 12, 0, Math.PI * 2); fs(c, "#E8573A");
      c.beginPath(); c.arc(32, 32, 6, 0, Math.PI * 2); c.stroke();
      c.strokeStyle = "rgba(255,120,60,0.8)"; c.beginPath(); c.moveTo(24, 10); c.quadraticCurveTo(20, 4, 26, 0); c.moveTo(40, 10); c.quadraticCurveTo(36, 4, 42, 0); c.stroke();
    },
    schirm: function (c) {
      c.beginPath(); c.moveTo(6, 30); c.quadraticCurveTo(32, -4, 58, 30); c.quadraticCurveTo(51, 24, 45, 30); c.quadraticCurveTo(38, 24, 32, 30); c.quadraticCurveTo(26, 24, 19, 30); c.quadraticCurveTo(13, 24, 6, 30); fs(c, "#4E89C9");
      c.beginPath(); c.moveTo(32, 30); c.lineTo(32, 52); c.quadraticCurveTo(32, 58, 26, 56); c.stroke();
    },
    note: function (c) {
      c.lineWidth = 5; c.beginPath(); c.moveTo(24, 46); c.lineTo(24, 12); c.lineTo(50, 6); c.lineTo(50, 40); c.stroke();
      c.lineWidth = 3.5;
      c.beginPath(); c.ellipse(17, 47, 9, 7, 0, 0, Math.PI * 2); fs(c, "#D94B3B");
      c.beginPath(); c.ellipse(43, 41, 9, 7, 0, 0, Math.PI * 2); fs(c, "#D94B3B");
    },
    stern: function (c) {
      c.beginPath();
      for (var i = 0; i < 10; i++) { var a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 11 : 26; c.lineTo(32 + Math.cos(a) * r, 33 + Math.sin(a) * r); }
      c.closePath(); fs(c, "#FFD23F");
    },
    herz: function (c) { c.beginPath(); c.moveTo(32, 56); c.bezierCurveTo(10, 40, 6, 28, 12, 18); c.bezierCurveTo(18, 8, 30, 10, 32, 20); c.bezierCurveTo(34, 10, 46, 8, 52, 18); c.bezierCurveTo(58, 28, 54, 40, 32, 56); fs(c, "#E34B5A"); },
    lupe: function (c) {
      c.lineWidth = 8; c.beginPath(); c.moveTo(38, 38); c.lineTo(56, 56); c.stroke(); c.lineWidth = 3.5;
      c.beginPath(); c.arc(26, 26, 17, 0, Math.PI * 2); fs(c, "#CDEBF5");
      c.strokeStyle = "#E2B13C"; c.lineWidth = 4; c.beginPath(); c.arc(26, 26, 17, 0, Math.PI * 2); c.stroke();
    },
    fuss: function (c) {
      [[20, 40, -0.3], [42, 24, 0.2]].forEach(function (f) {
        c.save(); c.translate(f[0], f[1]); c.rotate(f[2]);
        c.beginPath(); c.ellipse(0, 4, 7, 11, 0, 0, Math.PI * 2); fs(c, "#7A4A2C");
        for (var i = 0; i < 4; i++) { c.beginPath(); c.arc(-6 + i * 4, -10 - (i === 1 || i === 2 ? 1 : 0), 2.2, 0, Math.PI * 2); c.fillStyle = "#7A4A2C"; c.fill(); }
        c.restore();
      });
    },
    zettel: function (c) {
      c.save(); c.translate(32, 32); c.rotate(-0.12);
      c.beginPath(); c.moveTo(-18, -24); c.lineTo(18, -24); c.lineTo(18, 16); c.lineTo(8, 26); c.lineTo(-18, 26); c.closePath(); fs(c, "#FFF8DC");
      c.lineWidth = 2.5; for (var i = 0; i < 4; i++) { c.beginPath(); c.moveTo(-12, -14 + i * 9); c.lineTo(i === 3 ? 2 : 12, -14 + i * 9); c.stroke(); }
      c.restore();
    },
    schluessel: function (c) {
      c.beginPath(); c.arc(20, 32, 11, 0, Math.PI * 2); fs(c, "#E2B13C");
      c.beginPath(); c.arc(20, 32, 4, 0, Math.PI * 2); fs(c, "#FFF6E1");
      TG.rr(c, 30, 28, 26, 8, 2); fs(c, "#E2B13C");
      c.beginPath(); c.rect(46, 36, 4, 8); c.rect(52, 36, 4, 6); fs(c, "#E2B13C");
    },
    ventilator: function (c) {
      c.beginPath(); c.arc(32, 30, 24, 0, Math.PI * 2); fs(c, "rgba(220,235,245,0.9)");
      for (var i = 0; i < 3; i++) { c.save(); c.translate(32, 30); c.rotate(i * Math.PI * 2 / 3); c.beginPath(); c.ellipse(0, -11, 7, 12, 0.3, 0, Math.PI * 2); fs(c, "#4E89C9"); c.restore(); }
      c.beginPath(); c.arc(32, 30, 4, 0, Math.PI * 2); fs(c, "#B9BEC6");
      c.beginPath(); c.moveTo(32, 54); c.lineTo(32, 60); c.moveTo(22, 61); c.lineTo(42, 61); c.stroke();
    },
    feder: function (c) {
      c.lineWidth = 4.5; c.strokeStyle = "#8A96A6";
      c.beginPath(); c.moveTo(20, 56); for (var i = 0; i < 7; i++) c.lineTo(i % 2 ? 20 : 44, 50 - i * 7); c.lineTo(32, 4); c.stroke();
      c.lineWidth = 1.5; c.strokeStyle = TG.INK; c.stroke();
    },
    kabel: function (c) {
      c.lineWidth = 4; c.beginPath(); c.moveTo(8, 50); c.bezierCurveTo(20, 20, 30, 60, 40, 34); c.stroke();
      TG.rr(c, 36, 18, 18, 18, 4); fs(c, "#F2F2F2");
      c.beginPath(); c.moveTo(54, 22); c.lineTo(60, 22); c.moveTo(54, 32); c.lineTo(60, 32); c.stroke();
    },
    laterne: function (c) {
      c.beginPath(); c.moveTo(32, 2); c.lineTo(32, 10); c.stroke();
      TG.rr(c, 22, 8, 20, 6, 2); fs(c, TG.INK);
      c.beginPath(); c.ellipse(32, 34, 20, 22, 0, 0, Math.PI * 2); fs(c, "#F28A3C");
      c.lineWidth = 2; c.beginPath(); c.ellipse(32, 34, 9, 22, 0, 0, Math.PI * 2); c.stroke(); c.lineWidth = 3.5;
      TG.rr(c, 22, 54, 20, 6, 2); fs(c, TG.INK);
    },
    buch: function (c) {
      TG.rr(c, 12, 8, 40, 50, 4); fs(c, "#8E3B46");
      c.beginPath(); c.rect(12, 8, 8, 50); fs(c, "#5A2A33");
      c.save(); c.translate(36, 30); c.scale(0.4, 0.4); c.translate(-32, -32); ICON.stern(c); c.restore();
    },
    tor: function (c) {
      c.beginPath(); c.moveTo(14, 60); c.lineTo(14, 26); c.quadraticCurveTo(32, 2, 50, 26); c.lineTo(50, 60); c.closePath(); fs(c, "#7A4A2C");
      c.lineWidth = 2.5; c.beginPath(); c.moveTo(32, 12); c.lineTo(32, 60); c.stroke();
      c.beginPath(); c.arc(40, 40, 2.5, 0, Math.PI * 2); c.fillStyle = "#FFD23F"; c.fill();
    },
    kiste: function (c) {
      TG.rr(c, 8, 20, 48, 36, 4); fs(c, "#C8873F");
      c.beginPath(); c.moveTo(8, 32); c.lineTo(56, 32); c.moveTo(8, 44); c.lineTo(56, 44); c.stroke();
      c.beginPath(); c.moveTo(6, 20); c.lineTo(20, 8); c.lineTo(58, 8); c.lineTo(58, 20); c.closePath(); fs(c, "#D9A25A");
    },
    brett: function (c) {
      c.save(); c.translate(32, 32); c.rotate(-0.35);
      TG.rr(c, -28, -8, 56, 16, 3); fs(c, "#C8873F");
      c.lineWidth = 2; c.beginPath(); c.moveTo(-20, -2); c.lineTo(10, -2); c.moveTo(-6, 3); c.lineTo(20, 3); c.stroke();
      c.restore();
    }
  };
  TG.ICON = ICON;

  /* ---------- keys ---------- */
  var MAP = { ArrowLeft: "l", ArrowRight: "r", ArrowUp: "u", ArrowDown: "d", " ": "s", Spacebar: "s", Left: "l", Right: "r", Up: "u", Down: "d" };
  var CODE = { 37: "l", 39: "r", 38: "u", 40: "d", 32: "s" };
  var unten = TG.unten = {};
  function keyName(e) { return MAP[e.key] || CODE[e.keyCode] || null; }
  document.addEventListener("keydown", function (e) {
    var k = keyName(e); if (!k) return;
    if (e.target && /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
    e.preventDefault();
    TG.audioAn();
    var wieder = !!unten[k] || e.repeat;
    unten[k] = true;
    TG.taste(k, true, wieder);
  });
  document.addEventListener("keyup", function (e) {
    var k = keyName(e); if (!k) return;
    unten[k] = false;
    TG.taste(k, false, false);
  });
  window.addEventListener("blur", function () { Object.keys(unten).forEach(function (k) { unten[k] = false; }); });
  TG.taste = function (k, down, wieder) {
    var s = TG.szene;
    if (s && s.key) { try { s.key(k, down, wieder); } catch (err) { TG.fehler = String(err && err.stack || err); } }
  };
  /* a key press made by the game itself (tapping, test runs) */
  TG.drueck = function (k) { unten[k] = true; TG.taste(k, true, false); unten[k] = false; TG.taste(k, false, false); };
  TG.halte = function (k, an) { if (!!unten[k] === !!an) return; unten[k] = !!an; TG.taste(k, !!an, false); };

  /* ---------- tapping ---------- */
  var zonen = [];
  TG.zone = function (x, y, w, h, fn) { zonen.push({ x: x, y: y, w: w, h: h, fn: fn }); };
  canvas.addEventListener("pointerdown", function (e) {
    TG.audioAn();
    var r = canvas.getBoundingClientRect();
    var x = (e.clientX - r.left) / r.width * V.w, y = (e.clientY - r.top) / r.height * V.h;
    for (var i = zonen.length - 1; i >= 0; i--) {
      var z = zonen[i];
      if (x >= z.x && x <= z.x + z.w && y >= z.y && y <= z.y + z.h) { e.preventDefault(); try { z.fn(x, y); } catch (err) { TG.fehler = String(err); } return; }
    }
  });

  /* ---------- sound (made on the spot, no files) ---------- */
  var AC = null;
  TG.tonAn = true;
  TG.audioAn = function () {
    if (AC || !TG.tonAn) return;
    try { var A = window.AudioContext || window.webkitAudioContext; if (A) AC = new A(); } catch (e) { AC = null; }
  };
  function piep(freq, dauer, typ, laut, wann) {
    if (!AC || !TG.tonAn) return;
    try {
      var t = AC.currentTime + (wann || 0);
      var o = AC.createOscillator(), g = AC.createGain();
      o.type = typ || "sine"; o.frequency.setValueAtTime(freq, t);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(laut || 0.12, t + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dauer);
      o.connect(g); g.connect(AC.destination); o.start(t); o.stop(t + dauer + 0.05);
    } catch (e) {}
  }
  TG.ton = function (was, x) {
    if (was === "tick") piep(660, 0.06, "triangle", 0.06);
    else if (was === "wahl") piep(520, 0.09, "triangle", 0.09);
    else if (was === "gut") { piep(660, 0.12, "triangle", 0.1); piep(880, 0.16, "triangle", 0.1, 0.09); }
    else if (was === "falsch") { piep(300, 0.14, "sawtooth", 0.05); piep(240, 0.18, "sawtooth", 0.05, 0.1); }
    else if (was === "fertig") { [523, 659, 784, 1047].forEach(function (f, i) { piep(f, 0.22, "triangle", 0.1, i * 0.11); }); }
    else if (was === "beat") piep(120, 0.09, "sine", 0.18);
    else if (was === "hihat") piep(3200, 0.03, "square", 0.02);
    else if (was === "note") piep(x || 440, 0.18, "triangle", 0.11);
    else if (was === "plopp") piep(180 + Math.random() * 80, 0.1, "sine", 0.12);
  };

  /* ---------- the saved game ---------- */
  var KEY = "darlings-together-v1";
  function leer() { return { v: 1, wege: {}, finale: false, modus: 1, gesehen: false }; }
  TG.lesen = function () {
    var o = leer();
    try {
      var raw = JSON.parse(window.localStorage.getItem(KEY) || "null");
      if (raw && typeof raw === "object") {
        if (raw.wege && typeof raw.wege === "object") Object.keys(raw.wege).forEach(function (m) {
          var w = raw.wege[m]; if (!w || typeof w !== "object") return;
          o.wege[m] = {}; Object.keys(w).forEach(function (k) { if (TG.FIG[k] && w[k]) o.wege[m][k] = true; });
        });
        o.finale = !!raw.finale; o.modus = raw.modus === 2 ? 2 : 1; o.gesehen = !!raw.gesehen;
        if (raw.ton === false) TG.tonAn = false;
      }
    } catch (e) {}
    return o;
  };
  TG.speichern = function () {
    try { var o = JSON.parse(JSON.stringify(TG.save)); o.ton = TG.tonAn; window.localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) {}
  };
  TG.save = TG.lesen();

  /* ---------- scenes and the loop ---------- */
  TG.szene = null;
  TG.go = function (s) {
    Object.keys(unten).forEach(function (k) { unten[k] = false; });
    TG.szene = s;
    if (s && s.start) { try { s.start(); } catch (err) { TG.fehler = String(err && err.stack || err); } }
    TG.tastenFuer(s);
  };
  TG.tastenFuer = function (s) {
    if (!T || !TG.touch) return;
    if (!TG.voll) { T.aus(); return; }
    var cfg = (s && s.tasten) || { pfeile: "alle", leer: "Weiter" };
    T.zeige({ pfeile: cfg.pfeile, leer: cfg.leer, ziel: document.body });
  };
  var last = 0;
  TG.zeit = 0;
  function frame(t) {
    var dt = Math.min(0.05, Math.max(0, (t - last) / 1000)); last = t;
    dt *= TG.TEMPO;
    TG.zeit += dt;
    var s = TG.szene;
    if (s) {
      try {
        if (TG.AUTO && s.auto) s.auto(dt);
        if (s.update) s.update(dt);
      } catch (err) { TG.fehler = String(err && err.stack || err); }
    }
    ctx.setTransform(V.dpr * V.k, 0, 0, V.dpr * V.k, 0, 0);
    ctx.clearRect(0, 0, V.w, V.h);
    zonen.length = 0;
    if (TG.szene) {
      try { TG.szene.draw(ctx, TG.zeit); } catch (err2) { TG.fehler = String(err2 && err2.stack || err2); }
    }
    window.requestAnimationFrame(frame);
  }
  TG.los = function () { groesse(); window.requestAnimationFrame(function (t) { last = t; frame(t); }); };

  /* a tiny state report for test runs */
  TG.bericht = function () {
    var s = TG.szene;
    return JSON.stringify({ szene: s && s.name, fehler: TG.fehler || null, info: s && s.info ? s.info() : null, V: { w: Math.round(V.w), h: Math.round(V.h), P: V.P } });
  };
})();
