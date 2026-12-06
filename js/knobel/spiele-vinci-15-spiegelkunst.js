/* =====================================================================
   Knobelfabrik · Raum 3 (Dough Vinci) · Spiel 15: «Spiegelkunst»
   Dough Vinci hat die Hälfte eines Bildes gemalt. Das Kind malt die
   andere Hälfte genau spiegelbildlich dazu: Feld für Feld auf einem
   Raster, mit Pfeiltasten und Leertaste (oder tippen). Ohne Uhr.
   Achsen: senkrecht, waagrecht, schräg (Diagonale).
   Jede Farbe hat zusätzlich ein eigenes Zeichen (voll · Punkte ·
   Streifen), damit nichts nur an der Farbe hängt.
   Schwierigkeit (eine Änderung pro Stufe): Anzahl Felder, Achse,
   Rastergrösse, Anzahl Farben.
   ===================================================================== */
(function () {
  "use strict";
  var BC = window.Knobelfabrik;
  var ATELIER = "images/knobel/orte/raum-atelier.webp", CHOC = "#3A1D12";
  var FARBEN = [
    { name: "Rot", farbe: "#E0533D", zeichen: "voll", strich: "images/knobel/dinge/strich-rot.webp" },
    { name: "Blau", farbe: "#3D7FD6", zeichen: "punkte", strich: "images/knobel/dinge/strich-blau.webp" },
    { name: "Gelb", farbe: "#F2B632", zeichen: "streifen", strich: "images/knobel/dinge/strich-gelb.webp" }
  ];

  /* the solution stays until the child goes on (space or a tap anywhere), like the engine's «Weiter»;
     in test mode (?auto=1) it goes on by itself */
  function aufWeiter(api, los) {
    var w = { an: false, weg: false };
    function weiter() { if (w.weg) return; w.weg = true; w.an = false; los(); }
    api.taste(function () {}); api.tipp(function () {});
    api.warte(600, function () {
      w.an = true;
      api.sag("Schau dir die Lösung in Ruhe an. Weiter: Leertaste oder tippen.");
      api.taste(function (key, e) { if (key === " " && !(e && e.repeat)) weiter(); });
      api.tipp(function () { weiter(); });
      api.tasten({ pfeile: false, leer: "Weiter" });
      if (api.auto) api.warte(600, weiter);
    });
    return w;
  }

  BC.spiel({
    id: "spiegelkunst",
    fokus: "Spiegelbilder im Kopf bauen",
    intro: ["«Ich male immer nur die halbe Kunst. Die andere Hälfte ist … dein Auftritt!»",
            "«Mal die andere Seite genau wie im Spiegel. Die dicke Linie ist der Spiegel.»"],
    anleitung: ["Die dicke Linie ist der Spiegel. Mal die leere Seite spiegelbildlich an.", "Pfeiltasten: Feld wählen. Leertaste: malen (nochmal: andere Farbe oder löschen). Dann «Fertig»."],
    stufen: BC.leiter({ raster: 6, achse: "senkrecht", felder: 4, farben: 1 }, [
      { felder: 6 }, { achse: "waagrecht" }, { felder: 8 }, { raster: 8 }, { farben: 2 }, { felder: 10 },
      { achse: "schraeg" }, { felder: 12 }, { farben: 3 }, { raster: 10 }, { felder: 15 }, { achse: "mix" }, { felder: 18 }
    ]),
    runde: { versuche: 5 },
    ueben: { versuche: 1 },
    tasten: { pfeile: "alle", leer: "Malen" },

    versuch: function (api, p, fertig) {
      var N = p.raster, achse = p.achse === "mix" ? api.wahl(["senkrecht", "waagrecht", "schraeg"]) : p.achse;
      var nFarben = p.farben;
      /* which cells are on the given side, which on the side to paint */
      function seite(r, c) {
        if (achse === "senkrecht") return c < N / 2 ? "vorlage" : "malen";
        if (achse === "waagrecht") return r < N / 2 ? "vorlage" : "malen";
        return r > c ? "vorlage" : r < c ? "malen" : "achse";
      }
      function bild(r, c) {               // the mirrored cell
        if (achse === "senkrecht") return [r, N - 1 - c];
        if (achse === "waagrecht") return [N - 1 - r, c];
        return [c, r];
      }
      var feld = [], soll = [], r, c;
      for (r = 0; r < N; r++) { feld.push([]); soll.push([]); for (c = 0; c < N; c++) { feld[r].push(0); soll[r].push(0); } }
      /* a little connected drawing on the given side */
      var vorlage = [];
      for (r = 0; r < N; r++) for (c = 0; c < N; c++) if (seite(r, c) === "vorlage") vorlage.push([r, c]);
      /* start next to the mirror line, so both halves meet in the middle */
      var gesetzt = 0, start = api.wahl(vorlage.filter(function (v) {
        if (achse === "senkrecht") return v[1] >= N / 2 - 2;
        if (achse === "waagrecht") return v[0] >= N / 2 - 2;
        return v[0] - v[1] <= 2;
      }));
      var offen = [start], schutz = 0;
      while (gesetzt < p.felder && offen.length && schutz++ < 500) {
        var z = offen.splice(api.zahl(0, offen.length - 1), 1)[0];
        if (feld[z[0]][z[1]]) continue;
        feld[z[0]][z[1]] = api.zahl(1, nFarben); gesetzt++;
        [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (d) {
          var rr = z[0] + d[0], cc = z[1] + d[1];
          if (rr >= 0 && cc >= 0 && rr < N && cc < N && seite(rr, cc) === "vorlage" && !feld[rr][cc]) offen.push([rr, cc]);
        });
      }
      /* what the other half must look like */
      for (r = 0; r < N; r++) for (c = 0; c < N; c++) if (feld[r][c]) { var b = bild(r, c); soll[b[0]][b[1]] = feld[r][c]; }
      var gemalt = [];
      for (r = 0; r < N; r++) { gemalt.push([]); for (c = 0; c < N; c++) gemalt[r].push(0); }
      /* the cursor starts on the side to paint */
      var cur = achse === "senkrecht" ? [0, N - 1] : achse === "waagrecht" ? [N - 1, 0] : [0, N - 1];
      var aufFertig = false, phase = "malen", warten = null;
      var cs = Math.min(56, 440 / N), gx = 400 - N * cs / 2 + 70, gy = 300 - N * cs / 2 - 10;
      var fk = { x: gx + N * cs / 2 - 80, y: gy + N * cs + 14, w: 160, h: 50 };
      if (gy < 18) { gy = 18; fk.y = gy + N * cs + 10; }

      function setze(rr, cc) {
        if (phase !== "malen") return;
        if (seite(rr, cc) !== "malen") { api.ton("sanft"); api.sag("Das ist Dough Vincis Hälfte. Mal auf der leeren Seite."); return; }
        gemalt[rr][cc] = (gemalt[rr][cc] + 1) % (nFarben + 1); api.ton("pop");
      }
      function pruefe() {
        if (phase !== "malen") return;
        var etwas = gemalt.some(function (z) { return z.some(function (v) { return v; }); });
        if (!etwas) { api.ton("sanft"); api.sag("Mal zuerst ein paar Felder auf der weissen Seite. Dann «Fertig»."); aufFertig = false; return; }
        phase = "aufloesung";
        var zuMalen = 0, gut = 0, falsch = 0;
        for (var a = 0; a < N; a++) for (var d = 0; d < N; d++) {
          if (seite(a, d) !== "malen") continue;
          if (soll[a][d]) { zuMalen++; if (gemalt[a][d] === soll[a][d]) gut++; else if (gemalt[a][d]) falsch++; }
          else if (gemalt[a][d]) falsch++;
        }
        var anteil = zuMalen ? Math.max(0, (gut - falsch) / zuMalen) : 1;
        var alles = gut === zuMalen && !falsch;
        var erg = {
          richtig: alles, anteil: anteil, wert: zuMalen, info: { stufe: api.stufe, gut: gut, zuMalen: zuMalen, falsch: falsch },
          text: alles ? "Perfekt gespiegelt!" : undefined,
          erklaerung: alles ? "" : gut + " von " + zuMalen + " Feldern richtig" + (falsch ? ", " + falsch + " zu viel oder in der falschen Farbe" : "") + ". Die Kreise zeigen, wo die Felder hingehören. Tipp: Zähl von der Spiegellinie aus. Ein Feld direkt an der Linie bleibt auch drüben direkt an der Linie.",
          pause: alles ? 1500 : undefined
        };
        /* almost right (85 % or more) counts as good for the engine, which then goes on at once:
           the circles stay here until the child goes on */
        if (!alles && anteil >= 0.85) { warten = aufWeiter(api, function () { erg.loesungGezeigt = true; erg.pause = 600; fertig(erg); }); return; }
        fertig(erg);
      }
      api.taste(function (key, e) {
        if (phase !== "malen") return;
        if (key === " ") { if (e.repeat) return; if (aufFertig) pruefe(); else setze(cur[0], cur[1]); return; }
        if (aufFertig) { if (key === "ArrowUp") { aufFertig = false; api.ton("tick"); } return; }
        var nr = cur[0], nc = cur[1];
        if (key === "ArrowUp") nr--; else if (key === "ArrowDown") nr++; else if (key === "ArrowLeft") nc--; else if (key === "ArrowRight") nc++;
        if (nr >= N) { aufFertig = true; api.ton("tick"); return; }
        if (nr < 0 || nc < 0 || nc >= N) return;
        cur = [nr, nc]; api.ton("tick");
      });
      api.tipp(function (x, y) {
        if (phase !== "malen") return;
        if (api.drin(x, y, fk.x, fk.y, fk.w, fk.h)) { aufFertig = true; pruefe(); return; }
        var cc = Math.floor((x - gx) / cs), rr = Math.floor((y - gy) / cs);
        if (rr >= 0 && cc >= 0 && rr < N && cc < N) { cur = [rr, cc]; aufFertig = false; setze(rr, cc); }
      });
      if (api.auto) {
        var plan = [];
        for (var a = 0; a < N; a++) for (var d = 0; d < N; d++) if (soll[a][d]) plan.push([a, d]);
        if (!api.trifft()) plan.pop();          // test mode: sometimes forget one cell
        (function schritt() {
          if (phase !== "malen") return;
          var z = plan.shift();
          if (!z) { aufFertig = true; api.warte(300, pruefe); return; }
          cur = z; for (var k = 0; k < soll[z[0]][z[1]]; k++) setze(z[0], z[1]);
          api.warte(120, schritt);
        })();
      }

      function malFeld(x, y, s, f, alpha) {
        var ctx = api.ctx, F = FARBEN[f - 1];
        ctx.save(); ctx.globalAlpha = alpha === undefined ? 1 : alpha;
        api.rund(x + 3, y + 3, s - 6, s - 6, s * 0.18); ctx.fillStyle = F.farbe; ctx.fill();
        ctx.clip();
        /* a painted brush stroke as texture (the sign below stays the clear cue) */
        var st = api.bild(F.strich); if (api.bereit(st)) { ctx.save(); ctx.globalAlpha *= 0.75; ctx.drawImage(st, x - s * 0.15, y - s * 0.05, s * 1.3, s * 1.1); ctx.restore(); }
        ctx.fillStyle = "rgba(255,255,255,0.85)";
        if (F.zeichen === "punkte") { ctx.beginPath(); ctx.arc(x + s * 0.35, y + s * 0.35, s * 0.09, 0, 7); ctx.arc(x + s * 0.65, y + s * 0.65, s * 0.09, 0, 7); ctx.fill(); }
        if (F.zeichen === "streifen") { for (var k = -s; k < s; k += s * 0.3) { ctx.save(); ctx.translate(x + s / 2, y + s / 2); ctx.rotate(-0.8); ctx.fillRect(k, -s, s * 0.1, s * 2); ctx.restore(); } }
        ctx.restore();
        ctx.lineWidth = 2.5; ctx.strokeStyle = CHOC; api.rund(x + 3, y + 3, s - 6, s - 6, s * 0.18); ctx.stroke();
      }

      api.zeichne(function (ctx) {
        api.hintergrund(ATELIER, 0.62);
        api.figur("dough-vinci", 100, 560, 250, { src: "images/spiel/dv/dv-malt.webp" });
        /* the canvas */
        api.karte(gx - 12, gy - 12, N * cs + 24, N * cs + 24, { fill: "#FFFDF6", rand: "#B8860B", dicke: 8, radius: 10 });
        for (var a = 0; a < N; a++) for (var d = 0; d < N; d++) {
          var x = gx + d * cs, y = gy + a * cs, s = seite(a, d);
          ctx.fillStyle = s === "malen" ? "#FFFFFF" : s === "achse" ? "#F4EAD2" : "#FBF3E0";
          ctx.fillRect(x, y, cs, cs);
          ctx.strokeStyle = "rgba(58,29,18,0.18)"; ctx.lineWidth = 1; ctx.strokeRect(x + 0.5, y + 0.5, cs - 1, cs - 1);
          if (feld[a][d]) malFeld(x, y, cs, feld[a][d]);
          if (gemalt[a][d]) malFeld(x, y, cs, gemalt[a][d]);
          if (phase === "aufloesung" && s === "malen" && soll[a][d] && gemalt[a][d] !== soll[a][d]) {
            ctx.save(); ctx.setLineDash([5, 4]); ctx.lineWidth = 3; ctx.strokeStyle = "#2F6B1E";
            ctx.beginPath(); ctx.arc(x + cs / 2, y + cs / 2, cs * 0.38, 0, 7); ctx.stroke(); ctx.restore();
          }
          if (phase === "aufloesung" && s === "malen" && gemalt[a][d] && gemalt[a][d] !== soll[a][d]) {
            ctx.save(); ctx.strokeStyle = CHOC; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x + 8, y + 8); ctx.lineTo(x + cs - 8, y + cs - 8); ctx.stroke(); ctx.restore();
          }
        }
        /* the mirror line */
        ctx.save(); ctx.strokeStyle = "#2F7BD6"; ctx.lineWidth = 6; ctx.beginPath();
        if (achse === "senkrecht") { ctx.moveTo(gx + N * cs / 2, gy - 8); ctx.lineTo(gx + N * cs / 2, gy + N * cs + 8); }
        else if (achse === "waagrecht") { ctx.moveTo(gx - 8, gy + N * cs / 2); ctx.lineTo(gx + N * cs + 8, gy + N * cs / 2); }
        else { ctx.moveTo(gx - 6, gy - 6); ctx.lineTo(gx + N * cs + 6, gy + N * cs + 6); }
        ctx.stroke(); ctx.restore();
        /* cursor */
        if (phase === "malen" && !aufFertig) {
          ctx.save(); ctx.lineWidth = 5; ctx.strokeStyle = "#FFB000"; ctx.strokeRect(gx + cur[1] * cs + 1, gy + cur[0] * cs + 1, cs - 2, cs - 2);
          ctx.lineWidth = 2; ctx.strokeStyle = CHOC; ctx.strokeRect(gx + cur[1] * cs - 2, gy + cur[0] * cs - 2, cs + 4, cs + 4); ctx.restore();
        }
        if (phase === "malen") api.knopf(fk.x, fk.y, fk.w, fk.h, "Fertig", { fokus: aufFertig, size: 22 });
        /* colour legend (with signs) */
        if (nFarben > 1) {
          api.text("Leertaste wechselt:", 92, 46, { size: 16 });
          for (var f = 1; f <= nFarben; f++) { malFeld(30 + (f - 1) * 44, 64, 40, f); }
          api.text("leer", 30 + nFarben * 44 + 22, 84, { size: 15 });
        }
        if (warten && warten.an) api.knopf(596, 534, 188, 54, "Weiter ▶", { fokus: true, size: 24, fill: "#F2B632" });
        if (api.hilfe && phase === "malen") api.text("Die blaue Linie ist der Spiegel.", 400 + 70, gy + N * cs + 84 > 590 ? 586 : gy + N * cs + 84, { size: 18 });
      });
      api.sag(api.hilfe ? "Mal die weisse Seite so an, wie Dough Vincis Hälfte im Spiegel aussieht. Leertaste malt, nochmal Leertaste löscht." : "Mal die andere Hälfte wie im Spiegel. Dann «Fertig».");
    },

    auswertung: function (stats) {
      var ganz = stats.versuche.filter(function (r) { return r.richtig; });
      var felder = 0, gut = 0;
      stats.versuche.forEach(function (r) { felder += r.info.zuMalen; gut += r.info.gut; });
      var groesstes = ganz.reduce(function (m, r) { return Math.max(m, r.info.zuMalen); }, 0);
      return {
        zeilen: [ganz.length + " von " + stats.n + " Bildern ganz gespiegelt.", gut + " von " + felder + " Feldern am richtigen Platz."],
        bestes: groesstes ? { wert: groesstes, text: "Grösstes perfektes Spiegelbild: " + groesstes + " Felder", hoeher: true } : null
      };
    }
  });
})();
