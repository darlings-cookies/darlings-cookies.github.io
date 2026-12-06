/* =====================================================================
   Schulzimmer: das «Speed Memory» für «Speed Memory» (English),
   «Einmaleins-Memory» und «Dividieren-Memory». Geladen nach kern.js.

   Alle Karten liegen offen: nichts umdrehen, nichts auswendig merken.
   Zwei Karten antippen, die zusammengehören (dog – Hund, 3 · 4 – 12).
   Passen sie, werden sie grün und sind fertig. Ein falsches Paar gibt
   3 Sekunden dazu («+3 s»), damit Raten sich nicht lohnt.
   Zwei Karten derselben Seite (zweimal Englisch, zweimal eine Rechnung)
   sind kein Fehler: die neue Karte ist dann einfach gewählt.
   Gewählt = weisse Karte mit dickem Rand und einem Stern in der Ecke
   (keine Farbe, die etwas bedeuten könnte).
   Eine Aufgabe = ein Brett; nach jedem Brett zeigt das Spiel die Zeit und
   fragt «Bereit für das nächste Memory?» (wartet auf das Kind).

   window.KnobelSpeedMemory = {
     BRETTER, STRAFE, sek(ms),
     brett(api, p, fertig, cfg)   cfg: { paare: [{ a, b, la, lb }], key, best (Objekt für
                                  Bestzeiten), runde ({ zeiten: [] } oder null), lob: "Paar!",
                                  sag, farbeA, farbeB }
     auswertung(stats, best, zusatz)  die Zeilen der Ergebniskarte
   }
   ===================================================================== */
