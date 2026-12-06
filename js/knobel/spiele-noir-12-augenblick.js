/* =====================================================================
   Knobelfabrik · Raum 2 (Choc Noir) · Spiel 12: «Der kurze Augenblick»
   Choc Noir leuchtet kurz mit seiner Lampe auf einen Tisch voller Dinge.
   Dann geht das Licht aus, und er stellt eine Frage:
     «da»       Was lag auf dem Tisch?
     «wo»       Wo war … ? (den Platz auf dem Tisch wählen)
     «wieviel»  Wie viele … lagen da?
     «hier»     Das Licht geht wieder an, ein paar Dinge sind weg. An der leeren
                Stelle steht «?»: Was lag hier? (auf höheren Stufen 2 oder 3 Stellen
                nacheinander; nach einem Fehler erscheint das Ding wieder an seinem
                Platz, und das Spiel wartet auf «Weiter»)
     «fehlt»    Das Licht geht wieder an – was fehlt jetzt?
     «farbe»    Welche Farbe hatte der Farbtopf? (Farben mit Namen)
   Inspiriert von kurzer Wahrnehmung und visuellem Kurzzeitgedächtnis,
   kein Test.
   Schwierigkeit (eine Änderung pro Stufe): Anzahl Dinge, Fragearten,
   Zeit zum Anschauen, Plätze auf dem Tisch, Anzahl Antworten, wie viele
   Dinge bei «Was lag hier?» weg sind.
   ===================================================================== */
