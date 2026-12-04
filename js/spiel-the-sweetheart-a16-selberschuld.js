/* =====================================================================
   Sweethearts Abenteuer – Kapitel 16: «Selber schuld?»
   Compassion · resentment · forgiveness · self-respect. All week Dough
   Vinci was nervous about his huge mural for the festival wall, and he
   was unfair to everyone: he pushed ahead in the queue, called Biscoff's
   machine a «Schrotthaufen» and Sweetheart's heart painting «Kinderkram».
   Now a thunderstorm is coming, the mural is still wet, and he needs
   help with the tarp. The format of this file is explained at the top of
   js/spiel-the-sweetheart-abenteuer.js.

   Remembered for other adventures (g = D.merk):
     g.selberschuld = "helfen"  helped at once
                    | "grenze"  helped and said clearly that it had hurt
                    | "holen"   fetched the others, who first said «selber schuld»
                    | "spaet"   went home first, ran back in the rain
                    | "morgen"  went home, helped the next morning
     g.selberschuld_vergeben = true | false   accepted Dough Vinci's apology now
   Refers to: g.nichtich (Kapitel 3), g.draussen / g.draussen_repariert
   (Kapitel 2), always with a fallback.
   ===================================================================== */
(function () {
  "use strict";
  var AB = window.SH_ABENTEUER;
  if (!AB) return;

  var MAUER = "spiel/dv/ort-festmauer.webp", CAFE = "spiel/gs/ort-cafe.webp", ZIMMER = "spiel/sh/ort-zimmer.webp";

  /* ---------- the challenge: tying down the tarp before the rain ---------- */
  var ECKEN = [
    { name: "oben links", x: 170, y: 150 }, { name: "oben rechts", x: 630, y: 150 },
    { name: "unten rechts", x: 630, y: 380 }, { name: "unten links", x: 170, y: 380 }
  ];
  var ZEIT = 45000, RUHIG = 0.36;
  function wind(t, now) {                              // 0 calm … 1 storm: slow swell plus sudden gusts
    var s = (now - t.t0) / 1000;
    var w = 0.5 + 0.32 * Math.sin(s * 1.7) + 0.18 * Math.sin(s * 4.3 + 1);
    return Math.max(0, Math.min(1, w));
  }
  var plane = {
    pfeile: "lr",
    start: function (api) {
      var t = api.team, now = performance.now();
      t.t0 = now; t.sel = 0; t.fest = [false, false, false, false]; t.msg = ""; t.msgT = 0; t.fertig = false;
      t.helfer = (api.m.helfer || []).slice();
      t.hilfeT = t.helfer.map(function (h, i) { return now + 9000 + i * 7000; });
      api.hinweis("← → eine Ecke wählen. Leertaste: festbinden, wenn der Wind gerade ruhig ist.");
    },
    taste: function (api, k) {
      var t = api.team;
      if (t.fertig) return;
      if (k === "left") t.sel = (t.sel + 3) % 4;
      if (k === "right") t.sel = (t.sel + 1) % 4;
      if (k === "up" || k === "down") t.sel = (t.sel + 2) % 4;
      if (k === "space") binde(api, t.sel);
    },
    tippen: function (api, x, y) {
      var t = api.team;
      if (t.fertig) return;
      var best = -1, bd = 120;
      ECKEN.forEach(function (e, i) { var d = Math.hypot(e.x - x, e.y - y); if (d < bd) { bd = d; best = i; } });
      if (best >= 0) { t.sel = best; binde(api, best); }
    },
    zeichne: function (api, now) {
      var c = api.ctx, t = api.team, w = wind(t, now), rest = Math.max(0, ZEIT - (now - t.t0));
      api.raum(MAUER, "abend");
      c.fillStyle = "rgba(40,40,70," + (0.25 + 0.3 * (1 - rest / ZEIT)) + ")"; c.fillRect(0, 0, api.W, api.H);
      /* the rain gets closer */
      c.strokeStyle = "rgba(200,220,255,0.6)"; c.lineWidth = 2;
      var tropfen = Math.round(40 * (1 - rest / ZEIT));
      for (var i = 0; i < tropfen; i++) { var rx = (i * 97 + now * 0.3) % 800, ry = (i * 53 + now * 0.9) % 600; c.beginPath(); c.moveTo(rx, ry); c.lineTo(rx - 6, ry + 16); c.stroke(); }
      /* the tarp over the mural */
      var flatter = function (i) { return t.fest[i] ? 0 : Math.sin(now / 90 + i) * 18 * (0.3 + w); };
      c.fillStyle = "rgba(74,120,170,0.88)"; c.strokeStyle = api.INK; c.lineWidth = 4;
      c.beginPath();
      c.moveTo(ECKEN[0].x + flatter(0), ECKEN[0].y + flatter(0));
      c.quadraticCurveTo(400, 150 + Math.sin(now / 130) * 14 * w, ECKEN[1].x + flatter(1), ECKEN[1].y - flatter(1));
      c.lineTo(ECKEN[2].x - flatter(2), ECKEN[2].y + flatter(2));
      c.quadraticCurveTo(400, 380 + Math.sin(now / 110) * 10 * w, ECKEN[3].x + flatter(3), ECKEN[3].y - flatter(3));
      c.closePath(); c.fill(); c.stroke();
      api.text("Plane", 400, 265, 30, "rgba(255,246,225,0.6)", true);
      ECKEN.forEach(function (e, n) {
        var sel = n === t.sel;
        c.fillStyle = t.fest[n] ? "#8FB84E" : sel ? "#F2B632" : "#FFF6E1"; c.strokeStyle = api.INK; c.lineWidth = sel ? 6 : 3;
        c.beginPath(); c.arc(e.x + flatter(n) * 0.5, e.y, 24, 0, Math.PI * 2); c.fill(); c.stroke();
        api.text(t.fest[n] ? "✓" : "?", e.x + flatter(n) * 0.5, e.y + 1, 20, api.INK, true);
      });
      /* the wind gauge */
      api.box(40, 450, 330, 70, 16, "#FFF6E1", 3);
      api.text("Wind", 80, 478, 16, api.INK);
      api.box(120, 464, 230, 26, 12, "#EFE3CF", 2);
      c.fillStyle = "#8FB84E"; api.rr(c, 122, 466, 226 * RUHIG, 22, 10); c.fill();
      c.fillStyle = api.INK; c.fillRect(120 + 230 * w - 3, 458, 6, 38);
      api.text(w < RUHIG ? "ruhig: jetzt festbinden!" : "zu stark: warten", 235, 505, 14, w < RUHIG ? "#2F6B1E" : "#A23B2E");
      /* the rain clock */
      api.box(430, 450, 330, 70, 16, "#FFF6E1", 3);
      api.text("Bis der grosse Regen kommt", 595, 470, 14, api.INK);
      c.fillStyle = "#749CBE"; api.rr(c, 450, 486, 290 * rest / ZEIT, 20, 10); c.fill();
      /* helpers */
      t.helfer.forEach(function (h, n) { api.kopf(h, 1, 60 + n * 70, 120, 60); });
      if (t.msg && now - t.msgT < 1800) { api.box(150, 536, 500, 48, 16, "#F2B632", 3); api.text(t.msg, 400, 560, 15, api.INK); }
      /* the helpers tie a corner each */
      t.hilfeT.forEach(function (zeit, n) {
        if (zeit && now > zeit && !t.fertig) {
          t.hilfeT[n] = 0;
          var offen = t.fest.indexOf(false);
          if (offen >= 0) { t.fest[offen] = true; t.msg = { gs: "Gold Standard", bb: "Biscoff", cc: "Charming Churro", cn: "Choc Noir" }[t.helfer[n]] + " hat eine Ecke festgebunden!"; t.msgT = now; pruefe(api); }
        }
      });
      if (!t.fertig && rest <= 0) { t.fertig = "tropfen"; t.msg = "Der Regen ist da! Ein paar Tropfen erwischen das Bild."; t.msgT = now; setTimeout(function () { api.fertig("tropfen"); }, 1600); }
      if (t.fertig === true) { api.box(220, 240, 360, 64, 18, "#8FB84E", 4); api.text("Die Plane hält!", 400, 272, 24, "#FFF6E1", true); }
    },
    auto: function (api) { var t = api.team; t.fest = [true, true, true, true]; t.fertig = true; setTimeout(function () { api.fertig(true); }, 300); }
  };
  function binde(api, i) {
    var t = api.team, now = performance.now();
    if (t.fest[i]) { t.msg = "Die Ecke " + ECKEN[i].name + " ist schon fest."; t.msgT = now; return; }
    if (wind(t, now) >= RUHIG) { t.msg = "Zu viel Wind! Die Plane reisst dir das Seil aus der Hand. Warte, bis es ruhiger ist."; t.msgT = now; return; }
    t.fest[i] = true; t.msg = "Festgebunden: " + ECKEN[i].name + "!"; t.msgT = now;
    pruefe(api);
  }
  function pruefe(api) {
    var t = api.team;
    if (!t.fertig && t.fest.every(Boolean)) { t.fertig = true; setTimeout(function () { api.fertig(true); }, 1300); }
  }

  /* ---------- the story ---------- */
  function bbFreund(g) { return g.draussen === "fragen" || g.draussen === "wechseln" || g.draussen === "neu" || g.draussen_repariert; }
  function ehrlichMitDV(g) { return g.nichtich === "sofort" || g.nichtich === "rat" || g.nichtich === "spaet"; }

  AB.add({
    id: "selberschuld", nr: 16, titel: "Selber schuld?",
    thema: "Mitgefühl · Groll · Vergebung",
    frage: "Muss ich jemandem helfen, der gemein zu mir war?",
    bild: MAUER, dauer: "etwa 12 Minuten",
    text: "Die ganze Woche war Dough Vinci zu allen fies. Auch zu Sweetheart. Jetzt zieht ein Gewitter auf, sein riesiges Wandbild ist noch nass, und er braucht Hilfe. Die anderen sagen: «Selber schuld.»",
    start: "anfang",
    auto: { "0": [0, 0], "1": [1, 1, 0], "2": [2, 0, 0, 2], "3": [3, 0, 0, 0], "4": [3, 1, 1, 0, 0] },
    spiele: { plane: plane },
    szenen: {
      anfang: [
        { musik: "froh" },
        { ort: CAFE, licht: "tag" }, { leute: [{ wer: "gs", x: 560, flip: true }, { wer: "bb", x: 680, flip: true }] }, { sx: 330 },
        { w: "*", t: "Diese Woche war Dough Vinci … anstrengend. Er malt am grössten Bild, das Zürich je gesehen hat. Und er ist dabei ziemlich fies." },
        { w: "gs", m: 3, t: "Er hat sich an der Kasse vorgedrängelt. «Künstler zuerst!» Vor drei Kindern." },
        { w: "bb", m: 3, t: "Er hat meine neue Maschine «Schrotthaufen» genannt. Sie war noch gar nicht fertig." },
        { w: "sh", p: "besorgt", t: "Und mein Herzchenbild hat er «Kinderkram» genannt. Vor allen. Ich habe es danach zusammengerollt und unters Bett gelegt." },
        { szene: "mauer" }
      ],

      mauer: [
        { musik: "froh" },
        { ort: MAUER, licht: "tag" }, { leute: [{ id: "dvmalt", bild: "spiel/dv/dv-malt.webp", x: 560, h: 220 }] }, { sx: 200 },
        { w: "*", t: "Am Nachmittag kommt Sweetheart an der Festmauer vorbei. Dough Vinci malt wie ein Wirbelwind." },
        { erkunden: {
          ziel: "Schau dich an der Festmauer um.",
          punkte: [
            { id: "bild", x: 400, name: "das Wandbild ansehen", t: [
              { w: "*", t: "Das Wandbild ist riesig. Die ganze Stadt ist darauf: die Limmat, das Grossmünster, das Café, der Brunnen. Und alle DARLINGS, wie sie zusammen feiern." },
              { w: "sh", p: "denkt", t: "Es ist … wunderschön. Das ärgert mich fast ein bisschen." },
              { w: "*", t: "In einer Ecke ist noch Platz. Dort steht mit Bleistift: «Hier fehlt noch etwas.»" }
            ] },
            { id: "himmel", x: 680, name: "in den Himmel schauen", t: [
              { w: "*", t: "Über dem Uetliberg türmen sich dunkle Wolken. Ein fernes Grollen." },
              { w: "sh", p: "besorgt", t: "Das sieht nach Gewitter aus. Und das Bild ist noch ganz nass." }
            ] },
            { id: "dv", x: 560, name: "mit Dough Vinci reden", t: [
              { w: "dv", m: 0, t: "Nicht jetzt, Sweetheart. Ich habe keine Zeit für Herzchen." },
              { w: "sh", p: "besorgt", t: "(Schon wieder.)" }
            ] }
          ],
          fertig: function (m) { return m._v_bild && m._v_himmel ? [{ szene: "gewitter" }] : null; }
        } }
      ],

      gewitter: [
        { musik: "spannend" },
        { ort: MAUER, licht: "nacht" },
        { leute: [{ wer: "dv", x: 560, b: 2, flip: true }, { wer: "gs", x: 120 }, { wer: "bb", x: 230 }] }, { sx: 360 },
        { w: "*", t: "Ein Donnerschlag. Wind reisst an den Fahnen. Die ersten Tropfen fallen." },
        { w: "dv", m: 2, t: "Das Gewitter! Das Bild ist noch nass! Ich brauche Hilfe mit der Plane! Bitte! Irgendwer!" },
        { w: "bb", m: 3, t: "Ach, jetzt braucht er plötzlich den Schrotthaufen-Erfinder." },
        { w: "bb", m: 0, t: "Selber schuld. Ich helfe keinem, der so gemein war." },
        { w: "gs", m: 3, t: "Ich muss … die Stühle vom Café reinholen. Ganz dringend." },
        { weg: "gs" }, { weg: "bb" },
        { w: "dv", m: 3, t: "Sweetheart? … Bitte?" },
        { inneres: {
          frage: "Dough Vinci braucht Hilfe. Ausgerechnet er.",
          gedanken: [
            { name: "Kränkung", farbe: "#B9705A", t: "Er hat mein Bild «Kinderkram» genannt. Vor allen. Das tut immer noch weh." },
            { name: "Schadenfreude", farbe: "#A68A64", t: "Ein ganz kleines bisschen denke ich: Jetzt weiss er mal, wie das ist." },
            { name: "Mitgefühl", farbe: "#D97B8A", t: "Drei Wochen Arbeit. Wenn es richtig regnet, läuft alles davon." },
            { name: "Selbstachtung", farbe: "#E08A4A", t: "Wenn ich helfe, heisst das nicht, dass das von vorher okay war." },
            { name: "Erinnerung", farbe: "#8C6BB1", t: function (m, g) { return ehrlichMitDV(g) ? "Als mir in seinem Atelier der Farbtopf umgekippt ist, war er wütend. Und dann hat er mir trotzdem eine Chance gegeben." : "Wer gemein war, darf trotzdem Hilfe bekommen. Oder? Ich weiss es nicht genau."; } }
          ],
          schluss: "Groll ist ein Gefühl, und Gefühle sind erlaubt. Helfen und sagen, dass es wehgetan hat: Das geht beides gleichzeitig."
        } },
        { frage: "Was macht Sweetheart?", wahl: [
          { t: "Sofort helfen. Reden kann man später.", tun: [
            { setze: { weg: "helfen" } },
            { w: "sh", p: "mutig", t: "Wo ist die Plane?" },
            { w: "dv", m: 2, t: "Du … hilfst mir? Da drüben! Schnell!" },
            { szene: "plane" }
          ] },
          { t: "Helfen. Aber zuerst sagen, dass es wehgetan hat.", tun: [
            { setze: { weg: "grenze" } },
            { w: "sh", p: "mutig", t: "Ich helfe dir. Und danach reden wir über «Kinderkram». Das war nicht okay." },
            { w: "dv", m: 2, t: "… Abgemacht. Danach. Versprochen." },
            { szene: "plane" }
          ] },
          { t: "Die anderen holen. Zusammen geht es schneller.", tun: [
            { setze: { weg: "holen" } },
            { szene: "holen" }
          ] },
          { t: "«Selber schuld.» Und nach Hause gehen.", tun: [
            { setze: { weg: "weg" } },
            { w: "sh", p: "besorgt", t: "Selber schuld, Dough Vinci." },
            { w: "*", t: "Sweetheart dreht sich um und geht. Hinter ihm flattert die Plane im Wind." },
            { szene: "fenster" }
          ] }
        ] }
      ],

      holen: [
        { musik: "spannend" },
        { ort: CAFE, licht: "abend" }, { leute: [{ wer: "gs", x: 560, flip: true }, { wer: "bb", x: 680, flip: true }] }, { sx: 330 },
        { w: "*", t: "Sweetheart rennt ins Café. Gold Standard trägt Stühle herein. Biscoff sitzt am Fenster und schaut demonstrativ nicht hinaus." },
        { w: "sh", p: "mutig", t: "Dough Vinci schafft die Plane nicht allein. Kommt ihr mit?" },
        { w: "bb", m: 3, t: "Selber schuld. Er hat Schrotthaufen gesagt." },
        { frage: "Was sagt Sweetheart?", schleife: true, wahl: [
          { t: "«Er war gemein. Ja. Aber das Bild kann nichts dafür. Da sind wir alle drauf.»", raus: true, tun: [
            { w: "bb", m: 2, t: "Wir sind alle drauf? … Ich auch?" },
            { w: "sh", p: "spricht", t: "Du auch. Mit deiner Tasse." },
            { setze: { bbkommt: true } }
          ] },
          { t: "«Ich verstehe dich. Du musst nicht. Ich frage nur.»", raus: true, tun: [
            { w: "bb", m: 0, t: function (m, g) { return bbFreund(g) ? "… Du hast mir auch einmal geholfen, als mich keiner im Team wollte. Na gut. Ich komme." : "… Na gut. Ich komme. Aber ich sage ihm danach meine Meinung."; } },
            { setze: { bbkommt: true } }
          ] },
          { t: "«Ihr seid genauso gemein wie er, wenn ihr nicht helft!»", tun: [
            { w: "bb", m: 3, t: "Ach so. Jetzt bin ICH der Gemeine?" },
            { w: "sh", p: "denkt", t: "(So überzeuge ich niemanden. Ich versuche es anders.)" }
          ] }
        ] },
        { w: "gs", m: 0, t: "Die Stühle können warten. Ehrlich gesagt waren die gar nicht nass." },
        { setze: { helfer: ["gs", "bb"] } },
        { szene: "plane" }
      ],

      fenster: [
        { musik: "traurig" },
        { ort: ZIMMER, licht: "nacht" }, { leute: [] }, { sx: 400 }, { pose: "besorgt" },
        { w: "*", t: "Zu Hause schaut Sweetheart aus dem Fenster. Es blitzt. Unten an der Festmauer kämpft eine kleine bunte Mütze mit einer riesigen Plane. Allein." },
        { w: "sh", p: "besorgt", t: "Selber schuld. Hab ich gesagt." },
        { w: "sh", p: "besorgt", t: "Warum fühlt es sich dann nicht richtig an?" },
        { frage: "Was macht Sweetheart?", wahl: [
          { t: "Die Jacke packen und zurückrennen.", tun: [
            { setze: { weg: "spaet" } }, { pose: null },
            { w: "*", t: "Sweetheart rennt durch den Regen. Die Pfützen spritzen bis zu den Ohren." },
            { szene: "plane" }
          ] },
          { t: "Den Vorhang zuziehen.", tun: [
            { setze: { weg: "morgen" } }, { pose: null },
            { w: "*", t: "Sweetheart zieht den Vorhang zu. Die ganze Nacht prasselt der Regen ans Fenster. Er schläft schlecht." },
            { szene: "morgen" }
          ] }
        ] }
      ],

      morgen: [
        { musik: "ruhig" },
        { ort: MAUER, licht: "tag" },
        { leute: [{ wer: "dv", x: 560, b: 0, flip: true }] }, { sx: 300 },
        { w: "*", t: "Am nächsten Morgen. Ein Teil des Wandbilds ist verlaufen. Das Grossmünster hat jetzt lange Tränen. Die Limmat ist in den Himmel geflossen." },
        { w: "dv", m: 3, t: "Ach. Du bist es." },
        { frage: "Was sagt Sweetheart?", schleife: true, wahl: [
          { t: "«Es tut mir leid, dass ich gegangen bin. Kann ich beim Neumalen helfen?»", raus: true, tun: [
            { w: "dv", m: 2, t: "Du willst … helfen? Nach allem, was ich gesagt habe?" },
            { w: "sh", p: "entschuldigt", t: "Ich war wütend auf dich. Das bin ich immer noch ein bisschen. Aber das Bild hat das nicht verdient. Und du auch nicht, dass alle weggehen." }
          ] },
          { t: "«Siehst du. Das kommt davon.»", tun: [
            { w: "dv", m: 3, t: "Ja. Ich weiss. Danke, dass du es noch einmal sagst." },
            { w: "sh", p: "denkt", t: "(Das hat sich gar nicht so gut angefühlt, wie ich dachte.)" }
          ] }
        ] },
        { w: "dv", m: 0, t: "Heute Nachmittag kommt das nächste Gewitter. Wenn wir bis dahin neu malen, muss die Plane diesmal halten." },
        { w: "*", t: "Sie malen den ganzen Morgen. Die Tränen am Grossmünster werden zu Regenbogenstreifen. Dough Vinci sagt, das sei Absicht gewesen. Natürlich." },
        { w: "*", t: "Am Nachmittag wird der Himmel wieder schwarz." },
        { szene: "plane" }
      ],

      plane: [
        { musik: "spannend" },
        { ort: MAUER, licht: "nacht" },
        { w: "dv", m: 2, t: "Vier Ecken! Jede muss festgebunden werden. Aber nur, wenn der Wind kurz Pause macht!" },
        { spiel: "plane" },
        { szene: "danach" }
      ],

      danach: [
        { musik: "ruhig" },
        { ort: MAUER, licht: "nacht" },
        { leute: [{ wer: "dv", x: 520, b: 0, flip: true }] }, { sx: 330 },
        { wenn: function (m) { return m.weg === "holen"; }, dann: [{ stelle: { wer: "gs", x: 130 } }, { stelle: { wer: "bb", x: 680, flip: true } }] },
        { w: "*", t: function (m) {
          return m.spiel_plane === "tropfen" ? "Der Regen trommelt auf die Plane. Ein paar Tropfen haben das Bild erwischt: kleine Sprenkel, überall." : "Der Regen trommelt auf die Plane. Darunter bleibt das Bild trocken.";
        } },
        { wenn: function (m) { return m.spiel_plane === "tropfen"; }, dann: [
          { w: "dv", m: 1, t: "Das Bild hat Sommersprossen bekommen. … Eigentlich schön. Ich lasse sie." }
        ] },
        { w: "dv", m: 3, t: "Danke. Ich … war diese Woche ziemlich fies. Zu allen." },
        { wenn: function (m) { return m.weg === "grenze"; }, dann: [
          { w: "sh", p: "mutig", t: "Ja. Und jetzt reden wir über «Kinderkram». Das hat wehgetan. Ich habe mein Bild danach unters Bett gelegt." }
        ], sonst: [
          { w: "sh", p: "besorgt", t: "Ja. «Kinderkram» hat wehgetan." }
        ] },
        { w: "dv", m: 0, t: "Ich hatte so Angst, dass das Wandbild nicht rechtzeitig fertig wird. Da habe ich alle angemotzt, die mir zu nahe kamen." },
        { w: "dv", m: 3, t: "Das ist keine Entschuldigung. Es ist nur der Grund. Die Entschuldigung kommt jetzt: Es tut mir leid. Dein Herzchenbild ist kein Kinderkram. Es ist … ehrlich." },
        { wenn: function (m) { return m.weg === "holen"; }, dann: [
          { w: "dv", m: 3, t: "Biscoff. Deine Maschine ist kein Schrotthaufen. Sie ist … ein sehr mutiger Haufen." },
          { w: "bb", m: 1, t: "Ein mutiger Haufen! Das schreibe ich drauf!" },
          { w: "dv", m: 0, t: "Und Gold Standard: Nächstes Mal stehe ich hinten an. Hinter den Kindern." }
        ] },
        { frage: "Was antwortet Sweetheart?", wahl: [
          { t: "«Danke. Ich nehme die Entschuldigung an.»", tun: [
            { setze: { vergeben: true } },
            { w: "dv", m: 1, t: "Wirklich? Einfach so?" },
            { w: "sh", p: "herz", t: "Nicht einfach so. Weil du genau gesagt hast, was nicht okay war." }
          ] },
          { t: "«Danke. Aber ich brauche noch ein bisschen Zeit.»", tun: [
            { setze: { vergeben: false, zeit: true } },
            { w: "dv", m: 0, t: "Das ist fair. Ich warte. Ich bin zwar nicht gut im Warten. Aber ich übe." }
          ] },
          { t: "«Sag das bitte auch Biscoff und Gold Standard.»", wenn: function (m) { return m.weg !== "holen"; }, tun: [
            { setze: { vergeben: false, weitersagen: true } },
            { w: "dv", m: 2, t: "Allen? … Ja. Du hast recht. Morgen früh. Mit Croissants. Und ohne mich vorzudrängeln." }
          ] }
        ] },
        { w: "dv", m: 1, t: "Und weisst du, was in der leeren Ecke fehlt? Ein Herz. Malst du es? Morgen, wenn es trocken ist?" },
        { w: "sh", p: "erroetet", t: "Ein Kinderkram-Herz?" },
        { w: "dv", m: 1, t: "Das schönste Kinderkram-Herz von ganz Zürich." },
        { wert: "mitgefuehl", warum: function (m) { return m.weg === "spaet" || m.weg === "morgen" ? "Sweetheart ist zuerst gegangen. Dann hat er gemerkt: Dough Vinci allein im Regen, das lässt ihn nicht los. Und er ist zurückgekommen." : "Dough Vinci war gemein zu ihm. Sweetheart hat ihm trotzdem geholfen, als er in Not war."; } },
        { wenn: function (m) { return m.weg === "grenze" || m.zeit; }, dann: [
          { wert: "selbstachtung", warum: "Sweetheart hat geholfen und trotzdem klar gesagt, dass es wehgetan hat. Und dass er Zeit braucht, wenn er Zeit braucht." }
        ] },
        { wenn: function (m) { return m.vergeben; }, dann: [
          { wert: "vergebung", warum: "Sweetheart hat die Entschuldigung angenommen. Nicht weil er musste, sondern weil Dough Vinci genau gesagt hat, was nicht okay war." }
        ] },
        { wenn: function (m) { return m.weg === "holen"; }, dann: [
          { wert: "zivilcourage", warum: "Alle haben «selber schuld» gesagt. Sweetheart hat trotzdem gefragt, ob sie mitkommen, ohne jemanden schlechtzumachen." }
        ] },
        { szene: "augen" }
      ],

      augen: [
        { musik: "ruhig" },
        { augen: {
          titel: "Dasselbe Gewitter, vier Mal erlebt.",
          seiten: [
            ["dv", 3, "Ich hatte Angst um mein Bild. Da war ich zu allen gemein. Und dann habe ich gemerkt: Wenn alle «selber schuld» sagen, stehe ich allein im Regen."],
            ["bb", function (m) { return m.weg === "holen" ? 1 : 3; }, function (m) { return m.weg === "holen" ? "Schrotthaufen hat wehgetan. Das vergesse ich nicht so schnell. Aber ich will auch nicht so sein wie er an dem Tag." : "Ich habe «selber schuld» gesagt und bin sitzen geblieben. Es hat sich gerecht angefühlt. Ein bisschen. Dann nicht mehr."; }],
            ["gs", 0, "Ich habe mich hinter den Café-Stühlen versteckt. Die Stühle waren gar nicht nass."],
            ["sh", "denkt", function (m) { return m.weg === "morgen" ? "«Selber schuld» war schnell gesagt. Die ganze Nacht habe ich an die kleine bunte Mütze im Regen gedacht." : "Helfen hat nicht bedeutet, dass alles von vorher in Ordnung war. Es hat nur bedeutet, dass ich ihn nicht allein im Regen stehen lasse."; }]
          ],
          schluss: "Zu verstehen, warum jemand gemein war, macht es nicht okay. Aber es hilft, einen Weg zueinander zu finden."
        } },
        { szene: "schluss" }
      ],

      schluss: [
        { musik: "froh" },
        { tun: function (m, g) { g.selberschuld = m.weg === "weg" ? "spaet" : m.weg || "helfen"; g.selberschuld_vergeben = !!m.vergeben; } },
        { tagebuch: {
          text: function (m) {
            if (m.weg === "morgen") return "Heute habe ich Dough Vinci im Gewitter allein gelassen. «Selber schuld», habe ich gesagt. Er war ja die ganze Woche gemein. Am Morgen war sein Bild verlaufen. Ich habe ihm beim Neumalen geholfen. Er hat sich entschuldigt. Und in der leeren Ecke wird mein Herz sein.";
            if (m.weg === "spaet") return "Heute habe ich zuerst «selber schuld» gesagt und bin gegangen. Aber vom Fenster aus habe ich Dough Vinci allein mit der Plane gesehen. Ich bin zurückgerannt. Danach hat er sich entschuldigt, für «Kinderkram» und alles andere.";
            if (m.weg === "holen") return "Heute hat Dough Vinci im Gewitter Hilfe gebraucht. Alle haben «selber schuld» gesagt. Ich habe Biscoff und Gold Standard gefragt, ob sie trotzdem mitkommen. Zusammen haben wir die Plane festgebunden. Dann hat er sich bei allen entschuldigt.";
            return "Heute hat mir Dough Vinci leidgetan, obwohl er die ganze Woche gemein war. Ich habe ihm mit der Plane geholfen. Danach haben wir über «Kinderkram» geredet. Er hat sich entschuldigt. In der leeren Ecke vom Wandbild wird mein Herz sein.";
          },
          auswahl: [
            "Man kann jemandem helfen und trotzdem sagen, dass es wehgetan hat.",
            "Ich muss nicht sofort verzeihen.",
            "Ein Grund ist keine Entschuldigung. Aber er hilft beim Verstehen.",
            "«Selber schuld» ist schnell gesagt.",
            "Wer gemein war, kann sich auch ändern."
          ]
        } },
        { ende: 1 }
      ]
    }
  });
})();
