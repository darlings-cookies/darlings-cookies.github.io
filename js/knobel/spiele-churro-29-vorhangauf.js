/* =====================================================================
   Knobelfabrik · Raum 5 (Charming Churro) · Spiel 29: «Vorhang auf»
   Churros grosser Auftritt: Sie wechselt in einem fort ihre Posen. Das
   Publikum (das Kind) klatscht nur, wenn sie sich verbeugt.
   Später gibt es Posen, die einer Verbeugung ähneln, ein Schild «Applaus!»,
   das man nicht beachten soll, und eine Zusatzregel: Nur klatschen, wenn
   die Verbeugung direkt nach dem Trommelwirbel kommt.
   Dranbleiben und nur auf die wichtigen Zeichen reagieren. Inspiriert von
   Daueraufmerksamkeits-Aufgaben, kein Test.
   Zwei Varianten mit eigenem Fortschritt: «tempo» und «gemuetlich»
   (deutlich langsamer).
   Schwierigkeit (eine Änderung pro Stufe): Tempo, Anteil der Verbeugungen,
   ähnliche Posen, das Applaus-Schild, die Trommel-Regel.
   ===================================================================== */
(function () {
  "use strict";
  var BC = window.Knobelfabrik;
  var RAUM = "images/knobel/orte/raum-churro.webp", CC = "images/spiel/cc/churro-";
  var KNICKS = { id: "knicks", src: "images/knobel/figuren/cc-verbeugt.webp", k: 0.92, ton: 659 };   // the painted curtsy: the one to clap for
  var AEHNLICH = [{ id: "dip", src: CC + "dip.webp", k: 0.86, ton: 622, name: "ein Dip" }, { id: "kusshand", src: CC + "kusshand.webp", k: 0.95, ton: 698, name: "eine Kusshand" }];
  var ANDERE = [
    { id: "schritt-a", src: CC + "schritt-a.webp", k: 0.91, ton: 523 }, { id: "schritt-b", src: CC + "schritt-b.webp", k: 0.94, ton: 587 },
    { id: "sprung", src: CC + "sprung.webp", k: 0.88, ton: 784 }, { id: "wirbel", src: CC + "wirbel.webp", k: 0.94, ton: 880 },
    { id: "offen", src: CC + "offen.webp", k: 0.93, ton: 494 }, { id: "seite", src: CC + "seite.webp", k: 1, ton: 440 }
  ];
  var STEHT = { id: "steht", src: "images/spiel/churro-stehen.webp", k: 1 };
  var ALLE_POSEN = [KNICKS, STEHT].concat(AEHNLICH, ANDERE);
  var BILDER = ALLE_POSEN.concat([RAUM]);   // loaded when the game is opened

  /* light text on a dark plate, readable on any painted background */
  function platte(api, t, x, y, size) {
    var ctx = api.ctx; ctx.save(); ctx.font = "700 " + size + "px Andika, Verdana, sans-serif";
    var w = ctx.measureText(t).width + 36; ctx.restore();
    api.karte(x - w / 2, y - size * 0.95, w, size * 1.9, { fill: "rgba(58,29,18,0.8)", radius: size * 0.95, schatten: false });
    api.text(t, x, y + 1, { size: size, farbe: "#FFF6E1" });
  }

  /* the plan of one show: a list of items { pose, trommel, schild, ziel } */
  function plane(api, p, n) {
    var liste = [], i, nZiel = Math.max(2, Math.round(n * p.ziel));
    var lures = p.lock ? AEHNLICH.slice(0, p.lock) : [];
    for (i = 0; i < n; i++) liste.push({ pose: api.wahl(ANDERE.concat(lures, lures)), ziel: false });
    /* place the bows (not right at the start, not two in a row) */
    var plaetze = api.mischen(Array.apply(null, Array(n - 2)).map(function (_, j) { return j + 2; })), gesetzt = 0;
    plaetze.forEach(function (j) {
      if (gesetzt >= nZiel) return;
      if (liste[j - 1].ziel || (liste[j + 1] && liste[j + 1].ziel)) return;
      liste[j] = { pose: KNICKS, ziel: true }; gesetzt++;
      if (p.ax) liste[j - 1].trommel = true;
    });
    if (p.ax) {
      /* a few traps: a bow without the drum roll, and a drum roll without a bow */
      var frei = liste.map(function (x, j) { return j; }).filter(function (j) { return j > 1 && !liste[j].ziel && !liste[j].trommel && !(liste[j + 1] && liste[j + 1].ziel) && !liste[j - 1].trommel; });
      frei = api.mischen(frei);
      if (frei[0] !== undefined) liste[frei[0]] = { pose: KNICKS, ziel: false, ohneTrommel: true };
      if (frei[1] !== undefined && liste[frei[1] + 1]) liste[frei[1]].trommel = true;
    }
    if (p.schild) {
      var s = liste.map(function (x, j) { return j; }).filter(function (j) { return !liste[j].ziel && !liste[j].trommel && j > 0; });
      api.mischen(s).slice(0, Math.max(1, Math.round(n / 9))).forEach(function (j) { liste[j].schild = true; });
    }
    return liste;
  }

  /* runs one show */
  function show(api, p, liste, opts, fertig) {
    var langsam = api.variante === "gemuetlich" || api.ohneZeit;
    var isi = opts.isi || (langsam ? Math.max(1700, p.isi * 1.6) : p.isi);
    var k = -1, akt = null, ab = 0, geklatscht = false, meldung = "", meldungGut = true, klatschAb = -1e9;
    var st = { n: liste.length, treffer: 0, verpasst: 0, fehl: 0, gewartet: 0, ziele: 0, aehnlich: 0, schild: 0 };
    function naechste() {
      if (akt) {                                   // the item that just ended
        if (akt.ziel && !geklatscht) { st.verpasst++; melde(opts.tutorial ? "Das war eine Verbeugung!" : "Verbeugung verpasst …", false); }
        else if (!akt.ziel && !geklatscht) st.gewartet++;
      }
      k++; geklatscht = false;
      if (k >= liste.length) { akt = null; api.warte(500, function () { fertig(st); }); return; }
      akt = liste[k]; ab = api.jetzt(); if (akt.ziel) st.ziele++;
      if (akt.trommel) { api.note(98, 90, "triangle", 0.18); api.note(110, 90, "triangle", 0.16); }
      else api.note(akt.pose.ton || 523, 120, "sine", 0.07);
      if (akt.satz) api.sag(akt.satz);
      if (api.auto) api.warte(Math.min(420, isi * 0.45), function () {
        if (!akt || geklatscht) return;
        var soll = akt.ziel ? api.trifft() : !api.trifft();
        if (soll) klatsch();
      });
      api.warte(akt.warte || isi, naechste);
    }
    function klatsch() {
      klatschAb = api.jetzt();
      api.note(1700, 40, "square", 0.06); api.note(220, 80, "sine", 0.14);
      if (!akt || geklatscht) return;
      geklatscht = true;
      if (akt.ziel) { st.treffer++; melde(api.wahl(["Applaus!", "Bravo!", "Genau!"]), true); api.ton("pop"); }
      else {
        st.fehl++;
        if (akt.schild) { st.schild++; melde("Das Schild trickst! Nur bei einer Verbeugung klatschen.", false); }
        else if (akt.pose === KNICKS && akt.ohneTrommel) melde("Verbeugung, aber ohne Trommelwirbel davor.", false);
        else if (AEHNLICH.indexOf(akt.pose) >= 0) { st.aehnlich++; melde("Fast! Das war " + akt.pose.name + ", keine Verbeugung.", false); }
        else melde("Das war keine Verbeugung.", false);
        api.ton("sanft");
      }
    }
    function melde(t, gut) { meldung = t; meldungGut = gut; api.warte(900, function () { if (meldung === t) meldung = ""; }); }
    api.taste(function (key, e) { if (key === " " && !e.repeat) klatsch(); });
    api.tipp(function () { klatsch(); });
    api.zeichne(function (ctx, now) {
      api.hintergrund(RAUM, 0);
      ctx.fillStyle = "rgba(25,12,35,0.42)"; ctx.fillRect(0, 0, api.W, api.H);
      /* spotlight on Churro */
      ctx.save(); ctx.globalAlpha = 0.28; ctx.fillStyle = "#FFF2B0"; ctx.beginPath(); ctx.moveTo(370, 0); ctx.lineTo(430, 0); ctx.lineTo(560, 470); ctx.lineTo(240, 470); ctx.closePath(); ctx.fill(); ctx.restore();
      var t = akt ? now - ab : 1e9, zeigt = akt && t < isi * 0.78;
      var pose = zeigt ? akt.pose : STEHT, hop = api.ruhig || !zeigt ? 0 : Math.sin(Math.min(1, t / 240) * Math.PI) * 10;
      api.figur("charming-churro", 400, 470 - hop, 290 * (pose.k || 1), { src: pose.src });
      if (zeigt && akt.trommel) {                    // the drum roll
        if (!api.bildMalen("images/knobel/dinge/trommel.webp", 112, 140, 116, 122)) { api.form("kreis", 170, 200, 54, "#B8323A", { dicke: 5 }); api.form("kreis", 170, 190, 44, "#FFF6E1", { dicke: 4 }); }
        if (!api.ruhig) for (var j = 0; j < 3; j++) api.form("stern", 120 + j * 50, 120 - ((t / 90 + j) % 2) * 8, 9, "#F2B632", { dicke: 2 });
        platte(api, "Trommelwirbel!", 170, 282, 18);
      }
      if (zeigt && akt.schild) {                     // the trick sign from the audience
        ctx.fillStyle = "#6B4A2E"; ctx.fillRect(654, 200, 12, 130);
        if (!api.bildMalen("images/knobel/dinge/applaus.webp", 550, 126, 220, 80)) {
          api.karte(560, 120, 200, 90, { fill: "#FFE14A", radius: 14 });
          api.text("APPLAUS!", 660, 165, { size: 30, font: "display" });
        }
      }
      /* the audience row and the clap */
      var klatschJetzt = now - klatschAb < 260;
      api.karte(0, 500, api.W, 100, { fill: "#3A1D12", radius: 0, schatten: false, rand: "#3A1D12" });
      for (var x = 40; x < api.W; x += 70) api.form("kreis", x, 560 + (klatschJetzt && !api.ruhig ? -6 : 0), 26, "#7A4A36", { dicke: 3, rand: "#2A140C" });
      api.knopf(300, 512, 200, 64, klatschJetzt ? "Klatsch!" : "Klatschen", { size: 22, fill: klatschJetzt ? "#FFE14A" : "#FFFFFF" });
      if (meldung) api.text(meldung, 400, 106, { size: 22, max: 460, platte: true });   // a plain note, not a speech bubble: nobody on stage says it
      if (opts.regel) platte(api, opts.regel, 376, 30, 16);
      platte(api, Math.max(0, Math.min(liste.length, k + 1)) + " / " + liste.length, 748, 30, 16);
    });
    api.mitBildern(ALLE_POSEN, function () { api.warte(opts.start || 800, naechste); });
  }

  BC.spiel({
    id: "vorhangauf",
    bilder: BILDER,
    fokus: "Dranbleiben und nur auf das richtige Zeichen reagieren",
    intro: ["«Vorhang auf für meinen grossen Auftritt, Darling! Du bist mein Publikum.»",
            "«Aber geklatscht wird erst, wenn ich mich verbeuge. Nicht vorher! Eine Diva hat ihre Regeln.»"],
    anleitung: ["Klatsch (Leertaste oder tippen), wenn Charming Churro sich verbeugt.", "Bei allen anderen Posen: einfach zuschauen."],
    varianten: [{ id: "tempo", name: "Mit Tempo" }, { id: "gemuetlich", name: "Gemütlich" }],
    stufen: BC.leiter({ isi: 1500, ziel: 0.28, lock: 0, schild: 0, ax: 0 }, [
      { isi: 1350 }, { lock: 1 }, { ziel: 0.22 }, { isi: 1200 }, { schild: 1 }, { isi: 1080 }, { ziel: 0.18 },
      { ax: 1 }, { lock: 2 }, { isi: 980 }, { isi: 880 }, { ziel: 0.15 }, { isi: 800 }
    ]),
    runde: { versuche: 3, aufgaben: 4 },
    ueben: { versuche: 1 },
    tasten: { pfeile: false, leer: "Klatschen" },

    tutorial: function (api, fertig) {
      var A = ANDERE;
      var liste = [
        { pose: KNICKS, ziel: true, warte: 3200, satz: "Das ist die Verbeugung: Charming Churro verbeugt sich. Jetzt klatschen!" },
        { pose: A[2], ziel: false, warte: 2600, satz: "Ein Sprung. Keine Verbeugung: nur zuschauen." },
        { pose: A[3], ziel: false, warte: 2400, satz: "Ein Wirbel. Auch nicht klatschen." },
        { pose: KNICKS, ziel: true, warte: 2800, satz: "Verbeugung! Klatschen!" },
        { pose: AEHNLICH[0], ziel: false, warte: 2800, satz: "Achtung: Der Dip sieht ähnlich aus. Aber das ist keine Verbeugung." }
      ];
      show(api, api.p, liste, { tutorial: true, isi: 2600, start: 900, regel: "Nur bei einer Verbeugung klatschen" }, function () { api.sag("Wunderbar! Du bist ein tolles Publikum."); api.warte(900, fertig); });
    },

    versuch: function (api, p, fertig) {
      var n = api.ueben ? 12 : 24, liste = plane(api, p, n);
      var regel = p.ax ? "Nur klatschen, wenn die Verbeugung direkt nach dem Trommelwirbel kommt" : "Nur bei einer Verbeugung klatschen";
      api.sag(p.ax ? "Neue Regel: Klatsch nur, wenn nach dem Trommelwirbel eine Verbeugung kommt." : "Klatsch nur bei einer Verbeugung!");
      show(api, p, liste, { regel: regel }, function (st) {
        var ok = st.treffer + st.gewartet, anteil = ok / st.n;
        fertig({
          richtig: ok === st.n, anteil: anteil, info: st, text: ok + " von " + st.n + "!",
          loesung: false,             // a show of quick decisions: nothing left on the stage to look at
          erklaerung: anteil >= 0.65 ? "" : (st.fehl > st.verpasst
            ? (st.schild ? "Das Applaus-Schild wollte dich reinlegen. Klatsch nur, wenn Charming Churro sich selbst verbeugt." :
               st.aehnlich ? "Ein paar Posen sehen aus wie eine Verbeugung. Schau auf die Beine: Bei der Verbeugung sind sie gekreuzt und gebeugt." :
               "Du hast oft geklatscht, obwohl keine Verbeugung kam. Tipp: Erst hinschauen, dann klatschen.")
            : "Ein paar Verbeugungen sind dir entwischt. Tipp: Halte den Finger bereit und schau die ganze Zeit auf Charming Churro. Du kannst auch «Gemütlich» spielen.")
        });
      });
    },

    auswertung: function (stats) {
      var s = { n: 0, treffer: 0, verpasst: 0, fehl: 0, gewartet: 0, ziele: 0 };
      stats.versuche.forEach(function (r) { Object.keys(s).forEach(function (k) { s[k] += (r.info && r.info[k]) || 0; }); });
      var ok = s.treffer + s.gewartet;
      return {
        zeilen: ["Verbeugungen beklatscht: " + s.treffer + " von " + s.ziele + ".",
                 "Richtig nur zugeschaut: " + s.gewartet + " von " + (s.n - s.ziele) + ".",
                 "Verpasst: " + s.verpasst + " · Zu früh geklatscht: " + s.fehl + "."],
        bestes: s.n ? { wert: Math.round(ok / s.n * 100), text: ok + " von " + s.n + " richtig entschieden (in einer Vorstellung)", hoeher: true } : null
      };
    }
  });
})();
