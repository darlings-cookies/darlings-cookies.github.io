/* =====================================================================
   Sweethearts Abenteuer – Kapitel 7: «Warum immer er?»
   Jealousy · comparison · two feelings at once. Sweetheart builds a
   lantern for the town's lantern contest. Gold Standard wins. Again.
   Sweetheart is disappointed and jealous and still Gold Standard's friend,
   all at the same time. Later he finds out what he is proud of in his own
   work, without a prize. The format of this file is explained at the top
   of js/spiel-the-sweetheart-abenteuer.js.

   Challenge «laterne»: Sweetheart's lantern has four little windows. Put
   the right piece into each window, so that its light paints one whole
   heart on the wall.

   Remembered for other adventures (g = D.merk):
     g.neid = "gratuliert" | "zeit" | "ehrlich" | "sauer"
              (congratulated although it hurt | took a moment alone first |
               said honestly that he was disappointed | said something mean)
     g.neid_repariert = true   after «sauer»: Sweetheart apologised
   Refers to (always with a fallback): g.draussen (Kapitel 2), g.gerecht (Kapitel 4).
   ===================================================================== */
(function () {
  "use strict";
  var AB = window.SH_ABENTEUER;
  if (!AB) return;

  var ZIMMER = "spiel/sh/ort-zimmer.webp", PLATZ = "spiel/cn/ort-festplatz.webp", NACHT = "spiel/cn/ort-festplatz-nacht.webp", PROMENADE = "spiel/sh/ort-promenade.webp";

  /* ---------- drawing helpers: hearts, stars, moons, lanterns ---------- */
  function herzPfad(c, x, y, s) {                     // a heart centred on x, y, about 2s wide
    c.beginPath();
    c.moveTo(x, y + s * 0.95);
    c.bezierCurveTo(x - s * 1.25, y + s * 0.1, x - s * 1.1, y - s * 0.95, x, y - s * 0.4);
    c.bezierCurveTo(x + s * 1.1, y - s * 0.95, x + s * 1.25, y + s * 0.1, x, y + s * 0.95);
    c.closePath();
  }
  function stern(c, x, y, r) {
    c.beginPath();
    for (var i = 0; i < 10; i++) { var a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r; c.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
    c.closePath();
  }
  function mond(c, x, y, r) {
    c.beginPath(); c.arc(x, y, r, Math.PI * 0.35, Math.PI * 1.65, false);
    c.arc(x + r * 0.45, y - r * 0.1, r * 0.8, Math.PI * 1.5, Math.PI * 0.55, true); c.closePath();
  }
  /* piece k (0–3: the four quarters of the heart, 4 star, 5 moon) drawn into quarter q of the box x, y, w, h */
  function teil(c, k, q, x, y, w, h, farbe) {
    var qx = x + (q % 2) * w / 2, qy = y + Math.floor(q / 2) * h / 2;
    c.save(); c.fillStyle = farbe;
    if (k < 4) {
      var kx = (k % 2) * w / 2, ky = Math.floor(k / 2) * h / 2;
      c.beginPath(); c.rect(qx, qy, w / 2, h / 2); c.clip();
      c.translate(qx - x - kx, qy - y - ky);              // move quarter k of the heart into quarter q
      herzPfad(c, x + w / 2, y + h / 2, Math.min(w, h) * 0.42); c.fill();
    } else if (k === 4) { stern(c, qx + w / 4, qy + h / 4, Math.min(w, h) * 0.17); c.fill(); }
    else { mond(c, qx + w / 4, qy + h / 4, Math.min(w, h) * 0.16); c.fill(); }
    c.restore();
  }
  function laterne(api, x, y, s, stuecke, an, sel, now) {   // Sweetheart's lantern, bottom centre at x, y
    var c = api.ctx, w = 120 * s, h = 150 * s, lx = x - w / 2, ly = y - h;
    c.strokeStyle = api.INK; c.lineWidth = 3 * s;
    c.beginPath(); c.moveTo(x, ly - 34 * s); c.lineTo(x, ly - 6 * s); c.stroke();               // the stick
    c.beginPath(); c.arc(x, ly - 40 * s, 8 * s, 0, Math.PI * 2); c.stroke();
    api.box(lx - 8 * s, ly - 10 * s, w + 16 * s, 16 * s, 6 * s, "#B9705A", 3 * s);
    api.box(lx, ly, w, h, 10 * s, an ? "#FFE2A6" : "#E7C48F", 4 * s);
    for (var q = 0; q < 4; q++) {
      var fx = lx + 10 * s + (q % 2) * (w - 20 * s) / 2, fy = ly + 10 * s + Math.floor(q / 2) * (h - 20 * s) / 2, fw = (w - 30 * s) / 2, fh = (h - 30 * s) / 2;
      api.box(fx, fy, fw, fh, 6 * s, an ? "#FFF4C8" : "#F3E3C0", 3 * s);
      if (stuecke) teil(c, stuecke[q], (stuecke[q] < 4 ? stuecke[q] : 0), fx - (stuecke[q] < 4 ? (stuecke[q] % 2) * fw : 0), fy - (stuecke[q] < 4 ? Math.floor(stuecke[q] / 2) * fh : 0), fw * 2, fh * 2, "#E5483B");
      if (sel === q) { c.strokeStyle = "#F2B632"; c.lineWidth = 6 * s; api.rr(c, fx - 4 * s, fy - 4 * s, fw + 8 * s, fh + 8 * s, 8 * s); c.stroke(); c.lineWidth = 3 * s; c.strokeStyle = api.INK; }
    }
    api.box(lx - 8 * s, y - 6 * s, w + 16 * s, 14 * s, 6 * s, "#B9705A", 3 * s);
    if (an) { var g = c.createRadialGradient(x, y - h / 2, 10, x, y - h / 2, 160 * s); g.addColorStop(0, "rgba(255,220,140,0.35)"); g.addColorStop(1, "rgba(255,220,140,0)"); c.fillStyle = g; c.fillRect(x - 170 * s, y - h / 2 - 170 * s, 340 * s, 340 * s); }
  }
  function goldLaterne(api, x, y, now) {                   // Gold Standard's winning lantern, with rays
    var c = api.ctx;
    c.save(); c.strokeStyle = "rgba(242,182,50,0.8)"; c.lineWidth = 4;
    for (var i = 0; i < 10; i++) { var a = i * Math.PI / 5 + now / 2000; c.beginPath(); c.moveTo(x + Math.cos(a) * 46, y - 60 + Math.sin(a) * 46); c.lineTo(x + Math.cos(a) * 66, y - 60 + Math.sin(a) * 66); c.stroke(); }
    c.restore();
    api.box(x - 30, y - 100, 60, 82, 10, "#F2B632", 3);
    for (var r = 0; r < 3; r++) for (var k = 0; k < 2; k++) api.box(x - 22 + k * 24, y - 92 + r * 25, 20, 20, 4, "#FFF0B8", 2);
    api.box(x - 36, y - 22, 72, 12, 5, "#B08A3A", 3);
  }

  /* ---------- the challenge: the four windows ---------- */
  var RICHTIG = [0, 1, 2, 3], START = [4, 3, 5, 0], NAMEN = ["Herz oben links", "Herz oben rechts", "Herz unten links", "Herz unten rechts", "Stern", "Mond"];
  var WX = 470, WY = 130, WW = 290, WH = 270;
  function geloest(t) { return t.s.every(function (k, q) { return k === RICHTIG[q]; }); }
  var laternenSpiel = {
    pfeile: "alle",
    start: function (api) {
      var t = api.team; t.s = START.slice(); t.sel = 0; t.ok = false; t.dreh = 0;
      api.hinweis("Pfeile: ein Fenster wählen. Leertaste: das nächste Teil einsetzen.");
    },
    taste: function (api, k) {
      var t = api.team; if (t.ok) return;
      if (k === "space") { t.s[t.sel] = (t.s[t.sel] + 1) % 6; t.dreh++; pruefe(api); return; }
      var col = t.sel % 2, row = Math.floor(t.sel / 2);
      if (k === "left") col = 0; else if (k === "right") col = 1; else if (k === "up") row = 0; else if (k === "down") row = 1;
      t.sel = row * 2 + col;
    },
    tippen: function (api, x, y) {
      var t = api.team; if (t.ok) return;
      var lx = 230 - 90, ly = 520 - 225;                      // the lantern drawn at 230, 520 with s = 1.5
      if (x > lx && x < lx + 180 && y > ly && y < ly + 225) { t.sel = (y > ly + 112 ? 2 : 0) + (x > lx + 90 ? 1 : 0); laternenSpiel.taste(api, "space"); }
    },
    zeichne: function (api, now) {
      var c = api.ctx, t = api.team;
      api.raum(ZIMMER, "abend");
      c.fillStyle = "rgba(30,15,25,0.55)"; c.fillRect(0, 0, api.W, api.H);
      api.box(120, 62, 560, 50, 16, "#FFF6E1", 4);
      api.text(t.ok ? "Ein ganzes Herz!" : "Sweethearts Laterne: Ein Herz an der Wand", 400, 87, 20, api.INK, true);
      /* the wall with the light picture */
      c.save(); c.globalAlpha = 0.9; api.box(WX, WY, WW, WH, 14, "rgba(255,236,190,0.22)", 2); c.restore();
      var glanz = 0.55 + Math.sin(now / 300) * (t.ok ? 0.15 : 0.05);
      t.s.forEach(function (k, q) { teil(c, k, q, WX + 25, WY + 20, WW - 50, WH - 40, "rgba(229,72,59," + glanz.toFixed(2) + ")"); });
      c.save(); c.strokeStyle = t.ok ? "rgba(255,240,200,0.9)" : "rgba(255,246,225,0.75)"; c.lineWidth = t.ok ? 4 : 3;
      if (!t.ok && c.setLineDash) c.setLineDash([10, 8]);
      herzPfad(c, WX + WW / 2, WY + WH / 2, Math.min(WW - 50, WH - 40) * 0.42); c.stroke(); c.restore();      // the outline Sweetheart wants to fill
      laterne(api, 230, 520, 1.5, t.s, true, t.ok ? -1 : t.sel, now);
      api.box(120, 540, 560, 44, 14, "#FFF6E1", 3);
      api.text(t.ok ? "Genau so hat Sweetheart es sich vorgestellt." : "Gewähltes Fenster: " + NAMEN[t.s[t.sel]], 400, 562, 17, api.INK);
    },
    auto: function (api) { var t = api.team; t.s = RICHTIG.slice(); pruefe(api); }
  };
  function pruefe(api) {
    var t = api.team;
    if (!geloest(t) || t.ok) return;
    t.ok = true; api.hinweis("Ein ganzes Herz an der Wand!");
    setTimeout(function () { api.fertig({ drehungen: t.dreh }); }, 1500);
  }

  /* ---------- the story ---------- */
  var LATERNE_SH = { id: "lsh", x: 0, male: function (api, now) { laterne(api, 150, 470, 0.6, RICHTIG, false, -1, now); } };
  var GOLD = { id: "gold", x: 0, male: function (api, now) { goldLaterne(api, 520, 470, now); } };
  var HERZ_NACHT = { id: "herznacht", x: 0, male: function (api, now) {
    var c = api.ctx, puls = 1 + Math.sin(now / 500) * 0.03;
    c.save(); c.globalAlpha = 0.55; c.fillStyle = "#E5483B"; herzPfad(c, 420, 250, 95 * puls); c.fill(); c.restore();
    c.save(); c.globalAlpha = 0.25; c.fillStyle = "#FFE2A6"; herzPfad(c, 420, 250, 120 * puls); c.fill(); c.restore();
    laterne(api, 260, 548, 0.7, RICHTIG, true, -1, now);
  } };

  AB.add({
    id: "neid", nr: 7, titel: "Warum immer er?",
    thema: "Neid · Vergleichen · Zwei Gefühle gleichzeitig",
    frage: "Kann man sich für jemanden freuen, wenn man selbst enttäuscht ist?",
    bild: NACHT, dauer: "etwa 12 Minuten",
    text: "Beim Laternenwettbewerb gewinnt Gold Standard. Schon wieder. Sweetheart hatte so lange an seiner eigenen Laterne gebaut. Er ist enttäuscht, ein bisschen neidisch und trotzdem Gold Standards Freund.",
    start: "anfang",
    auto: { "0": [0, 0], "1": [1, 0], "2": [2, 0], "3": [3, 0], "4": [3, 2] },
    spiele: { laterne: laternenSpiel },
    szenen: {
      anfang: [
        { musik: "ruhig" },
        { ort: ZIMMER, licht: "abend" }, { leute: [] }, { sx: 300 },
        { w: "*", t: "Seit zwei Wochen baut Sweetheart jeden Abend an seiner Laterne. Morgen ist der grosse Laternenwettbewerb der Stadt." },
        { w: "sh", p: "denkt", t: "Meine Laterne hat vier kleine Fenster. In jedem Fenster ein Stück Herz. Wenn das Licht brennt, soll an der Wand ein ganzes Herz leuchten." },
        { w: "sh", p: "verwirrt", t: "Theoretisch. Praktisch leuchtet gerade ein Stern, ein Mond und ein Herz, das auf dem Kopf steht." },
        { spiel: "laterne" },
        { w: "sh", p: "jubelt", t: "Ein ganzes Herz! An meiner Wand! Das habe ich selbst erfunden!" },
        { w: "*", t: "Sweetheart schläft in dieser Nacht mit einem Lächeln ein. Die goldene Laterne für die schönste Laterne der Stadt … vielleicht dieses Jahr?" },
        { szene: "platz" }
      ],

      platz: [
        { musik: "froh" },
        { ort: PLATZ, licht: "tag" },
        { leute: [LATERNE_SH, { wer: "dv", x: 300, b: 1 }, { wer: "bb", x: 400, b: 1, flip: true }, GOLD, { wer: "gs", x: 600, b: 0, flip: true }, { wer: "cc", x: 700, b: 1, flip: true }] }, { sx: 210 },
        { w: "*", t: "Am nächsten Tag stehen auf dem Festplatz die Laternen aller Teilnehmer. Die Jury geht von Laterne zu Laterne." },
        { erkunden: {
          ziel: "Schau dir die anderen Laternen an.",
          punkte: [
            { id: "dv", x: 300, name: "Dough Vincis Laterne ansehen", t: [
              { w: "dv", m: 1, t: "Meine Laterne heisst «Explosion der Gefühle». Sie ist schief. Das ist Absicht. Fast." },
              { w: "*", t: "An Dough Vincis Laterne klebt noch nasse Farbe. Ein Jurymitglied hat jetzt einen grünen Daumen." }
            ] },
            { id: "bb", x: 400, name: "Biscoffs Laterne ansehen", t: [
              { w: "bb", m: 1, t: "Meine dreht sich! Mit einem Motor! Schau!" },
              { w: "*", t: "Biscoffs Laterne dreht sich. Schneller. Noch schneller. Dann fällt sie um." },
              { w: "bb", m: 1, t: "… Sie dreht sich jetzt am Boden. Das ist auch ein Effekt." }
            ] },
            { id: "gs", x: 560, name: "Gold Standards Laterne ansehen", t: [
              { w: "*", t: "Gold Standards Laterne ist golden. Vierundzwanzig kleine Fenster, alle genau gleich gross. Kein Kleber zu sehen. Nirgends." },
              { w: "gs", m: 1, t: "Drei Wochen, jeden Abend nach dem Café. Mit einem Plan auf Millimeterpapier. Ich habe sogar die Schrauben gezählt." },
              { w: "gs", m: 0, t: function (m, g) { return g.draussen === "fragen" ? "Und weisst du was? Diesmal habe ich die anderen um Rat gefragt. Seit dem Turnier mache ich das öfter." : "Ich hoffe, sie gefällt der Jury. Ich bin ganz nervös."; } },
              { w: "sh", p: "hoert-zu", t: "Sie ist wunderschön." },
              { w: "*", t: "Sweetheart sagt es ehrlich. Und trotzdem zieht sich in ihm etwas klein zusammen." }
            ] },
            { id: "cc", x: 700, name: "Charming Churros Laterne ansehen", t: [
              { w: "cc", m: 1, t: "Meine hat Glitzer, Darling. Sehr viel Glitzer. Ich glitzere jetzt auch. Für immer, glaube ich." }
            ] }
          ],
          fertig: function (m) { return m._v_gs && (m._v_dv || m._v_bb) ? [{ szene: "sieger" }] : null; }
        } }
      ],

      sieger: [
        { musik: "spannend" },
        { ort: PLATZ, licht: "tag" },
        { leute: [LATERNE_SH, { wer: "dv", x: 300, b: 1 }, { wer: "bb", x: 400, b: 1, flip: true }, GOLD, { wer: "gs", x: 600, b: 0, flip: true }, { wer: "cc", x: 700, b: 1, flip: true }] }, { sx: 210 },
        { w: "*", t: "Die Bürgermeisterin räuspert sich. «Die goldene Laterne für die schönste Laterne der Stadt geht an …»" },
        { w: "*", t: "«… Gold Standard!»" },
        { stelle: { wer: "gs", x: 600, b: 2, flip: true } },
        { w: "gs", m: 1, t: "Ich? Wirklich? Oh! Danke! Danke!" },
        { w: "*", t: "Alle laufen zu Gold Standard. Churro umarmt ihn. Biscoff klopft ihm auf die Schulter. Dough Vinci ruft «Das ist Kunst!»." },
        { w: "*", t: "Sweetheart bleibt neben seiner Laterne stehen. Niemand schaut sie an." },
        { w: "sh", p: "besorgt", t: "Schon wieder Gold Standard. Letztes Jahr hat er das Sackhüpfen gewonnen. Und den Kuchenwettbewerb. Warum immer er?" },
        { inneres: {
          frage: "Alle feiern Gold Standard.",
          gedanken: [
            { name: "Enttäuschung", farbe: "#749CBE", t: "Ich hätte so gern gewonnen. Zwei Wochen, jeden Abend." },
            { name: "Neid", farbe: "#8FB84E", t: "Warum immer er? Er hat doch schon so viele Preise." },
            { name: "Freundschaft", farbe: "#D97B8A", t: "Er hat sich wirklich Mühe gegeben. Drei Wochen. Er ist mein Freund." },
            { name: "Ärger", farbe: "#E5483B", t: "Niemand hat mein Herz an der Wand gesehen. Die Jury hat meine Laterne nicht einmal angezündet." },
            { name: "Stolz", farbe: "#E08A4A", t: "Aber das Herz habe ich selbst erfunden. Das kann mir niemand wegnehmen." }
          ],
          schluss: "Zwei Gefühle gleichzeitig: Enttäuschung und Freundschaft. Sweetheart muss nicht aufhören, enttäuscht zu sein, um sich für seinen Freund freuen zu können."
        } },
        { frage: "Was macht Sweetheart?", wahl: [
          { t: "Hingehen und gratulieren, auch wenn es wehtut.", tun: [
            { setze: { weg: "gratuliert" } }, { merke: { neid: "gratuliert" } },
            { w: "sh", p: "spricht", t: "Gratuliere, Gold Standard. Deine Laterne ist wirklich die schönste." },
            { w: "gs", m: 1, t: "Danke, Sweetheart! Das bedeutet mir viel. Gerade von dir." },
            { w: "*", t: "Sweetheart lächelt. Innen drin ist die Enttäuschung noch da. Beides ist gleichzeitig da." },
            { szene: "abend" } ] },
          { t: "Zuerst einen Moment allein sein.", tun: [
            { setze: { weg: "zeit" } }, { merke: { neid: "zeit" } },
            { ort: PROMENADE, licht: "tag" }, { leute: [] }, { sx: 400 },
            { w: "*", t: "Sweetheart geht ein paar Schritte an die Limmat. Er schaut auf das Wasser. Er atmet. Einmal. Zweimal. Zehnmal." },
            { w: "sh", p: "denkt", t: "Es tut weh. Das darf es auch. Aber Gold Standard hat nichts falsch gemacht." },
            { w: "*", t: "Nach einer Weile geht er zurück. Die anderen sind noch da." },
            { ort: PLATZ, licht: "tag" }, { leute: [LATERNE_SH, GOLD, { wer: "gs", x: 600, b: 0, flip: true }] }, { sx: 420 },
            { w: "sh", p: "spricht", t: "Gratuliere, Gold Standard. Ich musste kurz ans Wasser. Jetzt kann ich es richtig sagen." },
            { w: "gs", m: 0, t: "Ich habe gesehen, dass du weggegangen bist. Ich dachte schon, du bist sauer." },
            { w: "sh", p: "hoert-zu", t: "Nicht sauer. Enttäuscht. Das ist etwas anderes." },
            { wert: "selbstachtung", warum: "Sweetheart hat sich einen Moment für sich genommen, bevor er gratuliert hat. Auch seine Gefühle zählen." },
            { szene: "abend" } ] },
          { t: "Ehrlich sagen: «Gratuliere. Und ich bin auch enttäuscht.»", tun: [
            { setze: { weg: "ehrlich" } }, { merke: { neid: "ehrlich" } },
            { w: "sh", p: "spricht", t: "Gratuliere, Gold Standard. Ehrlich. Und ehrlich gesagt: Ich bin auch ein bisschen enttäuscht. Ich hätte so gern gewonnen." },
            { w: "gs", m: 2, t: "Oh." },
            { w: "gs", m: 0, t: "Danke, dass du das sagst. Weisst du, letztes Jahr beim Liederwettbewerb hat Churro gewonnen. Ich habe gratuliert und bin dann allein nach Hause gegangen." },
            { w: "sh", p: "erroetet", t: "Du? Du warst auch schon enttäuscht?" },
            { w: "gs", m: 1, t: "Oft. Man sieht es nur nicht, weil ich dann noch mehr Listen schreibe." },
            { wert: "ehrlichkeit", warum: "Sweetheart hat gratuliert und gleichzeitig ehrlich gesagt, dass er enttäuscht ist. Beides war wahr." },
            { szene: "abend" } ] },
          { t: "«Du gewinnst ja immer. Wahrscheinlich, weil die Bürgermeisterin in dein Café kommt.»", tun: [
            { setze: { weg: "sauer" } }, { merke: { neid: "sauer" } },
            { w: "*", t: "Es ist raus, bevor Sweetheart nachdenken kann. Es wird still." },
            { w: "gs", m: 3, t: "Ich … habe drei Wochen daran gebaut, Sweetheart. Jeden Abend." },
            { stelle: { wer: "gs", x: 600, b: 3, flip: true } },
            { w: "*", t: "Gold Standard nimmt seine goldene Laterne und geht. Er schaut nicht zurück." },
            { w: "cc", m: 3, t: "Oh, Darling. Das war nicht du. Das war der Neid, der geredet hat." },
            { w: "sh", p: "besorgt", t: "Aber es war mein Mund." },
            { szene: "wiedergut" } ] }
        ] }
      ],

      wiedergut: [
        { musik: "ruhig" },
        { ort: PROMENADE, licht: "abend" }, { leute: [{ wer: "gs", x: 560, b: 3, flip: true }] }, { sx: 260 },
        { w: "*", t: "Am Abend findet Sweetheart Gold Standard an der Limmat. Die goldene Laterne steht neben ihm. Sie ist aus." },
        { frage: "Was sagt Sweetheart?", wahl: [
          { t: "«Es tut mir leid. Ich war neidisch. Das war gemein und nicht wahr.»", tun: [
            { w: "sh", p: "entschuldigt", t: "Es tut mir leid. Ich war neidisch, und dann habe ich etwas Gemeines gesagt. Es war nicht wahr. Du hast gewonnen, weil deine Laterne wunderschön ist." },
            { w: "gs", m: 0, t: "… Danke. Das hat wirklich wehgetan. Gerade von dir." },
            { w: "gs", m: 0, t: "Aber neidisch sein kenne ich. Ich bin es auch manchmal. Auf dich zum Beispiel. Weil dich alle so mögen." },
            { w: "sh", p: "erroetet", t: "Auf … mich?" } ] },
          { t: "«Ich war so enttäuscht. Aber das ist keine Entschuldigung. Es tut mir leid.»", tun: [
            { w: "sh", p: "entschuldigt", t: "Ich war so enttäuscht. Aber das ist keine Entschuldigung für das, was ich gesagt habe. Es tut mir leid." },
            { w: "gs", m: 0, t: "Enttäuscht sein ist okay. Gemein sein nicht. Aber du bist zurückgekommen. Das zählt." } ] },
          { t: "Nichts sagen und weitergehen.", tun: [
            { w: "*", t: "Sweetheart geht vorbei. Zehn Schritte. Zwanzig. Dann bleibt er stehen." },
            { w: "sh", p: "denkt", t: "Wenn ich jetzt weitergehe, bleibt es zwischen uns stehen wie eine Mauer." },
            { w: "*", t: "Er dreht um." },
            { w: "sh", p: "entschuldigt", t: "Gold Standard … das von heute Nachmittag war gemein. Ich war neidisch. Es tut mir leid." },
            { w: "gs", m: 0, t: "Du bist umgekehrt. Das ist schwerer als weitergehen. Danke." } ] }
        ] },
        { merke: { neid_repariert: true } },
        { wert: "verantwortung", warum: "Sweetheart hat aus Neid etwas Gemeines gesagt. Am Abend hat er sich entschuldigt, ohne sich herauszureden." },
        { szene: "abend" }
      ],

      abend: [
        { musik: "fest" },
        { ort: NACHT, licht: "tag" },
        { leute: [{ wer: "gs", x: 560, b: 0, flip: true }] }, { sx: 180 },
        { w: "*", t: "Am Abend ist das grosse Laternenfest. Alle Laternen brennen. Gold Standard kommt zu Sweetheart." },
        { w: "gs", m: 0, t: "Sweetheart, darf ich dich etwas fragen? Die Jury hat deine Laterne gar nicht angezündet. Zeigst du sie mir? Mit Licht?" },
        { w: "sh", p: "erroetet", t: "Ja. Wenn du willst." },
        { leute: [HERZ_NACHT, { wer: "gs", x: 590, b: 2, flip: true }] },
        { w: "*", t: "Sweetheart zündet seine Laterne an. An der Wand der Bühne erscheint ein grosses, rotes Herz." },
        { w: "gs", m: 2, t: "Wie … wie hast du das gemacht? Vier Teile, und an der Wand wird es eins?" },
        { w: "sh", p: "spricht", t: "Jedes Fenster hat ein Stück Herz. Das Licht setzt sie zusammen. Ich habe es ausprobiert, bis es gepasst hat." },
        { w: "gs", m: 1, t: "Ich habe drei Wochen nach Plan gebaut. Auf so eine Idee wäre ich nie gekommen. Nie." },
        { stelle: { wer: "cc", x: 420, b: 2 } },
        { w: "cc", m: 1, t: "Ooh! Ein Herz! Darf ich darin tanzen?" },
        { w: "*", t: "Churro tanzt im roten Licht. Biscoff und Dough Vinci kommen dazu. Bald stehen viele Kekse vor der Wand und schauen das Herz an." },
        { w: "sh", p: "denkt", t: "Ich habe die goldene Laterne nicht gewonnen. Aber dieses Herz ist meins. Und es ist schön. Auch ohne Preis." },
        { w: "gs", m: 1, t: function (m, g) { return g.gerecht === "sagen" || g.gerecht === "fragen" ? "Nächstes Jahr bauen wir eine zusammen? Ich mache den Plan, du die Ideen. Und diesmal frage ich, wer was braucht. Das hast du mir beim Festplatz beigebracht." : "Nächstes Jahr bauen wir eine zusammen? Ich mache den Plan, du die Ideen."; } },
        { w: "sh", p: "jubelt", t: "Abgemacht. Aber ich zähle keine Schrauben." },
        { wert: "selbstachtung", warum: "Sweetheart hat gemerkt: Wenn jemand anders gewinnt, ist seine eigene Arbeit nicht weniger wert. Er ist stolz auf sein Herz, mit oder ohne Preis." },
        { szene: "augen" }
      ],

      augen: [
        { musik: "ruhig" },
        { augen: {
          titel: "Ein Wettbewerb, vier Gefühle.",
          seiten: [
            ["gs", 0, "Ich gewinne oft. Aber dann werden die anderen manchmal still. Dann stehe ich mit meinem Preis da und fühle mich ein bisschen allein."],
            ["cc", 3, "Letztes Jahr habe ich verloren. Ich habe geklatscht und hinter der Bühne geweint. Beides war echt."],
            ["bb", 1, "Ich gewinne nie etwas. Aber meine Laterne hat sich gedreht! Bis sie umgefallen ist. Das war trotzdem der beste Moment des Tages."],
            ["sh", "denkt", function (m) { return m.weg === "sauer" ? "Mein Neid hat etwas Gemeines gesagt. Ich habe gelernt: Das Gefühl darf da sein. Aber was ich sage, entscheide ich." : "Ich war enttäuscht und habe mich trotzdem gefreut. Ich wusste nicht, dass das gleichzeitig geht."; }]
          ],
          schluss: "Neid und Enttäuschung sind Gefühle, keine Fehler. Wichtig ist, was man damit macht. Und der Erfolg von jemand anderem macht den eigenen Wert nicht kleiner."
        } },
        { wert: "verstaendnis", warum: "Sweetheart hat erfahren, dass sich sogar Gold Standard manchmal neidisch und allein fühlt, obwohl er so oft gewinnt." },
        { szene: "schluss" }
      ],

      schluss: [
        { musik: "froh" },
        { tagebuch: {
          text: function (m) {
            var a = "Heute war der Laternenwettbewerb. Ich habe zwei Wochen an meiner Herz-Laterne gebaut. Gold Standard hat gewonnen. Schon wieder. ";
            if (m.weg === "sauer") return a + "Ich war so neidisch, dass ich etwas Gemeines gesagt habe. Am Abend habe ich mich entschuldigt. Dann hat Gold Standard mein Herz an der Wand gesehen und gesagt, auf so eine Idee wäre er nie gekommen.";
            if (m.weg === "zeit") return a + "Ich musste zuerst ans Wasser. Dann konnte ich ihm richtig gratulieren. Am Abend hat mein Herz an der Bühnenwand geleuchtet, und Churro hat darin getanzt.";
            if (m.weg === "ehrlich") return a + "Ich habe gratuliert und gesagt, dass ich enttäuscht bin. Gold Standard war auch schon oft enttäuscht. Das wusste ich nicht.";
            return a + "Ich habe gratuliert, auch wenn es wehgetan hat. Am Abend hat Gold Standard mein Herz an der Wand gesehen. Er wollte wissen, wie ich das gemacht habe.";
          },
          auswahl: [
            "Man kann enttäuscht sein und sich trotzdem für jemanden freuen.",
            "Wenn jemand anders gewinnt, ist meine Arbeit nicht weniger wert.",
            "Neid ist ein Gefühl, kein Fehler.",
            "Ehrlich sagen, wie es mir geht, macht es leichter.",
            "Ich bin stolz auf meine Idee, auch ohne Preis."
          ]
        } },
        { ende: 1 }
      ]
    }
  });
})();
