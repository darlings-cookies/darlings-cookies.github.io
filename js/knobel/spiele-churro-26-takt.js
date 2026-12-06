/* =====================================================================
   Knobelfabrik · Raum 5 (Charming Churro) · Spiel 26: «Im richtigen Takt»
   Churro klatscht im Jazzclub einen kurzen Rhythmus. Das Kind klatscht
   ihn mit der Leertaste (oder durch Tippen) nach. Bewertet werden die
   Abstände zwischen den Schlägen, mit einer grosszügigen Toleranz.
   Zwei Varianten mit eigenem Fortschritt:
     «hoeren»  der Rhythmus kommt als Klang, dazu pulsiert nur eine Trommel
     «sehen»   der Rhythmus erscheint als Lichter auf einer Zeitleiste
               (für Kinder, die sich nicht auf den Ton verlassen können)
   Kein Test, kein Musik-Urteil.
   Schwierigkeit (eine Änderung pro Stufe): Anzahl Schläge, Art der
   Abstände (gleich, lang, kurz, punktiert), Tempo, Toleranz.
   ===================================================================== */
(function () {
  "use strict";
  var BC = window.Knobelfabrik;
  var RAUM = "images/spiel/cc/ort-jazzclub.webp";
  var CC = "images/spiel/cc/churro-";
  var ABSTAENDE = { 0: [2], 1: [2, 4], 2: [1, 2, 4], 3: [1, 2, 3, 4] };     // in eighth notes

  function muster(api, p) {
    var erlaubt = ABSTAENDE[p.kom], ab = [], summe = 0, i;
    for (var versuch = 0; versuch < 30; versuch++) {
      ab = []; summe = 0;
      for (i = 0; i < p.n - 1; i++) {
        var a = api.wahl(erlaubt);
        if (a === 1 && i > 0 && ab[i - 1] === 1 && api.rnd() < 0.6) a = 2;   // not too many fast ones in a row
        ab.push(a); summe += a;
      }
      var neu = p.kom === 0 || ab.some(function (x) { return x !== 2; });     // the new kind of gap really shows up
      if (summe <= 16 && neu) break;
    }
    return ab;
  }

  BC.spiel({
    id: "takt",
    fokus: "Einen Rhythmus hören oder sehen und nachklopfen",
    intro: ["«Willkommen im Cinnamon Jazz Club, Darling! Ich klatsche dir einen Rhythmus vor.»",
            "«Du klatschst ihn nach: mit der Leertaste. Nicht zu schnell, nicht zu langsam. Genau im Takt!»"],
    anleitung: ["Hör zu (oder schau auf die Lichter), wie Charming Churro klatscht.", "Dann klatschst du gleich: Leertaste oder tippen."],
    varianten: [{ id: "hoeren", name: "Hören und klatschen" }, { id: "sehen", name: "Sehen und klatschen" }],
    stufen: BC.leiter({ n: 3, kom: 0, bpm: 84, tol: 0.3 }, [
      { n: 4 }, { kom: 1 }, { tol: 0.26 }, { n: 5 }, { bpm: 94 }, { kom: 2 }, { n: 6 },
      { tol: 0.22 }, { bpm: 102 }, { kom: 3 }, { n: 7 }, { tol: 0.19 }, { bpm: 110 }, { n: 8 }
    ]),
    runde: { versuche: 8 },
    ueben: { versuche: 2 },
    tasten: { pfeile: false, leer: "Klatsch!" },

    versuch: function (api, p, fertig) {
      var sehen = api.variante === "sehen";
      var bpm = p.bpm * (api.hilfe ? 0.85 : 1) * (api.ohneZeit ? 0.9 : 1);
      var u = 60000 / bpm / 2, ab = muster(api, p), zeiten = [0], i;
      for (i = 0; i < ab.length; i++) zeiten.push(zeiten[i] + ab[i] * u);
      var dauer = zeiten[zeiten.length - 1] || u;
      var phase = "vor", start = 0, schlag = -1, schlagAb = -1e9, taps = [], tapAb = -1e9, timer = null, ergebnis = null;

      /* Churro claps the rhythm */
      function vorspielen() {
        phase = "spielt"; start = api.jetzt();
        zeiten.forEach(function (t, j) {
          api.warte(t, function () { schlag = j; schlagAb = api.jetzt(); klatsch(true); });
        });
        api.warte(dauer + Math.max(700, u * 2), function () { phase = "du"; api.sag(api.hilfe ? "Jetzt du! Klatsch genauso: Leertaste oder tippen." : "Jetzt du!"); warteAufErsten(); if (api.auto) autoKlatschen(); });
      }
      function klatsch(churro) {
        api.note(churro ? 1568 : 1319, 45, "square", 0.08);
        api.note(churro ? 196 : 220, 110, "sine", 0.2);
      }
      function warteAufErsten() {
        timer = api.warte(9000, function () { if (phase === "du" && !taps.length) pruefe(); });
      }
      function tap(ms) {
        if (phase !== "du") return;
        taps.push(ms); tapAb = api.jetzt(); klatsch(false);
        if (timer) api.halt(timer);
        if (taps.length >= zeiten.length) { phase = "warten"; api.warte(350, pruefe); return; }
        var groesster = Math.max.apply(null, ab.concat([2])) * u;
        timer = api.warte(groesster * 2.2 + 1200, function () { if (phase === "du") pruefe(); });
      }
      function pruefe() {
        phase = "aufloesung";
        var n = zeiten.length, m = taps.length, ok = 0, marken = [], hinweis = "";
        var ich = taps.map(function (t) { return t - (taps[0] || 0); });
        for (var j = 1; j < Math.min(n, m); j++) {
          var soll = zeiten[j] - zeiten[j - 1], ist = ich[j] - ich[j - 1], d = ist - soll;
          var gut = Math.abs(d) <= Math.max(90, p.tol * soll);
          marken[j] = gut;
          if (gut) ok++;
          else if (!hinweis) hinweis = "Schlag " + (j + 1) + " kam etwas zu " + (d > 0 ? "spät" : "früh") + ".";
        }
        marken[0] = m > 0;
        var anteil = n > 1 ? ok / (n - 1) : 1;
        if (m !== n) anteil *= Math.max(0, 1 - Math.abs(m - n) / n);
        if (!m) anteil = 0;
        ergebnis = { ich: ich, marken: marken };
        var alles = m === n && ok === n - 1;
        var erkl = "";
        if (!alles) {
          if (!m) erkl = "Du hast noch nicht geklatscht. Nach Charming Churros Rhythmus bist du dran: Leertaste oder tippen.";
          else if (m < n) erkl = "Es waren " + n + " Schläge. Du hast " + m + " Mal geklatscht. Tipp: Zähl die Schläge leise mit.";
          else if (m > n) erkl = "Es waren nur " + n + " Schläge. Du hast " + m + " Mal geklatscht. Tipp: Zähl die Schläge leise mit.";
          else erkl = hinweis + " Tipp: Wipp mit dem Kopf mit, während Charming Churro klatscht. So spürst du die Abstände.";
        }
        fertig({ richtig: alles, anteil: anteil, wert: n, info: { n: n, ok: alles ? 1 : 0, abstaende: n - 1, gut: ok }, erklaerung: erkl,
          loesung: false, pause: alles ? 1400 : 2200 });   // a rhythm: nothing to study, so no «Weiter» after every slip; a little longer to see the two rows
      }
      function autoKlatschen() {
        var t = 0;
        taps = [0];
        for (var j = 0; j < ab.length; j++) {
          var f = api.trifft() ? 1 + (api.rnd() * 0.08 - 0.04) : 1.6;
          t += ab[j] * u * f; taps.push(t);
        }
        tapAb = api.jetzt(); api.warte(400, pruefe);
      }

      api.taste(function (key, e) { if (key === " " && !e.repeat) tap(e && e.timeStamp ? e.timeStamp : performance.now()); });
      api.tipp(function () { tap(performance.now()); });

      var LEISTE = { x: 290, w: 440, y: 455 };
      function schild(t, x, y, size) {           // light text on a dark plate, readable on any background
        api.ctx.save(); api.ctx.font = "400 " + size + "px \"Bagel Fat One\", sans-serif";
        var w = api.ctx.measureText(t).width + 44; api.ctx.restore();
        api.karte(x - w / 2, y - size * 0.9, w, size * 1.8, { fill: "rgba(58,29,18,0.82)", radius: size * 0.9, schatten: false });
        api.text(t, x, y + 2, { size: size, font: "display", farbe: "#FFF6E1" });
      }
      function lx(t, gesamt) { return LEISTE.x + (gesamt ? t / gesamt : 0) * LEISTE.w; }
      api.zeichne(function (ctx, now) {
        api.hintergrund(RAUM, 0.42);
        var puls = Math.max(0, 1 - (now - Math.max(schlagAb, tapAb)) / 260);
        var churroBild = { src: phase === "spielt" && puls > 0.4 ? "images/knobel/figuren/cc-klatscht.webp" : CC + (phase === "du" ? "offen.webp" : "kusshand.webp") };
        api.figur("charming-churro", 125, 575, 235, churroBild);
        /* the drum in the middle */
        var r = 86 + (api.ruhig ? 0 : puls * 12), trB = api.bild("images/knobel/dinge/trommel.webp");
        if (api.bereit(trB)) {                        // the painted drum, glowing on each beat
          if (puls > 0.05) { ctx.save(); ctx.fillStyle = "rgba(255,233,168," + (0.6 * puls) + ")"; ctx.beginPath(); ctx.arc(430, 230, r + 30, 0, Math.PI * 2); ctx.fill(); ctx.restore(); }
          var tw = (r + 14) * 2, th2 = tw * trB.naturalHeight / trB.naturalWidth;
          ctx.drawImage(trB, 430 - tw / 2, 230 - th2 / 2, tw, th2);
        } else {
          api.form("kreis", 430, 230, r + 14, "#8A3A2A", { dicke: 5 });
          api.form("kreis", 430, 230, r, puls > 0.05 ? "#FFE9A8" : "#FFF6E1", { dicke: 5 });
          api.form("stern", 430, 230, 26 + puls * 14, phase === "du" ? "#F2B632" : "#E9B9AE", { dicke: 3 });
        }
        var titel = phase === "vor" ? (sehen ? "Schau auf die Lichter …" : "Hör gut zu …") : phase === "spielt" ? (sehen ? "Charming Churro klatscht: schau hin!" : "Charming Churro klatscht …") : phase === "du" || phase === "warten" ? "Jetzt du!" : "";
        if (titel) schild(titel, 430, 62, 30);
        if (phase === "du") schild(taps.length + " / " + (api.hilfe || p.n <= 4 ? zeiten.length : "?"), 430, 362, 24);

        if (sehen && (phase === "vor" || phase === "spielt")) {
          api.karte(LEISTE.x - 24, LEISTE.y - 36, LEISTE.w + 48, 72, { fill: "rgba(255,246,225,0.92)", radius: 36 });
          var lauf = phase === "spielt" ? Math.min(dauer, now - start) : 0;
          var eng = Math.min.apply(null, ab.concat([4])) * u / dauer * LEISTE.w, rr = Math.max(7, Math.min(14, eng / 2 - 2));
          zeiten.forEach(function (t, j) {
            var an = phase === "spielt" && j <= schlag;
            api.form(an ? "stern" : "kreis", lx(t, dauer), LEISTE.y, an ? rr * 1.5 : rr, an ? "#F2B632" : "#E8D9C4", { dicke: 3 });
          });
          if (phase === "spielt" && !api.ruhig) { ctx.fillStyle = "rgba(58,29,18,0.5)"; ctx.fillRect(lx(lauf, dauer) - 2, LEISTE.y - 30, 4, 60); }
        }
        if (phase === "aufloesung" && ergebnis) {
          var gesamt = Math.max(dauer, ergebnis.ich.length ? ergebnis.ich[ergebnis.ich.length - 1] : 0);
          api.karte(215, 380, 565, 170, { fill: "rgba(255,246,225,0.95)", radius: 22 });
          api.text("Charming Churro", 236, 400, { size: 16, align: "left" }); api.text("Du", 236, 470, { size: 16, align: "left" });   // labels above their rows
          zeiten.forEach(function (t) { api.form("kreis", lx(t, gesamt) + 20, 428, 13, "#F2B632", { dicke: 3 }); });
          ergebnis.ich.forEach(function (t, j) {
            var gut = ergebnis.marken[j];
            api.form(gut ? "stern" : "dreieck", lx(t, gesamt) + 20, 498, gut ? 16 : 13, gut ? "#F2B632" : "#FBE6AE", { dicke: 3 });
          });
          if (!ergebnis.ich.length) api.text("(noch kein Klatschen)", 500, 498, { size: 18, farbe: "#8A6A5A" });
        }
        if (phase === "du" && !api.ruhig && puls > 0) {
          ctx.save(); ctx.globalAlpha = puls * 0.7; api.form("herz", 520 + puls * 30, 150 - puls * 40, 14, "#E05A6A", { dicke: 2 }); ctx.restore();
        }
      });

      api.sag(api.hilfe ? (sehen ? "Schau auf die Lichter: So klatscht Charming Churro. Danach bist du dran." : "Hör zu: So klatscht Charming Churro. Danach bist du dran.") :
        (sehen ? "Schau gut hin …" : !BC.einst.ton ? "Der Ton ist aus. Tipp: Ton an, oder «Sehen und klatschen» wählen." : "Hör gut zu …"));
      api.warte(api.hilfe ? 1100 : 800, vorspielen);
    },

    auswertung: function (stats) {
      var ganz = stats.versuche.filter(function (r) { return r.richtig; });
      var gut = 0, alle = 0;
      stats.versuche.forEach(function (r) { gut += r.info.gut; alle += r.info.abstaende; });
      var laengste = ganz.reduce(function (m, r) { return Math.max(m, r.info.n); }, 0);
      return {
        zeilen: [ganz.length + " von " + stats.n + " Rhythmen ganz im Takt.", gut + " von " + alle + " Abständen getroffen."],
        bestes: laengste ? { wert: laengste, text: "Längster Rhythmus ganz im Takt: " + laengste + " Schläge", hoeher: true } : null
      };
    }
  });
})();
