/* =====================================================================
   Knobelfabrik · Raum 5 (Charming Churro) · Spiel 27: «Spotlight»
   Auf der dunklen Bühne stehen Requisiten-Zeichen. Churro sagt, welches
   sie sucht. Dann geht das Scheinwerferlicht kurz an, und danach fallen
   kleine Vorhänge davor. Wo stand das gesuchte Zeichen?
   Schnell erkennen, worauf es ankommt (Genauigkeit vor Tempo). Ziel und
   Ablenker unterscheiden sich immer in Form oder Zeichen, nie nur in der
   Farbe. Kein Test.
   Schwierigkeit (eine Änderung pro Stufe): Anzahl Zeichen, Ähnlichkeit
   der Ablenker, Dauer des Lichts, ob das Ziel auch fehlen kann.
   ===================================================================== */
(function () {
  "use strict";
  var BC = window.Knobelfabrik;
  var RAUM = "images/knobel/orte/raum-churro.webp", LAMPE = "images/spiel/dv/scheinwerfer.webp";
  var FORMEN = ["kreis", "quadrat", "dreieck", "stern", "herz", "raute", "sechseck", "tropfen"];
  var FNAME = { kreis: "Kreis", quadrat: "Quadrat", dreieck: "Dreieck", stern: "Stern", herz: "Herz", raute: "Raute", sechseck: "Sechseck", tropfen: "Tropfen" };
  var AEHNLICHE = { kreis: "sechseck", sechseck: "kreis", quadrat: "raute", raute: "quadrat", dreieck: "tropfen", tropfen: "dreieck", stern: "herz", herz: "stern" };
  var MARKEN = ["punkt", "ring", "streifen"];
  var MNAME = { punkt: "mit Punkt", ring: "mit Ring", streifen: "mit Streifen", "": "" };
  var FARBEN = ["#F2B632", "#E2725B", "#7BB3D9", "#9CC36B", "#C9A2E0", "#F5A3C0"];

  var ART = { kreis: "der", quadrat: "das", dreieck: "das", stern: "der", herz: "das", raute: "die", sechseck: "das", tropfen: "der" };
  /* «der Stern mit Punkt» (fall "akk": «den Stern mit Punkt») */
  function name(z, fall) { var a = ART[z.form]; if (fall === "akk" && a === "der") a = "den"; return a + " " + FNAME[z.form] + (z.marke ? " " + MNAME[z.marke] : ""); }
  function gross(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  function gleich(a, b) { return a.form === b.form && a.marke === b.marke; }

  /* one sign: shape plus an inner mark (so nothing depends on colour) */
  function zeichen(api, z, x, y, r, farbe) {
    var ctx = api.ctx;
    api.form(z.form, x, y, r, farbe, { dicke: 4 });
    if (!z.marke) return;
    ctx.save(); ctx.fillStyle = "#3A1D12"; ctx.strokeStyle = "#3A1D12";
    if (z.marke === "punkt") { ctx.beginPath(); ctx.arc(x, y + (z.form === "dreieck" ? r * 0.2 : 0), r * 0.22, 0, Math.PI * 2); ctx.fill(); }
    else if (z.marke === "ring") { ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(x, y + (z.form === "dreieck" ? r * 0.2 : 0), r * 0.3, 0, Math.PI * 2); ctx.fillStyle = "#FFFFFF"; ctx.fill(); ctx.stroke(); }
    else if (z.marke === "streifen") { ctx.fillRect(x - r * 0.62, y - r * 0.1 + (z.form === "dreieck" ? r * 0.2 : 0), r * 1.24, r * 0.2); }
    ctx.restore();
  }

  BC.spiel({
    id: "spotlight",
    fokus: "Schnell sehen, worauf es ankommt",
    intro: ["«Licht aus, Spot an, Darling! Ich suche ein ganz bestimmtes Zeichen auf meiner Bühne.»",
            "«Das Licht ist nur ganz kurz an. Merk dir, wo mein Zeichen steht. Lieber richtig als schnell!»"],
    anleitung: ["Schau dir oben an, welches Zeichen Charming Churro sucht.", "Wenn das Licht ausgeht: Zeig mit den Pfeiltasten, wo es war, und drück die Leertaste. Oder tipp darauf."],
    stufen: BC.leiter({ n: 3, aehnlich: 0, licht: 1600, fehlt: 0 }, [
      { n: 4 }, { licht: 1350 }, { aehnlich: 1 }, { n: 5 }, { licht: 1150 }, { n: 6 }, { aehnlich: 2 },
      { licht: 950 }, { fehlt: 0.2 }, { n: 7 }, { licht: 800 }, { n: 8 }, { licht: 650 }, { licht: 520 }, { licht: 420 }
    ]),
    runde: { versuche: 12 },
    ueben: { versuche: 2 },
    tasten: { pfeile: "lr", leer: "Hier!" },

    versuch: function (api, p, fertig) {
      var n = p.n, i;
      /* the target, then the others */
      var ziel = { form: api.wahl(FORMEN), marke: p.aehnlich ? api.wahl(MARKEN) : "" };
      var zeichenListe = [], fehlt = !api.hilfe && api.rnd() < p.fehlt;
      var zielPlatz = fehlt ? -1 : api.zahl(0, n - 1);
      for (i = 0; i < n; i++) {
        if (i === zielPlatz) { zeichenListe.push({ form: ziel.form, marke: ziel.marke }); continue; }
        var z, sicher = 0;
        do {
          var art = p.aehnlich === 0 ? 0 : p.aehnlich === 1 ? (api.rnd() < 0.4 ? 1 : 0) : (api.rnd() < 0.7 ? api.zahl(1, 2) : 0);
          if (art === 1) z = { form: ziel.form, marke: api.wahl(MARKEN.filter(function (m) { return m !== ziel.marke; })) };           // same shape, other mark
          else if (art === 2) z = { form: AEHNLICHE[ziel.form], marke: ziel.marke };                                                     // same mark, similar shape
          else z = { form: api.wahl(FORMEN.filter(function (f) { return f !== ziel.form; })), marke: p.aehnlich ? api.wahl(MARKEN) : "" };
          sicher++;
        } while ((gleich(z, ziel) || (p.aehnlich === 0 && zeichenListe.some(function (y) { return gleich(y, z); }))) && sicher < 40);
        zeichenListe.push(z);
      }
      var farben = zeichenListe.map(function () { return api.wahl(FARBEN); });
      var licht = p.licht * (api.hilfe ? 1.7 : 1) * (api.ohneZeit ? 1.5 : 1);
      var mitFehlt = p.fehlt > 0, wahlN = n + (mitFehlt ? 1 : 0);
      var phase = "suche", r = api.raster(wahlN, wahlN), dunkelAb = 0, gewaehlt = -2, lichtAb = 0;

      function platz(j) {
        var gap = Math.min(92, 700 / n), x0 = 400 - (n - 1) * gap / 2;
        return { x: x0 + j * gap, y: n > 6 ? (j % 2 ? 360 : 320) : 340 };
      }
      function starte() {
        phase = "achtung";
        api.sag(api.hilfe ? "Gleich geht das Licht an. Such " + name(ziel, "akk") + "!" : "Achtung … Licht!");
        api.warte(api.hilfe ? 1400 : 900, function () {
          phase = "licht"; lichtAb = api.jetzt(); api.note(988, 80, "triangle", 0.1);
          api.warte(licht, function () {
            phase = "wahl"; dunkelAb = api.jetzt(); api.note(392, 90, "sine", 0.08);
            api.sag(mitFehlt ? "Wo war es? Oder war es gar nicht dabei?" : "Wo war " + name(ziel) + "?");
            if (api.auto) api.warte(500, function () {
              var soll = zielPlatz < 0 ? n : zielPlatz;
              var w = api.trifft() ? soll : (soll + 1) % wahlN;
              r.i = w; waehle(w);
            });
          });
        });
      }
      function waehle(j) {
        if (phase !== "wahl") return;
        gewaehlt = j; phase = "zeigen";
        var richtig = zielPlatz < 0 ? j === n : j === zielPlatz;
        var zeit = api.jetzt() - dunkelAb;
        fertig({
          richtig: richtig, wert: richtig ? Math.round(p.licht) : undefined, pause: 1500,
          info: { licht: p.licht, zeit: zeit, n: n },
          erklaerung: richtig ? "" : (zielPlatz < 0
            ? "Diesmal war " + name(ziel) + " gar nicht auf der Bühne. Dafür gibt es den Knopf «Nicht dabei»."
            : "Schau: " + gross(name(ziel)) + " stand auf Platz " + (zielPlatz + 1) + ". " +
              (gewaehlt < n && gewaehlt >= 0 && zeichenListe[gewaehlt].form === ziel.form ? "Du hast die gleiche Form gewählt, aber mit einem anderen Zeichen darin. Achte auf beides!" :
               gewaehlt === n ? "Es war doch dabei. Tipp: Such zuerst nach der Form, dann nach dem Zeichen darin." : "Tipp: Sag dir das Gesuchte leise vor, bevor das Licht angeht."))
        });
      }

      api.taste(function (key, e) {
        if (phase === "suche" && key === " " && !e.repeat) { starte(); return; }
        if (phase !== "wahl") return;
        if (key === " ") { if (!e.repeat) waehle(r.i); return; }
        if (key === "ArrowLeft" || key === "ArrowRight") r.bewege(key);
      });
      api.tipp(function (x, y) {
        if (phase === "suche") { starte(); return; }
        if (phase !== "wahl") return;
        for (var j = 0; j < n; j++) { var l = platz(j); if (api.drin(x, y, l.x - 42, l.y - 50, 84, 100)) { r.i = j; waehle(j); return; } }
        if (mitFehlt && api.drin(x, y, 300, 470, 200, 56)) { r.i = n; waehle(n); }
      });

      api.zeichne(function (ctx, now) {
        api.hintergrund(RAUM, 0);
        var hell = phase === "licht" || phase === "zeigen" || phase === "suche";
        ctx.fillStyle = hell ? "rgba(20,10,30,0.45)" : "rgba(20,10,30,0.82)"; ctx.fillRect(0, 0, api.W, api.H);
        /* what Churro looks for */
        api.karte(205, 18, 390, 112, { fill: "#FFF6E1", radius: 22 });
        api.text("Charming Churro sucht:", 345, 46, { size: 20, max: 250 });
        zeichen(api, ziel, 525, 74, 34, "#FFFFFF");
        api.text(FNAME[ziel.form] + (ziel.marke ? " " + MNAME[ziel.marke] : ""), 345, 92, { size: 18, max: 250 });
        api.figur("charming-churro", 728, 596, 150, { src: "images/spiel/cc/churro-" + (phase === "zeigen" ? "kusshand" : "offen") + ".webp" });

        for (var j = 0; j < n; j++) {
          var l = platz(j);
          if (phase === "licht" || phase === "zeigen") {
            ctx.save(); ctx.globalAlpha = phase === "zeigen" ? 0.18 : 0.32; ctx.fillStyle = "#FFF2B0";
            ctx.beginPath(); ctx.moveTo(l.x - 10, 150); ctx.lineTo(l.x + 10, 150); ctx.lineTo(l.x + 46, l.y + 46); ctx.lineTo(l.x - 46, l.y + 46); ctx.closePath(); ctx.fill(); ctx.restore();
            var hervor = phase === "zeigen" && j === zielPlatz;
            if (hervor) api.form("kreis", l.x, l.y, 46, "#FFE14A", { dicke: 3 });
            zeichen(api, zeichenListe[j], l.x, l.y, 32, farben[j]);
          } else if (phase === "wahl") {
            /* a little curtain in front of each place */
            api.karte(l.x - 38, l.y - 44, 76, 88, { fill: "#B8323A", radius: 12, fokus: r.i === j });
            ctx.save(); ctx.strokeStyle = "rgba(58,29,18,0.45)"; ctx.lineWidth = 3;
            for (var s = -1; s <= 1; s++) { ctx.beginPath(); ctx.moveTo(l.x + s * 16, l.y - 40); ctx.lineTo(l.x + s * 16, l.y + 40); ctx.stroke(); }
            ctx.restore();
            api.text(String(j + 1), l.x, l.y + 62, { size: 18, farbe: "#FFF6E1" });
          } else {
            api.form("kreis", l.x, l.y + 40, 10, "rgba(255,246,225,0.25)", { dicke: 2, rand: "rgba(255,246,225,0.4)" });
          }
          if (phase === "zeigen" && j === gewaehlt) api.text("deine Wahl", l.x, l.y + 66, { size: 16, farbe: "#FFF6E1" });
        }
        if (mitFehlt && (phase === "wahl" || phase === "zeigen")) {
          api.knopf(300, 470, 200, 56, "Nicht dabei", { fokus: phase === "wahl" && r.i === n, size: 20 });
          if (phase === "zeigen" && gewaehlt === n) api.text("deine Wahl", 400, 540, { size: 16, farbe: "#FFF6E1" });
        }
        if (phase === "suche") {
          api.karte(220, 200, 360, 150, { fill: "#FFFFFF", radius: 22 });
          api.text("Gut angeschaut?", 400, 240, { size: 26, font: "display" });
          api.text("Leertaste oder tippen: Licht an!", 400, 300, { size: 20 });
        }
        if (phase === "achtung") api.text("Achtung …", 400, 260, { size: 34, font: "display", farbe: "#FFF6E1" });
        if (phase === "zeigen" && zielPlatz < 0) api.text("Es war gar nicht dabei.", 400, 430, { size: 22, farbe: "#FFF6E1" });
      });

      api.sag(api.hilfe ? "Schau dir genau an, welches Zeichen Charming Churro sucht. Dann Leertaste: Licht an!" : "Merk dir das Zeichen. Dann Leertaste: Licht an!");
      if (api.auto) api.warte(500, starte);
    },

    auswertung: function (stats) {
      var gut = stats.versuche.filter(function (r) { return r.richtig; });
      var kuerzest = gut.reduce(function (m, r) { return Math.min(m, r.info.licht); }, 1e9);
      var zeiten = gut.map(function (r) { return r.info.zeit; }), schnitt = zeiten.length ? zeiten.reduce(function (a, b) { return a + b; }, 0) / zeiten.length : 0;
      var z = [gut.length + " von " + stats.n + " Zeichen richtig wiedergefunden."];
      if (zeiten.length) z.push("So lange hast du im Schnitt überlegt: " + (schnitt / 1000).toFixed(1).replace(".", ",") + " Sekunden. Gut überlegt ist besser als schnell.");
      return {
        zeilen: z,
        bestes: gut.length ? { wert: kuerzest, text: "Kürzestes Licht, richtig erkannt: " + (kuerzest / 1000).toFixed(2).replace(".", ",") + " Sekunden", hoeher: false } : null
      };
    }
  });
})();
