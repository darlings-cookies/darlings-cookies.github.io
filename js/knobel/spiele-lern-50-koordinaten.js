/* =====================================================================
   Schulzimmer · Mathe · Spiel 50: «Schatzkarte»
   Raster und Koordinaten: Zeilen A–E (von oben nach unten), Spalten 1–5.
   «In welchem Feld ist der Stern?» oder «Setz das Herz in C4».
   Nur tippen oder Pfeiltasten und Leertaste.
   Schwierigkeit: Raster 3×3, 4×4, 5×5, dann mehr Zeichen und Aufträge.
   ===================================================================== */
(function () {
  "use strict";
  var BC = window.Knobelfabrik, KM = window.KnobelMathe;
  if (!BC || !KM) return;
  var ZEILEN = "ABCDE";
  var ZEICHEN = [
    { form: "stern", farbe: "#F2B632", der: "der Stern", den: "den Stern", name: "Stern" },
    { form: "herz", farbe: "#E4573D", der: "das Herz", den: "das Herz", name: "Herz" },
    { form: "kreis", farbe: "#5B8FD6", der: "der Kreis", den: "den Kreis", name: "Kreis" },
    { form: "dreieck", farbe: "#7BC86C", der: "das Dreieck", den: "das Dreieck", name: "Dreieck" },
    { form: "quadrat", farbe: "#B07CD6", der: "das Quadrat", den: "das Quadrat", name: "Quadrat" },
    { form: "kreuz", farbe: "#3A1D12", der: "das Kreuz", den: "das Kreuz", name: "Kreuz" },
    { form: "raute", farbe: "#E98A2E", der: "die Raute", den: "die Raute", name: "Raute" }
  ];
  function feldName(z, s) { return ZEILEN[z] + (s + 1); }

  /* the task (pure): { n, zeichen: [{ z, s, k }], modus, … } */
  function aufgabe(p, variante, R) {
    var st = p.st, n = Math.min(5, 3 + st), alle = [];
    for (var z = 0; z < n; z++) for (var s = 0; s < n; s++) alle.push([z, s]);
    alle = R.mischen(alle);
    if (variante === "setzen") {
      var auftraege = st >= 4 ? 3 : st >= 3 ? 2 : 1, ks = R.mischen(ZEICHEN.slice()).slice(0, auftraege);
      return { modus: "setzen", n: n, auftraege: ks.map(function (k, i) { return { k: k, z: alle[i][0], s: alle[i][1] }; }) };
    }
    var anz = st === 0 ? 1 : st === 1 ? 3 : 5, ks2 = R.mischen(ZEICHEN.slice()).slice(0, anz);
    var zeichen = ks2.map(function (k, i) { return { k: k, z: alle[i][0], s: alle[i][1] }; });
    var ziel = zeichen[0], umgekehrt = st >= 3 && R.rnd() < 0.5;
    if (umgekehrt) {
      var opt = R.mischen(zeichen.slice(0, Math.min(4, zeichen.length)).map(function (x) { return x.k; }));
      while (opt.length < 4) { var neu = R.wahl(ZEICHEN); if (opt.indexOf(neu) === -1) opt.push(neu); }
      return { modus: "was", n: n, zeichen: zeichen, ziel: ziel, frage: "Was ist im Feld " + feldName(ziel.z, ziel.s) + "?", optionen: opt.map(function (k) { return k.name; }), richtig: ziel.k.name, k: opt };
    }
    var richtig = feldName(ziel.z, ziel.s), cand = [];
    if (ziel.s < n && ziel.z < n && ziel.s !== ziel.z) cand.push(feldName(ziel.s, ziel.z));      // rows and columns swapped
    [[0, 1], [0, -1], [1, 0], [-1, 0], [1, 1], [-1, -1]].forEach(function (d) {
      var z2 = ziel.z + d[0], s2 = ziel.s + d[1]; if (z2 >= 0 && s2 >= 0 && z2 < n && s2 < n) cand.push(feldName(z2, s2));
    });
    var opt2 = [richtig];
    R.mischen(cand).forEach(function (c) { if (opt2.length < 4 && opt2.indexOf(c) === -1) opt2.push(c); });
    while (opt2.length < 4) { var c2 = feldName(R.zahl(0, n - 1), R.zahl(0, n - 1)); if (opt2.indexOf(c2) === -1) opt2.push(c2); }
    return { modus: "wo", n: n, zeichen: zeichen, ziel: ziel, frage: "In welchem Feld ist " + ziel.k.der + "?", optionen: R.mischen(opt2), richtig: richtig };
  }
  KM.gen = KM.gen || {};
  KM.gen.koordinaten = aufgabe;

  BC.spiel({
    id: "koordinaten",
    fokus: "Raster und Koordinaten",
    intro: ["Eine Schatzkarte! Jedes Feld hat einen Namen: zuerst der Buchstabe der Zeile, dann die Zahl der Spalte.", "C4 heisst: Zeile C, Spalte 4."],
    anleitung: ["Buchstabe = Zeile (von oben nach unten), Zahl = Spalte (von links nach rechts).", "Tipp auf die Antwort oder ins Feld. Oder: Pfeiltasten und Leertaste."],
    varianten: [{ id: "finden", name: "Feld finden" }, { id: "setzen", name: "Zeichen setzen" }],
    stufen: BC.leiter({ st: 0 }, [{ st: 1 }, { st: 2 }, { st: 3 }, { st: 4 }]),
    tasten: { pfeile: false, leer: false },
    bilder: ["images/knobel/schulzimmer/zimmer.webp", "images/knobel/dinge/karte-schatz.webp"],

    versuch: function (api, p, fertig) {
      var A = aufgabe(p, api.variante || "finden", api), n = A.n;
      var GX = A.modus === "setzen" ? 250 : 70, GY = 150, G = Math.min(300, 290), cell = G / n;
      var phase = "wahl", ab = 0, ok = false, fokus = 0, cur = [Math.floor(n / 2), Math.floor(n / 2)];
      var nr = 0, gesetzt = [], richtigZahl = 0;
      function zelle(z, s) { return { x: GX + 34 + s * cell, y: GY + 34 + z * cell, w: cell, h: cell }; }
      function opt(i) { return { x: 480, y: 160 + i * 74, w: 270, h: 62 }; }

      function ende(gut, anteil, denk) {
        ok = gut; phase = "zu"; ab = api.jetzt(); KM.serie = gut ? KM.serie + 1 : 0; api.ton(gut ? "gut" : "sanft");
        api.warte(gut ? 700 : 400, function () {
          fertig({ richtig: gut, anteil: anteil, info: { modus: A.modus, n: n }, pause: gut ? 600 : 2400, erklaerung: gut ? "" : denk,
                   text: gut && KM.serie >= 3 && KM.serie % 3 === 0 ? KM.serie + " richtig hintereinander!" : undefined });
        });
      }
      function waehle(i) {
        if (phase !== "wahl") return; fokus = i;
        var gut = A.optionen[i] === A.richtig;
        ende(gut, gut ? 1 : 0, A.modus === "wo" ? "Zuerst die Zeile suchen (Buchstabe links), dann die Spalte (Zahl oben). " + A.ziel.k.der.charAt(0).toUpperCase() + A.ziel.k.der.slice(1) + " ist in Zeile " + ZEILEN[A.ziel.z] + ", Spalte " + (A.ziel.s + 1) + ": " + A.richtig + "."
          : "Feld " + feldName(A.ziel.z, A.ziel.s) + ": Zeile " + ZEILEN[A.ziel.z] + " (links), Spalte " + (A.ziel.s + 1) + " (oben). Dort ist " + A.ziel.k.der + ".");
      }
      function setze(z, s) {
        if (phase !== "wahl") return;
        var a = A.auftraege[nr]; gesetzt.push({ k: a.k, z: z, s: s, gut: z === a.z && s === a.s });
        if (z === a.z && s === a.s) { richtigZahl++; api.ton("pop"); } else api.ton("klick");
        nr++;
        if (nr >= A.auftraege.length) {
          var alle = richtigZahl === A.auftraege.length;
          ende(alle, richtigZahl / A.auftraege.length, "Zuerst die Zeile suchen (Buchstabe links), dann die Spalte (Zahl oben). Das Zeichen kommt dorthin, wo sich beide treffen.");
        } else frage();
      }
      function frage() { if (A.modus === "setzen") api.sag("Setz " + A.auftraege[nr].k.den + " ins Feld " + feldName(A.auftraege[nr].z, A.auftraege[nr].s) + "."); else api.sag(A.frage); }
      frage();

      api.taste(function (key, e) {
        if (phase !== "wahl") return;
        if (A.modus === "setzen") {
          if (key === " ") { if (!e.repeat) setze(cur[0], cur[1]); return; }
          var a = cur.join();
          if (key === "ArrowLeft" && cur[1] > 0) cur[1]--; else if (key === "ArrowRight" && cur[1] < n - 1) cur[1]++;
          else if (key === "ArrowUp" && cur[0] > 0) cur[0]--; else if (key === "ArrowDown" && cur[0] < n - 1) cur[0]++;
          if (a !== cur.join()) api.ton("tick");
          return;
        }
        if (key === " ") { if (!e.repeat) waehle(fokus); return; }
        var f0 = fokus;
        if ((key === "ArrowUp" || key === "ArrowLeft") && fokus > 0) fokus--; else if ((key === "ArrowDown" || key === "ArrowRight") && fokus < 3) fokus++;
        if (f0 !== fokus) api.ton("tick");
      });
      api.tipp(function (x, y) {
        if (phase !== "wahl") return;
        if (A.modus === "setzen") {
          for (var z = 0; z < n; z++) for (var s = 0; s < n; s++) { var c = zelle(z, s); if (api.drin(x, y, c.x, c.y, c.w, c.h)) { cur = [z, s]; setze(z, s); return; } }
          return;
        }
        for (var i = 0; i < 4; i++) { var o = opt(i); if (api.drin(x, y, o.x, o.y, o.w, o.h)) { waehle(i); return; } }
      });
      if (api.auto) {
        (function weiter() {
          if (phase !== "wahl") return;
          if (A.modus === "setzen") { var a = A.auftraege[nr], t = api.trifft(); setze(a.z, t ? a.s : (a.s + 1) % n); api.warte(350, weiter); }
          else { var r = A.optionen.indexOf(A.richtig); waehle(api.trifft() ? r : (r + 1) % 4); }
        })();
      }

      api.zeichne(function (ctx, now) {
        api.hintergrund("images/knobel/schulzimmer/zimmer.webp", 0.6);
        api.karte(40, 24, 720, 92, { fill: "#FFFDF5", radius: 20 });
        var titel = A.modus === "setzen" ? (nr < A.auftraege.length ? "Setz " + A.auftraege[nr].k.den + " ins Feld " + feldName(A.auftraege[nr].z, A.auftraege[nr].s) + "." : "Fertig!") : A.frage;
        api.text(titel, 400, 70, { size: 30, font: "display", max: 690 });
        if (A.modus === "setzen" && A.auftraege.length > 1) api.text("Auftrag " + Math.min(nr + 1, A.auftraege.length) + " von " + A.auftraege.length, 400, 104, { size: 16 });
        /* the map */
        api.karte(GX, GY, G + 52, G + 52, { fill: "#F3DDB0", radius: 18 });
        for (var s = 0; s < n; s++) api.text(String(s + 1), GX + 34 + (s + 0.5) * cell, GY + 18, { size: 20, font: "display" });
        for (var z = 0; z < n; z++) {
          api.text(ZEILEN[z], GX + 17, GY + 34 + (z + 0.5) * cell, { size: 20, font: "display" });
          for (var s2 = 0; s2 < n; s2++) {
            var c = zelle(z, s2), an = A.modus === "setzen" && phase === "wahl" && cur[0] === z && cur[1] === s2;
            var hell = A.modus !== "setzen" && phase === "zu" && z === A.ziel.z && s2 === A.ziel.s;
            ctx.save(); ctx.fillStyle = hell ? "#DFF2C8" : "#FFF6E1"; ctx.strokeStyle = "#8A5A33"; ctx.lineWidth = 2;
            ctx.fillRect(c.x, c.y, c.w, c.h); ctx.strokeRect(c.x, c.y, c.w, c.h); ctx.restore();
            if (an) { ctx.save(); ctx.lineWidth = 5; ctx.strokeStyle = "#E4A82E"; ctx.strokeRect(c.x + 3, c.y + 3, c.w - 6, c.h - 6); ctx.restore(); }
          }
        }
        var r = cell * 0.3;
        (A.zeichen || []).forEach(function (x) { var c = zelle(x.z, x.s); api.form(x.k.form, c.x + c.w / 2, c.y + c.h / 2, r, x.k.farbe, { dicke: 3 }); });
        gesetzt.forEach(function (x) { var c = zelle(x.z, x.s); api.form(x.k.form, c.x + c.w / 2, c.y + c.h / 2, r, x.k.farbe, { dicke: 3 }); });
        if (A.modus === "setzen" && phase === "zu" && !ok) {
          A.auftraege.forEach(function (a, i) {
            if (gesetzt[i] && gesetzt[i].gut) return;
            var c = zelle(a.z, a.s); ctx.save(); ctx.globalAlpha = 0.55; api.form(a.k.form, c.x + c.w / 2, c.y + c.h / 2, r, a.k.farbe, { dicke: 3 }); ctx.restore();
            ctx.save(); ctx.lineWidth = 4; ctx.strokeStyle = "#7BC86C"; ctx.strokeRect(c.x + 3, c.y + 3, c.w - 6, c.h - 6); ctx.restore();
          });
        }
        if (A.modus !== "setzen") {
          for (var i = 0; i < 4; i++) {
            var o = opt(i), richtig = A.optionen[i] === A.richtig;
            api.karte(o.x, o.y, o.w, o.h, { fill: phase === "zu" ? (richtig ? "#DFF2C8" : fokus === i ? "#FFDDBE" : "#FFFFFF") : "#FFFFFF", fokus: phase === "wahl" && fokus === i, radius: 16 });
            if (A.modus === "was") { api.form(A.k[i].form, o.x + 40, o.y + o.h / 2, 18, A.k[i].farbe, { dicke: 3 }); api.text(A.optionen[i], o.x + o.w / 2 + 20, o.y + o.h / 2 + 2, { size: 26, font: "display" }); }
            else api.text(A.optionen[i], o.x + o.w / 2, o.y + o.h / 2 + 2, { size: 32, font: "display" });
          }
        } else api.bildMalen("images/knobel/dinge/karte-schatz.webp", 30, 380, 180, 165);
        if (phase === "zu" && ok) KM.funkeln(api, A.modus === "setzen" ? 400 : 615, 300, ab, now);
      });
    },

    auswertung: function (stats) {
      var gut = stats.versuche.filter(function (r) { return r.richtig; }).length;
      return { zeilen: [gut + " von " + stats.n + " Schatzkarten ganz richtig."] };
    }
  });
})();
