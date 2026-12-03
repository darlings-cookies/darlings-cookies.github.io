/* =====================================================================
   DARLINGS Together – the screens

   Title → (story) → town map → who helps? → the problem → the ability
   game → (in two-player mode: the second player's way) → all the ways
   → back to the map. When the five places are saved, the Lichterabend
   needs all six DARLINGS, one after the other.

   Test addresses: ?probe=1&szene=karte|wahl|buch|ende|finale
                   ?probe=1&mission=steg&wer=gs  (straight into a way)
                   &modus=2 (two players), &auto=1 (plays itself), &tempo=4
   ===================================================================== */
(function () {
  "use strict";

  var TG = window.TG, V = TG.V, FIG = TG.FIG;
  var Q = window.location.search;
  var spieler = ["gs", "dv"];        // the chosen DARLINGS (player 1, player 2)
  var kartenWahl = 0;                 // selected item on the map

  function zwei() { return TG.save.modus === 2; }
  function wege(id) { return TG.save.wege[id] || {}; }
  function anzahlWege(id) { return Object.keys(wege(id)).length; }
  function geretteteOrte() { return TG.MISSIONEN.filter(function (m) { return anzahlWege(m.id) > 0; }).length; }
  function alleWege() { return TG.MISSIONEN.reduce(function (n, m) { return n + anzahlWege(m.id); }, 0); }
  function merke(id, wer) { if (!TG.save.wege[id]) TG.save.wege[id] = {}; TG.save.wege[id][wer] = true; TG.speichern(); }

  /* the six light strings over the Festplatz */
  function lichter(c, an, now) {
    for (var i = 0; i < 6; i++) {
      var y0 = 30 + (i % 3) * 34, x0 = -20 + (i < 3 ? 0 : V.w * 0.5), x1 = x0 + V.w * 0.55, durch = 38;
      c.strokeStyle = "rgba(30,15,10,0.85)"; c.lineWidth = 2.5;
      c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo((x0 + x1) / 2, y0 + durch * 2, x1, y0); c.stroke();
      for (var j = 1; j < 12; j++) {
        var t = j / 12, x = (1 - t) * (1 - t) * x0 + 2 * (1 - t) * t * (x0 + x1) / 2 + t * t * x1;
        var y = (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * (y0 + durch * 2) + t * t * y0 + 8;
        var farbe = ["#FFE14A", "#FF9AB8", "#9AE6FF", "#B6F08A", "#FFB45A"][(i + j) % 5];
        if (i < an) {
          var g = c.createRadialGradient(x, y, 1, x, y, 22);
          g.addColorStop(0, "rgba(255,240,180,0.75)"); g.addColorStop(1, "rgba(255,240,180,0)");
          c.fillStyle = g; c.beginPath(); c.arc(x, y, 22, 0, Math.PI * 2); c.fill();
          c.fillStyle = farbe;
        } else c.fillStyle = "rgba(120,110,100,0.9)";
        c.beginPath(); c.arc(x, y, 6 + (i < an ? Math.sin(now * 3 + j) * 0.8 : 0), 0, Math.PI * 2); c.fill();
        c.lineWidth = 1.5; c.strokeStyle = "rgba(30,15,10,0.8)"; c.stroke();
      }
    }
  }

  /* six figures standing in a row */
  function reihe(c, mood, y, hoehe, now, hops) {
    var P = V.P, n = TG.REIHE.length, w = Math.min(P.w - 20, 1100);
    TG.REIHE.forEach(function (k, i) {
      var x = P.x + (P.w - w) / 2 + w * (i + 0.5) / n;
      var hop = hops ? Math.max(0, Math.sin(now * 5 + i * 1.1)) * 14 : 0;
      TG.figur(c, k, mood, x, y - hop, hoehe * (k === "sh" ? 0.82 : 1));
    });
  }

  /* =================================================================
     the title
     ================================================================= */
  function Titel() {
    var s = { name: "titel", tasten: { pfeile: "ud", leer: "Wählen" } }, sel = 0;
    function punkte() {
      var p = [];
      if (alleWege() > 0 || TG.save.gesehen) p.push({ t: "Weiterspielen", f: function () { TG.go(Karte()); } });
      p.push({ t: "Allein spielen", f: function () { TG.save.modus = 1; TG.speichern(); TG.go(TG.save.gesehen ? Karte() : Geschichte()); } });
      p.push({ t: "Zu zweit spielen", f: function () { TG.save.modus = 2; TG.speichern(); TG.go(TG.save.gesehen ? Karte() : Geschichte()); } });
      return p;
    }
    s.info = function () { return { sel: sel }; };
    s.key = function (k, down, wieder) {
      if (!down || wieder) return;
      var p = punkte();
      if (k === "u" || k === "l") { sel = (sel + p.length - 1) % p.length; TG.ton("tick"); }
      if (k === "d" || k === "r") { sel = (sel + 1) % p.length; TG.ton("tick"); }
      if (k === "s") { TG.ton("wahl"); p[sel].f(); }
    };
    s.draw = function (c, now) {
      TG.raum(c, "spiel/cn/ort-festplatz.webp", "abend", 0.55);
      TG.schleier(c, 0.15);
      var P = V.P;
      var gross = V.hoch ? 64 : 70;
      var ty = V.hoch ? 40 : 26;
      TG.titel(c, "DARLINGS", P.x + P.w / 2, ty, gross, TG.GOLD);
      TG.titel(c, "Together", P.x + P.w / 2, ty + gross * 0.95, gross * 0.8, "#FFFFFF");
      c.save(); c.shadowColor = "rgba(0,0,0,0.85)"; c.shadowBlur = 6;
      var unter = TG.wrap(c, "Ein Abenteuer. Sechs Wege. Alle werden gebraucht.", P.x + P.w / 2, ty + gross * 1.85, P.w - 40, V.hoch ? 26 : 23, "#FFF6E1", "center");
      c.restore();
      var p = punkte();
      var bw = Math.min(420, P.w - 40), bh = V.hoch ? 66 : 58, gap = 14;
      var figY, by;
      if (V.hoch) {
        var knopfH = p.length * (bh + gap) + 10;
        var oben2 = ty + gross * 1.85 + unter + 16, frei = P.y + P.h - knopfH - oben2;
        var hf = Math.max(90, Math.min(250, frei / 2 - 12));
        TG.REIHE.forEach(function (k, i) {
          var x = P.x + P.w * ((i % 3) * 2 + 1) / 6, y = oben2 + hf + Math.floor(i / 3) * (hf + 12);
          var hop = Math.max(0, Math.sin(now * 5 + i * 1.1)) * 12;
          TG.figur(c, k, "lacht", x, y - hop, hf * (k === "sh" ? 0.82 : 1) * Math.min(1, P.w / 3 / TG.figurBreite(k, hf)));
        });
        by = oben2 + 2 * hf + 24;
      } else {
        by = ty + gross * 1.85 + 54;
        figY = P.y + P.h - 6;
      }
      p.forEach(function (q, i) {
        var x = P.x + (P.w - bw) / 2, y = by + i * (bh + gap), an = i === sel;
        if (an) { c.save(); c.globalAlpha = 0.6 + Math.sin(now * 6) * 0.25; TG.rr(c, x - 7, y - 7, bw + 14, bh + 14, (bh + 14) / 2); c.fillStyle = "#FFE14A"; c.fill(); c.restore(); }
        TG.karte(c, x, y, bw, bh, { fill: an ? TG.GOLD : TG.PAPER, r: bh / 2 });
        TG.txt(c, q.t, x + bw / 2, y + bh / 2 - 15, V.hoch ? 28 : 26, TG.INK, "center", true);
        TG.zone(x, y, bw, bh, function () { sel = i; TG.ton("wahl"); q.f(); });
      });
      if (!V.hoch) reihe(c, "lacht", figY, Math.min(200, P.h - (by + p.length * (bh + gap)) - 10), now, true);
    };
    return s;
  }

  /* =================================================================
     the story at the start
     ================================================================= */
  function Geschichte() {
    var s = { name: "geschichte", tasten: { pfeile: false, leer: "Weiter" } }, seite = 0, t = 0;
    var SEITEN = [
      { licht: "nacht", text: "Heute Nacht ist ein Sturm über die Stadt der DARLINGS gefegt. Bretter sind davongeflogen, Lichter sind ausgegangen, und überall herrscht Durcheinander." },
      { licht: "", text: "Heute Abend ist Lichterabend auf dem Festplatz. Bis dahin muss alles wieder gut sein. Zum Glück hat jeder DARLING eine ganz besondere Stärke." },
      { licht: "", text: zwei() ? "Ihr spielt zu zweit: Jeder wählt einen DARLING, und ihr löst jedes Problem zusammen, jeder auf seine Art. Ihr wechselt euch ab." : "Bei jedem Problem wählst du, wer hilft. Jeder DARLING löst es anders. Und es gibt keinen falschen Weg, nur verschiedene." }
    ];
    s.info = function () { return { seite: seite }; };
    s.key = function (k, down, wieder) {
      if (!down || wieder || k !== "s" || t < 0.4) return;
      seite++; t = 0; TG.ton("tick");
      if (seite >= SEITEN.length) { TG.save.gesehen = true; TG.speichern(); TG.go(Karte()); }
    };
    s.update = function (dt) { t += dt; };
    s.auto = function () { if (t > 0.5) TG.drueck("s"); };
    s.draw = function (c, now) {
      var p = SEITEN[Math.min(seite, SEITEN.length - 1)], P = V.P;
      TG.raum(c, "spiel/sh/stadt.webp", p.licht, 0.4);
      if (p.licht === "nacht") {
        c.strokeStyle = "rgba(200,220,255,0.45)"; c.lineWidth = 2;
        for (var i = 0; i < 70; i++) { var x = (i * 97 + now * 420) % (V.w + 100) - 50, y = (i * 53 + now * 900) % (V.h + 60) - 30; c.beginPath(); c.moveTo(x, y); c.lineTo(x - 8, y + 22); c.stroke(); }
      }
      if (seite === 2) reihe(c, "froh", P.y + P.h - 70, Math.min(V.hoch ? 150 : 190, P.w / 4), now, false);
      TG.sagBox(c, p.text, { titel: seite === 0 ? "Nach dem Sturm" : (seite === 1 ? "Der Lichterabend" : "So geht das Spiel"), size: V.hoch ? 27 : 25 });
      TG.weiter(c, "Weiter", null, now);
    };
    return s;
  }

  /* =================================================================
     the town map
     ================================================================= */
  var PUNKTE = 8;   // 5 places, the finale, the book of ways, one or two players
  function Karte() {
    var s = { name: "karte", tasten: { pfeile: "alle", leer: "Wählen" } };
    var fehlt = "";
    s.info = function () { return { sel: kartenWahl, orte: geretteteOrte(), wege: alleWege(), modus: TG.save.modus }; };
    function waehle() {
      var i = kartenWahl;
      if (i < 5) { TG.go(Wahl(TG.MISSIONEN[i], 0)); return; }
      if (i === 5) {
        if (geretteteOrte() < 5) { fehlt = "Erst wenn alle fünf Orte gerettet sind. Noch " + (5 - geretteteOrte()) + "!"; TG.ton("falsch"); return; }
        TG.go(FinaleStart());
        return;
      }
      if (i === 6) { TG.go(Buch()); return; }
      if (i === 7) { TG.save.modus = zwei() ? 1 : 2; TG.speichern(); TG.ton("wahl"); }
    }
    s.key = function (k, down, wieder) {
      if (!down || wieder) return;
      if (k === "l" || k === "u") { kartenWahl = (kartenWahl + PUNKTE - 1) % PUNKTE; fehlt = ""; TG.ton("tick"); }
      if (k === "r" || k === "d") { kartenWahl = (kartenWahl + 1) % PUNKTE; fehlt = ""; TG.ton("tick"); }
      if (k === "s") { TG.ton("wahl"); waehle(); }
    };
    function layout() {
      var P = V.P, L = {};
      if (V.hoch) {
        L.ms = Math.min(P.w - 24, P.h * 0.52); L.mx = P.x + (P.w - L.ms) / 2; L.my = 12;
        L.px = P.x + 12; L.py = L.my + L.ms + 12; L.pw = P.w - 24; L.ph = P.y + P.h - L.py - 8;
      } else if (P.x > 0) {
        L.ms = Math.min(V.h - 24, P.w - 10); L.mx = P.x + (P.w - L.ms) / 2; L.my = 12;
        L.px = 10; L.py = 10; L.pw = Math.max(200, L.mx - 24); L.ph = V.h - V.tb - 22;
      } else {
        L.ms = Math.min(V.h - 24, P.w * 0.55); L.mx = P.x + 12; L.my = 12;
        L.px = L.mx + L.ms + 18; L.py = 12; L.pw = P.x + P.w - 12 - L.px; L.ph = V.h - 24;
      }
      return L;
    }
    s.draw = function (c, now) {
      c.fillStyle = "#2A1420"; c.fillRect(0, 0, V.w, V.h);
      var L = layout(), u = L.ms / 1254;
      var stadt = TG.bild("spiel/sh/stadt.webp");
      c.save(); TG.rr(c, L.mx, L.my, L.ms, L.ms, 22); c.clip();
      if (TG.ok(stadt)) c.drawImage(stadt, L.mx, L.my, L.ms, L.ms);
      c.restore();
      c.lineWidth = 5; c.strokeStyle = TG.INK; TG.rr(c, L.mx, L.my, L.ms, L.ms, 22); c.stroke();
      // the markers
      var orte = TG.MISSIONEN.concat([TG.FINALE]);
      orte.forEach(function (m, i) {
        var x = L.mx + m.karte[0] * u, y = L.my + m.karte[1] * u, r = Math.max(20, 64 * u);
        var an = i === kartenWahl, n = i < 5 ? anzahlWege(m.id) : (TG.save.finale ? 6 : 0);
        var zu = i === 5 && geretteteOrte() < 5;
        if (an) { c.save(); c.globalAlpha = 0.6 + Math.sin(now * 6) * 0.3; c.fillStyle = "#FFE14A"; c.beginPath(); c.arc(x, y, r + 12, 0, Math.PI * 2); c.fill(); c.restore(); }
        c.fillStyle = n > 0 ? TG.GOLD : (zu ? "#B9A48C" : "#FFFFFF");
        c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill();
        c.lineWidth = 4; c.strokeStyle = TG.INK; c.stroke();
        if (i === 5) TG.ding(c, zu ? "schluessel" : "laterne", x, y, r * 1.3);
        else TG.txt(c, String(i + 1), x, y - r * 0.62, r * 1.2, TG.INK, "center", true);
        if (n > 0 && i < 5) {
          c.fillStyle = "#3BA55C"; c.beginPath(); c.arc(x + r * 0.8, y - r * 0.8, r * 0.45, 0, Math.PI * 2); c.fill();
          TG.txt(c, String(n), x + r * 0.8, y - r * 0.8 - r * 0.3, r * 0.55, "#FFFFFF", "center", true);
        }
        TG.zone(x - r - 6, y - r - 6, 2 * r + 12, 2 * r + 12, function () { if (kartenWahl === i) waehle(); else { kartenWahl = i; fehlt = ""; TG.ton("tick"); } });
      });
      panel(c, L, now);
    };
    function panel(c, L, now) {
      var x = L.px, y = L.py, w = L.pw, h = L.ph, i = kartenWahl;
      TG.karte(c, x, y, w, h, { fill: TG.PAPER, r: 22 });
      var pad = 16, ix = x + pad, iw = w - 2 * pad, yy = y + 14;
      var gross = w > 520 ? 34 : (w > 420 ? 30 : 25), size = w > 520 ? 24 : (w > 420 ? 21 : 19);
      // two small buttons at the bottom: book of ways and players
      var bh = 46, by = y + h - bh - 14;
      var knoepfe = [{ i: 6, t: "Wege-Buch" }, { i: 7, t: zwei() ? "Zu zweit" : "Allein" }];
      var kb = (iw - 12) / 2;
      knoepfe.forEach(function (k, j) {
        var kx = ix + j * (kb + 12), an = i === k.i;
        TG.karte(c, kx, by, kb, bh, { fill: an ? TG.GOLD : "#FFFFFF", r: bh / 2, lw: an ? 5 : 3 });
        TG.txt(c, k.t, kx + kb / 2, by + 10, w > 420 ? 21 : 18, TG.INK, "center", true);
        TG.zone(kx, by, kb, bh, function () { if (kartenWahl === k.i) waehle(); else { kartenWahl = k.i; TG.ton("tick"); } });
      });
      var unten = by - 12;
      function text(t, sz, farbe) { var hh = TG.wrap(c, t, ix, yy, iw, sz, farbe || TG.INK, "left"); yy += hh + 6; }
      if (i < 5) {
        var m = TG.MISSIONEN[i];
        TG.txt(c, (i + 1) + " · " + m.titel, ix, yy, gross, TG.INK, "left", true); yy += gross * 1.35;
        TG.txt(c, m.ort.toUpperCase(), ix, yy, 16, "#B5651D", "left"); yy += 26;
        var sz = size; while (sz > 15 && TG.wrapHoehe(c, m.problem, iw, sz) > (unten - yy) - 140) sz -= 1;
        text(m.problem, sz);
        yy += 4;
        var n = anzahlWege(m.id);
        TG.txt(c, "Wege entdeckt: " + n + " von 6", ix, yy, 18, TG.INK, "left", true); yy += 30;
        var d = Math.min(52, (iw - 5 * 8) / 6);
        TG.REIHE.forEach(function (k, j) { TG.kopf(c, k, "froh", ix + d / 2 + j * (d + 8), yy + d / 2, d, { grau: !wege(m.id)[k] }); });
        yy += d + 10;
        if (yy + 50 < unten) TG.weiter(c, "Los geht's!", Math.min(unten - 50, yy), now, ix + iw / 2);
      } else if (i === 5) {
        var f = TG.FINALE, offen = geretteteOrte() >= 5;
        TG.txt(c, "★ " + f.titel, ix, yy, gross, TG.INK, "left", true); yy += gross * 1.35;
        TG.txt(c, f.ort.toUpperCase(), ix, yy, 16, "#B5651D", "left"); yy += 26;
        if (!offen) text("Heute Abend auf dem Festplatz. Erst wenn alle fünf Orte gerettet sind, kann der Lichterabend beginnen. Gerettet: " + geretteteOrte() + " von 5.", size);
        else text(f.problem, size);
        if (fehlt) text(fehlt, size, "#C0392B");
        if (offen && yy + 50 < unten) TG.weiter(c, "Los geht's!", Math.min(unten - 50, yy + 6), now, ix + iw / 2);
      } else if (i === 6) {
        TG.txt(c, "Das Wege-Buch", ix, yy, gross, TG.INK, "left", true); yy += gross * 1.4;
        text("Hier steht, auf welche Arten du die Probleme schon gelöst hast. Jeder DARLING hat seinen eigenen Weg.", size);
        text("Entdeckt: " + alleWege() + " von 30 Wegen.", size + 1);
        if (yy + 50 < unten) TG.weiter(c, "Aufschlagen", Math.min(unten - 50, yy + 6), now, ix + iw / 2);
      } else {
        TG.txt(c, zwei() ? "Zu zweit" : "Allein", ix, yy, gross, TG.INK, "left", true); yy += gross * 1.4;
        text(zwei() ? "Ihr spielt zu zweit an einem Computer oder Tablet. Jeder wählt einen DARLING, und ihr wechselt euch ab." : "Du spielst allein und wählst bei jedem Problem, welcher DARLING hilft.", size);
        text("Leertaste: wechseln zu «" + (zwei() ? "Allein" : "Zu zweit") + "».", size, "#B5651D");
      }
    }
    return s;
  }

  /* =================================================================
     who helps?
     m: a mission (or the finale), nr: 0 = player 1, 1 = player 2
     ================================================================= */
  function Wahl(m, nr) {
    var s = { name: "wahl", tasten: { pfeile: "alle", leer: "Wählen" } };
    var sel = Math.max(0, TG.REIHE.indexOf(spieler[nr]));
    if (nr === 1 && TG.REIHE[sel] === spieler[0]) sel = (sel + 1) % 6;
    var schon = m === TG.FINALE ? {} : wege(m.id);
    // suggest a way not yet found
    if (nr === 0 && schon[TG.REIHE[sel]]) { for (var a = 0; a < 6; a++) if (!schon[TG.REIHE[a]]) { sel = a; break; } }
    function gesperrt(i) { return nr === 1 && TG.REIHE[i] === spieler[0]; }
    function cols() { return (V.P.w >= 6 * 150 + 40) ? 6 : 3; }
    s.info = function () { return { sel: sel, nr: nr }; };
    function nehmen(i) {
      if (gesperrt(i)) { TG.ton("falsch"); return; }
      spieler[nr] = TG.REIHE[i]; TG.ton("wahl");
      if (zwei() && nr === 0) { TG.go(Wahl(m, 1)); return; }
      if (m === TG.FINALE) TG.go(FinaleStart()); else TG.go(Start(m));
    }
    s.key = function (k, down, wieder) {
      if (!down || wieder) return;
      var n = 6, cs = cols();
      var vorher = sel;
      if (k === "l") sel = (sel + n - 1) % n;
      if (k === "r") sel = (sel + 1) % n;
      if (k === "u" && cs < 6) sel = (sel + n - cs) % n;
      if (k === "d" && cs < 6) sel = (sel + cs) % n;
      if (sel !== vorher) TG.ton("tick");
      if (k === "s") nehmen(sel);
    };
    s.auto = function () { };
    s.draw = function (c, now) {
      TG.raum(c, m.raum, m.licht);
      TG.schleier(c, 0.45);
      var frage = (zwei() ? "Spieler " + (nr + 1) + ", wähl deinen DARLING. " : "") + (m === TG.FINALE ? "Diesmal helfen alle mit. Ihr wechselt euch ab." : "Jeder DARLING löst das Problem auf seine eigene Art.");
      var oben = TG.sagBox(c, frage, { titel: m === TG.FINALE ? "Der Lichterabend" : "Wer hilft bei «" + m.titel + "»?" });
      var P = V.P, cs = cols(), rows = 6 / cs;
      var top = oben + 14, bottom = P.y + P.h - 10;
      var cw = Math.min(200, (P.w - 20) / cs - 14), ch = Math.min(V.hoch ? 300 : 270, (bottom - top) / rows - 14);
      var gw = cs * (cw + 14) - 14, gx = P.x + (P.w - gw) / 2;
      TG.REIHE.forEach(function (k, i) {
        var f = FIG[k], x = gx + (i % cs) * (cw + 14), y = top + Math.floor(i / cs) * (ch + 14), an = i === sel, weg = gesperrt(i);
        if (an) { c.save(); c.globalAlpha = 0.6 + Math.sin(now * 6) * 0.25; TG.rr(c, x - 7, y - 7, cw + 14, ch + 14, 22); c.fillStyle = "#FFE14A"; c.fill(); c.restore(); }
        TG.karte(c, x, y, cw, ch, { fill: weg ? "#D8CEC2" : (an ? "#FFF0C2" : TG.PAPER), r: 18, lw: an ? 5 : 3.5 });
        var d = Math.min(cw - 30, ch * 0.42);
        TG.kopf(c, k, an ? "lacht" : "froh", x + cw / 2, y + 12 + d / 2, d, { grau: weg });
        var ny = y + 20 + d;
        var nsz = cw > 170 ? 22 : 19;
        TG.wrap(c, f.name, x + cw / 2, ny, cw - 12, nsz, TG.INK, "center", nsz * 1.05, true);
        ny += TG.wrapHoehe(c, f.name, cw - 12, nsz, nsz * 1.05, true) + 2;
        TG.txt(c, f.gabe, x + cw / 2, ny, cw > 170 ? 18 : 16, "#B5651D", "center"); ny += 24;
        if (ny + 40 < y + ch) TG.wrap(c, f.kann, x + cw / 2, ny, cw - 16, cw > 170 ? 16 : 15, TG.INK, "center", 18);
        if (weg) TG.txt(c, "Spieler 1", x + cw / 2, y + ch - 30, 18, "#7A4A2C", "center", true);
        else if (schon[k]) {
          TG.karte(c, x + cw - 46, y - 10, 54, 34, { fill: "#3BA55C", r: 17, lw: 3, schatten: false });
          TG.txt(c, "✓", x + cw - 19, y - 7, 22, "#FFFFFF", "center", true);
        }
        TG.zone(x, y, cw, ch, function () { if (sel === i) nehmen(i); else { sel = i; TG.ton("tick"); } });
      });
      // what the chosen one would say
      var k2 = TG.REIHE[sel], satz = m.wege && m.wege[k2] ? m.wege[k2].start : "";
      var fy = top + rows * (ch + 14), frei = bottom - fy;
      if (satz && !gesperrt(sel) && frei > 80) {
        var bw2 = Math.min(gw, 900), bx2 = P.x + (P.w - bw2) / 2, sz2 = V.hoch ? 22 : 21;
        var bh2 = TG.wrapHoehe(c, satz, bw2 - 110, sz2) + 24;
        if (bh2 < frei - 6) {
          var by2 = fy + Math.min(10, (frei - bh2) / 2);
          TG.karte(c, bx2, by2, bw2, bh2, { r: 18, fill: "rgba(255,255,255,0.95)" });
          TG.kopf(c, k2, "spricht", bx2 + 46, by2 + bh2 / 2, Math.min(64, bh2 - 10));
          TG.wrap(c, satz, bx2 + 92, by2 + 12, bw2 - 110, sz2, TG.INK, "left");
        }
      }
    };
    return s;
  }

  /* =================================================================
     the problem, and what the chosen DARLINGS say
     ================================================================= */
  function Start(m) {
    var s = { name: "start", tasten: { pfeile: false, leer: "Los geht's!" } }, t = 0;
    var wer = zwei() ? [spieler[0], spieler[1]] : [spieler[0]];
    s.info = function () { return { mission: m.id, wer: wer }; };
    s.key = function (k, down, wieder) { if (down && !wieder && k === "s" && t > 0.4) { TG.ton("wahl"); spiele(m, 0); } };
    s.update = function (dt) { t += dt; };
    s.auto = function () { if (t > 0.6) TG.drueck("s"); };
    s.draw = function (c, now) {
      TG.raum(c, m.raum, m.licht);
      TG.schleier(c, 0.2);
      var oben = TG.sagBox(c, m.problem, { titel: m.titel, size: V.hoch ? 25 : 23 });
      var P = V.P, unten = P.y + P.h - 80;
      var figH = Math.min(V.hoch ? 230 : 250, (unten - oben) * 0.6);
      wer.forEach(function (k, i) {
        var n = wer.length;
        var cx = V.hoch ? P.x + P.w / 2 : P.x + P.w * (n === 1 ? 0.5 : (i ? 0.72 : 0.28));
        var bw = V.hoch ? P.w - 40 : Math.min(n === 1 ? 640 : P.w * 0.42, 640);
        var text = m.wege[k].start, size = V.hoch ? 22 : 21;
        var bh = TG.wrapHoehe(c, text, bw - 36, size) + 26;
        var foot, by;
        if (V.hoch && n === 2) { foot = oben + 20 + (i + 1) * ((unten - oben - 20) / 2); figH = Math.min(150, (unten - oben) / 2 - bh - 30); }
        else foot = unten;
        by = foot - figH - bh - 30;
        var bx = cx - bw / 2;
        if (V.hoch && n === 2) { bx = P.x + 20 + (i ? 0 : 0); }
        TG.karte(c, bx, by, bw, bh, { r: 20, fill: "#FFFFFF" });
        c.fillStyle = "#FFFFFF"; c.strokeStyle = TG.INK; c.lineWidth = 4;
        c.beginPath(); c.moveTo(cx - 14, by + bh - 2); c.lineTo(cx, by + bh + 20); c.lineTo(cx + 14, by + bh - 2); c.fill(); c.stroke(); c.fillRect(cx - 12, by + bh - 6, 24, 6);
        TG.txt(c, (zwei() ? "Spieler " + (i + 1) + " · " : "") + FIG[k].name, bx + 18, by + 10, 17, "#B5651D", "left", true);
        TG.wrap(c, text, bx + 18, by + 32, bw - 36, size, TG.INK, "left");
        TG.figur(c, k, "spricht", cx, foot, figH * (k === "sh" ? 0.85 : 1));
      });
      TG.weiter(c, "Los geht's!", null, now);
    };
    return s;
  }

  /* play the way of player nr, then the next player or the results */
  function spiele(m, nr) {
    var k = spieler[nr], weg = m.wege[k];
    var info = {
      wer: k, spieler: zwei() ? "Spieler " + (nr + 1) : "", raum: m.raum, licht: m.licht,
      fertig: function () {
        merke(m.id, k);
        if (zwei() && nr === 0) TG.go(Wechsel(m)); else TG.go(Ergebnis(m));
      }
    };
    TG.go(TG.F[FIG[k].faehig](weg.cfg, info));
  }

  /* two players: hand over */
  function Wechsel(m) {
    var s = { name: "wechsel", tasten: { pfeile: false, leer: "Los geht's!" } }, t = 0, k = spieler[1];
    s.key = function (key, down, wieder) { if (down && !wieder && key === "s" && t > 0.4) spiele(m, 1); };
    s.update = function (dt) { t += dt; };
    s.auto = function () { if (t > 0.6) TG.drueck("s"); };
    s.draw = function (c, now) {
      TG.raum(c, m.raum, m.licht); TG.schleier(c, 0.45);
      var P = V.P;
      var oben = TG.sagBox(c, FIG[spieler[0]].name + " hat es auf " + (spieler[0] === "cc" ? "ihre" : "seine") + " Art geschafft. Jetzt kommt " + FIG[k].name + " dazu, auf " + (k === "cc" ? "ihre" : "seine") + " ganz eigene Art. Zusammen geht es doppelt so gut!", { titel: "Super! Jetzt du, Spieler 2!", wer: k, mood: "lacht" });
      var figH = Math.min(300, P.y + P.h - oben - 120);
      TG.figur(c, spieler[0], "lacht", P.x + P.w * 0.3, P.y + P.h - 80, figH * 0.8);
      TG.figur(c, k, "spricht", P.x + P.w * 0.68, P.y + P.h - 80, figH);
      TG.weiter(c, "Los geht's, Spieler 2!", null, now);
    };
    return s;
  }

  /* =================================================================
     all the ways of one mission
     ================================================================= */
  function Ergebnis(m) {
    var s = { name: "ergebnis", tasten: { pfeile: false, leer: "Zur Karte" } }, t = 0;
    var jetzt = zwei() ? [spieler[0], spieler[1]] : [spieler[0]];
    s.info = function () { return { mission: m.id, wege: anzahlWege(m.id) }; };
    s.key = function (k, down, wieder) {
      if (down && !wieder && k === "s" && t > 0.5) {
        var i = TG.MISSIONEN.indexOf(m);
        kartenWahl = geretteteOrte() >= 5 ? 5 : Math.min(4, i + 1);
        TG.go(Karte());
      }
    };
    s.update = function (dt) { t += dt; };
    s.auto = function () { if (t > 0.7) TG.drueck("s"); };
    s.draw = function (c, now) {
      TG.raum(c, m.raum, m.licht); TG.schleier(c, 0.5);
      var P = V.P;
      var oben = TG.sagBox(c, "Verschiedene Stärken. Gleich wertvolle Lösungen. So hätten die anderen DARLINGS «" + m.titel + "» gelöst:", { titel: "Wege entdeckt: " + anzahlWege(m.id) + " von 6" });
      var cs = (!V.hoch && P.w > 900) ? 2 : 1, rows = 6 / cs;
      var top = oben + 12, bottom = P.y + P.h - 76;
      var gap = 8, rh = (bottom - top - (rows - 1) * gap) / rows;
      var cw = (Math.min(P.w - 20, 1160) - (cs - 1) * 12) / cs, gx = P.x + (P.w - (cw * cs + (cs - 1) * 12)) / 2;
      var size = V.hoch ? 19 : 18;
      TG.REIHE.forEach(function (k, i) {
        var x = gx + (i % cs) * (cw + 12), y = top + Math.floor(i / cs) * (rh + gap);
        var deins = jetzt.indexOf(k) >= 0, da = !!wege(m.id)[k];
        TG.karte(c, x, y, cw, rh, { fill: deins ? "#FFF0C2" : (da ? TG.PAPER : "rgba(255,246,225,0.82)"), r: 16, lw: deins ? 5 : 3, rand: deins ? "#B5651D" : TG.INK });
        var d = Math.min(rh - 12, 64);
        TG.kopf(c, k, deins ? "lacht" : "froh", x + 10 + d / 2, y + rh / 2, d, { grau: !da });
        var tx = x + d + 22, tw = cw - d - 34;
        var titel = FIG[k].name + (deins ? " · dein Weg" : (da ? " · entdeckt" : " · noch nicht ausprobiert"));
        TG.txt(c, titel, tx, y + 7, size, deins ? "#B5651D" : TG.INK, "left", true);
        var sz = size; var text = FIG[k].name + " " + m.wege[k].kurz;
        while (sz > 13 && TG.wrapHoehe(c, text, tw, sz) > rh - size - 16) sz--;
        c.save(); if (!da) c.globalAlpha = 0.7;
        TG.wrap(c, text, tx, y + size + 11, tw, sz, TG.INK, "left");
        c.restore();
      });
      TG.weiter(c, "Zur Karte", null, now);
    };
    return s;
  }

  /* =================================================================
     the finale: all six, one after the other
     ================================================================= */
  function FinaleStart() {
    var s = { name: "finale", tasten: { pfeile: false, leer: "Los geht's!" } }, t = 0, f = TG.FINALE;
    s.key = function (k, down, wieder) { if (down && !wieder && k === "s" && t > 0.4) TG.go(Schritt(0)); };
    s.update = function (dt) { t += dt; };
    s.auto = function () { if (t > 0.6) TG.drueck("s"); };
    s.draw = function (c, now) {
      TG.raum(c, f.raum, f.licht);
      lichter(c, 0, now);
      var P = V.P;
      TG.sagBox(c, f.problem + (zwei() ? " Ihr wechselt euch ab: Spieler 1 fängt an." : " Du spielst jeden DARLING einmal."), { titel: f.titel });
      reihe(c, "froh", P.y + P.h - 84, Math.min(V.hoch ? 140 : 200, P.w / 4.2), now, false);
      TG.weiter(c, "Los geht's!", null, now);
    };
    return s;
  }
  function Schritt(i) {
    var f = TG.FINALE, st = f.schritte[i], s = { name: "schritt", tasten: { pfeile: false, leer: "Los geht's!" } }, t = 0;
    var nr = i % 2;
    s.info = function () { return { schritt: i }; };
    function los() {
      TG.go(TG.F[FIG[st.wer].faehig](st.cfg, {
        wer: st.wer, spieler: zwei() ? "Spieler " + (nr + 1) : "", raum: f.raum, licht: f.licht,
        fertig: function () { if (i + 1 < f.schritte.length) TG.go(Schritt(i + 1)); else { TG.save.finale = true; TG.speichern(); TG.go(Ende()); } }
      }));
    }
    s.key = function (k, down, wieder) { if (down && !wieder && k === "s" && t > 0.4) los(); };
    s.update = function (dt) { t += dt; };
    s.auto = function () { if (t > 0.6) TG.drueck("s"); };
    s.draw = function (c, now) {
      TG.raum(c, f.raum, f.licht);
      lichter(c, i, now);
      var P = V.P;
      var wer = zwei() ? "Spieler " + (nr + 1) + " ist dran! " : "";
      var oben = TG.sagBox(c, wer + st.ruf, { titel: "Schritt " + (i + 1) + " von 6 · " + FIG[st.wer].name, wer: st.wer, mood: "froh" });
      var figH = Math.min(V.hoch ? 300 : 280, P.y + P.h - oben - 110);
      TG.figur(c, st.wer, "spricht", P.x + P.w / 2, P.y + P.h - 84, figH * (st.wer === "sh" ? 0.85 : 1));
      TG.weiter(c, zwei() ? "Los geht's, Spieler " + (nr + 1) + "!" : "Los geht's!", null, now);
    };
    return s;
  }
  function Ende() {
    var s = { name: "ende", tasten: { pfeile: false, leer: "Zur Karte" } }, t = 0;
    s.key = function (k, down, wieder) { if (down && !wieder && k === "s" && t > 1) { kartenWahl = 6; TG.go(Karte()); } };
    s.update = function (dt) { t += dt; };
    s.auto = function () { if (t > 1.2) TG.drueck("s"); };
    s.draw = function (c, now) {
      TG.raum(c, TG.FINALE.raum, "nacht");
      lichter(c, 6, now);
      c.fillStyle = "rgba(255,200,120,0.12)"; c.fillRect(0, 0, V.w, V.h);
      var P = V.P;
      var oben = TG.sagBox(c, "Der Festplatz leuchtet in allen Farben. Jeder hat auf seine Art geholfen: Gold Standard mit seinem Plan, Dough Vinci mit seinen Farben, Choc Noir mit seiner Spürnase, Biscoff mit seiner verrückten Erfindung, Sweetheart mit seinem offenen Ohr und Charming Churro mit ihrem Takt.", { titel: "Der Lichterabend leuchtet!", size: V.hoch ? 22 : 21 });
      var bodenY = P.y + P.h - 160;
      reihe(c, "lacht", bodenY, Math.min(V.hoch ? 150 : 190, P.w / 4.2, bodenY - oben - 40), now, true);
      c.save(); c.shadowColor = "rgba(0,0,0,0.9)"; c.shadowBlur = 8;
      TG.titel(c, "Verschiedene Stärken. Gleich wertvolle Lösungen.", P.x + P.w / 2, bodenY + 8, V.hoch ? 22 : 26, "#FFE14A");
      TG.txt(c, "Wege entdeckt: " + alleWege() + " von 30", P.x + P.w / 2, bodenY + (V.hoch ? 42 : 48), 20, "#FFF6E1", "center", true);
      c.restore();
      if (t > 1) TG.weiter(c, "Zur Karte", null, now);
    };
    return s;
  }

  /* =================================================================
     the book of ways
     ================================================================= */
  function Buch() {
    var s = { name: "buch", tasten: { pfeile: "alle", leer: "Zurück" } }, r = 0, k = 0;
    s.info = function () { return { r: r, k: k, wege: alleWege() }; };
    s.key = function (key, down, wieder) {
      if (!down || wieder) return;
      if (key === "l") k = (k + 5) % 6;
      if (key === "r") k = (k + 1) % 6;
      if (key === "u") r = (r + 4) % 5;
      if (key === "d") r = (r + 1) % 5;
      if (key !== "s") TG.ton("tick");
      if (key === "s") { kartenWahl = 6; TG.go(Karte()); }
    };
    s.draw = function (c, now) {
      TG.raum(c, "spiel/cn/ort-bibliothek.webp", "abend"); TG.schleier(c, 0.5);
      var P = V.P;
      var oben = TG.sagBox(c, "Jedes Problem lässt sich auf sechs Arten lösen. Wähl mit den Pfeiltasten ein Feld.", { titel: "Das Wege-Buch · " + alleWege() + " von 30" });
      var infoH = V.hoch ? 150 : 104;
      var top = oben + 12, bottom = P.y + P.h - infoH - 20;
      var nameW = V.hoch ? 0 : Math.min(250, P.w * 0.24);
      var gw = Math.min(P.w - 24, 1080), gx = P.x + (P.w - gw) / 2;
      var cellW = (gw - nameW) / 6, cellH = (bottom - top - (V.hoch ? 5 * 26 : 0)) / 5;
      var d = Math.min(cellW - 10, cellH - 8, 70);
      TG.MISSIONEN.forEach(function (m, ri) {
        var y = top + ri * (cellH + (V.hoch ? 26 : 0));
        c.save(); c.shadowColor = "rgba(0,0,0,0.9)"; c.shadowBlur = 5;
        if (V.hoch) TG.txt(c, (ri + 1) + " · " + m.titel, gx + 4, y, 19, "#FFF6E1", "left", true);
        else TG.wrap(c, (ri + 1) + " · " + m.titel, gx, y + cellH / 2 - 22, nameW - 12, 19, "#FFF6E1", "left", 21, true);
        c.restore();
        var cy0 = V.hoch ? y + 24 : y;
        TG.REIHE.forEach(function (kk, ki) {
          var x = gx + nameW + ki * cellW, an = ri === r && ki === k, da = !!wege(m.id)[kk];
          if (an) { c.save(); c.globalAlpha = 0.6 + Math.sin(now * 6) * 0.25; c.fillStyle = "#FFE14A"; c.beginPath(); c.arc(x + cellW / 2, cy0 + cellH / 2, d / 2 + 9, 0, Math.PI * 2); c.fill(); c.restore(); }
          TG.kopf(c, kk, da ? "lacht" : "froh", x + cellW / 2, cy0 + cellH / 2, d, { grau: !da });
          if (da) { c.fillStyle = "#3BA55C"; c.beginPath(); c.arc(x + cellW / 2 + d * 0.36, cy0 + cellH / 2 - d * 0.36, d * 0.17, 0, Math.PI * 2); c.fill(); TG.txt(c, "✓", x + cellW / 2 + d * 0.36, cy0 + cellH / 2 - d * 0.36 - d * 0.13, d * 0.24, "#FFFFFF", "center", true); }
          TG.zone(x, cy0, cellW, cellH, function () { r = ri; k = ki; TG.ton("tick"); });
        });
      });
      var m2 = TG.MISSIONEN[r], kk2 = TG.REIHE[k], da2 = !!wege(m2.id)[kk2];
      var iy = P.y + P.h - infoH - 8, iw = Math.min(P.w - 24, 1080), ix = P.x + (P.w - iw) / 2;
      TG.karte(c, ix, iy, iw, infoH, { r: 18, fill: TG.PAPER });
      TG.txt(c, FIG[kk2].name + " · " + m2.titel, ix + 16, iy + 10, 20, "#B5651D", "left", true);
      TG.wrap(c, da2 ? FIG[kk2].name + " " + m2.wege[kk2].kurz : "Noch nicht entdeckt. Spiel «" + m2.titel + "» mit " + FIG[kk2].name + "!", ix + 16, iy + 40, iw - 32, V.hoch ? 20 : 20, TG.INK, "left");
    };
    return s;
  }

  /* =================================================================
     start
     ================================================================= */
  TG.Szenen = { Titel: Titel, Karte: Karte, Wahl: Wahl, Start: Start, Ergebnis: Ergebnis, FinaleStart: FinaleStart, Schritt: Schritt, Ende: Ende, Buch: Buch, Geschichte: Geschichte };

  function testStart() {
    if (!TG.PROBE) return false;
    var m1 = /[?&]modus=2/.test(Q); if (m1) TG.save.modus = 2;
    if (/[?&]alles=1/.test(Q)) { TG.MISSIONEN.forEach(function (m) { TG.REIHE.forEach(function (k, i) { if (i % 2 === 0 || m.id === "steg") merke(m.id, k); }); }); TG.save.gesehen = true; }
    var w = /[?&]wer=(\w\w)(?:,(\w\w))?/.exec(Q); if (w) { spieler[0] = w[1]; if (w[2]) spieler[1] = w[2]; }
    var mm = /[?&]mission=(\w+)/.exec(Q);
    if (mm) { var m = TG.mission(mm[1]); if (m && m !== TG.FINALE) { if (/[?&]start=1/.test(Q)) TG.go(Start(m)); else spiele(m, 0); return true; } }
    var sz = /[?&]szene=(\w+)/.exec(Q);
    if (sz) {
      var n = sz[1];
      if (n === "karte") { var kw = /[?&]wahl=(\d)/.exec(Q); if (kw) kartenWahl = Number(kw[1]); TG.go(Karte()); return true; }
      if (n === "wahl") { TG.go(Wahl(TG.MISSIONEN[0], /[?&]nr=1/.test(Q) ? 1 : 0)); return true; }
      if (n === "buch") { TG.go(Buch()); return true; }
      if (n === "ende") { TG.go(Ende()); return true; }
      if (n === "finale") { TG.go(FinaleStart()); return true; }
      if (n === "schritt") { var si = /[?&]schritt=(\d)/.exec(Q); TG.go(Schritt(si ? Number(si[1]) : 0)); return true; }
      if (n === "ergebnis") { TG.go(Ergebnis(TG.MISSIONEN[0])); return true; }
      if (n === "geschichte") { TG.go(Geschichte()); return true; }
    }
    return false;
  }

  /* the buttons beside the picture */
  function knoepfe() {
    var ton = document.getElementById("tg-ton"), voll = document.getElementById("tg-voll"), zu = document.getElementById("tg-zu");
    function tonText() { if (ton) ton.textContent = TG.tonAn ? "Ton aus" : "Ton an"; }
    tonText();
    if (ton) ton.addEventListener("click", function () { TG.tonAn = !TG.tonAn; TG.speichern(); tonText(); });
    function vollZeigen() {
      if (voll) voll.hidden = !(TG.touch && !TG.voll);
      if (zu) zu.hidden = !(TG.touch && TG.voll);
    }
    if (voll) voll.addEventListener("click", function () { TG.voll = true; vollZeigen(); TG.groesse(); TG.tastenFuer(TG.szene); });
    if (zu) zu.addEventListener("click", function () { TG.voll = false; vollZeigen(); TG.groesse(); TG.tastenFuer(TG.szene); });
    vollZeigen();
  }

  knoepfe();
  TG.los();
  if (!testStart()) TG.go(Titel());
})();
