/* =====================================================================
   Schulzimmer · English · Spiel 41: «English Words»
   Die Class-vocabulary-Listen der Klasse (Units 1–6, js/knobel/englisch-units.js)
   als Karteikasten, nur mit Tippen und Auswählen (kein Schreiben):
   - Englisch → Deutsch: die richtige Übersetzung wählen
   - Deutsch → Englisch (ab Stufe 3)
   - Bild → englisches Wort (nur wo ein gemaltes Bild genau passt)
   - Sätze: die richtige Übersetzung wählen (ab Stufe 4), einen englischen
     Satz aus Wort-Kärtchen bauen (ab Stufe 5)
   Eine Runde = jeder Eintrag der gewählten Units genau einmal (so viele
   Fragen, wie die Units Einträge haben), plus die falsch beantworteten
   noch einmal. Falsche Antworten kommen aus derselben Unit und sind gleicher Art (Wort
   oder Satz). Karteikasten pro Eintrag (save.englisch.k) wie bei den
   Lernwörtern: «Kann ich!» = an drei verschiedenen Tagen richtig. Eine
   falsch beantwortete Karte kommt in derselben Runde noch einmal.
   ===================================================================== */
(function () {
  "use strict";
  var BC = window.Knobelfabrik, KS = window.KnobelSweet, EH = window.KnobelEnglischHilfe, K = window.KnobelKatalog;
  if (!BC || !KS || !EH || !K || !K.spiel("english-words")) return;
  var RAUM = K.raum(K.spiel("english-words").raum), BILD = RAUM.bild;
  var LOB = ["Great!", "Well done!", "Super!", "Yes!", "Perfect!"];

  /* a sentence that can be built from word cards: no «…», no «/», 3 to max words */
  function woerter(e) { return e.en.split(" "); }
  function baubar(e, max) { return e.satz && e.en.indexOf("…") === -1 && e.en.indexOf("/") === -1 && woerter(e).length >= 3 && woerter(e).length <= max; }
  function gleich(a, b) { return String(a).toLowerCase() === String(b).toLowerCase(); }

  /* wrong answers: same unit and same kind first, never the same text as the right one */
  function falsche(e, feld, n) {
    var aus = [e[feld]], l = [];
    function nimm(liste) {
      EH.mische(liste).forEach(function (x) {
        if (l.length >= n || x.id === e.id || x.satz !== e.satz) return;
        if (aus.some(function (a) { return gleich(a, x[feld]); })) return;
        aus.push(x[feld]); l.push(x[feld]);
      });
    }
    nimm(EH.EINTRAEGE.filter(function (x) { return x.unit === e.unit; }));
    if (l.length < n) nimm(EH.pool());
    if (l.length < n) nimm(EH.EINTRAEGE);
    return l;
  }

  /* the round: every entry of the chosen units once (due ones first), wrong ones come back */
  var RUNDE = null;     // { genutzt: [id], wieder: [{ id, ab }], pos, n }
  function naechste(p, api) {
    var R = RUNDE;
    var neuDa = EH.pool(function (e) { return R.genutzt.indexOf(e.id) === -1; }).length;
    for (var i = 0; i < R.wieder.length; i++) if (R.wieder[i].ab <= R.pos || !neuDa) return { e: EH.eintrag(R.wieder.splice(i, 1)[0].id), wieder: true };
    var pool = EH.pool(function (e) { return R.genutzt.indexOf(e.id) === -1; });
    if (!pool.length) pool = EH.pool();
    var l = EH.faellig(4, pool);
    var e = api.wahl(l.slice(0, Math.min(l.length, 2)));
    R.genutzt.push(e.id);
    return { e: e, wieder: false };
  }

  BC.spiel({
    id: "english-words",
    fokus: "Englische Wörter und Sätze aus deinen Units",
    intro: ["Die Wörter und Sätze aus euren Class-vocabulary-Listen, Unit 1 bis 6.",
            "Du wählst nur aus: Was heisst das auf Deutsch? Wie heisst das auf Englisch? Später baust du auch ganze Sätze."],
    anleitung: ["Lies das Wort und wähl die richtige Übersetzung.", "Pfeiltasten und Leertaste, oder tippen."],
    bilder: [BILD].concat(EH.EINTRAEGE.filter(function (e) { return e.bild; }).map(function (e) { return e.bild; })),
    stufen: BC.leiter({ opt: 3, de2en: 0, bauen: 0, extra: 0 }, [
      { opt: 4 }, { de2en: 1 }, { bauen: 5 }, { bauen: 9 }, { extra: 1 }
    ]),
    stufeOhneSatz: true,             // other kinds of questions, not «harder»: no «Jetzt wird's kniffliger»
    runde: { versuche: 10 },         // replaced in rundeStart: as many questions as the units have entries
    ueben: { versuche: 1 },
    tasten: { pfeile: "alle", leer: "Wählen" },

    rundeStart: function (o) {
      RUNDE = o.zaehlt ? { genutzt: [], wieder: [], pos: 0 } : null;
      if (o.zaehlt && !BC.q("versuche")) o.anzahl = EH.pool().length;      // the whole unit (or units)
    },

    startExtra: function (h) {
      var z = EH.zaehle(EH.pool());
      var w = EH.unitWahl(h, "Eine Runde: alle " + EH.pool().length + " Wörter und Sätze der gewählten Units. «Kann ich!»: " + z.kann + " · Am Üben: " + z.ueben + " · Neu: " + z.neu);
      w.appendChild(h.knopf("Meine Wörter", function () { liste(h); }, "btn--plain bc-chipknopf"));
      return w;
    },

    versuch: function (api, p, fertig) {
      var wahl;
      if (RUNDE && !api.ueben) { wahl = naechste(p, api); RUNDE.pos++; }
      else wahl = { e: api.wahl(EH.pool(function (e) { return !e.satz; })), wieder: false };
      var e = wahl.e, wiederholt = wahl.wieder;

      /* which kind of task */
      var art;
      if (api.hilfe || api.ueben) art = "en2de";
      else if (e.satz) art = p.bauen && baubar(e, p.bauen) && api.rnd() < 0.55 ? "bauen" : (p.de2en && api.rnd() < 0.5 ? "de2en" : "en2de");
      else if (e.bild && (api.rnd() < 0.45 || BC.q("bild"))) art = "bild";     // ?bild=1: always the picture (for testing)
      else art = p.de2en && api.rnd() < 0.5 ? "de2en" : "en2de";

      function ergebnis(ok, extra) {
        if (!api.ueben && !wiederholt) EH.merke(e.id, ok);
        if (!ok && RUNDE && !api.ueben && !wiederholt) { RUNDE.wieder.push({ id: e.id, ab: RUNDE.pos + 2 }); api.mehr(); }
        api.ton(ok ? "gut" : "sanft");
        var r = { richtig: ok, anteil: ok ? 1 : (extra || 0), info: { id: e.id, ok: ok, wieder: wiederholt },
          text: ok ? api.wahl(LOB) : "Not quite.", pause: ok ? 900 : 2200 };
        if (!ok) { r.erklaerung = "«" + e.en + "» heisst «" + e.de + "»."; r.loesung = true; }   // the right card stays marked until «Weiter»
        fertig(r);
      }

      function kopf() {
        var t = "Unit " + e.unit + (wiederholt ? " · Wiederholung" : api.ueben ? " · Übung" : "");
        if (wiederholt) { api.karte(400 - 120, 8, 240, 32, { fill: "#FFE3C4", radius: 16, schatten: false, dicke: 3 }); api.text(t, 400, 24, { size: 17 }); }
        else api.text(t, 400, 24, { size: 17, platte: true });
      }

      if (art === "bauen") return bauen();

      /* ---------- choose the right answer ---------- */
      var feld = art === "en2de" ? "de" : "en", n = e.satz ? Math.min(p.opt, 4) : p.opt;
      var optionen = api.mischen([e[feld]].concat(falsche(e, feld, n - 1)));
      var richtigI = optionen.indexOf(e[feld]), gewaehlt = -1, fertigJa = false;
      var frage = art === "en2de" ? "Was heisst das auf Deutsch?" : "Wie heisst das auf Englisch?";
      var satzLayout = e.satz;
      var L = KS.liste(api, {
        items: optionen.map(function (t) { return { text: t }; }),
        x: 50, y: satzLayout ? 250 : 286, w: 700, h: satzLayout ? 62 : 84, spalten: satzLayout ? 1 : (n === 4 ? 2 : 3), abstand: 14, size: satzLayout ? 21 : 26,
        mark: function (i) { if (gewaehlt < 0) return null; if (i === richtigI) return "gut"; if (i === gewaehlt) return "falsch"; return "aus"; },
        aktiv: function () { return gewaehlt < 0; },
        bei: function (i) {
          if (gewaehlt >= 0) return;
          gewaehlt = i; fertigJa = true;
          ergebnis(i === richtigI);
        }
      });
      api.taste(function (key, ev) { L.taste(key, ev); });
      api.tipp(function (x, y) { L.tipp(x, y); });

      api.zeichne(function () {
        api.hintergrund(BILD, 0.66);
        kopf();
        api.text(frage, 400, 64, { size: 22, platte: true });
        if (art === "bild") {
          api.karte(310, 90, 180, 160, { fill: "#FFFFFF", radius: 18 });
          api.bildMalen(e.bild, 322, 100, 156, 140);
        } else {
          var zeig = art === "en2de" ? e.en : e.de;
          KS.textKarte(api, zeig, 90, 94, 620, e.satz ? 120 : 150, { size: e.satz ? 32 : 46, fill: art === "en2de" ? "#FFFFFF" : "#FFF6E1" });
          api.text(art === "en2de" ? "EN" : "DE", 116, 112, { size: 15, farbe: art === "en2de" ? "#2D5FA8" : "#B8452F" });
        }
        L.male(!fertigJa);
      });

      api.sag(api.hilfe ? "Lies das Wort. Dann wähl die richtige Übersetzung: Pfeiltasten und Leertaste, oder tippen." :
        art === "bild" ? "Was ist auf dem Bild? Wähl das englische Wort." : frage);
      if (api.auto) api.warte(500, function () {
        var z = api.trifft() ? richtigI : (richtigI + 1) % optionen.length;
        L.r.i = z; L.taste(" ", { repeat: false });
      });

      /* ---------- build an English sentence from word cards ---------- */
      function bauen() {
        var ziel = woerter(e), steine = ziel.slice();
        if (p.extra) {
          var andere = EH.EINTRAEGE.filter(function (x) { return x.unit === e.unit && x.satz && x.id !== e.id; });
          var kandidaten = [];
          andere.forEach(function (x) { woerter(x).forEach(function (w) { if (ziel.indexOf(w) === -1 && kandidaten.indexOf(w) === -1) kandidaten.push(w); }); });
          if (kandidaten.length) steine.push(api.wahl(kandidaten));
        }
        for (var v = 0; v < 8; v++) { steine = api.mischen(steine); if (steine.slice(0, ziel.length).join(" ") !== ziel.join(" ")) break; }
        var n = steine.length, benutzt = [], phase = "bauen", fokus = 0, fehler = null;
        var BUT = ["Löschen", "Prüfen"];
        var ctx = api.ctx;
        function breite(t, size) { ctx.save(); ctx.font = "700 " + size * (api.gross ? 1.12 : 1) + "px Andika, Verdana, sans-serif"; var w = ctx.measureText(t).width; ctx.restore(); return w; }
        /* flowing rows of word chips, centred */
        function fluss(liste, y0, size, maxW) {
          var pos = [], zeile = [], zw = 0, y = y0, h = size * 2.1, gap = 10;
          function schliessen() {
            var x = 400 - zw / 2;
            zeile.forEach(function (it) { pos[it.i] = { x: x, y: y, w: it.w, h: h }; x += it.w + gap; });
            zeile = []; zw = 0; y += h + gap;
          }
          liste.forEach(function (t, i) {
            var w = breite(t, size) + 30;
            if (zeile.length && zw + gap + w > maxW) schliessen();
            zw += (zeile.length ? gap : 0) + w; zeile.push({ i: i, w: w });
          });
          if (zeile.length) schliessen();
          return pos;
        }
        var SZ = 24;
        var steinPos = fluss(steine, 286, SZ, 700);
        var unten = steinPos.reduce(function (m, q) { return Math.max(m, q.y + q.h); }, 286);
        var by = Math.min(520, unten + 22);
        function knopfFeld(j) { return { x: 400 - 162 + j * 174, y: by, w: 150, h: 52 }; }
        function gebaut() { return benutzt.map(function (i) { return steine[i]; }); }
        function waehle(i) {
          if (phase !== "bauen") return;
          if (i < n) { if (benutzt.indexOf(i) !== -1) { api.ton("tick"); return; } benutzt.push(i); api.ton("pop"); return; }
          if (BUT[i - n] === "Löschen") { if (benutzt.length) { benutzt.pop(); api.ton("klick"); } else api.ton("tick"); return; }
          pruefe();
        }
        function pruefe() {
          var g = gebaut();
          if (!g.length) { api.sag("Tipp zuerst die Wörter in der richtigen Reihenfolge an."); api.ton("tick"); return; }
          var ok = g.join(" ") === ziel.join(" ");
          if (ok) { phase = "fertig"; ergebnis(true); return; }
          var stimmt = 0; for (var k = 0; k < ziel.length; k++) if (g[k] === ziel[k]) stimmt++;
          fehler = { g: g, stimmt: stimmt };
          phase = "loesung"; api.ton("sanft");
          api.sag("So heisst der Satz richtig. Weiter: Leertaste oder tippen.");
          if (api.auto) api.warte(700, weiter);
        }
        function weiter() {
          if (phase !== "loesung") return;
          phase = "fertig";
          if (!api.ueben && !wiederholt) EH.merke(e.id, false);
          if (RUNDE && !api.ueben && !wiederholt) { RUNDE.wieder.push({ id: e.id, ab: RUNDE.pos + 2 }); api.mehr(); }
          fertig({ richtig: false, anteil: fehler.stimmt / ziel.length * 0.8, info: { id: e.id, ok: false, wieder: wiederholt }, stumm: true, pause: 250, loesungGezeigt: true });   // the sentence was shown with «Weiter»
        }
        api.taste(function (key, ev) {
          if (phase === "loesung") { if (key === " " && !ev.repeat) weiter(); return; }
          if (phase !== "bauen") return;
          if (key === " ") { if (!ev.repeat) waehle(fokus); return; }
          if (key === "ArrowRight" && fokus < n + 1) fokus++;
          else if (key === "ArrowLeft" && fokus > 0) fokus--;
          else if (key === "ArrowDown" && fokus < n) fokus = n + 1;
          else if (key === "ArrowUp" && fokus >= n) fokus = Math.max(0, n - 1);
          else return;
          api.ton("tick");
        });
        api.tipp(function (x, y) {
          if (phase === "loesung") { weiter(); return; }
          if (phase !== "bauen") return;
          for (var i = 0; i < n; i++) { var q = steinPos[i]; if (api.drin(x, y, q.x, q.y, q.w, q.h)) { fokus = i; waehle(i); return; } }
          for (var j = 0; j < 2; j++) { var b = knopfFeld(j); if (api.drin(x, y, b.x, b.y, b.w, b.h)) { fokus = n + j; waehle(n + j); return; } }
        });
        api.zeichne(function () {
          api.hintergrund(BILD, 0.66);
          kopf();
          api.text("Bau den englischen Satz.", 400, 64, { size: 22, platte: true });
          KS.textKarte(api, e.de, 90, 88, 620, 64, { size: 24, fill: "#FFF6E1" });
          api.text("DE", 112, 104, { size: 14, farbe: "#B8452F" });
          /* the sentence being built */
          api.karte(40, 166, 720, 100, { fill: "rgba(255,255,255,0.92)", radius: 16, schatten: false, dicke: 3 });
          if (phase === "loesung") {
            api.text("Du hast gebaut: " + fehler.g.join(" "), 400, 192, { size: 19, max: 680, farbe: "#B8452F" });
            api.text(ziel.join(" "), 400, 236, { size: 26, max: 690, farbe: "#2F6B2A" });
          } else {
            var g = gebaut(), gp = fluss(g.length ? g : ["…"], 180, SZ, 690);
            (g.length ? g : []).forEach(function (t, i) { var q = gp[i]; api.karte(q.x, q.y, q.w, q.h, { fill: "#DCE9FA", radius: 12, schatten: false, dicke: 3 }); api.text(t, q.x + q.w / 2, q.y + q.h / 2 + 1, { size: SZ }); });
            if (!g.length) api.text("Tipp die Wörter der Reihe nach an.", 400, 216, { size: 19, farbe: "#7A5A48", fett: false });
          }
          /* the word cards */
          steine.forEach(function (t, i) {
            var q = steinPos[i], weg = benutzt.indexOf(i) !== -1;
            api.karte(q.x, q.y, q.w, q.h, { fill: weg ? "#E4D6C0" : "#FFFFFF", alpha: weg ? 0.5 : 1, radius: 12, fokus: phase === "bauen" && fokus === i });
            api.text(t, q.x + q.w / 2, q.y + q.h / 2 + 1, { size: SZ, farbe: weg ? "#B79A86" : "#3A1D12" });
          });
          if (phase === "loesung") api.knopf(300, by, 200, 52, "Weiter", { fokus: true, size: 22, fill: "#F2B632" });
          else for (var b = 0; b < 2; b++) { var f = knopfFeld(b); api.knopf(f.x, f.y, f.w, f.h, BUT[b], { fokus: phase === "bauen" && fokus === n + b, size: 20, fill: b === 1 ? "#F2B632" : undefined }); }
        });
        api.sag(api.hilfe ? "Tipp die englischen Wörter in der richtigen Reihenfolge an. Dann «Prüfen»." : "Bau den Satz: Wörter antippen, dann «Prüfen».");
        if (api.auto) {
          var plan = [];
          var folge = ziel.slice(); if (!api.trifft() && folge.length > 2) { var t = folge[0]; folge[0] = folge[1]; folge[1] = t; }
          folge.forEach(function (w) { for (var q = 0; q < n; q++) if (steine[q] === w && plan.indexOf(q) === -1) { plan.push(q); return; } });
          var z = 0;
          (function setzen() {
            if (phase !== "bauen") return;
            if (z < plan.length) { fokus = plan[z]; waehle(plan[z]); z++; api.warte(150, setzen); }
            else api.warte(200, pruefe);
          })();
        }
      }
    },

    auswertung: function (stats) {
      var erste = stats.versuche.filter(function (r) { return r.info && !r.info.wieder; });
      var gleichRichtig = erste.filter(function (r) { return r.info.ok; }).length;
      var nochmal = [];
      erste.forEach(function (r) { if (!r.info.ok) { var x = EH.eintrag(r.info.id); if (x && nochmal.indexOf(x.en) === -1) nochmal.push(x.en); } });
      var z = EH.zaehle(EH.pool());
      var zeilen = [erste.length + (erste.length === 1 ? " Karte" : " Karten") + " geübt, " + gleichRichtig + " davon gleich richtig."];
      if (nochmal.length) zeilen.push("Diese kommen bald wieder: " + nochmal.join(", ") + ".");
      zeilen.push("«Kann ich!» in deinen Units: " + z.kann + " von " + EH.pool().length + ".");
      return { zeilen: zeilen, bestes: null };
    }
  });

  /* ---------- «Meine Wörter»: every entry of the six units with its state (also for parents) ---------- */
  function liste(h) {
    h.karte(function (kasten) {
      var el = h.el, knopf = h.knopf, z = EH.zaehle();
      kasten.className = "bc-karte bc-karte--lernliste";
      kasten.appendChild(el("h2", "bc-titel", "Meine Wörter"));
      kasten.appendChild(el("p", "bc-sprech", "«Kann ich!» heisst: an drei verschiedenen Tagen richtig. Was noch nicht sitzt, kommt öfter dran."));
      var leg = el("p", "bc-lernliste__legende");
      [["kann", "✓ Kann ich! (" + z.kann + ")"], ["ueben", "○ Am Üben (" + z.ueben + ")"], ["neu", "Neu (" + z.neu + ")"]].forEach(function (x) { leg.appendChild(el("span", "bc-lernwort is-" + x[0], x[1])); });
      kasten.appendChild(leg);
      var oben = el("div", "bc-knoepfe"); oben.appendChild(knopf("Zurück", function () { h.zurueck(); }, "is-start")); kasten.appendChild(oben);
      EH.UNITS.forEach(function (u) {
        var sek = el("section", "bc-lernliste__bereich");
        var k = el("div", "bc-lernliste__kopf"); k.appendChild(el("strong", "", "Unit " + u)); sek.appendChild(k);
        var ul = el("ul", "bc-lernliste__woerter");
        EH.EINTRAEGE.filter(function (e) { return e.unit === u; }).forEach(function (e) {
          var zs = EH.zustand(e.id), li = el("li", "bc-lernwort is-" + zs);
          li.appendChild(document.createTextNode((zs === "kann" ? "✓ " : zs === "ueben" ? "○ " : "") + e.en));
          li.title = e.de + " · " + (zs === "kann" ? "Kann ich!" : zs === "ueben" ? "Am Üben" : "Neu");
          ul.appendChild(li);
        });
        sek.appendChild(ul); kasten.appendChild(sek);
      });
      var unten = el("div", "bc-knoepfe"); unten.appendChild(knopf("Zurück", function () { h.zurueck(); }, "")); kasten.appendChild(unten);
    });
  }
})();
