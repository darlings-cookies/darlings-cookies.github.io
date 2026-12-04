/* =====================================================================
   Sweethearts Abenteuer – Kapitel 12: «Darf ich Nein sagen?»
   Personal boundaries. Today Sweetheart wants to finish his heart lantern
   for the evening at the river. Then all his friends need him at once.
   The challenge: «Mein Tag» – six hours, seven hours of wishes plus his
   own lantern. Not everything fits. Then: how do you say no kindly?
   The format of this file is explained at the top of
   js/spiel-the-sweetheart-abenteuer.js.

   Remembered for other adventures (g = D.merk):
     g.nein = "klar" | "angebot" | "vage" | "ausrede"   (how he said no)
     g.nein_laterne = true | false   (whether he kept time for his own lantern)
     g.nein_repariert = true when he cleared up a «maybe» or an excuse afterwards
   Refers to: g.leiter (Kapitel 4), g.idee (Kapitel 11), g.geruecht (Kapitel 10),
   g.partei (Kapitel 9), always with a fallback.
   ===================================================================== */
(function () {
  "use strict";
  var AB = window.SH_ABENTEUER;
  if (!AB) return;

  var ZIMMER = "spiel/sh/ort-zimmer.webp", FLUSS = "spiel/sh/ort-promenade.webp", STEG = "spiel/sh/ort-steg-fluss.webp";

  function zeilen(api, txt, x, y, breite, size, farbe) {
    var c = api.ctx, worte = String(txt).split(" "), line = "", yy = y;
    c.font = "700 " + size + "px Andika, Verdana, sans-serif";
    worte.forEach(function (w) {
      var test = line ? line + " " + w : w;
      if (c.measureText(test).width > breite && line) { api.text(line, x, yy, size, farbe || api.INK, false, "left"); line = w; yy += size + 4; }
      else line = test;
    });
    if (line) api.text(line, x, yy, size, farbe || api.INK, false, "left");
  }

  /* ---------- the challenge: «Mein Tag» ---------- */
  var WUENSCHE = [
    { id: "laterne", wer: "sh", t: "Meine Herzlaterne fertig basteln", h: 3, farbe: "#F59AB5" },
    { id: "gs", wer: "gs", t: "Im Café helfen: Grossbestellung", h: 2, teil: true, farbe: "#F2B632" },
    { id: "dv", wer: "dv", t: "Modell sitzen für ein Porträt", h: 2, teil: true, farbe: "#8FA24B" },
    { id: "cc", wer: "cc", t: "Bei der Tanzprobe zuschauen", h: 1, farbe: "#E5483B" },
    { id: "bb", wer: "bb", t: "Die Leiter für eine Erfindung halten", h: 1, farbe: "#D9903A" },
    { id: "cn", wer: "cn", t: "Das verlorene Notizbuch suchen", h: 1, farbe: "#5A3A2E" }
  ];
  var ZUSTAND = { "?": "noch offen", ja: "Ja", nein: "Nein", teil: "Nur 1 Stunde" };
  function stunden(w, z) { return z === "ja" ? w.h : z === "teil" ? 1 : 0; }
  function summe(t) { return WUENSCHE.reduce(function (s, w) { return s + stunden(w, t.z[w.id]); }, 0); }
  function offen(t) { return WUENSCHE.some(function (w) { return t.z[w.id] === "?"; }); }
  var RY = 104, RH = 62, RG = 7;

  var planer = {
    pfeile: "ud",
    start: function (api) {
      var t = api.team;
      t.z = {}; WUENSCHE.forEach(function (w) { t.z[w.id] = "?"; });
      t.sel = 0; t.fertig = false;
      api.hinweis("↑ ↓ wählen. Leertaste: Ja, Nein (oder nur 1 Stunde).");
    },
    taste: function (api, k) {
      var t = api.team;
      if (t.fertig) return;
      if (k === "up") t.sel = Math.max(0, t.sel - 1);
      if (k === "down") t.sel = Math.min(WUENSCHE.length, t.sel + 1);
      if (k === "space") waehle(api, t.sel);
    },
    tippen: function (api, x, y) {
      var t = api.team;
      if (t.fertig) return;
      if (y > 530 && x < 520) { t.sel = WUENSCHE.length; waehle(api, t.sel); return; }
      var i = Math.floor((y - RY) / (RH + RG));
      if (x < 520 && i >= 0 && i < WUENSCHE.length) { t.sel = i; waehle(api, i); }
    },
    zeichne: function (api, now) {
      var c = api.ctx, t = api.team, s = summe(t);
      api.raum(ZIMMER, "tag");
      c.fillStyle = "rgba(58,29,18,0.5)"; c.fillRect(0, 0, api.W, api.H);
      api.box(20, 12, 760, 80, 16, "#FFF6E1", 4);
      api.text("Mein Tag", 400, 36, 24, api.INK, true);
      api.text("Sweetheart hat 6 Stunden: von 10 bis 16 Uhr. Was passt hinein?", 400, 70, 15, api.INK);
      WUENSCHE.forEach(function (w, i) {
        var y = RY + i * (RH + RG), z = t.z[w.id], on = t.sel === i;
        api.box(20, y, 490, RH, 14, z === "nein" ? "#EFE3CF" : "#FFF6E1", on ? 5 : 3);
        if (on) { c.strokeStyle = "#F2B632"; c.lineWidth = 5; api.rr(c, 16, y - 4, 498, RH + 8, 16); c.stroke(); }
        if (w.wer === "sh") api.sh("traegt", 58, y + RH - 4, 56); else api.kopf(w.wer, z === "nein" ? 3 : 1, 58, y + RH - 3, 54);
        zeilen(api, w.t, 96, y + 20, 270, 15);
        api.text(w.h + (w.h === 1 ? " Stunde" : " Stunden"), 96, y + 46, 13, "#8A6A4E", false, "left");
        var pill = z === "ja" ? "#86A47C" : z === "nein" ? "#C5604F" : z === "teil" ? "#DBA946" : "#D9CBB5";
        api.box(372, y + 15, 126, 32, 14, pill, 3);
        api.text(ZUSTAND[z], 435, y + 31, 14, z === "?" ? api.INK : "#FFF6E1");
      });
      // the confirm button
      var fertigOk = !offen(t) && s <= 6, on2 = t.sel === WUENSCHE.length;
      api.box(20, RY + 6 * (RH + RG) + 4, 490, 50, 16, fertigOk ? "#F2B632" : "#D9CBB5", on2 ? 5 : 3);
      if (on2) { c.strokeStyle = "#F2B632"; c.lineWidth = 5; api.rr(c, 16, RY + 6 * (RH + RG), 498, 58, 18); c.stroke(); }
      api.text(fertigOk ? "So mache ich es!" : offen(t) ? "Entscheide zuerst überall" : "Das passt nicht in einen Tag", 265, RY + 6 * (RH + RG) + 30, 18, api.INK, true);
      // the day
      api.box(536, 104, 244, 482, 16, "#FFF6E1", 3);
      api.text(s + " von 6 Stunden", 658, 128, 17, s > 6 ? "#C5604F" : api.INK);
      var y0 = 148, sh = 66, n = 0;
      for (var h = 0; h < 6; h++) { api.text((10 + h) + " Uhr", 556, y0 + h * sh + 12, 12, "#8A6A4E", false, "left"); c.strokeStyle = "#E3D3BB"; c.lineWidth = 2; c.beginPath(); c.moveTo(600, y0 + h * sh); c.lineTo(768, y0 + h * sh); c.stroke(); }
      WUENSCHE.forEach(function (w) {
        var st = stunden(w, t.z[w.id]);
        if (!st) return;
        var y = y0 + n * sh, hh = st * sh - 4, ueber = n + st > 6;
        api.box(604, Math.min(y, 560), 164, Math.max(16, Math.min(hh, 580 - y)), 10, ueber ? "#F4B9AE" : w.farbe, 2);
        if (y < 560) api.text(w.id === "laterne" ? "Laterne" : NAME[w.wer], 686, y + Math.min(hh, 40) / 2 + 2, 14, ueber ? "#C5604F" : w.wer === "cn" ? "#FFF6E1" : api.INK);
        n += st;
      });
      if (s > 6) { api.box(548, 548, 220, 30, 12, "#C5604F", 2); api.text((s - 6) + " Std. zu viel!", 658, 564, 15, "#FFF6E1"); }
    },
    auto: function (api) {
      var t = api.team, alles = /[?&]pfad=3(?:&|$)/.test(window.location.search);
      if (alles) { t.z = { laterne: "nein", gs: "teil", dv: "teil", cc: "ja", bb: "ja", cn: "ja" }; }
      else t.z = { laterne: "ja", gs: "teil", dv: "nein", cc: "ja", bb: "nein", cn: "nein" };
      t.sel = WUENSCHE.length; waehle(api, t.sel);
    }
  };
  var NAME = { gs: "Gold Standard", dv: "Dough Vinci", cc: "Churro", bb: "Biscoff", cn: "Choc Noir", sh: "Sweetheart" };
  function waehle(api, i) {
    var t = api.team;
    if (i === WUENSCHE.length) {
      if (offen(t)) { api.hinweis("Sag zuerst zu jedem Wunsch Ja oder Nein."); return; }
      if (summe(t) > 6) { api.hinweis("Das sind " + summe(t) + " Stunden. Ein Tag hat nur 6."); return; }
      t.fertig = true;
      var res = { laterne: t.z.laterne === "ja", ja: [], nein: [], teil: [] };
      WUENSCHE.forEach(function (w) { if (w.id !== "laterne") res[t.z[w.id] === "?" ? "nein" : t.z[w.id]].push(w.id); });
      if (!res.laterne && res.nein.length + res.teil.length === 0) res.nein.push("cc");
      setTimeout(function () { api.fertig(res); }, 700);
      return;
    }
    var w = WUENSCHE[i], z = t.z[w.id];
    t.z[w.id] = z === "ja" ? (w.teil ? "teil" : "nein") : z === "teil" ? "nein" : "ja";
    if (w.id === "laterne" && t.z.laterne === "nein") api.hinweis("Und deine Laterne? Auch ein Nein zu dir selbst ist ein Nein.");
    else if (summe(t) > 6) api.hinweis("Das sind " + summe(t) + " Stunden. Ein Tag hat nur 6.");
  }

  /* ---------- helpers for the story ---------- */
  function plan(m) { return m.spiel_planer || { laterne: true, ja: ["cc"], nein: ["dv", "bb", "cn"], teil: ["gs"] }; }
  function abgesagt(m, id) { var p = plan(m); return p.nein.indexOf(id) >= 0; }
  function teil(m, id) { return plan(m).teil.indexOf(id) >= 0; }
  function laterne(m) { return plan(m).laterne; }
  function irgendNein(m) { var p = plan(m); return p.nein.length + p.teil.length > 0; }

  /* the answer each friend gets, depending on how Sweetheart says no */
  function reaktion(id) {
    var r = {
      gs: { klar: "Oh. Ja, klar. Ich frage einfach immer zuerst dich, weil du immer Ja sagst. Ich frage mal Biscoff.", angebot: "Morgen? Morgen backe ich Zimtschnecken. Abgemacht! Heute frage ich Biscoff.", vage: "Vielleicht? Gut, dann rechne ich mit dir. Ich warte im Café!", ausrede: "Krank? Oh nein! Ich bringe dir nachher eine Suppe vorbei.", teil: "Eine Stunde ist super! Eine Stunde mit dir ist wie zwei mit jemand anderem." },
      dv: { klar: "Kein Modell? Dann male ich … mich selbst. Im Spiegel. Das wollte ich sowieso schon lange.", angebot: "Morgen? Morgen ist das Licht anders. Aber gut. Morgen.", vage: "Vielleicht? Dann stelle ich die Staffelei schon mal auf. Ich warte auf dich!", ausrede: "Krank? Du Armer. Ich male dich dann eben gesund. Aus dem Gedächtnis.", teil: "Eine Stunde? Dann male ich nur dein Gesicht. Und den Rest erfinde ich." },
      cc: { klar: "Oh. Schade, Darling. Ich hätte dich so gern dabei gehabt.", angebot: "Morgen tanze ich es dir vor? Okay. Ich bin ein bisschen traurig. Aber nur ein bisschen.", vage: "Vielleicht? Dann warte ich mit dem Anfang, bis du da bist!", ausrede: "Krank? Oh nein! Dann tanze ich dir einen Gute-Besserungs-Tanz. Später." },
      bb: { klar: "Kein Problem! Dann binde ich die Leiter einfach am Laternenpfahl fest. Was kann schon schiefgehen?", angebot: "Morgen? Gut, dann baue ich heute nur den Teil, der nicht so hoch ist.", vage: "Vielleicht? Super, ich warte unten an der Leiter!", ausrede: "Krank? Oh. Dann halte ich die Leiter eben mit dem Fuss." },
      cn: { klar: "Verstanden. Ich suche allein. Ein Detektiv findet sein eigenes Notizbuch. Hoffentlich.", angebot: "Morgen ist es vielleicht schon zu spät. Aber ich verstehe. Ich suche allein.", vage: "Vielleicht. Das ist kein Ja und kein Nein. Verdächtig. Ich warte.", ausrede: "Krank. Interessant. Ich notiere es." }
    };
    return r[id];
  }
  function neinZeilen(id) {
    return { wenn: function (m) { return abgesagt(m, id) || teil(m, id); }, dann: [
      { w: "sh", p: "spricht", t: function (m) {
        if (teil(m, id)) return NAME[id] + ", ich kann heute nur eine Stunde. Dann muss ich los.";
        return { klar: NAME[id] + ", heute nicht. Ich habe etwas vor, das mir wichtig ist.", angebot: NAME[id] + ", heute kann ich nicht. Aber morgen helfe ich dir gern.", vage: "Ähm, " + NAME[id] + " … vielleicht … mal schauen …", ausrede: NAME[id] + ", ich … bin leider ein bisschen krank." }[m.art];
      } },
      { w: id, m: id === "cc" ? 0 : 1, t: function (m) { var r = reaktion(id); return teil(m, id) ? r.teil : r[m.art]; } }
    ] };
  }
  /* the first friend who got a full «no»: he or she comes by in the evening */
  var REIHE = ["dv", "gs", "bb", "cn", "cc"];
  function erster(m) { return REIHE.filter(function (id) { return abgesagt(m, id); })[0] || "dv"; }
  function proFreund(texte, face) {
    return REIHE.map(function (id) {
      return { wenn: function (m) { return erster(m) === id; }, dann: [{ w: id, m: face, t: function (m) { return typeof texte === "function" ? texte(m, id) : texte[id]; } }] };
    });
  }
  var VAGE = {
    dv: "Ich habe zwei Stunden mit der Staffelei auf dich gewartet. Ein Nein wäre mir lieber gewesen als ein Vielleicht. Mit einem Nein hätte ich mich selbst gemalt.",
    gs: "Ich habe mit zweihundert Herzklopfern auf dich gewartet. Am Ende habe ich alles allein gemacht. Ein Nein wäre mir lieber gewesen als ein Vielleicht.",
    bb: "Ich habe eine Stunde unten an der Leiter gewartet. Dann ist die Erfindung von allein heruntergekommen. Mit Knall. Ein Nein wäre mir lieber gewesen.",
    cn: "Dein Vielleicht stand den ganzen Tag in meinem Notizbuch. Mit drei Fragezeichen. Ein Nein wäre mir lieber gewesen.",
    cc: "Ich habe mit dem Anfang gewartet, bis du kommst. Sehr, sehr lange. Ein Nein wäre mir lieber gewesen."
  };
  var AUSREDE = {
    dv: "Krank? Du siehst sehr gesund aus. Und du hast eine Laterne gebastelt. Kranke basteln keine Laternen.",
    gs: "Krank? Ich habe dir eine Suppe gekocht. Sie steht vor deiner Tür. Kalt. Und du bist hier, mit einer Laterne.",
    bb: "Krank? Du siehst aber gar nicht krank aus. Ich habe mir den ganzen Tag Sorgen gemacht.",
    cn: "Krank. Ich habe es notiert. Und jetzt notiere ich: Laterne, gesund, fröhlich. Das passt nicht zusammen.",
    cc: "Krank? Ich habe dir einen Gute-Besserungs-Tanz geübt. Den ganzen Nachmittag."
  };

  /* ---------- the story ---------- */
  AB.add({
    id: "nein", nr: 12, titel: "Darf ich Nein sagen?",
    thema: "Grenzen · Ehrlichkeit · Selbstachtung",
    frage: "Ist Nein sagen egoistisch?",
    bild: STEG, dauer: "etwa 12 Minuten",
    text: "Heute will Sweetheart seine Herzlaterne für den Laternenabend am Fluss fertig basteln. Dann brauchen ihn plötzlich alle seine Freunde. Gleichzeitig.",
    start: "anfang",
    auto: { "0": [0], "1": [1], "2": [2, 0], "3": [0, 1], "4": [3, 0] },
    spiele: { planer: planer },
    szenen: {
      anfang: [
        { musik: "froh" },
        { ort: ZIMMER, licht: "tag" }, { leute: [] }, { sx: 400 }, { pose: "traegt" },
        { w: "*", t: "Samstagmorgen in Sweethearts Zimmer. Auf dem Tisch liegt eine halbe Laterne aus rotem Papier. In Herzform." },
        { w: "sh", p: "herz", t: "Heute Abend ist Laternenabend am Fluss. Drei Stunden noch, dann ist sie fertig. Ich freue mich schon seit Tagen darauf." },
        { pose: null },
        { w: "*", t: "Da klopft es. Und klopft. Und klopft." },
        { szene: "bitten" }
      ],

      bitten: [
        { musik: "spannend" },
        { ort: FLUSS, licht: "tag" },
        { leute: [{ wer: "gs", x: 300, b: 1, flip: true }, { wer: "dv", x: 420, b: 1, flip: true }, { wer: "cc", x: 530, b: 1, flip: true }, { wer: "bb", x: 640, b: 3 }, { wer: "cn", x: 740, b: 3, flip: true }] }, { sx: 140 },
        { w: "*", t: "Vor der Tür stehen alle fünf. Wie eine Schlange vor einem sehr beliebten Café." },
        { w: "gs", m: 1, t: "Sweetheart! Riesige Bestellung im Café: zweihundert Herzklopfer für heute Abend. Du hilfst doch, oder? Zwei Stunden. Höchstens." },
        { wenn: function (m, g) { return !!g.idee; }, dann: [{ w: "gs", m: 0, t: "Du weisst ja, wie man sie macht. Es ist schliesslich auch dein Cookie." }] },
        { w: "dv", m: 1, t: "Sweetheart! Ich male heute mein Meisterwerk: «Herz im Morgenlicht». Du musst nur zwei Stunden still sitzen. Ganz still. Atmen ist erlaubt. Wenig." },
        { wenn: function (m, g) { return g.partei === "beide" || g.partei === "zuhoeren"; }, dann: [{ w: "dv", m: 0, t: "Und weil du an der Festwand so ehrlich warst, male ich dich mit extra viel Gold." }] },
        { w: "cc", m: 1, t: "Darling! Ich probe heute meinen neuen Tanz. Niemand schaut so schön zu wie du. Nur eine Stunde!" },
        { w: "bb", m: 1, t: "Sweetheart! Meine neue Erfindung muss aufs Dach. Hältst du die Leiter? Eine Stunde. Vielleicht explodiert nichts." },
        { wenn: function (m, g) { return !!g.leiter; }, dann: [{ w: "bb", m: 0, t: "Seit dem Laternenfest weiss ich: Eine Leiter allein ist nichts. Man braucht jemanden, der unten hält." }] },
        { w: "cn", m: 0, t: function (m, g) { return g.geruecht ? "Sweetheart. Mein Notizbuch ist weg. Das mit den Fragezeichen. Ohne Notizbuch bin ich nur ein Keks in Schwarz. Hilf mir suchen." : "Sweetheart. Mein Notizbuch ist weg. Ohne Notizbuch bin ich nur ein Keks in Schwarz. Hilf mir suchen. Eine Stunde."; } },
        { w: "*", t: "Alle schauen Sweetheart an. Fünf Paar Augen. Und in seinem Zimmer wartet eine halbe Laterne." },
        { inneres: {
          frage: "Alle brauchen Sweetheart. Gleichzeitig.",
          gedanken: [
            { name: "Hilfsbereitschaft", farbe: "#86A47C", t: "Ich helfe gern. Wirklich. Es ist schön, wenn man gebraucht wird." },
            { name: "Angst", farbe: "#749CBE", t: "Wenn ich Nein sage, mögen sie mich vielleicht nicht mehr so sehr." },
            { name: "Eigener Wunsch", farbe: "#F59AB5", t: "Ich freue mich seit Tagen auf meine Laterne. Das ist mir auch wichtig." },
            { name: "Schuldgefühl", farbe: "#8C6BB1", t: "Nein sagen fühlt sich egoistisch an. Ist es das?" },
            { name: "Müdigkeit", farbe: "#A68A64", t: "Und ehrlich gesagt bin ich auch ein bisschen müde." }
          ],
          schluss: "Jemandem helfen wollen und selbst etwas wollen: Beides ist in Ordnung. Ein Tag hat trotzdem nur sechs Stunden."
        } },
        { w: "sh", p: "denkt", t: "Ich schaue mir meinen Tag einmal genau an." },
        { spiel: "planer" },
        { wenn: function (m) { return irgendNein(m); }, dann: [{ szene: "sagen" }], sonst: [{ szene: "tag" }] }
      ],

      sagen: [
        { musik: "spannend" },
        { ort: FLUSS, licht: "tag" },
        { leute: [{ wer: "gs", x: 300, b: 0, flip: true }, { wer: "dv", x: 420, b: 0, flip: true }, { wer: "cc", x: 530, b: 0, flip: true }, { wer: "bb", x: 640, b: 0 }, { wer: "cn", x: 740, b: 0, flip: true }] }, { sx: 140 },
        { w: "sh", p: "denkt", t: function (m) { var n = plan(m).nein.length + plan(m).teil.length; return n === 1 ? "Einem Freund muss ich absagen. Oh je." : n + " Freunden muss ich ganz oder halb absagen. Oh je."; } },
        { frage: "Wie sagt Sweetheart Nein?", wahl: [
          { t: "Ehrlich und klar: «Heute nicht. Ich habe etwas vor, das mir wichtig ist.»", tun: [{ setze: { art: "klar" } }, { merke: { nein: "klar" } }] },
          { t: "Ehrlich mit Angebot: «Heute nicht. Aber morgen helfe ich dir gern.»", tun: [{ setze: { art: "angebot" } }, { merke: { nein: "angebot" } }] },
          { t: "Irgendwie dazwischen: «Ähm … vielleicht … mal schauen …»", tun: [{ setze: { art: "vage" } }, { merke: { nein: "vage" } }] },
          { t: "Mit einer Ausrede: «Ich bin leider krank.»", tun: [{ setze: { art: "ausrede" } }, { merke: { nein: "ausrede" } }] }
        ] },
        neinZeilen("gs"), neinZeilen("dv"), neinZeilen("cc"), neinZeilen("bb"), neinZeilen("cn"),
        { wenn: function (m) { return m.art === "klar" || m.art === "angebot"; }, dann: [
          { w: "sh", p: "besorgt", t: "Puh. Mein Herz klopft. Aber es ist gesagt." }
        ], sonst: [
          { w: "sh", p: "erroetet", t: "Puh. Das war … schnell vorbei. Warum fühlt es sich dann nicht leichter an?" }
        ] },
        { szene: "tag" }
      ],

      tag: [
        { musik: "froh" },
        { ort: ZIMMER, licht: "abend" }, { leute: [] }, { sx: 400 },
        { tun: function (m, g) { g.nein_laterne = laterne(m); if (!m.art) { m.art = "klar"; } } },
        { wenn: function (m) { return laterne(m); }, dann: [
          { pose: "traegt" },
          { w: "*", t: function (m) { var p = plan(m), hilfe = p.ja.concat(p.teil).map(function (id) { return NAME[id]; }); return (hilfe.length ? "Sweetheart hilft " + hilfe.join(", ") + ". " : "") + "Dann sitzt er drei Stunden an seiner Laterne. Papier, Leim, ein bisschen Glitzer. Und ganz viel Geduld."; } },
          { w: "sh", p: "herz", t: "Fertig! Sie ist genau so geworden, wie ich sie mir vorgestellt habe." },
          { pose: null }
        ], sonst: [
          { w: "*", t: "Sweetheart rennt den ganzen Tag. Café, Atelier, Bühne, Leiter, Notizbuch-Suche. Alle sagen Danke." },
          { w: "*", t: "Um halb sieben kommt er nach Hause. Die halbe Laterne liegt noch genau so da wie am Morgen." },
          { w: "sh", p: "besorgt", t: "Für meine Laterne war heute kein Platz." }
        ] },
        { szene: "abend" }
      ],

      abend: [
        { musik: "nacht" },
        { ort: STEG, licht: "nacht" },
        { leute: [{ wer: "gs", x: 330, b: 1 }, { wer: "cc", x: 450, b: 2, flip: true }, { wer: "bb", x: 570, b: 2 }, { wer: "cn", x: 680, b: 0, flip: true }] }, { sx: 180 },
        { w: "*", t: "Am Abend am Fluss. Überall leuchten Laternen. Sie spiegeln sich im Wasser." },
        { wenn: function (m) { return laterne(m); }, dann: [
          { w: "*", t: "Sweetheart trägt seine rote Herzlaterne. Sie leuchtet warm." },
          { wenn: function (m) { return abgesagt(m, "gs") || teil(m, "gs"); }, dann: [
            { w: "gs", m: 1, t: "Weisst du was? Ich habe Biscoff gefragt. Er hat zwei Teller zerbrochen. Und es war trotzdem lustig." }
          ] },
          { wenn: function (m) { return abgesagt(m, "cn"); }, dann: [
            { w: "cn", m: 1, t: "Ich habe mein Notizbuch gefunden. Allein. Es war in meiner Manteltasche. Das kommt nicht ins Notizbuch." }
          ] },
          { wenn: function (m) { return abgesagt(m, "cc"); }, dann: [
            { w: "cc", m: 0, t: "Ich war heute Mittag ein bisschen traurig, dass du nicht da warst. Das darf ich doch sagen, oder?" },
            { w: "sh", p: "hoert-zu", t: "Klar darfst du das. Es tut mir leid, dass ich nicht konnte." },
            { w: "cc", m: 1, t: "Morgen tanze ich es dir vor. Nur dir. Abgemacht?" }
          ] }
        ], sonst: [
          { w: "*", t: "Sweetheart steht ohne Laterne da. Er versteckt die Hände hinter dem Rücken." },
          { w: "gs", m: 1, t: "Danke nochmal für heute! Ohne dich hätte ich das nie geschafft. Wo ist eigentlich deine Laterne?" },
          { frage: "Was sagt Sweetheart?", wahl: [
            { t: "«Ach, egal. Mir geht's gut.»", tun: [
              { w: "sh", p: "erroetet", t: "Ach … die ist nicht so wichtig. Mir geht's gut." },
              { w: "cc", m: 3, t: "Darling. Du lächelst. Aber nur mit dem Mund. Was ist los?" },
              { w: "sh", p: "besorgt", t: "… Ich hatte heute keine Zeit für meine Laterne. Ich habe mich so darauf gefreut." }
            ] },
            { t: "«Ehrlich gesagt bin ich traurig. Ich hatte heute keine Zeit für meine Laterne.»", tun: [
              { w: "sh", p: "besorgt", t: "Ehrlich gesagt bin ich ein bisschen traurig. Ich habe den ganzen Tag geholfen. Für meine Laterne war kein Platz mehr." }
            ] }
          ] },
          { w: "gs", m: 3, t: "Warum hast du nichts gesagt? Ich hätte doch jemand anderen gefragt!" },
          { w: "bb", m: 1, t: "Dann bauen wir sie jetzt zusammen! Ich habe Leim. Ich habe IMMER Leim." },
          { w: "*", t: "Gold Standard schneidet, Biscoff klebt, Charming Churro summt dazu, Choc Noir leuchtet mit seiner Lampe. Zehn Minuten später leuchtet eine rote Herzlaterne. Ein bisschen schief. Wunderschön." },
          { w: "sh", p: "herz", t: "Danke. Ich wusste gar nicht, dass ich auch fragen darf." },
          { setze: { hilfe: true } }
        ] },
        { wenn: function (m) { return (m.art === "vage" || m.art === "ausrede") && (abgesagt(m, "dv") || abgesagt(m, "gs") || abgesagt(m, "cc") || abgesagt(m, "bb") || abgesagt(m, "cn")); }, dann: [{ szene: "klaeren" }] },
        { szene: "rueckblick" }
      ],

      klaeren: [
        { musik: "ruhig" },
        { ort: STEG, licht: "nacht" }, { leute: [] }, { sx: 280 },
        { tun: function (m) { m.wer = erster(m); } }
      ].concat(REIHE.map(function (id) {
        return { wenn: function (m) { return m.wer === id; }, dann: [{ stelle: { id: "freund", wer: id, x: 520, b: 0, flip: id !== "bb" } }] };
      })).concat([
        { w: "*", t: function (m) { return NAME[m.wer] + " kommt den Fluss entlang. Und bleibt vor Sweetheart stehen."; } },
        { wenn: function (m) { return m.art === "vage"; }, dann: proFreund(VAGE, 3), sonst: proFreund(AUSREDE, 2) },
        { frage: "Was sagt Sweetheart?", wahl: [
          { t: function (m) { return m.art === "vage" ? "«Du hast recht. Ich hätte klar Nein sagen sollen. Ich hatte Angst, dass du traurig bist.»" : "«Ich war nicht krank. Ich wollte meine Laterne basteln und habe mich nicht getraut, das zu sagen.»"; }, tun: [
            { setze: { repariert: true } }, { merke: { nein_repariert: true } }
          ].concat(proFreund({
            dv: "Du hättest einfach Nein sagen dürfen. Ich hätte es verstanden. Wahrscheinlich. Nach einem kleinen Drama.",
            gs: "Du hättest einfach Nein sagen dürfen. Dann hätte ich jemand anderen gefragt. Ich frage ja sowieso zu oft dich.",
            bb: "Du hättest einfach Nein sagen dürfen. Ich hätte die Leiter festgebunden. Okay, das wäre auch schiefgegangen. Aber trotzdem.",
            cn: "Ein Nein ist ein klarer Hinweis. Ein Vielleicht ist ein Rätsel. Ich habe heute genug Rätsel gehabt.",
            cc: "Ein ehrliches Nein hätte mich kurz traurig gemacht. Aber dann hätte ich nicht gewartet. Danke, dass du es jetzt sagst."
          }, 0)).concat([
            { w: "sh", p: "entschuldigt", t: "Es tut mir leid. Nächstes Mal sage ich gleich, was los ist." },
            { w: "*", t: "Sie gehen zusammen zu den anderen. Sweetheart sagt es allen. Es ist leichter, als er dachte." }
          ]) },
          { t: "«Tut mir leid.» Und schnell das Thema wechseln.", tun: [
            { w: "*", t: function (m) { return NAME[m.wer] + " nickt nur. «Schöne Laterne.» Dann geht " + (m.wer === "cc" ? "sie" : "er") + ". Die Laterne leuchtet. Aber nicht mehr ganz so hell wie vorhin."; } },
            { w: "sh", p: "besorgt", t: "Ich glaube, ich muss morgen nochmal mit allen reden. Ehrlich." }
          ] }
        ] },
        { szene: "rueckblick" }
      ]),

      rueckblick: [
        { musik: "ruhig" },
        { augen: {
          titel: "Der gleiche Tag, mit anderen Augen.",
          seiten: [
            ["gs", 3, "Ich frage immer zuerst Sweetheart. Weil er immer Ja sagt. Ich habe nie gefragt, ob er eigentlich Zeit hat."],
            ["cc", 0, function (m) { return abgesagt(m, "cc") ? "Sein Nein hat mich kurz traurig gemacht. Aber jetzt weiss ich: Wenn er Ja sagt, meint er es auch." : "Ich habe gar nicht gemerkt, dass er heute etwas Eigenes vorhatte. Er hat so fröhlich zugeschaut."; }],
            ["bb", 0, "Ich dachte, Leiter halten ist doch nichts. Aber wenn alle «nur eine Stunde» wollen, ist der Tag weg."],
            ["sh", "denkt", function (m) { return laterne(m) ? "Ich hatte Angst, egoistisch zu sein. Aber meine Freunde haben es ohne mich geschafft. Und ich habe trotzdem geholfen, wo ich konnte." : "Ich wollte niemanden enttäuschen. Nur mich selbst habe ich vergessen."; }]
          ],
          schluss: "Nein sagen heisst nicht: «Du bist mir egal.» Es heisst: «Ich bin mir auch wichtig.» Ein ehrliches Nein ist manchmal freundlicher als ein halbes Ja."
        } },
        { wenn: function (m) { return laterne(m); }, dann: [
          { wert: "selbstachtung", warum: "Er hat sich Zeit für etwas genommen, das ihm wichtig ist. Obwohl alle ihn gebraucht haben." }
        ], sonst: [
          { wert: "selbstachtung", warum: "Er hat gemerkt, dass er sich selbst vergessen hatte. Und er hat seinen Freunden gesagt, wie es ihm geht." },
          { wert: "dankbarkeit", warum: "Als er endlich gesagt hat, was ihm fehlt, haben ihm alle geholfen. Er darf auch um Hilfe bitten." }
        ] },
        { wenn: function (m) { return m.art === "klar" || m.art === "angebot"; }, dann: [
          { wert: "ehrlichkeit", warum: "Er hat Nein gesagt, ohne Ausrede und ohne Vielleicht. Das war nicht leicht. Aber alle wussten, woran sie sind." }
        ] },
        { wenn: function (m) { return m.repariert; }, dann: [
          { wert: "verantwortung", warum: function (m) { return m.art === "ausrede" ? "Er hat eine Ausrede benutzt. Dann hat er zugegeben, dass es eine war." : "Sein Vielleicht hat andere warten lassen. Er hat es klargestellt und sich entschuldigt."; } }
        ] },
        { wenn: function (m) { return plan(m).ja.length + plan(m).teil.length > 0 && laterne(m); }, dann: [
          { wert: "verlaesslichkeit", warum: "Wo er Ja gesagt hat, war er wirklich da. Ein Ja von ihm ist ein echtes Ja." }
        ] },
        { szene: "schluss" }
      ],

      schluss: [
        { musik: "froh" },
        { tagebuch: {
          text: function (m) {
            var a = "Heute wollten alle gleichzeitig meine Hilfe. Und ich wollte endlich meine Herzlaterne basteln. ";
            if (!laterne(m)) return a + "Ich habe fast allen Ja gesagt. Am Abend hatte ich keine Laterne. Als ich ehrlich gesagt habe, dass ich traurig bin, haben alle zusammen eine gebastelt. Sie ist schief. Sie ist die schönste.";
            if (m.art === "klar" || m.art === "angebot") return a + "Ich habe ein paar Freunden Nein gesagt. Mein Herz hat geklopft. Aber niemand war lange böse. Und meine Laterne leuchtet.";
            if (m.repariert) return a + (m.art === "vage" ? "Ich habe «vielleicht» gesagt, weil ich mich nicht getraut habe. Dann haben alle gewartet. " : "Ich habe gesagt, ich sei krank. Das war gar nicht wahr. ") + "Am Abend habe ich es zugegeben. Dough Vinci hat gesagt, ein Nein wäre ihm lieber gewesen.";
            return a + "Ich habe mich nicht getraut, richtig Nein zu sagen. Meine Laterne leuchtet. Aber morgen muss ich noch etwas klarstellen.";
          },
          auswahl: [
            "Nein sagen ist nicht egoistisch.",
            "Ein ehrliches Nein ist besser als ein halbes Ja.",
            "Auch meine Wünsche zählen.",
            "Man darf auch um Hilfe bitten.",
            "Freunde dürfen kurz traurig sein und trotzdem Freunde bleiben."
          ]
        } },
        { ende: 1 }
      ]
    }
  });
})();