(function () {
  "use strict";
  var BC = window.Knobelfabrik;
  var G = "images/spiel/gs/dinge/", D = "images/spiel/dv/";
  var DINGE = [
    { id: "croissant", name: "das Gipfeli", src: G + "d-croissant.webp" },
    { id: "cappuccino", name: "der Cappuccino", src: G + "d-cappuccino.webp" },
    { id: "erdbeere", name: "die Erdbeere", src: G + "erdbeere.webp" },
    { id: "kuchen", name: "der Kuchen", src: G + "kuchen.webp" },
    { id: "limonade", name: "die Limonade", src: G + "d-limonade.webp" },
    { id: "ei", name: "das Spiegelei", src: G + "ei.webp" },
    { id: "blaubeeren", name: "die Blaubeeren", src: G + "blaubeeren.webp" },
    { id: "milch", name: "die Milch", src: G + "d-milch.webp" },
    { id: "saft", name: "der Orangensaft", src: G + "saft.webp" },
    { id: "togo", name: "der Becher", src: G + "d-togo.webp" },
    { id: "schere", name: "die Schere", src: D + "schere.webp" },
    { id: "schwamm", name: "der Schwamm", src: D + "schwamm.webp" },
    { id: "palette", name: "die Palette", src: D + "palette.webp" },
    { id: "pinselglas", name: "das Pinselglas", src: D + "pinselglas.webp" },
    { id: "hand", name: "die Gipshand", src: D + "hand.webp" },
    { id: "dose", name: "die Spraydose", src: D + "dose-0.webp" },
    { id: "pinsel", name: "der Pinsel", src: D + "pinsel-breit.webp" },
    { id: "roller", name: "die Farbrolle", src: D + "roller-gross.webp" }
  ];
  var ZAEHL = [ { src: G + "d-keks.webp", eins: "Keks", mehr: "Kekse" }, { src: G + "d-teigkugel.webp", eins: "Teigkugel", mehr: "Teigkugeln" } ];
  var TOEPFE = [ { f: "rot", src: D + "topf-rot.webp" }, { f: "blau", src: D + "topf-blau.webp" }, { f: "gelb", src: D + "topf-gelb.webp" },
                 { f: "weiss", src: D + "topf-weiss.webp" }, { f: "schwarz", src: D + "topf-schwarz.webp" }, { f: "violett", src: D + "topf-violett.webp" } ];
  var TYPEN = ["da", "wo", "hier", "wieviel", "fehlt", "farbe"];
  var RASTER = { 6: [3, 2], 9: [3, 3], 12: [4, 3] };
  var BUERO = "images/spiel/cn/ort-buero.webp";
  var BILDER = DINGE.concat(ZAEHL, TOEPFE, [BUERO]);   // loaded when the game is opened
  var TISCH = { x: 110, y: 150, w: 580, h: 380 };

  BC.spiel({
    id: "augenblick",
    bilder: BILDER,
    fokus: "Kurz hinschauen und Einzelheiten behalten",
    intro: ["«Ein Detektiv hat nicht immer viel Zeit. Manchmal nur einen Augenblick.»",
            "«Ich leuchte kurz auf den Tisch. Dann: Licht aus, und ich frage dich etwas. Präg dir ein, was du kannst.»"],
    anleitung: ["Schau dir den Tisch gut an, solange das Licht brennt.", "Dann beantwortest du Choc Noirs Frage: Pfeiltasten und Leertaste, oder tippen."],
    stufen: BC.leiter({ objekte: 4, plaetze: 6, zeit: 4000, typen: 1, optionen: 3, weg: 1 }, [
      { objekte: 5 }, { typen: 2 }, { zeit: 3300 }, { typen: 3 }, { plaetze: 9 }, { objekte: 6 }, { zeit: 2700 },
      { optionen: 4 }, { typen: 4 }, { weg: 2 }, { objekte: 7 }, { typen: 5 }, { zeit: 2200 }, { typen: 6 },
      { plaetze: 12 }, { objekte: 8 }, { weg: 3 }, { zeit: 1800 }, { objekte: 9 }, { zeit: 1500 }
    ]),
    runde: { versuche: 8 },
    ueben: { versuche: 2 },
    tasten: { pfeile: "alle", leer: "Antworten" },

    versuch: function (api, p, fertig) {
      var typ = api.hilfe ? "da" : TYPEN[api.zahl(0, p.typen - 1)];
      var spalten = RASTER[p.plaetze][0], zeilen = RASTER[p.plaetze][1];
      var plaetze = api.mischen(Array.apply(null, { length: p.plaetze }).map(function (x, i) { return i; }));
      var dinge = api.mischen(DINGE), szene = [], j;
      var zaehl = null, zahl = 0, topf = null;
      var nDinge = p.objekte;
      if (typ === "wieviel") { zaehl = api.wahl(ZAEHL); zahl = api.zahl(1, Math.min(5, nDinge - 1)); }
      if (typ === "farbe") topf = api.wahl(TOEPFE);
      var nAndere = nDinge - zahl - (topf ? 1 : 0);
      for (j = 0; j < nAndere; j++) szene.push({ ding: dinge[j] });
      for (j = 0; j < zahl; j++) szene.push({ ding: { id: "zaehl", src: zaehl.src } });
      if (topf) szene.push({ ding: { id: "topf", src: topf.src } });
      szene.forEach(function (s, i) { s.platz = plaetze[i]; s.dreh = (api.rnd() - 0.5) * 0.3; });
      var drin = dinge.slice(0, nAndere), draussen = dinge.slice(nAndere);

      /* the question and its answers */
      var frage = "", antworten = [], richtig = 0, fehlt = null;
      var weg = [], hi = 0, hierRichtig = 0;          // «Was lag hier?»: the cleared places, the one asked now
      function hierFrage(j) {
        hi = j; var s0 = weg[j];
        frage = weg.length > 1 ? "Was lag hier? (" + (j + 1) + " von " + weg.length + ")" : "Was lag hier?";
        var andere = api.mischen(weg.filter(function (x) { return x !== s0; }).map(function (x) { return x.ding; })).concat(draussen);
        antworten = api.mischen([s0.ding].concat(andere.slice(0, p.optionen - 1)));
        richtig = antworten.indexOf(s0.ding);
      }
      if (typ === "da") {
        frage = "Was lag auf dem Tisch?";
        var wahr = api.wahl(drin);
        antworten = api.mischen([wahr].concat(draussen.slice(0, p.optionen - 1)));
        richtig = antworten.indexOf(wahr);
      } else if (typ === "wo") {
        var gesucht = api.wahl(szene.filter(function (s) { return s.ding.name; }));
        frage = "Wo war " + gesucht.ding.name + "?";
        richtig = gesucht.platz; gesucht.ziel = true;
      } else if (typ === "wieviel") {
        frage = "Wie viele " + zaehl.mehr + " lagen da?";
        var zahlen = [1, 2, 3, 4, 5].slice(0, Math.max(p.optionen, 4) + 1);
        antworten = zahlen.map(function (z) { return { zahl: z }; });
        richtig = zahl - 1;
      } else if (typ === "hier") {
        var kand = api.mischen(szene.filter(function (s) { return s.ding.name; }));
        weg = kand.slice(0, Math.max(1, Math.min(api.hilfe ? 1 : (p.weg || 1), kand.length - 1)));
        weg.forEach(function (s) { s.weg = true; });
        hierFrage(0);
      } else if (typ === "fehlt") {
        frage = "Was fehlt jetzt?";
        fehlt = api.wahl(szene.filter(function (s) { return s.ding.name; }));
        var bleiben = drin.filter(function (d) { return d !== fehlt.ding; });
        antworten = api.mischen([fehlt.ding].concat(api.mischen(bleiben).slice(0, Math.max(1, p.optionen - 2)), draussen.slice(0, 1)));
        richtig = antworten.indexOf(fehlt.ding);
      } else {
        frage = "Welche Farbe hatte der Farbtopf?";
        var andere = api.mischen(TOEPFE.filter(function (t) { return t !== topf; })).slice(0, p.optionen - 1);
        antworten = api.mischen([topf].concat(andere));
        richtig = antworten.indexOf(topf);
      }

      var phase = "schauen", ab = api.jetzt(), zeit = p.zeit * (api.ohneZeit ? 1.5 : 1) * (api.hilfe ? 1.3 : 1), gewaehlt = -1;
      var nA = typ === "wo" ? p.plaetze : antworten.length;
      var r = api.raster(nA, typ === "wo" ? spalten : nA);
      var cw = TISCH.w / spalten, ch = TISCH.h / zeilen;
      function platzFeld(i) { return { x: TISCH.x + (i % spalten) * cw, y: TISCH.y + Math.floor(i / spalten) * ch, w: cw, h: ch }; }
      function antwortFeld(i) { var w = Math.min(150, 700 / nA), x0 = 400 - nA * w / 2; return { x: x0 + i * w + 6, y: 380, w: w - 12, h: 150 }; }

      api.mitBildern(szene.map(function (s) { return s.ding.src; }), function () { ab = api.jetzt(); api.warte(zeit, function () {
        phase = "dunkel"; ab = api.jetzt(); api.ton("klick");
        api.warte(700, function () {
          phase = typ === "fehlt" ? "fehlt" : "frage"; ab = api.jetzt(); api.sag(frage);
          if (api.auto) api.warte(700, autoAntwort);
        });
      }); });
      function autoAntwort() { if (phase !== "frage" && phase !== "fehlt") return; var i = api.trifft() ? richtig : (richtig + 1) % nA; r.i = i; waehle(i); }
      /* «Was lag hier?»: the next cleared place, or the end of the task */
      function hierWeiter() {
        if (hi + 1 < weg.length) {
          hierFrage(hi + 1); gewaehlt = -1; r.i = 0; phase = "frage"; api.sag(frage);
          if (api.auto) api.warte(700, autoAntwort);
          return;
        }
        var alle = hierRichtig === weg.length;
        phase = "ende";
        fertig({ richtig: alle, anteil: hierRichtig / weg.length, info: { typ: typ, n: nDinge }, wert: alle ? nDinge : 0,
                 pause: alle ? 1200 : 300, stumm: !alle, loesungGezeigt: true });
      }
      function waehle(i) {
        if (phase !== "frage" && phase !== "fehlt") return;
        gewaehlt = i; phase = "loesung";
        var ok = i === richtig, erkl = "";
        if (typ === "hier") {
          var sw = weg[hi];
          if (ok) { sw.zurueck = "gut"; hierRichtig++; api.ton("gut"); api.sag(api.wahl(["Genau!", "Richtig erinnert!", "Gutes Detektiv-Auge!"]) + " Da lag " + sw.ding.name + "."); api.warte(900, hierWeiter); }
          else {
            sw.zurueck = "gezeigt"; erklText = "Hier lag " + sw.ding.name + ". Die richtige Karte hat jetzt einen Stern."; erklAb = api.jetzt(); api.ton("sanft");
            if (api.auto) api.warte(700, weiter);
          }
          return;
        }
        if (!ok) {
          if (typ === "da") erkl = "Auf dem Tisch lag " + antworten[richtig].name + ". Die richtige Karte hat jetzt einen Stern.";
          else if (typ === "wo") erkl = "Der richtige Platz ist jetzt markiert.";
          else if (typ === "wieviel") erkl = zahl === 1 ? "Es war 1 " + zaehl.eins + "." : "Es waren " + zahl + " " + zaehl.mehr + ".";
          else if (typ === "fehlt") erkl = "Es fehlte " + fehlt.ding.name + ".";
          else erkl = "Der Farbtopf war " + topf.f + ".";
        }
        if (ok) { fertig({ richtig: true, info: { typ: typ, n: nDinge }, wert: nDinge, pause: 1700 }); return; }
        erklText = erkl; erklAb = api.jetzt(); api.ton("sanft");   // the solution stays visible; space goes on
        if (api.auto) api.warte(700, weiter);
      }
      var erklText = "", erklAb = 0;
      function weiter() {
        if (!erklText || api.jetzt() - erklAb < 600) return;     // a short moment first: no skipping by a double tap
        erklText = "";
        if (typ === "hier") { hierWeiter(); return; }
        fertig({ richtig: false, info: { typ: typ, n: nDinge }, wert: 0, pause: 300, stumm: true, loesungGezeigt: true });
      }
      api.taste(function (key, e) {
        if (erklText) { if (key === " " && !e.repeat) weiter(); return; }
        if (phase !== "frage" && phase !== "fehlt") return;
        if (key === " ") { if (!e.repeat) waehle(r.i); return; }
        r.bewege(key);
      });
      api.tipp(function (x, y) {
        if (erklText) { weiter(); return; }
        if (phase !== "frage" && phase !== "fehlt") return;
        for (var i = 0; i < nA; i++) { var f = typ === "wo" ? platzFeld(i) : antwortFeld(i); if (api.drin(x, y, f.x, f.y, f.w, f.h)) { r.i = i; waehle(i); return; } }
      });

      function tischMalen(alpha, ohne) {
        api.karte(TISCH.x - 16, TISCH.y - 16, TISCH.w + 32, TISCH.h + 32, { fill: "#B97A45", radius: 22 });
        var ctx = api.ctx;
        ctx.save(); ctx.globalAlpha = 0.25; ctx.strokeStyle = "#3A1D12"; ctx.lineWidth = 2;
        for (var i = 1; i < spalten; i++) { ctx.beginPath(); ctx.moveTo(TISCH.x + i * cw, TISCH.y); ctx.lineTo(TISCH.x + i * cw, TISCH.y + TISCH.h); ctx.stroke(); }
        for (i = 1; i < zeilen; i++) { ctx.beginPath(); ctx.moveTo(TISCH.x, TISCH.y + i * ch); ctx.lineTo(TISCH.x + TISCH.w, TISCH.y + i * ch); ctx.stroke(); }
        ctx.restore();
        if (alpha <= 0) return;
        szene.forEach(function (s) {
          if (ohne && (typeof ohne === "function" ? ohne(s) : s === ohne)) return;
          var f = platzFeld(s.platz), g = Math.min(f.w, f.h) * 0.78;
          ctx.save(); ctx.globalAlpha = alpha; ctx.translate(f.x + f.w / 2, f.y + f.h / 2); ctx.rotate(s.dreh);
          api.bildMalen(s.ding.src, -g / 2, -g / 2, g, g); ctx.restore();
        });
      }
      function antwortMalen(i, o) {
        var f = antwortFeld(i), a = antworten[i];
        api.karte(f.x, f.y, f.w, f.h, { fill: o.fill || "#FFFFFF", fokus: o.fokus, radius: 16 });
        if (a.zahl) api.text(String(a.zahl), f.x + f.w / 2, f.y + f.h / 2, { size: 54, font: "display" });
        else if (a.f) { api.bildMalen(a.src, f.x + 10, f.y + 8, f.w - 20, f.h - 48); api.text(a.f, f.x + f.w / 2, f.y + f.h - 20, { size: 18 }); }
        else api.bildMalen(a.src, f.x + 10, f.y + 10, f.w - 20, f.h - 20);
      }

      function malen(ctx, now) {
        api.hintergrund(BUERO, 0.2);
        if (phase === "schauen") {
          tischMalen(1);
          var rest = Math.max(0, 1 - (now - ab) / zeit);
          api.karte(200, 50, 400, 54, { fill: "#FFF6E1", radius: 27 });
          api.text("Gut hinschauen!", 330, 77, { size: 22, font: "display" });
          ctx.fillStyle = "#3A1D12"; api.rund(450, 70, 130, 16, 8); ctx.fill(); ctx.fillStyle = "#F2B632"; api.rund(452, 72, 126 * rest, 12, 6); ctx.fill();
          api.figur("choc-noir", 56, 592, 112, { src: "images/spiel/dv/cn-lupe.webp" });
          return;
        }
        if (phase === "dunkel") { tischMalen(Math.max(0, 1 - (now - ab) / 300)); ctx.fillStyle = "rgba(20,12,30," + Math.min(0.85, (now - ab) / 300) + ")"; ctx.fillRect(0, 0, api.W, api.H); api.text("Licht aus!", 400, 300, { size: 40, font: "display", farbe: "#FFF6E1" }); return; }
        var zeigLoesung = phase === "loesung";
        if (typ === "wo") {
          tischMalen(zeigLoesung ? 1 : 0);
          for (var i = 0; i < p.plaetze; i++) {
            var f = platzFeld(i);
            if (!zeigLoesung && r.i === i) { ctx.save(); ctx.lineWidth = 6; ctx.strokeStyle = "#FFE14A"; api.rund(f.x + 6, f.y + 6, f.w - 12, f.h - 12, 12); ctx.stroke(); ctx.restore(); }
            if (zeigLoesung && i === richtig) { ctx.save(); ctx.lineWidth = 6; ctx.strokeStyle = "#3A1D12"; api.rund(f.x + 6, f.y + 6, f.w - 12, f.h - 12, 12); ctx.stroke(); ctx.restore(); api.form("stern", f.x + f.w - 18, f.y + 18, 13, "#F2B632", { dicke: 3 }); }
            if (zeigLoesung && i === gewaehlt && i !== richtig) api.form("kreis", f.x + f.w - 18, f.y + 18, 12, "#FBE6AE", { dicke: 3 });
          }
          api.karte(150, 50, 500, 60, { fill: "#FFF6E1", radius: 26 }); api.text(frage, 400, 80, { size: 22, max: 470 });
          return;
        }
        /* «Was lag hier?»: the table lit again (small, on top), the cleared places dashed, the asked one with «?» */
        if (typ === "hier") {
          ctx.save(); ctx.translate(400, 80); ctx.scale(0.55, 0.55); ctx.translate(-400, -TISCH.y);
          tischMalen(1, function (s) { return s.weg && !s.zurueck; });
          weg.forEach(function (s, j) {
            var fw = platzFeld(s.platz);
            if (s.zurueck) {
              ctx.save(); ctx.lineWidth = 8; ctx.strokeStyle = s.zurueck === "gut" ? "#5FA04E" : "#3A1D12"; api.rund(fw.x + 6, fw.y + 6, fw.w - 12, fw.h - 12, 12); ctx.stroke(); ctx.restore();
              if (s.zurueck === "gut") api.form("stern", fw.x + fw.w - 22, fw.y + 22, 18, "#F2B632", { dicke: 4 });
              return;
            }
            var jetzt = j === hi;
            ctx.save(); ctx.setLineDash([16, 12]); ctx.lineWidth = jetzt ? 8 : 5; ctx.strokeStyle = jetzt ? "#FFF6E1" : "rgba(255,246,225,0.55)";
            api.rund(fw.x + 10, fw.y + 10, fw.w - 20, fw.h - 20, 14); ctx.stroke(); ctx.restore();
            if (jetzt) api.text("?", fw.x + fw.w / 2, fw.y + fw.h / 2 + 4, { size: Math.min(fw.w, fw.h) * 0.5, font: "display", farbe: "#FFF6E1" });
          });
          ctx.restore();
          api.karte(160, 300, 480, 56, { fill: "#FFF6E1", radius: 26 }); api.text(frage, 400, 328, { size: 22, max: 450 });
          for (var h2 = 0; h2 < antworten.length; h2++) {
            var fillH = zeigLoesung ? (h2 === richtig ? "#DFF2C8" : h2 === gewaehlt ? "#FFF0C2" : "#FFFFFF") : "#FFFFFF";
            antwortMalen(h2, { fokus: !zeigLoesung && r.i === h2, fill: fillH });
            var fh2 = antwortFeld(h2);
            if (zeigLoesung && h2 === richtig) api.form("stern", fh2.x + fh2.w - 16, fh2.y + 16, 13, "#F2B632", { dicke: 3 });
          }
          return;
        }
        /* the other questions: answers in a row (for «fehlt» the table is lit again, one thing gone) */
        if (typ === "fehlt" || zeigLoesung) {
          ctx.save(); ctx.translate(400, 80); ctx.scale(0.55, 0.55); ctx.translate(-400, -TISCH.y);
          tischMalen(1, zeigLoesung ? null : fehlt);
          if (zeigLoesung && fehlt) { var ff = platzFeld(fehlt.platz); ctx.lineWidth = 8; ctx.strokeStyle = "#3A1D12"; api.rund(ff.x + 6, ff.y + 6, ff.w - 12, ff.h - 12, 12); ctx.stroke(); }
          ctx.restore();
        } else {
          api.figur("choc-noir", 400, 285, 210, { src: "images/spiel/dv/cn-denkt.webp" });
        }
        api.karte(160, 300, 480, 56, { fill: "#FFF6E1", radius: 26 }); api.text(frage, 400, 328, { size: 22, max: 450 });
        for (var k = 0; k < antworten.length; k++) {
          var fill = zeigLoesung ? (k === richtig ? "#DFF2C8" : k === gewaehlt ? "#FFF0C2" : "#FFFFFF") : "#FFFFFF";
          antwortMalen(k, { fokus: !zeigLoesung && r.i === k, fill: fill });
          var fa = antwortFeld(k);
          if (zeigLoesung && k === richtig) api.form("stern", fa.x + fa.w - 16, fa.y + 16, 13, "#F2B632", { dicke: 3 });
        }
      }
      api.zeichne(function (ctx, now) {
        malen(ctx, now);
        if (erklText) {   /* the explanation at the bottom; the solution above stays visible */
          api.karte(20, 540, 760, 56, { fill: "#FFF6E1", radius: 18 });
          api.text(erklText, 400, 560, { size: 15, max: 720 });
          api.text("Weiter: Leertaste oder tippen", 400, 586, { size: 12, farbe: "#7A5A48" });
        }
      });
      api.sag(api.hilfe ? "Schau dir alles auf dem Tisch an. Gleich geht das Licht aus." : "Gut hinschauen …");
    },

    auswertung: function (stats) {
      var arten = {};
      stats.versuche.forEach(function (r) { var a = arten[r.info.typ] = arten[r.info.typ] || [0, 0]; a[1]++; if (r.richtig) a[0]++; });
      var namen = { da: "Was lag da?", wo: "Wo war es?", hier: "Was lag hier?", wieviel: "Wie viele?", fehlt: "Was fehlt?", farbe: "Welche Farbe?" };
      var meist = stats.versuche.reduce(function (m, r) { return r.richtig ? Math.max(m, r.info.n) : m; }, 0);
      return {
        zeilen: [stats.richtig + " von " + stats.n + " Fragen richtig beantwortet."].concat(Object.keys(arten).map(function (k) { return namen[k] + " " + arten[k][0] + " von " + arten[k][1]; })),
        bestes: meist ? { wert: meist, text: "Richtig bei " + meist + " Dingen auf dem Tisch", hoeher: true } : null
      };
    }
  });
})();
