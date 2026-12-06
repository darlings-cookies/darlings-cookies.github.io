/* =====================================================================
   Schulzimmer · English · Spiel 43: «English Reading»
   Kurze englische Texte (js/knobel/englisch-lesen.js, 3 pro Unit) mit
   Fragen, die man nur antippt: Auswahl, «right / wrong», ein Wort im Text
   antippen, drei Sätze in die richtige Reihenfolge bringen.
   Antippen = prüfen. Falsch: «Try again!», die falsche Antwort wird
   durchgestrichen und das Kind versucht es nochmal (keine Lösung sofort).
   Erst nach drei falschen Versuchen (Wort antippen, Reihenfolge) zeigt
   das Spiel die Lösung. Richtig: die Stelle im Text leuchtet gelb, «Weiter».
   Eine Aufgabe = eine Frage; eine Runde = 10 Fragen (2–3 Texte).
   Die Frage gibt es auch auf Deutsch («Deutsch»-Knopf).
   Nur die Texte der Stufen lv 2 und 3 (die Lehrerin wollte diese
   Schwierigkeit): Stufe 1 = lv 2, Stufe 2 = lv 2 und 3. Ohne deutsche Hilfe.
   ===================================================================== */
(function () {
  "use strict";
  var BC = window.Knobelfabrik, KS = window.KnobelSweet, EH = window.KnobelEnglischHilfe, K = window.KnobelKatalog, TEXTE = window.KnobelEnglischLesen;
  if (!BC || !KS || !EH || !K || !TEXTE || !K.spiel("english-reading")) return;
  var RAUM = K.raum(K.spiel("english-reading").raum), BILD = RAUM.bild;
  var PRO_RUNDE = 10, MIN_LV = 2, VERSUCHE = 3;
  var LOB = ["Right!", "Great!", "Well done!", "Yes!"];

  function norm(w) { return String(w).toLowerCase().replace(/^[“”"«»(]+|[“”"«».,!?:;)]+$/g, ""); }
  function texteDa() { var u = EH.units(); return TEXTE.filter(function (t) { return u.indexOf(t.unit) !== -1; }); }
  function waehleText(lv, api) {
    var g = EH.box().gelesen, l = texteDa().filter(function (t) { return t.lv >= MIN_LV && t.lv <= lv; });
    if (!l.length) l = texteDa().filter(function (t) { return t.lv >= MIN_LV; });
    if (!l.length) l = TEXTE.filter(function (t) { return t.lv >= MIN_LV; });
    l = api.mischen(l).sort(function (a, b) {
      var ga = g[a.id] || 0, gb = g[b.id] || 0;
      if (!ga !== !gb) return ga ? 1 : -1;                    // unread first
      if (a.lv !== b.lv) return b.lv - a.lv;                   // then the hardest allowed level
      return ga - gb;                                          // then the longest ago
    });
    return l[0];
  }

  var RUNDE = null;   // { text, qi, texte: [titel] }

  BC.spiel({
    id: "english-reading",
    fokus: "Englische Texte lesen und verstehen",
    intro: ["Kurze englische Texte mit den Wörtern aus deinen Units.",
            "Lies den Text. Dann beantworte die Fragen, nur mit Antippen. Danach siehst du, wo die Antwort im Text steht."],
    anleitung: ["Lies den Text in Ruhe.", "Dann tipp die richtige Antwort an. «Deutsch» zeigt die Frage auf Deutsch."],
    bilder: [BILD],
    stufen: BC.leiter({ lv: 2, de: 0 }, [{ lv: 3 }]),
    stufeOhneSatz: true,             // no «Jetzt wird's kniffliger»
    runde: { versuche: PRO_RUNDE },
    ueben: { versuche: 1 },
    tasten: { pfeile: "alle", leer: "Wählen" },

    rundeStart: function (o) { RUNDE = o.zaehlt ? { text: null, qi: 0, texte: [] } : null; },

    startExtra: function (h) {
      var da = texteDa(), g = EH.box().gelesen;
      var gelesen = da.filter(function (t) { return g[t.id]; }).length;
      return EH.unitWahl(h, da.length + " Texte in deinen Units, " + gelesen + " davon schon gelesen.");
    },

    versuch: function (api, p, fertig) {
      var text, frage;
      if (RUNDE && !api.ueben) {
        if (!RUNDE.text || RUNDE.qi >= RUNDE.text.fragen.length || RUNDE.text.lv > p.lv) {
          RUNDE.text = waehleText(p.lv, api); RUNDE.qi = 0;
          EH.box().gelesen[RUNDE.text.id] = Date.now(); BC.speichern();
          RUNDE.texte.push(RUNDE.text.titel);
        }
        text = RUNDE.text; frage = text.fragen[RUNDE.qi++];
      } else {
        text = api.wahl(TEXTE.filter(function (t) { return t.lv === MIN_LV; }));
        frage = text.fragen.filter(function (f) { return f.t === "mc"; })[0];
      }
      var deutsch = !!p.de || api.hilfe;
      var phase = "frage", ok = null, gewaehlt = -1, ctx = api.ctx;
      var fehlversuche = 0, weg = {}, nochmal = false;        // wrong tries: crossed-out answers, «Try again!»

      var L = null, items = [], richtigI = -1, reihe = [], lob = api.wahl(LOB);
      if (frage.t === "mc") {
        var a = frage.a.map(function (t, i) { return { t: t, ok: i === frage.r }; });
        a = api.mischen(a);
        items = a.map(function (x) { return { text: x.t }; });
        richtigI = a.map(function (x) { return x.ok; }).indexOf(true);
      } else if (frage.t === "rw") {
        items = [{ text: "✓ right" }, { text: "✗ wrong" }];
        richtigI = frage.r ? 0 : 1;
      } else if (frage.t === "order") {
        var ord = frage.s.map(function (s, i) { return { s: s, i: i }; });
        for (var t = 0; t < 6; t++) { ord = api.mischen(ord); if (ord.some(function (o, k) { return o.i !== k; })) break; }
        items = ord.map(function (o) { return { text: o.s, nr: o.i }; });
      }
      var lang = items.some(function (it) { return it.text.length > 22; });
      var SP = frage.t === "order" || lang ? 1 : Math.max(1, items.length);
      var ZEILE = SP === 1 ? 50 : 64;
      var ANTW = frage.t === "tap" ? 44 : SP === 1 ? items.length * ZEILE + (items.length - 1) * 10 : ZEILE;
      /* ---------- the text, laid out word by word (so words can be tapped and marked) ---------- */
      var woerter = text.text.split(" "), start = [], pos = 0;
      woerter.forEach(function (w) { start.push(pos); pos += w.length + 1; });
      var S = 21, LH, toks;
      function messen(size) { ctx.save(); ctx.font = "700 " + size * (api.gross ? 1.12 : 1) + "px Andika, Verdana, sans-serif"; var m = woerter.map(function (w) { return ctx.measureText(w).width; }), sp = ctx.measureText(" ").width; ctx.restore(); return { m: m, sp: sp }; }
      function setzen(size) {
        var mm = messen(size), x = 44, y = 0, l = [], maxX = 756, lh = size * (api.gross ? 1.12 : 1) * 1.42;
        woerter.forEach(function (w, i) {
          if (x + mm.m[i] > maxX && x > 44) { x = 44; y++; }
          l.push({ x: x, zeile: y, w: mm.m[i] }); x += mm.m[i] + mm.sp;
        });
        return { l: l, zeilen: y + 1, lh: lh };
      }
      var TEXTMAX = 600 - 10 - 48 - 20 - 10 - 74 - 12 - ANTW;          // everything the question and answers do not need
      for (S = 27; S >= 15; S--) { var v = setzen(S); toks = v.l; LH = v.lh; if (v.zeilen * LH <= TEXTMAX) break; }
      var zeilen = toks.reduce(function (m, t) { return Math.max(m, t.zeile + 1); }, 0);
      var TY = 48, textH = zeilen * LH + 20;
      function tokRect(i) { var t = toks[i]; return { x: t.x - 3, y: TY + 10 + t.zeile * LH, w: t.w + 6, h: LH }; }
      /* which words belong to the place in the text (beleg) */
      function belegWoerter() {
        var b = frage.beleg, out = [];
        if (frage.t === "tap") { woerter.forEach(function (w, i) { if (norm(w) === frage.wort) out.push(i); }); return out; }
        if (frage.t === "order") b = null;
        if (!b) {
          if (frage.t === "order") frage.s.forEach(function (s) { var k = text.text.indexOf(s); if (k >= 0) woerter.forEach(function (w, i) { if (start[i] >= k && start[i] < k + s.length) out.push(i); }); });
          return out;
        }
        var k = text.text.indexOf(b);
        if (k < 0) return out;
        woerter.forEach(function (w, i) { var a = start[i], e = a + w.length; if (e > k && a < k + b.length) out.push(i); });
        return out;
      }

      /* ---------- the question and the answers ---------- */
      var QY = TY + textH + 10, QH = 74;
      var AY = QY + QH + 12;
      var DK = { x: 652, y: QY + 6, w: 112, h: 40 };          // the «Deutsch» button (after the answer: «Weiter» there)
      var oben = false;                                        // keyboard: focus on the «Deutsch» button
      if (items.length) {
        var sp = SP, hoch = ZEILE;
        L = KS.liste(api, {
          items: items, x: 50, y: AY, w: 700, h: hoch, spalten: sp, abstand: 10, size: 22,
          aktiv: function () { return phase === "frage" && !oben; },
          mark: function (i) {
            if (frage.t === "order") {
              var k = reihe.indexOf(i);
              if (phase !== "frage") return items[i].nr === reihe.indexOf(i) ? "gut" : "falsch";
              return k >= 0 ? "an" : null;
            }
            if (phase === "frage") return weg[i] ? "falsch" : null;
            if (i === richtigI) return "gut"; return "aus";
          },
          bei: function (i) {
            if (frage.t === "order") {
              var k = reihe.indexOf(i);
              if (k >= 0) reihe = reihe.slice(0, k); else reihe.push(i);
              api.ton(k >= 0 ? "klick" : "pop");
              if (reihe.length === items.length) pruefe();
              return;
            }
            if (weg[i]) { api.ton("tick"); return; }
            gewaehlt = i; pruefe();
          }
        });
      }
      var tapFokus = 0;                                         // tap questions: the focused word
      /* right on the 1st try = 1, 2nd = 0.5, later = 0.25; wrong: try again, the solution only after 3 wrong tries */
      function pruefe() {
        var gut;
        if (frage.t === "order") gut = reihe.every(function (it, k) { return items[it].nr === k; });
        else if (frage.t === "tap") gut = norm(woerter[gewaehlt]) === frage.wort;
        else gut = gewaehlt === richtigI;
        if (gut) { ok = fehlversuche === 0; ergebnis(true, fehlversuche === 1 ? 0.5 : 0.25); return; }
        fehlversuche++;
        var auswahl = frage.t === "mc" || frage.t === "rw";
        if (!auswahl && fehlversuche >= VERSUCHE) { ok = false; ergebnis(false, 0); return; }
        /* try again */
        if (auswahl) weg[gewaehlt] = true;
        else if (frage.t === "tap") weg["w" + gewaehlt] = true;
        else reihe = [];
        nochmal = true; api.ton("sanft");
        api.sag("Nicht ganz. Versuch es nochmal!" + (frage.t === "order" ? " Tipp die Sätze nochmal der Reihe nach an." : ""));
        if (api.auto) api.warte(500, autoZug);
      }
      function ergebnis(gut, teil) {
        phase = "geprueft"; nochmal = false; api.ton(gut ? "gut" : "sanft");
        api.sag(gut ? lob + " Gelb siehst du, wo es im Text steht." : "Gelb siehst du, wo die Antwort im Text steht. Weiter: Leertaste oder tippen.");
        ergebnis.teil = teil;
        if (api.auto) api.warte(600, weiter);
      }
      function weiter() {
        if (phase !== "geprueft") return;
        phase = "fertig";
        fertig({ richtig: ok, anteil: ok ? 1 : (ergebnis.teil || 0), info: { text: text.id, t: frage.t, ok: ok, versuche: fehlversuche + 1 }, stumm: true, pause: 200, loesungGezeigt: true });   // the answer was shown with «Weiter»
      }
      var WK = { x: 600, y: QY + 12, w: 164, h: 50 };

      api.taste(function (key, ev) {
        if (phase === "geprueft") { if (key === " " && !ev.repeat) weiter(); return; }
        if (phase !== "frage") return;
        if (oben) {
          if (key === " ") { if (!ev.repeat) { deutsch = !deutsch; api.ton("klick"); } return; }
          if (key === "ArrowDown") { oben = false; api.ton("tick"); }
          return;
        }
        if (frage.t === "tap") {
          if (key === " ") { if (!ev.repeat) { if (weg["w" + tapFokus]) { api.ton("tick"); return; } gewaehlt = tapFokus; pruefe(); } return; }
          var t = toks[tapFokus], alt = tapFokus;
          if (key === "ArrowRight" && tapFokus < woerter.length - 1) tapFokus++;
          else if (key === "ArrowLeft" && tapFokus > 0) tapFokus--;
          else if (key === "ArrowUp" || key === "ArrowDown") {
            var ziel = t.zeile + (key === "ArrowUp" ? -1 : 1);
            if (ziel < 0) { oben = true; api.ton("tick"); return; }
            var best = -1, bd = 1e9;
            toks.forEach(function (q, i) { if (q.zeile === ziel) { var d = Math.abs(q.x + q.w / 2 - (t.x + t.w / 2)); if (d < bd) { bd = d; best = i; } } });
            if (best >= 0) tapFokus = best;
          }
          if (tapFokus !== alt) api.ton("tick");
          return;
        }
        if (key === "ArrowUp" && L && L.r.i < SP) { oben = true; api.ton("tick"); return; }
        if (L) L.taste(key, ev);
      });
      api.tipp(function (x, y) {
        if (phase === "geprueft") { weiter(); return; }
        if (phase !== "frage") return;
        if (api.drin(x, y, DK.x, DK.y, DK.w, DK.h)) { deutsch = !deutsch; api.ton("klick"); return; }
        if (frage.t === "tap") {
          for (var i = 0; i < woerter.length; i++) { var r = tokRect(i); if (api.drin(x, y, r.x, r.y, r.w, r.h)) { tapFokus = i; if (weg["w" + i]) { api.ton("tick"); return; } gewaehlt = i; pruefe(); return; } }
          return;
        }
        if (L) { oben = false; L.tipp(x, y); }
      });

      api.zeichne(function () {
        api.hintergrund(BILD, 0.72);
        api.text("Unit " + text.unit + " · " + text.titel, 400, 26, { size: 19, platte: true });
        /* the text */
        api.karte(24, TY, 752, textH, { fill: "#FFFDF5", radius: 18 });
        var gelb = phase !== "frage" ? belegWoerter() : [];
        gelb.forEach(function (i) { var r = tokRect(i); api.rund(r.x, r.y + 2, r.w + 4, r.h - 4, 6); ctx.fillStyle = frage.t === "tap" ? "#DFF2C8" : "#FFE14A"; ctx.fill(); });
        if (frage.t === "tap") Object.keys(weg).forEach(function (k) {            // words tapped wrongly: crossed out
          var rr = tokRect(Number(k.slice(1))); api.rund(rr.x, rr.y + 2, rr.w + 4, rr.h - 4, 6); ctx.fillStyle = "#FFD3A8"; ctx.fill();
          ctx.save(); ctx.strokeStyle = "#9A4A1E"; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(rr.x + 2, rr.y + rr.h / 2 + 1); ctx.lineTo(rr.x + rr.w + 2, rr.y + rr.h / 2 + 1); ctx.stroke(); ctx.restore();
        });
        if (frage.t === "tap" && phase === "frage" && !oben) {        // the focused word: a neutral dark ring (no colour)
          var fr = tokRect(tapFokus); ctx.save(); ctx.lineWidth = 3.5; ctx.strokeStyle = "#3A1D12"; api.rund(fr.x - 1, fr.y + 1, fr.w + 6, fr.h - 2, 7); ctx.stroke(); ctx.restore();
        }
        woerter.forEach(function (w, i) { var q = toks[i]; api.text(w, q.x, TY + 10 + q.zeile * LH + LH / 2, { size: S, align: "left" }); });
        /* the question */
        api.karte(24, QY, 752, QH, { fill: phase === "frage" ? "#FFF6E1" : ok ? "#DFF2C8" : "#FFE3C4", radius: 16 });   // after the answer: green or orange
        var qText = (frage.t === "rw" ? "Right or wrong? " : "") + frage.q, zweite = phase !== "frage" || deutsch;
        api.text(qText, 40, zweite ? QY + 25 : QY + 37, { size: qText.length > 48 ? 18 : 22, align: "left" });
        if (phase !== "frage") api.text(ok ? "★ " + lob : fehlversuche && ergebnis.teil ? "★ " + lob + " Schau, wo es steht (gelb)." : "Not quite. Schau, was gelb ist.", 40, QY + 56, { size: 19, align: "left", font: "display", farbe: ok || ergebnis.teil ? "#2F6B2A" : "#9A4A1E" });
        else if (nochmal) api.text("Not quite. Try again! (Versuch es nochmal.)", 40, QY + 56, { size: 19, align: "left", font: "display", farbe: "#9A4A1E" });
        else if (deutsch) api.text((frage.t === "rw" ? "Stimmt das? " : "") + frage.qde, 40, QY + 56, { size: 17, align: "left", farbe: "#7A4A2A", fett: false, max: 600 });
        if (phase === "frage") api.knopf(DK.x, DK.y, DK.w, DK.h, deutsch ? "Deutsch ✓" : "Deutsch", { fokus: phase === "frage" && oben, size: 17 });
        /* the answers */
        if (frage.t === "tap") {
          if (phase === "frage") api.text(nochmal ? "Try again! Tipp ein anderes Wort an." : "Tipp das Wort im Text an.", 400, AY + 26, { size: 20, platte: true });
          else api.text(ergebnis.teil || ok ? "Right! «" + frage.wort + "»" : "Das Wort ist «" + frage.wort + "».", 400, AY + 26, { size: 22, platte: ergebnis.teil || ok ? "#DFF2C8" : "#FFE3C4" });
        } else if (L) {
          L.male(phase === "frage" && !oben);
          if (frage.t === "order") items.forEach(function (it, i) {
            var k = reihe.indexOf(i), f = L.feld(i);
            if (k >= 0 || phase !== "frage") api.text(String(phase === "frage" ? k + 1 : it.nr + 1), f.x - 22, f.y + f.h / 2, { size: 24, font: "display", platte: true });
          });
        }
        if (phase === "geprueft") {
          api.knopf(WK.x, WK.y, WK.w, WK.h, "Weiter", { fokus: true, size: 22, fill: "#F2B632" });
        }
      });

      api.sag(api.hilfe ? "Lies den Text. Dann tipp die richtige Antwort an. Mit «Deutsch» siehst du die Frage auf Deutsch." :
        frage.t === "tap" ? "Tipp das Wort im Text an." : frage.t === "order" ? "Tipp die Sätze in der richtigen Reihenfolge an." : "Lies und tipp die Antwort an.");

      function autoZug() {
        if (phase !== "frage") return;
        var gut = api.trifft() || fehlversuche > 0;
        if (frage.t === "tap") {
          var ziel = -1; woerter.forEach(function (w, i) { if (ziel < 0 && norm(w) === frage.wort) ziel = i; });
          gewaehlt = gut ? ziel : (ziel + 1) % woerter.length; tapFokus = gewaehlt; pruefe();
        } else if (frage.t === "order") {
          var folge = [0, 1, 2].map(function (k) { return items.map(function (it) { return it.nr; }).indexOf(k); });
          if (!gut) { var x = folge[0]; folge[0] = folge[1]; folge[1] = x; }
          folge.forEach(function (i) { L.r.i = i; L.taste(" ", { repeat: false }); });
        } else {
          L.r.i = gut ? richtigI : (richtigI + 1) % items.length; L.taste(" ", { repeat: false });
        }
      }
      if (api.auto) api.warte(700, autoZug);
    },

    auswertung: function (stats) {
      var l = stats.versuche.filter(function (r) { return r.info; });
      var gut = l.filter(function (r) { return r.info.ok; }).length;
      var zeilen = [l.length + (l.length === 1 ? " Frage" : " Fragen") + " beantwortet, " + gut + " davon gleich beim ersten Versuch richtig."];
      if (RUNDE && RUNDE.texte.length) zeilen.push("Gelesen: " + RUNDE.texte.map(function (t) { return "«" + t + "»"; }).join(", ") + ".");
      var da = texteDa(), g = EH.box().gelesen;
      zeilen.push("Texte in deinen Units: " + da.filter(function (t) { return g[t.id]; }).length + " von " + da.length + " gelesen.");
      return { zeilen: zeilen, bestes: null };
    }
  });
})();
