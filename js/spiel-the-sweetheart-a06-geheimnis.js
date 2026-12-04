/* =====================================================================
   Sweethearts Abenteuer – Kapitel 6: «Das bleibt unter uns»
   Trust · secrets · responsibility. One day, four secrets:
     1. a surprise party for Gold Standard (a good secret: keep it)
     2. Charming Churro tells Sweetheart something personal (privacy)
     3. Dough Vinci broke Choc Noir's magnifying glass and asks him to say
        nothing (loyalty against responsibility)
     4. Biscoff Break gets mean notes and is afraid to tell anyone
        (a secret that is too heavy: get help from a grown-up)
   The format of this file is explained at the top of
   js/spiel-the-sweetheart-abenteuer.js.

   Challenge «schleichen»: carry the party things into the back room of the
   café, step by step, while Gold Standard is busy. When he turns round:
   stand still!

   Remembered for other adventures (g = D.merk):
     g.geheimnis = "hilfe"   went with Biscoff to a grown-up right away
                 | "spaet"   kept the promise first, then got help when it got worse
                 | "allein"  tried to find the writer alone first, then got help
     g.lupe = "dv" | "sh" | "spaet" | "still"   who told Choc Noir about the broken glass
                                                (Dough Vinci himself, Sweetheart, later, or nobody)
     g.churro_privat = true   Sweetheart kept what Churro told him to himself
   Refers to (always with a fallback): g.nichtich (Kapitel 3), g.gelacht (Kapitel 5).
   ===================================================================== */
