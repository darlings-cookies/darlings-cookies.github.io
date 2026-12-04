/* =====================================================================
   Sweethearts Abenteuer – Kapitel 5: «Alle haben gelacht»
   Humour that turns hurtful · group pressure · civil courage.
   Dough Vinci draws a funny caricature of Choc Noir on the festival wall.
   Choc Noir laughs, Sweetheart laughs too. Then the others add jokes,
   and they get more and more personal, until Choc Noir stops laughing.
   The format of this file is explained at the top of
   js/spiel-the-sweetheart-abenteuer.js.

   Challenge «witze»: the five jokes on the wall, one after the other: the
   child guesses where each one stood (laughing together, tipping, hurting)
   and then sees how Choc Noir really felt at that moment.

   Remembered for other adventures (g = D.merk):
     g.gelacht = "laut"      spoke up in front of everybody
               | "ablenken"  changed the subject (it came back the next day)
               | "allein"    went to Choc Noir alone first
               | "dv"        talked to Dough Vinci alone
               | "mit"       laughed along to fit in (then repaired it)
     g.gelacht_repariert = true   Sweetheart told Choc Noir he had laughed too and helped to put it right
     g.gelacht_hilfe = true       Sweetheart (with Choc Noir) asked a grown-up for help
   Refers to (always with a fallback): g.draussen (Kapitel 2).
   ===================================================================== */
