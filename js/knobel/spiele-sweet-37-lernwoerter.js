/* =====================================================================
   Knobelfabrik · Spiel 37: «Lernwörter-Kartei»
   Live: in Raum 6 (Sweetheart). In der Vorschau (knobelfabrik-vorschau.html)
   im Raum 7 (Schulzimmer, ohne Gastgeber): dann ohne Sweetheart-Figuren,
   mit dem Bild des Raums.
   Die 300 Lernwörter (js/knobel/lernwoerter.js) als Karteikasten.
   Eine Aufgabe = eine Karte: Der Satz mit Lücke ist zu sehen, das
   Wort ist kurz zu sehen («Schau genau hin»), dann baut das Kind es aus
   Buchstaben-Kärtchen. Der erste Buchstabe liegt gross UND klein da, so
   gehört die Gross- und Kleinschreibung dazu. Ab Stufe 2 liegen Fallen-
   Buchstaben dabei (i/ie, s/ss, h, doppelte Mitlaute, ä/e, äu/eu, d/t,
   b/p, g/k, k/ck, z/tz, v/f).
   Falsch: das eigene Wort mit den Stellen, die anders sind, das richtige
   Wort und ein kurzer Hinweis auf die Knackstelle. Die Karte kommt in
   derselben Runde noch einmal (zählt dann nicht für den Karteikasten).
   Karteikasten (Leitner) pro Wort im Spielstand (save.lernwoerter.k):
   Fach 1–5, neu oder falsch → Fach 1, richtig → ein Fach weiter. «Kann
   ich!» = an drei verschiedenen Tagen richtig. Eine Runde = 10 Karten:
   zuerst fällige Karten aus tiefen Fächern, dann neue aus der Auswahl.
   Auswahl: «Alle», eine oder mehrere 20er-Gruppen (save.lernwoerter.gruppen)
   oder «Meine schwierigen Wörter».
   Schwierigkeit (eine Änderung pro Stufe): wie lange das Wort zu sehen
   ist, wie viele Fallen-Buchstaben dabei liegen.
   ===================================================================== */
