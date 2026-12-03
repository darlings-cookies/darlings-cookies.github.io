/* =====================================================================
   DARLINGS Kino – the cinema

   A foyer with a poster for each film, and a cinema hall that plays the
   films from js/kino-filme.js on one canvas: painted rooms, the painted
   poses moving about, speech bubbles, little effects, curtains, and for
   some films a choice of how the story continues.

   Everything a film shows is worked out from the time inside the scene,
   so pausing, going back and skipping never gets out of step.

   Keys: arrows and space only. In the foyer, arrows choose a poster and
   space starts it. In the hall, space pauses (and opens the menu),
   ← goes back a scene, → skips ahead; in a menu, arrows choose and
   space confirms. On touch screens: tap the poster, tap the film to
   pause, and use the buttons below the film.
   Saved in this browser under darlings-kino-v1: which films and which
   endings were watched, and whether the sound is on.
   ===================================================================== */
(function () {
  "use strict";

  var FILME = window.KinoFilme || [], WER = window.KinoWer || {}, M = window.KinoMusik;
  var Q = location.search;
  var PROBE = /[?&]probe=1/.test(Q);
  var TEMPO = (function () { var m = /[?&]tempo=([\d.]+)/.exec(Q); return m ? Math.max(0.1, Number(m[1])) : 1; })();
  var INK = "#3A1D12", PAPER = "#FFF6E1";

  /* ---------- what is kept in this browser ---------- */
  var KEY = "darlings-kino-v1";
  function lade() {
    try {
      var s = JSON.parse(localStorage.getItem(KEY) || "null");
      if (s && typeof s === "object") return { gesehen: s.gesehen || {}, enden: s.enden || {}, ton: s.ton !== false };
    } catch (e) {}
    return { gesehen: {}, enden: {}, ton: true };
  }
  var SP = lade();
  function sichere() { try { localStorage.setItem(KEY, JSON.stringify(SP)); } catch (e) {} }
  if (M) M.an(SP.ton);

  /* ---------- pictures ---------- */
  var BILD = {};
  function name(k) { return String(k).split("#")[0]; }
  function quelle(k) { return "images/spiel/" + name(k) + ".webp"; }
  function bild(k) {
    var n = name(k);
    if (!BILD[n]) { var i = new Image(); i.decoding = "async"; i.src = quelle(k); BILD[n] = i; }
    return BILD[n];
  }
  function bereit(i) { return !!i && i.complete && i.naturalWidth > 0; }
  /* "sh/choc-noir-figur#2" = the third of four pictures side by side */
  function ausschnitt(k) {
    var i = bild(k), p = String(k).split("#");
    if (p.length < 2) return [0, 0, i.naturalWidth, i.naturalHeight];
    var w = i.naturalWidth / 4, f = Number(p[1]);
    return [Math.round(f * w), 0, Math.floor(w), i.naturalHeight];
  }
  function verhaeltnis(k) { var r = ausschnitt(k); return r[2] / Math.max(1, r[3]); }

  /* every picture a film needs, so it can load before the curtain opens */
  function bilderVon(film) {
    var set = {};
    function add(k) { if (k) set[name(k)] = k; }
    Object.keys(film.szenen).forEach(function (z) {
      film.szenen[z].forEach(function (s) {
        add(s.bg);
        (s.fig || []).concat(s.dinge || []).forEach(function (a) {
          add(a.b); add(a.geh); (a.posen || []).forEach(function (p) { add(p[1]); });
          (a.takt ? a.takt.bilder : []).forEach(add);
        });
        (s.sag || []).forEach(function (l) { if (l[2] && l[2].pose) add(l[2].pose); });
      });
    });
    return Object.keys(set).map(function (n) { return set[n]; });
  }

  /* walking pictures that face left (all others face right) */
  var NACH_LINKS = { "churro-gehen": 1, "gs/geht-charming-churro": 1 };

  /* ---------- small helpers ---------- */
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(p) { p = clamp(p, 0, 1); return p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2; }
  function rnd(n) { var v = Math.sin(n * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); }
  function $(id) { return document.getElementById(id); }

  /* ---------- preparing a scene: when each line is said, how long it lasts ---------- */
  /* times written as { bei: 2, nach: 1 } (one second after line 2 starts) become numbers */
  function aufloesen(v, s) {
    if (Array.isArray(v)) { for (var i = 0; i < v.length; i++) v[i] = aufloesen(v[i], s); return v; }
    if (v && typeof v === "object") {
      if (v.bei != null && typeof v.bei === "number" && Object.keys(v).length <= 2) {
        var l = s._sag[v.bei]; return l ? l.t + (v.nach || 0) : 0;
      }
      Object.keys(v).forEach(function (k) { if (k !== "_sag" && k !== "sag") v[k] = aufloesen(v[k], s); });
    }
    return v;
  }
  function bereite(s) {
    if (s._ok) return s;
    s._ok = true;
    s.fig = s.fig || []; s.dinge = s.dinge || []; s.fx = s.fx || []; s.mal = s.mal || []; s.ton = s.ton || [];
    var t = s.t0 != null ? s.t0 : 0.7, ende = 0;
    // first the times of the lines (a line's own t may point to an earlier line)
    s._sag = [];
    (s.sag || []).forEach(function (l) {
      var o = l[2] || {};
      if (o.t != null) t = typeof o.t === "object" ? aufloesen(o.t, s) : o.t;
      var z = { wer: l[0], text: l[1], t: t, art: o.art || (l[0] === "*" ? "erz" : "sag") };
      z.d = o.d || clamp(1.8 + l[1].length * 0.062, 2.6, 7.5);
      s._sag.push(z);
      t = z.t + z.d + (o.pause != null ? o.pause : 0.3);
    });
    ende = t;
    aufloesen(s, s);
    // what happens with a line: a new pose, a hop, a sound, effects …
    (s.sag || []).forEach(function (l, i) {
      var o = l[2] || {}, z = s._sag[i];
      var a = s.fig.filter(function (f) { return f.w === l[0]; })[0];
      if (a) {
        if (o.pose) a.posen = (a.posen || []).concat([[z.t, o.pose]]);
        if (o.hop != null) a.hops = (a.hops || []).concat([z.t + (o.hop || 0)]);
        if (o.wackel) a.wackel = (a.wackel || []).concat([[z.t, 0.7, o.wackel]]);
        if (o.dreh != null) a.dreh = (a.dreh || []).concat([[z.t, o.dreh]]);
        if (o.zu) a.wege = (a.wege || []).concat([[z.t, o.zu[1] || 1.2, o.zu[0]]]);
      }
      if (o.ton) s.ton.push([z.t + 0.05, o.ton]);
      (o.fx || []).forEach(function (f) { var g = Object.assign({}, f); g.t = z.t + (f.t || 0); s.fx.push(g); });
    });
    s.fig.concat(s.dinge).forEach(function (a) {
      if (a.posen) a.posen.sort(function (p, q) { return p[0] - q[0]; });
      if (a.dreh) a.dreh.sort(function (p, q) { return p[0] - q[0]; });
      if (a.wege) a.wege.sort(function (p, q) { return p[0] - q[0]; });
      if (a.von != null) ende = Math.max(ende, (a.vonT || 0) + (a.gehD || 1.6) + 0.2);
      (a.wege || []).forEach(function (w) { ende = Math.max(ende, w[0] + w[1] + 0.2); });
      if (a.flug) ende = Math.max(ende, a.flug[0] + a.flug[1] + 0.2);
    });
    s.fx.forEach(function (f) { if (!f.bleibt) ende = Math.max(ende, (f.t || 0) + Math.min(f.d || 2, 4)); });
    s._d = Math.max(s.d || 0, ende + 0.3);
    return s;
  }

  /* ---------- the canvas and its measures ---------- */
  var cv = $("film"), c = cv.getContext("2d");
  var W = 800, H = 450, DPR = 1, B = 450, A = 800, OX = 0;
  function messen() {
    var box = cv.parentNode.getBoundingClientRect();
    DPR = Math.min(2, window.devicePixelRatio || 1);
    W = Math.max(200, Math.round(box.width)); H = Math.max(160, Math.round(box.height));
    cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR);
    cv.style.width = W + "px"; cv.style.height = H + "px";
    B = Math.min(H, W * 1.15);                 // how tall the figures may be
    A = W < H ? W * 0.84 : Math.min(W, H * 1.7); OX = (W - A) / 2;  // the strip of the screen the action uses
  }
  function px(x) { return OX + x * A; }
  function py(y) { return y * H; }

  /* ---------- where an actor (or a thing) is at time t ---------- */
  function zustand(a, t, anim, s) {
    if (a.ein != null && t < a.ein) return null;
    if (a.aus != null && t >= a.aus) return null;
    var x = a.x, y = a.y != null ? a.y : 0.95, laeuft = false, rot = a.rot || 0, alpha = 1, richtung = 0;
    if (a.von != null) {
      var t0 = a.vonT || 0, d = a.gehD || 1.6;
      if (t < t0) x = a.von;
      else if (t < t0 + d) { x = a.von + (a.x - a.von) * ease((t - t0) / d); laeuft = true; richtung = a.x - a.von; }
    }
    var cx = x, cy = y, wege = a.wege || [];
    for (var wi = 0; wi < wege.length; wi++) {
      var w = wege[wi];
      if (t <= w[0]) break;
      var p = Math.min(1, (t - w[0]) / w[1]);
      var nx = w[2] != null ? w[2] : cx, ny = w[3] != null ? w[3] : cy;
      x = cx + (nx - cx) * ease(p); y = cy + (ny - cy) * ease(p);
      if (p < 1) { if (!w[4]) { laeuft = true; richtung = nx - cx; } break; }
      cx = nx; cy = ny;
    }
    if (a.flug && t > a.flug[0]) {
      var f = a.flug, q = Math.min(1, (t - f[0]) / f[1]);
      x = x + (f[2] - x) * q; y = y + (f[3] - y) * q - Math.sin(Math.PI * q) * (f[4] || 0);
      rot += (f[5] || 0) * 360 * q;
    }
    var b = a.b;
    (a.posen || []).forEach(function (p) { if (t >= p[0]) b = p[1]; });
    if (laeuft && a.geh) b = a.geh;
    if (a.takt && t >= (a.takt.von || 0) && t < (a.takt.bis || 1e9)) {
      var bs = a.takt.bilder; b = bs[Math.floor(t / (a.takt.p || 0.4)) % bs.length];
    }
    var flip = !!a.f;
    (a.dreh || []).forEach(function (d) { if (t >= d[0]) flip = d[1]; });
    if (laeuft && a.geh && richtung) flip = (richtung < 0) !== !!NACH_LINKS[name(a.geh)];
    var h = (a.h || 0.5);
    (a.gross || []).forEach(function (g) { if (t > g[0]) h = h + (g[2] - h) * ease((t - g[0]) / g[1]); });
    var hoch = 0, seit = 0, pop = 1;
    (a.hops || []).forEach(function (ht) { var p = (t - ht) / 0.45; if (p > 0 && p < 1) hoch += Math.sin(Math.PI * p) * 0.13; });
    (a.wackel || []).forEach(function (w) { if (t > w[0] && t < w[0] + w[1]) seit += Math.sin(t * 38) * (w[2] || 1) * 0.02; });
    if (laeuft) hoch += Math.abs(Math.sin(t * Math.PI * 3.1)) * 0.03;
    if (a.ein != null && t - a.ein < 0.3 && !a.sanft) pop = 0.6 + 0.4 * ease((t - a.ein) / 0.3);
    if (a.ein != null && a.sanft) alpha = clamp((t - a.ein) / 0.5, 0, 1);
    var atmen = a.ding ? 0 : Math.sin(anim * 2.1 + (a.phase || x * 9)) * 0.012;
    var hp = h * B * pop, wp = hp * verhaeltnis(b);
    var bx = px(x) + seit * B, by = py(y) - hoch * B * h * 2.2 - (a.hb || 0) * B;
    return { b: b, x: bx, y: by, w: wp, h: hp * (1 + atmen), flip: flip, rot: rot, alpha: alpha * (a.alpha != null ? a.alpha : 1), a: a };
  }

  /* ---------- drawing ---------- */
  function zeichneBild(k, z) {
    var i = bild(k); if (!bereit(i)) return;
    var r = ausschnitt(k);
    c.save();
    c.globalAlpha = z.alpha;
    c.translate(z.x, z.y);
    if (z.rot) { c.translate(0, -z.h / 2); c.rotate(z.rot * Math.PI / 180); c.translate(0, z.h / 2); }
    if (z.flip) c.scale(-1, 1);
    c.drawImage(i, r[0], r[1], r[2], r[3], -z.w / 2, -z.h, z.w, z.h);
    c.restore();
  }
  function hintergrund(s) {
    var i = bild(s.bg);
    if (!bereit(i)) { c.fillStyle = "#3b2030"; c.fillRect(-W, -H, W * 3, H * 3); return; }
    var k = Math.max(W / i.naturalWidth, H / i.naturalHeight) * 1.02;
    var dw = i.naturalWidth * k, dh = i.naturalHeight * k;
    var fx = s.bgx != null ? s.bgx : 0.5, fy = s.bgy != null ? s.bgy : 0.6;
    c.drawImage(i, (W - dw) * fx, (H - dh) * fy, dw, dh);
  }
  /* a famous painting hanging in a gold frame (a "ding" with rahmen: true) */
  function gemaelde(z) {
    var i = bild(z.b); if (!bereit(i)) return;
    var w = z.w, h = z.h, x = z.x - w / 2, y = z.y - h, rb = Math.max(5, w * 0.06);
    c.save(); c.globalAlpha = z.alpha;
    c.fillStyle = "rgba(0,0,0,0.25)"; c.fillRect(x + rb * 0.6, y + rb * 0.8, w, h);
    var g = c.createLinearGradient(x, y, x + w, y + h); g.addColorStop(0, "#F5D27A"); g.addColorStop(0.5, "#C8902C"); g.addColorStop(1, "#F2C45E");
    c.fillStyle = g; c.fillRect(x, y, w, h);
    c.strokeStyle = INK; c.lineWidth = Math.max(2, rb * 0.25); c.strokeRect(x, y, w, h);
    c.drawImage(i, x + rb, y + rb, w - rb * 2, h - rb * 2);
    c.strokeRect(x + rb, y + rb, w - rb * 2, h - rb * 2);
    c.restore();
  }

  /* extra things drawn on top of a painting or a thing (moustache, hat, …),
     positions inside its box from 0 to 1 */
  var EXTRA = {
    bart: function (bx, by, bw, bh, p) {
      var x = bx + bw * 0.445, y = by + bh * 0.47, s = bw * 0.11 * p;
      c.fillStyle = "#24140C";
      c.beginPath();
      c.moveTo(x, y);
      c.bezierCurveTo(x - s * 0.4, y - s * 0.35, x - s * 1.1, y - s * 0.2, x - s * 1.35, y - s * 0.55);
      c.bezierCurveTo(x - s * 1.2, y + s * 0.25, x - s * 0.5, y + s * 0.3, x, y + s * 0.12);
      c.bezierCurveTo(x + s * 0.5, y + s * 0.3, x + s * 1.2, y + s * 0.25, x + s * 1.35, y - s * 0.55);
      c.bezierCurveTo(x + s * 1.1, y - s * 0.2, x + s * 0.4, y - s * 0.35, x, y);
      c.fill();
    },
    hut: function (bx, by, bw, bh, p) {
      var x = bx + bw * 0.44, y = by + bh * 0.12, s = bw * 0.16;
      c.save(); c.globalAlpha *= clamp(p, 0, 1);
      c.fillStyle = "#2A1A14"; c.strokeStyle = "#F2B632"; c.lineWidth = Math.max(1.5, s * 0.08);
      c.beginPath(); c.ellipse(x, y, s * 1.1, s * 0.22, 0, 0, Math.PI * 2); c.fill();
      c.beginPath(); c.moveTo(x - s * 0.6, y); c.quadraticCurveTo(x - s * 0.62, y - s * 0.75, x, y - s * 0.8); c.quadraticCurveTo(x + s * 0.62, y - s * 0.75, x + s * 0.6, y); c.closePath(); c.fill();
      c.beginPath(); c.moveTo(x - s * 0.6, y - s * 0.15); c.lineTo(x + s * 0.6, y - s * 0.15); c.stroke();
      c.restore();
    },
    glanz: function (bx, by, bw, bh, p, t) {
      for (var i = 0; i < 4; i++) {
        var a = (t * 2 + i * 0.25) % 1, x = bx + bw * (0.2 + 0.2 * i), y = by + bh * (0.25 + 0.15 * (i % 2));
        stern(x, y, bw * 0.05 * Math.sin(Math.PI * a), "#FFF3B0");
      }
    },
    kritzel: function (bx, by, bw, bh, p) {   // rainbow scribbles on the menu board
      var farben = ["#E74C3C", "#F39C12", "#F1C40F", "#2ECC71", "#3498DB", "#9B59B6"];
      c.save(); c.lineCap = "round"; c.lineWidth = Math.max(2, bw * 0.05);
      farben.forEach(function (f, i) {
        var q = clamp(p * 6 - i, 0, 1); if (!q) return;
        c.strokeStyle = f; c.beginPath();
        for (var k = 0; k <= 20 * q; k++) {
          var u = k / 20, x = bx + bw * (0.18 + 0.64 * u), y = by + bh * (0.22 + i * 0.065) + Math.sin(u * 12 + i) * bh * 0.02;
          if (k === 0) c.moveTo(x, y); else c.lineTo(x, y);
        }
        c.stroke();
      });
      c.restore();
    },
    herzbild: function (bx, by, bw, bh, p) {
      herz(bx + bw * 0.5, by + bh * 0.3, bw * 0.24 * clamp(p, 0, 1), "#E5334B");
    }
  };

  function herz(x, y, r, f) {
    if (r <= 0) return;
    c.save(); c.translate(x, y); c.fillStyle = f; c.strokeStyle = INK; c.lineWidth = Math.max(1.5, r * 0.12);
    c.beginPath(); c.moveTo(0, r * 0.9);
    c.bezierCurveTo(-r * 1.4, -r * 0.1, -r * 0.7, -r * 1.2, 0, -r * 0.45);
    c.bezierCurveTo(r * 0.7, -r * 1.2, r * 1.4, -r * 0.1, 0, r * 0.9);
    c.fill(); c.stroke(); c.restore();
  }
  function stern(x, y, r, f) {
    if (r <= 0.5) return;
    c.save(); c.translate(x, y); c.fillStyle = f; c.beginPath();
    for (var i = 0; i < 8; i++) { var a = i * Math.PI / 4, rr = i % 2 ? r * 0.3 : r; c.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); }
    c.closePath(); c.fill(); c.restore();
  }
  function klecks(x, y, r, f, seed) {
    c.fillStyle = f; c.beginPath();
    for (var i = 0; i <= 14; i++) {
      var a = i / 14 * Math.PI * 2, rr = r * (0.75 + 0.45 * rnd(seed + i));
      c.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
    }
    c.closePath(); c.fill();
    for (var k = 0; k < 4; k++) { var b = rnd(seed * 3 + k) * 6.28, d = r * (1.3 + rnd(seed + k * 7) * 0.6); c.beginPath(); c.arc(x + Math.cos(b) * d, y + Math.sin(b) * d, r * 0.16, 0, 6.29); c.fill(); }
  }

  /* drawings that stand on their own in the scene (a plan, a puddle, a scroll …) */
  var MAL = {
    pfuetze: function (m, t) {
      var p = clamp((t - (m.t || 0)) / (m.d || 1.5), 0, 1); if (!p) return;
      c.fillStyle = "rgba(110,62,30,0.85)"; c.beginPath(); c.ellipse(px(m.x), py(m.y), A * 0.2 * p, B * 0.035 * p, 0, 0, 6.29); c.fill();
      c.fillStyle = "rgba(255,255,255,0.25)"; c.beginPath(); c.ellipse(px(m.x) - A * 0.05 * p, py(m.y) - B * 0.008, A * 0.05 * p, B * 0.008 * p, 0, 0, 6.29); c.fill();
    },
    plan: function (m, t) {          // Gold Standard's list, item by item, crosses when things go wrong
      if (m.ein != null && t < m.ein) return;
      var w = Math.min(W * 0.52, B * 0.55, 330), lh = Math.max(19, w * 0.12), h = lh * (m.zeilen.length + 1.6);
      var x = m.ecke === "links" ? 10 : W - w - 10, y = 10 + (m.oben || 0);
      var rot = -0.03;
      if (m.weg != null && t > m.weg) {
        var q = clamp((t - m.weg) / 1.4, 0, 1);
        x += q * W * 0.6; y -= q * H * 0.5 - Math.sin(q * Math.PI) * 0; rot += q * 7;
        if (q >= 1) return;
      }
      c.save(); c.translate(x + w / 2, y + h / 2); c.rotate(rot); c.translate(-w / 2, -h / 2);
      c.fillStyle = "#FFFDF4"; c.strokeStyle = INK; c.lineWidth = 3;
      c.fillRect(0, 0, w, h); c.strokeRect(0, 0, w, h);
      c.fillStyle = "#2B4C9B"; c.textBaseline = "middle";
      var tf = lh * 0.8; c.font = "700 " + Math.round(tf) + "px Andika, Verdana, sans-serif";
      while (c.measureText(m.titel || "Mein Plan").width > w - lh && tf > 9) { tf -= 1; c.font = "700 " + Math.round(tf) + "px Andika, Verdana, sans-serif"; }
      c.fillText(m.titel || "Mein Plan", lh * 0.5, lh * 0.8);
      m.zeilen.forEach(function (z, i) {
        var yy = lh * (1.8 + i);
        c.fillStyle = INK; c.font = "700 " + Math.round(lh * 0.6) + "px Andika, Verdana, sans-serif";
        c.fillText(z[0], lh * 0.5, yy);
        var kreuz = z[1] != null && t > z[1], haken = z[2] != null && t > z[2];
        if (kreuz) { c.strokeStyle = "#D7263D"; c.lineWidth = 4; c.beginPath(); c.moveTo(lh * 0.4, yy); c.lineTo(w - lh * 0.4, yy); c.stroke(); }
        if (haken) { c.strokeStyle = "#2E9E4F"; c.lineWidth = 4; c.beginPath(); c.moveTo(w - lh * 1.1, yy); c.lineTo(w - lh * 0.8, yy + lh * 0.3); c.lineTo(w - lh * 0.35, yy - lh * 0.35); c.stroke(); }
      });
      c.restore();
    },
    rolle: function (m, t) {         // a poem that unrolls down to the floor
      if (m.ein != null && t < m.ein) return;
      var p = clamp((t - (m.ein || 0)) / (m.d || 3), 0, 1);
      var x = px(m.x), y0 = py(m.y), w = B * 0.13, len = (H - y0) * p;
      c.fillStyle = "#FFF8E6"; c.strokeStyle = INK; c.lineWidth = 2.5;
      c.fillRect(x - w / 2, y0, w, len); c.strokeRect(x - w / 2, y0, w, len);
      c.strokeStyle = "rgba(58,29,18,0.35)"; c.lineWidth = 1.5;
      for (var yy = y0 + 10; yy < y0 + len - 4; yy += 9) { c.beginPath(); c.moveTo(x - w * 0.35, yy); c.lineTo(x + w * (0.1 + 0.25 * rnd(yy)), yy); c.stroke(); }
      c.fillStyle = "#E8D3A8"; c.beginPath(); c.ellipse(x, y0 + len, w * 0.6, w * 0.16, 0, 0, 6.29); c.fill(); c.strokeStyle = INK; c.stroke();
    },
    buch: function (m, t) {
      if (m.ein != null && t < m.ein) return;
      var x = px(m.x), y = py(m.y), w = B * (m.g || 0.12), h = w * 1.35;
      c.save(); c.translate(x, y); c.rotate(-0.12);
      c.fillStyle = "#2B4C9B"; c.strokeStyle = INK; c.lineWidth = 3;
      c.fillRect(-w / 2, -h, w, h); c.strokeRect(-w / 2, -h, w, h);
      c.fillStyle = "#FFF6E1"; c.fillRect(-w / 2 + w * 0.88, -h + 3, w * 0.12, h - 6);
      c.fillStyle = "#F2B632"; c.font = "700 " + Math.round(w * 0.2) + "px Andika, Verdana, sans-serif"; c.textAlign = "center";
      c.fillText("Anleitung", 0, -h * 0.62); c.font = "700 " + Math.round(w * 0.14) + "px Andika, Verdana, sans-serif"; c.fillText("300 Seiten", 0, -h * 0.42);
      c.restore();
    },
    wandbild: function (m, t) {      // the festival mural growing on the wall
      var p = clamp((t - (m.t || 0)) / (m.d || 3), 0, 1); if (!p) return;
      var x0 = px(m.x0), x1 = px(m.x1), y0 = py(m.y0), y1 = py(m.y1), w = x1 - x0, h = y1 - y0;
      c.save(); c.beginPath(); c.rect(x0, y0, w * p, h); c.clip();
      var farben = ["#E74C3C", "#F39C12", "#F1C40F", "#2ECC71", "#3498DB", "#9B59B6"];
      c.lineWidth = h * 0.07; c.lineCap = "round";
      farben.forEach(function (f, i) { c.strokeStyle = f; c.beginPath(); c.arc(x0 + w * 0.5, y1 + h * 0.15, h * (0.95 - i * 0.08), Math.PI * 1.05, Math.PI * 1.95); c.stroke(); });
      for (var i = 0; i < 9; i++) herz(x0 + w * (0.08 + 0.105 * i), y0 + h * (0.2 + 0.55 * rnd(i + 4)), h * 0.07, ["#E5334B", "#F2B632", "#3498DB"][i % 3]);
      c.fillStyle = "#FFF3B0"; c.beginPath(); c.arc(x0 + w * 0.86, y0 + h * 0.22, h * 0.12, 0, 6.29); c.fill();
      c.font = Math.round(h * 0.2) + "px 'Londrina Solid', 'Bagel Fat One', sans-serif"; c.textAlign = "center"; c.textBaseline = "middle";
      c.lineWidth = h * 0.03; c.strokeStyle = INK; c.strokeText("DARLINGS", x0 + w * 0.5, y0 + h * 0.62);
      c.fillStyle = "#FFFFFF"; c.fillText("DARLINGS", x0 + w * 0.5, y0 + h * 0.62);
      c.restore();
    },
    titel: function (m, t) {         // a big title over the picture (trailer)
      if (t < (m.t || 0) || (m.bis != null && t > m.bis)) return;
      var p = clamp((t - (m.t || 0)) / 0.6, 0, 1), fs = Math.min(W * 0.11, B * 0.14) * (0.7 + 0.3 * ease(p));
      c.save(); c.globalAlpha = p; c.textAlign = "center"; c.textBaseline = "middle";
      c.font = fs + "px 'Bagel Fat One', 'Arial Rounded MT Bold', sans-serif";
      c.lineJoin = "round"; c.lineWidth = fs * 0.16; c.strokeStyle = INK;
      var y = py(m.y || 0.3);
      c.strokeText(m.text, W / 2, y); c.fillStyle = m.farbe || "#F2B632"; c.fillText(m.text, W / 2, y);
      if (m.unter) { var f2 = fs * 0.36; c.font = "700 " + f2 + "px Andika, Verdana, sans-serif"; c.lineWidth = f2 * 0.25; c.strokeText(m.unter, W / 2, y + fs * 0.75); c.fillStyle = PAPER; c.fillText(m.unter, W / 2, y + fs * 0.75); }
      c.restore();
    }
  };

  /* little effects, all worked out from the time alone */
  var FARBEN = ["#E74C3C", "#F39C12", "#F1C40F", "#2ECC71", "#3498DB", "#9B59B6", "#FF6FB5"];
  function effekte(s, t, figs) {
    s.fx.forEach(function (f, fi) {
      var t0 = f.t || 0, d = f.d || 2, x = px(f.x != null ? f.x : 0.5), y = py(f.y != null ? f.y : 0.5) - (f.hb || 0) * B;
      if (t < t0) return;
      if (f.an) {
        var z = figs.filter(function (q) { return q.a.w === f.an && !q.a.ding; })[0];
        if (!z) return;
        x = z.x; y = z.y - (f.dy != null ? f.dy : 0.5) * z.h;
      }
      if (!f.bleibt && t > t0 + d + 2.5) return;
      var n = f.n || 14, r = B * (f.r || 0.1), i, age, born, k, u;
      if (f.art === "dampf") {
        for (i = 0; i < n; i++) {
          born = t0 + i * d / n; age = t - born; if (age < 0 || age > 1.8) continue;
          u = age / 1.8;
          c.fillStyle = "rgba(255,255,255," + (0.6 * (1 - u)) + ")";
          c.beginPath(); c.arc(x + Math.sin(age * 3 + i) * r * 0.4, y - u * r * 2.4, r * (0.2 + u * 0.5), 0, 6.29); c.fill();
        }
      } else if (f.art === "kaffee") {
        for (i = 0; i < n * 3; i++) {
          born = t0 + (i / (n * 3)) * d; age = t - born; if (age < 0 || age > 1.3) continue;
          var vx = (rnd(i + fi) - 0.5) * r * 3.2, vy = -r * (3 + rnd(i * 2) * 2.5);
          var gx = x + vx * age, gy = y + vy * age + r * 7 * age * age;
          c.fillStyle = i % 4 ? "#7B4A26" : "#C98B52";
          c.beginPath(); c.arc(gx, gy, r * 0.09 * (1 + rnd(i)), 0, 6.29); c.fill();
        }
      } else if (f.art === "konfetti") {
        for (i = 0; i < n * 4; i++) {
          born = t0 + rnd(i * 5) * d; age = t - born; if (age < 0 || age > 3.5) continue;
          var cx = rnd(i * 3 + fi) * W, cy = -20 + age * H * 0.35;
          c.save(); c.translate(cx + Math.sin(age * 3 + i) * 18, cy); c.rotate(age * 4 + i);
          c.fillStyle = FARBEN[i % FARBEN.length]; c.fillRect(-5, -3, 10, 6); c.restore();
        }
      } else if (f.art === "knall") {         // a burst of confetti out of a cannon's muzzle at x, y, up and to the right
        for (i = 0; i < n * 3; i++) {
          born = t0 + rnd(i * 7 + fi) * 0.25; age = t - born; if (age < 0 || age > 2.6) continue;
          var a = -0.25 - rnd(i * 3.3) * 1.05, v = r * (5 + rnd(i * 1.9) * 7);
          var qx = x + Math.cos(a) * v * age * (1 - age * 0.18), qy = y + Math.sin(a) * v * age + r * 5 * age * age;
          c.save(); c.globalAlpha = Math.max(0, 1 - age / 2.6); c.translate(qx, qy); c.rotate(age * 6 + i);
          c.fillStyle = FARBEN[i % FARBEN.length]; c.fillRect(-5, -3, 10, 6); c.restore();
        }
      } else if (f.art === "herzen" || f.art === "noten" || f.art === "zzz") {
        for (i = 0; i < n; i++) {
          born = t0 + i * d / n; age = t - born; if (age < 0 || age > 2.2) continue;
          u = age / 2.2;
          var hx = x + Math.sin(age * 2.5 + i * 1.7) * r * 0.6 + (rnd(i) - 0.5) * r, hy = y - u * r * 3;
          c.save(); c.globalAlpha = 1 - u * u;
          if (f.art === "herzen") herz(hx, hy, r * 0.18 * (0.6 + u), i % 3 ? "#E5334B" : "#FF8FB1");
          else {
            var fs = Math.round(r * (f.art === "zzz" ? 0.35 + u * 0.25 : 0.4));
            c.font = "700 " + fs + "px Andika, Verdana, sans-serif"; c.textAlign = "center";
            c.lineWidth = Math.max(2, fs * 0.12); c.strokeStyle = INK;
            var g = f.art === "zzz" ? "Z" : (i % 2 ? "♪" : "♫");
            c.strokeText(g, hx, hy); c.fillStyle = f.art === "zzz" ? "#FFFFFF" : FARBEN[i % FARBEN.length]; c.fillText(g, hx, hy);
          }
          c.restore();
        }
      } else if (f.art === "sterne") {
        for (i = 0; i < n; i++) {
          born = t0 + i * Math.min(d, 1.2) / n; age = t - born; if (age < 0 || age > 0.9) continue;
          u = age / 0.9; var an = rnd(i + fi * 7) * 6.28, dd = r * (0.4 + u * 1.2);
          stern(x + Math.cos(an) * dd, y + Math.sin(an) * dd, r * 0.16 * Math.sin(Math.PI * u), f.bunt ? FARBEN[i % 7] : "#FFE680");
        }
      } else if (f.art === "spritzer") {      // paint splats that stay
        for (i = 0; i < n; i++) {
          born = t0 + i * d / n; if (t < born) continue;
          k = clamp((t - born) / 0.15, 0, 1);
          klecks(x + (rnd(i * 9 + fi) - 0.5) * r * 4, y + (rnd(i * 4 + 1 + fi) - 0.5) * r * 2, r * 0.22 * k * (0.6 + rnd(i)), FARBEN[(i + fi) % FARBEN.length], i * 13 + fi);
        }
      } else if (f.art === "blitz") {
        var p = (t - t0) / 0.35; if (p < 1) { c.fillStyle = "rgba(255,255,255," + (0.8 * (1 - p)) + ")"; c.fillRect(-W, -H, W * 3, H * 3); }
      }
    });
  }

  /* evening and night: colour layers, and for the night lamps that cut light holes */
  var dunkelCv = document.createElement("canvas"), dc = dunkelCv.getContext("2d");
  function licht(s, t, figs) {
    if (s.licht === "abend") {
      c.fillStyle = "rgba(255,140,60,0.14)"; c.fillRect(-W, -H, W * 3, H * 3);
      var g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "rgba(50,20,70,0.35)"); g.addColorStop(1, "rgba(50,20,70,0.08)");
      c.fillStyle = g; c.fillRect(-W, -H, W * 3, H * 3);
    } else if (s.licht === "morgen") {
      c.fillStyle = "rgba(255,226,170,0.16)"; c.fillRect(-W, -H, W * 3, H * 3);
    }
  }
  function nacht(s, t, figs) {
    if (s.licht !== "nacht") return;
    if (dunkelCv.width !== cv.width || dunkelCv.height !== cv.height) { dunkelCv.width = cv.width; dunkelCv.height = cv.height; }
    dc.setTransform(1, 0, 0, 1, 0, 0);
    dc.globalCompositeOperation = "source-over";
    dc.clearRect(0, 0, dunkelCv.width, dunkelCv.height);
    dc.fillStyle = "rgba(10,12,40," + (s.dunkel || 0.8) + ")"; dc.fillRect(0, 0, dunkelCv.width, dunkelCv.height);
    dc.globalCompositeOperation = "destination-out";
    var m = c.getTransform ? c.getTransform() : null;
    (s.lichter || []).forEach(function (l) {
      if (l.ab != null && t < l.ab) return;
      var x, y;
      if (l.an) {
        var z = figs.filter(function (f) { return f.a.w === l.an; })[0]; if (!z) return;
        x = z.x + (z.flip ? -1 : 1) * (l.dx || 0) * z.h; y = z.y - (l.dy || 0.5) * z.h;
      } else { x = px(l.x); y = py(l.y); }
      if (l.weg) { x += Math.sin(t * l.weg) * B * 0.12; }
      var X = x, Y = y;
      if (m) { X = m.a * x + m.c * y + m.e; Y = m.b * x + m.d * y + m.f; } else { X *= DPR; Y *= DPR; }
      var r = (l.r || 0.25) * B * (m ? m.a : DPR);
      var g = dc.createRadialGradient(X, Y, r * 0.15, X, Y, r);
      g.addColorStop(0, "rgba(0,0,0," + (l.stark || 0.95) + ")"); g.addColorStop(1, "rgba(0,0,0,0)");
      dc.fillStyle = g; dc.beginPath(); dc.arc(X, Y, r, 0, 6.29); dc.fill();
    });
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(dunkelCv, 0, 0); c.restore();
  }

  /* ---------- speech bubbles ---------- */
  function schrift(fs, fett) { return (fett ? "700 " : "700 ") + Math.round(fs) + "px Andika, Verdana, sans-serif"; }
  function umbruch(text, max) {
    var worte = text.split(" "), zeilen = [], z = "";
    worte.forEach(function (w) {
      var probe = z ? z + " " + w : w;
      if (c.measureText(probe).width > max && z) { zeilen.push(z); z = w; } else z = probe;
    });
    if (z) zeilen.push(z);
    return zeilen;
  }
  function rr(x, y, w, h, r) {
    c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
  }
  var kopfZeile = 0;   // how much room the narrator caption takes at the top
  function erzaehler(z, t) {
    var p = clamp((t - z.t) / 0.3, 0, 1), aus = clamp((z.t + z.d - t) / 0.3, 0, 1);
    var fs = clamp(B * 0.04, 16, 27), max = Math.min(W * 0.9, fs * 30);
    c.font = "italic " + schrift(fs); var zl = umbruch(z.text, max - fs * 1.6);
    var bw = Math.min(max, Math.max.apply(null, zl.map(function (l) { return c.measureText(l).width; })) + fs * 1.6);
    var bh = zl.length * fs * 1.3 + fs * 0.9, x = (W - bw) / 2, y = 10;
    c.save(); c.globalAlpha = Math.min(p, aus);
    c.fillStyle = "#FBE6AE"; c.strokeStyle = INK; c.lineWidth = 3; rr(x, y, bw, bh, 10); c.fill(); c.stroke();
    c.fillStyle = INK; c.textAlign = "center"; c.textBaseline = "top";
    zl.forEach(function (l, i) { c.fillText(l, W / 2, y + fs * 0.45 + i * fs * 1.3); });
    c.restore();
    kopfZeile = Math.max(kopfZeile, y + bh + 6);
  }
  function blase(z, t, figs, m) {
    var p = clamp((t - z.t) / 0.18, 0, 1), aus = clamp((z.t + z.d - t) / 0.2, 0, 1);
    var fs = clamp(B * 0.042, 16, 29) * (z.art === "ruf" ? 1.15 : 1), max = Math.min(W * 0.86, fs * 17);
    c.font = (z.art === "fluester" ? "italic " : "") + schrift(fs);
    var zl = umbruch(z.text, max - fs * 1.4);
    var bw = Math.max.apply(null, zl.map(function (l) { return c.measureText(l).width; })) + fs * 1.4;
    var bh = zl.length * fs * 1.28 + fs * 0.8;
    var sp = figs.filter(function (f) { return f.a.w === z.wer && !f.a.ding; })[0];
    var kx = W / 2, ky = H * 0.6;
    if (sp) { kx = sp.x + (sp.flip ? -1 : 1) * (sp.a.kx || 0) * sp.w; ky = sp.y - sp.h * (sp.a.ky || 0.92); }
    if (m && sp) { var X = (m.a * kx + m.c * ky + m.e) / DPR, Y = (m.b * kx + m.d * ky + m.f) / DPR; kx = X; ky = Y; }
    var oben = Math.max(10, kopfZeile) + (z.art === "sag" || z.art === "ruf" || z.art === "fluester" ? fs * 0.9 : 0);
    var by = ky - bh - fs * 1.4;
    if (by < oben) by = oben;
    if (by + bh > H - 10) by = H - 10 - bh;
    var bx = clamp(kx - bw / 2, 8, W - 8 - bw);
    var info = WER[z.wer] || {};
    c.save();
    c.globalAlpha = Math.min(1, aus);
    var sc = 0.7 + 0.3 * ease(p);
    c.translate(kx, by + bh); c.scale(sc, sc); c.translate(-kx, -(by + bh));
    c.lineWidth = 3; c.strokeStyle = INK;
    c.fillStyle = z.art === "ruf" ? "#FFF3B0" : "#FFFFFF";
    if (z.art === "fluester") c.setLineDash([7, 6]);
    // tail
    var tx = clamp(kx, bx + fs, bx + bw - fs), tipY = Math.min(ky - 4, by + bh + fs * 2.2), tipX = kx;
    if (tipY < by + bh + 4) tipY = by + bh + 4;
    if (z.art === "denk") {
      rr(bx, by, bw, bh, bh / 2); c.fill(); c.stroke();
      [[0.35, 0.22], [0.65, 0.13]].forEach(function (q) {
        var cx = tx + (tipX - tx) * q[0], cy = by + bh + (tipY - by - bh) * q[0];
        c.beginPath(); c.arc(cx, cy + fs * 0.3, fs * q[1] * 1.6, 0, 6.29); c.fill(); c.stroke();
      });
    } else {
      rr(bx, by, bw, bh, Math.min(16, bh / 2)); c.fill(); c.stroke();
      if (sp) {
        c.beginPath(); c.moveTo(tx - fs * 0.45, by + bh - 1.5); c.lineTo(tipX, tipY); c.lineTo(tx + fs * 0.45, by + bh - 1.5);
        c.fill(); c.stroke();
        c.fillRect(tx - fs * 0.45 + 2, by + bh - 4, fs * 0.9 - 4, 5);
      }
    }
    c.setLineDash([]);
    c.fillStyle = INK; c.textAlign = "left"; c.textBaseline = "top";
    zl.forEach(function (l, i) { c.fillText(l, bx + fs * 0.7, by + fs * 0.42 + i * fs * 1.28); });
    // the speaker's name in a little tag
    if (info.name && z.art !== "denk") {
      var nf = Math.max(11, fs * 0.6); c.font = "700 " + Math.round(nf) + "px Andika, Verdana, sans-serif";
      var nw = c.measureText(info.name).width + nf * 1.1;
      c.fillStyle = info.farbe || INK; rr(bx + fs * 0.5, by - nf * 0.85, nw, nf * 1.35, nf * 0.6); c.fill();
      c.fillStyle = "#FFFFFF"; c.fillText(info.name, bx + fs * 0.5 + nf * 0.55, by - nf * 0.85 + nf * 0.17);
    }
    c.restore();
  }

  /* ---------- the curtains ---------- */
  function vorhang(p, titel, unter) {   // p = 0 closed, 1 open
    var hw = W / 2 * (1 - ease(p)) + (p < 1 ? W * 0.02 : 0);
    if (p < 1) {
      [0, 1].forEach(function (seite) {
        var x0 = seite ? W - hw : 0;
        var g = c.createLinearGradient(x0, 0, x0 + hw, 0), falten = 6;
        for (var i = 0; i <= falten; i++) {
          g.addColorStop(i / falten, i % 2 ? "#B8213A" : "#6E0B1C");
        }
        c.fillStyle = g; c.fillRect(x0, 0, hw, H);
        c.fillStyle = "#E6B547"; c.fillRect(x0, H - 14, hw, 8);
        c.strokeStyle = "rgba(0,0,0,0.35)"; c.lineWidth = 2; c.beginPath(); c.moveTo(seite ? x0 : x0 + hw, 0); c.lineTo(seite ? x0 : x0 + hw, H); c.stroke();
      });
    }
    // the pelmet at the top
    if (p < 1) {
      var vh = Math.min(H * 0.09, 60);
      c.fillStyle = "#8E1226"; c.fillRect(0, 0, W, vh);
      c.fillStyle = "#8E1226";
      for (var x = 0; x < W; x += vh * 1.2) { c.beginPath(); c.arc(x + vh * 0.6, vh, vh * 0.6, 0, Math.PI); c.fill(); }
      c.strokeStyle = "#E6B547"; c.lineWidth = 4; c.beginPath(); c.moveTo(0, vh * 0.25); c.lineTo(W, vh * 0.25); c.stroke();
    }
    if (titel && p < 0.35) {
      var a = 1 - p / 0.35, fs = Math.min(W * 0.085, B * 0.11);
      c.save(); c.globalAlpha = a; c.textAlign = "center"; c.textBaseline = "middle";
      c.font = "700 " + Math.round(fs * 0.34) + "px Andika, Verdana, sans-serif"; c.fillStyle = "#FBE6AE";
      c.fillText(unter || "Ein DARLINGS-Film", W / 2, H * 0.4 - fs * 0.85);
      c.font = Math.round(fs) + "px 'Bagel Fat One', 'Arial Rounded MT Bold', sans-serif";
      c.lineJoin = "round"; c.lineWidth = fs * 0.14; c.strokeStyle = INK;
      var zl = titel.split("\n");
      c.font = Math.round(fs) + "px 'Bagel Fat One', 'Arial Rounded MT Bold', sans-serif";
      var zeilen = umbruch(titel, W * 0.86);
      zeilen.forEach(function (l, i) { var y = H * 0.45 + i * fs * 1.05; c.strokeText(l, W / 2, y); c.fillStyle = "#F2B632"; c.fillText(l, W / 2, y); });
      c.restore();
    }
  }

  /* ---------- state of the hall ---------- */
  var S = null;           // the film being shown
  var anim = 0;           // a clock for breathing, always running unless paused
  var pausiert = false;

  function pfadVon(film, zweig) {
    var p = film.szenen.start.map(bereite);
    if (zweig && zweig !== "start") p = p.concat(film.szenen[zweig].map(bereite));
    return p;
  }
  function startLaenge() { return S.film.szenen.start.length; }

  function zeichne() {
    c.setTransform(DPR, 0, 0, DPR, 0, 0);
    c.clearRect(0, 0, W, H);
    c.fillStyle = "#14080C"; c.fillRect(0, 0, W, H);
    kopfZeile = 0;
    if (!S) return;
    var s = S.pfad[S.i], t = S.t;
    if (s) {
      c.save();
      if (s.kamera) {
        var k = s.kamera, q = ease(clamp((t - (k.t || 0)) / (k.d || s._d), 0, 1));
        var z = k.z[0] + (k.z[1] - k.z[0]) * q * (W < H ? 0.45 : 1), cx = px(k.x != null ? k.x : 0.5), cy = py(k.y != null ? k.y : 0.55);
        c.translate(cx, cy); c.scale(z, z); c.translate(-cx, -cy);
      }
      hintergrund(s);
      licht(s, t);
      var figs = [];
      s.dinge.forEach(function (d) { var z = zustand(d, t, anim, s); if (z) { z.ding = true; figs.push(z); } });
      s.fig.forEach(function (a) { var z = zustand(a, t, anim, s); if (z) figs.push(z); });
      // on a narrow screen, many figures side by side get a little smaller so they still fit
      var breit = 0; figs.forEach(function (z) { if (!z.a.ding && z.x > -z.w / 2 && z.x < W + z.w / 2) breit += z.w * 0.82; });
      if (breit > W) { var kf = Math.max(0.6, W / breit); figs.forEach(function (z) { if (!z.a.ding) { z.w *= kf; z.h *= kf; } }); }
      figs.sort(function (p, q) { return ((p.a.z || 0) - (q.a.z || 0)) || (p.y - q.y); });
      s.mal.forEach(function (m) { if (m.hinten && MAL[m.art]) MAL[m.art](m, t); });
      figs.forEach(function (z) {
        if (z.a.rahmen) gemaelde(z); else zeichneBild(z.b, z);
        (z.a.extra || []).forEach(function (e) {
          if (t < (e.t || 0)) return;
          var p = clamp((t - (e.t || 0)) / (e.d || 1), 0, 1), rb = z.a.rahmen ? Math.max(5, z.w * 0.06) : 0;
          c.save(); c.globalAlpha = z.alpha;
          EXTRA[e.art](z.x - z.w / 2 + rb, z.y - z.h + rb, z.w - rb * 2, z.h - rb * 2, e.weg != null && t > e.weg ? Math.max(0, 1 - (t - e.weg) / 1.2) : p, t);
          c.restore();
        });
      });
      s.mal.forEach(function (m) { if (!m.hinten && MAL[m.art]) MAL[m.art](m, t); });
      effekte(s, t, figs);
      nacht(s, t, figs);
      // the speech bubbles are worked out inside the camera, so they follow the zoom
      var redet = s._sag.filter(function (z) { return t >= z.t && t < z.t + z.d; });
      redet.filter(function (z) { return z.art === "erz"; }).forEach(function (z) { c.save(); c.setTransform(DPR, 0, 0, DPR, 0, 0); erzaehler(z, t); c.restore(); });
      var mat = c.getTransform ? c.getTransform() : null;
      redet.filter(function (z) { return z.art !== "erz"; }).forEach(function (z) {
        c.save(); c.setTransform(DPR, 0, 0, DPR, 0, 0);
        blase(z, t, figs, mat);
        c.restore();
      });
      c.restore();
      // fade in from black at the start of a scene
      if (S.phase === "film" && !s.hart && t < 0.45 && !(S.i === 0)) { c.fillStyle = "rgba(20,8,12," + (1 - t / 0.45) + ")"; c.fillRect(0, 0, W, H); }
    }
    if (S.phase === "auf") vorhang(clamp((S.pt - 1.6) / 1.4, 0, 1), S.film.titel);
    else if (S.phase === "zu") vorhang(1 - clamp(S.pt / 1.2, 0, 1));
    else if (S.phase === "ende" || S.phase === "laden") {
      vorhang(0);
      var fs = Math.min(W * 0.09, B * 0.12);
      c.save(); c.textAlign = "center"; c.textBaseline = "middle";
      c.font = Math.round(fs) + "px 'Bagel Fat One', 'Arial Rounded MT Bold', sans-serif";
      c.lineJoin = "round"; c.lineWidth = fs * 0.14; c.strokeStyle = INK;
      var txt = S.phase === "laden" ? "Gleich geht's los …" : "Ende";
      c.font = Math.round(S.phase === "laden" ? fs * 0.6 : fs) + "px 'Bagel Fat One', 'Arial Rounded MT Bold', sans-serif";
      c.strokeText(txt, W / 2, H * 0.22); c.fillStyle = "#F2B632"; c.fillText(txt, W / 2, H * 0.22);
      c.restore();
    }
  }

  /* sounds at the right moments, also for lines that start */
  function ereignisse(s, von, bis) {
    if (!M || bis <= von) return;
    s._sag.forEach(function (z) { if (z.t > von && z.t <= bis && z.art !== "erz") M.effekt("plop"); });
    (s.ton || []).forEach(function (e) { if (e[0] > von && e[0] <= bis) M.effekt(e[1]); });
  }

  /* ---------- the hall: opening, playing, choosing ---------- */
  var saal = $("saal"), karte = $("karte");
  var letzter = 0;

  function oeffne(id, opts) {
    var film = FILME.filter(function (f) { return f.id === id; })[0]; if (!film) return;
    opts = opts || {};
    if (M && M.wecken) M.wecken();
    S = { film: film, zweig: "start", pfad: pfadVon(film, "start"), i: 0, t: 0, phase: "laden", pt: 0 };
    saal.hidden = false; document.documentElement.classList.add("kino-offen");
    pausiert = false; karteZu();
    messen();
    var liste = bilderVon(film).map(bild), seit = performance.now();
    (function warte() {
      if (!S || S.film !== film) return;
      var fertig = liste.every(function (i) { return i.complete; });
      if (fertig || performance.now() - seit > 8000) {
        S.phase = "auf"; S.pt = opts.ohneVorhang ? 3 : 0;
        if (M) M.start(film.musik);
        if (opts.zweig) waehle(opts.zweig, true);
        if (opts.szene != null) { S.i = clamp(opts.szene, 0, S.pfad.length - 1); }
        if (opts.t != null) { S.t = opts.t; }
        if (opts.ohneVorhang) S.phase = "film";
        if (opts.wahl) { S.i = startLaenge() - 1; S.t = S.pfad[S.i]._d; S.phase = "film"; }
        if (opts.ende) { S.phase = "zu"; S.pt = 2; }
        if (opts.pause) setTimeout(function () { pause(true); }, 30);
      } else setTimeout(warte, 80);
    })();
    knoepfe();
    try { $("leiste-pause").focus({ preventScroll: true }); } catch (e) {}
  }
  function schliesse() {
    if (M) { M.stopp(); M.pause(false); }
    S = null; saal.hidden = true; document.documentElement.classList.remove("kino-offen");
    karteZu(); pausiert = false;
    foyer();
    var p = document.querySelector('.plakat[data-film="' + (letzterFilm || "") + '"]');
    if (p) try { p.focus({ preventScroll: false }); } catch (e) { p.focus(); }
  }
  var letzterFilm = null;

  function waehle(z, still) {
    if (!S) return;
    S.zweig = z; S.pfad = pfadVon(S.film, z); S.i = startLaenge(); S.t = 0; S.phase = "film";
    if (!still) karteZu();
  }
  function weiter() {              // → : on to the next scene
    if (!S) return;
    if (S.phase === "auf" || S.phase === "laden") { S.phase = "film"; S.t = 0; return; }
    if (S.phase !== "film") return;
    var s = S.pfad[S.i];
    if (S.t < s._d - 0.05) S.t = s._d; else naechste();
  }
  function zurueck() {             // ← : this scene again, or the one before
    if (!S) return;
    if (S.phase === "zu" || S.phase === "ende") { karteZu(); S.phase = "film"; S.t = 0; return; }
    if (S.phase !== "film") return;
    if (S.t > 1.5 || S.i === 0) S.t = 0;
    else { S.i--; S.t = 0; }
    karteZu();
  }
  function naechste() {
    var s = S.pfad[S.i];
    if (s.wahl && S.zweig === "start" && S.i === startLaenge() - 1) { zeigeWahl(); return; }
    if (S.i < S.pfad.length - 1) { S.i++; S.t = 0; }
    else { S.phase = "zu"; S.pt = 0; }
  }
  function vonVorn() {
    if (!S) return;
    if (M && M.wecken) M.wecken();
    var id = S.film.id; karteZu(); pausiert = false; if (M) M.pause(false);
    S.zweig = "start"; S.pfad = pfadVon(S.film, "start"); S.i = 0; S.t = 0; S.phase = "auf"; S.pt = 1.2;
    if (M) M.start(S.film.musik);
  }

  function gesehen() {
    var f = S.film;
    SP.gesehen[f.id] = true;
    if (S.zweig !== "start") { SP.enden[f.id] = SP.enden[f.id] || {}; SP.enden[f.id][S.zweig] = true; }
    sichere();
  }

  /* ---------- the menu cards (choice, pause, end): arrows choose, space confirms ---------- */
  var wahlKnoepfe = [], wahlIndex = 0;
  function karteZeigen(html, knoepfe, art) {
    karte.innerHTML = html;
    karte.className = "saal__karte saal__karte--" + art;
    karte.hidden = false;
    var box = karte.querySelector(".saal__knoepfe");
    wahlKnoepfe = knoepfe.map(function (k, i) {
      var b = document.createElement("button");
      b.type = "button"; b.className = "saal__knopf" + (k.haupt ? " saal__knopf--haupt" : ""); b.textContent = k.text;
      b.addEventListener("click", function () { k.tun(); });
      box.appendChild(b);
      return b;
    });
    wahlIndex = 0; markiere();
  }
  function markiere() {
    wahlKnoepfe.forEach(function (b, i) { b.classList.toggle("is-wahl", i === wahlIndex); });
    if (wahlKnoepfe[wahlIndex]) try { wahlKnoepfe[wahlIndex].focus({ preventScroll: true }); } catch (e) {}
  }
  function karteZu() { karte.hidden = true; karte.innerHTML = ""; wahlKnoepfe = []; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (m) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[m]; }); }

  function zeigeWahl() {
    S.phase = "wahl";
    var w = S.pfad[S.i].wahl;
    karteZeigen('<p class="saal__frage">' + esc(w.frage) + '</p><div class="saal__knoepfe"></div>',
      w.opt.map(function (o) { return { text: o[1], tun: function () { waehle(o[0]); } }; }), "wahl");
  }
  function pause(an) {
    if (!S || S.phase === "ende" || S.phase === "wahl") return;
    pausiert = an;
    if (M) M.pause(an);
    if (an) {
      karteZeigen('<p class="saal__frage">Pause</p><div class="saal__knoepfe"></div>', [
        { text: "Weiterschauen", haupt: true, tun: function () { pause(false); } },
        { text: "Szene nochmal", tun: function () { pause(false); zurueck(); } },
        { text: "Von vorn", tun: function () { vonVorn(); } },
        { text: "Ins Foyer", tun: schliesse }
      ], "pause");
    } else karteZu();
    knoepfe();
  }
  function zeigeEnde() {
    S.phase = "ende"; gesehen(); if (M) M.stopp();
    var f = S.film, ende = S.zweig !== "start" && f.enden ? f.enden[S.zweig] : "";
    var naechster = FILME[(FILME.indexOf(f) + 1) % FILME.length];
    var k = [];
    if (f.szenen.start[f.szenen.start.length - 1].wahl) {
      var alle = f.szenen.start[f.szenen.start.length - 1].wahl.opt.length, hat = Object.keys(SP.enden[f.id] || {}).length;
      k.push({ text: "Anderes Ende wählen", haupt: true, tun: function () {
        karteZu(); S.zweig = "start"; S.pfad = pfadVon(f, "start"); S.i = startLaenge() - 1; S.t = S.pfad[S.i]._d; S.phase = "film";
        if (M) M.start(f.musik); zeigeWahl();
      } });
      ende = (ende ? "«" + ende + "»" : "") + ' <span class="saal__enden">Du hast ' + hat + " von " + alle + " Enden gesehen.</span>";
    }
    k.push({ text: "Nochmal von vorn", haupt: !k.length, tun: vonVorn });
    k.push({ text: "Nächster Film: " + naechster.titel, tun: function () { karteZu(); oeffne(naechster.id); letzterFilm = naechster.id; } });
    k.push({ text: "Ins Foyer", tun: schliesse });
    karteZeigen('<p class="saal__frage">' + (ende || esc(f.titel)) + '</p><div class="saal__knoepfe"></div>', k, "ende");
  }

  /* ---------- the buttons under the film ---------- */
  function knoepfe() {
    var p = $("leiste-pause"); if (!p) return;
    p.querySelector("span").textContent = pausiert ? "Weiter" : "Pause";
    p.querySelector("b").textContent = pausiert ? "▶" : "❚❚";
    var t = $("leiste-ton");
    t.querySelector("span").textContent = SP.ton ? "Ton an" : "Ton aus";
    t.querySelector("b").textContent = SP.ton ? "♪" : "✕";
    t.setAttribute("aria-pressed", SP.ton ? "true" : "false");
  }
  function ton() { SP.ton = !SP.ton; sichere(); if (M) { M.wecken(); M.an(SP.ton); } knoepfe(); }
  $("leiste-zurueck").addEventListener("click", function () { if (pausiert) pause(false); zurueck(); });
  $("leiste-weiter").addEventListener("click", function () { if (pausiert) pause(false); weiter(); });
  $("leiste-pause").addEventListener("click", function () { if (S && S.phase === "ende") return; pause(!pausiert); });
  $("leiste-ton").addEventListener("click", ton);
  $("leiste-foyer").addEventListener("click", schliesse);
  cv.addEventListener("click", function () {
    if (!S) return;
    if (S.phase === "auf" || S.phase === "laden") { weiter(); return; }
    if (karte.hidden) pause(true);
  });

  /* ---------- keys: arrows and space only ---------- */
  document.addEventListener("keydown", function (e) {
    var k = e.key, pfeil = /^Arrow/.test(k), leer = k === " " || k === "Spacebar";
    if (!pfeil && !leer) return;
    if (saal.hidden) { foyerTaste(e, k, leer); return; }
    e.preventDefault();
    if (e.repeat && leer) return;
    if (!karte.hidden && wahlKnoepfe.length) {
      if (k === "ArrowLeft" || k === "ArrowUp") { wahlIndex = (wahlIndex + wahlKnoepfe.length - 1) % wahlKnoepfe.length; markiere(); }
      else if (k === "ArrowRight" || k === "ArrowDown") { wahlIndex = (wahlIndex + 1) % wahlKnoepfe.length; markiere(); }
      else if (leer) wahlKnoepfe[wahlIndex].click();
      return;
    }
    if (leer) pause(!pausiert);
    else if (k === "ArrowRight") weiter();
    else if (k === "ArrowLeft") zurueck();
  });
  document.addEventListener("keyup", function (e) { if (!saal.hidden && (e.key === " " || e.key === "Spacebar")) e.preventDefault(); });

  /* ---------- the foyer: a poster for every film ---------- */
  var wand = $("plakate");
  function foyer() {
    wand.innerHTML = "";
    FILME.forEach(function (f, i) {
      var b = document.createElement("button");
      b.type = "button"; b.className = "plakat"; b.setAttribute("data-film", f.id);
      b.style.setProperty("--farbe", (WER[f.wer] || {}).farbe || "#3A1D12");
      var wahl = f.szenen.start[f.szenen.start.length - 1].wahl;
      var info = wahl ? wahl.opt.length + " Enden" : "Zum Zuschauen";
      if (wahl) { var hat = Object.keys(SP.enden[f.id] || {}).length; if (hat) info = hat + " von " + wahl.opt.length + " Enden"; }
      var figuren = (f.poster.fig || []).map(function (k, j) {
        return '<img class="plakat__figur plakat__figur--' + j + '" src="' + quelle(k) + '" alt="" loading="lazy">';
      }).join("");
      b.innerHTML =
        '<span class="plakat__bild" style="background-image:url(' + quelle(f.poster.bg) + ');background-position:' + (f.poster.bgx != null ? f.poster.bgx * 100 : 50) + '% 60%">' + figuren +
        (SP.gesehen[f.id] ? '<span class="plakat__stempel">Gesehen</span>' : '<span class="plakat__stempel plakat__stempel--neu">Neu</span>') + "</span>" +
        '<span class="plakat__nr">Film ' + (i + 1) + "</span>" +
        '<span class="plakat__titel">' + esc(f.titel) + "</span>" +
        '<span class="plakat__text">' + esc(f.kurz) + "</span>" +
        '<span class="plakat__infos"><span class="plakat__info' + (wahl ? " plakat__info--wahl" : "") + '">' + (wahl ? "Du entscheidest · " : "") + esc(info) + '</span><span class="plakat__info plakat__info--zeit">' + dauer(f) + "</span></span>";
      b.setAttribute("aria-label", f.titel + ". " + f.kurz + " " + (wahl ? "Du entscheidest, " : "") + info + ", " + dauer(f).replace("Min.", "Minuten") + (SP.gesehen[f.id] ? ". Schon gesehen." : ""));
      b.addEventListener("click", function () { letzterFilm = f.id; oeffne(f.id); });
      wand.appendChild(b);
    });
  }
  function dauer(f) {      // the shortest way through the film, in rounded minutes
    var wege = Object.keys(f.szenen).filter(function (k) { return k !== "start"; });
    if (!wege.length) wege = ["start"];
    var sek = Math.min.apply(null, wege.map(function (z) { return pfadVon(f, z).reduce(function (a, s) { return a + s._d; }, 0); }));
    return sek < 75 ? "1 Min." : sek < 105 ? "1½ Min." : Math.round(sek / 60) + " Min.";
  }
  function foyerTaste(e, k, leer) {
    var ps = Array.prototype.slice.call(wand.querySelectorAll(".plakat")); if (!ps.length) return;
    var aktiv = ps.indexOf(document.activeElement);
    if (aktiv < 0) {
      if (leer || /^Arrow/.test(k)) { e.preventDefault(); ps[0].focus(); }
      return;
    }
    if (leer) { e.preventDefault(); ps[aktiv].click(); return; }
    e.preventDefault();
    // how many posters per row
    var top0 = ps[0].offsetTop, proZeile = ps.filter(function (p) { return p.offsetTop === top0; }).length || 1;
    var ziel = aktiv;
    if (k === "ArrowLeft") ziel = aktiv - 1; else if (k === "ArrowRight") ziel = aktiv + 1;
    else if (k === "ArrowUp") ziel = aktiv - proZeile; else if (k === "ArrowDown") ziel = aktiv + proZeile;
    ziel = clamp(ziel, 0, ps.length - 1);
    ps[ziel].focus();
    try { ps[ziel].scrollIntoView({ block: "nearest", behavior: "smooth" }); } catch (x) {}
  }

  /* ---------- the loop ---------- */
  function schleife(now) {
    var dt = Math.min(0.1, (now - (letzter || now)) / 1000); letzter = now;
    if (S && !saal.hidden) {
      if (!pausiert) {
        anim += dt;
        var d = dt * TEMPO;
        if (S.phase === "laden") {}
        else if (S.phase === "auf") { S.pt += d; if (S.pt > 3) { S.phase = "film"; S.t = 0; } }
        else if (S.phase === "film") {
          var s = S.pfad[S.i], vor = S.t;
          S.t += d;
          ereignisse(s, vor, S.t);
          if (S.t >= s._d) { S.t = s._d; naechste(); }
        } else if (S.phase === "zu") { S.pt += d; if (S.pt > 1.25) zeigeEnde(); }
      }
      try { zeichne(); } catch (err) { if (PROBE) { window.__kinoFehler = (window.__kinoFehler || []).concat([String(err && err.stack || err)]); } }
    }
    requestAnimationFrame(schleife);
  }

  window.addEventListener("resize", function () { if (!saal.hidden) messen(); });
  window.addEventListener("orientationchange", function () { setTimeout(function () { if (!saal.hidden) messen(); }, 200); });
  document.addEventListener("visibilitychange", function () { if (document.hidden && S && !pausiert && S.phase === "film") pause(true); });

  foyer();
  knoepfe();
  requestAnimationFrame(schleife);

  /* ---------- for testing: ?film=id&zweig=a&szene=3&t=2&wahl=1&ende=1&pause=1 ---------- */
  (function () {
    var m = /[?&]film=([\w-]+)/.exec(Q); if (!m) return;
    function zahl(n) { var r = new RegExp("[?&]" + n + "=([\\d.]+)").exec(Q); return r ? Number(r[1]) : null; }
    var z = /[?&]zweig=(\w+)/.exec(Q);
    var opts = { zweig: z ? z[1] : null, szene: zahl("szene"), t: zahl("t"), wahl: /[?&]wahl=1/.test(Q), ende: /[?&]ende=1/.test(Q), pause: /[?&]pause=1/.test(Q), ohneVorhang: zahl("szene") != null || zahl("t") != null };
    letzterFilm = m[1];
    oeffne(m[1], opts);
  })();

  if (PROBE) {
    window.__kino = {
      S: function () { return S; },
      zustand: function () { return S ? { film: S.film.id, zweig: S.zweig, i: S.i, n: S.pfad.length, t: Math.round(S.t * 10) / 10, phase: S.phase, d: S.pfad[S.i] && Math.round(S.pfad[S.i]._d * 10) / 10 } : null; },
      laengen: function () {
        return FILME.map(function (f) {
          var start = pfadVon(f, "start").reduce(function (a, s) { return a + s._d; }, 0);
          var zweige = Object.keys(f.szenen).filter(function (k) { return k !== "start"; });
          return { id: f.id, start: Math.round(start), wege: zweige.map(function (z) { return z + ":" + Math.round(pfadVon(f, z).reduce(function (a, s) { return a + s._d; }, 0)); }).join(" ") };
        });
      },
      waehle: waehle, weiter: weiter, zurueck: zurueck, oeffne: oeffne
    };
  }
})();