(function () {
  "use strict";
  var AB = window.SH_ABENTEUER;
  if (!AB) return;

  var MAUER = "spiel/dv/ort-festmauer.webp", BUERO = "spiel/cn/ort-buero.webp", PROMENADE = "spiel/sh/ort-promenade.webp";

  /* ---------- the caricature on the wall (drawn by the adventure) ---------- */
  /* m.witz: how many jokes are on the wall (0–4); m.wand = "neu" after it was painted over */
  function kreide(api, now) {
    var c = api.ctx, m = api.m, n = m.witz || 0;
    if (!n && m.wand !== "neu") return;
    c.save();
    if (m.wand === "neu") {
      /* the new picture: what Choc Noir decided */
      c.font = "400 28px 'Bagel Fat One', sans-serif"; c.textAlign = "center"; c.fillStyle = "#5A3A2E";
      c.fillText(m.wunsch === "titel" ? "Choc Noir, Meisterdetektiv" : "Spur gesichert. Freunde auch.", 380, 140);
      api.kopf("cn", 1, 300, 400, 180);
      lupe(c, 440, 300, 62, 0.9);
      c.restore(); return;
    }
    if (m.neuerSatz) {                                               // the next morning: strange chalk
      c.save(); c.translate(560, 140); c.rotate(-0.05);
      c.fillStyle = "#F4F1EA"; c.strokeStyle = "#5A3A2E"; c.lineWidth = 3; c.font = "400 26px 'Bagel Fat One', sans-serif"; c.textAlign = "center";
      c.strokeText("Achtung, Maskengesicht!", 0, 0); c.fillText("Achtung, Maskengesicht!", 0, 0);
      c.restore();
    }
    c.globalAlpha = 0.92;
    api.kopf("cn", n >= 4 ? 3 : 1, 300, 400, 190);
    if (n >= 4) {                                                    // a second mask over the mask
      c.fillStyle = "rgba(30,20,20,0.9)"; c.beginPath(); c.ellipse(300, 292, 82, 22, 0, 0, Math.PI * 2); c.fill();
      api.text("Doppelt hält besser", 300, 420, 17, "#3A1D12");
    }
    lupe(c, 440, 300, 70, 1);                                        // the magnifying glass, as big as a cart wheel
    if (n >= 2) blase(api, 120, 120, "Spur gesichert!", -1);
    if (n >= 3 && !m.neuerSatz) {
      c.fillStyle = "#C5604F"; c.font = "400 30px 'Bagel Fat One', sans-serif"; c.textAlign = "left";
      c.fillText("♪ ♫", 400, 140 + Math.sin(now / 400) * 3);
      c.font = "700 17px Andika, Verdana, sans-serif"; c.fillText("…findet nicht mal sein Telefon!", 345, 185);
    }
    c.restore();
  }
  function lupe(c, x, y, r, a) {
    c.save(); c.globalAlpha = a;
    c.strokeStyle = "#6B4426"; c.lineWidth = r * 0.28; c.lineCap = "round";
    c.beginPath(); c.moveTo(x + r * 0.7, y + r * 0.7); c.lineTo(x + r * 1.55, y + r * 1.55); c.stroke();
    c.fillStyle = "rgba(190,225,240,0.55)"; c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill();
    c.strokeStyle = "#B08A3A"; c.lineWidth = r * 0.16; c.stroke();
    c.restore();
  }
  function blase(api, x, y, t, dir) {
    var c = api.ctx; c.font = "700 19px Andika, Verdana, sans-serif";
    var w = c.measureText(t).width + 30;
    api.box(x, y, w, 40, 18, "rgba(255,246,225,0.95)", 3);
    c.fillStyle = "#3A1D12"; c.beginPath(); c.moveTo(x + w * 0.7, y + 40); c.lineTo(x + w * 0.7 + 18 * -dir, y + 62); c.lineTo(x + w * 0.85, y + 40); c.fill();
    api.text(t, x + w / 2, y + 21, 19, api.INK);
  }
  var WAND = { id: "wand", x: 0, male: kreide };

  /* ---------- the challenge: «Wann ist es gekippt?» ---------- */
  var ZONEN = [["Zusammen lachen", "#8FB84E"], ["Es kippt", "#DBA946"], ["Das tut weh", "#D9604F"]];
  var WITZE = [
    { wer: "dv", t: "Dough Vinci zeichnet Choc Noir mit einer Lupe, so gross wie ein Wagenrad.", echt: 0, cn: 1,
      gedanke: "Ha! Die Lupe ist wirklich zu gross. Das ist lustig. Ich lache mit." },
    { wer: "gs", t: "Gold Standard malt eine Sprechblase dazu: «Spur gesichert!»", echt: 0, cn: 1,
      gedanke: "Das sage ich wirklich oft. Okay. Noch lustig." },
    { wer: "cc", t: "Charming Churro singt: «Choc Noir, der Superspion, findet nicht mal sein Telefon!»", echt: 1, cn: 0,
      gedanke: "Hm. Jetzt lachen sie nicht mehr über die Zeichnung. Sie lachen über mich." },
    { wer: "bb", t: "Biscoff malt eine zweite Maske über die Maske: «Doppelt hält besser.»", echt: 1, cn: 0,
      gedanke: "Alle schauen mich an. Ich lächle weiter, damit es keiner merkt." },
    { wer: "dv", t: "Dough Vinci ruft: «Er trägt die Maske bestimmt, weil sein Gesicht zum Weglaufen ist!»", echt: 2, cn: 3,
      gedanke: "Das tut weh. Über mein Gesicht macht man keine Witze. Ich will nur noch weg." }
  ];
  var witze = {
    pfeile: "alle",
    start: function (api) {
      var t = api.team; t.i = 0; t.wahl = 1; t.zeig = false; t.gleich = 0; t.ende = false;
      api.hinweis("← →: wählen, wie es war. Leertaste: festlegen.");
    },
    taste: function (api, k) {
      var t = api.team;
      if (t.ende) { if (k === "space") api.fertig({ gleich: t.gleich }); return; }
      if (t.zeig) { if (k === "space") weiterWitz(api); return; }
      if (k === "left") t.wahl = Math.max(0, t.wahl - 1);
      else if (k === "right") t.wahl = Math.min(2, t.wahl + 1);
      else if (k === "space") { t.zeig = true; if (t.wahl === WITZE[t.i].echt) t.gleich++; }
    },
    tippen: function (api, x, y) {
      var t = api.team;
      if (t.ende || t.zeig) { witze.taste(api, "space"); return; }
      if (y > 330 && y < 420) { var z = Math.floor((x - 100) / 200); if (z >= 0 && z <= 2) { t.wahl = z; witze.taste(api, "space"); } }
    },
    zeichne: function (api, now) {
      var c = api.ctx, t = api.team, w = WITZE[Math.min(t.i, WITZE.length - 1)];
      api.raum(MAUER, "tag");
      c.fillStyle = "rgba(58,29,18,0.5)"; c.fillRect(0, 0, api.W, api.H);
      api.box(90, 64, 620, 50, 16, "#FFF6E1", 4);
      api.text(t.ende ? "So ist es passiert" : "Wann ist es gekippt? Witz " + (t.i + 1) + " von 5", 400, 89, 21, api.INK, true);
      if (t.ende) {
        api.box(90, 128, 620, 352, 18, "#FFF6E1", 4);
        zeilen(api, "Die ersten Witze waren über die Zeichnung. Choc Noir hat mitgelacht.", 120, 164, 560, 18);
        zeilen(api, "Dann ging es nicht mehr um die Zeichnung, sondern um ihn. Und es wurde immer persönlicher.", 120, 230, 560, 18);
        zeilen(api, "Lächeln heisst nicht immer, dass es jemandem gut geht. Choc Noir hat weitergelächelt, damit es keiner merkt.", 120, 296, 560, 18);
        zeilen(api, "Du hast " + t.gleich + " von 5 Momenten so eingeschätzt wie Choc Noir. Es ist schwer, das von aussen zu sehen. Darum hilft es zu fragen.", 120, 372, 560, 17);
        api.box(300, 500, 200, 50, 16, "#F2B632", 3); api.text("Weiter ▸", 400, 525, 20, api.INK, true);
        return;
      }
      api.kopf(w.wer, 1, 160, 270, 120);
      api.box(240, 130, 470, 140, 18, "#FFF6E1", 3);
      zeilen(api, w.t, 262, 165, 430, 18);
      ZONEN.forEach(function (z, i) {
        var x = 100 + i * 200, on = t.wahl === i;
        api.box(x + 6, 330 - (on ? 8 : 0), 188, 80, 16, on ? z[1] : "#EFE3CF", on ? 5 : 3);
        api.text(z[0], x + 100, 370 - (on ? 8 : 0), 18, api.INK, false);
      });
      if (t.zeig) {
        var echt = ZONEN[w.echt];
        api.box(100, 432, 600, 150, 18, "#FFF6E1", 4);
        api.kopf("cn", w.cn, 160, 560, 110);
        api.text("Choc Noir in diesem Moment:", 226, 452, 15, "#C5604F", false, "left");
        zeilen(api, "«" + w.gedanke + "»", 226, 480, 455, 16);
        api.text(t.wahl === w.echt ? "So hat er es auch erlebt." : "Für ihn war es: «" + echt[0] + "».", 226, 560, 15, "#5A3A2E", false, "left");
        api.text("Leertaste ▸", 630, 560, 15, api.INK);
      }
    },
    auto: function (api) { api.team.gleich = 5; api.fertig({ gleich: 5 }); }
  };
  function weiterWitz(api) {
    var t = api.team;
    t.zeig = false; t.i++; t.wahl = 1;
    if (t.i >= WITZE.length) t.ende = true;
  }
  function zeilen(api, txt, x, y, breite, size) {
    var c = api.ctx, worte = txt.split(" "), line = "", yy = y;
    c.font = "700 " + size + "px Andika, Verdana, sans-serif";
    worte.forEach(function (w) {
      var test = line ? line + " " + w : w;
      if (c.measureText(test).width > breite && line) { api.text(line, x, yy, size, api.INK, false, "left"); line = w; yy += size + 7; }
      else line = test;
    });
    if (line) api.text(line, x, yy, size, api.INK, false, "left");
  }

  /* ---------- the story ---------- */
  var ALLE = [WAND, { wer: "dv", x: 470, b: 1, flip: true }, { wer: "gs", x: 560, b: 1, flip: true }, { wer: "cc", x: 640, b: 1, flip: true },
    { wer: "bb", x: 720, b: 1, flip: true }, { wer: "cn", x: 330, b: 1 }];

  AB.add({
    id: "gelacht", nr: 5, titel: "Alle haben gelacht",
    thema: "Spott · Gruppendruck · Zivilcourage",
    frage: "Wann hört ein Witz auf, lustig zu sein?",
    bild: MAUER, dauer: "etwa 12 Minuten",
    text: "Dough Vinci zeichnet eine lustige Karikatur von Choc Noir an die Festmauer. Choc Noir lacht. Sweetheart lacht auch. Dann machen alle mit, und die Witze werden immer persönlicher.",
    start: "anfang",
    auto: { "0": [0, 0, 0, 0], "1": [4, 0, 1, 0], "2": [1, 2, 0, 1], "3": [2, 1, 2, 1], "4": [3, 0, 0, 0] },
    spiele: { witze: witze },
    szenen: {
      anfang: [
        { musik: "froh" },
        { ort: MAUER, licht: "tag" }, { leute: [WAND, { wer: "dv", x: 470, b: 2, flip: true }] }, { sx: 130 }, { setze: { witz: 0 } },
        { w: "*", t: "Die Festmauer ist frisch gestrichen. Dough Vinci steht davor, mit Kreide in beiden Händen." },
        { w: "dv", m: 1, t: "Sweetheart! Perfektes Timing. Ich übe Karikaturen. Das ist Kunst, die übertreibt." },
        { w: "sh", p: "verwirrt", t: "Und wen übertreibst du?" },
        { w: "dv", m: 1, t: "Unseren Meisterdetektiv natürlich. Schau!" },
        { setze: { witz: 1 } },
        { w: "*", t: "Dough Vinci zeichnet Choc Noir. Mit einer Lupe, so gross wie ein Wagenrad." },
        { stelle: { wer: "cn", x: 330, b: 0 } },
        { w: "cn", m: 2, t: "Ist das … ich?" },
        { w: "cn", m: 1, t: "Ha. Die Lupe ist viel zu gross. Aber gut getroffen. Ich gebe es zu." },
        { w: "sh", p: "jubelt", t: "Hahaha! Die Lupe! Damit findest du sogar Spuren auf dem Mond!" },
        { w: "cn", m: 1, t: "Auf dem Mond gibt es keine Spuren. Noch nicht." },
        { w: "*", t: "Jetzt kommen auch Gold Standard, Charming Churro und Biscoff Break dazu." },
        { leute: ALLE },
        { setze: { witz: 2 } },
        { w: "gs", m: 1, t: "Da fehlt noch etwas! Eine Sprechblase: «Spur gesichert!»" },
        { w: "*", t: "Alle lachen. Choc Noir auch. «Das sage ich wirklich oft», murmelt er." },
        { setze: { witz: 3 } },
        { w: "cc", m: 1, t: "Und dazu ein Lied! «Choc Noir, der Superspion, findet nicht mal sein Telefon!» ♪" },
        { w: "*", t: "Gelächter. Choc Noir lächelt. Aber er schaut auf seine Schuhe." },
        { setze: { witz: 4 } },
        { w: "bb", m: 1, t: "Ich hab's! Eine zweite Maske über der Maske. Doppelt hält besser!" },
        { w: "*", t: "Noch mehr Gelächter. Choc Noir lächelt immer noch. Ein bisschen zu steif." },
        { w: "dv", m: 1, t: "Und wisst ihr, warum er die Maske überhaupt trägt? Weil sein Gesicht zum Weglaufen ist!" },
        { w: "*", t: "Ein paar lachen. Dann wird es still." },
        { stelle: { wer: "cn", x: 330, b: 0 } },
        { w: "cn", m: 3, t: "… Ich muss los. Ein Fall. Ein wichtiger." },
        { weg: "cn" },
        { w: "*", t: "Choc Noir geht schnell weg. Er dreht sich nicht um." },
        { w: "dv", m: 0, t: "Was hat er denn? Ist doch nur Spass." },
        { w: "sh", p: "besorgt", t: "Irgendetwas ist gerade passiert. Ich will verstehen, was." },
        { wenn: function (m, g) { return g.draussen === "still" || g.draussen === "mitmachen"; }, dann: [
          { w: "sh", p: "denkt", t: "Das Gefühl kenne ich. Beim Turnier stand Biscoff auch allein da, und ich habe nichts gesagt." }
        ] },
        { szene: "wand" }
      ],

      wand: [
        { musik: "froh" },
        { ort: MAUER, licht: "tag" }, { leute: [WAND] }, { sx: 400 },
        { w: "*", t: "Sweetheart schaut sich die Mauer noch einmal genau an. Witz für Witz." },
        { spiel: "witze" },
        { w: "sh", p: "denkt", t: "Beim ersten Witz habe ich mitgelacht. Da hat Choc Noir auch gelacht. Aber danach …" },
        { szene: "fragen" }
      ],

      fragen: [
        { musik: "ruhig" },
        { ort: MAUER, licht: "tag" }, { leute: ALLE.filter(function (p) { return p.wer !== "cn"; }) }, { sx: 160 },
        { erkunden: {
          ziel: "Sprich mit den anderen. Was haben sie gedacht?",
          punkte: [
            { id: "dv", x: 470, name: "mit Dough Vinci reden", t: [
              { w: "dv", m: 0, t: "Karikaturen übertreiben. Das ist ihr Job. Über meinen Hut machen auch alle Witze." },
              { w: "sh", p: "hoert-zu", t: "Und das mit dem Gesicht?" },
              { w: "dv", m: 3, t: "… Das ist mir einfach rausgerutscht. Alle haben gelacht. Da wollte ich noch einen draufsetzen." }
            ] },
            { id: "gs", x: 560, name: "mit Gold Standard reden", t: [
              { w: "gs", m: 0, t: "Ich habe nur eine Sprechblase gemalt. Die war doch harmlos." },
              { w: "gs", m: 3, t: "Aber ehrlich gesagt: Als Churro gesungen hat, habe ich gemerkt, dass Choc Noir nicht mehr richtig lacht. Ich habe trotzdem weitergemacht." }
            ] },
            { id: "cc", x: 640, name: "mit Charming Churro reden", t: [
              { w: "cc", m: 3, t: "Oh Darling. Ich wollte doch nur, dass alle lachen. Das ist mein Ding. Ich habe gar nicht gemerkt, über wen." }
            ] },
            { id: "bb", x: 720, name: "mit Biscoff reden", t: [
              { w: "bb", m: 3, t: "Ich wollte einfach auch einmal dazugehören. Alle haben mitgemacht. Da wollte ich nicht der Einzige sein, der nichts malt." },
              { w: "bb", m: 0, t: "Wenn alle über mich lachen, tue ich immer so, als wäre es lustig. Vielleicht macht Choc Noir das auch." }
            ] }
          ],
          fertig: function (m) { return m._v_dv && m._v_bb ? [{ szene: "entscheiden" }] : null; }
        } }
      ],

      entscheiden: [
        { musik: "spannend" },
        { ort: MAUER, licht: "tag" }, { leute: ALLE.filter(function (p) { return p.wer !== "cn"; }) }, { sx: 300 },
        { w: "dv", m: 1, t: "Na ja. Er kommt schon wieder. Wer malt noch etwas dazu?" },
        { w: "gs", m: 0, t: "Ich hätte da noch eine Idee …" },
        { inneres: {
          frage: "Die anderen wollen weitermachen.",
          gedanken: [
            { name: "Dazugehören", farbe: "#E08A4A", t: "Alle lachen zusammen. Wenn ich jetzt etwas sage, bin ich der Spielverderber." },
            { name: "Schlechtes Gewissen", farbe: "#8C6BB1", t: "Ich habe selbst gelacht. Darf ich jetzt überhaupt etwas sagen?" },
            { name: "Mitgefühl", farbe: "#D97B8A", t: "Choc Noir ist ganz schnell weggegangen. Er hat nicht mehr gelacht." },
            { name: "Angst", farbe: "#749CBE", t: "Was, wenn sie danach über mich lachen?" },
            { name: "Gerechtigkeit", farbe: "#86A47C", t: "Über eine Zeichnung lachen ist etwas anderes als über jemanden." }
          ],
          schluss: "Auch wer zuerst mitgelacht hat, darf etwas sagen. Man muss nicht perfekt sein, um für jemanden einzustehen."
        } },
        { frage: "Was macht Sweetheart?", wahl: [
          { t: "Vor allen sagen: «Hört auf. Choc Noir lacht nicht mehr.»", tun: [
            { setze: { weg: "laut" } }, { merke: { gelacht: "laut" } }, { szene: "laut" } ] },
          { t: "Ablenken: «Hey, wer kommt mit zum Glacestand?»", tun: [
            { setze: { weg: "ablenken" } }, { merke: { gelacht: "ablenken" } }, { szene: "ablenken" } ] },
          { t: "Zuerst zu Choc Noir gehen und fragen, wie es ihm geht.", tun: [
            { setze: { weg: "allein" } }, { merke: { gelacht: "allein" } }, { szene: "cn" } ] },
          { t: "Dough Vinci zur Seite nehmen und allein mit ihm reden.", tun: [
            { setze: { weg: "dv" } }, { merke: { gelacht: "dv" } }, { szene: "dv" } ] },
          { t: "Mitlachen. Dann fällt man wenigstens nicht auf.", tun: [
            { setze: { weg: "mit" } }, { merke: { gelacht: "mit" } }, { szene: "mitlachen" } ] }
        ] }
      ],

      laut: [
        { musik: "spannend" },
        { pose: "mutig" },
        { w: "sh", p: "mutig", t: "Hört auf. Am Anfang war es lustig. Aber jetzt lacht Choc Noir nicht mehr. Er ist weggegangen." },
        { pose: null },
        { w: "*", t: "Es wird ganz still. Sweetheart spürt sein Herz bis in die Ohren klopfen." },
        { w: "dv", m: 0, t: "Ach komm. Du hast doch selbst gelacht!" },
        { w: "sh", p: "entschuldigt", t: "Ja. Beim ersten Witz. Und das mit dem Gesicht war zu viel. Für mich auch." },
        { w: "cc", m: 3, t: "… Er hat recht, Darling. Mein Lied war auch nicht nett." },
        { w: "gs", m: 3, t: "Ich habe es gemerkt und trotzdem weitergemacht. Das war nicht mein bester Moment." },
        { w: "dv", m: 3, t: "Na gut. Na gut! Vielleicht war ich ein bisschen … zu künstlerisch." },
        { wert: "zivilcourage", warum: "Sweetheart hat vor allen gesagt, dass es genug ist. Obwohl er Angst hatte, der Spielverderber zu sein." },
        { w: "sh", p: "spricht", t: "Ich gehe jetzt zu Choc Noir. Kommt jemand mit?" },
        { szene: "cn" }
      ],

      ablenken: [
        { musik: "froh" },
        { w: "sh", p: "spricht", t: "Hey! Wer kommt mit zum Glacestand? Ich glaube, es gibt heute Zimtglace!" },
        { w: "cc", m: 1, t: "Zimtglace? Darling, warum sagst du das nicht früher!" },
        { w: "*", t: "Alle laufen zum Glacestand. Die Kreide bleibt liegen. Für heute ist es vorbei." },
        { ort: MAUER, licht: "tag" }, { leute: [WAND] }, { sx: 300 },
        { setze: { witz: 4, neuerSatz: true } },
        { w: "*", t: "Am nächsten Morgen. Auf der Mauer steht ein neuer Satz, mit fremder Kreide: «Achtung, Maskengesicht!»" },
        { w: "sh", p: "besorgt", t: "Es hat nicht aufgehört. Es ist nur woanders weitergegangen." },
        { w: "*", t: "Ablenken hat gestern geholfen. Aber jemand muss mit Choc Noir reden. Und vielleicht braucht es Hilfe." },
        { szene: "cn" }
      ],

      dv: [
        { musik: "ruhig" },
        { leute: [WAND, { wer: "dv", x: 520, b: 0, flip: true }] }, { sx: 400 },
        { w: "sh", p: "spricht", t: "Dough Vinci, kann ich kurz allein mit dir reden?" },
        { w: "dv", m: 2, t: "Allein? Klingt nach einem Geheimnis. Ich liebe Geheimnisse." },
        { w: "sh", p: "hoert-zu", t: "Deine Zeichnung war wirklich gut. Ich habe gelacht. Aber das mit dem Gesicht hat Choc Noir wehgetan." },
        { w: "dv", m: 0, t: "Er hat doch auch gelacht." },
        { w: "sh", p: "spricht", t: "Am Anfang. Dann hat er nur noch gelächelt. Und dann ist er gegangen." },
        { w: "dv", m: 3, t: "… Stimmt. Ich wollte nur, dass alle lachen. Ich habe nicht mehr geschaut, wer nicht lacht." },
        { w: "dv", m: 3, t: "Vor allen zugeben ist schwer. Aber allein mit dir … geht es." },
        { wert: "respekt", warum: "Sweetheart hat Dough Vinci nicht vor allen blossgestellt. Er hat ihn ernst genommen und trotzdem ehrlich gesagt, was nicht in Ordnung war." },
        { setze: { dv_einsicht: true } },
        { szene: "cn" }
      ],

      mitlachen: [
        { musik: "traurig" },
        { pose: "jubelt" },
        { w: "sh", p: "jubelt", t: "Haha … ja … sehr lustig." },
        { pose: null },
        { w: "*", t: "Sweetheart lacht mit. Es klingt komisch in seinen eigenen Ohren." },
        { w: "*", t: "Gold Standard malt noch etwas dazu. Dann wird es allen langweilig, und sie gehen nach Hause." },
        { ort: PROMENADE, licht: "abend" }, { leute: [{ id: "cnsitzt", bild: "spiel/sh/choc-noir-sitzt.webp", x: 560, h: 150 }] }, { sx: 250 },
        { w: "*", t: "Am Abend, auf dem Heimweg. Unten an der Limmat sitzt jemand allein auf dem Boden." },
        { w: "sh", p: "besorgt", t: "Choc Noir?" },
        { w: "*", t: "Sweetheart bleibt stehen. Er könnte weitergehen. Niemand würde es merken." },
        { setze: { abend: true } },
        { szene: "cn" }
      ],

      cn: [
        { musik: "ruhig" },
        { wenn: function (m) { return !m.abend; }, dann: [
          { ort: BUERO, licht: "tag" }, { leute: [{ id: "cnsitzt", bild: "spiel/sh/choc-noir-sitzt.webp", x: 560, h: 150 }] }, { sx: 250 },
          { w: "*", t: "Choc Noir sitzt in seinem Büro auf dem Boden. Die Lupe liegt neben ihm. Die echte. Ganz normal gross." }
        ] },
        { w: "cn", m: 0, t: "Ach. Sweetheart. Willst du noch einen Witz machen?" },
        { w: "sh", p: "hoert-zu", t: "Nein. Ich wollte wissen, wie es dir geht." },
        { w: "cn", m: 3, t: "Gut. Bestens. Ein Detektiv hat keine Gefühle. Nur Fälle." },
        { w: "cn", m: 3, t: "… Du hast auch gelacht." },
        { frage: "Was antwortet Sweetheart?", wahl: [
          { t: "«Ja. Beim ersten Witz fand ich es lustig. Danach nicht mehr. Ich habe trotzdem weitergelacht.»", tun: [
            { w: "sh", p: "entschuldigt", t: "Ja. Beim ersten Witz fand ich es lustig. Danach nicht mehr. Und ich habe trotzdem nichts gesagt. Das tut mir leid." },
            { w: "cn", m: 0, t: "… Danke, dass du es zugibst. Das machen nicht viele." },
            { setze: { zugegeben: true } }, { merke: { gelacht_repariert: true } },
            { wert: "ehrlichkeit", warum: "Sweetheart hat zugegeben, dass er mitgelacht hat. Ohne sich herauszureden. Das macht ihn nicht zu einem schlechten Freund." }
          ] },
          { t: "«Nur am Anfang! Die anderen waren viel schlimmer.»", tun: [
            { w: "sh", p: "verwirrt", t: "Nur am Anfang! Die anderen waren viel schlimmer als ich." },
            { w: "cn", m: 0, t: "Hm. Ein Detektiv merkt, wenn jemand die Schuld weiterschiebt." },
            { w: "sh", p: "entschuldigt", t: "… Du hast recht. Es war nicht nur am Anfang. Ich habe mitgemacht, weil alle mitgemacht haben. Es tut mir leid." },
            { w: "cn", m: 0, t: "So ist es besser." },
            { setze: { zugegeben: true, spaet: true } }, { merke: { gelacht_repariert: true } },
            { wert: "ehrlichkeit", warum: "Zuerst wollte Sweetheart sich herausreden. Dann hat er doch die Wahrheit gesagt. Auch ein zweiter Anlauf zählt." }
          ] },
          { t: "Sich zuerst einfach dazusetzen.", tun: [
            { w: "*", t: "Sweetheart setzt sich neben Choc Noir. Eine Weile sagt keiner etwas." },
            { w: "cn", m: 0, t: "… Es war am Anfang wirklich lustig. Die Lupe. Ich habe sie mir sogar gemerkt." },
            { w: "sh", p: "entschuldigt", t: "Ich auch. Aber danach habe ich weitergelacht, obwohl ich gemerkt habe, dass es dir nicht mehr gefällt. Es tut mir leid." },
            { setze: { zugegeben: true } }, { merke: { gelacht_repariert: true } },
            { wert: "mitgefuehl", warum: "Sweetheart hat sich einfach dazugesetzt und zugehört, bevor er etwas erklärt hat." }
          ] }
        ] },
        { w: "cn", m: 3, t: "Weisst du, was das Schlimmste ist? Ich habe weitergelächelt. Damit keiner merkt, dass es wehtut." },
        { w: "cn", m: 0, t: function (m) { return m.weg === "ablenken" ? "Und heute Morgen stand schon wieder etwas an der Mauer. Mit fremder Kreide. Es hört nicht auf." : "Und ich weiss nicht, ob es morgen wieder losgeht."; } },
        { szene: "plan" }
      ],

      plan: [
        { musik: "ruhig" },
        { w: "sh", p: "denkt", t: "Was möchtest du, dass jetzt passiert? Es ist deine Zeichnung. Also, du bist auf der Zeichnung." },
        { w: "cn", m: 2, t: "Mich fragt jemand, was ich möchte? Das ist neu." },
        { frage: "Was schlägt Sweetheart vor?", wahl: [
          { t: "«Wir gehen zusammen zu den anderen. Ich bleibe neben dir stehen.»", tun: [
            { setze: { vorschlag: "zusammen" } },
            { w: "cn", m: 0, t: "Zusammen. Hm. Das klingt nach einem Plan mit zwei Leuten. Die sind besser." } ] },
          { t: "«Wir fragen die Bibliothekarin. Sie weiss, was man tun kann, wenn es nicht aufhört.»", tun: [
            { setze: { vorschlag: "hilfe" } }, { merke: { gelacht_hilfe: true } },
            { w: "cn", m: 2, t: "Eine Erwachsene fragen? Ein Detektiv löst seine Fälle doch selbst." },
            { w: "sh", p: "spricht", t: "Auch Detektive haben Kollegen. Hilfe holen ist kein Petzen, wenn es jemandem wehtut." },
            { w: "cn", m: 0, t: "… Na gut. Aber du kommst mit." },
            { w: "*", t: "Die Bibliothekarin hört gut zu. Sie verspricht, mit allen zu reden, die an der Mauer waren. Und sie fragt Choc Noir, was ihm helfen würde." },
            { wert: "mut", warum: "Sweetheart hat vorgeschlagen, eine Erwachsene um Hilfe zu bitten. Hilfe holen braucht Mut und ist kein Verrat." } ] },
          { t: "«Willst du lieber erst einmal Ruhe haben? Ich kann morgen wiederkommen.»", tun: [
            { setze: { vorschlag: "ruhe" } },
            { w: "cn", m: 0, t: "Ruhe … ja. Und morgen. Morgen gehen wir zusammen zur Mauer." },
            { wert: "geduld", warum: "Sweetheart hat Choc Noir Zeit gelassen und nicht einfach über seinen Kopf hinweg entschieden." } ] }
        ] },
        { szene: "mauer" }
      ],

      mauer: [
        { musik: "froh" },
        { ort: MAUER, licht: "tag" }, { leute: ALLE.filter(function (p) { return p.wer !== "cn"; }) }, { sx: 200 },
        { stelle: { wer: "cn", x: 300, b: 0 } },
        { w: "*", t: function (m) { return m.vorschlag === "ruhe" ? "Am nächsten Tag gehen Sweetheart und Choc Noir zusammen zur Mauer. Die anderen sind schon da." : "Sweetheart und Choc Noir gehen zusammen zur Mauer. Die anderen sind noch da."; } },
        { wenn: function (m) { return m.dv_einsicht || m.weg === "laut"; }, dann: [
          { w: "dv", m: 3, t: "Choc Noir … das mit dem Gesicht war gemein. Es tut mir leid. Ich habe nicht mehr geschaut, wer noch lacht." }
        ], sonst: [
          { w: "dv", m: 2, t: "Oh. Choc Noir. Du bist ja … nicht so lustig gelaunt." },
          { w: "sh", p: "mutig", t: "Er hat nicht mehr gelacht, Dough Vinci. Schon lange nicht mehr. Wir sind alle zu weit gegangen. Ich auch." },
          { w: "dv", m: 3, t: "… Ja. Ich habe es gemerkt. Ich wollte es nur nicht merken. Es tut mir leid, Choc Noir." }
        ] },
        { w: "bb", m: 3, t: "Mir auch. Ich weiss, wie das ist, wenn alle lachen. Ich hätte es besser wissen müssen." },
        { w: "cc", m: 3, t: "Mein Lied war gemein, Darling. Ich schreibe dir ein neues. Ein schönes." },
        { w: "gs", m: 3, t: "Und ich hätte aufhören sollen, als ich es gemerkt habe. Entschuldige." },
        { w: "cn", m: 0, t: "Hm. Entschuldigungen notiert. Ob ich schon wieder lachen kann, weiss ich noch nicht. Das entscheide ich selbst." },
        { w: "dv", m: 0, t: "Natürlich. Und die Zeichnung? Soll ich sie wegputzen?" },
        { w: "cn", m: 0, t: "Ich habe nachgedacht. Die Lupe bleibt. Die war wirklich lustig. Der Rest kommt weg." },
        { frage: "Was soll unter die Zeichnung? Choc Noir lässt Sweetheart einen Titel vorschlagen.", wahl: [
          { t: "«Choc Noir, Meisterdetektiv»", tun: [{ setze: { wunsch: "titel" } }] },
          { t: "«Spur gesichert. Freunde auch.»", tun: [{ setze: { wunsch: "freunde" } }] }
        ] },
        { setze: { wand: "neu", neuerSatz: false } },
        { w: "*", t: "Dough Vinci putzt die Mauer und malt neu. Die Riesenlupe bleibt. Choc Noir schaut zu und nickt." },
        { w: "cn", m: 1, t: function (m) { return m.wunsch === "titel" ? "Meisterdetektiv. Mit dieser Lupe finde ich jetzt wirklich Spuren auf dem Mond." : "Spur gesichert. Freunde auch. … Das ist ein guter Fall."; } },
        { wert: "respekt", warum: "Sweetheart hat Choc Noir selbst entscheiden lassen, was mit der Zeichnung passiert. Es ging um ihn, also durfte er bestimmen." },
        { szene: "augen" }
      ],

      augen: [
        { musik: "ruhig" },
        { augen: {
          titel: "Der gleiche Nachmittag an der Mauer, vier Mal erlebt.",
          seiten: [
            ["dv", 0, "Ich dachte, Kunst darf frech sein. Bei mir lachen auch alle über den Hut. Ich habe nicht gemerkt, dass ich über die Grenze bin."],
            ["cn", 3, "Beim ersten Bild habe ich mitgelacht. Ich wollte nicht der sein, der keinen Spass versteht. Dann konnte ich nicht mehr aufhören zu lächeln, obwohl es wehtat."],
            ["bb", 3, "Ich wollte endlich einmal auf der Seite der Lachenden stehen. Dabei weiss ich genau, wie es auf der anderen Seite ist."],
            ["sh", "besorgt", function (m) { return m.weg === "laut" ? "Ich habe zuerst mitgelacht. Dann habe ich gemerkt, dass es kippt. Es war schwer, etwas zu sagen. Aber ich bin froh, dass ich es getan habe." : m.weg === "mit" ? "Ich habe mitgelacht, damit ich nicht auffalle. Das Lachen hat sich innen ganz falsch angefühlt." : "Ich habe gemerkt, dass etwas nicht stimmt. Ich wollte zuerst verstehen, was passiert ist."; }]
          ],
          schluss: "Alle hatten ihre Gründe. Verstehen, warum jemand mitgemacht hat, heisst aber nicht, dass es in Ordnung war. Mitlachen, Schweigen und Mitmachen sind nicht dasselbe. Aber alle verändern etwas."
        } },
        { wenn: function (m) { return m.weg === "mit"; }, dann: [
          { wert: "verantwortung", warum: "Sweetheart hat zuerst mitgelacht, um nicht aufzufallen. Am Abend ist er bei Choc Noir stehen geblieben und hat es wiedergutgemacht." }
        ] },
        { szene: "schluss" }
      ],

      schluss: [
        { musik: "froh" },
        { tagebuch: {
          text: function (m) {
            var a = "Heute hat Dough Vinci eine Karikatur von Choc Noir gemalt. Am Anfang war sie lustig. Ich habe auch gelacht. Dann haben alle noch etwas dazugemalt, und es ging nicht mehr um die Zeichnung, sondern um Choc Noir. ";
            if (m.weg === "laut") return a + "Ich habe vor allen gesagt, dass es genug ist. Meine Knie haben gezittert. Dann haben die anderen auch gemerkt, was passiert ist.";
            if (m.weg === "ablenken") return a + "Ich habe zuerst abgelenkt. Am nächsten Morgen stand schon wieder etwas an der Mauer. Darum bin ich zu Choc Noir gegangen.";
            if (m.weg === "dv") return a + "Ich habe allein mit Dough Vinci geredet. Vor allen hätte er es vielleicht nicht zugegeben.";
            if (m.weg === "mit") return a + "Ich habe mitgelacht, damit ich nicht auffalle. Am Abend habe ich Choc Noir allein an der Limmat gesehen. Ich bin stehen geblieben.";
            return a + "Ich bin zuerst zu Choc Noir gegangen. Er hat weitergelächelt, damit es keiner merkt. Das wusste ich nicht.";
          },
          auswahl: [
            "Ein Witz ist nur lustig, wenn alle lachen können.",
            "Lächeln heisst nicht immer, dass es jemandem gut geht.",
            "Auch wer mitgelacht hat, darf «Stopp» sagen.",
            "Hilfe holen ist kein Petzen.",
            "Wer verletzt wurde, darf selbst entscheiden, wann er wieder lacht."
          ]
        } },
        { ende: 1 }
      ]
    }
  });
})();
