/* =====================================================================
   DARLINGS World – the town

   The painted town map (images/spiel/sh/stadt.webp, 1254 × 1254, the
   same map as in Sweetheart's game) as a place to walk around. Arrow keys
   walk, the space bar opens the house you stand in front of; on a touch
   screen you tap where you want to go (or use the glass buttons).
   The town shows what the games have saved: lights at the café, solved
   case files at the museum, a painting at the atelier, posters at the
   theatre, a turning gear at the workshop, hearts at the fountain.
   World coordinates are the picture's pixels.
   ===================================================================== */
(function () {
  "use strict";
  var W = window.DarlingsWelt, P = window.WeltPanels, T = window.DarlingsTasten || null;
  var canvas = document.getElementById("stadt"), ctx = canvas.getContext("2d");
  var stage = document.getElementById("buehne"), hinweis = document.getElementById("hinweis");
  var KARTE = 1254;
  var TOUCH = !!(T && T.touch);
  var PROBE = /[?&]probe=1/.test(location.search);

  function picture(src) { var i = new Image(); i.src = src; return i; }
  function ready(i) { return !!i && i.complete && i.naturalWidth > 0; }
  var STADT = picture("images/spiel/sh/stadt.webp");

  /* ---------- where nobody can walk (picture coordinates) ----------
     The houses and gardens are the same as in Sweetheart's game; the river
     on the left is added here. */
  var MAUERN = [
    [0, 0, 1254, 372], [268, 0, 374, 392], [755, 0, 400, 398], [698, 330, 128, 86], [1140, 0, 114, 384],
    [252, 500, 336, 192], [330, 440, 190, 62], [718, 455, 438, 242], [640, 470, 84, 110], [1140, 440, 114, 300],
    [498, 772, 266, 122], [190, 745, 214, 108], [930, 752, 325, 100],
    [15, 940, 478, 210], [140, 868, 250, 74], [470, 1000, 66, 140], [772, 944, 440, 206], [880, 878, 220, 68], [742, 1085, 56, 66], [1150, 1090, 80, 66], [714, 992, 60, 96],
    [0, 1150, 40, 104], [1215, 880, 40, 374], [0, 372, 268, 28],
    [0, 400, 205, 100], [0, 500, 168, 100], [0, 600, 128, 100], [0, 700, 92, 110], [0, 810, 58, 130]
  ];
  function frei(x, y) {
    if (x < 24 || x > KARTE - 24 || y < 380 || y > KARTE - 6) return false;
    var l = x - 16, r = x + 16, o = y - 10, u = y;
    for (var i = 0; i < MAUERN.length; i++) {
      var m = MAUERN[i];
      if (r > m[0] && l < m[0] + m[2] && u > m[1] && o < m[1] + m[3]) return false;
    }
    return true;
  }

  /* ---------- the doors ----------
     x, y = the name sign on the map; one stands just below it. hit = the
     house, for tapping. */
  var TUEREN = [
    { id: "choc-noir", x: 452, y: 400, hit: [268, 90, 370, 330], name: "Kunstmuseum" },
    { id: "golden-standard", x: 965, y: 408, hit: [700, 90, 450, 330], name: "Café" },
    { id: "dough-vinci", x: 405, y: 706, hit: [250, 440, 330, 280], name: "Atelier" },
    { id: "charming-churro", x: 935, y: 710, hit: [718, 440, 440, 290], name: "Theater" },
    { id: "the-sweetheart", x: 628, y: 928, hit: [480, 700, 300, 250], name: "Festplatz" },
    { id: "biscoff-break", x: 990, y: 1158, hit: [770, 870, 440, 300], name: "Werkstatt" },
    { id: "bibliothek", x: 272, y: 1158, hit: [20, 860, 470, 300], name: "Bibliothek" },
    { id: "ausgang", x: 640, y: 1236, hit: [560, 1195, 160, 59], name: "Zum Cookie-Shop", unten: true }
  ];
  TUEREN.forEach(function (t) {
    t.sx = t.x; t.sy = t.unten ? t.y - 30 : t.y + 34;
    var f = W.figur(t.id);
    t.label = f ? f.titel : t.name;
  });
  function tuerBei(x, y) {
    for (var i = 0; i < TUEREN.length; i++) {
      var t = TUEREN[i];
      if (Math.abs(x - t.sx) < 62 && Math.abs(y - t.sy) < 44) return t;
    }
    return null;
  }

  /* ---------- the friends standing in front of their houses ---------- */
  var FREUNDE = [
    { id: "choc-noir", x: 590, y: 452 }, { id: "golden-standard", x: 838, y: 452 },
    { id: "dough-vinci", x: 528, y: 752 }, { id: "charming-churro", x: 1078, y: 750 },
    { id: "the-sweetheart", x: 748, y: 972 }, { id: "biscoff-break", x: 858, y: 1200 }
  ];
  var FIGUR = {}, STEHT = {};
  ["golden-standard", "choc-noir", "dough-vinci", "charming-churro", "biscoff-break"].forEach(function (id) {
    FIGUR[id] = picture("images/spiel/sh/" + id + "-figur.webp");
  });
  STEHT["the-sweetheart"] = picture("images/spiel/sh/steht.webp");

  /* walking pictures of every figure: front, side (looks right), back */
  var GANG = {
    "the-sweetheart": { vorn: picture("images/spiel/sh/geht-vorn.webp"), seite: picture("images/spiel/sh/geht-seite.webp"), hinten: picture("images/spiel/sh/geht-hinten.webp") },
    "golden-standard": { vorn: picture("images/spiel/gs/gs-gehen-vorn.webp"), seite: picture("images/spiel/gs/gs-gehen-seite.webp"), hinten: picture("images/spiel/gs/gs-gehen-hinten.webp") }
  };
  ["biscoff-break", "dough-vinci", "choc-noir", "charming-churro"].forEach(function (id) {
    GANG[id] = { seite: picture("images/spiel/gs/geht-" + id + ".webp") };
  });

  /* the treasures hidden in the town */
  var SCHATZORTE = [
    { id: "lupe", x: 212, y: 640 },        // behind the lamp post by the river
    { id: "herz", x: 422, y: 818 },        // next to the bench
    { id: "note", x: 1108, y: 738 }        // by the bushes behind the theatre
  ];
  var SCHATZBILD = {};
  W.SCHAETZE.forEach(function (s) {
    SCHATZBILD[s.id] = picture("data:image/svg+xml;charset=utf-8," + encodeURIComponent(W.schatzIcon(s.id).replace("<svg ", '<svg xmlns="http://www.w3.org/2000/svg" ')));
  });

  /* a painting for the atelier (one of the public-domain paintings in Dough Vinci's game) */
  var GEMAELDE = picture("images/spiel/sonnenblumen.webp");
  var CHURROKOPF = picture("images/spiel/sh/charming-churro-kopf.webp");

  /* ---------- state ---------- */
  var welt = W.lesen();
  var avatar = welt.avatar || "the-sweetheart";
  var held = { x: 640, y: 1110, dir: 1, blick: "vorn", geht: false, schritt: 0 };
  var start = welt.zuletzt ? TUEREN.filter(function (t) { return t.id === welt.zuletzt.id; })[0] : null;
  if (start) { held.x = start.sx; held.y = start.sy + 6; }
  var tasten = {}, pfad = null, ziel = null;
  var fort = W.fortschritt();
  var kam = { x: 0, y: 0 }, skala = 1;

  /* ---------- size: fill the stage; full screen on phones and tablets ---------- */
  function groesse() {
    var dpr = Math.min(2, window.devicePixelRatio || 1), w, h;
    if (TOUCH) { w = window.innerWidth; h = window.innerHeight; }
    else { var r = stage.getBoundingClientRect(); w = r.width; h = r.height; }
    w = Math.max(200, Math.round(w)); h = Math.max(200, Math.round(h));
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    }
    if (TOUCH && T) T.voll(stage, true);
  }
  window.addEventListener("resize", function () { setTimeout(groesse, 30); });
  window.addEventListener("orientationchange", function () { setTimeout(groesse, 300); });

  /* ---------- walking ---------- */
  var SCHNELL = 250;           // picture pixels per second
  function gehe(dx, dy, dt) {
    var len = Math.sqrt(dx * dx + dy * dy); if (!len) return false;
    var vx = dx / len * SCHNELL * dt, vy = dy / len * SCHNELL * dt, moved = false;
    if (frei(held.x + vx, held.y)) { held.x += vx; moved = true; }
    if (frei(held.x, held.y + vy)) { held.y += vy; moved = true; }
    if (Math.abs(dx) > Math.abs(dy) * 0.8) { held.blick = "seite"; held.dir = dx > 0 ? 1 : -1; }
    else held.blick = dy > 0 ? "vorn" : "hinten";
    return moved;
  }

  /* tap to walk: a simple search on a grid of 16-pixel cells */
  var Z = 16, N = Math.ceil(KARTE / Z), netz = null;
  function baueNetz() {
    netz = new Uint8Array(N * N);
    for (var j = 0; j < N; j++) for (var i = 0; i < N; i++) netz[j * N + i] = frei(i * Z + Z / 2, j * Z + Z / 2) ? 1 : 0;
  }
  function naechsteFreie(i, j) {
    for (var r = 0; r < 12; r++) for (var dj = -r; dj <= r; dj++) for (var di = -r; di <= r; di++) {
      var a = i + di, b = j + dj;
      if (a >= 0 && b >= 0 && a < N && b < N && netz[b * N + a]) return [a, b];
    }
    return null;
  }
  function suche(zx, zy) {
    if (!netz) baueNetz();
    var s = naechsteFreie(Math.floor(held.x / Z), Math.floor(held.y / Z)), e = naechsteFreie(Math.floor(zx / Z), Math.floor(zy / Z));
    if (!s || !e) return null;
    var von = new Int32Array(N * N).fill(-1), q = [s[1] * N + s[0]], k = 0;
    von[q[0]] = q[0];
    var ende = e[1] * N + e[0];
    while (k < q.length) {
      var c = q[k++]; if (c === ende) break;
      var ci = c % N, cj = (c - ci) / N;
      [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]].forEach(function (d) {
        var a = ci + d[0], b = cj + d[1];
        if (a < 0 || b < 0 || a >= N || b >= N) return;
        var n = b * N + a;
        if (von[n] !== -1 || !netz[n]) return;
        if (d[0] && d[1] && (!netz[cj * N + a] || !netz[b * N + ci])) return;
        von[n] = c; q.push(n);
      });
    }
    if (von[ende] === -1) return null;
    var weg = [], c2 = ende;
    while (c2 !== von[c2]) { weg.push([(c2 % N) * Z + Z / 2, Math.floor(c2 / N) * Z + Z / 2]); c2 = von[c2]; }
    weg.reverse();
    if (weg.length) weg[weg.length - 1] = [zx, zy];
    return weg;
  }

  /* ---------- keys: arrows and the space bar ---------- */
  var PFEILE = { ArrowLeft: 1, ArrowRight: 1, ArrowUp: 1, ArrowDown: 1 };
  document.addEventListener("keydown", function (e) {
    if (e.key !== " " && !PFEILE[e.key]) return;
    if (e.target && /^(INPUT|TEXTAREA)$/.test(e.target.tagName)) return;
    e.preventDefault();
    if (P.offen()) { if (!e.repeat || e.key !== " ") P.taste(e.key); return; }
    if (e.key === " ") { if (!e.repeat) betrete(); return; }
    tasten[e.key] = true; pfad = null; ziel = null;
  });
  document.addEventListener("keyup", function (e) {
    if (PFEILE[e.key]) tasten[e.key] = false;
    if (e.key === " ") e.preventDefault();        // the space bar never "clicks" a button a second time on its own
  });
  window.addEventListener("blur", function () { tasten = {}; });

  function betrete(t) {
    t = t || tuerBei(held.x, held.y);
    if (!t) { zeigeHinweis(); return; }
    tasten = {}; pfad = null; ziel = null;
    if (t.id === "ausgang") { window.location.href = "index.html#cookies"; return; }
    if (t.id === "bibliothek") { P.bibliothek(); return; }
    P.gebaeude(W.figur(t.id));
  }

  /* ---------- tapping ---------- */
  function weltPunkt(e) {
    var r = canvas.getBoundingClientRect();
    var px = (e.clientX - r.left) / r.width * canvas.width, py = (e.clientY - r.top) / r.height * canvas.height;
    return { x: px / skala + kam.x, y: py / skala + kam.y };
  }
  canvas.addEventListener("pointerdown", function (e) {
    if (P.offen()) return;
    e.preventDefault();
    canvas.focus({ preventScroll: true });
    var p = weltPunkt(e), t = null;
    TUEREN.forEach(function (d) { var h = d.hit; if (p.x > h[0] && p.x < h[0] + h[2] && p.y > h[1] && p.y < h[1] + h[3]) t = d; });
    if (!t) { var nah = tuerBei(p.x, p.y); if (nah) t = nah; }
    if (t) {
      if (tuerBei(held.x, held.y) === t) { betrete(t); return; }
      pfad = suche(t.sx, t.sy); ziel = t;
    } else {
      SCHATZORTE.forEach(function (s) { if (Math.abs(p.x - s.x) < 40 && Math.abs(p.y - s.y) < 40) p = { x: s.x, y: s.y + 12 }; });
      pfad = suche(p.x, p.y); ziel = null;
    }
  });

  /* ---------- message line ---------- */
  var letzterHinweis = "";
  function setzeHinweis(text) { if (text !== letzterHinweis) { hinweis.textContent = text; letzterHinweis = text; } }
  function zeigeHinweis() {
    var t = tuerBei(held.x, held.y);
    if (t) setzeHinweis("");                       // the bubble over the figure says it
    else setzeHinweis(TOUCH ? "Tippe auf ein Haus, und du läufst hin." : "Lauf mit den Pfeiltasten zu einem Haus.");
  }

  /* ---------- treasures ---------- */
  function schaetzePruefen() {
    SCHATZORTE.forEach(function (s) {
      if (welt.schaetze[s.id]) return;
      if (Math.abs(held.x - s.x) < 34 && Math.abs(held.y - 14 - s.y) < 40) {
        W.finde(s.id); welt = W.lesen(); funkeln(s.x, s.y);
        if (W.gefunden().length === W.SCHAETZE.length) setTimeout(function () { tasten = {}; P.ueberraschung(); }, 1200);
      }
    });
  }
  var funken = [];
  function funkeln(x, y) { for (var i = 0; i < 14; i++) funken.push({ x: x, y: y, vx: (Math.random() - 0.5) * 220, vy: -Math.random() * 220 - 40, t: 0 }); }

  /* ---------- drawing ---------- */
  function figurBild(id) {
    if (id === "the-sweetheart") return { img: STEHT[id], sx: 0, sw: STEHT[id].naturalWidth };
    var f = FIGUR[id]; if (!ready(f)) return null;
    return { img: f, sx: 0, sw: f.naturalWidth / 4 };
  }
  function zeichneFreund(fr, now) {
    var b = figurBild(fr.id); if (!b || !ready(b.img)) return;
    var h = 86, w = h * b.sw / b.img.naturalHeight, wipp = Math.sin(now / 700 + fr.x) * 1.5;
    ctx.fillStyle = "rgba(40,20,10,0.22)"; ctx.beginPath(); ctx.ellipse(fr.x, fr.y, w * 0.32, 6, 0, 0, Math.PI * 2); ctx.fill();
    ctx.drawImage(b.img, b.sx, 0, b.sw, b.img.naturalHeight, fr.x - w / 2, fr.y - h + wipp, w, h - wipp);
  }
  function zeichneHeld(now) {
    var g = GANG[avatar] || GANG["the-sweetheart"], img, spiegeln = false;
    var h = 104, bob = held.geht ? Math.abs(Math.sin(held.schritt)) * 5 : 0, kipp = held.geht ? Math.sin(held.schritt) * 0.05 : 0;
    if (held.blick === "seite" || !g.vorn) { img = g.seite; spiegeln = held.dir < 0; }
    if (held.blick === "vorn" && g.vorn) img = g.vorn;
    if (held.blick === "hinten" && g.hinten) img = g.hinten;
    if (!held.geht && !g.vorn && held.blick !== "seite") {      // standing, facing us: the friend's own standing picture
      var b = figurBild(avatar);
      if (b && ready(b.img)) {
        var w0 = h * b.sw / b.img.naturalHeight;
        ctx.fillStyle = "rgba(40,20,10,0.28)"; ctx.beginPath(); ctx.ellipse(held.x, held.y, w0 * 0.3, 7, 0, 0, Math.PI * 2); ctx.fill();
        ctx.drawImage(b.img, b.sx, 0, b.sw, b.img.naturalHeight, held.x - w0 / 2, held.y - h, w0, h);
        return;
      }
    }
    if (!ready(img)) return;
    var w = h * img.naturalWidth / img.naturalHeight;
    ctx.fillStyle = "rgba(40,20,10,0.28)"; ctx.beginPath(); ctx.ellipse(held.x, held.y, w * 0.3, 7, 0, 0, Math.PI * 2); ctx.fill();
    ctx.save(); ctx.translate(held.x, held.y - bob); ctx.rotate(kipp); if (spiegeln) ctx.scale(-1, 1);
    ctx.drawImage(img, -w / 2, -h, w, h); ctx.restore();
  }

  /* what the games have saved, shown in the town */
  function plakette(x, y, text, farbe) {
    ctx.font = "700 20px Andika, Verdana, sans-serif";
    var w = ctx.measureText(text).width + 22;
    ctx.fillStyle = "#3A1D12"; rund(x - w / 2 - 3, y - 17, w + 6, 34, 17); ctx.fill();
    ctx.fillStyle = farbe || "#FFF6E1"; rund(x - w / 2, y - 14, w, 28, 14); ctx.fill();
    ctx.fillStyle = "#3A1D12"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(text, x, y + 1);
  }
  function rund(x, y, w, h, r) {
    ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
  }
  function lichterkette(x1, x2, y, durch, now) {
    ctx.strokeStyle = "#3A1D12"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x1, y);
    ctx.quadraticCurveTo((x1 + x2) / 2, y + durch * 2, x2, y); ctx.stroke();
    var farben = ["#F2B632", "#E34B5A", "#4E89C9", "#8FC24B", "#E8508F"];
    for (var i = 1; i < 10; i++) {
      var t = i / 10, x = x1 + (x2 - x1) * t, yy = y + durch * 4 * t * (1 - t);
      ctx.globalAlpha = 0.65 + 0.35 * Math.sin(now / 300 + i);
      ctx.fillStyle = farben[i % farben.length]; ctx.beginPath(); ctx.arc(x, yy + 6, 6, 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = 1;
    }
  }
  function zeichneLeben(now) {
    var p = fort;
    if (p.gs > 0) {                                  // the café: lights and a number of shifts
      lichterkette(820, 1140, 248, 18, now);
      if (p.gs >= 6) lichterkette(700, 820, 262, 14, now);
      plakette(1118, 352, "★ " + p.gs, "#FBE6AE");
    }
    if (p.cn > 0) {                                  // the museum: solved case files on the steps
      for (var i = 0; i < Math.min(p.cn, 8); i++) {
        ctx.fillStyle = i % 2 ? "#C98A4B" : "#B57A3E"; ctx.strokeStyle = "#3A1D12"; ctx.lineWidth = 2;
        rund(604, 352 - i * 7, 46, 12, 3); ctx.fill(); ctx.stroke();
      }
      plakette(627, 332 - Math.min(p.cn, 8) * 7, p.cn + (p.cn === 1 ? " Akte" : " Akten"), "#EFD9B5");
    }
    if (p.dv > 0 && ready(GEMAELDE)) {               // the atelier: a finished painting
      ctx.fillStyle = "#3A1D12"; ctx.fillRect(546, 540, 64, 78);
      ctx.fillStyle = "#E2B13C"; ctx.fillRect(549, 543, 58, 72);
      ctx.drawImage(GEMAELDE, 556, 550, 44, 58);
      if (p.dv > 1) plakette(578, 632, "× " + p.dv, "#E2F0C8");
    }
    if (p.cc > 0) {                                  // the theatre: posters
      [[736, 548], [1080, 548]].slice(0, p.cc >= 10 ? 2 : 1).forEach(function (q) {
        ctx.fillStyle = "#3A1D12"; ctx.fillRect(q[0] - 2, q[1] - 2, 56, 80);
        ctx.fillStyle = "#FFF6E1"; ctx.fillRect(q[0], q[1], 52, 76);
        ctx.fillStyle = "#D94B3B"; ctx.fillRect(q[0], q[1], 52, 16);
        if (ready(CHURROKOPF)) ctx.drawImage(CHURROKOPF, 0, 0, CHURROKOPF.naturalWidth / 4, CHURROKOPF.naturalHeight, q[0] + 6, q[1] + 18, 40, 40);
        ctx.fillStyle = "#3A1D12"; ctx.font = "700 9px Andika, Verdana, sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
        ctx.fillText("HEUTE!", q[0] + 26, q[1] + 8); ctx.font = "700 11px Andika, Verdana, sans-serif"; ctx.fillText("Churro", q[0] + 26, q[1] + 67);
      });
      plakette(1052, 668, "♪ " + p.cc, "#FDE3DF");
    }
    if (p.bb > 0) {                                  // the workshop: a turning gear
      zahnrad(1078, 918, 24, now / 900, "#D9903A");
      if (p.bb >= 10) zahnrad(1112, 900, 16, -now / 600, "#B9BEC6");
      plakette(1110, 1130, "⚙ " + p.bb, "#FBE6AE");
    }
    if (p.sh > 0) {                                  // the fountain: hearts float up
      var n = Math.min(p.sh, 9);
      for (var k = 0; k < n; k++) {
        var t = ((now / 2600) + k / n) % 1, x = 628 + Math.sin(k * 2.1 + now / 900) * 70, y = 780 - t * 120;
        ctx.globalAlpha = 1 - t; herz(x, y, 9); ctx.globalAlpha = 1;
      }
    }
  }
  function zahnrad(x, y, r, a, farbe) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(a);
    ctx.beginPath();
    for (var i = 0; i < 16; i++) { var w = i / 16 * Math.PI * 2, rr = i % 2 ? r : r * 1.28; ctx.lineTo(Math.cos(w) * rr, Math.sin(w) * rr); }
    ctx.closePath(); ctx.fillStyle = farbe; ctx.fill(); ctx.strokeStyle = "#3A1D12"; ctx.lineWidth = 3; ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, r * 0.38, 0, Math.PI * 2); ctx.fillStyle = "#3A1D12"; ctx.fill();
    ctx.restore();
  }
  function herz(x, y, s) {
    ctx.fillStyle = "#E34B5A"; ctx.strokeStyle = "#3A1D12"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(x, y + s);
    ctx.bezierCurveTo(x - s * 1.6, y, x - s, y - s, x, y - s * 0.35);
    ctx.bezierCurveTo(x + s, y - s, x + s * 1.6, y, x, y + s);
    ctx.fill(); ctx.stroke();
  }
  function zeichneSchaetze(now) {
    SCHATZORTE.forEach(function (s) {
      if (welt.schaetze[s.id] || !ready(SCHATZBILD[s.id])) return;
      var g = 30 + Math.sin(now / 400) * 2;
      ctx.globalAlpha = 0.9; ctx.drawImage(SCHATZBILD[s.id], s.x - g / 2, s.y - g / 2, g, g); ctx.globalAlpha = 1;
      if (Math.sin(now / 520 + s.x) > 0.92) { ctx.fillStyle = "rgba(255,255,255,0.9)"; ctx.beginPath(); ctx.arc(s.x + 10, s.y - 12, 3, 0, Math.PI * 2); ctx.fill(); }
    });
  }

  function blase(text) {                             // drawn in screen pixels, so it stays readable
    var sx = (held.x - kam.x) * skala, sy = (held.y - 112 - kam.y) * skala;
    var dpr = canvas.width / Math.max(1, canvas.getBoundingClientRect().width);
    var gr = Math.round(15 * dpr);
    ctx.font = "700 " + gr + "px Andika, Verdana, sans-serif";
    var w = ctx.measureText(text).width + gr * 1.4, h = gr * 2;
    sx = Math.max(w / 2 + 6, Math.min(canvas.width - w / 2 - 6, sx)); sy = Math.max(h + 6, sy);
    ctx.fillStyle = "#3A1D12"; rund(sx - w / 2 - 3, sy - h - 3, w + 6, h + 6, h / 2 + 3); ctx.fill();
    ctx.fillStyle = "#FFF6E1"; rund(sx - w / 2, sy - h, w, h, h / 2); ctx.fill();
    ctx.fillStyle = "#3A1D12"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(text, sx, sy - h / 2 + 1);
  }

  function zeichne(now) {
    var cw = canvas.width, ch = canvas.height;
    skala = Math.max(cw, ch) / KARTE;
    var vw = cw / skala, vh = ch / skala;
    kam.x = Math.max(0, Math.min(KARTE - vw, held.x - vw / 2));
    kam.y = Math.max(0, Math.min(KARTE - vh, held.y - 60 - vh / 2));
    if (vw > KARTE) kam.x = (KARTE - vw) / 2;
    if (vh > KARTE) kam.y = (KARTE - vh) / 2;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = "#2A1420"; ctx.fillRect(0, 0, cw, ch);
    ctx.setTransform(skala, 0, 0, skala, -kam.x * skala, -kam.y * skala);
    if (ready(STADT)) ctx.drawImage(STADT, 0, 0, KARTE, KARTE);
    zeichneLeben(now);
    zeichneSchaetze(now);

    /* friends and the walker, back to front */
    var leute = FREUNDE.filter(function (f) { return f.id !== avatar; }).map(function (f) { return { y: f.y, f: f }; });
    leute.push({ y: held.y, held: true });
    leute.sort(function (a, b) { return a.y - b.y; });
    leute.forEach(function (l) { if (l.held) zeichneHeld(now); else zeichneFreund(l.f, now); });

    funken = funken.filter(function (f) { return f.t < 0.9; });
    funken.forEach(function (f) {
      ctx.globalAlpha = 1 - f.t / 0.9; ctx.fillStyle = "#F2B632";
      ctx.beginPath(); ctx.arc(f.x + f.vx * f.t, f.y + f.vy * f.t + 200 * f.t * f.t, 5, 0, Math.PI * 2); ctx.fill();
    });
    ctx.globalAlpha = 1;

    ctx.setTransform(1, 0, 0, 1, 0, 0);
    var t = tuerBei(held.x, held.y);
    if (t && !P.offen() && !held.geht) blase((TOUCH ? "Los: " : "Leertaste: ") + (t.id === "ausgang" ? "Cookie-Shop" : t.id === "bibliothek" ? "Bibliothek" : t.label));
  }

  /* ---------- the loop ---------- */
  var vorher = 0;
  function schritt(now) {
    window.requestAnimationFrame(schritt);
    var dt = Math.min(0.05, (now - (vorher || now)) / 1000); vorher = now;
    funken.forEach(function (f) { f.t += dt; });
    var dx = 0, dy = 0;
    if (!P.offen()) {
      if (tasten.ArrowLeft) dx -= 1; if (tasten.ArrowRight) dx += 1;
      if (tasten.ArrowUp) dy -= 1; if (tasten.ArrowDown) dy += 1;
      if (!dx && !dy && pfad && pfad.length) {
        var p = pfad[0], ex = p[0] - held.x, ey = p[1] - held.y, d = Math.sqrt(ex * ex + ey * ey);
        if (d < 8) { pfad.shift(); if (!pfad.length) { pfad = null; if (ziel) { var z = ziel; ziel = null; held.blick = "vorn"; betrete(z); } } }
        else { dx = ex; dy = ey; }
      }
    }
    held.geht = false;
    if (dx || dy) { held.geht = gehe(dx, dy, dt); if (held.geht) held.schritt += dt * 9; else if (pfad) { pfad = null; ziel = null; } }
    if (held.geht) schaetzePruefen();
    zeigeHinweis();
    try { zeichne(now); } catch (e) { /* keep walking even if one picture fails */ }
  }

  /* ---------- the buttons below the town and on top of it ---------- */
  Array.prototype.forEach.call(document.querySelectorAll("[data-oeffne]"), function (b) {
    b.addEventListener("click", function () {
      tasten = {};
      var was = b.getAttribute("data-oeffne");
      if (was === "pass") P.pass(); else if (was === "quiz") P.quiz(); else P.figur();
    });
  });
  document.getElementById("hud-pass").addEventListener("click", function () { tasten = {}; P.bibliothek(); });

  P.beiZu(function () {
    fort = W.fortschritt(); welt = W.lesen();
    if (T) T.zeige({ pfeile: "alle", leer: "Los" });
    canvas.focus({ preventScroll: true });
  });
  P.beiAvatar(function (id) { avatar = id; });

  /* ---------- go ---------- */
  groesse();
  if (T) T.zeige({ pfeile: "alle", leer: "Los" });
  canvas.focus({ preventScroll: true });
  window.requestAnimationFrame(schritt);

  /* for trying things out: ?probe=1 */
  if (PROBE) window.__welt = { held: held, setze: function (x, y) { held.x = x; held.y = y; }, fort: function () { fort = W.fortschritt(); welt = W.lesen(); return fort; }, tueren: TUEREN, frei: frei };
})();
