/* =====================================================================
   Sweethearts Abenteuer – Kapitel 14: «Das ist peinlich!»
   Empathy · dignity · civil courage, in ten parts all over the town.
   Charming Churro's first concert of her own. In the big finale her heel
   gets stuck and she lands on her bottom, in front of everyone. Someone
   giggles. Biscoff has filmed it all with his new camera. And the next
   morning the whole town talks about it. The format of this file (teile,
   stadt …) is explained at the top of js/spiel-the-sweetheart-abenteuer.js.

   Small games: «Die Finalschritte» (tanz: watch Churro, then dance the
   steps), «Mut-Atmen» (atmen: breathe with Churro before the show),
   «Klatschen» (klatschen: clap the beat until the hall joins in),
   «Der Plumps» (plumps: the new dance step, for everybody).

   Remembered for other adventures (g = D.merk):
     g.peinlich = "klatschen"  clapped the beat so the hall clapped along
                | "aufstehen"  stood up: «That can happen to anyone!»
                | "lachen"     laughed along at first, made up for it
                | "still"      did nothing at first, went to her afterwards
     g.peinlich_film = "gefragt"   asked Churro what should happen to the film
                     | "geloescht" asked Biscoff to delete it
   Refers to: g.gemeint (Kapitel 13) and g.draussen (Kapitel 2), always
   with a fallback.
   ===================================================================== */
