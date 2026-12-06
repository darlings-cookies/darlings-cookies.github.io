/* =====================================================================
   Knobelfabrik · Raum 4 (Biscoff Break) · Spiel 20: «Die Kugelbahn»
   Auf Biscoffs Lochbrett ist eine Kugelbahn halb fertig. Das Kind setzt
   gerade Rohre und Kurven in die Lücken, dreht sie und testet: Kommt die
   Kugel vom Trichter in den Becher? Fällt sie heraus, sieht man wo, und
   kann umbauen. (Planen und Ursache-Wirkung, kein Test.)
   Jede Bahn wird aus einem zufälligen Weg gebaut, darum gibt es immer
   eine Lösung. Andere Wege, die auch ans Ziel führen, zählen genauso.
   Später: Kisten im Weg, mehr Lücken, Ersatzteile, die man nicht braucht,
   und eine Weiche, die zwei Kugeln abwechselnd in zwei Becher schickt.
   Schwierigkeit (eine Änderung pro Stufe): Bahnlänge, Lücken, Kisten,
   Brettgrösse, Ersatzteile, Weiche.
   ===================================================================== */
(function () {
  "use strict";
  var BC = window.Knobelfabrik;
  var DX = [0, 1, 0, -1], DY = [-1, 0, 1, 0];
  function gegen(d) { return (d + 2) % 4; }
  function bit(d) { return 1 << d; }
  var FORMEN = { gerade: [5, 10], kurve: [3, 6, 12, 9] };
  var NAME = { gerade: "Gerade", kurve: "Kurve" };
  var RAUM = "images/spiel/cn/ort-werkstatt.webp", KISTE = "images/spiel/dv/kiste.webp";

  /* a random path without crossing itself: from (x,y), first step in «erst» (or any), «len» cells, avoiding «belegt» */
  function suchWeg(api, C, R, x, y, len, belegt, erst) {
    var weg = [], besucht = {};
    besucht[x + "," + y] = 1;
    var schritte = 0;
    function frei(nx, ny) { return nx >= 0 && ny >= 0 && nx < C && ny < R && !besucht[nx + "," + ny] && !belegt[nx + "," + ny]; }
    function tief(cx, cy, tiefe) {
      if (++schritte > 4000) return false;
      if (tiefe === len) return true;
      var dirs = tiefe === 0 && erst !== undefined ? [erst] : api.mischen([0, 1, 2, 3]);
      for (var i = 0; i < dirs.length; i++) {
        var nx = cx + DX[dirs[i]], ny = cy + DY[dirs[i]];
        if (!frei(nx, ny)) continue;
        besucht[nx + "," + ny] = 1; weg.push({ x: nx, y: ny, d: dirs[i] });
        if (tief(nx, ny, tiefe + 1)) return true;
        weg.pop(); delete besucht[nx + "," + ny];
      }
      return false;
    }
    return tief(x, y, 0) ? weg : null;
  }

  /* build one board; returns null if it did not work out (the caller tries again) */
  function bauen(api, p) {
    var C = p.spalten, R = p.zeilen, belegt = {}, i;
    var sx = api.zahl(0, C - 1), sy = 0;
    if (api.rnd() < 0.35) { sx = 0; sy = api.zahl(0, R - 2); }
    belegt[sx + "," + sy] = 1;
    var zellen = {};                         // "x,y" -> {art, ...}
    function setze(x, y, z) { zellen[x + "," + y] = z; belegt[x + "," + y] = 1; }
    var start = { x: sx, y: sy }, ziele = [], weiche = null, loesung = [];
    function teileAus(weg, vonX, vonY) {      // pieces for the cells of a path (all but the last)
      var px = vonX, py = vonY;
      for (var j = 0; j < weg.length - 1; j++) {
        var c = weg[j], rein = c.d, raus = weg[j + 1].d, offen = bit(gegen(rein)) | bit(raus);
        var typ = rein === raus ? "gerade" : "kurve";
        loesung.push({ x: c.x, y: c.y, typ: typ, o: FORMEN[typ].indexOf(offen), offen: offen });
        px = c.x; py = c.y;
      }
    }
    if (!p.weiche) {
      var weg = suchWeg(api, C, R, sx, sy, p.laenge + 1, belegt);
      if (!weg) return null;
      start.d = weg[0].d;
      weg.forEach(function (c) { belegt[c.x + "," + c.y] = 1; });
      teileAus(weg, sx, sy);
      var g = weg[weg.length - 1]; ziele.push({ x: g.x, y: g.y, name: "" });
    } else {
      var stamm = suchWeg(api, C, R, sx, sy, p.laenge + 1, belegt);
      if (!stamm) return null;
      stamm.forEach(function (c) { belegt[c.x + "," + c.y] = 1; });
      start.d = stamm[0].d;
      teileAus(stamm, sx, sy);
      var w = stamm[stamm.length - 1], din = w.d, da = (din + 1) % 4, db = (din + 3) % 4;
      var la = api.zahl(2, 3), lb = api.zahl(2, 3);
      var wa = suchWeg(api, C, R, w.x, w.y, la, belegt, da);
      if (!wa) return null;
      wa.forEach(function (c) { belegt[c.x + "," + c.y] = 1; });
      var wb = suchWeg(api, C, R, w.x, w.y, lb, belegt, db);
      if (!wb) return null;
      wb.forEach(function (c) { belegt[c.x + "," + c.y] = 1; });
      weiche = { x: w.x, y: w.y, stamm: gegen(din), a: da, b: db };
      teileAus(wa, w.x, w.y); teileAus(wb, w.x, w.y);
      ziele.push({ x: wa[wa.length - 1].x, y: wa[wa.length - 1].y, name: "A" });
      ziele.push({ x: wb[wb.length - 1].x, y: wb[wb.length - 1].y, name: "B" });
    }
    /* which pieces are missing: prefer curves */
    var luecken = Math.min(p.luecken, loesung.length);
    var reihe = api.mischen(loesung.slice()).sort(function (a, b) { return (b.typ === "kurve") - (a.typ === "kurve"); });
    var weg2 = reihe.slice(0, luecken);
    if (api.rnd() < 0.5) weg2 = api.mischen(reihe).slice(0, luecken);
    var inventar = { gerade: 0, kurve: 0 };
    loesung.forEach(function (l) {
      if (weg2.indexOf(l) !== -1) { l.luecke = true; inventar[l.typ]++; }
      else zellen[l.x + "," + l.y] = { art: "rohr", typ: l.typ, o: l.o, fest: true };
    });
    for (i = 0; i < p.extra; i++) inventar[api.rnd() < 0.5 ? "gerade" : "kurve"]++;
    zellen[sx + "," + sy] = { art: "start", d: start.d };
    ziele.forEach(function (z) { zellen[z.x + "," + z.y] = { art: "ziel", name: z.name }; });
    if (weiche) zellen[weiche.x + "," + weiche.y] = { art: "weiche", stamm: weiche.stamm, a: weiche.a, b: weiche.b, zu: 0 };
    /* boxes on free cells, not on the solution and not next to the start's mouth */
    var frei = [];
    for (var yy = 0; yy < R; yy++) for (var xx = 0; xx < C; xx++) {
      var k = xx + "," + yy;
      if (zellen[k] || loesung.some(function (l) { return l.x === xx && l.y === yy; })) continue;
      frei.push(k);
    }
    api.mischen(frei).slice(0, p.hindernis).forEach(function (k) { zellen[k] = { art: "kiste" }; });
    return { C: C, R: R, zellen: zellen, start: start, ziele: ziele, weiche: weiche, loesung: loesung, inventar: inventar };
  }

  function offenVon(z) {
    if (!z) return 0;
    if (z.art === "rohr") return FORMEN[z.typ][z.o];
    if (z.art === "weiche") return bit(z.stamm) | bit(z.a) | bit(z.b);
    if (z.art === "ziel") return 15;
    return 0;
  }

  /* where a marble goes; returns {punkte:[[x,y]...], ende:"ziel"|"leer"|"falsch"|"rand"|"kiste", bei:{x,y}, ziel:index} */
  function rollen(b) {
    var x = b.start.x, y = b.start.y, d = b.start.d, punkte = [[x, y]];
    for (var n = 0; n < 200; n++) {
      var nx = x + DX[d], ny = y + DY[d];
      if (nx < 0 || ny < 0 || nx >= b.C || ny >= b.R) { punkte.push([x + DX[d] * 0.6, y + DY[d] * 0.6]); return { punkte: punkte, ende: "rand", bei: { x: x, y: y } }; }
      var z = b.zellen[nx + "," + ny], rein = gegen(d);
      if (!z || z.art === "start") { punkte.push([nx, ny]); return { punkte: punkte, ende: "leer", bei: { x: nx, y: ny } }; }
      if (z.art === "kiste") { punkte.push([x + DX[d] * 0.4, y + DY[d] * 0.4]); return { punkte: punkte, ende: "kiste", bei: { x: nx, y: ny } }; }
      if (z.art === "ziel") { punkte.push([nx, ny]); return { punkte: punkte, ende: "ziel", bei: { x: nx, y: ny }, ziel: b.ziele.findIndex(function (g) { return g.x === nx && g.y === ny; }) }; }
      var off = offenVon(z);
      if (!(off & bit(rein))) { punkte.push([x + DX[d] * 0.45, y + DY[d] * 0.45]); return { punkte: punkte, ende: "falsch", bei: { x: nx, y: ny } }; }
      punkte.push([nx, ny]);
      if (z.art === "weiche") {
        if (rein === z.stamm) { d = z.zu ? z.b : z.a; z.zu = 1 - z.zu; }
        else d = z.stamm;
      } else {
        for (var k = 0; k < 4; k++) if (k !== rein && (off & bit(k))) { d = k; break; }
      }
      x = nx; y = ny;
    }
    return { punkte: punkte, ende: "leer", bei: { x: x, y: y } };
  }

  var GRUND = { leer: "Hier fehlt noch ein Teil.", falsch: "Das Rohr hier ist anders gedreht. Die Kugel kommt nicht hinein.", rand: "Die Kugel ist vom Brett gerollt.", kiste: "Bumm! Da steht eine Kiste im Weg." };

  BC.spiel({
    id: "kugelbahn",
    fokus: "Vorausplanen, testen, verbessern",
    intro: ["«Meine Kugelbahn! Sie ist fast fertig. Also … halb. Ein bisschen halb.»",
            "«Setz die Teile in die Lücken, dreh sie, und dann: Testen! Wenn die Kugel rausfällt, bauen wir einfach um.»"],
    anleitung: ["Wähl ein Feld und drück die Leertaste: Ein Teil kommt hinein. Nochmal: Es dreht sich.", "Dann auf «Testen». Die Kugel muss vom Trichter in den Becher rollen."],
    stufen: BC.leiter({ spalten: 5, zeilen: 4, laenge: 4, luecken: 2, hindernis: 1, extra: 0, weiche: 0 }, [
      { luecken: 3 }, { laenge: 6 }, { hindernis: 3 }, { spalten: 6 }, { luecken: 4 }, { extra: 1 },
      { zeilen: 5 }, { laenge: 8 }, { luecken: 6 }, { hindernis: 5 }, { weiche: 1 }, { extra: 2 },
      { spalten: 7 }, { luecken: 8 }, { laenge: 10 }
    ]),
    runde: { versuche: 4, aufgaben: 4 },
    ueben: { versuche: 1 },
    tasten: { pfeile: "alle", leer: "Setzen" },

    versuch: function (api, p, fertig) {
      var b = null, versuch = 0;
      while (!b && versuch++ < 60) b = bauen(api, p);
      if (!b) b = bauen(api, { spalten: 5, zeilen: 4, laenge: 3, luecken: 2, hindernis: 0, extra: 0, weiche: 0 });
      var inv = { gerade: b.inventar.gerade, kurve: b.inventar.kurve };
      var typ = inv.kurve ? "kurve" : "gerade";
      var tests = 0, tipps = 0, phase = "bauen", meldung = "", meldungBis = 0, lauf = null, crash = null, ab = 0;
      var fokus = { zone: "brett", x: b.start.x, y: b.start.y, s: 0 };
      var SEITE = ["gerade", "kurve", "testen", "tipp", "leeren"];
      /* layout */
      var bx = 24, by = 62, bw = 560, bh = 500, cs = Math.floor(Math.min(bw / b.C, bh / b.R));
      var ox = bx + (bw - cs * b.C) / 2, oy = by + (bh - cs * b.R) / 2;
      function knopfPos(i) { return { x: 604, y: 74 + i * 70, w: 176, h: 58 }; }

      function z(x, y) { return b.zellen[x + "," + y]; }
      function sage(t, ms) { meldung = t; meldungBis = ms === Infinity ? Infinity : api.jetzt() + (ms || 2600); }
      function stillWennBleibt() { if (meldungBis === Infinity) { meldung = ""; meldungBis = 0; } }   // a message that waited for the next change
      function feld(x, y) {
        if (phase !== "bauen") return;
        var c = z(x, y);
        if (c && (c.fest || c.art !== "rohr")) { api.ton("sanft"); sage(c.art === "kiste" ? "Die Kiste bleibt, wo sie ist." : c.art === "rohr" ? "Dieses Teil ist festgeschraubt." : c.art === "start" ? "Das ist der Trichter. Hier startet die Kugel." : c.art === "weiche" ? "Die Weiche ist fest. Sie schickt die Kugeln abwechselnd nach links und rechts." : "Das ist ein Becher. Hier soll die Kugel ankommen."); return; }
        crash = null; stillWennBleibt();
        if (!c) {
          if (!inv[typ]) { var anders = typ === "kurve" ? "gerade" : "kurve"; if (inv[anders]) typ = anders; else { api.ton("sanft"); sage("Alle Teile sind verbaut. Dreh ein Teil weiter, dann kommt es zurück."); return; } }
          inv[typ]--; b.zellen[x + "," + y] = { art: "rohr", typ: typ, o: 0 }; api.ton("pop");
          return;
        }
        c.o++;
        if (c.o >= FORMEN[c.typ].length) { delete b.zellen[x + "," + y]; inv[c.typ]++; api.ton("klick"); sage(NAME[c.typ] + " zurück in die Kiste.", 1200); }
        else api.ton("tick");
      }
      function testen() {
        if (phase !== "bauen") return;
        tests++; crash = null; stillWennBleibt();
        if (b.weiche) z(b.weiche.x, b.weiche.y).zu = 0;
        var anzahl = b.weiche ? 2 : 1, laeufe = [];
        for (var i = 0; i < anzahl; i++) laeufe.push(rollen(b));
        if (b.weiche) z(b.weiche.x, b.weiche.y).zu = 0;
        phase = "rollt"; lauf = { laeufe: laeufe, i: 0 }; ab = api.jetzt(); api.ton("klick");
        naechsteKugel();
      }
      function naechsteKugel() {
        var L = lauf.laeufe[lauf.i], dauer = api.ruhig ? 300 : Math.max(500, L.punkte.length * 210);
        lauf.dauer = dauer; ab = api.jetzt();
        api.warte(dauer + 150, function () {
          if (L.ende !== "ziel") { phase = "bauen"; crash = L.bei; api.ton("sanft"); sage(GRUND[L.ende] + " Bau um und teste nochmal.", Infinity); if (api.auto) autoBauen(true); return; }
          api.ton("pop");
          lauf.i++;
          if (lauf.i < lauf.laeufe.length) { naechsteKugel(); return; }
          var getroffen = {}; lauf.laeufe.forEach(function (l) { getroffen[l.ziel] = 1; });
          if (Object.keys(getroffen).length < b.ziele.length) { phase = "bauen"; api.ton("sanft"); sage("Beide Kugeln sind im gleichen Becher gelandet. Die Weiche wechselt doch ab … schau, wohin sie zeigt.", Infinity); return; }
          geschafft();
        });
      }
      function geschafft() {
        phase = "fertig";
        var anteil = Math.max(0.5, (tests === 1 ? 1 : tests === 2 ? 0.85 : tests === 3 ? 0.72 : 0.62) - tipps * 0.12);
        fertig({ richtig: tests === 1 && !tipps, anteil: anteil, wert: b.loesung.length, text: tests === 1 ? "Beim ersten Test!" : "Geschafft!", info: { tests: tests, tipps: tipps, laenge: b.loesung.length } });
      }
      function tipp() {
        if (phase !== "bauen") return;
        /* fill in one missing piece of the planned way, turned the right way */
        var l = b.loesung.filter(function (s) { var c = z(s.x, s.y); return s.luecke && !(c && c.art === "rohr" && c.typ === s.typ && FORMEN[c.typ][c.o] === s.offen); })[0];
        if (!l) { sage("Die geplanten Lücken sind alle richtig. Teste mal!"); return; }
        var c = z(l.x, l.y);
        if (c && c.art === "rohr") { inv[c.typ]++; delete b.zellen[l.x + "," + l.y]; }
        if (!inv[l.typ]) {             // take it back from somewhere else
          var k = Object.keys(b.zellen).filter(function (kk) { var cc = b.zellen[kk]; return cc.art === "rohr" && !cc.fest && cc.typ === l.typ; })[0];
          if (k) { delete b.zellen[k]; inv[l.typ]++; }
        }
        if (inv[l.typ]) { inv[l.typ]--; b.zellen[l.x + "," + l.y] = { art: "rohr", typ: l.typ, o: l.o, tipp: true }; tipps++; api.ton("pop"); sage("Biscoff: «Psst, hier passt eine " + NAME[l.typ] + ". So herum!»"); fokus = { zone: "brett", x: l.x, y: l.y }; }
      }
      function leeren() {
        if (phase !== "bauen") return;
        Object.keys(b.zellen).forEach(function (k) { var c = b.zellen[k]; if (c.art === "rohr" && !c.fest) { inv[c.typ]++; delete b.zellen[k]; } });
        crash = null; api.ton("klick"); sage("Alles wieder in der Kiste.", 1200);
      }
      function seite(i) {
        var was = SEITE[i];
        if (was === "gerade" || was === "kurve") { typ = was; api.ton("tick"); }
        else if (was === "testen") testen();
        else if (was === "tipp") tipp();
        else leeren();
      }
      function autoBauen(nachFehler) {
        var falsch = !nachFehler && !api.trifft();
        api.warte(300, function () {
          b.loesung.forEach(function (l, j) {
            if (!l.luecke) return;
            var c = z(l.x, l.y);
            if (c && c.art === "rohr" && !c.fest) { inv[c.typ]++; delete b.zellen[l.x + "," + l.y]; }
            if (!inv[l.typ]) return;
            inv[l.typ]--;
            var o = l.o; if (falsch && j === b.loesung.indexOf(b.loesung.filter(function (s) { return s.luecke; })[0])) o = (o + 1) % FORMEN[l.typ].length;
            b.zellen[l.x + "," + l.y] = { art: "rohr", typ: l.typ, o: o };
          });
          api.warte(500, testen);
        });
      }

      api.taste(function (key, e) {
        if (phase !== "bauen") return;
        if (key === " ") { if (e.repeat) return; if (fokus.zone === "brett") feld(fokus.x, fokus.y); else seite(fokus.s); return; }
        api.ton("tick");
        if (fokus.zone === "brett") {
          if (key === "ArrowLeft") fokus.x = Math.max(0, fokus.x - 1);
          else if (key === "ArrowUp") fokus.y = Math.max(0, fokus.y - 1);
          else if (key === "ArrowDown") fokus.y = Math.min(b.R - 1, fokus.y + 1);
          else if (key === "ArrowRight") { if (fokus.x < b.C - 1) fokus.x++; else fokus = { zone: "seite", s: 2, x: fokus.x, y: fokus.y }; }
        } else {
          if (key === "ArrowUp") fokus.s = Math.max(0, fokus.s - 1);
          else if (key === "ArrowDown") fokus.s = Math.min(SEITE.length - 1, fokus.s + 1);
          else if (key === "ArrowLeft") fokus = { zone: "brett", x: b.C - 1, y: Math.min(b.R - 1, fokus.y || 0), s: fokus.s };
        }
      });
      api.tipp(function (x, y) {
        if (phase !== "bauen") return;
        if (api.drin(x, y, ox, oy, cs * b.C, cs * b.R)) { var gx = Math.floor((x - ox) / cs), gy = Math.floor((y - oy) / cs); fokus = { zone: "brett", x: gx, y: gy }; feld(gx, gy); return; }
        for (var i = 0; i < SEITE.length; i++) { var k = knopfPos(i); if (api.drin(x, y, k.x, k.y, k.w, k.h)) { fokus = { zone: "seite", s: i }; seite(i); return; } }
      });

      /* ---------- drawing ---------- */
      var ctx = api.ctx;
      function rohr(cx, cy, s, offen, farbe, fest) {
        var r = s * 0.17, h = s / 2;
        function teil(dicke, col) {
          ctx.strokeStyle = col; ctx.lineWidth = dicke; ctx.lineCap = "butt";
          var dirs = []; for (var d = 0; d < 4; d++) if (offen & bit(d)) dirs.push(d);
          if (dirs.length === 2 && (dirs[1] - dirs[0]) % 2 !== 0) {         // a curve: arc around the shared corner
            var d1 = dirs[0], d2 = dirs[1];
            var kx = cx + (DX[d1] + DX[d2]) * h, ky = cy + (DY[d1] + DY[d2]) * h;
            var a1 = Math.atan2(cy + DY[d1] * h - ky, cx + DX[d1] * h - kx), a2 = Math.atan2(cy + DY[d2] * h - ky, cx + DX[d2] * h - kx);
            var diff = a2 - a1; while (diff > Math.PI) diff -= Math.PI * 2; while (diff < -Math.PI) diff += Math.PI * 2;
            ctx.beginPath(); ctx.arc(kx, ky, h, a1, a1 + diff, diff < 0); ctx.stroke();
          } else dirs.forEach(function (dd) { ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + DX[dd] * h, cy + DY[dd] * h); ctx.stroke(); });
          if (dirs.length !== 2 || (dirs[1] - dirs[0]) % 2 === 0) { ctx.beginPath(); ctx.arc(cx, cy, dicke / 2, 0, Math.PI * 2); ctx.fillStyle = col; ctx.fill(); }
        }
        teil(r * 2 + 8, "#3A1D12"); teil(r * 2, farbe || "#E0A93B");
        teil(r * 0.6, "rgba(255,255,255,0.35)");
        if (fest) [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(function (q) { api.form("kreis", cx + q[0] * s * 0.36, cy + q[1] * s * 0.36, 4, "#9AA3AD", { dicke: 2 }); });
      }
      function becher(cx, cy, s, name) {
        if (api.bereit(api.bild("images/knobel/dinge/becher.webp"))) {     // the painted cup, with a star so the goal is clear
          api.bildMalen("images/knobel/dinge/becher.webp", cx - s * 0.42, cy - s * 0.42, s * 0.84, s * 0.8);
          api.form("stern", cx, cy + s * 0.08, s * 0.12, "#F2B632", { dicke: 2 });
          if (name) api.text(name, cx + s * 0.36, cy - s * 0.32, { size: 20, font: "display" });
          return;
        }
        ctx.fillStyle = "#8FA24B"; ctx.strokeStyle = "#3A1D12"; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.moveTo(cx - s * 0.32, cy - s * 0.22); ctx.lineTo(cx + s * 0.32, cy - s * 0.22); ctx.lineTo(cx + s * 0.24, cy + s * 0.3); ctx.lineTo(cx - s * 0.24, cy + s * 0.3); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#4F5D24"; ctx.beginPath(); ctx.ellipse(cx, cy - s * 0.22, s * 0.32, s * 0.08, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        api.form("stern", cx, cy + s * 0.06, s * 0.11, "#F2B632", { dicke: 2 });
        if (name) api.text(name, cx + s * 0.36, cy - s * 0.32, { size: 20, font: "display" });
      }
      function kugel(x, y, r) {
        var g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.35, r * 0.1, x, y, r);
        g.addColorStop(0, "#FFFFFF"); g.addColorStop(0.35, "#E8616B"); g.addColorStop(1, "#8E1F2E");
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
        ctx.lineWidth = 3; ctx.strokeStyle = "#3A1D12"; ctx.stroke();
      }
      function mitte(x, y) { return [ox + x * cs + cs / 2, oy + y * cs + cs / 2]; }

      api.zeichne(function (c2, now) {
        api.hintergrund(RAUM, 0.5);
        api.text(b.weiche ? "Zwei Kugeln, zwei Becher!" : "Vom Trichter in den Becher!", 304, 32, { size: 22, font: "display", platte: true });
        /* the pegboard */
        api.karte(ox - 12, oy - 12, cs * b.C + 24, cs * b.R + 24, { fill: "#E9C99A", radius: 16 });
        for (var yy = 0; yy < b.R; yy++) for (var xx = 0; xx < b.C; xx++) {
          var m = mitte(xx, yy), c = z(xx, yy);
          ctx.fillStyle = "rgba(120,80,40,0.25)";
          for (var hx = -1; hx <= 1; hx += 2) for (var hy = -1; hy <= 1; hy += 2) { ctx.beginPath(); ctx.arc(m[0] + hx * cs * 0.3, m[1] + hy * cs * 0.3, 3, 0, Math.PI * 2); ctx.fill(); }
          ctx.strokeStyle = "rgba(120,80,40,0.25)"; ctx.lineWidth = 1.5; ctx.strokeRect(ox + xx * cs, oy + yy * cs, cs, cs);
          if (crash && crash.x === xx && crash.y === yy) { ctx.fillStyle = "rgba(242,182,50,0.45)"; ctx.fillRect(ox + xx * cs + 2, oy + yy * cs + 2, cs - 4, cs - 4); }
          if (!c) {
            if (api.hilfe && now > 4000) { var l = b.loesung.filter(function (s) { return s.x === xx && s.y === yy; })[0]; if (l) { ctx.save(); ctx.globalAlpha = 0.28; rohr(m[0], m[1], cs, l.offen, "#FFFFFF"); ctx.restore(); } }
            continue;
          }
          if (c.art === "kiste") api.bildMalen(KISTE, ox + xx * cs + cs * 0.08, oy + yy * cs + cs * 0.12, cs * 0.84, cs * 0.76);
          else if (c.art === "rohr") rohr(m[0], m[1], cs, FORMEN[c.typ][c.o], c.fest ? "#C9A06A" : c.tipp ? "#9FD08A" : "#F2B632", c.fest);
          else if (c.art === "weiche") {
            rohr(m[0], m[1], cs, bit(c.stamm) | bit(c.a) | bit(c.b), "#C9A06A", true);
            var zd = c.zu ? c.b : c.a; ctx.strokeStyle = "#D94B3B"; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(m[0], m[1]); ctx.lineTo(m[0] + DX[zd] * cs * 0.34, m[1] + DY[zd] * cs * 0.34); ctx.stroke();
            api.form("kreis", m[0], m[1], 7, "#D94B3B", { dicke: 2 });
          } else if (c.art === "start") {
            rohr(m[0], m[1], cs, bit(c.d), "#C9A06A", false);
            if (!api.bildMalen("images/knobel/dinge/trichter.webp", m[0] - cs * 0.38, m[1] - cs * 0.42, cs * 0.76, cs * 0.6)) {
              ctx.fillStyle = "#4A86C5"; ctx.strokeStyle = "#3A1D12"; ctx.lineWidth = 4;
              ctx.beginPath(); ctx.moveTo(m[0] - cs * 0.3, m[1] - cs * 0.3); ctx.lineTo(m[0] + cs * 0.3, m[1] - cs * 0.3); ctx.lineTo(m[0] + cs * 0.1, m[1] + cs * 0.08); ctx.lineTo(m[0] - cs * 0.1, m[1] + cs * 0.08); ctx.closePath(); ctx.fill(); ctx.stroke();
            }
            if (phase === "bauen") kugel(m[0], m[1] - cs * 0.2, cs * 0.12);
          } else if (c.art === "ziel") becher(m[0], m[1], cs, c.name);
        }
        /* focus */
        if (phase === "bauen" && fokus.zone === "brett") { ctx.strokeStyle = "#FFE14A"; ctx.lineWidth = 6; api.rund(ox + fokus.x * cs + 3, oy + fokus.y * cs + 3, cs - 6, cs - 6, 10); ctx.stroke(); ctx.strokeStyle = "#3A1D12"; ctx.lineWidth = 2; ctx.stroke(); }
        /* the rolling marble */
        if (phase === "rollt" && lauf) {
          var L = lauf.laeufe[lauf.i], t = Math.min(1, (now - ab) / lauf.dauer), P = L.punkte, f = t * (P.length - 1), i0 = Math.min(P.length - 2, Math.floor(f)), u = f - i0;
          var a0 = mitte(P[i0][0], P[i0][1]), a1 = mitte(P[i0 + 1][0], P[i0 + 1][1]);
          kugel(a0[0] + (a1[0] - a0[0]) * u, a0[1] + (a1[1] - a0[1]) * u, cs * 0.13);
        }
        /* the side: pieces and buttons */
        SEITE.forEach(function (was, i) {
          var k = knopfPos(i), an = fokus.zone === "seite" && fokus.s === i && phase === "bauen";
          if (was === "gerade" || was === "kurve") {
            api.karte(k.x, k.y, k.w, k.h, { fill: typ === was ? "#FFF0C2" : "#FFFFFF", fokus: an, radius: 14 });
            if (!api.bildMalen("images/knobel/dinge/rohr-" + (was === "gerade" ? "gerade" : "bogen") + ".webp", k.x + 8, k.y + 8, 52, k.h - 16)) { ctx.save(); rohr(k.x + 32, k.y + k.h / 2, 46, was === "gerade" ? 10 : 6, "#F2B632"); ctx.restore(); }
            api.text(NAME[was], k.x + 104, k.y + 20, { size: 18 });
            api.text("× " + inv[was], k.x + 104, k.y + 42, { size: 20, font: "display" });
            if (typ === was) api.form("stern", k.x + k.w - 14, k.y + 12, 9, "#F2B632", { dicke: 2 });
          } else api.knopf(k.x, k.y, k.w, k.h, was === "testen" ? "Testen!" : was === "tipp" ? "Tipp" : "Alles weg", { fokus: an, size: 20, fill: was === "testen" ? (an ? "#FFE14A" : "#F2B632") : undefined });
        });
        api.bildMalen("images/spiel/bb/biscoff-schraubt.webp", 610, 430, 170, 160);
        api.text("Tests: " + tests, 694, 424, { size: 17 });
        if (meldung && now < meldungBis) api.text(meldung, 300, 560, { size: 19, max: 470, platte: true });
      });

      api.sag(api.hilfe ? "Die blassen Teile zeigen, was in die Lücken gehört. Setz sie hinein und teste!" : "Lücken füllen, drehen, testen. Pfeile bewegen, Leertaste setzt und dreht.");
      if (api.auto) autoBauen(false);
    },

    auswertung: function (stats) {
      var erste = stats.versuche.filter(function (r) { return r.info.tests === 1; }).length;
      var tests = stats.versuche.reduce(function (s, r) { return s + r.info.tests; }, 0);
      var laengste = stats.versuche.reduce(function (m, r) { return Math.max(m, r.info.laenge); }, 0);
      return {
        zeilen: [stats.n + " Kugelbahnen gebaut.", erste + (erste === 1 ? " davon lief" : " davon liefen") + " schon beim ersten Test.", "Getestet hast du " + tests + " Mal. Testen und umbauen gehört dazu!"],
        bestes: { wert: laengste, text: "Längste Bahn: " + laengste + " Teile", hoeher: true }
      };
    }
  });
})();
