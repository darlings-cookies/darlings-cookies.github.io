/* =====================================================================
   Knobelfabrik · Raum 2 (Choc Noir) · Spiel 10: «Auf frischer Tat»
   Choc Noirs Überwachungszentrale: mehrere Kamerabilder aus der Stadt.
   Freunde laufen durch die Bilder. Nur wenn Dough Vinci mit der
   Spraydose auftaucht, meldet das Kind diese Kamera (Pfeiltasten wählen
   die Kamera, Leertaste meldet; oder direkt auf das Bild tippen).
   Eine eigene Übung, nicht Teil von Choc Noirs Detektivgeschichte.
   Verpasste und falsche Meldungen werden getrennt gezählt.
   Schwierigkeit (eine Änderung pro Stufe): Anzahl Kameras, wie lange
   jemand im Bild bleibt, Anzahl Sprayer, Anzahl Spaziergänger, Dough
   Vinci auch ohne Spraydose (ähnlich, aber harmlos).
   ===================================================================== */
(function () {
  "use strict";
  var BC = window.Knobelfabrik;
  var ORTE = [
    { src: "images/spiel/cn/ort-museum.webp", name: "Museum" },
    { src: "images/spiel/dv/ort-festmauer.webp", name: "Festmauer" },
    { src: "images/spiel/cn/ort-bibliothek.webp", name: "Bibliothek" },
    { src: "images/spiel/gs/ort-cafe.webp", name: "Café" },
    { src: "images/spiel/cn/ort-werkstatt.webp", name: "Werkstatt" },
    { src: "images/spiel/dv/ort-galerie.webp", name: "Galerie" }
  ];
  var ZEICHEN = ["kreis", "dreieck", "quadrat", "stern", "raute", "herz"];   // camera labels that do not need colour
  var ZIEL = { src: "images/spiel/dv/dv-sprueht.webp", name: "Dough Vinci mit Spraydose", ziel: true };
  /* he does not always look the same: from the front, or from behind while spraying */
  var ZIELE = [ZIEL, { src: "images/knobel/figuren/dv-spray-hinten.webp", name: "Dough Vinci mit Spraydose", ziel: true }];
  var FREUNDE = [
    { src: "images/golden-standard.webp", name: "Gold Standard" },
    { src: "images/biscoff-break.webp", name: "Biscoff" },
    { src: "images/charming-churro.webp", name: "Charming Churro" },
    { src: "images/the-sweetheart.webp", name: "Sweetheart" }
  ];
  var AEHNLICH = [
    { src: "images/spiel/dv/dv-geht.webp", satz: "Dough Vinci spaziert nur. Ohne Spraydose ist alles in Ordnung." },
    { src: "images/spiel/dv/dv-steht.webp", satz: "Dough Vinci steht nur da. Keine Spraydose." },
    { src: "images/spiel/dv/dv-malt.webp", satz: "Dough Vinci malt an seiner Staffelei. Das ist erlaubt." }
  ];
  var LAYOUT = { 1: [1, 1], 2: [2, 1], 3: [3, 1], 4: [2, 2], 6: [3, 2] };

  BC.spiel({
    id: "frischetat",
    bilder: ORTE.concat(ZIELE, FREUNDE, AEHNLICH),
    fokus: "Mehrere Bilder gleichzeitig im Blick behalten",
    intro: ["«Meine Zentrale. Sechs Kameras, ein Detektiv. Und ein Künstler mit Spraydose irgendwo da draussen.»",
            "«Taucht Dough Vinci mit der Spraydose auf? Dann meldest du genau diese Kamera. Spaziergänger lassen wir in Ruhe.»"],
    anleitung: ["Behalte alle Kamerabilder im Blick.", "Sprüht Dough Vinci? Kamera wählen und Leertaste, oder direkt aufs Bild tippen."],
    stufen: BC.leiter({ kameras: 2, dauer: 3600, ziele: 3, leute: 3, aehnlich: 0 }, [
      { leute: 5 }, { kameras: 3 }, { dauer: 3000 }, { aehnlich: 1 }, { kameras: 4 }, { ziele: 4 },
      { leute: 8 }, { dauer: 2500 }, { kameras: 6 }, { leute: 11 }, { dauer: 2100 }, { ziele: 5 }
    ]),
    runde: { versuche: 3, aufgaben: 5 },          // three watches of about 25 seconds
    ueben: { versuche: 1 },
    tasten: { pfeile: "alle", leer: "Melden!" },

    versuch: function (api, p, fertig) {
      var langsam = api.ohneZeit ? 1.5 : 1;
      var kameras = api.hilfe ? 2 : p.kameras, dauer = p.dauer * langsam;
      var laenge = api.hilfe ? 16000 : api.ueben ? 18000 : 26000;
      var nZiel = api.hilfe ? 2 : p.ziele, nLeute = api.hilfe ? 2 : p.leute;
      var orte = api.mischen(ORTE).slice(0, kameras), zeichen = api.mischen(ZEICHEN).slice(0, kameras);
      /* the plan: who appears where and when (targets never at the same time) */
      var plan = [], t, i;
      var slot = (laenge - 3500) / nZiel;
      for (i = 0; i < nZiel; i++) { t = 1800 + i * slot + api.rnd() * Math.max(0, slot - dauer - 600); plan.push({ t: t, kam: api.zahl(0, kameras - 1), wer: api.hilfe ? ZIEL : api.wahl(ZIELE) }); }
      /* nobody shares a camera at the same moment: the sprayers are placed first, walkers fit around them */
      function frei(k, t0) { return plan.every(function (e) { return e.kam !== k || t0 + dauer + 500 < e.t || t0 > e.t + dauer + 500; }); }
      for (i = 0; i < nLeute; i++) {
        var pool = FREUNDE.slice(); if (p.aehnlich) pool = pool.concat(AEHNLICH, AEHNLICH);
        for (var versuch = 0; versuch < 12; versuch++) {
          var t0 = 800 + api.rnd() * (laenge - dauer - 1500), k0 = api.zahl(0, kameras - 1);
          if (frei(k0, t0)) { plan.push({ t: t0, kam: k0, wer: api.wahl(pool) }); break; }
        }
      }
      plan.forEach(function (e) { e.seite = api.rnd() < 0.5 ? -1 : 1; e.x = 0.3 + api.rnd() * 0.4; e.zustand = "warten"; });
      var stats = { treffer: 0, verpasst: 0, fehl: 0, ziele: nZiel };
      var spalten = LAYOUT[kameras][0], zeilen = LAYOUT[kameras][1];
      var r = api.raster(kameras, spalten);
      var gx = 20, gy = 70, gw = 760, gh = 500, cw = gw / spalten, ch = gh / zeilen;
      var meldung = "", meldungAb = 0, ende = false, start = api.jetzt();
      function feld(k) { return { x: gx + (k % spalten) * cw, y: gy + Math.floor(k / spalten) * ch, w: cw, h: ch }; }
      function sichtbar(e, now) { var rel = now - start; return e.zustand === "da" || (e.zustand === "warten" && rel >= e.t && rel < e.t + dauer); }

      function melde(k) {
        if (ende) return;
        var now = api.jetzt(), wer = null;
        plan.forEach(function (e) { if (e.kam === k && sichtbar(e, now) && e.zustand !== "weg") wer = wer || e; });
        if (wer && wer.wer.ziel) { wer.zustand = "erwischt"; wer.ab = now; stats.treffer++; meldung = "Erwischt! Kamera " + (k + 1) + "."; api.ton("pop"); }
        else { stats.fehl++; meldung = wer ? (wer.wer.satz || "Das war " + wer.wer.name + ". Nichts Verbotenes.") : "Da war gerade niemand mit Spraydose."; api.ton("sanft"); }
        meldungAb = now;
      }
      api.warte(laenge, function () {
        ende = true;
        plan.forEach(function (e) { if (e.wer.ziel && e.zustand !== "erwischt") stats.verpasst++; });
        var anteil = Math.max(0, stats.treffer / nZiel - Math.min(0.5, stats.fehl * 0.15));
        fertig({
          richtig: stats.treffer === nZiel && stats.fehl === 0, anteil: anteil, info: stats,
          text: stats.treffer + " von " + nZiel + " erwischt!",
          loesung: false,            // a watching game: nothing left to look at when the time is up
          erklaerung: anteil >= 0.65 ? "" : (stats.fehl > stats.verpasst
            ? "Du hast oft gemeldet, obwohl niemand sprühte. Tipp: Erst schauen, ob er wirklich die Spraydose hat."
            : "Dough Vinci ist ein paar Mal entwischt. Tipp: Lass die Augen über alle Bilder wandern, wie ein Detektiv.")
        });
      });
      if (api.auto) {
        plan.forEach(function (e) {
          api.warte(e.t + Math.min(600, dauer * 0.4), function () {
            if (ende) return;
            if (e.wer.ziel ? api.trifft() : !api.trifft()) { r.i = e.kam; melde(e.kam); }
          });
        });
      }

      api.taste(function (key, e) {
        if (ende) return;
        if (key === " ") { if (!e.repeat) melde(r.i); return; }
        r.bewege(key);
      });
      api.tipp(function (x, y) { for (var k = 0; k < kameras; k++) { var f = feld(k); if (api.drin(x, y, f.x, f.y, f.w, f.h)) { r.i = k; melde(k); return; } } });

      api.zeichne(function (ctx, now) {
        ctx.fillStyle = "#1B1420"; ctx.fillRect(0, 0, api.W, api.H);
        var rest = Math.max(0, laenge - (now - start));
        api.bildMalen("images/knobel/dinge/monitor.webp", 14, 2, 56, 60);
        api.text("Überwachung · noch " + Math.ceil(rest / 1000) + " s", 230, 36, { size: 20, farbe: "#FFF6E1" });
        api.bildMalen(ZIEL.src, 530, 6, 56, 56);
        api.text("Melden bei:", 470, 36, { size: 16, farbe: "#FFE9A8" });
        api.text("Erwischt: " + stats.treffer, 690, 36, { size: 18, farbe: "#FFF6E1" });
        for (var k = 0; k < kameras; k++) {
          var f = feld(k), o = orte[k];
          ctx.save();
          api.rund(f.x + 6, f.y + 6, f.w - 12, f.h - 12, 12); ctx.clip();
          api.bildMalen(o.src, f.x, f.y, f.w, f.h, { fit: "cover" });
          ctx.fillStyle = "rgba(20,14,40,0.28)"; ctx.fillRect(f.x, f.y, f.w, f.h);
          /* the people in this camera */
          plan.forEach(function (e) {
            if (e.kam !== k) return;
            var rel = now - start - e.t;
            if (e.zustand === "erwischt") { if (now - e.ab > 900) return; rel = Math.min(rel, dauer - 1); }
            else if (rel < 0 || rel >= dauer) return;
            var b = api.bild(e.wer.src); if (!api.bereit(b)) return;
            var h = (f.h - 12) * 0.62, w = h * b.naturalWidth / b.naturalHeight;
            var zielX = f.x + f.w * e.x, x = zielX, alpha = 1, rein = 450;
            if (api.ruhig) alpha = Math.min(1, rel / 250, (dauer - rel) / 250);
            else if (rel < rein) x = zielX + e.seite * (1 - rel / rein) * f.w * 0.6;
            else if (rel > dauer - rein) x = zielX - e.seite * ((rel - (dauer - rein)) / rein) * f.w * 0.6;
            ctx.save(); ctx.globalAlpha = Math.max(0, alpha);
            ctx.drawImage(b, x - w / 2, f.y + f.h - 14 - h, w, h);
            ctx.restore();
            if (e.zustand === "erwischt") { ctx.save(); ctx.lineWidth = 5; ctx.strokeStyle = "#FFE14A"; ctx.strokeRect(x - w / 2 - 4, f.y + f.h - 18 - h, w + 8, h + 8); ctx.restore(); }
          });
          /* scan lines */
          if (!api.ruhig) { ctx.fillStyle = "rgba(255,255,255,0.05)"; for (var y = f.y + ((now / 40) % 6); y < f.y + f.h; y += 6) ctx.fillRect(f.x, y, f.w, 2); }
          ctx.restore();
          ctx.save(); ctx.lineWidth = r.i === k ? 7 : 4; ctx.strokeStyle = r.i === k ? "#FFE14A" : "#3A1D12";
          api.rund(f.x + 6, f.y + 6, f.w - 12, f.h - 12, 12); ctx.stroke(); ctx.restore();
          api.karte(f.x + 14, f.y + 14, 118, 34, { fill: "#FFF6E1", radius: 12, dicke: 3, schatten: false });
          api.form(zeichen[k], f.x + 32, f.y + 31, 10, "#3A1D12", { dicke: 2 });
          api.text("Kamera " + (k + 1), f.x + 86, f.y + 32, { size: 15 });
          if (!api.ruhig && Math.floor(now / 600) % 2 === 0) api.form("kreis", f.x + f.w - 26, f.y + 28, 7, "#D94B3B", { dicke: 2 });
        }
        if (meldung && now - meldungAb < 1300) { api.karte(200, 270, 400, 64, { fill: "#FFF0C2", radius: 30 }); api.text(meldung, 400, 302, { size: 20, max: 380 }); }
      });
      api.sag(api.hilfe ? "Hier sind zwei Kameras. Wenn Dough Vinci mit der Spraydose auftaucht: Kamera wählen und Leertaste. Oder aufs Bild tippen." : "Behalte alle Kameras im Blick!");
    },

    auswertung: function (stats) {
      var s = { treffer: 0, verpasst: 0, fehl: 0, ziele: 0 };
      stats.versuche.forEach(function (r) { Object.keys(s).forEach(function (k) { s[k] += r.info[k] || 0; }); });
      return {
        zeilen: ["Erwischt: " + s.treffer + " von " + s.ziele + ".", "Entwischt: " + s.verpasst + " · Falscher Alarm: " + s.fehl + "."],
        bestes: s.ziele ? { wert: Math.round(Math.max(0, s.treffer - s.fehl * 0.5) / s.ziele * 100), text: s.treffer + " von " + s.ziele + " erwischt, " + s.fehl + "-mal falscher Alarm", hoeher: true } : null
      };
    }
  });
})();
