/* =====================================================================
   Knobelfabrik · Raum 4 (Biscoff Break) · Spiel 23: «Maschinen-Code»
   Biscoffs Tresor-Maschine hat einen geheimen Code aus Formen. Das Kind
   probiert einen Code, die Maschine gibt Hinweise, und mit jedem Versuch
   lässt sich mehr herausfinden (Schlussfolgern, kein Test).
   Zwei Varianten mit eigenem Fortschritt:
     «feld»    Hinweis zu jedem Feld: ✓ richtig hier, ↔ kommt vor, aber
               woanders, ✕ kommt nicht vor (wie bei Wörter-Rätseln)
     «zahlen»  nur zwei Zahlen: wie viele am richtigen Platz, wie viele
               richtig, aber am falschen Platz (schwieriger)
   Die Hinweise sind immer eindeutig; mit genug Versuchen lässt sich der
   Code sicher herausfinden. Formen haben verschiedene Umrisse, damit
   nichts nur an der Farbe hängt.
   Schwierigkeit (eine Änderung pro Stufe): ein Start-Tipp, Anzahl
   Formen, Länge, Notizen (durchgestrichene Formen), doppelte Formen,
   Anzahl Versuche.
   ===================================================================== */
(function () {
  "use strict";
  var BC = window.Knobelfabrik;
  var SYM = [
    { f: "stern", c: "#F2B632", name: "Stern", art: "Der" }, { f: "herz", c: "#D94B3B", name: "Herz", art: "Das" },
    { f: "kreis", c: "#4A86C5", name: "Kreis", art: "Der" }, { f: "dreieck", c: "#5FA04A", name: "Dreieck", art: "Das" },
    { f: "quadrat", c: "#9B6BC4", name: "Quadrat", art: "Das" }, { f: "raute", c: "#E8833A", name: "Raute", art: "Die" },
    { f: "tropfen", c: "#3FB3B0", name: "Tropfen", art: "Der" }
  ];
  var RAUM = "images/spiel/cn/ort-werkstatt.webp";

  function bewerte(versuch, code) {
    var n = code.length, mark = [], exakt = 0, rest = {}, i;
    for (i = 0; i < n; i++) { if (versuch[i] === code[i]) { mark[i] = "ja"; exakt++; } else rest[code[i]] = (rest[code[i]] || 0) + 1; }
    var anders = 0;
    for (i = 0; i < n; i++) {
      if (mark[i]) continue;
      if (rest[versuch[i]]) { mark[i] = "anders"; rest[versuch[i]]--; anders++; } else mark[i] = "nein";
    }
    return { mark: mark, exakt: exakt, anders: anders };
  }
  function alle(p) {
    var out = [];
    (function bau(pre) {
      if (pre.length === p.laenge) { out.push(pre); return; }
      for (var s = 0; s < p.symbole; s++) { if (!p.doppelt && pre.indexOf(s) !== -1) continue; bau(pre.concat([s])); }
    })([]);
    return out;
  }
  function passt(kand, zeilen, modus) {
    return zeilen.every(function (z) {
      var b = bewerte(z.code, kand);
      if (modus === "zahlen") return b.exakt === z.b.exakt && b.anders === z.b.anders;
      return b.mark.join() === z.b.mark.join();
    });
  }

  BC.spiel({
    id: "maschinencode",
    fokus: "Aus Hinweisen logisch schliessen",
    intro: ["«Meine Tresor-Maschine hat einen geheimen Code. Ich habe ihn … vergessen. Hoppla.»",
            "«Probier einen Code! Die Maschine sagt dir, was stimmt. Mit jedem Versuch weisst du mehr.»"],
    anleitung: ["Pfeile links und rechts: Feld wählen. Pfeile hoch und runter: Form wechseln.", "Leertaste: Code prüfen. ✓ richtig hier, ↔ kommt vor, aber woanders, ✕ kommt nicht vor."],
    varianten: [{ id: "feld", name: "Hinweis pro Feld" }, { id: "zahlen", name: "Nur Zahlen" }],
    stufen: BC.leiter({ laenge: 3, symbole: 4, doppelt: 0, notizen: 1, versuche: 8, tipp: 1 }, [
      { tipp: 0 }, { symbole: 5 }, { laenge: 4 }, { notizen: 0 }, { symbole: 6 }, { doppelt: 1 },
      { versuche: 7 }, { laenge: 5 }, { symbole: 7 }, { versuche: 6 }
    ]),
    runde: { versuche: 4, aufgaben: 4 },
    ueben: { versuche: 1 },
    tasten: { pfeile: "alle", leer: "Prüfen" },

    versuch: function (api, p, fertig) {
      var modus = api.variante === "zahlen" ? "zahlen" : "feld";
      var max = p.versuche + (api.hilfe ? 2 : 0);
      var kandidaten = alle(p), code = api.wahl(kandidaten);
      var zeilen = [], jetzt = [], fokus = 0, phase = "raten", meldung = "", meldungBis = 0, geloest = false;
      for (var i = 0; i < p.laenge; i++) jetzt.push(-1);
      /* a free clue at the start (low levels): a shape that is not in the code */
      var weg = [];
      for (var s = 0; s < p.symbole; s++) if (code.indexOf(s) === -1) weg.push(s);
      var tipp = (p.tipp || api.hilfe) && weg.length ? api.wahl(weg) : -1;
      var PRUEF = { x: 566, y: 470, w: 200, h: 58 };

      function sage(t, ms) { meldung = t; meldungBis = api.jetzt() + (ms || 2600); }
      function nichtDabei() {                    // shapes the hints already ruled out (for the notes)
        var raus = {};
        if (tipp >= 0) raus[tipp] = 1;
        if (modus !== "feld") return raus;
        zeilen.forEach(function (z) {
          z.code.forEach(function (sy, k) {
            if (z.b.mark[k] !== "nein") return;
            var sonst = z.code.some(function (s2, k2) { return s2 === sy && z.b.mark[k2] !== "nein"; });
            if (!sonst) raus[sy] = 1;
          });
        });
        return raus;
      }
      function wechsel(d) {
        if (phase !== "raten") return;
        var v = jetzt[fokus];
        v = v < 0 ? (d > 0 ? 0 : p.symbole - 1) : (v + d + p.symbole) % p.symbole;
        jetzt[fokus] = v; api.ton("tick");
      }
      function pruefen() {
        if (phase !== "raten") return;
        var leer = jetzt.indexOf(-1);
        if (leer !== -1) { fokus = leer; api.ton("sanft"); sage("Da fehlt noch eine Form."); return; }
        if (!p.doppelt) {
          var doppelt = jetzt.some(function (x, k) { return jetzt.indexOf(x) !== k; });
          if (doppelt) { api.ton("sanft"); sage("In diesem Code kommt jede Form nur einmal vor."); return; }
        }
        var b = bewerte(jetzt, code);
        zeilen.push({ code: jetzt.slice(), b: b });
        api.ton(b.exakt === p.laenge ? "gut" : "klick");
        if (b.exakt === p.laenge) { geloest = true; phase = "auf"; api.warte(1200, ende); return; }
        if (zeilen.length >= max) { phase = "auf"; api.warte(900, ende); return; }
        fokus = 0;
        if (api.auto) api.warte(400, autoRaten);
      }
      function ende() {
        var k = zeilen.length, gut = Math.max(2, p.versuche - 2);
        var anteil = geloest ? (k <= gut ? 1 : 0.8) : 0.35;
        var codeText = code.map(function (x) { return SYM[x].name; }).join(", ");
        fertig({
          richtig: geloest && k <= gut, anteil: anteil, wert: geloest ? k : 0, text: geloest ? (k === 1 ? "Volltreffer!" : "Code geknackt!") : "Nicht geknackt",
          info: { geloest: geloest, versuche: k, laenge: p.laenge },
          loesung: !geloest,          // not cracked: the code stays on the safe until «Weiter»; cracked (in many tries): nothing to look at
          erklaerung: geloest ? "Geknackt in " + k + " Versuchen! Tipp für das nächste Mal: Probier so, dass jeder Versuch etwas Neues verrät." :
            "Der Code war: " + codeText + ". Tipp: Behalte, was schon sicher ist, und tausche nur die anderen Felder."
        });
      }
      function autoRaten() {
        if (phase !== "raten") return;
        var moegl = kandidaten.filter(function (kd) { return passt(kd, zeilen, modus); });
        var wahl = api.trifft() && moegl.length ? api.wahl(moegl) : api.wahl(kandidaten);
        jetzt = wahl.slice();
        api.warte(300, pruefen);
      }

      api.taste(function (key, e) {
        if (phase !== "raten") return;
        if (key === " ") { if (!e.repeat) pruefen(); return; }
        if (key === "ArrowLeft") { fokus = Math.max(0, fokus - 1); api.ton("tick"); }
        else if (key === "ArrowRight") { fokus = Math.min(p.laenge - 1, fokus + 1); api.ton("tick"); }
        else if (key === "ArrowUp") wechsel(1);
        else if (key === "ArrowDown") wechsel(-1);
      });

      /* layout */
      var rowH = Math.min(62, 440 / max), x0 = 70, y0 = 90;
      var sz = Math.min(58, 300 / p.laenge, rowH - 6), gap = 8;
      function slotX(k) { return x0 + k * (sz + gap); }
      var palX = 566, palY = 106;
      api.tipp(function (tx, ty) {
        if (phase !== "raten") return;
        if (api.drin(tx, ty, PRUEF.x, PRUEF.y, PRUEF.w, PRUEF.h)) { pruefen(); return; }
        var yr = y0 + zeilen.length * rowH;
        for (var k = 0; k < p.laenge; k++) if (api.drin(tx, ty, slotX(k), yr, sz, sz)) { if (fokus === k) wechsel(1); fokus = k; return; }
        for (var sy = 0; sy < p.symbole; sy++) {
          var px = palX + (sy % 4) * 50, py = palY + Math.floor(sy / 4) * 52;
          if (api.drin(tx, ty, px, py, 46, 46)) { jetzt[fokus] = sy; api.ton("pop"); if (fokus < p.laenge - 1) fokus++; return; }
        }
      });

      var ctx = api.ctx;
      function marke(art, x, y, r) {
        var col = art === "ja" ? "#7DBE5A" : art === "anders" ? "#F2B632" : "#C9BBA8";
        api.form("kreis", x, y, r, col, { dicke: 2 });
        api.text(art === "ja" ? "✓" : art === "anders" ? "↔" : "✕", x, y + 1, { size: r * 1.2, farbe: "#3A1D12" });
      }
      api.zeichne(function (c2, now) {
        api.hintergrund(RAUM, 0.5);
        /* the safe machine */
        api.karte(30, 60, 500, 510, { fill: "#6B4A35", radius: 20 });
        ctx.fillStyle = "#4A3226"; api.rund(46, 76, 468, 478, 14); ctx.fill();
        api.text("Tresor-Maschine", 280, 40, { size: 24, font: "display", platte: true });
        api.bildMalen("images/knobel/dinge/tresor.webp", 112, 6, 58, 50);     // the painted safe beside the title
        for (var r = 0; r < max; r++) {
          var y = y0 + r * rowH, z = zeilen[r], aktiv = r === zeilen.length && phase === "raten";
          for (var k = 0; k < p.laenge; k++) {
            var x = slotX(k), sy = z ? z.code[k] : aktiv ? jetzt[k] : -1;
            api.karte(x, y, sz, sz * 0.92, { fill: aktiv ? "#FFF6E1" : z ? "#F3E6CF" : "rgba(255,246,225,0.18)", radius: 10, schatten: false, dicke: 3, fokus: aktiv && fokus === k });
            if (sy >= 0) api.form(SYM[sy].f, x + sz / 2, y + sz * 0.46, sz * 0.3, SYM[sy].c, { dicke: 3 });
            else if (aktiv) api.text("?", x + sz / 2, y + sz * 0.46, { size: sz * 0.5, farbe: "#B79A86", font: "display" });
            if (z && modus === "feld") marke(z.b.mark[k], x + sz - 6, y + 4, Math.min(12, sz * 0.22));
          }
          if (z && modus === "zahlen") {
            var fx = slotX(p.laenge) + 8;
            marke("ja", fx + 12, y + sz * 0.46, 13); api.text(String(z.b.exakt), fx + 38, y + sz * 0.46, { size: 22, farbe: "#FFF6E1", font: "display" });
            marke("anders", fx + 72, y + sz * 0.46, 13); api.text(String(z.b.anders), fx + 98, y + sz * 0.46, { size: 22, farbe: "#FFF6E1", font: "display" });
          }
          if (!z && !aktiv) api.text(String(r + 1), x0 - 22, y + sz * 0.46, { size: 16, farbe: "rgba(255,246,225,0.5)" });
        }
        /* solved / revealed */
        if (phase === "auf") {
          api.karte(70, 250, 420, 120, { fill: geloest ? "#DFF2C8" : "#FFF0C2", radius: 18 });
          api.text(geloest ? "Klick! Der Tresor ist offen." : "Der Code war:", 280, 282, { size: 22, font: "display" });
          code.forEach(function (sy2, k2) { api.form(SYM[sy2].f, 280 + (k2 - (p.laenge - 1) / 2) * 52, 334, 18, SYM[sy2].c, { dicke: 3 }); });
        }
        /* the side: shapes, notes, legend, button */
        api.karte(548, 60, 236, 396, { fill: "#FFF6E1", radius: 16 });
        api.text("Formen im Spiel", 666, 82, { size: 18 });
        var raus = p.notizen || api.hilfe ? nichtDabei() : (tipp >= 0 ? (function () { var o = {}; o[tipp] = 1; return o; })() : {});
        for (var sy3 = 0; sy3 < p.symbole; sy3++) {
          var px = palX + (sy3 % 4) * 50, py = palY + Math.floor(sy3 / 4) * 52;
          api.karte(px, py, 46, 46, { fill: "#FFFFFF", radius: 10, schatten: false, dicke: 2 });
          api.form(SYM[sy3].f, px + 23, py + 23, 15, SYM[sy3].c, { dicke: 2 });
          if (raus[sy3]) { ctx.strokeStyle = "#3A1D12"; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(px + 6, py + 6); ctx.lineTo(px + 40, py + 40); ctx.stroke(); }
        }
        var ly = 252;
        if (tipp >= 0) { api.text("Tipp: " + SYM[tipp].art + " " + SYM[tipp].name + " ist nicht dabei.", 666, ly, { size: 15, max: 210 }); ly += 36; }
        if (p.doppelt) { api.text("Formen können doppelt vorkommen.", 666, ly, { size: 15, max: 210 }); ly += 36; }
        else { api.text("Jede Form höchstens einmal.", 666, ly, { size: 15, max: 210 }); ly += 30; }
        marke("ja", 576, ly + 6, 11); api.text("richtig hier", 596, ly + 6, { size: 15, align: "left" });
        marke("anders", 576, ly + 34, 11); api.text("kommt vor, woanders", 596, ly + 34, { size: 15, align: "left" });
        if (modus === "feld") { marke("nein", 576, ly + 62, 11); api.text("kommt nicht vor", 596, ly + 62, { size: 15, align: "left" }); }
        api.text(phase === "raten" ? "Versuch " + Math.min(max, zeilen.length + 1) + " von " + max : zeilen.length + (zeilen.length === 1 ? " Versuch" : " Versuche"), 666, 436, { size: 17 });
        api.knopf(PRUEF.x, PRUEF.y, PRUEF.w, PRUEF.h, "Prüfen!", { size: 22, fill: "#F2B632" });
        api.bildMalen("images/spiel/bb/biscoff-kurbelt.webp", 600, 530, 90, 70);
        if (meldung && now < meldungBis) api.text(meldung, 280, 556, { size: 19, max: 440, platte: true });
      });
      api.sag(modus === "zahlen" ? "Hinweise als Zahlen: ✓ wie viele am richtigen Platz, ↔ wie viele richtig, aber woanders." : "✓ richtig hier, ↔ kommt vor, aber woanders, ✕ kommt nicht vor.");
      if (api.auto) api.warte(500, autoRaten);
    },

    auswertung: function (stats) {
      var geknackt = stats.versuche.filter(function (r) { return r.info.geloest; });
      var wenigste = geknackt.reduce(function (m, r) { return Math.min(m, r.info.versuche); }, 99);
      return {
        zeilen: [geknackt.length + " von " + stats.n + " Codes geknackt."],
        bestes: geknackt.length ? { wert: wenigste, text: "Code geknackt in " + wenigste + (wenigste === 1 ? " Versuch" : " Versuchen"), hoeher: false } : null
      };
    }
  });
})();
