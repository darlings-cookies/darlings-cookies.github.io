/* =====================================================================
   DARLINGS – «Dough Vinci – The Art of Chaos»: painting techniques (1)

   Every technique is a small game of its own. DV.T.<name>(params, done)
   gives a scene; done(stars) is called when the picture is finished
   (stars 1 to 3). Each one is played with the arrow keys and the space
   bar, or with a finger, and has an auto() for the test runs.

     punkte      Tupfbild (pointillism): dot a hidden picture in colours
     symmetrie   finish the other half of a mirrored picture
     mosaik      turn the tiles until the picture is right
     collage     swap torn pieces back into place
     farbe       mix a given colour (the colour lab with a target)
     spray       follow an outline with the spray can
     schablone   place and turn stencils, then spray
   ===================================================================== */
(function () {
  "use strict";
  var DV = window.DV, C = DV.C;
  var T = DV.T = DV.T || {};

  /* A painting from the museum game as a picture (../images/spiel/<file>). */
  function bild(file) { return DV.pic("../images/spiel/" + file); }
  DV.bild = bild;
  /* Pixels of a picture, scaled down to w x h (null until it has loaded). */
  var pixCache = {};
  function pixels(img, w, h) {
    if (!DV.ready(img)) return null;
    var k = img.src + w + "x" + h;
    if (pixCache[k]) return pixCache[k];
    var c = document.createElement("canvas"); c.width = w; c.height = h;
    var x = c.getContext("2d"); x.drawImage(img, 0, 0, w, h);
    try { pixCache[k] = x.getImageData(0, 0, w, h).data; } catch (err) { return null; }
    return pixCache[k];
  }
  DV.pixels = pixels;
  /* Stars from mistakes: 0-1 mistakes per ten parts: 3 stars, a few more: 2, else 1. */
  function sterne(fehler, teile) { var r = fehler / Math.max(1, teile); return r <= 0.12 ? 3 : r <= 0.35 ? 2 : 1; }
  DV.sterne = sterne;

  /* ---------- a row of paint pots below a grid (cursor row = rows) ---------- */
  function potXY(i, n, y) { var gap = Math.min(86, 640 / n); return { x: 400 - (n - 1) * gap / 2 + i * gap, y: y }; }

  /* ===================================================================
     A grid you paint on with a cursor. Used by «punkte» and «symmetrie».
     The cursor moves with the arrows; below the last row is the row of
     pots, where the space bar picks a colour.
     =================================================================== */
  function Grid(o) {
    var g = {
      cols: o.cols, rows: o.rows, x: o.x, y: o.y, cell: o.cell, farben: o.farben,
      cx: Math.floor(o.cols / 2), cy: Math.floor(o.rows / 2), lastCx: Math.floor(o.cols / 2), sel: 0, potY: o.potY || 505,
      cellAt: function (p) {
        var i = Math.floor((p.x - g.x) / g.cell), j = Math.floor((p.y - g.y) / g.cell);
        return i >= 0 && j >= 0 && i < g.cols && j < g.rows ? { i: i, j: j } : null;
      },
      potAt: function (p) {
        for (var i = 0; i < g.farben.length; i++) { var q = potXY(i, g.farben.length, g.potY); if (Math.hypot(p.x - q.x, p.y - q.y) < 30) return i; }
        return -1;
      },
      move: function (k) {
        if (k === "l") g.cx = Math.max(0, g.cx - 1);
        if (k === "r") g.cx = Math.min((g.cy === g.rows ? g.farben.length : g.cols) - 1, g.cx + 1);
        if (k === "u") g.cy = Math.max(0, g.cy - 1);
        if (k === "d") { g.cy = Math.min(g.rows, g.cy + 1); if (g.cy === g.rows) g.cx = Math.min(g.cx, g.farben.length - 1), g.cx = g.sel; }
        if (k === "u" && g.cy === g.rows - 1 && g.lastRow === g.rows) g.cx = g.lastCx;
        if (g.cy < g.rows) g.lastCx = g.cx;
        g.lastRow = g.cy;
      },
      drawPots: function (c, now) {
        g.farben.forEach(function (f, i) {
          var q = potXY(i, g.farben.length, g.potY);
          DV.topf(c, q.x, q.y, 22, f.hex, i === g.sel);
          if (g.cy === g.rows && g.cx === i) { c.strokeStyle = "#FFFFFF"; c.lineWidth = 3; c.setLineDash([5, 4]); c.beginPath(); c.arc(q.x, q.y, 36, 0, Math.PI * 2); c.stroke(); c.setLineDash([]); }
        });
      },
      drawCursor: function (c, now, r) {
        if (g.cy === g.rows) return;
        var x = g.x + (g.cx + 0.5) * g.cell, y = g.y + (g.cy + 0.5) * g.cell, rr = (r || 0.5) * g.cell + 4 + Math.sin(now / 150) * 1.5;
        c.lineWidth = 4; c.strokeStyle = C.choc; c.beginPath(); c.arc(x, y, rr + 2, 0, Math.PI * 2); c.stroke();
        c.lineWidth = 2.5; c.strokeStyle = "#FFE14A"; c.beginPath(); c.arc(x, y, rr, 0, Math.PI * 2); c.stroke();
        c.fillStyle = g.farben[g.sel].hex; c.beginPath(); c.arc(x + rr * 0.75, y - rr * 0.75, 7, 0, Math.PI * 2); c.fill(); c.lineWidth = 2; c.strokeStyle = C.choc; c.stroke();
      }
    };
    return g;
  }

  /* Quantise a picture into a few colours from the colour book (simple k-means). */
  function quantise(px0, n, k) {
    var cents = [], i, j, it, px = [];
    // stronger colours first: old paintings are brownish, dots should be bright
    for (i = 0; i < n; i++) {
      var r0 = px0[i * 4], g0 = px0[i * 4 + 1], b0 = px0[i * 4 + 2], l = (r0 + g0 + b0) / 3;
      px.push(l + (r0 - l) * 1.7, l + (g0 - l) * 1.7, l + (b0 - l) * 1.7, 255);
    }
    for (i = 0; i < k; i++) { var s = Math.floor((i + 0.5) / k * n) * 4; cents.push([px[s], px[s + 1], px[s + 2]]); }
    var lab = new Array(n);
    for (it = 0; it < 8; it++) {
      var sum = cents.map(function () { return [0, 0, 0, 0]; });
      for (i = 0; i < n; i++) {
        var best = 0, bd = 1e9;
        for (j = 0; j < k; j++) { var dr = px[i * 4] - cents[j][0], dg = px[i * 4 + 1] - cents[j][1], db = px[i * 4 + 2] - cents[j][2], d = dr * dr + dg * dg + db * db; if (d < bd) { bd = d; best = j; } }
        lab[i] = best; sum[best][0] += px[i * 4]; sum[best][1] += px[i * 4 + 1]; sum[best][2] += px[i * 4 + 2]; sum[best][3]++;
      }
      cents = sum.map(function (s, q) { return s[3] ? [s[0] / s[3], s[1] / s[3], s[2] / s[3]] : cents[q]; });
    }
    // name every cluster after the nearest colour in the book (no two the same)
    var GRAU = { Grau: 1, Hellgrau: 1, Dunkelgrau: 1, Schiefer: 1, Schwarz: 1, Weiss: 1 };
    var used = {}, farben = cents.map(function (cc) {
      var mx = Math.max(cc[0], cc[1], cc[2]), mn = Math.min(cc[0], cc[1], cc[2]), bunt = mx - mn > 28;
      var hex = DV.toHex(cc.map(Math.round)), pool = DV.FARBEN.filter(function (f) { return !used[f.name] && (!bunt || !GRAU[f.name]); });
      var f = DV.naechste(hex, pool); used[f.name] = 1;
      return { name: f.name, hex: f.hex };
    });
    return { lab: lab, farben: farben };
  }

  /* ===================================================================
     PUNKTE – Tupfbild. A famous painting hidden in a grid of dots: every
     dot wants one colour (a tiny hint shows which). Hold the space bar
     and move: Dough Vinci dots everything under the brush.
     p: { bild, cols, rows, farben }
     =================================================================== */
  T.punkte = function (p, done) {
    var cols = p.cols || 20, rows = p.rows || 13, cell = Math.floor(Math.min(700 / cols, 410 / rows));
    var g = Grid({ cols: cols, rows: rows, cell: cell, x: Math.round(400 - cols * cell / 2), y: 22, farben: [], potY: 22 + rows * cell + 52 });
    var img = bild(p.bild), want = null, have = new Array(cols * rows), fehler = 0, fertig = false, t0 = 0;
    var radius = DV.hat("farbroller") ? 1 : 0;
    function build() {
      var px = pixels(img, cols, rows); if (!px) return;
      var q = quantise(px, cols * rows, p.farben || 4);
      want = q.lab; g.farben = q.farben;
    }
    function dot(ci, cj, quiet) {
      var hit = 0;
      for (var dj = -radius; dj <= radius; dj++) for (var di = -radius; di <= radius; di++) {
        var i = ci + di, j = cj + dj; if (i < 0 || j < 0 || i >= cols || j >= rows) continue;
        var n = j * cols + i;
        if (have[n] === want[n]) continue;
        if ((di || dj) && want[n] !== g.sel) continue;     // the roller only dots its neighbours where they want this colour
        if (have[n] !== g.sel && want[n] !== g.sel) fehler += quiet ? 0.2 : 1;
        have[n] = g.sel; hit++;
      }
      if (hit) DV.sfx("plopp");
      check();
    }
    function correct() { var k = 0; for (var n = 0; n < want.length; n++) if (have[n] === want[n]) k++; return k; }
    function check() {
      if (fertig || !want) return;
      if (correct() >= want.length * 0.93) {
        fertig = true; t0 = performance.now();
        for (var n = 0; n < want.length; n++) have[n] = want[n];
        DV.sfx("fertig");
        DV.say("Lauter Punkte, und plötzlich ist es ein Bild! So malte Georges Seurat.");
        window.setTimeout(function () { done(sterne(fehler, want.length / 6)); }, 1600);
      }
    }
    var self = {
      name: "punkte", title: "Tupfbild",
      tasten: { pfeile: "alle", leer: "Tupfen" },
      enter: function () { DV.say("Wähl unten eine Farbe (↓ und Leertaste). Dann Leertaste halten und mit den Pfeilen tupfen. Der kleine Punkt in jedem Feld zeigt die Farbe."); },
      key: function (k, down, rep) {
        if (!down || fertig || !want) return;
        if (k === "s") { if (g.cy === g.rows) { g.sel = g.cx; DV.sfx("klick"); DV.say("Farbe: " + g.farben[g.sel].name + ". Jetzt hoch zum Bild und tupfen."); } else dot(g.cx, g.cy); return; }
        g.move(k);
        if (DV.held.s && g.cy < g.rows) dot(g.cx, g.cy, true);
      },
      tick: function (dt) {
        if (!want) { build(); return; }
        var k = DV.repeat(dt); if (k && !fertig) { g.move(k); if (DV.held.s && g.cy < g.rows) dot(g.cx, g.cy, true); }
      },
      pointer: function (type, pt) {
        if (fertig || !want) return;
        if (type === "down") { var pi = g.potAt(pt); if (pi !== -1) { g.sel = pi; DV.sfx("klick"); return; } }
        if (type === "down" || type === "move") { var c = g.cellAt(pt); if (c) { g.cx = c.i; g.cy = c.j; dot(c.i, c.j, type === "move"); } }
      },
      draw: function (c, now) {
        DV.room(c, "ort-restaurierung2"); c.fillStyle = "rgba(20,8,10,0.62)"; c.fillRect(0, 0, 800, 600);
        c.fillStyle = "#FBF6EA"; DV.rr(c, g.x - 10, g.y - 10, cols * cell + 20, rows * cell + 20, 12); c.fill();
        if (!want) { DV.text(c, "…", 400, 200, 40, C.choc, true); return; }
        var show = DV.hat("projektor") ? 0.55 : 0.32;
        for (var j = 0; j < rows; j++) for (var i = 0; i < cols; i++) {
          var n = j * cols + i, x = g.x + (i + 0.5) * cell, y = g.y + (j + 0.5) * cell;
          if (have[n] !== undefined) {
            c.fillStyle = g.farben[have[n]].hex;
            var r = cell * (0.42 + 0.08 * DV.rnd(n));
            c.beginPath(); c.arc(x + (DV.rnd(n * 3) - 0.5) * 3, y + (DV.rnd(n * 5) - 0.5) * 3, r, 0, Math.PI * 2); c.fill();
            if (have[n] !== want[n]) { c.strokeStyle = "rgba(200,30,30,0.8)"; c.lineWidth = 2; c.stroke(); }
          } else {
            c.globalAlpha = show; c.fillStyle = g.farben[want[n]].hex;
            c.beginPath(); c.arc(x, y, cell * 0.16, 0, Math.PI * 2); c.fill(); c.globalAlpha = 1;
          }
        }
        if (fertig) {
          var a = Math.min(1, (now - t0) / 1200);
          c.globalAlpha = a * 0.9; DV.fit(c, img, g.x + cols * cell + 20 > 760 ? 600 : g.x + cols * cell + 20, g.y, 150, 100); c.globalAlpha = 1;
        }
        g.drawCursor(c, now, radius + 0.5);
        g.drawPots(c, now);
        var pc = Math.round(correct() / want.length * 100);
        c.fillStyle = C.dark; DV.rr(c, 650, g.potY - 18, 130, 36, 14); c.fill(); DV.text(c, pc + " %", 715, g.potY, 18, "#FFE14A", true);
      },
      auto: function () {
        if (!want || fertig) return;
        for (var n = 0; n < want.length; n++) {
          if (have[n] !== want[n]) {
            if (g.sel !== want[n]) { g.cy = g.rows; g.cx = want[n]; self.key("s", true); return; }
            g.cx = n % cols; g.cy = Math.floor(n / cols); dot(g.cx, g.cy); return;
          }
        }
      },
      probe: function () { return want ? { correct: correct(), total: want.length } : null; }
    };
    return self;
  };

  /* ===================================================================
     SYMMETRIE – the left half (or the top) is painted; paint the other
     half as in a mirror. p: { muster, achse: "v" | "h" }
     =================================================================== */
  var MUSTER = {
    schmetterling: { f: { p: "Rosa", v: "Violett", y: "Gelb", k: "Schwarz" }, rows: [
      "pp......pp", "ppp....ppp", "pvpp..ppvp", "pvyp.kpyvp", "ppppkkpppp", "..ppkkpp..", ".pyp..pyp.", ".ppp..ppp.", "..p....p.."] },
    herz: { f: { r: "Rot", p: "Rosa", w: "Weiss" }, rows: [
      ".rr....rr.", "rrrr..rrrr", "rwrrrrrrrr", "rrpprrpprr", "rrrrrrrrrr", ".rrrrrrrr.", "..rrrrrr..", "...rrrr...", "....rr...."] },
    keks: { f: { b: "Keksbraun", s: "Schokolade", k: "Schwarz", r: "Rosa" }, rows: [
      "..bbbbbb..", ".bbsbbbbb.", "bbkbbbbkbb", "bbbbbbbbbb", "brbsbbsbrb", "bbkkkkkkbb", "bbbkkkkbbb", ".bbbbbsbb.", "..bbbbbb.."] },
    maske: { f: { k: "Schwarz", b: "Schokolade", w: "Weiss" }, rows: [
      "..kkkkkk..", ".kkkkkkkk.", "kkbbbbbbkk", "kbbwkkwbbk", "kbwwkkwwbk", "kbbbkkbbbk", "kkbbbbbbkk", ".kkbbbbkk.", "..kkkkkk.."] },
    krone: { f: { y: "Gelb", r: "Rot", b: "Blau", o: "Orange" }, rows: [
      "y...yy...y", "yy..yy..yy", "yyy.yy.yyy", "yyyyyyyyyy", "yryyybyyry", "yyyyyyyyyy", "oooooooooo"] },
    blume: { f: { r: "Himbeere", y: "Gelb", g: "Grün" }, rows: [
      "...rr.rr...", "..rrrrrrr..", ".rrryyyrrr.", "..rryyyrr..", ".rrryyyrrr.", "..rrrrrrr..", "...rr.rr...", ".....g.....", "...gggg....", ".....g....."] },
    rakete: { f: { w: "Weiss", r: "Rot", b: "Hellblau", o: "Orange", y: "Gelb" }, rows: [
      "....rr....", "...rwwr...", "...wwww...", "...wbbw...", "...wbbw...", "...wwww...", "..rwwwwr..", ".rrwwwwrr.", "...oyyo...", "....oo...."] },
    eule: { f: { b: "Braun", y: "Gelb", k: "Schwarz", o: "Orange", s: "Sand" }, rows: [
      "b........b", "bb......bb", "bbbbbbbbbb", "byyybbyyyb", "bykybbykyb", "byyyboyyyb", "bssbbbbssb", "bsssssssss", ".bssssssb.", "..b....b.."] }
  };
  DV.MUSTER = MUSTER;
  T.symmetrie = function (p, done) {
    var m = MUSTER[p.muster || "schmetterling"], axis = p.achse || "v";
    var rows = m.rows.length, cols = m.rows[0].length;
    var keys = Object.keys(m.f), farben = keys.map(function (k) { var f = DV.farbe(m.f[k]); return { name: f.name, hex: f.hex, k: k }; });
    var cell = Math.floor(Math.min(560 / cols, 400 / rows));
    var g = Grid({ cols: cols, rows: rows, cell: cell, x: Math.round(400 - cols * cell / 2), y: 26, farben: farben, potY: 26 + rows * cell + 48 });
    var have = [], fehler = 0, fertig = false;
    function idx(ch) { return ch === "." ? -1 : keys.indexOf(ch); }
    function target(i, j) { return idx(m.rows[j][i]); }
    function given(i, j) { return axis === "v" ? i < cols / 2 : j < rows / 2; }
    for (var j = 0; j < rows; j++) for (var i = 0; i < cols; i++) have[j * cols + i] = given(i, j) ? target(i, j) : -1;
    function todo() { var n = 0; for (var j2 = 0; j2 < rows; j2++) for (var i2 = 0; i2 < cols; i2++) if (have[j2 * cols + i2] !== target(i2, j2)) n++; return n; }
    var cellsToDo = todo();
    /* Gold Standard's café crest: keep the finished picture, his café shows it on the menu
       (read by spiel-golden-standard-menue.js; saved with the rest when the challenge ends). */
    function wappenMerken() {
      try {
        var k = 12, cv = document.createElement("canvas"); cv.width = cols * k; cv.height = rows * k;
        var x = cv.getContext("2d");
        for (var j = 0; j < rows; j++) for (var i = 0; i < cols; i++) { var v = have[j * cols + i]; if (v >= 0) { x.fillStyle = farben[v].hex; x.fillRect(i * k, j * k, k, k); } }
        DV.save.wappen = cv.toDataURL("image/png");
      } catch (e) { /* the crest is a bonus, never a reason to stop */ }
    }
    g.cx = axis === "v" ? Math.ceil(cols / 2) : Math.floor(cols / 2); g.cy = axis === "v" ? 0 : Math.ceil(rows / 2);
    function paint(i, j, erase) {
      if (fertig || given(i, j)) { DV.say("Diese Hälfte ist schon gemalt. Mal die andere Seite wie im Spiegel."); return; }
      var n = j * cols + i, v = erase || have[n] === g.sel ? -1 : g.sel;
      have[n] = v; DV.sfx(v === -1 ? "klick" : "plopp");
      if (v !== -1 && v !== target(i, j)) fehler++;
      if (todo() === 0) {
        fertig = true; DV.sfx("fertig"); DV.say("Perfekt gespiegelt!");
        if (p.wappen) wappenMerken();
        window.setTimeout(function () { done(sterne(fehler, cellsToDo)); }, 1100);
      }
    }
    return {
      name: "symmetrie", title: "Spiegelbild",
      tasten: { pfeile: "alle", leer: "Malen" },
      enter: function () { DV.say("Die " + (axis === "v" ? "linke" : "obere") + " Hälfte ist fertig. Mal die andere Hälfte genau gespiegelt. Farbe unten wählen, dann Leertaste: malen (nochmal: wegmachen)."); },
      key: function (k, down, rep) {
        if (!down || fertig) return;
        if (k === "s") { if (rep) return; if (g.cy === g.rows) { g.sel = g.cx; DV.sfx("klick"); } else paint(g.cx, g.cy); return; }
        g.move(k);
      },
      tick: function (dt) { var k = DV.repeat(dt); if (k && !fertig) g.move(k); },
      pointer: function (type, pt) {
        if (type !== "down" || fertig) return;
        var pi = g.potAt(pt); if (pi !== -1) { g.sel = pi; DV.sfx("klick"); return; }
        var c = g.cellAt(pt); if (c) { g.cx = c.i; g.cy = c.j; paint(c.i, c.j); }
      },
      draw: function (c, now) {
        DV.room(c, p.raum || "ort-modern", p.licht); c.fillStyle = "rgba(20,8,10,0.55)"; c.fillRect(0, 0, 800, 600);
        // a painting partner: he paints the given half, Dough Vinci the other one
        if (p.partner) {
          DV.figure(c, DV.img(p.partner + "-pinsel"), 64, 548, 180, 1);
          DV.figure(c, DV.img("dv-malt"), 706, 548, 170, -1);
        }
        c.fillStyle = "#FBF6EA"; DV.rr(c, g.x - 10, g.y - 10, cols * cell + 20, rows * cell + 20, 12); c.fill();
        for (var j3 = 0; j3 < rows; j3++) for (var i3 = 0; i3 < cols; i3++) {
          var v = have[j3 * cols + i3], x = g.x + i3 * cell, y = g.y + j3 * cell;
          c.strokeStyle = "rgba(58,29,18,0.12)"; c.lineWidth = 1; c.strokeRect(x, y, cell, cell);
          if (v >= 0) { c.fillStyle = farben[v].hex; c.fillRect(x + 1, y + 1, cell - 2, cell - 2); }
          if (!given(i3, j3) && DV.hat("projektor") && v !== target(i3, j3) && v >= 0) { c.strokeStyle = "rgba(220,30,30,0.9)"; c.lineWidth = 3; c.strokeRect(x + 3, y + 3, cell - 6, cell - 6); }
        }
        // the mirror line
        c.strokeStyle = "#45D6DC"; c.lineWidth = 4; c.setLineDash([10, 7]); c.beginPath();
        if (axis === "v") { c.moveTo(g.x + cols * cell / 2, g.y - 14); c.lineTo(g.x + cols * cell / 2, g.y + rows * cell + 14); }
        else { c.moveTo(g.x - 14, g.y + rows * cell / 2); c.lineTo(g.x + cols * cell + 14, g.y + rows * cell / 2); }
        c.stroke(); c.setLineDash([]);
        g.drawCursor(c, now, 0.55);
        g.drawPots(c, now);
      },
      auto: function () {
        if (fertig) return;
        for (var j4 = 0; j4 < rows; j4++) for (var i4 = 0; i4 < cols; i4++) {
          var t = target(i4, j4);
          if (have[j4 * cols + i4] !== t) {
            if (t === -1) { paint(i4, j4, true); return; }
            g.sel = t; g.cx = i4; g.cy = j4; paint(i4, j4); return;
          }
        }
      },
      probe: function () { return { todo: todo() }; }
    };
  };

  /* ===================================================================
     MOSAIK – the picture is cut into tiles that are turned. Turn each
     tile until it sits right. p: { bild | img, n (tiles per row), m }
     =================================================================== */
  function bildQuelle(p) { return p.img ? DV.img(p.img) : bild(p.bild); }
  T.mosaik = function (p, done) {
    var n = p.n || 3, m = p.m || n, W = p.breit || 480, H = Math.round(W * m / n * (p.hoch || 1));
    if (H > 420) { H = 420; W = Math.round(H * n / m / (p.hoch || 1)); }
    var tw = W / n, th = H / m, x0 = 400 - W / 2, y0 = 30, img = bildQuelle(p);
    var rot = [], sel = 0, fehler = 0, zuege = 0, fertig = false, t0 = 0, square = Math.abs(tw - th) < 1;
    for (var i = 0; i < n * m; i++) rot.push(square ? 1 + Math.floor(DV.rnd(i * 7.7 + (p.seed || 3)) * 3) : 2);
    if (!square) for (var q = 0; q < rot.length; q++) rot[q] = DV.rnd(q * 3.3 + (p.seed || 1)) < 0.6 ? 2 : 0;
    if (rot.every(function (r) { return r === 0; })) rot[0] = 2;
    var minimal = rot.reduce(function (a, r) { return a + (square ? (4 - r) % 4 : r ? 1 : 0); }, 0);
    function turn(i) {
      if (fertig) return;
      rot[i] = (rot[i] + (square ? 1 : 2)) % 4; zuege++; DV.sfx("dreh");
      if (rot.every(function (r) { return r === 0; })) {
        fertig = true; t0 = performance.now(); DV.sfx("fertig"); DV.say("Alle Teile sitzen!");
        window.setTimeout(function () { done(zuege <= minimal + 2 ? 3 : zuege <= minimal * 2 + 4 ? 2 : 1); }, 1300);
      }
    }
    return {
      name: "mosaik", title: "Mosaik",
      tasten: { pfeile: "alle", leer: "Drehen" },
      enter: function () { DV.say("Die Mosaiksteine sind verdreht! Pfeile wählen einen Stein, Leertaste dreht ihn. " + (square ? "Jedes Drücken dreht eine Vierteldrehung." : "Jedes Drücken stellt ihn auf den Kopf.")); },
      key: function (k, down) {
        if (!down || fertig) return;
        if (k === "s") { turn(sel); return; }
        var cx = sel % n, cy = Math.floor(sel / n);
        if (k === "l") cx = Math.max(0, cx - 1); if (k === "r") cx = Math.min(n - 1, cx + 1);
        if (k === "u") cy = Math.max(0, cy - 1); if (k === "d") cy = Math.min(m - 1, cy + 1);
        sel = cy * n + cx;
      },
      pointer: function (type, pt) {
        if (type !== "down" || fertig) return;
        var cx = Math.floor((pt.x - x0) / tw), cy = Math.floor((pt.y - y0) / th);
        if (cx >= 0 && cy >= 0 && cx < n && cy < m) { sel = cy * n + cx; turn(sel); }
      },
      draw: function (c, now) {
        DV.room(c, "ort-klassik"); c.fillStyle = "rgba(20,8,10,0.55)"; c.fillRect(0, 0, 800, 600);
        c.fillStyle = C.choc; DV.rr(c, x0 - 12, y0 - 12, W + 24, H + 24, 14); c.fill();
        if (!DV.ready(img)) return;
        var iw = img.naturalWidth, ih = img.naturalHeight, sw = iw / n, sh = ih / m;
        for (var j = 0; j < m; j++) for (var i2 = 0; i2 < n; i2++) {
          var k2 = j * n + i2, x = x0 + i2 * tw, y = y0 + j * th, a = fertig ? 0 : rot[k2];
          c.save(); c.translate(x + tw / 2, y + th / 2); c.rotate(a * Math.PI / 2);
          var dw = a % 2 ? th : tw, dh = a % 2 ? tw : th;
          c.drawImage(img, i2 * sw, j * sh, sw, sh, -dw / 2 + 1.5, -dh / 2 + 1.5, dw - 3, dh - 3);
          if (DV.hat("mosaikset") && !fertig) { c.fillStyle = "rgba(255,225,74,0.85)"; c.fillRect(-dw / 2 + 4, -dh / 2 + 4, dw - 8, 5); }
          c.restore();
          if (!fertig) { c.strokeStyle = C.choc; c.lineWidth = 3; c.strokeRect(x, y, tw, th); }
        }
        if (!fertig) { c.strokeStyle = "#FFE14A"; c.lineWidth = 6; c.strokeRect(x0 + (sel % n) * tw + 3, y0 + Math.floor(sel / n) * th + 3, tw - 6, th - 6); }
        else { var a2 = Math.min(1, (now - t0) / 700); c.strokeStyle = "rgba(255,225,74," + (1 - a2) + ")"; c.lineWidth = 14; c.strokeRect(x0, y0, W, H); }
        if (DV.hat("mosaikset")) DV.text(c, "Mosaikset: der gelbe Strich gehört nach oben", 400, y0 + H + 30, 14, "#FFF6E1");
      },
      auto: function () { if (fertig) return; for (var i3 = 0; i3 < rot.length; i3++) if (rot[i3]) { sel = i3; turn(i3); return; } },
      probe: function () { return { rot: rot.join("") }; }
    };
  };

  /* ===================================================================
     COLLAGE – torn pieces lie in the wrong places. Pick one (space),
     go to another (arrows), space swaps them. p: { bild | img, n, m }
     =================================================================== */
  T.collage = function (p, done) {
    var n = p.n || 3, m = p.m || 2, W = 540, H = 360, tw = W / n, th = H / m, x0 = 130, y0 = 34, img = bildQuelle(p);
    var order = [], sel = 0, held = -1, zuege = 0, fertig = false;
    for (var i = 0; i < n * m; i++) order.push(i);
    for (var k = order.length - 1; k > 0; k--) { var r = Math.floor(DV.rnd(k * 5.1 + (p.seed || 2)) * (k + 1)); var t = order[k]; order[k] = order[r]; order[r] = t; }
    if (order.every(function (v, q) { return v === q; })) { order[0] = 1; order[1] = 0; }
    var falsch = order.filter(function (v, q) { return v !== q; }).length;
    function pick(i) {
      if (fertig) return;
      if (held === -1) { held = i; DV.sfx("klick"); DV.say("Und wohin damit? Geh zu einem anderen Platz und drück die Leertaste."); return; }
      if (held !== i) { var t2 = order[held]; order[held] = order[i]; order[i] = t2; zuege++; DV.sfx("plopp"); }
      held = -1;
      if (order.every(function (v, q) { return v === q; })) {
        fertig = true; DV.sfx("fertig"); DV.say("Die Collage ist wieder ganz!");
        window.setTimeout(function () { done(zuege <= falsch ? 3 : zuege <= falsch * 1.6 + 1 ? 2 : 1); }, 1200);
      } else DV.say("Weiter! Noch " + order.filter(function (v, q) { return v !== q; }).length + " Teile am falschen Platz.");
    }
    function jag(c, x, y, w, h, seed) {           // a torn edge
      c.beginPath(); var s = 10, i2;
      c.moveTo(x, y);
      for (i2 = 1; i2 <= s; i2++) c.lineTo(x + w * i2 / s, y + (DV.rnd(seed + i2) - 0.5) * 6);
      for (i2 = 1; i2 <= s; i2++) c.lineTo(x + w + (DV.rnd(seed + 20 + i2) - 0.5) * 6, y + h * i2 / s);
      for (i2 = 1; i2 <= s; i2++) c.lineTo(x + w - w * i2 / s, y + h + (DV.rnd(seed + 40 + i2) - 0.5) * 6);
      for (i2 = 1; i2 <= s; i2++) c.lineTo(x + (DV.rnd(seed + 60 + i2) - 0.5) * 6, y + h - h * i2 / s);
      c.closePath();
    }
    return {
      name: "collage", title: "Collage",
      tasten: { pfeile: "alle", leer: "Nehmen / Tauschen" },
      enter: function () { DV.say("Das Bild ist zerrissen und falsch zusammengeklebt! Leertaste nimmt ein Stück, Leertaste an einem anderen Platz tauscht die beiden."); },
      key: function (k2, down) {
        if (!down || fertig) return;
        if (k2 === "s") { pick(sel); return; }
        var cx = sel % n, cy = Math.floor(sel / n);
        if (k2 === "l") cx = Math.max(0, cx - 1); if (k2 === "r") cx = Math.min(n - 1, cx + 1);
        if (k2 === "u") cy = Math.max(0, cy - 1); if (k2 === "d") cy = Math.min(m - 1, cy + 1);
        sel = cy * n + cx;
      },
      pointer: function (type, pt) {
        if (type !== "down" || fertig) return;
        var cx = Math.floor((pt.x - x0) / tw), cy = Math.floor((pt.y - y0) / th);
        if (cx >= 0 && cy >= 0 && cx < n && cy < m) { sel = cy * n + cx; pick(sel); }
      },
      draw: function (c, now) {
        DV.room(c, "ort-modern2"); c.fillStyle = "rgba(20,8,10,0.5)"; c.fillRect(0, 0, 800, 600);
        c.fillStyle = "#E9DCC2"; DV.rr(c, x0 - 14, y0 - 14, W + 28, H + 28, 10); c.fill();
        if (!DV.ready(img)) return;
        var iw = img.naturalWidth, ih = img.naturalHeight;
        // fit the picture's middle into W x H
        var k3 = Math.max(W / iw, H / ih), sx0 = (iw - W / k3) / 2, sy0 = (ih - H / k3) / 2, sw = W / k3 / n, sh = H / k3 / m;
        for (var q = 0; q < order.length; q++) {
          var piece = order[q], px = x0 + (q % n) * tw, py = y0 + Math.floor(q / n) * th;
          var lift = q === held ? 8 + Math.sin(now / 150) * 2 : 0;
          c.save(); jag(c, px + 2, py + 2 - lift, tw - 4, th - 4, piece * 13); c.clip();
          c.drawImage(img, sx0 + (piece % n) * sw, sy0 + Math.floor(piece / n) * sh, sw, sh, px, py - lift, tw, th);
          c.restore();
          if (!fertig) { c.strokeStyle = "rgba(255,255,255,0.85)"; c.lineWidth = 2.5; jag(c, px + 2, py + 2 - lift, tw - 4, th - 4, piece * 13); c.stroke(); }
        }
        if (!fertig) {
          c.strokeStyle = held === -1 ? "#FFE14A" : "#45D6DC"; c.lineWidth = 6;
          c.strokeRect(x0 + (sel % n) * tw + 4, y0 + Math.floor(sel / n) * th + 4, tw - 8, th - 8);
        }
      },
      auto: function () {
        if (fertig) return;
        if (held !== -1) { var want = order.indexOf(held); sel = want; pick(want); return; }
        for (var q = 0; q < order.length; q++) if (order[q] !== q) { sel = q; pick(q); return; }
      },
      probe: function () { return { order: order.join(",") }; }
    };
  };

  /* ===================================================================
     FARBE – mix a colour from the colour book. p: { farbe: name }
     =================================================================== */
  T.farbe = function (p, done) { return DV.Farblabor({ ziel: DV.farbe(p.farbe), done: function (s) { window.setTimeout(function () { done(s); }, 700); } }); };

  /* ===================================================================
     Outlines for spraying: point lists in a 0..1 box.
     =================================================================== */
  function poly(pts) { return pts; }
  function circlePts(cx, cy, r, n, a0, a1) { var out = []; for (var i = 0; i <= n; i++) { var a = a0 + (a1 - a0) * i / n; out.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); } return out; }
  var FORMEN = {
    stern: function () { var o = []; for (var i = 0; i <= 10; i++) { var a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 0.2 : 0.48; o.push([0.5 + Math.cos(a) * r, 0.52 + Math.sin(a) * r]); } return o; },
    herz: function () { var o = []; for (var i = 0; i <= 40; i++) { var t = i / 40 * Math.PI * 2; o.push([0.5 + 0.028 * 16 * Math.pow(Math.sin(t), 3), 0.46 - 0.028 * (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t))]); } return o; },
    welle: function () { var o = []; for (var i = 0; i <= 40; i++) { var x = 0.06 + i / 40 * 0.88; o.push([x, 0.5 + Math.sin(i / 40 * Math.PI * 3) * 0.22]); } return o; },
    krone: function () { return poly([[0.12, 0.8], [0.12, 0.25], [0.3, 0.55], [0.5, 0.18], [0.7, 0.55], [0.88, 0.25], [0.88, 0.8], [0.12, 0.8]]); },
    blitz: function () { return poly([[0.58, 0.06], [0.28, 0.52], [0.5, 0.52], [0.38, 0.94], [0.74, 0.42], [0.52, 0.42], [0.66, 0.06], [0.58, 0.06]]); },
    spirale: function () { var o = []; for (var i = 0; i <= 60; i++) { var a = i / 60 * Math.PI * 5, r = 0.04 + i / 60 * 0.4; o.push([0.5 + Math.cos(a) * r, 0.5 + Math.sin(a) * r]); } return o; },
    keks: function () { return circlePts(0.5, 0.5, 0.4, 36, 0, Math.PI * 2); },
    tropfen: function () { var o = circlePts(0.5, 0.62, 0.28, 24, -0.3, Math.PI + 0.3); o.push([0.5, 0.06]); o.push(o[0]); return o; },
    berge: function () { return poly([[0.04, 0.85], [0.28, 0.3], [0.42, 0.55], [0.6, 0.15], [0.96, 0.85]]); },
    haus: function () { return poly([[0.2, 0.9], [0.2, 0.45], [0.5, 0.12], [0.8, 0.45], [0.8, 0.9], [0.2, 0.9]]); },
    dv: function () { return poly([[0.08, 0.2], [0.08, 0.8], [0.3, 0.72], [0.38, 0.5], [0.3, 0.28], [0.08, 0.2], null, [0.52, 0.2], [0.72, 0.8], [0.92, 0.2]]); },
    note: function () { var o = circlePts(0.32, 0.74, 0.14, 20, 0, Math.PI * 2); o.push(null); o.push([0.46, 0.74]); o.push([0.46, 0.12]); o.push([0.72, 0.24]); return o; },
    sonne: function () { var o = circlePts(0.5, 0.5, 0.2, 24, 0, Math.PI * 2); for (var i = 0; i < 8; i++) { var a = i * Math.PI / 4; o.push(null); o.push([0.5 + Math.cos(a) * 0.28, 0.5 + Math.sin(a) * 0.28]); o.push([0.5 + Math.cos(a) * 0.44, 0.5 + Math.sin(a) * 0.44]); } return o; },
    tasse: function () { var o = poly([[0.24, 0.3], [0.28, 0.84], [0.66, 0.84], [0.7, 0.3], [0.24, 0.3]]); o.push(null); return o.concat(circlePts(0.72, 0.55, 0.13, 16, -Math.PI / 2, Math.PI / 2)); }
  };
  DV.FORMEN = FORMEN;
  /* Points every few pixels along an outline placed in a box. */
  function samplePath(name, bx, by, bw, bh, step) {
    var raw = FORMEN[name](), out = [], prev = null;
    raw.forEach(function (q) {
      if (!q) { prev = null; return; }
      var pt = { x: bx + q[0] * bw, y: by + q[1] * bh };
      if (prev) {
        var d = Math.hypot(pt.x - prev.x, pt.y - prev.y), n = Math.max(1, Math.round(d / step));
        for (var i = 1; i <= n; i++) out.push({ x: prev.x + (pt.x - prev.x) * i / n, y: prev.y + (pt.y - prev.y) * i / n, done: false });
      } else out.push({ x: pt.x, y: pt.y, done: false, start: true });
      prev = pt;
    });
    return out;
  }
  DV.samplePath = samplePath;

  /* The walls that the town allows Dough Vinci to paint (backgrounds from the other games). */
  var WAENDE = {
    promenade: { bild: "../images/spiel/sh/ort-promenade.webp", name: "an der Limmat" },
    festplatz: { bild: "../images/spiel/cn/ort-festplatz.webp", name: "auf dem Festplatz" },
    // the big festival wall at the Limmat (chapter 8): the painted wall itself is the canvas
    festmauer: { bild: "ort-festmauer", name: "an der Festmauer", putz: "#F6DDB9", schild: "✓ Fest-Wandbild" },
    theater: { bild: "../images/spiel/sh/ort-theater.webp", name: "beim Theater" },
    cafe: { bild: "../images/spiel/gs/ort-cafe.webp", name: "im Café" },
    atelier: { bild: "../images/spiel/cn/ort-atelier.webp", name: "im Atelier" }
  };
  DV.WAENDE = WAENDE;
  var PANEL = { x: 150, y: 50, w: 500, h: 400 };
  function drawWall(c, wand, light, helfer) {
    var W = WAENDE[wand || "promenade"];
    DV.room(c, W.bild, light);
    if (W.putz) {
      // the festival wall: fresh plaster in the wall's own colour, so it looks like part of the painting
      c.fillStyle = "rgba(20,8,10,0.12)"; c.fillRect(0, 0, 800, 600);
      c.fillStyle = "rgba(60,30,20,0.22)"; DV.rr(c, PANEL.x - 2, PANEL.y + 6, PANEL.w + 4, PANEL.h, 12); c.fill();
      c.fillStyle = W.putz; DV.rr(c, PANEL.x, PANEL.y, PANEL.w, PANEL.h, 10); c.fill();
      if (light === "abend") { c.fillStyle = "rgba(255,140,60,0.12)"; DV.rr(c, PANEL.x, PANEL.y, PANEL.w, PANEL.h, 10); c.fill(); }
    } else {
      c.fillStyle = "rgba(20,8,10,0.28)"; c.fillRect(0, 0, 800, 600);
      // the wall that may be painted: plaster with a sign
      c.fillStyle = "rgba(20,8,10,0.35)"; DV.rr(c, PANEL.x - 4, PANEL.y + 8, PANEL.w + 8, PANEL.h, 10); c.fill();
      c.fillStyle = "#EFE4D0"; DV.rr(c, PANEL.x, PANEL.y, PANEL.w, PANEL.h, 8); c.fill();
      c.strokeStyle = "#B8A584"; c.lineWidth = 1;
      for (var y = PANEL.y + 40; y < PANEL.y + PANEL.h; y += 40) { c.beginPath(); c.moveTo(PANEL.x, y); c.lineTo(PANEL.x + PANEL.w, y); c.stroke(); }
    }
    var schild = W.schild || "✓ Erlaubte Wand", sw = Math.max(150, schild.length * 8 + 30);
    c.fillStyle = "#3FA64B"; DV.rr(c, PANEL.x + PANEL.w - sw, PANEL.y - 16, sw, 30, 15); c.fill();
    DV.text(c, schild, PANEL.x + PANEL.w - sw / 2, PANEL.y - 1, 13, "#FFFFFF", true);
    drawHelfer(c, helfer);
  }
  /* The friends who paint along (chapter 8): they stand on the ground in front of the wall,
     each holding a brush. who: ["gs", "bb", "sh", "cc", "cn"] */
  function drawHelfer(c, who) {
    if (!who || !who.length) return;
    var n = who.length, x0 = n === 1 ? 600 : 230, gap = n === 1 ? 0 : Math.min(130, 380 / (n - 1));
    who.forEach(function (w, i) {
      // feet just above the message bar at the bottom, like Dough Vinci's
      var img = DV.img(w + "-pinsel"), x = x0 + i * gap, h = w === "sh" ? 116 : 126;
      c.fillStyle = "rgba(0,0,0,0.25)"; c.beginPath(); c.ellipse(x, 544, 36, 7, 0, 0, Math.PI * 2); c.fill();
      DV.figure(c, img, x, 548, h, 1);
    });
  }
  DV.drawWall = drawWall; DV.drawHelfer = drawHelfer; DV.PANEL = PANEL;

  /* ===================================================================
     SPRAY – follow the dotted outline with the spray can.
     p: { formen: [name...], farbe, wand }
     =================================================================== */
  T.spray = function (p, done) {
    var formen = p.formen || [p.form || "stern"], fi = 0, farbe = DV.farbe(p.farbe || "Pink") || DV.farbe("Himbeere");
    var layer = document.createElement("canvas"); layer.width = 800; layer.height = 600; var lx = layer.getContext("2d");
    var fein = DV.hat("spritzpinsel"), R = fein ? 15 : 20, path, nozzle = { x: 400, y: 470 }, spraying = false, ueber = 0, fertig = false, sprayT = 0, sumOver = 0;
    function neu() {
      var f = formen[fi], b = { x: PANEL.x + 60, y: PANEL.y + 30, w: PANEL.w - 120, h: PANEL.h - 60 };
      path = samplePath(f, b.x, b.y, b.w, b.h, 9);
      ueber = 0;
      nozzle = { x: path[0].x, y: Math.min(520, path[0].y + 60) };
      DV.say("Sprüh der gestrichelten Linie nach! Pfeile bewegen die Dose, Leertaste halten sprüht." + (formen.length > 1 ? " (Form " + (fi + 1) + " von " + formen.length + ")" : ""));
    }
    function spray(dt) {
      var n = Math.ceil(dt * 260), i;
      lx.fillStyle = farbe.hex;
      for (i = 0; i < n; i++) {
        var a = Math.random() * Math.PI * 2, d = Math.pow(Math.random(), 0.7) * R;
        lx.globalAlpha = 0.5; lx.beginPath(); lx.arc(nozzle.x + Math.cos(a) * d, nozzle.y + Math.sin(a) * d, fein ? 1.6 : 2.2, 0, Math.PI * 2); lx.fill();
      }
      lx.globalAlpha = 1;
      var near = false;
      path.forEach(function (q) { var d2 = Math.hypot(q.x - nozzle.x, q.y - nozzle.y); if (d2 < R * 0.95) q.done = true; if (d2 < R * 1.6) near = true; });
      if (!near) { ueber += dt; sumOver += dt; }
      sprayT += dt;
      if (sprayT > 0.12) { sprayT = 0; DV.sfx("spray"); }
      var cov = path.filter(function (q) { return q.done; }).length / path.length;
      if (cov >= 0.94) {
        DV.sfx("pling");
        if (fi < formen.length - 1) { fi++; neu(); }
        else { fertig = true; DV.sfx("fertig"); DV.say("Die Wand sieht super aus!"); window.setTimeout(function () { done(sumOver < 1.2 ? 3 : sumOver < 3.5 ? 2 : 1); }, 1200); }
      }
    }
    var self = {
      name: "spray", title: "Spraydose",
      tasten: { pfeile: "alle", leer: "Sprühen" },
      enter: neu,
      tick: function (dt) {
        if (fertig) return;
        var vx = (DV.held.r ? 1 : 0) - (DV.held.l ? 1 : 0), vy = (DV.held.d ? 1 : 0) - (DV.held.u ? 1 : 0), sp = fein ? 190 : 230;
        if (vx || vy) { var k = sp * dt / (vx && vy ? Math.SQRT2 : 1); nozzle.x = Math.max(PANEL.x, Math.min(PANEL.x + PANEL.w, nozzle.x + vx * k)); nozzle.y = Math.max(PANEL.y, Math.min(PANEL.y + PANEL.h, nozzle.y + vy * k)); }
        if (DV.held.s || spraying) spray(dt);
      },
      key: function () {},
      pointer: function (type, pt) {
        if (type === "down") spraying = true;
        if (type === "up") spraying = false;
        if (type === "down" || type === "move") { nozzle.x = Math.max(PANEL.x, Math.min(PANEL.x + PANEL.w, pt.x)); nozzle.y = Math.max(PANEL.y, Math.min(PANEL.y + PANEL.h, pt.y - (DV.touch ? 40 : 0))); }
      },
      draw: function (c, now) {
        drawWall(c, p.wand, p.licht, p.helfer);
        c.drawImage(layer, 0, 0, 800, 600);
        var strong = DV.hat("projektor");
        path.forEach(function (q, i) {
          if (q.done) return;
          c.fillStyle = strong ? "rgba(58,29,18,0.75)" : "rgba(58,29,18,0.45)";
          if (i % 2 === 0) { c.beginPath(); c.arc(q.x, q.y, strong ? 3.2 : 2.4, 0, Math.PI * 2); c.fill(); }
        });
        if (path[0] && !path[0].done) { c.fillStyle = "#3FA64B"; c.beginPath(); c.arc(path[0].x, path[0].y, 7, 0, Math.PI * 2); c.fill(); }
        // the can
        var cx = nozzle.x, cy = nozzle.y;
        c.strokeStyle = "rgba(255,255,255,0.8)"; c.lineWidth = 2; c.beginPath(); c.arc(cx, cy, R, 0, Math.PI * 2); c.stroke();
        var can = DV.img("dose-" + (p.dose || 0));
        DV.figure(c, can, cx + 30, cy + 70, 64, 1);
        var cov = Math.round(path.filter(function (q) { return q.done; }).length / path.length * 100);
        c.fillStyle = C.dark; DV.rr(c, 660, 470, 120, 36, 14); c.fill(); DV.text(c, cov + " %", 720, 488, 18, "#FFE14A", true);
        DV.figure(c, DV.img("dv-sprueht"), 76, 540, 190, 1);
      },
      auto: function (dt) {
        if (fertig) return;
        var next = null;
        for (var i = 0; i < path.length; i++) if (!path[i].done) { next = path[i]; break; }
        if (!next) return;
        nozzle.x = next.x; nozzle.y = next.y; spray(0.05);
      },
      probe: function () { return { form: fi, cov: path.filter(function (q) { return q.done; }).length / path.length }; }
    };
    return self;
  };

  /* ===================================================================
     SCHABLONE – stencils: move the plate with the arrows, tap the space
     bar to turn it (45°), hold it to spray. Each stencil must sit on its
     dotted place, turned the right way.
     p: { wand, ziele: [{ s, x, y, rot, farbe }] } (x, y inside the wall 0..1)
     =================================================================== */
  T.schablone = function (p, done) {
    var ziele = p.ziele.map(function (z) {
      return { s: z.s, x: PANEL.x + z.x * PANEL.w, y: PANEL.y + z.y * PANEL.h, rot: z.rot || 0, farbe: DV.farbe(z.farbe) || DV.farbe("Rot"), groesse: z.g || 130, done: false };
    });
    var cur = 0, plate = { x: 400, y: 260, rot: 0 }, fehler = 0, fertig = false, press = null, sprayP = 0;
    var layer = document.createElement("canvas"); layer.width = 800; layer.height = 600; var lx = layer.getContext("2d");
    function z() { return ziele[cur]; }
    function start() {
      plate = { x: PANEL.x + PANEL.w / 2, y: PANEL.y + PANEL.h / 2, rot: 0 };
      DV.say("Schablone «" + z().s + "»: Pfeile schieben sie auf ihren Platz. Leertaste kurz drücken: drehen. Leertaste halten: sprühen.");
    }
    function stencilImgs(name) { return { plate: DV.img("schablone-" + name), loch: DV.img("schablone-" + name + "-loch") }; }
    function tint(img, hex, w, h) {
      var t = document.createElement("canvas"); t.width = w; t.height = h; var x = t.getContext("2d");
      x.drawImage(img, 0, 0, w, h); x.globalCompositeOperation = "source-in"; x.fillStyle = hex; x.fillRect(0, 0, w, h);
      return t;
    }
    function sizeOf(img, g) { var k = g / Math.max(img.naturalWidth, img.naturalHeight); return { w: img.naturalWidth * k, h: img.naturalHeight * k }; }
    function aligned() {
      var t = z(), dr = ((plate.rot - t.rot) % 360 + 360) % 360, sym = t.s === "funkeln" ? 90 : 360;
      return Math.hypot(plate.x - t.x, plate.y - t.y) <= 14 && dr % sym === 0;
    }
    function commit() {
      var t = z(), im = stencilImgs(t.s);
      if (!aligned()) {
        fehler++; DV.sfx("falsch");
        var dx = plate.x - t.x, dy = plate.y - t.y, dr = ((plate.rot - t.rot) % 360 + 360) % 360;
        DV.say(Math.hypot(dx, dy) > 14 ? "Noch nicht am Platz: " + (Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? "weiter nach links." : "weiter nach rechts.") : (dy > 0 ? "weiter nach oben." : "weiter nach unten.")) : "Fast! Aber noch falsch gedreht (Leertaste kurz drücken).");
        return;
      }
      if (DV.ready(im.loch)) {
        var s = sizeOf(im.loch, t.groesse), tt = tint(im.loch, t.farbe.hex, Math.round(s.w), Math.round(s.h));
        lx.save(); lx.translate(t.x, t.y); lx.rotate(t.rot * Math.PI / 180); lx.drawImage(tt, -s.w / 2, -s.h / 2, s.w, s.h); lx.restore();
      }
      t.done = true; DV.sfx("pling");
      if (cur < ziele.length - 1) { cur++; start(); }
      else { fertig = true; DV.sfx("fertig"); DV.say("Alle Schablonen gesprüht. Ein echtes Wandbild!"); window.setTimeout(function () { done(fehler === 0 ? 3 : fehler <= 2 ? 2 : 1); }, 1200); }
    }
    var step = 0;
    var self = {
      name: "schablone", title: "Schablonen",
      tasten: { pfeile: "alle", leer: "Drehen / Sprühen" },
      enter: start,
      tick: function (dt, now) {
        if (fertig) return;
        var vx = (DV.held.r ? 1 : 0) - (DV.held.l ? 1 : 0), vy = (DV.held.d ? 1 : 0) - (DV.held.u ? 1 : 0);
        if (vx || vy) {
          step -= dt;
          if (step <= 0) { plate.x = Math.max(PANEL.x, Math.min(PANEL.x + PANEL.w, plate.x + vx * 6)); plate.y = Math.max(PANEL.y, Math.min(PANEL.y + PANEL.h, plate.y + vy * 6)); step = 0.025; }
          var t = z(); if (Math.hypot(plate.x - t.x, plate.y - t.y) < 9) { plate.x = t.x; plate.y = t.y; }   // it clicks into place
        } else step = 0;
        if (press !== null) { sprayP = Math.min(1, (now - press - 220) / 650); if (sprayP >= 1) { press = null; sprayP = 0; commit(); } }
      },
      key: function (k, down, rep) {
        if (fertig || k !== "s" || rep) return;
        if (down) { press = performance.now(); sprayP = 0; }
        else if (press !== null) { var held = performance.now() - press; press = null; sprayP = 0; if (held < 220) { plate.rot = (plate.rot + 45) % 360; DV.sfx("dreh"); } }
      },
      pointer: function (type, pt) {
        if (fertig) return;
        if (type === "down" && Math.hypot(pt.x - 720, pt.y - 400) < 50) { commit(); return; }
        if (type === "down") self.drag = { x: pt.x, y: pt.y, px: plate.x, py: plate.y, moved: false };
        if (type === "move" && self.drag) {
          var dx = pt.x - self.drag.x, dy = pt.y - self.drag.y;
          if (Math.hypot(dx, dy) > 6) self.drag.moved = true;
          plate.x = Math.max(PANEL.x, Math.min(PANEL.x + PANEL.w, self.drag.px + dx)); plate.y = Math.max(PANEL.y, Math.min(PANEL.y + PANEL.h, self.drag.py + dy));
          var t = z(); if (Math.hypot(plate.x - t.x, plate.y - t.y) < 12) { plate.x = t.x; plate.y = t.y; }
        }
        if (type === "up" && self.drag) { if (!self.drag.moved) { plate.rot = (plate.rot + 45) % 360; DV.sfx("dreh"); } self.drag = null; }
      },
      draw: function (c, now) {
        drawWall(c, p.wand, p.licht, p.helfer);
        c.drawImage(layer, 0, 0, 800, 600);
        // dotted places of the stencils still to do
        ziele.forEach(function (t, i) {
          if (t.done) return;
          var im = stencilImgs(t.s); if (!DV.ready(im.loch)) return;
          var s = sizeOf(im.loch, t.groesse);
          c.save(); c.translate(t.x, t.y); c.rotate(t.rot * Math.PI / 180); c.globalAlpha = i === cur ? 0.32 : 0.14;
          c.drawImage(tint(im.loch, i === cur ? C.choc : "#8A6A55", Math.round(s.w), Math.round(s.h)), -s.w / 2, -s.h / 2, s.w, s.h); c.restore();
        });
        if (!fertig) {
          var t = z(), im2 = stencilImgs(t.s);
          if (DV.ready(im2.plate)) {
            var s2 = sizeOf(im2.plate, t.groesse);
            c.save(); c.translate(plate.x, plate.y); c.rotate(plate.rot * Math.PI / 180);
            c.shadowColor = "rgba(0,0,0,0.35)"; c.shadowBlur = 12; c.shadowOffsetY = 6;
            c.drawImage(im2.plate, -s2.w / 2, -s2.h / 2, s2.w, s2.h); c.restore();
          }
          if (aligned()) { c.strokeStyle = "#7BD66B"; c.lineWidth = 5; c.beginPath(); c.arc(plate.x, plate.y, t.groesse * 0.62, 0, Math.PI * 2); c.stroke(); }
          // the spray button and the farbe
          DV.topf(c, 720, 400, 34, t.farbe.hex, sprayP > 0, "Sprühen");
          if (sprayP > 0) { c.strokeStyle = "#FFFFFF"; c.lineWidth = 7; c.beginPath(); c.arc(720, 400, 44, -Math.PI / 2, -Math.PI / 2 + sprayP * Math.PI * 2); c.stroke(); }
          DV.text(c, (cur + 1) + " / " + ziele.length, 720, 340, 18, "#FFFFFF", true);
        }
        DV.figure(c, DV.img("dv-sprueht"), 72, 540, 180, 1);
      },
      auto: function () {
        if (fertig) return;
        var t = z(); plate.x = t.x; plate.y = t.y; plate.rot = t.rot; commit();
      },
      probe: function () { return { cur: cur, fehler: fehler }; }
    };
    return self;
  };
})();