(function () {
  "use strict";
  var BC = window.Knobelfabrik, KS = window.KnobelSweet;
  if (!BC || !KS) return;
  var BRETTER = 3, STRAFE = 3000;

  function sek(ms) { return (Math.round(ms / 100) / 10).toFixed(1).replace(".", ",") + " s"; }

  function brett(api, p, fertig, cfg) {
    var karten = [];
    cfg.paare.forEach(function (x, i) {
      karten.push({ p: i, seite: "a", text: x.a, label: x.la || "" });
      karten.push({ p: i, seite: "b", text: x.b, label: x.lb || "" });
    });
    karten = api.mischen(karten);
    karten.forEach(function (k) { k.weg = false; });
    var paare = cfg.paare.length, n = karten.length;
    var sp = n <= 8 ? 4 : n <= 10 ? 5 : 4, zeilen = Math.ceil(n / sp);
    var gx = 40, gy = 92, gw = 720, gh = 476, ab = 14;
    var cw = (gw - ab * (sp - 1)) / sp, ch = Math.min(124, (gh - ab * (zeilen - 1)) / zeilen);
    gy += Math.max(0, (gh - (zeilen * ch + (zeilen - 1) * ab)) / 2);
    function feld(i) {
      var c = i % sp, r = Math.floor(i / sp), inZ = Math.min(sp, n - r * sp), x0 = gx + (gw - (inZ * cw + (inZ - 1) * ab)) / 2;
      return { x: x0 + c * (cw + ab), y: gy + r * (ch + ab), w: cw, h: ch };
    }
    var fokus = 0, erste = -1, sperre = false, fehler = 0, strafe = 0, gefunden = 0, start = api.jetzt(), ende = 0, blitz = [];
    var rot = [], rotBis = 0, phase = "spiel";

    function zeit() { return (ende || api.jetzt()) - start + strafe; }
    function waehle(i) {
      if (phase !== "spiel" || sperre) return;
      var k = karten[i];
      if (k.weg) { api.ton("tick"); return; }
      if (erste === i) { erste = -1; api.ton("klick"); return; }            // tapped again: not chosen any more
      if (erste < 0 || karten[erste].seite === k.seite) { erste = i; api.ton("pop"); return; }   // same side: just choose this one
      var a = karten[erste];
      if (a.p === k.p) {
        a.weg = k.weg = true; gefunden++; erste = -1; api.ton("gut");
        blitz.push({ text: cfg.lob || "Paar!", x: feld(i).x + cw / 2, y: feld(i).y, ab: api.jetzt(), gut: true });
        if (gefunden >= paare) fertigMachen();
        else if (karten[fokus].weg) naechsterFokus();
        return;
      }
      fehler++; strafe += STRAFE; api.ton("sanft");
      rot = [erste, i]; rotBis = api.jetzt() + 700; erste = -1; sperre = true;
      blitz.push({ text: "+3 s", x: 640, y: 96, ab: api.jetzt(), gut: false });
      api.warte(450, function () { sperre = false; });
    }
    function naechsterFokus() {
      for (var d = 1; d < n; d++) { var j = (fokus + d) % n; if (!karten[j].weg) { fokus = j; return; } }
    }
    function fertigMachen() {
      ende = api.jetzt(); phase = "fertig";
      var t = zeit(), alt = cfg.best[cfg.key];
      var neu = !api.ueben && (!alt || t < alt);
      if (neu) { cfg.best[cfg.key] = t; BC.speichern(); }
      if (cfg.runde && !api.ueben) cfg.runde.zeiten.push(t);
      var satz = (fehler ? fehler + (fehler === 1 ? " falsches Paar" : " falsche Paare") + " (+" + (fehler * STRAFE / 1000) + " s). " : "Ohne ein falsches Paar! ") +
        (api.ueben || api.hilfe ? "Bereit? Jetzt kommt die richtige Runde mit " + BRETTER + " Memorys." : "Bereit für das nächste Memory?");
      fertig({
        richtig: fehler <= Math.floor(paare / 4), anteil: Math.max(0, 1 - fehler / (paare * 1.5)), wert: t,
        info: { zeit: t, fehler: fehler, paare: paare, key: cfg.key, neu: neu && !!alt },
        text: (neu && alt ? "Neue Bestzeit! " : "Geschafft! ") + sek(t), pause: 1100,
        /* the engine shows this card between memorys (not after the last one of the round) */
        frage: { titel: (neu && alt ? "Neue Bestzeit: " : "Deine Zeit: ") + sek(t), satz: satz, knopf: "Ja, los!" }
      });
    }

    api.taste(function (key, ev) {
      if (phase !== "spiel") return;
      if (key === " ") { if (!ev.repeat) waehle(fokus); return; }
      var c = fokus % sp, r = Math.floor(fokus / sp), alt = fokus;
      if (key === "ArrowRight" && c < sp - 1 && fokus + 1 < n) fokus++;
      else if (key === "ArrowLeft" && c > 0) fokus--;
      else if (key === "ArrowDown" && fokus + sp < n) fokus += sp;
      else if (key === "ArrowUp" && r > 0) fokus -= sp;
      if (fokus !== alt) api.ton("tick");
    });
    api.tipp(function (x, y) {
      if (phase !== "spiel") return;
      for (var i = 0; i < n; i++) { var f = feld(i); if (api.drin(x, y, f.x, f.y, f.w, f.h)) { fokus = i; waehle(i); return; } }
    });

    api.zeichne(function (ctx, now) {
      api.hintergrund(cfg.bild, 0.6);
      /* the clock */
      api.karte(250, 14, 300, 58, { fill: "#FFF6E1", radius: 18 });
      api.text("Zeit: " + sek(zeit()), 400, 44, { size: 28, font: "display" });
      api.text(gefunden + " von " + paare + " Paaren", 112, 44, { size: 18, platte: true });
      if (fehler) api.text("Strafe: +" + (strafe / 1000) + " s", 688, 44, { size: 18, platte: "#FFE3C4" });
      var istRot = now < rotBis;
      for (var i = 0; i < n; i++) {
        var f = feld(i), k = karten[i], fk = phase === "spiel" && fokus === i && !k.weg, gew = erste === i;
        var fill = k.weg ? "#DFF2C8" : istRot && rot.indexOf(i) !== -1 ? "#F8D3CC" : k.seite === "a" ? (cfg.farbeA || "#FFFFFF") : (cfg.farbeB || "#FFF6E1");
        KS.textKarte(api, k.text, f.x, f.y, f.w, f.h, { size: cfg.size || 26, fill: fill, fokus: fk, alpha: k.weg ? 0.55 : 1, dicke: gew ? 7 : 4 });
        if (k.label) api.text(k.label, f.x + 18, f.y + 14, { size: 13, farbe: k.seite === "a" ? "#2D5FA8" : "#B8452F" });
        if (gew) api.form("stern", f.x + f.w - 18, f.y + 17, 14, "#FFFFFF", { dicke: 3 });
      }
      /* little flying signs: «Paar!» and «+3 s» */
      blitz = blitz.filter(function (b) { return now - b.ab < 1100; });
      blitz.forEach(function (b) {
        var t = (now - b.ab) / 1100, y = b.y - (api.ruhig ? 0 : t * 36);
        ctx.save(); ctx.globalAlpha = 1 - t * t;
        api.text(b.text, b.x, y, { size: b.gut ? 26 : 34, font: "display", platte: b.gut ? "#DFF2C8" : "#FFE3C4" });
        ctx.restore();
      });
    });

    api.sag(cfg.sag || ("Finde alle " + paare + " Paare. Ein falsches Paar gibt 3 Sekunden dazu."));

    if (api.auto) {
      (function zug() {
        if (phase !== "spiel") return;
        if (sperre) { api.warte(200, zug); return; }
        var offen = karten.map(function (k, i) { return i; }).filter(function (i) { return !karten[i].weg; });
        var a = offen[0], b = -1;
        offen.forEach(function (i) { if (i !== a && karten[i].p === karten[a].p) b = i; });
        if (!api.trifft() && offen.length > 2) { var x = offen.filter(function (i) { return i !== a && i !== b && karten[i].seite !== karten[a].seite; })[0]; if (x !== undefined) b = x; }
        erste = -1; waehle(a); api.warte(250, function () { waehle(b); api.warte(350, zug); });
      })();
    }
  }

  /* the result card lines; zusatz: e.g. which units */
  function auswertung(stats, best, zusatz) {
    var l = stats.versuche.filter(function (r) { return r.info; });
    if (!l.length) return { zeilen: ["Kein Memory gespielt."], bestes: null };
    var schnell = l.reduce(function (m, r) { return Math.min(m, r.info.zeit); }, Infinity);
    var fehler = l.reduce(function (m, r) { return m + r.info.fehler; }, 0);
    var letzt = l[l.length - 1].info, b = best[letzt.key];
    var zeilen = [l.length + (l.length === 1 ? " Memory" : " Memorys") + " gelöst, " + letzt.paare + " Paare pro Memory.",
      "Deine Zeiten: " + l.map(function (r) { return sek(r.info.zeit); }).join(" · ") + ". Am schnellsten: " + sek(schnell) + "."];
    zeilen.push(fehler ? "Falsche Paare: " + fehler + " (je +3 s)." : "Kein einziges falsches Paar. Stark!");
    if (b) zeilen.push((l.some(function (r) { return r.info.neu && r.info.key === letzt.key; }) ? "Neue Bestzeit mit " : "Deine Bestzeit mit ") + letzt.paare + " Paaren: " + sek(b) + (zusatz ? " (" + zusatz + ")." : "."));
    return { zeilen: zeilen, bestes: null };
  }

  window.KnobelSpeedMemory = { BRETTER: BRETTER, STRAFE: STRAFE, sek: sek, brett: brett, auswertung: auswertung };
})();
