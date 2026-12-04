/* =====================================================================
   Sweethearts Abenteuer – Kapitel 14: «Das ist peinlich!»
   Empathy · dignity · civil courage. Charming Churro's first concert of
   her own. In the big finale her heel gets stuck and she lands on her
   bottom, in front of everyone. Someone giggles. Biscoff has filmed it
   all with his new camera. The format of this file is explained at the
   top of js/spiel-the-sweetheart-abenteuer.js.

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

  var THEATER = "spiel/sh/ort-theater.webp", BACKSTAGE = "spiel/cc/ort-backstage.webp", BUEHNE = "spiel/cc/ort-festbuehne.webp";

  /* ---------- the challenge: clapping the beat until the whole hall joins in ---------- */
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
      /* who claps along */
      var mit = [["gs", 3], ["dv", 6], ["bb", 9]];
      mit.forEach(function (x, n) { api.kopf(x[0], t.treffer >= x[1] ? 1 : 0, 560 + n * 80, 140, 70); if (t.treffer >= x[1] && Math.floor(now / 160) % 2) api.text("👏", 560 + n * 80, 60, 22); });
      api.text(t.treffer >= VOLL ? "Der ganze Saal klatscht mit!" : "Wer klatscht mit?", 640, 165, 15, "#FFF6E1");
      /* Churro on the stage */
      var steht = t.treffer >= VOLL;
      var bild = api.bild("spiel/cc/" + (steht ? (Math.floor(now / 500) % 2 ? "churro-knicks" : "churro-sprung") : "churro-stolpern") + ".webp");
      if (api.ready(bild)) { var h = 220, w = h * bild.naturalWidth / bild.naturalHeight; c.drawImage(bild, 300 - w / 2, 320 - h, w, h); }
      /* the clapping meter */
      api.box(40, 345, 720, 26, 12, "#FFF6E1", 3);
      c.fillStyle = "#E5483B"; api.rr(c, 43, 348, Math.min(714, 714 * t.treffer / VOLL), 20, 10); c.fill();
      api.text("Mut-o-Meter", 400, 359, 13, api.INK);
      /* the lane with the hearts */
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
  function herz(c, x, y, r) {
    c.beginPath(); c.moveTo(x, y + r * 0.9);
    c.bezierCurveTo(x - r * 1.4, y - r * 0.1, x - r * 0.6, y - r * 1.1, x, y - r * 0.35);
    c.bezierCurveTo(x + r * 0.6, y - r * 1.1, x + r * 1.4, y - r * 0.1, x, y + r * 0.9); c.fill();
  }

  /* ---------- the story ---------- */
  function mutig(m) { return m.weg === "klatschen" || m.weg === "aufstehen"; }

  AB.add({
    id: "peinlich", nr: 14, titel: "Das ist peinlich!",
    thema: "Mitgefühl · Würde · Zivilcourage",
    frage: "Mitlachen, wegschauen oder etwas tun?",
    bild: THEATER, dauer: "etwa 12 Minuten",
    text: "Charming Churros erstes eigenes Konzert. Der Saal ist voll. Beim grossen Finale bleibt ihr Absatz hängen, und sie landet vor allen auf dem Po. Jemand kichert. Und Biscoff hat alles gefilmt.",
    start: "anfang",
    auto: { "0": [0, 0], "1": [1, 1, 0, 0], "2": [2, 1, 0, 2, 1], "3": [3, 1, 3, 0] },
    spiele: { klatschen: klatschen },
    szenen: {
      anfang: [
        { musik: "froh" },
        { ort: BACKSTAGE, licht: "abend" },
        { leute: [{ id: "ccpuh", bild: "spiel/sh/churro-erschoepft.webp", x: 560, h: 220 }, { wer: "bb", x: 220 }, { wer: "gs", x: 700, flip: true }] }, { sx: 380 },
        { w: "*", t: "Heute ist Charming Churros grosser Abend. Ihr erstes eigenes Konzert im Theater. Der Saal ist ausverkauft." },
        { erkunden: {
          ziel: "Schau hinter der Bühne vorbei, bevor es losgeht.",
          punkte: [
            { id: "cc", x: 560, name: "mit Churro reden", t: [
              { w: "cc", m: 3, t: "Darling, mein Bauch macht Purzelbäume. Hundert Leute. Zweihundert Augen." },
              { w: "cc", m: 3, t: "Was, wenn ich beim Finale stolpere? Vor allen? Dann will ich im Boden versinken. Und zwar sofort." },
              { w: "sh", p: "herz", t: "Du stolperst nicht. Und wenn doch, dann bist du immer noch Charming Churro." },
              { w: "cc", m: 1, t: "Du sagst immer die richtigen Sachen. Fast immer." }
            ] },
            { id: "bb", x: 220, name: "mit Biscoff reden", t: [
              { w: "bb", m: 1, t: "Darf ich vorstellen: die Filmkamera 3000! Selbst gebaut. Sie filmt alles. Wirklich alles." },
              { w: "bb", m: 1, t: "Am Fest zeigen wir den Film auf der grossen Leinwand. Alle werden ihn sehen!" },
              { w: "sh", p: "denkt", t: "Weiss Churro davon?" },
              { w: "bb", m: 2, t: "Das wird eine Überraschung!" }
            ] },
            { id: "gs", x: 700, name: "mit Gold Standard reden", t: [
              { w: "gs", m: 1, t: "Ich habe die Plätze nach Grösse sortiert. Die Kleinen vorne. Damit alle etwas sehen." },
              { w: "gs", m: 0, t: "Und ich klatsche nach jedem Lied genau acht Sekunden lang. Das ist höflich, aber nicht übertrieben." }
            ] }
          ],
          fertig: function (m) { return m._v_cc && m._v_bb ? [{ szene: "konzert" }] : null; }
        } }
      ],

      konzert: [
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
            { w: "*", t: "Sweetheart klatscht. Allein. Klatsch. Klatsch. Klatsch. Es ist sehr laut, wenn man der Einzige ist." },
            { szene: "klatschen" }
          ] },
          { t: "Aufstehen und rufen: «Das kann jedem passieren!»", tun: [
            { setze: { weg: "aufstehen" } },
            { w: "sh", p: "mutig", t: "Das kann jedem passieren! Weiter, Churro! Wir wollen das Finale!" },
            { w: "*", t: "Einen Moment lang ist es noch stiller. Dann steht auch Gold Standard auf." },
            { w: "gs", m: 1, t: "Genau! Ich habe sogar extra acht Sekunden Applaus geplant. Und die hat sie noch nicht bekommen!" },
            { w: "sh", p: "mutig", t: "Und jetzt alle im Takt!" },
            { szene: "klatschen" }
          ] },
          { t: "Ein bisschen mitlachen. Es war ja wirklich lustig.", tun: [
            { setze: { weg: "lachen" } },
            { w: "*", t: "Sweetheart lacht. Nur kurz. Aber auf der Bühne sieht Churro genau in diesem Moment zu ihm." },
            { w: "*", t: "Sie steht auf, ohne ein Wort, und rennt hinter den Vorhang." },
            { szene: "backstage" }
          ] },
          { t: "Nichts tun. Warten, bis es vorbei ist.", tun: [
            { setze: { weg: "still" } },
            { w: "*", t: "Niemand macht etwas. Die Stille dauert ewig. Churro steht allein auf, verbeugt sich steif und geht hinter den Vorhang." },
            { szene: "backstage" }
          ] }
        ] }
      ],

      backstage: [
        { musik: "traurig" },
        { ort: BACKSTAGE, licht: "abend" },
        { leute: [{ id: "ccpuh", bild: "spiel/sh/churro-erschoepft.webp", x: 540, h: 220 }] }, { sx: 330 },
        { w: "*", t: "Hinter der Bühne sitzt Churro auf einer Kiste. Ihr Absatz ist abgebrochen." },
        { wenn: function (m) { return m.weg === "lachen"; }, dann: [
          { w: "cc", m: 3, t: "Du hast gelacht. Ich hab's gesehen." },
          { frage: "Was sagt Sweetheart?", schleife: true, wahl: [
            { t: "«Ja. Das war nicht in Ordnung. Es tut mir leid.»", raus: true, tun: [
              { setze: { entschuldigt: true } },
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
            { setze: { zurueck: true } },
            { szene: "klatschen" }
          ] },
          { t: "«Du musst nicht. Du darfst auch einfach gehen.»", tun: [
            { w: "cc", m: 0, t: "Ich darf … Danke, dass du das sagst. Gerade deshalb will ich zurück." },
            { w: "cc", m: 1, t: "Aber du klatschst. Versprochen?" },
            { setze: { zurueck: true } },
            { szene: "klatschen" }
          ] }
        ] }
      ],

      klatschen: [
        { musik: "froh" },
        { spiel: "klatschen" },
        { ort: THEATER, licht: "abend" },
        { leute: [{ id: "ccbuehne", bild: "spiel/cc/churro-knicks.webp", x: 420, y: 480, h: 220 }, { wer: "gs", x: 690, b: 1, flip: true }, { wer: "bb", x: 110 }] }, { sx: 240 },
        { w: "*", t: function (m) { return m.zurueck ? "Churro humpelt zurück ins Licht. Ein Schuh, ein Absatz, ein Lächeln. Und der ganze Saal klatscht im Takt." : "Churro steht auf. Erst langsam. Dann mit einem Schwung, der den ganzen Saal mitreisst."; } },
        { w: "cc", m: 1, t: "Darlings! Das war natürlich Absicht. Mein neuer Tanzschritt. Er heisst … «Der Plumps»!" },
        { w: "*", t: "Alle lachen. Diesmal MIT ihr. Das ist ein ganz anderes Lachen." },
        { w: "*", t: "Churro singt das Finale zu Ende. Ohne Drehung. Dafür mit dem höchsten C, das das Theater je gehört hat." },
        { wenn: function (m) { return mutig(m); }, dann: [
          { wert: "zivilcourage", warum: function (m) { return m.weg === "aufstehen" ? "Sweetheart ist vor allen aufgestanden, als Churro allein war. Zuerst war er der Einzige. Dann nicht mehr." : "Sweetheart hat als Erster geklatscht, als alle nur geschaut haben. Allein. Bis die anderen mitgemacht haben."; } }
        ], sonst: [
          { wert: "mitgefuehl", warum: "Sweetheart hat zuerst nichts gemacht oder sogar mitgelacht. Dann ist er zu Churro gegangen und hat ihr zurück auf die Bühne geholfen." }
        ] },
        { szene: "film" }
      ],

      film: [
        { musik: "spannend" },
        { ort: BUEHNE, licht: "abend" },
        { leute: [{ wer: "bb", x: 520, b: 1, flip: true }, { wer: "dv", x: 640, flip: true }, { wer: "gs", x: 740, flip: true }] }, { sx: 330 },
        { w: "*", t: "Nach dem Konzert. Alle stehen vor dem Theater." },
        { w: "bb", m: 1, t: "Leute! Schaut mal! Der Plumps in Zeitlupe! Den zeigen wir am Fest auf der grossen Leinwand. Alle werden lachen!" },
        { w: "dv", m: 1, t: "Daraus könnte ich ein Daumenkino machen. Mit Glitzer." },
        { w: "gs", m: 0, t: "Ist das … eine gute Idee?" },
        { wenn: function (m, g) { return g.draussen && !(g.draussen === "fragen" || g.draussen === "wechseln" || g.draussen === "neu" || g.draussen_repariert); }, dann: [
          { w: "bb", m: 0, t: "Ich werde sonst immer ausgelacht. Einmal habe ICH den lustigsten Film. Das ist doch auch schön, oder?" }
        ] },
        { frage: "Was macht Sweetheart?", schleife: true, wahl: [
          { t: "«Wir fragen Churro, was mit dem Film passieren soll.»", raus: true, tun: [
            { setze: { film: "gefragt" } },
            { stelle: { id: "ccda", bild: "spiel/cc/churro-offen.webp", x: 200, h: 220 } },
            { w: "cc", m: 0, t: "Ihr fragt mich? … Das hat heute noch keiner gemacht." },
            { w: "cc", m: 0, t: "Löschen. Heute ist es noch zu frisch. Vielleicht lache ich in einem Jahr darüber. Aber DANN entscheide ich, wer es sieht." },
            { w: "bb", m: 3, t: "Okay. Ich lösche … «Plumps_final_final_2». Tschüss, bester Film meines Lebens." },
            { w: "cc", m: 1, t: "Biscoff? Danke. Und filmst du nächstes Mal das Finale? Das richtige?" },
            { w: "bb", m: 1, t: "In Zeitlupe!" }
          ] },
          { t: "«Biscoff, lösch das bitte.»", raus: true, tun: [
            { setze: { film: "geloescht" } },
            { w: "bb", m: 3, t: "Aber es ist mein bester Film! Sie fällt so … elegant!" },
            { w: "sh", p: "mutig", t: "Für Churro war es der schlimmste Moment des Abends. Den muss nicht die ganze Stadt sehen." },
            { w: "bb", m: 0, t: "… Na gut. Gelöscht. Aber nur, weil du so streng schaust. Das kannst du gar nicht gut." },
            { w: "sh", p: "erroetet", t: "Ich übe noch." }
          ] },
          { t: "«Zeig mal!» … Hihi.", tun: [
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
            if (m.weg === "lachen") return "Heute ist Churro beim Konzert hingefallen. Ich habe kurz gelacht, und sie hat es gesehen. Das tat mir sofort leid. Ich bin hinter die Bühne gegangen, und wir sind zusammen zurück. Sie hat ihr Lied fertig gesungen. Mit einem Schuh.";
            if (m.weg === "still") return "Heute ist Churro beim Konzert hingefallen. Alle haben geschaut, auch ich. Ich war wie eingefroren. Danach bin ich zu ihr gegangen. Zusammen sind wir zurück auf die Bühne. Diesmal habe ich geklatscht.";
            return "Heute ist Churro beim Konzert hingefallen, vor allen. Ich habe als Erster geklatscht. Am Anfang war ich ganz allein. Dann haben alle mitgemacht. Churro hat ihren Sturz «Der Plumps» genannt und weitergesungen.";
          },
          auswahl: [
            "Lachen MIT jemandem ist etwas anderes als lachen ÜBER jemanden.",
            "Einer muss anfangen. Danach ist es leichter für alle.",
            "Ein peinlicher Moment gehört dem, dem er passiert ist.",
            "Man kann eingefroren sein und es danach trotzdem wiedergutmachen.",
            "Fragen ist besser als einfach filmen."
          ]
        } },
        { ende: 1 }
      ]
    }
  });
})();
