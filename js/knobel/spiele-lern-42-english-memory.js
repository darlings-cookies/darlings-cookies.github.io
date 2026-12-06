/* =====================================================================
   Schulzimmer · English · Spiel 42: «Englisch-Memory»
   Ein Memory auf Zeit mit englisch–deutschen Paaren aus den gewählten
   Units. Alle Karten liegen offen (nichts umdrehen, nichts merken): zwei
   antippen, die zusammengehören (dog – Hund). Ein falsches Paar gibt
   3 Sekunden dazu («+3 s»). Das Brett selbst: js/knobel/lern-memory.js.
   Eine Aufgabe = ein Memory; eine Runde = 3 Memorys, dazwischen zeigt das
   Spiel die Zeit und wartet, bis das Kind bereit ist.
   Bestzeit pro Auswahl (Units und Anzahl Paare) in save.englisch.best.
   Stufen: mehr Paare, dann auch kurze Sätze (andere Wörter, nicht «schwerer»).
   ===================================================================== */
(function () {
  "use strict";
  var BC = window.Knobelfabrik, EH = window.KnobelEnglischHilfe, K = window.KnobelKatalog, SM = window.KnobelSpeedMemory;
  if (!BC || !EH || !K || !SM || !K.spiel("english-memory")) return;
  var RAUM = K.raum(K.spiel("english-memory").raum), BILD = RAUM.bild;

  /* short enough for a memory card */
  function passt(e, saetze) {
    if (e.en.indexOf("…") !== -1 || e.de.indexOf("…") !== -1) return false;
    if (e.en.length > 22 || e.de.length > 24) return false;
    return saetze ? true : !e.satz;
  }
  function schluessel(paare, saetze) { return EH.units().join(",") + "|" + paare + (saetze ? "s" : ""); }

  var RUNDE = null;   // { zeiten: [ms] }

  BC.spiel({
    id: "english-memory",
    fokus: "Englische Wörter schnell erkennen",
    intro: ["Ein Memory auf Zeit: Alle Karten liegen offen. Englisch und Deutsch gehören zusammen, zum Beispiel «dog» und «Hund».",
            "Ein falsches Paar gibt 3 Sekunden dazu. Also lieber kurz überlegen als raten!"],
    anleitung: ["Tipp zwei Karten an, die zusammengehören.", "Ein falsches Paar: +3 Sekunden."],
    bilder: [BILD],
    stufen: BC.leiter({ paare: 4, saetze: 0 }, [{ paare: 5 }, { paare: 6 }, { paare: 8 }, { paare: 10 }, { paare: 12 }, { saetze: 1, paare: 8 }, { paare: 10 }]),
    stufeOhneSatz: true,             // other words, not «harder»: no «Jetzt wird's kniffliger»
    runde: { versuche: SM.BRETTER },
    ueben: { versuche: 1 },
    tasten: { pfeile: "alle", leer: "Wählen" },
    format: "frei",                       // phones and tablets: the board takes the shape of the screen

    rundeStart: function (o) { RUNDE = o.zaehlt ? { zeiten: [] } : null; },

    startExtra: function (h) {
      return EH.unitWahl(h, "Eine Runde = " + SM.BRETTER + " Memorys. Deine Bestzeiten werden pro Auswahl gemerkt.");
    },

    versuch: function (api, p, fertig) {
      var paare = api.hilfe ? 3 : api.ueben ? Math.min(4, p.paare) : p.paare;
      var kand = EH.mische(EH.pool(function (e) { return passt(e, p.saetze); }));
      if (kand.length < paare) kand = EH.mische(EH.EINTRAEGE.filter(function (e) { return passt(e, p.saetze); }));
      /* pairs must be unambiguous: no English or German text twice */
      var wahl = [], en = {}, de = {};
      kand.forEach(function (e) {
        if (wahl.length >= paare) return;
        var a = e.en.toLowerCase(), b = e.de.toLowerCase();
        if (en[a] || de[b]) return;
        en[a] = de[b] = true; wahl.push({ a: e.en, b: e.de, la: "EN", lb: "DE" });
      });
      SM.brett(api, p, fertig, {
        paare: wahl, key: schluessel(wahl.length, p.saetze), best: EH.box().best, runde: RUNDE, lob: "Pair!", bild: BILD, size: 24, eineZeile: p.saetze ? 17 : true,
        sag: api.hilfe ? "Tipp ein englisches Wort an und dann das deutsche Wort dazu. Pfeiltasten und Leertaste gehen auch." :
          "Los! Finde alle " + wahl.length + " Paare. Ein falsches Paar gibt 3 Sekunden dazu."
      });
    },

    auswertung: function (stats) { return SM.auswertung(stats, EH.box().best, "Units " + EH.units().join(", ")); }
  });
})();
