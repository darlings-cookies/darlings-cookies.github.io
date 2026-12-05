/* =====================================================================
   Knobelfabrik · Raum 4 (Biscoff Break) · Spiel 21: «Tassenchaos»
   Biscoff versteckt Leckereien unter Tassen und schiebt die Tassen
   herum: immer zwei tauschen den Platz, eine fährt oben, eine unten
   herum, damit man sie mit den Augen verfolgen kann. Danach: «Wo ist
   der Keks?» (Mitverfolgen und Merken, kein Test.)
   Schwierigkeit (eine Änderung pro Stufe): Anzahl Tauschzüge, Tempo,
   Anzahl Leckereien, Anzahl Tassen, zwei Fragen nacheinander.
   ===================================================================== */
(function () {
  "use strict";
  var BC = window.Knobelfabrik;
  var G = "images/spiel/gs/dinge/";
  var DINGE = [
    { id: "keks", name: "der Keks", kurz: "Keks", src: G + "d-keks.webp" },
    { id: "croissant", name: "das Gipfeli", kurz: "Gipfeli", src: G + "d-croissant.webp" },
    { id: "erdbeere", name: "die Erdbeere", kurz: "Erdbeere", src: G + "erdbeere.webp" },
    { id: "ei", name: "das Ei", kurz: "Ei", src: G + "ei.webp" },
    { id: "blaubeeren", name: "die Blaubeeren", kurz: "Blaubeeren", src: G + "blaubeeren.webp" }
  ];
  var RAUM = "images/spiel/cn/ort-werkstatt.webp";
  var BILDER = DINGE.concat([RAUM]);   // loaded when the game is opened
  var TISCH_Y = 430;              // where the cups stand

  BC.spiel({
    id: "tassenchaos",
    bilder: BILDER,
    fokus: "Mit den Augen dranbleiben und sich merken, wo etwas ist",
    intro: ["«Ich verstecke Leckereien unter meinen Tassen. Dann schiebe ich sie herum. Ganz langsam. Also … meistens.»",
            "«Behalte die richtige Tasse im Auge! Danach frage ich dich, wo was ist.»"],
    anleitung: ["Merk dir, was unter welcher Tasse liegt.", "Folge der Tasse mit den Augen. Dann wählst du sie mit den Pfeilen und der Leertaste, oder du tippst darauf."],
    stufen: BC.leiter({ tassen: 3, objekte: 1, tausch: 3, tempo: 950, fragen: 1 }, [
      { tausch: 4 }, { tempo: 800 }, { objekte: 2 }, { tausch: 5 }, { tassen: 4 }, { tempo: 680 },
      { tausch: 6 }, { fragen: 2 }, { objekte: 3 }, { tassen: 5 }, { tempo: 580 }, { tausch: 8 },
      { tempo: 500 }, { tausch: 10 }
    ]),
    runde: { versuche: 7 },
    ueben: { versuche: 2 },
    tasten: { pfeile: "lr", leer: "Diese!" },

    versuch: function (api, p, fertig) {
      var n = p.tassen, anzahlObj = Math.min(p.objekte, n - 1);
      var tempo = p.tempo * (api.hilfe ? 1.6 : 1) * (api.ruhig ? 1.35 : 1);
      var tausch = api.hilfe ? 2 : p.tausch;
      /* cups: id -> position; what lies under each cup */
      var platz = [], unter = [], i;
      for (i = 0; i < n; i++) { platz.push(i); unter.push(null); }
      var dinge = api.mischen(DINGE).slice(0, anzahlObj), plaetze = api.mischen(platz.slice()).slice(0, anzahlObj);
      dinge.forEach(function (d, j) { unter[plaetze[j]] = d; });
      /* the moves, decided now: pairs of positions */
      var zuege = [];
      for (i = 0; i < tausch; i++) {
        var a = api.zahl(0, n - 1), b;
        do { b = api.zahl(0, n - 1); } while (b === a || (n > 3 && api.hilfe && Math.abs(a - b) !== 1));
        zuege.push([Math.min(a, b), Math.max(a, b)]);
      }
      var fragen = api.mischen(dinge.slice()).slice(0, Math.min(p.fragen, dinge.length));
      var phase = "zeigen", ab = api.jetzt(), zug = -1, auswahl = 0, gefragt = 0, ok = 0, offen = {}, hoch = 1, antwort = null;
      var r = api.raster(n, n);

      function x(pos) { return 400 + (pos - (n - 1) / 2) * Math.min(170, 700 / n); }
      function tasseAn(pos) { for (var t = 0; t < n; t++) if (platz[t] === pos) return t; return -1; }

      function senken() { phase = "senken"; ab = api.jetzt(); api.ton("klick"); api.warte(450, function () { hoch = 0; naechsterZug(); }); }
      function naechsterZug() {
        zug++;
        if (zug >= zuege.length) { phase = "pause"; api.warte(350, frage); return; }
        phase = "mischen"; ab = api.jetzt(); api.ton("tick");
        api.warte(tempo, function () {
          var z = zuege[zug], ta = tasseAn(z[0]), tb = tasseAn(z[1]);
          platz[ta] = z[1]; platz[tb] = z[0];
          api.warte(api.ruhig ? 200 : 110, naechsterZug);
        });
      }
      function frage() {
        phase = "frage"; antwort = null; r.i = Math.floor(n / 2);
        var d = fragen[gefragt];
        api.sag("Biscoff: «Wo ist " + d.name + "?»");
        if (api.auto) api.warte(500, function () {
          var richtigePos = platz[unter.indexOf(d)], pos = api.trifft() ? richtigePos : (richtigePos + 1) % n;
          r.i = pos; waehle(pos);
        });
      }
      function waehle(pos) {
        if (phase !== "frage") return;
        var d = fragen[gefragt], t = tasseAn(pos), gut = unter[t] === d;
        antwort = { pos: pos, gut: gut }; offen[t] = 1; phase = "auf"; ab = api.jetzt();
        if (gut) { ok++; api.ton("pop"); } else api.ton("sanft");
        gefragt++;
        api.warte(gut ? 1000 : 1300, function () {
          if (gefragt < fragen.length) { offen = {}; frage(); return; }
          phase = "alle"; ab = api.jetzt();
          for (var tt = 0; tt < n; tt++) offen[tt] = 1;
          api.warte(1300, ende);
        });
      }
      function ende() {
        var wo = fragen.map(function (d) { return d.kurz + " war unter Tasse " + (platz[unter.indexOf(d)] + 1); }).join(", ");
        fertig({
          richtig: ok === fragen.length, anteil: ok / fragen.length, wert: zuege.length,
          info: { fragen: fragen.length, ok: ok, zuege: zuege.length, tassen: n },
          erklaerung: ok === fragen.length ? "" : wo + " (von links gezählt). Tipp: Lass die Augen nur auf dieser einen Tasse, egal was die anderen machen."
        });
      }

      api.taste(function (key, e) {
        if (phase !== "frage") return;
        if (key === " ") { if (!e.repeat) waehle(r.i); return; }
        r.bewege(key);
      });
      api.tipp(function (tx, ty) {
        if (phase !== "frage" || ty < 250) return;
        var best = 0, bd = 1e9;
        for (var pos = 0; pos < n; pos++) { var d = Math.abs(tx - x(pos)); if (d < bd) { bd = d; best = pos; } }
        r.i = best; waehle(best);
      });

      var ctx = api.ctx;
      function tasse(cx, by, w, lift, fokus) {
        var h = w * 0.9, y = by - lift;
        if (fokus) { ctx.save(); ctx.fillStyle = "#FFE14A"; ctx.beginPath(); ctx.ellipse(cx, by + 6, w * 0.62, 16, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore(); }
        ctx.fillStyle = "rgba(40,20,10,0.22)"; ctx.beginPath(); ctx.ellipse(cx, by + 4, w * 0.5 + lift * 0.1, 10, 0, 0, Math.PI * 2); ctx.fill();
        /* the painted cup: all cups look the same on purpose (you follow them with your eyes, not by colour) */
        var bildT = api.bild("images/knobel/dinge/tasse-blau.webp");
        if (api.bereit(bildT)) { var bw = w * 1.04, bh = bw * bildT.naturalHeight / bildT.naturalWidth; ctx.drawImage(bildT, cx - bw / 2, y - bh + 4, bw, bh); return; }
        ctx.save(); ctx.lineWidth = 5; ctx.strokeStyle = "#3A1D12";
        /* the handle */
        ctx.beginPath(); ctx.arc(cx + w * 0.46, y - h * 0.5, h * 0.2, -Math.PI / 2, Math.PI / 2); ctx.stroke();
        /* body: upside down, wide at the bottom */
        ctx.beginPath(); ctx.moveTo(cx - w * 0.36, y - h); ctx.lineTo(cx + w * 0.36, y - h); ctx.lineTo(cx + w * 0.5, y); ctx.lineTo(cx - w * 0.5, y); ctx.closePath();
        ctx.fillStyle = "#FFF6E1"; ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#D9903A"; ctx.fillRect(cx - w * 0.44, y - h * 0.38, w * 0.88, h * 0.16);
        ctx.beginPath(); ctx.moveTo(cx - w * 0.44, y - h * 0.38); ctx.lineTo(cx + w * 0.44, y - h * 0.38); ctx.moveTo(cx - w * 0.47, y - h * 0.22); ctx.lineTo(cx + w * 0.47, y - h * 0.22); ctx.lineWidth = 3; ctx.stroke();
        api.form("herz", cx, y - h * 0.68, w * 0.09, "#D94B3B", { dicke: 2 });
        ctx.restore();
      }
      api.zeichne(function (c2, now) {
        api.hintergrund(RAUM, 0.45);
        /* the table */
        api.karte(30, TISCH_Y - 20, 740, 150, { fill: "#B97A45", radius: 18 });
        ctx.strokeStyle = "rgba(58,29,18,0.35)"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(44, TISCH_Y + 40); ctx.lineTo(756, TISCH_Y + 40); ctx.stroke();
        api.bildMalen("images/biscoff-break.webp", 668, 18, 118, 150);
        var w = Math.min(130, 560 / n);
        /* the treats on the table (seen when a cup is up) */
        var lift = 0;
        if (phase === "zeigen") lift = 120;
        else if (phase === "senken") lift = 120 * (1 - Math.min(1, (now - ab) / 420));
        for (var t = 0; t < n; t++) {
          var cx = x(platz[t]), cy = TISCH_Y, l = lift;
          if ((phase === "auf" || phase === "alle") && offen[t]) l = 90 * Math.min(1, (now - ab) / (api.ruhig ? 1 : 300));
          if (phase === "mischen") {
            var z = zuege[zug], tt = Math.min(1, (now - ab) / tempo), e = tt < 0.5 ? 2 * tt * tt : 1 - Math.pow(-2 * tt + 2, 2) / 2;
            if (platz[t] === z[0] || platz[t] === z[1]) {
              var von = platz[t], nach = von === z[0] ? z[1] : z[0], oben = von === z[0];
              cx = x(von) + (x(nach) - x(von)) * e;
              cy = TISCH_Y + (oben ? -70 : 34) * Math.sin(e * Math.PI) * (api.ruhig ? 0.6 : 1);
            }
          }
          if (unter[t] && l > 6) api.bildMalen(unter[t].src, cx - w * 0.38, cy - w * 0.62, w * 0.76, w * 0.58);
          tasse(cx, cy, w, l, phase === "frage" && r.i === platz[t]);
          if (phase === "frage" || phase === "auf" || phase === "alle") api.text(String(platz[t] + 1), cx, TISCH_Y + 64, { size: 20, farbe: "#FFF6E1", font: "display" });
        }
        /* the question card */
        if (phase === "frage" || phase === "auf" || phase === "alle") {
          var d = fragen[Math.min(gefragt, fragen.length) - (phase === "frage" ? 0 : 1)] || fragen[0];
          api.karte(270, 14, 260, 136, { fill: "#FFFFFF", radius: 18 });
          api.text("Wo ist …", 400, 36, { size: 20 });
          api.bildMalen(d.src, 345, 50, 110, 54);
          api.text(d.kurz + "?", 400, 126, { size: 22, font: "display" });
          if (fragen.length > 1) api.text("Frage " + Math.min(fragen.length, gefragt + (phase === "frage" ? 1 : 0)) + " von " + fragen.length, 400, 172, { size: 18 });
          if (antwort && phase !== "frage") api.form(antwort.gut ? "stern" : "kreis", x(antwort.pos), TISCH_Y + 96, 18, antwort.gut ? "#F2B632" : "#FBE6AE");
        } else if (phase === "zeigen") {
          api.text("Merk dir, was wo liegt!", 400, 120, { size: 28, font: "display" });
        } else if (phase === "mischen" || phase === "senken" || phase === "pause") {
          api.text("Augen auf die Tasse!", 400, 118, { size: 28, font: "display", platte: true });
          api.text("Zug " + Math.max(1, Math.min(zuege.length, zug + 1)) + " von " + zuege.length, 400, 166, { size: 20, platte: true });
        }
      });

      api.sag(api.hilfe ? "Merk dir, was unter welcher Tasse liegt. Gleich schiebt Biscoff die Tassen herum." : "Gut hinschauen …");
      api.ton("pop");
      api.mitBildern(dinge, function () { api.warte((api.hilfe ? 2600 : 1500) + anzahlObj * 400, senken); });
    },

    auswertung: function (stats) {
      var ok = 0, alle = 0, meiste = 0;
      stats.versuche.forEach(function (r) { ok += r.info.ok; alle += r.info.fragen; if (r.richtig) meiste = Math.max(meiste, r.info.zuege); });
      return {
        zeilen: [ok + " von " + alle + " Mal die richtige Tasse gefunden."],
        bestes: meiste ? { wert: meiste, text: "Richtig trotz " + meiste + " Tauschzügen", hoeher: true } : null
      };
    }
  });
})();
