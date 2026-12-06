/* =====================================================================
   Schulzimmer · Mathe · Spiel 46 «Plus-Memory» und Spiel 47 «Minus-Memory»
   Speed Memories wie das Einmaleins-Memory (js/knobel/lern-memory.js):
   Alle Karten liegen offen, Aufgabe und Ergebnis gehören zusammen
   (34 + 25 – 59, 82 − 7 – 75). Ein falsches Paar gibt 3 Sekunden dazu.
   Eigene Aufgaben, immer neu; in einem Memory gibt es jedes Ergebnis nur
   einmal. Varianten (eigener Fortschritt): «Bis 100» und «Bis 1000».
   Eine Runde = 3 Memorys, dazwischen Zeit und «Bereit?».
   Stufen (eine Änderung pro Stufe): mehr Paare und schwierigere Aufgaben:
     bis 100:  r0 Zehner + Zehner, ZE + E ohne Übergang
               r1 ZE + E mit Zehnerübergang
               r2 ZE + ZE ohne Übergang
               r3 ZE + ZE mit Übergang
     bis 1000: r0 H + H, HZ + Z ohne Übergang
               r1 HZE + ZE ohne Übergang
               r2 HZE + ZE mit Übergang
               r3 HZE + HZE (Ergebnis bis 1000)
   Minus: dieselben Zahlen rückwärts (59 − 25 = 34), Übergang = Zehner
   oder Hunderter «entbündeln».
   ===================================================================== */
(function () {
  "use strict";
  var BC = window.Knobelfabrik, SM = window.KnobelSpeedMemory;
  if (!BC || !SM) return;
  var BILD = "images/knobel/schulzimmer/zimmer.webp", MINUS = "−";

  function uebertrag(a, b) {          // is there a carry in any column?
    for (var s = 1; s <= 100; s *= 10) if (Math.floor(a / s) % 10 + Math.floor(b / s) % 10 >= 10) return true;
    return false;
  }
  /* one addition a + b = s for this level (rejection sampling with simple ranges) */
  function plusAufgabe(R, gross, r) {
    for (var v = 0; v < 500; v++) {
      var a, b;
      if (!gross) {
        if (r === 0) {
          if (R.rnd() < 0.5) { a = 10 * R.zahl(1, 8); b = 10 * R.zahl(1, 9 - a / 10); }
          else { a = R.zahl(11, 89); b = R.zahl(1, 9); if (uebertrag(a, b)) continue; }
        } else if (r === 1) { a = R.zahl(12, 89); b = R.zahl(2, 9); if (!uebertrag(a, b) || a + b > 100) continue; }
        else if (r === 2) { a = R.zahl(11, 88); b = R.zahl(11, 88); if (uebertrag(a, b) || a + b > 99) continue; }
        else { a = R.zahl(11, 89); b = R.zahl(11, 89); if (!uebertrag(a, b) || a + b > 100) continue; }
      } else {
        if (r === 0) {
          if (R.rnd() < 0.5) { a = 100 * R.zahl(1, 8); b = 100 * R.zahl(1, 9 - a / 100); }
          else { a = 10 * R.zahl(11, 98); b = 10 * R.zahl(1, 9); if (uebertrag(a, b) || a + b > 990) continue; }
        } else if (r === 1) { a = R.zahl(101, 978); b = R.zahl(11, 99); if (uebertrag(a, b) || a + b > 999) continue; }
        else if (r === 2) { a = R.zahl(101, 960); b = R.zahl(11, 99); if (!uebertrag(a, b) || a + b > 1000) continue; }
        else { a = R.zahl(101, 899); b = R.zahl(101, 899); if (a + b > 1000) continue; }
      }
      if (R.rnd() < 0.5 && r !== 1) { var t = a; a = b; b = t; }      // both orders (not «8 + 37» on the carry level: ZE + E stays readable)
      return { a: a, b: b, s: a + b };
    }
    return { a: 20, b: 30, s: 50 };
  }
  function best() { var s = BC.save(); if (!s.mathe || typeof s.mathe !== "object") s.mathe = {}; if (!s.mathe.best) s.mathe.best = {}; return s.mathe.best; }

  function memorySpiel(id, minus) {
    var RUNDE = null;
    var zeichen = minus ? MINUS : "+", name = minus ? "Minus" : "Plus";
    BC.spiel({
      id: id,
      fokus: minus ? "Minus rechnen bis 100 oder bis 1000" : "Plus rechnen bis 100 oder bis 1000",
      intro: ["Ein Memory auf Zeit: Alle Karten liegen offen. Jede " + name + "-Aufgabe hat ihr Ergebnis, zum Beispiel «" + (minus ? "59 " + MINUS + " 25» und «34»" : "34 + 25» und «59»") + ".",
              "Ein falsches Paar gibt 3 Sekunden dazu. Also lieber kurz rechnen als raten!"],
      anleitung: ["Tipp eine " + name + "-Aufgabe an und dann ihr Ergebnis.", "Ein falsches Paar: +3 Sekunden."],
      varianten: [{ id: "bis100", name: "Bis 100" }, { id: "bis1000", name: "Bis 1000" }],
      stufen: BC.leiter({ r: 0, paare: 4 }, [{ paare: 5 }, { r: 1 }, { paare: 6 }, { r: 2 }, { r: 3 }, { paare: 8 }, { paare: 10 }, { paare: 12 }]),
      runde: { versuche: SM.BRETTER },
      ueben: { versuche: 1 },
      tasten: { pfeile: "alle", leer: "Wählen" },
      format: "frei",                       // phones and tablets: the board takes the shape of the screen
      bilder: [BILD],

      rundeStart: function (o) { RUNDE = o.zaehlt ? { zeiten: [] } : null; },

      versuch: function (api, p, fertig) {
        var n = api.hilfe ? 3 : api.ueben ? Math.min(4, p.paare) : p.paare;
        var gross = api.variante === "bis1000", l = [], erg = {}, text = {};
        for (var v = 0; v < 400 && l.length < n; v++) {
          var t = plusAufgabe(api, gross, p.r), aufg, loes;
          if (minus) { var weg = api.rnd() < 0.5 ? t.a : t.b; aufg = t.s + " " + MINUS + " " + weg; loes = t.s - weg; }
          else { aufg = t.a + " + " + t.b; loes = t.s; }
          if (erg[loes] || text[aufg]) continue;
          erg[loes] = text[aufg] = true;
          l.push({ a: aufg, b: String(loes) });
        }
        SM.brett(api, p, fertig, {
          paare: l, key: id + "|" + (api.variante || "bis100") + "|" + p.r + "|" + l.length, best: best(), runde: RUNDE,
          lob: "Paar!", bild: BILD, size: gross ? 28 : 32, eineZeile: true, farbeA: "#FFFFFF", farbeB: "#FFF6E1",
          sag: api.hilfe ? "Tipp eine " + name + "-Aufgabe an und dann das Ergebnis dazu. Pfeiltasten und Leertaste gehen auch." :
            "Los! Finde alle " + l.length + " Paare: Aufgabe und Ergebnis."
        });
      },

      auswertung: function (stats) { return SM.auswertung(stats, best()); }
    });
  }
  memorySpiel("plus", false);
  memorySpiel("minus", true);

  /* for checks (?probe=1) */
  window.__plusminus = { plusAufgabe: plusAufgabe, uebertrag: uebertrag };
})();
