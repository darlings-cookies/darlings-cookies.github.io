/* =====================================================================
   Knobelfabrik · Raum 3 (Dough Vinci) · Spiel 13: «Kunst auf dem Kopf»
   Dough Vinci hat sein Bild (eine Figur aus bunten Farbfeldern) an die
   Wand gehängt. Darunter hängen Kopien: Eine ist genau dasselbe Bild,
   nur gedreht. Die anderen sind gespiegelt (oder ganz andere Bilder).
   Inspiriert von Aufgaben zur «mentalen Rotation», kein Test.
   Jedes Bild ist so gebaut, dass sein Spiegelbild durch Drehen nie
   herauskommt: Es gibt immer genau eine richtige Kopie.
   Schwierigkeit (eine Änderung pro Stufe): Anzahl Felder, Anzahl Kopien,
   Drehwinkel (90° → 45° → 30°), nur noch gespiegelte Ablenker, gleiche
   Farbe für alle Felder (keine Farbhilfe mehr), grösseres Raster.
   ===================================================================== */
(function () {
  "use strict";
  var BC = window.Knobelfabrik;
  var ATELIER = "images/knobel/orte/raum-atelier.webp";
  var FARBEN = ["#E0533D", "#2F7BD6", "#F2B632", "#7BAE3A", "#9B59B6", "#F28A3C"];
  var EIN = "#C0604A";

  /* ---------- little shapes made of cells ---------- */
  function norm(cells) {
    var mx = Math.min.apply(null, cells.map(function (c) { return c[0]; })), my = Math.min.apply(null, cells.map(function (c) { return c[1]; }));
    return cells.map(function (c) { return [c[0] - mx, c[1] - my]; }).sort(function (a, b) { return a[1] - b[1] || a[0] - b[0]; });
  }
  function key(cells) { return norm(cells).map(function (c) { return c[0] + "," + c[1]; }).join(";"); }
  function dreh90(cells) { return cells.map(function (c) { return [-c[1], c[0]]; }); }
  function spiegel(cells) { return cells.map(function (c) { return [-c[0], c[1]]; }); }
  function alleDrehungen(cells) { var l = [], c = cells; for (var i = 0; i < 4; i++) { l.push(key(c)); c = dreh90(c); } return l; }
  function chiral(cells) {                     // mirror never equals a turn, and no turn equals another
    var d = alleDrehungen(cells), m = key(spiegel(cells));
    return d.indexOf(m) === -1 && d.filter(function (k, i) { return d.indexOf(k) === i; }).length === 4;
  }
  function gleichBisAufLage(a, b) {             // same shape when turned or mirrored?
    var kb = key(b); return alleDrehungen(a).concat(alleDrehungen(spiegel(a))).indexOf(kb) !== -1;
  }
  function wachse(api, n, raster) {
    for (var versuch = 0; versuch < 200; versuch++) {
      var cells = [[api.zahl(0, raster - 1), api.zahl(0, raster - 1)]], set = {};
      set[cells[0].join(",")] = 1;
      while (cells.length < n) {
        var c = api.wahl(cells), d = api.wahl([[1, 0], [-1, 0], [0, 1], [0, -1]]), x = c[0] + d[0], y = c[1] + d[1];
        if (x < 0 || y < 0 || x >= raster || y >= raster || set[x + "," + y]) continue;
        set[x + "," + y] = 1; cells.push([x, y]);
      }
      cells = norm(cells);
      if (chiral(cells)) return cells;
    }
    return norm([[0, 0], [1, 0], [2, 0], [2, 1]]);   // an L is always chiral
  }

  BC.spiel({
    id: "kopfkunst",
    fokus: "Bilder im Kopf drehen",
    intro: ["«Mein neues Meisterwerk! Ich habe Kopien davon aufgehängt. Leider … ein paar davon verkehrt.»",
            "«Nur EINE Kopie ist genau mein Bild, bloss gedreht. Die anderen sind gespiegelt. Findest du die echte?»"],
    anleitung: ["Oben hängt Dough Vincis Bild. Unten hängen Kopien.", "Such die Kopie, die genau gleich ist, nur gedreht. Pfeiltasten und Leertaste, oder tippen."],
    stufen: BC.leiter({ felder: 4, raster: 3, kopien: 3, winkel: 90, fremde: 1, bunt: 1 }, [
      { felder: 5 }, { kopien: 4 }, { fremde: 0 }, { winkel: 45 }, { felder: 6 }, { kopien: 5 },
      { bunt: 0 }, { raster: 4 }, { felder: 7 }, { winkel: 30 }, { kopien: 6 }, { felder: 8 }
    ]),
    runde: { versuche: 10 },
    ueben: { versuche: 2 },
    tasten: { pfeile: "lr", leer: "Wählen" },

    versuch: function (api, p, fertig) {
      var ref = wachse(api, p.felder, p.raster);
      var farbe = ref.map(function (c, i) { return p.bunt ? FARBEN[i % FARBEN.length] : EIN; });
      if (p.bunt) farbe = api.mischen(farbe);
      var schritte = 360 / p.winkel, winkel = [];
      for (var w = 0; w < schritte; w++) winkel.push(w * p.winkel);
      /* the copies: one turned (never 0°), the others mirrored at different angles, some other shapes at the start */
      var rechts = api.wahl(winkel.slice(1));
      var kopien = [{ zellen: ref, spiegel: false, winkel: rechts, richtig: true }];
      var spiegelW = api.mischen(winkel), wi = 0, fremdN = p.fremde ? Math.min(1, p.kopien - 2) : 0;
      while (kopien.length < p.kopien - fremdN) {
        kopien.push({ zellen: ref, spiegel: true, winkel: spiegelW[wi % spiegelW.length], richtig: false }); wi++;
      }
      for (var f = 0; f < fremdN; f++) {
        var anders, n = 0;
        do { anders = wachse(api, p.felder, p.raster); n++; } while (gleichBisAufLage(anders, ref) && n < 50);
        kopien.push({ zellen: anders, spiegel: false, winkel: api.wahl(winkel), richtig: false, fremd: true });
      }
      kopien = api.mischen(kopien);
      var r = api.raster(kopien.length, kopien.length), gewaehlt = -1, phase = "wahl";

      function waehle(i) {
        if (phase !== "wahl") return;
        gewaehlt = i; phase = "aufloesung";
        var k = kopien[i], gut = k.richtig;
        fertig({
          richtig: gut, info: { stufe: api.stufe },
          erklaerung: gut ? "" : (k.fremd
            ? "Diese Kopie hat eine andere Form. Zähl die Felder und schau, wie sie zusammenhängen. Die richtige Kopie ist grün umrandet."
            : "Diese Kopie ist gespiegelt, wie in einem Spiegel. Durch Drehen wird sie nie genau gleich. Die richtige Kopie ist grün umrandet. Tipp: Merk dir eine besondere Ecke und dreh sie im Kopf mit."),
          pause: gut ? 1100 : undefined
        });
      }
      api.taste(function (key, e) {
        if (phase !== "wahl") return;
        if (key === " ") { if (!e.repeat) waehle(r.i); return; }
        r.bewege(key);
      });
      /* layout */
      var n = kopien.length, kw = Math.min(150, 720 / n), kx0 = 400 - n * kw / 2, ky = 345, kh = kw + 18;
      api.tipp(function (x, y) {
        for (var i = 0; i < n; i++) if (api.drin(x, y, kx0 + i * kw + 4, ky, kw - 8, kh)) { r.i = i; waehle(i); return; }
      });
      if (api.auto) api.warte(900, function () {
        var ziel = 0; kopien.forEach(function (k, i) { if (k.richtig) ziel = i; });
        if (!api.trifft()) ziel = (ziel + 1) % n;
        r.i = ziel; waehle(ziel);
      });

      function malFigur(zellen, cx, cy, groesse, grad, gesp) {
        var ctx = api.ctx, mxx = 0, myy = 0;
        zellen.forEach(function (c) { mxx = Math.max(mxx, c[0]); myy = Math.max(myy, c[1]); });
        var gw = mxx + 1, gh = myy + 1, z = groesse / Math.max(gw, gh, 3);
        ctx.save(); ctx.translate(cx, cy); ctx.rotate(grad * Math.PI / 180); if (gesp) ctx.scale(-1, 1);
        zellen.forEach(function (c, i) {
          var x = (c[0] - gw / 2) * z, y = (c[1] - gh / 2) * z;
          ctx.fillStyle = farbe[i] || EIN; api.rund(x + 1.5, y + 1.5, z - 3, z - 3, z * 0.18); ctx.fill();
          ctx.lineWidth = 3; ctx.strokeStyle = "#3A1D12"; ctx.stroke();
          /* a small brush dab so the cells look painted */
          ctx.fillStyle = "rgba(255,255,255,0.28)"; ctx.beginPath(); ctx.ellipse(x + z * 0.34, y + z * 0.3, z * 0.16, z * 0.09, -0.5, 0, Math.PI * 2); ctx.fill();
        });
        ctx.restore();
      }

      api.zeichne(function (ctx, now) {
        api.hintergrund(ATELIER, 0.55);
        /* the original in a golden frame */
        if (api.bereit(api.bild("images/knobel/dinge/goldrahmen.webp"))) {
          /* the painted golden gallery frame */
          ctx.fillStyle = "#FFFDF6"; ctx.fillRect(292, 40, 216, 198);
          api.bildMalen("images/knobel/dinge/goldrahmen.webp", 244, 0, 312, 280);
          api.text("Original", 400, 217, { size: 14, halo: false });
          malFigur(ref, 400, 139, 140, 0, false);
        } else {
          api.karte(290, 26, 220, 220, { fill: "#FFFDF6", rand: "#B8860B", dicke: 10, radius: 10 });
          api.text("Original", 400, 232, { size: 16, halo: false });
          malFigur(ref, 400, 136, 150, 0, false);
        }
        api.figur("dough-vinci", 120, 300, 240, { src: "images/knobel/figuren/dv-leinwand.webp" });
        api.text(api.hilfe ? "Welche Kopie ist dasselbe Bild, nur gedreht?" : "Welche Kopie ist nur gedreht?", 400, 316, { size: 22, platte: true });
        for (var i = 0; i < n; i++) {
          var x = kx0 + i * kw + 4, k = kopien[i], fill = "#FFFFFF";
          if (phase === "aufloesung") { if (k.richtig) fill = "#DFF2C8"; else if (i === gewaehlt) fill = "#FFF0C2"; }
          api.karte(x, ky, kw - 8, kh, { fill: fill, fokus: phase === "wahl" && r.i === i, rand: phase === "aufloesung" && k.richtig ? "#2F6B1E" : undefined, dicke: phase === "aufloesung" && k.richtig ? 6 : 4 });
          malFigur(k.zellen, x + (kw - 8) / 2, ky + kh / 2 - 6, (kw - 8) * 0.68, k.winkel, k.spiegel);
          if (phase === "aufloesung") {
            api.text(k.richtig ? "gedreht" : k.fremd ? "andere Form" : "gespiegelt", x + (kw - 8) / 2, ky + kh - 13, { size: 15 });
            if (k.richtig) api.form("stern", x + kw - 18, ky + 6, 13, "#F2B632", { dicke: 3 });
          }
        }
        if (api.hilfe && phase === "wahl") api.text("Tipp: Dreh das Original im Kopf, bis es zu einer Kopie passt.", 400, 560, { size: 19, max: 700 });
      });
      api.sag(api.hilfe ? "Schau dir das Original genau an. Welche Kopie ist nur gedreht, nicht gespiegelt?" : "Welche Kopie ist genau das Original, nur gedreht?");
    },

    auswertung: function (stats) {
      var gut = stats.versuche.filter(function (r) { return r.richtig; });
      var hoechste = gut.reduce(function (m, r) { return Math.max(m, r.stufe + 1); }, 0);
      return {
        zeilen: [gut.length + " von " + stats.n + " echten Kopien gefunden."],
        bestes: hoechste ? { wert: hoechste, text: "Richtig gefunden bis Stufe " + hoechste, hoeher: true } : null
      };
    }
  });
  BC.spiele.kopfkunst.test = { wachse: wachse, chiral: chiral };   // for checks
})();
