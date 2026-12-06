/* =====================================================================
   Knobelfabrik · Raum 2 (Choc Noir) · Spiel 12.1: «Kommt mir bekannt vor!»
   Beweisstücke kommen eins nach dem andern auf Choc Noirs Tisch. Ist
   das neue gleich wie das letzte («vor 1»), oder auf höheren Stufen wie
   das vor zwei oder vor drei? Dann Leertaste «Kenn ich!». Sonst nichts
   drücken: Es geht von selbst weiter. (Inspiriert vom «n-back», kein Test.)
   Links liegen die alten Beweisstücke verdeckt auf einem Förderband: Bei
   jedem neuen Beweisstück rutschen alle Karten einen Platz nach links (die
   eben gezeigte dreht sich dabei um), das neue kommt von rechts. Die Karte
   «vor N» ist markiert, so sieht man, womit man vergleicht, ohne das
   Bild zu sehen. Nach einem Fehler wird diese Karte kurz aufgedeckt.
   Eine Aufgabe = eine Spur von 12–16 Beweisstücken (etwa 30 % gleiche).
   Danach: Treffer, verpasste und «falscher Alarm»; bei Fehlern liegt die
   ganze Spur offen da (★ = gleich, Bogen zum Partner) bis «Weiter».
   «Üben ohne Zeitdruck» (und die Anleitung): Jedes Beweisstück wartet.
   Leertaste = «Kenn ich!», Pfeil nach unten = «Neu».
   Bilder: Koffer, Tresor, Akte, Paket, Geld, Tasse, Schatzkarte, Schere
   (gemalte Bilder); Schlüssel, Lupe, Fussspur, Fingerabdruck sind hier
   gezeichnet (davon gibt es keine Bilder).
   Schwierigkeit (eine Änderung pro Stufe; der Wechsel auf «vor 2» und
   «vor 3» macht gleichzeitig wieder langsam): Anzahl Arten, Zeigezeit,
   Pause, Länge, «vor 2», Köder (gleich wie vor 1 statt vor 2), «vor 3».
   ===================================================================== */
