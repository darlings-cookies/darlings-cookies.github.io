/* =====================================================================
   Knobelfabrik · Raum 5 (Charming Churro) · Spiel 28: «Bühnenwechsel»
   Hinter der Bühne zeigt ein Schild ein oder zwei Zeichen (Herz oder
   Stern, klein oder gross). Das Bühnenlicht sagt, worauf es gerade
   ankommt:
     Sonne  → auf die FORM:     Herz = links,  Stern = rechts
     Mond   → auf die ANZAHL:   eins = links,  zwei = rechts
     Note   → auf die GRÖSSE:   klein = links, gross = rechts   (ab einer höheren Stufe)
   Das Licht wechselt immer wieder. Umdenken, wenn die Regel wechselt.
   Inspiriert von «task switching», kein Test.
   Zwei Varianten mit eigenem Fortschritt: «tempo» (Antwortzeit) und
   «ruhig» (ohne Zeitdruck).
   Schwierigkeit (eine Änderung pro Stufe): Häufigkeit der Wechsel,
   Vorlauf des Lichts, Anteil widersprüchlicher Schilder, Antwortzeit,
   dritte Regel, Hinweise unten an den Tasten.
   ===================================================================== */
(function () {
  "use strict";
  var BC = window.Knobelfabrik;
  var RAUM = "images/knobel/orte/raum-churro.webp";
  var REGELN = [
    { id: "sonne", name: "Sonne", was: "Form", links: "Herz", rechts: "Stern", farbe: "#F7D36A", ton: 880 },
    { id: "mond", name: "Mond", was: "Anzahl", links: "eins", rechts: "zwei", farbe: "#9FC3E8", ton: 330 },
    { id: "note", name: "Note", was: "Grösse", links: "klein", rechts: "gross", farbe: "#D3B2EA", ton: 587 }
  ];

  /* the cue lamp: a sun, a moon or a note (shapes, not only colours) */
  function lampe(api, regel, x, y, r, an) {
    var ctx = api.ctx;
    /* the painted lantern (sun, moon or note: the picture is the cue); the lit one glows, the others are dim */
    var lb = api.bild("images/knobel/dinge/lampe-" + regel.id + ".webp");
    if (api.bereit(lb)) {
      var lh = r * 2.3, lw = lh * lb.naturalWidth / lb.naturalHeight;
      if (an) { ctx.save(); ctx.fillStyle = "rgba(255,240,180,0.5)"; ctx.beginPath(); ctx.arc(x, y + r * 0.1, r * 1.25, 0, Math.PI * 2); ctx.fill(); ctx.restore(); }
      ctx.save(); if (!an) ctx.globalAlpha = 0.5; ctx.drawImage(lb, x - lw / 2, y - lh / 2, lw, lh); ctx.restore();
      return;
    }
    api.form("kreis", x, y, r, an ? regel.farbe : "#5A4A50", { dicke: 5 });
    ctx.save(); ctx.translate(x, y); ctx.fillStyle = "#3A1D12"; ctx.strokeStyle = "#3A1D12"; ctx.lineWidth = 5; ctx.lineCap = "round";
    if (regel.id === "sonne") {
      ctx.beginPath(); ctx.arc(0, 0, r * 0.32, 0, Math.PI * 2); ctx.fill();
      for (var i = 0; i < 8; i++) { var a = i / 8 * Math.PI * 2; ctx.beginPath(); ctx.moveTo(Math.cos(a) * r * 0.46, Math.sin(a) * r * 0.46); ctx.lineTo(Math.cos(a) * r * 0.7, Math.sin(a) * r * 0.7); ctx.stroke(); }
    } else if (regel.id === "mond") {
      ctx.beginPath(); ctx.arc(0, 0, r * 0.5, 0.35 * Math.PI, 1.65 * Math.PI); ctx.arc(r * 0.22, 0, r * 0.38, 1.6 * Math.PI, 0.4 * Math.PI, true); ctx.closePath(); ctx.fill();
    } else {
      ctx.beginPath(); ctx.ellipse(-r * 0.14, r * 0.3, r * 0.22, r * 0.16, -0.4, 0, Math.PI * 2); ctx.fill();
      ctx.fillRect(r * 0.04, -r * 0.5, r * 0.1, r * 0.82);
      ctx.beginPath(); ctx.moveTo(r * 0.1, -r * 0.5); ctx.quadraticCurveTo(r * 0.5, -r * 0.35, r * 0.36, -r * 0.05); ctx.stroke();
    }
    ctx.restore();
  }
  function schild(api, s, x, y) {
    api.karte(x - 150, y - 90, 300, 180, { fill: "#FFF6E1", radius: 20 });
    var r = s.gross ? 46 : 24, gap = s.gross ? 56 : 40;
    for (var i = 0; i < s.anzahl; i++) {
      var dx = s.anzahl === 1 ? 0 : (i ? gap : -gap);
      api.form(s.form === "herz" ? "herz" : "stern", x + dx, y + (s.form === "herz" ? 6 : 0), r, s.form === "herz" ? "#E05A6A" : "#F2B632", { dicke: 4 });
    }
  }
  function antwort(regel, s) {
    if (regel.id === "sonne") return s.form === "herz" ? "links" : "rechts";
    if (regel.id === "mond") return s.anzahl === 1 ? "links" : "rechts";
    return s.gross ? "rechts" : "links";
  }

  /* a series of signs; used by the tutorial and by the main round */
  function serie(api, p, plan, opts, fertig) {
    var ruhig = api.variante === "ruhig" || api.ohneZeit, k = -1, regel = null, s = null, phase = "start", meldung = "", meldungGut = true;
    var stats = { n: plan.length, richtig: 0, falsch: 0, spaet: 0, wechselN: 0, wechselOk: 0, serie: 0, besteSerie: 0 }, timer = null, ab = 0, wechsel = false;
    function naechste() {
      k++; s = null;
      if (k >= plan.length) { phase = "ende"; fertig(stats); return; }
      var t = plan[k]; wechsel = !!regel && t.regel !== regel; regel = t.regel;
      phase = "licht"; if (wechsel || k === 0) api.note(regel.ton, 160, "sine", 0.12);
      if (t.satz) api.sag(t.satz);
      api.warte(opts.vorlauf, function () {
        s = t.schild; phase = "schild"; ab = api.jetzt();
        if (!ruhig) timer = api.warte(opts.fenster, function () { if (phase === "schild") werte(null); });
        if (api.auto) api.warte(Math.min(600, opts.fenster * 0.4), function () {
          if (phase !== "schild") return; var soll = antwort(regel, s);
          werte(api.trifft() ? soll : (soll === "links" ? "rechts" : "links"));
        });
      });
    }
    function werte(seite) {
      if (phase !== "schild") return;
      phase = "rueck"; if (timer) api.halt(timer);
      var soll = antwort(regel, s), ok = seite === soll;
      if (wechsel) stats.wechselN++;
      if (ok) { stats.richtig++; stats.serie++; stats.besteSerie = Math.max(stats.besteSerie, stats.serie); if (wechsel) stats.wechselOk++; meldung = wechsel ? "Gut umgedacht!" : "Richtig!"; meldungGut = true; api.ton("pop"); }
      else {
        stats.serie = 0;
        if (seite === null) { stats.spaet++; meldung = regel.name + ": auf die " + regel.was + " achten. Das hiess " + soll + "."; }
        else { stats.falsch++; meldung = regel.name + " heisst: auf die " + regel.was + " achten. " + beschreibe(regel, s) + " → " + soll + "."; }
        meldungGut = false; api.ton("sanft");
      }
      api.warte(ok ? 550 : (opts.langsam ? 2600 : 1700), function () { meldung = ""; naechste(); });
    }
    function beschreibe(r, sch) {
      if (r.id === "sonne") return sch.form === "herz" ? "Herz" : "Stern";
      if (r.id === "mond") return sch.anzahl === 1 ? "Eins" : "Zwei";
      return sch.gross ? "Gross" : "Klein";
    }
    api.taste(function (key, e) {
      if (e.repeat) return;
      if (key === "ArrowLeft") werte("links"); else if (key === "ArrowRight") werte("rechts");
    });
    api.tipp(function (x, y) {
      if (api.drin(x, y, 40, 470, 250, 110)) werte("links"); else if (api.drin(x, y, 510, 470, 250, 110)) werte("rechts");
    });
    api.zeichne(function (ctx, now) {
      api.hintergrund(RAUM, 0.35);
      ctx.fillStyle = "rgba(30,15,25,0.25)"; ctx.fillRect(0, 0, api.W, api.H);
      /* the cue lamps on the rail: the active one shines */
      var aktiv = regel || REGELN[0];
      ctx.save(); ctx.fillStyle = "#3A1D12"; ctx.fillRect(140, 30, 520, 10); ctx.restore();
      REGELN.slice(0, opts.regeln).forEach(function (rg, i) {
        var x = opts.regeln === 2 ? 300 + i * 200 : 230 + i * 170, an = regel === rg && phase !== "start";
        if (an && !api.ruhig) { ctx.save(); ctx.globalAlpha = 0.25; ctx.fillStyle = rg.farbe; ctx.beginPath(); ctx.moveTo(x - 30, 90); ctx.lineTo(x + 30, 90); ctx.lineTo(x + 160, 420); ctx.lineTo(x - 160, 420); ctx.closePath(); ctx.fill(); ctx.restore(); }
        lampe(api, rg, x, 80, an ? 44 : 34, an);
      });
      api.figur("charming-churro", 720, 440, 170, { src: "images/spiel/cc/churro-" + (phase === "rueck" && meldungGut ? "kusshand" : "offen") + ".webp" });
      if (s && (phase === "schild" || phase === "rueck")) schild(api, s, 400, 290);
      else if (phase === "licht" && regel) api.text(regel.name + ": achte auf die " + regel.was + "!", 400, 290, { size: 24, farbe: "#FFF6E1" });
      /* the two answer pads */
      [["links", 40], ["rechts", 510]].forEach(function (pad) {
        api.karte(pad[1], 470, 250, 110, { fill: "#FFFFFF", radius: 20 });
        api.form("dreieck", pad[1] + (pad[0] === "links" ? 46 : 204), 525, 22, "#E8D9C4", { drehen: pad[0] === "links" ? -Math.PI / 2 : Math.PI / 2, dicke: 3 });
        if (opts.hinweis && regel) {
          api.text(regel[pad[0]], pad[1] + 135, 506, { size: 24, font: "display" });
          api.text("bei " + regel.name, pad[1] + 135, 545, { size: 16, farbe: "#8A6A5A" });
        } else api.text(pad[0] === "links" ? "links" : "rechts", pad[1] + 135, 525, { size: 22, farbe: "#8A6A5A" });
      });
      if (!ruhig && phase === "schild" && !api.ruhig) {
        var rest = Math.max(0, 1 - (now - ab) / opts.fenster);
        ctx.save(); ctx.fillStyle = "rgba(255,246,225,0.8)"; api.rund(250, 392, 300 * rest, 10, 5); ctx.fill(); ctx.restore();
      }
      if (meldung) api.blase(meldung, 400, 200, { size: 20, max: 520 });
      api.text(Math.min(plan.length, Math.max(1, k + 1)) + " / " + plan.length, 60, 30, { size: 18, platte: true });
    });
    api.warte(500, naechste);
  }

  function plane(api, p, n) {
    var regeln = REGELN.slice(0, p.regeln), plan = [], regel = api.wahl(regeln);
    for (var i = 0; i < n; i++) {
      if (i > 0 && api.rnd() < p.wechsel) regel = api.wahl(regeln.filter(function (r) { return r !== regel; }));
      var s = { form: api.wahl(["herz", "stern"]), anzahl: api.zahl(1, 2), gross: api.rnd() < 0.5 };
      if (api.rnd() < p.inkong) {                         // the other features point to the other side
        var soll = antwort(regel, s);
        regeln.forEach(function (r) {
          if (r === regel) return;
          if (antwort(r, s) === soll) { if (r.id === "sonne") s.form = s.form === "herz" ? "stern" : "herz"; else if (r.id === "mond") s.anzahl = 3 - s.anzahl; else s.gross = !s.gross; }
        });
      }
      plan.push({ regel: regel, schild: s });
    }
    return plan;
  }

  BC.spiel({
    id: "buehnenwechsel",
    fokus: "Umdenken, wenn die Regel wechselt",
    intro: ["«Hinter der Bühne gilt: Das Licht bestimmt die Regel, Darling!»",
            "«Sonne heisst Form, Mond heisst Anzahl. Und wenn das Licht wechselt, wechselst du mit. Wie ein Profi!»"],
    anleitung: ["Schau zuerst aufs Licht: Es sagt dir die Regel.", "Dann das Schild anschauen und links oder rechts drücken (oder tippen)."],
    varianten: [{ id: "tempo", name: "Mit Tempo" }, { id: "ruhig", name: "Ohne Zeitdruck" }],
    stufen: BC.leiter({ regeln: 2, wechsel: 0.2, vorlauf: 1300, fenster: 3600, hinweis: 1, inkong: 0.3 }, [
      { wechsel: 0.3 }, { vorlauf: 1050 }, { inkong: 0.5 }, { fenster: 3100 }, { regeln: 3 }, { wechsel: 0.4 },
      { hinweis: 0 }, { vorlauf: 800 }, { fenster: 2600 }, { wechsel: 0.5 }, { inkong: 0.7 }, { vorlauf: 600 }, { fenster: 2100 }
    ]),
    runde: { versuche: 5, aufgaben: 5 },
    ueben: { versuche: 1 },
    tasten: { pfeile: "lr", leer: false },

    tutorial: function (api, fertig) {
      var S = REGELN[0], M = REGELN[1];
      var plan = [
        { regel: S, schild: { form: "herz", anzahl: 1, gross: true }, satz: "Sonne: Achte auf die Form. Herz heisst links. Drück ←." },
        { regel: S, schild: { form: "stern", anzahl: 2, gross: false }, satz: "Immer noch Sonne. Ein Stern? Dann rechts. Drück →." },
        { regel: M, schild: { form: "herz", anzahl: 2, gross: true }, satz: "Jetzt Mond: Achte auf die Anzahl. Zwei heisst rechts." },
        { regel: M, schild: { form: "stern", anzahl: 1, gross: true }, satz: "Mond: Eins heisst links. Auch wenn es ein Stern ist!" },
        { regel: S, schild: { form: "herz", anzahl: 2, gross: false }, satz: "Das Licht wechselt! Sonne: wieder auf die Form achten." }
      ];
      serie(api, api.p, plan, { vorlauf: 1400, fenster: 60000, hinweis: 1, regeln: 2, langsam: true }, function () { api.sag("Super! Du hast beide Regeln ausprobiert."); api.warte(900, fertig); });
    },

    versuch: function (api, p, fertig) {
      var n = api.ueben ? 6 : 10, plan = plane(api, p, n);
      var tempo = api.variante !== "ruhig";
      api.sag(p.hinweis ? "Schau aufs Licht. Unten steht, was links und rechts heisst." : (p.regeln > 2 ? "Sonne: Form · Mond: Anzahl · Note: Grösse." : "Sonne: Form · Mond: Anzahl."));
      serie(api, p, plan, { vorlauf: p.vorlauf * (api.ohneZeit ? 1.3 : 1), fenster: tempo ? p.fenster : 1e9, hinweis: p.hinweis, regeln: p.regeln }, function (st) {
        var anteil = st.richtig / st.n;
        fertig({
          richtig: st.richtig === st.n, anteil: anteil, info: st, text: st.richtig + " von " + st.n + "!",
          erklaerung: anteil >= 0.65 ? "" : (st.spaet > st.falsch
            ? "Die Zeit war oft knapp. Du kannst auch «Ohne Zeitdruck» spielen, dann wartet das Schild auf dich."
            : st.wechselN && st.wechselOk / st.wechselN < 0.6
              ? "Nach einem Lichtwechsel ist es knifflig. Tipp: Sag dir die Regel leise vor, sobald das Licht wechselt: «Mond, Anzahl»."
              : "Tipp: Erst aufs Licht schauen, dann aufs Schild. Das Licht sagt dir, worauf es ankommt.")
        });
      });
    },

    auswertung: function (stats) {
      var s = { n: 0, richtig: 0, spaet: 0, wechselN: 0, wechselOk: 0, besteSerie: 0 };
      stats.versuche.forEach(function (r) { var i = r.info || {}; s.n += i.n || 0; s.richtig += i.richtig || 0; s.spaet += i.spaet || 0; s.wechselN += i.wechselN || 0; s.wechselOk += i.wechselOk || 0; s.besteSerie = Math.max(s.besteSerie, i.besteSerie || 0); });
      var z = [s.richtig + " von " + s.n + " Schildern richtig."];
      if (s.wechselN) z.push("Direkt nach einem Lichtwechsel: " + s.wechselOk + " von " + s.wechselN + " richtig.");
      if (s.spaet) z.push("Zu spät: " + s.spaet + ". Das ist nicht falsch, nur knapp.");
      return { zeilen: z, bestes: s.besteSerie ? { wert: s.besteSerie, text: "Längste Serie ohne Fehler: " + s.besteSerie + " Schilder", hoeher: true } : null };
    }
  });
})();
