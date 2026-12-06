/* =====================================================================
   Knobelfabrik · Raum 3 (Dough Vinci) · Spiel 16: «Der falsche Farbklecks»
   Auf Dough Vincis Leinwänden haben alle Bilder etwas gemeinsam. Nur
   eines passt nicht dazu. Nach jeder Antwort steht die Regel da.
   Regeln: ein gleiches Merkmal (Form, Muster, Anzahl, Grösse), eine
   gerade Anzahl, so viele Punkte wie Ecken, zwei gleiche Formen pro Bild.
   Ein Prüfer sorgt dafür, dass wirklich nur EIN Bild aus der Reihe
   fällt: Kein anderes Merkmal darf ein anderes Bild einzeln abheben.
   Schwierigkeit (eine Änderung pro Stufe): Anzahl Bilder, wie viele
   Merkmale sich zufällig ändern, welche Regeln vorkommen.
   ===================================================================== */
(function () {
  "use strict";
  var BC = window.Knobelfabrik;
  var ATELIER = "images/knobel/orte/raum-atelier.webp", CHOC = "#3A1D12";
  var FORMEN = ["kreis", "quadrat", "dreieck", "stern", "herz", "raute"];
  var ECKEN = { dreieck: 3, quadrat: 4, raute: 4, stern: 5 };
  var MUSTER = [
    { id: "voll", name: "voll", farbe: "#E0533D" },
    { id: "streifen", name: "gestreift", farbe: "#5B9BE0" },
    { id: "punkte", name: "gepunktet", farbe: "#8CC152" },
    { id: "leer", name: "leer", farbe: "#FFFFFF" }
  ];
  var FORMNAME = { kreis: "Kreise", quadrat: "Quadrate", dreieck: "Dreiecke", stern: "Sterne", herz: "Herzen", raute: "Rauten" };

  function malForm(api, form, muster, x, y, r) {
    var ctx = api.ctx, m = MUSTER[muster];
    api.form(form, x, y, r, m.farbe, { dicke: 3 });
    if (m.id === "streifen" || m.id === "punkte") {
      ctx.save(); ctx.clip(); ctx.fillStyle = "#FFFFFF";
      if (m.id === "streifen") { for (var s = -2 * r; s < 2 * r; s += r * 0.42) ctx.fillRect(x + s, y - r * 1.4, r * 0.18, r * 2.8); }
      else { for (var px = -r; px <= r; px += r * 0.5) for (var py = -r; py <= r; py += r * 0.5) { ctx.beginPath(); ctx.arc(x + px, y + py, r * 0.1, 0, 7); ctx.fill(); } }
      ctx.restore(); api.form(form, x, y, r, "rgba(0,0,0,0)", { dicke: 3 });   // the outline again on top
    }
  }

  /* which items stand out alone in one feature? */
  function kandidaten(items, merkmale) {
    var set = {};
    merkmale.forEach(function (f) {
      var v = items.map(f);
      v.forEach(function (x, i) {
        var andere = v.filter(function (y, j) { return j !== i; });
        if (andere.every(function (y) { return y === andere[0]; }) && x !== andere[0]) set[i] = 1;
      });
    });
    return Object.keys(set).map(Number);
  }
  var PLAIN = [function (e) { return e.form; }, function (e) { return e.muster; }, function (e) { return e.anzahl; }, function (e) { return e.gross; }];

  function aufgabe(api, p) {
    var n = p.bilder, regel = api.wahl(p.regeln), items = [], i, ziel = api.zahl(0, n - 1), text = "", merk = PLAIN.slice();
    function zufall(e, welche) {
      welche.forEach(function (w) {
        if (w === "form") e.form = api.wahl(FORMEN);
        if (w === "muster") e.muster = api.zahl(0, 3);
        if (w === "anzahl") e.anzahl = api.zahl(1, 3);
        if (w === "gross") e.gross = api.zahl(0, 1);
      });
    }
    var basis = { form: api.wahl(FORMEN), muster: api.zahl(0, 3), anzahl: api.zahl(1, 3), gross: 1 };
    if (regel === "merkmal") {
      var A = api.wahl(["form", "muster", "anzahl", "gross"]);
      var frei = api.mischen(["form", "muster", "anzahl", "gross"].filter(function (w) { return w !== A; })).slice(0, p.wechsel);
      for (i = 0; i < n; i++) { var e = { form: basis.form, muster: basis.muster, anzahl: basis.anzahl, gross: basis.gross }; zufall(e, frei); items.push(e); }
      var anders;
      do { anders = { form: api.wahl(FORMEN), muster: api.zahl(0, 3), anzahl: api.zahl(1, 3), gross: api.zahl(0, 1) }[A]; } while (anders === basis[A]);
      items[ziel][A] = anders;
      var gemeinsam = { form: "Alle sind " + FORMNAME[basis.form] + ".", muster: "Alle sind " + MUSTER[basis.muster].name + ".", anzahl: "Auf allen sind es " + basis.anzahl + (basis.anzahl === 1 ? " Form." : " Formen."), gross: "Alle Formen sind gross." }[A];
      if (A === "gross" && basis.gross === 0) gemeinsam = "Alle Formen sind klein.";
      text = gemeinsam + " Nur dieses Bild ist anders.";
    } else if (regel === "gerade") {
      var frei2 = api.mischen(["form", "muster", "gross"]).slice(0, Math.max(1, p.wechsel));
      for (i = 0; i < n; i++) { var e2 = { form: basis.form, muster: basis.muster, anzahl: api.wahl([2, 4]), gross: 0 }; zufall(e2, frei2); e2.gross = 0; items.push(e2); }
      items[ziel].anzahl = api.wahl([1, 3]);
      merk = PLAIN.concat([function (e) { return e.anzahl % 2; }]);
      text = "Alle haben eine gerade Anzahl Formen (2 oder 4). Nur dieses Bild hat eine ungerade Anzahl.";
    } else if (regel === "ecken") {
      var fs = Object.keys(ECKEN);
      for (i = 0; i < n; i++) { var f = api.wahl(fs), e3 = { form: f, muster: p.wechsel > 1 ? api.zahl(0, 3) : basis.muster, anzahl: 1, gross: 1, punkte: ECKEN[f] }; items.push(e3); }
      var t = items[ziel]; t.punkte = ECKEN[t.form] + api.wahl([-1, 1]);
      merk = PLAIN.concat([function (e) { return e.punkte; }, function (e) { return e.punkte === ECKEN[e.form]; }]);
      text = "Auf allen Bildern hat die Form genau so viele Punkte, wie sie Ecken hat. Nur hier nicht.";
    } else {   // paar: two equal shapes on every picture
      for (i = 0; i < n; i++) { var g = { form: api.wahl(FORMEN), muster: api.zahl(0, 3), anzahl: 2, gross: 1 }; g.form2 = g.form; g.muster2 = g.muster; items.push(g); }
      var z = items[ziel];
      if (p.wechsel > 1 && api.rnd() < 0.5) { do { z.muster2 = api.zahl(0, 3); } while (z.muster2 === z.muster); }
      else { do { z.form2 = api.wahl(FORMEN); } while (z.form2 === z.form); }
      merk = [function (e) { return e.form; }, function (e) { return e.muster; }, function (e) { return e.form2; }, function (e) { return e.muster2; }, function (e) { return e.form === e.form2 && e.muster === e.muster2; }];
      text = "Auf allen Bildern sind die beiden Formen genau gleich. Nur hier sind sie verschieden.";
    }
    var k = kandidaten(items, merk);
    if (k.length !== 1 || k[0] !== ziel) return null;
    return { regel: regel, items: items, ziel: ziel, text: text };
  }

  BC.spiel({
    id: "farbklecks",
    fokus: "Gemeinsamkeiten und Regeln finden",
    intro: ["«Alle meine Bilder gehören zusammen. Alle! Ausser … einem.»",
            "«Ein Bild passt nicht zur Regel. Finde den falschen Farbklecks!»"],
    anleitung: ["Was haben fast alle Bilder gemeinsam?", "Wähl das Bild, das nicht dazu passt: Pfeiltasten und Leertaste, oder tippen."],
    stufen: BC.leiter({ bilder: 4, wechsel: 1, regeln: ["merkmal"] }, [
      { bilder: 5 }, { wechsel: 2 }, { regeln: ["merkmal", "gerade"] }, { bilder: 6 }, { wechsel: 3 },
      { regeln: ["merkmal", "gerade", "ecken"] }, { regeln: ["gerade", "ecken", "paar"] }, { regeln: ["ecken", "paar"] }
    ]),
    runde: { versuche: 8 },
    ueben: { versuche: 2 },
    tasten: { pfeile: "alle", leer: "Wählen" },

    versuch: function (api, p, fertig) {
      var a = null;
      for (var t = 0; t < 200 && !a; t++) a = aufgabe(api, p);
      if (!a) a = aufgabe(api, { bilder: 4, wechsel: 1, regeln: ["merkmal"] }) || { regel: "merkmal", items: [{ form: "kreis", muster: 0, anzahl: 1, gross: 1 }, { form: "kreis", muster: 0, anzahl: 1, gross: 1 }, { form: "kreis", muster: 0, anzahl: 1, gross: 1 }, { form: "stern", muster: 0, anzahl: 1, gross: 1 }], ziel: 3, text: "Alle sind Kreise. Nur hier ist ein Stern." };
      var n = a.items.length, spalten = n <= 4 ? n : 3, zeilen = Math.ceil(n / spalten);
      var r = api.raster(n, spalten), phase = "wahl", gewaehlt = -1;
      var kw = Math.min(190, 640 / spalten), kh = zeilen > 1 ? 150 : 180, x0 = 440 - spalten * kw / 2, y0 = zeilen > 1 ? 120 : 170;
      function feld(i) { return { x: x0 + (i % spalten) * kw + 6, y: y0 + Math.floor(i / spalten) * (kh + 14), w: kw - 12, h: kh }; }

      function waehle(i) {
        if (phase !== "wahl") return;
        gewaehlt = i; phase = "aufloesung";
        var gut = i === a.ziel;
        api.sag("Die Regel: " + a.text);
        fertig({ richtig: gut, info: { stufe: api.stufe, regel: a.regel }, erklaerung: gut ? "" : "Die Regel: " + a.text + " (Grün umrandet.)", pause: gut ? 2200 : undefined, weiter: true });   // the rule stays until «Weiter», also after a right answer
      }
      api.taste(function (key, e) { if (phase !== "wahl") return; if (key === " ") { if (!e.repeat) waehle(r.i); return; } r.bewege(key); });
      api.tipp(function (x, y) { for (var i = 0; i < n; i++) { var f = feld(i); if (api.drin(x, y, f.x, f.y, f.w, f.h)) { r.i = i; waehle(i); return; } } });
      if (api.auto) api.warte(1000, function () { var z = api.trifft() ? a.ziel : (a.ziel + 1) % n; r.i = z; waehle(z); });

      function malBild(e, f) {
        var cx = f.x + f.w / 2, cy = f.y + f.h / 2;
        if (a.regel === "ecken") {
          malForm(api, e.form, e.muster, cx, cy, f.h * 0.36);
          var ctx = api.ctx, pr = f.h * 0.05;
          for (var k = 0; k < e.punkte; k++) {
            var wk = -Math.PI / 2 + k / e.punkte * Math.PI * 2, rr = e.punkte > 1 ? f.h * 0.14 : 0;
            ctx.beginPath(); ctx.arc(cx + Math.cos(wk) * rr, cy + Math.sin(wk) * rr + (e.form === "dreieck" ? f.h * 0.04 : 0), pr, 0, 7);
            ctx.fillStyle = CHOC; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = "#FFFFFF"; ctx.stroke();
          }
          return;
        }
        if (a.regel === "paar") {
          malForm(api, e.form, e.muster, cx - f.w * 0.22, cy, f.h * 0.26);
          malForm(api, e.form2, e.muster2, cx + f.w * 0.22, cy, f.h * 0.26);
          return;
        }
        var nn = e.anzahl, basis = nn === 1 ? Math.min(f.h * 0.3, f.w * 0.36) : nn === 2 ? Math.min(f.h * 0.26, f.w * 0.19) : Math.min(f.h * 0.2, f.w * 0.19);
        var rr2 = basis * (e.gross ? 1 : 0.6);
        var pos = nn === 1 ? [[0, 0]] : nn === 2 ? [[-1, 0], [1, 0]] : nn === 3 ? [[-1, 0.5], [1, 0.5], [0, -0.55]] : [[-1, -0.55], [1, -0.55], [-1, 0.55], [1, 0.55]];
        pos.forEach(function (q) { malForm(api, e.form, e.muster, cx + q[0] * rr2 * 1.25, cy + q[1] * rr2 * 1.2, rr2); });
      }

      api.zeichne(function () {
        api.hintergrund(ATELIER, 0.58);
        api.figur("dough-vinci", 80, 590, 200, { src: "images/spiel/dv/dv-spritzer.webp" });
        api.text(phase === "aufloesung" ? a.text : (api.hilfe ? "Fast alle Bilder haben etwas gemeinsam. Welches passt nicht?" : "Welches Bild passt nicht dazu?"), 440, 60, { size: phase === "aufloesung" ? 20 : 23, max: 640, platte: true });
        for (var i = 0; i < n; i++) {
          var f = feld(i), fill = "#FFFDF6", rand;
          if (phase === "aufloesung") { if (i === a.ziel) { fill = "#DFF2C8"; rand = "#2F6B1E"; } else if (i === gewaehlt) fill = "#FFF0C2"; }
          api.karte(f.x, f.y, f.w, f.h, { fill: fill, fokus: phase === "wahl" && r.i === i, rand: rand, dicke: rand ? 6 : 4, radius: 8 });
          malBild(a.items[i], f);
        }
      });
      api.sag(api.hilfe ? "Vergleiche die Bilder: Form, Muster, Anzahl, Grösse. Ein Bild fällt aus der Reihe." : "Welches Bild passt nicht dazu?");
    },

    auswertung: function (stats) {
      var gut = stats.versuche.filter(function (r) { return r.richtig; });
      var arten = {}; gut.forEach(function (r) { arten[r.info.regel] = 1; });
      var namen = { merkmal: "gleiches Merkmal", gerade: "gerade Anzahl", ecken: "Punkte und Ecken", paar: "gleiche Paare" };
      return {
        zeilen: [gut.length + " von " + stats.n + " falschen Farbklecksen gefunden.", Object.keys(arten).length ? "Entdeckte Regeln: " + Object.keys(arten).map(function (k) { return namen[k]; }).join(", ") + "." : "Beim nächsten Mal entdeckst du die Regeln."],
        bestes: gut.length ? { wert: Object.keys(arten).length, text: Object.keys(arten).length + (Object.keys(arten).length === 1 ? " Regelart" : " verschiedene Regelarten") + " entdeckt", hoeher: true } : null
      };
    }
  });
  BC.spiele.farbklecks.test = { aufgabe: aufgabe, kandidaten: kandidaten };   // for checks
})();