(function () {
  "use strict";
  var BC = window.Knobelfabrik;
  var KD = "images/knobel/dinge/";
  var DINGE = [
    { id: "schluessel", name: "Schlüssel" },
    { id: "lupe", name: "Lupe" },
    { id: "fuss", name: "Fussspur" },
    { id: "finger", name: "Fingerabdruck" },
    { id: "koffer", name: "Koffer", src: KD + "koffer.webp" },
    { id: "tresor", name: "Tresor", src: KD + "tresor.webp" },
    { id: "akte", name: "Akte", src: KD + "ordner-zu.webp" },
    { id: "paket", name: "Paket", src: KD + "paket.webp" },
    { id: "geld", name: "Geld", src: KD + "geld.webp" },
    { id: "tasse", name: "Tasse", src: KD + "tasse.webp" },
    { id: "karte", name: "Schatzkarte", src: KD + "karte-schatz.webp" },
    { id: "schere", name: "Schere", src: "images/spiel/dv/schere.webp" }
  ];
  var BUERO = "images/spiel/cn/ort-buero.webp", LUPE = "images/spiel/dv/cn-lupe.webp", NOTIZ = "images/spiel/dv/cn-notiz.webp";
  var BILDER = DINGE.filter(function (d) { return d.src; }).map(function (d) { return d.src; }).concat([BUERO, LUPE, NOTIZ]);
  var CHOC = "#3A1D12", PAPER = "#FFF6E1";
  var ZAHLWORT = ["", "eins", "zwei", "drei"];
  function regel(n) { return n === 1 ? "Gleich wie das letzte?" : "Gleich wie vor " + ZAHLWORT[n] + "?"; }

  /* ---------- the sequence (pure: rnd = a function 0..1) ----------
     total = n + laenge items; the first n can not be compared yet. About 30 % of the others
     are «gleich» (= the item n back). koeder: non-target items equal to an item 1..n+1 back
     (not n back). Without koeder there are none at all, and a «gleich» item is never also
     equal to the one right before it (for n ≥ 2). */
  function nah(seq, i, n) {               // the positions that would make a lure: 1..n+1 back, not n back
    var p = [];
    for (var k = 1; k <= n + 1; k++) if (k !== n && i - k >= 0) p.push(i - k);
    return p;
  }
  function ziehe(rnd, liste) { return liste[Math.floor(rnd() * liste.length)]; }
  function folge(rnd, n, laenge, arten, koeder) {
    var total = n + laenge, nZiel = Math.round(laenge * 0.3);
    for (var versuch = 0; versuch < 800; versuch++) {
      var plaetze = [], i;
      for (i = n; i < total; i++) plaetze.push(i);
      for (i = plaetze.length - 1; i > 0; i--) { var j = Math.floor(rnd() * (i + 1)), t = plaetze[i]; plaetze[i] = plaetze[j]; plaetze[j] = t; }
      var ziel = [], koed = [];
      for (i = 0; i < total; i++) { ziel.push(false); koed.push(false); }
      plaetze.slice(0, nZiel).forEach(function (x) { ziel[x] = true; });
      plaetze.slice(nZiel).filter(function (x) { return x >= 2; }).slice(0, koeder).forEach(function (x) { koed[x] = true; });
      var seq = [], ok = true;
      for (i = 0; i < total && ok; i++) {
        if (ziel[i]) { seq.push(seq[i - n]); continue; }
        var verboten = nah(seq, i, n).map(function (x) { return seq[x]; });
        if (i - n >= 0) verboten.push(seq[i - n]);
        if (koed[i]) {
          var kand = nah(seq, i, n).map(function (x) { return seq[x]; }).filter(function (a) { return i - n < 0 || a !== seq[i - n]; });
          if (!kand.length) { ok = false; break; }
          seq.push(ziehe(rnd, kand)); continue;
        }
        var frei = [];
        for (var a = 0; a < arten; a++) if (verboten.indexOf(a) === -1) frei.push(a);
        if (!frei.length) { ok = false; break; }
        seq.push(ziehe(rnd, frei));
      }
      if (!ok) continue;
      if (pruefe(seq, ziel, n, koeder) === "") return { seq: seq, ziel: ziel };
    }
    return null;
  }
  /* "" when the sequence is fair: targets exactly where planned, the right number of lures,
     no more than 2 targets in a row */
  function pruefe(seq, ziel, n, koeder) {
    var lures = 0, reihe = 0;
    for (var i = 0; i < seq.length; i++) {
      var gleich = i - n >= 0 && seq[i] === seq[i - n];
      if (gleich !== ziel[i]) return "ziel " + i;
      if (i < n && ziel[i]) return "zu früh " + i;
      reihe = ziel[i] ? reihe + 1 : 0;
      if (reihe > 2) return "reihe " + i;
      var lure = nah(seq, i, n).some(function (x) { return seq[x] === seq[i]; });
      if (!gleich && lure) lures++;
      if (gleich && lure && !koeder) return "doppelt " + i;
    }
    if (lures !== koeder) return "koeder " + lures + "/" + koeder;
    return "";
  }
  var STUFEN = BC.leiter({ n: 1, arten: 4, zeigen: 2200, luecke: 900, laenge: 12, koeder: 0 }, [
    { arten: 5 }, { zeigen: 1800 }, { arten: 6 }, { luecke: 700 }, { zeigen: 1500 }, { laenge: 14 },
    { n: 2, zeigen: 2400, luecke: 1000 }, { zeigen: 2000 }, { luecke: 800 }, { koeder: 2 }, { zeigen: 1700 },
    { arten: 8 }, { laenge: 16 }, { zeigen: 1500 },
    { n: 3, zeigen: 2400, luecke: 1000 }, { zeigen: 2000 }, { koeder: 3 }, { luecke: 800 }, { zeigen: 1700 }
  ]);
  window.__bekannt = { folge: folge, pruefe: pruefe, stufen: STUFEN };

  BC.spiel({
    id: "bekannt",
    bilder: BILDER,
    fokus: "Eine Reihe im Kopf behalten und vergleichen",
    intro: ["«Ein Detektiv vergisst nichts. Fast nichts.»",
            "«Beweisstücke kommen auf meinen Tisch. Eins nach dem andern. Kommt dir eins bekannt vor? Sag's mir.»"],
    anleitung: ["Ein Beweisstück nach dem andern kommt auf den Tisch.",
                "Gleich wie das letzte (später: wie vor zwei)? Leertaste «Kenn ich!». Sonst nichts drücken."],
    stufen: STUFEN,
    runde: { aufgaben: 5 },
    ueben: { versuche: 1 },
    tasten: { pfeile: false, leer: "Kenn ich!" },

    versuch: function (api, p, fertig) {
      var ctx = api.ctx, n = p.n;
      var selbst = !!(api.ohneZeit || api.hilfe);        // every item waits for an answer
      var laenge = api.hilfe ? 6 : p.laenge;
      var kinds = api.mischen(DINGE).slice(0, p.arten);
      var f = folge(api.rnd, n, laenge, kinds.length, api.hilfe ? 0 : p.koeder) || folge(api.rnd, n, laenge, kinds.length, 0);
      var seq = f.seq.map(function (k) { return kinds[k]; }), ziel = f.ziel, total = seq.length;
      var antw = seq.map(function () { return null; });
      var i = -1, phase = "laden", ab = 0, meldung = null, aufdecken = false, fb = null, wartet = false;
      var hilfeText = "";
      /* the belt: on every new item all cards slide one place to the left (the one that was
         just shown turns face down on the way), the new one comes in from the right. The
         clock for an item starts only when it has arrived. */
      var SCHUB = api.ruhig ? 0 : 560, DECKEN = api.ruhig ? 0 : 280;
      var schubAb = -1e9, deckAb = -1e9, vorherOffen = false;

      api.tasten(selbst ? { pfeile: "ud", leer: "Kenn ich!" } : { pfeile: false, leer: "Kenn ich!" });

      function sagMeldung(text, gut, dauer) { meldung = { text: text, gut: gut, ab: api.jetzt(), dauer: dauer || 1200 }; }
      var neuN = !api.hilfe && api.stufe > 0 && STUFEN[api.stufe - 1].n !== n;   // the first Stufe with «vor 2» / «vor 3»
      function hilfeFuer(k) {
        if (neuN) return k < n ? "Neu: Du vergleichst jetzt mit «vor " + n + "». Merk dir " + ZAHLWORT[n] + " Beweisstücke!" : k === n ? "Gleich wie die gelbe Karte «vor " + n + "»? Dann Leertaste." : "";
        if (!api.hilfe) return "";
        if (k < n) return k === 0 ? "Das ist das erste Beweisstück. Schau es gut an. Weiter: Leertaste." : "Noch eins zum Merken. Weiter: Leertaste.";
        if (k === n) return "Das alte ist nach links gerutscht und liegt verdeckt da: «vor " + n + "». Ist das neue gleich? Ja: Leertaste. Nein: Pfeil nach unten.";
        if (k === n + 1) return "Wieder: gleich wie " + (n === 1 ? "das letzte" : "vor " + ZAHLWORT[n]) + "? Ja: Leertaste. Nein: Pfeil nach unten.";
        return "Jetzt ohne Hilfe. Ja: Leertaste. Nein: Pfeil nach unten.";
      }
      function weiterZu() {
        vorherOffen = phase === "zeigen" || phase === "warten" || phase === "fb";
        aufdecken = false; fb = null; wartet = false;
        i++;
        if (i >= total) { ende(); return; }
        phase = selbst ? "warten" : "zeigen"; ab = api.jetzt(); schubAb = ab;
        hilfeText = hilfeFuer(i);
        if (api.hilfe) api.sag(hilfeText);
        if (selbst) {
          if (api.auto) api.warte(500 + SCHUB, function () { if (phase === "warten") antwort(i < n ? true : (ziel[i] ? api.trifft() : !api.trifft())); });
          return;
        }
        var meinI = i;
        if (api.auto && i >= n) { var drueck = ziel[i] ? api.trifft() : !api.trifft(); if (drueck) api.warte(SCHUB + p.zeigen * 0.5, function () { if (i === meinI) kennIch(); }); }
        api.warte(SCHUB + p.zeigen, function () { if (i === meinI && phase === "zeigen") { phase = "luecke"; deckAb = api.jetzt(); } });
        api.warte(SCHUB + p.zeigen + p.luecke, function () { if (i === meinI) fensterEnde(); });
      }
      /* timed: the window of item i is over */
      function fensterEnde() {
        if (i >= n && ziel[i] && antw[i] !== true) {
          aufdecken = true; phase = "fb"; fb = "verpasst";
          sagMeldung("Das war gleich wie " + (n === 1 ? "das letzte" : "vor " + ZAHLWORT[n]) + "!", false, 1300);
          api.warte(1300, weiterZu);
          return;
        }
        weiterZu();
      }
      /* timed: «Kenn ich!» */
      function kennIch() {
        if (phase !== "zeigen" && phase !== "luecke") return;
        if (antw[i] !== null) return;
        if (i < n) { sagMeldung("Noch nichts zum Vergleichen. Merk es dir!", true, 1100); return; }
        antw[i] = true;
        if (ziel[i]) { fb = "treffer"; api.ton("pop"); sagMeldung("Treffer!", true, 900); }
        else { fb = "falsch"; aufdecken = true; api.ton("sanft"); sagMeldung("Nicht gleich. Schau: vor " + n + " war das.", false, 1300); }
      }
      /* self-paced: an answer (gleich = «Kenn ich!», false = «Neu») */
      function antwort(gleich) {
        if (phase !== "warten") return;
        if (i < n) { api.ton("klick"); weiterZu(); return; }
        antw[i] = gleich;
        var ok = gleich === ziel[i];
        if (ok) {
          fb = gleich ? "treffer" : "neu"; phase = "fb"; api.ton(gleich ? "pop" : "klick");
          sagMeldung(gleich ? "Richtig, das ist gleich!" : "Richtig, das ist neu.", true, 800);
          api.warte(api.hilfe && i <= n + 1 ? 1300 : 800, weiterZu);
          return;
        }
        fb = gleich ? "falsch" : "verpasst"; phase = "fb"; aufdecken = true; api.ton("sanft");
        sagMeldung(gleich ? "Nicht gleich. Schau: vor " + n + " war das." : "Doch, das war gleich wie " + (n === 1 ? "das letzte" : "vor " + ZAHLWORT[n]) + "!", false, 999999);
        api.warte(600, function () { wartet = true; api.tasten({ pfeile: false, leer: "Weiter" }); if (api.auto) api.warte(600, fbWeiter); });
      }
      function fbWeiter() {
        if (!wartet) return;
        meldung = null; api.tasten({ pfeile: "ud", leer: "Kenn ich!" });
        weiterZu();
      }

      /* the end of the trail: results, and the whole trail face up if something was wrong */
      var ergebnis = null;
      function ende() {
        phase = "ende"; meldung = null;
        var T = 0, h = 0, NT = 0, fa = 0;
        for (var k = n; k < total; k++) {
          if (ziel[k]) { T++; if (antw[k] === true) h++; }
          else { NT++; if (antw[k] === true) fa++; }
        }
        var anteil = ((T ? h / T : 1) + (NT ? (NT - fa) / NT : 1)) / 2;
        var fehler = (T - h) + fa;
        ergebnis = { T: T, h: h, NT: NT, fa: fa, fehler: fehler };
        api.sag(fehler ? "Schau dir die Spur an: ★ heisst «gleich wie vor " + n + "»." : (api.hilfe ? "Im Spiel geht es dann von selbst weiter. Drück nur, wenn es gleich ist." : "Alle gleichen erkannt!"));
        api.tasten({ pfeile: false, leer: "Weiter" });
        fertig({ richtig: fehler === 0, anteil: anteil, wert: n, info: { h: h, T: T, fa: fa, NT: NT, n: n },
                 text: fehler === 0 ? "Alles erkannt!" : anteil >= 0.85 ? "Gut aufgepasst!" : "Schau dir die Spur an.",
                 weiter: fehler > 0 ? true : undefined, pause: fehler ? 300 : 1800,
                 erklaerung: "Vergleiche nur mit der markierten Karte «vor " + n + "». Sag dir die Namen leise vor: «Lupe, Koffer, Lupe …» So merkst du sie leichter." });
      }

      /* keys and taps */
      api.taste(function (key, e) {
        if (e && e.repeat) return;
        if (phase === "fb" && wartet) { if (key === " ") fbWeiter(); return; }
        if (selbst) { if (key === " ") antwort(true); else if (key === "ArrowDown") antwort(false); return; }
        if (key === " ") kennIch();
      });
      var KN = selbst ? { neu: { x: 180, y: 486, w: 200, h: 66 }, ja: { x: 420, y: 486, w: 200, h: 66 } } : { ja: { x: 280, y: 486, w: 240, h: 66 } };
      api.tipp(function (x, y) {
        if (phase === "fb" && wartet) { fbWeiter(); return; }
        if (KN.ja && api.drin(x, y, KN.ja.x, KN.ja.y, KN.ja.w, KN.ja.h)) { if (selbst) antwort(true); else kennIch(); return; }
        if (KN.neu && api.drin(x, y, KN.neu.x, KN.neu.y, KN.neu.w, KN.neu.h)) antwort(false);
      });

      /* ---------- drawing ---------- */
      function rueckseite(x, y, w, h, o) {
        o = o || {};
        api.karte(x, y, w, h, { fill: "#6B3A26", radius: 12, fokus: o.fokus });
        ctx.save(); ctx.strokeStyle = "#C98A4B"; ctx.lineWidth = 2; api.rund(x + 7, y + 7, w - 14, h - 14, 8); ctx.stroke(); ctx.restore();
        api.text("?", x + w / 2, y + h / 2 + 2, { size: Math.min(w, h) * 0.42, font: "display", farbe: "#E9C79B" });
      }
      function dingKarte(d, x, y, w, h, o) {
        o = o || {};
        api.karte(x, y, w, h, { fill: o.fill || "#FFFFFF", radius: 14, fokus: o.fokus });
        var s = Math.min(w - 16, h - (o.name ? 40 : 16));
        malDing(d, x + w / 2, y + 8 + s / 2, s);
        if (o.name) api.text(d.name, x + w / 2, y + h - 18, { size: o.nameSize || 20, font: "display", max: w - 10 });
      }
      function malDing(d, cx, cy, s) {
        if (d.src) { api.bildMalen(d.src, cx - s / 2, cy - s / 2, s, s); return; }
        ctx.save(); ctx.translate(cx, cy); ctx.scale(s / 200, s / 200);
        ctx.lineWidth = 8; ctx.strokeStyle = CHOC; ctx.lineJoin = "round"; ctx.lineCap = "round";
        if (d.id === "schluessel") {
          ctx.rotate(-0.55);
          ctx.beginPath();                         // shaft and two teeth
          ctx.moveTo(-30, -12); ctx.lineTo(86, -12); ctx.lineTo(86, 12); ctx.lineTo(80, 12); ctx.lineTo(80, 36); ctx.lineTo(62, 36);
          ctx.lineTo(62, 12); ctx.lineTo(52, 12); ctx.lineTo(52, 28); ctx.lineTo(36, 28); ctx.lineTo(36, 12); ctx.lineTo(-30, 12); ctx.closePath();
          ctx.fillStyle = "#F2B632"; ctx.fill(); ctx.stroke();
          ctx.beginPath(); ctx.arc(-58, 0, 42, 0, Math.PI * 2); ctx.arc(-58, 0, 17, 0, Math.PI * 2, true);
          ctx.fillStyle = "#F2B632"; ctx.fill("evenodd"); ctx.stroke();
          ctx.beginPath(); ctx.arc(-58, 0, 30, -2.4, -1.2); ctx.strokeStyle = "rgba(255,255,255,0.7)"; ctx.lineWidth = 6; ctx.stroke();
        } else if (d.id === "lupe") {
          ctx.save(); ctx.translate(-14, -14); ctx.rotate(Math.PI / 4);
          ctx.beginPath(); api.rund(52, -15, 66, 30, 12); ctx.fillStyle = "#8A4F2A"; ctx.fill(); ctx.stroke();
          ctx.restore();
          ctx.beginPath(); ctx.arc(-24, -24, 62, 0, Math.PI * 2); ctx.fillStyle = "#B9C2CC"; ctx.fill(); ctx.stroke();
          ctx.beginPath(); ctx.arc(-24, -24, 46, 0, Math.PI * 2); ctx.fillStyle = "#CFEAF6"; ctx.fill(); ctx.stroke();
          ctx.beginPath(); ctx.arc(-24, -24, 32, 3.4, 4.5); ctx.strokeStyle = "#FFFFFF"; ctx.lineWidth = 9; ctx.stroke();
        } else if (d.id === "fuss") {
          [[-40, 24, -0.18], [40, -26, 0.18]].forEach(function (s) {
            ctx.save(); ctx.translate(s[0], s[1]); ctx.rotate(s[2]);
            ctx.beginPath(); ctx.ellipse(0, -26, 28, 44, 0, 0, Math.PI * 2); ctx.fillStyle = "#4E5D78"; ctx.fill(); ctx.stroke();
            ctx.beginPath(); ctx.ellipse(0, 50, 21, 22, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
            ctx.strokeStyle = "#A9B6CC"; ctx.lineWidth = 5;
            [-46, -28, -10].forEach(function (yy) { ctx.beginPath(); ctx.moveTo(-14, yy); ctx.lineTo(14, yy); ctx.stroke(); });
            ctx.beginPath(); ctx.moveTo(-10, 48); ctx.lineTo(10, 48); ctx.stroke();
            ctx.restore(); ctx.strokeStyle = CHOC; ctx.lineWidth = 8;
          });
        } else if (d.id === "finger") {
          ctx.beginPath(); ctx.ellipse(0, 0, 66, 84, 0, 0, Math.PI * 2); ctx.fillStyle = "#F6D9C6"; ctx.fill(); ctx.stroke();
          ctx.strokeStyle = "#A6402E"; ctx.lineWidth = 6;
          for (var k = 1; k <= 5; k++) {
            var g = 0.35 + k * 0.5;
            ctx.beginPath(); ctx.ellipse(0, 8, 10 * k + 2, 13 * k + 2, 0, g, g + Math.PI * 1.65); ctx.stroke();
          }
          ctx.strokeStyle = CHOC; ctx.lineWidth = 8;
        }
        ctx.restore();
      }

      var TR = { w: 86, h: 116, y: 200, gap: 14 };
      var AKT = { x: 470, y: 128, w: 232, h: 270 };
      function trailX(k) { return AKT.x - 24 - TR.w - (k - 1) * (TR.w + TR.gap); }   // k = «vor k»
      /* the box of place k on the belt: 0 = the table spot (face up: big; face down: a bit smaller) */
      function platz(k, offen) {
        if (k === 0) return offen ? AKT : { x: AKT.x + 20, y: AKT.y + 20, w: AKT.w - 40, h: AKT.h - 40 };
        return { x: trailX(k), y: TR.y, w: TR.w, h: TR.h };
      }
      function mix(a, b, t) { return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, w: a.w + (b.w - a.w) * t, h: a.h + (b.h - a.h) * t }; }
      /* a card in box b, face up or down, squeezed sideways by sx (for turning over) */
      function malKarte(d, b, offen, sx, alpha) {
        ctx.save();
        if (alpha < 1) ctx.globalAlpha *= Math.max(0, alpha);
        if (sx < 1) { var cx = b.x + b.w / 2; ctx.translate(cx, 0); ctx.scale(Math.max(0.02, sx), 1); ctx.translate(-cx, 0); }
        if (offen) dingKarte(d, b.x, b.y, b.w, b.h, { fill: "#FFFFFF", name: b.w > 150, nameSize: 22 });
        else rueckseite(b.x, b.y, b.w, b.h);
        ctx.restore();
      }
      function malen(ctx, now) {
        api.hintergrund(BUERO, 0.5);
        if (phase === "ende") { if (ergebnis && ergebnis.fehler) spurMalen(); else gutMalen(); return; }
        api.karte(150, 12, 500, 66, { fill: PAPER, radius: 30 });
        api.text(regel(n), 400, 45, { size: 32, font: "display" });
        api.karte(24, 98, 752, 324, { fill: "#B97A45", radius: 22 });
        if (i < 0) return;
        api.text("Beweisstück " + Math.min(total, i + 1) + " von " + total, 44, 116, { size: 15, align: "left", farbe: PAPER });
        /* the old ones, face down («vor 1» right next to the new one), on a belt that moves left */
        var zeigeAnz = Math.min(4, n + 2);
        var tS = SCHUB ? Math.max(0, Math.min(1, (now - schubAb) / SCHUB)) : 1, faehrt = tS < 1;
        var e = tS < 0.5 ? 2 * tS * tS : 1 - 2 * (1 - tS) * (1 - tS);
        var bandY = TR.y + TR.h + 6;
        ctx.save();
        api.rund(30, bandY, AKT.x + AKT.w - 30, 12, 6); ctx.fillStyle = "#5A311F"; ctx.fill(); ctx.clip();
        var off = ((i + e) * (TR.w + TR.gap)) % 28;
        ctx.strokeStyle = "rgba(233,199,155,0.6)"; ctx.lineWidth = 3;
        for (var bx = AKT.x + AKT.w + 28 - off; bx > 20; bx -= 28) { ctx.beginPath(); ctx.moveTo(bx, bandY + 2); ctx.lineTo(bx - 6, bandY + 10); ctx.stroke(); }
        ctx.restore();
        var k;
        for (k = 1; k <= zeigeAnz; k++) {
          var x = trailX(k), istN = k === n;
          if (i - k < 0 || faehrt) {     // an empty place (under the cards while they move)
            ctx.save(); ctx.setLineDash([10, 8]); ctx.lineWidth = 3; ctx.strokeStyle = "rgba(255,246,225," + (i - k < 0 ? 0.6 : 0.25) + ")"; api.rund(x, TR.y, TR.w, TR.h, 12); ctx.stroke(); ctx.restore();
          }
          api.text("vor " + k, x + TR.w / 2, TR.y + TR.h + 34, { size: istN ? 22 : 16, font: istN ? "display" : "body", farbe: istN ? CHOC : PAPER, platte: istN ? "#FFE14A" : false });
        }
        ctx.save(); api.rund(24, 98, 752, 324, 22); ctx.clip();
        for (k = zeigeAnz + 1; k >= 1; k--) {
          var idx = i - k;
          if (idx < 0) continue;
          if (!faehrt) {
            if (k > zeigeAnz) continue;
            if (k === n && aufdecken) dingKarte(seq[idx], trailX(k) - 10, TR.y - 14, TR.w + 20, TR.h + 28, { fill: "#FFFFFF", name: true, nameSize: 14, fokus: true });
            else rueckseite(trailX(k), TR.y, TR.w, TR.h, { fokus: k === n });
            continue;
          }
          /* sliding one place to the left; the one that was just shown turns over on the way */
          var dreht = k === 1 && vorherOffen;
          var b = mix(platz(k - 1, dreht), platz(k, false), e);
          malKarte(seq[idx], b, dreht && e < 0.5, dreht ? Math.abs(1 - 2 * e) : 1, k > zeigeAnz ? 1 - e : 1);
        }
        if (faehrt) malKarte(seq[i], mix({ x: 800, y: AKT.y, w: AKT.w, h: AKT.h }, AKT, e), true, 1, 1);
        ctx.restore();
        /* a dashed bow from «vor N» to the new one */
        var xa = trailX(n) + TR.w / 2, xb = AKT.x - 8;
        ctx.save(); ctx.setLineDash([9, 7]); ctx.lineWidth = 4; ctx.strokeStyle = "#FFE14A";
        ctx.beginPath(); ctx.moveTo(xa, TR.y - 18); ctx.quadraticCurveTo((xa + xb) / 2, 118, xb, AKT.y + 44); ctx.stroke(); ctx.restore();
        if (n > 1) api.text("gleich?", (xa + xb) / 2, 122, { size: 17, font: "display", farbe: PAPER });
        /* the new one */
        var zeigen = phase === "zeigen" || phase === "warten" || phase === "fb";
        if (faehrt) { /* still coming in (drawn above) */ }
        else if (zeigen) {
          var fill = fb === "treffer" || fb === "neu" ? "#DFF2C8" : fb ? "#FFF0C2" : "#FFFFFF";
          dingKarte(seq[i], AKT.x, AKT.y, AKT.w, AKT.h, { fill: fill, name: true, nameSize: 22 });
          if (fb === "treffer" || fb === "neu") api.form("stern", AKT.x + AKT.w - 18, AKT.y + 18, 20, "#F2B632", { dicke: 3 });
          else if (fb) api.form("kreis", AKT.x + AKT.w - 18, AKT.y + 18, 16, "#FBE6AE", { dicke: 3 });
          if (i < n) api.text("Merk es dir!", AKT.x + AKT.w / 2, AKT.y - 2, { size: 17, font: "display", platte: true });
        } else {      // timed: the card turns face down where it is, then waits for the belt
          var tD = DECKEN ? Math.max(0, Math.min(1, (now - deckAb) / DECKEN)) : 1;
          malKarte(seq[i], mix(AKT, platz(0, false), tD), tD < 0.5, tD < 1 ? Math.abs(1 - 2 * tD) : 1, 1);
        }
        /* the message line */
        var mz = meldung && now - meldung.ab < meldung.dauer ? meldung : null;
        if (mz) api.text(mz.text, 400, 450, { size: 22, font: "display", platte: mz.gut ? "#DFF2C8" : "#FFF0C2", max: 600 });
        else if (hilfeText) api.text(hilfeText, 390, 452, { size: 17, platte: true, max: 580 });
        /* buttons */
        if (phase === "fb" && wartet) {
          api.knopf(300, 486, 200, 66, "Weiter ▶", { fokus: true, size: 26, fill: "#F2B632" });
        } else if (selbst) {
          api.knopf(KN.neu.x, KN.neu.y, KN.neu.w, KN.neu.h, "▼ Neu", { size: 26 });
          api.knopf(KN.ja.x, KN.ja.y, KN.ja.w, KN.ja.h, i < n ? "Weiter ▶" : "Kenn ich!", { size: 26, fill: "#FFE14A" });
          api.text("Pfeil nach unten", KN.neu.x + KN.neu.w / 2, 572, { size: 14, farbe: CHOC, fett: false });
          api.text("Leertaste", KN.ja.x + KN.ja.w / 2, 572, { size: 14, farbe: CHOC, fett: false });
        } else {
          api.knopf(KN.ja.x, KN.ja.y, KN.ja.w, KN.ja.h, "Kenn ich!", { size: 30, fill: antw[i] === true ? "#FFFFFF" : "#FFE14A" });
          api.text("Leertaste, nur wenn es gleich ist", 400, 572, { size: 14, fett: false });
        }
        api.figur("choc-noir", 738, 598, 150, { src: LUPE });
      }
      function gutMalen() {
        api.karte(150, 60, 500, 70, { fill: "#DFF2C8", radius: 30 });
        api.text(api.hilfe ? "Gut gemacht, Detektiv!" : "Alle gleichen erkannt!", 400, 95, { size: 32, font: "display" });
        api.karte(170, 170, 460, 150, { fill: PAPER, radius: 22 });
        api.text("Treffer: " + ergebnis.h + " von " + ergebnis.T, 400, 215, { size: 26, font: "display" });
        api.text("Kein falscher Alarm.", 400, 265, { size: 22 });
        if (api.hilfe) api.text("Im Spiel geht es von selbst weiter. Drück nur, wenn es gleich ist.", 400, 370, { size: 18, platte: true, max: 600 });
        api.figur("choc-noir", 400, 596, 180, { src: api.pose("jubelt") });
      }
      /* the whole trail face up: ★ on «gleich», a bow to its partner, what the child did */
      function spurMalen() {
        api.karte(130, 10, 540, 58, { fill: PAPER, radius: 28 });
        api.text("Die ganze Spur", 400, 39, { size: 28, font: "display" });
        var proReihe = total > 10 ? Math.ceil(total / 2) : total;
        var cw = Math.min(84, 760 / proReihe), cs = cw - 8;
        function pos(k) { var r = Math.floor(k / proReihe), c = k % proReihe, anz = r === 0 ? Math.min(proReihe, total) : total - proReihe; return { x: 400 - anz * cw / 2 + c * cw + 4, y: 120 + r * 170, r: r }; }
        for (var k = 0; k < total; k++) {
          var q = pos(k), w = 0;
          var fill = "#FFFFFF", wort = "";
          if (k >= n) {
            if (ziel[k] && antw[k] === true) { fill = "#DFF2C8"; wort = "Treffer"; }
            else if (ziel[k]) { fill = "#FFF0C2"; wort = "verpasst"; }
            else if (antw[k] === true) { fill = "#FFF0C2"; wort = "nicht gleich"; }
          }
          dingKarte(seq[k], q.x, q.y, cs, cs, { fill: fill });
          if (ziel[k]) {
            api.form("stern", q.x + cs - 6, q.y + 6, 12, "#F2B632", { dicke: 3 });
            var p0 = pos(k - n);
            if (p0.r === q.r) {
              ctx.save(); ctx.lineWidth = 3; ctx.strokeStyle = CHOC; ctx.setLineDash([6, 5]);
              ctx.beginPath(); ctx.moveTo(p0.x + cs / 2, q.y - 6); ctx.quadraticCurveTo((p0.x + q.x + cs) / 2, q.y - 30 - n * 4, q.x + cs / 2, q.y - 6); ctx.stroke(); ctx.restore();
            }
          }
          if (wort) api.text(wort, q.x + cs / 2, q.y + cs + 14, { size: 12, max: cw + 10 });
          if (antw[k] === true) api.form("kreis", q.x + 8, q.y + 8, 7, "#4A86C5", { dicke: 2 });
        }
        var unten = 120 + (total > proReihe ? 2 : 1) * 170 - 10;
        api.karte(20, unten, 560, 128, { fill: PAPER, radius: 18 });
        api.text("★ = gleich wie vor " + n + "   ● = du hast «Kenn ich!» gedrückt", 34, unten + 26, { size: 15, align: "left", max: 530 });
        api.text("Treffer: " + ergebnis.h + " von " + ergebnis.T, 34, unten + 62, { size: 22, font: "display", align: "left" });
        api.text((ergebnis.T - ergebnis.h ? "Verpasst: " + (ergebnis.T - ergebnis.h) + "   " : "") + (ergebnis.fa ? "Falscher Alarm: " + ergebnis.fa : "Kein falscher Alarm"), 34, unten + 98, { size: 18, align: "left" });
      }
      api.zeichne(malen);
      api.sag(regel(n) + (selbst ? " Ja: Leertaste. Nein: Pfeil nach unten." : " Dann Leertaste «Kenn ich!»."));
      api.mitBildern(seq.filter(function (d) { return d.src; }).map(function (d) { return d.src; }).concat([BUERO, LUPE]), function () {
        if (api.hilfe) api.sag("Choc Noir legt Beweisstücke auf den Tisch.");
        api.warte(api.hilfe ? 300 : 600, weiterZu);
      });
    },

    auswertung: function (stats) {
      var H = 0, T = 0, FA = 0, maxN = 1, best = 0;
      stats.versuche.forEach(function (r) {
        var x = r.info || {}; H += x.h || 0; T += x.T || 0; FA += x.fa || 0; maxN = Math.max(maxN, x.n || 1);
        if (r.richtig) best = Math.max(best, (r.stufe || 0) + 1);
      });
      return {
        zeilen: ["Gleiche erkannt: " + H + " von " + T + ".", FA ? "Falscher Alarm: " + FA + "-mal." : "Kein falscher Alarm.",
                 "Am weitesten zurück: vor " + maxN + "."],
        bestes: best ? { wert: best, text: "Fehlerfreie Spur auf Stufe " + best, hoeher: true } : null
      };
    }
  });
})();
