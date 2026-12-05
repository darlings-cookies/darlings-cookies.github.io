/* =====================================================================
   Knobelfabrik · Raum 3 (Dough Vinci) · Spiel 17: «Farbenchaos»
   In der Mitte erscheint etwas Gemaltes, rundherum stehen vier
   Farbtöpfe (oben, links, rechts, unten = die vier Pfeiltasten). Das
   Kind wählt den Topf mit der richtigen Farbe.
   Inspiriert von der «Stroop-Aufgabe», kein Test. Zwei Varianten mit
   eigenem Fortschritt:
     «woerter»  ein Farbwort (ROT, BLAU …), gemalt in einer anderen Farbe:
                Es zählt die Farbe der Schrift, nicht das Wort.
     «formen»   ohne Lesen: Jeder Topf hat ein eigenes Zeichen (Herz,
                Tropfen, Stern, Raute). Eine Form erscheint in einer
                Farbe: Es zählt die Farbe, nicht die Form.
   Später wechselt die Regel (Pinsel = auf die Farbe achten, Auge = aufs
   Wort bzw. die Form achten). Richtigkeit kommt vor Tempo: Eine Uhr
   kommt erst auf höheren Stufen dazu (nie mit «Ohne Zeitdruck»).
   Schwierigkeit (eine Änderung pro Stufe): Anteil passender Bilder,
   Anzahl Farben, Zeit pro Bild, Regelwechsel.
   ===================================================================== */
