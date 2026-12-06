/* =====================================================================
   Knobelfabrik · Raum 2 (Choc Noir) · Spiel 9: «Der falsche Fingerabdruck»
   Fingerabdrücke werden hier gezeichnet (Linien + gut sichtbare
   Merkzeichen). Zwei Aufgaben:
     «passt»   Welcher Abdruck ist der vom Tatort? (genau einer ist gleich)
     «anders»  Welcher Abdruck passt NICHT zu den anderen?
   Unterschiede sind immer sichtbar und eindeutig: eine andere Linienart,
   ein Merkzeichen mehr oder weniger, ein Merkzeichen an einem anderen
   Ort oder mit anderer Form. Bei «drehen» darf der richtige Abdruck
   gedreht sein; ein Abdruck, der nur gedreht ist, zählt nie als anders.
   Oben auf der Leiter (aus «Kunst auf dem Kopf» übernommen): gespiegelte
   Abdrücke (wie von der anderen Hand). Gedreht ist gleich, gespiegelt
   nicht. Die Linien sind links-rechts gleich, nur die Merkzeichen
   wechseln die Seite; der Tatort-Abdruck wird dann so gewählt, dass sein
   Spiegelbild durch Drehen nie herauskommt (chiral, geprüft in «chiral»).
   Schwierigkeit (eine Änderung pro Stufe): Anzahl Abdrücke, Art des
   Unterschieds, Aufgabe «anders», Drehung (90° → 180° → 45° → 30°),
   Anzahl Merkzeichen, gespiegelte Abdrücke (einer → nur noch gespiegelte).
   ===================================================================== */
