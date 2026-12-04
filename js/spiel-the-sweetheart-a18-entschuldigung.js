/* =====================================================================
   Sweethearts Abenteuer – Kapitel 18: «Entschuldigung reicht nicht immer»
   Responsibility · real repair · boundaries. Dough Vinci keeps borrowing
   Sweetheart's coloured pencils (a present from his Grosi) and brings them
   back broken. Every time he says «Sorry!» – and every time it happens
   again. The format of this file is explained at the top of
   js/spiel-the-sweetheart-abenteuer.js.

   Remembered for other adventures (g = D.merk):
     g.entschuldigung = "schongut" | "grenze" | "fragen" | "wut" | "verstecken"
                        (Sweetheart's first answer to the third «Sorry»)
     g.entschuldigung_ende = "verzeihen" | "zeit" | "nie"
                        (what he decided after Dough Vinci's real apology)
     g.entschuldigung_grenze = true (Sweetheart said clearly what he needs;
                        every path gets there in the end)
   Refers to: g.draussen_repariert (Kapitel 2), g.nichtich (Kapitel 3).
   Herzenskompass: selbstachtung, ehrlichkeit, verantwortung, vergebung, geduld.
   ===================================================================== */
(function () {
  "use strict";
  var AB = window.SH_ABENTEUER;
  if (!AB) return;

  var ZIMMER = "spiel/sh/ort-zimmer.webp", ATELIER = "spiel/cn/ort-atelier.webp", TERRASSE = "spiel/sh/ort-terrasse.webp";
  function bildGerettet(g) { return g.nichtich === "sofort" || g.nichtich === "rat" || g.nichtich === "spaet"; }

  /* ---------- the challenge: catching a real apology ---------- */
  var ECHT = [
    { t: "Ich habe deine Stifte genommen, ohne zu fragen. Dreimal.", teil: "Sagen, was passiert ist" },
    { t: "Die Stifte sind von deiner Grosi. Darum tut es doppelt weh.", teil: "Verstehen, wie es ihm geht" },
    { t: "Ich kaufe dir einen neuen roten Stift. Von meinem Sackgeld.", teil: "Wiedergutmachen" },
    { t: "Ab jetzt frage ich zuerst. Und ich bringe sie am gleichen Tag zurück.", teil: "Es nächstes Mal anders machen" }
  ];
  var FLOSKEL = [
    { t: "Sorry, aber Kunst braucht Opfer!", dv: "Hmm. Das klingt eher nach einer Ausrede." },
    { t: "Ist doch nur ein Stift.", dv: "Für mich vielleicht. Für Sweetheart nicht." },
    { t: "Sorry halt.", dv: "Das habe ich schon dreimal gesagt. Hat nichts geändert." },
    { t: "Ich habe doch schon Sorry gesagt!", dv: "Ja. Genau das ist ja das Problem." },
    { t: "Tut mir leid, dass DU dich ärgerst.", dv: "Moment. Da ist ja Sweetheart schuld. Das stimmt nicht." },
    { t: "Du hättest sie ja verstecken können.", dv: "Uff. Das war jetzt gemein von mir." }
  ];
  var FOLGE = ["f0", "e0", "f1", "e1", "f2", "e2", "f3", "e3", "f4", "f5"];
  var SPUR = [110, 280, 450], SPEED = 95, KW = 150, KH = 104;
  function zeilen(api, txt, x, y, breite, size, farbe, links) {
    var c = api.ctx, worte = txt.split(" "), line = "", yy = y;
    c.font = "700 " + size + "px Andika, Verdana, sans-serif";
    worte.forEach(function (w) {
      var test = line ? line + " " + w : w;
      if (c.measureText(test).width > breite && line) { api.text(line, x, yy, size, farbe || api.INK, false, links ? "left" : "center"); line = w; yy += size + 5; }
      else line = test;
    });
    if (line) api.text(line, x, yy, size, farbe || api.INK, false, links ? "left" : "center");
    return yy;
  }
  function naechste(t) {
    var guard = 0;
    while (guard++ < 40) {
      var id = FOLGE[t.i % FOLGE.length]; t.i++;
      if (id.charAt(0) === "e" && t.drin[Number(id.charAt(1))]) continue;
      return { id: id, spur: [1, 0, 2, 1, 2, 0, 1, 2][t.n++ % 8], y: 92 };
    }
    return null;
  }
  var fangen = {
    pfeile: "lr",
    start: function (api) {
      var t = api.team;
      t.korb = 1; t.drin = [false, false, false, false]; t.i = 0; t.n = 0; t.karte = naechste(t); t.last = 0; t.sagt = null; t.fertig = false; t.pause = 0;
      api.hinweis("← → Sweetheart bewegen. Fang die Teile einer echten Entschuldigung. Leere Floskeln lässt du fallen.");
    },
    taste: function (api, k) {
      var t = api.team;
      if (k === "left") t.korb = Math.max(0, t.korb - 1);
      if (k === "right") t.korb = Math.min(2, t.korb + 1);
    },
    tippen: function (api, x) {
      var t = api.team, best = 0, bd = 999;
      SPUR.forEach(function (sx, i) { var d = Math.abs(sx - x); if (d < bd) { bd = d; best = i; } });
      if (x < 560) t.korb = best;
    },
    zeichne: function (api, now) {
      var c = api.ctx, t = api.team, dt = t.last ? Math.min(0.05, (now - t.last) / 1000) : 0;
      t.last = now;
      api.raum(ATELIER, "tag");
      c.fillStyle = "rgba(255,246,225,0.55)"; c.fillRect(0, 0, api.W, api.H);
      api.box(24, 12, 752, 58, 16, "#FFF6E1", 4);
      api.text("Mehr als Sorry", 400, 32, 21, api.INK, true);
      api.text("Dough Vinci übt eine echte Entschuldigung. Hilf ihm, die richtigen Teile zu fangen.", 400, 56, 14, api.INK);
      // the four parts
      api.box(566, 84, 214, 500, 16, "#FFFDF6", 3);
      api.text("Eine echte Entschuldigung", 673, 104, 14, "#C5604F");
      ECHT.forEach(function (e, i) {
        var y = 124 + i * 112;
        api.box(578, y, 190, 100, 12, t.drin[i] ? "#E2F1D2" : "#F3EBDD", 2);
        api.text((i + 1) + ". " + e.teil, 673, y + 14, 11, "#8C4A6B");
        if (t.drin[i]) zeilen(api, e.t, 673, y + 36, 174, 12);
        else api.text("?", 673, y + 58, 26, "rgba(58,29,18,0.35)", true);
      });
      // the falling card
      if (!t.fertig && t.pause <= now) {
        if (!t.karte) t.karte = naechste(t);
        var k = t.karte;
        if (k) {
          k.y += SPEED * dt;
          var echt = k.id.charAt(0) === "e", d = echt ? ECHT[Number(k.id.charAt(1))] : FLOSKEL[Number(k.id.charAt(1))], kx = SPUR[k.spur];
          api.box(kx - KW / 2, k.y, KW, KH, 12, "#FFF6E1", 3);
          c.fillStyle = "#F59AB5"; c.beginPath(); c.arc(kx - KW / 2 + 14, k.y + 14, 6, 0, Math.PI * 2); c.fill();
          zeilen(api, "«" + d.t + "»", kx, k.y + 22, KW - 20, 12);
          if (k.y + KH >= 452) {
            if (k.spur === t.korb) {
              if (echt) { t.drin[Number(k.id.charAt(1))] = true; t.sagt = ["dv", 1, "Ja! Das gehört dazu."]; }
              else t.sagt = ["dv", 2, d.dv];
            } else if (echt) t.sagt = ["dv", 3, "Oh, das war ein wichtiges Stück. Es kommt bestimmt nochmal."];
            t.karte = null; t.pause = now + 700;
            if (t.drin.every(function (x) { return x; })) { t.fertig = true; t.sagt = ["dv", 1, "Vier Teile. Jetzt ist es eine echte Entschuldigung. Glaube ich."]; setTimeout(function () { api.fertig(true); }, 2200); }
          }
        }
      }
      // Sweetheart with his basket
      api.box(30, 548, 520, 8, 4, "#B9824E", 0);
      SPUR.forEach(function (sx, i) { c.fillStyle = i === t.korb ? "rgba(242,182,50,0.35)" : "rgba(58,29,18,0.08)"; c.fillRect(sx - KW / 2, 450, KW, 98); });
      api.sh("traegt", SPUR[t.korb], 552, 104, false);
      if (t.sagt) {
        api.box(30, 82, 280, 74, 14, "#FFF6E1", 3);
        api.kopf("dv", t.sagt[1], 64, 150, 62);
        zeilen(api, t.sagt[2], 104, 104, 196, 12, api.INK, true);
      }
    },
    auto: function (api) { var t = api.team; t.drin = [true, true, true, true]; t.fertig = true; setTimeout(function () { api.fertig(true); }, 300); }
  };

  /* ---------- the story ---------- */
  AB.add({
    id: "entschuldigung", nr: 18, titel: "Entschuldigung reicht nicht immer",
    thema: "Verantwortung · Grenzen · echte Wiedergutmachung",
    frage: "Was ist ein «Sorry» wert, wenn es immer wieder passiert?",
    bild: ZIMMER, dauer: "etwa 12 Minuten",
    text: "Dough Vinci leiht sich Sweethearts Farbstifte aus. Die Stifte sind ein Geschenk von Grosi. Zum dritten Mal kommen sie kaputt zurück. Und zum dritten Mal sagt Dough Vinci: «Sorry!»",
    start: "anfang",
    auto: { "0": [0, 0, 0], "1": [1, 0], "2": [2, 1], "3": [3, 2], "4": [4, 0] },
    spiele: { fangen: fangen },
    szenen: {
      anfang: [
        { musik: "froh" },
        { ort: ZIMMER, licht: "tag" }, { leute: [{ wer: "dv", x: 620, b: 3, flip: true }] }, { sx: 300 },
        { w: "*", t: "Sweethearts Zimmer. Es klopft. Dough Vinci steht in der Tür, mit einer kleinen Blechdose in der Hand." },
        { w: "dv", m: 1, t: "Hier, deine Stifte! Danke, Kumpel! Mein Bild ist der Hammer geworden." },
        { w: "*", t: "Sweetheart öffnet die Dose. Der rote Stift ist in zwei Stücke gebrochen. Auf dem Deckel klebt grüne Farbe." },
        { w: "dv", m: 3, t: "Ups. Der rote. Sorry! Ehrlich, sorry!" },
        { w: "dv", m: 1, t: "Darf ich sie morgen nochmal? Ich habe eine geniale Idee: ein Bild nur aus Herzen!" },
        { w: "sh", p: "verwirrt", t: "Ich … muss kurz überlegen." },
        { w: "dv", m: 0, t: "Klar. Ich warte. Ich bewundere solange deinen Teppich. Sehr … rechteckig." },
        { erkunden: {
          ziel: "Schau dich in deinem Zimmer um, bevor du antwortest.",
          punkte: [
            { id: "dose", x: 300, name: "die Stiftdose ansehen", t: [
              { w: "*", t: "Zwölf Farbstifte. Auf dem Deckel steht in Grosis schöner Schrift: «Für schöne Briefe. Deine Grosi.»" },
              { w: "sh", p: "erroetet", t: "Grosi hat sie mir zum Geburtstag geschenkt. Ich habe sie nur für ganz besondere Sachen gebraucht." }
            ] },
            { id: "kalender", x: 140, name: "den Kalender ansehen", t: [
              { w: "*", t: "Am Kalender hat Sweetheart Kreuzchen gemacht. Montag: «Dough Vinci hat die Stifte.» Mittwoch: «Dough Vinci hat die Stifte.» Heute: «Dough Vinci hat die Stifte.»" },
              { w: "*", t: "Daneben steht klein: Montag – zwei Stifte ohne Spitze. «Sorry!» Mittwoch – der gelbe fehlt. «Oh, sorry, sorry!»" },
              { w: "sh", p: "denkt", t: "Dreimal Sorry. Und dreimal ist wieder etwas passiert." }
            ] },
            { id: "karte", x: 470, name: "die angefangene Karte ansehen", t: [
              { w: "*", t: "Auf dem Tisch liegt eine Geburtstagskarte für Grosi. Ein grosses Herz, nur halb ausgemalt." },
              { w: "sh", p: "besorgt", t: "Ich wollte das Herz heute fertig malen. Mit dem roten Stift." }
            ] },
            { id: "dv", x: 620, name: "Dough Vinci ansehen", t: [
              { w: "dv", m: 0, t: "Was ist? Ich habe doch Sorry gesagt. Zweimal sogar, glaube ich." },
              { w: "dv", m: 1, t: "Und schau mal, ich habe dir etwas gemalt! Einen Hund. Also, eigentlich bist das du." }
            ] }
          ],
          fertig: function (m) { return m._v_dose && m._v_kalender && m._v_karte ? [{ szene: "entscheiden" }] : null; }
        } }
      ],

      entscheiden: [
        { musik: "spannend" },
        { ort: ZIMMER, licht: "tag" }, { leute: [{ wer: "dv", x: 560, b: 3, flip: true }] }, { sx: 330 },
        { w: "dv", m: 1, t: "Also? Morgen nochmal? Bitte, bitte! Mit Sorry obendrauf." },
        { inneres: {
          frage: "Dough Vinci wartet. Er hat ja Sorry gesagt.",
          gedanken: [
            { name: "Ärger", farbe: "#C5604F", t: "Dreimal! Und er tut so, als wäre nichts." },
            { name: "Traurigkeit", farbe: "#749CBE", t: "Das sind Grosis Stifte. Die kann man nicht einfach neu kaufen." },
            { name: "Freundschaft", farbe: "#E08A4A", t: "Ich mag Dough Vinci. Er meint es nicht böse. Er vergisst einfach alles, wenn er eine Idee hat." },
            { name: "Angst vor Streit", farbe: "#A68A64", t: "Wenn ich Nein sage, ist er vielleicht beleidigt. Dann ist alles kompliziert." },
            { name: "Erinnerung", farbe: "#86A47C", t: function (m, g) { return g.draussen_repariert ? "Als ich mich bei Biscoff entschuldigt habe, habe ich danach mit ihm die Murmelbahn gebaut. Erst dann hat es sich echt angefühlt." : bildGerettet(g) ? "Als ich Dough Vincis Bild umgeworfen habe, habe ich danach geholfen, es zu retten. Ein Sorry allein hätte das Bild nicht geflickt." : "Ein Sorry ist schön. Aber was kommt eigentlich danach?"; } }
          ],
          schluss: "Wütend sein ist erlaubt. Seinen Freund mögen auch. Beides gleichzeitig. Die Frage ist: Was braucht Sweetheart jetzt?"
        } },
        { frage: "Was sagt Sweetheart?", wahl: [
          { t: "«Schon gut. Nimm sie ruhig wieder.»", tun: [
            { setze: { weg: "schongut" } }, { merke: { entschuldigung: "schongut" } },
            { w: "sh", p: "erroetet", t: "Schon gut. Nimm sie ruhig wieder." },
            { w: "dv", m: 1, t: "Du bist der Beste! Bis morgen!" },
            { weg: "dv" },
            { w: "*", t: "Die Tür geht zu. Sweetheart schaut lange auf das halbe Herz für Grosi." },
            { szene: "naechstertag" }
          ] },
          { t: "«Nein. Diesmal reicht ein Sorry nicht.»", tun: [
            { setze: { weg: "grenze" } }, { merke: { entschuldigung: "grenze" } },
            { w: "sh", p: "mutig", t: "Nein. Diesmal reicht ein Sorry nicht." },
            { w: "dv", m: 3, t: "Aber … ich habe doch Sorry gesagt!" },
            { w: "sh", p: "spricht", t: "Ja. Dreimal. Und dreimal ist es wieder passiert. Für mich heisst Sorry: Es passiert nicht wieder." },
            { w: "dv", m: 2, t: "Pff. Dann eben nicht. Ich male mein Herzbild halt mit Ketchup." },
            { weg: "dv" },
            { w: "*", t: "Die Tür knallt ein bisschen. Sweetheart setzt sich hin. Sein Herz klopft. Aber es fühlt sich auch ein bisschen leichter an." },
            { szene: "atelier" }
          ] },
          { t: "«Was willst du denn anders machen, damit es nicht wieder passiert?»", tun: [
            { setze: { weg: "fragen" } }, { merke: { entschuldigung: "fragen" } },
            { w: "sh", p: "spricht", t: "Was willst du denn anders machen, damit es nicht wieder passiert?" },
            { w: "dv", m: 3, t: "Anders? Ich … sage nochmal Sorry? Ganz laut?" },
            { w: "sh", p: "hoert-zu", t: "Das hast du schon dreimal gemacht." },
            { w: "dv", m: 2, t: "Oh. Stimmt. … Ich glaube, ich weiss gar nicht, wie eine Entschuldigung geht, die mehr ist als Sorry." },
            { w: "sh", p: "spricht", t: "Dann finden wir es zusammen heraus. In deinem Atelier." },
            { szene: "atelier" }
          ] },
          { t: "«Du bist echt ein Egoist!»", tun: [
            { setze: { weg: "wut" } }, { merke: { entschuldigung: "wut" } },
            { w: "sh", p: "mutig", t: "Du bist echt ein Egoist!" },
            { w: "dv", m: 2, t: "Ein EGOIST? Ich? Ich habe dir gerade einen Hund gemalt!" },
            { w: "dv", m: 2, t: "Weisst du was? Behalt deine Stifte!" },
            { weg: "dv" },
            { w: "*", t: "Die Tür knallt. Diesmal richtig." },
            { pose: "besorgt" },
            { w: "sh", p: "besorgt", t: "Das Wort wollte ich eigentlich nicht sagen. … Aber wütend bin ich trotzdem." },
            { pose: null },
            { szene: "atelier" }
          ] },
          { t: "Die Dose heimlich verstecken und nichts sagen.", tun: [
            { setze: { weg: "verstecken" } }, { merke: { entschuldigung: "verstecken" } },
            { w: "sh", p: "erroetet", t: "Ähm. Ich schaue morgen, ob ich sie finde." },
            { w: "dv", m: 1, t: "Okay! Bis morgen!" },
            { weg: "dv" },
            { w: "*", t: "Sweetheart schiebt die Dose ganz hinten unter sein Bett. Hinter die Wintersocken. Da sucht niemand." },
            { szene: "versteckt" }
          ] }
        ] }
      ],

      naechstertag: [
        { musik: "spannend" },
        { ort: ZIMMER, licht: "abend" }, { leute: [{ wer: "dv", x: 600, b: 1, flip: true }] }, { sx: 330 },
        { w: "*", t: "Am nächsten Abend. Dough Vinci bringt die Dose zurück." },
        { w: "dv", m: 3, t: "Also … der blaue ist irgendwie in meinem Herzbild verschwunden. Er ist jetzt ein Teil der Kunst. Sorry, sorry, sorry!" },
        { w: "sh", p: "erroetet", t: "Schon … gut." },
        { weg: "dv" },
        { w: "*", t: "Aber es ist nicht gut. Sweetheart merkt es im Bauch. Jedes «Schon gut» fühlt sich an wie ein kleiner Stein." },
        { w: "sh", p: "denkt", t: "Ich habe Ja gesagt, obwohl ich Nein meinte. Jetzt weiss Dough Vinci gar nicht, dass es mir wehtut." },
        { w: "sh", p: "mutig", t: "Ich gehe zu ihm. Und diesmal sage ich, was wirklich los ist." },
        { szene: "atelier" }
      ],

      versteckt: [
        { musik: "spannend" },
        { ort: ZIMMER, licht: "tag" }, { leute: [{ wer: "dv", x: 600, b: 0, flip: true }] }, { sx: 330 },
        { w: "dv", m: 0, t: "Guten Morgen! Und, hast du die Stifte gefunden?" },
        { w: "sh", p: "erroetet", t: "Ähm. Nein. Sie sind … verloren." },
        { w: "dv", m: 3, t: "Oh nein! Deine Grosi-Stifte? Das ist ja schrecklich! Komm, ich suche mit dir!" },
        { w: "*", t: "Dough Vinci kriecht durchs Zimmer. Unter den Tisch. Hinter den Schrank. Unter das Bett. Hinter die Wintersocken." },
        { w: "dv", m: 2, t: "… Da sind sie ja. Hinter den Socken. Komisch." },
        { w: "*", t: "Es wird sehr still im Zimmer." },
        { frage: "Was sagt Sweetheart jetzt?", wahl: [
          { t: "«Ich habe sie versteckt. Ich wollte nicht, dass du sie wieder nimmst.»", tun: [
            { w: "sh", p: "entschuldigt", t: "Ich habe sie versteckt. Ich wollte nicht, dass du sie wieder nimmst. Aber ich habe mich nicht getraut, es dir zu sagen." },
            { w: "dv", m: 2, t: "Du hast mich angelogen? … Wegen mir?" },
            { w: "sh", p: "spricht", t: "Ja. Das war nicht gut von mir. Aber dreimal kaputte Stifte war auch nicht gut von dir." },
            { w: "dv", m: 3, t: "… Okay. Das muss ich kurz verdauen. Komm mit ins Atelier. Da denke ich besser." },
            { setze: { ehrlich: true } }
          ] },
          { t: "«Keine Ahnung, wie die da hinkommen!»", tun: [
            { w: "sh", p: "verwirrt", t: "Keine Ahnung, wie die da hinkommen!" },
            { w: "dv", m: 3, t: "Sweetheart. Ich bin Künstler, kein Detektiv. Aber das sehe sogar ich." },
            { w: "*", t: "Sweetheart wird ganz rot. Lügen ist anstrengend. Viel anstrengender als die Wahrheit." },
            { w: "sh", p: "entschuldigt", t: "Okay. Ich habe sie versteckt. Weil du sie immer kaputt zurückbringst. Und ich habe mich nicht getraut, es zu sagen." },
            { w: "dv", m: 0, t: "… Komm mit ins Atelier. Ich muss über etwas nachdenken." },
            { setze: { ehrlich: true } }
          ] }
        ] },
        { szene: "atelier" }
      ],

      atelier: [
        { musik: "ruhig" },
        { ort: ATELIER, licht: "tag" },
        { leute: [{ wer: "dv", x: 520, b: 0, flip: true }, { wer: "bb", x: 690, b: 2 }] }, { sx: 280 },
        { w: "*", t: "Dough Vincis Atelier. Überall Farbe. Und in der Ecke trinkt Biscoff Kaffee, weil er hier «den besten Stuhl der Stadt» gefunden hat." },
        { wenn: function (m) { return m.weg === "grenze" || m.weg === "wut"; }, dann: [
          { w: "dv", m: 2, t: function (m) { return m.weg === "wut" ? "Ah. Der Mann, der mich Egoist genannt hat." : "Ah. Der Mann ohne Stifte."; } },
          { w: "bb", m: 2, t: "Oh. Dicke Luft. Soll ich gehen? Ich könnte auch einfach sehr leise Kaffee trinken." }
        ] },
        { wenn: function (m) { return m.weg === "schongut"; }, dann: [
          { w: "sh", p: "spricht", t: "Dough Vinci, ich habe gestern «schon gut» gesagt. Das stimmt nicht. Es ist nicht gut. Das sind Grosis Stifte, und sie kommen immer kaputt zurück." },
          { w: "dv", m: 3, t: "Aber du hast doch gesagt … oh. Du hast es nur gesagt." },
          { setze: { ehrlich: true } }
        ] },
        { w: "sh", p: "spricht", t: "Ich will nicht mehr nur Sorry hören. Ich will, dass es nicht mehr passiert." },
        { w: "dv", m: 3, t: "Ich meine jedes Sorry ernst! Wirklich! In dem Moment. Dann kommt eine Idee und alles andere ist weg." },
        { w: "bb", m: 3, t: "Das kenne ich. Ich habe letzte Woche dreimal Sorry zur gleichen Lampe gesagt. Sie ist trotzdem dreimal umgefallen." },
        { wenn: function (m, g) { return bildGerettet(g); }, dann: [
          { w: "dv", m: 3, t: "Weisst du was komisch ist? Als mein Sternennacht-Bild kaputt war, hast du mir geholfen, es zu retten. Das war viel mehr als Sorry. Warum merke ich das erst jetzt?" }
        ] },
        { w: "dv", m: 0, t: "Also gut. Wie geht eine Entschuldigung, die mehr ist als Sorry? Hilf mir. Ich will das üben." },
        { spiel: "fangen" },
        { szene: "echt" }
      ],

      echt: [
        { musik: "froh" },
        { ort: ATELIER, licht: "tag" },
        { leute: [{ wer: "dv", x: 470, b: 0, flip: true }, { wer: "bb", x: 690, b: 2 }] }, { sx: 300 },
        { w: "dv", m: 0, t: "Okay. Ich versuche es. Richtig diesmal." },
        { w: "dv", m: 3, t: "Ich habe deine Stifte genommen, ohne zu fragen. Dreimal. Und ich habe sie kaputt zurückgebracht." },
        { w: "dv", m: 3, t: "Die Stifte sind von deiner Grosi. Ich glaube, darum tut es doppelt weh. Das habe ich nicht gesehen." },
        { w: "dv", m: 0, t: "Ich kaufe dir einen neuen roten Stift. Von meinem Sackgeld. Und ich mache den Deckel sauber." },
        { w: "dv", m: 0, t: "Und ab jetzt frage ich zuerst. Und ich bringe die Sachen am gleichen Tag zurück. Ich schreibe es mir auf die Hand." },
        { w: "bb", m: 1, t: "Wow. Das war eine Entschuldigung mit allem. Wie ein Kuchen mit vier Schichten." },
        { wenn: function (m) { return m.weg === "wut"; }, dann: [
          { w: "sh", p: "entschuldigt", t: "Und ich … Es tut mir leid, dass ich Egoist gesagt habe. Ich war wütend. Das durfte ich sein. Aber das Wort war gemein." },
          { w: "sh", p: "spricht", t: "Nächstes Mal sage ich lieber, was mich ärgert, statt dir einen Namen zu geben." },
          { w: "dv", m: 1, t: "Angenommen. Ich bin ja auch eher ein … Ideengist." },
          { wert: "verantwortung", warum: "Sweetheart hat gemerkt, dass auch seine eigene Entschuldigung echt sein muss. Er war im Recht und hat trotzdem für das gemeine Wort Verantwortung übernommen." }
        ] },
        { wenn: function (m) { return m.ehrlich; }, dann: [
          { wert: "ehrlichkeit", warum: function (m) { return m.weg === "verstecken" ? "Er hat die Stifte versteckt und gelogen. Dann hat er die Wahrheit gesagt, obwohl es peinlich war." : "Er hat «schon gut» gesagt, obwohl es nicht gut war. Dann ist er hingegangen und hat gesagt, wie es wirklich ist."; } }
        ] },
        { frage: "Was antwortet Sweetheart auf die echte Entschuldigung?", wahl: [
          { t: "«Ich verzeihe dir. Wenn du fragst, darfst du sie wieder ausleihen.»", tun: [
            { setze: { ende: "verzeihen" } }, { merke: { entschuldigung_ende: "verzeihen" } },
            { w: "sh", p: "herz", t: "Danke. Ich verzeihe dir. Wenn du fragst, darfst du sie wieder ausleihen. Bis am Abend." },
            { w: "dv", m: 1, t: "Abgemacht! Ich frage. Ich bringe zurück. Ich bin ein neuer Dough Vinci!" },
            { wert: "vergebung", warum: "Sweetheart hat nicht beim ersten Sorry verziehen, sondern als Dough Vinci verstanden hat, was los war. Und er gibt ihm eine neue Chance." }
          ] },
          { t: "«Danke. Ich brauche aber noch ein bisschen Zeit.»", tun: [
            { setze: { ende: "zeit" } }, { merke: { entschuldigung_ende: "zeit" } },
            { w: "sh", p: "hoert-zu", t: "Danke. Das war eine richtige Entschuldigung. Ich brauche aber noch ein bisschen Zeit, bis es sich wieder gut anfühlt." },
            { w: "dv", m: 0, t: "Okay. Das ist fair. Ich warte. Warten übe ich gerade sowieso." },
            { wert: "geduld", warum: "Sweetheart hat gemerkt: Man muss nicht sofort verzeihen. Er darf sich Zeit lassen. Und Dough Vinci darf sie ihm geben." }
          ] },
          { t: "«Grosis Stifte leihe ich nicht mehr aus. Aber andere schon.»", tun: [
            { setze: { ende: "nie" } }, { merke: { entschuldigung_ende: "nie" } },
            { w: "sh", p: "spricht", t: "Danke. Ich bin nicht mehr böse. Aber Grosis Stifte leihe ich nicht mehr aus. Die sind mir zu wichtig. Meine anderen Stifte darfst du fragen." },
            { w: "dv", m: 0, t: "Fair. Grosi-Stifte sind heilig. Das verstehe sogar ich." },
            { wert: "vergebung", warum: "Sweetheart ist nicht mehr böse auf Dough Vinci. Verzeihen heisst aber nicht, dass alles wieder genau gleich sein muss." }
          ] }
        ] },
        { merke: { entschuldigung_grenze: true } },
        { wert: "selbstachtung", warum: function (m) { return m.weg === "schongut" ? "Er hat zuerst «schon gut» gesagt und sich dabei schlecht gefühlt. Dann hat er gesagt, was er braucht. Seine Sachen und seine Gefühle zählen auch." : "Sweetheart hat gesagt, was er braucht. Auch wenn sein Freund zuerst beleidigt war. Seine Sachen und seine Gefühle zählen auch."; } },
        { szene: "augen" }
      ],

      augen: [
        { musik: "ruhig" },
        { augen: {
          titel: "Drei Mal Sorry. Wie haben es die beiden erlebt?",
          seiten: [
            ["dv", 3, "Ich sage immer Sorry, und ich meine es auch. Aber ich habe nie gemerkt, dass sich danach nichts ändert. Für mich war es nur ein Stift. Für Sweetheart war es Grosi."],
            ["sh", "besorgt", function (m) { return m.weg === "schongut" || m.weg === "verstecken" ? "Ich wollte keinen Streit. Darum habe ich nichts Richtiges gesagt. Aber dann wusste Dough Vinci ja gar nicht, dass es mir wehtut." : "Ich hatte Angst, dass er beleidigt ist. Er war es auch. Aber danach konnten wir wirklich reden."; }],
            ["bb", 2, "Von aussen sah es aus wie ein Streit um Stifte. Aber eigentlich ging es darum, ob man sich aufeinander verlassen kann."]
          ],
          schluss: "Ein Sorry ist ein Anfang. Echt wird es, wenn man versteht, was der andere fühlt, etwas wiedergutmacht und es nächstes Mal anders macht."
        } },
        { szene: "woche" }
      ],

      woche: [
        { musik: "froh" },
        { ort: TERRASSE, licht: "abend" }, { leute: [{ wer: "dv", x: 560, b: 3, flip: true }] }, { sx: 320 },
        { w: "*", t: "Eine Woche später klopft es wieder an Sweethearts Tür." },
        { w: "dv", m: 0, t: function (m) { return m.ende === "nie" ? "Hallo! Darf ich mir deinen Spitzer ausleihen? Nicht die Grosi-Stifte. Keine Sorge. Nur den Spitzer. Bis sechs Uhr." : "Hallo! Ich frage: Darf ich den grünen Stift ausleihen? Bis heute Abend um sechs. Steht schon auf meiner Hand."; } },
        { w: "sh", p: "spricht", t: "Ja. Bis sechs." },
        { w: "*", t: "Um fünf vor sechs klopft es. Dough Vinci bringt alles zurück. Sauber. Und daneben liegt ein neuer roter Stift. Und eine kleine Zeichnung." },
        { w: "dv", m: 1, t: "Für Grosis Karte. Ein Herz. Diesmal sieht es sogar aus wie ein Herz." },
        { w: "*", t: "Am Abend malt Sweetheart das halbe Herz auf Grosis Karte fertig. Mit dem neuen roten Stift." },
        { tagebuch: {
          text: function (m) {
            var a = "Dough Vinci hat dreimal meine Grosi-Stifte kaputt zurückgebracht. Und dreimal Sorry gesagt. ";
            var b = { schongut: "Zuerst habe ich «schon gut» gesagt. Aber es war nicht gut. Dann bin ich zu ihm gegangen und habe es ihm gesagt.",
              grenze: "Ich habe Nein gesagt. Er war beleidigt. Aber dann hat er verstanden, warum.",
              fragen: "Ich habe ihn gefragt, was er anders machen will. Er wusste es zuerst selbst nicht.",
              wut: "Ich habe ihn Egoist genannt. Das war nicht gut. Am Ende haben wir uns beide entschuldigt. Richtig.",
              verstecken: "Ich habe die Stifte versteckt und gelogen. Lügen ist anstrengend. Die Wahrheit war besser." }[m.weg] || "";
            return a + b + " Jetzt weiss ich: Eine echte Entschuldigung hat vier Teile. Und Dough Vinci bringt jetzt alles um sechs zurück.";
          },
          auswahl: [
            "Ein Sorry ist ein Anfang, nicht das Ende.",
            "Ich darf Nein sagen, auch zu einem Freund.",
            "Verzeihen darf Zeit brauchen.",
            "Wütend sein ist okay. Gemeine Wörter nicht.",
            "Wer sagt, was ihn stört, gibt dem anderen eine Chance."
          ]
        } },
        { ende: 1 }
      ]
    }
  });
})();
