/* =====================================================================
   Sweethearts Abenteuer – Kapitel 15: «Ich habe es versprochen»
   Reliability · own wishes · honesty. Sweetheart has promised Gold
   Standard to help bake a hundred cookies for the children's reading
   morning in the library. Then Charming Churro has two tickets for the
   circus with the flying trapeze, the same morning, only this once. The
   format of this file is explained at the top of
   js/spiel-the-sweetheart-abenteuer.js.

   Remembered for other adventures (g = D.merk):
     g.versprochen = "halten"     kept the promise, said no to the circus
                   | "fragen"     told Gold Standard honestly and found a way together
                   | "ausrede"    said he was ill, went to the circus, owned up afterwards
                   | "schwaenzen" just went to the circus, owned up afterwards
   Refers to: g.gerecht (Kapitel 4) and g.peinlich (Kapitel 14), always
   with a fallback.
   ===================================================================== */
(function () {
  "use strict";
  var AB = window.SH_ABENTEUER;
  if (!AB) return;

  var CAFE = "spiel/gs/ort-cafe.webp", KUECHE = "spiel/gs/ort-kueche.webp", PROMENADE = "spiel/sh/ort-promenade.webp",
    ZELT = "spiel/gs/ort-festzelt.webp", BIBLIOTHEK = "spiel/cn/ort-bibliothek.webp", ZIMMER = "spiel/sh/ort-zimmer.webp";

  /* ---------- the challenge: sorting a hundred cookies into the right boxes ---------- */
  var SORTEN = [
    { id: "schoko", name: "Schoko", taste: "left", x: 160, farbe: "#E9B66E" },
    { id: "zimt", name: "Zimt", taste: "down", x: 400, farbe: "#D9903A" },
    { id: "herz", name: "Herz", taste: "right", x: 640, farbe: "#F59AB5" }
  ];
  var ZIEL = 18;
  function neuerKeks(t) {
    var s = Math.floor(Math.random() * 3);
    if (t.letzte !== undefined && s === t.letzte && Math.random() < 0.5) s = (s + 1) % 3;
    t.letzte = s; t.keks = { s: s, y: 120, x: 400, flug: null };
  }
  var kekse = {
    pfeile: "lr",
    start: function (api) {
      var t = api.team;
      t.fertig = false; t.drin = 0; t.falsch = null; t.zaehl = [0, 0, 0];
      t.helfer = api.m.helfer || "";
      neuerKeks(t);
      api.hinweis("← Schoko · ↓ Zimt · → Herz. Oder tippe auf die richtige Dose.");
    },
    taste: function (api, k) {
      var t = api.team;
      if (t.fertig || !t.keks || t.keks.flug) return;
      if (k === "space") k = "down";
      SORTEN.forEach(function (s, i) { if (s.taste === k) wirf(api, i); });
    },
    tippen: function (api, x, y) {
      var t = api.team;
      if (t.fertig || !t.keks || t.keks.flug || y < 360) return;
      wirf(api, x < 280 ? 0 : x < 520 ? 1 : 2);
    },
    zeichne: function (api, now) {
      var c = api.ctx, t = api.team;
      api.raum(KUECHE, "tag");
      c.fillStyle = "rgba(255,246,225,0.35)"; c.fillRect(0, 0, api.W, api.H);
      api.box(130, 14, 540, 66, 16, "#FFF6E1", 4);
      api.text("Hundert Kekse für die Bibliothek", 400, 38, 21, api.INK, true);
      api.text("Jeder Keks in seine Dose. Kein Stress: Gold Standard backt nach.", 400, 64, 14, api.INK);
      /* the progress bar */
      api.box(130, 88, 540, 24, 12, "#FFF6E1", 3);
      c.fillStyle = "#8FB84E"; api.rr(c, 133, 91, 534 * Math.min(1, t.drin / ZIEL), 18, 9); c.fill();
      api.text(Math.min(100, Math.round(t.drin / ZIEL * 100)) + " von 100 Keksen", 400, 101, 13, api.INK);
      /* Gold Standard (and a helper) at the oven */
      var gs = api.bild("spiel/gs/gs-ruehren.webp");
      if (api.ready(gs)) { var h = 170, w = h * gs.naturalWidth / gs.naturalHeight; c.drawImage(gs, 690 - w / 2, 330 - h, w, h); }
      if (t.helfer === "bb") api.figur("bb", 2, 100, 330, 160, false);
      /* the boxes */
      SORTEN.forEach(function (s, i) {
        api.box(s.x - 90, 420, 180, 150, 22, s.farbe, 4);
        api.box(s.x - 70, 436, 140, 34, 12, "#FFF6E1", 3);
        api.text((i === 0 ? "← " : i === 1 ? "↓ " : "→ ") + s.name, s.x, 453, 17, api.INK, true);
        keks(c, i, s.x, 520, 26);
        api.text(String(t.zaehl[i]), s.x, 520, 15, "#FFF6E1");
      });
      /* the cookie on its way */
      if (t.keks) {
        var k = t.keks;
        if (k.flug) {
          var p = Math.min(1, (now - k.flug.t) / 320);
          k.x = 400 + (k.flug.zx - 400) * p; k.y = 230 + (500 - 230) * p * p;
          if (p >= 1) {
            if (k.flug.ok) { t.drin++; t.zaehl[k.flug.i]++; if (t.drin >= ZIEL) { t.fertig = true; t.keks = null; setTimeout(function () { api.fertig(true); }, 1200); } else neuerKeks(t); }
            else { t.falsch = [k.flug.i, now, k.s]; k.flug = null; k.x = 400; k.y = 230; }
          }
        } else { k.y = Math.min(230, k.y + 8); }
        if (t.keks) keks(c, t.keks.s, t.keks.x, t.keks.y, 44);
      }
      if (t.falsch && now - t.falsch[1] < 1300) {
        api.box(200, 300, 400, 44, 14, "#F2B632", 3);
        api.text("Das ist ein " + SORTEN[t.falsch[2]].name + "keks! Nochmals.", 400, 322, 16, api.INK);
      }
      if (t.fertig) { api.box(230, 290, 340, 64, 18, "#8FB84E", 4); api.text("Alle hundert! Geschafft!", 400, 322, 22, "#FFF6E1", true); }
    },
    auto: function (api) { var t = api.team; t.drin = ZIEL; t.keks = null; t.fertig = true; setTimeout(function () { api.fertig(true); }, 300); }
  };
  function wirf(api, i) {
    var t = api.team;
    t.keks.flug = { t: performance.now(), zx: SORTEN[i].x, i: i, ok: i === t.keks.s };
  }
  /* a cookie drawn by hand: chocolate chips, a cinnamon swirl or a pink heart */
  function keks(c, s, x, y, r) {
    c.save(); c.translate(x, y);
    c.fillStyle = s === 2 ? "#F59AB5" : "#E2A65A"; c.strokeStyle = "#3A1D12"; c.lineWidth = 3;
    if (s === 2) {
      c.beginPath(); c.moveTo(0, r * 0.9);
      c.bezierCurveTo(-r * 1.4, -r * 0.1, -r * 0.6, -r * 1.1, 0, -r * 0.35);
      c.bezierCurveTo(r * 0.6, -r * 1.1, r * 1.4, -r * 0.1, 0, r * 0.9); c.fill(); c.stroke();
    } else {
      c.beginPath(); c.arc(0, 0, r, 0, Math.PI * 2); c.fill(); c.stroke();
      if (s === 0) { c.fillStyle = "#5A3A2E"; [[-0.4, -0.3], [0.35, -0.4], [0.1, 0.2], [-0.3, 0.45], [0.5, 0.35]].forEach(function (p) { c.beginPath(); c.arc(p[0] * r, p[1] * r, r * 0.13, 0, Math.PI * 2); c.fill(); }); }
      else { c.strokeStyle = "#8C4A1E"; c.lineWidth = 3; c.beginPath(); for (var a = 0; a < 12; a += 0.3) { var rr = a / 12 * r * 0.8; c.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } c.stroke(); }
    }
    c.restore();
  }

  /* ---------- the story ---------- */
  function zirkus(m) { return m.weg === "ausrede" || m.weg === "schwaenzen"; }

  AB.add({
    id: "versprochen", nr: 15, titel: "Ich habe es versprochen",
    thema: "Verlässlichkeit · eigene Wünsche · Ehrlichkeit",
    frage: "Was mache ich, wenn etwas Tolleres kommt?",
    bild: ZELT, dauer: "etwa 12 Minuten",
    text: "Sweetheart hat Gold Standard versprochen, am Samstag hundert Kekse für den Vorlesemorgen in der Bibliothek zu backen. Dann hat Charming Churro zwei Karten für den Zirkus. Trapez! Nur dieses eine Mal. Am selben Morgen.",
    start: "anfang",
    auto: { "0": [0], "1": [1, 1], "2": [2, 1, 0], "3": [3, 0], "4": [1, 0] },
    spiele: { kekse: kekse },
    szenen: {
      anfang: [
        { musik: "froh" },
        { ort: CAFE, licht: "tag" }, { leute: [{ wer: "gs", x: 520, flip: true }] }, { sx: 320 },
        { w: "*", t: "Donnerstag im Café. Gold Standard hat einen Plan. Natürlich hat er einen Plan." },
        { w: "gs", m: 0, t: "Am Samstag ist Vorlesemorgen in der Bibliothek. Für die Kinder. Ich backe hundert Kekse. Allein schaffe ich das aber nicht." },
        { wenn: function (m, g) { return !!g.gerecht; }, dann: [
          { w: "gs", m: 1, t: "Seit dem Laternenfest frage ich lieber, bevor ich alles allein verteile. Also: Hilfst du mir?" }
        ], sonst: [
          { w: "gs", m: 1, t: "Hilfst du mir?" }
        ] },
        { w: "sh", p: "jubelt", t: "Klar! Versprochen. Samstag um acht." },
        { w: "*", t: "Gold Standard schüttelt ihm die Hand. Dann schreibt er in sein Notizbuch: «Samstag, 8:00, Sweetheart.» Und macht drei Häkchen dahinter." },
        { w: "gs", m: 1, t: "Drei Häkchen heisst: ganz sicher." },
        { szene: "einladung" }
      ],

      einladung: [
        { musik: "froh" },
        { ort: PROMENADE, licht: "tag" },
        { leute: [{ id: "ccda", bild: "spiel/cc/churro-sprung.webp", x: 600, h: 210 }, { wer: "bb", x: 160 }, { wer: "dv", x: 380 }] }, { sx: 480 },
        { w: "*", t: "Freitag. Charming Churro kommt die Promenade entlanggehüpft. Sie wedelt mit zwei Karten." },
        { w: "cc", m: 1, t: "Darling! Ich habe zwei Karten für den Zirkus! Die fliegenden Zimtsterne, am Trapez! Nur dieses eine Mal in Zürich!" },
        { w: "cc", m: 1, t: "Morgen früh um neun. Und ich will, dass DU mitkommst!" },
        { w: "sh", p: "jubelt", t: "Ein echtes Trapez? Das wünsche ich mir seit … seit immer!" },
        { w: "sh", p: "besorgt", t: "Morgen früh. Morgen früh … oh." },
        { w: "cc", m: 0, t: "Überleg es dir. Aber nicht zu lange, ja? Ich warte bei der Bank." },
        { stelle: { id: "ccda", bild: "spiel/cc/churro-offen.webp", x: 680, h: 210 } },
        { erkunden: {
          ziel: "Sweetheart muss nachdenken. Geh ein bisschen herum.",
          punkte: [
            { id: "plakat", x: 260, name: "das Zirkusplakat ansehen", t: [
              { w: "*", t: "An der Laterne hängt ein Plakat: «Die fliegenden Zimtsterne. Einmalig in Zürich! Samstag, 9 Uhr.» Darunter ein Bild vom Trapez, hoch oben unter dem Zeltdach." },
              { w: "sh", p: "denkt", t: "Einmalig. Das heisst: nie wieder." }
            ] },
            { id: "bb", x: 160, name: "mit Biscoff reden", t: [
              { w: "bb", m: 0, t: "Samstagmorgen? Da habe ich gar nichts vor. Ich wollte nur meine Socken sortieren. Nach Geruch." },
              { w: "bb", m: 1, t: "Wieso? Brauchst du jemanden?" },
              { setze: { bbfrei: true } }
            ] },
            { id: "dv", x: 380, name: "mit Dough Vinci reden", t: [
              { w: "dv", m: 0, t: "Ein Versprechen ist wie frische Farbe. Wenn du es verwischst, sieht man das noch lange." },
              { w: "dv", m: 1, t: "Das habe ich mir gerade ausgedacht. Gut, oder? Ich schreibe es auf eine Wand." }
            ] },
            { id: "cc", x: 680, name: "Churro eine Antwort geben", t: [
              { setze: { antwort: true } }
            ] }
          ],
          fertig: function (m) { return m.antwort ? [{ szene: "entscheiden" }] : null; }
        } }
      ],

      entscheiden: [
        { musik: "spannend" },
        { ort: PROMENADE, licht: "tag" }, { leute: [{ id: "ccda", bild: "spiel/cc/churro-offen.webp", x: 600, h: 210 }] }, { sx: 420 },
        { inneres: {
          frage: "Zirkus oder Kekse?",
          gedanken: [
            { name: "Vorfreude", farbe: "#DBA946", t: "Ein echtes Trapez! Ich würde den ganzen Morgen nur staunen." },
            { name: "Verlässlichkeit", farbe: "#5E7E8C", t: "Ich habe es Gold Standard versprochen. Mit Handschlag. Drei Häkchen." },
            { name: "Eine Ausrede", farbe: "#A68A64", t: "Ich könnte sagen, ich bin krank. Dann ist keiner sauer." },
            { name: "Eigene Wünsche", farbe: "#E08A4A", t: "Darf ich nicht auch einmal etwas für mich wollen?" },
            { name: "Mitgefühl", farbe: "#D97B8A", t: "Hundert Kekse schafft Gold Standard nicht allein. Und die Kinder freuen sich." }
          ],
          schluss: "Das Versprechen zählt. Sweethearts eigener Wunsch zählt auch. Und vielleicht gibt es mehr als zwei Wege."
        } },
        { frage: "Was macht Sweetheart?", wahl: [
          { t: "Churro absagen. Versprochen ist versprochen.", tun: [
            { setze: { weg: "halten" } },
            { w: "sh", p: "entschuldigt", t: "Churro, ich kann nicht. Ich habe Gold Standard versprochen, morgen früh zu backen." },
            { w: "cc", m: 3, t: "Oh. Schade. Wirklich schade." },
            { frage: "Und Sweetheart?", wahl: [
              { t: "«Ich wäre so gern mitgekommen. Wirklich.»", tun: [
                { setze: { gesagt: true } },
                { w: "cc", m: 0, t: "Das merke ich. Danke, dass du es mir sagst. Dann weiss ich, dass es nicht an mir liegt." },
                { w: "cc", m: 1, t: "Ich frage Dough Vinci. Er wird bestimmt das ganze Zelt anmalen wollen." }
              ] },
              { t: "«Ist nicht so schlimm. Zirkus ist eh nicht so mein Ding.»", tun: [
                { w: "cc", m: 2, t: "Nicht dein Ding? Du hast gerade «seit immer» gesagt." },
                { w: "sh", p: "erroetet", t: "… Ja. Stimmt. Es ist sehr mein Ding. Aber ich habe es versprochen." },
                { setze: { gesagt: true } }
              ] }
            ] },
            { szene: "backen" }
          ] },
          { t: "Gold Standard ehrlich fragen, ob es eine Lösung gibt.", tun: [
            { setze: { weg: "fragen" } },
            { szene: "fragen" }
          ] },
          { t: "Gold Standard sagen, dass ich krank bin.", tun: [
            { setze: { weg: "ausrede" } },
            { w: "*", t: "Sweetheart ruft im Café an. Er hustet ein bisschen. Es klingt nicht sehr echt." },
            { w: "gs", m: 3, t: "Krank? Oh nein! Gute Besserung! Bleib im Bett. Ich schaffe das schon. Irgendwie." },
            { w: "cc", m: 1, t: "Juhu! Morgen um neun beim Zelt!" },
            { szene: "zirkus" }
          ] },
          { t: "Einfach mitgehen. Gold Standard merkt es vielleicht gar nicht.", tun: [
            { setze: { weg: "schwaenzen" } },
            { w: "cc", m: 1, t: "Juhu! Morgen um neun beim Zelt!" },
            { w: "sh", p: "denkt", t: "(Gold Standard hat so viel zu tun. Er merkt bestimmt nicht, dass einer fehlt.)" },
            { szene: "zirkus" }
          ] }
        ] }
      ],

      fragen: [
        { musik: "ruhig" },
        { ort: CAFE, licht: "abend" }, { leute: [{ wer: "gs", x: 520, flip: true }] }, { sx: 320 },
        { w: "sh", p: "entschuldigt", t: "Gold Standard, ich muss dir etwas sagen. Churro hat Karten für den Zirkus. Morgen um neun. Ich wäre so gern dabei." },
        { w: "sh", p: "entschuldigt", t: "Aber ich habe es dir versprochen. Darum frage ich dich, statt einfach wegzubleiben." },
        { w: "gs", m: 3, t: "Oh." },
        { w: "gs", m: 3, t: "Ich habe schon hundert Portionen Teig gemacht. Und drei Häkchen." },
        { w: "gs", m: 0, t: "Aber danke, dass du fragst. Das ist mir viel lieber, als wenn du einfach nicht kommst." },
        { frage: "Welchen Weg finden sie zusammen?", wahl: [
          { t: "«Ich komme um sieben und backe die erste Hälfte. Um Viertel vor neun renne ich zum Zirkus.»", tun: [
            { setze: { loesung: "frueh" } },
            { w: "gs", m: 1, t: "Um sieben? Das ist ja noch vor meinem Plan! Ich liebe es!" }
          ] },
          { t: "«Ich frage Biscoff, ob er für mich einspringt.»", tun: [
            { setze: { loesung: "biscoff", helfer: "bb" } },
            { w: "gs", m: 2, t: "Biscoff? In MEINER Küche? Mit Mehl?" },
            { w: "sh", p: "spricht", t: function (m) { return m.bbfrei ? "Er hat morgen nichts vor. Ausser Socken sortieren." : "Ich habe ihn schon gefragt. Er hat morgen nichts vor."; } },
            { w: "gs", m: 0, t: "… Na gut. Aber du kommst um sieben und erklärst ihm alles. Mit Zeichnungen." }
          ] },
          { t: "«Weisst du was? Ich bleibe. Aber es war mir wichtig, dass du weisst, wie gern ich gegangen wäre.»", tun: [
            { setze: { loesung: "bleiben", gesagt: true } },
            { w: "gs", m: 1, t: "Das weiss ich jetzt. Und ich weiss, was das für ein Geschenk ist." }
          ] }
        ] },
        { szene: "backen" }
      ],

      zirkus: [
        { musik: "froh" },
        { ort: ZELT, licht: "abend" }, { leute: [{ id: "ccda", bild: "spiel/cc/churro-kusshand.webp", x: 560, h: 210 }] }, { sx: 330 },
        { w: "*", t: "Samstag, neun Uhr. Das Zelt ist voller Lichter. Hoch oben schwingen die fliegenden Zimtsterne von Trapez zu Trapez." },
        { w: "cc", m: 1, t: "Darling, schau! Sie fliegt! Ohne Netz! Na gut, mit Netz. Aber trotzdem!" },
        { w: "*", t: "Es ist wunderschön. Und trotzdem schaut Sweetheart immer wieder auf die grosse Uhr über dem Eingang. 9:10. 9:25. 9:40." },
        { w: "cc", m: 2, t: "Du schaust dauernd auf die Uhr. Ist alles okay?" },
        { w: "sh", p: "besorgt", t: "(Gold Standard steht jetzt ganz allein in der Küche. Mit hundert Portionen Teig.)" },
        { w: "*", t: "Nach der Vorstellung rennt Sweetheart los. Er rennt so schnell, dass sein Hut fast wegfliegt. Er hat gar keinen Hut. So schnell rennt er." },
        { szene: "alleine" }
      ],

      alleine: [
        { musik: "traurig" },
        { ort: KUECHE, licht: "tag" }, { leute: [{ id: "gsallein", bild: "spiel/gs/gs-ruehren.webp", x: 540, h: 200 }] }, { sx: 280 },
        { w: "*", t: "In der Café-Küche ist alles voller Mehl. Auf dem Tisch liegen Bleche. Viele Kekse sind schwarz." },
        { w: "gs", m: 3, t: "Dreissig Kekse. Davon zwölf verbrannt. Und um vier Uhr kommen die Kinder." },
        { wenn: function (m) { return m.weg === "ausrede"; }, dann: [
          { w: "gs", m: 2, t: "Sweetheart? Du bist ja … gar nicht krank. Und du hast Glitzer von den Zimtsternen im Gesicht." },
          { w: "gs", m: 3, t: "Ich habe dir heute Morgen Suppe gebracht. Es hat niemand aufgemacht." }
        ], sonst: [
          { w: "gs", m: 3, t: "Ich habe um acht gewartet. Und um halb neun. Ich dachte, dir ist etwas passiert." }
        ] },
        { frage: "Was sagt Sweetheart?", schleife: true, wahl: [
          { t: "«Ich war im Zirkus. Ich habe mein Versprechen gebrochen. Es tut mir leid. Darf ich jetzt helfen?»", raus: true, tun: [
            { setze: { gestanden: true } },
            { w: "gs", m: 0, t: "… Danke, dass du es geradeaus sagst. Ich bin enttäuscht. Und ja: Schürze an. Wir haben bis vier Uhr Zeit." }
          ] },
          { t: "«Aber der Zirkus war doch nur ein einziges Mal!»", tun: [
            { w: "gs", m: 3, t: "Und mein Vorlesemorgen auch. Die Kinder kommen auch nur heute." },
            { w: "sh", p: "denkt", t: "(Für ihn war heute genauso wichtig wie für mich der Zirkus.)" }
          ] },
          { t: "«Ich dachte, du merkst es gar nicht.»", tun: [
            { w: "gs", m: 3, t: "Ich habe drei Häkchen gemacht, Sweetheart. Ich merke jedes Häkchen." },
            { w: "sh", p: "besorgt", t: "(Für ihn war das Versprechen ein Plan. Und ich habe ein Loch in seinen Plan gemacht.)" }
          ] }
        ] },
        { szene: "backen" }
      ],

      backen: [
        { musik: "froh" },
        { ort: KUECHE, licht: "tag" }, { leute: [{ wer: "gs", x: 560, flip: true }] }, { sx: 300 },
        { w: "*", t: function (m) {
          if (zirkus(m)) return "Sweetheart bindet die Schürze um. Die Kinder kommen um vier. Es ist ein Wettrennen mit dem Ofen.";
          if (m.loesung === "frueh") return "Samstag, sieben Uhr. Draussen ist es noch fast dunkel. In der Küche riecht es schon nach Zimt.";
          if (m.loesung === "biscoff") return "Samstag, sieben Uhr. Sweetheart erklärt Biscoff die Küche. Mit Zeichnungen. Biscoff zeichnet zurück: eine Rakete.";
          return "Samstag, acht Uhr. Pünktlich. Gold Standard hat schon die Schürzen gebügelt.";
        } },
        { wenn: function (m) { return m.loesung === "biscoff"; }, dann: [{ stelle: { wer: "bb", x: 160, b: 2 } }, { setze: { helfer: "bb" } }] },
        { w: "gs", m: 1, t: "Gebacken ist schon viel. Jetzt müssen die Kekse in die richtigen Dosen. Schoko, Zimt, Herz. Die Kinder wollen wählen können." },
        { spiel: "kekse" },
        { wenn: function (m) { return m.loesung === "frueh"; }, dann: [
          { w: "gs", m: 1, t: "Viertel vor neun! Lauf, Sweetheart! Den Rest schaffe ich!" },
          { w: "*", t: "Sweetheart rennt los. Er sieht die fliegenden Zimtsterne, die zweite Hälfte. Churro hat ihm einen Platz freigehalten. Mit Mehl im Gesicht ist er der glücklichste Zuschauer im Zelt." }
        ] },
        { szene: "bibliothek" }
      ],

      bibliothek: [
        { musik: "ruhig" },
        { ort: BIBLIOTHEK, licht: "tag" },
        { leute: [{ wer: "cn", x: 200 }, { wer: "gs", x: 560, b: 1, flip: true }] }, { sx: 380 },
        { w: "*", t: "Vier Uhr. Die Bibliothek ist voller Kinder. Die Keksdosen gehen von Hand zu Hand." },
        { w: "cn", m: 0, t: "Und dann … öffnete der Detektiv … die Tür." },
        { w: "cn", m: 0, t: "… Langsam." },
        { w: "cn", m: 1, t: "… Noch langsamer." },
        { w: "*", t: "Choc Noir liest vor. Mit sehr vielen Pausen. Die Kinder halten den Atem an. Und essen dabei Zimtkekse." },
        { wenn: function (m) { return m.weg === "halten" || m.loesung === "bleiben"; }, dann: [
          { stelle: { id: "ccda", bild: "spiel/cc/churro-offen.webp", x: 700, h: 200 } },
          { w: "cc", m: 1, t: "Darling! Der Zirkus war toll. Aber weisst du was? Im Frühling spielen sie in Winterthur. Ich habe schon gefragt. Gehen wir zusammen?" },
          { w: "sh", p: "jubelt", t: "Ja! Und diesmal mache ich drei Häkchen." }
        ] },
        { wenn: function (m, g) { return !!g.peinlich; }, dann: [
          { w: "gs", m: 1, t: "Weisst du, Sweetheart: Seit dem Konzert sagt Churro, dass man sich auf dich verlassen kann. Ich glaube, sie hat recht." }
        ] },
        { wenn: function (m) { return zirkus(m); }, dann: [
          { w: "gs", m: 0, t: "Ich bin nicht mehr enttäuscht. Nur noch ein bisschen müde. Nächstes Mal sagst du es mir einfach, ja? Dann finden wir zusammen einen Weg." },
          { w: "sh", p: "entschuldigt", t: "Versprochen. Und diesmal halte ich es." },
          { wert: "verantwortung", warum: "Sweetheart hat sein Versprechen gebrochen. Dann ist er zurückgekommen, hat es zugegeben und bis vier Uhr mitgebacken." },
          { wert: "ehrlichkeit", warum: function (m) { return m.weg === "ausrede" ? "Sweetheart hatte gesagt, er sei krank. Danach hat er die Wahrheit gesagt, obwohl die Suppe noch auf dem Tisch stand." : "Sweetheart hat nicht erklärt, warum es nicht so schlimm war. Er hat einfach gesagt, was passiert ist."; } }
        ], sonst: [
          { wert: "verlaesslichkeit", warum: function (m) { return m.weg === "fragen" ? "Sweetheart hat sein Versprechen nicht einfach fallen lassen. Er ist zu Gold Standard gegangen, und sie haben zusammen einen Weg gefunden." : "Sweetheart hat sein Versprechen gehalten, obwohl etwas viel Tolleres gekommen ist."; } },
          { wenn: function (m) { return m.weg === "fragen" || m.gesagt; }, dann: [
            { wert: "selbstachtung", warum: "Sweetheart hat nicht so getan, als wäre ihm der Zirkus egal. Er hat gesagt, was er sich wünscht. Auch das zählt." }
          ] }
        ] },
        { szene: "augen" }
      ],

      augen: [
        { musik: "ruhig" },
        { augen: {
          titel: "Derselbe Samstag, drei Mal erlebt.",
          seiten: [
            ["gs", function (m) { return zirkus(m) ? 3 : 1; }, function (m) {
              if (m.weg === "ausrede") return "Das Schlimmste war nicht das Backen. Es war die Suppe, die ich umsonst gekocht habe. Ich habe mir wirklich Sorgen gemacht.";
              if (m.weg === "schwaenzen") return "Ein Versprechen ist für mich wie ein Plan. Wenn eins wackelt, wackle ich auch. Heute Morgen habe ich ziemlich gewackelt.";
              if (m.weg === "fragen") return "Zuerst war ich enttäuscht. Aber er ist zu mir gekommen, bevor es zu spät war. Darum hat es sich nicht wie ein gebrochenes Versprechen angefühlt.";
              return "Ich habe gemerkt, wie gern er in den Zirkus wollte. Und er ist trotzdem um acht da gestanden. Das vergesse ich ihm nicht.";
            }],
            ["cc", 0, "Ich wollte ihn dabeihaben, weil er sich so schön freuen kann. Ich habe gar nicht gewusst, dass er schon etwas versprochen hatte."],
            ["sh", "denkt", function (m) {
              if (zirkus(m)) return "Ich war im schönsten Zirkus der Welt und habe die ganze Zeit auf die Uhr geschaut. Ein gebrochenes Versprechen kommt mit, egal wohin.";
              if (m.weg === "fragen") return "Ich dachte, es gibt nur Ja oder Nein. Dabei gab es noch einen dritten Weg: ehrlich fragen.";
              return "Nein sagen zum Zirkus hat wehgetan. Aber es war mein Nein. Ich habe es selbst entschieden.";
            }]
          ],
          schluss: "Ein Versprechen ist wichtig. Die eigenen Wünsche sind es auch. Wer ehrlich fragt, findet oft einen Weg, der für beide passt."
        } },
        { szene: "schluss" }
      ],

      schluss: [
        { musik: "froh" },
        { tun: function (m, g) { g.versprochen = m.weg || "halten"; } },
        { tagebuch: {
          text: function (m) {
            if (m.weg === "ausrede") return "Heute habe ich Gold Standard gesagt, ich sei krank, und bin in den Zirkus gegangen. Er hat mir Suppe gebracht. Ich habe die ganze Vorstellung auf die Uhr geschaut. Danach habe ich ihm die Wahrheit gesagt, und wir haben bis vier Uhr zusammen gebacken.";
            if (m.weg === "schwaenzen") return "Heute bin ich in den Zirkus gegangen, obwohl ich Gold Standard versprochen hatte zu backen. Ich dachte, er merkt es nicht. Er hat es gemerkt. Ich bin zurückgerannt, und wir haben es zusammen noch geschafft.";
            if (m.weg === "fragen") return "Heute musste ich zwischen dem Zirkus und meinem Versprechen wählen. Ich habe Gold Standard ehrlich gefragt. Er war zuerst enttäuscht, aber dann haben wir zusammen einen Weg gefunden.";
            return "Heute habe ich Churro abgesagt, obwohl ich so gern in den Zirkus gegangen wäre. Ich habe es Gold Standard versprochen. Wir haben hundert Kekse gebacken. Und im Frühling gehen Churro und ich nach Winterthur.";
          },
          auswahl: [
            "Auf mich kann man zählen. Auch wenn etwas Tolleres kommt.",
            "Ehrlich fragen ist besser als heimlich wegbleiben.",
            "Meine eigenen Wünsche sind auch wichtig.",
            "Ein gebrochenes Versprechen kann man nicht ungeschehen machen. Aber man kann zurückkommen.",
            "Manchmal gibt es mehr als zwei Wege."
          ]
        } },
        { ende: 1 }
      ]
    }
  });
})();
