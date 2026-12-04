/* =====================================================================
   Sweethearts Abenteuer – Kapitel 17: «Ich traue mich nicht»
   Civil courage · bystanders · getting help. At the flea market on the
   promenade two big strangers make fun of Charming Churro's bows and throw
   one around. Lots of people watch. Nobody does anything. Sweetheart's
   knees shake. The format of this file is explained at the top of
   js/spiel-the-sweetheart-abenteuer.js.

   Remembered for other adventures (g = D.merk):
     g.mut = "allein" | "zusammen" | "erwachsene" | "ablenken" | "weg"
     g.mut_repariert = true when Sweetheart went to Churro afterwards
       (only on the «weg» path)
   Refers to: g.draussen (Kapitel 2) in Sweetheart's inner voice.
   Herzenskompass: zivilcourage, mut, mitgefuehl, verantwortung, verstaendnis.
   The two big strangers and Frau Brunner (who runs the market) are only
   mentioned in the text; they are never drawn.
   ===================================================================== */
(function () {
  "use strict";
  var AB = window.SH_ABENTEUER;
  if (!AB) return;

  var MARKT = "spiel/sh/ort-promenade.webp", BACKSTAGE = "spiel/cc/ort-backstage.webp";
  function geholfen(m) { return m.weg === "allein" || m.weg === "zusammen" || m.weg === "erwachsene"; }

  /* ---------- the challenge: «Was ist passiert?» – the witness cards ---------- */
  var KARTEN = [
    { t: "Churro legt ihre selbstgenähten Schleifen auf den Tisch.", ic: "schleifen" },
    { t: "Zwei Grosse bleiben stehen und lachen laut über die Schleifen.", ic: "lachen" },
    { t: "Einer nimmt die rote Schleife und wirft sie dem anderen zu.", ic: "werfen" },
    { t: "Churro sagt: «Gebt sie bitte zurück.» Die zwei lachen nur.", ic: "churro" },
    { t: "Die rote Schleife landet im Blumenkasten beim Geländer.", ic: "kasten" }
  ];
  var START = [2, 0, 4, 1, 3];                          // which card lies where at the start
  var CX = 26, CY = 150, CW = 140, CG = 12, CH = 250;
  function richtig(t) { return t.lage.filter(function (k, i) { return k === i; }).length; }
  function schleife(c, x, y, s, farbe) {
    c.fillStyle = farbe || "#D9382F"; c.strokeStyle = "#3A1D12"; c.lineWidth = 2;
    c.beginPath(); c.moveTo(x, y); c.lineTo(x - 18 * s, y - 11 * s); c.lineTo(x - 18 * s, y + 11 * s); c.closePath(); c.fill(); c.stroke();
    c.beginPath(); c.moveTo(x, y); c.lineTo(x + 18 * s, y - 11 * s); c.lineTo(x + 18 * s, y + 11 * s); c.closePath(); c.fill(); c.stroke();
    c.beginPath(); c.arc(x, y, 5 * s, 0, Math.PI * 2); c.fill(); c.stroke();
  }
  function icon(api, k, x, y) {
    var c = api.ctx;
    if (k.ic === "schleifen") { schleife(c, x - 34, y, 0.9, "#D9382F"); schleife(c, x, y - 8, 0.9, "#F2B632"); schleife(c, x + 34, y, 0.9, "#5AA0C8"); }
    if (k.ic === "lachen") {
      api.box(x - 48, y - 28, 96, 46, 18, "#FFF6E1", 3);
      api.text("HAHA!", x, y - 5, 20, "#C5604F", true);
    }
    if (k.ic === "werfen") {
      c.strokeStyle = "#3A1D12"; c.lineWidth = 3; c.setLineDash([6, 6]);
      c.beginPath(); c.moveTo(x - 50, y + 16); c.quadraticCurveTo(x, y - 40, x + 50, y + 16); c.stroke(); c.setLineDash([]);
      schleife(c, x + 6, y - 12, 0.9, "#D9382F");
    }
    if (k.ic === "churro") api.kopf("cc", 3, x, y + 34, 70);
    if (k.ic === "kasten") {
      api.box(x - 46, y + 2, 92, 26, 6, "#B9824E", 3);
      c.fillStyle = "#E86FA0"; [-30, -10, 10, 30].forEach(function (d) { c.beginPath(); c.arc(x + d, y - 4, 8, 0, Math.PI * 2); c.fill(); });
      schleife(c, x + 4, y - 14, 0.8, "#D9382F");
    }
  }
  function zeilen(api, txt, x, y, breite, size, farbe) {
    var c = api.ctx, worte = txt.split(" "), line = "", yy = y;
    c.font = "700 " + size + "px Andika, Verdana, sans-serif";
    worte.forEach(function (w) {
      var test = line ? line + " " + w : w;
      if (c.measureText(test).width > breite && line) { api.text(line, x, yy, size, farbe || api.INK); line = w; yy += size + 5; }
      else line = test;
    });
    if (line) api.text(line, x, yy, size, farbe || api.INK);
  }
  var zeuge = {
    pfeile: "lr",
    start: function (api) {
      var t = api.team;
      t.lage = START.slice(); t.sel = 0; t.hand = -1; t.fertig = false; t.zuege = 0;
      api.hinweis("← → eine Karte wählen. Leertaste: aufnehmen, dann an einem anderen Platz tauschen.");
    },
    taste: function (api, k) {
      var t = api.team;
      if (t.fertig) return;
      if (k === "left") t.sel = (t.sel + 4) % 5;
      if (k === "right") t.sel = (t.sel + 1) % 5;
      if (k === "space") {
        if (t.hand < 0) { t.hand = t.sel; return; }
        var a = t.lage[t.hand]; t.lage[t.hand] = t.lage[t.sel]; t.lage[t.sel] = a; t.hand = -1; t.zuege++;
        if (richtig(t) === 5) { t.fertig = true; setTimeout(function () { api.fertig({ zuege: t.zuege }); }, 2000); }
      }
    },
    tippen: function (api, x, y) {
      var t = api.team, i = Math.floor((x - CX) / (CW + CG));
      if (i < 0 || i > 4 || y < CY || y > CY + CH) return;
      t.sel = i; zeuge.taste(api, "space");
    },
    zeichne: function (api, now) {
      var c = api.ctx, t = api.team;
      api.raum(MARKT, "tag");
      c.fillStyle = "rgba(255,246,225,0.6)"; c.fillRect(0, 0, api.W, api.H);
      api.box(80, 14, 640, 66, 16, "#FFF6E1", 4);
      api.text("Was ist passiert? Der Reihe nach.", 400, 38, 21, api.INK, true);
      api.text("Frau Brunner vom Markt hört zu. Leg die Karten in die richtige Reihenfolge.", 400, 64, 14, api.INK);
      t.lage.forEach(function (k, i) {
        var x = CX + i * (CW + CG), y = CY, an = i === t.sel, hoch = i === t.hand, kk = KARTEN[k];
        if (hoch) y -= 18;
        api.box(x, y, CW, CH, 14, t.fertig ? "#E2F1D2" : hoch ? "#FFF1C2" : "#FFFDF6", an ? 5 : 3);
        if (an && !t.fertig) { c.strokeStyle = "#F2B632"; c.lineWidth = 5; api.rr(c, x - 4, y - 4, CW + 8, CH + 8, 16); c.stroke(); }
        icon(api, kk, x + CW / 2, y + 52);
        zeilen(api, kk.t, x + CW / 2, y + 120, CW - 18, 13);
        api.box(x + CW / 2 - 18, CY + CH + 14, 36, 30, 10, "#F2B632", 3);
        api.text(String(i + 1), x + CW / 2, CY + CH + 29, 17, api.INK, true);
      });
      var n = richtig(t);
      api.box(170, 470, 460, 50, 14, t.fertig ? "#8FB84E" : "#FFF6E1", 3);
      api.text(t.fertig ? "Genau so war es. Frau Brunner nickt." : n + " von 5 Karten liegen schon am richtigen Platz.", 400, 495, 16, t.fertig ? "#FFF6E1" : api.INK);
      if (t.hand >= 0 && !t.fertig) api.text("Jetzt einen anderen Platz wählen und Leertaste drücken.", 400, 545, 14, api.INK);
    },
    auto: function (api) { var t = api.team; t.lage = [0, 1, 2, 3, 4]; t.fertig = true; setTimeout(function () { api.fertig({ zuege: 0 }); }, 300); }
  };

  /* ---------- the story ---------- */
  var LEUTE_MARKT = [
    { wer: "dv", x: 250, b: 0 }, { wer: "gs", x: 360, b: 1, flip: true },
    { wer: "bb", x: 470, b: 2 }, { wer: "cn", x: 580, b: 0, flip: true },
    { wer: "cc", x: 715, b: 0, flip: true }
  ];

  AB.add({
    id: "trauen", nr: 17, titel: "Ich traue mich nicht",
    thema: "Zivilcourage · Mut · Hilfe holen",
    frage: "Was tue ich, wenn ich etwas Unfaires sehe und Angst habe?",
    bild: MARKT, dauer: "etwa 12 Minuten",
    text: "Flohmarkt an der Limmat. Charming Churro verkauft ihre selbstgenähten Schleifen. Dann bleiben zwei Grosse an ihrem Tisch stehen. Viele schauen zu. Keiner sagt etwas. Und Sweetheart hat ganz weiche Knie.",
    start: "anfang",
    auto: { "0": [0, 0, 0], "1": [1, 0, 0], "2": [2, 0, 0], "3": [3, 0, 0], "4": [4, 0, 0, 0] },
    spiele: { zeuge: zeuge },
    szenen: {
      anfang: [
        { musik: "froh" },
        { ort: MARKT, licht: "tag" }, { leute: LEUTE_MARKT }, { sx: 130 },
        { w: "*", t: "Samstag. Flohmarkt an der Limmat. Überall Tische, Kisten und Leute, die «Nur ein Franken!» rufen." },
        { w: "*", t: "Sweetheart hat einen kleinen Tisch mit alten Bilderbüchern. Bis jetzt hat er eins verkauft. An sich selbst. Aus Versehen." },
        { w: "sh", p: "spricht", t: "Ich schaue mal, was die anderen verkaufen." },
        { erkunden: {
          ziel: "Schau dich auf dem Flohmarkt um. Besuche alle Tische.",
          punkte: [
            { id: "dv", x: 250, name: "zu Dough Vincis Tisch", t: [
              { w: "dv", m: 0, t: "Porträts! Fünf Minuten, ein Franken. Kunst für alle!" },
              { w: "sh", p: "verwirrt", t: "Ist das … ein Hund?" },
              { w: "dv", m: 2, t: "Das ist Gold Standard. Aber im Stil von morgen." }
            ] },
            { id: "gs", x: 360, name: "zu Gold Standards Limonade", t: [
              { w: "gs", m: 1, t: "Limonade! Frisch gepresst, nach Plan. Ein Becher pro Minute, genau berechnet." },
              { w: "gs", m: 0, t: "Ich habe übrigens auch einen Plan für den Notfall. Wenn es regnet: Sonnenschirm umdrehen." }
            ] },
            { id: "bb", x: 470, name: "zu Biscoffs Erfindungen", t: [
              { w: "bb", m: 1, t: "Gebrauchte Erfindungen! Hier: ein Regenschirm, der nur bei Sonne aufgeht." },
              { w: "sh", p: "verwirrt", t: "Wofür braucht man den?" },
              { w: "bb", m: 2, t: "Das ist die Frage, an der ich noch arbeite." }
            ] },
            { id: "cn", x: 580, name: "zu Choc Noirs Fundbüro", t: [
              { w: "cn", m: 0, t: "Mein Fundbüro. Ich beobachte alles. Ich finde alles." },
              { w: "sh", p: "spricht", t: "Und was hast du heute gefunden?" },
              { w: "cn", m: 1, t: "Nichts. Darum ist es ein sehr ordentliches Fundbüro." }
            ] },
            { id: "cc", x: 715, name: "zu Charming Churros Schleifen", t: [
              { w: "cc", m: 1, t: "Darling! Schau: alles selbst genäht. Die rote ist meine liebste. Sie war die schwierigste." },
              { w: "sh", p: "herz", t: "Die ist wunderschön." },
              { w: "cc", m: 1, t: "Ich habe drei Abende daran gesessen. Wenn sie jemand kauft, der sie wirklich mag … dann ist alles gut." },
              { setze: { rote: true } }
            ] }
          ],
          fertig: function (m) { return m._v_cc && m._v_bb && m._v_cn ? [{ szene: "vorfall" }] : null; }
        } }
      ],

      vorfall: [
        { musik: "spannend" },
        { ort: MARKT, licht: "tag" }, { leute: LEUTE_MARKT }, { sx: 470 }, { pose: null },
        { w: "*", t: "Sweetheart steht beim Geländer und schaut aufs Wasser. Da hört er lautes Lachen." },
        { w: "*", t: "Zwei Grosse, die Sweetheart nicht kennt, stehen an Churros Tisch. Sie halten die Schleifen hoch und lachen." },
        { w: "*", t: "«Wer trägt denn so was? Das sieht ja aus wie Geschenkpapier!»" },
        { stelle: { wer: "cc", x: 715, b: 0, flip: true } },
        { w: "cc", m: 3, t: "Die sind selbst genäht. Wenn ihr sie nicht mögt, müsst ihr sie nicht kaufen." },
        { w: "*", t: "Einer nimmt die rote Schleife. Er wirft sie dem anderen zu. Hin und her. Hin und her." },
        { w: "cc", m: 3, t: "Gebt sie bitte zurück." },
        { w: "*", t: "Die zwei lachen nur. Um den Tisch herum wird es still. Leute schauen. Gold Standard hält seinen Becher fest. Choc Noir schaut zu. Biscoff schaut auf seine Schuhe." },
        { w: "*", t: "Und Sweetheart? Seine Knie werden ganz weich." },
        { pose: "besorgt" },
        { inneres: {
          frage: "Alle schauen zu. Keiner macht etwas.",
          gedanken: [
            { name: "Angst", farbe: "#749CBE", t: "Die zwei sind so gross. Und so laut. Wenn ich etwas sage, lachen sie mich auch aus." },
            { name: "Mitgefühl", farbe: "#D97B8A", t: "Churro hat drei Abende an der roten Schleife genäht. Sie sieht so allein aus da hinter ihrem Tisch." },
            { name: "Zuschauen", farbe: "#A68A64", t: "Die anderen sehen es doch auch. Vielleicht macht ja jemand anders etwas." },
            { name: "Gerechtigkeit", farbe: "#86A47C", t: "Das ist nicht fair. Die Schleife gehört ihr." },
            { name: "Ratlos", farbe: "#8C6BB1", t: function (m, g) { return g.draussen === "still" ? "Beim Turnier habe ich auch nichts gesagt. Ich weiss einfach nicht, wie man das macht." : "Ich will ja etwas tun. Ich weiss nur nicht, was."; } }
          ],
          schluss: "Angst haben ist nicht falsch. Mut heisst nicht, keine Angst zu haben. Es gibt viele Arten zu helfen, und nicht alle sind laut."
        } },
        { pose: null },
        { w: "sh", p: "denkt", t: "Was mache ich jetzt?" },
        { frage: "Was macht Sweetheart?", wahl: [
          { t: "Selbst hingehen und laut sagen: «Hey! Gebt das zurück!»", tun: [
            { setze: { weg: "allein" } }, { merke: { mut: "allein" } }, { szene: "allein" }
          ] },
          { t: "Zuerst Gold Standard und Choc Noir holen: «Kommt ihr mit?»", tun: [
            { setze: { weg: "zusammen" } }, { merke: { mut: "zusammen" } }, { szene: "zusammen" }
          ] },
          { t: "Schnell Frau Brunner holen. Sie leitet den Markt.", tun: [
            { setze: { weg: "erwachsene" } }, { merke: { mut: "erwachsene" } }, { szene: "erwachsene" }
          ] },
          { t: "Die zwei ablenken: «Da vorne gibt es Gratis-Glacé!»", tun: [
            { setze: { weg: "ablenken" } }, { merke: { mut: "ablenken" } }, { szene: "ablenken" }
          ] },
          { t: "Wegschauen. Vielleicht hören sie ja von selbst auf.", tun: [
            { setze: { weg: "weg" } }, { merke: { mut: "weg" } }, { szene: "weg" }
          ] }
        ] }
      ],

      allein: [
        { musik: "spannend" },
        { sx: 600 }, { pose: "mutig" },
        { w: "sh", p: "mutig", t: "Hey! Gebt das zurück. Das gehört ihr!" },
        { w: "*", t: "Seine Stimme zittert ein bisschen. Die zwei drehen sich um." },
        { w: "*", t: "«Was willst du denn, Kleiner?»" },
        { w: "*", t: "Einen Moment lang ist es ganz still. Sweetheart bleibt stehen. Dann steht Churro neben ihm. Dann Choc Noir. Dann Gold Standard, mit seinem Becher." },
        { stelle: { wer: "cn", x: 520, b: 2 } }, { stelle: { wer: "gs", x: 410, b: 0, flip: false } },
        { w: "cn", m: 3, t: "Die Schleife. Jetzt." },
        { w: "*", t: "Die zwei schauen sich an. «Langweilig hier», sagt einer. Er wirft die Schleife weg und sie gehen." },
        { pose: null },
        { w: "cc", m: 1, t: "Sweetheart … du hast ja gezittert." },
        { w: "sh", p: "erroetet", t: "Ein bisschen. Okay, sehr." },
        { w: "cn", m: 0, t: "Mutig. Und ein bisschen leichtsinnig. Allein vor zwei Grossen. Nächstes Mal ruf uns zuerst. Zu zweit ist man sicherer." },
        { w: "gs", m: 2, t: "Ich hätte schon längst etwas sagen sollen. Ich habe die ganze Zeit meinen Becher festgehalten." },
        { szene: "zeuge" }
      ],

      zusammen: [
        { musik: "spannend" },
        { sx: 400 },
        { w: "sh", p: "spricht", t: "Gold Standard, Choc Noir. Seht ihr das? Kommt ihr mit? Allein traue ich mich nicht." },
        { w: "gs", m: 2, t: "Ich … ja. Ich habe die ganze Zeit gedacht, das macht bestimmt gleich jemand anders." },
        { w: "cn", m: 0, t: "Ich habe beobachtet. Genug beobachtet. Gehen wir." },
        { w: "*", t: "Zu dritt gehen sie zu Churros Tisch. Sie stellen sich einfach neben sie. Ganz ruhig." },
        { stelle: { wer: "gs", x: 520, b: 0 } }, { stelle: { wer: "cn", x: 600, b: 2 } }, { sx: 650 },
        { w: "sh", p: "mutig", t: "Hört bitte auf. Das ist Churros Schleife." },
        { w: "*", t: "Die zwei schauen auf die vier. Dann auf die Leute, die jetzt auch näher kommen. «Ach, war doch nur Spass», sagt einer. Er wirft die Schleife weg und sie gehen." },
        { w: "cc", m: 1, t: "Ihr seid einfach gekommen. Alle zusammen." },
        { w: "bb", m: 3, t: "Ich … hätte auch kommen sollen. Ich habe auf meine Schuhe geschaut." },
        { w: "cc", m: 0, t: "Du kannst ja jetzt helfen, die Schleife zu suchen, Darling." },
        { szene: "zeuge" }
      ],

      erwachsene: [
        { musik: "spannend" },
        { sx: 160 },
        { w: "*", t: "Sweetheart rennt los. Vorbei an Kisten, Tischen und einem Hund, der einen Teddy verkaufen will." },
        { w: "*", t: "Frau Brunner sitzt beim Eingang. Sie leitet den Markt und kennt alle." },
        { w: "sh", p: "besorgt", t: "Frau Brunner! Bei Charming Churro sind zwei Grosse. Sie nehmen ihr die Schleifen weg und lachen sie aus." },
        { w: "*", t: "Frau Brunner steht sofort auf. «Danke, dass du kommst. Zeig mir, wo.»" },
        { sx: 600 },
        { w: "*", t: "Als die zwei Frau Brunner sehen, wird es still. Sie legen die Schleifen hin. Die rote fliegt noch irgendwohin. Dann sind sie weg." },
        { w: "cc", m: 1, t: "Du bist Hilfe holen gegangen. Ich dachte zuerst, du läufst weg." },
        { w: "sh", p: "erroetet", t: "Ich hatte Angst, allein hinzugehen. Aber wegschauen wollte ich auch nicht." },
        { w: "cn", m: 0, t: "Hilfe holen ist kein Weglaufen. Das ist Teamarbeit mit Grossen." },
        { szene: "zeuge" }
      ],

      ablenken: [
        { musik: "froh" },
        { sx: 560 },
        { w: "sh", p: "spricht", t: "Hey! Da vorne bei der Brücke gibt es Gratis-Glacé! Aber nur noch zwei Minuten!" },
        { w: "*", t: "Die zwei drehen sich um. «Gratis?» Sie lassen alles fallen und rennen los." },
        { w: "bb", m: 2, t: "Es gibt Gratis-Glacé? Wo?" },
        { w: "sh", p: "erroetet", t: "Nirgends, Biscoff. Das war ein Trick." },
        { w: "bb", m: 3, t: "Oh. Schade. Aber ein guter Trick." },
        { w: "cc", m: 3, t: "Danke, Sweetheart. Aber … was, wenn sie zurückkommen? Wenn sie merken, dass es kein Glacé gibt?" },
        { w: "sh", p: "denkt", t: "Daran habe ich gar nicht gedacht." },
        { w: "cn", m: 2, t: "Ablenken war schlau. Aber das Problem ist nicht weg, es ist nur bei der Brücke. Jemand sollte Frau Brunner Bescheid sagen." },
        { w: "sh", p: "spricht", t: "Dann gehen wir jetzt zusammen zu ihr. Churro, kommst du mit?" },
        { setze: { gemeldet: true } },
        { szene: "zeuge" }
      ],

      weg: [
        { musik: "traurig" },
        { pose: "besorgt" },
        { w: "*", t: "Sweetheart dreht sich zum Fluss. Er schaut den Enten zu. Sehr genau. Viel zu genau." },
        { w: "*", t: "Hinter ihm lachen die zwei noch eine Weile. Dann wird es ihnen langweilig und sie gehen." },
        { w: "*", t: "Als Sweetheart sich wieder umdreht, packt Churro ihre Schleifen ein. Viel zu früh. Die rote Schleife ist nicht mehr da." },
        { pose: null },
        { szene: "spaeter" }
      ],

      spaeter: [
        { musik: "ruhig" },
        { ort: BACKSTAGE, licht: "abend" },
        { leute: [{ id: "ccmuede", bild: "spiel/sh/churro-erschoepft.webp", x: 560, h: 230 }] }, { sx: 300 },
        { w: "*", t: "Am Abend geht Sweetheart am Theater vorbei. Hinter der Bühne sitzt Churro. Allein." },
        { w: "sh", p: "denkt", t: "Ich könnte einfach weitergehen. Sie weiss ja gar nicht, dass ich es gesehen habe." },
        { frage: "Was macht Sweetheart?", wahl: [
          { t: "Zu ihr gehen: «Ich habe es heute gesehen. Und ich habe nichts gemacht.»", tun: [
            { w: "sh", p: "entschuldigt", t: "Churro … ich habe heute alles gesehen. Ich hatte solche Angst. Ich habe zum Fluss geschaut. Es tut mir leid." },
            { w: "cc", m: 3, t: "Du hast es gesehen? … Weisst du, das Schlimmste war nicht die Schleife. Das Schlimmste war, dass alle geschaut haben. Und keiner etwas gesagt hat." },
            { w: "sh", p: "hoert-zu", t: "Das verstehe ich. Ich war einer davon." },
            { w: "cc", m: 0, t: "… Danke, dass du es sagst. Das ist nicht nichts." }
          ] },
          { t: "Sich still neben sie setzen und fragen, wie es ihr geht.", tun: [
            { w: "*", t: "Sweetheart setzt sich neben Churro auf eine Kiste. Er sagt erst gar nichts." },
            { w: "sh", p: "hoert-zu", t: "Wie geht es dir?" },
            { w: "cc", m: 3, t: "Nicht so gut. Alle haben geschaut. Keiner hat etwas gesagt." },
            { w: "sh", p: "entschuldigt", t: "Ich auch nicht. Ich habe es gesehen und zum Fluss geschaut. Das tut mir leid." },
            { w: "cc", m: 0, t: "… Du bist jetzt da. Das zählt auch ein bisschen." }
          ] },
          { t: "Weitergehen. Morgen ist das bestimmt vergessen.", tun: [
            { w: "*", t: "Sweetheart geht drei Schritte weiter. Dann noch einen. Dann bleibt er stehen." },
            { w: "sh", p: "besorgt", t: "Nein. Ich habe heute schon einmal weggeschaut." },
            { w: "sh", p: "entschuldigt", t: "Churro? Ich habe heute alles gesehen. Ich hatte Angst. Es tut mir leid, dass ich nichts gemacht habe." },
            { w: "cc", m: 2, t: "Du bist umgekehrt. … Danke." }
          ] }
        ] },
        { w: "sh", p: "spricht", t: "Darf ich etwas tun? Ich habe alles gesehen. Ich kann Frau Brunner erzählen, was passiert ist. Damit die zwei das nicht noch bei jemand anderem machen." },
        { w: "cc", m: 1, t: "Das würdest du machen? Zusammen?" },
        { setze: { repariert: true } }, { merke: { mut_repariert: true } },
        { szene: "zeuge" }
      ],

      zeuge: [
        { musik: "froh" },
        { ort: MARKT, licht: "tag" },
        { wenn: function (m) { return m.weg === "weg"; }, dann: [{ licht: "abend" }] },
        { leute: [{ wer: "cc", x: 560, b: 0, flip: true }, { wer: "cn", x: 680, b: 0, flip: true }] }, { sx: 420 },
        { w: "*", t: function (m) { return m.weg === "weg" ? "Frau Brunner räumt gerade die letzten Tische weg. Sie hört sofort zu." : "Frau Brunner kommt zu Churros Tisch. Sie will genau wissen, was passiert ist."; } },
        { w: "*", t: "«Damit ich mit den beiden reden kann, muss ich wissen, was genau passiert ist. Der Reihe nach, bitte.»" },
        { w: "cc", m: 3, t: "Es ging alles so schnell. Ich weiss gar nicht mehr, was zuerst war." },
        { w: "sh", p: "spricht", t: "Ich habe alles gesehen. Ich helfe dir." },
        { spiel: "zeuge" },
        { w: "*", t: "Frau Brunner schreibt alles auf. «Danke. Ich kenne die zwei. Ich rede mit ihnen. Und mit ihren Eltern.»" },
        { w: "cn", m: 1, t: "Karte fünf: Blumenkasten beim Geländer. Spur gesichert." },
        { w: "*", t: "Und wirklich: Zwischen den Geranien hängt die rote Schleife. Ein bisschen zerknittert. Aber ganz." },
        { w: "cc", m: 1, t: "Meine rote! Sie hat nur ein kleines Abenteuer gemacht." },
        { wenn: function (m) { return geholfen(m); }, dann: [
          { wert: "zivilcourage", warum: function (m) { return m.weg === "erwachsene" ? "Sweetheart hat nicht weggeschaut. Er hat Hilfe geholt, so schnell er konnte. Auch das ist Einstehen für jemanden." : m.weg === "zusammen" ? "Allein hat er sich nicht getraut. Darum hat er andere gefragt. Zusammen sind sie für Churro eingestanden." : "Mit zitternden Knien hat er gesagt, was alle gedacht haben."; } },
          { wenn: function (m) { return m.weg === "erwachsene"; }, dann: [{ wert: "mut", warum: "Hilfe holen hat sich zuerst angefühlt wie Weglaufen. Es war aber mutig: Er hat nicht gewartet, bis jemand anders etwas macht." }] },
          { wenn: function (m) { return m.weg === "allein"; }, dann: [{ wert: "mut", warum: "Er hatte Angst und hat trotzdem etwas gesagt. Choc Noir hatte aber recht: Zu zweit wäre es sicherer gewesen." }] }
        ] },
        { wenn: function (m) { return m.weg === "ablenken"; }, dann: [
          { wert: "verstaendnis", warum: "Ein Trick hat Churro schnell geholfen. Aber Sweetheart hat gemerkt: Damit es wirklich aufhört, muss es auch jemand Grosses wissen." }
        ] },
        { wenn: function (m) { return m.weg === "weg"; }, dann: [
          { wert: "verantwortung", warum: "Am Markt hat er weggeschaut. Am Abend ist er zu Churro gegangen, hat es zugegeben und als Zeuge geholfen." },
          { wert: "mitgefuehl", warum: "Er hat gehört, was für Churro am schlimmsten war: dass alle nur geschaut haben." }
        ] },
        { szene: "augen" }
      ],

      augen: [
        { musik: "ruhig" },
        { augen: {
          titel: "Viele haben es gesehen. Jeder hat es anders erlebt.",
          seiten: [
            ["cc", 3, "Die zwei waren gemein. Aber am meisten hat wehgetan, dass alle geschaut haben. Ich habe mich so allein gefühlt, obwohl so viele da waren."],
            ["gs", 2, "Ich dachte, Frau Brunner sieht es bestimmt. Oder jemand anders. Ich wollte keinen Streit. Und je länger ich gewartet habe, desto schwerer wurde es."],
            ["cn", 2, "Ich habe beobachtet. Beobachten ist wichtig. Aber irgendwann muss man aufhören zu beobachten und etwas tun."],
            ["bb", 3, "Ich habe auf meine Schuhe geschaut. Ich dachte, wenn ich nicht hinschaue, passiert es nicht richtig. Hat nicht geklappt."],
            ["sh", "besorgt", function (m) { return m.weg === "weg" ? "Ich wollte so gern etwas tun. Aber die Angst war grösser. Erst am Abend war ich mutig genug." : "Mein Herz hat so laut geklopft. Ich dachte, alle hören es. Aber ich habe gemerkt: Ich muss es nicht allein und nicht perfekt machen."; }]
          ],
          schluss: "Wenn viele zuschauen, denkt jeder: Bestimmt macht jemand anders etwas. Darum macht oft keiner etwas. Es reicht, wenn einer anfängt. Und Hilfe holen ist auch ein Anfang."
        } },
        { szene: "schluss" }
      ],

      schluss: [
        { musik: "froh" },
        { ort: MARKT, licht: "abend" },
        { leute: [{ wer: "cc", x: 520, b: 3, flip: true }, { wer: "gs", x: 630, b: 1, flip: true }, { wer: "bb", x: 730, b: 1, flip: true }] }, { sx: 380 },
        { w: "cc", m: 1, t: "Sweetheart, die rote Schleife verkaufe ich nicht mehr. Sie gehört jetzt dir. Als Erinnerung." },
        { w: "sh", p: "herz", t: "An was? Dass ich Angst hatte?" },
        { w: "cc", m: 1, t: function (m) { return m.weg === "weg" ? "Dass du zurückgekommen bist. Das schaffen nicht alle." : "Dass man Angst haben und trotzdem etwas tun kann."; } },
        { w: "gs", m: 1, t: "Und ich habe einen neuen Notfallplan. Punkt eins: Nicht warten, bis jemand anders etwas macht." },
        { w: "bb", m: 1, t: "Punkt zwei: Gratis-Glacé nur, wenn es wirklich Gratis-Glacé gibt." },
        { tagebuch: {
          text: function (m) {
            var a = "Heute auf dem Flohmarkt haben zwei Grosse Churro ausgelacht und ihre rote Schleife herumgeworfen. Alle haben geschaut. ";
            if (m.weg === "allein") return a + "Ich bin hingegangen und habe gesagt, sie sollen aufhören. Meine Stimme hat gezittert. Dann sind die anderen gekommen. Choc Noir sagt, nächstes Mal soll ich zuerst Hilfe holen. Vielleicht hat er recht.";
            if (m.weg === "zusammen") return a + "Allein habe ich mich nicht getraut. Darum habe ich Gold Standard und Choc Noir gefragt. Zusammen war es plötzlich gar nicht mehr so schwer.";
            if (m.weg === "erwachsene") return a + "Ich bin zu Frau Brunner gerannt. Churro dachte zuerst, ich laufe weg. Aber Hilfe holen war genau richtig. Frau Brunner redet jetzt mit den beiden.";
            if (m.weg === "ablenken") return a + "Ich habe sie mit Gratis-Glacé weggelockt. Das war lustig. Aber Churro hatte Angst, dass sie zurückkommen. Darum haben wir es danach Frau Brunner erzählt.";
            return a + "Ich habe zum Fluss geschaut. Ich hatte so Angst. Am Abend bin ich zu Churro gegangen und habe es ihr gesagt. Dann habe ich Frau Brunner erzählt, was ich gesehen habe.";
          },
          auswahl: [
            "Man kann Angst haben und trotzdem etwas tun.",
            "Hilfe holen ist auch mutig.",
            "Zu zweit ist man stärker als allein.",
            "Wegschauen tut dem anderen auch weh.",
            "Es reicht, wenn einer anfängt."
          ]
        } },
        { ende: 1 }
      ]
    }
  });
})();
