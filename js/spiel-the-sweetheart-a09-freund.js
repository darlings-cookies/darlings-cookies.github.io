/* =====================================================================
   Sweethearts Abenteuer – Kapitel 9: «Du bist doch mein Freund!»
   Loyalty · autonomy · conformity. Overnight Dough Vinci painted the
   festival wall; at six in the morning Choc Noir taped the programme over
   it, right onto the wet paint. Both want Sweetheart on their side.
   The challenge: put the morning back together from everybody's pieces
   (a timeline puzzle). The format of this file is explained at the top
   of js/spiel-the-sweetheart-abenteuer.js.

   Remembered for other adventures (g = D.merk):
     g.partei = "dv" | "cn" | "beide" | "zuhoeren" | "raus"
                (whom Sweetheart backed: Dough Vinci, Choc Noir, told both
                what he saw, let them tell each other, kept out of it)
     g.partei_repariert = true when he made up for taking a side / keeping out
   Refers to: g.nichtich (Kapitel 3), g.draussen (Kapitel 2), always with a fallback.
   ===================================================================== */
(function () {
  "use strict";
  var AB = window.SH_ABENTEUER;
  if (!AB) return;

  var WAND = "spiel/dv/ort-festmauer.webp", TERRASSE = "spiel/sh/ort-terrasse.webp", BUERO = "spiel/cn/ort-buero.webp", ATELIER = "spiel/cn/ort-atelier.webp";
  var NAMEN = { dv: "Dough Vinci", cn: "Choc Noir" };
  function seite(m) { return m.weg === "dv" ? "dv" : m.weg === "cn" ? "cn" : null; }
  function andere(m) { return m.weg === "dv" ? "cn" : "dv"; }

  function zeilen(api, txt, x, y, breite, size, farbe) {
    var c = api.ctx, worte = String(txt).split(" "), line = "", yy = y;
    c.font = "700 " + size + "px Andika, Verdana, sans-serif";
    worte.forEach(function (w) {
      var test = line ? line + " " + w : w;
      if (c.measureText(test).width > breite && line) { api.text(line, x, yy, size, farbe || api.INK, false, "left"); line = w; yy += size + 5; }
      else line = test;
    });
    if (line) api.text(line, x, yy, size, farbe || api.INK, false, "left");
  }

  /* ---------- the challenge: «Was ist wirklich passiert?» ---------- */
  var KARTEN = [
    { wer: "gs", m: 3, t: "Gestern beim Teigkneten sagt Gold Standard: «Mach doch.» Er hört gar nicht richtig hin." },
    { wer: "dv", m: 1, t: "Dough Vinci malt die ganze Nacht. Einen riesigen Sonnenuntergang über die ganze Festwand." },
    { wer: "dv", m: 0, t: "Er klebt einen kleinen Zettel an den Rand: «Frisch gemalt! Trocknet bis Mittag.»" },
    { wer: "cn", m: 3, t: "Um sechs Uhr kommt Choc Noir mit dem Programm. Es hat keinen Platz mehr an der Wand." },
    { wer: "cn", m: 2, t: "Er klebt das Programm auf die Ecke, die am wenigsten wichtig aussieht. Genau über den Zettel." },
    { wer: "cc", m: 2, t: "Die Farbe ist noch nass. Das Programm klebt fest, der Sonnenuntergang ist verschmiert." }
  ];
  var START = [3, 0, 5, 2, 4, 1];
  var KX = 120, KY = 108, KW = 560, KH = 66, KG = 9;
  function richtig(t) { return t.ord.filter(function (k, i) { return k === i; }).length; }

  var zeitstrahl = {
    pfeile: "ud",
    start: function (api) {
      var t = api.team;
      t.ord = START.slice(); t.sel = 0; t.nimm = null; t.geloest = 0; t.zuege = 0;
      api.hinweis("↑ ↓ eine Karte wählen. Leertaste: nehmen, verschieben, ablegen.");
    },
    taste: function (api, k) {
      var t = api.team;
      if (t.geloest) return;
      if (k === "up" || k === "down") {
        var d = k === "up" ? -1 : 1, ziel = Math.max(0, Math.min(5, t.sel + d));
        if (t.nimm !== null && ziel !== t.sel) { var x = t.ord[ziel]; t.ord[ziel] = t.ord[t.sel]; t.ord[t.sel] = x; t.nimm = ziel; }
        t.sel = ziel; return;
      }
      if (k === "space") {
        if (t.nimm === null) t.nimm = t.sel;
        else { t.nimm = null; t.zuege++; pruefe(api); }
      }
    },
    tippen: function (api, x, y) {
      var t = api.team;
      if (t.geloest || x < KX || x > KX + KW) return;
      var i = Math.floor((y - KY) / (KH + KG));
      if (i < 0 || i > 5) return;
      if (t.nimm === null) { t.sel = i; t.nimm = i; return; }
      var a = t.ord[i]; t.ord[i] = t.ord[t.nimm]; t.ord[t.nimm] = a;
      t.sel = i; t.nimm = null; t.zuege++; pruefe(api);
    },
    zeichne: function (api, now) {
      var c = api.ctx, t = api.team;
      api.raum(WAND, "tag");
      c.fillStyle = "rgba(58,29,18,0.5)"; c.fillRect(0, 0, api.W, api.H);
      api.box(110, 14, 580, 78, 16, "#FFF6E1", 4);
      api.text("Was ist wirklich passiert?", 400, 40, 24, api.INK, true);
      api.text("Leg die Stücke in die richtige Reihenfolge: zuerst oben, zuletzt unten.", 400, 72, 15, api.INK);
      t.ord.forEach(function (k, i) {
        var kart = KARTEN[k], y = KY + i * (KH + KG), x = KX, gross = t.nimm === i;
        if (gross) x += 14;
        var gut = t.geloest && true;
        api.box(x, y, KW, KH, 14, gut ? "#DFF0CF" : gross ? "#FFE9A8" : "#FFF6E1", t.sel === i ? 5 : 3);
        if (t.sel === i) { c.strokeStyle = gross ? "#E08A4A" : "#F2B632"; c.lineWidth = 5; api.rr(c, x - 4, y - 4, KW + 8, KH + 8, 16); c.stroke(); }
        api.text(String(i + 1), x + 24, y + KH / 2, 22, "#C5604F", true);
        api.kopf(kart.wer, kart.m, x + 78, y + KH - 3, 58);
        zeilen(api, kart.t, x + 118, y + 22, KW - 136, 15);
      });
      var r = richtig(t);
      api.box(250, 556, 300, 34, 14, t.geloest ? "#86A47C" : "#F2B632", 3);
      api.text(t.geloest ? "Genau so war es!" : r + " von 6 am richtigen Platz", 400, 574, 17, t.geloest ? "#FFF6E1" : api.INK);
    },
    auto: function (api) { api.team.ord = [0, 1, 2, 3, 4, 5]; pruefe(api); }
  };
  function pruefe(api) {
    var t = api.team;
    if (richtig(t) === 6 && !t.geloest) {
      t.geloest = performance.now();
      api.hinweis("Jetzt passt jedes Stück zum nächsten.");
      setTimeout(function () { api.fertig({ zuege: t.zuege }); }, 1500);
    } else if (t.zuege === 6) api.hinweis("Tipp: Was hat Gold Standard schon GESTERN gesagt?");
    else if (t.zuege === 10) api.hinweis("Tipp: Der Zettel kam, bevor das Programm darüber kam.");
  }

  /* ---------- the story ---------- */
  var LEUTE = [
    { wer: "cc", x: 90, b: 0 }, { wer: "dv", x: 300, b: 2 }, { wer: "cn", x: 560, b: 2, flip: true }, { wer: "gs", x: 715, b: 3, flip: true }
  ];

  AB.add({
    id: "partei", nr: 9, titel: "Du bist doch mein Freund!",
    thema: "Freundschaft · Eigene Meinung · Mut",
    frage: "Muss ein Freund immer auf meiner Seite sein?",
    bild: WAND, dauer: "etwa 12 Minuten",
    text: "Dough Vinci hat über Nacht die Festwand bemalt. Choc Noir hat am Morgen das Festprogramm darübergeklebt. Jetzt streiten beide. Und beide wollen, dass Sweetheart sagt, wer recht hat.",
    start: "anfang",
    auto: { "0": [2, 2], "1": [0, 0, 0], "2": [1, 4, 0], "3": [2, 3], "4": [0, 1, 2] },
    spiele: { zeitstrahl: zeitstrahl },
    szenen: {
      anfang: [
        { musik: "froh" },
        { ort: WAND, licht: "tag" }, { leute: LEUTE }, { sx: 180 },
        { w: "*", t: "Der Morgen vor dem Fest. Die grosse Festwand ist über Nacht bunt geworden. Und laut." },
        { w: "dv", m: 3, t: "Er hat mein Bild zugeklebt! Mitten auf den Sonnenuntergang!" },
        { w: "cn", m: 3, t: "Das ist kein Sonnenuntergang. Das ist das Festprogramm. Es hängt seit drei Jahren an dieser Wand." },
        { w: "dv", m: 3, t: "Und seit heute Nacht hängt hier Kunst!" },
        { w: "cn", m: 3, t: "Kunst, die nicht trocken war. Jetzt klebt das Programm fest. Und meine Handschuhe sind orange." },
        { w: "dv", m: 1, t: "Sweetheart! Zum Glück. Du bist doch mein Freund. Sag ihm, dass ich recht habe!" },
        { w: "cn", m: 0, t: "Sweetheart ist auch MEIN Freund. Sag ihm, wie man «Ordnung» schreibt." },
        { w: "sh", p: "verwirrt", t: "Ähm. Guten Morgen?" },
        { wenn: function (m, g) { return g.nichtich && g.nichtich !== "nie"; }, dann: [
          { w: "dv", m: 1, t: "Du hast mir im Atelier auch die Wahrheit gesagt, als es schwer war. Also: Sag die Wahrheit. Die Wahrheit ist, dass ich recht habe." }
        ] },
        { frage: "Was sagt Sweetheart zuerst?", wahl: [
          { t: "«Dough Vinci hat recht. Das Bild ist wunderschön!»", tun: [
            { setze: { erste: "dv" } },
            { w: "dv", m: 1, t: "Siehst du? SIEHST du?" },
            { w: "cn", m: 3, t: "Aha. Schön ist also wichtiger als lesbar. Notiert." },
            { w: "sh", p: "denkt", t: "Hm. Eigentlich weiss ich gar nicht genau, was passiert ist." }
          ] },
          { t: "«Choc Noir hat recht. Das Programm muss man lesen können.»", tun: [
            { setze: { erste: "cn" } },
            { w: "cn", m: 1, t: "Danke. Endlich jemand mit Verstand." },
            { w: "dv", m: 3, t: "Verrat! Ein Herz aus Teig und dann so etwas!" },
            { w: "sh", p: "denkt", t: "Hm. Eigentlich weiss ich gar nicht genau, was passiert ist." }
          ] },
          { t: "«Moment. Ich will zuerst verstehen, was passiert ist.»", tun: [
            { setze: { erste: "verstehen" } },
            { w: "dv", m: 0, t: "Na gut. Aber schnell. Die Farbe wird trocken, solange wir reden." },
            { w: "cn", m: 0, t: "Ermitteln. Das gefällt mir. Aber ich bin der Detektiv hier." }
          ] }
        ] },
        { w: "*", t: "Die beiden drehen sich voneinander weg und verschränken die Arme. Gleichzeitig. Sie merken es nicht einmal." },
        { erkunden: {
          ziel: "Finde heraus, was heute Nacht passiert ist. Sprich mit allen und schau dir die Wand an.",
          punkte: [
            { id: "wand", x: 440, markY: 300, name: "die verschmierte Ecke ansehen", t: [
              { w: "*", t: "Unter dem Programm läuft orange Farbe heraus. Ganz am Rand schaut ein kleiner Zettel hervor: «Frisch gem…»" },
              { w: "sh", p: "denkt", t: "Ein Zettel von Dough Vinci. Er klebt UNTER dem Programm. Choc Noir konnte ihn gar nicht sehen." },
              { setze: { zettel: true } }
            ] },
            { id: "dv", x: 300, name: "mit Dough Vinci reden", t: [
              { w: "dv", m: 0, t: "Ich habe gestern Gold Standard gefragt, ob ich die Festwand bemalen darf. Er hat gesagt: «Mach doch.»" },
              { w: "dv", m: 1, t: "Also habe ich die ganze Nacht gemalt. Für alle! Und dann kommt Herr Ordnung mit seinem Klebeband." },
              { w: "sh", p: "hoert-zu", t: "Hast du Choc Noir gesagt, dass du die Wand bemalst?" },
              { w: "dv", m: 2, t: "… Er schläft nachts. Glaube ich. Niemand weiss, wo Choc Noir nachts ist." },
              { setze: { dv: true } }
            ] },
            { id: "cn", x: 560, name: "mit Choc Noir reden", t: [
              { w: "cn", m: 0, t: "Um sechs Uhr komme ich. Wie jedes Jahr am Fest-Morgen. Das Programm muss an diese Wand, sonst findet niemand die Bühne." },
              { w: "cn", m: 3, t: "Die ganze Wand voller Farbe. Kein Platz. Also habe ich die Ecke genommen, die am wenigsten wichtig aussieht." },
              { w: "sh", p: "hoert-zu", t: "War die Farbe da noch nass?" },
              { w: "cn", m: 2, t: "Ich habe nicht nachgeschaut. Ich war … ärgerlich. Mich hat keiner gefragt." },
              { setze: { cn: true } }
            ] },
            { id: "gs", x: 715, name: "mit Gold Standard reden", t: [
              { w: "gs", m: 2, t: "Ich soll «Mach doch» gesagt haben? Ich war gerade beim Teigkneten!" },
              { w: "gs", m: 3, t: "Ich dachte, er meint die kleine Wand hinter dem Café. Nicht DIE Festwand." },
              { w: "gs", m: 0, t: "Und das Programm muss bis Mittag hängen. Die Leute fragen schon, wo die Bühne ist." },
              { setze: { gs: true } }
            ] },
            { id: "cc", x: 90, name: "mit Charming Churro reden", t: [
              { w: "cc", m: 1, t: "Ich habe alles gesehen, Darling. Beide waren ein bisschen laut und ein bisschen unfreundlich." },
              { w: "cc", m: 1, t: "Und Choc Noir hat sich aus Versehen in den grossen Pinsel gesetzt. Das war ehrlich gesagt der beste Teil." }
            ] }
          ],
          fertig: function (m) { return m._v_dv && m._v_cn && (m._v_wand || m._v_gs) ? [{ szene: "ordnen" }] : null; }
        } }
      ],

      ordnen: [
        { musik: "froh" },
        { ort: WAND, licht: "tag" }, { leute: LEUTE }, { sx: 440 },
        { w: "sh", p: "denkt", t: "Jeder hat mir ein Stück erzählt. Keiner das Ganze. Ich lege die Stücke in die richtige Reihenfolge." },
        { spiel: "zeitstrahl" },
        { w: "sh", p: "denkt", t: "Jetzt sehe ich es. Beide hatten einen Grund. Und beide haben etwas nicht gefragt." },
        { szene: "entscheiden" }
      ],

      entscheiden: [
        { musik: "spannend" },
        { ort: WAND, licht: "tag" }, { leute: LEUTE }, { sx: 430 },
        { w: "dv", m: 0, t: "Also, Sweetheart? Du hast alle gefragt. Jetzt sag ihm, dass ich recht habe." },
        { w: "cn", m: 0, t: "Oder sag ihm, dass ER aufräumen muss. Das geht auch." },
        { inneres: {
          frage: "Beide schauen Sweetheart an.",
          gedanken: [
            { name: "Freund Dough Vinci", farbe: "#8FA24B", t: "Dough Vinci hat die ganze Nacht gemalt. Für uns alle. Ich will nicht, dass er traurig ist." },
            { name: "Freund Choc Noir", farbe: "#5A3A2E", t: "Choc Noir war um sechs Uhr da. Wie jedes Jahr. Keiner sagt ihm je Danke dafür." },
            { name: "Angst", farbe: "#749CBE", t: "Wenn ich mich nicht für einen entscheide, sind vielleicht beide sauer auf mich." },
            { name: "Gerechtigkeit", farbe: "#DBA946", t: function (m) { return m.erste === "verstehen" ? "Keiner hat ganz recht. Keiner hat ganz unrecht." : "Vorhin habe ich schnell einem recht gegeben. Jetzt weiss ich mehr. Keiner hat ganz recht."; } },
            { name: "Ein Wunsch", farbe: "#D97B8A", t: "Ich will einfach, dass wir heute Abend alle zusammen feiern." }
          ],
          schluss: "Ein Freund sein heisst nicht, immer gleicher Meinung zu sein. Sweetheart darf beide gern haben und trotzdem sagen, was er sieht."
        } },
        { frage: "Was sagt Sweetheart?", wahl: [
          { t: "«Dough Vinci hat recht. Choc Noir, du hättest nachschauen müssen.»", tun: [
            { setze: { weg: "dv" } }, { merke: { partei: "dv" } },
            { w: "dv", m: 1, t: "Ha! Kunst gewinnt! Komm, Partner, wir trinken einen Kakao." },
            { w: "cn", m: 3, t: "Aha. So ist das also." },
            { weg: "cn" },
            { w: "*", t: "Choc Noir geht. Ohne Witz. Das ist bei ihm ein schlechtes Zeichen." },
            { szene: "folgen" }
          ] },
          { t: "«Choc Noir hat recht. Dough Vinci, du hättest fragen müssen.»", tun: [
            { setze: { weg: "cn" } }, { merke: { partei: "cn" } },
            { w: "cn", m: 1, t: "Danke. Gerechtigkeit ist wiederhergestellt." },
            { w: "dv", m: 3, t: "Gerechtigkeit? Mein Sonnenuntergang ist zerstört, und alle stehen auf der Seite des Klebebands!" },
            { weg: "dv" }, { stelle: { id: "dvweg", bild: "spiel/cn/dough-vinci-empoert.webp", x: 160, h: 200 } },
            { w: "*", t: "Dough Vinci stapft davon. Mit einem Pinsel, aus dem es noch tropft." },
            { weg: "dvweg" },
            { szene: "folgen" }
          ] },
          { t: "«Ich sage euch, was ich gesehen habe: Ihr habt beide einen Grund. Und beide habt ihr etwas nicht gefragt.»", tun: [
            { setze: { weg: "beide" } }, { merke: { partei: "beide" } },
            { w: "dv", m: 3, t: "Was? Ich dachte, du bist MEIN Freund!" },
            { w: "cn", m: 2, t: "Das ist … unangenehm genau." },
            { w: "sh", p: "mutig", t: "Ich bin euer Freund. Von euch beiden. Gerade deshalb sage ich es euch." },
            { w: "*", t: "Eine Weile sagt keiner etwas. Eine Taube landet auf dem Programm und rutscht ab." },
            { w: "cn", m: 0, t: "… Ich hätte nachschauen können, ob die Farbe trocken ist." },
            { w: "dv", m: 0, t: "Und ich hätte einen Zettel schreiben können. Einen, den man sieht. Einen RIESIGEN." },
            { szene: "loesung" }
          ] },
          { t: "«Erzählt es einander. Nicht mir. Ich höre zu.»", tun: [
            { setze: { weg: "zuhoeren" } }, { merke: { partei: "zuhoeren" } },
            { w: "dv", m: 2, t: "Einander? Aber er hört doch nie zu." },
            { w: "cn", m: 0, t: "Ich höre immer zu. Das ist mein Beruf." },
            { w: "sh", p: "hoert-zu", t: "Dann fang an, Dough Vinci. Und Choc Noir hört zu. Danach umgekehrt." },
            { w: "dv", m: 0, t: "Ich habe die ganze Nacht gemalt. Ich wollte, dass das Fest schön aussieht. Für alle. Auch für dich." },
            { w: "cn", m: 2, t: "… Für mich auch?" },
            { w: "cn", m: 0, t: "Ich war um sechs Uhr da. Ich wollte nur, dass die Leute die Bühne finden. Ich habe nicht gesehen, dass die Farbe nass war." },
            { w: "dv", m: 2, t: "Du hast es nicht gesehen? Ich dachte, du hast es mit Absicht gemacht." },
            { w: "cn", m: 0, t: "Ich mache vieles mit Absicht. Das nicht." },
            { szene: "loesung" }
          ] },
          { t: "«Macht das unter euch aus. Ich halte mich raus.»", tun: [
            { setze: { weg: "raus" } }, { merke: { partei: "raus" } },
            { w: "dv", m: 3, t: "Toll. Danke für nichts." },
            { w: "cn", m: 3, t: "Ein neutraler Zeuge. Wie ein Laternenpfahl." },
            { w: "*", t: "Sweetheart geht. Hinter ihm wird es lauter. Dann reisst etwas." },
            { szene: "folgen" }
          ] }
        ] }
      ],

      folgen: [
        { musik: "spannend" },
        { ort: TERRASSE, licht: "tag" }, { leute: [{ wer: "cc", x: 560, b: 0, flip: true }] }, { sx: 300 },
        { w: "*", t: "Mittag. Sweetheart sitzt auf der Café-Terrasse. Sein Kakao wird kalt." },
        { wenn: function (m) { return m.weg === "dv"; }, dann: [
          { stelle: { wer: "dv", x: 420, b: 1, flip: true } },
          { w: "dv", m: 1, t: "Danke, Partner. Du bist der Einzige, der Kunst versteht." },
          { w: "cc", m: 3, t: "Choc Noir sitzt allein in seinem Büro. Er schreibt das Programm von Hand ab. Hundert Mal. Für jede Laterne eins." }
        ] },
        { wenn: function (m) { return m.weg === "cn"; }, dann: [
          { stelle: { wer: "cn", x: 420, b: 3, flip: true } },
          { w: "cn", m: 1, t: "Das Programm hängt jetzt. Ordnung ist das halbe Fest." },
          { w: "cc", m: 3, t: "Und Dough Vinci sitzt in seinem Atelier und streicht seinen Sonnenuntergang grau an. Er sagt, das passe jetzt besser zu seiner Stimmung." }
        ] },
        { wenn: function (m) { return m.weg === "raus"; }, dann: [
          { w: "cc", m: 3, t: "Hast du es gehört? Beim Streiten ist das Programm zerrissen. Und der Sonnenuntergang auch. Jetzt redet keiner mehr mit dem anderen." },
          { w: "cc", m: 0, t: "Sie haben beide gesagt, du hättest helfen können." }
        ] },
        { w: "sh", p: "besorgt", t: "Eigentlich wollte ich doch, dass wir heute Abend alle zusammen feiern." },
        { augen: {
          titel: "Der gleiche Streit, mit anderen Augen.",
          seiten: [
            ["dv", 3, "Ich wollte, dass Sweetheart zu mir hält. Wenn ein Freund nicht zu mir hält, wer dann?"],
            ["cn", 3, function (m) { return m.weg === "dv" ? "Er hat einfach dem recht gegeben, der lauter war. Dabei war ich um sechs Uhr da. Wie immer. Keiner sieht das." : "Ich wollte, dass Sweetheart zu mir hält. Ich glaube, ich wollte vor allem, dass jemand sieht, was ich jeden Morgen mache."; }],
            ["gs", 3, "Ich habe «Mach doch» gesagt, ohne zuzuhören. Ein bisschen ist das auch mein Streit."],
            ["sh", "besorgt", function (m) { return m.weg === "raus" ? "Ich wollte keinem wehtun. Darum habe ich nichts gesagt. Aber nichts sagen hat auch wehgetan." : "Ich habe dem einen recht gegeben, damit es schnell vorbei ist. Aber jetzt ist der andere allein."; }]
          ],
          schluss: "Recht geben ist leicht, wenn man jemanden gern hat. Aber ein Freund darf auch sagen: «Ich sehe es anders.»"
        } },
        { setze: { augen: true } },
        { frage: "Was macht Sweetheart jetzt?", wahl: [
          { wenn: function (m) { return !!seite(m); }, t: function (m) { return "Zu " + NAMEN[andere(m)] + " gehen und ehrlich sagen, dass er es sich zu einfach gemacht hat."; }, tun: [
            { setze: { repariert: true } }, { merke: { partei_repariert: true } },
            { szene: "besuch" }
          ] },
          { wenn: function (m) { return m.weg === "raus"; }, t: "Zurück zur Wand gehen und sagen, was er gesehen hat.", tun: [
            { setze: { repariert: true } }, { merke: { partei_repariert: true } },
            { ort: WAND, licht: "tag" }, { leute: [{ wer: "dv", x: 260, b: 2 }, { wer: "cn", x: 600, b: 0, flip: true }] }, { sx: 430 },
            { w: "sh", p: "entschuldigt", t: "Ich hätte vorhin nicht einfach gehen sollen. Darf ich euch sagen, was ich gesehen habe?" },
            { w: "cn", m: 0, t: "Ein Zeuge, der zurückkommt. Selten. Sprich." },
            { w: "sh", p: "spricht", t: "Ihr hattet beide einen Grund. Dough Vinci wollte das Fest schön machen. Choc Noir wollte, dass alle die Bühne finden. Und beide habt ihr etwas nicht gefragt." },
            { w: "dv", m: 0, t: "… Das klingt ärgerlich vernünftig." },
            { szene: "loesung" }
          ] },
          { wenn: function (m) { return !!seite(m); }, t: "Beide zusammen an die Festwand holen.", tun: [
            { setze: { repariert: true } }, { merke: { partei_repariert: true } },
            { w: "sh", p: "mutig", t: "Charming Churro, hilfst du mir? Wir holen die beiden zurück an die Wand." },
            { w: "cc", m: 1, t: "Mit Vergnügen, Darling. Ich hole den Detektiv, du den Künstler." },
            { ort: WAND, licht: "tag" }, { leute: [{ wer: "dv", x: 260, b: 0 }, { wer: "cn", x: 600, b: 0, flip: true }, { wer: "cc", x: 700, b: 1, flip: true }] }, { sx: 430 },
            { w: "sh", p: "entschuldigt", t: function (m) { return "Ich habe vorhin " + NAMEN[seite(m)] + " recht gegeben, weil es schnell gehen sollte. Das war nicht fair. Ihr hattet beide einen Grund."; } },
            { szene: "loesung" }
          ] },
          { t: "Nichts mehr machen. Es ist ja nicht sein Streit.", tun: [
            { szene: "still" }
          ] }
        ] }
      ],

      besuch: [
        { musik: "ruhig" },
        { wenn: function (m) { return andere(m) === "cn"; }, dann: [
          { ort: BUERO, licht: "tag" }, { leute: [{ wer: "cn", x: 520, b: 0, flip: true }] }, { sx: 260 },
          { w: "*", t: "Choc Noir sitzt im Büro. Vor ihm liegen zweiundvierzig handgeschriebene Programme." },
          { w: "sh", p: "entschuldigt", t: "Choc Noir, ich habe vorhin einfach Dough Vinci recht gegeben. Ich wollte, dass es schnell vorbei ist. Dabei hattest du auch einen Grund." },
          { w: "cn", m: 0, t: "… Du hast es dir einfach gemacht." },
          { w: "sh", p: "hoert-zu", t: "Ja. Es tut mir leid." },
          { w: "cn", m: 2, t: "Das tut mir … gut zu hören. Ein bisschen. Ich bin noch nicht fertig mit Ärgerlichsein. Aber ich komme mit." }
        ], sonst: [
          { ort: ATELIER, licht: "tag" }, { leute: [{ wer: "dv", x: 520, b: 0, flip: true }] }, { sx: 260 },
          { w: "*", t: "Dough Vinci steht vor einer Leinwand. Sie ist ganz grau. Er nennt sie «Verrat in Grau»." },
          { w: "sh", p: "entschuldigt", t: "Dough Vinci, ich habe vorhin einfach Choc Noir recht gegeben. Ich wollte, dass es schnell vorbei ist. Dabei hattest du auch einen Grund." },
          { w: "dv", m: 3, t: "Du hast mich vor allen blamiert." },
          { w: "sh", p: "hoert-zu", t: "Das wollte ich nicht. Es tut mir leid." },
          { w: "dv", m: 0, t: "… Na gut. Aber nur, weil Grau mir sowieso nicht steht. Ich komme mit." }
        ] },
        { szene: "loesung" }
      ],

      loesung: [
        { musik: "froh" },
        { ort: WAND, licht: "tag" }, { leute: [{ wer: "dv", x: 270, b: 1 }, { wer: "cn", x: 590, b: 3, flip: true }, { wer: "gs", x: 715, b: 0, flip: true }] }, { sx: 430 },
        { wenn: function (m) { return !m.augen; }, dann: [
          { augen: {
            titel: "Der gleiche Morgen, mit anderen Augen.",
            seiten: [
              ["dv", 0, "Ich wollte, dass Sweetheart zu mir hält. Aber ehrlich: Hätte er nur mir recht gegeben, hätte ich nie gemerkt, dass Choc Noir es gar nicht böse gemeint hat."],
              ["cn", 0, "Ich wollte gewinnen. Gegen Farbe. Das ist, wenn man es laut sagt, ein bisschen seltsam."],
              ["gs", 3, "Ich habe «Mach doch» gesagt, ohne zuzuhören. Ein bisschen ist das auch mein Streit."],
              ["sh", "besorgt", "Beide waren meine Freunde. Es war schwer, keinem einfach recht zu geben. Mein Herz hat ganz schön geklopft."]
            ],
            schluss: "Ein Freund darf auch sagen: «Ich sehe es anders.» Das ist manchmal das Freundlichste, was man tun kann."
          } }
        ] },
        { w: "gs", m: 3, t: "Ich muss auch etwas sagen. Ich habe «Mach doch» gesagt, ohne zuzuhören. Entschuldigung, euch beiden." },
        { w: "sh", p: "denkt", t: "Und wenn das Programm einfach … Teil des Bildes wird?" },
        { w: "dv", m: 2, t: "Ein Programm IM Kunstwerk? Ein Rahmen aus Gold um die Uhrzeiten?" },
        { w: "cn", m: 2, t: "Und unten eine kleine Lupe. Damit man die Schrift besser findet." },
        { w: "dv", m: 1, t: "Das ist … Kunst. Mit Ordnung. Ich hasse, wie gut das ist." },
        { w: "*", t: "Am Nachmittag malt Dough Vinci einen goldenen Rahmen um das Programm. Choc Noir malt eine Lupe. Sie ist ein bisschen schief. Dough Vinci sagt nichts. Das ist bei ihm ein sehr gutes Zeichen." },
        { w: "cn", m: 1, t: "Warum streiten Farben nie lange? … Weil sie sich am Ende doch mischen." },
        { w: "dv", m: 1, t: "Das war furchtbar. Erzähl ihn nochmal." },
        { wenn: function (m) { return m.weg === "beide"; }, dann: [
          { wert: "integritaet", warum: "Beide wollten, dass er nur ihnen recht gibt. Er hat trotzdem gesagt, was er gesehen hat." },
          { wert: "mut", warum: "Er hat riskiert, dass beide Freunde gleichzeitig sauer auf ihn sind." }
        ] },
        { wenn: function (m) { return m.weg === "zuhoeren"; }, dann: [
          { wert: "respekt", warum: "Er hat nicht für die beiden entschieden. Er hat dafür gesorgt, dass sie einander zuhören." }
        ] },
        { wenn: function (m) { return m.repariert; }, dann: [
          { wert: "verantwortung", warum: "Er hat sich zuerst auf eine Seite gestellt oder ist weggegangen. Dann ist er zurückgekommen und hat es wieder ins Lot gebracht." }
        ] },
        { wert: "verstaendnis", warum: "Er hat die gleiche Nacht von zwei Seiten gesehen. Und gemerkt, dass beide einen Grund hatten." },
        { szene: "abend" }
      ],

      abend: [
        { musik: "nacht" },
        { ort: WAND, licht: "nacht" }, { leute: [{ wer: "dv", x: 280, b: 2 }, { wer: "cn", x: 400, b: 1, flip: true }, { wer: "cc", x: 560, b: 1 }, { wer: "gs", x: 690, b: 2, flip: true }] }, { sx: 150 },
        { w: "*", t: "Am Abend leuchten die Laternen. Oben auf der Festwand glüht der Sonnenuntergang. In der Mitte hängt das Programm, in einem goldenen Rahmen. Alle finden die Bühne." },
        { szene: "schluss" }
      ],

      still: [
        { musik: "traurig" },
        { ort: WAND, licht: "nacht" }, { leute: [{ wer: "cc", x: 560, b: 0, flip: true }] }, { sx: 300 },
        { w: "*", t: "Am Abend steht Sweetheart vor der Festwand. In der Mitte ist ein grosses, graues Loch. Dough Vinci feiert im Atelier. Choc Noir im Büro. Jeder für sich." },
        { w: "cc", m: 3, t: "Schade, oder? Ein Fest mit zwei Lücken." },
        { w: "sh", p: "besorgt", t: "Vielleicht frage ich morgen, ob ich noch etwas tun kann." },
        { szene: "schluss" }
      ],

      schluss: [
        { musik: "froh" },
        { tagebuch: {
          text: function (m) {
            var a = "Heute haben Dough Vinci und Choc Noir an der Festwand gestritten. Beide wollten, dass ich ihnen recht gebe. ";
            if (m.weg === "beide") return a + "Ich habe ihnen gesagt, was ich gesehen habe: Beide hatten einen Grund. Zuerst waren beide sauer auf mich. Mein Herz hat geklopft. Aber dann hat Choc Noir einen furchtbaren Witz erzählt, und Dough Vinci hat gelacht.";
            if (m.weg === "zuhoeren") return a + "Ich habe sie einander erzählen lassen, statt zu entscheiden. Ich musste fast nichts sagen. Sie haben es selbst gemerkt.";
            if (m.repariert) return a + (m.weg === "raus" ? "Zuerst bin ich einfach gegangen. " : "Zuerst habe ich schnell " + NAMEN[seite(m)] + " recht gegeben. ") + "Danach war einer allein, und das hat sich falsch angefühlt. Ich bin zurückgegangen. Jetzt hängt das Programm in einem goldenen Rahmen.";
            return a + "Ich habe es gelassen. Heute Abend hatte die Festwand ein graues Loch. Vielleicht kann ich morgen noch etwas tun.";
          },
          auswahl: [
            "Ein Freund darf auch anderer Meinung sein.",
            "Zuerst verstehen, dann urteilen.",
            "Man kann zwei Freunde gleichzeitig gern haben.",
            "Nichts sagen ist manchmal auch eine Seite.",
            "Recht haben ist nicht so wichtig wie zusammen feiern."
          ]
        } },
        { ende: 1 }
      ]
    }
  });
})();
