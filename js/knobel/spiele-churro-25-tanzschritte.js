/* =====================================================================
   Knobelfabrik · Raum 5 (Charming Churro) · Spiel 25: «Tanzschritte»
   Churro tanzt eine kleine Choreografie vor. Jeder Schritt ist eine ihrer
   gemalten Posen, hat eine eigene Taste und einen eigenen Ton:
     ←  Schritt nach links     →  Schritt nach rechts
     ↑  Sprung                 ↓  Knicks          Leertaste  Wirbel
   Danach tanzt das Kind die Folge nach (Reihenfolgen merken, Bewegung
   und Bild verbinden). Kein Test.
   Schwierigkeit (eine Änderung pro Stufe): Länge, Zeigezeit, Anzahl
   verschiedener Schritte, ob die Tasten-Zeichen beim Vortanzen zu sehen
   sind.
   ===================================================================== */
(function () {
  "use strict";
  var BC = window.Knobelfabrik;
  var CC = "images/spiel/cc/churro-";
  var SCHRITTE = [
    { id: "links", key: "ArrowLeft", name: "Schritt nach links", kurz: "links", src: CC + "schritt-a.webp", k: 0.91, ton: 523, zeichen: "pfeil", winkel: Math.PI },
    { id: "rechts", key: "ArrowRight", name: "Schritt nach rechts", kurz: "rechts", src: CC + "schritt-b.webp", k: 0.94, ton: 587, zeichen: "pfeil", winkel: 0 },
    { id: "sprung", key: "ArrowUp", name: "Sprung", kurz: "Sprung", src: CC + "sprung.webp", k: 0.88, ton: 659, zeichen: "pfeil", winkel: -Math.PI / 2 },
    { id: "knicks", key: "ArrowDown", name: "Knicks", kurz: "Knicks", src: CC + "knicks.webp", k: 0.9, ton: 784, zeichen: "pfeil", winkel: Math.PI / 2 },
    { id: "wirbel", key: " ", name: "Wirbel", kurz: "Wirbel", src: CC + "wirbel.webp", k: 0.94, ton: 880, zeichen: "leer" }
  ];
  var STEHT = { src: "images/spiel/churro-stehen.webp", k: 1 };
  var RAUM = "images/spiel/sh/ort-theater.webp";
  var BILDER = SCHRITTE.concat([STEHT, RAUM]);   // loaded when the game is opened

  /* a small sign for the key of a step: an arrow, or the space bar (shape, not colour) */
  function zeichen(api, s, x, y, r, o) {
    o = o || {};
    var ctx = api.ctx;
    api.karte(x - r, y - r, r * 2, r * 2, { fill: o.fill || "#FFFFFF", radius: r * 0.45, dicke: 3, schatten: o.schatten !== false, fokus: o.fokus });
    ctx.save(); ctx.translate(x, y); ctx.fillStyle = "#3A1D12";
    if (s.zeichen === "pfeil") {
      ctx.rotate(s.winkel); ctx.beginPath();
      ctx.moveTo(r * 0.62, 0); ctx.lineTo(r * 0.05, -r * 0.5); ctx.lineTo(r * 0.05, -r * 0.2); ctx.lineTo(-r * 0.58, -r * 0.2);
      ctx.lineTo(-r * 0.58, r * 0.2); ctx.lineTo(r * 0.05, r * 0.2); ctx.lineTo(r * 0.05, r * 0.5); ctx.closePath(); ctx.fill();
    } else {
      if (r < 24) { api.rund(-r * 0.66, -r * 0.17, r * 1.32, r * 0.34, r * 0.12); ctx.fill(); }      // small: only the space bar
      else {
        api.rund(-r * 0.66, r * 0.08, r * 1.32, r * 0.34, r * 0.12); ctx.fill();
        ctx.restore(); ctx.save(); api.text("Wirbel", x, y - r * 0.32, { size: Math.max(11, r * 0.36) });
      }
    }
    ctx.restore();
  }
  function pose(api, s, x, y, h, o) {
    var hoch = h * (s.k || 1);
    api.figur("charming-churro", x, y, hoch, { src: s.src, spiegeln: o && o.spiegeln });
  }

  BC.spiel({
    id: "tanzschritte",
    bilder: BILDER,
    fokus: "Bewegungen in der richtigen Reihenfolge merken",
    intro: ["«Darling! Ich tanze dir eine kleine Choreografie vor. Jeder Schritt hat seine eigene Taste.»",
            "«Schau genau hin, hör auf die Töne, und dann: Bühne frei für dich!»"],
    anleitung: ["Schau zu, welche Schritte Charming Churro tanzt.", "Dann tanzt du sie nach: Pfeiltasten und Leertaste, oder auf die Knöpfe tippen."],
    stufen: BC.leiter({ laenge: 2, zeigen: 1200, arten: 3, hinweis: 1 }, [
      { laenge: 3 }, { zeigen: 1050 }, { arten: 4 }, { laenge: 4 }, { arten: 5 }, { zeigen: 920 },
      { laenge: 5 }, { hinweis: 0 }, { zeigen: 820 }, { laenge: 6 }, { zeigen: 720 },
      { laenge: 7 }, { zeigen: 640 }, { laenge: 8 }, { laenge: 9 }
    ]),
    runde: { versuche: 8 },
    ueben: { versuche: 2 },
    tasten: { pfeile: "alle", leer: "Wirbel" },

    tutorial: function (api, fertig) {
      /* learn the steps one by one: Churro shows one, the child does it */
      var lern = [SCHRITTE[0], SCHRITTE[1], SCHRITTE[2]], i = 0, jetzt = STEHT, meldung = "", wartet = false, ab = 0;
      function naechster() {
        if (i >= lern.length) { meldung = "Bravo, Darling! Jetzt kennst du die ersten Schritte."; jetzt = { src: CC + "kusshand.webp", k: 0.95 }; api.ton("tusch"); api.warte(1600, fertig); return; }
        var s = lern[i]; jetzt = s; ab = api.jetzt(); api.note(s.ton, 260, "triangle");
        meldung = s.name + ": " + (s.key === " " ? "Leertaste" : "diese Pfeiltaste") + "!"; wartet = true;
        api.sag("Charming Churro zeigt: " + s.name + ". Drück die Taste dazu.");
        if (api.auto) api.warte(800, function () { druecke(s.key); });
      }
      function druecke(key) {
        if (!wartet) return;
        var s = lern[i];
        if (key === s.key) { wartet = false; meldung = "Genau so!"; api.ton("gut"); i++; api.warte(900, naechster); }
        else { var f = SCHRITTE.filter(function (x) { return x.key === key; })[0]; meldung = (f ? "Das war «" + f.name + "». " : "") + "Schau aufs Zeichen unter Charming Churro."; api.ton("sanft"); }
      }
      api.taste(function (key, e) { if (!e.repeat) druecke(key); });
      api.tipp(function (x, y) { var t = knopfBei(api, x, y, 3); if (t) druecke(t.key); });
      api.zeichne(function (ctx, now) {
        api.hintergrund(RAUM, 0.35);
        var hop = api.ruhig ? 0 : Math.max(0, Math.sin(Math.min(1, (now - ab) / 300) * Math.PI)) * 14;
        pose(api, jetzt, 400, 384 - hop, 250);
        if (jetzt.zeichen) zeichen(api, jetzt, 400, 422, 26);
        if (meldung) api.blase(meldung, 400, 120, { size: 22, max: 460 });
        knoepfe(api, 3, -1);
      });
      api.warte(700, naechster);
    },

    versuch: function (api, p, fertig) {
      var arten = SCHRITTE.slice(0, p.arten), folge = [], i;
      for (i = 0; i < p.laenge; i++) {
        var s;
        do { s = api.wahl(arten); } while (folge.length && folge[folge.length - 1] === s && (p.laenge <= 4 || api.rnd() < 0.7));
        folge.push(s);
      }
      var zeigen = p.zeigen * (api.hilfe ? 1.35 : 1) * (api.ohneZeit ? 1.3 : 1);
      var phase = "zeigen", k = -1, ab = api.jetzt(), getanzt = [], letzte = null, letzteAb = 0;

      function zeigeNaechsten() {
        k++;
        if (k >= folge.length) { phase = "luecke"; api.warte(450, startDu); return; }
        ab = api.jetzt(); api.note(folge[k].ton, Math.min(420, zeigen * 0.6), "triangle");
        api.warte(zeigen, function () { phase = "pause"; api.warte(api.hilfe ? 420 : 240, function () { phase = "zeigen"; zeigeNaechsten(); }); });
      }
      function startDu() {
        phase = "du"; letzte = null;
        api.sag(api.hilfe ? "Jetzt du! Tanz die Schritte in der gleichen Reihenfolge." : "Jetzt du, Darling!");
        if (api.auto) autoTanz();
      }
      function tanze(s) {
        if (phase !== "du" || !s) return;
        getanzt.push(s); letzte = s; letzteAb = api.jetzt(); api.note(s.ton, 220, "triangle");
        if (getanzt.length === folge.length) { phase = "warten"; api.warte(450, pruefe); }
      }
      function zurueck() { if (phase === "du" && getanzt.length) { getanzt.pop(); letzte = getanzt[getanzt.length - 1] || null; api.ton("klick"); } }
      function pruefe() {
        var ok = 0;
        folge.forEach(function (s, j) { if (getanzt[j] === s) ok++; });
        phase = "aufloesung";
        var alles = ok === folge.length, erst = -1;
        folge.forEach(function (s, j) { if (erst < 0 && getanzt[j] !== s) erst = j; });
        fertig({
          richtig: alles, anteil: ok / folge.length, wert: folge.length, info: { laenge: folge.length, richtigePlaetze: ok },
          text: alles ? api.wahl(["Wunderbar!", "Applaus!", "Bravo, Darling!"]) : undefined,
          erklaerung: alles ? "" : "Charming Churros Tanz war: " + folge.map(function (s) { return s.kurz; }).join(" · ") + ". " +
            (erst >= 0 ? "Bei Schritt " + (erst + 1) + " hat Charming Churro etwas anderes getanzt. " : "") +
            "Tipp: Sag die Schritte leise mit, zum Beispiel «links, Sprung, Knicks»."
        });
      }
      function autoTanz() {
        var j = 0;
        (function weiter() {
          if (phase !== "du") return;
          var soll = folge[j];
          tanze(api.trifft() ? soll : SCHRITTE[(SCHRITTE.indexOf(soll) + 1) % p.arten]); j++;
          if (j < folge.length) api.warte(300, weiter);
        })();
      }

      api.taste(function (key, e) {
        if (e.repeat) return;
        var s = SCHRITTE.filter(function (x) { return x.key === key; })[0];
        if (s && SCHRITTE.indexOf(s) < p.arten) tanze(s);
      });
      api.tipp(function (x, y) {
        if (phase !== "du") return;
        var t = knopfBei(api, x, y, p.arten); if (t) { tanze(t); return; }
        if (api.drin(x, y, 615, 330, 160, 50)) zurueck();
      });

      api.zeichne(function (ctx, now) {
        api.hintergrund(RAUM, phase === "aufloesung" ? 0.55 : 0.3);
        var n = folge.length;
        if (phase === "zeigen" || phase === "pause" || phase === "luecke") {
          var s = phase === "zeigen" ? folge[k] : STEHT;
          var t = Math.min(1, (now - ab) / 280), hop = api.ruhig ? 0 : Math.sin(t * Math.PI) * 18;
          pose(api, s || STEHT, 400, 440 - (phase === "zeigen" ? hop : 0), 310);
          if (phase === "zeigen" && s && (p.hinweis || api.hilfe)) zeichen(api, s, 400, 486, 30);
          for (var j = 0; j < n; j++) api.form("kreis", 400 - (n - 1) * 14 + j * 28, 548, 9, j < k || (j === k && phase !== "zeigen") ? "#3A1D12" : j === k ? "#F2B632" : "#FFF6E1", { dicke: 3 });
          api.text(phase === "luecke" ? "Jetzt du!" : "Schritt " + Math.max(1, Math.min(n, k + 1)) + " von " + n, 400, 40, { size: 26, font: "display", platte: true });
          return;
        }
        /* the child dances: a smaller Churro copies the last key, the slots fill up */
        var sw = Math.min(72, 680 / n), x0 = 400 - n * sw / 2;
        if (phase === "aufloesung") {
          /* both dances sit low on the stage, so the feedback sign at the top and the
             explanation card in the middle never cover them */
          var sw2 = Math.min(52, 468 / n), x2 = 350 - n * sw2 / 2, h2 = sw2 * 1.12;
          api.karte(x2 - 92, 452, n * sw2 + 100, h2 * 2 + 26, { fill: "rgba(255,246,225,0.82)", radius: 16, schatten: false });
          api.text("Du", x2 - 46, 458 + h2 / 2, { size: 20, font: "display" });
          reihe(api, getanzt, x2, 458, sw2, folge, n);
          api.text("Charming Churro", x2 - 46, 470 + h2 * 1.5, { size: 20, font: "display" });
          reihe(api, folge, x2, 470 + h2, sw2, null, n);
          pose(api, { src: CC + "kusshand.webp", k: 0.95 }, 700, 596, 210);
          return;
        }
        api.text("Dein Tanz", 400, 21, { size: 19, platte: true });
        reihe(api, getanzt, x0, 40, sw, null, n);
        var hop2 = api.ruhig ? 0 : Math.max(0, Math.sin(Math.min(1, (now - letzteAb) / 260) * Math.PI)) * 16;
        pose(api, letzte || STEHT, 400, 420 - hop2, 220);
        knoepfe(api, p.arten, -1);
        api.knopf(615, 330, 160, 50, "Eins zurück", { size: 18 });
      });

      api.sag(api.hilfe ? "Schau gut zu: Charming Churro tanzt dir die Schritte vor." : "Schau gut zu …");
      api.mitBildern(SCHRITTE.concat([STEHT]), function () { api.warte(api.hilfe ? 900 : 600, zeigeNaechsten); });
    },

    auswertung: function (stats) {
      var ganz = stats.versuche.filter(function (r) { return r.richtig; });
      var plaetze = 0, alle = 0;
      stats.versuche.forEach(function (r) { plaetze += r.info.richtigePlaetze; alle += r.info.laenge; });
      var laengste = ganz.reduce(function (m, r) { return Math.max(m, r.info.laenge); }, 0);
      return {
        zeilen: [ganz.length + " von " + stats.n + " Tänzen ganz richtig.", plaetze + " von " + alle + " Schritten am richtigen Platz."],
        bestes: laengste ? { wert: laengste, text: "Längster Tanz ganz richtig: " + laengste + " Schritte", hoeher: true } : null
      };
    }
  });

  /* the step buttons along the bottom (tap targets and a legend at the same time) */
  function knopfLage(n, i) { var w = 132, gap = 14, x0 = 400 - (n * w + (n - 1) * gap) / 2; return { x: x0 + i * (w + gap), y: 470, w: w, h: 118 }; }
  function knoepfe(api, n, fokus) {
    for (var i = 0; i < n; i++) {
      var s = SCHRITTE[i], l = knopfLage(n, i);
      api.karte(l.x, l.y, l.w, l.h, { fill: "#FFF6E1", radius: 16, fokus: i === fokus });
      var b = api.bild(s.src);
      if (api.bereit(b)) { var h = 70 * s.k, w = h * b.naturalWidth / b.naturalHeight; api.ctx.drawImage(b, l.x + l.w / 2 - w / 2, l.y + 6, w, h); }
      zeichen(api, s, l.x + l.w / 2, l.y + 94, 17, { schatten: false });
    }
  }
  function knopfBei(api, x, y, n) {
    for (var i = 0; i < n; i++) { var l = knopfLage(n, i); if (api.drin(x, y, l.x, l.y, l.w, l.h)) return SCHRITTE[i]; }
    return null;
  }
  function reihe(api, liste, x0, y, sw, vergleich, n) {
    for (var j = 0; j < n; j++) {
      var x = x0 + j * sw, s = liste[j], h = sw * 1.12;
      if (s) {
        var gut = vergleich ? vergleich[j] === s : null;
        api.karte(x + 3, y, sw - 6, h, { fill: gut === null ? "#FFFFFF" : gut ? "#DFF2C8" : "#FFF0C2", radius: 12 });
        var b = api.bild(s.src);
        if (api.bereit(b)) { var hh = (h - 34) * s.k, ww = hh * b.naturalWidth / b.naturalHeight; if (ww > sw - 12) { ww = sw - 12; hh = ww * b.naturalHeight / b.naturalWidth; } api.ctx.drawImage(b, x + sw / 2 - ww / 2, y + 4, ww, hh); }
        zeichen(api, s, x + sw / 2, y + h - 16, 12, { schatten: false });
        if (gut !== null) api.form(gut ? "stern" : "kreis", x + sw - 12, y + 6, 10, gut ? "#F2B632" : "#FBE6AE", { dicke: 3 });
      } else {
        api.karte(x + 3, y, sw - 6, h, { fill: "rgba(255,246,225,0.75)", schatten: false, radius: 12 });
        api.text(String(j + 1), x + sw / 2, y + h / 2, { size: 22, farbe: "#B79A86", font: "display" });
      }
    }
  }
})();
