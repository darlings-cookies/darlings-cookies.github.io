/* =====================================================================
   Knobelfabrik · Raum 6 (Sweetheart) · Spiel 31: «Wortschatzkiste»
   Aus einer Kiste voller Buchstaben baut das Kind Wörter. Jeder Buchstabe
   darf pro Wort einmal benutzt werden. Erlaubt ist jedes Wort aus der
   Wortkiste (js/knobel/woerter.js, Schweizer Schreibweise).
   Zwei Arten Aufgaben: «Finde N Wörter mit mindestens M Buchstaben» und
   (ab Stufe 4) «Finde ein Tier / etwas zum Anziehen …».
   Jede Buchstabenkiste wird aus einem echten Wort gebaut und vorher
   geprüft: es gibt immer genug Lösungen.
   Schwierigkeit (eine Änderung pro Stufe): Anzahl Wörter, Buchstaben,
   Themen-Aufgaben, Mindestlänge.
   ===================================================================== */
(function () {
  "use strict";
  var BC = window.Knobelfabrik, KS = window.KnobelSweet, WK = window.KnobelWoerter;
  if (!BC || !KS || !WK) return;

  /* every word with its letter counts, once */
  /* the big list of real words (only to recognise built words) loads when the game is first played */
  function grosseListe() {
    if (window.KnobelWoerterGross || document.getElementById("bc-woerter-gross")) return;
    var sc = document.createElement("script"); sc.id = "bc-woerter-gross"; sc.src = "js/knobel/woerter-gross.js"; sc.async = true;
    document.head.appendChild(sc);
  }
  var LISTE = WK.alle.map(function (w) { return { w: w, z: zaehle(w), t: WK.tags(w) }; });
  function zaehle(w) { var z = {}; for (var i = 0; i < w.length; i++) z[w[i]] = (z[w[i]] || 0) + 1; return z; }
  function passt(z, kiste) { for (var k in z) if ((kiste[k] || 0) < z[k]) return false; return true; }
  var FUELL = "EEENNRRSSTTAAIIUHLDGOMBK".split("");
  var MEHRZAHL = { tiere: "zwei Tiere", essen: "zwei Dinge zum Essen oder Trinken", koerper: "zwei Körperteile", kleidung: "zwei Dinge zum Anziehen",
    natur: "zwei Dinge aus der Natur", haus: "zwei Dinge aus dem Haus", schule: "zwei Dinge aus der Schule", spiel: "zwei Dinge zum Spielen oder für Musik",
    fahrzeug: "zwei Wörter zu Fahrzeugen und Verkehr", menschen: "zwei Personen" };

  BC.spiel({
    id: "wortschatz",
    fokus: "Wörter finden und bauen",
    intro: ["«Schau mal, meine Wortschatzkiste! Lauter Buchstaben, und in ihnen verstecken sich Wörter.»",
            "«Wie viele findest du? Jedes echte Wort zählt. Lass dir ruhig Zeit.»"],
    anleitung: ["Wähl Buchstaben mit den Pfeiltasten und der Leertaste, oder tippe sie an.", "Dann «Prüfen». Jeder Buchstabe darf pro Wort einmal vorkommen. Mit «Aufhören» beendest du die Kiste."],
    stufen: BC.leiter({ buchstaben: 6, min: 3, ziel: 2, thema: 0 }, [
      { ziel: 3 }, { buchstaben: 7 }, { thema: 1 }, { min: 4 }, { ziel: 4 }, { buchstaben: 8 },
      { thema: 2 }, { min: 5 }, { buchstaben: 9 }, { ziel: 5 }
    ]),
    runde: { versuche: 3, aufgaben: 4 },
    ueben: { versuche: 1 },
    tasten: { pfeile: "alle", leer: "Wählen" },

    versuch: function (api, p, fertig) {
      grosseListe();
      var themaAufgabe = p.thema > 0 && (api.hilfe ? false : (p.thema >= 2 || api.zahl(0, 1) === 1));
      var auf = aufgabe(api, p, themaAufgabe);
      var kiste = auf.buchstaben;              // the tiles, shuffled
      var benutzt = [], gefunden = [], meldung = "", meldungGut = true, tipp = null, ende = false;
      var BUT = ["Löschen", "Prüfen", "Tipp", "Aufhören"];
      var n = kiste.length, fokus = 0;             // 0..n-1 tiles, n..n+3 buttons
      var ziel = auf.ziel;

      function wort() { return benutzt.map(function (i) { return kiste[i]; }).join(""); }
      function sag(t, gut) { meldung = t; meldungGut = gut !== false; }
      function tippen(i) {
        if (ende) return;
        if (i < n) {
          if (benutzt.indexOf(i) !== -1) { sag("Den Buchstaben hast du schon genommen.", false); return; }
          if (benutzt.length >= 12) return;
          benutzt.push(i); api.ton("pop"); meldung = "";
          return;
        }
        var b = BUT[i - n];
        if (b === "Löschen") { if (benutzt.length) { benutzt.pop(); api.ton("klick"); } else sag("Noch keine Buchstaben gewählt."); }
        else if (b === "Prüfen") pruefe();
        else if (b === "Tipp") gibTipp();
        else if (b === "Aufhören") beende();
      }
      function zaehlt(w) { return themaAufgabe ? WK.tags(w).indexOf(auf.thema) !== -1 : true; }
      function pruefe() {
        var w = wort();
        if (!w) { sag("Wähl zuerst ein paar Buchstaben."); return; }
        if (w.length < p.min) { sag("Das Wort braucht mindestens " + p.min + " Buchstaben.", false); api.ton("sanft"); return; }
        if (gefunden.indexOf(w) !== -1) { sag("«" + w + "» hast du schon gefunden. Such noch ein anderes!"); benutzt = []; return; }
        if (!WK.hat(w)) {
          sag("«" + w + "» kenne ich nicht. Vielleicht gibt es das Wort, aber es ist nicht in meiner Kiste. Probier ein anderes!", false);
          api.ton("sanft"); benutzt = []; return;
        }
        if (!zaehlt(w)) {
          sag("«" + w + "» ist ein echtes Wort! Aber es passt nicht zum Thema. Such weiter.", true);
          api.ton("klick"); benutzt = []; return;
        }
        gefunden.push(w); benutzt = []; tipp = null; api.ton("gut");
        sag(api.wahl(["Gefunden: ", "Super, ", "Ja! "]) + "«" + w + "»!", true);
        if (gefunden.length >= ziel) { ende = true; api.warte(900, fertigMachen); }
      }
      function gibTipp() {
        var offen = auf.loesungen.filter(function (w) { return gefunden.indexOf(w) === -1; });
        if (!offen.length) return;
        var w = tipp && offen.indexOf(tipp.w) !== -1 ? tipp.w : api.wahl(offen.slice(0, 12));
        var stufe = tipp && tipp.w === w ? Math.min(w.length - 1, tipp.n + 1) : 1;
        tipp = { w: w, n: stufe };
        sag("Tipp: Ein Wort mit " + w.length + " Buchstaben fängt mit «" + w.slice(0, stufe) + "» an.");
        api.ton("klick");
      }
      /* «Aufhören» with letters still in the slots: that word is checked first, so it is never lost */
      function beende() {
        if (ende) return;
        if (wort().length >= p.min) { pruefe(); if (ende) return; }
        ende = true; api.warte(meldung ? 1100 : 0, fertigMachen);
      }
      function fertigMachen() {
        var anteil = Math.min(1, gefunden.length / ziel);
        var beispiele = auf.loesungen.filter(function (w) { return gefunden.indexOf(w) === -1; }).slice(0, 6);
        var laengstes = gefunden.reduce(function (m, w) { return Math.max(m, w.length); }, 0);
        /* not all found: a few more words from this box stay in the picture until the child goes on («Weiter») */
        if (gefunden.length < ziel && beispiele.length) { benutzt = []; sag("Es hätte zum Beispiel auch diese Wörter gegeben: " + beispiele.join(", ") + ".", true); }
        fertig({
          loesung: gefunden.length < ziel && beispiele.length > 0,
          richtig: gefunden.length >= ziel, anteil: anteil, wert: laengstes,
          info: { gefunden: gefunden.slice(), laengstes: laengstes, ziel: ziel },
          text: gefunden.length >= ziel ? "Alle gefunden!" : gefunden.length + " von " + ziel,
          erklaerung: gefunden.length >= ziel ? "" : "Du hast " + (gefunden.length === 1 ? "ein Wort" : gefunden.length + " Wörter") + " gefunden. " +
            (beispiele.length ? "Es hätte zum Beispiel auch diese gegeben: " + beispiele.join(", ") + ". " : "") + "Beim nächsten Mal findest du bestimmt neue!"
        });
      }

      /* keys: tiles in the first row, the four buttons in the second */
      api.taste(function (key, e) {
        if (ende) return;
        if (key === " ") { if (!e.repeat) tippen(fokus); return; }
        if (key === "ArrowRight") fokus = fokus < n ? Math.min(n - 1, fokus + 1) : Math.min(n + 3, fokus + 1);
        else if (key === "ArrowLeft") fokus = fokus < n ? Math.max(0, fokus - 1) : Math.max(n, fokus - 1);
        else if (key === "ArrowDown" && fokus < n) fokus = n + Math.min(3, Math.round(fokus / Math.max(1, n - 1) * 3));
        else if (key === "ArrowUp" && fokus >= n) fokus = Math.round((fokus - n) / 3 * (n - 1));
        api.ton("tick");
      });

      /* layout */
      var tw = Math.min(78, 680 / n), tx = 400 - n * tw / 2, ty = 150, th = 78;
      function kachel(i) { return { x: tx + i * tw + 3, y: ty, w: tw - 6, h: th }; }
      var bw = 150, by = 330;
      function knopfFeld(j) { return { x: 400 - 2 * bw - 18 + j * (bw + 12), y: by, w: bw, h: 52 }; }
      api.tipp(function (x, y) {
        if (ende) return;
        for (var i = 0; i < n; i++) { var k = kachel(i); if (api.drin(x, y, k.x, k.y, k.w, k.h)) { fokus = i; tippen(i); return; } }
        for (var j = 0; j < 4; j++) { var b = knopfFeld(j); if (api.drin(x, y, b.x, b.y, b.w, b.h)) { fokus = n + j; tippen(n + j); return; } }
      });

      api.zeichne(function (ctx) {
        api.hintergrund(KS.RAUM, 0.62);
        /* the task */
        var aufTxt = themaAufgabe ? (ziel === 1 ? "Hier versteckt sich " + WK.THEMEN[auf.thema].name + ". Finde das Wort!" : "Hier verstecken sich " + MEHRZAHL[auf.thema] + ". Finde beide!")
                                  : "Finde " + ziel + " Wörter mit mindestens " + p.min + " Buchstaben.";
        KS.textKarte(api, aufTxt, 110, 18, 580, 56, { size: 24, fill: "#FFF6E1" });
        api.text("Gefunden: " + gefunden.length + " von " + ziel, 400, 104, { size: 20, platte: true });
        /* the box of letters */
        api.karte(tx - 18, ty - 14, n * tw + 36, th + 28, { fill: "#C98A4B", radius: 18 });
        for (var i = 0; i < n; i++) {
          var k = kachel(i), weg = benutzt.indexOf(i) !== -1;
          api.karte(k.x, k.y, k.w, k.h, { fill: weg ? "#E4D6C0" : "#FFFFFF", fokus: fokus === i && !ende, radius: 12, alpha: weg ? 0.6 : 1 });
          api.text(kiste[i], k.x + k.w / 2, k.y + k.h / 2 + 2, { size: Math.min(44, tw * 0.6), font: "display", farbe: weg ? "#B79A86" : "#3A1D12" });
        }
        /* the word being built */
        /* the empty boxes: with a theme as many as the hidden word has letters (all its solutions have the
           same length); otherwise the minimum length the task asks for */
        var w = wort(), sw = 54, soll = p.min;
        if (themaAufgabe) {
          var laengen = [];
          auf.loesungen.forEach(function (x) { if (gefunden.indexOf(x) === -1 && laengen.indexOf(x.length) === -1) laengen.push(x.length); });
          if (laengen.length === 1) soll = laengen[0];
        }
        var anzahl = Math.max(soll, w.length), sx = 400 - anzahl * sw / 2;
        for (var j = 0; j < anzahl; j++) {
          api.karte(sx + j * sw + 3, 250, sw - 6, 62, { fill: w[j] ? "#FFF6E1" : "rgba(255,246,225,0.6)", schatten: false, radius: 10 });
          if (w[j]) api.text(w[j], sx + j * sw + sw / 2, 283, { size: 34, font: "display" });
        }
        for (var b = 0; b < 4; b++) { var f = knopfFeld(b); api.knopf(f.x, f.y, f.w, f.h, BUT[b], { fokus: fokus === n + b && !ende, size: 20, fill: BUT[b] === "Prüfen" ? "#F2B632" : undefined }); }
        /* found words */
        var gx = 60, gy = 414;
        api.text(gefunden.length ? "Deine Wörter:" : "", 60, 404, { size: 18, align: "left" });
        gefunden.forEach(function (g, i) {
          ctx.save(); ctx.font = "700 20px Andika, Verdana, sans-serif"; var gw = ctx.measureText(g).width + 30; ctx.restore();
          if (gx + gw > 650) { gx = 60; gy += 44; }
          api.karte(gx, gy + 8, gw, 36, { fill: "#DFF2C8", radius: 18, schatten: false });
          api.text(g, gx + gw / 2, gy + 27, { size: 20 }); gx += gw + 10;
        });
        api.figur("the-sweetheart", 728, 592, 132, { src: meldung && !meldungGut ? "images/spiel/sh/denkt.webp" : gefunden.length ? "images/spiel/sh/jubelt.webp" : "images/spiel/sh/steht.webp" });
        if (meldung) KS.textKarte(api, meldung, 40, 528, ende ? 548 : 620, 56, { size: 19, fill: meldungGut ? "#FFFFFF" : "#FFF0C2" });   // at the end: room for «Weiter» on the right
        else if (api.hilfe) KS.textKarte(api, "Zum Beispiel: Wähl die Buchstaben für «" + auf.loesungen[0] + "» und drück «Prüfen».", 40, 528, 620, 56, { size: 19, fill: "#FFFFFF" });
      });

      api.sag(api.hilfe ? "Bau ein Wort aus den Buchstaben. Dann drück «Prüfen»." : "Wörter bauen. Mit «Tipp» hilft Sweetheart dir.");

      /* test mode: build words by itself */
      if (api.auto) {
        var nr = 0;
        (function weiter() {
          if (ende) return;
          var w = api.trifft() ? auf.loesungen[nr % auf.loesungen.length] : null; nr++;
          benutzt = [];
          if (w) {
            var frei = kiste.map(function (c, i) { return i; });
            for (var c = 0; c < w.length; c++) { var idx = frei.filter(function (i) { return kiste[i] === w[c] && benutzt.indexOf(i) === -1; })[0]; benutzt.push(idx); }
          } else benutzt = [0, 1, 2].slice(0, Math.min(3, n));
          pruefe();
          if (nr > ziel + 6) { beende(); return; }
          api.warte(500, weiter);
        })();
      }
    },

    auswertung: function (stats) {
      var alle = [], laengstes = 0, ganz = 0;
      stats.versuche.forEach(function (r) { alle = alle.concat(r.info.gefunden); laengstes = Math.max(laengstes, r.info.laengstes); if (r.richtig) ganz++; });
      var z = [alle.length + (alle.length === 1 ? " Wort" : " Wörter") + " gefunden.", ganz + " von " + stats.n + " Kisten ganz geschafft."];
      if (alle.length) z.push("Deine Wörter: " + alle.slice(0, 10).join(", ") + (alle.length > 10 ? " …" : ""));
      return { zeilen: z, bestes: laengstes ? { wert: laengstes, text: "Längstes Wort: " + laengstes + " Buchstaben", hoeher: true } : null };
    }
  });

  function rang(w) {
    var t = WK.tags(w);
    if (t.some(function (x) { return WK.THEMEN[x]; })) return 0;
    if (t.indexOf("dinge") !== -1 || t.indexOf("adj") !== -1) return 1;
    if (t.indexOf("klein") !== -1) return 2;
    return 3;
  }
  /* builds a box of letters from a real word and checks there are enough solutions */
  function aufgabe(api, p, thema) {
    var beste = null, notfall = null;
    for (var versuch = 0; versuch < 160; versuch++) {
      var themaId = null, saat;
      if (thema) {
        themaId = api.wahl(Object.keys(WK.THEMEN));
        var kand = LISTE.filter(function (e) { return e.t.indexOf(themaId) !== -1 && e.w.length >= p.min && e.w.length <= p.buchstaben; });
        if (!kand.length) continue;
        saat = api.wahl(kand).w;
      } else {
        var kand2 = LISTE.filter(function (e) { return e.w.length >= p.buchstaben - 2 && e.w.length <= p.buchstaben; });
        saat = api.wahl(kand2).w;
      }
      var b = saat.split("");
      while (b.length < p.buchstaben) b.push(api.wahl(FUELL));
      var kiste = zaehle(b.join(""));
      var loes = LISTE.filter(function (e) { return e.w.length >= p.min && passt(e.z, kiste) && (!themaId || e.t.indexOf(themaId) !== -1); })
                      .map(function (e) { return e.w; });
      var ziel = thema ? Math.min(p.thema >= 2 ? 2 : 1, loes.length) : Math.min(p.ziel, loes.length);
      /* with a theme: exactly as many hidden words as asked, all of the same length (so the empty boxes
         can show the length honestly); without: a few more solutions than asked */
      var brauche = p.thema >= 2 ? 2 : 1;
      var genug = thema ? loes.length === brauche && loes.every(function (x) { return x.length === loes[0].length; }) : loes.length >= p.ziel + 2;
      /* for tips and examples: nouns and everyday words first, verb forms last */
      loes = api.mischen(loes).sort(function (a, c) { return rang(a) - rang(c) || a.length - c.length; });
      var kandidat = { buchstaben: api.mischen(b), loesungen: loes, ziel: Math.max(1, ziel), thema: themaId };
      if (genug) return kandidat;
      notfall = notfall || kandidat;
      if (thema) { if (loes.length >= brauche && (!beste || Math.abs(loes.length - brauche) < Math.abs(beste.loesungen.length - brauche))) beste = kandidat; }
      else if (!beste || kandidat.loesungen.length > beste.loesungen.length) beste = kandidat;
    }
    return beste || notfall;
  }
})();
