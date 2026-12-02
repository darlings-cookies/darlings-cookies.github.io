/* =====================================================================
   DARLINGS – «The Charming Churro – Born to Perform»: dancing and stages

   – her dance moves: each move is a little animation of her own pictures
     (moved, turned, squashed, mirrored; her look never changes),
   – how the other DARLINGS dance, each in their own way,
   – sparkles, hearts, paint and confetti,
   – the stages: painted rooms with evening and night light, or drawn ones.
   Used by js/spiel-charming-churro.js and -studio.js as window.ChurroTanz.
   ===================================================================== */
(function () {
  "use strict";

  function picture(src) { var p = new Image(); p.src = src; return p; }
  function ready(img) { return !!img && img.complete && img.naturalWidth > 0; }
  var BASE = "../images/";

  /* Her pictures. k = how big to draw it so the cookie stays the same size; ax = where her middle is. */
  var POSES = {
    stehen: { k: 1, ax: 0.5 }, gehen: { k: 0.84, ax: 0.57 }, kuss: { k: 1, ax: 0.58 },
    pose: { k: 0.84, ax: 0.56 }, dreh: { k: 1.08, ax: 0.5 }, zwinker: { k: 0.86, ax: 0.6 },
    // the dance sheet (images/spiel/cc/): k and ax measured so her cookie stays the same size
    "schritt-a": { k: 0.91, ax: 0.56, cc: 1 }, "schritt-b": { k: 0.94, ax: 0.42, cc: 1 }, puh: { k: 0.92, ax: 0.57, cc: 1 },
    kusshand: { k: 0.95, ax: 0.56, cc: 1 }, seite: { k: 1.0, ax: 0.42, cc: 1 }, offen: { k: 0.93, ax: 0.53, cc: 1 },
    sprung: { k: 0.88, ax: 0.49, cc: 1 }, knicks: { k: 0.9, ax: 0.46, cc: 1 }, dip: { k: 0.86, ax: 0.54, cc: 1 },
    wirbel: { k: 0.94, ax: 0.5, cc: 1 }, stolpern: { k: 0.92, ax: 0.53, cc: 1 }
  };
  Object.keys(POSES).forEach(function (n) { POSES[n].img = picture(BASE + (POSES[n].cc ? "spiel/cc/churro-" : "spiel/churro-") + n + ".webp"); });

  /* The others: a strip of four pictures each (standing, happy, big, unsure), Sweetheart as single pictures. */
  var FIGUREN = {
    gs: { img: picture(BASE + "spiel/sh/golden-standard-figur.webp") },
    bb: { img: picture(BASE + "spiel/sh/biscoff-break-figur.webp") },
    dv: { img: picture(BASE + "spiel/sh/dough-vinci-figur.webp") },
    noir: { img: picture(BASE + "spiel/sh/choc-noir-figur.webp") }
  };
  var BB_TANZT = picture(BASE + "spiel/cc/biscoff-tanzt.webp");      // Biscoff kicking and pointing: his dance picture
  var SH = { steht: picture(BASE + "spiel/sh/steht.webp"), jubelt: picture(BASE + "spiel/sh/jubelt.webp"),
    herz: picture(BASE + "spiel/sh/herz.webp"), erroetet: picture(BASE + "spiel/sh/erroetet.webp"), besorgt: picture(BASE + "spiel/sh/besorgt.webp") };

  /* ---------- her moves ----------
     A move is a function of k (0 to 1 over its length): which picture, and how it is moved.
     dx, dy are parts of her height; sx < 0 means mirrored (that is how she turns around). */
  function form() { return { pose: "stehen", dx: 0, dy: 0, rot: 0, sx: 1, sy: 1, alpha: 1, fx: "", ghost: 0 }; }
  var PI = Math.PI;
  function ease(x) { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); }
  /* a turn with her real pictures: to the side, the spin with the golden rings, arms open */
  function turn(f, k) { f.pose = k < 0.25 ? "seite" : k < 0.8 ? "wirbel" : "offen"; f.rot = k > 0.25 && k < 0.8 ? 0.06 * Math.sin(8 * PI * k) : 0; }
  var ZUG = {
    "schritt-l": function (f, k, s) { f.pose = "schritt-a"; f.dx = -0.13 * s; f.dy = -0.02 * s; f.rot = 0.04 * s; },
    "schritt-r": function (f, k, s) { f.pose = "schritt-b"; f.dx = 0.13 * s; f.dy = -0.02 * s; f.rot = -0.04 * s; },
    dreh: function (f, k, s) { turn(f, k); f.dy = -0.03 * s; f.fx = "glitzer"; },
    pose: function (f, k) { f.pose = "pose"; var p = Math.max(0, 1 - k * 5); f.sx = f.sy = 1 + 0.06 * p; f.rot = 0.03; },
    sprung: function (f, k, s) { f.pose = k < 0.12 || k > 0.88 ? "stehen" : "sprung"; f.dy = -0.24 * s; f.sy = k < 0.12 || k > 0.88 ? 0.9 : 1.02; },
    knicks: function (f, k, s) { f.pose = "knicks"; f.dy = 0.03 * s; f.sy = 1 - 0.06 * s; },
    zwinker: function (f, k, s) { f.pose = "zwinker"; f.rot = 0.08 * s; f.dx = 0.03 * s; },
    huefte: function (f, k) { f.pose = "stehen"; f.rot = 0.12 * Math.sin(4 * PI * k) * (1 - 0.3 * k); f.dx = 0.03 * Math.sin(4 * PI * k); },
    chacha: function (f, k) { var n = Math.floor(k * 3); f.pose = n % 2 ? "schritt-b" : "schritt-a"; f.dx = 0.07 * Math.sin(3 * PI * k); f.dy = -0.03 * Math.abs(Math.sin(3 * PI * k)); },
    swingkick: function (f, k, s) { f.pose = "gehen"; f.rot = -0.22 * s; f.dy = -0.05 * s; f.dx = 0.03 * s; },
    shuffle: function (f, k) { f.pose = k < 0.5 ? "schritt-a" : "schritt-b"; f.dy = -0.04 * Math.abs(Math.sin(4 * PI * k)); f.dx = 0.04 * Math.sin(2 * PI * k); },
    walzer: function (f, k, s) { f.pose = ["offen", "seite", "wirbel", "offen"][Math.min(3, Math.floor(k * 4))]; f.dx = 0.12 * Math.sin(2 * PI * k); f.dy = -0.05 * s; f.fx = "glitzer"; },
    rutscher: function (f, k) {
      f.pose = "gehen";
      if (k < 0.45) { f.dx = 0.1 * Math.sin(PI * k / 0.45); }
      else { f.sx = -1; f.rot = 0.15 * Math.sin(10 * PI * k) * (1 - k); f.dx = -0.05 * Math.sin(PI * (k - 0.45) / 0.55); }
    },
    praezision: function (f, k) { f.pose = "pose"; f.rot = k < 0.2 ? 0.15 * (1 - k / 0.2) : 0; f.sx = f.sy = 1.05; f.fx = "gold"; },
    funk: function (f, k) { var w = Math.sin(4 * PI * k); f.pose = "zwinker"; f.dy = -0.03 * Math.abs(w); f.rot = 0.1 * w; f.sy = 1 - 0.05 * Math.abs(w); },
    freeze: function (f, k) { f.pose = "pose"; f.rot = 0.3 * ease(k * 6) * (k > 0.85 ? (1 - k) / 0.15 : 1); f.dx = -0.04 * ease(k * 6); },
    drehsprung: function (f, k, s) { f.pose = k < 0.45 ? "sprung" : "wirbel"; f.dy = -0.22 * s; f.fx = "glitzer"; },
    welle: function (f, k) { f.pose = "stehen"; f.sy = 1 + 0.08 * Math.sin(4 * PI * k); f.sx = 1 - 0.05 * Math.sin(4 * PI * k + 1); f.rot = 0.05 * Math.sin(2 * PI * k); },
    farbwirbel: function (f, k, s) { f.pose = k < 0.2 ? "seite" : "wirbel"; f.rot = 0.08 * Math.sin(4 * PI * k); f.dy = -0.04 * s; f.fx = "farbe"; },
    schatten: function (f, k) { f.pose = "seite"; f.dx = 0.1 - 0.2 * k; f.ghost = 2; f.alpha = 0.85; },
    pirouette: function (f, k, s) { f.pose = k < 0.25 ? "seite" : k < 0.85 ? "wirbel" : "offen"; f.dy = -0.05 * s; f.sy = 1.04; f.fx = "glitzer"; },
    mondgleiter: function (f, k, s) { f.pose = "schritt-a"; f.dx = -0.14 * s; f.ghost = 1; f.fx = "stern"; },
    tango: function (f, k) { var dip = k < 0.3 ? ease(k / 0.3) : k > 0.85 ? 1 - ease((k - 0.85) / 0.15) : 1; f.pose = dip > 0.35 ? "dip" : "seite"; f.rot = -0.1 * dip; f.dy = 0.02 * dip; f.dx = -0.04 * dip; },
    spirale: function (f, k, s) { f.pose = "wirbel"; f.rot = 0.1 * Math.sin(6 * PI * k); f.sy = 1 - 0.12 * s; f.dy = 0.04 * s; f.fx = "stern"; },
    auftritt: function (f, k) { f.pose = Math.floor(k * 4) % 2 ? "schritt-b" : "schritt-a"; f.dx = 0.16 * (k - 0.5); f.dy = -0.03 * Math.abs(Math.sin(2 * PI * k)); },
    impro: function (f, k, s) { if (k < 0.5) { f.pose = "zwinker"; f.rot = 0.14 * Math.sin(6 * PI * k); } else { f.pose = "offen"; f.dy = -0.08 * s; } },
    stern: function (f, k, s) { f.pose = "pose"; f.sx = f.sy = 1 + 0.1 * s; f.fx = "stern"; },
    wippe: function (f, k) { f.pose = "stehen"; f.rot = 0.1 * Math.sin(2 * PI * k); f.dy = 0.02 * Math.sin(4 * PI * k); },
    verbeugung: function (f, k, s) { f.pose = "knicks"; f.rot = 0.22 * s; f.dy = 0.02 * s; },
    herzklopfen: function (f, k) { f.pose = "knicks"; var p = Math.abs(Math.sin(4 * PI * k)); f.sx = f.sy = 1 + 0.06 * p; f.fx = "herz"; },
    kuss: function (f, k, s) { f.pose = k < 0.35 ? "kuss" : "kusshand"; f.rot = 0.05 * s; f.fx = "herz"; },
    stolper: function (f, k) { f.pose = k < 0.7 ? "stolpern" : "offen"; f.rot = 0.18 * Math.sin(6 * PI * k) * (1 - k); f.dx = 0.05 * Math.sin(3 * PI * k); },
    schweben: function (f, k, s) { f.pose = "offen"; f.dy = -0.09 * s; f.rot = 0.05 * Math.sin(2 * PI * k); f.fx = "glitzer"; },
    wiege: function (f, k) { f.pose = "stehen"; f.rot = 0.14 * Math.sin(2 * PI * k); f.dx = 0.05 * Math.sin(2 * PI * k); },
    festhuepfer: function (f, k) { var j = Math.abs(Math.sin(2 * PI * k)); f.pose = j > 0.25 ? "sprung" : "offen"; f.dy = -0.2 * j; f.fx = "konfetti"; },
    ola: function (f, k, s) { f.pose = "offen"; f.sy = 1 + 0.08 * s; f.dy = -0.06 * s; f.fx = "konfetti"; },
    queen: function (f, k) { f.pose = "pose"; f.sx = f.sy = 1 + 0.08 * ease(k * 4); f.rot = 0.06; f.fx = "gold"; },
    finale: function (f, k, s) { f.pose = k < 0.3 ? "sprung" : "wirbel"; f.dy = -0.18 * s; f.fx = "konfetti"; },
    // her own pictures for the moments in between
    stolpern: function (f, k) { f.pose = "stolpern"; f.rot = 0.12 * Math.sin(8 * PI * k) * (1 - k); },
    puh: function (f, k, s) { f.pose = "puh"; f.dy = 0.01 * s; },
    jubel: function (f, k, s) { f.pose = "wirbel"; f.dy = -0.06 * s; f.fx = "glitzer"; },
    alle: function (f, k, s) {                    // a bit of everyone: precise, the wrong way round, colourful, cool
      var q = Math.floor(k * 4), kk = k * 4 - q, ss = Math.sin(PI * kk);
      if (q === 0) { f.pose = "pose"; f.rot = kk < 0.3 ? 0.12 * (1 - kk / 0.3) : 0; f.fx = "gold"; }
      else if (q === 1) { f.pose = "schritt-b"; f.rot = 0.12 * Math.sin(6 * PI * kk); }
      else if (q === 2) { f.pose = "wirbel"; f.fx = "farbe"; }
      else { f.pose = "dip"; f.rot = -0.08 * ss; f.dy = 0.02 * ss; }
    }
  };
  function zugForm(id, k) {
    var f = form(), fn = ZUG[id];
    k = Math.max(0, Math.min(1, k));
    if (fn) fn(f, k, Math.sin(PI * k));
    return f;
  }
  /* standing and grooving between the moves */
  function ruheForm(beat, lively) {
    var f = form(), s = Math.abs(Math.sin(beat * PI));
    f.dy = -s * (lively ? 0.035 : 0.02); f.rot = Math.sin(beat * PI) * 0.045;
    return f;
  }

  /* Draw her: x, y = where her feet are, h = her height. */
  function zeichneChurro(ctx, x, y, h, f, mirror) {
    var p = POSES[f.pose] || POSES.stehen;
    if (!ready(p.img)) { p = POSES.stehen; if (!ready(p.img)) return; }
    var hh = h * p.k, w = hh * p.img.naturalWidth / p.img.naturalHeight, flip = (f.sx < 0) !== !!mirror;
    ctx.fillStyle = "rgba(20,8,10,0.3)";
    ctx.beginPath(); ctx.ellipse(x + f.dx * h, y + 2, h * 0.24 * Math.max(0.5, 1 + f.dy * 2), h * 0.042, 0, 0, PI * 2); ctx.fill();
    function one(dx, alpha) {
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(x + dx * h, y + f.dy * h); ctx.rotate(f.rot * (mirror ? -1 : 1));
      ctx.scale(Math.abs(f.sx) * (flip ? -1 : 1), f.sy);
      ctx.drawImage(p.img, -w * p.ax, -hh, w, hh);
      ctx.restore();
    }
    for (var g = f.ghost; g > 0; g--) one(f.dx + (mirror ? -1 : 1) * g * 0.07 * (f.sx < 0 ? 1 : -1), 0.18 * f.alpha);
    one(f.dx, f.alpha);
  }

  /* ---------- the others ---------- */
  /* how each of them dances: beat = the music's beat, pm = their own move ({at, dur, seed}), mood 0–1 */
  function figurStil(who, beat, now, pm, mood, extra) {
    var o = { frame: 0, rot: 0, dy: 0, flip: false, sx: 1, sy: 1, alpha: 1, bubble: "" };
    var k = pm ? Math.max(0, Math.min(1, (now - pm.at) / pm.dur)) : 1, active = pm && k < 1, s = Math.sin(PI * k);
    var big = mood > 0.85 || extra.spot;
    if (who === "gs") {                         // precise: a crisp little hop exactly on the beat
      var fr = beat - Math.floor(beat);
      o.dy = fr < 0.18 ? -0.04 * (1 - fr / 0.18) : 0;
      o.frame = active ? 1 : big ? 2 : 0;
      if (active) o.rot = 0.08 * s;
      if (extra.sad) o.frame = 3;
    } else if (who === "bb") {                  // always a little beside the beat, and sometimes the wrong way round
      var b = beat + 0.37;
      o.dy = -0.035 * Math.abs(Math.sin(b * PI));
      o.frame = active ? 1 : big ? 3 : (Math.floor(beat / 8) % 2 ? 2 : 0);
      if (active || big) o.tanz = true;          // kicking and pointing
      if (active && pm.seed % 3 === 0) { o.flip = k < 0.6; o.rot = 0.12 * Math.sin(8 * PI * k) * (1 - k); o.bubble = k < 0.5 ? "Ups!" : ""; }
    } else if (who === "dv") {                  // freestyle: big tilts, arms open
      o.rot = 0.1 * Math.sin(beat * PI / 2) + (active ? 0.14 * s * (pm.seed % 2 ? 1 : -1) : 0);
      o.dy = -0.03 * Math.abs(Math.sin(beat * PI));
      o.frame = active ? 2 : big ? 2 : 1;
    } else if (who === "noir") {                // cool: only a small nod, a dramatic lean when it counts
      o.rot = 0.04 * Math.max(0, Math.sin(beat * PI));
      o.frame = extra.still ? 2 : active ? 1 : big ? 1 : 0;
      if (active && extra.tango) o.rot = -0.2 * s;
    } else if (who === "sh") {                  // shy at first, happier with every step together
      o.dy = -0.025 * Math.abs(Math.sin(beat * PI)) * (0.5 + mood);
      o.pose = extra.sad ? "besorgt" : active ? (pm.seed % 2 ? "jubelt" : "herz") : big ? "jubelt" : extra.shy ? "erroetet" : "steht";
      if (extra.stolper) { o.rot = 0.2 * Math.sin(now / 40) * Math.max(0, 1 - (now - extra.stolper) / 500); }
    }
    return o;
  }
  /* draw one of the others; x, y = feet, h = height */
  function zeichneFigur(ctx, who, x, y, h, o) {
    var img, sx, sw;
    if (who === "sh") { img = SH[o.pose || "steht"] || SH.steht; if (!ready(img)) img = SH.steht; if (!ready(img)) return; sx = 0; sw = img.naturalWidth; }
    else {
      var F = FIGUREN[who]; if (!F || !ready(F.img)) return;
      img = F.img; sw = img.naturalWidth / 4; sx = sw * (o.frame || 0);
      if (who === "bb" && o.tanz && ready(BB_TANZT)) { img = BB_TANZT; sx = 0; sw = img.naturalWidth; }
    }
    var w = h * sw / img.naturalHeight;
    ctx.fillStyle = "rgba(20,8,10,0.28)";
    ctx.beginPath(); ctx.ellipse(x, y + 2, w * 0.32, h * 0.04, 0, 0, PI * 2); ctx.fill();
    ctx.save();
    ctx.globalAlpha = o.alpha === undefined ? 1 : o.alpha;
    ctx.translate(x, y + (o.dy || 0) * h); ctx.rotate(o.rot || 0); ctx.scale((o.flip ? -1 : 1) * (o.sx || 1), o.sy || 1);
    ctx.drawImage(img, sx, 0, sw, img.naturalHeight, -w / 2, -h, w, h);
    ctx.restore();
    if (o.bubble) bubble(ctx, x + w * 0.35, y - h * 1.02, o.bubble, Math.max(12, h * 0.1));
  }
  function bubble(ctx, x, y, txt, size) {
    ctx.font = "400 " + size + "px 'Bagel Fat One', sans-serif";
    var w = ctx.measureText(txt).width + size, hh = size * 1.6;
    ctx.fillStyle = "#FFF6E1"; ctx.strokeStyle = "#3A1D12"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(x - w / 2 + 8, y - hh / 2); ctx.lineTo(x + w / 2 - 8, y - hh / 2); ctx.quadraticCurveTo(x + w / 2, y - hh / 2, x + w / 2, y);
    ctx.quadraticCurveTo(x + w / 2, y + hh / 2, x + w / 2 - 8, y + hh / 2); ctx.lineTo(x - 4, y + hh / 2); ctx.lineTo(x - 12, y + hh / 2 + 8); ctx.lineTo(x - 12, y + hh / 2);
    ctx.lineTo(x - w / 2 + 8, y + hh / 2); ctx.quadraticCurveTo(x - w / 2, y + hh / 2, x - w / 2, y); ctx.quadraticCurveTo(x - w / 2, y - hh / 2, x - w / 2 + 8, y - hh / 2);
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#3A1D12"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(txt, x, y + 1);
  }

  /* ---------- sparkles, hearts, paint, confetti ---------- */
  var FARBEN = ["#F58BB4", "#9BDC3A", "#45D6DC", "#FFE14A", "#B26BE0", "#F28A1E"];
  function Effekte() { this.list = []; }
  Effekte.prototype.emit = function (kind, x, y, n, size) {
    if (this.list.length > 260) return;
    for (var i = 0; i < (n || 6); i++) {
      var a = Math.random() * PI * 2, v = 40 + Math.random() * 120;
      this.list.push({ kind: kind, x: x, y: y, vx: Math.cos(a) * v * (kind === "herz" ? 0.4 : 1), vy: Math.sin(a) * v * 0.6 - (kind === "herz" ? 70 : 60), born: performance.now(),
        life: kind === "konfetti" ? 1700 : kind === "herz" ? 1400 : 900, size: (size || 1) * (kind === "farbe" ? 7 + Math.random() * 6 : 5 + Math.random() * 4),
        col: kind === "gold" ? "#FFE14A" : kind === "herz" ? "#E5262B" : FARBEN[Math.floor(Math.random() * FARBEN.length)], spin: Math.random() * 6 });
    }
  };
  Effekte.prototype.regen = function (x0, x1, y0, n) {         // confetti from above
    for (var i = 0; i < n; i++) this.list.push({ kind: "konfetti", x: x0 + Math.random() * (x1 - x0), y: y0, vx: (Math.random() - 0.5) * 30, vy: 40 + Math.random() * 60, born: performance.now(), life: 2600, size: 5 + Math.random() * 4, col: FARBEN[i % FARBEN.length], spin: Math.random() * 6, fall: true });
  };
  Effekte.prototype.draw = function (ctx, now, clipRight) {
    this.list = this.list.filter(function (p) { return now - p.born < p.life; });
    this.list.forEach(function (p) {
      var t = (now - p.born) / 1000, k = (now - p.born) / p.life;
      var x = p.x + p.vx * t, y = p.y + p.vy * t + (p.fall ? 0 : 90 * t * t);
      if (clipRight && x > clipRight) return;
      ctx.globalAlpha = Math.max(0, 1 - k * k);
      ctx.fillStyle = p.col;
      if (p.kind === "herz") {
        var r = p.size; ctx.strokeStyle = "#3A1D12"; ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.moveTo(x, y + r);
        ctx.bezierCurveTo(x - r * 1.7, y - r * 0.1, x - r * 0.8, y - r * 1.3, x, y - r * 0.45);
        ctx.bezierCurveTo(x + r * 0.8, y - r * 1.3, x + r * 1.7, y - r * 0.1, x, y + r);
        ctx.fill(); ctx.stroke();
      } else if (p.kind === "konfetti") {
        ctx.save(); ctx.translate(x, y); ctx.rotate(p.spin + t * 5); ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2); ctx.restore();
      } else if (p.kind === "farbe") {
        ctx.beginPath(); ctx.arc(x, y, p.size * (1 - k * 0.4), 0, PI * 2); ctx.fill();
      } else {
        star(ctx, x, y, p.size * (p.kind === "gold" ? 1.2 : 1)); ctx.fill();
      }
    });
    ctx.globalAlpha = 1;
  };
  function star(ctx, x, y, r) {
    ctx.beginPath();
    for (var i = 0; i < 10; i++) { var a = -PI / 2 + i * PI / 5, rr = i % 2 ? r * 0.45 : r; ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
    ctx.closePath();
  }

  /* ---------- the stages ---------- */
  /* painted rooms: [x %, y %, strength] of the lamps that glow in the evening and at night */
  var BUEHNEN = {
    probe: { name: "Probenraum", bild: "spiel/sh/ort-theater.webp", fokus: 0.3, lampen: [[3, 6], [9, 7], [16, 9], [24, 10], [40, 4], [58, 2], [76, 4]], innen: true },
    jazzclub: { name: "Cinnamon Jazz Club", bild: "spiel/cc/ort-jazzclub.webp", fokus: 0.58, schnitt: 0.2, innen: true, schild: "Cinnamon Jazz Club",
      lampen: [[23.6, 7.6], [34.4, 15], [40.8, 7.2], [80.8, 12.6], [14.4, 46.6, 0.5], [26.4, 45.6, 0.5], [31.6, 43.4, 0.4], [6, 61.6, 0.6], [94, 66.6, 0.6], [53.6, 15.4, 0.4], [58.8, 16, 0.4], [63.8, 15.2, 0.4]] },
    promenade: { name: "Dough Vincis Wand", bild: "spiel/sh/ort-promenade.webp", fokus: 0.12, lampen: [[58, 30], [82, 30, 0.7]] },
    museum: { name: "Museum bei Nacht", bild: "spiel/cn/ort-museum.webp", fokus: 0.42, lampen: [[36, 11], [73.4, 16], [18, 13.6, 0.7], [90.6, 12.4, 0.7], [34.6, 29.6, 0.5], [73, 24.6, 0.5]], innen: true },
    theater: { name: "Theater", bild: "spiel/sh/ort-theater.webp", fokus: 0.48, lampen: [[3, 6], [9, 7], [16, 9], [24, 10], [40, 4], [58, 2], [76, 4]], innen: true },
    zimmer: { name: "Sweethearts Zimmer", bild: "spiel/sh/ort-zimmer.webp", fokus: 0.45, lampen: [[88, 26], [10, 2, 0.6], [30, 2, 0.6], [44, 4, 0.6]], innen: true },
    festplatz: { name: "Festplatz", bild: "spiel/cc/ort-festbuehne.webp", fokus: 0.5, schnitt: 0.4, bunt: true,
      lampen: [[19.0, 20.5, 0.32], [26.8, 15.9, 0.32], [34.5, 12.0, 0.32], [42.2, 9.4, 0.32], [50.0, 8.5, 0.32], [57.8, 9.4, 0.32], [65.5, 12.0, 0.32], [73.2, 15.9, 0.32], [81.0, 20.5, 0.32], [19.6, 26.0, 0.3], [80.6, 26.0, 0.3], [19.6, 34.0, 0.3], [80.6, 34.0, 0.3], [19.6, 42.0, 0.3], [80.6, 42.0, 0.3], [19.6, 50.0, 0.3], [80.6, 50.0, 0.3], [37, 27, 0.45], [46, 27, 0.45], [54.6, 27, 0.45], [63, 27, 0.45], [1.8, 33, 0.6], [16, 34.6, 0.6], [83.8, 34.8, 0.6], [96.6, 31, 0.6]] },
    see: { name: "Am See", code: "see" },
    backstage: { name: "Hinter der Bühne", bild: "spiel/cc/ort-backstage.webp", ersatz: "backstage", fokus: 0.58, schnitt: 0.22, innen: true,
      lampen: [[55, 7], [81, 6], [12, 15, 0.6], [6.4, 24, 0.35], [18.4, 24, 0.35], [6.4, 42, 0.35], [18.4, 42, 0.35], [64, 19, 0.5], [94, 20, 0.7], [80, 29, 0.35], [84, 29, 0.35], [87.6, 29, 0.35]] },
    studio: { name: "Tanzstudio", code: "theater", innen: true }
  };
  Object.keys(BUEHNEN).forEach(function (k) { if (BUEHNEN[k].bild) BUEHNEN[k].img = picture(BASE + BUEHNEN[k].bild); });

  var VORHAENGE = { rot: ["#7A1526", "#B3202B"], blau: ["#1E3F8A", "#3A6FD1"], gold: ["#9A6A12", "#E3B341"], lila: ["#4E1E7A", "#8A3CC2"] };
  var LICHTFARBEN = { gold: "255,220,140", rosa: "255,170,210", blau: "150,200,255", regenbogen: "" };

  function grad(ctx, x0, y0, x1, y1, stops) { var g = ctx.createLinearGradient(x0, y0, x1, y1); stops.forEach(function (s) { g.addColorStop(s[0], s[1]); }); return g; }
  function glow(ctx, x, y, r, colour, alpha) {
    var g = ctx.createRadialGradient(x, y, 1, x, y, r);
    g.addColorStop(0, "rgba(" + colour + "," + alpha + ")"); g.addColorStop(1, "rgba(" + colour + ",0)");
    ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }
  /* a picture laid over a rectangle so that it fills it ("cover"), the bottom kept */
  /* schnitt: how much of the painting's bottom stays below the stage edge (foreground furniture), so the
     figures stand on the open floor; r.h is the height of the whole painting, r.sh of the part that is drawn */
  function cover(img, W, H, fokus, schnitt) {
    var nh = img.naturalHeight * (1 - (schnitt || 0));
    var s = Math.max(W / img.naturalWidth, H / nh), w = img.naturalWidth * s, h = img.naturalHeight * s;
    return { x: Math.min(0, Math.max(W - w, W / 2 - w * fokus)), y: H - nh * s, w: w, h: h, sh: nh };
  }

  /* o: { W, H, floor, stage, licht, beat, now, spot, combo, deko, vorhang, lichtfarbe, solo, churroX, churroH, upright } */
  function zeichneBuehne(ctx, o) {
    var B = BUEHNEN[o.stage] || BUEHNEN.probe, W = o.W, fl = o.floor, area = fl + 20, i;
    if (B.img && ready(B.img)) {
      var r = cover(B.img, W, area, o.upright ? Math.min(0.9, B.fokus + 0.05) : B.fokus, B.schnitt);
      ctx.drawImage(B.img, 0, 0, B.img.naturalWidth, r.sh, r.x, r.y, r.w, area - r.y);
      licht(ctx, o.licht, W, area, (B.lampen || []).map(function (l) { return [r.x + l[0] / 100 * r.w, r.y + l[1] / 100 * r.h, (l[2] || 1) * r.w * 0.09]; }), !!B.innen);
      if (o.stage === "festplatz") festDeko(ctx, o, r, B);
      if (B.schild && o.schild) neon(ctx, B.schild, W * (o.upright ? 0.5 : 0.27), o.upright ? 40 : 58, o.upright ? 22 : 30, o.now);
    } else if (B.code === "backstage" || B.ersatz === "backstage") backstage(ctx, o);
    else codeBuehne(ctx, o, B.code === "see" ? 1 : 0);
    // spotlights on her, more of them with a long series
    var glowCol = LICHTFARBEN[o.lichtfarbe] || (B.code ? "255,220,140" : "255,226,160");
    if (o.lichtfarbe === "regenbogen") glowCol = ["255,150,200", "255,230,120", "150,230,160", "150,200,255"][Math.floor(o.beat) % 4];
    var cx = o.churroX, h = o.churroH, strength = o.spot ? 0.5 : (B.code ? 0.26 : o.licht === "tag" ? 0.1 : 0.2) + 0.05 * Math.sin(o.beat * PI);
    [-1, 1].forEach(function (side) {
      ctx.fillStyle = grad(ctx, 0, 0, 0, fl, [[0, "rgba(" + glowCol + "," + strength + ")"], [1, "rgba(" + glowCol + ",0.02)"]]);
      var sway = o.spot ? Math.sin(o.now / 300 + side) * 30 : 0;
      ctx.beginPath(); ctx.moveTo(cx + side * h * 0.75, 0); ctx.lineTo(cx + side * h * 0.62, 0);
      ctx.lineTo(cx + h * 0.42 + sway, fl); ctx.lineTo(cx - h * 0.42 + sway, fl); ctx.closePath(); ctx.fill();
    });
    var extra = o.combo >= 30 ? 3 : o.combo >= 20 ? 2 : o.combo >= 10 ? 1 : 0;
    for (i = 0; i < extra + (o.spot ? 2 : 0); i++) {
      var col = ["255,120,200", "120,220,255", "255,230,110", "170,255,140", "255,170,90"][i % 5];
      var top = (i + 0.5) * W / (extra + 2.5), foot = cx + Math.sin(o.now / (700 + i * 130) + i * 2) * h * 0.9;
      ctx.fillStyle = grad(ctx, 0, 0, 0, fl, [[0, "rgba(" + col + ",0.32)"], [1, "rgba(" + col + ",0.03)"]]);
      ctx.beginPath(); ctx.moveTo(top - 8, 0); ctx.lineTo(top + 8, 0); ctx.lineTo(foot + h * 0.3, fl); ctx.lineTo(foot - h * 0.3, fl); ctx.closePath(); ctx.fill();
    }
    // the stage edge and the hall in front of it
    ctx.fillStyle = "#3A1D12"; ctx.fillRect(0, fl + 12, W, 6);
    ctx.fillStyle = "#E3B341"; ctx.fillRect(0, fl + 6, W, 6);
    ctx.fillStyle = grad(ctx, 0, fl + 18, 0, o.H, [[0, "#2A1420"], [1, "#160A12"]]);
    ctx.fillRect(0, fl + 18, W, o.H - fl - 18);
    if (o.solo) {                                   // a solo: everything dark but her
      var g = ctx.createRadialGradient(cx, fl - h * 0.5, h * 0.3, cx, fl - h * 0.5, h * 0.95);
      g.addColorStop(0, "rgba(10,5,20,0)"); g.addColorStop(1, "rgba(10,5,20," + 0.62 * o.solo + ")");
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, o.H);
    }
  }

  /* evening and night: the painting gets darker (multiply), the lamps glow (lighter) */
  function licht(ctx, zeit, W, H, lamps, innen) {
    if (!zeit || zeit === "tag") return;
    ctx.save();
    ctx.globalCompositeOperation = "multiply";
    if (zeit === "abend") ctx.fillStyle = grad(ctx, 0, 0, 0, H, innen ? [[0, "#C98466"], [1, "#9C6E7A"]] : [[0, "#BD6E5C"], [1, "#86607C"]]);
    else ctx.fillStyle = grad(ctx, 0, 0, 0, H, innen ? [[0, "#55609C"], [1, "#6E6FA6"]] : [[0, "#2E3A78"], [1, "#46508E"]]);
    ctx.fillRect(0, 0, W, H);
    ctx.globalCompositeOperation = "lighter";
    lamps.forEach(function (l) {
      glow(ctx, l[0], l[1], l[2] * (zeit === "nacht" ? 1.3 : 1), "255,180,90", zeit === "nacht" ? (innen ? 0.36 : 0.42) : 0.34);
      if (zeit === "nacht") glow(ctx, l[0], l[1], l[2] * 0.35, "255,230,170", 0.45);
    });
    ctx.restore();
  }

  function neon(ctx, txt, x, y, size, now) {
    ctx.font = "400 " + size + "px 'Bagel Fat One', sans-serif";
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    var flick = Math.sin(now / 900) > -0.97 ? 1 : 0.4;
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    glow(ctx, x, y, size * 4, "255,120,200", 0.22 * flick);
    ctx.restore();
    ctx.lineJoin = "round"; ctx.strokeStyle = "rgba(58,29,18,0.85)"; ctx.lineWidth = size * 0.28; ctx.strokeText(txt, x, y);
    ctx.fillStyle = flick > 0.5 ? "#FFB8E0" : "#B86A98"; ctx.fillText(txt, x, y);
  }

  /* the festival fills up: 1 flags, 2 lights and banners, 3 audience, 4 fireworks.
     The painted festival stage (B.bunt) has its own flags: there the bulbs round the stage light up instead. */
  function festDeko(ctx, o, r, B) {
    var W = o.W, d = o.deko || 0, i, now = o.now;
    if (d >= 2 && B.bunt) {
      ctx.save(); ctx.globalCompositeOperation = "lighter";
      B.lampen.slice(0, 17).forEach(function (l, n) {
        var on = 0.45 + 0.35 * Math.sin(o.beat * PI + n * 0.9);
        glow(ctx, r.x + l[0] / 100 * r.w, r.y + l[1] / 100 * r.h, 12 * r.w / 1464 * 1.6, ["255,230,150", "255,170,210", "160,220,255"][n % 3], on);
      });
      ctx.restore();
    }
    if (d >= 1 && !B.bunt) {
      (o.upright ? [90, 114] : [96, 124]).forEach(function (yy, row) {
        if (row && d < 2) return;
        for (i = 0; i < 18; i++) {
          var fx = (i + 0.5) * W / 18, fy = yy + Math.sin(i / 17 * PI) * 14;
          ctx.fillStyle = ["#FFE14A", "#45D6DC", "#F58BB4", "#9BDC3A", "#B26BE0"][(i + row * 2) % 5];
          ctx.beginPath(); ctx.moveTo(fx - 11, fy); ctx.lineTo(fx + 11, fy); ctx.lineTo(fx, fy + 20); ctx.closePath(); ctx.fill();
        }
        ctx.strokeStyle = "rgba(58,29,18,0.6)"; ctx.lineWidth = 1.5;
        ctx.beginPath(); for (i = 0; i <= 18; i++) ctx.lineTo(i * W / 18, yy + Math.sin(i / 18 * PI) * 14); ctx.stroke();
      });
    }
    if (d >= 2 && !B.bunt) {
      ctx.save(); ctx.globalCompositeOperation = "lighter";
      for (i = 0; i < 22; i++) {
        var lx = (i + 0.5) * W / 22, ly = (o.upright ? 140 : 152) + Math.abs(Math.sin(i * 0.8)) * 22;
        glow(ctx, lx, ly, 13, ["255,230,150", "255,170,210", "160,220,255"][i % 3], 0.5 + 0.3 * Math.sin(o.beat * PI + i));
      }
      ctx.restore();
    }
    if (d >= 3) {                                   // the audience on the square, waving light sticks
      var y0 = o.floor + 18;
      for (i = 0; i < 26; i++) {
        var px = (i + 0.3 * (i % 2)) * W / 25, py = y0 - 18 - (i % 3) * 7 - Math.abs(Math.sin(o.beat * PI + i)) * 4;
        ctx.fillStyle = ["#3B1E4F", "#2E1A3E", "#46264F"][i % 3];
        ctx.beginPath(); ctx.arc(px, py, 13, PI, 0); ctx.fill();
        ctx.beginPath(); ctx.arc(px, py - 17, 9, 0, PI * 2); ctx.fill();
        if (i % 3 === 0) {
          var a = Math.sin(o.beat * PI + i) * 0.5;
          ctx.strokeStyle = ["#FFE14A", "#F58BB4", "#45D6DC"][i % 3 === 0 ? (i / 3) % 3 : 0]; ctx.lineWidth = 4;
          ctx.beginPath(); ctx.moveTo(px + 8, py - 10); ctx.lineTo(px + 8 + Math.sin(a) * 22, py - 10 - Math.cos(a) * 22); ctx.stroke();
        }
      }
    }
    if (d >= 4) {                                   // fireworks in the sky
      for (i = 0; i < 3; i++) {
        var period = 2300 + i * 700, k = ((now + i * 900) % period) / period;
        if (k > 0.6) continue;
        var fx2 = W * (0.25 + 0.27 * i) + Math.sin(i * 7.3) * 40, fy2 = r.y + r.h * (0.12 + 0.05 * i), rr = 18 + 60 * ease(k / 0.6);
        ctx.save(); ctx.globalCompositeOperation = "lighter"; ctx.globalAlpha = 1 - k / 0.6;
        ctx.fillStyle = ["#FFE14A", "#F58BB4", "#45D6DC"][i];
        for (var n = 0; n < 14; n++) { var a2 = n / 14 * PI * 2; ctx.beginPath(); ctx.arc(fx2 + Math.cos(a2) * rr, fy2 + Math.sin(a2) * rr, 3, 0, PI * 2); ctx.fill(); }
        ctx.restore();
      }
    }
  }

  /* the drawn stages: a theatre (curtain and light colours can be chosen) and the lake at night */
  function codeBuehne(ctx, o, see) {
    var W = o.W, fl = o.floor, i, vh = VORHAENGE[o.vorhang] || VORHAENGE.rot;
    ctx.fillStyle = grad(ctx, 0, 0, 0, fl, see ? [[0, "#16264F"], [1, "#3A6C9E"]] : [[0, "#3B0F1B"], [1, "#6E1F2E"]]);
    ctx.fillRect(0, 0, W, fl);
    if (see) {
      ctx.fillStyle = "rgba(255,246,225,0.9)";
      for (i = 0; i < 26; i++) ctx.fillRect((i * 137.5) % W, 20 + (i * 53) % (fl * 0.45), 2, 2);
      ctx.fillStyle = "#24507A"; ctx.fillRect(0, fl * 0.72, W, fl * 0.28);
      ctx.fillStyle = "#1B2F4F"; ctx.beginPath(); ctx.moveTo(0, fl * 0.72);
      for (i = 0; i <= 8; i++) ctx.lineTo(i * W / 8, fl * (0.72 - 0.1 * (i % 2 ? 1 : 0.4)));
      ctx.lineTo(W, fl * 0.72); ctx.closePath(); ctx.fill();
      for (i = 0; i < 12; i++) {
        var lx = (i + 0.5) * W / 12, ly = (o.upright ? 96 : 70) + Math.sin(i / 11 * PI) * 18;
        ctx.fillStyle = ["#FFE14A", "#F58BB4", "#8CC4F2", "#9BDC3A"][i % 4];
        ctx.globalAlpha = 0.65 + 0.35 * Math.sin(o.beat * PI + i);
        ctx.beginPath(); ctx.arc(lx, ly, 5, 0, PI * 2); ctx.fill();
      }
      ctx.globalAlpha = 1;
    } else {
      ctx.strokeStyle = "rgba(255,220,160,0.07)"; ctx.lineWidth = 12;
      for (i = 20; i < W; i += 70) { ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, fl); ctx.stroke(); }
    }
    ctx.fillStyle = grad(ctx, 0, fl, 0, fl + 40, [[0, "#8A5A2E"], [1, "#C99257"]]);
    ctx.fillRect(0, fl - 26, W, 40);
    var cw = o.upright ? 26 : 46;
    [0, 1].forEach(function (side) {
      var x0 = side ? W - cw : 0, c = see ? ["#1E6E73", "#2FA6A0"] : vh;
      ctx.fillStyle = grad(ctx, x0, 0, x0 + cw, 0, [[0, c[side ? 1 : 0]], [0.5, c[side ? 0 : 1]], [1, c[side ? 1 : 0]]]);
      ctx.fillRect(x0, 0, cw, fl + 6);
      ctx.strokeStyle = "rgba(58,29,18,0.35)"; ctx.lineWidth = 2;
      for (i = 1; i < 4; i++) { ctx.beginPath(); ctx.moveTo(x0 + i * cw / 4, 0); ctx.lineTo(x0 + i * cw / 4, fl + 6); ctx.stroke(); }
    });
    ctx.fillStyle = "#3A1D12"; ctx.fillRect(0, 0, W, 9);
    ctx.fillStyle = "#E3B341"; ctx.fillRect(0, 0, W, 6);
  }

  /* behind the stage: brick wall, make-up mirror with bulbs, crates, the dressing-room door */
  function backstage(ctx, o) {
    var W = o.W, fl = o.floor, i, j, s = o.upright ? 0.75 : 1;
    ctx.fillStyle = grad(ctx, 0, 0, 0, fl, [[0, "#3A2230"], [1, "#5A3442"]]); ctx.fillRect(0, 0, W, fl);
    ctx.strokeStyle = "rgba(20,8,12,0.35)"; ctx.lineWidth = 2;
    for (j = 0; j * 22 < fl; j++) {
      ctx.beginPath(); ctx.moveTo(0, j * 22); ctx.lineTo(W, j * 22); ctx.stroke();
      for (i = (j % 2) * 24; i < W; i += 48) { ctx.beginPath(); ctx.moveTo(i, j * 22); ctx.lineTo(i, j * 22 + 22); ctx.stroke(); }
    }
    // mirror with bulbs
    var mx = W * 0.08, my = fl * 0.2, mw = 170 * s, mh = 120 * s;
    ctx.fillStyle = "#E3B341"; ctx.fillRect(mx - 10, my - 10, mw + 20, mh + 20);
    ctx.fillStyle = grad(ctx, mx, my, mx + mw, my + mh, [[0, "#B8D6E6"], [1, "#6E8FA8"]]); ctx.fillRect(mx, my, mw, mh);
    ctx.save(); ctx.globalCompositeOperation = "lighter";
    for (i = 0; i < 6; i++) { glow(ctx, mx + i * mw / 5, my - 10, 16, "255,230,160", 0.7); glow(ctx, mx + i * mw / 5, my + mh + 10, 16, "255,230,160", 0.7); }
    ctx.restore();
    ctx.fillStyle = "#FFF6E1"; for (i = 0; i < 6; i++) { ctx.beginPath(); ctx.arc(mx + i * mw / 5, my - 10, 5, 0, PI * 2); ctx.fill(); ctx.beginPath(); ctx.arc(mx + i * mw / 5, my + mh + 10, 5, 0, PI * 2); ctx.fill(); }
    // the door with a star
    var dx = W * 0.62, dw = 110 * s, dh = 220 * s;
    ctx.fillStyle = "#7A4A2E"; ctx.fillRect(dx, fl - dh, dw, dh);
    ctx.strokeStyle = "#3A1D12"; ctx.lineWidth = 4; ctx.strokeRect(dx, fl - dh, dw, dh);
    ctx.fillStyle = "#FFE14A"; star(ctx, dx + dw / 2, fl - dh * 0.72, 22 * s); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#3A1D12"; ctx.font = "400 " + Math.round(13 * s) + "px 'Bagel Fat One', sans-serif"; ctx.textAlign = "center"; ctx.fillText("GARDEROBE", dx + dw / 2, fl - dh * 0.5);
    // crates
    [[W * 0.36, 70], [W * 0.36 + 64 * s, 54], [W * 0.88, 80]].forEach(function (c) {
      var cw = c[1] * s; ctx.fillStyle = "#B07A45"; ctx.fillRect(c[0], fl - cw, cw, cw);
      ctx.strokeStyle = "#5A3820"; ctx.lineWidth = 3; ctx.strokeRect(c[0], fl - cw, cw, cw);
      ctx.beginPath(); ctx.moveTo(c[0], fl - cw); ctx.lineTo(c[0] + cw, fl); ctx.stroke();
    });
    ctx.fillStyle = grad(ctx, 0, fl - 26, 0, fl + 14, [[0, "#6B4A2E"], [1, "#9C7048"]]); ctx.fillRect(0, fl - 26, W, 40);
    ctx.save(); ctx.globalCompositeOperation = "lighter"; glow(ctx, W * 0.45, 0, W * 0.4, "255,200,140", 0.18); ctx.restore();
  }

  window.ChurroTanz = {
    POSES: POSES, zugForm: zugForm, ruheForm: ruheForm, zeichneChurro: zeichneChurro,
    figurStil: figurStil, zeichneFigur: zeichneFigur, bubble: bubble, Effekte: Effekte, star: star,
    BUEHNEN: BUEHNEN, VORHAENGE: VORHAENGE, LICHTFARBEN: LICHTFARBEN, zeichneBuehne: zeichneBuehne, ready: ready, glow: glow
  };
})();
