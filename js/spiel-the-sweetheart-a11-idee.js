/* =====================================================================
   Sweethearts Abenteuer – Kapitel 11: «Meine Idee!»
   Recognition and honesty. Sweetheart and Gold Standard invent the new
   festival cookie together (the challenge: catch ideas in the «Ideen-
   Topf»). Gold Standard bakes it a hundred times. At the festival the
   mayor praises only him, and he says nothing. Whose idea was it? A bit
   everybody's – that is the point. The format of this file is explained
   at the top of js/spiel-the-sweetheart-abenteuer.js.

   Remembered for other adventures (g = D.merk):
     g.idee = "laut" | "leise" | "geteilt" | "still"
              (shouted «my idea!», told Gold Standard quietly, shared the
              credit in front of everybody, said nothing)
     g.idee_repariert = true when he made up for it afterwards
   Refers to: g.draussen (Kapitel 2), g.geruecht (Kapitel 10), g.partei (Kapitel 9),
   always with a fallback.
   ===================================================================== */
(function () {
  "use strict";
  var AB = window.SH_ABENTEUER;
  if (!AB) return;

  var CAFE = "spiel/gs/ort-cafe.webp", PLATZ = "spiel/cn/ort-festplatz.webp", NACHT = "spiel/cn/ort-festplatz-nacht.webp";

  function zeilen(api, txt, x, y, breite, size, farbe, mitte) {
    var c = api.ctx, worte = String(txt).split(" "), line = "", out = [];
    c.font = "700 " + size + "px Andika, Verdana, sans-serif";
    worte.forEach(function (w) {
      var test = line ? line + " " + w : w;
      if (c.measureText(test).width > breite && line) { out.push(line); line = w; } else line = test;
    });
    if (line) out.push(line);
    out.forEach(function (l, i) { api.text(l, mitte ? x + breite / 2 : x, y + i * (size + 5), size, farbe || api.INK, false, mitte ? "center" : "left"); });
    return out.length;
  }

  /* ---------- the challenge: «Der Ideen-Topf» ---------- */
  var IDEEN = [
    { wer: "sh", t: "Ein Cookie in Herzform" },
    { wer: "gs", t: "Ein knuspriger Rand" },
    { wer: "bb", t: "Mit Senf!", witz: "Biscoff ruft durchs Fenster: «War nur ein Vorschlag!»" },
    { wer: "sh", t: "Eine Überraschung in der Mitte" },
    { wer: "gs", t: "Mit Honig-Glanz" },
    { wer: "bb", t: "Mit eingebautem Propeller", witz: "Der Propeller-Cookie fliegt davon. Biscoff winkt ihm nach." },
    { wer: "sh", t: "Zum Teilen, für zwei" },
    { wer: "gs", t: "Hundert Mal gleich gut" },
    { wer: "bb", t: "Mit Kaffee-Explosion", witz: "BLUBB. Gold Standard wischt sich den Kaffee von der Nase." }
  ];
  var FARBE = { sh: "#F59AB5", gs: "#F2B632", bb: "#C9A27E" };
  var WER = { sh: "Sweetheart", gs: "Gold Standard", bb: "Biscoff (durchs Fenster)" };
  var ZIEL = 6, FELD = 570;

  var topf = {
    pfeile: "lr",
    start: function (api) {
      var t = api.team;
      t.x = FELD / 2; t.blasen = []; t.drin = []; t.naechste = 0; t.spawn = 0; t.last = 0; t.fertig = false;
      api.hinweis("← → den Topf bewegen. Fang gute Ideen auf!");
    },
    taste: function (api, k) {
      var t = api.team;
      if (k === "left") t.x = Math.max(70, t.x - 36);
      if (k === "right") t.x = Math.min(FELD - 70, t.x + 36);
    },
    tippen: function (api, x) { api.team.ziel = Math.max(70, Math.min(FELD - 70, x)); },
    zeichne: function (api, now) {
      var c = api.ctx, t = api.team, dt = t.last ? Math.min(0.05, (now - t.last) / 1000) : 0;
      t.last = now;
      if (t.ziel !== undefined) { var d = t.ziel - t.x; t.x += Math.max(-420 * dt, Math.min(420 * dt, d)); if (Math.abs(d) < 3) t.ziel = undefined; }
      // new ideas
      if (!t.fertig && now > t.spawn) {
        var idee = IDEEN[t.naechste % IDEEN.length]; t.naechste++;
        t.blasen.push({ i: idee, x: 90 + Math.random() * (FELD - 180), y: -30, v: 70 + Math.random() * 30 });
        t.spawn = now + 1250;
      }
      api.raum(CAFE, "tag");
      c.fillStyle = "rgba(58,29,18,0.45)"; c.fillRect(0, 0, api.W, api.H);
      // the side panel
      api.box(FELD + 10, 12, 790 - FELD - 10, 576, 16, "#FFF6E1", 3);
      api.text("Im Topf", FELD + 115, 38, 20, api.INK, true);
      t.drin.forEach(function (b, n) {
        api.box(FELD + 22, 60 + n * 58, 186, 50, 12, FARBE[b.wer], 2);
        zeilen(api, b.t, FELD + 32, 78 + n * 58, 166, 13);
      });
      api.text(t.drin.length + " von " + ZIEL + " Ideen", FELD + 115, 420, 17, api.INK);
      [["sh", "Sweetheart"], ["gs", "Gold Standard"], ["bb", "Biscoff"]].forEach(function (p, n) {
        c.fillStyle = FARBE[p[0]]; c.beginPath(); c.arc(FELD + 36, 460 + n * 34, 10, 0, Math.PI * 2); c.fill(); c.strokeStyle = api.INK; c.lineWidth = 2; c.stroke();
        api.text(p[1], FELD + 54, 461 + n * 34, 14, api.INK, false, "left");
      });
      // falling ideas
      t.blasen.forEach(function (b) {
        b.y += b.v * dt;
        c.font = "700 15px Andika, Verdana, sans-serif";
        var w = Math.min(230, c.measureText(b.i.t).width + 30);
        b.w = w;
        api.box(b.x - w / 2, b.y - 24, w, 48, 22, FARBE[b.i.wer], 3);
        api.text(b.i.t, b.x, b.y - 4, 15, api.INK);
        api.text(b.i.wer === "sh" ? "Sweetheart" : b.i.wer === "gs" ? "Gold Standard" : "Biscoff", b.x, b.y + 14, 11, "#5E3A22");
        if (!b.weg && b.y > 470 && b.y < 520 && Math.abs(b.x - t.x) < 62) {
          b.weg = true;
          if (b.i.witz) api.hinweis(b.i.witz);
          else if (!t.fertig && !t.drin.some(function (q) { return q.t === b.i.t; })) {
            t.drin.push({ wer: b.i.wer, t: b.i.t });
            if (t.drin.length >= ZIEL) ende(api);
          }
        }
        if (b.y > 640) b.weg = true;
      });
      t.blasen = t.blasen.filter(function (b) { return !b.weg; });
      // the pot
      c.fillStyle = "#8A5A35"; c.strokeStyle = api.INK; c.lineWidth = 4;
      c.beginPath(); c.moveTo(t.x - 80, 500); c.lineTo(t.x + 80, 500); c.lineTo(t.x + 64, 580); c.lineTo(t.x - 64, 580); c.closePath(); c.fill(); c.stroke();
      api.box(t.x - 92, 488, 184, 20, 10, "#5E3A22", 3);
      api.text("Ideen-Topf", t.x, 545, 16, "#FFF6E1", true);
    },
    auto: function (api) {
      var t = api.team;
      t.drin = IDEEN.filter(function (i) { return !i.witz; }).map(function (i) { return { wer: i.wer, t: i.t }; });
      ende(api);
    }
  };
  function ende(api) {
    var t = api.team;
    if (t.fertig) return;
    t.fertig = true; t.blasen = [];
    api.hinweis("Der Topf ist voll!");
    setTimeout(function () {
      api.fertig({ sh: t.drin.filter(function (b) { return b.wer === "sh"; }).length, gs: t.drin.filter(function (b) { return b.wer === "gs"; }).length });
    }, 1200);
  }
  function anteile(m) {
    var r = m.spiel_topf || { sh: 3, gs: 3 };
    return "Im Topf liegen " + r.sh + (r.sh === 1 ? " Idee" : " Ideen") + " von Sweetheart und " + r.gs + (r.gs === 1 ? " Idee" : " Ideen") + " von Gold Standard. Und ein bisschen Senf am Rand.";
  }
  function gsMerktSelbst(m, g) { return g.draussen === "fragen" || g.draussen_repariert || g.geruecht === "korrigiert" || g.geruecht === "gefragt"; }

  /* ---------- the story ---------- */
  AB.add({
    id: "idee", nr: 11, titel: "Meine Idee!",
    thema: "Anerkennung · Ehrlichkeit · Teilen",
    frage: "Wem gehört eine Idee, die zwei zusammen hatten?",
    bild: CAFE, dauer: "etwa 12 Minuten",
    text: "Gold Standard braucht einen neuen Cookie fürs Fest. Zusammen mit Sweetheart erfindet er den «Herzklopfer». Am Fest wird nur einer gelobt. Und der sagt nichts.",
    start: "anfang",
    auto: { "0": [1], "1": [0, 0], "2": [2], "3": [3, 0], "4": [3, 1] },
    spiele: { topf: topf },
    szenen: {
      anfang: [
        { musik: "froh" },
        { ort: CAFE, licht: "tag" }, { leute: [{ wer: "gs", x: 500, b: 3, flip: true }] }, { sx: 260 },
        { w: "*", t: "Drei Tage vor dem Fest. Gold Standard sitzt im Café und starrt auf ein leeres Blatt." },
        { w: "gs", m: 3, t: "Die Bürgermeisterin will einen neuen Fest-Cookie. Einen, den es noch nie gab. Und mir fällt NICHTS ein." },
        { w: "gs", m: 3, t: "Ich, Gold Standard. Ohne Idee. Das ist, als hätte die Sonne keinen Plan." },
        { w: "sh", p: "spricht", t: "Wir können zusammen überlegen. Jeder sagt einfach, was ihm einfällt." },
        { w: "gs", m: 1, t: "Ein Ideen-Topf! Alles hinein, sortiert wird später. Los!" },
        { spiel: "topf" },
        { w: "*", t: function (m) { return anteile(m); } },
        { stelle: { wer: "gs", b: 2 } },
        { w: "gs", m: 1, t: "Ein Herz-Cookie zum Teilen! Mit knusprigem Rand und einer Überraschung in der Mitte! Sweetheart, das ist es!" },
        { w: "sh", p: "jubelt", t: "Das ist UNSER Cookie!" },
        { w: "gs", m: 1, t: "Ich backe heute Nacht. So lange, bis er perfekt ist." },
        { szene: "probe" }
      ],

      probe: [
        { musik: "froh" },
        { ort: CAFE, licht: "tag" },
        { leute: [{ wer: "gs", x: 420, b: 3, flip: true }, { wer: "cc", x: 600, b: 1, flip: true }, { wer: "dv", x: 720, b: 0, flip: true }] }, { sx: 160 },
        { w: "*", t: "Am nächsten Morgen. Gold Standard hat Mehl auf der Nase und Ringe unter den Augen." },
        { erkunden: {
          ziel: "Schau dich im Café um.",
          punkte: [
            { id: "gs", x: 420, name: "mit Gold Standard reden", t: [
              { w: "gs", m: 3, t: "Hundert Bleche. Siebenundneunzig waren nichts. Zwei waren fast gut." },
              { w: "gs", m: 1, t: "Und das hundertste ist PERFEKT. Probier!" },
              { w: "*", t: "Sweetheart beisst hinein. Knusprig. Und in der Mitte: eine warme Honig-Überraschung." },
              { w: "sh", p: "jubelt", t: "Mmmh! Das ist genau so, wie wir es uns gedacht haben!" }
            ] },
            { id: "karte", x: 290, name: "die Rezeptkarte ansehen", markY: 360, t: [
              { w: "*", t: "Auf der Theke liegt eine schöne Karte mit goldener Schrift: «Der Herzklopfer. Ein Rezept von Gold Standard.»" },
              { w: "sh", p: "denkt", t: "Ein Rezept von Gold Standard. Das stimmt ja auch. Das Rezept ist von ihm." },
              { w: "sh", p: "denkt", t: "Aber die Idee? Hm. Vielleicht schreibt er das noch dazu." },
              { setze: { karte: true } }
            ] },
            { id: "cc", x: 600, name: "mit Charming Churro reden", t: [
              { w: "cc", m: 1, t: "Ich habe ihm den Namen geschenkt: «Herzklopfer»! Weil das Herz klopft, wenn man die Überraschung findet." },
              { w: "cc", m: 2, t: "Mir ist egal, ob man weiss, dass der Name von mir ist. Fast egal. Ein kleines bisschen." }
            ] },
            { id: "dv", x: 720, name: "mit Dough Vinci reden", t: [
              { w: "dv", m: 2, t: "Ein Herz-Cookie? Ich habe letztes Jahr ein Herz gemalt. Also eigentlich ist das MEINE Idee." },
              { stelle: { wer: "cn", x: 520, b: 3 } },
              { w: "cn", m: 1, t: "Ein Herz gemalt zu haben, ist keine Cookie-Idee. Sonst wäre jeder, der einen Kreis malt, der Erfinder der Pizza." },
              { w: "dv", m: 3, t: "… Das ist ein guter Punkt. Ich hasse gute Punkte." },
              { weg: "cn" }
            ] }
          ],
          fertig: function (m) { return m._v_gs && m._v_karte ? [{ szene: "fest" }] : null; }
        } }
      ],

      fest: [
        { musik: "fest" },
        { ort: PLATZ, licht: "tag" },
        { leute: [{ wer: "gs", x: 440, b: 2 }, { wer: "cc", x: 580, b: 1, flip: true }, { wer: "dv", x: 680, b: 1, flip: true }, { wer: "bb", x: 300, b: 2 }] }, { sx: 150 },
        { w: "*", t: "Am Fest. Vor Gold Standards Stand ist eine lange Schlange. Alle wollen einen Herzklopfer." },
        { w: "*", t: "Die Bürgermeisterin steigt auf die Bühne: «Was für eine Idee, Gold Standard! Ein Cookie zum Teilen, in Herzform, mit einer Überraschung! Sie sind ein Genie!»" },
        { w: "gs", m: 1, t: "Danke! Danke vielmals! Ich … äh … danke!" },
        { w: "*", t: "Alle klatschen. Gold Standard strahlt. Er schaut kurz zu Sweetheart. Dann schaut er schnell wieder weg." },
        { inneres: {
          frage: "Alle klatschen für Gold Standard.",
          gedanken: [
            { name: "Enttäuschung", farbe: "#749CBE", t: "Die Herzform war meine Idee. Und die Überraschung in der Mitte auch." },
            { name: "Freude", farbe: "#F2B632", t: "Gold Standard sieht so glücklich aus. Er hat hundert Bleche gebacken." },
            { name: "Angst", farbe: "#8C6BB1", t: "Wenn ich jetzt etwas sage, klinge ich wie ein Angeber." },
            { name: "Gerechtigkeit", farbe: "#86A47C", t: "Es war UNSERE Idee. Das dürfen die Leute ruhig wissen." },
            { name: "Eine Frage", farbe: "#D97B8A", t: "Ist es so wichtig, wer es war? … Für mich ein bisschen schon. Und das darf es auch." }
          ],
          schluss: "Enttäuscht sein und sich trotzdem für jemanden freuen: Das geht gleichzeitig. Wichtig ist, was Sweetheart jetzt tut."
        } },
        { frage: "Was macht Sweetheart?", wahl: [
          { t: "Laut rufen: «Moment! Das war MEINE Idee!»", tun: [
            { setze: { weg: "laut" } }, { merke: { idee: "laut" } },
            { stelle: { wer: "gs", b: 0 } },
            { w: "*", t: "Es wird still. Sehr still. Ein Herzklopfer fällt auf den Boden." },
            { w: "gs", m: 3, t: "DEINE Idee? Ich habe die ganze Nacht gebacken! Hundert Bleche!" },
            { w: "sh", p: "besorgt", t: "Aber die Herzform … und die Überraschung …" },
            { w: "gs", m: 3, t: "Und der Rand? Und der Honig? Und das Rezept? Sind die auch von dir?" },
            { w: "*", t: "Beide schauen auf den Boden. Die Schlange vor dem Stand schaut beide an." },
            { szene: "streit" }
          ] },
          { t: "Warten, bis es ruhig ist. Dann leise zu Gold Standard gehen.", tun: [
            { setze: { weg: "leise" } }, { merke: { idee: "leise" } },
            { szene: "leise" }
          ] },
          { t: "Nach vorne gehen: «Darf ich etwas sagen? Wir haben ihn zusammen erfunden.»", tun: [
            { setze: { weg: "geteilt" } }, { merke: { idee: "geteilt" } },
            { w: "sh", p: "mutig", t: "Den Herzklopfer haben wir zusammen erfunden. Die Herzform und die Überraschung sind von mir. Der Rand, der Honig und das Rezept sind von Gold Standard." },
            { w: "sh", p: "spricht", t: "Den Namen hat Charming Churro erfunden. Und gebacken hat Gold Standard. Hundert Mal." },
            { stelle: { wer: "gs", b: 1 } },
            { w: "gs", m: 2, t: "… Stimmt. Das stimmt alles. Ich war so stolz, dass ich es vergessen habe." },
            { w: "cc", m: 1, t: "Und ich bekomme sogar einen Applaus? Danke, Darling!" },
            { w: "dv", m: 0, t: "Und das Herz? Habe ich letztes Jahr ge… nein. Schon gut. Ich klatsche einfach mit." },
            { szene: "loesung" }
          ] },
          { t: "Nichts sagen. Mitklatschen.", tun: [
            { setze: { weg: "still" } }, { merke: { idee: "still" } },
            { pose: "besorgt" },
            { w: "*", t: "Sweetheart klatscht mit. Seine Hände klatschen. Sein Herz nicht so richtig." },
            { pose: null },
            { szene: "still" }
          ] }
        ] }
      ],

      streit: [
        { musik: "spannend" },
        { augen: {
          titel: "Der gleiche Applaus, mit anderen Augen.",
          seiten: [
            ["gs", 3, "Ich war so stolz. Und ein bisschen habe ich gedacht: Wenn ich sage, dass es nicht nur meine Idee war, bin ich weniger gut."],
            ["sh", "besorgt", "Ich wollte nur, dass man weiss, dass ich auch dabei war. Aber jetzt habe ich so getan, als wäre ALLES von mir."],
            ["cc", 0, "Den Namen habe ich erfunden. Mir ist es fast egal, ob man es weiss. Aber dass die zwei jetzt streiten, ist mir gar nicht egal."]
          ],
          schluss: "Eine Idee, die zwei zusammen hatten, gehört beiden. Nicht dem, der zuerst ruft. Und nicht dem, der am meisten Applaus bekommt."
        } },
        { setze: { augen: true } },
        { frage: "Was sagt Sweetheart jetzt?", wahl: [
          { t: "«Du hast recht. Ohne dein Rezept gäbe es keinen Herzklopfer. Es war unsere Idee.»", tun: [
            { setze: { repariert: true } }, { merke: { idee_repariert: true } },
            { w: "gs", m: 0, t: "… Und ohne deine Herzform gäbe es keinen Herz-Klopfer. Nur einen Klopfer." },
            { w: "gs", m: 3, t: "Ich hätte vorhin sagen sollen, dass wir ihn zusammen erfunden haben. Es tut mir leid." },
            { szene: "loesung" }
          ] },
          { t: "«Ich habe gerufen, weil ich enttäuscht war. Du hast mich gar nicht erwähnt.»", tun: [
            { setze: { repariert: true } }, { merke: { idee_repariert: true } },
            { w: "gs", m: 2, t: "Enttäuscht? … Ja. Das verstehe ich. Ich hätte mich auch geärgert." },
            { w: "sh", p: "entschuldigt", t: "Aber «MEINE Idee» war auch nicht ganz ehrlich. Es war unsere." },
            { w: "gs", m: 1, t: "Dann sagen wir es jetzt richtig. Zusammen." },
            { szene: "loesung" }
          ] }
        ] }
      ],

      leise: [
        { musik: "ruhig" },
        { ort: PLATZ, licht: "abend" }, { leute: [{ wer: "gs", x: 470, b: 0, flip: true }] }, { sx: 280 },
        { w: "*", t: "Später, als die Schlange kürzer ist. Gold Standard wischt den Tresen ab. Er wischt ihn zum dritten Mal." },
        { w: "sh", p: "spricht", t: "Gold Standard? Ich hätte mich gefreut, wenn du gesagt hättest, dass wir den Herzklopfer zusammen erfunden haben." },
        { w: "gs", m: 2, t: "Oh." },
        { w: "gs", m: 3, t: "Ich habe es die ganze Zeit gewusst. Ich war nur so stolz. Und als alle geklatscht haben, war es so schön, dass ich nichts kaputtmachen wollte." },
        { w: "gs", m: 0, t: "Danke, dass du es mir sagst. Und nicht vor allen. Warte hier." },
        { w: "*", t: "Gold Standard steigt auf die Bühne. Er räuspert sich. Zweimal." },
        { w: "gs", m: 1, t: "Eine kleine Korrektur! Der Herzklopfer ist nicht meine Idee. Er ist UNSERE Idee. Von Sweetheart, mir und Charming Churro. Ich habe ihn nur … hundert Mal gebacken." },
        { szene: "loesung" }
      ],

      still: [
        { musik: "traurig" },
        { ort: PLATZ, licht: "abend" }, { leute: [{ wer: "bb", x: 470, b: 0 }] }, { sx: 280 },
        { w: "*", t: "Am Abend hilft Sweetheart am Stand. Biscoff kommt mit seiner Tasse." },
        { w: "bb", m: 1, t: "Sweetheart! Gibst du mir einen Herzklopfer? Den genialen von Gold Standard!" },
        { w: "sh", p: "besorgt", t: "Nimm ihn dir doch selbst! Lass mich einfach in Ruhe!" },
        { stelle: { wer: "bb", b: 3 } },
        { w: "bb", m: 3, t: "Oh. Ich … wollte doch nur einen Cookie." },
        { w: "sh", p: "denkt", t: "Warum habe ich das gesagt? Biscoff hat doch gar nichts gemacht." },
        { frage: "Was macht Sweetheart?", wahl: [
          { t: "«Entschuldigung, Biscoff. Ich bin gar nicht wegen dir sauer.»", tun: [
            { setze: { repariert: true } }, { merke: { idee_repariert: true } },
            { w: "sh", p: "entschuldigt", t: "Der Herzklopfer war auch meine Idee. Und niemand weiss es. Das hat mich geärgert. Und dann habe ich es an dir ausgelassen." },
            { stelle: { wer: "bb", b: 0 } },
            { w: "bb", m: 0, t: "Ach so. Das ist nicht schön. Das mit der Idee, meine ich. Das mit mir auch nicht, aber das ist jetzt okay." },
            { w: "bb", m: 1, t: "Hast du es Gold Standard gesagt?" },
            { wenn: gsMerktSelbst, dann: [
              { stelle: { wer: "gs", x: 650, b: 3, flip: true } },
              { w: "gs", m: 3, t: "Sweetheart … ich habe den ganzen Nachmittag ein komisches Gefühl. Du hast mir mal beigebracht, nachzufragen statt zu glauben, ich wüsste schon alles." },
              { w: "gs", m: 3, t: "Ich habe nicht gesagt, dass der Herzklopfer unsere Idee ist. Das war nicht in Ordnung. Ich gehe jetzt auf die Bühne." }
            ], sonst: [
              { w: "sh", p: "mutig", t: "Noch nicht. Aber jetzt gehe ich." },
              { stelle: { wer: "gs", x: 650, b: 0, flip: true } },
              { w: "sh", p: "spricht", t: "Gold Standard? Ich hätte mich gefreut, wenn du gesagt hättest, dass wir den Herzklopfer zusammen erfunden haben." },
              { w: "gs", m: 3, t: "… Ich weiss. Ich war so stolz, dass ich es nicht sagen wollte. Es tut mir leid. Komm mit auf die Bühne." }
            ] },
            { szene: "loesung" }
          ] },
          { t: "Nichts mehr sagen. Weiter Cookies verteilen.", tun: [
            { szene: "stillende" }
          ] }
        ] }
      ],

      loesung: [
        { musik: "froh" },
        { ort: NACHT, licht: "tag" },
        { leute: [{ wer: "gs", x: 420, b: 2 }, { wer: "cc", x: 560, b: 2, flip: true }, { wer: "bb", x: 680, b: 2 }] }, { sx: 220 },
        { wenn: function (m) { return !m.augen; }, dann: [
          { augen: {
            titel: "Der gleiche Herzklopfer, mit anderen Augen.",
            seiten: [
              ["gs", 3, "Ich war so stolz. Und ein bisschen habe ich gedacht: Wenn ich sage, dass es nicht nur meine Idee war, bin ich weniger gut. Dabei stimmt das gar nicht."],
              ["cc", 1, "Den Namen habe ich erfunden. Es ist schön, wenn jemand das sieht. Und auch schön, wenn man selbst weiss, dass es stimmt."],
              ["dv", 0, "Ich habe heute gelernt: Nicht jedes Herz auf der Welt ist von mir. Das war ein harter Tag."],
              ["sh", "denkt", function (m) { return m.weg === "geteilt" ? "Ich hatte Angst, wie ein Angeber zu klingen. Aber ich habe ja nicht nur mich genannt. Ich habe alle genannt." : "Es ging mir nicht um den Applaus. Ich wollte nur nicht unsichtbar sein."; }]
            ],
            schluss: "Eine gute Idee wird oft von mehreren gemacht. Sagen, wer was beigetragen hat, macht niemanden kleiner."
          } }
        ] },
        { w: "*", t: "Am Abend hängt ein neues Schild am Stand: «Der Herzklopfer. Erfunden von Sweetheart, Gold Standard und Charming Churro. Gebacken von Gold Standard (100 Mal).»" },
        { w: "bb", m: 1, t: "Und daneben ein kleines: «Senf auf Wunsch.» Das war meine Idee." },
        { w: "gs", m: 1, t: "Das Schild bleibt. Auch nach dem Fest." },
        { wenn: function (m) { return m.weg === "geteilt"; }, dann: [
          { wert: "bescheidenheit", warum: "Er hat nicht nur sich genannt, sondern alle, die etwas beigetragen haben. Auch das Backen von Gold Standard." },
          { wert: "ehrlichkeit", warum: "Er hat vor allen gesagt, wie es wirklich war. Ohne etwas grösser oder kleiner zu machen." }
        ] },
        { wenn: function (m) { return m.weg === "leise"; }, dann: [
          { wert: "selbstachtung", warum: "Er hat gemerkt, dass ihm seine Idee wichtig ist. Und er hat es Gold Standard ruhig und ehrlich gesagt." },
          { wert: "respekt", warum: "Er hat Gold Standard nicht vor allen blossgestellt. So konnte Gold Standard es selbst richtigstellen." }
        ] },
        { wenn: function (m) { return m.weg === "laut"; }, dann: [
          { wert: "vergebung", warum: "Beide haben etwas falsch gemacht. Und beide haben einander verziehen. Am selben Abend." }
        ] },
        { wenn: function (m) { return m.repariert; }, dann: [
          { wert: "verantwortung", warum: function (m) { return m.weg === "still" ? "Er hat seinen Ärger an Biscoff ausgelassen. Dann hat er sich entschuldigt und gesagt, was ihn wirklich geärgert hat." : "Er hat zuerst etwas Ungerechtes gerufen. Dann hat er es richtiggestellt."; } }
        ] },
        { wert: "dankbarkeit", warum: "Er hat gesehen, wie viel Arbeit in hundert Blechen steckt. Eine Idee allein backt noch keinen Cookie." },
        { szene: "schluss" }
      ],

      stillende: [
        { musik: "traurig" },
        { ort: NACHT, licht: "tag" }, { leute: [] }, { sx: 400 },
        { w: "*", t: "Spät am Abend. Sweetheart geht nach Hause. Auf der Rezeptkarte steht immer noch nur ein Name." },
        { w: "sh", p: "besorgt", t: "Vielleicht sage ich es ihm morgen. Und Biscoff schulde ich eine Entschuldigung." },
        { szene: "schluss" }
      ],

      schluss: [
        { musik: "fest" },
        { tagebuch: {
          text: function (m) {
            var a = "Heute hat die Bürgermeisterin den Herzklopfer gelobt. Aber nur Gold Standard. Dabei haben wir ihn zusammen erfunden. ";
            if (m.weg === "geteilt") return a + "Ich bin nach vorne gegangen und habe gesagt, wer was gemacht hat. Auch das mit den hundert Blechen. Jetzt hängt ein Schild am Stand.";
            if (m.weg === "leise") return a + "Ich habe es Gold Standard später leise gesagt. Er ist dann selbst auf die Bühne gestiegen. Das war mutig von ihm.";
            if (m.weg === "laut") return a + "Ich habe gerufen, dass es MEINE Idee war. Das war auch nicht ganz ehrlich. Wir haben gestritten. Dann haben wir es zusammen richtiggestellt.";
            if (m.repariert) return a + "Zuerst habe ich nichts gesagt und dann Biscoff angefahren, obwohl er gar nichts gemacht hat. Ich habe mich entschuldigt. Und dann habe ich mit Gold Standard geredet.";
            return a + "Ich habe nichts gesagt. Und dann war ich zu Biscoff gemein. Das liegt mir jetzt schwer im Bauch.";
          },
          auswahl: [
            "Man darf sich freuen und enttäuscht sein gleichzeitig.",
            "Eine gute Idee haben oft mehrere zusammen.",
            "Sagen, wer etwas beigetragen hat, macht niemanden kleiner.",
            "Ärger, den man runterschluckt, kommt woanders wieder raus.",
            "Auch meine Ideen sind wichtig."
          ]
        } },
        { ende: 1 }
      ]
    }
  });
})();
