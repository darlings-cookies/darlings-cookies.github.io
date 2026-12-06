/* =====================================================================
   Schulzimmer · Mathe · Spiel 46: «Kekse teilen»
   Kekse gerecht in Schachteln verteilen: Durch rechnen mit dem kleinen
   Einmaleins und dem Zehnereinmaleins. Eigene Aufgaben, immer neu.
   Schwierigkeit (eine Änderung pro Stufe): durch 2·5·10, dann 3 und 4,
   dann 6, dann 7·8·9, dann «Welche Zahl fehlt?».
   ===================================================================== */
(function () {
  "use strict";
  var BC = window.Knobelfabrik, KM = window.KnobelMathe;
  if (!BC || !KM) return;
  var DURCH = ":";
  var TEILER = [[2, 5, 10], [2, 3, 4, 5, 10], [2, 3, 4, 5, 6, 10], [2, 3, 4, 5, 6, 7, 8, 9, 10]];

  /* one task: a : b = q (always exact) */
  function aufgabe(p, variante, R) {
    var zehner = variante === "zehner" || (variante === "gemischt" && R.rnd() < 0.5);
    var b = R.wahl(TEILER[p.r]), q = R.zahl(2, 10), a = b * q, art = "klein";
    var kern = a + " : " + b + " = " + q;
    if (zehner) {
      if (R.rnd() < 0.5) { a = a * 10; q = q * 10; art = "zehnerq"; }      // 420 : 6 = 70
      else { a = a * 10; b = b * 10; art = "zehnerb"; }                   // 480 : 80 = 6
    }
    var denk = art === "klein" ? a + " : " + b + " = " + q + ", denn " + q + " · " + b + " = " + a + "."
      : "Denk an " + kern + ". " + (art === "zehnerq" ? "Es sind zehnmal mehr Kekse, also kommen zehnmal mehr in jede Schachtel: " + q + "." : "Beide Zahlen sind zehnmal grösser, das Ergebnis bleibt gleich: " + q + ".");
    if (p.luecke) {
      return { teile: [a + " " + DURCH, { feld: 0, w: 130 }, "= " + q], loesung: [b], a: a, b: b, q: q, art: art,
               denk: "Durch welche Zahl gibt " + a + " genau " + q + "? Durch " + b + ", denn " + q + " · " + b + " = " + a + "." };
    }
    return { teile: [a + " " + DURCH + " " + b + " =", { feld: 0, w: 140 }], loesung: [q], a: a, b: b, q: q, art: art, denk: denk };
  }
  KM.gen = KM.gen || {};
  KM.gen.teilen = aufgabe;

  BC.spiel({
    id: "teilen",
    fokus: "Durch rechnen",
    intro: ["Die Kekse sollen gerecht in die Schachteln.", "Wie viele kommen in jede Schachtel?"],
    anleitung: ["Rechne die Durch-Aufgabe.", "Tipp die Zahl ein (oder schreib sie mit der Tastatur) und drück «OK»."],
    varianten: [{ id: "klein", name: "Kleines Einmaleins" }, { id: "zehner", name: "Zehnereinmaleins" }, { id: "gemischt", name: "Gemischt" }],
    stufen: BC.leiter({ r: 0, luecke: 0 }, [{ r: 1 }, { r: 2 }, { r: 3 }, { luecke: 1 }]),
    tasten: { pfeile: false, leer: false },
    bilder: ["images/knobel/schulzimmer/zimmer.webp", "images/spiel/gs/dinge/d-box.webp", "images/spiel/gs/dinge/d-keks.webp"],

    versuch: function (api, p, fertig) {
      var A = aufgabe(p, api.variante, api);
      api.sag(api.hilfe ? "Wie viele kommen in jede Schachtel? Tipp die Zahl ein und drück «OK»." : p.luecke ? "Durch welche Zahl?" : "Wie viele für jede Schachtel?");
      KM.rechne(api, {
        felder: [{ stellen: 3 }], loesung: A.loesung, denk: A.denk, info: { art: A.art }, wert: A.a, funkelX: 400, funkelY: 140,
        malen: function (ctx, now, z) {
          api.hintergrund("images/knobel/schulzimmer/zimmer.webp", 0.55);
          api.karte(110, 64, 580, 150, { fill: "#FFFDF5", radius: 22 });
          KM.ausdruck(api, A.teile, 400, 139, { size: 48, z: z, loesung: A.loesung });
          /* the boxes: how many boxes and how many cookies in each (only what is not the answer is shown first) */
          var boxen = A.art === "zehnerb" ? A.q : A.b, proBox = A.art === "zehnerb" ? A.b : A.q;
          var boxenSindAntwort = (A.art === "zehnerb") !== !!p.luecke, offen = z.phase !== "wahl";
          if (!boxenSindAntwort || offen) {
            var zeig = Math.min(boxen, 10), bw = Math.min(72, 640 / zeig), x0 = 400 - zeig * bw / 2;
            for (var i = 0; i < zeig; i++) {
              var x = x0 + i * bw, t = offen ? Math.min(1, Math.max(0, (now - z.ab - i * 60) / 300)) : 0;
              api.bildMalen("images/spiel/gs/dinge/d-box.webp", x + 4, 318, bw - 8, (bw - 8) * 0.9);
              if (t > 0) {
                ctx.save(); ctx.globalAlpha = t;
                if (proBox <= 9) for (var k = 0; k < proBox; k++) api.bildMalen("images/spiel/gs/dinge/d-keks.webp", x + 8 + (k % 3) * (bw - 16) / 3, 300 - Math.floor(k / 3) * 12 - t * 4, (bw - 16) / 3, (bw - 16) / 4.5);
                else api.text(String(proBox), x + bw / 2, 300 - t * 6, { size: 22, font: "display", platte: true });
                ctx.restore();
              }
            }
          }
          if (z.phase === "falsch") KM.richtigIst(api, "Richtig ist: " + KM.zahl(A.loesung[0]), 400, 262);
          else if (z.phase === "wahl") api.text(boxenSindAntwort ? A.a + " Kekse, immer " + proBox + " in eine Schachtel" : A.a + " Kekse, " + boxen + " Schachteln", 400, 262, { size: 20, platte: true });
        }
      }, fertig);
    },

    auswertung: function (stats) {
      var gut = stats.versuche.filter(function (r) { return r.richtig; }).length;
      return { zeilen: [gut + " von " + stats.n + " Aufgaben gerecht verteilt."] };
    }
  });
})();
