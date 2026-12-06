/* =====================================================================
   Knobelfabrik · Raum 1 (Gold Standard) · Spiel 3: «Rechenkette»
   Auf der Tafel steht eine Startzahl. Dann kommt eine Rechnung nach der
   anderen. Das Ergebnis von vorher verschwindet: Man rechnet im Kopf mit
   der eigenen Zahl weiter. Ohne Uhr: «Weiter», wenn man so weit ist.
   Schwierigkeit (eine Änderung pro Stufe): Anzahl Rechnungen, Zahlenraum
   (10, 20, 50, 100), Rechenarten (plus/minus, verdoppeln, mal, geteilt),
   wie oft nachgefragt wird (jedes Mal, jedes zweite Mal, nur am Ende).
   Die Aufgaben werden jedes Mal neu erzeugt.
   ===================================================================== */
(function () {
  "use strict";
  var BC = window.Knobelfabrik;
  var TAFEL_GRUEN = "#2F4A3A";

  /* one calculation step that keeps the number inside 0 … bereich */
  function schritt(api, wert, p) {
    var b = p.bereich, plus = b <= 10 ? [1, 5] : b <= 20 ? [1, 9] : b <= 50 ? [2, 20] : [5, 40];
    for (var v = 0; v < 60; v++) {
      var arten = ["plus", "minus"];
      if (p.ops >= 2) arten.push("mal2");
      if (p.ops >= 3) arten.push("mal");
      if (p.ops >= 4) arten.push("geteilt");
      var a = api.wahl(arten), n, neu;
      if (a === "plus") { n = api.zahl(plus[0], plus[1]); neu = wert + n; if (neu <= b) return { art: "+", n: n, neu: neu }; }
      else if (a === "minus") { n = api.zahl(plus[0], plus[1]); neu = wert - n; if (neu >= 0) return { art: "−", n: n, neu: neu }; }
      else if (a === "mal2") { if (wert > 0 && wert * 2 <= b) return { art: "×", n: 2, neu: wert * 2 }; }
      else if (a === "mal") { n = api.wahl([2, 3, 5, 10]); if (wert > 0 && wert * n <= b && wert <= 20) return { art: "×", n: n, neu: wert * n }; }
      else if (a === "geteilt") { n = api.wahl([2, 3, 4, 5, 10]); if (wert > 0 && wert % n === 0 && wert / n >= 1) return { art: ":", n: n, neu: wert / n }; }
    }
    return wert + 1 <= b ? { art: "+", n: 1, neu: wert + 1 } : { art: "−", n: 1, neu: wert - 1 };
  }
  function falsch(s, alt) {             // a typical slip: the other direction
    if (s.art === "+") return alt - s.n; if (s.art === "−") return alt + s.n;
    if (s.art === "×") return alt + s.n; return alt - s.n;
  }

  BC.spiel({
    id: "rechenkette",
    fokus: "Im Kopf weiterrechnen und die Zahl behalten",
    intro: ["«Meine Rechenkette! Eine Zahl, dann eine Rechnung nach der anderen.»",
            "«Das Ergebnis wische ich immer weg. Du rechnest immer mit deinem letzten Ergebnis weiter, im Kopf. Keine Uhr, kein Stress!»"],
    anleitung: ["Merk dir die Startzahl. Im Kästchen an der Tafel steht «dein letztes Ergebnis»: damit rechnest du.", "Du rechnest immer mit deinem letzten Ergebnis weiter. Mit «Weiter» kommt die nächste Rechnung. Wenn Gold Standard fragt, wählst du deine Zahl."],
    stufen: BC.leiter({ schritte: 3, bereich: 10, ops: 1, abfrage: 1 }, [
      { schritte: 4 }, { bereich: 20 }, { abfrage: 2 }, { ops: 2 }, { schritte: 5 }, { bereich: 50 },
      { ops: 3 }, { abfrage: 0 }, { schritte: 6 }, { bereich: 100 }, { ops: 4 }, { schritte: 7 }
    ]),
    runde: { versuche: 6 },
    ueben: { versuche: 2 },
    tasten: { pfeile: "alle", leer: "Wählen" },

    versuch: function (api, p, fertig) {
      var startZahl = api.zahl(p.bereich <= 10 ? 1 : 2, Math.min(p.bereich, p.bereich <= 20 ? 10 : 20));
      var kette = [], wert = startZahl, i;
      for (i = 0; i < p.schritte; i++) { var s = schritt(api, wert, p); s.alt = wert; kette.push(s); wert = s.neu; }
      function gefragt(j) { return p.abfrage === 1 || j === kette.length - 1 || (p.abfrage === 2 && j % 2 === 1); }

      var phase = "start", k = -1, opts = [], wahl = 0, gewaehlt = -1, fragen = 0, gut = 0, ab = api.jetzt(), hinweis = "";
      var spuren = [];                 // per question: right or not

      function naechster() {
        k++; gewaehlt = -1; hinweis = "";
        if (k >= kette.length) { abschluss(); return; }
        ab = api.jetzt(); api.ton("pop");
        if (gefragt(k)) {
          phase = "frage"; wahl = 0;
          var s = kette[k], v = s.neu, kand = [v + 1, v - 1, falsch(s, s.alt), v + 2, v - 2, v + 10, v - 10];
          opts = [v];
          api.mischen(kand).forEach(function (x) { if (x >= 0 && opts.indexOf(x) === -1 && opts.length < 4) opts.push(x); });
          opts = api.mischen(opts);
          api.sag(api.hilfe ? "Rechne " + (k === 0 ? startZahl : "dein letztes Ergebnis") + " " + s.art + " " + s.n + " und wähl das Ergebnis." :
            (k === 0 ? "Die Startzahl " : "Dein letztes Ergebnis ") + s.art + " " + s.n + ": Welche Zahl hast du jetzt?");
          if (api.auto) api.warte(700, function () { var z = api.trifft() ? opts.indexOf(v) : (opts.indexOf(v) + 1) % opts.length; wahl = z; antworte(z); });
        } else {
          phase = "rechnen";
          var s2 = kette[k], mit = k === 0 ? "Rechne mit der Startzahl: Startzahl " : "Rechne mit deinem letzten Ergebnis weiter: dein letztes Ergebnis ";
          api.sag(mit + s2.art + " " + s2.n + ". Merk dir das Ergebnis, dann «Weiter».");
          if (api.auto) api.warte(700, function () { if (phase === "rechnen") naechster(); });
        }
      }
      function antworte(j) {
        if (phase !== "frage") return;
        gewaehlt = j; fragen++;
        var ok = opts[j] === kette[k].neu;
        if (ok) { gut++; api.ton("gut"); hinweis = "Genau, " + kette[k].neu + "!"; }
        else { api.ton("sanft"); hinweis = "Es sind " + kette[k].neu + ". Wir rechnen mit " + kette[k].neu + " weiter."; }
        spuren.push(ok);
        phase = "antwort";
        if (api.auto) api.warte(ok ? 600 : 900, function () { if (phase === "antwort") naechster(); });
      }
      function abschluss() {
        phase = "ende";
        var anteil = fragen ? gut / fragen : 1, alles = gut === fragen;
        var weg = [startZahl + ""].concat(kette.map(function (s) { return s.art + " " + s.n + " = " + s.neu; }));
        fertig({
          richtig: alles, anteil: anteil, wert: kette.length, stumm: false,
          loesungGezeigt: true,     // every right number was already shown after a slip, and waited for «Weiter»
          info: { schritte: kette.length, fragen: fragen, gut: gut },
          erklaerung: alles ? "" : "Die ganze Kette: " + weg.join(", ") + ". Wenn du dich verrechnest, ist das kein Problem: Gold Standard sagt dir die richtige Zahl, und du rechnest damit weiter."
        });
      }

      function zahlFeld(j) { return { x: 400 - 160 + (j % 2) * 170, y: 360 + Math.floor(j / 2) * 92, w: 150, h: 80 }; }
      var WEITER = { x: 300, y: 400, w: 200, h: 60 };
      api.taste(function (key, e) {
        if (phase === "frage") {
          if (key === " ") { if (!e.repeat) antworte(wahl); return; }
          var alt = wahl;
          if (key === "ArrowRight" && wahl % 2 === 0 && wahl + 1 < opts.length) wahl++;
          else if (key === "ArrowLeft" && wahl % 2 === 1) wahl--;
          else if (key === "ArrowDown" && wahl + 2 < opts.length) wahl += 2;
          else if (key === "ArrowUp" && wahl >= 2) wahl -= 2;
          if (alt !== wahl) api.ton("tick");
          return;
        }
        if (key === " " && !e.repeat && (phase === "start" || phase === "rechnen" || phase === "antwort")) naechster();
      });
      api.tipp(function (x, y) {
        if (phase === "frage") { for (var j = 0; j < opts.length; j++) { var f = zahlFeld(j); if (api.drin(x, y, f.x, f.y, f.w, f.h)) { wahl = j; antworte(j); } } return; }
        if (phase === "antwort" && api.drin(x, y, 610, 470, 160, 56)) { naechster(); return; }
        if ((phase === "start" || phase === "rechnen") && api.drin(x, y, WEITER.x, WEITER.y, WEITER.w, WEITER.h)) naechster();
      });

      function tafel() {
        api.karte(150, 40, 500, 270, { fill: "#8A5A33", radius: 20 });
        api.rund(166, 56, 468, 238, 12); api.ctx.fillStyle = TAFEL_GRUEN; api.ctx.fill();
        /* progress: one chalk dot per calculation */
        for (var j = 0; j < kette.length; j++) {
          var x = 400 - (kette.length - 1) * 16 + j * 32;
          api.form(gefragt(j) ? "raute" : "kreis", x, 276, 8, j < k || (j === k && phase !== "frage" && phase !== "rechnen") ? "#FFF6E1" : j === k ? "#F2B632" : "rgba(255,246,225,0.25)", { dicke: 2, rand: "#FFF6E1" });
        }
      }
      function kreide(s, x, y, size) { api.text(s, x, y, { size: size || 64, font: "display", farbe: "#FFF6E1" }); }

      api.zeichne(function (ctx, now) {
        api.hintergrund("images/spiel/gs/ort-cafe.webp", 0.55);
        api.bildMalen("images/knobel/figuren/gs-tafel.webp", 4, 360, 200, 236);
        tafel();
        if (phase === "start") {
          api.text("Startzahl", 400, 96, { size: 26, farbe: "#FFF6E1" });
          kreide(String(startZahl), 400, 166, 96);
          api.text("Mit dieser Zahl rechnest du los.", 400, 248, { size: 20, farbe: "#FFF6E1", fett: false });
          api.knopf(WEITER.x, WEITER.y, WEITER.w, WEITER.h, "Weiter", { fokus: true });
          if (api.hilfe) api.text("Merk dir die Zahl!", 400, 360, { size: 24 });
          return;
        }
        if (phase === "ende") { kreide("Fertig!", 400, 170, 72); return; }
        var s = kette[k];
        /* the old number is wiped: a chalk box says what goes there («dein letztes Ergebnis»), then the
           calculation and «= ?»: [dein letztes Ergebnis] − 7 = ? */
        api.text((k + 1) + ". Rechnung", 400, 82, { size: 18, farbe: "#FFF6E1", fett: false });
        ctx.save(); ctx.strokeStyle = "#FFF6E1"; ctx.lineWidth = 4; ctx.lineJoin = "round";
        api.rund(180, 118, 196, 92, 14); ctx.stroke(); ctx.restore();
        if (k === 0) {
          api.text("die Startzahl", 278, api.hilfe ? 150 : 164, { size: 24, farbe: "#FFF6E1" });
          if (api.hilfe) api.text("(" + startZahl + ")", 278, 184, { size: 22, farbe: "#FFF6E1" });
        } else {
          api.text("dein letztes", 278, 148, { size: 24, farbe: "#FFF6E1" });
          api.text("Ergebnis", 278, 180, { size: 24, farbe: "#FFF6E1" });
        }
        /* «− 7 = ?» in one line, as big as fits next to the box */
        var rechnung = s.art + " " + s.n + "  =  ?", gr = 64;
        ctx.save();
        for (; gr > 34; gr -= 2) { ctx.font = "400 " + gr * (api.gross ? 1.12 : 1) + "px \"Bagel Fat One\", sans-serif"; if (ctx.measureText(rechnung).width <= 228) break; }
        ctx.restore();
        kreide(rechnung, 508, 162, gr);
        if (phase === "rechnen") {
          api.knopf(WEITER.x, WEITER.y, WEITER.w, WEITER.h, "Weiter", { fokus: true });
          api.text("Rechne im Kopf und merk dir das Ergebnis.", 490, 500, { size: 22, platte: true });
          return;
        }
        if (phase === "frage" || phase === "antwort") {
          api.text("Welche Zahl hast du jetzt?", 420, 334, { size: 24 });
          for (var j = 0; j < opts.length; j++) {
            var f = zahlFeld(j), richtig = phase === "antwort" && opts[j] === s.neu, falschGew = phase === "antwort" && gewaehlt === j && !richtig;
            api.karte(f.x, f.y, f.w, f.h, { fokus: phase === "frage" && wahl === j, fill: richtig ? "#DFF2C8" : falschGew ? "#FFF0C2" : "#FFFFFF", alpha: phase === "antwort" && !richtig && !falschGew ? 0.55 : 1 });
            api.text(String(opts[j]), f.x + f.w / 2, f.y + f.h / 2 + 2, { size: 40, font: "display" });
            if (richtig) api.form("stern", f.x + f.w - 14, f.y + 12, 12, "#F2B632", { dicke: 3 });
          }
          if (phase === "antwort") {
            api.karte(210, 548 - 2, 380, 46, { fill: "#FFFDF5", radius: 14, schatten: false });
            api.text(hinweis, 400, 569, { size: hinweis.length > 30 ? 17 : 20 });
            api.knopf(610, 470, 160, 56, "Weiter", { fokus: true, size: 20 });
          }
        }
      });
      api.sag(api.hilfe ? "Das ist die Startzahl. Merk sie dir gut und drück «Weiter». Danach rechnest du immer mit deinem letzten Ergebnis weiter." : "Merk dir die Startzahl. Damit rechnest du los.");
      if (api.auto) api.warte(700, function () { if (phase === "start") naechster(); });
    },

    auswertung: function (stats) {
      var fragen = 0, gut = 0, ganz = 0, laengste = 0;
      stats.versuche.forEach(function (r) { fragen += r.info.fragen; gut += r.info.gut; if (r.richtig) { ganz++; laengste = Math.max(laengste, r.info.schritte); } });
      return {
        zeilen: [ganz + " von " + stats.n + " Ketten ganz richtig gerechnet.", gut + " von " + fragen + " Zwischenzahlen gewusst."],
        bestes: laengste ? { wert: laengste, text: "Längste Kette ganz richtig: " + laengste + " Rechnungen", hoeher: true } : null
      };
    }
  });
})();
