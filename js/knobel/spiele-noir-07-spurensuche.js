/* =====================================================================
   Knobelfabrik · Raum 2 (Choc Noir) · Spiel 7: «Spurensuche»
   Auf Choc Noirs Tisch liegt ein Durcheinander von Gegenständen. Oben
   zeigt die Karte «Gesucht», welches Ding er sucht. Das Kind findet alle
   gesuchten Dinge (Pfeiltasten + Leertaste oder tippen).
   Inspiriert von «visual search», kein Test.
   Schwierigkeit (eine Änderung pro Stufe): Anzahl Dinge auf dem Tisch,
   Anzahl gesuchter Exemplare, ähnliche Ablenker (z. B. andere Pinsel),
   zwei gesuchte Dinge gleichzeitig, eine neue Anweisung mitten in der
   Suche. Unterschiede liegen immer in der Form, nie nur in der Farbe.
   ===================================================================== */
(function () {
  "use strict";
  var BC = window.Knobelfabrik;
  var D = "images/spiel/dv/";
  /* the things, with their family (similar things share one) */
  var DINGE = [
    { id: "pinsel-breit", name: "der breite Pinsel", mehr: "breiten Pinsel", fam: "pinsel" },
    { id: "pinsel-faecher", name: "der Fächerpinsel", mehr: "Fächerpinsel", fam: "pinsel" },
    { id: "pinsel-fein", name: "der feine Pinsel", mehr: "feinen Pinsel", fam: "pinsel" },
    { id: "pinsel-rund", name: "der runde Pinsel", mehr: "runden Pinsel", fam: "pinsel" },
    { id: "spachtel", name: "der breite Spachtel", mehr: "breiten Spachtel", fam: "pinsel" },
    { id: "spachtel2", name: "der spitze Spachtel", mehr: "spitzen Spachtel", fam: "pinsel" },
    { id: "roller-gross", name: "die grosse Farbrolle", mehr: "grossen Farbrollen", fam: "roller" },
    { id: "roller-sterne", name: "die Sternenrolle", mehr: "Sternenrollen", fam: "roller" },
    { id: "schere", name: "die Schere", mehr: "Scheren", fam: "schere" },
    { id: "schwamm", name: "der Schwamm", mehr: "Schwämme", fam: "schwamm" },
    { id: "palette", name: "die Palette", mehr: "Paletten", fam: "palette" },
    { id: "pinselglas", name: "das Pinselglas", mehr: "Pinselgläser", fam: "glas" },
    { id: "dose-0", name: "die Spraydose", mehr: "Spraydosen", fam: "dose" },
    { id: "kiste", name: "die Malkiste", mehr: "Malkisten", fam: "kiste" },
    { id: "koffer", name: "der Malkoffer", mehr: "Malkoffer", fam: "kiste" },
    { id: "hand", name: "die Gipshand", mehr: "Gipshände", fam: "gips" },
    { id: "auge", name: "das Gipsauge", mehr: "Gipsaugen", fam: "gips" },
    { id: "bueste", name: "die Büste", mehr: "Büsten", fam: "gips" }
  ];
  DINGE.forEach(function (d) { d.src = D + d.id + ".webp"; });
  var LAYOUT = { 6: [3, 2], 9: [3, 3], 12: [4, 3], 16: [4, 4], 20: [5, 4], 24: [6, 4] };
  var BUERO = "images/spiel/cn/ort-buero.webp";

  BC.spiel({
    id: "spurensuche",
    bilder: DINGE,
    fokus: "Genau hinschauen und das Richtige finden",
    intro: ["«Mein Schreibtisch. Ein Durcheinander? Nein. Ein Tatort.»",
            "«Oben steht, welche Spur ich suche. Finde alle davon. Den Rest lässt du liegen.»"],
    anleitung: ["Schau auf die Karte «Gesucht».", "Finde alle gesuchten Dinge auf dem Tisch: Pfeiltasten und Leertaste, oder tippen."],
    stufen: BC.leiter({ n: 6, ziele: 1, aehnlich: 0, arten: 1, wechsel: 0 }, [
      { n: 9 }, { ziele: 2 }, { aehnlich: 1 }, { n: 12 }, { ziele: 3 }, { arten: 2 }, { n: 16 },
      { aehnlich: 2 }, { wechsel: 1 }, { n: 20 }, { ziele: 4 }, { n: 24 }
    ]),
    runde: { versuche: 6 },
    ueben: { versuche: 2 },
    tasten: { pfeile: "alle", leer: "Gefunden!" },

    versuch: function (api, p, fertig) {
      /* the wanted things (one or two), and a second set for a new instruction */
      var familien = {};
      DINGE.forEach(function (d) { (familien[d.fam] = familien[d.fam] || []).push(d); });
      function waehleZiel(verboten) {
        var l = DINGE.filter(function (d) { return verboten.indexOf(d.fam) === -1; });
        if (p.aehnlich) { var mit = l.filter(function (d) { return familien[d.fam].length > 1; }); if (mit.length) l = mit; }
        return api.wahl(l);
      }
      var ziele = [], fams = [];
      for (var a = 0; a < p.arten; a++) { var z = waehleZiel(fams); ziele.push(z); fams.push(z.fam); }
      var neue = [];
      if (p.wechsel) { for (a = 0; a < p.arten; a++) { var z2 = waehleZiel(fams); neue.push(z2); fams.push(z2.fam); } }

      /* the table: wanted things, then distractors */
      var n = p.n, karten = [];
      ziele.forEach(function (d) { for (var i = 0; i < p.ziele; i++) karten.push({ ding: d, set: 1 }); });
      neue.forEach(function (d) { for (var i = 0; i < p.ziele; i++) karten.push({ ding: d, set: 2 }); });
      var alleZiele = ziele.concat(neue);
      var aehnlicheL = [], andereL = [];
      DINGE.forEach(function (d) {
        if (alleZiele.indexOf(d) !== -1) return;
        if (alleZiele.some(function (zz) { return zz.fam === d.fam; })) aehnlicheL.push(d); else andereL.push(d);
      });
      while (karten.length < n) {
        var nimm;
        if (p.aehnlich === 2 && aehnlicheL.length && api.rnd() < 0.6) nimm = api.wahl(aehnlicheL);
        else if (p.aehnlich === 1 && aehnlicheL.length && api.rnd() < 0.35) nimm = api.wahl(aehnlicheL);
        else nimm = api.wahl(andereL);
        karten.push({ ding: nimm, set: 0 });
      }
      karten = api.mischen(karten);
      karten.forEach(function (k) { k.dreh = (api.rnd() - 0.5) * 0.6; k.s = 0.85 + api.rnd() * 0.2; k.zustand = ""; k.ab = 0; });

      var aktiv = 1, gefunden = 0, falsch = 0, wechselBei = p.wechsel ? Math.ceil(p.ziele * ziele.length / 2) : 0;
      var foundSet1 = 0, phase = "suche", banner = "", bannerAb = 0;
      var spalten = LAYOUT[n][0], zeilen = LAYOUT[n][1];
      var r = api.raster(n, spalten);
      var gx = 40, gy = 150, gw = 720, gh = 430, cw = gw / spalten, ch = gh / zeilen;
      function feld(i) { return { x: gx + (i % spalten) * cw, y: gy + Math.floor(i / spalten) * ch, w: cw, h: ch }; }
      function gesucht() { return aktiv === 1 ? ziele : neue; }
      function istZiel(k) { return k.set === aktiv && k.zustand !== "gefunden"; }
      function offen() { return karten.filter(istZiel).length; }

      function nimmFeld(i) {
        if (phase !== "suche") return;
        var k = karten[i]; if (!k || k.zustand === "gefunden" || k.zustand === "falsch") return;   // a thing just marked wrong does not count twice
        if (istZiel(k)) {
          k.zustand = "gefunden"; k.ab = api.jetzt(); gefunden++; api.ton("pop");
          if (aktiv === 1) foundSet1++;
          if (p.wechsel && aktiv === 1 && foundSet1 >= wechselBei) {
            aktiv = 2; banner = "Neue Spur! Choc Noir sucht jetzt etwas anderes."; bannerAb = api.jetzt();
            api.sag("Neue Anweisung: Jetzt suchst du " + liste(neue) + ". Die alten Dinge lässt du liegen.");
            api.ton("tusch");
          }
          if (!offen()) { phase = "fertig"; api.warte(600, ende); }
        } else {
          k.zustand = "falsch"; k.ab = api.jetzt(); falsch++; api.ton("sanft");
          api.sag("Das ist " + k.ding.name + ". Gesucht: " + liste(gesucht()) + ".");
          api.warte(1100, function () { if (k.zustand === "falsch") k.zustand = ""; });
        }
      }
      function liste(l) { return l.map(function (d) { return "alle " + d.mehr; }).join(" und "); }
      function ende() {
        var anteil = gefunden / (gefunden + falsch);
        fertig({
          richtig: falsch === 0, anteil: anteil, wert: falsch === 0 ? n : 0,
          info: { gefunden: gefunden, falsch: falsch, n: n },
          text: "Alle gefunden!",
          erklaerung: falsch < 2 ? "" : "Du hast alle gefunden, aber " + falsch + "-mal etwas Ähnliches erwischt. Tipp: Vergleich zuerst die Form, dann die kleinen Details. Erst schauen, dann tippen."
        });
      }

      api.taste(function (key, e) {
        if (phase !== "suche") return;
        if (key === " ") { if (!e.repeat) nimmFeld(r.i); return; }
        r.bewege(key);
      });
      api.tipp(function (x, y) {
        for (var i = 0; i < n; i++) { var f = feld(i); if (api.drin(x, y, f.x, f.y, f.w, f.h)) { r.i = i; nimmFeld(i); return; } }
      });
      if (api.auto) {
        (function weiter() {
          if (phase !== "suche") return;
          var offene = [], andere = [];
          karten.forEach(function (k, i) { if (istZiel(k)) offene.push(i); else if (k.zustand !== "gefunden") andere.push(i); });
          var i = api.trifft() || !andere.length ? offene[0] : api.wahl(andere);
          r.i = i; nimmFeld(i); api.warte(350, weiter);
        })();
      }
      var hilfeBlink = api.hilfe;

      api.zeichne(function (ctx, now) {
        api.hintergrund(BUERO, 0.25);
        /* the table cloth */
        api.karte(gx - 14, gy - 12, gw + 28, gh + 24, { fill: "#E9D3B0", radius: 20 });
        /* the card «Gesucht» */
        var gl = gesucht(), kw = 190 + gl.length * 108, kx = 400 - kw / 2;
        api.karte(kx, 12, kw, 122, { fill: "#FFFFFF", radius: 18 });
        api.text("Gesucht", kx + 90, 44, { size: 26, font: "display" });
        api.text(aktiv === 2 ? "Neue Spur!" : "Alle davon", kx + 90, 76, { size: 17, farbe: "#7A5A48" });
        api.text("Gefunden: " + gefunden, kx + 90, 108, { size: 16 });
        gl.forEach(function (d, j) { api.bildMalen(d.src, kx + 180 + j * 108, 20, 100, 106); });
        /* the things */
        for (var i = 0; i < n; i++) {
          var f = feld(i), k = karten[i], cx = f.x + f.w / 2, cy = f.y + f.h / 2, s = Math.min(f.w, f.h) * 0.82 * k.s;
          if (r.i === i && phase === "suche") { ctx.save(); ctx.fillStyle = "rgba(255,225,74,0.85)"; api.rund(f.x + 4, f.y + 4, f.w - 8, f.h - 8, 14); ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = "#3A1D12"; ctx.stroke(); ctx.restore(); }
          ctx.save(); ctx.translate(cx, cy); ctx.rotate(k.dreh);
          if (k.zustand === "gefunden") ctx.globalAlpha = 0.45;
          api.bildMalen(k.ding.src, -s / 2, -s / 2, s, s);
          ctx.restore();
          if (k.zustand === "gefunden") { ctx.save(); ctx.lineWidth = 6; ctx.strokeStyle = "#3A1D12"; ctx.beginPath(); ctx.arc(cx, cy, s * 0.48, 0, Math.PI * 2); ctx.stroke(); ctx.restore(); api.form("stern", f.x + f.w - 20, f.y + 20, 15, "#F2B632", { dicke: 3 }); }
          if (k.zustand === "falsch") { api.form("kreis", f.x + f.w - 20, f.y + 20, 14, "#FBE6AE", { dicke: 3 }); api.text("?", f.x + f.w - 20, f.y + 21, { size: 18 }); }
          if (hilfeBlink && istZiel(k) && now > 4500 && Math.floor(now / 400) % 2 === 0) { ctx.save(); ctx.lineWidth = 5; ctx.setLineDash([10, 8]); ctx.strokeStyle = "#3A1D12"; ctx.beginPath(); ctx.arc(cx, cy, s * 0.52, 0, Math.PI * 2); ctx.stroke(); ctx.restore(); }
        }
        if (banner && now - bannerAb < 2200) { api.karte(150, 270, 500, 70, { fill: "#FFF0C2", radius: 30 }); api.text(banner, 400, 305, { size: 20, max: 470 }); }
      });
      api.sag(api.hilfe ? "Finde " + liste(ziele) + ". Antippen – oder Pfeiltasten und Leertaste." : "Finde " + liste(ziele) + "!");
    },

    auswertung: function (stats) {
      var g = 0, f = 0, ohne = 0, gross = 0;
      stats.versuche.forEach(function (r) { g += r.info.gefunden; f += r.info.falsch; if (!r.info.falsch) { ohne++; gross = Math.max(gross, r.info.n); } });
      return {
        zeilen: [g + " Spuren gefunden.", ohne + " von " + stats.n + " Tischen ganz ohne Verwechslung.", f ? "Verwechselt: " + f + "-mal. Ähnliche Dinge sind knifflig!" : "Keine einzige Verwechslung."],
        bestes: gross ? { wert: gross, text: "Grösster Tisch ohne Verwechslung: " + gross + " Dinge", hoeher: true } : null
      };
    }
  });
})();
