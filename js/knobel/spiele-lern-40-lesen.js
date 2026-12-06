/* =====================================================================
   Schulzimmer · Deutsch · Spiel 40: «Lesen»
   Kurze, selbst geschriebene Texte (js/knobel/lern-lesetexte.js). Zuerst
   wird der Text gelesen (bei langen Texten in Seiten), dann kommt eine
   Frage nach der anderen, immer nur mit Klicken: Auswahl, «stimmt /
   stimmt nicht», Sätze ordnen, oder ein Wort im Text antippen. Den Text
   kann man jederzeit wieder ansehen. «Lösung prüfen» zeigt, ob es stimmt,
   und markiert, wo die Antwort im Text steht.
   Eine Aufgabe = eine Frage; eine Runde = 10 Fragen zu 2 bis 3 Texten.
   Schwierigkeit: Niveau der Texte (kurz → länger, mit Fragen zum Mitdenken).
   ===================================================================== */
(function () {
  "use strict";
  var BC = window.Knobelfabrik, KD = window.KnobelDeutsch, TEXTE = window.KnobelLesetexte;
  if (!BC || !KD || !TEXTE) return;

  var GROESSE = { 1: 27, 2: 25, 3: 24 };
  var RUNDE = null, gelesen = [];

  function waehleText(api, pool, benutzt) {
    var kand = TEXTE.filter(function (t) { return pool.indexOf(String(t.n)) !== -1 && benutzt.indexOf(t.id) === -1; });
    var frisch = kand.filter(function (t) { return gelesen.indexOf(t.id) === -1; });
    var t = api.wahl(frisch.length ? frisch : (kand.length ? kand : TEXTE));
    gelesen.push(t.id); while (gelesen.length > 12) gelesen.shift();
    return t;
  }
  function sauber(s) { return s.replace(/[«»„“"'.,!?:;()]/g, ""); }

  BC.spiel({
    id: "lesen",
    fokus: "Texte lesen und verstehen",
    intro: ["Hier liest du kurze Geschichten und Sachtexte.",
            "Danach beantwortest du Fragen dazu, nur mit Klicken. «Lösung prüfen» zeigt dir, wo die Antwort im Text steht."],
    anleitung: ["Lies den Text in Ruhe. Dann «Fertig gelesen».", "Beantworte die Frage und drück «Lösung prüfen». Mit «Text ansehen» kannst du nachlesen."],
    bilder: [KD.RAUM],
    stufen: BC.leiter({ pool: "1" }, [{ pool: "12" }, { pool: "2" }, { pool: "23" }, { pool: "3" }]),
    runde: { versuche: 10 },
    ueben: { versuche: 1 },
    tasten: { pfeile: "alle", leer: "Wählen" },

    rundeStart: function (o) { RUNDE = o.zaehlt ? { text: null, qi: 0, benutzt: [], nr: 0 } : null; },

    versuch: function (api, p, fertig) {
      /* which text and which question */
      var text, frage, neu = false, fnr = 1;
      if (RUNDE && !api.ueben && !api.hilfe) {
        if (!RUNDE.text || RUNDE.qi >= RUNDE.text.f.length) {
          RUNDE.text = waehleText(api, p.pool, RUNDE.benutzt); RUNDE.benutzt.push(RUNDE.text.id); RUNDE.qi = 0; neu = true;
        }
        text = RUNDE.text; fnr = RUNDE.qi + 1; frage = text.f[RUNDE.qi++];
      } else {
        text = waehleText(api, api.hilfe ? "1" : p.pool, []); neu = true;
        var leicht = text.f.filter(function (q) { return q.t !== "ord"; });
        frage = api.wahl(leicht.length ? leicht : text.f);
        var art = BC.q("frageart");                 // test link: …&phase=ueben&frageart=tipp|ord|mc|sn
        if (art) { var mit = TEXTE.filter(function (t) { return t.f.some(function (q) { return q.t === art; }) && p.pool.indexOf(String(t.n)) !== -1; });
          if (mit.length) { text = api.wahl(mit); frage = text.f.filter(function (q) { return q.t === art; })[0]; } }
        fnr = text.f.indexOf(frage) + 1;
      }
      var SIZE = GROESSE[text.n] || 25;
      /* small screens (phones): bigger letters, the text then simply has more pages */
      var wand = document.getElementById("bc-wand"), breitePx = wand ? wand.getBoundingClientRect().width : 800;
      if (breitePx && breitePx < 560) SIZE += 5;

      /* ---------- the text laid out word by word (for pages, tapping and marking) ---------- */
      function setze(breite, size) {
        var ctx = api.ctx, g = api.gross ? 1.12 : 1, toks = [], pos = 0;
        ctx.save(); ctx.font = "400 " + size * g + "px Andika, Verdana, sans-serif";
        var leer = ctx.measureText(" ").width, x = 0, zeile = 0;
        text.text.split(" ").forEach(function (s) {
          var w = ctx.measureText(s).width;
          if (x > 0 && x + w > breite) { zeile++; x = 0; }
          toks.push({ s: s, start: pos, end: pos + s.length, x: x, w: w, zeile: zeile });
          x += w + leer; pos += s.length + 1;
        });
        ctx.restore();
        return { toks: toks, zeilen: zeile + 1, lh: size * g * 1.42, size: size };
      }
      var belegVon = -1, belegBis = -1;
      if (frage.b) { belegVon = text.text.indexOf(frage.b); belegBis = belegVon + frage.b.length; }
      function imBeleg(t) { return belegVon >= 0 && t.start < belegBis && t.end > belegVon; }

      /* the text card in a box: pages of whole lines */
      function textFlaeche(y, h) {
        var L = setze(692, SIZE), proSeite = Math.max(3, Math.floor((h - 30) / L.lh));
        return { L: L, y: y, h: h, proSeite: proSeite, seiten: Math.ceil(L.zeilen / proSeite) };
      }
      var LESEN = textFlaeche(62, 420), TIPP = textFlaeche(108, 372), LOES = textFlaeche(104, 378);
      var seite = 0;
      function seiteVon(F, tok) { return Math.floor(tok.zeile / F.proSeite); }
      function tokRect(F, t) {
        var z = t.zeile - seite * F.proSeite;
        return { x: 54 + t.x - 3, y: F.y + 22 + z * F.L.lh, w: t.w + 6, h: F.L.lh - 4 };
      }

      /* ---------- state ---------- */
      var phase = neu ? "lesen" : "frage", fokus = 0, wahl = -1, ordnung = [], ergebnis = null;
      var mcItems = null;
      if (frage.t === "mc") mcItems = api.mischen(frage.a.map(function (a, i) { return { text: a, richtig: i === 0 }; }));
      var ordItems = null;
      if (frage.t === "ord") {
        ordItems = frage.s.map(function (s, i) { return { text: s, soll: i }; });
        do { ordItems = api.mischen(ordItems); } while (ordItems.every(function (x, i) { return x.soll === i; }));
      }
      var tippZiele = [];
      if (frage.t === "tipp") TIPP.L.toks.forEach(function (t, i) { if (imBeleg(t) && sauber(t.s) === frage.w) tippZiele.push(i); });

      /* ---------- the fields of each view (for keys and taps) ---------- */
      var felder = [];
      function knopfFeld(x, w, text, tu, o) { o = o || {}; felder.push({ x: x, y: 498, w: w, h: 56, knopf: text, tu: tu, gelb: o.gelb }); }
      function seitenKnoepfe(F) {
        if (F.seiten <= 1) return;
        knopfFeld(30, 64, "◀", function () { if (seite > 0) { seite--; api.ton("klick"); } else api.ton("tick"); });
        knopfFeld(236, 64, "▶", function () { if (seite < F.seiten - 1) { seite++; api.ton("klick"); } else api.ton("tick"); });
      }
      function baue() {
        felder = [];
        if (phase === "lesen" || phase === "text") {
          seitenKnoepfe(LESEN);
          var letzte = seite >= LESEN.seiten - 1;
          if (phase === "lesen") knopfFeld(500, 270, letzte ? "Fertig gelesen" : "Weiterlesen", function () {
            if (!letzte) { seite++; api.ton("klick"); baue(); return; }
            api.ton("pop"); phase = "frage"; seite = 0; fokus = 0; baue(); ansagen();
          }, { gelb: true });
          else knopfFeld(520, 250, "Zur Frage", function () { api.ton("klick"); phase = "frage"; seite = 0; fokus = 0; baue(); }, { gelb: true });
        } else if (phase === "frage") {
          if (frage.t === "mc") mcItems.forEach(function (it, i) {
            felder.push({ x: 60, y: 128 + i * 92, w: 680, h: 78, tu: function () { wahl = i; api.ton("pop"); }, art: "mc", i: i });
          });
          else if (frage.t === "sn") ["stimmt", "stimmt nicht"].forEach(function (s, i) {
            felder.push({ x: 70 + i * 350, y: 170, w: 310, h: 130, tu: function () { wahl = i; api.ton("pop"); }, art: "sn", i: i });
          });
          else if (frage.t === "ord") ordItems.forEach(function (it, i) {
            felder.push({ x: 120, y: 120 + i * 84, w: 620, h: 72, tu: function () {
              var k = ordnung.indexOf(i);
              if (k === -1) { ordnung.push(i); api.ton("pop"); } else { ordnung.splice(k); api.ton("klick"); }
            }, art: "ord", i: i });
          });
          else if (frage.t === "tipp") {
            TIPP.L.toks.forEach(function (t, i) {
              if (seiteVon(TIPP, t) !== seite) return;
              var r = tokRect(TIPP, t);
              felder.push({ x: r.x, y: r.y, w: r.w, h: r.h, tu: function () { wahl = i; api.ton("pop"); }, art: "wort", i: i });
            });
            seitenKnoepfe(TIPP);
          }
          if (frage.t !== "tipp") knopfFeld(30, 240, "Text ansehen", function () { api.ton("klick"); phase = "text"; seite = 0; fokus = 0; baue(); });
          if (frage.t === "ord") knopfFeld(290, 200, "Neu ordnen", function () { ordnung = []; api.ton("klick"); });
          knopfFeld(520, 250, "Lösung prüfen", pruefe, { gelb: true });
        } else if (phase === "loesung") {
          if (frage.t !== "ord") seitenKnoepfe(LOES);
          knopfFeld(520, 250, "Weiter", weiter, { gelb: true });
        }
        if (fokus >= felder.length) fokus = felder.length - 1;
        /* on a new view: focus on the first answer (or the main button) */
      }
      function ansagen() {
        var s = frage.t === "mc" ? "Wähl die richtige Antwort." : frage.t === "sn" ? "Stimmt das, oder stimmt es nicht?" :
          frage.t === "ord" ? "Tipp die Sätze der Reihe nach an: zuerst, was zuerst passiert." : "Such das Wort im Text und tipp es an.";
        api.sag(s + (api.hilfe ? " Dann «Lösung prüfen»." : ""));
        if (api.auto) api.warte(500, autoAntwort);
      }
      function autoAntwort() {
        if (phase !== "frage") return;
        var gut = api.trifft();
        if (frage.t === "mc") wahl = mcItems.map(function (x) { return x.richtig; }).indexOf(gut);
        else if (frage.t === "sn") wahl = (frage.r === gut) ? 0 : 1;
        else if (frage.t === "ord") { ordnung = ordItems.map(function (x, i) { return i; }).sort(function (a, b) { return ordItems[a].soll - ordItems[b].soll; }); if (!gut) { var z = ordnung[0]; ordnung[0] = ordnung[1]; ordnung[1] = z; } }
        else if (frage.t === "tipp") { wahl = gut ? tippZiele[0] : (tippZiele[0] + 2) % TIPP.L.toks.length; seite = seiteVon(TIPP, TIPP.L.toks[wahl]); }
        api.warte(300, pruefe);
      }
      function pruefe() {
        if (phase !== "frage") return;
        var ok, anteil, antwort = "";
        if (frage.t === "ord") {
          if (ordnung.length < ordItems.length) { api.sag("Tipp zuerst alle Sätze der Reihe nach an."); api.ton("tick"); return; }
          var gut = 0; ordnung.forEach(function (idx, pos) { if (ordItems[idx].soll === pos) gut++; });
          ok = gut === ordItems.length; anteil = gut / ordItems.length;
        } else {
          if (wahl < 0) { api.sag(frage.t === "tipp" ? "Tipp zuerst ein Wort im Text an." : "Wähl zuerst eine Antwort."); api.ton("tick"); return; }
          if (frage.t === "mc") { ok = mcItems[wahl].richtig; antwort = frage.a[0]; }
          else if (frage.t === "sn") { ok = (wahl === 0) === frage.r; antwort = frage.r ? "Es stimmt." : "Es stimmt nicht."; }
          else { ok = tippZiele.indexOf(wahl) !== -1; antwort = "«" + frage.w + "»"; }
          anteil = ok ? 1 : 0;
        }
        ergebnis = { ok: ok, anteil: anteil, antwort: antwort };
        phase = "loesung"; fokus = 0; api.ton(ok ? "gut" : "sanft");
        /* show the page where the answer is */
        if (frage.t !== "ord" && belegVon >= 0) {
          var t0 = LOES.L.toks.filter(imBeleg)[0]; seite = t0 ? seiteVon(LOES, t0) : 0;
        } else seite = 0;
        baue(); fokus = felder.length - 1;
        api.sag(ok ? api.wahl(["Richtig!", "Genau!", "Super gelesen!"]) : (frage.t === "ord" ? "Schau, so ist die richtige Reihenfolge." : "Schau, hier steht es im Text."));
        if (api.auto) api.warte(400, weiter);
      }
      function weiter() {
        if (phase !== "loesung") return;
        phase = "fertig";
        fertig({
          richtig: ergebnis.ok, anteil: ergebnis.anteil, wert: text.n,
          info: { text: text.id, art: frage.t, ok: ergebnis.ok, mitdenken: !!frage.s },
          erklaerung: ergebnis.ok ? "" : "Tipp: Lies die Frage genau und such ein wichtiges Wort daraus im Text. Die Antwort steht meistens ganz in der Nähe.",
          stumm: true, pause: 200, loesungGezeigt: true      // the answer was shown in the text with «Weiter»: no second «Weiter»
        });
      }

      api.taste(function (key, e) {
        if (phase === "fertig" || !felder.length) return;
        if (key === " ") { if (!e.repeat && felder[fokus]) felder[fokus].tu(); baueNachTat(); return; }
        var neu2 = KD.nav(felder, fokus, key);
        if (neu2 !== fokus) { fokus = neu2; api.ton("tick"); }
      });
      api.tipp(function (x, y) {
        if (phase === "fertig") return;
        for (var i = 0; i < felder.length; i++) { var f = felder[i]; if (api.drin(x, y, f.x, f.y, f.w, f.h)) { fokus = i; f.tu(); baueNachTat(); return; } }
      });
      /* page buttons change which words can be tapped: rebuild after every action */
      function baueNachTat() { if (phase === "frage" && frage.t === "tipp") { var f = fokus; baue(); fokus = Math.min(f, felder.length - 1); } else if (phase === "lesen" || phase === "text" || phase === "loesung") { var g = fokus; baue(); fokus = Math.min(g, felder.length - 1); } }

      /* ---------- drawing ---------- */
      function karteText(x, y, w, h, s, o) {
        o = o || {};
        api.karte(x, y, w, h, { fill: o.fill || "#FFFFFF", fokus: o.fokus, radius: 16, rand: o.rand, dicke: o.dicke });
        api.text(s, o.links ? x + 20 : x + w / 2, y + h / 2 + 1, { size: o.size || 23, max: w - 36, align: o.links ? "left" : "center", halo: false, font: o.font });
      }
      function zeichneText(F, o) {
        o = o || {};
        var ctx = api.ctx;
        api.karte(30, F.y, 740, F.h, { fill: "#FFFDF5", radius: 18 });
        F.L.toks.forEach(function (t, i) {
          if (seiteVon(F, t) !== seite) return;
          var r = tokRect(F, t);
          if (o.beleg && imBeleg(t)) { ctx.fillStyle = "rgba(255,225,74,0.75)"; ctx.fillRect(r.x - 4, r.y + 2, r.w + 12, r.h - 2); }   // a marker stroke, also over the space
          /* chosen word: white with a thick dark line and a star (no colour before «Lösung prüfen») */
          if (o.gewaehlt === i) { api.karte(r.x - 2, r.y, r.w + 4, r.h, { fill: o.gewaehltFarbe || "#FFFFFF", radius: 8, schatten: false, dicke: o.gewaehltFarbe ? 3 : 5 }); if (!o.gewaehltFarbe) api.form("stern", r.x + r.w + 2, r.y + 2, 8, "#FFFFFF", { dicke: 2 }); }
          if (o.fokusTok === i) { ctx.save(); ctx.lineWidth = 3.5; ctx.strokeStyle = "#3A1D12"; ctx.setLineDash([6, 4]); api.rund(r.x - 5, r.y - 2, r.w + 10, r.h + 4, 9); ctx.stroke(); ctx.restore(); }
          if (o.ziele && o.ziele.indexOf(i) !== -1) { ctx.strokeStyle = "#3A1D12"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(r.x, r.y + r.h - 1); ctx.lineTo(r.x + r.w, r.y + r.h - 1); ctx.stroke(); }
          api.text(t.s, r.x + 3, r.y + r.h / 2 + 1, { size: F.L.size, align: "left", fett: false, halo: false });
        });
        if (F.seiten > 1) api.text("Seite " + (seite + 1) + " von " + F.seiten, 165, 526, { size: 17, platte: true });
      }
      function knoepfe() {
        felder.forEach(function (f, i) {
          if (!f.knopf) return;
          api.knopf(f.x, f.y, f.w, f.h, f.knopf, { fokus: fokus === i, size: f.w < 100 ? 26 : 22, fill: f.gelb ? "#F2B632" : "#FFFFFF" });
        });
      }
      function frageKarte(y, h) {
        api.karte(30, y, 740, h, { fill: "#FFF6E1", radius: 18 });
        api.text(text.titel + " · Frage " + fnr + (frage.s ? " · Mitdenken" : ""), 52, y + 15, { size: 14, align: "left", fett: false, halo: false, farbe: "#6B4A3A" });
        var f = frage.t === "sn" ? "Stimmt das? «" + frage.f + "»" : frage.f;
        api.text(f, 400, y + 24 + (h - 24) / 2, { size: f.length > 55 ? 20 : 24, max: 690, halo: false });
      }

      api.zeichne(function (ctx) {
        api.hintergrund(KD.RAUM, 0.66);
        if (phase === "lesen" || phase === "text") {
          api.text(text.titel, 400, 30, { size: 26, font: "display", platte: true });
          zeichneText(LESEN);
          knoepfe();
          return;
        }
        if (phase === "frage") {
          if (frage.t === "tipp") {
            frageKarte(10, 88);
            var fk = felder[fokus];
            zeichneText(TIPP, { gewaehlt: wahl, fokusTok: fk && fk.art === "wort" ? fk.i : -1 });
            knoepfe();
            return;
          }
          frageKarte(10, 96);
          felder.forEach(function (f, i) {
            /* chosen: thick dark line and a star in the corner, no colour */
            if (f.art === "mc") { karteText(f.x, f.y, f.w, f.h, mcItems[f.i].text, { fokus: fokus === i, dicke: wahl === f.i ? 7 : 4 }); if (wahl === f.i) api.form("stern", f.x + f.w - 22, f.y + 20, 14, "#FFFFFF", { dicke: 3 }); }
            else if (f.art === "sn") {
              karteText(f.x, f.y, f.w, f.h, f.i === 0 ? "stimmt" : "stimmt nicht", { fokus: fokus === i, size: 32, font: "display", dicke: wahl === f.i ? 7 : 4 });
              if (wahl === f.i) api.form("stern", f.x + f.w - 24, f.y + 22, 14, "#FFFFFF", { dicke: 3 });
              api.form(f.i === 0 ? "stern" : "kreuz", f.x + 30, f.y + 30, 13, f.i === 0 ? "#F2B632" : "#E0823A", { dicke: 3 });
            } else if (f.art === "ord") {
              var pos = ordnung.indexOf(f.i);
              karteText(f.x, f.y, f.w, f.h, ordItems[f.i].text, { fokus: fokus === i, size: 21, dicke: pos >= 0 ? 7 : 4 });
              ctx.beginPath(); ctx.arc(76, f.y + f.h / 2, 26, 0, Math.PI * 2); ctx.fillStyle = pos >= 0 ? "#FFFFFF" : "rgba(255,246,225,0.9)"; ctx.fill(); ctx.lineWidth = pos >= 0 ? 6 : 4; ctx.strokeStyle = "#3A1D12"; ctx.stroke();
              api.text(pos >= 0 ? String(pos + 1) : "?", 76, f.y + f.h / 2 + 2, { size: 26, font: "display", halo: false });
            }
          });
          knoepfe();
          return;
        }
        if (phase === "loesung") {
          var e = ergebnis;
          api.karte(30, 8, 740, 86, { fill: e.ok ? "#DFF2C8" : "#FFF0C2", radius: 18 });
          api.form(e.ok ? "stern" : "kreis", 66, 51, 16, e.ok ? "#F2B632" : "#FBE6AE", { dicke: 3 });
          var kopf = e.ok ? "Richtig!" : frage.t === "ord" ? "Fast! So ist die Reihenfolge:" : "Nicht ganz. Richtig ist: " + e.antwort;
          var unter = frage.t === "ord" ? (e.ok ? "Alle Sätze stehen am richtigen Platz." : "Die Sterne zeigen, was schon gestimmt hat.") :
            frage.s ? "Das steht nicht wörtlich da. Dieser Teil hilft dir (gelb):" : "Hier steht es im Text (gelb markiert):";
          api.text(kopf, 96, 36, { size: kopf.length > 46 ? 20 : 24, align: "left", max: 650, halo: false, font: e.ok ? "display" : undefined });
          api.text(unter, 96, 72, { size: 17, align: "left", fett: false, halo: false });
          if (frage.t === "ord") {
            frage.s.forEach(function (s, i) {
              var y = 120 + i * 84, gesetzt = ordnung[i], stimmt = ordItems[gesetzt] && ordItems[gesetzt].soll === i;
              karteText(120, y, 620, 72, s, { fill: "#FFFFFF", size: 21 });
              ctx.beginPath(); ctx.arc(76, y + 36, 26, 0, Math.PI * 2); ctx.fillStyle = "#F2B632"; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = "#3A1D12"; ctx.stroke();
              api.text(String(i + 1), 76, y + 38, { size: 26, font: "display", halo: false });
              if (stimmt) api.form("stern", 726, y + 12, 12, "#F2B632", { dicke: 3 });
            });
          } else {
            zeichneText(LOES, { beleg: true, gewaehlt: frage.t === "tipp" ? wahl : -1, gewaehltFarbe: e.ok ? "#DFF2C8" : "#FFE3C4", ziele: frage.t === "tipp" ? tippZiele : null });
          }
          knoepfe();
        }
      });

      baue();
      if (phase === "lesen") {
        api.sag(api.hilfe ? "Lies den Text in Ruhe. Mit «Fertig gelesen» kommt die Frage." : "Lies den Text: «" + text.titel + "».");
        fokus = felder.length - 1;
        if (api.auto) (function blaettern() {
          if (phase !== "lesen") return;
          api.warte(250, function () { var f = felder[felder.length - 1]; if (f) f.tu(); if (phase === "lesen") baue(); blaettern(); });
        })();
      } else ansagen();
    },

    auswertung: function (stats) {
      var gut = stats.versuche.filter(function (r) { return r.richtig; }).length;
      var texte = [];
      stats.versuche.forEach(function (r) { if (r.info && texte.indexOf(r.info.text) === -1) texte.push(r.info.text); });
      var titel = texte.map(function (id) { var t = TEXTE.filter(function (x) { return x.id === id; })[0]; return t ? "«" + t.titel + "»" : ""; }).filter(Boolean);
      var z = [gut + " von " + stats.n + " Fragen richtig beantwortet."];
      if (titel.length) z.push("Gelesen: " + titel.join(", ") + ".");
      return { zeilen: z, bestes: null };
    }
  });
})();