(function () {
  "use strict";
  var BC = window.Knobelfabrik;
  var TYPEN = ["wirbel", "schleife", "bogen"];
  var TYPNAME = { wirbel: "eines Wirbels", schleife: "einer Schleife", bogen: "der Bögen" };
  var ARTEN = ["punkt", "dreieck", "stern", "quadrat"];
  var ARTNAME = { punkt: "Punkt", dreieck: "Dreieck", stern: "Stern", quadrat: "Viereck" };
  var MASK = { punkt: true, stern: true };   // der Punkt, der Stern (accusative: den, einen, keinen)
  var ORTE = [   // eight places for marks, well apart: four diagonal (outer), four on the axes (inner)
    { a: 0.5, d: 0.68 }, { a: 1.5, d: 0.68 }, { a: 2.5, d: 0.68 }, { a: 3.5, d: 0.68 },
    { a: 0, d: 0.36 }, { a: 1, d: 0.36 }, { a: 2, d: 0.36 }, { a: 3, d: 0.36 }
  ];
  /* mirrored left-right: the angle a (in quarter turns, 0 = right, 1 = down) becomes 2 − a */
  var SPIEGEL = ORTE.map(function (o) {
    var a = (((2 - o.a) % 4) + 4) % 4;
    for (var k = 0; k < ORTE.length; k++) if (ORTE[k].a === a && ORTE[k].d === o.d) return k;
    return -1;
  });
  var hinweisGezeigt = 0;    // the «mirrored is not the same» hint: in the first tasks with mirrored prints

  var ORTNAME = function (o, grad) {
    var a = (((o.a + (grad || 0) / 90) % 4) + 4) % 4, x = Math.cos(a * Math.PI / 2), y = Math.sin(a * Math.PI / 2);
    var v = y < -0.35 ? "oben" : y > 0.35 ? "unten" : "", h = x > 0.35 ? "rechts" : x < -0.35 ? "links" : "";
    return (v + (v && h ? " " : "") + h) || "in der Mitte";
  };
  var BUERO = "images/spiel/cn/ort-buero.webp";

  function kopie(fp) { return { typ: fp.typ, n: fp.n, m: fp.m.map(function (x) { return { ort: x.ort, art: x.art }; }) }; }
  /* the same print seen in a mirror: the lines are the same left and right, the marks change sides */
  function spiegelbild(fp) { var c = kopie(fp); c.m.forEach(function (x) { x.ort = SPIEGEL[x.ort]; }); return c; }
  /* same print, maybe turned by quarter turns? (marks compared by place index → angle) */
  function schluessel(fp, dreh) {
    return fp.typ + "|" + fp.m.map(function (x) { var o = ORTE[x.ort]; return x.art + "@" + (((o.a + dreh) % 4) + 4) % 4 + ":" + o.d; }).sort().join(",");
  }
  /* two prints are the same thing if lines and marks match; a whirl looks the same when turned
     upside down (half a turn), loops and arches do not, and any other turn changes the oval.
     The cards are only turned for showing, so this is «the same up to turning». */
  function gleich(a, b) {
    if (a.typ !== b.typ) return false;
    if (schluessel(a, 0) === schluessel(b, 0)) return true;
    return a.typ === "wirbel" && schluessel(a, 2) === schluessel(b, 0);
  }
  /* its mirror image is never the same print, however it is turned; stricter than «gleich»: the
     marks alone must not match after any quarter turn either (so a child who only looks at the
     marks and not at the oval or the lines is never fooled) */
  function chiral(fp) {
    var s = spiegelbild(fp), k0 = schluessel(fp, 0);
    for (var d = 0; d < 4; d++) if (schluessel(s, d).split("|")[1] === k0.split("|")[1]) return false;
    return !gleich(s, fp);
  }

  BC.spiel({
    id: "fingerabdruck",
    fokus: "Kleine Unterschiede genau vergleichen",
    intro: ["«Fingerabdrücke lügen nie. Leute schon. Manchmal.»",
            "«Vergleich die Linien und die kleinen Zeichen. Nur ein Abdruck passt. Lass dir Zeit, ich trinke so lange Kakao.»"],
    anleitung: ["Vergleiche: Linien und Zeichen.", "Wähle den passenden Abdruck: Pfeiltasten und Leertaste, oder tippen."],
    stufen: BC.leiter({ optionen: 3, unterschied: 0, modus: 0, drehen: 0, merk: 2, spiegel: 0 }, [
      { optionen: 4 }, { unterschied: 1 }, { modus: 1 }, { optionen: 5 }, { drehen: 1 }, { unterschied: 2 },
      { merk: 3 }, { optionen: 6 }, { drehen: 2 }, { merk: 4 },
      { spiegel: 1 }, { drehen: 3 }, { spiegel: 2 }, { drehen: 4 }
    ]),
    runde: { versuche: 8 },
    ueben: { versuche: 2 },
    tasten: { pfeile: "alle", leer: "Der ist es!" },

    versuch: function (api, p, fertig) {
      var modus = p.modus && api.rnd() < 0.5 ? "anders" : "passt";
      if (api.hilfe) modus = "passt";
      var spiegel = p.spiegel || 0;
      /* the print from the crime scene (with mirrored prints: one whose mirror image is really different) */
      function neuerAbdruck() {
        var fp = { typ: api.wahl(TYPEN), n: api.zahl(6, 8), m: [] };
        var orte = api.mischen(ORTE.map(function (o, i) { return i; }));
        for (var i = 0; i < p.merk; i++) fp.m.push({ ort: orte[i], art: api.wahl(ARTEN) });
        return fp;
      }
      var ziel = neuerAbdruck();
      for (var nochmal = 0; spiegel && !chiral(ziel) && nochmal < 300; nochmal++) ziel = neuerAbdruck();
      if (spiegel && !chiral(ziel)) {        // never seen in tests; a fixed lopsided layout to be safe
        ziel.m = [{ ort: 0, art: "stern" }, { ort: 4, art: "punkt" }, { ort: 7, art: "dreieck" }, { ort: 2, art: "quadrat" }].slice(0, p.merk);
      }
      var mitDreh = p.drehen > 0;
      /* the angles a card may be turned by: 90° steps, then 45°, then 30° */
      var winkel = p.drehen === 1 ? [0, 90, 270] : p.drehen === 2 ? [0, 90, 180, 270] : [0];
      if (p.drehen >= 3) { var schritt = p.drehen === 3 ? 45 : 30; winkel = []; for (var g = 0; g < 360; g += schritt) winkel.push(g); }

      /* a mirrored print and the mark that shows it best: one that really changes sides
         (no mark of the same kind waits on the other side), if possible the only one of its kind */
      var spiegelWas = null;
      if (spiegel) {
        var kandidaten = ziel.m.filter(function (x) {
          return SPIEGEL[x.ort] !== x.ort && !ziel.m.some(function (y) { return y.ort === SPIEGEL[x.ort] && y.art === x.art; });
        });
        var einzig = kandidaten.filter(function (x) { return ziel.m.filter(function (y) { return y.art === x.art; }).length === 1; });
        var gewaehltM = api.wahl(einzig.length ? einzig : kandidaten);
        spiegelWas = { art: "spiegel", ort: SPIEGEL[gewaehltM.ort], von: gewaehltM.ort, zeichen: gewaehltM.art };
      }
      function gespiegelt() { var c = spiegelbild(ziel); c.was = spiegelWas; return c; }

      /* a different print: one visible change (never a plain mirror image, that one has its own kind) */
      function anders() {
        for (var tries = 0; tries < 60; tries++) {
          var c = kopie(ziel), art = p.unterschied === 0 ? "typ" : p.unterschied === 1 ? api.wahl(["weg", "dazu"]) : api.wahl(["ort", "form", "weg", "dazu"]);
          var was = {};
          if (art === "typ") { c.typ = api.wahl(TYPEN.filter(function (t) { return t !== ziel.typ; })); was = { art: "typ" }; }
          else if (art === "weg" && c.m.length > 1) { var j = api.zahl(0, c.m.length - 1); was = { art: "weg", ort: c.m[j].ort, zeichen: c.m[j].art }; c.m.splice(j, 1); }
          else if (art === "dazu" || art === "weg") {
            var frei = ORTE.map(function (o, k) { return k; }).filter(function (k) { return !c.m.some(function (x) { return x.ort === k; }); });
            var o = api.wahl(frei), z = api.wahl(ARTEN); c.m.push({ ort: o, art: z }); was = { art: "dazu", ort: o, zeichen: z };
          } else if (art === "ort") {
            var j2 = api.zahl(0, c.m.length - 1), frei2 = ORTE.map(function (o, k) { return k; }).filter(function (k) { return !c.m.some(function (x) { return x.ort === k; }); });
            var alt = c.m[j2].ort; c.m[j2].ort = api.wahl(frei2); was = { art: "ort", ort: c.m[j2].ort, von: alt, zeichen: c.m[j2].art };
          } else {
            var j3 = api.zahl(0, c.m.length - 1), alt2 = c.m[j3].art; c.m[j3].art = api.wahl(ARTEN.filter(function (a) { return a !== alt2; })); was = { art: "form", ort: c.m[j3].ort, zeichen: c.m[j3].art, vorher: alt2 };
          }
          c.was = was;
          if (gleich(c, ziel) || karten.some(function (k) { return gleich(c, k.fp); })) continue;
          if (spiegel && gleich(c, spiegelbild(ziel))) continue;
          return c;
        }
        return null;
      }
      var karten = [];
      var richtigIdx;
      if (modus === "passt") {
        /* mirrored ones first (one or two; at the top all of them), then the other differences */
        var nSp = spiegel === 2 ? p.optionen - 1 : spiegel === 1 ? Math.min(p.optionen - 2, api.zahl(1, 2)) : 0;
        for (var s = 0; s < nSp; s++) karten.push({ fp: gespiegelt(), spiegel: true });
        while (karten.length < p.optionen - 1) { var c = anders(); if (!c) break; karten.push({ fp: c }); }
        karten.push({ fp: kopie(ziel), richtig: true });
      } else {
        /* all the same as the shown one (maybe turned), one is different (with mirrored prints: often mirrored) */
        for (var k2 = 0; k2 < p.optionen - 1; k2++) karten.push({ fp: kopie(ziel) });
        if (spiegel === 2 || (spiegel === 1 && api.rnd() < 0.5)) karten.push({ fp: gespiegelt(), spiegel: true, richtig: true });
        else { var c2 = anders(); karten.push({ fp: c2 || kopie(ziel), richtig: true }); }
      }
      /* turning: mirrored copies get different angles, so no two of them look alike at a glance */
      var spW = api.mischen(winkel), spI = 0;
      karten.forEach(function (k) { k.grad = k.spiegel ? spW[spI++ % spW.length] : api.wahl(winkel); });
      karten = api.mischen(karten);
      karten.forEach(function (k, j) { if (k.richtig) richtigIdx = j; });
      var mitSpiegel = karten.some(function (k) { return k.spiegel; });
      var hinweis = mitSpiegel && (api.hilfe || hinweisGezeigt < 3);
      if (mitSpiegel) hinweisGezeigt++;

      var phase = "wahl", gewaehlt = -1;
      var n = karten.length, spalten = n <= 3 ? n : n === 4 ? 4 : 3, zeilen = Math.ceil(n / spalten);
      var r = api.raster(n, spalten);
      var refX = 140, refY = 190, refR = 96;
      var gx = modus === "passt" ? 280 : 60, gw = modus === "passt" ? 500 : 720, gy = modus === "passt" ? 66 : 130, gh = modus === "passt" ? 424 : 360;
      if (modus === "passt" && n <= 3) { gy = 130; gh = 300; }
      var erklText = "", erklSpiegel = false;
      var cw = gw / spalten, chh = gh / zeilen;
      function feld(j) { return { x: gx + (j % spalten) * cw, y: gy + Math.floor(j / spalten) * chh, w: cw, h: chh }; }

      function waehle(j) {
        if (phase !== "wahl") return;
        gewaehlt = j; phase = "aufloesung";
        var ok = j === richtigIdx;
        var w = ok ? null : karten[j];
        var erkl = "";
        if (!ok) {
          var sp = modus === "passt" ? w.spiegel : karten[richtigIdx].spiegel;
          erklSpiegel = !!sp;
          if (sp) {
            var z = spiegelWas.zeichen, eingekreist = (MASK[z] ? "Der eingekreiste " : "Das eingekreiste ") + ARTNAME[z];
            if (modus === "passt") erkl = "Dieser Abdruck ist gespiegelt: " + eingekreist + " ist auf der anderen Seite. Gedreht ist gleich, gespiegelt nicht. Der passende hat den goldenen Stern.";
            else erkl = "Der Abdruck mit dem goldenen Stern ist gespiegelt: " + eingekreist + " ist bei ihm auf der anderen Seite. Gedreht ist gleich, gespiegelt nicht.";
          } else {
            if (modus === "passt") erkl = "Dieser Abdruck hat " + beschreibe(w.fp.was, w.grad) + ". Der passende ist mit dem goldenen Stern markiert.";
            else erkl = "Der Abdruck mit dem goldenen Stern ist der andere: Er hat " + beschreibe(karten[richtigIdx].fp.was, karten[richtigIdx].grad) + ".";
            if (mitDreh) erkl += " Gedrehte Abdrücke sind trotzdem gleich.";
          }
        }
        var info = { modus: modus, n: n, spiegel: mitSpiegel };
        if (ok) { fertig({ richtig: true, info: info, pause: 1500 }); return; }
        /* a wrong answer: the solution stays visible with a short explanation; space goes on */
        erklText = erkl; erklAb = api.jetzt(); erklInfo = info; api.ton("sanft");
        if (api.auto) api.warte(700, weiter);
      }
      var erklAb = 0, erklInfo = null;
      function weiter() {
        if (!erklText || api.jetzt() - erklAb < 600) return;     // a short moment first: no skipping by a double tap
        erklText = ""; fertig({ richtig: false, info: erklInfo, pause: 300, stumm: true, loesungGezeigt: true });
      }
      function beschreibe(w, grad) {
        if (!w) return "einen kleinen Unterschied";
        if (w.art === "typ") return "andere Linien (statt " + TYPNAME[ziel.typ] + ")";
        if (w.art === "weg") return (MASK[w.zeichen] ? "keinen " : "kein ") + ARTNAME[w.zeichen] + " " + ORTNAME(ORTE[w.ort], grad);
        if (w.art === "dazu") return (MASK[w.zeichen] ? "einen " : "ein ") + ARTNAME[w.zeichen] + " zu viel (" + ORTNAME(ORTE[w.ort], grad) + ")";
        if (w.art === "ort") return (MASK[w.zeichen] ? "den " : "das ") + ARTNAME[w.zeichen] + " an einem anderen Ort";
        return (MASK[w.zeichen] ? "einen " : "ein ") + ARTNAME[w.zeichen] + " statt eines " + ARTNAME[w.vorher] + "s";
      }

      api.taste(function (key, e) {
        if (erklText) { if (key === " " && !e.repeat) weiter(); return; }
        if (phase !== "wahl") return;
        if (key === " ") { if (!e.repeat) waehle(r.i); return; }
        r.bewege(key);
      });
      api.tipp(function (x, y) { if (erklText) { weiter(); return; } for (var j = 0; j < n; j++) { var f = feld(j); if (api.drin(x, y, f.x, f.y, f.w, f.h)) { r.i = j; waehle(j); return; } } });
      if (api.auto) api.warte(900, function () { var j = api.trifft() ? richtigIdx : (richtigIdx + 1) % n; r.i = j; waehle(j); });

      api.zeichne(function (ctx) {
        api.hintergrund(BUERO, 0.55);
        if (modus === "passt") {
          /* the painted evidence card (clip on top), the print inside its window */
          var refPy, refPr;
          if (api.bereit(api.bild("images/knobel/dinge/beweis-rahmen.webp"))) {
            api.rund(refX - 104, refY - 92, 208, 208, 12); ctx.fillStyle = "#FFFFFF"; ctx.fill();
            api.bildMalen("images/knobel/dinge/beweis-rahmen.webp", refX - 128, refY - 170, 256, 318);
            api.text("Vom Tatort", refX, refY + 128, { size: 20, font: "display" });
            refPy = refY + 10; refPr = refR * 0.92;
          } else {
            api.karte(refX - 120, refY - 140, 240, 300, { fill: "#FFFFFF" });
            api.text("Vom Tatort", refX, refY - 116, { size: 22, font: "display" });
            refPy = refY + 18; refPr = refR;
          }
          abdruck(api, ziel, refX, refPy, refPr, 0);
          /* a mirrored print was picked: the same mark ringed on the crime-scene print, to compare */
          if (erklText && erklSpiegel) lupe(api, { art: "spiegel", ort: spiegelWas.von }, refX, refPy, refPr, 0);
          api.figur("choc-noir", 120, 590, 160, { src: "images/spiel/dv/cn-lupe.webp" });
          api.text("Welcher passt?", gx + gw / 2, 40, { size: 24, font: "display", platte: true });
        } else {
          api.text("Welcher passt NICHT zu den anderen?", 400, 60, { size: 26, font: "display", platte: true });
          api.text("Alle sind gleich, bis auf einen.", 400, 100, { size: 18 });
        }
        for (var j = 0; j < n; j++) {
          var f = feld(j), k = karten[j], rr = Math.min(f.w, f.h) * 0.36;
          var fill = "#FFFFFF";
          if (phase === "aufloesung") fill = j === richtigIdx ? "#DFF2C8" : j === gewaehlt ? "#FFF0C2" : "#FFFFFF";
          api.karte(f.x + 8, f.y + 8, f.w - 16, f.h - 16, { fill: fill, fokus: phase === "wahl" && r.i === j, radius: 16 });
          abdruck(api, k.fp, f.x + f.w / 2, f.y + f.h / 2, rr, k.grad);
          if (phase === "aufloesung" && j === richtigIdx) api.form("stern", f.x + f.w - 26, f.y + 26, 16, "#F2B632", { dicke: 3 });
          if (phase === "aufloesung" && j === gewaehlt && j !== richtigIdx) api.form("kreis", f.x + f.w - 26, f.y + 26, 14, "#FBE6AE", { dicke: 3 });
          /* show where the difference is */
          var diff = phase === "aufloesung" ? (modus === "passt" ? (j === gewaehlt && j !== richtigIdx ? k.fp.was : null) : (j === richtigIdx ? k.fp.was : null)) : null;
          /* «anders» with a mirrored print: the same mark also ringed on the card that was picked */
          if (!diff && erklText && erklSpiegel && modus === "anders" && j === gewaehlt) diff = { art: "spiegel", ort: spiegelWas.von };
          if (diff) lupe(api, diff, f.x + f.w / 2, f.y + f.h / 2, rr, k.grad);
        }
        if (erklText) erklaerBand(api, erklText, modus === "passt" ? 250 : 20);
        else if (hinweis && phase === "wahl") api.text("Achtung: Gespiegelt ist nicht gleich!", modus === "passt" ? 530 : 400, 540, { size: 19, platte: true });
      });
      var frage = modus === "passt" ? (api.hilfe ? "Vergleiche den Abdruck vom Tatort mit den anderen. Schau auf die Linien und die kleinen Zeichen." : "Welcher Abdruck ist der vom Tatort?") : "Welcher Abdruck ist anders als die anderen?";
      api.sag(frage + (mitSpiegel ? " Gedreht ist gleich, gespiegelt nicht." : ""));
    },

    auswertung: function (stats) {
      var maxN = 0, sp = 0, spGut = 0;
      stats.versuche.forEach(function (r) {
        if (r.richtig) maxN = Math.max(maxN, r.info.n);
        if (r.info && r.info.spiegel) { sp++; if (r.richtig) spGut++; }
      });
      var zeilen = [stats.richtig + " von " + stats.n + " Abdrücken richtig verglichen."];
      if (sp) zeilen.push("Mit gespiegelten Abdrücken: " + spGut + " von " + sp + " richtig.");
      return {
        zeilen: zeilen,
        bestes: maxN ? { wert: maxN, text: "Richtig aus " + maxN + " Abdrücken gewählt", hoeher: true } : null
      };
    }
  });
  if (BC.spiele.fingerabdruck) BC.spiele.fingerabdruck.test = { ORTE: ORTE, SPIEGEL: SPIEGEL, spiegelbild: spiegelbild, gleich: gleich, chiral: chiral };   // for checks

  /* the explanation under the prints (they stay visible) */
  function erklaerBand(api, t, x0) {
    var w = 780 - x0;
    api.karte(x0, 500, w, 92, { fill: "#FFF6E1", radius: 18 });
    api.text(t, x0 + w / 2, 532, { size: 17, max: w - 40 });
    api.text("Weiter: Leertaste oder tippen", x0 + w / 2, 576, { size: 14, farbe: "#7A5A48" });
  }

  /* ---------- drawing a fingerprint (turned by grad degrees; the marks stay upright) ---------- */
  function abdruck(api, fp, x, y, r, grad) {
    var ctx = api.ctx, rx = r * 0.78, ry = r, w = (grad || 0) * Math.PI / 180;
    ctx.save(); ctx.translate(x, y); ctx.rotate(w);
    ctx.save(); ctx.beginPath(); ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2); ctx.fillStyle = "#FBEFD9"; ctx.fill(); ctx.clip();
    ctx.strokeStyle = "#7A4A33"; ctx.lineWidth = Math.max(2, r * 0.035); ctx.lineCap = "round";
    var n = fp.n, i, t;
    if (fp.typ === "wirbel") {
      for (i = 1; i <= n + 3; i++) { var k = i / (n + 1); ctx.beginPath(); ctx.ellipse(0, r * 0.05, rx * k * 1.05, ry * k * 0.95, 0, 0, Math.PI * 2); ctx.stroke(); }
    } else if (fp.typ === "schleife") {
      for (i = 1; i <= n + 3; i++) {
        var rr = (i / (n + 1)) * rx * 0.95;
        ctx.beginPath(); ctx.moveTo(-rr, ry * 1.1); ctx.lineTo(-rr, -r * 0.05); ctx.arc(0, -r * 0.05, rr, Math.PI, 0); ctx.lineTo(rr, ry * 1.1); ctx.stroke();
      }
    } else {
      for (i = -3; i <= n + 3; i++) {
        var base = -ry + (i + 1) * (2 * ry / (n + 2)), h = r * 0.35 * Math.max(0, 1 - Math.abs(base) / ry);
        ctx.beginPath();
        for (t = 0; t <= 40; t++) { var xx = -rx * 1.1 + t / 40 * rx * 2.2, yy = base - h * Math.sin(Math.PI * t / 40); if (t) ctx.lineTo(xx, yy); else ctx.moveTo(xx, yy); }
        ctx.stroke();
      }
    }
    ctx.restore();
    ctx.lineWidth = 3; ctx.strokeStyle = "#3A1D12"; ctx.beginPath(); ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2); ctx.stroke();
    /* the marks: white halo, dark shape */
    fp.m.forEach(function (m) {
      var o = ORTE[m.ort], a = o.a * Math.PI / 2, px = Math.cos(a) * rx * o.d, py = Math.sin(a) * ry * o.d, s = Math.max(7, r * 0.11);
      ctx.save(); ctx.translate(px, py); ctx.rotate(-w);
      ctx.fillStyle = "#FFFFFF"; ctx.beginPath(); ctx.arc(0, 0, s * 1.25, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      ctx.save(); ctx.translate(px, py); ctx.rotate(-w);
      var form = m.art === "punkt" ? "kreis" : m.art;
      api.form(form, 0, 0, s, "#3A1D12", { dicke: 1.5, rand: "#3A1D12" });
      ctx.restore();
    });
    ctx.restore();
  }
  /* a dashed ring around the place where a print differs */
  function lupe(api, was, x, y, r, grad) {
    var ctx = api.ctx;
    ctx.save(); ctx.translate(x, y); ctx.rotate((grad || 0) * Math.PI / 180);
    ctx.lineWidth = 4; ctx.strokeStyle = "#C5604F"; ctx.setLineDash([8, 6]);
    if (was.art === "typ") { ctx.beginPath(); ctx.ellipse(0, 0, r * 0.78 + 8, r + 8, 0, 0, Math.PI * 2); ctx.stroke(); }
    else {
      var o = ORTE[was.ort === undefined ? 0 : was.ort], a = o.a * Math.PI / 2, px = Math.cos(a) * r * 0.78 * o.d, py = Math.sin(a) * r * o.d;
      ctx.beginPath(); ctx.arc(px, py, Math.max(16, r * 0.26), 0, Math.PI * 2); ctx.stroke();
    }
    ctx.restore();
  }
})();
