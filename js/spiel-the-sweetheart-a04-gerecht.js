/* =====================================================================
   Sweethearts Abenteuer – Kapitel 4: «Gleich ist nicht immer gerecht»
   Justice · equality · equity. Gold Standard hands out the material for
   decorating the Festplatz in exactly equal parts. But not everybody has
   the same task, and Sweetheart is small. Then there is only one ladder.
   The format of this file is explained at the top of
   js/spiel-the-sweetheart-abenteuer.js.

   Remembered for other adventures (g = D.merk):
     g.gerecht = "sagen" | "fragen" | "heimlich" | "still"   (the boxes)
     g.leiter  = "warten" | "reihe" | "zuletzt" | "fragen"    (the ladder)
   Refers to: g.draussen (Kapitel 2), g.nichtich (Kapitel 3).
   ===================================================================== */
(function () {
  "use strict";
  var AB = window.SH_ABENTEUER;
  if (!AB) return;

  var PLATZ = "spiel/gs/ort-festplatz.webp", ABEND = "spiel/cn/ort-festplatz-nacht.webp";

  /* ---------- challenge 1: the boxes ---------- */
  var HELFER = [
    { wer: "gs", aufgabe: "Tische", braucht: 1 },
    { wer: "cc", aufgabe: "Tanzfläche", braucht: 1 },
    { wer: "dv", aufgabe: "Wandbild", braucht: 2 },
    { wer: "bb", aufgabe: "Bühne", braucht: 2 },
    { wer: "sh", aufgabe: "Lichterkette", braucht: 4 }
  ];
  var SAGT = {
    gs: "Nimm ruhig! Ich brauche nur eine. Steht so auf meiner Liste.",
    cc: "Die zweite wollte ich als Hocker zum Ausruhen … Aber du brauchst sie wirklich, oder? Dann nimm sie, Darling.",
    dv: "Zwei Kisten Farbe. Genau richtig für ein Genie.",
    bb: "Zwei Bretter, zwei Kisten. Passt. Glaube ich. Ja, passt."
  };
  function status(h, n) { return n === h.braucht ? "Kann die Aufgabe erledigen." : n < h.braucht ? "Braucht noch " + (h.braucht - n) + "." : "Hat " + (n - h.braucht) + " zu viel."; }
  var KX = [110, 255, 400, 545, 690];
  var kisten = {
    pfeile: "alle",
    start: function (api) {
      var t = api.team;
      t.n = [2, 2, 2, 2, 2]; t.lager = 0; t.sel = 0; t.sagt = null; t.fertig = false; t.gefragt = {};
      api.hinweis("← → einen Helfer wählen. ↓ eine Kiste ins Lager. ↑ eine Kiste aus dem Lager geben.");
    },
    taste: function (api, k) {
      var t = api.team;
      if (t.fertig) return;
      if (k === "left") t.sel = (t.sel + 4) % 5;
      if (k === "right") t.sel = (t.sel + 1) % 5;
      if (k === "down" && t.n[t.sel] > 0) {
        t.n[t.sel]--; t.lager++;
        var w = HELFER[t.sel].wer;
        if (SAGT[w] && !t.gefragt[w]) { t.gefragt[w] = true; t.sagt = [w, t.n[t.sel] < HELFER[t.sel].braucht ? "He! Die brauche ich doch!" : SAGT[w]]; }
        else if (SAGT[w] && t.n[t.sel] < HELFER[t.sel].braucht) t.sagt = [w, "He! Die brauche ich doch!"];
      }
      if ((k === "up" || k === "space") && t.lager > 0) { t.n[t.sel]++; t.lager--; }
      if (HELFER.every(function (h, i) { return t.n[i] === h.braucht; })) {
        t.fertig = true; t.sagt = ["gs", "Alle können ihre Aufgabe machen. Und es ist nicht gleich. Aber … gerecht?"];
        setTimeout(function () { api.fertig(true); }, 2200);
      }
    },
    tippen: function (api, x, y) {
      var t = api.team, best = 0, bd = 999;
      KX.forEach(function (kx, i) { var d = Math.abs(kx - x); if (d < bd) { bd = d; best = i; } });
      t.sel = best;
      if (y > 470) kisten.taste(api, "up"); else if (y > 300) kisten.taste(api, "down");
    },
    zeichne: function (api, now) {
      var c = api.ctx, t = api.team;
      api.raum(PLATZ, "tag");
      c.fillStyle = "rgba(255,246,225,0.55)"; c.fillRect(0, 0, api.W, api.H);
      api.box(90, 14, 620, 58, 16, "#FFF6E1", 4);
      api.text("Die gerechte Verteilung", 400, 34, 21, api.INK, true);
      api.text("Verteile die Kisten so, dass alle ihre Aufgabe erledigen können.", 400, 58, 14, api.INK);
      HELFER.forEach(function (h, i) {
        var x = KX[i], an = i === t.sel, ok = t.n[i] === h.braucht;
        api.box(x - 66, 84, 132, 380, 16, an ? "#FFF1C2" : "#FFFDF6", an ? 5 : 3);
        if (h.wer === "sh") api.sh("steht", x, 186, 96, false); else api.kopf(h.wer, ok ? 1 : 0, x, 190, 96);
        api.text(h.wer === "sh" ? "Sweetheart" : { gs: "Gold Standard", cc: "Churro", dv: "Dough Vinci", bb: "Biscoff" }[h.wer], x, 206, 13, api.INK);
        api.text(h.aufgabe, x, 226, 12, "#8C4A6B");
        api.text("Braucht: " + h.braucht, x, 248, 14, api.INK);
        for (var k = 0; k < t.n[i]; k++) {                      // the boxes, stacked
          var by = 410 - k * 34;
          api.box(x - 30, by, 60, 30, 4, "#C99257", 3);
          c.strokeStyle = "rgba(58,29,18,0.5)"; c.lineWidth = 2; c.beginPath(); c.moveTo(x - 30, by + 15); c.lineTo(x + 30, by + 15); c.stroke();
        }
        c.font = "700 12px Andika, Verdana, sans-serif";
        var st = status(h, t.n[i]);
        api.box(x - 62, 470, 124, 46, 10, ok ? "#CFE8B8" : "#FBD6CF", 2);
        zeilen(api, st, x, 486, 116, 12);
      });
      api.box(300, 528, 200, 58, 14, "#B9824E", 3);
      api.text("Lager: " + t.lager + (t.lager === 1 ? " Kiste" : " Kisten"), 400, 557, 18, "#FFF6E1");
      if (t.sagt) {
        api.box(20, 528, 270, 64, 14, "#FFF6E1", 3);
        zeilen(api, t.sagt[1], 155, 548, 250, 12);
      }
      if (t.fertig) { api.box(520, 528, 260, 58, 14, "#8FB84E", 3); api.text("Alle können loslegen!", 650, 557, 17, "#FFF6E1"); }
    },
    auto: function (api) { var t = api.team; t.n = HELFER.map(function (h) { return h.braucht; }); t.lager = 0; t.fertig = true; setTimeout(function () { api.fertig(true); }, 300); }
  };
  function zeilen(api, txt, x, y, breite, size) {
    var c = api.ctx, worte = txt.split(" "), line = "", yy = y;
    c.font = "700 " + size + "px Andika, Verdana, sans-serif";
    worte.forEach(function (w) {
      var test = line ? line + " " + w : w;
      if (c.measureText(test).width > breite && line) { api.text(line, x, yy, size, api.INK); line = w; yy += size + 4; }
      else line = test;
    });
    if (line) api.text(line, x, yy, size, api.INK);
  }

  /* ---------- challenge 2: one ladder, three tasks ---------- */
  var KARTEN = [
    { wer: "bb", t: "Biscoff baut das Dach der Bühne" },
    { wer: "sh", t: "Sweetheart hängt die Lichterkette über die Bühne" },
    { wer: "dv", t: "Dough Vinci malt oben am Wandbild" }
  ];
  var ZEITEN = ["Vormittag", "Mittag", "Nachmittag"];
  var REGELN = ["Die Lichterkette hängt am Bühnendach.", "Das Wandbild muss unten zuerst trocknen. Das dauert bis zum Nachmittag."];
  function planOk(p) { return p[0] === 0 && p[1] === 1 && p[2] === 2; }
  var plan = {
    pfeile: "alle",
    start: function (api) { var t = api.team; t.p = [2, 0, 1]; t.sel = 0; t.fertig = false; t.versuch = ""; api.hinweis("← → eine Zeit wählen. ↑ ↓ wer die Leiter dann hat. Leertaste: Plan prüfen."); },
    taste: function (api, k) {
      var t = api.team;
      if (t.fertig) return;
      if (k === "left") t.sel = (t.sel + 2) % 3;
      if (k === "right") t.sel = (t.sel + 1) % 3;
      if (k === "up" || k === "down") {                    // swap the card in this slot with the next one that fits
        var neu = (t.p[t.sel] + (k === "down" ? 1 : 2)) % 3, andere = t.p.indexOf(neu);
        t.p[andere] = t.p[t.sel]; t.p[t.sel] = neu; t.versuch = "";
      }
      if (k === "space") {
        if (planOk(t.p)) { t.fertig = true; t.versuch = "Der Plan geht auf! Jeder bekommt die Leiter genau dann, wenn er sie braucht."; setTimeout(function () { api.fertig(true); }, 2200); }
        else if (t.p.indexOf(1) < t.p.indexOf(0)) t.versuch = "Biscoff: «Moment! Woran willst du die Lichter aufhängen? Das Dach ist noch nicht da!»";
        else t.versuch = "Dough Vinci: «Am Vormittag? Da ist die Farbe unten noch nass. Dann verläuft alles!»";
      }
    },
    tippen: function (api, x, y) {
      var t = api.team, i = Math.max(0, Math.min(2, Math.floor((x - 70) / 220)));
      if (y > 500) { plan.taste(api, "space"); return; }
      t.sel = i; plan.taste(api, "down");
    },
    zeichne: function (api, now) {
      var c = api.ctx, t = api.team;
      api.raum(PLATZ, "tag");
      c.fillStyle = "rgba(255,246,225,0.6)"; c.fillRect(0, 0, api.W, api.H);
      api.box(90, 14, 620, 58, 16, "#FFF6E1", 4);
      api.text("Eine Leiter für drei", 400, 34, 21, api.INK, true);
      api.text("Wer bekommt die Leiter wann? Jeder soll fertig werden.", 400, 58, 14, api.INK);
      var lei = api.bild("spiel/dv/leiter.webp");
      if (api.ready(lei)) c.drawImage(lei, 20, 90, 50, 120);
      REGELN.forEach(function (r, i) { api.box(90, 84 + i * 40, 620, 32, 10, "#FBE9B7", 2); api.text("• " + r, 104, 100 + i * 40, 14, api.INK, false, "left"); });
      ZEITEN.forEach(function (z, i) {
        var x = 80 + i * 220, k = KARTEN[t.p[i]], an = i === t.sel;
        api.box(x, 176, 200, 300, 18, an ? "#FFF1C2" : "#FFFDF6", an ? 5 : 3);
        api.text(z, x + 100, 200, 18, "#8C4A6B", true);
        if (k.wer === "sh") api.sh("traegt", x + 100, 360, 140, false); else api.kopf(k.wer, 1, x + 100, 350, 130);
        zeilen(api, k.t, x + 100, 390, 180, 14);
        if (an) { api.text("▲", x + 100, 456, 16, api.INK); }
      });
      api.box(220, 494, 360, 40, 14, "#F2B632", 3); api.text("Leertaste: Plan prüfen", 400, 514, 16, api.INK);
      if (t.versuch) { api.box(40, 542, 720, 50, 12, t.fertig ? "#CFE8B8" : "#FFF6E1", 3); zeilen(api, t.versuch, 400, 560, 690, 14); }
    },
    auto: function (api) { var t = api.team; t.p = [0, 1, 2]; t.fertig = true; setTimeout(function () { api.fertig(true); }, 300); }
  };

  /* ---------- the story ---------- */
  var LEUTE = [{ wer: "gs", x: 330, flip: true }, { wer: "cc", x: 450 }, { wer: "dv", x: 560, flip: true }, { wer: "bb", x: 690, flip: true }];

  AB.add({
    id: "gerecht", nr: 4, titel: "Gleich ist nicht immer gerecht",
    thema: "Gerechtigkeit · Gleichheit · Bedürfnisse",
    frage: "Ist gleich verteilt immer gerecht verteilt?",
    bild: ABEND, dauer: "etwa 12 Minuten",
    text: "Der Festplatz wird für das Laternenfest geschmückt. Gold Standard verteilt alles ganz genau gleich, damit keiner streitet. Nur: Nicht alle haben die gleiche Aufgabe. Und Sweetheart ist ziemlich klein.",
    start: "anfang",
    auto: { "0": [0, 1], "1": [1, 3], "2": [2, 0, 2], "3": [3, 0], "4": [0, 2, 0] },
    spiele: { kisten: kisten, plan: plan },
    szenen: {
      anfang: [
        { musik: "froh" },
        { ort: PLATZ, licht: "tag" }, { leute: LEUTE }, { sx: 140 },
        { w: "*", t: "Heute Abend ist Laternenfest. Auf dem Festplatz stehen zehn Kisten mit Material." },
        { w: "gs", m: 1, t: function (m, g) {
          var vorher = g.draussen === "fragen" || g.draussen_repariert ? "Seit dem Turnier frage ich übrigens zuerst, bevor ich plane. Meistens. " : "";
          return vorher + "Ich habe alles ausgerechnet! Zehn Kisten, fünf Helfer: zwei für jeden. Gleich ist gerecht. So streitet keiner!";
        } },
        { w: "cc", m: 1, t: "Zwei Kisten! Wie schön ordentlich." },
        { w: "dv", m: 0, t: "Ordnung ist der Feind der Kunst. Aber gut, zwei." },
        { w: "*", t: "Sweetheart schaut nach oben. Die Lichterkette muss an den Laternenmast. Ganz, ganz oben." },
        { erkunden: {
          ziel: "Finde heraus, was alle für ihre Aufgabe brauchen. Schau dir auch den Laternenmast an.",
          punkte: [
            { id: "mast", x: 160, name: "den Laternenmast ansehen", markY: 200, t: [
              { w: "*", t: "Sweetheart stellt seine zwei Kisten übereinander und klettert hinauf. Er streckt sich. Und streckt sich." },
              { w: "sh", p: "verwirrt", t: "Mir fehlt noch ungefähr … zwei Kisten Höhe." },
              { setze: { mast: true } }
            ] },
            { id: "gs", x: 330, name: "Gold Standard fragen", t: [
              { w: "gs", m: 1, t: "Ich stelle die Tische auf. Dafür brauche ich eigentlich nur eine Kiste als Stufe. Aber zwei sind gerecht!" },
              { setze: { weiss_gs: true } }
            ] },
            { id: "cc", x: 450, name: "Charming Churro fragen", t: [
              { w: "cc", m: 0, t: "Ich stecke die Tanzfläche ab. Dafür reicht eine Kiste mit Bändern. Die zweite ist mein Hocker, wenn die Füsse müde werden." },
              { setze: { weiss_cc: true } }
            ] },
            { id: "dv", x: 560, name: "Dough Vinci fragen", t: [
              { w: "dv", m: 1, t: "Zwei Kisten Farbe für das Wandbild. Keine mehr, keine weniger. Selbst ein Genie kann nicht mit Luft malen." },
              { setze: { weiss_dv: true } }
            ] },
            { id: "bb", x: 690, name: "Biscoff fragen", t: [
              { w: "bb", m: 1, t: function (m, g) { return (g.nichtich === "spaet" ? "Heute bin ich wenigstens an nichts schuld. Noch nicht. " : "") + "Ich baue die Bühne. Zwei Kisten Bretter, das passt genau."; } },
              { setze: { weiss_bb: true } }
            ] }
          ],
          fertig: function (m) {
            var n = (m.weiss_gs ? 1 : 0) + (m.weiss_cc ? 1 : 0) + (m.weiss_dv ? 1 : 0) + (m.weiss_bb ? 1 : 0);
            return m.mast && n >= 2 ? [{ szene: "verteilung" }] : null;
          }
        } }
      ],

      verteilung: [
        { musik: "spannend" },
        { ort: PLATZ, licht: "tag" }, { leute: LEUTE }, { sx: 220 },
        { w: "sh", p: "spricht", t: "Gold Standard, ich komme nicht bis oben. Kann ich mehr Kisten haben?" },
        { w: "gs", m: 2, t: "Mehr? Aber dann hast du mehr als die anderen. Das wäre ungleich! Und ungleich ist ungerecht. Oder?" },
        { inneres: {
          frage: "Ist das gerecht?",
          gedanken: [
            { name: "Gerechtigkeit", farbe: "#DBA946", t: "Alle haben gleich viel. Aber ich kann meine Aufgabe trotzdem nicht machen." },
            { name: "Ärger", farbe: "#E5483B", t: "Es ist nicht meine Schuld, dass ich klein bin!" },
            { name: "Peinlich", farbe: "#F59AB5", t: "Ich will nicht der sein, der immer mehr braucht." },
            { name: "Verständnis", farbe: "#C5604F", t: "Gold Standard will nur, dass keiner streitet. Das ist ja eigentlich lieb." },
            { name: "Eigene Wünsche", farbe: "#E08A4A", t: "Ich möchte die Lichter so gern selbst aufhängen. Das ist meine Aufgabe." }
          ],
          schluss: "Sweetheart darf sagen, was er braucht. Das ist nicht unverschämt. Und Gold Standard darf eine gute Absicht haben, auch wenn sein Plan nicht passt."
        } },
        { frage: "Was sagt oder tut Sweetheart?", wahl: [
          { t: "«Gleich ist nicht immer gerecht. Ich brauche mehr, weil meine Aufgabe höher ist und ich kleiner bin.»", tun: [
            { setze: { weg: "sagen" } }, { merke: { gerecht: "sagen" } },
            { w: "gs", m: 2, t: "Hm. Das habe ich nicht bedacht. Aber woher nehmen wir die Kisten?" },
            { w: "sh", p: "spricht", t: "Vielleicht braucht nicht jeder zwei. Dürfen wir es zusammen anschauen?" },
            { wert: "selbstachtung", warum: "Sweetheart hat gesagt, was er braucht, ohne sich dafür zu schämen. Auch seine Aufgabe zählt." }
          ] },
          { t: "«Können wir alle einmal sagen, was wir wirklich brauchen?»", tun: [
            { setze: { weg: "fragen" } }, { merke: { gerecht: "fragen" } },
            { w: "gs", m: 0, t: "Alle fragen? Das steht nicht auf meiner Liste. … Na gut. Kurze Runde!" },
            { w: "*", t: "Einer nach dem anderen sagt, was er braucht. Es sind nicht bei allen zwei." },
            { wert: "verstaendnis", warum: "Sweetheart hat gemerkt: Bevor man gerecht verteilen kann, muss man wissen, was die anderen wirklich brauchen." }
          ] },
          { t: "Heimlich zwei Kisten von den anderen nehmen.", tun: [
            { setze: { weg: "heimlich" } }, { merke: { gerecht: "heimlich" } },
            { w: "*", t: "Sweetheart schnappt sich eine Kiste von Charming Churro und eine von Gold Standard. Keiner sieht es." },
            { w: "cc", m: 2, t: "Moment. Wo ist mein Hocker? Ich hatte doch zwei!" },
            { w: "gs", m: 2, t: "Bei mir fehlt auch eine! Hier stimmt etwas nicht. Die Liste stimmt nicht!" },
            { frage: "Alle suchen. Was macht Sweetheart?", wahl: [
              { t: "«Ich war es. Ich hätte fragen sollen.»", tun: [
                { w: "cc", m: 0, t: "Darling, du hättest doch einfach fragen können! Ich hätte dir die Kiste gegeben." },
                { w: "sh", p: "entschuldigt", t: "Ich dachte, es wäre peinlich, mehr zu brauchen. Ich bringe sie zurück, und dann fragen wir richtig." },
                { wert: "ehrlichkeit", warum: "Sweetheart hat zuerst heimlich genommen. Dann hat er es zugegeben, bevor jemand anderes verdächtigt wurde." }
              ] },
              { t: "Die Kisten heimlich zurückstellen und dann fragen.", tun: [
                { w: "*", t: "Sweetheart stellt die Kisten leise zurück. Dann holt er tief Luft." },
                { w: "sh", p: "spricht", t: "Ich brauche mehr Kisten als die anderen. Darf ich euch fragen, ob jemand eine übrig hat?" },
                { w: "cc", m: 1, t: "Natürlich! Warum hast du nicht gleich gefragt?" },
                { wert: "integritaet", warum: "Sweetheart hat gemerkt, dass Nehmen ohne Fragen sich falsch anfühlt, auch wenn es keiner sieht. Und er hat es geändert." }
              ] }
            ] }
          ] },
          { t: "Nichts sagen und es irgendwie mit zwei Kisten versuchen.", tun: [
            { setze: { weg: "still" } }, { merke: { gerecht: "still" } },
            { w: "*", t: "Sweetheart stellt sich auf die Zehenspitzen auf seine zwei Kisten. Die Kisten wackeln. Sweetheart wackelt." },
            { w: "*", t: "Plumps! Er landet weich in Charming Churros Blumenkiste." },
            { w: "cc", m: 2, t: "Sweetheart! Alles gut?" },
            { w: "sh", p: "verwirrt", t: "Alles gut. Ich wollte nur nicht mehr verlangen als die anderen." },
            { w: "gs", m: 3, t: "Du bist runtergefallen, weil meine Verteilung nicht passt. Das wollte ich nicht. Komm, wir schauen es zusammen an." },
            { wert: "selbstachtung", warum: "Sweetheart hat gemerkt: Wer nie sagt, was er braucht, macht es sich selbst schwer. Auch er darf etwas brauchen." }
          ] }
        ] },
        { szene: "kisten" }
      ],

      kisten: [
        { musik: "froh" },
        { ort: PLATZ, licht: "tag" }, { leute: LEUTE }, { sx: 220 },
        { w: "*", t: "Alle Kisten kommen in die Mitte. Jetzt wird neu verteilt." },
        { spiel: "kisten" },
        { w: "gs", m: 0, t: "Nicht alle haben gleich viel. Aber alle können ihre Aufgabe machen." },
        { w: "gs", m: 2, t: "Ist das jetzt gerecht? Meine Liste ist ganz durcheinander." },
        { w: "sh", p: "spricht", t: "Gleich ist manchmal gerecht. Aber nicht immer. Manchmal ist es gerechter, wenn jeder bekommt, was er braucht." },
        { w: "cc", m: 1, t: "Und mein Hocker? Ich setze mich einfach auf Biscoffs Bühne. Die ist ja bald fertig." },
        { w: "bb", m: 2, t: "Bald. Ungefähr. Wahrscheinlich." },
        { wert: "fairness", warum: "Sweetheart hat erlebt, dass gleich verteilt und gerecht verteilt nicht immer dasselbe ist." },
        { szene: "leiter" }
      ],

      leiter: [
        { musik: "spannend" },
        { ort: PLATZ, licht: "tag" },
        { leute: [{ wer: "dv", x: 520, b: 0, flip: true }, { wer: "gs", x: 330, flip: true }] }, { sx: 200 },
        { w: "*", t: "Gegen Mittag gibt es ein neues Problem: Es gibt nur EINE Leiter." },
        { w: "dv", m: 1, t: "Ich hatte sie zuerst! Wer zuerst kommt, malt zuerst. So ist das in der Kunst." },
        { w: "*", t: "Da kommt Biscoff angerannt, ganz ausser Atem." },
        { stelle: { wer: "bb", x: 690, flip: true } },
        { w: "bb", m: 2, t: "Entschuldigung! Ich bin zu spät! Ich brauche die Leiter für das Bühnendach!" },
        { w: "gs", m: 0, t: "Zu spät ist zu spät, Biscoff. Wer zu spät kommt, kommt zuletzt dran. Das ist doch gerecht?" },
        { w: "sh", p: "denkt", t: "Und ich brauche die Leiter auch, für die Lichterkette …" },
        { frage: "Was schlägt Sweetheart vor?", wahl: [
          { t: "«Dough Vinci war zuerst da. Ich warte.»", tun: [
            { setze: { leiter: "warten" } }, { merke: { leiter: "warten" } },
            { w: "dv", m: 1, t: "Danke! Ein Mann mit Geduld. Ein Keks mit Geduld." },
            { w: "*", t: "Dough Vinci klettert hinauf und taucht den Pinsel ein. Unten ist die Farbe noch nass. Es tropft. Es läuft. Das Wandbild verläuft." },
            { w: "dv", m: 3, t: "Oh nein. Ich hätte warten sollen, bis es trocken ist. Vielleicht brauchen wir doch einen Plan." },
            { wert: "geduld", warum: "Sweetheart hat gewartet, ohne zu drängeln. Und er hat gesehen, dass auch Warten einen guten Plan braucht." }
          ] },
          { t: "«Wir machen einen Plan: Jeder bekommt die Leiter, wenn er sie braucht.»", tun: [
            { setze: { leiter: "reihe" } }, { merke: { leiter: "reihe" } },
            { w: "gs", m: 1, t: "Ein Plan! Endlich sagt jemand das schönste Wort der Welt." },
            { wert: "fairness", warum: "Sweetheart hat einen Weg gesucht, bei dem alle zu ihrem Recht kommen, nicht nur der Schnellste." }
          ] },
          { t: "«Biscoff kam zu spät, also ist er zuletzt dran.»", tun: [
            { setze: { leiter: "zuletzt" } },
            { w: "bb", m: 3, t: "Aber … ich war zu spät, weil ich Choc Noir geholfen habe, die Stühle zu tragen. Er hat sich am Fuss wehgetan." },
            { w: "sh", p: "besorgt", t: "Oh. Das wusste ich nicht." },
            { frage: "Und jetzt?", wahl: [
              { t: "«Dann zählt das. Wer anderen hilft, soll dafür nicht bestraft werden.»", tun: [
                { merke: { leiter: "zuletzt" } },
                { w: "bb", m: 1, t: "Echt? Danke, Sweetheart." },
                { wert: "verstaendnis", warum: "Sweetheart hatte schnell geurteilt. Dann hat er erfahren, warum Biscoff zu spät war, und seine Meinung geändert." }
              ] },
              { t: "«Trotzdem: Regel ist Regel.»", tun: [
                { merke: { leiter: "zuletzt" } },
                { w: "bb", m: 3, t: "Okay." },
                { w: "gs", m: 0, t: "Hm. Weisst du, Sweetheart … meine Regeln sind auch nicht immer gut. Das habe ich heute Morgen gelernt." },
                { w: "sh", p: "denkt", t: "… Du hast recht. Eine Regel, die Helfen bestraft, ist keine gute Regel." },
                { wert: "verstaendnis", warum: "Sweetheart hat sich an eine Regel geklammert. Gold Standard hat ihm gezeigt, dass man Regeln auch hinterfragen darf." }
              ] }
            ] }
          ] },
          { t: "«Fragen wir zuerst, was in welcher Reihenfolge passieren muss.»", tun: [
            { setze: { leiter: "fragen" } }, { merke: { leiter: "fragen" } },
            { w: "bb", m: 0, t: "Also … die Lichterkette hängt am Bühnendach. Ohne Dach keine Lichter." },
            { w: "dv", m: 2, t: "Und mein Bild muss unten zuerst trocknen. Hm. Vielleicht war ich doch nicht zuerst dran." },
            { wert: "verstaendnis", warum: "Sweetheart hat zuerst gefragt, was alle brauchen und warum, bevor entschieden wurde." }
          ] }
        ] },
        { w: "gs", m: 1, t: "Also gut. Wer bekommt die Leiter wann?" },
        { spiel: "plan" },
        { szene: "fest" }
      ],

      fest: [
        { musik: "fest" },
        { ort: ABEND, licht: "tag" },
        { leute: [{ wer: "gs", x: 300 }, { wer: "cc", x: 410, b: 1 }, { wer: "dv", x: 520, flip: true }, { wer: "bb", x: 640, b: 1, flip: true }] }, { sx: 160 },
        { w: "*", t: "Am Abend leuchten die Laternen. Die Lichterkette hängt über der Bühne, ganz oben. Sweetheart hat sie selbst aufgehängt." },
        { w: "cc", m: 1, t: "Darling, es ist wunderschön. Und schau: Mein Hocker ist jetzt eine Bühne." },
        { w: "gs", m: 0, t: "Ich habe eine neue Liste geschrieben. Oben steht: «Zuerst fragen, was jeder braucht.»" },
        { w: "dv", m: 1, t: "Und darunter habe ich gemalt: ein Herz. Mit Leiter." },
        { szene: "augen" }
      ],

      augen: [
        { musik: "ruhig" },
        { augen: {
          titel: "Was haben die anderen gedacht?",
          seiten: [
            ["gs", 0, "Gleich ist einfach. Dann kann mir keiner vorwerfen, ich hätte jemanden bevorzugt. Aber einfach ist nicht immer richtig."],
            ["cc", 0, "Ich wollte die zweite Kiste als Hocker. Brauchen und wollen ist nicht das Gleiche. Ich habe sie trotzdem gern hergegeben."],
            ["bb", function (m) { return m.leiter === "zuletzt" ? 3 : 0; }, "Ich war zu spät, weil ich geholfen habe. Am schlimmsten wäre gewesen, wenn keiner gefragt hätte, warum."],
            ["sh", "denkt", "Ich wollte nicht mehr verlangen als die anderen. Aber ich durfte sagen, was ich brauche. Und die anderen auch."]
          ],
          schluss: "Gerecht heisst nicht immer, dass alle das Gleiche bekommen. Manchmal heisst es, dass alle bekommen, was sie brauchen."
        } },
        { tagebuch: {
          text: function (m) {
            var a = m.weg === "heimlich" ? "Heute habe ich zuerst heimlich Kisten genommen, weil ich mich geschämt habe, mehr zu brauchen. Dann habe ich es richtig gemacht und gefragt." :
              m.weg === "still" ? "Heute wollte ich nicht mehr verlangen als die anderen. Ich bin in die Blumenkiste gefallen. Dann haben wir zusammen neu verteilt." :
              m.weg === "fragen" ? "Heute haben wir alle gesagt, was wir wirklich brauchen. Es waren nicht bei allen zwei Kisten." :
              "Heute habe ich gesagt, dass ich mehr Kisten brauche, weil meine Aufgabe höher ist. Gold Standard war zuerst überrascht.";
            return a + " Gold Standard hat gemerkt, dass gleich nicht immer gerecht ist. Und am Abend habe ich die Lichterkette ganz oben aufgehängt.";
          },
          auswahl: [
            "Gleich ist nicht immer gerecht.",
            "Ich darf sagen, was ich brauche.",
            "Brauchen und wollen ist nicht dasselbe.",
            "Bevor man urteilt, lohnt es sich zu fragen, warum.",
            "Ein guter Plan denkt an alle."
          ]
        } },
        { ende: 1 }
      ]
    }
  });
})();
