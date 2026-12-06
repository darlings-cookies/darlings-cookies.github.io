/* =====================================================================
   Schulzimmer · Mathe · Spiel 44: «Einmaleins-Memory»
   Ein Speed Memory (js/knobel/lern-memory.js): Alle Karten liegen offen,
   Mal-Aufgaben und Ergebnisse gehören zusammen (3 · 4 – 12). Ein falsches
   Paar gibt 3 Sekunden dazu. Eigene Aufgaben, immer neu; in einem Memory
   gibt es jedes Ergebnis nur einmal, damit jedes Paar eindeutig ist.
   Kleines Einmaleins, Zehnereinmaleins (30 · 4, 3 · 40) oder gemischt.
   Eine Runde = 3 Memorys, dazwischen Zeit und «Bereit?».
   Stufen (eine Änderung pro Stufe): mehr Paare und mehr Reihen
   (2·5·10 → 3 und 4 → 6 → 7·8·9).
   ===================================================================== */
(function () {
  "use strict";
  var BC = window.Knobelfabrik, SM = window.KnobelSpeedMemory;
  if (!BC || !SM) return;
  var MAL = "·", BILD = "images/knobel/schulzimmer/zimmer.webp";
  var REIHEN = [[2, 5, 10], [2, 3, 4, 5, 10], [2, 3, 4, 5, 6, 10], [2, 3, 4, 5, 6, 7, 8, 9, 10]];

  /* n tasks with n different results */
  function aufgaben(p, variante, R, n) {
    var l = [], erg = {}, text = {};
    for (var v = 0; v < 400 && l.length < n; v++) {
      var zehner = variante === "zehner" || (variante === "gemischt" && R.rnd() < 0.5);
      var a = R.wahl(REIHEN[p.r]), b = R.zahl(2, 10);
      if (R.rnd() < 0.5) { var t = a; a = b; b = t; }
      if (zehner) { if (R.rnd() < 0.5) a *= 10; else b *= 10; }
      var c = a * b, s = a + " " + MAL + " " + b;
      if (erg[c] || text[s]) continue;
      erg[c] = text[s] = true;
      l.push({ a: s, b: String(c) });
    }
    return l;
  }
  function best() { var s = BC.save(); if (!s.mathe || typeof s.mathe !== "object") s.mathe = {}; if (!s.mathe.best) s.mathe.best = {}; return s.mathe.best; }

  var RUNDE = null;

  BC.spiel({
    id: "einmaleins",
    fokus: "Einmaleins und Zehnereinmaleins",
    intro: ["Ein Memory auf Zeit: Alle Karten liegen offen. Jede Mal-Aufgabe hat ihr Ergebnis, zum Beispiel «3 · 4» und «12».",
            "Ein falsches Paar gibt 3 Sekunden dazu. Also lieber kurz rechnen als raten!"],
    anleitung: ["Tipp eine Mal-Aufgabe an und dann ihr Ergebnis.", "Ein falsches Paar: +3 Sekunden."],
    varianten: [{ id: "klein", name: "Kleines Einmaleins" }, { id: "zehner", name: "Zehnereinmaleins" }, { id: "gemischt", name: "Gemischt" }],
    stufen: BC.leiter({ r: 0, paare: 4 }, [{ paare: 5 }, { r: 1 }, { paare: 6 }, { r: 2 }, { r: 3 }, { paare: 8 }, { paare: 10 }, { paare: 12 }]),
    runde: { versuche: SM.BRETTER },
    ueben: { versuche: 1 },
    tasten: { pfeile: "alle", leer: "Wählen" },
    format: "frei",                       // phones and tablets: the board takes the shape of the screen
    bilder: [BILD],

    rundeStart: function (o) { RUNDE = o.zaehlt ? { zeiten: [] } : null; },

    versuch: function (api, p, fertig) {
      var n = api.hilfe ? 3 : api.ueben ? Math.min(4, p.paare) : p.paare;
      var l = aufgaben(p, api.variante, api, n);
      SM.brett(api, p, fertig, {
        paare: l, key: "einmaleins|" + (api.variante || "klein") + "|" + p.r + "|" + l.length, best: best(), runde: RUNDE,
        lob: "Paar!", bild: BILD, size: 34, eineZeile: true, farbeA: "#FFFFFF", farbeB: "#FFF6E1",
        sag: api.hilfe ? "Tipp eine Mal-Aufgabe an und dann das Ergebnis dazu. Pfeiltasten und Leertaste gehen auch." :
          "Los! Finde alle " + l.length + " Paare: Aufgabe und Ergebnis."
      });
    },

    auswertung: function (stats) { return SM.auswertung(stats, best()); }
  });
})();