(function () {
  "use strict";
  var AB = window.SH_ABENTEUER;
  if (!AB) return;

  var THEATER = "spiel/sh/ort-theater.webp", BACKSTAGE = "spiel/cc/ort-backstage.webp", BUEHNE = "spiel/cc/ort-festbuehne.webp", WERKSTATT = "spiel/cn/ort-werkstatt.webp";
  var KAMERA = "spiel/sh/ab/bb-kamera.webp", GESTUERZT = "spiel/sh/ab/bild-churro-gestuerzt.webp";

  function herz(c, x, y, r) {
    c.beginPath(); c.moveTo(x, y + r * 0.9);
    c.bezierCurveTo(x - r * 1.4, y - r * 0.1, x - r * 0.6, y - r * 1.1, x, y - r * 0.35);
    c.bezierCurveTo(x + r * 0.6, y - r * 1.1, x + r * 1.4, y - r * 0.1, x, y + r * 0.9); c.fill();
  }
  function pfeil(c, x, y, richtung, an, ink) {
    c.save(); c.translate(x, y); c.rotate({ up: 0, right: Math.PI / 2, down: Math.PI, left: -Math.PI / 2 }[richtung]);
    c.fillStyle = an ? "#F2B632" : "#FFF6E1"; c.strokeStyle = ink; c.lineWidth = 4;
    c.beginPath(); c.moveTo(0, -30); c.lineTo(26, 4); c.lineTo(10, 4); c.lineTo(10, 28); c.lineTo(-10, 28); c.lineTo(-10, 4); c.lineTo(-26, 4); c.closePath(); c.fill(); c.stroke();
    c.restore();
  }

  /* =====================================================================
     Small games
     ===================================================================== */

  /* ---------- «Die Finalschritte» and «Der Plumps»: watch, then dance the steps ---------- */
  var PADS = { up: [400, 425], left: [324, 492], right: [476, 492], down: [400, 556] };
  function machTanz(runden, titel, plumps) {
    var POSE = { up: "churro-sprung", left: "churro-seite", right: "churro-seite", down: plumps ? "churro-stolpern" : "churro-dip" };
    function zeigen(t, now) { t.phase = "zeigen"; t.t0 = now + 700; t.eingabe = []; }
    var spiel = {
      pfeile: "alle",
      start: function (api) {
        var t = api.team;
        t.runde = 0; t.fehler = 0; t.fertig = false; t.ruf = null; t.leucht = null;
        zeigen(t, performance.now());
        api.hinweis(plumps ? "Churro zeigt den Plumps vor. Schau zu, dann tanz ihn mit den Pfeiltasten nach!" : "Schau Churro zu. Dann tanz die Schritte mit den Pfeiltasten nach!");
      },
      taste: function (api, k) {
        var t = api.team, now = performance.now();
        if (t.fertig || t.phase !== "du" || !PADS[k]) return;
        var soll = runden[t.runde][t.eingabe.length];
        t.leucht = [k, now];
        if (k !== soll) {
          t.fehler++; t.ruf = { t: "Fast! Churro zeigt es nochmal.", gut: false, at: now };
          zeigen(t, now + 600); return;
        }
        t.eingabe.push(k);
        if (t.eingabe.length === runden[t.runde].length) {
          t.runde++; t.ruf = { t: ["Bravo!", "Wunderbar, Darling!", "Perfekt!"][t.runde % 3], gut: true, at: now };
          if (t.runde >= runden.length) { t.fertig = true; setTimeout(function () { api.fertig({ fehler: t.fehler }); }, 1500); }
          else zeigen(t, now + 700);
        }
      },
      tippen: function (api, x, y) {
        Object.keys(PADS).forEach(function (k) { var p = PADS[k]; if (Math.abs(x - p[0]) < 36 && Math.abs(y - p[1]) < 36) spiel.taste(api, k); });
      },
      zeichne: function (api, now) {
        var c = api.ctx, t = api.team, folge = runden[Math.min(t.runde, runden.length - 1)], zeig = null;
        if (t.phase === "zeigen" && !t.fertig) {
          var i = Math.floor((now - t.t0) / 700);
          if (now >= t.t0 && i < folge.length) zeig = folge[i];
          if (now >= t.t0 && i >= folge.length) t.phase = "du";
        }
        api.raum(plumps ? THEATER : BUEHNE, plumps ? "abend" : "tag");
        c.fillStyle = "rgba(30,15,25,0.3)"; c.fillRect(0, 0, api.W, api.H);
        api.box(140, 14, 520, 70, 16, "#FFF6E1", 4);
        api.text(titel, 400, 38, 22, api.INK, true);
        api.text(t.fertig ? "Geschafft!" : t.phase === "zeigen" ? "Schau gut zu …" : "Jetzt du! Schritt " + (t.eingabe.length + 1) + " von " + folge.length, 400, 68, 15, api.INK);
        /* Churro shows the steps */
        var dran = zeig || (t.leucht && now - t.leucht[1] < 400 ? t.leucht[0] : null);
        var bild = api.bild("spiel/cc/" + (t.fertig ? "churro-knicks" : dran ? POSE[dran] : "churro-offen") + ".webp");
        if (api.ready(bild)) {
          var h = dran === "down" && plumps ? 170 : 230, w = h * bild.naturalWidth / bild.naturalHeight;
          c.save(); c.translate(220, 400); if (dran === "left") c.scale(-1, 1); c.drawImage(bild, -w / 2, -h, w, h); c.restore();
        }
        api.sh(t.fertig ? "jubelt" : "steht", 610, 400, 160);
        /* the round dots */
        runden.forEach(function (r, n) { c.fillStyle = n < t.runde ? "#8FB84E" : n === t.runde ? "#F2B632" : "rgba(255,246,225,0.5)"; c.beginPath(); c.arc(360 + n * 40, 112, 11, 0, Math.PI * 2); c.fill(); c.strokeStyle = api.INK; c.lineWidth = 2; c.stroke(); });
        Object.keys(PADS).forEach(function (k) { pfeil(c, PADS[k][0], PADS[k][1], k, k === dran, api.INK); });
        if (t.ruf && now - t.ruf.at < 1300) { api.box(530, 450, 250, 50, 16, t.ruf.gut ? "#CFE8B8" : "#FBD6CF", 3); api.text(t.ruf.t, 655, 475, 15, api.INK); }
      },
      auto: function (api) { var t = api.team; t.runde = runden.length; t.fertig = true; setTimeout(function () { api.fertig({ fehler: 0 }); }, 300); }
    };
    return spiel;
  }

  /* ---------- «Mut-Atmen»: breathe in, breathe out, with Churro ---------- */
  var atmen = {
    pfeile: false,
    start: function (api) {
      var t = api.team;
      t.r = 50; t.phase = "ein"; t.atem = 0; t.ruhig = 0; t.fertig = false; t.ruf = null;
      api.hinweis("Der Kreis wird gross (einatmen). Leertaste, wenn er den äusseren Ring berührt. Dann wird er klein (ausatmen). Wieder Leertaste beim inneren Ring.");
    },
    taste: function (api, k) {
      var t = api.team, now = performance.now();
      if (t.fertig || k !== "space") return;
      if (t.phase === "ein") {
        if (t.r > 125) { t.phase = "aus"; t.ruhig++; t.ruf = { t: "Und jetzt langsam aus …", at: now }; }
        else t.ruf = { t: "Noch ein bisschen einatmen …", at: now };
      } else {
        if (t.r < 70) { atemZug(api, true); }
        else t.ruf = { t: "Noch ein bisschen ausatmen …", at: now };
      }
    },
    tippen: function (api) { atmen.taste(api, "space"); },
    zeichne: function (api, now) {
      var c = api.ctx, t = api.team;
      if (!t.letzt) t.letzt = now;
      var dt = Math.min(0.05, (now - t.letzt) / 1000); t.letzt = now;
      if (!t.fertig) {
        if (t.phase === "ein") t.r = Math.min(150, t.r + 26 * dt);     // waits at the big ring until the space bar
        else t.r = Math.max(45, t.r - 24 * dt);                          // and at the small ring
      }
      api.raum(BACKSTAGE, "abend");
      c.fillStyle = "rgba(30,15,25,0.35)"; c.fillRect(0, 0, api.W, api.H);
      api.box(150, 14, 500, 70, 16, "#FFF6E1", 4);
      api.text("Mut-Atmen", 400, 38, 23, api.INK, true);
      api.text(t.fertig ? "Viermal geatmet. Ganz ruhig." : "Atemzug " + Math.min(4, t.atem + 1) + " von 4 · " + (t.phase === "ein" ? "einatmen" : "ausatmen"), 400, 68, 15, api.INK);
      c.strokeStyle = "rgba(255,246,225,0.8)"; c.lineWidth = 4; c.setLineDash([10, 8]);
      c.beginPath(); c.arc(400, 330, 140, 0, Math.PI * 2); c.stroke();
      c.beginPath(); c.arc(400, 330, 58, 0, Math.PI * 2); c.stroke(); c.setLineDash([]);
      c.fillStyle = "rgba(245,154,181,0.55)"; c.beginPath(); c.arc(400, 330, t.r, 0, Math.PI * 2); c.fill();
      c.strokeStyle = "#E5483B"; c.lineWidth = 3; c.stroke();
      c.fillStyle = "#E5483B"; herz(c, 400, 330, 20 + t.r * 0.08);
      api.kopf("cc", t.atem >= 3 || t.fertig ? 1 : t.atem >= 1 ? 0 : 3, 150, 560, 130);
      api.sh(t.fertig ? "herz" : "hoert-zu", 650, 570, 150);
      var warte = !t.fertig && ((t.phase === "ein" && t.r >= 150) || (t.phase === "aus" && t.r <= 45));
      if (t.ruf && now - t.ruf.at < 1400) { api.box(230, 500, 340, 48, 14, "#FFF6E1", 3); api.text(t.ruf.t, 400, 524, 15, api.INK); }
      else if (warte) { api.box(230, 500, 340, 48, 14, "#F2B632", 3); api.text(t.phase === "ein" ? "Leertaste: jetzt ausatmen" : "Leertaste: und wieder einatmen", 400, 524, 15, api.INK); }
    },
    auto: function (api) { var t = api.team; t.atem = 4; t.fertig = true; setTimeout(function () { api.fertig({ ruhig: 4 }); }, 300); }
  };
  function atemZug(api, gut) {
    var t = api.team;
    t.atem++; if (gut) t.ruhig++;
    t.phase = "ein"; t.ruf = { t: ["Gut so.", "Schön ruhig.", "Und nochmal …", "Perfekt."][t.atem % 4], at: performance.now() };
    if (t.atem >= 4) { t.fertig = true; setTimeout(function () { api.fertig({ ruhig: t.ruhig }); }, 1500); }
  }

  /* ---------- «Klatschen»: clapping the beat until the whole hall joins in ---------- */
  var TAKT = 640, ANZAHL = 22, FENSTER = 170, HX = 170, TEMPO = 0.42, VOLL = 12;
  var klatschen = {
    pfeile: false,
    start: function (api) {
      var t = api.team;
      t.t0 = performance.now() + 1800; t.schlag = []; for (var i = 0; i < ANZAHL; i++) t.schlag.push({ zeit: t.t0 + i * TAKT, hit: false, weg: false });
      t.treffer = 0; t.serie = 0; t.ruf = null; t.fertig = false; t.blitz = 0;
      api.hinweis("Klatsch mit der Leertaste genau dann, wenn ein Herz bei der Hand ist!");
    },
    taste: function (api, k) { if (k === "space") klatsch(api); },
    tippen: function (api) { klatsch(api); },
    zeichne: function (api, now) {
      var c = api.ctx, t = api.team;
      api.raum(THEATER, "abend");
      c.fillStyle = "rgba(30,15,25,0.35)"; c.fillRect(0, 0, api.W, api.H);
      var mit = [["gs", 3], ["dv", 6], ["bb", 9]];
      mit.forEach(function (x, n) { api.kopf(x[0], t.treffer >= x[1] ? 1 : 0, 560 + n * 80, 140, 70); if (t.treffer >= x[1] && Math.floor(now / 160) % 2) api.text("👏", 560 + n * 80, 60, 22); });
      api.text(t.treffer >= VOLL ? "Der ganze Saal klatscht mit!" : "Wer klatscht mit?", 640, 165, 15, "#FFF6E1");
      var steht = t.treffer >= VOLL;
      var bild = api.bild("spiel/cc/" + (steht ? (Math.floor(now / 500) % 2 ? "churro-knicks" : "churro-sprung") : "churro-stolpern") + ".webp");
      if (api.ready(bild)) { var h = 220, w = h * bild.naturalWidth / bild.naturalHeight; c.drawImage(bild, 300 - w / 2, 320 - h, w, h); }
      api.box(40, 345, 720, 26, 12, "#FFF6E1", 3);
      c.fillStyle = "#E5483B"; api.rr(c, 43, 348, Math.min(714, 714 * t.treffer / VOLL), 20, 10); c.fill();
      api.text("Mut-o-Meter", 400, 359, 13, api.INK);
      api.box(40, 395, 720, 120, 20, "rgba(255,246,225,0.92)", 3);
      c.strokeStyle = api.INK; c.lineWidth = 4; c.beginPath(); c.arc(HX, 455, 40, 0, Math.PI * 2); c.stroke();
      api.text(t.blitz && now - t.blitz < 160 ? "👏" : "✋", HX, 457, 34, api.INK);
      t.schlag.forEach(function (s) {
        if (s.hit || s.weg) return;
        var x = HX + (s.zeit - now) * TEMPO;
        if (x > 780 || x < 30) return;
        c.fillStyle = "#E5483B"; herz(c, x, 455, 22);
      });
      if (now < t.t0 - 200) api.text(String(Math.ceil((t.t0 - now) / 600)), 400, 455, 44, api.INK, true);
      if (t.ruf && now - t.ruf[1] < 600) api.text(t.ruf[0], 520, 455, 26, t.ruf[0] === "Super!" ? "#2F6B1E" : "#A23B2E", true);
      t.schlag.forEach(function (s) { if (!s.hit && !s.weg && now - s.zeit > FENSTER) { s.weg = true; t.serie = 0; } });
      if (!t.fertig && t.schlag.every(function (s) { return s.hit || s.weg; })) {
        t.fertig = true;
        if (t.treffer < VOLL) { t.treffer = VOLL; api.hinweis("Gold Standard und Dough Vinci klatschen einfach weiter. Zusammen schafft ihr den Takt!"); }
        setTimeout(function () { api.fertig(t.treffer); }, 1600);
      }
      if (steht) { api.box(250, 528, 300, 50, 16, "#8FB84E", 3); api.text("Churro steht wieder!", 400, 553, 20, "#FFF6E1", true); }
    },
    auto: function (api) { var t = api.team; t.treffer = VOLL; t.schlag.forEach(function (s) { s.hit = true; }); }
  };
  function klatsch(api) {
    var t = api.team, now = performance.now(), best = null, bd = FENSTER;
    t.blitz = now;
    t.schlag.forEach(function (s) { if (!s.hit && !s.weg) { var d = Math.abs(s.zeit - now); if (d < bd) { bd = d; best = s; } } });
    if (best) { best.hit = true; t.treffer++; t.serie++; t.ruf = ["Super!", now]; }
    else t.ruf = ["Daneben", now];
  }

  /* =====================================================================
     The story in ten parts
     ===================================================================== */
  function mutig(m) { return m.weg === "klatschen" || m.weg === "aufstehen"; }
  /* the film on Biscoff's camera: a little screen in the scene */
  var BILDSCHIRM = { id: "schirm", x: 0, male: function (api) {
    var img = api.bild(GESTUERZT); if (!api.ready(img)) return;
    api.box(300, 40, 240, 200, 14, "#2A1D18", 4);
    api.ctx.drawImage(img, 312, 52, 216, 176);
    api.text("▶ Zeitlupe", 420, 222, 13, "#FFF6E1");
  } };

  AB.add({
    id: "peinlich", nr: 14, titel: "Das ist peinlich!",
    thema: "Mitgefühl · Würde · Zivilcourage",
    frage: "Mitlachen, wegschauen oder etwas tun?",
    bild: THEATER, dauer: "etwa 45 Minuten · 10 Teile",
    text: "Charming Churros erstes eigenes Konzert. Der Saal ist voll. Beim grossen Finale bleibt ihr Absatz hängen, und sie landet vor allen auf dem Po. Jemand kichert. Und Biscoff hat alles gefilmt.",
    start: "t1",
    teile: [
      { titel: "Heute Abend: Charming Churro!", zeit: "Morgen", szene: "t1", text: "Die ganze Stadt hängt Plakate auf. Heute ist Churros grosser Abend." },
      { titel: "Die Generalprobe", zeit: "Mittag", szene: "t2", text: "Churro übt ihr Finale. Sweetheart tanzt mit." },
      { titel: "Die Filmkamera 3000", zeit: "Nachmittag", szene: "t3", text: "Biscoff hat etwas gebaut. Es filmt alles. Wirklich alles." },
      { titel: "Lampenfieber", zeit: "Abend", szene: "t4", text: "Hinter der Bühne. Churros Bauch macht Purzelbäume." },
      { titel: "Das Finale", zeit: "Abend", szene: "t5", text: "Die Drehung aller Drehungen. Einmal, zweimal, dreimal …" },
      { titel: "Ganz allein da oben", zeit: "Abend", szene: "t6", text: "Churro sitzt auf der Bühne. Wie geht es weiter?" },
      { titel: "Der Plumps", zeit: "Abend", szene: "t7", text: "Ein neuer Tanzschritt ist geboren." },
      { titel: "Vor dem Theater", zeit: "Nacht", szene: "t8", text: "Nach dem Konzert. Biscoff will allen etwas zeigen." },
      { titel: "Am nächsten Morgen", zeit: "Morgen", szene: "t9", text: "Die ganze Stadt redet. Und Sweetheart entscheidet, was er erzählt." },
      { titel: "Zugabe!", zeit: "Morgen", szene: "t10", text: "Churro hat eine Überraschung. Diesmal eine geplante." }
    ],
    /* test paths: Teil 2 (the crack), Teil 3 (the camera), Teil 5 (the big decision), Teil 6 (backstage), Teil 8 (the film), Teil 9 (the gossip) */
    auto: { "0": [0, 0, 0, 0, 0], "1": [1, 1, 1, 1, 1], "2": [0, 1, 2, 1, 0, 1, 2, 0, 0], "3": [1, 0, 3, 0, 3, 1, 1], "4": [2, 0, 0] },
    spiele: {
      tanz: machTanz([["left", "right", "up"], ["left", "right", "up", "down"], ["up", "left", "right", "down", "up"]], "Die Finalschritte", false),
      plumps: machTanz([["left", "right", "down"], ["up", "down", "left", "down"]], "Der Plumps – alle tanzen mit!", true),
      atmen: atmen, klatschen: klatschen
    },
    szenen: {

      /* ---------- Teil 1: Heute Abend: Charming Churro! ---------- */
      t1: [
        { musik: "froh" }, { licht: "tag" },
        { stadt: {
          ziel: "Heute Abend ist Churros Konzert. Geh zum Theater. Unterwegs sind alle beschäftigt.",
          start: [640, 1190],
          punkte: [
            { id: "t1dv", wer: "dv", at: [300, 728], name: "mit Dough Vinci reden", t: [
              { w: "dv", m: 1, t: "Ich male die Plakate! «CHARMING CHURRO – HEUTE ABEND!» Mit so viel Glitzer, dass man sie vom Mond aus sieht." },
              { w: "dv", m: 0, t: "Das dritte Plakat ist etwas schief geworden. Ich nenne es «Churro im Wind»." }
            ] },
            { id: "t1gs", wer: "gs", at: [690, 1010], name: "mit Gold Standard reden", t: [
              { w: "gs", m: 1, t: "Ich habe die Stühle im Theater gezählt. Hundertzwölf. Ich habe sie nach Grösse sortiert. Die Kleinen vorne." },
              { w: "gs", m: 0, t: "Und ich klatsche nach jedem Lied genau acht Sekunden lang. Das ist höflich, aber nicht übertrieben." }
            ] },
            { id: "t1bb", bild: KAMERA, at: [522, 958], h: 96, name: "mit Biscoff reden", t: [
              { w: "bb", m: 1, t: "Sweetheart! Schau, was ich gebaut habe! Die Filmkamera 3000! Sie filmt alles. Wirklich alles." },
              { w: "bb", m: 1, t: "Komm heute Nachmittag in die Werkstatt, dann zeige ich dir, wie sie geht." }
            ] },
            { id: "t1theater", ort: "theater", name: "ins Theater gehen", ziel: true, t: [{ szene: "t2" }] }
          ],
          fertig: function () { return null; }
        } }
      ],

      /* ---------- Teil 2: Die Generalprobe ---------- */
      t2: [
        { musik: "froh" },
        { ort: BUEHNE, licht: "tag" },
        { leute: [{ id: "ccbuehne", bild: "spiel/cc/churro-wirbel.webp", x: 480, h: 230 }, { wer: "gs", x: 700, flip: true }] }, { sx: 240 },
        { w: "cc", m: 1, t: "Darling! Du kommst genau richtig. Die Generalprobe! Ich zeige dir die Schritte vom Finale. Du tanzt sie nach." },
        { w: "cc", m: 0, t: "Wenn du sie kannst, kann ich sie auch. So einfach ist das. Hoffentlich." },
        { spiel: "tanz" },
        { w: "cc", m: 1, t: function (m) { var f = (m.spiel_tanz && m.spiel_tanz.fehler) || 0; return f === 0 ? "Fehlerfrei! Du bist ein Naturtalent, Darling." : "Ein paar Wackler. Genau wie bei mir. Wir sind ein Team!"; } },
        { w: "*", t: "Beim letzten Schritt bleibt Sweetheart fast mit dem Fuss hängen. Da ist eine schmale Ritze im Bühnenboden." },
        { frage: "Was macht Sweetheart?", wahl: [
          { t: "Gold Standard Bescheid sagen.", tun: [
            { setze: { ritze: "gemeldet" } },
            { w: "sh", p: "spricht", t: "Gold, da ist eine Ritze im Boden. Genau da, wo Churro dreht." },
            { w: "gs", m: 1, t: "Klebeband! Erledigt. Hält bombenfest. Ich habe zwei Streifen genommen. Zur Sicherheit." }
          ] },
          { t: "«Ach, die ist sicher nicht schlimm.»", tun: [
            { setze: { ritze: "egal" } },
            { w: "sh", p: "denkt", t: "(Die ist ja ganz klein. Das merkt niemand.)" }
          ] }
        ] },
        { w: "cc", m: 3, t: "Heute Abend. Vor hundertzwölf Leuten. Ich muss jetzt kurz an etwas anderes denken." },
        { szene: "t3" }
      ],

      /* ---------- Teil 3: Die Filmkamera 3000 ---------- */
      t3: [
        { musik: "froh" },
        { ort: WERKSTATT, licht: "tag" },
        { leute: [{ id: "bbkam", bild: KAMERA, x: 520, h: 220 }] }, { sx: 220 },
        { w: "*", t: "In der Werkstatt surrt etwas. Biscoff steht hinter seiner Kamera und filmt eine Fliege." },
        { erkunden: {
          ziel: "Schau dich in der Werkstatt um.",
          punkte: [
            { id: "regal", x: 300, name: "die Filmrollen ansehen", t: [
              { w: "*", t: "Im Regal stehen Filmrollen. Auf den Etiketten steht: «Biscoff fällt vom Stuhl, Teil 1 bis 12». «Biscoff und die Torte». «Biscoff gegen die Drehtür»." },
              { w: "bb", m: 1, t: "Über mich selbst lache ich am liebsten! Ich bin sehr lustig, wenn ich falle." }
            ] },
            { id: "kamera", x: 520, name: "mit Biscoff reden", t: [
              { w: "bb", m: 1, t: "Die Filmkamera 3000! Sie hat Zeitlupe. Und Zoom. Und einen Knopf, von dem ich nicht weiss, was er macht." },
              { w: "bb", m: 1, t: "Heute Abend filme ich Churros ganzes Konzert. Am Fest zeigen wir den Film auf der grossen Leinwand. Alle werden ihn sehen!" },
              { frage: "Was sagt Sweetheart?", wahl: [
                { t: "«Weiss Churro davon? Frag sie vorher, ob sie gefilmt werden will.»", tun: [
                  { setze: { vorher: true } },
                  { w: "bb", m: 2, t: "Vorher fragen? Dann ist es ja keine Überraschung mehr!" },
                  { w: "bb", m: 0, t: "… Na gut. Vielleicht frage ich nachher. Wenn ich daran denke." }
                ] },
                { t: "«Cool! Zeig mal, wie die Zeitlupe geht!»", tun: [
                  { w: "*", t: "Biscoff filmt Sweetheart, wie er winkt. In Zeitlupe dauert das Winken eine halbe Minute." },
                  { w: "sh", p: "ab/sh-lacht-verlegen", t: "Ich sehe aus wie ein sehr langsamer Pfannkuchen." }
                ] }
              ] }
            ] }
          ],
          fertig: function (m) { return m._v_kamera ? [{ w: "*", t: "Draussen wird es langsam dunkel. Gleich geht es los." }, { szene: "t4" }] : null; }
        } }
      ],

      /* ---------- Teil 4: Lampenfieber ---------- */
      t4: [
        { musik: "ruhig" },
        { ort: BACKSTAGE, licht: "abend" },
        { leute: [{ id: "ccpuh", bild: "spiel/sh/churro-erschoepft.webp", x: 560, h: 220 }, { wer: "bb", x: 220 }, { wer: "gs", x: 700, flip: true }] }, { sx: 380 },
        { w: "*", t: "Heute ist Charming Churros grosser Abend. Ihr erstes eigenes Konzert im Theater. Der Saal ist ausverkauft." },
        { erkunden: {
          ziel: "Schau hinter der Bühne vorbei, bevor es losgeht.",
          punkte: [
            { id: "bb4", x: 220, name: "mit Biscoff reden", t: [
              { w: "bb", m: 1, t: "Die Kamera ist bereit! Ich habe einen Platz ganz vorne. Mit Blick auf alles." },
              { wenn: function (m) { return m.vorher; }, dann: [{ w: "bb", m: 0, t: "Ich wollte Churro fragen. Aber sie war gerade beim Schminken. Und dann beim Aufwärmen. Und dann war sie so aufgeregt." }] }
            ] },
            { id: "gs4", x: 700, name: "mit Gold Standard reden", t: [
              { w: "gs", m: 1, t: "Hundertzwölf Stühle, hundertzwölf Gäste. Alles nach Plan." },
              { wenn: function (m) { return m.ritze === "gemeldet"; }, dann: [{ w: "gs", m: 0, t: "Und das Klebeband auf der Ritze hält. Ich habe dreimal draufgestampft." }] }
            ] },
            { id: "cc4", x: 560, name: "mit Churro reden", t: [
              { w: "cc", m: 3, t: "Darling, mein Bauch macht Purzelbäume. Hundertzwölf Leute. Zweihundertvierundzwanzig Augen." },
              { w: "cc", m: 3, t: "Was, wenn ich beim Finale stolpere? Vor allen? Dann will ich im Boden versinken. Und zwar sofort." },
              { w: "sh", p: "herz", t: "Du stolperst nicht. Und wenn doch, dann bist du immer noch Charming Churro." },
              { w: "sh", p: "hoert-zu", t: "Komm, wir atmen zusammen. Ganz langsam." },
              { spiel: "atmen" },
              { w: "cc", m: 1, t: "Hui. Das hilft. Mein Bauch macht nur noch kleine Purzelbäume." },
              { w: "cc", m: 1, t: "Du sagst immer die richtigen Sachen. Fast immer." }
            ] }
          ],
          fertig: function (m) { return m._v_cc4 ? [{ w: "*", t: "Eine Glocke klingelt. Noch eine Minute." }, { szene: "t5" }] : null; }
        } }
      ],

      /* ---------- Teil 5: Das Finale ---------- */
      t5: [
        { musik: "fest" },
        { ort: THEATER, licht: "abend" },
        { leute: [{ id: "ccbuehne", bild: "spiel/cc/churro-wirbel.webp", x: 420, y: 470, h: 230 }, { wer: "gs", x: 690, flip: true }, { wer: "bb", x: 110 }] }, { sx: 240 },
        { w: "*", t: "Das Licht geht aus. Ein Scheinwerfer. Churro singt, und der ganze Saal ist still vor Staunen." },
        { w: "*", t: "Dann das Finale. Die Drehung aller Drehungen. Einmal, zweimal, dreimal …" },
        { stelle: { id: "ccbuehne", bild: "spiel/cc/churro-stolpern.webp", x: 420, y: 480, h: 200 } },
        { w: "*", t: "Knack. Der Absatz bleibt in einer Ritze hängen. Churro stolpert, rutscht und landet auf dem Po. Mitten auf der Bühne." },
        { w: "*", t: "Die Musik hört auf. Es ist ganz still. Dann kichert jemand im Saal. Und noch jemand." },
        { w: "bb", m: 1, t: "(flüstert) Ich hab's! Ich hab alles drauf! In Zeitlupe!" },
        { w: "cc", m: 3, t: "…" },
        { inneres: {
          frage: "Churro sitzt auf der Bühne. Alle schauen hin.",
          gedanken: [
            { name: "Lachen", farbe: "#DBA946", t: "Es sah wirklich lustig aus. Ich muss mir auf die Lippe beissen." },
            { name: "Mitgefühl", farbe: "#D97B8A", t: "Sie hat sich so auf heute gefreut. Und genau davor hatte sie Angst." },
            { name: "Angst", farbe: "#749CBE", t: "Wenn ich jetzt etwas mache, schauen alle auf MICH." },
            { name: "Ärger", farbe: "#B9705A", t: "Warum filmt Biscoff das? Und warum lachen die da hinten?" },
            { name: "Erinnerung", farbe: "#8C6BB1", t: function (m, g) { return g.gemeint ? "Ich weiss noch, wie Choc Noir auf seine Schuhe geschaut hat, als alle sein Banner gelesen haben. Genau so schaut Churro jetzt." : "Mir ist auch schon mal etwas Peinliches passiert. Ich wollte nur, dass alle wegschauen."; } }
          ],
          schluss: "Lachen ist nicht verboten. Die Frage ist nur: Lacht man mit jemandem oder über jemanden?"
        } },
        { frage: "Was macht Sweetheart?", wahl: [
          { t: "Laut klatschen, im Takt. Vielleicht machen die anderen mit.", tun: [
            { setze: { weg: "klatschen" } },
            { w: "sh", p: "ab/sh-klatscht", t: "(klatscht) Klatsch. Klatsch. Klatsch." },
            { w: "*", t: "Es ist sehr laut, wenn man der Einzige ist." },
            { szene: "t6" }
          ] },
          { t: "Aufstehen und rufen: «Das kann jedem passieren!»", tun: [
            { setze: { weg: "aufstehen" } },
            { w: "sh", p: "mutig", t: "Das kann jedem passieren! Weiter, Churro! Wir wollen das Finale!" },
            { w: "*", t: "Einen Moment lang ist es noch stiller. Dann steht auch Gold Standard auf." },
            { w: "gs", m: 1, t: "Genau! Ich habe sogar extra acht Sekunden Applaus geplant. Und die hat sie noch nicht bekommen!" },
            { w: "sh", p: "mutig", t: "Und jetzt alle im Takt!" },
            { szene: "t6" }
          ] },
          { t: "Ein bisschen mitlachen. Es war ja wirklich lustig.", tun: [
            { setze: { weg: "lachen" } },
            { w: "sh", p: "ab/sh-lacht-verlegen", t: "Hihi …" },
            { w: "*", t: "Nur kurz. Aber auf der Bühne sieht Churro genau in diesem Moment zu ihm. Sie steht auf, ohne ein Wort, und rennt hinter den Vorhang." },
            { szene: "t6" }
          ] },
          { t: "Nichts tun. Warten, bis es vorbei ist.", tun: [
            { setze: { weg: "still" } },
            { w: "*", t: "Niemand macht etwas. Die Stille dauert ewig. Churro steht allein auf, verbeugt sich steif und geht hinter den Vorhang." },
            { szene: "t6" }
          ] }
        ] }
      ],

      /* ---------- Teil 6: Ganz allein da oben ---------- */
      t6: [
        { musik: "traurig" },
        { wenn: function (m) { return mutig(m); }, dann: [{ szene: "t6klatsch" }] },
        { ort: BACKSTAGE, licht: "abend" },
        { leute: [{ id: "ccpuh", bild: "spiel/sh/churro-erschoepft.webp", x: 540, h: 220 }] }, { sx: 330 },
        { w: "*", t: "Hinter der Bühne sitzt Churro auf einer Kiste. Ihr Absatz ist abgebrochen." },
        { wenn: function (m) { return m.weg === "lachen"; }, dann: [
          { w: "cc", m: 3, t: "Du hast gelacht. Ich hab's gesehen." },
          { frage: "Was sagt Sweetheart?", schleife: true, wahl: [
            { t: "«Ja. Das war nicht in Ordnung. Es tut mir leid.»", raus: true, tun: [
              { setze: { entschuldigt: true } },
              { w: "sh", p: "ab/sh-beschaemt", t: "Ja. Ich habe gelacht. Das war nicht in Ordnung. Es tut mir leid." },
              { w: "cc", m: 3, t: "Danke, dass du es nicht abstreitest." }
            ] },
            { t: "«Ich habe nicht über DICH gelacht. Nur über den Moment.»", tun: [
              { w: "cc", m: 3, t: "Für mich hat sich das genau gleich angefühlt, Darling." },
              { w: "sh", p: "denkt", t: "(Sie hat recht. Von der Bühne aus sieht man den Unterschied nicht.)" }
            ] },
            { t: "Sich einfach neben sie setzen.", tun: [
              { w: "*", t: "Sweetheart setzt sich neben sie. Eine Weile sagt keiner etwas." },
              { w: "cc", m: 3, t: "Das hilft. Ein bisschen. Aber gelacht hast du trotzdem." }
            ] }
          ] }
        ], sonst: [
          { w: "cc", m: 3, t: "Alle haben geschaut. Und keiner hat etwas gemacht." },
          { w: "sh", p: "entschuldigt", t: "Ich auch nicht. Ich war wie eingefroren. Das tut mir leid." },
          { w: "cc", m: 0, t: "Eingefroren. Ja. Das kenne ich. So war ich auf der Bühne auch." }
        ] },
        { w: "cc", m: 0, t: "Weisst du, was das Schlimmste ist? Das Lied ist nicht fertig. Und ich wollte es so gern fertig singen." },
        { frage: "Und jetzt?", wahl: [
          { t: "«Komm. Ich gehe mit dir zurück. Und ich klatsche, so laut ich kann.»", tun: [
            { w: "cc", m: 2, t: "Mit einem Schuh?" },
            { w: "sh", p: "mutig", t: "Mit einem Schuh. Das wird der berühmteste Schuh von Zürich." },
            { setze: { zurueck: true } }
          ] },
          { t: "«Du musst nicht. Du darfst auch einfach gehen.»", tun: [
            { w: "cc", m: 0, t: "Ich darf … Danke, dass du das sagst. Gerade deshalb will ich zurück." },
            { w: "cc", m: 1, t: "Aber du klatschst. Versprochen?" },
            { setze: { zurueck: true } }
          ] }
        ] },
        { szene: "t6klatsch" }
      ],
      t6klatsch: [
        { musik: "froh" },
        { spiel: "klatschen" },
        { ort: THEATER, licht: "abend" },
        { leute: [{ id: "ccbuehne", bild: "spiel/cc/churro-knicks.webp", x: 420, y: 480, h: 220 }, { wer: "gs", x: 690, b: 1, flip: true }, { wer: "bb", x: 110 }] }, { sx: 240 },
        { w: "*", t: function (m) { return m.zurueck ? "Churro humpelt zurück ins Licht. Ein Schuh, ein Absatz, ein Lächeln. Und der ganze Saal klatscht im Takt." : "Churro steht auf. Erst langsam. Dann mit einem Schwung, der den ganzen Saal mitreisst."; } },
        { szene: "t7" }
      ],

      /* ---------- Teil 7: Der Plumps ---------- */
      t7: [
        { musik: "fest" },
        { ort: THEATER, licht: "abend" },
        { leute: [{ id: "ccbuehne", bild: "spiel/cc/churro-knicks.webp", x: 420, y: 480, h: 220 }, { wer: "gs", x: 690, b: 1, flip: true }, { wer: "bb", x: 110 }] }, { sx: 240 },
        { w: "cc", m: 1, t: "Darlings! Das war natürlich Absicht. Mein neuer Tanzschritt. Er heisst … «Der Plumps»!" },
        { w: "*", t: "Alle lachen. Diesmal MIT ihr. Das ist ein ganz anderes Lachen." },
        { w: "cc", m: 1, t: "Und jetzt alle! Ich zeige ihn vor. Links, rechts … und PLUMPS!" },
        { spiel: "plumps" },
        { w: "*", t: "Hundertzwölf Leute plumpsen auf ihre Stühle. Gold Standard plumpst exakt acht Sekunden lang." },
        { w: "*", t: "Dann singt Churro das Finale zu Ende. Ohne Drehung. Dafür mit dem höchsten C, das das Theater je gehört hat." },
        { wenn: function (m) { return m.ritze === "egal"; }, dann: [
          { w: "sh", p: "ab/sh-beschaemt", t: "(Die Ritze. Ich habe sie heute Mittag gesehen und nichts gesagt.)" },
          { w: "sh", p: "spricht", t: "Churro? Ich habe die Ritze heute Mittag gesehen. Ich dachte, die ist nicht schlimm." },
          { w: "cc", m: 0, t: "Ich habe sie auch gesehen, Darling. Wir haben beide gedacht: Das passt schon. Nächstes Mal sagen wir es. Beide." }
        ], sonst: [
          { w: "gs", m: 3, t: "Das Klebeband hat sich gelöst. Ich hätte vor dem Finale nochmal nachschauen sollen." },
          { w: "cc", m: 1, t: "Niemand ist schuld, Gold. Ritzen passieren. Plumpse auch." }
        ] },
        { wenn: function (m) { return mutig(m); }, dann: [
          { wert: "zivilcourage", warum: function (m) { return m.weg === "aufstehen" ? "Sweetheart ist vor allen aufgestanden, als Churro allein war. Zuerst war er der Einzige. Dann nicht mehr." : "Sweetheart hat als Erster geklatscht, als alle nur geschaut haben. Allein. Bis die anderen mitgemacht haben."; } }
        ], sonst: [
          { wert: "mitgefuehl", warum: "Sweetheart hat zuerst nichts gemacht oder sogar mitgelacht. Dann ist er zu Churro gegangen und hat ihr zurück auf die Bühne geholfen." }
        ] },
        { szene: "t8" }
      ],

      /* ---------- Teil 8: Vor dem Theater ---------- */
      t8: [
        { musik: "nacht" }, { licht: "nacht" },
        { stadt: {
          ziel: "Nach dem Konzert. Biscoff winkt vor dem Theater mit seiner Kamera.",
          start: [900, 740],
          punkte: [
            { id: "t8dv", wer: "dv", at: [800, 720], flip: true, name: "mit Dough Vinci reden", t: [
              { w: "dv", m: 1, t: "Hast du Biscoffs Film schon gesehen? Daraus mache ich ein Daumenkino. Mit Glitzer. Churro plumpst in hundert Bildern." },
              { w: "sh", p: "denkt", t: "(Hundert Mal plumpsen. Ob Churro das will?)" }
            ] },
            { id: "t8gs", wer: "gs", at: [690, 1010], name: "mit Gold Standard reden", t: [
              { w: "gs", m: 0, t: "Biscoff will den Film am Fest auf der grossen Leinwand zeigen. Vor der ganzen Stadt." },
              { w: "gs", m: 3, t: "Ich weiss nicht, ob das eine gute Idee ist. Ich habe heute schon einmal zu lange gewartet. Was meinst du?" }
            ] },
            { id: "t8bb", bild: KAMERA, at: [868, 748], h: 96, name: "zu Biscoff und seiner Kamera gehen", ziel: true, t: [{ szene: "t8b" }] }
          ],
          fertig: function () { return null; }
        } }
      ],
      t8b: [
        { musik: "spannend" },
        { ort: BUEHNE, licht: "abend" },
        { leute: [{ wer: "bb", x: 520, b: 1, flip: true }, { wer: "dv", x: 640, flip: true }, { wer: "gs", x: 740, flip: true }] }, { sx: 330 },
        { w: "bb", m: 1, t: "Leute! Schaut mal! Der Plumps in Zeitlupe! Den zeigen wir am Fest auf der grossen Leinwand. Alle werden lachen!" },
        { w: "dv", m: 1, t: "Daraus könnte ich ein Daumenkino machen. Mit Glitzer." },
        { w: "gs", m: 0, t: "Ist das … eine gute Idee?" },
        { wenn: function (m, g) { return g.draussen && !(g.draussen === "fragen" || g.draussen === "wechseln" || g.draussen === "neu" || g.draussen_repariert); }, dann: [
          { w: "bb", m: 0, t: "Ich werde sonst immer ausgelacht. Einmal habe ICH den lustigsten Film. Das ist doch auch schön, oder?" }
        ] },
        { wenn: function (m) { return m.vorher; }, dann: [
          { w: "bb", m: 3, t: "Ich weiss, ich wollte Churro vorher fragen. Ich habe es vergessen. Ehrlich." }
        ] },
        { frage: "Was macht Sweetheart?", schleife: true, wahl: [
          { t: "«Wir fragen Churro, was mit dem Film passieren soll.»", raus: true, tun: [
            { setze: { film: "gefragt" } }, { weg: "schirm" },
            { stelle: { id: "ccda", bild: "spiel/cc/churro-offen.webp", x: 200, h: 220 } },
            { w: "cc", m: 0, t: "Ihr fragt mich? … Das hat heute noch keiner gemacht." },
            { w: "cc", m: 0, t: "Löschen. Heute ist es noch zu frisch. Vielleicht lache ich in einem Jahr darüber. Aber DANN entscheide ich, wer es sieht." },
            { w: "bb", m: 3, t: "Okay. Ich lösche … «Plumps_final_final_2». Tschüss, bester Film meines Lebens." },
            { w: "cc", m: 1, t: "Biscoff? Danke. Und filmst du nächstes Mal das Finale? Das richtige?" },
            { w: "bb", m: 1, t: "In Zeitlupe!" }
          ] },
          { t: "«Biscoff, lösch das bitte.»", raus: true, tun: [
            { setze: { film: "geloescht" } }, { weg: "schirm" },
            { w: "bb", m: 3, t: "Aber es ist mein bester Film! Sie fällt so … elegant!" },
            { w: "sh", p: "mutig", t: "Für Churro war es der schlimmste Moment des Abends. Den muss nicht die ganze Stadt sehen." },
            { w: "bb", m: 0, t: "… Na gut. Gelöscht. Aber nur, weil du so streng schaust. Das kannst du gar nicht gut." },
            { w: "sh", p: "erroetet", t: "Ich übe noch." }
          ] },
          { t: "«Zeig mal!» … Hihi.", tun: [
            { stelle: BILDSCHIRM },
            { w: "*", t: "Biscoff spielt den Film ab. Der Plumps in Zeitlupe. Dough Vinci prustet los." },
            { stelle: { id: "ccda", bild: "spiel/sh/churro-erschoepft.webp", x: 200, h: 220 } },
            { w: "*", t: "Da kommt Churro aus dem Theater. Sie sieht den Bildschirm. Sie sieht, wer lacht." },
            { w: "cc", m: 3, t: "Oh. Ihr schaut euch das an. Toll." },
            { w: "sh", p: "besorgt", t: "(Das ist schon das zweite Mal heute, dass sie zuschauen muss, wie andere über sie lachen.)" }
          ] },
          { t: "Nichts sagen. Es ist ja Biscoffs Film.", tun: [
            { w: "bb", m: 1, t: "Super! Dann bereite ich schon mal die grosse Leinwand vor!" },
            { w: "sh", p: "denkt", t: "(Biscoffs Film. Aber Churros Po. Und Churros schlimmster Moment.)" }
          ] }
        ] },
        { wenn: function (m) { return m.film === "gefragt"; }, dann: [
          { wert: "respekt", warum: "Sweetheart hat Churro selbst entscheiden lassen. Es ist ihr Moment, auch wenn es ein peinlicher war." }
        ], sonst: [
          { wert: "respekt", warum: "Sweetheart hat Biscoff gebeten, den Film zu löschen. Churros schlimmster Moment gehört nicht auf eine Leinwand." }
        ] },
        { wenn: function (m) { return m.weg === "lachen"; }, dann: [
          { wert: "verantwortung", warum: "Sweetheart hat mitgelacht. Er hat es nicht abgestritten und danach geholfen, dass Churro ihr Lied fertig singen konnte." }
        ] },
        { szene: "t9" }
      ],

      /* ---------- Teil 9: Am nächsten Morgen ---------- */
      t9: [
        { musik: "froh" }, { licht: "tag" },
        { stadt: {
          ziel: "Am nächsten Morgen redet die ganze Stadt über gestern. Churro probt schon wieder im Theater.",
          start: [640, 1190],
          punkte: [
            { id: "t9cn", wer: "cn", at: [560, 432], flip: true, name: "mit Choc Noir reden", t: [
              { w: "cn", m: 0, t: "Ich habe gehört, im Theater ist gestern jemand hingefallen. Ich war leider auf Patrouille. Stimmt das?" },
              { frage: "Was erzählt Sweetheart?", wahl: [
                { t: "«Ja. Und dann hat sie einen neuen Tanz erfunden: den Plumps!»", tun: [
                  { setze: { erzaehlt: "gut" } },
                  { w: "cn", m: 1, t: "Ein Tanz aus einem Sturz. Interessant. Das notiere ich unter «mutig»." }
                ] },
                { t: "«Ja! Voll peinlich, mitten auf den Po!»", tun: [
                  { setze: { erzaehlt: "peinlich" } },
                  { w: "cn", m: 2, t: "Hm. So genau wollte ich es gar nicht wissen." },
                  { w: "sh", p: "ab/sh-schaemt", t: "(Oh. Jetzt habe ich es genau so weitererzählt, wie Churro es nicht wollte.)" },
                  { w: "sh", p: "spricht", t: "Eigentlich war das Beste danach: Sie ist aufgestanden und hat einen neuen Tanz erfunden. Den Plumps." },
                  { w: "cn", m: 1, t: "Das klingt besser. Das notiere ich lieber." }
                ] }
              ] }
            ] },
            { id: "t9dv", wer: "dv", at: [300, 728], name: "mit Dough Vinci reden", t: [
              { w: "dv", m: 1, t: function (m) { return m.film ? "Kein Daumenkino. Ich male stattdessen ein Plakat: «Der Plumps – der neue Tanz von Charming Churro». Mit ihr in der Mitte. Stehend." : "Das Daumenkino lasse ich. Ich male lieber ein Plakat: «Der Plumps – der neue Tanz». Mit Churro. Stehend."; } }
            ] },
            { id: "t9bb", bild: KAMERA, at: [522, 958], h: 96, name: "mit Biscoff reden", t: [
              { w: "bb", m: 1, t: "Ich habe heute Morgen mich selbst gefilmt, wie ich hinfalle. Absichtlich. Siebenmal." },
              { w: "bb", m: 1, t: "Das ist MEIN Film. Den darf jeder sehen. Ich habe nämlich Ja gesagt." }
            ] },
            { id: "t9theater", ort: "theater", name: "ins Theater gehen", ziel: true, t: [{ szene: "t10" }] }
          ],
          fertig: function () { return null; }
        } }
      ],

      /* ---------- Teil 10: Zugabe! ---------- */
      t10: [
        { musik: "fest" },
        { ort: THEATER, licht: "tag" },
        { leute: [{ id: "ccbuehne", bild: "spiel/cc/churro-sprung.webp", x: 460, y: 480, h: 230 }] }, { sx: 220 },
        { w: "cc", m: 1, t: "Darling! Heute Abend gibt es eine Zugabe. Mit dem Plumps. Absichtlich. Zweimal." },
        { wenn: function (m) { return m.film === "gefragt"; }, dann: [
          { w: "cc", m: 1, t: "Und Biscoff filmt. Ich habe ihn gefragt, ob er will. Diesmal habe ICH gefragt. Das fühlt sich gut an." }
        ] },
        { wenn: function (m) { return m.erzaehlt === "gut"; }, dann: [
          { w: "cc", m: 1, t: "Choc Noir hat mir gesagt, was du ihm erzählt hast. «Ein neuer Tanz.» Danke, Darling." }
        ] },
        { w: "cc", m: 0, t: "Weisst du, was ich gelernt habe? Peinlich ist es nur so lange, bis jemand freundlich ist." },
        { w: "sh", p: "ab/sh-klatscht", t: "Dann klatsche ich heute Abend wieder als Erster." },
        { szene: "augen" }
      ],
      augen: [
        { musik: "ruhig" },
        { augen: {
          titel: "Derselbe Plumps, vier Mal erlebt.",
          seiten: [
            ["cc", 3, "Ich hatte das Gefühl, der ganze Saal schaut nur noch auf meinen Po. Und dann hat jemand geklatscht. Das werde ich nie vergessen."],
            ["bb", 2, "Ich lache ständig über mich selbst. Ich dachte, alle sind so. Ich habe nicht daran gedacht, sie zu fragen."],
            ["gs", 0, function (m) { return mutig(m) ? "Ich habe nicht gelacht. Aber ich habe auch nichts gemacht. Bis Sweetheart angefangen hat. Dann war es ganz leicht." : "Ich wusste nicht, was richtig ist. Also habe ich gar nichts gemacht. Das war auch eine Entscheidung."; }],
            ["sh", "denkt", function (m) { return m.weg === "lachen" ? "Mein Lachen war nur kurz. Aber es war genau in dem Moment, als sie mich angeschaut hat." : m.weg === "still" ? "Ich war wie eingefroren. Wegschauen fühlt sich an wie nichts tun. Für Churro war es aber nicht nichts." : "Allein zu klatschen war das Lauteste und Mutigste, was ich je gemacht habe. Danach war ich nicht mehr allein."; }]
          ],
          schluss: "Mit jemandem lachen und über jemanden lachen klingt fast gleich. Für den, der auf der Bühne sitzt, ist es ein riesiger Unterschied."
        } },
        { szene: "schluss" }
      ],
      schluss: [
        { musik: "froh" },
        { tun: function (m, g) { g.peinlich = m.weg || "still"; g.peinlich_film = m.film || "geloescht"; } },
        { tagebuch: {
          text: function (m) {
            if (m.weg === "lachen") return "Gestern ist Churro beim Konzert hingefallen. Ich habe kurz gelacht, und sie hat es gesehen. Das tat mir sofort leid. Ich bin hinter die Bühne gegangen, und wir sind zusammen zurück. Sie hat ihr Lied fertig gesungen. Mit einem Schuh. Heute tanzt die ganze Stadt den Plumps.";
            if (m.weg === "still") return "Gestern ist Churro beim Konzert hingefallen. Alle haben geschaut, auch ich. Ich war wie eingefroren. Danach bin ich zu ihr gegangen. Zusammen sind wir zurück auf die Bühne. Diesmal habe ich geklatscht. Heute tanzt die ganze Stadt den Plumps.";
            return "Gestern ist Churro beim Konzert hingefallen, vor allen. Ich habe als Erster etwas gemacht. Am Anfang war ich ganz allein. Dann haben alle mitgemacht. Churro hat ihren Sturz «Der Plumps» genannt und weitergesungen. Heute ist er ein richtiger Tanz.";
          },
          auswahl: [
            "Lachen MIT jemandem ist etwas anderes als lachen ÜBER jemanden.",
            "Einer muss anfangen. Danach ist es leichter für alle.",
            "Ein peinlicher Moment gehört dem, dem er passiert ist.",
            "Man kann eingefroren sein und es danach trotzdem wiedergutmachen.",
            "Wie ich etwas weitererzähle, macht einen Unterschied."
          ]
        } },
        { ende: 1 }
      ]
    }
  });
})();