(function () {
  "use strict";
  var BC = window.Knobelfabrik, KS = window.KnobelSweet, KARTEN = window.KnobelLernwoerter, K = window.KnobelKatalog;
  if (!BC || !KS || !KARTEN || !K) return;
  /* which room the game is in: Sweetheart's (live) or room 7 without a host (preview) */
  var RAUM = K.raum(K.spiel("lernwoerter").raum), MIT_SH = RAUM.host === "the-sweetheart";
  var BILD = MIT_SH ? KS.RAUM : RAUM.bild;

  var ANZ = KARTEN.length, PRO_RUNDE = 10, BEREICH = 20;
  var TAG = 24 * 3600 * 1000, ABSTAND = [0, 0, 1, 2, 4, 7];          // days until a card in Fach 1–5 comes back
  var VOKAL = "aeiouäöüy";

  /* ---------- the card box in the save ---------- */
  function box() {
    var s = BC.save();
    if (!s.lernwoerter || typeof s.lernwoerter !== "object") s.lernwoerter = {};
    var lw = s.lernwoerter;
    if (!lw.k || typeof lw.k !== "object") lw.k = {};
    if (!Array.isArray(lw.gruppen)) lw.gruppen = [];
    if (/^b\d+$/.test(lw.wahl || "")) { lw.gruppen = [Number(lw.wahl.slice(1))]; lw.wahl = "gruppen"; }   // older saves: one group
    if (lw.wahl !== "gruppen" && lw.wahl !== "schwer") lw.wahl = "alle";
    if (lw.wahl === "gruppen" && !lw.gruppen.length) lw.wahl = "alle";
    delete lw.bereich;
    return lw;
  }
  /* choose the groups (indices 0–14) to practise; none = all cards */
  function setzeGruppen(l) {
    var lw = box();
    lw.gruppen = l.filter(function (i, k) { return i >= 0 && i < BEREICHE && l.indexOf(i) === k; }).sort(function (a, b) { return a - b; });
    lw.wahl = lw.gruppen.length ? "gruppen" : "alle";
    BC.speichern();
  }
  function heute() { var d = new Date(); return d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate(); }
  function tagesbeginn() { var d = new Date(); d.setHours(0, 0, 0, 0); return d.getTime(); }
  function zustand(nr) {
    var r = box().k[nr];
    if (!r) return "neu";
    return r.tage && r.tage.length >= 3 ? "kann" : "ueben";
  }
  function zaehle() {
    var z = { neu: 0, ueben: 0, kann: 0 };
    KARTEN.forEach(function (c) { z[zustand(c.nr)]++; });
    return z;
  }
  function schwierige() {
    var k = box().k;
    return KARTEN.filter(function (c) { var r = k[c.nr]; return r && r.falsch > 0 && !(r.tage && r.tage.length >= 3); });
  }
  function bereichName(i) { var a = i * BEREICH + 1, b = Math.min(ANZ, a + BEREICH - 1); return a + "–" + b; }
  var BEREICHE = Math.ceil(ANZ / BEREICH);
  /* the cards of the chosen set */
  function auswahl() {
    var lw = box(), w = lw.wahl;
    if (w === "schwer") { var s = schwierige(); if (s.length) return s; return KARTEN; }
    if (w === "gruppen") {
      var l = [];
      lw.gruppen.forEach(function (i) { l = l.concat(KARTEN.slice(i * BEREICH, i * BEREICH + BEREICH)); });
      if (l.length) return l;
    }
    return KARTEN;
  }
  /* a round: due cards from the low boxes first, then new ones (in card order), then the soonest */
  function waehleRunde(n, mischen) {
    var k = box().k, jetzt = Date.now(), pool = auswahl();
    var faellig = pool.filter(function (c) { var r = k[c.nr]; return r && (r.naechst || 0) <= jetzt; })
                      .sort(function (a, b) { var ra = k[a.nr], rb = k[b.nr]; return (ra.f - rb.f) || ((ra.naechst || 0) - (rb.naechst || 0)) || (a.nr - b.nr); });
    var neu = pool.filter(function (c) { return !k[c.nr]; });
    var spaeter = pool.filter(function (c) { var r = k[c.nr]; return r && (r.naechst || 0) > jetzt; })
                      .sort(function (a, b) { return (k[a.nr].naechst - k[b.nr].naechst) || (a.nr - b.nr); });
    var l = faellig.concat(neu, spaeter).slice(0, n).map(function (c) { return c.nr; });
    return mischen ? mischen(l) : l;
  }
  function merke(nr, richtig) {
    var k = box().k, r = k[nr];
    if (!r) r = k[nr] = { f: 1, tage: [], n: 0, falsch: 0, naechst: 0 };
    r.n++;
    if (richtig) {
      r.f = Math.min(5, (r.f || 1) + 1);
      if (r.tage.indexOf(heute()) === -1) r.tage.push(heute());
      r.naechst = tagesbeginn() + ABSTAND[r.f] * TAG;
    } else {
      r.f = 1; r.tage = []; r.falsch++; r.naechst = 0;
    }
    BC.speichern();
  }
  function karte(nr) { return KARTEN[nr - 1]; }

  /* ---------- letters: traps and the tricky parts ---------- */
  function fallen(wort) {
    var w = wort.toLowerCase().replace(/ /g, ""), l = [];
    function dazu(c) { if (l.indexOf(c) === -1) l.push(c); }
    if (w.indexOf("ie") !== -1) dazu("h");
    if (/i(?!e)/.test(w.replace(/ei|ai/g, "__"))) dazu("e");
    if (w.indexOf("äu") !== -1) dazu("e"); else if (w.indexOf("eu") !== -1) dazu("ä");
    if (w.indexOf("ä") !== -1) dazu("e");
    var ende = w.slice(-1);
    if (ende === "d") dazu("t"); else if (ende === "t" && !/tt$|st$|ht$|nt$|tzt$/.test(w)) dazu("d");
    if (ende === "g") dazu("k"); if (ende === "b") dazu("p");
    if (w.indexOf("v") !== -1) dazu("f");
    if (/k/.test(w) && w.indexOf("ck") === -1) dazu("c"); else if (w.indexOf("ck") !== -1) dazu("k");
    if (/z/.test(w) && w.indexOf("tz") === -1) dazu("t");
    if (/[^s]s[^s]|[^s]s$/.test(w) && w.indexOf("ss") === -1) dazu("s");
    /* a consonant that is single after a short vowel could be doubled by mistake */
    for (var i = 1; i < w.length; i++) {
      var c = w[i];
      if ("lmntfpr".indexOf(c) !== -1 && w[i - 1] !== c && w[i + 1] !== c && VOKAL.indexOf(w[i - 1]) !== -1) dazu(c);
    }
    if (w.indexOf("h") === -1) dazu("h");
    if (w.indexOf("e") !== -1 && w.indexOf("ä") === -1) dazu("ä");
    return l;
  }
  function knackstellen(wort) {
    var w = wort.replace(/ /g, ""), lw = w.toLowerCase(), f = [];
    if (/^[A-ZÄÖÜ]/.test(w)) f.push("gross geschrieben");
    else if (wort.indexOf(" ") !== -1 && /\s[A-ZÄÖÜ]/.test(wort)) f.push(wort.split(" ")[1] + " gross");
    ["ss", "ck", "tz", "ll", "mm", "nn", "tt", "ff", "pp", "rr"].forEach(function (d) { if (lw.indexOf(d) !== -1) f.push(d); });
    if (lw.indexOf("ie") !== -1) f.push("ie");
    var dh = /[aeiouäöü]h(?![aeiouäöü])/.exec(lw);
    if (dh && !/^(ch|sch)/.test(lw.slice(dh.index))) f.push("das h");
    if (lw.indexOf("äu") !== -1) f.push("äu"); else if (lw.indexOf("ä") !== -1) f.push("ä");
    if (lw.indexOf("v") !== -1) f.push("v");
    var e = lw.slice(-1);
    if ((e === "d" || e === "b" || e === "g") && f.length < 3) f.push(e + " am Ende");
    return f.slice(0, 3);
  }
  function undListe(l) { return l.length < 2 ? l.join("") : l.slice(0, -1).join(", ") + " und " + l[l.length - 1]; }

  /* differences between what was built (a) and the word (b): marks for both */
  function vergleiche(a, b) {
    var n = a.length, m = b.length, d = [], i, j;
    for (i = 0; i <= n; i++) { d.push([]); for (j = 0; j <= m; j++) d[i].push(i === 0 ? j : j === 0 ? i : 0); }
    for (i = 1; i <= n; i++) for (j = 1; j <= m; j++)
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    var ma = a.split("").map(function () { return false; }), mb = b.split("").map(function () { return false; });
    i = n; j = m;
    while (i > 0 || j > 0) {
      if (i > 0 && j > 0 && d[i][j] === d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)) { if (a[i - 1] !== b[j - 1]) { ma[i - 1] = true; mb[j - 1] = true; } i--; j--; }
      else if (i > 0 && d[i][j] === d[i - 1][j] + 1) { ma[i - 1] = true; i--; }
      else { mb[j - 1] = true; j--; }
    }
    return { a: ma, b: mb, abstand: d[n][m] };
  }

  /* ---------- the round ---------- */
  var RUNDE = null;          // { liste: [nr …], pos, wieder: { nr: true } } of the main round

  var FIGUREN = MIT_SH ? ["images/spiel/sh/steht.webp", "images/spiel/sh/jubelt.webp", "images/spiel/sh/spricht.webp", "images/spiel/sh/herz.webp"] : [];

  BC.spiel({
    id: "lernwoerter",
    fokus: "Lernwörter richtig schreiben",
    intro: MIT_SH
      ? ["«Das ist mein Karteikasten mit den 300 Lernwörtern. Jede Karte hat einen Satz mit Lücke.»",
         "«Schau dir das Wort genau an. Dann baust du es aus den Buchstaben. Gross oder klein? Das gehört auch dazu.»"]
      : ["Der Karteikasten mit den 300 Lernwörtern. Jede Karte hat einen Satz mit Lücke.",
         "Schau dir das Wort genau an. Dann baust du es aus den Buchstaben. Gross oder klein? Das gehört auch dazu."],
    bilder: [BILD].concat(FIGUREN),
    anleitung: ["Schau genau hin: Das Wort ist kurz zu sehen.", "Dann bau es aus den Buchstaben: Pfeiltasten und Leertaste, oder tippen. Fertig? «Prüfen»."],
    stufen: BC.leiter({ zeigen: 4200, fallen: 0 }, [
      { fallen: 1 }, { zeigen: 3400 }, { fallen: 2 }, { zeigen: 2700 }, { fallen: 3 }, { zeigen: 2100 },
      { fallen: 4 }, { zeigen: 1500 }, { zeigen: 1000 }, { zeigen: 700 }
    ]),
    runde: { versuche: PRO_RUNDE },
    ueben: { versuche: 1 },
    tasten: { pfeile: "alle", leer: "Wählen" },

    rundeStart: function (o) {
      RUNDE = o.zaehlt ? { liste: waehleRunde(PRO_RUNDE, function (l) { return mische(l); }), pos: 0, erste: 0, wieder: {} } : null;
    },

    /* on the start card: which cards, and the list «Meine Lernwörter» */
    /* on the start card: which cards (several groups of 20 at once), and the list «Meine Lernwörter» */
    startExtra: function (h) {
      var lw = box(), z = zaehle(), el = h.el, knopf = h.knopf;
      var wrap = el("div", "bc-varianten bc-kartenwahl");
      wrap.appendChild(el("span", "bc-klein", "Welche Karten? Du kannst mehrere Gruppen wählen."));
      function chip(text, an, fn, titel, cls) {
        var b = knopf(text, function () { fn(); BC.speichern(); h.neu(); }, "btn--plain bc-chipknopf" + (an ? " is-an" : "") + (cls ? " " + cls : ""));
        b.setAttribute("aria-pressed", an ? "true" : "false"); if (titel) b.setAttribute("aria-label", titel);
        return b;
      }
      wrap.appendChild(chip("Alle 300", lw.wahl === "alle", function () { lw.wahl = "alle"; }));
      var sw = schwierige().length;
      wrap.appendChild(chip("Meine schwierigen Wörter" + (sw ? " (" + sw + ")" : ""), lw.wahl === "schwer", function () { lw.wahl = "schwer"; }));
      var gr = el("div", "bc-kartenwahl__gruppen");
      for (var i = 0; i < BEREICHE; i++) (function (i) {
        var an = lw.wahl === "gruppen" && lw.gruppen.indexOf(i) !== -1;
        gr.appendChild(chip((an ? "✓ " : "") + bereichName(i), an, function () {
          var l = lw.wahl === "gruppen" ? lw.gruppen.slice() : [];
          var k = l.indexOf(i); if (k === -1) l.push(i); else l.splice(k, 1);
          setzeGruppen(l);
        }, "Karten " + bereichName(i) + (an ? ", gewählt" : ""), "bc-kartenwahl__gruppe"));
      })(i);
      wrap.appendChild(gr);
      var satz = lw.wahl === "gruppen" ? "Gewählt: " + lw.gruppen.length + (lw.gruppen.length === 1 ? " Gruppe" : " Gruppen") + " (" + auswahl().length + " Karten)."
        : lw.wahl === "schwer" ? (sw ? "Gewählt: deine schwierigen Wörter." : "Noch keine schwierigen Wörter. Es kommen Karten aus allen 300.")
        : "Gewählt: alle 300 Karten.";
      wrap.appendChild(el("span", "bc-klein bc-kartenwahl__satz", satz));
      wrap.appendChild(el("span", "bc-klein bc-kartenwahl__satz", "«Kann ich!»: " + z.kann + " · Am Üben: " + z.ueben + " · Neu: " + z.neu));
      wrap.appendChild(knopf("Meine Lernwörter", function () { liste(h); }, "btn--plain bc-chipknopf"));
      return wrap;
    },

    versuch: function (api, p, fertig) {
      /* which card */
      var nr, wiederholt = false;
      if (RUNDE && !api.ueben) {
        nr = RUNDE.liste[RUNDE.pos++];
        if (nr === undefined) nr = waehleRunde(1)[0];
        wiederholt = RUNDE.liste.indexOf(nr) < RUNDE.pos - 1;
        if (!wiederholt) RUNDE.erste++;
      } else nr = api.wahl(waehleRunde(3));
      var c = karte(nr), wort = c.wort;
      var teile = wort.split("");                      // letters with the fixed spaces
      var buchst = teile.filter(function (x) { return x !== " "; });

      /* the tiles: the word's letters, the other case of each word's first letter, traps by level */
      var steine = buchst.slice();
      wort.split(" ").forEach(function (t) {
        var a = t[0], anders = a === a.toUpperCase() ? a.toLowerCase() : a.toUpperCase();
        if (anders !== a) steine.push(anders);
      });
      var fa = fallen(wort);
      fa.slice(0, p.fallen || 0).forEach(function (x) { steine.push(x); });
      steine = api.mischen(steine);
      var n = steine.length, benutzt = [], phase = "zeigen", ab = api.jetzt(), ergebnis = null;
      var BUT = ["Löschen", "Prüfen"];
      var fokus = 0;
      var zeigen = p.zeigen * (api.hilfe ? 1.6 : 1) * (api.ueben && api.ohneZeit ? 1.3 : 1);

      function gebaut() { return benutzt.map(function (i) { return steine[i]; }).join(""); }
      function mitLuecken(s) {        // the built letters placed into the word's shape (spaces stay)
        var out = "", k = 0;
        teile.forEach(function (x) { if (x === " ") out += " "; else out += (k < s.length ? s[k++] : ""); });
        return out + s.slice(k);
      }
      function satzMit(s) { return c.satz.replace("___", s); }

      /* layout */
      var proZeile = n > 9 ? Math.ceil(n / 2) : n;
      var tw = Math.min(76, 700 / proZeile), th = 70;
      function stein(i) {
        var zeile = Math.floor(i / proZeile), inZ = Math.min(proZeile, n - zeile * proZeile);
        var x0 = 400 - inZ * tw / 2;
        return { x: x0 + (i % proZeile) * tw + 4, y: 252 + zeile * (th + 12), w: tw - 8, h: th };
      }
      var zeilen = Math.ceil(n / proZeile);
      var by = 252 + zeilen * (th + 12) + 8, bw = 150;
      function knopfFeld(j) { var tot = BUT.length * bw + (BUT.length - 1) * 12; return { x: 370 - tot / 2 + j * (bw + 12), y: by, w: bw, h: 52 }; }

      function waehle(i) {
        if (phase !== "bauen") return;
        if (i < n) {
          if (benutzt.indexOf(i) !== -1) { api.ton("tick"); return; }
          if (benutzt.length >= buchst.length + 3) { api.ton("tick"); return; }
          benutzt.push(i); api.ton("pop"); return;
        }
        var b = BUT[i - n];
        if (b === "Löschen") { if (benutzt.length) { benutzt.pop(); api.ton("klick"); } else api.ton("tick"); }
        else if (b === "Prüfen") pruefe();
      }
      function pruefe() {
        var s = gebaut();
        if (!s.length) { api.sag("Wähl zuerst die Buchstaben für das Wort."); api.ton("tick"); return; }
        var ziel = buchst.join(""), ok = s === ziel;
        if (!api.ueben && !wiederholt) merke(nr, ok);
        if (ok) {
          phase = "fertig"; api.ton("gut");
          api.sag("«" + satzMit(wort) + "»");
          fertig({ richtig: true, anteil: 1, wert: buchst.length, text: api.wahl(["Richtig!", "Genau so!", "Super geschrieben!"]), info: { nr: nr, ok: true, wieder: wiederholt }, pause: 1100 });
          return;
        }
        var v = vergleiche(s, ziel);
        var nurGross = s.toLowerCase() === ziel.toLowerCase();
        var hinweis;
        if (nurGross) hinweis = wort.indexOf(" ") !== -1 ? "Achte auf gross und klein: «" + wort + "»." :
          /^[A-ZÄÖÜ]/.test(ziel) ? "«" + wort + "» schreibt man gross. Nomen fangen mit einem grossen Buchstaben an." : "«" + wort + "» schreibt man klein.";
        else { var kn = knackstellen(wort); hinweis = kn.length ? "«" + wort + "»: " + undListe(kn) + "." : "Schau jeden Buchstaben von «" + wort + "» genau an."; }
        ergebnis = { s: s, v: v, hinweis: hinweis };
        phase = "loesung"; api.ton("sanft");
        api.sag(wiederholt ? "Die Karte kommt beim nächsten Mal wieder." : "Diese Karte kommt in dieser Runde noch einmal.");
        if (RUNDE && !api.ueben && !RUNDE.wieder[nr] && !wiederholt) {
          RUNDE.wieder[nr] = true;
          RUNDE.liste.splice(Math.min(RUNDE.liste.length, RUNDE.pos + 2), 0, nr);
          api.mehr();
        }
        if (api.auto) api.warte(700, weiter);
      }
      function weiter() {
        if (phase !== "loesung") return;
        phase = "fertig";
        fertig({ richtig: false, anteil: Math.max(0, 1 - ergebnis.v.abstand / buchst.length), info: { nr: nr, ok: false, wieder: wiederholt }, stumm: true, pause: 250 });
      }

      api.taste(function (key, e) {
        if (phase === "loesung") { if (key === " " && !e.repeat) weiter(); return; }
        if (phase !== "bauen") return;
        if (key === " ") { if (!e.repeat) waehle(fokus); return; }
        var nb = BUT.length;
        if (fokus < n) {
          var zl = Math.floor(fokus / proZeile), sp = fokus % proZeile;
          if (key === "ArrowRight" && fokus < n - 1 && (fokus + 1) % proZeile !== 0) fokus++;
          else if (key === "ArrowLeft" && sp > 0) fokus--;
          else if (key === "ArrowUp" && zl > 0) fokus -= proZeile;
          else if (key === "ArrowDown") fokus = fokus + proZeile < n ? fokus + proZeile : (zl < zeilen - 1 ? n - 1 : n + Math.min(nb - 1, Math.floor(sp / proZeile * nb)));
          else return;
        } else {
          if (key === "ArrowRight" && fokus < n + nb - 1) fokus++;
          else if (key === "ArrowLeft" && fokus > n) fokus--;
          else if (key === "ArrowUp") fokus = Math.min(n - 1, (zeilen - 1) * proZeile + Math.round((fokus - n) / Math.max(1, nb - 1) * (proZeile - 1)));
          else return;
        }
        api.ton("tick");
      });
      api.tipp(function (x, y) {
        if (phase === "loesung") { weiter(); return; }
        if (phase !== "bauen") return;
        for (var i = 0; i < n; i++) { var s = stein(i); if (api.drin(x, y, s.x, s.y, s.w, s.h)) { fokus = i; waehle(i); return; } }
        for (var j = 0; j < BUT.length; j++) { var b = knopfFeld(j); if (api.drin(x, y, b.x, b.y, b.w, b.h)) { fokus = n + j; waehle(n + j); return; } }
      });

      /* drawing */
      function buchstabe(ch, x, y, w, h, o) {
        o = o || {};
        api.karte(x, y, w, h, { fill: o.fill || "#FFFFFF", radius: 10, fokus: o.fokus, schatten: o.schatten, alpha: o.alpha, dicke: o.dicke });
        if (ch) api.text(ch, x + w / 2, y + h / 2 + 2, { size: Math.min(40, h * 0.6), farbe: o.farbe });
        if (o.strich) { api.ctx.save(); api.ctx.fillStyle = o.strich; api.ctx.fillRect(x + 8, y + h - 9, w - 16, 5); api.ctx.restore(); }
      }
      /* a word in boxes, centred; marks = which boxes are «different» */
      function wortZeile(s, y, size, o) {
        o = o || {};
        var w = Math.min(size, 680 / Math.max(1, s.length)), x0 = 400 - s.length * w / 2, k = 0;
        s.split("").forEach(function (ch, i) {
          if (ch === " ") return;
          var m = o.marks && o.marks[k]; k++;
          buchstabe(ch, x0 + i * w + 3, y, w - 6, size * 1.05, { fill: m ? o.markFill : (o.fill || "#FFFFFF"), strich: m ? o.strich : null, schatten: false });
        });
      }
      /* Sweetheart only in his room; in room 7 (no host) the picture stays free */
      function figurSH(x, y, h, src) { if (MIT_SH) api.figur("the-sweetheart", x, y, h, { src: src }); }
      api.zeichne(function (ctx, now) {
        api.hintergrund(BILD, 0.66);
        var oben = wiederholt ? "Wiederholung · Nr. " + nr
          : RUNDE && !api.ueben ? "Karte " + Math.min(RUNDE.erste, PRO_RUNDE) + " von " + PRO_RUNDE + " · Nr. " + nr : (api.ueben ? "Übungskarte · Nr. " + nr : "Nr. " + nr);
        if (wiederholt) { api.karte(400 - 130, 8, 260, 32, { fill: "#FFE3C4", radius: 16, schatten: false, dicke: 3 }); api.text(oben, 400, 24, { size: 17 }); }
        else api.text(oben, 400, 24, { size: 17, platte: true });
        /* the sentence: with the word while it shows, then with the gap (or the word when done) */
        var luecke = phase === "zeigen" || phase === "fertig" && ergebnis === null ? wort : "_____";
        KS.textKarte(api, satzMit(phase === "loesung" ? wort : luecke), 40, 46, 720, 74, { size: 26, fill: "#FFF6E1" });
        if (phase === "zeigen") {
          api.text("Schau genau hin!", 400, 146, { size: 22, platte: true });
          wortZeile(wort, 176, 74, { fill: "#FFFDF5" });
          var rest = Math.max(0, 1 - (now - ab) / zeigen);
          api.karte(250, 286, 300, 18, { fill: "#FFF6E1", schatten: false, radius: 9, dicke: 3 });
          if (rest > 0) { api.rund(252, 288, 296 * rest, 14, 7); ctx.fillStyle = "#F28A3C"; ctx.fill(); }
          figurSH(716, 592, 150, "images/spiel/sh/spricht.webp");
          return;
        }
        if (phase === "loesung") {
          var e = ergebnis;
          api.text("Du hast gebaut:", 400, 146, { size: 19, platte: true });
          wortZeile(mitLuecken(e.s), 170, 56, { marks: e.v.a, markFill: "#FFE3C4", strich: "#E0823A" });
          api.text("So schreibt man es:", 400, 262, { size: 19, platte: true });
          wortZeile(wort, 286, 64, { marks: e.v.b, fill: "#FFFFFF", markFill: "#DFF2C8", strich: "#5A9A3A" });
          KS.textKarte(api, e.hinweis, 60, 384, 560, 70, { size: 22, fill: "#FFFFFF" });
          api.knopf(250, 474, 220, 56, "Weiter", { fokus: true, size: 24, fill: "#F2B632" });
          figurSH(716, 592, 150, "images/spiel/sh/herz.webp");
          return;
        }
        /* the slots of the word (spaces stay open) */
        var s = gebaut(), ganz = mitLuecken(s), sw = Math.min(56, 660 / Math.max(teile.length, ganz.length)), sx = 400 - Math.max(teile.length, ganz.length) * sw / 2, k = 0;
        for (var i = 0; i < Math.max(teile.length, ganz.length); i++) {
          if (teile[i] === " ") continue;
          var ch = ganz[i] && ganz[i] !== " " ? ganz[i] : "";
          k++;
          api.karte(sx + i * sw + 3, 140, sw - 6, 64, { fill: ch ? "#FFF6E1" : "rgba(255,246,225,0.7)", schatten: false, radius: 10, dicke: 3 });
          if (ch) api.text(ch, sx + i * sw + sw / 2, 174, { size: Math.min(36, sw * 0.7) });
        }
        /* the tiles */
        api.karte(400 - proZeile * tw / 2 - 16, 240, proZeile * tw + 32, zeilen * (th + 12) + 12, { fill: "#C98A4B", radius: 16 });
        for (var t = 0; t < n; t++) {
          var st = stein(t), weg = benutzt.indexOf(t) !== -1;
          buchstabe(steine[t], st.x, st.y, st.w, st.h, { fill: weg ? "#E4D6C0" : "#FFFFFF", alpha: weg ? 0.55 : 1, fokus: phase === "bauen" && fokus === t });
        }
        for (var b = 0; b < BUT.length; b++) { var f = knopfFeld(b); api.knopf(f.x, f.y, f.w, f.h, BUT[b], { fokus: phase === "bauen" && fokus === n + b, size: 20, fill: BUT[b] === "Prüfen" ? "#F2B632" : undefined }); }
        figurSH(724, 592, 140, phase === "fertig" ? "images/spiel/sh/jubelt.webp" : "images/spiel/sh/steht.webp");
      });

      api.sag(api.hilfe ? "Schau dir das Wort genau an. Gleich verschwindet es." : "Schau genau hin …");
      api.mitBildern([BILD].concat(MIT_SH ? ["images/spiel/sh/spricht.webp"] : []), function () {
        ab = api.jetzt();
        api.warte(zeigen, function () {
          phase = "bauen"; api.ton("pop");
          api.sag(api.hilfe ? "Jetzt bau das Wort: Wähl die Buchstaben der Reihe nach. Dann «Prüfen»." : "Jetzt du: Bau das Wort.");
          if (api.auto) {
            var ziel = buchst.slice(), plan = [];
            if (!api.trifft()) { var a = ziel[0]; ziel[0] = a === a.toUpperCase() ? a.toLowerCase() : a.toUpperCase(); }
            ziel.forEach(function (ch) { for (var q = 0; q < n; q++) if (steine[q] === ch && plan.indexOf(q) === -1) { plan.push(q); return; } });
            var z = 0;
            (function setzen() {
              if (phase !== "bauen") return;
              if (z < plan.length) { fokus = plan[z]; waehle(plan[z]); z++; api.warte(120, setzen); }
              else api.warte(200, pruefe);
            })();
          }
        });
      });
    },

    auswertung: function (stats) {
      var erste = stats.versuche.filter(function (r) { return r.info && !r.info.wieder; });
      var gleich = erste.filter(function (r) { return r.info.ok; }).length;
      var nochmal = [];
      erste.forEach(function (r) { if (!r.info.ok) { var w = karte(r.info.nr).wort; if (nochmal.indexOf(w) === -1) nochmal.push(w); } });
      var z = zaehle(), zeilen = [erste.length + (erste.length === 1 ? " Karte" : " Karten") + " geübt, " + gleich + " davon gleich richtig geschrieben."];
      if (nochmal.length) zeilen.push("Diese Wörter kommen bald wieder: " + nochmal.join(", ") + ".");
      zeilen.push("«Kann ich!» sind jetzt " + z.kann + " von " + ANZ + " Lernwörtern.");
      return { zeilen: zeilen, bestes: null };
    }
  });

  function mische(l) { l = l.slice(); for (var i = l.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), x = l[i]; l[i] = l[j]; l[j] = x; } return l; }

  /* ---------- «Meine Lernwörter»: all 300 cards with their state (also for parents) ---------- */
  function liste(h) {
    h.karte(function (kasten) {
      var el = h.el, knopf = h.knopf, z = zaehle(), lw = box();
      kasten.className = "bc-karte bc-karte--lernliste";
      kasten.appendChild(el("h2", "bc-titel", "Meine Lernwörter"));
      kasten.appendChild(el("p", "bc-sprech", "«Kann ich!» heisst: an drei verschiedenen Tagen richtig geschrieben. Falsch geschriebene Wörter kommen öfter dran, bis sie sitzen."));
      var leg = el("p", "bc-lernliste__legende");
      [["kann", "✓ Kann ich! (" + z.kann + ")"], ["ueben", "○ Am Üben (" + z.ueben + ")"], ["neu", "Neu (" + z.neu + ")"]].forEach(function (x) { leg.appendChild(el("span", "bc-lernwort is-" + x[0], x[1])); });
      kasten.appendChild(leg);
      /* tick several groups, then «Diese üben» for all ticked ones (the ticks change in place: nothing jumps) */
      var markiert = lw.wahl === "gruppen" ? lw.gruppen.slice() : [];
      var ueben = [];
      function uebenText() { return markiert.length ? "Diese üben (" + markiert.length + (markiert.length === 1 ? " Gruppe)" : " Gruppen)") : "Gruppen ankreuzen, dann üben"; }
      function uebenKnopf(cls) {
        var b = knopf(uebenText(), function () {
          if (!markiert.length) { var k = kasten.querySelector(".bc-lernliste__kreuz"); if (k) k.focus(); return; }   // nothing ticked yet: to the first box
          setzeGruppen(markiert); h.zurueck();
        }, cls);
        ueben.push(b); return b;
      }
      function auffrischen() { ueben.forEach(function (b) { b.textContent = uebenText(); }); }
      kasten.appendChild(el("p", "bc-klein", "Kreuz eine oder mehrere Gruppen an und drück «Diese üben»."));
      var oben = el("div", "bc-knoepfe"); oben.appendChild(uebenKnopf("is-start")); oben.appendChild(knopf("Zurück", function () { h.zurueck(); }, "btn--plain")); kasten.appendChild(oben);
      for (var i = 0; i < BEREICHE; i++) (function (i) {
        var sek = el("section", "bc-lernliste__bereich");
        var kopf = el("div", "bc-lernliste__kopf");
        var an = markiert.indexOf(i) !== -1;
        var kreuz = knopf("", function () {
          var k = markiert.indexOf(i); if (k === -1) markiert.push(i); else markiert.splice(k, 1);
          setze(markiert.indexOf(i) !== -1); auffrischen();
        }, "btn--plain bc-chipknopf bc-lernliste__kreuz");
        function setze(ja) {
          kreuz.textContent = (ja ? "☑ " : "☐ ") + "Karten " + bereichName(i);
          kreuz.classList.toggle("is-an", ja); kreuz.setAttribute("aria-pressed", ja ? "true" : "false");
          sek.classList.toggle("is-an", ja);
        }
        setze(an);
        kopf.appendChild(kreuz);
        sek.appendChild(kopf);
        var ul = el("ul", "bc-lernliste__woerter");
        KARTEN.slice(i * BEREICH, i * BEREICH + BEREICH).forEach(function (c) {
          var zs = zustand(c.nr), li = el("li", "bc-lernwort is-" + zs);
          li.appendChild(el("small", "", c.nr + " "));
          li.appendChild(document.createTextNode((zs === "kann" ? "✓ " : zs === "ueben" ? "○ " : "") + c.wort));
          li.title = zs === "kann" ? "Kann ich!" : zs === "ueben" ? "Am Üben" : "Neu";
          ul.appendChild(li);
        });
        sek.appendChild(ul); kasten.appendChild(sek);
      })(i);
      var unten = el("div", "bc-knoepfe"); unten.appendChild(uebenKnopf("")); unten.appendChild(knopf("Zurück", function () { h.zurueck(); }, "btn--plain")); kasten.appendChild(unten);
    });
  }
})();
