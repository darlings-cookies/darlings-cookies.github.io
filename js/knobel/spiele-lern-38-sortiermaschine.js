/* =====================================================================
   Schulzimmer · Deutsch · Spiel 38: «Sortiermaschine»
   Wörter kommen auf dem Förderband aus der Maschine, eins nach dem
   anderen, wie Guetzli. Das Kind sortiert jedes in eine von drei
   Backformen: Nomen (braun: der, die, das oder ein, eine), Verb (blau:
   ein Tun-Wort), Adjektiv (gelb: ein Wie-Wort). Keine Zeichen, und das
   Wort selbst hat keinen farbigen Rand (gelb = Adjektiv): die Farbe
   zeigt sich erst in der Backform. Tasten: ← Nomen, ↓ Verb, → Adjektiv.
   Schwierigkeit (eine Änderung pro Stufe): Wörter pro Ladung, Tempo des
   Bandes, Wortschatz (Grundformen → Formen wie «läuft», «grosse»,
   Mehrzahl → knifflige Wörter wie «das Laufen», «lief», «grösser»,
   und Wörter, die man nur im Satz sicher erkennt: dann steht der Satz dabei).
   Ohne Zeitdruck (Übung) bleibt das Wort am Ende des Bandes liegen.
   ===================================================================== */
