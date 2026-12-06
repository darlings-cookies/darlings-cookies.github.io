/* =====================================================================
   Schulzimmer · Mathe · Spiel 44: «Rechnen bis 1000»
   Die Keksmaschine braucht die richtige Zahl. Plus, Minus, gemischt oder
   «Welche Zahl fehlt?». Jede richtige Zahl schickt einen Keks aufs
   Förderband. Eigene Aufgaben, immer neu ausgedacht.
   Schwierigkeit (eine Änderung pro Stufe): ohne / mit Übertrag, Zahlen bis
   100, 500, 1000, dann Fünfer- und Einerschritte.
   ===================================================================== */
(function () {
  "use strict";
  var BC = window.Knobelfabrik, KM = window.KnobelMathe;
  if (!BC || !KM) return;
  var MINUS = "−";

  /* ---------- the task generator (pure, so it can be tested) ---------- */
  function uebertrag(a, b) { var c = 0, ja = false; while (a > 0 || b > 0) { var s = a % 10 + b % 10 + c; c = s >= 10 ? 1 : 0; if (c) ja = true; a = Math.floor(a / 10); b = Math.floor(b / 10); } return ja; }
  function borgen(a, b) { var br = 0, ja = false; while (a > 0 || b > 0) { var d = a % 10 - b % 10 - br; br = d < 0 ? 1 : 0; if (br) ja = true; a = Math.floor(a / 10); b = Math.floor(b / 10); } return ja; }
  function passtSchritt(n, s) { return s === 5 ? n % 10 === 5 : s === 1 ? n % 10 !== 0 : true; }   // 5er/1er steps: really use them
  function plusPaar(p, R) {
    var s = p.schritt, beste = null;
    for (var v = 0; v < 300; v++) {
      var unten = p.max >= 500 ? Math.floor(p.max / s / 10) : 1;     // bigger number spaces: mostly bigger numbers
      var a = s * R.zahl(unten, Math.max(unten, p.max / s - 2)), b = s * R.zahl(1, Math.max(1, (p.max - a) / s));
      if (a + b > p.max || b < s) continue;
      if (!(passtSchritt(a, s) || passtSchritt(b, s))) continue;
      var ue = uebertrag(a, b);
      if (p.ueber === 0 && ue) continue;
      beste = [a, b];
      if (p.ueber === 0 || ue || R.rnd() < 0.3) break;
    }
    return beste || [s, s];
  }
  function minusPaar(p, R) {
    var s = p.schritt, beste = null;
    for (var v = 0; v < 300; v++) {
      var a = s * R.zahl(p.max >= 500 ? Math.floor(p.max / s / 5) : 2, p.max / s), b = s * R.zahl(1, a / s - 1);
      if (b >= a) continue;
      if (!(passtSchritt(a, s) || passtSchritt(b, s))) continue;
      var br = borgen(a, b);
      if (p.ueber === 0 && br) continue;
      beste = [a, b];
      if (p.ueber === 0 || br || R.rnd() < 0.3) break;
    }
    return beste || [2 * s, s];
  }
  function denkPlus(a, b) {
    var h = b - b % 100, r = b % 100, naechster = Math.ceil((a + 1) / 100) * 100;
    if (h && r) return "Erst die Hunderter, dann den Rest: " + a + " + " + h + " = " + (a + h) + ", dann + " + r + " = " + (a + b) + ".";
    if (!h && a + b > naechster && a % 100) return "Bis zum nächsten Hunderter: " + a + " + " + (naechster - a) + " = " + naechster + ", dann + " + (a + b - naechster) + " = " + (a + b) + ".";
    return "Hunderter zu Hundertern, Zehner zu Zehnern, Einer zu Einern: " + a + " + " + b + " = " + (a + b) + ".";
  }
  function denkMinus(a, b) {
    var h = b - b % 100, r = b % 100, vorher = Math.floor((a - 1) / 100) * 100;
    if (h && r) return "Erst die Hunderter weg, dann den Rest: " + a + " " + MINUS + " " + h + " = " + (a - h) + ", dann " + MINUS + " " + r + " = " + (a - b) + ".";
    if (!h && a - b < vorher && a % 100) return "Zuerst bis zum Hunderter zurück: " + a + " " + MINUS + " " + (a - vorher) + " = " + vorher + ", dann " + MINUS + " " + (b - (a - vorher)) + " = " + (a - b) + ".";
    return a + " " + MINUS + " " + b + " = " + (a - b) + ". Probe: " + (a - b) + " + " + b + " = " + a + ".";
  }
  /* one task: { teile, loesung, denk, art } — teile for KM.ausdruck */
  function aufgabe(p, variante, R) {
    var art = variante === "gemischt" ? R.wahl(["plus", "minus"]) : variante || "plus";
    if (art === "luecke") {
      var plus = R.rnd() < 0.55, pq = plus ? plusPaar(p, R) : minusPaar(p, R), a = pq[0], b = pq[1];
      var vorne = p.max >= 500 && R.rnd() < 0.35;      // from 500 on, sometimes the first number is missing
      if (plus) {
        var c = a + b;
        return vorne ? { teile: [{ feld: 0, w: 150 }, "+ " + b + " = " + c], loesung: [a], art: "luecke",
                         denk: "Rechne rückwärts: " + c + " " + MINUS + " " + b + " = " + a + ". Probe: " + a + " + " + b + " = " + c + "." }
                     : { teile: [a + " +", { feld: 0, w: 150 }, "= " + c], loesung: [b], art: "luecke",
                         denk: "Wie viel fehlt von " + a + " bis " + c + "? Es sind " + b + ". Probe: " + a + " + " + b + " = " + c + "." };
      }
      var d = a - b;
      return vorne ? { teile: [{ feld: 0, w: 150 }, MINUS + " " + b + " = " + d], loesung: [a], art: "luecke",
                       denk: "Rechne rückwärts: " + d + " + " + b + " = " + a + ". Probe: " + a + " " + MINUS + " " + b + " = " + d + "." }
                   : { teile: [a + " " + MINUS, { feld: 0, w: 150 }, "= " + d], loesung: [b], art: "luecke",
                       denk: "Wie viel fehlt von " + d + " bis " + a + "? Es sind " + b + ". Probe: " + a + " " + MINUS + " " + b + " = " + d + "." };
    }
    if (art === "minus") { var m = minusPaar(p, R); return { teile: [m[0] + " " + MINUS + " " + m[1] + " =", { feld: 0, w: 150 }], loesung: [m[0] - m[1]], denk: denkMinus(m[0], m[1]), art: "minus" }; }
    var pl = plusPaar(p, R);
    return { teile: [pl[0] + " + " + pl[1] + " =", { feld: 0, w: 150 }], loesung: [pl[0] + pl[1]], denk: denkPlus(pl[0], pl[1]), art: "plus" };
  }
  KM.gen = KM.gen || {};
  KM.gen.rechnen = aufgabe;

  var STUFEN = BC.leiter({ max: 100, schritt: 10, ueber: 0 }, [
    { ueber: 1 }, { max: 500 }, { max: 1000 }, { schritt: 5 }, { schritt: 1 }
  ]);

  BC.spiel({
    id: "rechnen1000",
    fokus: "Plus und Minus bis 1000",
    intro: ["Die Keksmaschine rechnet nur, wenn du ihr die richtige Zahl gibst.", "Jede richtige Zahl schickt einen Keks aufs Förderband."],
    anleitung: ["Rechne die Aufgabe.", "Tipp die Zahl ein (oder schreib sie mit der Tastatur) und drück «OK»."],
    varianten: [{ id: "plus", name: "Plus" }, { id: "minus", name: "Minus" }, { id: "gemischt", name: "Gemischt" }, { id: "luecke", name: "Welche Zahl fehlt?" }],
    stufen: STUFEN,
    tasten: { pfeile: false, leer: false },
    bilder: ["images/spiel/bb/maschine.webp", "images/knobel/dinge/foerderband.webp", "images/spiel/gs/dinge/d-keks.webp", "images/knobel/schulzimmer/zimmer.webp"],

    versuch: function (api, p, fertig) {
      var A = aufgabe(p, api.variante, api);
      api.sag(api.hilfe ? "Rechne im Kopf. Dann tipp die Zahl ein und drück «OK»." : A.art === "luecke" ? "Welche Zahl fehlt?" : "Was kommt heraus?");
      var keks = Math.min(7, KM.serie);
      KM.rechne(api, {
        felder: [{ stellen: 4 }], loesung: A.loesung, denk: A.denk, info: { art: A.art }, wert: A.loesung[0], funkelX: 560, funkelY: 140,
        malen: function (ctx, now, z) {
          api.hintergrund("images/knobel/schulzimmer/zimmer.webp", 0.55);
          api.bildMalen("images/spiel/bb/maschine.webp", 18, 178, 200, 210);
          api.karte(170, 70, 610, 150, { fill: "#FFFDF5", radius: 22 });
          KM.ausdruck(api, A.teile, 475, 145, { size: 46, z: z, loesung: A.loesung });
          /* the conveyor: one cookie per right answer in a row */
          api.bildMalen("images/knobel/dinge/foerderband.webp", 210, 320, 560, 110);
          var n = keks + (z.phase === "gut" ? 1 : 0);
          for (var i = 0; i < Math.min(8, n); i++) {
            var neu = z.phase === "gut" && i === n - 1, t = neu ? Math.min(1, (now - z.ab) / 500) : 1;
            api.bildMalen("images/spiel/gs/dinge/d-keks.webp", 240 + i * 64 - (1 - t) * 40, 292 - (1 - t) * 30, 56, 40);
          }
          if (z.phase === "falsch") KM.richtigIst(api, "Richtig ist: " + KM.zahl(A.loesung[0]), 475, 262);
          else if (n === 0) api.text("Jede richtige Zahl: ein Keks!", 490, 262, { size: 20, platte: true });
        }
      }, fertig);
    },

    auswertung: function (stats) {
      var gut = stats.versuche.filter(function (r) { return r.richtig; }).length;
      return { zeilen: [gut + " von " + stats.n + " Aufgaben richtig gerechnet.", gut ? gut + (gut === 1 ? " Keks" : " Kekse") + " aus der Keksmaschine." : "Die Keksmaschine wartet aufs nächste Mal."] };
    }
  });
})();
