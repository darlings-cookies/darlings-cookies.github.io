/* =====================================================================
   Sweethearts Abenteuer – Kapitel 10: «Das habe ich gehört …»
   Gossip and misinformation. A rumour goes round the town: Charming
   Churro thinks Gold Standard's festival programme is boring and does
   not want to dance. Sweetheart traces it back like a detective. The
   challenge: «Die Flüsterkette» – for every link in the chain, find out
   what happened to the sentence (left out, swapped, made up, a guess
   turned into a fact). The format of this file is explained at the top
   of js/spiel-the-sweetheart-abenteuer.js.

   Remembered for other adventures (g = D.merk):
     g.geruecht = "korrigiert" | "gefragt" | "weitergesagt" | "raus"
                  (what Sweetheart did when Gold Standard asked him)
     g.geruecht_selbst = true when Sweetheart passed the rumour on himself at the start
     g.geruecht_repariert = true when he put it right later
   Refers to: g.partei (Kapitel 9), g.draussen (Kapitel 2), always with a fallback.
   ===================================================================== */
(function () {
  "use strict";
  var AB = window.SH_ABENTEUER;
  if (!AB) return;

  var FLUSS = "spiel/sh/ort-promenade.webp", CAFE = "spiel/gs/ort-cafe.webp", NACHT = "spiel/cn/ort-festplatz-nacht.webp", BUEHNE = "spiel/cc/ort-backstage.webp";

  function zeilen(api, txt, x, y, breite, size, farbe, mitte) {
    var c = api.ctx, worte = String(txt).split(" "), line = "", yy = y, out = [];
    c.font = "700 " + size + "px Andika, Verdana, sans-serif";
    worte.forEach(function (w) {
      var test = line ? line + " " + w : w;
      if (c.measureText(test).width > breite && line) { out.push(line); line = w; }
      else line = test;
    });
    if (line) out.push(line);
    out.forEach(function (l, i) { api.text(l, mitte ? x + breite / 2 : x, yy + i * (size + 6), size, farbe || api.INK, false, mitte ? "center" : "left"); });
    return out.length;
  }

  /* ---------- the challenge: «Die Flüsterkette» ---------- */
  var ARTEN = ["Ein Stück wurde weggelassen.", "Ein Wort wurde ausgetauscht.", "Etwas wurde dazuerfunden.", "Aus einer Vermutung wurde eine Tatsache."];
  var GLIEDER = [
    { von: "cc", zu: "bb", a: "«Das Programm ist sooo lang! Da weiss ich gar nicht, worauf ich mich zuerst freuen soll!»",
      b: "«Churro freut sich gar nicht aufs Programm.»", art: 0,
      warum: "Biscoff hat nur Stücke gehört: «sooo lang … gar nicht … freuen». Der wichtigste Teil ist weggefallen." },
    { von: "bb", zu: "dv", a: "«Churro freut sich gar nicht aufs Programm.»",
      b: "«Churro findet das Programm langweilig.»", art: 1,
      warum: "Aus «freut sich nicht» ist «langweilig» geworden. Das klingt viel gemeiner." },
    { von: "dv", zu: "cn", a: "«Churro findet das Programm langweilig.»",
      b: "«Churro findet das Programm langweilig. Und sie will beim Fest nicht tanzen!»", art: 2,
      warum: "Das mit dem Tanzen hat niemand gesagt. Dough Vinci fand, es klingt spannender." },
    { von: "cn", zu: "sh", a: "Im Notizbuch: «Churro langweilig?? Will nicht tanzen?? Überprüfen!»",
      b: "«Churro findet das Programm langweilig und will nicht tanzen.»", art: 3,
      warum: "Im Notizbuch standen Fragezeichen und «Überprüfen!». Beim Erzählen sind sie verschwunden." }
  ];
  var TIPP = [
    "Lies genau: Was steht im ersten Satz, das im zweiten fehlt?",
    "Fehlt etwas? Oder steht da ein neues Wort an der gleichen Stelle?",
    "Steht im zweiten Satz etwas, das im ersten gar nicht vorkommt?",
    "Achte auf die Fragezeichen."
  ];
  var KETTE = ["cc", "bb", "dv", "cn", "sh"];

  var kette = {
    pfeile: "alle",
    start: function (api) {
      var t = api.team;
      t.i = 0; t.sel = 0; t.fehler = 0; t.ok = 0; t.wackel = 0; t.tipp = "";
      api.hinweis("Pfeile: eine Antwort wählen. Leertaste: antworten.");
    },
    taste: function (api, k) {
      var t = api.team;
      if (t.ok) return;
      if (k === "space") { antwort(api, t.sel); return; }
      var col = t.sel % 2, row = Math.floor(t.sel / 2);
      if (k === "left") col = 0; if (k === "right") col = 1; if (k === "up") row = 0; if (k === "down") row = 1;
      t.sel = row * 2 + col;
    },
    tippen: function (api, x, y) {
      var t = api.team;
      if (t.ok || y < 396 || y > 536) return;
      var col = x < 400 ? 0 : 1, row = y < 466 ? 0 : 1;
      t.sel = row * 2 + col; antwort(api, t.sel);
    },
    zeichne: function (api, now) {
      var c = api.ctx, t = api.team, g = GLIEDER[Math.min(3, t.i)];
      api.raum(FLUSS, "tag");
      c.fillStyle = "rgba(58,29,18,0.55)"; c.fillRect(0, 0, api.W, api.H);
      api.box(150, 10, 500, 56, 14, "#FFF6E1", 4);
      api.text("Die Flüsterkette", 400, 30, 22, api.INK, true);
      api.text("Glied " + (Math.min(3, t.i) + 1) + " von 4: Was ist beim Weitererzählen passiert?", 400, 54, 14, api.INK);
      // the chain of heads
      KETTE.forEach(function (w, n) {
        var x = 160 + n * 120, an = n === t.i || n === t.i + 1, fertig = n <= t.i;
        c.globalAlpha = an || fertig ? 1 : 0.45;
        c.fillStyle = an ? "#F2B632" : "#FFF6E1"; c.beginPath(); c.arc(x, 112, 34, 0, Math.PI * 2); c.fill();
        c.strokeStyle = api.INK; c.lineWidth = 3; c.stroke();
        if (w === "sh") api.sh("spricht", x, 140, 62); else api.kopf(w, 0, x, 142, 62);
        c.globalAlpha = 1;
        if (n < 4) { c.strokeStyle = n < t.i ? "#86A47C" : "#FFF6E1"; c.lineWidth = 4; c.beginPath(); c.moveTo(x + 40, 112); c.lineTo(x + 80, 112); c.stroke(); c.beginPath(); c.moveTo(x + 72, 104); c.lineTo(x + 80, 112); c.lineTo(x + 72, 120); c.stroke(); }
      });
      // the two sentences
      var dx = t.wackel && now - t.wackel < 400 ? Math.sin((now - t.wackel) / 30) * 6 : 0;
      api.box(24, 164, 368, 210, 18, "#FFF6E1", 3);
      api.text(NAME[g.von] + " hat gesagt:", 44, 188, 15, "#C5604F", false, "left");
      zeilen(api, g.a, 44, 220, 330, 17);
      api.box(408 + dx, 164, 368, 210, 18, "#FFF6E1", 3);
      api.text(NAME[g.zu] + " hat gehört:", 428 + dx, 188, 15, "#C5604F", false, "left");
      zeilen(api, g.b, 428 + dx, 220, 330, 17);
      // the four answers
      ARTEN.forEach(function (a, n) {
        var x = n % 2 ? 408 : 24, y = n < 2 ? 396 : 470, on = t.sel === n, gut = t.ok && n === g.art;
        api.box(x, y, 368, 62, 14, gut ? "#DFF0CF" : on ? "#FFE9A8" : "#FFF6E1", on ? 5 : 3);
        zeilen(api, a, x + 14, y + 32, 340, 16, api.INK, true);
      });
      // explanation or tip
      if (t.ok) { api.box(24, 542, 752, 52, 14, "#86A47C", 3); zeilen(api, g.warum, 40, 560, 720, 15, "#FFF6E1", true); }
      else if (t.tipp) { api.box(24, 542, 752, 52, 14, "#F2B632", 3); zeilen(api, t.tipp, 40, 560, 720, 15, api.INK, true); }
    },
    auto: function (api) {
      var t = api.team;
      (function schritt() {
        if (t.i > 3) return;
        t.sel = GLIEDER[t.i].art; antwort(api, t.sel);
        setTimeout(schritt, 700);
      })();
    }
  };
  var NAME = { cc: "Charming Churro", bb: "Biscoff", dv: "Dough Vinci", cn: "Choc Noir", sh: "Sweetheart" };
  function antwort(api, n) {
    var t = api.team, g = GLIEDER[t.i];
    if (t.ok || !g) return;
    if (n !== g.art) { t.fehler++; t.wackel = performance.now(); t.tipp = TIPP[t.i]; return; }
    t.ok = performance.now(); t.tipp = "";
    setTimeout(function () {
      t.ok = 0; t.i++; t.sel = 0;
      if (t.i > 3) { t.i = 4; api.fertig({ fehler: t.fehler }); }
    }, 1900);
  }

  /* ---------- the story ---------- */
  AB.add({
    id: "geruecht", nr: 10, titel: "Das habe ich gehört …",
    thema: "Gerüchte · Wahrheit · Verantwortung",
    frage: "Stimmt alles, was man sich erzählt?",
    bild: FLUSS, dauer: "etwa 13 Minuten",
    text: "Ein Satz flüstert sich durch die ganze Stadt: Charming Churro findet Gold Standards Fest-Programm langweilig. Gold Standard ist traurig. Aber wer hat das eigentlich gesagt?",
    start: "anfang",
    auto: { "0": [1, 0, 0], "1": [0, 1, 1], "2": [3, 0, 2, 0], "3": [2, 1, 3, 1], "4": [0, 0, 2, 2] },
    spiele: { kette: kette },
    szenen: {
      anfang: [
        { musik: "froh" },
        { ort: FLUSS, licht: "tag" }, { leute: [{ wer: "cn", x: 330, b: 3, flip: true }] }, { sx: 180 },
        { w: "*", t: "Früh am Morgen am Fluss. Choc Noir taucht neben Sweetheart auf. Lautlos, wie immer." },
        { w: "cn", m: 1, t: "Psst. Sweetheart. Ein Hinweis. Streng geheim." },
        { w: "sh", p: "verwirrt", t: "Guten Morgen, Choc Noir." },
        { w: "cn", m: 0, t: "Charming Churro findet Gold Standards Fest-Programm langweilig. Und sie will beim Fest nicht tanzen." },
        { w: "sh", p: "besorgt", t: "Was? Churro will nicht tanzen? Churro will IMMER tanzen." },
        { w: "cn", m: 1, t: "Ich sage nur, was ich gehört habe. Ein Detektiv hört viel." },
        { frage: "Was macht Sweetheart?", wahl: [
          { t: "«Das muss Gold Standard wissen! Ich gehe sofort zu ihm.»", tun: [
            { setze: { selbst: true } }, { merke: { geruecht_selbst: true } },
            { szene: "cafe" }
          ] },
          { t: "«Von wem hast du das?»", tun: [
            { w: "cn", m: 0, t: "Ein Detektiv nennt seine Quellen nicht." },
            { w: "cn", m: 2, t: "… Von Dough Vinci." },
            { setze: { quelle: true } },
            { szene: "suche" }
          ] },
          { t: "«Das klingt gar nicht nach Churro.»", tun: [
            { w: "cn", m: 2, t: "Hm. Da hast du eigentlich recht. Ich habe es nicht überprüft. Das ist … sehr unprofessionell von mir." },
            { szene: "suche" }
          ] },
          { t: "«Ich will das nicht hören. Das ist Gerede.»", tun: [
            { w: "cn", m: 3, t: "Gerede? Ich nenne es Information." },
            { weg: "cn" },
            { w: "*", t: "Sweetheart geht weiter. Aber der Satz geht mit. Er klebt im Kopf wie ein Kaugummi am Schuh." },
            { szene: "cafe" }
          ] }
        ] }
      ],

      cafe: [
        { musik: "froh" },
        { ort: CAFE, licht: "tag" }, { leute: [{ wer: "gs", x: 520, b: 0, flip: true }] }, { sx: 260 },
        { wenn: function (m) { return m.selbst; }, dann: [
          { w: "sh", p: "spricht", t: "Gold Standard! Churro findet dein Programm langweilig. Und sie will beim Fest nicht tanzen!" },
          { stelle: { wer: "gs", b: 3 } },
          { w: "gs", m: 3, t: "Langweilig? Ich habe drei Wochen an diesem Programm gearbeitet." },
          { w: "*", t: "Gold Standard nimmt einen Stift. Er streicht eine Zeile durch: «20 Uhr: Churros Tanz»." },
          { w: "gs", m: 3, t: "Dann streiche ich das eben. Wer nicht will, muss nicht." },
          { w: "sh", p: "besorgt", t: "Ich wollte doch helfen. Warum fühlt es sich dann so schlecht an?" },
          { w: "gs", m: 0, t: "Hat Churro dir das selbst gesagt?" },
          { w: "sh", p: "verwirrt", t: "Nein … Choc Noir hat es mir erzählt." },
          { w: "gs", m: 0, t: "Und wer hat es ihm erzählt?" }
        ], sonst: [
          { stelle: { wer: "gs", b: 3 } },
          { w: "*", t: "Im Café sitzt Gold Standard vor seinem Programm. Er streicht eine Zeile durch: «20 Uhr: Churros Tanz»." },
          { w: "gs", m: 3, t: "Hast du es auch gehört? Alle reden darüber. Churro findet mein Programm langweilig." },
          { w: "gs", m: 3, t: "Biscoff hat es Dough Vinci gesagt, Dough Vinci hat es Choc Noir gesagt, und Choc Noir sagt es allen." }
        ] },
        { w: "sh", p: "mutig", t: "Ich finde heraus, was Churro wirklich gesagt hat." },
        { szene: "suche" }
      ],

      suche: [
        { musik: "spannend" },
        { ort: FLUSS, licht: "tag" },
        { leute: [{ wer: "dv", x: 250, b: 0 }, { wer: "bb", x: 450, b: 0 }, { wer: "cc", x: 670, b: 1, flip: true }, { wer: "cn", x: 90, b: 3 }] }, { sx: 160 },
        { w: "*", t: "Sweetheart geht die Kette zurück. Choc Noir folgt ihm. «Ich ermittle mit», sagt er. «Gegen mich selbst. Spannend.»" },
        { wenn: function (m, g) { return g.partei === "beide" || g.partei === "zuhoeren"; }, dann: [
          { w: "cn", m: 0, t: "Seit dem Streit an der Festwand weiss ich: Zuerst alle Seiten hören. Ich habe es nur … heute Morgen vergessen." }
        ] },
        { erkunden: {
          ziel: "Geh die Flüsterkette zurück. Frag jeden, was er gehört und was er weitererzählt hat.",
          punkte: [
            { id: "dv", x: 250, name: "Dough Vinci fragen", t: [
              { w: "dv", m: 1, t: "Ich? Ich habe nur gesagt, was Biscoff gesagt hat: Churro findet das Programm langweilig." },
              { w: "sh", p: "hoert-zu", t: "Hat Biscoff wirklich «langweilig» gesagt?" },
              { w: "dv", m: 2, t: "Er hat gesagt … sie freut sich gar nicht. Das ist doch fast das Gleiche. Oder?" },
              { w: "dv", m: 2, t: "Und das mit dem Tanzen … das habe ich vielleicht ein kleines bisschen dazugemalt. Es klang so dramatisch!" },
              { setze: { dv: true } }
            ] },
            { id: "bb", x: 450, name: "Biscoff fragen", t: [
              { stelle: { wer: "bb", b: 3 } },
              { w: "bb", m: 2, t: "Ups. Ich habe nur die Hälfte gehört. Ich hatte gerade die Tasse am Mund. Blubb." },
              { w: "bb", m: 0, t: "Churro hat irgendwas gesagt mit «sooo lang» und «gar nicht» und «freuen». Daraus habe ich … einen Satz gebaut." },
              { wenn: function (m, g) { return g.draussen === "fragen" || g.draussen_repariert; }, dann: [
                { w: "bb", m: 1, t: "Du fragst gern nach, oder? Beim Turnier hast du mich auch gefragt. Das mag ich an dir." }
              ] },
              { stelle: { wer: "bb", b: 0 } },
              { setze: { bb: true } }
            ] },
            { id: "cc", x: 670, name: "Charming Churro fragen", t: [
              { w: "cc", m: 1, t: "Was ich über das Programm gesagt habe? Dass es sooo lang ist, dass ich gar nicht weiss, worauf ich mich zuerst freuen soll!" },
              { w: "cc", m: 1, t: "Darling, ich freue mich auf ALLES. Warum fragst du?" },
              { frage: "Soll Sweetheart ihr vom Gerücht erzählen?", wahl: [
                { t: "«Über dich wird etwas erzählt, das nicht stimmt. Ich will, dass du es weisst.»", tun: [
                  { stelle: { wer: "cc", b: 0 } },
                  { w: "cc", m: 3, t: "Über mich? Dass ich das Programm langweilig finde? Oh nein. Und Gold Standard glaubt das jetzt?" },
                  { w: "cc", m: 3, t: "Danke, dass du es mir sagst. Auch wenn es wehtut." },
                  { setze: { cc_weiss: true } }
                ] },
                { t: "«Ach, nur so.» Und erst mal selber weiterforschen.", tun: [
                  { w: "cc", m: 2, t: "Nur so? Du schaust aber gar nicht «nur so»." }
                ] }
              ] },
              { setze: { cc: true } }
            ] },
            { id: "cn", x: 90, name: "Choc Noir nochmals fragen", t: [
              { w: "cn", m: 0, t: "Ich habe es in mein Notizbuch geschrieben. Siehst du? «Churro langweilig?? Will nicht tanzen?? Überprüfen!»" },
              { w: "sh", p: "denkt", t: "Da sind ja Fragezeichen!" },
              { w: "cn", m: 2, t: "Ja. Die habe ich dir … nicht mitgesagt. Fragezeichen sind beim Flüstern schwer auszusprechen." },
              { setze: { cn: true } }
            ] }
          ],
          fertig: function (m) { return m._v_dv && m._v_bb && m._v_cc && m._v_cn ? [{ szene: "kette" }] : null; }
        } }
      ],

      kette: [
        { musik: "froh" },
        { ort: FLUSS, licht: "tag" }, { sx: 400 },
        { w: "sh", p: "denkt", t: "Jetzt habe ich alle Stücke. Ich lege die Flüsterkette nach. Glied für Glied." },
        { spiel: "kette" },
        { w: "sh", p: "denkt", t: "Aus «Ich freue mich auf alles» wurde «Sie will nicht tanzen». In vier kleinen Schritten. Keiner wollte gemein sein." },
        { w: "cn", m: 2, t: "Erstaunlich. Ein Gerücht ist wie eine Schneeballschlacht. Jeder wirft nur ein bisschen, und am Ende ist einer ganz nass." },
        { szene: "entscheiden" }
      ],

      entscheiden: [
        { musik: "spannend" },
        { ort: CAFE, licht: "tag" }, { leute: [{ wer: "gs", x: 540, b: 3, flip: true }] }, { sx: 280 },
        { w: "*", t: "Zurück im Café. Gold Standard hat das Programm neu geschrieben. Ohne Tanz." },
        { w: "gs", m: 3, t: "Sweetheart. Du warst den ganzen Morgen unterwegs. Sag mir ehrlich: Stimmt es, was alle sagen?" },
        { inneres: {
          frage: "Gold Standard wartet auf eine Antwort.",
          gedanken: [
            { name: "Wichtig sein", farbe: "#E08A4A", t: "Als ich das Geheimnis wusste, habe ich mich kurz ganz wichtig gefühlt." },
            { name: "Mitgefühl", farbe: "#D97B8A", t: "Gold Standard sieht so traurig aus. Er hat drei Wochen an seinem Programm gearbeitet." },
            { name: "Freundschaft", farbe: "#F2B632", t: "Churro freut sich aufs Fest. Sie hat nichts Böses gesagt." },
            { name: "Ein komisches Gefühl", farbe: "#8C6BB1", t: function (m) { return m.selbst ? "Ich habe es ihm heute Morgen selbst erzählt. Ohne nachzufragen." : "Ich bin froh, dass ich es nicht weitererzählt habe. Aber ich habe es kurz geglaubt."; } },
            { name: "Angst", farbe: "#749CBE", t: "Wenn ich mich einmische, ist vielleicht jemand sauer auf mich. Dough Vinci. Oder Choc Noir." }
          ],
          schluss: "Neugierig sein ist nicht schlimm. Wichtig ist, was Sweetheart jetzt mit dem macht, was er weiss."
        } },
        { frage: "Was sagt Sweetheart?", wahl: [
          { t: "«Ich bin die Flüsterkette nachgegangen. Churro hat etwas ganz anderes gesagt.»", tun: [
            { setze: { weg: "korrigiert" } }, { merke: { geruecht: "korrigiert" } },
            { w: "sh", p: "spricht", t: "Sie hat gesagt: «Das Programm ist sooo lang, da weiss ich gar nicht, worauf ich mich zuerst freuen soll!»" },
            { wenn: function (m) { return m.selbst; }, dann: [
              { w: "sh", p: "entschuldigt", t: "Und ich habe es dir heute Morgen weitererzählt, ohne zu fragen. Das tut mir leid." },
              { setze: { repariert: true } }, { merke: { geruecht_repariert: true } }
            ] },
            { stelle: { wer: "gs", b: 1 } },
            { w: "gs", m: 2, t: "Sie FREUT sich? Auf alles?" },
            { w: "gs", m: 1, t: "Dann schreibe ich den Tanz sofort wieder hin. Mit Goldstift. Doppelt unterstrichen." },
            { szene: "versoehnen" }
          ] },
          { t: "«Frag sie doch selbst. Ich komme mit.»", tun: [
            { setze: { weg: "gefragt" } }, { merke: { geruecht: "gefragt" } },
            { w: "gs", m: 2, t: "Selbst fragen? Und wenn es stimmt?" },
            { w: "sh", p: "mutig", t: "Dann weisst du es wenigstens von ihr. Nicht von vier anderen." },
            { wenn: function (m) { return m.selbst; }, dann: [
              { w: "sh", p: "entschuldigt", t: "Und … ich habe es dir heute Morgen weitererzählt, ohne zu fragen. Das war nicht gut." },
              { setze: { repariert: true } }, { merke: { geruecht_repariert: true } }
            ] },
            { szene: "versoehnen" }
          ] },
          { t: "«Ich weiss nicht. Alle sagen es halt.»", tun: [
            { setze: { weg: "weitergesagt" } }, { merke: { geruecht: "weitergesagt" } },
            { w: "gs", m: 3, t: "Ja. Alle sagen es. Dann wird es wohl stimmen." },
            { w: "*", t: "Gold Standard hängt das neue Programm ans Fenster. Ohne Tanz." },
            { szene: "abend" }
          ] },
          { t: "«Das geht mich eigentlich nichts an.»", tun: [
            { setze: { weg: "raus" } }, { merke: { geruecht: "raus" } },
            { w: "gs", m: 3, t: "Hm. Ja. Wahrscheinlich nicht." },
            { szene: "abend" }
          ] }
        ] }
      ],

      abend: [
        { musik: "traurig" },
        { ort: BUEHNE, licht: "abend" }, { leute: [{ id: "ccmuede", bild: "spiel/sh/churro-erschoepft.webp", x: 560, h: 210 }] }, { sx: 280 },
        { w: "*", t: "Am Abend, hinter der Festbühne. Churro sitzt auf einem Koffer. Ihr Tanzkleid hängt am Haken." },
        { w: "cc", m: 3, t: "Gold Standard hat meinen Tanz gestrichen. Er sagt, ich wolle ja nicht tanzen. Ich verstehe gar nichts mehr." },
        { augen: {
          titel: "Das gleiche Gerücht, mit anderen Augen.",
          seiten: [
            ["bb", 0, "Ich habe nur die Hälfte gehört. Ich wollte niemandem schaden. Ich wollte nur etwas Spannendes erzählen."],
            ["dv", 2, "Ich habe es ein bisschen spannender gemacht. Spannend ist doch gut? … Heute nicht, glaube ich."],
            ["cn", 0, "Ich habe es als Hinweis notiert. Ein Hinweis ist noch kein Beweis. Das habe ich beim Flüstern vergessen."],
            ["cc", 3, "Ich habe mich auf alles gefreut. Und plötzlich war ich die, die alles doof findet."],
            ["sh", "besorgt", function (m) { return m.weg === "raus" ? "Ich wusste, dass es nicht stimmt. Ich habe nichts gesagt. Jetzt sitzt Churro hier." : "Ich habe gesagt: «Alle sagen es.» Damit war ich auch ein Glied in der Kette."; }]
          ],
          schluss: "Ein Gerücht wächst mit jedem, der es weitergibt. Aber jeder kann es auch stoppen. Sogar noch am Abend."
        } },
        { setze: { augen: true } },
        { frage: "Was macht Sweetheart jetzt?", wahl: [
          { t: "Zu Gold Standard laufen und ihm sagen, was Churro wirklich gesagt hat.", tun: [
            { setze: { repariert: true } }, { merke: { geruecht_repariert: true } },
            { w: "sh", p: "mutig", t: "Warte hier, Churro. Ich bin gleich zurück. Mit Gold Standard." },
            { w: "*", t: "Sweetheart rennt quer über den Festplatz. Gold Standard hört zu. Dann rennt er zurück. Schneller als Sweetheart." },
            { szene: "versoehnen" }
          ] },
          { t: "Churro mitnehmen und zusammen zu Gold Standard gehen.", tun: [
            { setze: { repariert: true } }, { merke: { geruecht_repariert: true } },
            { w: "sh", p: "spricht", t: "Komm, Churro. Du sagst ihm selbst, was du gesagt hast. Ich komme mit." },
            { w: "cc", m: 2, t: "Mit dir? Okay. Ich hole nur schnell mein Tanzkleid. Man weiss ja nie." },
            { szene: "versoehnen" }
          ] },
          { t: "Churro trösten, aber nichts weiter tun.", tun: [
            { w: "sh", p: "hoert-zu", t: "Das ist gemein, was passiert ist. Es tut mir leid." },
            { w: "cc", m: 0, t: "Danke. Das hilft ein bisschen. Aber tanzen darf ich trotzdem nicht." },
            { szene: "still" }
          ] }
        ] }
      ],

      versoehnen: [
        { musik: "ruhig" },
        { ort: NACHT, licht: "tag" },
        { leute: [{ wer: "gs", x: 360, b: 1 }, { wer: "cc", x: 500, b: 2, flip: true }, { wer: "bb", x: 630, b: 2 }, { wer: "dv", x: 720, b: 0, flip: true }] }, { sx: 200 },
        { w: "*", t: "Am Abend auf dem Festplatz. Gold Standard und Churro stehen sich gegenüber." },
        { w: "cc", m: 1, t: "Ich habe gesagt, dass dein Programm so voll ist, dass ich nicht weiss, worauf ich mich zuerst freuen soll. Ich freue mich auf ALLES." },
        { w: "gs", m: 3, t: "Und ich habe einfach geglaubt, was alle sagen. Statt dich zu fragen. Entschuldigung, Churro." },
        { w: "bb", m: 0, t: "Und ich habe nur halb zugehört. Entschuldigung. Ich trinke ab jetzt erst NACH dem Zuhören." },
        { w: "dv", m: 0, t: "Und ich habe das mit dem Tanzen dazugemalt. Das war … künstlerische Freiheit an der falschen Stelle." },
        { w: "gs", m: 1, t: "20 Uhr: Churros Tanz! Und daneben schreibe ich ein Schild: «Erst fragen, dann glauben.»" },
        { w: "*", t: "Um 20 Uhr tanzt Charming Churro. Sie tanzt so, dass sogar die Laternen mitwippen." },
        { wert: "ehrlichkeit", warum: function (m) { return m.weg === "weitergesagt" || m.weg === "raus" ? "Zuerst hat er nichts klargestellt. Am Abend hat er doch noch gesagt, was Churro wirklich gesagt hat. Spät, aber ehrlich." : "Er hat nicht weitergegeben, was alle sagen, sondern herausgefunden, was wirklich gesagt wurde."; } },
        { wenn: function (m) { return m.weg === "gefragt"; }, dann: [
          { wert: "respekt", warum: "Er hat dafür gesorgt, dass Churro selbst sagen darf, was sie meint. Statt über sie zu reden." }
        ] },
        { wenn: function (m) { return m.repariert; }, dann: [
          { wert: "verantwortung", warum: "Er war selbst ein Glied der Flüsterkette. Dann hat er geholfen, sie wieder aufzulösen." }
        ] },
        { wenn: function (m) { return m.weg === "korrigiert" && !m.selbst; }, dann: [
          { wert: "zivilcourage", warum: "Alle sagten es. Er hat trotzdem gesagt: «So war es nicht.»" }
        ] },
        { wert: "verstaendnis", warum: "Er hat gesehen, dass keiner in der Kette gemein sein wollte. Und dass am Ende trotzdem jemand verletzt war." },
        { szene: "schluss" }
      ],

      still: [
        { musik: "traurig" },
        { ort: NACHT, licht: "tag" }, { leute: [] }, { sx: 400 },
        { w: "*", t: "Um 20 Uhr ist die Bühne leer. Die Leute fragen, wo Churros Tanz geblieben ist. Niemand weiss es so genau." },
        { w: "sh", p: "besorgt", t: "Vielleicht hätte ich noch etwas tun können. Morgen gehe ich zu Gold Standard." },
        { szene: "schluss" }
      ],

      schluss: [
        { musik: "froh" },
        { tagebuch: {
          text: function (m) {
            var a = "Heute ist ein Satz durch die ganze Stadt gewandert: Churro finde Gold Standards Programm langweilig. ";
            a += m.selbst ? "Ich habe ihn Gold Standard selbst erzählt, ohne zu fragen. " : "Ich habe ihn auch gehört. ";
            if (m.weg === "korrigiert" || m.weg === "gefragt") return a + "Dann bin ich der Flüsterkette nachgegangen. Churro hatte gesagt, dass sie sich auf ALLES freut. Am Abend hat sie getanzt, und Gold Standard hat ein Schild gemalt: «Erst fragen, dann glauben.»";
            if (m.repariert) return a + "Zuerst habe ich nichts klargestellt. Am Abend sass Churro traurig hinter der Bühne. Da bin ich losgerannt. Um 20 Uhr hat sie doch noch getanzt.";
            return a + "Ich wusste, dass es nicht stimmt, und habe es nicht gesagt. Um 20 Uhr war die Bühne leer.";
          },
          auswahl: [
            "Nicht alles, was man hört, stimmt.",
            "Beim Weitererzählen wird eine Geschichte grösser.",
            "Lieber die Person selbst fragen als über sie reden.",
            "Man kann ein Gerücht stoppen, auch wenn man es selbst weitergesagt hat.",
            "Ein Fragezeichen ist wichtig."
          ]
        } },
        { ende: 1 }
      ]
    }
  });
})();
