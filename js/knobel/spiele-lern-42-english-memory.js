/* =====================================================================
   Schulzimmer · English · Spiel 42: «Speed Memory»
   Ein Memory auf Zeit mit englisch–deutschen Paaren aus den gewählten
   Units. Zwei Karten umdrehen: passen sie zusammen (dog – Hund), bleiben
   sie offen. Ein falsches Paar gibt 3 Sekunden dazu («+3 s»), damit
   Raten sich nicht lohnt. Die Zeit läuft vorwärts.
   Eine Aufgabe = ein ganzes Brett; eine Runde = 3 Bretter.
   Bestzeit pro Auswahl (Units und Anzahl Paare) in save.englisch.best.
   Schwierigkeit (eine Änderung pro Stufe): mehr Paare, dann auch kurze Sätze.
   ===================================================================== */
(function () {
  "use strict";
  var BC = window.Knobelfabrik, KS = window.KnobelSweet, EH = window.KnobelEnglischHilfe, K = window.KnobelKatalog;
  if (!BC || !KS || !EH || !K || !K.spiel("english-memory")) return;
  var RAUM = K.raum(K.spiel("english-memory").raum), BILD = RAUM.bild;
  var BRETTER = 3, STRAFE = 3000;

  /* short enough for a memory card */
  function passt(e, saetze) {
    if (e.en.indexOf("…") !== -1 || e.de.indexOf("…") !== -1) return false;
    if (e.en.length > 22 || e.de.length > 24) return false;
    return saetze ? true : !e.satz;
  }
  function sek(ms) { return (Math.round(ms / 100) / 10).toFixed(1).replace(".", ",") + " s"; }
  function schluessel(paare, saetze) { return EH.units().join(",") + "|" + paare + (saetze ? "s" : ""); }

  var RUNDE = null;   // { zeiten: [ms] }

  BC.spiel({
    id: "english-memory",
    fokus: "Englische Wörter schnell erkennen",
    intro: ["Ein Memory auf Zeit: Englisch und Deutsch gehören zusammen, zum Beispiel «dog» und «Hund».",
            "Ein falsches Paar gibt 3 Sekunden dazu. Also lieber kurz überlegen als raten!"],
    anleitung: ["Dreh zwei Karten um. Passen sie zusammen, bleiben sie offen.", "Ein falsches Paar: +3 Sekunden."],
    bilder: [BILD],
    stufen: BC.leiter({ paare: 4, saetze: 0 }, [{ paare: 5 }, { paare: 6 }, { paare: 8 }, { saetze: 1 }]),
    runde: { versuche: BRETTER },
    ueben: { versuche: 1 },
    tasten: { pfeile: "alle", leer: "Umdrehen" },

    rundeStart: function (o) { RUNDE = o.zaehlt ? { zeiten: [] } : null; },

    startExtra: function (h) {
      return EH.unitWahl(h, "Eine Runde = " + BRETTER + " Bretter. Deine Bestzeiten werden pro Auswahl gemerkt.");
    },

    versuch: function (api, p, fertig) {
      var paare = api.hilfe ? 3 : api.ueben ? Math.min(4, p.paare) : p.paare;
      var kand = EH.mische(EH.pool(function (e) { return passt(e, p.saetze); }));
      if (kand.length < paare) kand = EH.mische(EH.EINTRAEGE.filter(function (e) { return passt(e, p.saetze); }));
      /* pairs must be unambiguous: no English or German text twice */
      var wahl = [], en = {}, de = {};
      kand.forEach(function (e) {
        if (wahl.length >= paare) return;
        var a = e.en.toLowerCase(), b = e.de.toLowerCase();
        if (en[a] || de[b]) return;
        en[a] = de[b] = true; wahl.push(e);
      });
      paare = wahl.length;
      var karten = [];
      wahl.forEach(function (e, i) { karten.push({ p: i, seite: "en", text: e.en }); karten.push({ p: i, seite: "de", text: e.de }); });
      karten = api.mischen(karten);
      karten.forEach(function (k) { k.offen = false; k.weg = false; });
      var n = karten.length, sp = n <= 8 ? 4 : n <= 10 ? 5 : n <= 12 ? 4 : 4, zeilen = Math.ceil(n / sp);
      var gx = 40, gy = 92, gw = 720, gh = 470, ab = 12;
      var cw = (gw - ab * (sp - 1)) / sp, ch = Math.min(130, (gh - ab * (zeilen - 1)) / zeilen);
      gy += Math.max(0, (gh - (zeilen * ch + (zeilen - 1) * ab)) / 2);
      function feld(i) {
        var c = i % sp, r = Math.floor(i / sp), inZ = Math.min(sp, n - r * sp), x0 = gx + (gw - (inZ * cw + (inZ - 1) * ab)) / 2;
        return { x: x0 + c * (cw + ab), y: gy + r * (ch + ab), w: cw, h: ch };
      }
      var fokus = 0, erste = -1, sperre = false, fehler = 0, strafe = 0, gefunden = 0, start = api.jetzt(), ende = 0, blitz = [];
      var phase = "spiel";

      function zeit() { return (ende || api.jetzt()) - start + strafe; }
      function dreh(i) {
        if (phase !== "spiel" || sperre) return;
        var k = karten[i];
        if (k.weg || k.offen) { api.ton("tick"); return; }
        k.offen = true; api.ton("klick");
        if (erste < 0) { erste = i; return; }
        var a = karten[erste], b = k;
        if (a.p === b.p) {
          a.weg = b.weg = true; gefunden++; erste = -1; api.ton("gut");
          blitz.push({ text: "Pair!", x: feld(i).x + cw / 2, y: feld(i).y, ab: api.jetzt(), gut: true });
          if (gefunden >= paare) fertigMachen();
          return;
        }
        fehler++; strafe += STRAFE; sperre = true; api.ton("sanft");
        blitz.push({ text: "+3 s", x: 640, y: 96, ab: api.jetzt(), gut: false });
        var e1 = erste; erste = -1;
        api.warte(900, function () { karten[e1].offen = false; k.offen = false; sperre = false; });
      }
      function fertigMachen() {
        ende = api.jetzt(); phase = "fertig";
        var t = zeit(), key = schluessel(paare, p.saetze), box = EH.box(), alt = box.best[key];
        var neu = !api.ueben && (!alt || t < alt);
        if (neu) { box.best[key] = t; BC.speichern(); }
        if (RUNDE && !api.ueben) RUNDE.zeiten.push(t);
        fertig({
          richtig: fehler <= Math.floor(paare / 4), anteil: Math.max(0, 1 - fehler / (paare * 1.5)), wert: t,
          info: { zeit: t, fehler: fehler, paare: paare, key: key, neu: neu && !!alt },
          text: (neu && alt ? "Neue Bestzeit! " : "Geschafft! ") + sek(t), pause: 1400
        });
      }

      api.taste(function (key, ev) {
        if (phase !== "spiel") return;
        if (key === " ") { if (!ev.repeat) dreh(fokus); return; }
        var c = fokus % sp, r = Math.floor(fokus / sp), alt = fokus;
        if (key === "ArrowRight" && c < sp - 1 && fokus + 1 < n) fokus++;
        else if (key === "ArrowLeft" && c > 0) fokus--;
        else if (key === "ArrowDown" && fokus + sp < n) fokus += sp;
        else if (key === "ArrowUp" && r > 0) fokus -= sp;
        if (fokus !== alt) api.ton("tick");
      });
      api.tipp(function (x, y) {
        if (phase !== "spiel") return;
        for (var i = 0; i < n; i++) { var f = feld(i); if (api.drin(x, y, f.x, f.y, f.w, f.h)) { fokus = i; dreh(i); return; } }
      });

      api.zeichne(function (ctx, now) {
        api.hintergrund(BILD, 0.6);
        /* the clock */
        api.karte(250, 14, 300, 58, { fill: "#FFF6E1", radius: 18 });
        api.text("Zeit: " + sek(zeit()), 400, 44, { size: 28, font: "display" });
        api.text(gefunden + " von " + paare + " Paaren", 112, 44, { size: 18, platte: true });
        if (fehler) api.text("Strafe: +" + (strafe / 1000) + " s", 688, 44, { size: 18, platte: "#FFE3C4" });
        for (var i = 0; i < n; i++) {
          var f = feld(i), k = karten[i], fk = phase === "spiel" && fokus === i;
          if (!k.offen && !k.weg) {
            api.karte(f.x, f.y, f.w, f.h, { fill: "#2E9C8F", radius: 14, fokus: fk });
            api.form("stern", f.x + f.w / 2, f.y + f.h / 2, Math.min(f.w, f.h) * 0.2, "#F2B632", { dicke: 3 });
            continue;
          }
          var en = k.seite === "en";
          KS.textKarte(api, k.text, f.x, f.y, f.w, f.h, { size: 24, fill: k.weg ? "#DFF2C8" : en ? "#FFFFFF" : "#FFF6E1", fokus: fk });
          api.text(en ? "EN" : "DE", f.x + 18, f.y + 14, { size: 13, farbe: en ? "#2D5FA8" : "#B8452F" });
          if (k.weg) api.form("stern", f.x + f.w - 16, f.y + 14, 10, "#F2B632", { dicke: 2 });
        }
        /* little flying signs: «Pair!» and «+3 s» */
        blitz = blitz.filter(function (b) { return now - b.ab < 1100; });
        blitz.forEach(function (b) {
          var t = (now - b.ab) / 1100, y = b.y - (api.ruhig ? 0 : t * 36);
          ctx.save(); ctx.globalAlpha = 1 - t * t;
          api.text(b.text, b.x, y, { size: b.gut ? 26 : 34, font: "display", platte: b.gut ? "#DFF2C8" : "#FFE3C4" });
          ctx.restore();
        });
      });

      api.sag(api.hilfe ? "Dreh zwei Karten um: Pfeiltasten und Leertaste, oder tippen. Englisch und Deutsch gehören zusammen." :
        "Los! Finde alle " + paare + " Paare. Ein falsches Paar gibt 3 Sekunden dazu.");

      if (api.auto) {
        (function zug() {
          if (phase !== "spiel") return;
          if (sperre) { api.warte(200, zug); return; }
          var offen = karten.map(function (k, i) { return i; }).filter(function (i) { return !karten[i].weg; });
          var a = offen[0], b = -1;
          offen.forEach(function (i) { if (i !== a && karten[i].p === karten[a].p) b = i; });
          if (!api.trifft() && offen.length > 2) b = offen.filter(function (i) { return i !== a && i !== b; })[0];
          dreh(a); api.warte(250, function () { dreh(b); api.warte(350, zug); });
        })();
      }
    },

    auswertung: function (stats) {
      var l = stats.versuche.filter(function (r) { return r.info; });
      if (!l.length) return { zeilen: ["Kein Brett gespielt."], bestes: null };
      var schnell = l.reduce(function (m, r) { return Math.min(m, r.info.zeit); }, Infinity);
      var fehler = l.reduce(function (m, r) { return m + r.info.fehler; }, 0);
      var letzt = l[l.length - 1].info, best = EH.box().best[letzt.key];
      var zeilen = [l.length + (l.length === 1 ? " Brett" : " Bretter") + " gelöst, " + letzt.paare + " Paare pro Brett.",
        "Deine schnellste Zeit in dieser Runde: " + sek(schnell) + "."];
      zeilen.push(fehler ? "Falsche Paare: " + fehler + " (je +3 s)." : "Kein einziges falsches Paar. Stark!");
      if (best) zeilen.push((l.some(function (r) { return r.info.neu; }) ? "Neue Bestzeit für diese Auswahl: " : "Deine Bestzeit für diese Auswahl: ") + sek(best) + " (Units " + EH.units().join(", ") + ").");
      return { zeilen: zeilen, bestes: null };
    }
  });
})();
