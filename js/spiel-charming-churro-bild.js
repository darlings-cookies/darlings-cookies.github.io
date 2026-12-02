/* =====================================================================
   DARLINGS – «The Charming Churro – Born to Perform»: the picture

   Every frame: the stage, the audience, her partner, her dance, the note
   highway and the scores. Uses window.ChurroSpiel (the game) and
   window.ChurroTanz (her moves, the others, the stages).
   ===================================================================== */
(function () {
  "use strict";
  var C = window.ChurroSpiel, T = window.ChurroTanz, M = window.ChurroMusik, ctx = C.ctx, LANES = C.LANES;
  var PI = Math.PI, ALL5 = ["gs", "bb", "dv", "noir", "sh"], menuFx = new T.Effekte();

  function roundRect(x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y); ctx.lineTo(x + w - r, y); ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r); ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h); ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r); ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }
  function text(str, x, y, size, colour, display, align, edge) {
    ctx.font = (display ? "400 " : "700 ") + size + "px " + (display ? "'Bagel Fat One', sans-serif" : "Andika, Verdana, sans-serif");
    ctx.textAlign = align || "center"; ctx.textBaseline = "middle";
    if (edge) { ctx.lineJoin = "round"; ctx.strokeStyle = edge; ctx.lineWidth = Math.max(3, size * 0.22); ctx.strokeText(str, x, y); }
    ctx.fillStyle = colour; ctx.fillText(str, x, y);
  }
  function wrap(str, x, y, maxWidth, lineHeight, size, colour) {
    ctx.font = "700 " + size + "px Andika, Verdana, sans-serif";
    ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillStyle = colour;
    var words = str.split(" "), line = "", lines = [], i;
    for (i = 0; i < words.length; i++) {
      var test = line ? line + " " + words[i] : words[i];
      if (ctx.measureText(test).width > maxWidth && line) { lines.push(line); line = words[i]; } else line = test;
    }
    if (line) lines.push(line);
    y -= (lines.length - 1) * lineHeight / 2;
    lines.forEach(function (l, n) { ctx.fillText(l, x, y + n * lineHeight); });
  }
  function starPath(x, y, r, squash) {
    ctx.beginPath();
    for (var i = 0; i < 10; i++) { var a = -PI / 2 + i * PI / 5, rr = i % 2 ? r * 0.48 : r; ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr * (squash || 1)); }
    ctx.closePath();
  }
  function heart(x, y, r) {
    ctx.beginPath(); ctx.moveTo(x, y + r);
    ctx.bezierCurveTo(x - r * 1.7, y - r * 0.1, x - r * 0.8, y - r * 1.3, x, y - r * 0.45);
    ctx.bezierCurveTo(x + r * 0.8, y - r * 1.3, x + r * 1.7, y - r * 0.1, x, y + r);
  }

  /* ----- who is where ----- */
  function scene(run) {
    var l = run && run.cfg.level, partner = run ? run.partner : null, fans;
    if (partner === "alle") fans = ALL5.slice();
    else if (l) fans = (l.publikum || []).filter(function (w) { return w !== partner; });
    else if (run && run.cfg.modus === "show") fans = [];
    else fans = ["sh", "gs", "bb", "dv", "noir"];
    return { partner: partner === "alle" ? null : partner, alle: partner === "alle", fans: fans };
  }
  function figurExtra(run, who, now, beatPos) {
    var bar = run ? run.built.bars[M.barAt(run.built, run.shownT || 0)] : null;
    return { spot: !!run && run.shownT < run.spotUntil, sad: !!run && now - run.missAt < 700 && (who === "gs" || who === "sh"),
      shy: who === "sh" && (!run || run.duoRun < 4), still: !!bar && bar.brk, tango: !!bar && bar.feel === "tango",
      stolper: who === "sh" && run && now - run.stolper < 600 ? run.stolper : 0 };
  }
  function callBar(run) {
    var bar = run.built.bars[M.barAt(run.built, run.shownT || 0)];
    return bar && !bar.count && ((bar.mark.indexOf("r") !== -1 && bar.idx % 2 === 0) || (bar.mark.indexOf("e") !== -1 && bar.idx % 4 < 2));
  }

  function drawPeople(G, run, now, beat) {
    var sc = scene(run), mood = run ? run.mood : 0.6, i;
    // the hall (or, in the finale, everybody on stage)
    var slots = G.upright ? (sc.alle ? [{ x: 360, y: 300, h: 74 }, { x: 386, y: 300, h: 74 }, { x: 412, y: 300, h: 74 }, { x: 438, y: 300, h: 74 }, { x: 462, y: 300, h: 74 }] : sc.partner ? [] : G.fans.slice(0, 1))
      : [G.fans[2], G.fans[1], G.fans[3], G.fans[0], G.fans[4]];
    sc.fans.slice(0, slots.length).forEach(function (who, n) {
      var f = slots[n], h = f.h * (sc.alle && !G.upright ? 1.18 : 1);
      var o = T.figurStil(who, beat, now, run ? run.pm[who] : null, mood, figurExtra(run, who, now, beat));
      if (!run && who === "gs") o.frame = 0;
      if (run && run.pm[who] && now - run.pm[who].at < run.pm[who].dur && callBar(run) && !o.bubble) o.bubble = "♪";
      T.zeichneFigur(ctx, who, f.x, f.y, h, o);
    });
    if (run && run.cfg.modus !== "show" && run.mood > 0.95 && run.combo >= 20 && Math.floor(now / 400) !== run.ovTick) {
      run.ovTick = Math.floor(now / 400);
      var f0 = slots[Math.floor(Math.random() * Math.max(1, slots.length))]; if (f0) run.fx.emit("konfetti", f0.x, f0.y - f0.h, 3, 0.7);
    }
    // her partner on stage
    if (run && sc.partner) {
      var P = G.partner, o2 = T.figurStil(sc.partner, beat, now, run.pm[sc.partner], mood, figurExtra(run, sc.partner, now, beat));
      if (callBar(run) && run.pm[sc.partner] && now - run.pm[sc.partner].at < run.pm[sc.partner].dur && !o2.bubble) o2.bubble = "♪";
      T.zeichneFigur(ctx, sc.partner, P.x, P.y, P.h * (sc.partner === "sh" ? 0.62 : 1), o2);
    } else if (run && run.spiegel) {
      // her mirror image dances the echo first
      var mi = run.mirror, P2 = G.upright ? G.partner : { x: G.partner.x - 4, y: G.partner.y, h: G.churro.h * 0.8 };
      var f2 = mi && now - mi.at < mi.dur ? T.zugForm(mi.id, (now - mi.at) / mi.dur) : T.ruheForm(beat, false);
      f2.alpha = 0.6;
      T.zeichneChurro(ctx, P2.x, P2.y, G.upright ? P2.h : P2.h, f2, true);
    }
    for (i = 0; i < 0; i++) {}
  }
  function marksOf(run) {
    if (run.marksCache !== undefined) return run.marksCache;
    var s = "";
    run.built.bars.forEach(function (b) { if (b.mark) s += b.mark; });
    return (run.marksCache = s);
  }

  function churroForm(run, now, beat, t) {
    if (!run) return T.ruheForm(beat, false);
    if (C.phase() === "show") {
      var ch = run.cfg.choreo, b0 = run.built.bars[0].beats, bi = Math.floor(beat) - b0;
      if (bi >= 0 && ch) { var id = ch.moves[bi % ch.len]; if (id && id !== "pause") return T.zugForm(id, beat - Math.floor(beat)); }
      return T.ruheForm(beat, true);
    }
    if (t < run.spotUntil) {                         // her Spotlight routine, one move every two beats
      var n = Math.floor(beat / 2), list = run.tanz.routine;
      return T.zugForm(list[((n % list.length) + list.length) % list.length], beat / 2 - n);
    }
    var mv = run.move, since = now - run.missAt;
    if (since < 420 && C.phase() === "play") return T.zugForm("stolpern", since / 420);   // a missed step: she stumbles, then improvises
    if (mv && now - mv.at < mv.dur) return T.zugForm(mv.id, (now - mv.at) / mv.dur);
    if (C.phase() === "done") {
      var c = run.counts, all = c[0] + c[1] + c[2] + c[3], acc = all ? (c[0] + c[1] + c[2]) / all : 1;
      return T.zugForm(acc >= 0.85 ? "jubel" : acc >= 0.6 ? "kuss" : "puh", 0.6);
    }
    return T.ruheForm(beat, run.combo >= 20);
  }

  /* ----- the highway ----- */
  var DEPTH = 3.4, G;
  function yOf(u) { return G.top + (G.hit - G.top) * (Math.pow(DEPTH, u) - 1) / (DEPTH - 1); }
  function half(y) { return G.wTop + (G.wHit - G.wTop) * (y - G.top) / (G.hit - G.top); }
  function xOf(lane, y) { return G.cx + ((lane + 0.5) / 2 - 1) * half(y); }
  function symbol(kind, x, y, r) {
    ctx.beginPath();
    if (kind === "circle") ctx.arc(x, y, r, 0, PI * 2);
    else if (kind === "diamond") { ctx.moveTo(x, y - r * 1.15); ctx.lineTo(x + r * 1.15, y); ctx.lineTo(x, y + r * 1.15); ctx.lineTo(x - r * 1.15, y); ctx.closePath(); }
    else if (kind === "triangle") { ctx.moveTo(x, y - r * 1.15); ctx.lineTo(x + r * 1.1, y + r * 0.85); ctx.lineTo(x - r * 1.1, y + r * 0.85); ctx.closePath(); }
    else ctx.rect(x - r * 0.9, y - r * 0.9, r * 1.8, r * 1.8);
  }
  function laneX(n, u, y) {                        // Biscoff notes start in the wrong lane and wobble over
    if (!n.wrong) return xOf(n.lane, y);
    var k = u < 0.3 ? 0 : u > 0.55 ? 1 : (u - 0.3) / 0.25;
    return xOf(n.from + (n.lane - n.from) * (k * k * (3 - 2 * k)), y) + (k > 0 && k < 1 ? Math.sin(k * 18) * half(y) * 0.05 : 0);
  }
  function noteAlpha(run, n, u) {
    if (n.demo) return 0.5;
    var d = run.diff, a = 1;
    if (n.hidden) a = u < 0.45 ? 1 : u < 0.62 ? 1 - (u - 0.45) / 0.17 : 0;
    if (n.mem) a = Math.min(a, d === 0 ? 0.55 : d === 1 ? (u < 0.55 ? 0.55 : 0.25) : (u < 0.4 ? 0.45 : 0));
    if (d === 0 && (n.hidden || n.mem)) a = Math.max(a, 0.3);
    return a;
  }
  function drawNote(run, n, u, y, now) {
    var L = LANES[n.lane], x = laneX(n, u, y), r = half(y) / 4 * 0.74, a = noteAlpha(run, n, u);
    if (a <= 0.01) return;
    ctx.globalAlpha = a;
    if (n.free) {                                   // a freestyle note: a rainbow across every lane
      var x0 = xOf(0, y) - r, x1 = xOf(run.lanes - 1, y) + r, g = ctx.createLinearGradient(x0, 0, x1, 0);
      ["#F58BB4", "#FFE14A", "#9BDC3A", "#45D6DC", "#B26BE0"].forEach(function (c, i) { g.addColorStop(i / 4, c); });
      ctx.fillStyle = "#3A1D12"; roundRect(x0 - 3, y - r * 0.62, x1 - x0 + 6, r * 1.3, r * 0.6); ctx.fill();
      ctx.fillStyle = g; roundRect(x0, y - r * 0.5, x1 - x0, r, r * 0.5); ctx.fill();
      ctx.globalAlpha = 1; return;
    }
    var fill = n.demo ? "#B26BE0" : L.hex;
    if (n.star) {
      ctx.fillStyle = "#3A1D12"; starPath(x, y, r * 1.5, 0.78); ctx.fill();
      ctx.fillStyle = "#FFE14A"; starPath(x, y, r * 1.3, 0.78); ctx.fill();
      ctx.fillStyle = fill; ctx.beginPath(); ctx.ellipse(x, y, r * 0.56, r * 0.44, 0, 0, PI * 2); ctx.fill();
      ctx.strokeStyle = "#3A1D12"; ctx.lineWidth = 1.5; ctx.stroke();
      ctx.fillStyle = "#FFFFFF"; symbol(L.sym, x, y, r * 0.22); ctx.fill();
    } else {
      ctx.fillStyle = "#3A1D12"; ctx.beginPath(); ctx.ellipse(x, y + r * 0.12, r * 1.08, r * 0.78, 0, 0, PI * 2); ctx.fill();
      ctx.fillStyle = fill; ctx.beginPath(); ctx.ellipse(x, y, r * 0.96, r * 0.66, 0, 0, PI * 2); ctx.fill();
      ctx.fillStyle = "rgba(255,255,255,0.3)"; ctx.beginPath(); ctx.ellipse(x - r * 0.3, y - r * 0.28, r * 0.42, r * 0.16, -0.3, 0, PI * 2); ctx.fill();
      ctx.fillStyle = "#FFFFFF"; ctx.strokeStyle = "#3A1D12"; ctx.lineWidth = Math.max(1, r * 0.08);
      ctx.save(); ctx.translate(x, y); ctx.scale(1, 0.7); symbol(L.sym, 0, 0, r * 0.36); ctx.restore(); ctx.fill(); ctx.stroke();
    }
    if (n.gold) { ctx.strokeStyle = "#FFE14A"; ctx.lineWidth = Math.max(2, r * 0.22); ctx.beginPath(); ctx.ellipse(x, y, r * 1.22, r * 0.9, 0, 0, PI * 2); ctx.stroke(); }
    if (n.duo) { ctx.fillStyle = "#E5262B"; ctx.strokeStyle = "#3A1D12"; ctx.lineWidth = 1.2; heart(x + r * 0.95, y - r * 0.75, r * 0.32); ctx.fill(); ctx.stroke(); }
    if (n.solo !== undefined && Math.floor(now / 140 + n.t * 5) % 2) { ctx.fillStyle = "#FFFFFF"; starPath(x - r * 1.05, y - r * 0.7, r * 0.26, 1); ctx.fill(); }
    if (n.wrong && u > 0.25 && u < 0.6) text("?", x + r * 1.1, y - r * 0.9, Math.max(10, r * 0.8), "#FFE14A", true, "center", "#3A1D12");
    ctx.globalAlpha = 1;
  }

  function drawHighway(run, now, t) {
    var lane, i, n, y, approach = C.DIFFS[run.diff].approach, lanes = run.lanes;
    var bottom = G.H, top = G.top, hit = G.hit, built = run.built, duett = run.cfg.modus === "duett";
    ctx.fillStyle = "#3A1D12";
    ctx.beginPath(); ctx.moveTo(G.cx - half(top) - 5, top - 4); ctx.lineTo(G.cx + half(top) + 5, top - 4);
    ctx.lineTo(G.cx + half(bottom) + 7, bottom); ctx.lineTo(G.cx - half(bottom) - 7, bottom); ctx.closePath(); ctx.fill();
    var g = ctx.createLinearGradient(0, top, 0, bottom);
    g.addColorStop(0, "#1C0D1E"); g.addColorStop(1, "#3B1C3A");
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.moveTo(G.cx - half(top), top); ctx.lineTo(G.cx + half(top), top);
    ctx.lineTo(G.cx + half(bottom), bottom); ctx.lineTo(G.cx - half(bottom), bottom); ctx.closePath(); ctx.fill();
    for (lane = 0; lane < 4; lane++) {
      var x0t = G.cx + (lane / 2 - 1) * half(top), x1t = G.cx + ((lane + 1) / 2 - 1) * half(top);
      var x0b = G.cx + (lane / 2 - 1) * half(bottom), x1b = G.cx + ((lane + 1) / 2 - 1) * half(bottom);
      ctx.beginPath(); ctx.moveTo(x0t, top); ctx.lineTo(x1t, top); ctx.lineTo(x1b, bottom); ctx.lineTo(x0b, bottom); ctx.closePath();
      if (lane >= lanes) { ctx.fillStyle = "rgba(0,0,0,0.45)"; ctx.fill(); }
      else {
        if (duett) { ctx.fillStyle = lane < 2 ? "rgba(47,111,222,0.12)" : "rgba(229,59,46,0.12)"; ctx.fill(); }
        if (C.down[lane] || now - run.flash[lane] < 120) { ctx.fillStyle = LANES[lane].hex; ctx.globalAlpha = 0.22; ctx.fill(); ctx.globalAlpha = 1; }
        else if (now - run.pflash[lane] < 160) { ctx.fillStyle = "#B26BE0"; ctx.globalAlpha = 0.25; ctx.fill(); ctx.globalAlpha = 1; }
      }
      if (lane) { ctx.strokeStyle = duett && lane === 2 ? "rgba(255,246,225,0.6)" : "rgba(255,246,225,0.22)"; ctx.lineWidth = duett && lane === 2 ? 3 : 1.5; ctx.beginPath(); ctx.moveTo(x0t, top); ctx.lineTo(x0b, bottom); ctx.stroke(); }
    }
    // beat lines run down with the music (a waltz has a strong line every three beats)
    var bi0 = M.barAt(built, Math.max(0, t)), shown = 0;
    for (var b = Math.max(0, bi0 - 1); b < built.bars.length && shown < 16; b++) {
      var bar = built.bars[b];
      for (var k = 0; k < bar.beats; k++) {
        var bt = bar.t0 + k * bar.spb, u = 1 - (bt - t) / approach;
        if (u < 0 || u > 1.05) continue;
        y = yOf(u); shown++;
        ctx.strokeStyle = k === 0 ? "rgba(255,246,225,0.3)" : "rgba(255,246,225,0.1)"; ctx.lineWidth = k === 0 ? 2 : 1;
        ctx.beginPath(); ctx.moveTo(G.cx - half(y), y); ctx.lineTo(G.cx + half(y), y); ctx.stroke();
      }
    }
    // the hit line and its targets
    ctx.strokeStyle = "#FFF6E1"; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(G.cx - half(hit), hit); ctx.lineTo(G.cx + half(hit), hit); ctx.stroke();
    var r = half(hit) / 4 * 0.8;
    for (lane = 0; lane < lanes; lane++) {
      var x = xOf(lane, hit), on = C.down[lane] || now - run.flash[lane] < 120;
      ctx.fillStyle = on ? LANES[lane].hex : "rgba(20,8,10,0.55)";
      ctx.beginPath(); ctx.ellipse(x, hit, r, r * 0.7, 0, 0, PI * 2); ctx.fill();
      ctx.strokeStyle = "#3A1D12"; ctx.lineWidth = 6; ctx.stroke();
      ctx.strokeStyle = LANES[lane].hex; ctx.lineWidth = 3.5; ctx.stroke();
      ctx.fillStyle = on ? "#FFFFFF" : LANES[lane].hex; ctx.globalAlpha = on ? 1 : 0.55;
      ctx.save(); ctx.translate(x, hit); ctx.scale(1, 0.7); symbol(LANES[lane].sym, 0, 0, r * 0.3); ctx.restore(); ctx.fill(); ctx.globalAlpha = 1;
      if (G.mode === "reihe" && !G.upright) continue;
      var ky = hit + (bottom - hit) * 0.62, kx = xOf(lane, ky), ks = G.upright ? 30 : 26;
      ctx.fillStyle = "#3A1D12"; roundRect(kx - ks / 2 - 2, ky - ks / 2 - 1, ks + 4, ks + 6, 7); ctx.fill();
      ctx.fillStyle = duett ? (lane < 2 ? "#D6E4FB" : "#FBDAD6") : "#FFF6E1"; roundRect(kx - ks / 2, ky - ks / 2, ks, ks, 6); ctx.fill();
      text(LANES[lane].key, kx, ky + 1, ks * 0.62, "#3A1D12", true);
    }
    // the notes, far ones first
    for (i = run.notes.length - 1; i >= run.first; i--) {
      n = run.notes[i];
      if (n.t - t > approach) continue;
      var uh = 1 - (n.t - t) / approach;
      if (n.end) {
        var from = n.state === 3 ? t : n.state === 1 || n.state === 4 ? Math.max(n.t, n.heldTo || t) : n.t;
        var ua = Math.min(1.25, 1 - (from - t) / approach), ub = Math.max(0, 1 - (n.end - t) / approach);
        if (ua > ub && !(n.state === 1 && !n.cut)) {
          ctx.globalAlpha = noteAlpha(run, n, ub) * (n.state === 3 ? 0.95 : n.state === 0 || n.state === 4 ? 0.7 : 0.25);
          if (ctx.globalAlpha > 0.01) {
            ctx.beginPath();
            var kk, yy, steps = 8;
            for (kk = 0; kk <= steps; kk++) { yy = yOf(ub + (ua - ub) * kk / steps); ctx.lineTo(xOf(n.lane, yy) - half(yy) / 4 * 0.3, yy); }
            for (kk = steps; kk >= 0; kk--) { yy = yOf(ub + (ua - ub) * kk / steps); ctx.lineTo(xOf(n.lane, yy) + half(yy) / 4 * 0.3, yy); }
            ctx.closePath();
            ctx.fillStyle = n.demo ? "#B26BE0" : LANES[n.lane].hex; ctx.fill();
            ctx.strokeStyle = "#3A1D12"; ctx.lineWidth = 2; ctx.stroke();
          }
          ctx.globalAlpha = 1;
        }
      }
      if (n.state === 0 && uh < 1.3) drawNote(run, n, uh, yOf(uh), now);
      else if (n.state === 2 && uh < 1.3) { ctx.globalAlpha = 0.3; drawNote(run, n, uh, yOf(uh), now); ctx.globalAlpha = 1; }
      else if (n.state === 4 && uh < 1.15) drawNote(run, n, uh, yOf(uh), now);
      else if (n.state === 3) drawNote(run, n, 1, hit, now);
    }
    run.rings = run.rings.filter(function (q) { return now - q.at < 280; });
    run.rings.forEach(function (q) {
      var k2 = (now - q.at) / 280, x2 = xOf(q.lane, hit);
      ctx.strokeStyle = q.big ? "#FFE14A" : "#FFFFFF"; ctx.globalAlpha = 1 - k2; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.ellipse(x2, hit, r * (1 + k2 * 0.9), r * 0.7 * (1 + k2 * 0.9), 0, 0, PI * 2); ctx.stroke(); ctx.globalAlpha = 1;
    });
    if (run.say && now - run.sayAt < 520) {
      var a = (now - run.sayAt) / 520, size = (G.upright ? 30 : 26) * (1 + 0.25 * Math.max(0, 1 - a * 5));
      var sx = duett ? xOf(run.say.lane < 2 ? 0.5 : 2.5, hit) : G.cx;
      ctx.globalAlpha = 1 - a * a;
      text(run.say.text, sx, hit - (G.upright ? 150 : 128) - a * 14, size, run.say.colour, true, "center", "#3A1D12");
      ctx.globalAlpha = 1;
    }
  }

  function bar(x, y, w, h, amount, fill) {
    ctx.fillStyle = "#3A1D12"; roundRect(x - 3, y - 3, w + 6, h + 6, h / 2 + 3); ctx.fill();
    ctx.fillStyle = "rgba(255,246,225,0.2)"; roundRect(x, y, w, h, h / 2); ctx.fill();
    if (amount > 0.02) { ctx.fillStyle = fill; roundRect(x, y, Math.max(h, w * Math.min(1, amount)), h, h / 2); ctx.fill(); }
  }
  function moodWord(m) { for (var i = 0; i < C.MOOD_WORDS.length; i++) if (m < C.MOOD_WORDS[i][0]) return C.MOOD_WORDS[i][1]; return ""; }

  /* the line that tells what is special right now */
  function banner(run, t, built) {
    if (t < built.bars[0].beats * built.bars[0].spb) {
      var keys = run.cfg.modus === "duett" ? "Spieler 1: Tasten 1 2 · Spieler 2: Tasten 3 4" : "Tasten: " + LANES.slice(0, run.lanes).map(function (l) { return l.key; }).join(" ");
      var lvl = run.cfg.level;
      return (run.cfg.song.probe ? "Gleich geht's los. " : "Bühne frei in " + Math.max(1, built.bars[0].beats - Math.floor(Math.max(0, t) / built.bars[0].spb)) + " … ") + keys + (lvl && lvl.neu && run.cfg.modus === "karriere" ? "" : "");
    }
    var bi = M.barAt(built, t), b = built.bars[bi];
    if (!b || b.count) return "";
    var mk = b.mark, who = "";
    if (b.brk) return b.say || "Stopp! Jetzt nichts drücken …";
    if (mk.indexOf("e") !== -1) return b.idx % 4 < 2 ? "Schau genau hin …" : "Jetzt du! Aus dem Gedächtnis.";
    if (mk.indexOf("r") !== -1) {
      var l = run.cfg.level, r = l && l.rufer === "reihum" ? ALL5[Math.floor(bi / 2) % 5] : (l && l.rufer) || run.partner;
      who = r && C.LEUTE[r] ? C.LEUTE[r].name : "Dein Partner";
      return b.idx % 2 === 0 ? who + " ruft …" : "Deine Antwort!";
    }
    if (b.say && b.idx < 2) return b.say;
    if (mk.indexOf("o") !== -1) return "SOLO! Alle Solo-Noten treffen!";
    if (mk.indexOf("u") !== -1 && b.idx < 4) return "Licht aus! Merk dir die Noten.";
    if (mk.indexOf("f") !== -1 && b.idx < 4) return "Freestyle: irgendeine Taste, im Takt!";
    if (mk.indexOf("w") !== -1 && b.idx < 2) return "Achtung, Biscoff-Dreher!";
    if (mk.indexOf("p") !== -1 && b.idx < 2) return "Herz-Noten: zusammen tanzen!";
    if (mk.indexOf("g") !== -1 && b.idx < 2) return "Goldene Noten: ganz genau treffen!";
    if (b.part > 0 && b.idx < 2 && built.bars[bi - b.idx - 1] && built.bars[bi - b.idx - 1].part !== b.part) return "Und weiter: «" + b.title + "»";
    return "";
  }

  function drawHud(run, now, t, spot) {
    var W = G.W, built = run.built, m = C.multiplier ? 1 : 1;
    var score = Math.round(run.score).toLocaleString("de-CH"), mul = (run.combo >= 30 ? 4 : run.combo >= 20 ? 3 : run.combo >= 10 ? 2 : 1) * (spot ? 2 : 1);
    var ready2 = run.spot >= 1 && !spot, end = run.endAt || built.duration, done = Math.max(0, Math.min(1, t / end));
    var clap = ctx.createLinearGradient(0, 0, W, 0); clap.addColorStop(0, "#F28A1E"); clap.addColorStop(1, "#FFE14A");
    var ghost = null;
    if (run.ghost) { var gi = M.barAt(built, t) - 1, gv = gi >= 0 ? run.ghost[Math.min(gi, run.ghost.length - 1)] || 0 : 0; ghost = Math.round(run.score - gv); }
    if (G.upright) {
      text(score, 34, 30, 26, "#FFF6E1", true, "left", "#3A1D12");
      text("Combo " + run.combo, 34, 58, 15, "#FBE79A", false, "left", "#3A1D12");
      ctx.fillStyle = "#3A1D12"; ctx.beginPath(); ctx.arc(196, 34, 23, 0, PI * 2); ctx.fill();
      ctx.fillStyle = spot ? "#FFE14A" : mul > 1 ? "#F58BB4" : "#FFF6E1"; ctx.beginPath(); ctx.arc(196, 34, 19, 0, PI * 2); ctx.fill();
      text("×" + mul, 196, 35, 19, "#3A1D12", true);
      text(moodWord(run.mood), 252, 18, 12, "#FFF6E1", false, "left", "#3A1D12");
      bar(330, 13, 116, 12, run.mood, clap);
      text("★", 258, 46, 16, "#FFE14A", false, "center", "#3A1D12");
      bar(274, 40, 172, 12, spot ? (run.spotUntil - t) / C.SPOT_SECONDS : run.spot, ready2 && Math.floor(now / 250) % 2 ? "#FFFFFF" : "#FFE14A");
      ctx.fillStyle = "rgba(255,246,225,0.25)"; ctx.fillRect(30, 76, W - 60, 4);
      ctx.fillStyle = "#F58BB4"; ctx.fillRect(30, 76, (W - 60) * done, 4);
      if (ghost !== null) text("Rekord-Geist " + (ghost >= 0 ? "+" : "−") + Math.abs(ghost).toLocaleString("de-CH"), 446, 64, 12, ghost >= 0 ? "#9BDC3A" : "#F58BB4", false, "right", "#3A1D12");
    } else {
      text("Punkte", 62, 26, 13, "#FBE79A", false, "left", "#3A1D12");
      text(score, 62, 50, 30, "#FFF6E1", true, "left", "#3A1D12");
      if (ghost !== null) text("Rekord-Geist " + (ghost >= 0 ? "+" : "−") + Math.abs(ghost).toLocaleString("de-CH"), 62, 76, 12, ghost >= 0 ? "#9BDC3A" : "#F58BB4", false, "left", "#3A1D12");
      ctx.fillStyle = "#3A1D12"; ctx.beginPath(); ctx.arc(262, 42, 27, 0, PI * 2); ctx.fill();
      ctx.fillStyle = spot ? "#FFE14A" : mul > 1 ? "#F58BB4" : "#FFF6E1"; ctx.beginPath(); ctx.arc(262, 42, 23, 0, PI * 2); ctx.fill();
      text("×" + mul, 262, 43, 23, "#3A1D12", true);
      text("Combo", 340, 26, 13, "#FBE79A", false, "center", "#3A1D12");
      text(String(run.combo), 340, 50, 28, run.combo >= 10 ? "#FFE14A" : "#FFF6E1", true, "center", "#3A1D12");
      text("Stimmung", 410, 24, 12, "#FBE79A", false, "left", "#3A1D12");
      text(moodWord(run.mood), 410, 42, 13, run.mood > 0.95 ? "#FFE14A" : "#FFF6E1", false, "left", "#3A1D12");
      bar(520, 23, 224, 14, run.mood, clap);
      var bb = built.bars[M.barAt(built, Math.max(0, t))];
      text("«" + (bb && bb.title && run.cfg.song.parts && run.cfg.song.parts.length > 1 ? bb.title : run.cfg.song.title) + "»", 410, 62, 12, "#FBE79A", false, "left", "#3A1D12");
      ctx.fillStyle = "rgba(255,246,225,0.25)"; roundRect(580, 58, 164, 6, 3); ctx.fill();
      ctx.fillStyle = "#F58BB4"; roundRect(580, 58, Math.max(6, 164 * done), 6, 3); ctx.fill();
      var mh = 250, mx = G.cx - 198, my = 150, amount = spot ? (run.spotUntil - t) / C.SPOT_SECONDS : run.spot;
      ctx.fillStyle = "#3A1D12"; roundRect(mx - 3, my - 3, 20, mh + 6, 10); ctx.fill();
      ctx.fillStyle = "rgba(255,246,225,0.2)"; roundRect(mx, my, 14, mh, 7); ctx.fill();
      if (amount > 0.02) { ctx.fillStyle = ready2 && Math.floor(now / 250) % 2 ? "#FFFFFF" : "#FFE14A"; roundRect(mx, my + mh * (1 - Math.min(1, amount)), 14, Math.max(14, mh * Math.min(1, amount)), 7); ctx.fill(); }
      ctx.fillStyle = "#3A1D12"; starPath(mx + 7, my - 24, 19, 1); ctx.fill();
      ctx.fillStyle = "#FFE14A"; starPath(mx + 7, my - 24, 14, 1); ctx.fill();
    }
    var cp = C.churroPos(), lx = G.upright ? 240 : C.G().churro.x, ly = G.upright ? 104 : 112, lw = G.upright ? 430 : 330;
    if (ready2) {
      var pulse = 1 + 0.04 * Math.sin(now / 130);
      ctx.save(); ctx.translate(lx, 104); ctx.scale(pulse, pulse);
      ctx.fillStyle = "#3A1D12"; roundRect(-150, -19, 300, 42, 21); ctx.fill();
      ctx.fillStyle = "#FFE14A"; roundRect(-147, -19, 294, 36, 18); ctx.fill();
      text("Rampenlicht bereit: LEERTASTE!", 0, 0, 16, "#3A1D12", true);
      ctx.restore();
    } else if (spot) text("IM RAMPENLICHT! Punkte ×2", lx, 104, G.upright ? 19 : 22, "#FFE14A", true, "center", "#3A1D12");
    else {
      var line = banner(run, t, built);
      if (line) {
        ctx.fillStyle = "rgba(20,8,10,0.8)"; roundRect(lx - lw / 2, ly - 26, lw, 52, 14); ctx.fill();
        wrap(line, lx, ly, lw - 24, 19, 14.5, "#FFF6E1");
      }
    }
    // little messages: bonuses, improvising, routines
    run.toasts = run.toasts.filter(function (q) { return now - q.at < 1500; });
    run.toasts.forEach(function (q, i) {
      var k = (now - q.at) / 1500;
      ctx.globalAlpha = 1 - k * k;
      text(q.text, lx, (G.upright ? 164 : 176) + i * 26 - k * 22, G.upright ? 15 : 17, q.colour, true, "center", "#3A1D12");
      ctx.globalAlpha = 1;
    });
  }

  /* the choreography strip while she shows it in the studio */
  function drawShowStrip(run, beat) {
    var ch = run.cfg.choreo, b0 = run.built.bars[0].beats, cur = Math.floor(beat) - b0, n = ch.len;
    var w = Math.min(46, (G.W - 40) / n), x0 = G.W / 2 - w * n / 2, y = G.upright ? 20 : 18;
    for (var i = 0; i < n; i++) {
      var on = cur >= 0 && cur % n === i, z = C.ZUG[ch.moves[i]];
      ctx.fillStyle = on ? "#FFE14A" : "rgba(255,246,225,0.85)"; roundRect(x0 + i * w + 2, y, w - 4, w - 4, 8); ctx.fill();
      ctx.strokeStyle = "#3A1D12"; ctx.lineWidth = 2; ctx.stroke();
      text(z ? z.zeichen : "·", x0 + i * w + w / 2, y + (w - 4) / 2, w * 0.45, "#3A1D12", false);
    }
    var zn = cur >= 0 ? C.ZUG[ch.moves[cur % n]] : null;
    text(cur < 0 ? "Gleich geht's los …" : zn ? zn.name : "Pause", G.W / 2, y + w + 16, G.upright ? 18 : 20, "#FFF6E1", true, "center", "#3A1D12");
    text("Leertaste oder Tippen: zurück ins Studio", G.W / 2, G.H - 22, 13, "#FBE79A", false, "center", "#3A1D12");
  }

  function tick() {
    window.requestAnimationFrame(tick);         // first of all, so nothing below can ever stop the game
    var now = performance.now(), t = C.tick(now), run = C.run(), phase = C.phase();
    G = C.G();
    var beat = run ? M.beatAt(run.built, t) : now / 600, spot = !!run && t < run.spotUntil;
    var cp = run ? C.churroPos() : G.churro, song = run ? run.cfg.song : null, lvl = run && run.cfg.level;
    var bar = run ? run.built.bars[M.barAt(run.built, Math.max(0, t))] : null;
    ctx.setTransform(C.SCALE, 0, 0, C.SCALE, 0, 0);
    ctx.clearRect(0, 0, G.W, G.H);
    try {
      var ch = run && run.cfg.choreo;
      T.zeichneBuehne(ctx, { W: G.W, H: G.H, floor: G.floor, stage: song ? song.stage || "probe" : "probe", licht: song ? song.licht : "abend",
        beat: beat, now: now, spot: spot, combo: run ? run.combo : 0, deko: lvl ? lvl.deko || 0 : 4, vorhang: ch ? ch.vorhang : "rot", lichtfarbe: ch ? ch.licht : "",
        schild: !run, solo: bar && bar.mark && bar.mark.indexOf("o") !== -1 && phase === "play" ? 1 : 0, churroX: cp.x, churroH: cp.h, upright: G.upright });
      drawPeople(G, run, now, beat);
      T.zeichneChurro(ctx, cp.x, cp.y, cp.h, churroForm(run, now, beat, t), false);
      if (run) { if (spot && Math.floor(now / 500) !== run.spotTick) { run.spotTick = Math.floor(now / 500); run.fx.regen(0, G.cx - half(G.top) - 10, 0, 4); } run.fx.draw(ctx, now); }
      else menuFx.draw(ctx, now);
      if (run && phase !== "done" && phase !== "show") drawHighway(run, now, t);
      if (run && phase === "show") drawShowStrip(run, beat);
      else if (run && phase !== "done" || (run && phase === "done" && run.cfg.modus !== "show")) drawHud(run, now, t, spot);
    } catch (err) { if (C.fehler.length < 50) C.fehler.push("bild: " + String(err && err.stack || err)); if (window.console) window.console.error(err); }
  }
  window.requestAnimationFrame(tick);
})();