(function () {
  "use strict";
  var AB = window.SH_ABENTEUER;
  if (!AB) return;

  var CAFE = "spiel/gs/ort-cafe.webp", BACKSTAGE = "spiel/cc/ort-backstage.webp", BUERO = "spiel/cn/ort-buero.webp",
    WERKSTATT = "spiel/cn/ort-werkstatt.webp", BIBLIOTHEK = "spiel/cn/ort-bibliothek.webp";

  /* ---------- the challenge: sneaking the party things into the back room ---------- */
  var DINGE = [
    { name: "die Girlande", bild: "spiel/gs/dinge/deko-lichterkette.webp", h: 36 },
    { name: "die Ballone", bild: null, h: 80 },
    { name: "die Torte", bild: "spiel/gs/dinge/kuchen.webp", h: 62 }
  ];
  var AUSREDEN = ["Äh … das ist ein sehr grosser Hut!", "Das ist … Kunst! Von Dough Vinci!", "Ich trainiere für einen Kuchenlauf!", "Ich trage nichts. Das trägt mich."];
  var START_X = 90, TUER_X = 700, SCHRITT = 46;
  var schleichen = {
    pfeile: "lr",
    start: function (api) {
      var t = api.team;
      t.x = START_X; t.n = 0; t.erwischt = 0; t.zustand = "arbeit"; t.bis = performance.now() + 2200; t.rede = null; t.redeBis = 0; t.fertig = false; t.schritt = 0;
      api.hinweis("→ oder tippen: ein Schritt. Wenn Gold Standard sich umdreht: stillhalten!");
    },
    taste: function (api, k) { if (k === "right" || k === "space") schritt(api); else if (k === "left") { var t = api.team; t.x = Math.max(START_X, t.x - SCHRITT); } },
    tippen: function (api) { schritt(api); },
    zeichne: function (api, now) {
      var c = api.ctx, t = api.team;
      takt(api, now);
      api.raum(CAFE, "tag");
      /* the back room door */
      api.box(TUER_X + 10, 300, 80, 256, 10, "#7A3B2E", 4);
      api.text("Hinter-", TUER_X + 50, 340, 14, "#FFF6E1"); api.text("zimmer", TUER_X + 50, 358, 14, "#FFF6E1");
      for (var i = 0; i < t.n; i++) api.text("✓", TUER_X + 32 + i * 18, 400, 20, "#8FB84E", true);
      /* Gold Standard behind the counter */
      var gx = 440, gy = 470;
      if (t.zustand === "arbeit") { bildAuf(api, "spiel/gs/gs-putzen.webp", gx, gy, 150); api.text("♪", gx + 70, gy - 150 + Math.sin(now / 300) * 5, 26, api.INK, true); }
      else if (t.zustand === "warnung") { api.figur("gs", 1, gx, gy, 160, true); api.box(gx - 30, gy - 210, 60, 40, 14, "#FFF6E1", 3); api.text("Hm?", gx, gy - 190, 18, api.INK, true); }
      else { api.figur("gs", 0, gx, gy, 160, false); api.box(gx - 22, gy - 214, 44, 44, 16, "#F2B632", 3); api.text("!", gx, gy - 191, 26, api.INK, true); }
      /* Sweetheart with the thing he carries */
      var d = DINGE[Math.min(t.n, DINGE.length - 1)], wackel = Math.sin(t.schritt * 1.7) * 3;
      if (!t.fertig) {
        api.sh("traegt", t.x, 560 - Math.abs(wackel), 140, false);
        if (d.bild) bildAuf(api, d.bild, t.x, 430 + wackel, d.h);
        else ballone(c, t.x, 420 + wackel, now);
      } else api.sh("jubelt", TUER_X - 40, 560, 140, false);
      /* top bar */
      api.box(150, 64, 500, 50, 16, "#FFF6E1", 4);
      api.text("Psst! Die Überraschung: " + t.n + " von " + DINGE.length + " im Hinterzimmer", 400, 89, 18, api.INK, true);
      if (t.rede && now < t.redeBis) {
        api.box(120, 128, 560, 84, 16, "#FFF6E1", 4);
        api.text(t.rede[0], 140, 152, 16, "#C5604F", false, "left");
        api.text(t.rede[1], 140, 184, 17, api.INK, false, "left");
      }
    },
    auto: function (api) { var t = api.team; t.n = DINGE.length; t.fertig = true; setTimeout(function () { api.fertig({ erwischt: 0 }); }, 300); }
  };
  function bildAuf(api, src, x, y, h) {
    var img = api.bild(src); if (!api.ready(img)) return;
    var w = h * img.naturalWidth / img.naturalHeight; api.ctx.drawImage(img, x - w / 2, y - h, w, h);
  }
  function ballone(c, x, y, now) {
    [["#E5483B", -22, 0], ["#5AA0C8", 0, -26], ["#F2B632", 22, 0]].forEach(function (b, i) {
      var bx = x + b[1] + Math.sin(now / 500 + i) * 3, by = y + b[2] - 40;
      c.strokeStyle = "#3A1D12"; c.lineWidth = 2; c.beginPath(); c.moveTo(bx, by + 22); c.lineTo(x, y + 20); c.stroke();
      c.fillStyle = b[0]; c.beginPath(); c.ellipse(bx, by, 18, 22, 0, 0, Math.PI * 2); c.fill(); c.stroke();
    });
  }
  function takt(api, now) {
    var t = api.team;
    if (t.fertig || now < t.bis) return;
    if (t.zustand === "arbeit") { t.zustand = "warnung"; t.bis = now + 850; }
    else if (t.zustand === "warnung") { t.zustand = "schaut"; t.bis = now + 1700; }
    else { t.zustand = "arbeit"; t.bis = now + 1500 + Math.random() * 1800; }
  }
  function schritt(api) {
    var t = api.team, now = performance.now();
    if (t.fertig || (t.rede && now < t.redeBis && t.zurueck)) return;
    if (t.zustand === "schaut") {
      t.erwischt++; t.zurueck = true;
      t.rede = [api.m.verraten ? "Gold Standard (hält sich die Augen zu)" : "Gold Standard", api.m.verraten ? "«Ich sehe nichts! Gar nichts! … Ist das eine Torte?»" : "«Sweetheart? Was trägst du da?»"];
      t.redeBis = now + 1600;
      setTimeout(function () { t.rede = ["Sweetheart", AUSREDEN[(t.erwischt - 1) % AUSREDEN.length]]; t.redeBis = performance.now() + 1500; t.x = START_X; t.zurueck = false; t.zustand = "arbeit"; t.bis = performance.now() + 2200; }, 1500);
      return;
    }
    t.x += SCHRITT; t.schritt++;
    if (t.x >= TUER_X - 10) {
      t.n++; t.x = START_X;
      if (t.n >= DINGE.length) {
        t.fertig = true; api.hinweis("Geschafft! Alles ist versteckt.");
        setTimeout(function () { api.fertig({ erwischt: t.erwischt }); }, 1200);
      } else api.hinweis(DINGE[t.n - 1].name.charAt(0).toUpperCase() + DINGE[t.n - 1].name.slice(1) + " ist drin. Jetzt " + DINGE[t.n].name + "!");
    }
  }

  /* ---------- the story ---------- */

  AB.add({
    id: "geheimnis", nr: 6, titel: "Das bleibt unter uns",
    thema: "Vertrauen · Geheimnisse · Verantwortung",
    frage: "Muss man ein Geheimnis immer für sich behalten?",
    bild: CAFE, dauer: "etwa 15 Minuten",
    text: "An einem einzigen Tag erzählen Sweetheart vier Freunde ein Geheimnis. Eins ist eine schöne Überraschung. Eins gehört nur der Person, die es erzählt. Und eins ist viel zu schwer, um es allein zu tragen.",
    start: "anfang",
    auto: { "0": [1, 0, 1, 1, 1, 0], "1": [2, 1, 0, 0, 1, 0, 0, 1], "2": [0, 2, 2, 2, 2, 2, 1, 2], "3": [1, 0, 3, 3, 1, 0, 1], "4": [0, 1, 1, 0, 0, 0, 0, 2] },
    spiele: { schleichen: schleichen },
    szenen: {
      anfang: [
        { musik: "froh" },
        { ort: CAFE, licht: "tag" }, { leute: [{ wer: "cc", x: 430, b: 1, flip: true }, { wer: "dv", x: 540, b: 1, flip: true }] }, { sx: 200 },
        { w: "*", t: "Morgens im Café. Gold Standard ist in der Küche. Charming Churro und Dough Vinci winken Sweetheart aufgeregt zu sich." },
        { w: "cc", m: 1, t: "Darling! Psst! Morgen ist das Café genau ein Jahr alt. Wir machen eine Überraschungsparty für Gold Standard!" },
        { w: "dv", m: 1, t: "Girlande, Ballone, eine Torte so hoch wie ich. Aber: Das bleibt unter uns. Kein Wort!" },
        { w: "sh", p: "jubelt", t: "Eine Überraschung! Ich sage nichts. Versprochen." },
        { stelle: { wer: "gs", x: 680, b: 0, flip: true } },
        { w: "gs", m: 2, t: "Was flüstert ihr denn da? Ihr flüstert nie. Das ist verdächtig." },
        { frage: "Was sagt Sweetheart?", wahl: [
          { t: "«Wir überlegen, welche Glace die beste ist.»", tun: [
            { w: "gs", m: 1, t: "Vanille. Ganz klar. Das ist keine Frage, das ist eine Tatsache." },
            { w: "*", t: "Gold Standard geht zufrieden zurück in die Küche. Churro zwinkert Sweetheart zu." },
            { setze: { tarnung: true } } ] },
          { t: "«Das ist eine Überraschung. Mehr sage ich nicht!»", tun: [
            { w: "gs", m: 2, t: "Eine Überraschung? Für wen? Für mich? Nein, sag nichts! Ich will es nicht wissen! … Ein bisschen schon." },
            { w: "*", t: "Gold Standard geht in die Küche. Er summt. Sehr laut." },
            { setze: { ehrlich: true } } ] },
          { t: "«Morgen gibt es eine Party für dich!»", tun: [
            { w: "*", t: "Es ist einfach herausgerutscht. Charming Churro schlägt beide Hände vors Gesicht." },
            { w: "cc", m: 3, t: "Darling!" },
            { w: "gs", m: 2, t: "Eine … Party? Was für eine Party? Ich habe nichts gehört. Ich habe absolut nichts gehört!" },
            { w: "gs", m: 1, t: "Und morgen bin ich trotzdem sehr überrascht. Versprochen." },
            { w: "sh", p: "erroetet", t: "Entschuldigung. Ich war so aufgeregt." },
            { setze: { verraten: true } } ] }
        ] },
        { weg: "gs" },
        { w: "dv", m: 0, t: "Okay. Die Sachen liegen draussen. Wir müssen sie ins Hinterzimmer bringen, ohne dass Gold Standard etwas merkt." },
        { w: "cc", m: 1, t: "Du bist der Kleinste und der Leiseste, Darling. Du schaffst das!" },
        { spiel: "schleichen" },
        { w: "*", t: function (m) { return (m.spiel_schleichen && m.spiel_schleichen.erwischt) ? "Alles ist im Hinterzimmer. Gold Standard hat ein paar sehr seltsame Ausreden gehört. Er hat nicht nachgefragt." : "Alles ist im Hinterzimmer. Gold Standard hat nichts gemerkt. Oder er tut sehr gut so."; } },
        { w: "cc", m: 1, t: "Perfekt. Dieses Geheimnis ist ein schönes Geheimnis. Es wird morgen ganz von allein ein Geschenk." },
        { szene: "churro" }
      ],

      churro: [
        { musik: "ruhig" },
        { ort: BACKSTAGE, licht: "tag" }, { leute: [{ id: "cc", bild: "spiel/sh/churro-erschoepft.webp", x: 560, h: 190 }] }, { sx: 260 },
        { w: "*", t: "Am Mittag sucht Sweetheart Charming Churro hinter der Bühne. Sie sitzt allein vor dem Spiegel." },
        { w: "cc", m: 3, t: "Oh. Sweetheart. Ich habe dich gar nicht kommen hören." },
        { w: "sh", p: "besorgt", t: "Ist alles gut? Du siehst müde aus." },
        { w: "cc", m: 3, t: "Kann ich dir etwas sagen? Aber nur dir." },
        { w: "cc", m: 3, t: "Gestern bei der Probe habe ich meinen Text vergessen. Mitten im Lied. Einfach weg. Und dann habe ich hier hinten geweint." },
        { w: "cc", m: 3, t: "Morgen soll ich an der Party singen. Ich habe Angst, dass es wieder passiert. Bitte erzähl das niemandem. Ich will nicht, dass mich alle anders ansehen." },
        { frage: "Was sagt Sweetheart?", wahl: [
          { t: "«Danke, dass du mir das sagst. Das bleibt bei mir.»", tun: [
            { w: "cc", m: 0, t: "Danke, Darling. Es tut gut, dass es jemand weiss. Und es nicht weitererzählt." } ] },
          { t: "«Sollen wir das Lied zusammen üben? Ganz ohne Publikum?»", tun: [
            { w: "cc", m: 1, t: "Ohne Publikum? Das habe ich noch nie gemacht. … Ja. Das wäre schön." },
            { w: "*", t: "Sie üben das Lied zweimal. Beim zweiten Mal fehlt nur noch ein Wort. Sweetheart summt es ihr leise vor." },
            { setze: { geuebt: true } } ] },
          { t: "«Das passiert allen mal. Sogar Gold Standard vergisst manchmal seine Liste.»", tun: [
            { w: "cc", m: 2, t: "Gold Standard? Seine Liste? Niemals!" },
            { w: "sh", p: "spricht", t: "Doch. Letzte Woche stand auf seinem Einkaufszettel nur «Dings»." },
            { w: "cc", m: 1, t: "Hahaha! «Dings»! … Danke, Darling. Das hilft." } ] }
        ] },
        { ort: CAFE, licht: "tag" }, { leute: [{ wer: "gs", x: 560, b: 0, flip: true }] }, { sx: 300 },
        { w: "gs", m: 0, t: "Sweetheart, sag mal: Was ist eigentlich mit Churro los? Sie ist so still heute. Das ist nicht normal. Churro ist nie still." },
        { frage: "Was antwortet Sweetheart?", wahl: [
          { t: "Alles erzählen: Text vergessen, geweint, Angst vor morgen.", tun: [
            { w: "sh", p: "spricht", t: "Sie hat gestern bei der Probe den Text vergessen und hinten geweint. Sie hat Angst vor morgen." },
            { w: "gs", m: 3, t: "Oh. Das wusste ich nicht. Die Arme." },
            { w: "*", t: "Später am Nachmittag sagt Gold Standard zu Churro: «Keine Sorge wegen dem Text, ich habe es gehört.» Churro wird ganz rot. Dann schaut sie Sweetheart an." },
            { w: "cc", m: 3, t: "Du hast es ihm erzählt? Ich habe doch gesagt: nur dir." },
            { frage: "Was macht Sweetheart?", wahl: [
              { t: "«Du hast recht. Das war nicht meine Geschichte. Es tut mir leid.»", tun: [
                { w: "cc", m: 0, t: "… Ich weiss, dass du helfen wolltest. Aber das nächste Mal fragst du mich zuerst, okay?" },
                { w: "sh", p: "entschuldigt", t: "Okay. Versprochen." },
                { setze: { privat_repariert: true } },
                { wert: "verantwortung", warum: "Sweetheart hat etwas weitererzählt, das nicht ihm gehörte. Er hat es zugegeben und versprochen, beim nächsten Mal zuerst zu fragen." } ] },
              { t: "«Ich wollte doch nur helfen!»", tun: [
                { w: "cc", m: 3, t: "Helfen ist schön. Aber es war MEINE Geschichte, Darling." },
                { w: "sh", p: "entschuldigt", t: "… Ja. Ich hätte dich fragen sollen. Es tut mir leid." },
                { setze: { privat_repariert: true } },
                { wert: "verantwortung", warum: "Zuerst wollte Sweetheart sich verteidigen. Dann hat er gemerkt, dass es Churros Geschichte war, nicht seine." } ] }
            ] } ] },
          { t: "«Das soll sie dir selbst erzählen, wenn sie möchte.»", tun: [
            { w: "gs", m: 2, t: "Hm. Ein Geheimnis also. In Ordnung. Ich frage sie selbst. Ganz sanft. Ohne Liste." },
            { setze: { privat: true } }, { merke: { churro_privat: true } },
            { wert: "respekt", warum: "Sweetheart hat Churros Geschichte bei ihr gelassen. Was jemand anvertraut, gehört der Person, die es erzählt." } ] },
          { t: "«Frag sie doch, ob sie etwas braucht. Sie freut sich bestimmt.»", tun: [
            { w: "gs", m: 1, t: "Gute Idee. Ich bringe ihr einen Tee. Mit Zitrone. Zitrone hilft immer." },
            { setze: { privat: true } }, { merke: { churro_privat: true } },
            { wert: "respekt", warum: "Sweetheart hat nichts verraten und Gold Standard trotzdem geholfen, für Churro da zu sein." } ] },
          { t: "«Nichts! Gar nichts! Alles bestens!»", tun: [
            { w: "gs", m: 2, t: "Du sagst «gar nichts» genau so wie ich, wenn ich etwas verstecke." },
            { w: "sh", p: "erroetet", t: "Also … es gibt etwas. Aber es ist Churros Sache. Frag sie selbst." },
            { setze: { privat: true } }, { merke: { churro_privat: true } } ] }
        ] },
        { szene: "lupe" }
      ],

      lupe: [
        { musik: "spannend" },
        { ort: BUERO, licht: "tag" }, { leute: [{ wer: "cn", x: 560, b: 2, flip: true }] }, { sx: 200 },
        { w: "*", t: "Am Nachmittag im Detektivbüro. Choc Noir kriecht auf dem Boden herum." },
        { w: "cn", m: 3, t: "Meine Lupe ist weg. MEINE Lupe. Ein Detektiv ohne Lupe ist wie … wie ein Detektiv ohne Lupe." },
        { w: "cn", m: 0, t: "Ich untersuche das. Gründlich. Wer war heute hier?" },
        { stelle: { wer: "dv", x: 330, b: 0 } },
        { w: "*", t: "Dough Vinci zieht Sweetheart in die Ecke. In seiner Jackentasche klirrt etwas." },
        { w: "dv", m: 3, t: "Psst. Ich war's. Ich wollte mit der Lupe Sonnenlicht auf meine Farben lenken. Für Kunst! Dann ist sie runtergefallen. Das Glas ist kaputt." },
        { w: "dv", m: 3, t: "Bitte sag nichts. Er bringt mich um. Also, nicht wirklich. Aber er schaut mich eine Woche lang so an." },
        { wenn: function (m, g) { return !!g.nichtich; }, dann: [
          { w: "sh", p: "denkt", t: function (m, g) { return g.nichtich === "nie" ? "Das kenne ich. Beim Farbtopf im Atelier habe ich auch nichts gesagt. Es hat sich lange schwer angefühlt." : "Das kenne ich. Beim Farbtopf im Atelier war ich es. Es zu sagen war schwer. Aber danach war es leichter."; } }
        ] },
        { frage: "Was macht Sweetheart?", wahl: [
          { t: "«Sag du es ihm. Ich komme mit, wenn du willst.»", tun: [
            { setze: { lupe: "dv" } }, { merke: { lupe: "dv" } },
            { w: "dv", m: 2, t: "Mitkommen? Du würdest neben mir stehen? Während er mich so anschaut?" },
            { w: "sh", p: "mutig", t: "Ja." },
            { w: "dv", m: 3, t: "Choc Noir … der Fall ist gelöst. Ich war's. Das Glas ist kaputt. Es tut mir leid." },
            { w: "cn", m: 3, t: "…" },
            { w: "cn", m: 0, t: "Ein Geständnis. Das ist selten. Ich bin trotzdem sauer. Mindestens bis morgen." },
            { w: "dv", m: 0, t: "Ich kaufe dir ein neues Glas. Und ich male dir einen Rahmen dazu. Einen schönen." },
            { wert: "verlaesslichkeit", warum: "Sweetheart hat Dough Vinci nicht verraten und ihn trotzdem nicht allein gelassen. Er ist mitgegangen, als es schwer war." } ] },
          { t: "Choc Noir selbst sagen, was passiert ist.", tun: [
            { setze: { lupe: "sh" } }, { merke: { lupe: "sh" } },
            { w: "sh", p: "spricht", t: "Choc Noir, du musst nicht weitersuchen. Die Lupe ist runtergefallen. Dough Vinci wollte es dir nicht sagen, weil er Angst hatte." },
            { w: "dv", m: 3, t: "Sweetheart! Ich habe dir vertraut!" },
            { w: "cn", m: 0, t: "Danke für die Information. Dough Vinci … wir reden. Später." },
            { w: "*", t: "Dough Vinci schaut Sweetheart nicht mehr an. Es fühlt sich nicht gut an. Aber auch nicht ganz falsch." },
            { w: "sh", p: "entschuldigt", t: "Dough Vinci, ich wollte dich nicht verraten. Aber Choc Noir hat überall gesucht. Ich hätte dich zuerst fragen sollen, ob du es selbst sagen willst." },
            { w: "dv", m: 0, t: "… Ja. Das hättest du. Aber vielleicht hätte ich es auch selbst sagen sollen." },
            { wert: "ehrlichkeit", warum: "Sweetheart hat die Wahrheit gesagt, damit Choc Noir nicht weiter im Dunkeln sucht. Und er hat gemerkt, dass man dabei auch an den anderen denken muss." } ] },
          { t: "Nichts sagen. Versprochen ist versprochen.", tun: [
            { setze: { lupe: "still" } }, { merke: { lupe: "still" } },
            { w: "sh", p: "besorgt", t: "Okay. Ich sage nichts." },
            { w: "cn", m: 0, t: "Hm. Spuren am Fenster. Kaffeeflecken. Biscoff war heute Morgen hier. Biscoff …" },
            { w: "sh", p: "besorgt", t: "Oh nein. Jetzt denkt er, es war Biscoff." },
            { frage: "Choc Noir verdächtigt Biscoff. Was jetzt?", wahl: [
              { t: "«Es war nicht Biscoff.» Und Dough Vinci anschauen.", tun: [
                { w: "dv", m: 3, t: "… Okay, okay. Ich war's. Biscoff war es nicht. Es tut mir leid, Choc Noir." },
                { w: "cn", m: 0, t: "Ein Geständnis. Spät, aber vollständig. Ich bin trotzdem sauer. Bis morgen. Mindestens." },
                { setze: { lupe: "spaet" } }, { merke: { lupe: "spaet" } },
                { wert: "fairness", warum: "Sweetheart wollte sein Versprechen halten. Aber als Biscoff unschuldig verdächtigt wurde, hat er nicht mehr geschwiegen." } ] },
              { t: "Weiter schweigen.", tun: [
                { w: "*", t: "Sweetheart sagt nichts. Choc Noir schreibt «Biscoff?» auf einen Zettel und pinnt ihn an die Wand. Das Fragezeichen ist sehr gross." },
                { setze: { verdacht: true } } ] }
            ] } ] },
          { t: "«Lass uns das Glas zuerst flicken. Dann sagen wir es ihm zusammen.»", tun: [
            { setze: { lupe: "dv" } }, { merke: { lupe: "dv" } },
            { w: "*", t: "Sie versuchen, das Glas mit Leim zu flicken. Es sieht aus wie ein Spinnennetz." },
            { w: "cn", m: 2, t: "Was macht ihr da? … Ist das meine Lupe? Mit einem Spinnennetz?" },
            { w: "dv", m: 3, t: "Ich war's. Sie ist runtergefallen. Wir wollten sie flicken, bevor wir es dir sagen." },
            { w: "cn", m: 0, t: "Ein Detektiv sieht alles. Auch geflickte Lupen. … Aber danke, dass ihr es sagt. Ich bin trotzdem sauer. Bis morgen." },
            { wert: "verantwortung", warum: "Sweetheart hat Dough Vinci geholfen, den Schaden wiedergutzumachen und es dann trotzdem zu sagen." } ] }
        ] },
        { szene: "biscoff" }
      ],

      biscoff: [
        { musik: "traurig" },
        { ort: WERKSTATT, licht: "abend" }, { leute: [{ id: "bbk", bild: "spiel/bb/biscoff-traurig-kiste.webp", x: 540, h: 180 }] }, { sx: 260 },
        { w: "*", t: "Am Abend kommt Sweetheart an Biscoffs Werkstatt vorbei. Biscoff sitzt auf einer Kiste. Er hält einen zerknitterten Zettel." },
        { w: "sh", p: "besorgt", t: "Biscoff? Was ist das für ein Zettel?" },
        { w: "bb", m: 3, t: "Nichts. Also … Seit einer Woche liegt jeden Morgen so ein Zettel in meinem Werkzeugkasten." },
        { w: "*", t: "Auf dem Zettel steht: «Tollpatsch. Bleib weg vom Fest. Sonst …»" },
        { w: "bb", m: 3, t: "Ich weiss nicht, wer das schreibt. Wenn ich es jemandem erzähle, wird es bestimmt schlimmer." },
        { w: "bb", m: 3, t: "Bitte versprich mir, dass du es niemandem sagst. Niemandem. Versprochen?" },
        { inneres: {
          frage: "Biscoff wartet auf ein Versprechen.",
          gedanken: [
            { name: "Treue", farbe: "#E08A4A", t: "Er vertraut mir. Ein guter Freund verrät nichts. Oder?" },
            { name: "Angst", farbe: "#749CBE", t: "Was, wenn es wirklich schlimmer wird, wenn wir etwas sagen?" },
            { name: "Sorge", farbe: "#D97B8A", t: "Seit einer Woche. Jeden Morgen. Das hört nicht von allein auf." },
            { name: "Hilflosigkeit", farbe: "#8C6BB1", t: "Ich weiss nicht, was ich tun soll. Ich bin doch auch nur ein Keks." },
            { name: "Mut", farbe: "#3D6FD1", t: "Manche Geheimnisse sind zu schwer für zwei Kekse allein." }
          ],
          schluss: "Eine Überraschung darf man für sich behalten. Und was jemand Persönliches erzählt, gehört ihm. Aber wenn jemandem wehgetan wird, ist es kein Geheimnis zum Behalten. Dann braucht es Hilfe."
        } },
        { frage: "Was sagt Sweetheart?", wahl: [
          { t: "«Das ist zu schwer für uns zwei. Lass uns zusammen zu einer Erwachsenen gehen.»", tun: [
            { setze: { weg: "hilfe" } }, { merke: { geheimnis: "hilfe" } },
            { w: "bb", m: 2, t: "Aber du hast doch gesagt … ich meine, ich wollte doch, dass du …" },
            { w: "sh", p: "mutig", t: "Ich gehe mit dir. Ich lasse dich nicht allein damit. Das ist kein Verrat. Das ist Hilfe." },
            { w: "bb", m: 3, t: "… Okay. Aber du redest zuerst." },
            { szene: "erwachsen" } ] },
          { t: "«Versprochen. Ich sage nichts.»", tun: [
            { setze: { weg: "spaet" } }, { merke: { geheimnis: "spaet" } },
            { w: "bb", m: 0, t: "Danke. Du bist ein echter Freund." },
            { w: "*", t: "In der Nacht kann Sweetheart nicht schlafen. Er denkt an den Zettel." },
            { szene: "schlimmer" } ] },
          { t: "«Ich finde heraus, wer das schreibt. Wie ein Detektiv!»", tun: [
            { setze: { weg: "allein" } }, { merke: { geheimnis: "allein" } },
            { w: "bb", m: 2, t: "Du? Allein? Aber nicht Choc Noir fragen, ja? Niemand soll es wissen." },
            { w: "*", t: "Sweetheart versteckt sich am nächsten Morgen hinter einem Fass vor der Werkstatt. Er wartet. Und wartet." },
            { w: "*", t: "Er sieht nur einen Schatten, der schnell wegrennt. Im Werkzeugkasten liegt ein neuer Zettel." },
            { szene: "schlimmer" } ] }
        ] }
      ],

      schlimmer: [
        { musik: "spannend" },
        { ort: WERKSTATT, licht: "tag" }, { leute: [{ id: "bbk", bild: "spiel/bb/biscoff-traurig-kiste.webp", x: 540, h: 180 }] }, { sx: 260 },
        { w: "*", t: "Am nächsten Morgen. Auf dem neuen Zettel steht: «Du gehörst nicht zu ihnen. Bleib heute zu Hause.»" },
        { w: "bb", m: 3, t: "Ich gehe nicht an die Party. Ich bleibe hier. Dann hört es vielleicht auf." },
        { w: "sh", p: "besorgt", t: function (m) { return m.weg === "allein" ? "Ich habe es allein versucht. Ich habe es nicht geschafft. Das ist kein Fall für einen Keks allein." : "Ich habe es versprochen. Aber jetzt geht Biscoff nicht einmal mehr an die Party. Es ist schlimmer geworden, nicht besser."; } },
        { frage: "Was macht Sweetheart jetzt?", wahl: [
          { t: "«Biscoff, ich halte dieses Versprechen nicht mehr. Wir holen Hilfe. Zusammen.»", tun: [
            { w: "bb", m: 3, t: "Du hast es versprochen …" },
            { w: "sh", p: "entschuldigt", t: "Ich weiss. Aber ich habe dir auch versprochen, dein Freund zu sein. Und ein Freund lässt dich damit nicht allein." },
            { w: "bb", m: 3, t: "… Ich bin so müde davon, Sweetheart. Okay. Gehen wir." },
            { szene: "erwachsen" } ] },
          { t: "«Wir gehen zu Choc Noir. Und dann zusammen zu einer Erwachsenen.»", tun: [
            { stelle: { wer: "cn", x: 380, b: 2 } },
            { w: "cn", m: 0, t: "Zettel. Jeden Tag. Drohungen. Das ist kein Fall für Detektive. Das ist ein Fall für Erwachsene. Ich komme mit." },
            { w: "bb", m: 3, t: "Ihr kommt beide mit? … Okay." },
            { szene: "erwachsen" } ] }
        ] }
      ],

      erwachsen: [
        { musik: "ruhig" },
        { ort: BIBLIOTHEK, licht: "tag" }, { leute: [{ wer: "bb", x: 420, b: 0, flip: true }] }, { sx: 280 },
        { w: "*", t: "Wem vertraut Biscoff? Sweetheart fragt ihn das. Biscoff überlegt lange." },
        { frage: "Zu wem gehen sie?", wahl: [
          { t: "Zur Bibliothekarin. Sie hört immer zu.", tun: [{ setze: { wer: "die Bibliothekarin" } }] },
          { t: "Zu Biscoffs Grosi. Sie kennt ihn am besten.", tun: [{ setze: { wer: "Biscoffs Grosi" } }] },
          { t: "Zur Bürgermeisterin. Sie kennt alle in der Stadt.", tun: [{ setze: { wer: "die Bürgermeisterin" } }] }
        ] },
        { w: "*", t: function (m) { return "Sweetheart und Biscoff erzählen alles. " + m.wer.charAt(0).toUpperCase() + m.wer.slice(1) + " hört ganz ruhig zu. Sie liest die Zettel."; } },
        { w: "*", t: "«Danke, dass ihr gekommen seid. Das war mutig. Und richtig. So etwas müsst ihr nicht allein lösen. Darum kümmern sich jetzt Erwachsene.»" },
        { w: "*", t: "Zwei Tage später wissen alle, wer die Zettel geschrieben hat: ein paar ältere Kekse vom Hafen. Sie müssen sich bei Biscoff entschuldigen. Es kommen keine Zettel mehr." },
        { w: "bb", m: 0, t: "Ich dachte, es wird schlimmer, wenn ich es sage. Es ist besser geworden." },
        { w: "bb", m: 1, t: function (m) { return m.weg === "hilfe" ? "Danke, dass du mich nicht allein gelassen hast. Auch nicht, als ich dich darum gebeten habe." : "Danke, dass du dein Versprechen gebrochen hast. Das klingt komisch. Aber es stimmt."; } },
        { wert: "mut", warum: function (m) { return m.weg === "hilfe" ? "Sweetheart hat sofort gemerkt, dass dieses Geheimnis zu schwer war. Er ist mit Biscoff zu einer Erwachsenen gegangen." : "Sweetheart hat zuerst geschwiegen. Als es schlimmer wurde, hat er Hilfe geholt. Hilfe holen ist kein Verrat."; } },
        { wert: "zivilcourage", warum: "Er ist für Biscoff eingestanden, obwohl Biscoff Angst hatte und obwohl er nicht wusste, wer hinter den Zetteln steckt." },
        { szene: "party" }
      ],

      party: [
        { musik: "fest" },
        { ort: CAFE, licht: "abend" },
        { leute: [{ wer: "cc", x: 300, b: 1 }, { wer: "dv", x: 400, b: 1 }, { wer: "cn", x: 500, b: 0, flip: true }, { wer: "bb", x: 600, b: 1, flip: true }] }, { sx: 170 },
        { w: "*", t: "Am Abend im Café. Das Licht ist aus. Alle sind ganz still. Die Tür geht auf." },
        { stelle: { wer: "gs", x: 700, b: 2, flip: true } },
        { w: "*", t: "«ÜBERRASCHUNG!»" },
        { w: "gs", m: 2, t: function (m) { return m.verraten ? "Eine Party? Für mich? Das hätte ich NIE gedacht! … Okay, ich wusste es. Aber ich bin trotzdem überrascht. Weil ihr alle da seid." : "Für … mich? Ein Jahr Café? Ihr habt daran gedacht? Und ich habe NICHTS gemerkt?"; } },
        { w: "dv", m: 1, t: "Doch. Ein paar sehr komische Hüte vielleicht." },
        { w: "cc", m: 1, t: function (m) { return m.geuebt ? "Und jetzt … ein Lied. Ich habe geübt. Mit jemandem, der nichts verraten hat." : "Und jetzt ein Lied. Aber nicht allein. Singt ihr mit? Dann ist es egal, wenn ich ein Wort vergesse."; } },
        { w: "*", t: "Charming Churro singt. Bei der zweiten Strophe fehlt ihr ein Wort. Alle singen es einfach mit. Niemand lacht. Churro strahlt." },
        { wenn: function (m) { return m.lupe === "dv" || m.lupe === "sh" || m.lupe === "spaet"; }, dann: [
          { w: "cn", m: 1, t: "Und Dough Vinci hat mir eine neue Lupe geschenkt. Mit einem Rahmen voller Fingerabdrücke. Sehr detektivisch." }
        ], sonst: [
          { w: "cn", m: 0, t: "Ich habe übrigens einen Verdächtigen im Fall der Lupe. Biscoff, wir müssen reden." },
          { w: "bb", m: 2, t: "Was? Ich? Ich habe nur meinen Kaffee neben dein Fenster gestellt!" },
          { w: "dv", m: 3, t: "… Es war nicht Biscoff. Ich war's. Es tut mir leid. Ich hätte es sofort sagen sollen." },
          { w: "cn", m: 0, t: "Fall gelöst. Spät. Ich bin sauer. Aber Biscoff, entschuldige den Verdacht." },
          { w: "sh", p: "entschuldigt", t: "Ich wusste es auch. Ich habe geschwiegen, weil ich es versprochen hatte. Dabei wurde Biscoff verdächtigt." }
        ] },
        { w: "bb", m: 1, t: "Und ich bin da. Ich hätte fast gefehlt." },
        { w: "gs", m: 1, t: "Ihr seid die beste Überraschung, die ein Café haben kann." },
        { wenn: function (m) { return m.privat || m.privat_repariert; }, dann: [
          { wert: "verlaesslichkeit", warum: function (m) { return m.privat ? "Sweetheart hat für sich behalten, was Churro ihm anvertraut hat. Auf ihn kann man zählen." : "Sweetheart hat erlebt, wie es sich anfühlt, wenn ein Vertrauen gebrochen wird, und wie man es wieder aufbaut."; } }
        ] },
        { szene: "augen" }
      ],

      augen: [
        { musik: "ruhig" },
        { augen: {
          titel: "Vier Geheimnisse, vier Gefühle.",
          seiten: [
            ["cc", 3, "Ich wollte nicht, dass mich alle anders ansehen. Ich bin doch die, die immer strahlt. Es hat gutgetan, dass einer es weiss und es bei sich behält."],
            ["dv", 3, "Ich hatte Angst, dass Choc Noir nie mehr mit mir redet. Darum wollte ich, dass Sweetheart schweigt. Dabei war das Schweigen das Schwerste."],
            ["bb", 3, "Ich dachte, wenn ich es erzähle, wird es schlimmer. Ich habe mich geschämt, obwohl ich gar nichts falsch gemacht habe."],
            ["sh", "denkt", "Ich dachte, ein guter Freund verrät nie etwas. Jetzt weiss ich: Es kommt darauf an, was für ein Geheimnis es ist."]
          ],
          schluss: "Eine Überraschung macht Freude. Etwas Persönliches gehört dem, der es erzählt. Aber ein Geheimnis, bei dem jemandem wehgetan wird, darf und soll man einer erwachsenen Vertrauensperson erzählen."
        } },
        { szene: "schluss" }
      ],

      schluss: [
        { musik: "froh" },
        { tagebuch: {
          text: function (m) {
            var a = "Heute hat mir fast jeder ein Geheimnis erzählt. Die Party für Gold Standard war ein schönes Geheimnis. ";
            a += m.privat ? "Was Churro mir erzählt hat, bleibt bei mir. " : "Churros Geschichte habe ich weitererzählt. Das war nicht meine. Ich habe mich entschuldigt. ";
            a += m.weg === "hilfe" ? "Und Biscoff bekam gemeine Zettel. Wir sind sofort zusammen zu einer Erwachsenen gegangen." : "Und Biscoff bekam gemeine Zettel. Zuerst habe ich versprochen zu schweigen. Als es schlimmer wurde, habe ich das Versprechen gebrochen und Hilfe geholt.";
            return a;
          },
          auswahl: [
            "Eine Überraschung ist ein schönes Geheimnis.",
            "Was mir jemand anvertraut, gehört ihm.",
            "Hilfe holen ist kein Verrat.",
            "Manche Geheimnisse sind zu schwer für Kinder allein.",
            "Man kann jemanden nicht verraten und trotzdem nicht schweigen."
          ]
        } },
        { ende: 1 }
      ]
    }
  });
})();