(function () {
  "use strict";
  var BC = window.Knobelfabrik, KD = window.KnobelDeutsch;
  if (!BC || !KD) return;
  var AR = KD.ARTEN;

  /* ---------- the words (hand-checked, 3rd class, Swiss spelling) ----------
     a: base forms · b: forms (läuft, grosse, Mehrzahl) · c: tricky words.
     «Wort|Satz»: the word is shown in this sentence (it can be another type elsewhere). */
  var LISTE = {
    a: {
      N: "Hund Katze Haus Baum Schule Ball Buch Tisch Apfel Sonne Blume Auto Velo Brot Garten Fenster Lehrerin Freund Vogel Fisch Wald Berg Stuhl Heft Stift Tasche Jacke Schuh Kuchen Milch Wasser Mond Stern Pferd Maus Bett Zimmer Tür Zug Bus Brief Glas Teller Löffel Uhr Lampe Kerze Kuh Hase Wiese",
      V: "laufen springen lesen schreiben malen singen tanzen spielen essen trinken schlafen lachen weinen rennen schwimmen kochen backen bauen fliegen fahren rufen hören sehen helfen suchen finden werfen fangen klettern turnen rechnen zeichnen waschen putzen träumen denken fragen antworten kaufen hüpfen",
      A: "gross klein schnell langsam laut leise warm kalt nass trocken hell dunkel rot blau grün gelb lustig traurig müde wach stark schwach alt neu jung lang kurz dick dünn süss sauer weich hart schön hungrig mutig frech fröhlich leer voll"
    },
    b: {
      N: "Bäume Häuser Kinder Bücher Äpfel Vögel Blumen Schuhe Stifte Hefte Sterne Freunde Mäuse Fische Hunde Katzen Kühe Pferde Zähne Hände",
      V: "läuft springt liest schreibt malt singt tanzt spielt isst trinkt schläft lacht rennt schwimmt kocht baut fliegt fährt ruft hört sieht hilft sucht findet wirft fängt klettert rechnet zeichnet wäscht träumt denkt fragt kauft gehst kommst spielst lese schreibe singst",
      A: "grosse kleinen schnelles langsame lautes leisen warmes kalten nasse trockenen helle dunklen rote blauen grüne gelben lustige traurigen müden starke alte neuen junge kurze dünnen süsse weiches harten schöne hungrigen mutige fröhliche volle frechen"
    },
    c: {
      N: "Freude Angst Mut Glück Idee Ferien Geburtstag Wetter Hunger Durst Pause Frage Antwort Lärm Ruhe",
      V: "lief sprang las schrieb sang rannte fiel ging kam sah half fand warf trank ass schlief lachte spielte kaufte dachte",
      A: "grösser schneller kleiner wärmer kälter leiser schöner fleissig freundlich gemütlich neugierig vorsichtig ehrlich ängstlich gefährlich durstig glücklich lieb"
    }
  };
  /* tricky words: with their sentence (shown with the word marked) */
  var IM_SATZ = [
    ["N", "das Laufen", "Das Laufen macht mir Freude."], ["N", "das Lesen", "Am Abend ist das Lesen am schönsten."],
    ["N", "das Schwimmen", "Das Schwimmen im See ist kalt."], ["N", "das Singen", "Das Singen klingt fröhlich."],
    ["N", "das Lachen", "Das Lachen hört man im ganzen Haus."], ["N", "das Turnen", "Das Turnen beginnt nach der Pause."],
    ["N", "Fliegen", "Die Fliegen summen am Fenster."], ["V", "fliegen", "Die Vögel fliegen über den See."],
    ["N", "Essen", "Das Essen steht auf dem Tisch."], ["V", "essen", "Wir essen heute Suppe."],
    ["N", "Arm", "Mein Arm tut weh."], ["A", "arm", "Der alte Mann ist arm."],
    ["N", "Rennen", "Das Rennen beginnt gleich."], ["V", "rennen", "Die Kinder rennen zum Bus."],
    ["N", "Malen", "Beim Malen ist Lina ganz still."], ["V", "malen", "Wir malen ein grosses Bild."],
    ["A", "warm", "Der Tee ist warm."], ["A", "schnell", "Das Pferd ist schnell."]
  ];
  var ALLE = { a: [], b: [], c: [] };
  ["a", "b", "c"].forEach(function (st) {
    ["N", "V", "A"].forEach(function (t) {
      LISTE[st][t].split(" ").forEach(function (w) { if (w) ALLE[st].push({ w: w, t: t }); });
    });
  });
  /* in c the nouns made from verbs need their article: «das Laufen» etc. come with a sentence */
  IM_SATZ.forEach(function (x) { ALLE.c.push({ w: x[1], t: x[0], satz: x[2] }); });
  var zuletzt = [];

  function erklaere(it) {
    var w = "«" + it.w + "»";
    if (it.t === "N") return w + " ist ein Nomen. " + (it.w.indexOf(" ") > 0 ? "Hier steht es mit Begleiter und gross geschrieben." : "Man schreibt es gross, und davor passt der, die, das oder ein, eine.");
    if (it.t === "V") return w + " ist ein Verb, ein Tun-Wort. Es sagt, was jemand tut" + (/^(lief|sprang|las|schrieb|sang|rannte|fiel|ging|kam|sah|half|fand|warf|trank|ass|schlief|lachte|spielte|kaufte|dachte)$/.test(it.w) ? " (hier: getan hat)." : ".");
    return w + " ist ein Adjektiv, ein Wie-Wort. Es sagt, wie etwas ist.";
  }

  BC.spiel({
    id: "sortiermaschine",
    fokus: "Nomen, Verben und Adjektive erkennen",
    intro: ["Die Sortiermaschine rattert! Auf dem Band kommen Wörter heraus, eins nach dem anderen.",
            "Sortier jedes Wort in die richtige Backform: Nomen, Verb oder Adjektiv."],
    anleitung: ["Vor ein Nomen passt der, die, das oder ein, eine. Verben sind Tun-Wörter, Adjektive Wie-Wörter.",
                "← Nomen · ↓ Verb · → Adjektiv. Oder tipp auf die Backform."],
    bilder: [KD.RAUM, "images/knobel/schulzimmer/sortiermaschine.webp"],
    stufen: BC.leiter({ woerter: 3, zeit: 8500, pool: "a" }, [
      { woerter: 4 }, { zeit: 7500 }, { pool: "ab" }, { zeit: 6600 }, { woerter: 5 }, { pool: "b" }, { zeit: 5800 },
      { pool: "bc" }, { woerter: 6 }, { zeit: 5000 }, { pool: "c" }, { zeit: 4300 }
    ]),
    runde: { versuche: 10 },
    ueben: { versuche: 1 },
    tasten: { pfeile: "alle", leer: false },

    versuch: function (api, p, fertig) {
      /* the load: one of each type first, then any; not the last ones seen */
      var pool = [];
      p.pool.split("").forEach(function (st) { pool = pool.concat(ALLE[st]); });
      if (p.pool === "c") pool = pool.concat(ALLE.b.filter(function () { return api.rnd() < 0.3; }));
      var frei = pool.filter(function (x) { return zuletzt.indexOf(x.w) === -1; });
      if (frei.length < p.woerter * 2) frei = pool;
      var typen = api.mischen(["N", "V", "A"]), ladung = [];
      for (var k = 0; k < p.woerter; k++) {
        var t = k < 3 ? typen[k] : api.wahl(["N", "V", "A"]);
        var kand = frei.filter(function (x) { return x.t === t && ladung.indexOf(x) === -1; });
        ladung.push(api.wahl(kand.length ? kand : frei));
      }
      ladung = api.mischen(ladung);
      ladung.forEach(function (x) { zuletzt.push(x.w); }); while (zuletzt.length > 60) zuletzt.shift();

      var nr = 0, it = null, phase = "start", ab = api.jetzt(), richtigN = 0, fehler = [];
      var flug = null, meldung = null, wackel = { N: -1e9, V: -1e9, A: -1e9 }, glanz = null;
      var wartet = false;                             // after a mistake: the explanation stays until space or a tap
      var zeit = p.zeit * (api.hilfe ? 1.6 : 1);
      var warten = api.hilfe || api.ohneZeit;        // the word waits at the end of the belt
      var BAND = { x0: 168, x1: 690, y: 232 };
      var FORM = { N: { x: 172 }, V: { x: 400 }, A: { x: 628 } };
      var FW = 196, FY = 372, FH = 176;

      function naechstes() {
        if (nr >= ladung.length) { schluss(); return; }
        it = ladung[nr]; phase = "band"; ab = api.jetzt(); meldung = null; glanz = null;
        api.ton("pop");
        api.sag(it.satz ? "Welche Wortart hat «" + it.w + "» in diesem Satz?" : (api.hilfe ? "Wohin gehört «" + it.w + "»? ← Nomen · ↓ Verb · → Adjektiv" : "Wohin gehört «" + it.w + "»?"));
        if (api.auto) api.warte(500, function () {
          if (phase !== "band" || ladung[nr] !== it) return;
          var ziel = api.trifft() ? it.t : api.wahl(["N", "V", "A"].filter(function (x) { return x !== it.t; }));
          sortiere(ziel);
        });
      }
      function wortX() {
        var t = Math.min(1, (api.jetzt() - ab) / zeit);
        return BAND.x0 + (BAND.x1 - BAND.x0) * t;
      }
      function sortiere(t) {
        if (phase !== "band") return;
        var x0 = wortX();
        flug = { von: x0, nach: FORM[t].x, ab: api.jetzt(), t: t, w: it.w };
        phase = "flug"; wackel[t] = api.jetzt() + (api.ruhig ? 0 : 240);
        var gut = t === it.t;
        api.warte(api.ruhig ? 60 : 280, function () { bewerte(gut, t); });
      }
      function durch() {                              // the word fell off the end of the belt
        if (phase !== "band") return;
        flug = { von: BAND.x1, nach: BAND.x1 + 110, ab: api.jetzt(), t: "", w: it.w, fall: true };
        phase = "flug";
        api.warte(api.ruhig ? 60 : 320, function () { bewerte(false, ""); });
      }
      function bewerte(gut, t) {
        flug = null;
        if (gut) {
          richtigN++; api.ton("gut"); glanz = { t: t, ab: api.jetzt() };
          meldung = { gut: true, text: api.wahl(["Ja!", "Richtig!", "Genau!", "Super!"]) + " " + AR[t].name + "." };
          phase = "pause";
          api.warte(650, function () { nr++; naechstes(); });
        } else {
          api.ton("sanft"); fehler.push(it);
          glanz = { t: it.t, ab: api.jetzt(), hinweis: true };
          meldung = { gut: false, text: t ? erklaere(it) : "Durchgerutscht! " + erklaere(it) };
          phase = "pause";
          /* the right tin and the explanation stay until the child goes on (a short moment first: no skipping by a double tap) */
          if (api.auto) api.warte(600, function () { nr++; naechstes(); });
          else api.warte(600, function () {
            if (phase !== "pause" || ladung[nr] !== it) return;
            wartet = true; api.tasten({ pfeile: false, leer: "Weiter" });
          });
        }
      }
      function weiterNachFehler() {
        if (!wartet) return;
        wartet = false; api.tasten({ pfeile: "alle", leer: false });
        nr++; naechstes();
      }
      function schluss() {
        phase = "fertig";
        var n = ladung.length;
        fertig({
          richtig: richtigN === n, anteil: richtigN / n, wert: n,
          text: richtigN === n ? api.wahl(["Alles richtig sortiert!", "Perfekt sortiert!"]) : richtigN + " von " + n + " richtig sortiert!",
          info: { n: n, r: richtigN, fehler: fehler.map(function (x) { return x.w; }) },
          erklaerung: richtigN === n ? "" : "So erkennst du die Wortarten: Nomen schreibt man gross, davor passt der, die, das oder ein, eine (der Hund, eine Freude). Verben sagen, was jemand tut (laufen, läuft, lief). Adjektive sagen, wie etwas ist (klein, kleine).",
          pause: 400, loesungGezeigt: true      // every mistake was explained and waited for the child: no second «Weiter»
        });
      }

      api.taste(function (key, e) {
        if (wartet) { if (key === " " && !e.repeat) weiterNachFehler(); return; }
        if (phase !== "band" || e.repeat) return;
        if (key === "ArrowLeft") sortiere("N");
        else if (key === "ArrowDown") sortiere("V");
        else if (key === "ArrowRight") sortiere("A");
      });
      api.tipp(function (x, y) {
        if (wartet) { weiterNachFehler(); return; }
        if (phase !== "band") return;
        ["N", "V", "A"].forEach(function (t) { if (api.drin(x, y, FORM[t].x - FW / 2, FY - 20, FW, FH + 30)) sortiere(t); });
      });

      /* ---------- drawing ---------- */
      function wortKarte(ctx, w, x, y, o) {
        o = o || {};
        ctx.save(); ctx.font = "700 " + 30 * (api.gross ? 1.12 : 1) + "px Andika, Verdana, sans-serif";
        var bw = Math.max(120, ctx.measureText(w).width + 44); ctx.restore();
        var bh = 62, sc = o.skala || 1;
        ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc); ctx.globalAlpha = o.alpha === undefined ? 1 : o.alpha;
        api.karte(-bw / 2, -bh / 2, bw, bh, { fill: "#FFFFFF", radius: 26 });          // white: no colour of a word type
        api.text(w, 0, 2, { size: 30 });
        ctx.restore();
        return bw;
      }
      function form(ctx, t, now) {
        var a = AR[t], cx = FORM[t].x, w = FW, h = FH, y = FY;
        var dw = now < wackel[t] ? Math.sin((wackel[t] - now) / 30) * 4 : 0;
        var leuchtet = glanz && glanz.t === t && (now - glanz.ab < 2400 || (glanz.hinweis && phase === "pause"));   // after a mistake: until «Weiter»
        ctx.save(); ctx.translate(cx + dw, 0);
        if (leuchtet) {
          ctx.fillStyle = glanz.hinweis ? "rgba(255,255,255,0.92)" : "rgba(223,242,200,0.95)"; api.rund(-w / 2 - 12, y - 30, w + 24, h + 42, 28); ctx.fill();
          if (glanz.hinweis) { ctx.save(); ctx.setLineDash([10, 7]); ctx.lineWidth = 4; ctx.strokeStyle = "#3A1D12"; api.rund(-w / 2 - 12, y - 30, w + 24, h + 42, 28); ctx.stroke(); ctx.restore(); }
        }
        /* the baking tin: a little trapezoid with a rim in the type's colour */
        ctx.beginPath(); ctx.moveTo(-w / 2, y); ctx.lineTo(w / 2, y); ctx.lineTo(w / 2 - 18, y + h); ctx.lineTo(-w / 2 + 18, y + h); ctx.closePath();
        ctx.fillStyle = a.hell; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = "#3A1D12"; ctx.stroke();
        api.karte(-w / 2 - 8, y - 16, w + 16, 26, { fill: a.farbe, radius: 12, schatten: false, dicke: 4 });
        api.text(a.name, 0, y + 62, { size: 32, font: "display", farbe: "#3A1D12" });
        if (t === "N") { api.text("der, die, das", 0, y + 104, { size: 17, fett: false }); api.text("oder ein, eine", 0, y + 128, { size: 17, fett: false }); }
        else api.text(t === "V" ? "Tun-Wort" : "Wie-Wort", 0, y + 112, { size: 18, fett: false });
        /* which key */
        ctx.beginPath(); ctx.arc(0, y + h + 2, 15, 0, Math.PI * 2); ctx.fillStyle = "#FFF6E1"; ctx.fill(); ctx.lineWidth = 3; ctx.stroke();
        api.text(t === "N" ? "←" : t === "V" ? "↓" : "→", 0, y + h + 3, { size: 18, halo: false });
        ctx.restore();
      }
      api.zeichne(function (ctx, now) {
        api.hintergrund(KD.RAUM, 0.62);
        /* the machine and the belt */
        api.bildMalen("images/knobel/schulzimmer/sortiermaschine.webp", 18, 70, 150, 170);
        api.karte(BAND.x0 - 10, BAND.y, BAND.x1 - BAND.x0 + 90, 30, { fill: "#5A4A44", radius: 15 });
        var lauf = api.ruhig || phase !== "band" ? 0 : (now / 18) % 28;
        ctx.save(); api.rund(BAND.x0 - 6, BAND.y + 4, BAND.x1 - BAND.x0 + 82, 22, 11); ctx.clip();
        ctx.fillStyle = "rgba(255,255,255,0.35)";
        for (var sx = BAND.x0 - 28 + lauf; sx < BAND.x1 + 90; sx += 28) { ctx.beginPath(); ctx.moveTo(sx, BAND.y + 26); ctx.lineTo(sx + 10, BAND.y + 26); ctx.lineTo(sx + 20, BAND.y + 4); ctx.lineTo(sx + 10, BAND.y + 4); ctx.closePath(); ctx.fill(); }
        ctx.restore();
        [BAND.x0 + 8, BAND.x1 + 66].forEach(function (rx) { ctx.beginPath(); ctx.arc(rx, BAND.y + 15, 11, 0, Math.PI * 2); ctx.fillStyle = "#D3D5DC"; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = "#3A1D12"; ctx.stroke(); });
        /* counter */
        api.text("Wort " + Math.min(ladung.length, nr + 1) + " von " + ladung.length, 774, 28, { size: 18, align: "right", platte: true });

        ["N", "V", "A"].forEach(function (t) { form(ctx, t, now); });

        /* the word: on the belt, flying into a tin, or in its sentence */
        if (phase === "band" && it) {
          var x = wortX(), ueberEnde = api.jetzt() - ab > zeit;
          if (ueberEnde && !warten) durch();
          wortKarte(ctx, it.w, x, BAND.y - 30);
        } else if (flug) {
          var t = Math.min(1, (now - flug.ab) / 280), fx = flug.von + (flug.nach - flug.von) * t;
          var fy = flug.fall ? (BAND.y - 30) + 160 * t * t : (BAND.y - 30) + (FY + 40 - (BAND.y - 30)) * t;
          wortKarte(ctx, flug.w, fx, fy, { skala: 1 - 0.45 * t, alpha: 1 - 0.3 * t });
        }
        if (it && it.satz && (phase === "band" || phase === "pause")) {
          var s = it.satz;
          api.karte(190, 86, 600, 58, { fill: "#FFFFFF", radius: 16 });
          ctx.save(); ctx.font = "700 " + 23 * (api.gross ? 1.12 : 1) + "px Andika, Verdana, sans-serif";
          var vor = s.slice(0, s.indexOf(it.w)), wort = it.w, nach = s.slice(s.indexOf(it.w) + it.w.length);
          var w1 = ctx.measureText(vor).width, w2 = ctx.measureText(wort).width, w3 = ctx.measureText(nach).width, x0 = 490 - (w1 + w2 + w3) / 2;
          ctx.restore();
          api.text(vor, x0, 115, { size: 23, align: "left", halo: false });
          api.text(wort, x0 + w1, 115, { size: 23, align: "left", halo: false });          // the word: underlined (no colour)
          api.text(nach, x0 + w1 + w2, 115, { size: 23, align: "left", halo: false });
          ctx.strokeStyle = "#3A1D12"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x0 + w1, 134); ctx.lineTo(x0 + w1 + w2, 134); ctx.stroke();
        }
        if (meldung) {
          var mh = meldung.gut ? 50 : 96, my = meldung.gut ? 278 : 258;     // a mistake: room for the «Weiter» line, still above the tins
          api.karte(130, my, 540, mh, { fill: meldung.gut ? "#DFF2C8" : "#FFF0C2", radius: 18 });
          api.text(meldung.text, 400, meldung.gut ? my + mh / 2 : my + 38, { size: meldung.gut ? 24 : 19, max: 500, halo: false });
          if (wartet) api.text("Weiter: Leertaste oder tippen", 652, my + mh - 12, { size: 15, align: "right", farbe: "#7A5A48", halo: false });
          if (meldung.gut && glanz && !api.ruhig) {
            var g = (now - glanz.ab) / 600;
            if (g < 1) for (var s2 = 0; s2 < 5; s2++) { var wkl = s2 / 5 * Math.PI * 2 + g * 2; api.form("stern", FORM[glanz.t].x + Math.cos(wkl) * 70 * (0.5 + g), FY + 60 + Math.sin(wkl) * 50 * (0.5 + g), 10, "#F2B632", { dicke: 2 }); }
          }
        } else if (phase === "band" && api.hilfe) {
          api.text("← Nomen · ↓ Verb · → Adjektiv", 400, 314, { size: 20, platte: true });
        }
      });

      api.sag(api.hilfe ? "Gleich kommt das erste Wort. Nomen, Verb oder Adjektiv?" : "Die Maschine läuft …");
      api.mitBildern([KD.RAUM, "images/knobel/schulzimmer/sortiermaschine.webp"], function () { api.warte(api.hilfe ? 900 : 500, naechstes); });
    },

    auswertung: function (stats) {
      var n = 0, r = 0, ganz = 0;
      stats.versuche.forEach(function (x) { if (!x.info) return; n += x.info.n; r += x.info.r; if (x.info.r === x.info.n) ganz = Math.max(ganz, x.info.n); });
      return {
        zeilen: [r + " von " + n + " Wörtern richtig sortiert."],
        bestes: ganz ? { wert: ganz, text: "Grösste Ladung ganz richtig: " + ganz + " Wörter", hoeher: true } : null
      };
    }
  });

  /* for checks (?probe=1): the word lists */
  window.__sortier = { ALLE: ALLE, IM_SATZ: IM_SATZ };
})();
