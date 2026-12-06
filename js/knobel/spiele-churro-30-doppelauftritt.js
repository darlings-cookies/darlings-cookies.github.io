/* =====================================================================
   Knobelfabrik · Raum 5 (Charming Churro) · Spiel 30: «Doppelauftritt»
   Zwei Dinge gleichzeitig: Der Scheinwerfer wandert über die Bühne, und
   Churro soll immer im Licht stehen (← →). Gleichzeitig schlägt die
   Trommel einen ruhigen Takt, und bei jedem Schlag klatscht Churro
   (Leertaste). Beide Aufgaben werden zuerst einzeln gezeigt und dann
   zusammen gespielt. Rückmeldung für jede Aufgabe einzeln.
   Inspiriert von Doppelaufgaben («dual task»), kein Test.
   Zwei Varianten mit eigenem Fortschritt:
     «ton»    der Takt kommt vor allem als Klang
     «sehen»  der Takt ist gross zu sehen (ohne Ton spielbar)
   Schwierigkeit (eine Änderung pro Stufe): wie oft das Licht wandert,
   Tempo der Trommel, Anzahl Plätze, Takt mit Pause, Toleranz.
   ===================================================================== */
(function () {
  "use strict";
  var BC = window.Knobelfabrik;
  var RAUM = "images/knobel/orte/raum-churro.webp", CC = "images/spiel/cc/churro-";
  var POSEN = { steht: { src: "images/spiel/churro-stehen.webp", k: 1 }, klatscht: { src: "images/knobel/figuren/cc-klatscht.webp", k: 0.97 },
    links: { src: CC + "schritt-a.webp", k: 0.91 }, rechts: { src: CC + "schritt-b.webp", k: 0.94 } };

  /* light text on a dark plate, readable on any painted background */
  function platte(api, t, x, y, size) {
    var ctx = api.ctx; ctx.save(); ctx.font = "700 " + size + "px Andika, Verdana, sans-serif";
    var w = ctx.measureText(t).width + 36; ctx.restore();
    api.karte(x - w / 2, y - size * 0.95, w, size * 1.9, { fill: "rgba(58,29,18,0.8)", radius: size * 0.95, schatten: false });
    api.text(t, x, y + 1, { size: size, farbe: "#FFF6E1" });
  }

  /* one performance: { licht: bool, takt: bool, dauer: ms } */
  function auftritt(api, p, o, fertig) {
    var sehen = api.variante === "sehen";
    var spuren = p.spuren, lane = Math.floor(spuren / 2), licht = Math.floor(spuren / 2), vorwarn = -1;
    var ab = api.jetzt(), ende = ab + o.dauer, wechselAb = ab, bewegtAb = -1e9, richtung = "steht";
    var imLicht = 0, gezaehlt = 0, beats = [], klatsche = [], klatschAb = -1e9, meldung = "", meldungAb = 0;
    var bpm = p.bpm * (api.hilfe ? 0.85 : 1) * (api.ohneZeit ? 0.9 : 1), takt = 60000 / bpm;
    var tol = p.tol * (api.hilfe ? 1.3 : 1), fertigGemeldet = false, fazit = null;

    /* the spotlight wanders */
    function lichtWechsel() {
      if (!o.licht || api.jetzt() >= ende - 600) return;
      var ziel, sicher = 0;
      do { ziel = api.zahl(0, spuren - 1); sicher++; } while ((ziel === licht || (spuren <= 3 && Math.abs(ziel - licht) > 1 && sicher < 5)) && sicher < 30);
      vorwarn = ziel;
      api.warte(450, function () {
        licht = ziel; vorwarn = -1; wechselAb = api.jetzt();
        if (api.auto) api.warte(250 + api.rnd() * 200, function () { if (api.trifft()) lane = licht; else lane = Math.max(0, Math.min(spuren - 1, licht + (licht ? -1 : 1))); bewegtAb = api.jetzt(); });
      });
      api.warte(p.wechsel * (0.8 + api.rnd() * 0.4) * (api.hilfe ? 1.3 : 1), lichtWechsel);
    }
    /* the drum: every beat, or three beats and a rest */
    function trommel(nr) {
      if (!o.takt || api.jetzt() > ende - takt * 0.5) return;
      var zaehlen = !(p.muster === 1 && nr % 4 === 3);
      var b = { zeit: api.jetzt(), soll: zaehlen, getroffen: false, nr: nr };
      beats.push(b);
      api.note(zaehlen ? 110 : 82, 140, "sine", zaehlen ? 0.3 : 0.18);
      if (sehen) api.note(zaehlen ? 1320 : 990, 30, "triangle", 0.04);
      if (api.auto && zaehlen) api.warte(Math.max(0, 40 + (api.rnd() * 80 - 40)), function () { if (api.trifft()) klatsch(); });
      api.warte(takt, function () { trommel(nr + 1); });
    }
    function klatsch() {
      if (!o.takt) return;
      var jetzt = api.jetzt(); klatschAb = jetzt; klatsche.push(jetzt);
      api.note(1700, 40, "square", 0.05);
      var pause = beats.filter(function (b) { return !b.soll && Math.abs(jetzt - b.zeit) <= tol; })[0];
      if (pause) zeig("Pause! Da wird nicht geklatscht.");
    }
    function zeig(t) { meldung = t; meldungAb = api.jetzt(); }
    function bewege(d) {
      if (!o.licht) return;
      var neu = Math.max(0, Math.min(spuren - 1, lane + d));
      if (neu !== lane) { lane = neu; bewegtAb = api.jetzt(); richtung = d < 0 ? "links" : "rechts"; api.ton("tick"); }
    }
    function schluss() {
      if (fertigGemeldet) return; fertigGemeldet = true;
      /* match the claps to the beats: each beat and each clap only once */
      var frei = klatsche.slice(), treffer = 0, pausen = 0;
      beats.forEach(function (b) {
        var best = -1, bd = 1e9;
        frei.forEach(function (c, i) { var d = Math.abs(c - b.zeit); if (d <= tol && d < bd) { bd = d; best = i; } });
        if (best < 0) return;
        frei.splice(best, 1);
        if (b.soll) treffer++; else pausen++;
      });
      var soll = beats.filter(function (b) { return b.soll; }).length, extra = frei.length + pausen;
      fazit = {
        licht: o.licht ? (gezaehlt ? imLicht / gezaehlt : 1) : null,
        takt: o.takt ? (soll ? Math.max(0, treffer - extra * 0.5) / soll : 1) : null,
        treffer: treffer, soll: soll, extra: extra
      };
      fertig(fazit);
    }

    api.taste(function (key, e) {
      if (key === "ArrowLeft") bewege(-1); else if (key === "ArrowRight") bewege(1);
      else if (key === " " && !e.repeat) klatsch();
    });
    api.tipp(function (x, y) {
      if (y > 300 && o.licht) { var b = bahn(spuren); var nah = Math.round((x - b.x0) / b.w); bewege(Math.max(-1, Math.min(1, nah - lane))); }
      else klatsch();
    });

    function bahn(n) { var w = Math.min(150, 640 / n); return { w: w, x0: 400 - (n - 1) * w / 2 }; }
    api.zeichne(function (ctx, now) {
      var jetzt = api.jetzt();
      api.hintergrund(RAUM, 0);
      ctx.fillStyle = "rgba(25,12,35,0.4)"; ctx.fillRect(0, 0, api.W, api.H);
      var b = bahn(spuren);
      /* stage places */
      for (var i = 0; i < spuren; i++) {
        var x = b.x0 + i * b.w;
        api.form("kreis", x, 470, 30, i === licht && o.licht ? "#FFE9A8" : "rgba(255,246,225,0.35)", { dicke: 3 });
        if (i === vorwarn) api.form("kreis", x, 470, 36, "rgba(255,233,168,0.45)", { dicke: 2, rand: "rgba(255,246,225,0.8)" });
      }
      if (o.licht) {                                  // the spotlight cone
        var lx = b.x0 + licht * b.w;
        ctx.save(); ctx.globalAlpha = 0.34; ctx.fillStyle = "#FFF2B0"; ctx.beginPath(); ctx.moveTo(lx - 18, 0); ctx.lineTo(lx + 18, 0); ctx.lineTo(lx + 80, 480); ctx.lineTo(lx - 80, 480); ctx.closePath(); ctx.fill(); ctx.restore();
        api.form("stern", lx, 512, 12, "#F2B632", { dicke: 2 });
      }
      var klatschtJetzt = now - klatschAb < 220, bewegt = now - bewegtAb < 220;
      var pose = klatschtJetzt ? POSEN.klatscht : bewegt ? POSEN[richtung] || POSEN.steht : POSEN.steht;
      var cx = b.x0 + lane * b.w;
      api.figur("charming-churro", cx, 480, 210 * pose.k, { src: pose.src });
      if (klatschtJetzt && !api.ruhig) for (var s = 0; s < 3; s++) api.form("stern", cx - 40 + s * 40, 250 - (now - klatschAb) / 6, 8, "#F2B632", { dicke: 2 });

      /* the drum and the beat dots */
      if (o.takt) {
        var letzter = beats.length ? beats[beats.length - 1] : null, puls = letzter ? Math.max(0, Math.min(1, 1 - (now - letzter.zeit) / 220)) : 0;
        var gross = sehen ? 1 : 0.6, dx = 110, dy = 110;
        if (sehen && puls > 0) api.form("kreis", dx, dy, (70 + puls * 30) * gross + 20, "rgba(255,233,168," + (0.5 * puls) + ")", { dicke: 2, rand: "rgba(255,246,225,0.6)" });
        var trB = api.bild("images/knobel/dinge/trommel.webp");
        if (api.bereit(trB)) {                        // the painted drum; a rest beat greys its top
          var ts = 136 * gross + (api.ruhig ? 0 : puls * 12), th = ts * trB.naturalHeight / trB.naturalWidth;
          ctx.drawImage(trB, dx - ts / 2, dy - th / 2, ts, th);
          if (letzter && !letzter.soll && puls > 0) { ctx.save(); ctx.globalAlpha = 0.75; ctx.fillStyle = "#D9CFC4"; ctx.beginPath(); ctx.ellipse(dx, dy - th * 0.12, ts * 0.42, th * 0.22, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore(); }
        } else {
          api.form("kreis", dx, dy, 64 * gross + (api.ruhig ? 0 : puls * 10), "#B8323A", { dicke: 5 });
          api.form("kreis", dx, dy - 8 * gross, 50 * gross, letzter && !letzter.soll && puls > 0 ? "#D9CFC4" : puls > 0.1 ? "#FFE9A8" : "#FFF6E1", { dicke: 4 });
        }
        if (p.muster === 1) {
          for (var q = 0; q < 4; q++) {
            var an = letzter && letzter.nr % 4 === q && puls > 0;
            api.form(q === 3 ? "quadrat" : "kreis", 200 + q * 34, 110, q === 3 ? 10 : 12, q === 3 ? (an ? "#D9CFC4" : "#8A7A70") : (an ? "#F2B632" : "#FFF6E1"), { dicke: 3 });
          }
          platte(api, "Pause", 302, 146, 13);
        }
      }
      /* time left */
      var rest = Math.max(0, (ende - jetzt) / o.dauer);
      ctx.save(); ctx.fillStyle = "rgba(58,29,18,0.6)"; api.rund(600, 62, 170, 12, 6); ctx.fill(); ctx.fillStyle = "#FFF6E1"; api.rund(600, 62, 170 * rest, 12, 6); ctx.fill(); ctx.restore();
      platte(api, o.titel || (o.licht && o.takt ? "← → ins Licht · Leertaste im Takt" : o.licht ? "← → ins Licht" : "Leertaste im Takt"), 400, 32, 18);
      if (meldung && now - meldungAb < 1000 && !fazit) api.text(meldung, 400, 180, { size: 20, max: 420, platte: true });   // a plain note: nobody on stage says it
      /* the result of this performance stays on the stage */
      if (fazit) {
        var zeilen = [];
        if (fazit.licht !== null) zeilen.push("Im Licht: " + Math.round(fazit.licht * 100) + " % der Zeit");
        if (fazit.takt !== null) zeilen.push("Im Takt: " + fazit.treffer + " von " + fazit.soll + " Schlägen");
        var kh = 64 + zeilen.length * 40;
        api.karte(230, 150, 340, kh, { fill: "#FFF6E1", radius: 20 });
        api.text("Dein Auftritt", 400, 182, { size: 24, font: "display" });
        zeilen.forEach(function (z, j) { api.text(z, 400, 226 + j * 40, { size: 21 }); });
      }
    });
    /* time in the light, measured on the game clock (also when frames are slow) */
    var zuletzt = ab;
    (function messen() {
      var t = api.jetzt(), d = t - zuletzt; zuletzt = t;
      if (t >= ende) { schluss(); return; }
      if (o.licht && t - wechselAb > 500) { gezaehlt += d; if (lane === licht) imLicht += d; }
      api.warte(50, messen);
    })();
    if (o.licht) api.warte(p.wechsel * 0.6, lichtWechsel);
    if (o.takt) api.warte(700, function () { trommel(0); });
  }

  BC.spiel({
    id: "doppelauftritt",
    fokus: "Zwei Aufgaben gleichzeitig im Blick behalten",
    intro: ["«Ein Doppelauftritt, Darling! Ich bleibe im Scheinwerferlicht und klatsche gleichzeitig im Takt.»",
            "«Zuerst üben wir beides einzeln. Dann zusammen. Das ist hohe Bühnenkunst!»"],
    anleitung: ["← →: Charming Churro ins Licht bringen.", "Leertaste: bei jedem Trommelschlag klatschen. Beides zusammen!"],
    varianten: [{ id: "ton", name: "Takt hören" }, { id: "sehen", name: "Takt sehen" }],
    stufen: BC.leiter({ spuren: 3, wechsel: 2700, bpm: 66, muster: 0, tol: 240 }, [
      { wechsel: 2400 }, { bpm: 74 }, { spuren: 4 }, { wechsel: 2100 }, { tol: 210 }, { bpm: 82 }, { muster: 1 },
      { wechsel: 1800 }, { spuren: 5 }, { bpm: 90 }, { tol: 180 }, { wechsel: 1550 }, { bpm: 98 }, { wechsel: 1350 }
    ]),
    runde: { versuche: 4, aufgaben: 6 },
    ueben: { versuche: 1 },
    tasten: { pfeile: "lr", leer: "Klatschen" },

    tutorial: function (api, fertig) {
      /* each task alone, then both */
      var teile = [
        { licht: true, takt: false, dauer: 9000, titel: "Nur das Licht: ← →", satz: "Teil 1: Bring Charming Churro mit ← und → immer ins Scheinwerferlicht." },
        { licht: false, takt: true, dauer: 8000, titel: "Nur der Takt: Leertaste", satz: "Teil 2: Klatsch bei jedem Trommelschlag. Leertaste oder tippen." },
        { licht: true, takt: true, dauer: 10000, titel: "Beides zusammen!", satz: "Teil 3: Jetzt beides. Licht und Takt!" }
      ], i = 0;
      (function naechster() {
        if (i >= teile.length) { api.sag("Bravo! Du kennst beide Aufgaben."); api.warte(600, fertig); return; }
        var t = teile[i]; api.sag(t.satz);
        auftritt(api, api.p, t, function (r) {
          i++; var z = [];
          if (r.licht !== null) z.push("Im Licht: " + Math.round(r.licht * 100) + " %");
          if (r.takt !== null) z.push("Takt: " + r.treffer + " von " + r.soll);
          api.sag(z.join(" · ") + ". " + (i < teile.length ? "Weiter geht's!" : ""));
          api.warte(1500, naechster);
        });
      })();
    },

    versuch: function (api, p, fertig) {
      api.sag(api.ueben ? "Übungsauftritt: Licht und Takt zusammen." : "Licht und Takt, Darling!");
      auftritt(api, p, { licht: true, takt: true, dauer: api.ueben ? 12000 : 20000, titel: "" }, function (r) {
        var anteil = (r.licht + r.takt) / 2;
        var lp = Math.round(r.licht * 100);
        var tl = "Im Licht: " + lp + " % · Takt: " + r.treffer + " von " + r.soll;
        var erkl = "";
        if (anteil < 0.65) {
          if (r.licht < r.takt) erkl = tl + ". Das Licht ist dir öfter weggewandert. Tipp: Kurz bevor es wandert, leuchtet der neue Platz schon ein bisschen.";
          else erkl = tl + ". Beim Takt war es knifflig. Tipp: Klatsch ruhig mit, auch wenn du gerade läufst. Die Trommel ist gleichmässig." + (p.muster ? " Beim eckigen Punkt ist Pause." : "");
        }
        /* after every performance: the result stays on the stage for a moment, then «Bereit?» waits for the child */
        var satz = "Im Licht warst du " + lp + " % der Zeit. Im Takt geklatscht: " + r.treffer + " von " + r.soll + " Schlägen.";
        if (anteil < 0.65) satz += r.licht < r.takt ? " Tipp: Kurz bevor das Licht wandert, leuchtet der neue Platz schon ein bisschen." : " Tipp: Die Trommel ist gleichmässig. Klatsch ruhig weiter, auch wenn du gerade läufst.";
        fertig({ richtig: anteil >= 0.9, anteil: anteil, info: r, text: "Licht " + lp + " % · Takt " + r.treffer + "/" + r.soll, erklaerung: erkl,
          loesung: false, pause: 1600,     // light and beat: nothing to look at afterwards; the result goes into the card
          frage: { titel: anteil >= 0.9 ? "Super Auftritt!" : anteil >= 0.65 ? "Gut gemacht!" : "Danke für deinen Auftritt!", satz: satz + " Bereit für den nächsten Auftritt?", knopf: "Ja, los!" } });
      });
    },

    auswertung: function (stats) {
      var l = 0, nl = 0, t = 0, s = 0;
      stats.versuche.forEach(function (r) { var i = r.info || {}; if (i.licht !== null && i.licht !== undefined) { l += i.licht; nl++; } t += i.treffer || 0; s += i.soll || 0; });
      var lp = nl ? Math.round(l / nl * 100) : 0;
      var beide = stats.versuche.reduce(function (m, r) { return Math.max(m, Math.round(r.anteil * 100)); }, 0);
      return {
        zeilen: ["Im Scheinwerferlicht: " + lp + " % der Zeit.", "Im Takt geklatscht: " + t + " von " + s + " Schlägen."],
        bestes: { wert: beide, text: "Bester Doppelauftritt: " + beide + " % (Licht und Takt zusammen)", hoeher: true }
      };
    }
  });
})();
