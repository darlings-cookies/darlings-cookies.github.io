/* =====================================================================
   Sweethearts Abenteuer – Kapitel 8: «Nur dieses eine Mal»
   Integrity · fairness · loyalty to a friend. The riddle night in the
   library: teams of two. Sweetheart's partner Dough Vinci finds the
   solution sheet. «Nur dieses eine Mal! Niemand merkt es.»
   The format of this file is explained at the top of
   js/spiel-the-sweetheart-abenteuer.js.

   Challenge «raetsel»: three real riddles on the library shelves (a
   colour pattern, a number pattern, a logic puzzle). Wrong answers only
   get a friendly hint. ↑ asks Dough Vinci for a tip.

   Remembered for other adventures (g = D.merk):
     g.geschummelt = "nein"     solved the riddles themselves
                   | "melden"   put the sheet back and told the librarian
                   | "blick"    peeked once, at the hardest riddle
                   | "ja"       copied everything
     g.geschummelt_gestanden = true   after «blick» or «ja»: they told everybody and gave the cup back
   Refers to (always with a fallback): g.nichtich (Kapitel 3), g.lupe (Kapitel 6).
   ===================================================================== */
(function () {
  "use strict";
  var AB = window.SH_ABENTEUER;
  if (!AB) return;

  var BIB = "spiel/cn/ort-bibliothek.webp", BIB2 = "spiel/dv/ort-bibliothek.webp", PROMENADE = "spiel/sh/ort-promenade.webp";

  /* ---------- the challenge: three riddles ---------- */
  var FARBE = { rot: "#D9604F", blau: "#5A86C8", gruen: "#7FAE55", gelb: "#E8B83E" };
  var RAETSEL = [
    { titel: "Rätsel 1: Die bunte Reihe", frage: "Welche Farbe hat das nächste Buch?",
      optionen: ["rot", "blau", "gruen", "gelb"], richtig: 1,
      tipp: "Dough Vinci: «Schau mal, wie oft Blau hintereinander kommt. Kunst hat immer einen Rhythmus!»",
      hilfe: "Fast! Zähl mal: Nach jedem roten Buch kommen wie viele blaue?" },
    { titel: "Rätsel 2: Die Zahlen auf den Buchrücken", frage: "Welche Zahl steht auf dem nächsten Buch?",
      optionen: ["18", "20", "24", "32"], richtig: 3,
      tipp: "Dough Vinci: «Die Zahlen werden nicht einfach grösser. Sie werden … doppelt so gross? Wie meine Ideen!»",
      hilfe: "Noch nicht. Was passiert von 2 zu 4, von 4 zu 8?" },
    { titel: "Rätsel 3: Wem gehört welches Buch?", frage: "Wessen Buch steht ganz rechts?",
      hinweise: ["Gold Standards Buch steht ganz links.", "Churros Buch steht direkt neben Gold Standards Buch.", "Biscoffs Buch steht nicht ganz rechts."],
      optionen: ["gs", "cc", "bb", "cn"], richtig: 3,
      tipp: "Dough Vinci: «Fang mit dem an, was sicher ist. Gold Standard ganz links. Dann Churro daneben. Wer bleibt übrig?»",
      hilfe: "Hmm, nein. Stell die Bücher im Kopf nacheinander ins Regal: zuerst Gold Standard, dann Churro …" }
  ];
  var NAMEN = { gs: "Gold Standard", cc: "Churro", bb: "Biscoff", cn: "Choc Noir" };
  var raetsel = {
    pfeile: "alle",
    start: function (api) {
      var t = api.team; t.i = 0; t.sel = 0; t.fehler = 0; t.tipps = 0; t.msg = null; t.ok = false; t.wart = false;
      t.max = api.m.nurZwei ? 2 : 3;
      api.hinweis("← →: Antwort wählen. Leertaste: antworten. ↑: ein Tipp von Dough Vinci.");
    },
    taste: function (api, k) {
      var t = api.team; if (t.wart || t.ok) return;
      var r = RAETSEL[t.i];
      if (k === "left") t.sel = (t.sel + 3) % 4;
      else if (k === "right") t.sel = (t.sel + 1) % 4;
      else if (k === "up") { t.msg = [r.tipp, "#5A3A2E"]; t.tipps++; }
      else if (k === "space") {
        if (t.sel === r.richtig) {
          t.msg = ["Richtig! " + (t.i + 1 < t.max ? "Auf zum nächsten Regal." : "Alle Rätsel gelöst!"), "#3E7A2E"]; t.wart = true;
          setTimeout(function () {
            t.wart = false; t.i++; t.sel = 0; t.msg = null;
            if (t.i >= t.max) { t.ok = true; api.fertig({ fehler: t.fehler, tipps: t.tipps }); }
          }, 1300);
        } else { t.fehler++; t.msg = [r.hilfe, "#C5604F"]; }
      }
    },
    tippen: function (api, x, y) {
      var t = api.team;
      if (y > 70 && y < 112 && x > 540) { raetsel.taste(api, "up"); return; }
      if (y > 420 && y < 500) { var o = Math.floor((x - 100) / 150); if (o >= 0 && o < 4) { t.sel = o; raetsel.taste(api, "space"); } }
    },
    zeichne: function (api, now) {
      var c = api.ctx, t = api.team, r = RAETSEL[Math.min(t.i, RAETSEL.length - 1)];
      api.raum(BIB, "nacht");
      c.fillStyle = "rgba(30,15,25,0.45)"; c.fillRect(0, 0, api.W, api.H);
      api.box(60, 64, 680, 340, 18, "#FFF6E1", 4);
      api.box(540, 76, 186, 32, 12, "#F2B632", 3); api.text("↑ Tipp von Dough Vinci", 633, 92, 14, api.INK);
      api.text("Rätsel " + Math.min(t.i + 1, t.max) + " von " + t.max, 84, 92, 14, "#5A3A2E", false, "left");
      api.text(r.titel, 400, 126, 21, api.INK, true);
      api.text(r.frage, 400, 154, 17, "#5A3A2E");
      /* the shelf */
      c.fillStyle = "#8A5A36"; c.fillRect(100, 330, 600, 14);
      if (t.i === 0) {
        ["rot", "blau", "blau", "rot", "blau", "blau", "rot"].forEach(function (f, n) { api.box(130 + n * 64, 190, 48, 140, 6, FARBE[f], 3); });
        api.box(130 + 7 * 64, 190, 48, 140, 6, "#EFE3CF", 3); api.text("?", 130 + 7 * 64 + 24, 260, 30, api.INK, true);
      } else if (t.i === 1) {
        ["2", "4", "8", "16"].forEach(function (z, n) { api.box(170 + n * 90, 180, 70, 150, 6, ["#C99257", "#B9705A", "#8FA24B", "#5A86C8"][n], 3); api.text(z, 205 + n * 90, 255, 28, "#FFF6E1", true); });
        api.box(170 + 4 * 90, 180, 70, 150, 6, "#EFE3CF", 3); api.text("?", 205 + 4 * 90, 255, 30, api.INK, true);
      } else {
        r.hinweise.forEach(function (h, n) { api.text("• " + h, 100, 188 + n * 26, 16, api.INK, false, "left"); });
        for (var n = 0; n < 4; n++) { api.box(200 + n * 110, 260, 80, 70, 6, "#EFE3CF", 3); api.text(n === 0 ? "links" : n === 3 ? "rechts" : "", 240 + n * 110, 350, 13, "#5A3A2E"); }
        api.text("?", 240 + 3 * 110, 296, 28, api.INK, true);
      }
      /* the answers */
      r.optionen.forEach(function (o, n) {
        var x = 100 + n * 150, on = t.sel === n;
        api.box(x + 6, 428 - (on ? 6 : 0), 138, 68, 14, on ? "#F2B632" : "#FFF6E1", on ? 5 : 3);
        if (t.i === 0) { api.box(x + 50, 438 - (on ? 6 : 0), 50, 48, 6, FARBE[o], 2); }
        else if (t.i === 1) api.text(o, x + 75, 462 - (on ? 6 : 0), 28, api.INK, true);
        else { api.kopf(o, 0, x + 52, 490 - (on ? 6 : 0), 58); api.text(NAMEN[o], x + 108, 462 - (on ? 6 : 0), 13, api.INK); }
      });
      if (t.msg) { api.box(60, 512, 680, 74, 16, "#FFF6E1", 3); zeilen(api, t.msg[0], 82, 534, 640, 16, t.msg[1]); }
    },
    auto: function (api) { api.team.ok = true; api.fertig({ fehler: 0, tipps: 0 }); }
  };
  function zeilen(api, txt, x, y, breite, size, farbe) {
    var c = api.ctx, worte = txt.split(" "), line = "", yy = y;
    c.font = "700 " + size + "px Andika, Verdana, sans-serif";
    worte.forEach(function (w) {
      var test = line ? line + " " + w : w;
      if (c.measureText(test).width > breite && line) { api.text(line, x, yy, size, farbe || api.INK, false, "left"); line = w; yy += size + 7; }
      else line = test;
    });
    if (line) api.text(line, x, yy, size, farbe || api.INK, false, "left");
  }

  /* ---------- the story ---------- */
  var TEAMS = [{ wer: "dv", x: 300, b: 1 }, { wer: "bb", x: 470, b: 1, flip: true }, { wer: "cc", x: 550, b: 1, flip: true }, { wer: "gs", x: 650, b: 0, flip: true }, { wer: "cn", x: 730, b: 0, flip: true }];

  AB.add({
    id: "schummeln", nr: 8, titel: "Nur dieses eine Mal",
    thema: "Integrität · Fairness · Freundschaft",
    frage: "Ist Schummeln okay, wenn es niemand merkt?",
    bild: BIB, dauer: "etwa 12 Minuten",
    text: "Rätselnacht in der Bibliothek: Teams aus zwei. Sweetheart spielt mit Dough Vinci. Da liegt plötzlich das Lösungsblatt auf dem Tisch. «Nur dieses eine Mal», flüstert Dough Vinci. «Niemand merkt es.»",
    start: "anfang",
    auto: { "0": [0], "1": [3], "2": [1, 0], "3": [2, 1], "4": [2, 2] },
    spiele: { raetsel: raetsel },
    szenen: {
      anfang: [
        { musik: "nacht" },
        { ort: BIB, licht: "nacht" }, { leute: TEAMS }, { sx: 200 },
        { w: "*", t: "Rätselnacht in der Bibliothek! Die Bibliothekarin erklärt die Regeln: drei Rätsel, Teams aus zwei. Wer zuerst alles richtig hat, gewinnt den Bücherwurm-Pokal." },
        { w: "*", t: "Und der Gewinner darf als Erster das neue Abenteuerbuch lesen. Das, auf das alle warten." },
        { w: "*", t: "Die Teams: Biscoff und Charming Churro. Gold Standard und Choc Noir. Sweetheart und Dough Vinci." },
        { w: "cn", m: 1, t: "Rätsel sind mein Fachgebiet. Gold Standard, du darfst mir die Bleistifte anspitzen." },
        { w: "gs", m: 2, t: "Ich habe einen Plan für den Plan. Wir gehen systematisch vor!" },
        { w: "bb", m: 1, t: "Churro, wir schaffen das! Ich habe extra Kaffee getrunken. Drei Tassen. Ich sehe Farben." },
        { w: "*", t: "Die Bibliothekarin geht kurz nach vorne, um die Lampen einzuschalten." },
        { w: "dv", m: 2, t: "Sweetheart! Psst! Schau, was hier unter dem Pokal liegt!" },
        { w: "*", t: "Ein Blatt. Oben steht: «LÖSUNGEN – nicht für die Teams!»" },
        { w: "dv", m: 1, t: "Das Lösungsblatt! Nur dieses eine Mal! Niemand merkt es. Wir gewinnen den Pokal und lesen als Erste das neue Buch!" },
        { w: "dv", m: 0, t: "Komm schon. Wir sind doch ein Team. Teams halten zusammen." },
        { wenn: function (m, g) { return g.nichtich === "sofort" || g.nichtich === "rat" || g.nichtich === "spaet"; }, dann: [
          { w: "dv", m: 0, t: "Und bevor du etwas sagst: Ja, ich weiss, du bist der Ehrliche. Seit dem Farbtopf in meinem Atelier weiss das jeder." }
        ] },
        { setze: { gesehen: true } },
        { szene: "umschauen" }
      ],

      umschauen: [
        { musik: "nacht" },
        { ort: BIB, licht: "nacht" }, { leute: TEAMS }, { sx: 200 },
        { w: "sh", p: "denkt", t: "Ich brauche einen Moment. Ich schaue mich kurz um." },
        { erkunden: {
          ziel: "Schau, was die anderen Teams machen. Dough Vinci wartet.",
          punkte: [
            { id: "bbcc", x: 510, name: "Biscoff und Churro zuschauen", t: [
              { w: "*", t: "Biscoff und Churro sitzen schon vor dem ersten Regal. Sie zählen Bücher. Laut. Mit Fingern." },
              { w: "cc", m: 1, t: "Rot, blau, blau, rot … Biscoff, ich glaube, ich hab's fast!" },
              { w: "bb", m: 1, t: "Wenn wir gewinnen, lese ich dir das ganze Buch vor. Mit Stimmen!" }
            ] },
            { id: "gscn", x: 690, name: "Gold Standard und Choc Noir zuschauen", t: [
              { w: "gs", m: 0, t: "Systematisch! Zuerst eine Tabelle!" },
              { w: "cn", m: 0, t: "Zuerst eine Spur. Tabellen sind keine Spuren." },
              { w: "*", t: "Sie streiten. Sehr leise. Sehr bibliothekarisch." }
            ] },
            { id: "dv", x: 300, name: "zu Dough Vinci zurückgehen", wenn: function (m) { return !!m._v_bbcc; }, t: [
              { w: "dv", m: 1, t: "Und? Machen wir's? Schnell, bevor sie zurückkommt!" }
            ] }
          ],
          fertig: function (m) { return m._v_dv ? [{ szene: "entscheiden" }] : null; }
        } }
      ],

      entscheiden: [
        { musik: "spannend" },
        { inneres: {
          frage: "Dough Vinci hält das Lösungsblatt in der Hand.",
          gedanken: [
            { name: "Gewinnen wollen", farbe: "#DBA946", t: "Der Pokal! Und als Erster das neue Buch lesen. Ich will das so sehr." },
            { name: "Zusammenhalten", farbe: "#E08A4A", t: "Dough Vinci ist mein Partner. Wenn ich nein sage, ist er vielleicht sauer." },
            { name: "Angst", farbe: "#749CBE", t: "Er nennt mich bestimmt einen Spielverderber." },
            { name: "Fairness", farbe: "#86A47C", t: "Biscoff und Churro zählen mit den Fingern. Sie geben sich so viel Mühe." },
            { name: "Integrität", farbe: "#5E9E9A", t: "Würde ich mich über so einen Sieg wirklich freuen? Auch wenn es keiner merkt?" }
          ],
          schluss: "Man kann seinen Freund mögen und trotzdem nicht mitmachen. Zusammenhalten heisst nicht, alles zusammen zu machen."
        } },
        { frage: "Was sagt Sweetheart?", wahl: [
          { t: "«Nein. Wir lösen die Rätsel selbst.»", tun: [
            { setze: { weg: "nein" } }, { merke: { geschummelt: "nein" } },
            { w: "dv", m: 3, t: "Spielverderber! … Na gut. Aber wenn wir verlieren, bist du schuld." },
            { w: "sh", p: "mutig", t: "Wenn wir verlieren, verlieren wir zusammen. Das ist auch ein Team." },
            { w: "*", t: "Dough Vinci legt das Blatt zurück unter den Pokal. Er seufzt sehr künstlerisch." },
            { wert: "integritaet", warum: "Sweetheart hat nicht geschummelt, obwohl es niemand gemerkt hätte und obwohl sein Partner es wollte." },
            { szene: "raetseln" } ] },
          { t: "«Nur einen Blick. Beim schwierigsten Rätsel.»", tun: [
            { setze: { weg: "blick", nurZwei: true } }, { merke: { geschummelt: "blick" } },
            { w: "dv", m: 1, t: "Ein Kompromiss! Sehr diplomatisch. Die ersten zwei machen wir selbst, beim dritten schauen wir." },
            { szene: "raetseln" } ] },
          { t: "«Okay. Nur dieses eine Mal.»", tun: [
            { setze: { weg: "ja" } }, { merke: { geschummelt: "ja" } },
            { w: "dv", m: 1, t: "Jaaa! Blau, zweiunddreissig, Choc Noir. Fertig! Schnell, zur Bibliothekarin!" },
            { w: "*", t: "Sweetheart schreibt die Antworten ab. Seine Hand zittert ein bisschen. Er weiss nicht einmal, warum die Antworten stimmen." },
            { szene: "sieg" } ] },
          { t: "«Wir legen es zurück und sagen der Bibliothekarin, dass es offen herumliegt.»", tun: [
            { setze: { weg: "melden" } }, { merke: { geschummelt: "melden" } },
            { w: "dv", m: 2, t: "Zurücklegen UND es ihr sagen? Du bist so … ehrlich. Das ist anstrengend." },
            { w: "*", t: "Die Bibliothekarin bedankt sich und steckt das Blatt in ihre Tasche. «Gut, dass ihr es sagt. Sonst wäre es für alle unfair gewesen.»" },
            { w: "dv", m: 0, t: "… Und irgendwie auch gut. Jetzt ist es für alle gleich schwer." },
            { wert: "fairness", warum: "Sweetheart hat dafür gesorgt, dass die Rätselnacht für alle Teams fair bleibt, nicht nur für ihn." },
            { szene: "raetseln" } ] }
        ] }
      ],

      raetseln: [
        { musik: "froh" },
        { ort: BIB, licht: "nacht" }, { leute: [{ wer: "dv", x: 360, b: 1, flip: true }] }, { sx: 220 },
        { w: "*", t: function (m) { return m.weg === "blick" ? "Sweetheart und Dough Vinci stehen vor dem ersten Regal. Die ersten zwei Rätsel lösen sie selbst." : "Sweetheart und Dough Vinci stehen vor dem ersten Regal. Los geht's!"; } },
        { spiel: "raetsel" },
        { wenn: function (m) { return m.weg === "blick"; }, dann: [
          { w: "*", t: "Beim dritten Rätsel schaut Dough Vinci schnell auf das Blatt. «Choc Noir», flüstert er. Sweetheart schreibt es auf." },
          { w: "sh", p: "besorgt", t: "Die ersten zwei haben sich gut angefühlt. Das dritte nicht." },
          { szene: "sieg" }
        ] },
        { szene: "ehrlich" }
      ],

      ehrlich: [
        { musik: "ruhig" },
        { ort: BIB, licht: "nacht" }, { leute: TEAMS }, { sx: 200 },
        { w: "*", t: "Biscoff und Churro sind als Erste fertig! Dann Sweetheart und Dough Vinci. Gold Standard und Choc Noir streiten noch über die Tabelle." },
        { w: "cc", m: 1, t: "Wir haben gewonnen? WIR? Biscoff!" },
        { w: "bb", m: 1, t: "Ich lese dir das ganze Buch vor! Mit allen Stimmen! Auch mit der vom Drachen!" },
        { w: "dv", m: 0, t: "Zweite. Hm." },
        { w: "dv", m: 1, t: "Aber weisst du was? Das mit den doppelten Zahlen habe ICH gesehen. Ich weiss jetzt, wie das geht. Das hätte mir das Blatt nicht beigebracht." },
        { w: "sh", p: "jubelt", t: "Und ich weiss, dass Choc Noirs Buch ganz rechts steht. Weil wir es herausgefunden haben." },
        { w: "cn", m: 0, t: "Natürlich steht mein Buch ganz rechts. Rechts steht immer der Detektiv." },
        { w: "*", t: "Später leiht Biscoff Sweetheart das neue Buch aus. «Du warst ein fairer Gegner», sagt er. «Und du bist der Nächste auf der Liste.»" },
        { wenn: function (m) { return m.weg === "nein"; }, dann: [
          { wert: "mut", warum: "Sweetheart hat zu seinem Partner Nein gesagt, obwohl er Angst hatte, der Spielverderber zu sein." }
        ], sonst: [
          { wert: "integritaet", warum: "Sweetheart hat das Lösungsblatt nicht benutzt, obwohl es niemand gemerkt hätte. Lieber ehrlich Zweiter als heimlich Erster." }
        ] },
        { szene: "augen" }
      ],

      sieg: [
        { musik: "spannend" },
        { ort: BIB, licht: "nacht" }, { leute: TEAMS }, { sx: 200 },
        { w: "*", t: function (m) { return m.weg === "ja" ? "Die Bibliothekarin schaut auf die Uhr. «Alles richtig! In zwei Minuten! Das ist ein Rekord!»" : "Die Bibliothekarin schaut auf das Blatt. «Alles richtig! Ganz knapp vor Biscoff und Churro!»"; } },
        { w: "*", t: "Sie gibt Sweetheart und Dough Vinci den Bücherwurm-Pokal. Und das neue Buch." },
        { w: "dv", m: 1, t: "Danke, danke! Wir sind eben Genies!" },
        { w: "cc", m: 3, t: function (m) { return m.weg === "ja" ? "Zwei Minuten? Wir waren erst beim zweiten Regal. Wir haben so hart gearbeitet …" : "So knapp! Wir waren fast fertig …"; } },
        { w: "bb", m: 0, t: "Ihr seid echt gut. Gratuliere, Sweetheart. Ehrlich." },
        { w: "*", t: "Biscoff meint es ehrlich. Genau das macht es schlimm." },
        { pose: "besorgt" },
        { w: "sh", p: "besorgt", t: "Der Pokal ist schwer. Viel schwerer, als er aussieht." },
        { pose: null },
        { augen: {
          titel: "Der gleiche Sieg, vier Mal erlebt.",
          seiten: [
            ["cc", 3, "Wir haben jedes Buch gezählt. Mit den Fingern. Ich war so stolz auf uns. Jetzt fühlt es sich an, als hätte es nicht gezählt."],
            ["bb", 0, "Ich gewinne nie etwas. Aber heute dachte ich: Vielleicht diesmal. Na ja. Die anderen waren eben schneller."],
            ["dv", 3, "Ich dachte, es ist nur ein Spiel. Nur ein Blatt. Aber Biscoff hat mir gratuliert, und ich konnte ihn nicht anschauen."],
            ["sh", "besorgt", "Ich habe den Pokal in der Hand und fühle mich nicht wie ein Gewinner. Ich fühle mich wie jemand, der etwas versteckt."]
          ],
          schluss: "Schummeln nimmt nicht nur den anderen etwas weg. Es nimmt auch einem selbst die Freude am Gewinnen."
        } },
        { frage: "Was macht Sweetheart jetzt?", wahl: [
          { t: "«Wir müssen es sagen. Jetzt.»", tun: [
            { w: "dv", m: 3, t: "Bist du verrückt? Dann wissen alle, dass wir geschummelt haben!" },
            { w: "sh", p: "mutig", t: "Ja. Weil wir geschummelt haben." },
            { w: "dv", m: 0, t: "Dann sag es eben. Aber ohne mich." },
            { szene: "gestehen" } ] },
          { t: "Den Pokal still zu Biscoff und Churro bringen.", tun: [
            { w: "*", t: "Sweetheart stellt den Pokal vor Biscoff und Churro auf den Tisch." },
            { w: "bb", m: 2, t: "Was? Warum? Ihr habt doch gewonnen." },
            { w: "sh", p: "entschuldigt", t: "… Nein. Haben wir nicht. Ich muss euch etwas sagen." },
            { szene: "gestehen" } ] },
          { t: "Nichts sagen. Es ist doch nur ein Spiel.", tun: [
            { szene: "still" } ] }
        ] }
      ],

      gestehen: [
        { musik: "ruhig" },
        { ort: BIB, licht: "nacht" }, { leute: TEAMS }, { sx: 200 },
        { w: "sh", p: "entschuldigt", t: function (m) { return m.weg === "ja" ? "Wir haben auf das Lösungsblatt geschaut. Bei allen Rätseln. Der Pokal gehört Biscoff und Churro." : "Wir haben beim letzten Rätsel auf das Lösungsblatt geschaut. Der Pokal gehört Biscoff und Churro."; } },
        { w: "*", t: "Es wird ganz still in der Bibliothek. Sogar die Bücher scheinen zu lauschen." },
        { w: "dv", m: 3, t: "… Es war meine Idee. Ich habe das Blatt gefunden. Sweetheart wollte zuerst nicht. Es tut mir leid." },
        { w: "sh", p: "erroetet", t: "Du … du bist doch mitgekommen." },
        { w: "dv", m: 0, t: "Ich wollte nicht, dass du alleine dastehst. Teams halten zusammen. Auch beim Zugeben." },
        { w: "cc", m: 3, t: "Ich bin enttäuscht, Darling. Wirklich. Aber … es ist mutig, dass ihr es sagt." },
        { w: "bb", m: 0, t: function (m, g) { return g.lupe === "sh" || g.lupe === "dv" ? "Ihr zwei sagt einfach immer die Wahrheit, oder? Wie bei Choc Noirs Lupe. Das mag ich." : "Ich nehme den Pokal. Aber nur, wenn ihr beim Vorlesen dabei seid. Mit Stimmen."; } },
        { w: "*", t: "Die Bibliothekarin gibt den Pokal Biscoff und Churro. Dann zwinkert sie Sweetheart zu. «Die Rätsel dürft ihr trotzdem lösen. Für euch selbst.»" },
        { merke: { geschummelt_gestanden: true } },
        { setze: { gestanden: true, nurZwei: false } },
        { wert: "ehrlichkeit", warum: "Sweetheart hat geschummelt. Dann hat er es vor allen zugegeben, obwohl es niemand gemerkt hätte." },
        { wert: "verantwortung", warum: "Er hat den Pokal zurückgegeben und dafür gesorgt, dass die Richtigen gewinnen." },
        { ort: BIB, licht: "nacht" }, { leute: [{ wer: "dv", x: 360, b: 1, flip: true }] }, { sx: 220 },
        { w: "*", t: "Als alle gehen, bleiben Sweetheart und Dough Vinci noch. Ohne Blatt. Nur für sich." },
        { spiel: "raetsel" },
        { w: "dv", m: 1, t: "Zweiunddreissig! Weil es immer doppelt wird! Weisst du was? Das fühlt sich viel besser an als der Pokal." },
        { szene: "schluss" }
      ],

      still: [
        { musik: "traurig" },
        { ort: PROMENADE, licht: "nacht" }, { leute: [] }, { sx: 400 },
        { w: "*", t: "Sweetheart geht mit dem Pokal nach Hause. Er stellt ihn ins Regal. Dann dreht er ihn um, damit er ihn nicht sehen muss." },
        { w: "*", t: "Das neue Buch liegt auf dem Tisch. Er liest die erste Seite dreimal. Er weiss danach immer noch nicht, was darauf steht." },
        { w: "sh", p: "besorgt", t: "Morgen. Vielleicht sage ich es morgen." },
        { szene: "schluss" }
      ],

      augen: [
        { musik: "ruhig" },
        { augen: {
          titel: "Die gleiche Rätselnacht, vier Mal erlebt.",
          seiten: [
            ["dv", 0, "Ich wollte einfach gewinnen. Und ich dachte, Sweetheart ist mein Partner, also muss er mitmachen. Jetzt bin ich froh, dass er Nein gesagt hat. Ein bisschen."],
            ["cc", 1, "Wir haben jedes Buch mit den Fingern gezählt. Und wir haben gewonnen! Ich wusste gar nicht, dass ich das kann."],
            ["bb", 1, "Ich gewinne nie etwas. Heute schon. Und es war echt."],
            ["sh", "denkt", "Es war schwer, Nein zu meinem Freund zu sagen. Aber unser zweiter Platz gehört wirklich uns."]
          ],
          schluss: "Zusammenhalten heisst nicht, alles zusammen zu machen. Ein echter Sieg und eine echte Niederlage fühlen sich beide ehrlicher an als ein geschummelter Sieg."
        } },
        { szene: "schluss" }
      ],

      schluss: [
        { musik: "froh" },
        { tagebuch: {
          text: function (m) {
            var a = "Heute war Rätselnacht in der Bibliothek. Dough Vinci hat das Lösungsblatt gefunden. «Nur dieses eine Mal», hat er gesagt. ";
            if (m.weg === "nein") return a + "Ich habe Nein gesagt. Er war zuerst sauer. Wir wurden Zweite, und Dough Vinci hat sogar das Zahlenrätsel selbst gelöst.";
            if (m.weg === "melden") return a + "Wir haben das Blatt der Bibliothekarin gebracht. Dann war es für alle gleich schwer. Biscoff und Churro haben gewonnen.";
            if (m.gestanden) return a + (m.weg === "ja" ? "Wir haben alles abgeschrieben und den Pokal bekommen. " : "Beim letzten Rätsel haben wir geschaut und knapp gewonnen. ") +
              "Der Pokal war so schwer. Ich habe es allen gesagt. Dough Vinci ist mitgekommen. Am Ende haben wir die Rätsel doch noch selbst gelöst.";
            return a + "Wir haben geschummelt und den Pokal bekommen. Jetzt steht er umgedreht in meinem Regal.";
          },
          auswahl: [
            "Ein geschummelter Sieg fühlt sich nicht wie ein Sieg an.",
            "Man kann seinen Freund mögen und trotzdem Nein sagen.",
            "Auch wenn es niemand merkt: Ich merke es.",
            "Zugeben ist schwer, aber danach ist es leichter.",
            "Verlieren kann sich ehrlicher anfühlen als gewinnen."
          ]
        } },
        { ende: 1 }
      ]
    }
  });
})();
