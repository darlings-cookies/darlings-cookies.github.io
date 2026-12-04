/* =====================================================================
   Sweethearts Abenteuer – Kapitel 13: «Das war nicht so gemeint»
   Intention · impact · trust. Choc Noir has solved his hundredth case.
   Sweetheart plans the most beautiful surprise party ever, and writes on
   the banner what Choc Noir once told him in confidence: that he is a
   little afraid of the dark. He means it as the biggest compliment. The
   format of this file is explained at the top of
   js/spiel-the-sweetheart-abenteuer.js.

   Remembered for other adventures (g = D.merk):
     g.gemeint = "fragen"      went to Choc Noir and asked what was wrong
               | "verteidigt"  first said «I only meant well!», then went
               | "abgehaengt"  took the banner down first, then went
               | "spaet"       waited, went only in the evening
   Refers to: g.nichtich (Kapitel 3) when Choc Noir remembers giving advice.
   ===================================================================== */
(function () {
  "use strict";
  var AB = window.SH_ABENTEUER;
  if (!AB) return;

  var ZIMMER = "spiel/sh/ort-zimmer.webp", CAFE = "spiel/gs/ort-cafe.webp", BUERO = "spiel/cn/ort-buero.webp", PROMENADE = "spiel/sh/ort-promenade.webp";
  var BANNER = "«CHOC NOIR HAT ANGST IM DUNKELN – UND IST TROTZDEM DER MUTIGSTE DETEKTIV DER WELT!»";

  /* ---------- the challenge: everybody hides before Choc Noir comes ---------- */
  var FREUNDE = ["gs", "cc", "dv", "bb"];
  var NAME = { gs: "Gold Standard", cc: "Charming Churro", dv: "Dough Vinci", bb: "Biscoff" };
  var PLAETZE = [
    { id: "theke", name: "Theke", platz: 2, nein: {} },
    { id: "vorhang", name: "Vorhang", platz: 1, nein: { cc: "Churros Absätze gucken unten aus dem Vorhang. Klick, klack!" } },
    { id: "kiste", name: "Mehlkiste", platz: 1, nein: { gs: "«In eine Kiste? Ich? Da drin ist es nicht ordentlich!» Gold Standard steigt wieder aus." } },
    { id: "tisch", name: "Unterm Tisch", platz: 1, nein: { dv: "Dough Vincis bunte Mütze leuchtet unter dem Tischtuch hervor wie ein Regenbogen." } },
    { id: "pflanze", name: "Palme", platz: 1, nein: { bb: "Hinter der Palme dampft es. Biscoff hat seine Kaffeetasse dabei. Natürlich." } }
  ];
  var SCHRITTE = 10, KX = 40, KY = 210, KW = 136, KH = 150, KG = 8;
  function frei(t, i) { return PLAETZE[i].platz - t.drin[i].length; }
  var verstecken = {
    pfeile: "lr",
    start: function (api) {
      var t = api.team;
      t.wer = 0; t.sel = 0; t.drin = PLAETZE.map(function () { return []; });
      t.schritte = SCHRITTE; t.wackel = null; t.fertig = false; t.msg = "";
      api.hinweis("← → Versteck wählen, Leertaste: dort verstecken. Choc Noir kommt schon!");
    },
    taste: function (api, k) {
      var t = api.team;
      if (t.fertig) return;
      if (k === "left") t.sel = (t.sel + PLAETZE.length - 1) % PLAETZE.length;
      if (k === "right") t.sel = (t.sel + 1) % PLAETZE.length;
      if (k === "space") verstecke(api, t.sel);
    },
    tippen: function (api, x, y) {
      var t = api.team;
      if (t.fertig || y < KY || y > KY + KH) return;
      var i = Math.floor((x - KX) / (KW + KG));
      if (i < 0 || i >= PLAETZE.length) return;
      t.sel = i; verstecke(api, i);
    },
    zeichne: function (api, now) {
      var c = api.ctx, t = api.team;
      api.raum(CAFE, "tag");
      c.fillStyle = "rgba(58,29,18,0.35)"; c.fillRect(0, 0, api.W, api.H);
      api.box(110, 16, 580, 70, 16, "#FFF6E1", 4);
      api.text("Alle verstecken!", 400, 40, 22, api.INK, true);
      api.text("Jeder braucht ein gutes Versteck. Nicht jedes passt zu jedem.", 400, 68, 15, api.INK);
      /* Choc Noir's footsteps: how far away he still is */
      api.box(560, 100, 220, 84, 14, "#3A1D12", 0);
      api.text("Choc Noir kommt …", 670, 118, 15, "#FFF6E1");
      for (var s = 0; s < SCHRITTE; s++) {
        c.fillStyle = s < t.schritte ? "#F2B632" : "rgba(255,246,225,0.25)";
        c.beginPath(); c.ellipse(582 + s * 20, 152 + (s % 2) * 10, 6, 9, 0.3, 0, Math.PI * 2); c.fill();
      }
      /* the hiding places */
      PLAETZE.forEach(function (p, i) {
        var x = KX + i * (KW + KG), sel = i === t.sel, wack = t.wackel && t.wackel[0] === i && now - t.wackel[1] < 500 ? Math.sin((now - t.wackel[1]) / 30) * 6 : 0;
        api.box(x + wack, KY, KW, KH, 16, sel ? "#FFE9A8" : "#FFF6E1", sel ? 5 : 3);
        api.text(p.name, x + KW / 2 + wack, KY + 22, 14, api.INK);
        api.text(frei(t, i) > 0 ? "Platz für " + frei(t, i) : "voll", x + KW / 2 + wack, KY + 44, 13, frei(t, i) > 0 ? "#2F6B1E" : "#A23B2E");
        t.drin[i].forEach(function (w, n) { api.kopf(w, 1, x + KW / 2 + (t.drin[i].length > 1 ? (n ? 30 : -30) : 0) + wack, KY + KH - 8, 78); });
      });
      /* whose turn it is */
      if (!t.fertig && t.wer < FREUNDE.length) {
        var w = FREUNDE[t.wer];
        api.box(40, 390, 360, 120, 18, "#FFF6E1", 4);
        api.kopf(w, 2, 110, 500, 100);
        api.text(NAME[w], 270, 425, 20, api.INK, true);
        api.text("Wohin? (" + (t.wer + 1) + " von 4)", 270, 460, 16, api.INK);
        FREUNDE.slice(t.wer + 1).forEach(function (q, n) { api.kopf(q, 0, 450 + n * 70, 500, 60); });
      }
      if (t.msg) { api.box(40, 524, 720, 58, 16, "#F2B632", 3); api.text(t.msg, 400, 553, 15, api.INK); }
      if (t.fertig) { api.box(230, 400, 340, 70, 18, t.fertig === "entdeckt" ? "#749CBE" : "#8FB84E", 4); api.text(t.fertig === "entdeckt" ? "Die Tür geht auf …" : "Alle versteckt! Pssst!", 400, 435, 22, "#FFF6E1", true); }
    },
    auto: function (api) {
      var t = api.team;
      t.drin = [["gs", "cc"], ["dv"], ["bb"], [], []]; t.wer = 4; t.fertig = "versteckt";
      setTimeout(function () { api.fertig("versteckt"); }, 300);
    }
  };
  function verstecke(api, i) {
    var t = api.team, w = FREUNDE[t.wer], p = PLAETZE[i];
    if (frei(t, i) <= 0) { t.msg = "Da ist schon jemand. Such einen anderen Platz!"; t.wackel = [i, performance.now()]; return; }
    if (p.nein[w]) { t.msg = p.nein[w]; t.wackel = [i, performance.now()]; t.schritte -= 1; }
    else { t.drin[i].push(w); t.wer++; t.msg = ""; t.schritte -= 1; }
    if (t.wer >= FREUNDE.length) { t.fertig = "versteckt"; setTimeout(function () { api.fertig("versteckt"); }, 1300); return; }
    if (t.schritte <= 0) { t.fertig = "entdeckt"; t.msg = "Zu spät! Choc Noir steht schon in der Tür."; setTimeout(function () { api.fertig("entdeckt"); }, 1500); }
  }

  /* ---------- the story ---------- */
  var ALLE = [{ wer: "dv", x: 210 }, { wer: "bb", x: 330 }, { wer: "gs", x: 560, flip: true }, { wer: "cc", x: 670, flip: true }];
  function ruhe(m) { return m.weg === "spaet"; }

  AB.add({
    id: "gemeint", nr: 13, titel: "Das war nicht so gemeint",
    thema: "Absicht · Wirkung · Vertrauen",
    frage: "Wenn ich es lieb meine, ist es dann auch lieb?",
    bild: CAFE, dauer: "etwa 12 Minuten",
    text: "Choc Noir hat seinen hundertsten Fall gelöst. Sweetheart plant die schönste Überraschungsparty aller Zeiten, mit einem riesigen Banner. Darauf steht das grösste Kompliment, das er sich vorstellen kann.",
    start: "anfang",
    auto: { "0": [0, 0, 0], "1": [1, 0, 1, 0, 1], "2": [2, 0, 3, 2], "3": [3, 0, 2, 0, 0] },
    spiele: { verstecken: verstecken },
    szenen: {
      anfang: [
        { musik: "froh" },
        { ort: ZIMMER, licht: "tag" }, { leute: [] }, { sx: 400 }, { pose: "denkt" },
        { w: "*", t: "Choc Noir hat seinen hundertsten Fall gelöst. Hundert! Das muss gefeiert werden." },
        { w: "sh", p: "jubelt", t: "Ich mache ihm eine Überraschung. Die schönste, die es je gab." },
        { w: "*", t: "Sweetheart denkt an letzte Woche. An der Limmat, spät am Abend. Die Laterne hat geflackert." },
        { w: "*", t: "Choc Noir hat ganz leise gesagt: «Weisst du was? Ich habe ein bisschen Angst im Dunkeln. Darum ist meine Lampe immer dabei. Das weiss niemand.»" },
        { w: "sh", p: "herz", t: "Er hat Angst und geht trotzdem jede Nacht auf Patrouille. Das ist das Mutigste, was ich kenne!" },
        { w: "sh", p: "jubelt", t: "Genau das schreibe ich auf das Banner. Damit alle wissen, wie mutig er ist." },
        { pose: null },
        { szene: "cafe" }
      ],

      cafe: [
        { musik: "froh" },
        { ort: CAFE, licht: "tag" }, { leute: ALLE }, { sx: 420 },
        { w: "*", t: "Im Café wird alles vorbereitet. In einer Stunde kommt Choc Noir. Er glaubt, er sei zu einem ganz normalen Kaffee eingeladen." },
        { erkunden: {
          ziel: "Schau, wie weit die anderen sind. Und sieh dir das Banner an.",
          punkte: [
            { id: "banner", x: 450, name: "das Banner ansehen", t: [
              { w: "*", t: "Über der Theke hängt das Banner. Riesige Buchstaben, mit Glitzer:" },
              { w: "*", t: BANNER },
              { w: "sh", p: "jubelt", t: "Perfekt. Er wird sich so freuen." }
            ] },
            { id: "gs", x: 560, name: "mit Gold Standard reden", t: [
              { w: "gs", m: 1, t: "Ich habe einen Kuchen in Form einer Lupe gebacken. Schokoglasur. Genau 24 Zentimeter. Wie seine echte Lupe." },
              { w: "gs", m: 0, t: "Und das Banner ist … sehr ausführlich. Hast du das ganz allein geschrieben?" },
              { w: "sh", p: "spricht", t: "Ja! Es ist das schönste Kompliment, das ich kenne." }
            ] },
            { id: "cc", x: 670, name: "mit Charming Churro reden", t: [
              { w: "cc", m: 1, t: "Darling! Ich habe ein Lied gemacht. Mit dem Text vom Banner! «Er hat Angst im Duuunkeln …» Mit Vibrato!" },
              { w: "cc", m: 1, t: "Beim hohen C fliegt das Konfetti. Biscoff ist zuständig. Hoffentlich." }
            ] },
            { id: "dv", x: 210, name: "mit Dough Vinci reden", t: [
              { w: "dv", m: 1, t: "Die Buchstaben habe ich gemalt. Mit Glitzer. Weil Glitzer alles besser macht." },
              { w: "dv", m: 0, t: "Darf ich was fragen? … Weiss Choc Noir, dass das draufsteht?" },
              { w: "sh", p: "spricht", t: "Nein! Es ist doch eine Überraschung." },
              { w: "dv", m: 2, t: "Hm. Okay. Ich frag ja nur. Ich will ja auch nicht, dass alle wissen, dass ich mit einem Teddy schlafe." },
              { w: "dv", m: 2, t: "… Das hast du jetzt nicht gehört." },
              { setze: { dvfrage: true } }
            ] },
            { id: "bb", x: 330, name: "mit Biscoff reden", t: [
              { w: "bb", m: 1, t: "Konfetti-Kanone, Stufe eins. Nur ein kleines «Pff». Versprochen." },
              { w: "bb", m: 2, t: "Stufe zwei wäre «PENG». Stufe drei habe ich noch nie ausprobiert. Aus Gründen." }
            ] }
          ],
          fertig: function (m) {
            var n = ["gs", "cc", "dv", "bb"].filter(function (k) { return m["_v_" + k]; }).length;
            return m._v_banner && n >= 2 ? [{ szene: "verstecken" }] : null;
          }
        } }
      ],

      verstecken: [
        { musik: "spannend" },
        { ort: CAFE, licht: "tag" }, { leute: ALLE }, { sx: 420 },
        { w: "cc", m: 2, t: "Er kommt! Ich sehe ihn! Er ist schon bei der Brücke!" },
        { w: "gs", m: 2, t: "Alle verstecken! Sweetheart, du verteilst die Plätze. Schnell!" },
        { spiel: "verstecken" },
        { wenn: function (m) { return m.spiel_verstecken === "entdeckt"; }, dann: [
          { w: "*", t: "Die Tür geht auf. Choc Noir bleibt stehen und schaut sich um." },
          { w: "cn", m: 0, t: "Vier Verdächtige. Ein Kuchen in Form einer Lupe. Und unter dem Tisch riecht es nach Zimt. Ihr könnt rauskommen." }
        ], sonst: [
          { w: "*", t: "Alles ist still. Die Tür geht auf. Choc Noir kommt herein." },
          { w: "cn", m: 0, t: "Hallo? … Seltsam. Die Palme atmet." }
        ] },
        { szene: "party" }
      ],

      party: [
        { musik: "spannend" },
        { ort: CAFE, licht: "tag" },
        { leute: [{ wer: "dv", x: 160 }, { wer: "bb", x: 270 }, { wer: "cn", x: 560, flip: true }, { wer: "gs", x: 660, flip: true }, { wer: "cc", x: 740, flip: true }] }, { sx: 400 },
        { w: "*", t: "«ÜBERRASCHUNG!» Pff! Konfetti fliegt. Stufe eins hat funktioniert." },
        { w: "cn", m: 2, t: "Für … mich?" },
        { w: "cc", m: 1, t: "Und jetzt: das Lied! «Er hat Angst im Duuunkeln … und ist trotzdem sooo mutig!»" },
        { w: "*", t: "Alle schauen nach oben auf das Banner. Alle lesen es. Choc Noir auch." },
        { w: "bb", m: 1, t: "Angst im Dunkeln? DU? Der Nacht-Detektiv? Hahaha! Das ist ja lustig!" },
        { w: "gs", m: 2, t: "Biscoff!" },
        { w: "*", t: "Choc Noir sagt lange nichts. Er schaut nicht mehr auf das Banner. Er schaut auf seine Schuhe." },
        { w: "cn", m: 3, t: "… Danke. Das ist … sehr nett." },
        { w: "cn", m: 0, t: "Ich muss noch etwas überprüfen. Im Büro. Dringend." },
        { weg: "cn" },
        { w: "*", t: "Die Tür fällt ins Schloss. Der Lupen-Kuchen steht unberührt auf dem Tisch." },
        { w: "cc", m: 3, t: "Ich glaube, mein Lied war nicht so gut." },
        { inneres: {
          frage: "Warum ist Choc Noir gegangen?",
          gedanken: [
            { name: "Verwirrung", farbe: "#A68A64", t: "Ich habe doch etwas Schönes über ihn geschrieben. Das Schönste überhaupt!" },
            { name: "Stolz", farbe: "#E08A4A", t: "Das Banner ist wirklich toll geworden. Ich habe mir so viel Mühe gegeben." },
            { name: "Schreck", farbe: "#E5483B", t: "Er hat es mir ganz leise erzählt. Nur mir. Und jetzt hängt es über der Theke." },
            { name: "Ärger", farbe: "#B9705A", t: "Er hätte sich wenigstens ein bisschen freuen können." },
            { name: "Mitgefühl", farbe: "#D97B8A", t: "Vor allen hat Biscoff gelacht. Das war bestimmt schlimm für ihn." }
          ],
          schluss: "Sweetheart hat es lieb gemeint. Und trotzdem ist bei Choc Noir etwas anderes angekommen. Beides stimmt gleichzeitig."
        } },
        { frage: "Was macht Sweetheart?", wahl: [
          { t: "Zu Choc Noir gehen und fragen, was los ist.", tun: [
            { setze: { weg: "fragen" } },
            { w: "sh", p: "mutig", t: "Ich gehe zu ihm. Ihr könnt ja schon mal den Kuchen anschneiden. Aber nur ein kleines Stück." },
            { szene: "buero" }
          ] },
          { t: "Den anderen sagen: «Ich habe es doch nur gut gemeint!»", tun: [
            { w: "sh", p: "verwirrt", t: "Ich habe es doch nur gut gemeint! Es ist ein Kompliment!" },
            { w: "gs", m: 0, t: "Das wissen wir, Sweetheart." },
            { w: "dv", m: 0, t: "Gut gemeint und gut angekommen sind zwei verschiedene Sachen. Das habe ich bei meiner Mona Lisa mit Schnurrbart auch gelernt." },
            { w: "dv", m: 2, t: "Sie hat sich nie beschwert. Aber der Museumsdirektor schon." },
            { frage: "Und jetzt?", wahl: [
              { t: "«Dann gehe ich zu ihm.»", tun: [{ setze: { weg: "verteidigt" } }, { szene: "buero" }] },
              { t: "«Er übertreibt. Das geht schon vorbei.»", tun: [{ setze: { weg: "spaet" } }, { szene: "abend" }] }
            ] }
          ] },
          { t: "Schnell das Banner abhängen. Dann ist es weg.", tun: [
            { w: "*", t: "Sweetheart klettert auf einen Stuhl und reisst das Banner herunter. Es glitzert noch im Fallen." },
            { w: "cc", m: 3, t: "Und mein Lied? Darf ich das wenigstens noch …" },
            { w: "gs", m: 0, t: "Lieber nicht, Churro." },
            { w: "gs", m: 3, t: "Das Banner ist weg, Sweetheart. Aber alle haben es schon gelesen." },
            { frage: "Und jetzt?", wahl: [
              { t: "Zu Choc Noir gehen.", tun: [{ setze: { weg: "abgehaengt" } }, { szene: "buero" }] },
              { t: "Erst mal warten. Vielleicht hat er es schon vergessen.", tun: [{ setze: { weg: "spaet", abgehaengt: true } }, { szene: "abend" }] }
            ] }
          ] },
          { t: "Nichts tun. Er beruhigt sich bestimmt wieder.", tun: [
            { setze: { weg: "spaet" } },
            { w: "*", t: "Die Party geht weiter. Irgendwie. Niemand isst vom Kuchen. Churro singt nicht." },
            { szene: "abend" }
          ] }
        ] }
      ],

      abend: [
        { musik: "nacht" },
        { ort: PROMENADE, licht: "nacht" }, { leute: [{ wer: "bb", x: 560, flip: true }] }, { sx: 300 },
        { w: "*", t: "Am Abend geht Sweetheart an der Limmat entlang. Es ist dunkel. Ziemlich dunkel." },
        { w: "*", t: "Sonst sieht man um diese Zeit irgendwo eine kleine Lampe wandern. Choc Noirs Patrouille. Heute nicht." },
        { w: "bb", m: 3, t: "Sweetheart! Ich habe Choc Noir gesucht. Ich wollte sagen, dass mein Lachen blöd war." },
        { w: "bb", m: 3, t: "Er macht heute keine Patrouille. Zum ersten Mal seit hundert Fällen. Er sitzt im Büro, im Dunkeln." },
        { w: "sh", p: "besorgt", t: "Im Dunkeln? Aber er hat doch …" },
        { w: "sh", p: "besorgt", t: "Oh nein. Ich glaube, ich verstehe es jetzt." },
        { szene: "buero" }
      ],

      buero: [
        { musik: "ruhig" },
        { ort: BUERO, licht: "abend" },
        { leute: [{ id: "cnsitzt", bild: "spiel/sh/choc-noir-sitzt.webp", x: 540, h: 170 }] }, { sx: 300 },
        { w: "*", t: function (m) { return ruhe(m) ? "Im Büro brennt nur eine kleine Lampe. Choc Noir sitzt auf dem Boden, zwischen seinen Akten." : "Im Büro sitzt Choc Noir auf dem Boden, zwischen seinen Akten."; } },
        { w: "cn", m: 0, t: "Fall Nummer 101: Wer hat mein Geheimnis auf ein Banner geschrieben?" },
        { w: "cn", m: 0, t: "… Ach. Der Täter ist schon da. Das ging schnell." },
        { wenn: function (m) { return m.weg === "verteidigt"; }, dann: [
          { w: "sh", p: "verwirrt", t: "Ich habe es doch nur gut gemeint!" },
          { w: "cn", m: 3, t: "Ich weiss. Das ist ja das Komische. Du hast es gut gemeint. Und es hat trotzdem wehgetan." }
        ], sonst: [
          { w: "sh", p: "besorgt", t: "Was ist los? Warum bist du gegangen?" },
          { w: "cn", m: 3, t: "Das, was ich dir an der Limmat erzählt habe, war nur für dich. Jetzt weiss es die ganze Stadt. Und Biscoff hat gelacht." }
        ] },
        { wenn: function (m) { return m.abgehaengt || m.weg === "abgehaengt"; }, dann: [
          { w: "cn", m: 0, t: "Churro hat mir erzählt, dass du das Banner abgehängt hast. Das ist gut. Aber gelesen haben es trotzdem alle." }
        ] },
        { w: "cn", m: 0, t: "Ich wollte selbst entscheiden, wem ich es sage. Und wann." },
        { frage: "Was sagt Sweetheart?", schleife: true, wahl: [
          { t: "«Es tut mir leid. Ich habe weitererzählt, was du mir im Vertrauen gesagt hast.»", raus: true, tun: [
            { setze: { entschuldigt: "genau" } },
            { w: "cn", m: 0, t: "… Du hast genau gesagt, was passiert ist. Nicht drumherum. Das hilft." }
          ] },
          { t: "«Es tut mir leid, dass du dich so fühlst.»", tun: [
            { w: "cn", m: 3, t: "Hm. Das klingt, als wäre mein Gefühl das Problem. Und nicht das Banner." },
            { w: "sh", p: "denkt", t: "(Stimmt. So habe ich es nicht gemeint. Ich versuche es nochmals.)" }
          ] },
          { t: "«Aber es stimmt doch! Du bist mutig!»", tun: [
            { w: "cn", m: 0, t: "Ja. Und es war trotzdem meins. Ein Kompliment, das jemanden blossstellt, fühlt sich nicht wie ein Kompliment an." },
            { w: "sh", p: "denkt", t: "(Ich wollte ihn gross machen. Und dann stand er klein vor allen da.)" }
          ] },
          { t: "«Was würde dir jetzt helfen?»", raus: true, tun: [
            { setze: { entschuldigt: "fragen" } },
            { w: "cn", m: 0, t: "Ehrlich gesagt? Dass es nicht noch mehr Leute erfahren. Und dass du nicht einfach so tust, als wäre nichts gewesen." },
            { w: "sh", p: "entschuldigt", t: "Das mache ich. Und es tut mir leid. Ich habe weitererzählt, was nur dir gehört." }
          ] }
        ] },
        { wenn: function (m, g) { return g.nichtich === "rat"; }, dann: [
          { w: "cn", m: 1, t: "Weisst du noch, im Atelier? Da hast du mich um Rat gefragt, als dir etwas passiert ist. Und jetzt kommst du selbst. Ohne dass dich jemand schickt." }
        ] },
        { w: "cn", m: 0, t: "Ich bin nicht mehr ganz so sauer. Aber ein bisschen noch. Das darf ich doch, oder?" },
        { w: "sh", p: "hoert-zu", t: "Ja. Das darfst du." },
        { wert: "verstaendnis", warum: "Sweetheart hat gemerkt: Gut gemeint und gut angekommen ist nicht dasselbe. Er hat sich beide Seiten angeschaut." },
        { frage: "Wie will Sweetheart es wiedergutmachen?", wahl: [
          { t: "Den anderen sagen, dass es nicht weitererzählt wird.", tun: [
            { setze: { gut: "reden" } },
            { w: "sh", p: "mutig", t: "Ich rede mit den anderen. Dass das ein Geheimnis war. Und dass es eins bleibt." },
            { w: "cn", m: 0, t: "Auch mit Biscoff?" },
            { w: "sh", p: "mutig", t: "Vor allem mit Biscoff." }
          ] },
          { t: "Ein neues Banner malen, und Choc Noir sagt, was draufkommt.", tun: [
            { setze: { gut: "banner" } },
            { w: "cn", m: 1, t: "Ich darf es aussuchen? … «Fall 100: gelöst.» Und darunter eine Lupe. Sonst nichts." },
            { w: "sh", p: "jubelt", t: "Mit Glitzer?" },
            { w: "cn", m: 0, t: "Mit sehr wenig Glitzer." }
          ] },
          { t: "Fragen, ob er heute Nacht doch noch auf Patrouille gehen will. Zusammen.", tun: [
            { setze: { gut: "patrouille" } },
            { w: "cn", m: 2, t: "Zusammen? … Du weisst aber schon, dass es dunkel ist." },
            { w: "sh", p: "erroetet", t: "Ja. Deshalb nehmen wir deine Lampe mit." }
          ] }
        ] },
        { szene: "nacht" }
      ],

      nacht: [
        { musik: "nacht" },
        { ort: PROMENADE, licht: "nacht" },
        { leute: [{ id: "cnlampe", bild: "spiel/dv/cn-lampe.webp", x: 470, h: 200, flip: true }] }, { sx: 330 },
        { w: "*", t: function (m) { return m.gut === "patrouille" ? "Spät am Abend wandert wieder eine kleine Lampe an der Limmat entlang. Diesmal sind es zwei Schatten." : "Spät am Abend wandert wieder eine kleine Lampe an der Limmat entlang. Choc Noir hat Sweetheart mitgenommen."; } },
        { w: "cn", m: 0, t: "Willst du wissen, warum ich trotzdem jede Nacht gehe? Weil die Stadt nachts so schön ist. Und weil die Lampe hilft." },
        { w: "sh", p: "hoert-zu", t: "Darf ich das weitersagen?" },
        { w: "cn", m: 1, t: "Nein." },
        { w: "cn", m: 1, t: "Das war ein Test. Bestanden." },
        { wenn: function (m) { return m.gut === "banner"; }, dann: [
          { w: "*", t: "Am nächsten Morgen hängt im Café ein neues Banner: «Fall 100: gelöst.» Und eine Lupe. Mit sehr wenig Glitzer." }
        ] },
        { wenn: function (m) { return m.gut === "reden"; }, dann: [
          { w: "*", t: "Am nächsten Morgen klopft Biscoff an Choc Noirs Bürotür. Er hat ein Stück Lupen-Kuchen dabei. Und eine Entschuldigung." }
        ] },
        { wert: "respekt", warum: "Ein Geheimnis gehört dem, der es erzählt hat. Auch wenn es ein schönes Geheimnis ist." },
        { wert: "verantwortung", warum: function (m) { return ruhe(m) ? "Sweetheart hat zuerst gewartet. Dann ist er doch noch gegangen und hat geholfen, es wiedergutzumachen." : "Sweetheart hat nicht nur «Entschuldigung» gesagt. Er hat gefragt, was hilft, und es dann auch getan."; } },
        { szene: "augen" }
      ],

      augen: [
        { musik: "ruhig" },
        { augen: {
          titel: "Dieselbe Party, vier Mal erlebt.",
          seiten: [
            ["cn", 3, "Es war, als hätte jemand vor allen meine Lampe ausgeknipst. Und das Schlimmste: Es war jemand, dem ich vertraue."],
            ["bb", 2, "Ich dachte, das ist ein Witz. Alle lachen doch über Witze. Ich habe nicht gemerkt, dass er nicht mitlacht."],
            ["cc", 3, "Ich habe es gesungen. Mit Vibrato. Vor allen. Ich frage ihn morgen, ob das Lied weg soll. Ich glaube, ja."],
            ["sh", "denkt", "Ich wollte ihn gross machen. Und dann stand er klein vor allen da. Ohne dass ich es wollte."]
          ],
          schluss: "Was man meint und was beim anderen ankommt, kann verschieden sein. Darum lohnt es sich, vorher zu fragen. Und nachher zuzuhören."
        } },
        { szene: "schluss" }
      ],

      schluss: [
        { musik: "froh" },
        { tun: function (m, g) { g.gemeint = m.weg || "fragen"; } },
        { tagebuch: {
          text: function (m) {
            if (ruhe(m)) return "Heute wollte ich Choc Noir die schönste Überraschung machen. Aber ich habe sein Geheimnis auf ein Banner geschrieben, und er ist gegangen. Ich habe zuerst gewartet. Erst am Abend habe ich verstanden, was los war. Dann sind wir zusammen mit seiner Lampe an der Limmat spaziert.";
            if (m.weg === "verteidigt") return "Heute wollte ich Choc Noir eine Freude machen. Ich habe sein Geheimnis auf ein Banner geschrieben. Zuerst habe ich nur gesagt: «Ich habe es doch gut gemeint!» Das stimmt. Aber es hat ihm trotzdem wehgetan. Jetzt weiss ich: Beides kann gleichzeitig wahr sein.";
            return "Heute habe ich für Choc Noir eine Überraschungsparty gemacht. Auf dem Banner stand sein Geheimnis. Ich fand es ein Kompliment. Für ihn war es, als hätte jemand vor allen seine Lampe ausgeknipst. Ich bin zu ihm gegangen und habe zugehört.";
          },
          auswahl: [
            "Gut gemeint ist nicht immer gut angekommen.",
            "Ein Geheimnis gehört dem, der es erzählt hat.",
            "Eine Entschuldigung hilft mehr, wenn man genau sagt, was passiert ist.",
            "Man darf fragen, bevor man jemanden überrascht.",
            "Jemand darf noch ein bisschen sauer sein, auch wenn man sich entschuldigt hat."
          ]
        } },
        { ende: 1 }
      ]
    }
  });
})();