(function () {
  "use strict";
  var BC = window.Knobelfabrik;
  var ATELIER = "images/knobel/orte/raum-atelier.webp", CHOC = "#3A1D12";
  var D = "images/spiel/dv/";
  var FARBEN = [
    { id: "rot", wort: "ROT", farbe: "#D7263D", topf: D + "topf-rot.webp", form: "herz", taste: "ArrowUp" },
    { id: "blau", wort: "BLAU", farbe: "#1F5FD1", topf: D + "topf-blau.webp", form: "tropfen", taste: "ArrowLeft" },
    { id: "gelb", wort: "GELB", farbe: "#F2B632", topf: D + "topf-gelb.webp", form: "stern", taste: "ArrowRight" },
    { id: "lila", wort: "LILA", farbe: "#8E44AD", topf: D + "topf-violett.webp", form: "raute", taste: "ArrowDown" }
  ];
  var POS = { ArrowUp: [400, 96], ArrowLeft: [150, 300], ArrowRight: [650, 300], ArrowDown: [400, 500] };
  var PFEIL = { ArrowUp: "↑", ArrowLeft: "←", ArrowRight: "→", ArrowDown: "↓" };

  BC.spiel({
    id: "farbenchaos",
    fokus: "Sich nicht ablenken lassen und Regeln wechseln",
    intro: ["«Ich habe meine Farben beschriftet. Leider … mit den falschen Farben. Kunst ist Chaos!»",
            "«Wähl immer den Topf mit der Farbe, die du SIEHST. Lass dich nicht reinlegen!»"],
    anleitung: ["Rundherum stehen vier Farbtöpfe. Jeder Pfeil zeigt zu einem Topf.", "Wähl den Topf mit der Farbe, die du siehst: Pfeiltaste drücken oder den Topf antippen."],
    varianten: [{ id: "woerter", name: "Mit Farbwörtern" }, { id: "formen", name: "Ohne Lesen (Formen)" }],
    stufen: BC.leiter({ farben: 3, passend: 0.5, zeit: 0, wechsel: 0, bilder: 8 }, [
      { passend: 0.34 }, { farben: 4 }, { passend: 0.2 }, { zeit: 4200 }, { wechsel: 1 }, { zeit: 3400 },
      { passend: 0.1 }, { wechsel: 2 }, { zeit: 2800 }, { wechsel: 3 }, { zeit: 2300 }, { bilder: 10 }
    ]),
    runde: { versuche: 5 },
    ueben: { versuche: 1 },
    tasten: { pfeile: "alle", leer: false },

    versuch: function (api, p, fertig) {
      var woerter = api.variante !== "formen";
      var farben = FARBEN.slice(0, p.farben);
      var n = api.hilfe ? 5 : api.ueben ? 6 : p.bilder;
      var zeit = api.ohneZeit ? 0 : p.zeit;
      /* the pictures: ink colour and word (or shape), mostly not matching */
      var bilder = [], regel = "farbe", i;
      for (i = 0; i < n; i++) {
        var f = api.wahl(farben), passend = api.rnd() < p.passend, w = f;
        if (!passend) { do { w = api.wahl(farben); } while (w === f); }
        if (p.wechsel === 1 && i === Math.floor(n / 2)) regel = regel === "farbe" ? "wort" : "farbe";
        else if (p.wechsel === 2 && i > 0 && i % 3 === 0) regel = regel === "farbe" ? "wort" : "farbe";
        else if (p.wechsel === 3 && i > 0) regel = api.rnd() < 0.5 ? "farbe" : "wort";
        bilder.push({ tinte: f, inhalt: w, regel: regel });
      }
      var k = -1, ab = 0, antwort = null, stats = { richtig: 0, konflikt: 0, konfliktRichtig: 0, langsam: 0, n: n, wechsel: 0 }, timer = null, phase = "start";

      function soll(b) { return b.regel === "farbe" ? b.tinte : b.inhalt; }
      function naechstes() {
        k++; antwort = null;
        if (k >= n) { ende(); return; }
        phase = "pause";
        api.warte(api.hilfe ? 700 : 380, function () {
          phase = "zeigen"; ab = api.jetzt();
          var b = bilder[k];
          if (k > 0 && bilder[k - 1].regel !== b.regel) { stats.wechsel++; api.ton("tick"); }
          if (zeit) timer = api.warte(zeit, zuLangsam);
          if (api.auto) api.warte(Math.min(700, (zeit || 1400) * 0.4), function () {
            if (phase !== "zeigen") return;
            var s = soll(bilder[k]), x = api.trifft() ? s : farben[(farben.indexOf(s) + 1) % farben.length];
            waehle(x);
          });
        });
      }
      function waehle(f) {
        if (phase !== "zeigen") return;
        phase = "antwort"; if (timer) api.halt(timer);
        var b = bilder[k], gut = f === soll(b), konflikt = b.tinte !== b.inhalt;
        antwort = { f: f, gut: gut };
        if (gut) stats.richtig++;
        if (konflikt) { stats.konflikt++; if (gut) stats.konfliktRichtig++; }
        api.ton(gut ? "pop" : "sanft");
        api.warte(gut ? 450 : 1100, naechstes);
      }
      function zuLangsam() {
        if (phase !== "zeigen") return;
        phase = "antwort"; stats.langsam++; antwort = { f: null, gut: false, langsam: true };
        api.warte(900, naechstes);
      }
      function ende() {
        phase = "ende";
        var anteil = stats.richtig / n;
        fertig({
          richtig: stats.richtig === n, anteil: anteil, info: stats, text: stats.richtig + " von " + n + "!",
          erklaerung: anteil >= 0.65 ? "" : (stats.langsam > n / 3
            ? "Ein paar Bilder waren schneller weg als du. Das ist kein Problem: Genau hinschauen ist wichtiger als Tempo."
            : woerter
              ? "Das Wort will dich reinlegen! Schau nur, mit welcher Farbe es gemalt ist. Ausser das Auge erscheint: Dann zählt das Wort."
              : "Die Form will dich reinlegen! Schau nur auf die Farbe. Ausser das Auge erscheint: Dann zählt die Form.")
        });
      }

      api.taste(function (key, e) {
        if (e.repeat || phase !== "zeigen") return;
        var f = farben.filter(function (x) { return x.taste === key; })[0];
        if (f) waehle(f);
      });
      api.tipp(function (x, y) {
        if (phase !== "zeigen") return;
        farben.forEach(function (f) { var q = POS[f.taste]; if (api.drin(x, y, q[0] - 80, q[1] - 70, 160, 140)) waehle(f); });
      });

      api.zeichne(function (ctx, now) {
        api.hintergrund(ATELIER, 0.6);
        api.figur("dough-vinci", 90, 590, 170, { src: "images/spiel/dv/dv-mischt.webp" });
        /* the pots */
        farben.forEach(function (f) {
          var q = POS[f.taste], gewaehlt = antwort && antwort.f === f, richtigTopf = phase === "antwort" && antwort && !antwort.gut && f === soll(bilder[k]);
          api.karte(q[0] - 78, q[1] - 66, 156, 132, { fill: gewaehlt ? (antwort.gut ? "#DFF2C8" : "#FFF0C2") : richtigTopf ? "#DFF2C8" : "#FFFDF6", rand: richtigTopf ? "#2F6B1E" : undefined, dicke: richtigTopf ? 6 : 4 });
          api.bildMalen(f.topf, q[0] - 70, q[1] - 60, 70, 84);
          api.form(f.form, q[0] + 38, q[1] - 22, 22, f.farbe, { dicke: 3 });
          api.text(f.wort, q[0], q[1] + 44, { size: 19 });
          api.text(PFEIL[f.taste], q[0] + 52, q[1] + 44, { size: 20, farbe: "#7A5A48" });
        });
        /* the picture in the middle */
        api.karte(255, 205, 290, 190, { fill: "#FFFFFF" });
        if (phase === "zeigen" || phase === "antwort") {
          var b = bilder[k], regelFarbe = b.regel === "farbe";
          if (p.wechsel) {
            api.karte(330, 170, 140, 40, { fill: regelFarbe ? "#FFE9A8" : "#D9ECFF", radius: 20 });
            api.bildMalen(regelFarbe ? "images/spiel/dv/pinsel-rund.webp" : "images/spiel/dv/auge.webp", 338, 172, 36, 36);
            api.text(regelFarbe ? "Farbe!" : (woerter ? "Wort!" : "Form!"), 420, 190, { size: 20, font: "display" });
          }
          if (woerter) {
            ctx.save(); ctx.font = "400 78px \"Bagel Fat One\", sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
            ctx.lineWidth = 7; ctx.strokeStyle = CHOC; ctx.lineJoin = "round"; ctx.strokeText(b.inhalt.wort, 400, 306);
            ctx.fillStyle = b.tinte.farbe; ctx.fillText(b.inhalt.wort, 400, 306); ctx.restore();
          } else api.form(b.inhalt.form, 400, 300, 70, b.tinte.farbe, { dicke: 5 });
          if (antwort && antwort.langsam) api.text("Schon weg. Weiter geht's!", 400, 372, { size: 18 });
        } else if (phase === "pause") api.text("…", 400, 300, { size: 40, font: "display" });
        api.text((Math.max(0, Math.min(n, k + 1))) + " / " + n, 740, 26, { size: 20, platte: true });
        if (zeit && phase === "zeigen") {
          var rest = Math.max(0, 1 - (now - ab) / zeit);
          api.karte(300, 405, 200, 14, { fill: "#FFFFFF", schatten: false, radius: 7, dicke: 2 });
          ctx.fillStyle = "#8FA24B"; api.rund(302, 407, 196 * rest, 10, 5); ctx.fill();
        }
      });
      var satz = woerter ? "Wähl den Topf mit der Farbe der Schrift, nicht mit dem Wort!" : "Wähl den Topf mit der Farbe, nicht mit der Form!";
      if (p.wechsel) satz += woerter ? " Beim Auge zählt das Wort." : " Beim Auge zählt die Form.";
      api.sag(api.hilfe ? (woerter ? "Hier steht ein Farbwort. Es ist aber in einer anderen Farbe gemalt. Die gemalte Farbe zählt!" : "Jeder Topf hat ein Zeichen. Die Form will dich reinlegen: Nur die Farbe zählt!") : satz);
      api.warte(500, naechstes);
    },

    auswertung: function (stats) {
      var s = { richtig: 0, n: 0, konflikt: 0, konfliktRichtig: 0, langsam: 0 };
      stats.versuche.forEach(function (r) { Object.keys(s).forEach(function (k) { s[k] += r.info[k] || 0; }); });
      var zeilen = [s.richtig + " von " + s.n + " Töpfen richtig gewählt.", "Nicht reinlegen lassen: " + s.konfliktRichtig + " von " + s.konflikt + " kniffligen Bildern."];
      if (s.langsam) zeilen.push("Zu schnell weg: " + s.langsam + ". Genauigkeit ist wichtiger als Tempo.");
      return { zeilen: zeilen, bestes: s.n ? { wert: Math.round(s.richtig / s.n * 100), text: "Beste Runde: " + s.richtig + " von " + s.n + " richtig", hoeher: true } : null };
    }
  });
})();
