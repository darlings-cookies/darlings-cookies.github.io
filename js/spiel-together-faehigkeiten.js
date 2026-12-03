/* =====================================================================
   DARLINGS Together – the six abilities

   Every DARLING solves a problem in their own way, and each way is a
   small game of its own:
     organisieren  Gold Standard    gives every task to the right friend
     verwandeln    Dough Vinci      paints a shape until it turns real
     spuren        Choc Noir        searches with his lamp for clues
     erfinden      Biscoff Break    builds a machine from three parts, then cranks
     verstehen     Sweetheart       listens and finds the kind words
     rhythmus      Charming Churro  dances on the beat

   TG.F[name](cfg, info) returns a scene. info: { wer, spieler, raum,
   licht, titel, fertig() }. Nobody can fail for good: a wrong try gets a
   friendly hint and the child tries again.
   ===================================================================== */
(function () {
  "use strict";

  var TG = window.TG, V = TG.V;
  TG.F = {};

  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function titelVon(info, extra) {
    var f = TG.FIG[info.wer];
    return (info.spieler ? info.spieler + " · " : "") + f.name + (extra ? " · " + extra : "");
  }

  /* ---------- the shared "done" card ---------- */
  function geschafftStart(s, text) {
    if (s.geschafft) return;
    s.geschafft = { t: 0, text: text };
    TG.ton("fertig");
  }
  function geschafftUpdate(s, dt) { if (s.geschafft) s.geschafft.t += dt; }
  function geschafftKey(s, k, down) {
    if (!s.geschafft || !down || k !== "s") return false;
    if (s.geschafft.t > 0.6 && !s.geschafft.weg) { s.geschafft.weg = true; s.info0.fertig(); }
    return true;
  }
  function geschafftAuto(s) { if (s.geschafft && s.geschafft.t > 0.8) TG.drueck("s"); }
  function geschafftDraw(c, s, now) {
    var g = s.geschafft; if (!g) return;
    var a = Math.min(1, g.t * 3);
    TG.schleier(c, 0.5 * a);
    var P = V.P, wer = s.info0.wer;
    var w = Math.min(P.w - 24, 760), size = V.hoch ? 24 : 22;
    var figH = V.hoch ? 190 : 210;
    var nebeneinander = !V.hoch;
    // the DARLING «doing it»: their own action picture, or the cheering figure
    var akt = TG.FIG[wer].aktion ? TG.bild(TG.FIG[wer].aktion) : null, ratio = 0.85;
    if (TG.ok(akt)) ratio = akt.naturalWidth / akt.naturalHeight; else akt = null;
    var figW = Math.min(figH * ratio, nebeneinander ? figH * 1.2 : w - 60), poseH = figW / ratio;
    if (!akt) figW = figH * 0.85;
    var textW = nebeneinander ? w - 60 - figW : w - 40;
    var th = TG.wrapHoehe(c, g.text, textW, size);
    var h = (nebeneinander ? Math.max(th + 86, figH + 30) : th + 86 + figH) + 70;
    var x = P.x + (P.w - w) / 2, y = Math.max(10, P.y + (P.h - h) / 2);
    var hop = Math.max(0, 1 - g.t * 2.5);
    c.save(); c.globalAlpha = a; c.translate(0, hop * 40);
    TG.karte(c, x, y, w, h, { fill: "#FFF0C2", r: 26 });
    TG.titel(c, "Geschafft!", x + w / 2, y + 14, V.hoch ? 44 : 40, TG.GOLD);
    if (nebeneinander) {
      if (akt) TG.pose(c, TG.FIG[wer].aktion, x + 30 + figW / 2, y + 80 + figH - (figH - poseH) / 2, poseH);
      else TG.figur(c, wer, "lacht", x + 30 + figH * 0.42, y + 80 + figH, figH);
      TG.wrap(c, g.text, x + 50 + figW, y + 84, textW, size, TG.INK, "left");
    } else {
      if (akt) TG.pose(c, TG.FIG[wer].aktion, x + w / 2, y + 70 + figH, Math.min(figH, poseH));
      else TG.figur(c, wer, "lacht", x + w / 2, y + 70 + figH, figH);
      TG.wrap(c, g.text, x + 20, y + 84 + figH, textW, size, TG.INK, "left");
    }
    c.restore();
    for (var i = 0; i < 9; i++) {
      var an = i / 9 * Math.PI * 2 + now * 0.7, r = Math.min(w, h) * 0.55 + Math.sin(now * 3 + i) * 10;
      c.save(); c.globalAlpha = a * 0.9;
      TG.ding(c, i % 3 ? "stern" : "herz", x + w / 2 + Math.cos(an) * r, y + h / 2 + Math.sin(an) * r * 0.75, 26);
      c.restore();
    }
    if (g.t > 0.6) TG.weiter(c, "Weiter", y + h - 58, now);
  }

  /* moving a point with held arrow keys */
  function bewegen(p, dt, speed) {
    var u = TG.unten, dx = (u.r ? 1 : 0) - (u.l ? 1 : 0), dy = (u.d ? 1 : 0) - (u.u ? 1 : 0);
    if (dx && dy) { dx *= 0.7071; dy *= 0.7071; }
    p.x += dx * speed * dt; p.y += dy * speed * dt;
    return !!(dx || dy);
  }
  /* test runs: steer a point towards a target with the arrow keys */
  function steuern(px, py, tx, ty, tol) {
    TG.halte("r", tx - px > tol); TG.halte("l", px - tx > tol);
    TG.halte("d", ty - py > tol); TG.halte("u", py - ty > tol);
    return Math.abs(tx - px) <= tol && Math.abs(ty - py) <= tol;
  }
  function loslassen() { ["l", "r", "u", "d", "s"].forEach(function (k) { TG.halte(k, false); }); }

  /* =================================================================
     Gold Standard: organisieren
     cfg: { intro, helfer: ["dv", "bb", "cc"], aufgaben: [{ t, ding, zu }], ende }
     ================================================================= */
  TG.F.organisieren = function (cfg, info) {
    var s = { name: "organisieren", info0: info, tasten: { pfeile: "lr", leer: "Zuteilen" } };
    var helfer = cfg.helfer, auf = cfg.aufgaben;
    var i = 0, pos = Math.floor(helfer.length / 2), px = pos, fliegt = null, hinweis = cfg.intro, oben = 140;
    var stimmung = {}, stimmungT = {}, erledigt = helfer.map(function () { return []; }), wackel = 0, autoT = 0;

    function lay() {
      var P = V.P, n = helfer.length;
      var top = oben + 12, bottom = P.y + P.h - 8;
      // on a wide screen Gold Standard himself stands on the left and points
      var seite = (!V.hoch && P.w > 820) ? Math.min(250, P.w * 0.22) : 0;
      var x0 = P.x + seite, bw = P.w - seite;
      var d = clamp(Math.min((bw - 20) / n - 34, (bottom - top) * 0.3), 70, 128);
      var labelH = V.hoch ? 78 : 66;
      var hy = bottom - labelH - d / 2;
      var xs = []; for (var j = 0; j < n; j++) xs.push(x0 + bw * (j + 0.5) / n);
      var cardW = Math.min(420, bw - 30), cardH = V.hoch ? 158 : 134;
      var frei = hy - d / 2 - 34 - top - cardH;
      var cardY = top + Math.max(0, frei * 0.35);
      return { xs: xs, hy: hy, d: d, cardW: cardW, cardH: cardH, cardY: cardY, seite: seite, x0: x0, bw: bw, bottom: bottom, top: top };
    }
    function kartenX(L, f) {
      var a = Math.floor(f), b = Math.min(L.xs.length - 1, a + 1), t = f - a;
      var x = L.xs[a] + (L.xs[b] - L.xs[a]) * t;
      return clamp(x, L.x0 + L.cardW / 2 + 6, L.x0 + L.bw - L.cardW / 2 - 6);
    }

    s.info = function () { return { aufgabe: i, von: auf.length, pos: pos, fertig: !!s.geschafft }; };
    s.key = function (k, down, wieder) {
      if (geschafftKey(s, k, down)) return;
      if (!down || wieder || fliegt || i >= auf.length) return;
      if (k === "l") { pos = Math.max(0, pos - 1); TG.ton("tick"); }
      if (k === "r") { pos = Math.min(helfer.length - 1, pos + 1); TG.ton("tick"); }
      if (k === "s") { fliegt = { t: 0, ok: auf[i].zu === helfer[pos], ziel: pos }; TG.ton("wahl"); }
    };
    s.update = function (dt) {
      geschafftUpdate(s, dt);
      px += (pos - px) * Math.min(1, dt * 14);
      if (wackel > 0) wackel -= dt;
      Object.keys(stimmungT).forEach(function (k) { stimmungT[k] -= dt; if (stimmungT[k] <= 0) { delete stimmungT[k]; delete stimmung[k]; } });
      if (fliegt) {
        fliegt.t += dt;
        var wer = helfer[fliegt.ziel], f = TG.FIG[wer];
        if (fliegt.ok && fliegt.t >= 0.45) {
          erledigt[fliegt.ziel].push(auf[i]);
          stimmung[wer] = "lacht"; stimmungT[wer] = 1.2;
          hinweis = "Genau! " + f.name + " " + f.stark + ". " + (auf[i].lob || "Abgehakt!");
          TG.ton("gut");
          i++; fliegt = null;
          if (i >= auf.length) { hinweis = "Alles verteilt!"; geschafftStart(s, cfg.ende); }
        } else if (!fliegt.ok && fliegt.t >= 0.55) {
          stimmung[wer] = "denkt"; stimmungT[wer] = 1.4; wackel = 0.4;
          hinweis = "Hmm. " + f.name + " " + f.stark + ". Passt das zu dieser Aufgabe? Wer kann das am besten?";
          TG.ton("falsch");
          fliegt = null;
        }
      }
    };
    s.auto = function (dt) {
      geschafftAuto(s);
      autoT -= dt; if (autoT > 0 || fliegt || i >= auf.length) return;
      autoT = 0.18;
      var ziel = helfer.indexOf(auf[i].zu);
      if (pos < ziel) TG.drueck("r"); else if (pos > ziel) TG.drueck("l"); else TG.drueck("s");
    };
    s.draw = function (c, now) {
      TG.raum(c, info.raum, info.licht);
      TG.schleier(c, 0.28);
      var L = lay();
      // Gold Standard with his clipboard, pointing at the task (a little hop when a task flies off)
      if (L.seite && !s.geschafft) {
        var gh = Math.min(L.seite * 1.05, L.bottom - L.top - 10, 300);
        var hopp = fliegt && fliegt.ok ? Math.sin(Math.min(1, fliegt.t / 0.45) * Math.PI) * 14 : 0;
        TG.pose(c, "spiel/gs/gs-zeigt.webp", V.P.x + L.seite * 0.5, L.bottom - 4 - hopp, gh);
      } else if (V.hoch && !s.geschafft) {
        // upright: he stands in the free space between the task card and the friends
        var fy0 = L.cardY + L.cardH + 14, fy1 = L.hy - L.d / 2 - 30, gh2 = Math.min(fy1 - fy0, 230);
        var hopp2 = fliegt && fliegt.ok ? Math.sin(Math.min(1, fliegt.t / 0.45) * Math.PI) * 10 : 0;
        if (gh2 > 120) TG.pose(c, "spiel/gs/gs-zeigt.webp", V.P.x + V.P.w * 0.27, fy1 - hopp2, gh2);
      }
      // the friends
      helfer.forEach(function (wer, j) {
        var x = L.xs[j], f = TG.FIG[wer], an = j === pos && i < auf.length;
        if (an) { c.save(); c.globalAlpha = 0.55 + Math.sin(now * 5) * 0.2; c.fillStyle = "#FFE14A"; c.beginPath(); c.arc(x, L.hy, L.d / 2 + 12, 0, Math.PI * 2); c.fill(); c.restore(); }
        var dx = (wackel > 0 && fliegt === null && stimmung[wer] === "denkt") ? Math.sin(wackel * 40) * 5 : 0;
        TG.kopf(c, wer, stimmung[wer] || "froh", x + dx, L.hy, L.d);
        var size = V.hoch ? 23 : 21;
        TG.font(c, size, true);
        var nw = c.measureText(f.name).width + 24;
        TG.karte(c, x - nw / 2, L.hy + L.d / 2 + 6, nw, size + 14, { fill: TG.PAPER, r: 12, lw: 3 });
        TG.txt(c, f.name, x, L.hy + L.d / 2 + 12, size, TG.INK, "center", true);
        c.save(); c.shadowColor = "rgba(0,0,0,0.8)"; c.shadowBlur = 4;
        TG.txt(c, f.stark, x, L.hy + L.d / 2 + size + 26, V.hoch ? 19 : 17, "#FFF6E1", "center");
        c.restore();
        erledigt[j].forEach(function (a, n) {
          var an2 = -Math.PI / 2 + (n - (erledigt[j].length - 1) / 2) * 0.5;
          TG.ding(c, a.ding, x + Math.cos(an2) * (L.d / 2 + 22), L.hy + Math.sin(an2) * (L.d / 2 + 22), 34);
        });
      });
      // the current task
      if (i < auf.length) {
        var a = auf[i], cx = kartenX(L, px), cy = L.cardY, sc = 1;
        if (fliegt) {
          var zx = L.xs[fliegt.ziel], t = fliegt.t;
          if (fliegt.ok) { var p = Math.min(1, t / 0.45); cx = cx + (zx - cx) * p; cy = cy + (L.hy - L.cardH / 2 - cy) * p; sc = 1 - p * 0.65; }
          else { var q = Math.sin(Math.min(1, t / 0.55) * Math.PI); cy = cy + (L.hy - L.d / 2 - L.cardH - 10 - cy) * q * 0.6; cx += Math.sin(t * 50) * 6 * q; }
        }
        // arrow to the chosen friend
        if (!fliegt) {
          var ax = L.xs[pos], ay1 = cy + L.cardH + 6, ay2 = L.hy - L.d / 2 - 14;
          if (ay2 - ay1 > 16) {
            c.strokeStyle = "#FFE14A"; c.lineWidth = 7; c.lineCap = "round";
            c.beginPath(); c.moveTo(ax, ay1); c.lineTo(ax, ay2 - 8); c.stroke();
            c.fillStyle = "#FFE14A"; c.beginPath(); c.moveTo(ax - 14, ay2 - 16); c.lineTo(ax + 14, ay2 - 16); c.lineTo(ax, ay2 + 2); c.closePath(); c.fill();
          }
        }
        c.save(); c.translate(cx, cy + L.cardH / 2); c.scale(sc, sc);
        TG.karte(c, -L.cardW / 2, -L.cardH / 2, L.cardW, L.cardH, { fill: "#FFFFFF", r: 18 });
        var ic = L.cardH * 0.62;
        TG.ding(c, a.ding, -L.cardW / 2 + 16 + ic / 2, 0, ic);
        var size2 = V.hoch ? 24 : 22, tw = L.cardW - ic - 44;
        var th = TG.wrapHoehe(c, a.t, tw, size2);
        TG.wrap(c, a.t, -L.cardW / 2 + ic + 30, -th / 2, tw, size2, TG.INK, "left");
        c.restore();
        TG.zone(V.P.x, L.hy - L.d / 2 - 10, V.P.w, L.d + 80, function (x) {
          if (fliegt || s.geschafft) return;
          var best = 0, bd = 1e9; L.xs.forEach(function (hx, j) { if (Math.abs(hx - x) < bd) { bd = Math.abs(hx - x); best = j; } });
          pos = best; TG.drueck("s");
        });
      }
      oben = TG.sagBox(c, hinweis, { wer: info.wer, mood: "froh", titel: titelVon(info, "Aufgabe " + Math.min(i + 1, auf.length) + " von " + auf.length) });
      geschafftDraw(c, s, now);
    };
    return s;
  };

  /* =================================================================
     Dough Vinci: verwandeln
     cfg: { intro, form, ende, schrift }
     The shapes live in a box 100 × 70.
     ================================================================= */
  function kreis(cx, cy, r, n) { var p = []; n = n || 28; for (var i = 0; i < n; i++) { var a = i / n * Math.PI * 2; p.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); } return p; }
  function ellipse(cx, cy, rx, ry, n) { var p = []; n = n || 30; for (var i = 0; i < n; i++) { var a = i / n * Math.PI * 2; p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); } return p; }
  function rect(x, y, w, h) { return [[x, y], [x + w, y], [x + w, y + h], [x, y + h]]; }
  function stern(cx, cy, r1, r2) { var p = []; for (var i = 0; i < 10; i++) { var a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? r2 : r1; p.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); } return p; }
  function bogen() {
    var p = [[24, 41], [76, 41], [76, 68]];
    for (var i = 0; i <= 16; i++) { var a = i / 16 * Math.PI; p.push([50 + 26 * Math.cos(a), 68 - 21 * Math.sin(a)]); }
    p.push([24, 41]);
    return p;
  }
  var FORMEN = {
    bruecke: [
      { farbe: "#9AA7B5", p: rect(10, 41, 14, 28) }, { farbe: "#9AA7B5", p: rect(76, 41, 14, 28) },
      { farbe: "#C9B8A8", p: bogen() },
      { farbe: "#B5743A", p: rect(0, 31, 100, 10) },
      { farbe: "#E34B5A", p: rect(2, 17, 96, 5) },
      { farbe: "#E34B5A", p: rect(6, 22, 4, 9) }, { farbe: "#E34B5A", p: rect(34, 22, 4, 9) }, { farbe: "#E34B5A", p: rect(62, 22, 4, 9) }, { farbe: "#E34B5A", p: rect(90, 22, 4, 9) }
    ],
    schild: [
      { farbe: "#8A5A3A", p: rect(45, 40, 10, 30) },
      { farbe: "#F2B632", p: rect(6, 4, 88, 38) },
      { farbe: "#E34B5A", p: rect(6, 4, 88, 9) }
    ],
    kulisse: [
      { farbe: "#8FD3F4", p: rect(0, 0, 100, 48) },
      { farbe: "#6BBF59", p: [[0, 46], [18, 30], [40, 42], [64, 22], [100, 38], [100, 70], [0, 70]] },
      { farbe: "#FFD23F", p: kreis(80, 13, 9) },
      { farbe: "#E8573A", p: [[20, 62], [20, 50], [28, 43], [36, 50], [36, 62]] }
    ],
    bild: [
      { farbe: "#E2B13C", p: rect(0, 0, 100, 70) },
      { farbe: "#F7A35C", p: rect(9, 9, 82, 28) },
      { farbe: "#3F7FBF", p: rect(9, 37, 82, 24) },
      { farbe: "#FFD23F", p: kreis(50, 37, 11) }
    ],
    buch: [
      { farbe: "#8E3B46", p: rect(16, 2, 70, 66) },
      { farbe: "#5A2A33", p: rect(16, 2, 10, 66) },
      { farbe: "#F2B632", p: stern(56, 30, 16, 7) },
      { farbe: "#F2B632", p: rect(36, 54, 40, 5) }
    ],
    laterne: [
      { farbe: "#3A1D12", p: [[40, 12], [60, 12], [56, 5], [44, 5]] },
      { farbe: "#F28A3C", p: ellipse(50, 38, 24, 26) },
      { farbe: "#E34B5A", p: rect(26, 34, 48, 6) },
      { farbe: "#3A1D12", p: rect(40, 63, 20, 6) }
    ]
  };
  function drin(p, x, y) {
    var c = false;
    for (var i = 0, j = p.length - 1; i < p.length; j = i++) {
      var xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi)) c = !c;
    }
    return c;
  }
  function teilBei(teile, x, y) { for (var i = teile.length - 1; i >= 0; i--) if (drin(teile[i].p, x, y)) return i; return -1; }

  TG.F.verwandeln = function (cfg, info) {
    var s = { name: "verwandeln", info0: info, tasten: { pfeile: "alle", leer: "Malen" } };
    var teile = FORMEN[cfg.form] || FORMEN.schild;
    var SK = 4, R = 9;
    var lay = document.createElement("canvas"); lay.width = 100 * SK; lay.height = 70 * SK;
    var lc = lay.getContext("2d");
    var tmp = document.createElement("canvas"); tmp.width = lay.width; tmp.height = lay.height;
    var tc = tmp.getContext("2d");
    var GW = 50, GH = 35, innen = [], gemalt = [], total = 0, voll = 0;
    for (var gy = 0; gy < GH; gy++) for (var gx = 0; gx < GW; gx++) {
      var t = teilBei(teile, gx * 2 + 1, gy * 2 + 1); innen.push(t); gemalt.push(false); if (t >= 0) total++;
    }
    var pin = { x: 50, y: 35 }, hinweis = cfg.intro, oben = 140, magie = -1, farbe = teile[0].farbe, spritz = [], autoZiele = null, autoI = 0;
    var box = { x: 0, y: 0, w: 100, h: 70, u: 1 };

    function malen() {
      var i = teilBei(teile, pin.x, pin.y);
      if (i < 0) for (var k = 0; k < 8 && i < 0; k++) { var a = k / 8 * Math.PI * 2; i = teilBei(teile, pin.x + Math.cos(a) * R * 0.75, pin.y + Math.sin(a) * R * 0.75); }
      if (i < 0) return false;
      farbe = teile[i].farbe;
      lc.fillStyle = farbe;
      lc.beginPath(); lc.arc(pin.x * SK, pin.y * SK, R * SK, 0, Math.PI * 2); lc.fill();
      lc.beginPath(); lc.arc((pin.x + (Math.random() - 0.5) * 10) * SK, (pin.y + (Math.random() - 0.5) * 10) * SK, (2 + Math.random() * 3) * SK, 0, Math.PI * 2); lc.fill();
      var x0 = Math.max(0, Math.floor((pin.x - R) / 2)), x1 = Math.min(GW - 1, Math.ceil((pin.x + R) / 2));
      var y0 = Math.max(0, Math.floor((pin.y - R) / 2)), y1 = Math.min(GH - 1, Math.ceil((pin.y + R) / 2));
      for (var yy = y0; yy <= y1; yy++) for (var xx = x0; xx <= x1; xx++) {
        var n = yy * GW + xx;
        if (innen[n] < 0 || gemalt[n]) continue;
        var dx = xx * 2 + 1 - pin.x, dy = yy * 2 + 1 - pin.y;
        if (dx * dx + dy * dy <= R * R) { gemalt[n] = true; voll++; }
      }
      return true;
    }
    function anteil() { return total ? voll / total : 1; }

    s.info = function () { return { anteil: Math.round(anteil() * 100), magie: magie, fertig: !!s.geschafft }; };
    s.key = function (k, down) {
      if (geschafftKey(s, k, down)) return;
    };
    s.update = function (dt) {
      geschafftUpdate(s, dt);
      if (magie >= 0) {
        magie += dt;
        if (magie > 1.3 && !s.geschafft) geschafftStart(s, cfg.ende);
        return;
      }
      bewegen(pin, dt, 58);
      pin.x = clamp(pin.x, -4, 104); pin.y = clamp(pin.y, -4, 74);
      if (TG.unten.s) {
        if (malen() && Math.random() < dt * 14) spritz.push({ x: pin.x + (Math.random() - 0.5) * 16, y: pin.y + (Math.random() - 0.5) * 16, t: 0, f: farbe });
      }
      spritz.forEach(function (p) { p.t += dt; }); spritz = spritz.filter(function (p) { return p.t < 0.5; });
      var a = anteil();
      if (a >= 0.9) { magie = 0; loslassen(); TG.ton("gut"); hinweis = "Fertig gemalt! Und jetzt … die Verwandlung!"; }
      else if (a > 0.6) hinweis = "Fast fertig! Mal noch die leeren Stellen aus.";
    };
    s.auto = function (dt) {
      geschafftAuto(s);
      if (magie >= 0) return;
      if (!autoZiele) {
        autoZiele = [];
        for (var y = 3, r = 0; y <= 69; y += 6, r++) { if (r % 2) { autoZiele.push([102, y]); autoZiele.push([-2, y]); } else { autoZiele.push([-2, y]); autoZiele.push([102, y]); } }
        for (var gi = 0; gi < GW * GH; gi += 1) if (innen[gi] >= 0 && gi % 7 === 0) autoZiele.push([(gi % GW) * 2 + 1, Math.floor(gi / GW) * 2 + 1]);
      }
      TG.halte("s", true);
      if (autoI >= autoZiele.length) {
        var rest = -1; for (var n = 0; n < gemalt.length; n++) if (innen[n] >= 0 && !gemalt[n]) { rest = n; break; }
        if (rest < 0) return;
        autoZiele.push([(rest % GW) * 2 + 1, Math.floor(rest / GW) * 2 + 1]);
      }
      var z = autoZiele[autoI];
      if (steuern(pin.x, pin.y, z[0], z[1], 1.5)) autoI++;
    };
    function pfad(c, p) { c.beginPath(); p.forEach(function (q, i) { var x = box.x + q[0] * box.u, y = box.y + q[1] * box.u; if (i) c.lineTo(x, y); else c.moveTo(x, y); }); c.closePath(); }
    s.draw = function (c, now) {
      TG.raum(c, info.raum, info.licht);
      TG.schleier(c, 0.38);
      var P = V.P, top = oben + 16, bottom = P.y + P.h - (V.hoch ? 70 : 60);
      var seite = (!V.hoch && P.w > 760) ? 190 : 0;
      var bw = Math.min(P.w - 40 - seite, (bottom - top) / 0.7);
      box.u = bw / 100; box.w = bw; box.h = bw * 0.7;
      box.x = P.x + seite + (P.w - seite - bw) / 2; box.y = top + Math.max(0, (bottom - top - box.h) / 2);
      if (seite) TG.pose(c, "spiel/dv/dv-malt.webp", P.x + seite * 0.55, box.y + box.h, Math.min(260, box.h * 0.9));
      // guide colours
      teile.forEach(function (t) { pfad(c, t.p); c.save(); c.globalAlpha = magie >= 0 ? Math.min(1, magie * 1.5) : 0.22; c.fillStyle = t.farbe; c.fill(); c.restore(); });
      if (magie < 0) {
        // the paint is a mask; every part shows it in its own colour
        teile.forEach(function (t) {
          tc.globalCompositeOperation = "source-over"; tc.clearRect(0, 0, tmp.width, tmp.height);
          tc.drawImage(lay, 0, 0);
          tc.globalCompositeOperation = "source-in"; tc.fillStyle = t.farbe; tc.fillRect(0, 0, tmp.width, tmp.height);
          c.save(); pfad(c, t.p); c.clip(); c.drawImage(tmp, box.x, box.y, box.w, box.h); c.restore();
        });
        tc.globalCompositeOperation = "source-over";
      }
      teile.forEach(function (t) { pfad(c, t.p); c.lineWidth = 3; c.strokeStyle = TG.INK; c.setLineDash(magie >= 0 ? [] : [9, 7]); c.stroke(); });
      c.setLineDash([]);
      if (magie >= 0) {
        // shine and sparkles: the picture turns real
        var g = c.createLinearGradient(box.x, box.y, box.x + box.w, box.y + box.h);
        var m = (magie * 0.8) % 1;
        g.addColorStop(Math.max(0, m - 0.15), "rgba(255,255,255,0)"); g.addColorStop(m, "rgba(255,255,255,0.55)"); g.addColorStop(Math.min(1, m + 0.15), "rgba(255,255,255,0)");
        c.save(); teile.forEach(function (t) { pfad(c, t.p); c.fillStyle = g; c.fill(); }); c.restore();
        for (var i = 0; i < 14; i++) {
          var an = i / 14 * Math.PI * 2 + magie * 2, rr = box.w * (0.3 + magie * 0.25);
          TG.ding(c, "stern", box.x + box.w / 2 + Math.cos(an) * rr, box.y + box.h / 2 + Math.sin(an) * rr * 0.7, 24 + 10 * Math.sin(magie * 6 + i));
        }
        if (cfg.schrift) TG.titel(c, cfg.schrift, box.x + box.w / 2, box.y + box.h * 0.12, box.w * 0.1, "#FFFFFF");
      } else {
        spritz.forEach(function (p) { c.save(); c.globalAlpha = 1 - p.t * 2; c.fillStyle = p.f; c.beginPath(); c.arc(box.x + p.x * box.u, box.y + p.y * box.u, 3 + p.t * 8, 0, Math.PI * 2); c.fill(); c.restore(); });
        // the brush
        var bx = box.x + pin.x * box.u, by = box.y + pin.y * box.u;
        c.lineWidth = 3; c.strokeStyle = "#FFFFFF"; c.beginPath(); c.arc(bx, by, R * box.u, 0, Math.PI * 2); c.stroke();
        c.strokeStyle = TG.INK; c.lineWidth = 1.5; c.stroke();
        var pimg = TG.bild("spiel/dv/pinsel-rund.webp");
        if (TG.ok(pimg)) { c.save(); c.translate(bx, by); c.rotate(0.6 + (TG.unten.s ? Math.sin(now * 20) * 0.15 : 0)); var ph = 110, pw = ph * pimg.naturalWidth / pimg.naturalHeight; c.drawImage(pimg, -pw / 2, -ph * 0.98, pw, ph); c.restore(); }
        // progress
        var a = anteil(), bwid = Math.min(420, P.w - 60), byy = box.y + box.h + 18;
        TG.karte(c, P.x + (P.w - bwid) / 2, byy, bwid, 26, { r: 13, lw: 3, fill: "#FFFFFF" });
        c.fillStyle = "#8FC24B"; TG.rr(c, P.x + (P.w - bwid) / 2 + 4, byy + 4, (bwid - 8) * Math.min(1, a / 0.9), 18, 9); c.fill();
        TG.txt(c, Math.round(Math.min(1, a / 0.9) * 100) + " %", P.x + P.w / 2, byy + 3, 18, TG.INK, "center", true);
      }
      oben = TG.sagBox(c, hinweis, { wer: info.wer, mood: magie >= 0 ? "lacht" : "froh", titel: titelVon(info, "Verwandeln") });
      geschafftDraw(c, s, now);
    };
    return s;
  };

  /* =================================================================
     Choc Noir: spuren
     cfg: { intro, spuren: [{ x, y, ding, t }], ziel: { x, y, ding, t }, ende }
     x and y go from 0 to 1 over the free part of the picture.
     ================================================================= */
  TG.F.spuren = function (cfg, info) {
    var s = { name: "spuren", info0: info, tasten: { pfeile: "alle", leer: "Untersuchen" } };
    var gefunden = cfg.spuren.map(function () { return false; });
    var lupe = { x: -1, y: -1 }, hinweis = cfg.intro, oben = 140, phase = "suchen", blitz = 0, autoWarte = 0;
    var raum = info.raum, wechsel = -1;     // cfg.zielRaum: the last step happens in another room
    function A() { var P = V.P, top = oben + 10; return { x: P.x + 16, y: top, w: P.w - 32, h: Math.max(160, P.y + P.h - top - 14) }; }
    function radius(a) { return clamp(Math.min(a.w, a.h) * 0.2, 70, 125); }
    /* cfg.bild / cfg.ziel.bild: the spot is given on the painting itself (0 to 1), so it sits on the right thing */
    function ort(p, a) {
      if (p.bild || cfg.bild) {
        var b = TG.bildPunkt(p.x, p.y);
        return { x: clamp(b.x, a.x + 30, a.x + a.w - 30), y: clamp(b.y, a.y + 30, a.y + a.h - 30) };
      }
      return { x: a.x + p.x * a.w, y: a.y + p.y * a.h };
    }
    function alle() { return gefunden.every(function (g) { return g; }); }
    function untersuchen() {
      var a = A(), R = radius(a);
      if (phase === "suchen") {
        var best = -1, bd = 1e9;
        cfg.spuren.forEach(function (p, i) { if (gefunden[i]) return; var o = ort(p, a), d = Math.hypot(o.x - lupe.x, o.y - lupe.y); if (d < bd) { bd = d; best = i; } });
        if (best >= 0 && bd < R * 0.75) {
          gefunden[best] = true; blitz = 0.5; hinweis = cfg.spuren[best].t; TG.ton("gut");
          if (alle()) {
            phase = "ziel"; hinweis += " " + (cfg.zielHinweis || "Das war die letzte Spur! Sie führt zu dem goldenen Leuchten. Geh hin und drück die Leertaste.");
            if (cfg.zielRaum) wechsel = 0;
          }
        } else { hinweis = "Hier ist nichts. Such dort, wo es glitzert."; TG.ton("tick"); }
      } else if (phase === "ziel") {
        var z = ort(cfg.ziel, a);
        if (Math.hypot(z.x - lupe.x, z.y - lupe.y) < R * 0.8) { phase = "fertig"; hinweis = cfg.ziel.t; TG.ton("gut"); blitz = 0.8; }
        else { hinweis = "Noch nicht ganz. Folge dem goldenen Leuchten."; TG.ton("tick"); }
      }
    }
    s.info = function () { return { gefunden: gefunden.filter(Boolean).length, von: gefunden.length, phase: phase, fertig: !!s.geschafft }; };
    s.key = function (k, down, wieder) {
      if (geschafftKey(s, k, down)) return;
      if (down && !wieder && k === "s" && phase !== "fertig" && wechsel < 0) untersuchen();
    };
    s.update = function (dt) {
      geschafftUpdate(s, dt);
      var a = A();
      if (lupe.x < 0) { lupe.x = a.x + a.w / 2; lupe.y = a.y + a.h / 2; }
      if (wechsel >= 0) {
        // fade to the other room; the lamp starts again in the middle
        wechsel += dt;
        if (wechsel >= 0.45 && raum !== cfg.zielRaum) { raum = cfg.zielRaum; lupe.x = a.x + a.w / 2; lupe.y = a.y + a.h / 2; }
        if (wechsel >= 0.9) wechsel = -1;
        return;
      }
      if (phase !== "fertig") bewegen(lupe, dt, 330);
      lupe.x = clamp(lupe.x, a.x, a.x + a.w); lupe.y = clamp(lupe.y, a.y, a.y + a.h);
      if (blitz > 0) blitz -= dt;
      if (phase === "fertig" && blitz <= 0 && !s.geschafft) geschafftStart(s, cfg.ende);
    };
    s.auto = function (dt) {
      geschafftAuto(s);
      if (phase === "fertig") { loslassen(); return; }
      var a = A(), ziel = null;
      if (phase === "suchen") { for (var i = 0; i < gefunden.length; i++) if (!gefunden[i]) { ziel = ort(cfg.spuren[i], a); break; } }
      else ziel = ort(cfg.ziel, a);
      if (!ziel) return;
      if (steuern(lupe.x, lupe.y, ziel.x, ziel.y, 8)) { loslassen(); autoWarte -= dt; if (autoWarte <= 0) { TG.drueck("s"); autoWarte = 0.3; } }
    };
    s.draw = function (c, now) {
      var drinnen = raum !== info.raum;     // already in the other room
      TG.raum(c, raum, drinnen ? (cfg.zielLicht || "") : info.licht);
      var a = A(), R = radius(a);
      if (lupe.x < 0) { lupe.x = a.x + a.w / 2; lupe.y = a.y + a.h / 2; }
      var licht = phase === "fertig" ? Math.max(0, blitz) : 1;
      // everything but the lamp's circle lies in the dark
      var g = c.createRadialGradient(lupe.x, lupe.y, R * 0.55, lupe.x, lupe.y, R * 1.05);
      g.addColorStop(0, "rgba(12,8,26,0)"); g.addColorStop(1, "rgba(12,8,26," + (0.86 * licht) + ")");
      c.fillStyle = g; c.fillRect(0, 0, V.w, V.h);
      // a faint glitter where a clue lies
      if (!drinnen) cfg.spuren.forEach(function (p, i) {
        var o = ort(p, a);
        if (gefunden[i]) {
          c.save(); c.globalAlpha = 0.95;
          TG.karte(c, o.x - 34, o.y - 34, 68, 68, { r: 34, fill: "rgba(255,246,225,0.92)", lw: 3 });
          TG.ding(c, p.ding, o.x, o.y, 50);
          c.restore();
          c.fillStyle = "#3BA55C"; c.beginPath(); c.arc(o.x + 26, o.y - 26, 12, 0, Math.PI * 2); c.fill();
          c.strokeStyle = "#fff"; c.lineWidth = 3.5; c.beginPath(); c.moveTo(o.x + 20, o.y - 26); c.lineTo(o.x + 25, o.y - 21); c.lineTo(o.x + 32, o.y - 31); c.stroke();
        } else {
          var tw = 0.35 + 0.3 * Math.sin(now * 4 + i * 2), nah = Math.hypot(o.x - lupe.x, o.y - lupe.y) < R;
          c.save(); c.globalAlpha = nah ? 0.95 : tw;
          TG.ding(c, "stern", o.x, o.y, nah ? 30 + Math.sin(now * 8) * 5 : 16);
          c.restore();
        }
      });
      if (phase !== "suchen" && wechsel < 0) {
        var z = ort(cfg.ziel, a), pul = 1 + Math.sin(now * 5) * 0.12;
        c.save(); c.globalAlpha = 0.85;
        var gg = c.createRadialGradient(z.x, z.y, 4, z.x, z.y, 70 * pul); gg.addColorStop(0, "rgba(255,225,74,0.95)"); gg.addColorStop(1, "rgba(255,225,74,0)");
        c.fillStyle = gg; c.beginPath(); c.arc(z.x, z.y, 70 * pul, 0, Math.PI * 2); c.fill(); c.restore();
        if (cfg.ziel.ding) TG.ding(c, cfg.ziel.ding, z.x, z.y, 56);
      }
      // the lamp's ring
      if (phase !== "fertig" && wechsel < 0) {
        c.lineWidth = 5; c.strokeStyle = "rgba(255,225,140,0.85)"; c.beginPath(); c.arc(lupe.x, lupe.y, R * 0.78, 0, Math.PI * 2); c.stroke();
        c.lineWidth = 2; c.strokeStyle = TG.INK; c.stroke();
      }
      if (wechsel >= 0) { c.fillStyle = "rgba(12,8,26," + Math.max(0, 1 - Math.abs(wechsel - 0.45) / 0.45) + ")"; c.fillRect(0, 0, V.w, V.h); }
      if (!V.hoch && V.P.w > 700) TG.pose(c, "spiel/dv/cn-lampe.webp", V.P.x + 90, V.P.y + V.P.h - 6, 170);
      // progress chips
      var tit = "Spuren " + gefunden.filter(Boolean).length + " von " + gefunden.length;
      oben = TG.sagBox(c, hinweis, { wer: info.wer, mood: phase === "suchen" ? "denkt" : "froh", titel: titelVon(info, tit) });
      geschafftDraw(c, s, now);
    };
    return s;
  };

  /* =================================================================
     Biscoff Break: erfinden
     cfg: { intro, teile: [{ n, ding, ok, quatsch }], maschine, ende }
     Exactly three parts are right. Then: crank with ← → in turn.
     ================================================================= */
  TG.F.erfinden = function (cfg, info) {
    var s = { name: "erfinden", info0: info, tasten: { pfeile: "alle", leer: "Einbauen" } };
    var teile = cfg.teile, sel = 0, slots = [], phase = "bauen", testT = -1, wackel = 0, hinweis = cfg.intro, oben = 140;
    var kurbel = 0, letzte = "", laufT = 0, puffs = [], autoT = 0, autoK = "l";
    function lay() {
      var P = V.P, top = oben + 12, bottom = P.y + P.h - 10;
      var cols = (P.w >= 6 * 128 + 40) ? 6 : 3, rows = Math.ceil(teile.length / cols);
      var cw = Math.min(132, (P.w - 24) / cols - 12), ch = cw * (V.hoch ? 1.08 : 1.0);
      var shelfH = rows * (ch + 12);
      var shelfY = bottom - shelfH;
      var mTop = top, mBot = shelfY - 14;
      return { cols: cols, rows: rows, cw: cw, ch: ch, shelfY: shelfY, mTop: mTop, mBot: mBot };
    }
    function karte(L, i) {
      var P = V.P, r = Math.floor(i / L.cols), col = i % L.cols, n = Math.min(L.cols, teile.length - r * L.cols);
      var rowW = n * (L.cw + 12) - 12;
      return { x: P.x + (P.w - rowW) / 2 + col * (L.cw + 12), y: L.shelfY + r * (L.ch + 12), w: L.cw, h: L.ch };
    }
    function richtig() { return slots.length === 3 && slots.every(function (i) { return teile[i].ok; }); }
    s.info = function () { return { phase: phase, slots: slots.slice(), kurbel: Math.round(kurbel * 100), fertig: !!s.geschafft }; };
    s.key = function (k, down, wieder) {
      if (geschafftKey(s, k, down)) return;
      if (!down) return;
      if (phase === "kurbeln") {
        if ((k === "l" || k === "r") && k !== letzte) { kurbel = Math.min(1, kurbel + 0.075); letzte = k; TG.ton("tick"); }
        return;
      }
      if (phase !== "bauen" || testT >= 0 || wieder) return;
      var L = lay();
      if (k === "l") sel = (sel + teile.length - 1) % teile.length;
      if (k === "r") sel = (sel + 1) % teile.length;
      if (k === "u" && L.rows > 1) sel = (sel + teile.length - L.cols) % teile.length;
      if (k === "d" && L.rows > 1) sel = (sel + L.cols) % teile.length;
      if (k === "l" || k === "r" || k === "u" || k === "d") TG.ton("tick");
      if (k === "s") {
        var at = slots.indexOf(sel);
        if (at >= 0) { slots.splice(at, 1); TG.ton("plopp"); hinweis = teile[sel].n + " ist wieder draussen."; }
        else if (slots.length < 3) {
          slots.push(sel); TG.ton("plopp");
          hinweis = teile[sel].n + " ist eingebaut. " + (slots.length < 3 ? "Noch " + (3 - slots.length) + "." : "Mal schauen, ob es funktioniert …");
          if (slots.length === 3) testT = 0;
        }
      }
    };
    s.update = function (dt) {
      geschafftUpdate(s, dt);
      if (wackel > 0) wackel -= dt;
      puffs.forEach(function (p) { p.t += dt; p.y -= dt * 40; }); puffs = puffs.filter(function (p) { return p.t < 1.2; });
      if (phase === "bauen" && testT >= 0) {
        testT += dt;
        if (testT > 0.7) {
          testT = -1;
          if (richtig()) { phase = "kurbeln"; TG.ton("gut"); hinweis = "Alle drei Teile passen! Jetzt kurbeln: Drück abwechselnd ← und →, so schnell du kannst."; s.tasten = { pfeile: "lr", leer: false }; TG.tastenFuer(s); }
          else {
            var falsch = slots.filter(function (i) { return !teile[i].ok; });
            hinweis = (teile[falsch[0]].quatsch || "Pffft! Das war wohl nichts.") + " Anders gedacht! Die passenden Teile bleiben drin.";
            wackel = 0.8; TG.ton("falsch");
            for (var p = 0; p < 7; p++) puffs.push({ x: (Math.random() - 0.5) * 120, y: 0, t: Math.random() * 0.3 });
            slots = slots.filter(function (i) { return teile[i].ok; });
          }
        }
      }
      if (phase === "kurbeln") {
        if (kurbel < 0.999) kurbel = Math.max(0, kurbel - dt * 0.05);
        if (kurbel >= 0.999) { phase = "laeuft"; laufT = 0; TG.ton("gut"); hinweis = (cfg.maschine || "Die Maschine") + " läuft!"; }
      }
      if (phase === "laeuft") {
        laufT += dt;
        if (Math.random() < dt * 8) puffs.push({ x: (Math.random() - 0.5) * 140, y: 0, t: 0 });
        if (laufT > 1.6 && !s.geschafft) geschafftStart(s, cfg.ende);
      }
    };
    s.auto = function (dt) {
      geschafftAuto(s);
      autoT -= dt; if (autoT > 0) return;
      if (phase === "kurbeln") { autoK = autoK === "l" ? "r" : "l"; TG.drueck(autoK); autoT = 0.05; return; }
      if (phase !== "bauen" || testT >= 0) return;
      autoT = 0.15;
      var ziel = -1; for (var i = 0; i < teile.length; i++) if (teile[i].ok && slots.indexOf(i) < 0) { ziel = i; break; }
      if (ziel < 0) return;
      if (sel !== ziel) TG.drueck("r"); else TG.drueck("s");
    };
    s.draw = function (c, now) {
      TG.raum(c, info.raum, info.licht);
      TG.schleier(c, 0.32);
      var L = lay(), P = V.P;
      var mh = L.mBot - L.mTop, cx = P.x + P.w / 2, cy = L.mTop + mh / 2;
      var shake = wackel > 0 ? Math.sin(wackel * 50) * 8 : (phase === "laeuft" ? Math.sin(laufT * 40) * 4 : 0);
      if (phase === "bauen") {
        // Biscoff at work and three empty spots
        var bbImg = cfg.bild || "spiel/bb/biscoff-schraubt.webp", slotS, sx0, sy;
        if (!V.hoch) {
          var bbH = Math.min(mh * 0.95, 230), bbW = bbH * 0.96;
          slotS = Math.max(60, Math.min(110, mh * 0.62, (P.w - 60 - bbW - 30) / 3 - 16));
          var reihe = 3 * slotS + 36, gx = cx - (bbW + 30 + reihe) / 2;
          TG.pose(c, bbImg, gx + bbW / 2, cy + bbH / 2, bbH);
          sx0 = gx + bbW + 30; sy = cy - slotS / 2;
        } else {
          slotS = Math.max(60, Math.min(110, (P.w - 60) / 3 - 16, mh * 0.5));
          sx0 = cx - (3 * slotS + 36) / 2; sy = L.mBot - slotS - 6;
          var bbH2 = Math.min(230, sy - L.mTop - 10);
          if (bbH2 > 90) TG.pose(c, bbImg, cx, sy - 8, bbH2);
        }
        c.save(); c.translate(shake, 0);
        for (var j = 0; j < 3; j++) {
          var x = sx0 + j * (slotS + 18);
          TG.karte(c, x, sy, slotS, slotS, { r: 16, fill: slots[j] != null ? "#FFFFFF" : "rgba(255,246,225,0.55)", lw: 4 });
          if (slots[j] != null) { TG.ding(c, teile[slots[j]].ding, x + slotS / 2, sy + slotS / 2, slotS * 0.78); }
          else { c.setLineDash([6, 6]); c.strokeStyle = TG.INK; c.lineWidth = 2; TG.rr(c, x + 8, sy + 8, slotS - 16, slotS - 16, 10); c.stroke(); c.setLineDash([]); TG.txt(c, String(j + 1), x + slotS / 2, sy + slotS / 2 - 18, 32, "#B9A48C", "center", true); }
          if (j < 2) TG.txt(c, "+", x + slotS + 9, sy + slotS / 2 - 20, 34, "#FFF6E1", "center", true);
        }
        c.restore();
        puffs.forEach(function (p) { c.save(); c.globalAlpha = 1 - p.t / 1.2; c.fillStyle = p.t * 7 % 2 > 1 ? "#E8508F" : "#FFFFFF"; c.beginPath(); c.arc(cx + p.x, sy + p.y, 10 + p.t * 18, 0, Math.PI * 2); c.fill(); c.restore(); });
        // the shelf
        teile.forEach(function (t, i) {
          var k = karte(L, i), drinn = slots.indexOf(i) >= 0, an = i === sel;
          if (an) { c.save(); c.globalAlpha = 0.6 + Math.sin(now * 6) * 0.25; TG.rr(c, k.x - 7, k.y - 7, k.w + 14, k.h + 14, 20); c.fillStyle = "#FFE14A"; c.fill(); c.restore(); }
          TG.karte(c, k.x, k.y, k.w, k.h, { r: 16, fill: drinn ? "#D9F2C4" : "#FFFFFF", lw: an ? 5 : 3.5 });
          c.save(); if (drinn) c.globalAlpha = 0.45;
          TG.ding(c, t.ding, k.x + k.w / 2, k.y + k.h * 0.4, k.h * 0.56);
          c.restore();
          var size = V.hoch ? 19 : 17;
          TG.wrap(c, t.n, k.x + k.w / 2, k.y + k.h * 0.74, k.w - 10, size, TG.INK, "center", size * 1.1);
          TG.zone(k.x, k.y, k.w, k.h, function () { if (phase === "bauen" && testT < 0) { sel = i; TG.drueck("s"); } });
        });
      } else {
        // the finished machine with the three parts
        var mH = Math.min(mh + (L.shelfY - L.mBot) + (P.y + P.h - L.shelfY) * 0.55, V.hoch ? 420 : 380);
        var my = L.mTop + 10, mcx = cx + shake;
        mH = Math.max(120, Math.min(mH, P.y + P.h - 60 - 46 - my));   // the name card stays above the crank bar
        if (V.hoch) my += Math.max(0, (P.y + P.h - 60 - 46 - my - mH) * 0.45);   // upright: the machine in the middle, not at the top
        var bild = TG.bild("spiel/bb/maschine.webp"), mw = mH;
        if (TG.ok(bild)) mw = mH * bild.naturalWidth / bild.naturalHeight;
        // Biscoff at the crank, left of the machine (he rocks with every turn)
        var kb = TG.bild("spiel/bb/biscoff-kurbelt.webp");
        var kh = 0, kw = 0, kx = 0;
        if (TG.ok(kb)) {
          kh = V.hoch ? Math.min(mH * 0.5, 210) : Math.min(mH * 0.72, 280); kw = kh * kb.naturalWidth / kb.naturalHeight;
          var platz = (mcx - mw / 2) - P.x;
          if (!V.hoch && platz < kw * 0.85) { mcx += (kw * 0.85 - platz) * 0.6; }
          kx = V.hoch ? Math.max(P.x + kw / 2 + 4, mcx - mw / 2 - kw * 0.1) : mcx - mw / 2 - kw * 0.42;
        }
        if (TG.ok(bild)) c.drawImage(bild, mcx - mw / 2, my, mw, mH);
        if (kh) {
          var ruck = phase === "kurbeln" ? Math.sin(kurbel * 40) * 0.04 : Math.sin(laufT * 18) * 0.03;
          c.save(); c.translate(kx, my + mH); c.rotate(ruck);
          c.drawImage(kb, -kw / 2, -kh, kw, kh);
          c.restore();
        }
        slots.forEach(function (i, j) {
          var an = (j - 1) * 0.9 + (phase === "laeuft" ? laufT * 3 : 0);
          TG.karte(c, mcx + Math.sin(an) * mH * 0.52 - 40, my + mH * 0.45 - Math.cos(an) * mH * 0.38 - 40, 80, 80, { r: 40, fill: "#FFFFFF", lw: 3 });
          TG.ding(c, teile[i].ding, mcx + Math.sin(an) * mH * 0.52, my + mH * 0.45 - Math.cos(an) * mH * 0.38, 60);
        });
        if (cfg.maschine) {
          TG.font(c, V.hoch ? 26 : 24, true);
          var nw = c.measureText(cfg.maschine).width + 36;
          TG.karte(c, mcx - nw / 2, my + mH - 10, nw, 44, { r: 22, fill: TG.GOLD, lw: 3.5 });
          TG.txt(c, cfg.maschine, mcx, my + mH - 1, V.hoch ? 26 : 24, TG.INK, "center", true);
        }
        puffs.forEach(function (p) { c.save(); c.globalAlpha = 1 - p.t / 1.2; c.fillStyle = "#FFFFFF"; c.beginPath(); c.arc(mcx + p.x, my + mH * 0.1 + p.y, 12 + p.t * 20, 0, Math.PI * 2); c.fill(); c.restore(); });
        if (phase === "kurbeln") {
          var bw = Math.min(460, P.w - 60), byy = P.y + P.h - 60;
          var wx = P.x + (P.w - bw) / 2;
          c.save(); c.translate(wx - 36, byy + 14); c.rotate(kurbel * 14 + TG.zeit * 0.2);
          TG.ding(c, "zahnrad", 0, 0, 56); c.restore();
          TG.karte(c, wx, byy, bw, 30, { r: 15, lw: 3.5, fill: "#FFFFFF" });
          c.fillStyle = "#F2B632"; TG.rr(c, wx + 4, byy + 4, (bw - 8) * kurbel, 22, 11); c.fill();
          TG.txt(c, "← → ← →", P.x + P.w / 2, byy + 3, 22, TG.INK, "center", true);
        }
      }
      oben = TG.sagBox(c, hinweis, { wer: info.wer, mood: wackel > 0 ? "denkt" : (phase === "bauen" ? "froh" : "lacht"), titel: titelVon(info, phase === "bauen" ? "Teile " + slots.length + " von 3" : "Erfinden") });
      geschafftDraw(c, s, now);
    };
    return s;
  };

  /* =================================================================
     Sweetheart: verstehen
     cfg: { intro, partner, runden: [{ sagt, mood, optionen: [{ t, gut, antwort, mood }] }], einsicht, ende }
     ================================================================= */
  TG.F.verstehen = function (cfg, info) {
    var s = { name: "verstehen", info0: info, tasten: { pfeile: "ud", leer: "Sagen" } };
    var r = 0, sel = 0, zu = {}, phase = "frage", wartT = 0, hinweis = cfg.intro, oben = 140, herzen = 0, autoT = 0;
    var blase = cfg.runden[0].sagt, pMood = cfg.runden[0].mood || "traurig", shMood = "hoert";
    var partner = cfg.partner;
    function opts() { return cfg.runden[r].optionen; }
    s.info = function () { return { runde: r, phase: phase, herzen: herzen, fertig: !!s.geschafft }; };
    function waehle(i) {
      var o = opts()[i]; if (!o || zu[i]) return;
      blase = o.antwort;
      if (o.gut) {
        herzen++; pMood = o.mood || "froh"; shMood = "lacht"; phase = "antwort"; wartT = 0; TG.ton("gut");
        hinweis = "Gut zugehört! " + TG.FIG[partner].name + " fühlt sich verstanden.";
      } else {
        zu[i] = true; pMood = o.mood || "traurig"; shMood = "denkt"; TG.ton("falsch");
        hinweis = "Hmm. So fühlt sich " + TG.FIG[partner].name + " nicht verstanden. Versuch es anders.";
        var n = opts().length; for (var k = 0; k < n; k++) { sel = (sel + 1) % n; if (!zu[sel]) break; }
      }
    }
    s.key = function (k, down, wieder) {
      if (geschafftKey(s, k, down)) return;
      if (!down || wieder) return;
      if (phase === "einsicht") { if (k === "s") geschafftStart(s, cfg.ende); return; }
      if (phase !== "frage") return;
      var n = opts().length;
      if (k === "u" || k === "l") { for (var a = 0; a < n; a++) { sel = (sel + n - 1) % n; if (!zu[sel]) break; } TG.ton("tick"); }
      if (k === "d" || k === "r") { for (var b = 0; b < n; b++) { sel = (sel + 1) % n; if (!zu[sel]) break; } TG.ton("tick"); }
      if (k === "s") waehle(sel);
    };
    s.update = function (dt) {
      geschafftUpdate(s, dt);
      if (phase === "antwort") {
        wartT += dt;
        if (wartT > 2.2) {
          r++; zu = {}; sel = 0;
          if (r >= cfg.runden.length) { phase = "einsicht"; blase = cfg.einsicht; pMood = "lacht"; shMood = "lacht"; hinweis = "Geschafft: " + TG.FIG[partner].name + " hat selbst eine Idee!"; TG.ton("fertig"); }
          else { phase = "frage"; blase = cfg.runden[r].sagt; pMood = cfg.runden[r].mood || "traurig"; shMood = "hoert"; hinweis = "Hör gut zu. Was sagt Sweetheart?"; }
        }
      }
    };
    s.auto = function (dt) {
      geschafftAuto(s);
      autoT -= dt; if (autoT > 0) return; autoT = 0.3;
      if (phase === "einsicht") { TG.drueck("s"); return; }
      if (phase !== "frage") return;
      var gut = -1; opts().forEach(function (o, i) { if (o.gut) gut = i; });
      if (sel !== gut) TG.drueck("d"); else TG.drueck("s");
    };
    s.draw = function (c, now) {
      TG.raum(c, info.raum, info.licht);
      TG.schleier(c, 0.3);
      var P = V.P, top = oben + 10, bottom = P.y + P.h - 10;
      var size = V.hoch ? 23 : 21;
      // answer cards (measured first, they sit at the bottom)
      var ow = Math.min(P.w - 24, 860), ox = P.x + (P.w - ow) / 2;
      var o = (phase === "frage" || phase === "antwort") ? opts() : [];
      var hs = o.map(function (q) { return TG.wrapHoehe(c, q.t, ow - 70, size) + 22; });
      var total = hs.reduce(function (a, b) { return a + b + 10; }, 0);
      var oy = bottom - total;
      // figures and the speech bubble
      var figH = clamp((oy - top) * 0.62, 120, V.hoch ? 260 : 250);
      var foot = oy - 14;
      var shX = P.x + (V.hoch ? 70 : P.w * 0.13), paX = P.x + P.w - (V.hoch ? 80 : P.w * 0.13);
      TG.figur(c, "sh", shMood, shX, foot, figH * 0.82);
      TG.figur(c, partner, pMood, paX, foot, figH, true);
      var bx = shX + (V.hoch ? 60 : 90), bw = paX - bx - (V.hoch ? 60 : 90);
      if (V.hoch) { bx = P.x + 20; bw = P.w - 40; }
      var bsize = V.hoch ? 23 : 22;
      var bh = TG.wrapHoehe(c, blase, bw - 36, bsize) + 26;
      var by = V.hoch ? top + 4 : Math.max(top + 4, foot - figH - bh * 0.4);
      if (V.hoch) {
        foot = Math.max(foot, by + bh + figH + 10);
      }
      TG.karte(c, bx, by, bw, bh, { r: 22, fill: "#FFFFFF" });
      c.fillStyle = "#FFFFFF"; c.strokeStyle = TG.INK; c.lineWidth = 4;
      var tx = V.hoch ? paX - 30 : bx + bw - 40;
      c.beginPath(); c.moveTo(tx - 16, by + bh - 2); c.lineTo(tx + 14, by + bh + 22); c.lineTo(tx + 6, by + bh - 2); c.fill(); c.stroke();
      c.fillRect(tx - 14, by + bh - 6, 18, 6);
      TG.wrap(c, blase, bx + 18, by + 13, bw - 36, bsize, TG.INK, "left");
      // hearts
      var nh = cfg.runden.length;
      for (var h = 0; h < nh; h++) {
        c.save(); c.globalAlpha = h < herzen ? 1 : 0.35;
        TG.ding(c, "herz", P.x + P.w - 30 - (nh - 1 - h) * 36, top + (V.hoch ? bh + 26 : 20), 32);
        c.restore();
      }
      // the answers
      var y = oy;
      o.forEach(function (q, i) {
        var an = i === sel && phase === "frage", weg = zu[i];
        if (an) { c.save(); c.globalAlpha = 0.55 + Math.sin(now * 6) * 0.25; TG.rr(c, ox - 6, y - 6, ow + 12, hs[i] + 12, 20); c.fillStyle = "#FFE14A"; c.fill(); c.restore(); }
        TG.karte(c, ox, y, ow, hs[i], { r: 16, fill: weg ? "#E9DFD2" : (an ? "#FFF0C2" : "#FFFFFF"), lw: an ? 5 : 3 });
        c.save(); if (weg) c.globalAlpha = 0.45;
        TG.ding(c, "herz", ox + 30, y + hs[i] / 2, 30);
        TG.wrap(c, q.t, ox + 56, y + 11, ow - 70, size, TG.INK, "left");
        c.restore();
        (function (idx, yy, hh) { TG.zone(ox, yy, ow, hh, function () { if (phase === "frage" && !zu[idx]) { sel = idx; waehle(idx); } }); })(i, y, hs[i]);
        y += hs[i] + 10;
      });
      if (phase === "einsicht") TG.weiter(c, "Weiter", null, now);
      oben = TG.sagBox(c, hinweis, { wer: info.wer, mood: shMood === "denkt" ? "denkt" : "froh", titel: titelVon(info, "Zuhören") });
      geschafftDraw(c, s, now);
    };
    return s;
  };

  /* =================================================================
     Charming Churro: rhythmus
     cfg: { intro, bpm, muster, ende }   muster: one sign per half beat:
     L D U R = arrow keys, P = space bar (a pose), . = rest
     ================================================================= */
  var SPUREN = ["L", "D", "U", "R"];
  var TASTE = { L: "l", D: "d", U: "u", R: "r", P: "s" };
  var HOEHE = { L: 392, D: 440, U: 523, R: 587, P: 784 };
  function pfeil(c, dir, x, y, s, fill) {
    var rot = { L: Math.PI, D: Math.PI / 2, U: -Math.PI / 2, R: 0 }[dir];
    c.save(); c.translate(x, y); c.rotate(rot); c.scale(s / 60, s / 60);
    c.beginPath(); c.moveTo(26, 0); c.lineTo(2, -24); c.lineTo(2, -11); c.lineTo(-24, -11); c.lineTo(-24, 11); c.lineTo(2, 11); c.lineTo(2, 24); c.closePath();
    c.fillStyle = fill; c.fill(); c.lineWidth = 5; c.strokeStyle = TG.INK; c.lineJoin = "round"; c.stroke();
    c.restore();
  }
  var FARBE = { L: "#E8508F", D: "#4E89C9", U: "#8FC24B", R: "#F2B632" };
  TG.F.rhythmus = function (cfg, info) {
    var s = { name: "rhythmus", info0: info, tasten: { pfeile: "alle", leer: "Pose!" } };
    var bpm = cfg.bpm || 96, halb = 60 / bpm / 2, vorlauf = 4 * 60 / bpm, flug = 1.7;
    var noten = [];
    function neu() {
      noten = [];
      String(cfg.muster).split("").forEach(function (ch, i) { if (ch !== "." && ch !== " ") noten.push({ k: ch, t: i * halb, hit: false, weg: false }); });
    }
    neu();
    var st = -vorlauf, phase = "spiel", hinweis = cfg.intro, oben = 140, treffer = 0, serie = 0, ruf = null, pose = "spiel/cc/churro-schritt-a.webp", poseT = 0, letzterSchlag = -99, ende = noten.length ? noten[noten.length - 1].t + 1.2 : 2;
    s.info = function () { return { phase: phase, treffer: treffer, von: noten.length, fertig: !!s.geschafft }; };
    function lay() {
      var P = V.P, top = oben + 12, bottom = P.y + P.h - 14;
      var seite = V.hoch ? 170 : Math.min(300, P.w * 0.32);
      var lw = Math.min(440, P.w - seite - 30);
      var lx = P.x + seite + (P.w - seite - lw) / 2;
      if (V.hoch) lx = P.x + P.w - lw - 12;
      var hitY = bottom - 64;
      return { lx: lx, lw: lw, top: top, hitY: hitY, bottom: bottom, seite: seite, sp: lw / 4 };
    }
    function treffen(k) {
      var best = null, bd = 1e9;
      noten.forEach(function (n) { if (n.hit || n.weg || n.k !== k) return; var d = Math.abs(n.t - st); if (d < bd) { bd = d; best = n; } });
      if (best && bd <= 0.18) {
        best.hit = true; treffer++; serie++;
        ruf = { t: 0, text: bd <= 0.08 ? "Perfekt!" : "Gut!", k: k };
        TG.ton("note", HOEHE[k]);
        if (k === "P") { pose = "spiel/cc/churro-knicks.webp"; poseT = 0.7; }
        else if (serie >= 6 && serie % 6 === 0) { pose = "spiel/cc/churro-wirbel.webp"; poseT = 0.6; }
        else if (serie % 4 === 0) { pose = "spiel/cc/churro-sprung.webp"; poseT = 0.35; }
      }
    }
    s.key = function (k, down, wieder) {
      if (geschafftKey(s, k, down)) return;
      if (!down || wieder) return;
      if (phase === "nochmal") { if (k === "s") { neu(); st = -vorlauf; treffer = 0; serie = 0; phase = "spiel"; hinweis = "Noch einmal von vorn. Fünf, sechs, sieben, acht …"; } return; }
      if (phase !== "spiel") return;
      var map = { l: "L", d: "D", u: "U", r: "R", s: "P" };
      if (map[k]) treffen(map[k]);
    };
    s.update = function (dt) {
      geschafftUpdate(s, dt);
      if (ruf) { ruf.t += dt; if (ruf.t > 0.6) ruf = null; }
      if (poseT > 0) { poseT -= dt; if (poseT <= 0) pose = null; }
      if (phase !== "spiel") return;
      st += dt;
      var schlag = Math.floor(st / (halb * 2));
      if (schlag !== letzterSchlag) { letzterSchlag = schlag; if (st > -vorlauf + 0.01) TG.ton("beat"); }
      noten.forEach(function (n) {
        if (!n.hit && !n.weg && st - n.t > 0.18) { n.weg = true; serie = 0; ruf = { t: 0, text: "Hoppla!", k: n.k }; pose = "spiel/cc/churro-stolpern.webp"; poseT = 0.45; }
      });
      if (st > ende) {
        var q = noten.length ? treffer / noten.length : 1;
        if (q >= 0.6) { phase = "fertig"; geschafftStart(s, cfg.ende); }
        else { phase = "nochmal"; hinweis = "Fast, Darling! Du hast " + treffer + " von " + noten.length + " getroffen. Drück die Leertaste, dann tanzen wir es noch einmal."; }
      }
    };
    s.auto = function () {
      geschafftAuto(s);
      if (phase === "nochmal") { TG.drueck("s"); return; }
      noten.forEach(function (n) { if (!n.hit && !n.weg && Math.abs(n.t - st) < 0.05) TG.drueck(TASTE[n.k]); });
    };
    s.draw = function (c, now) {
      TG.raum(c, info.raum, info.licht);
      TG.schleier(c, 0.3);
      var L = lay(), P = V.P;
      // Churro dances on the beat
      var takt = Math.floor((st + 100) / (halb * 2)) % 2;
      var bild = pose || (takt ? "spiel/cc/churro-schritt-b.webp" : "spiel/cc/churro-schritt-a.webp");
      var chH = V.hoch ? Math.min(220, L.seite * 1.3) : Math.min(300, (L.bottom - L.top) * 0.8);
      var chX = V.hoch ? P.x + L.seite * 0.52 : P.x + L.seite * 0.5;
      TG.pose(c, bild, chX, L.bottom - (V.hoch ? 40 : 10), chH);
      // the lanes
      c.save(); c.globalAlpha = 0.55; c.fillStyle = "#1E0E14"; TG.rr(c, L.lx - 8, L.top, L.lw + 16, L.bottom - L.top, 20); c.fill(); c.restore();
      SPUREN.forEach(function (k, i) {
        var x = L.lx + L.sp * (i + 0.5);
        c.strokeStyle = "rgba(255,246,225,0.18)"; c.lineWidth = 2; c.beginPath(); c.moveTo(x, L.top + 10); c.lineTo(x, L.bottom - 10); c.stroke();
        var gedrueckt = TG.unten[TASTE[k]];
        pfeil(c, k, x, L.hitY, Math.min(66, L.sp * 0.8) * (gedrueckt ? 0.9 : 1), gedrueckt ? FARBE[k] : "rgba(255,246,225,0.25)");
        TG.zone(L.lx + L.sp * i, L.top, L.sp, L.bottom - L.top, function () { TG.drueck(TASTE[k]); });
      });
      // the notes
      var weg = (L.hitY - L.top - 30) / flug;
      noten.forEach(function (n) {
        if (n.hit) return;
        var dtn = n.t - st; if (dtn > flug || dtn < -0.3) return;
        var y = L.hitY - dtn * weg;
        c.save(); if (n.weg) c.globalAlpha = 0.3;
        if (n.k === "P") {
          TG.karte(c, L.lx + 6, y - 20, L.lw - 12, 40, { r: 20, fill: TG.GOLD, lw: 4, schatten: false });
          TG.txt(c, "★ Leertaste: Pose! ★", L.lx + L.lw / 2, y - 12, 20, TG.INK, "center", true);
        } else {
          var i2 = SPUREN.indexOf(n.k);
          pfeil(c, n.k, L.lx + L.sp * (i2 + 0.5), y, Math.min(62, L.sp * 0.76), FARBE[n.k]);
        }
        c.restore();
      });
      // count-in and calls
      if (st < 0 && phase === "spiel") {
        var zahl = ["5", "6", "7", "8"][Math.min(3, Math.floor((st + vorlauf) / (halb * 2)))];
        TG.titel(c, zahl, L.lx + L.lw / 2, (L.top + L.hitY) / 2 - 50, 90, "#FFFFFF");
      }
      if (ruf) {
        c.save(); c.globalAlpha = 1 - ruf.t / 0.6;
        TG.titel(c, ruf.text, L.lx + L.lw / 2, L.hitY - 130 - ruf.t * 40, 40, ruf.text === "Hoppla!" ? "#FFB4A8" : "#FFE14A");
        c.restore();
      }
      TG.txt(c, "♪ " + treffer + " / " + noten.length, L.lx + L.lw - 10, L.top + 12, 22, "#FFF6E1", "right", true);
      if (phase === "nochmal") TG.weiter(c, "Nochmal tanzen", null, now);
      oben = TG.sagBox(c, hinweis, { wer: info.wer, mood: phase === "nochmal" ? "denkt" : "lacht", titel: titelVon(info, "Im Takt") });
      geschafftDraw(c, s, now);
    };
    return s;
  };
})();
