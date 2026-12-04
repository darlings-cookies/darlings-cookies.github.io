/* =====================================================================
   Sweethearts Abenteuer – Kapitel 3: «Das war ich nicht!»
   Honesty · guilt · responsibility. In Dough Vinci's atelier Sweetheart
   knocks over a paint pot onto an almost finished painting. Nobody sees
   it, and Biscoff's mug stands right next to it. The format of this file
   is explained at the top of js/spiel-the-sweetheart-abenteuer.js.

   Remembered for other adventures (g = D.merk):
     g.nichtich = "sofort" | "rat" | "spaet" | "nie"
   Refers to: g.draussen (Kapitel 2) when Biscoff is blamed.
   ===================================================================== */
(function () {
  "use strict";
  var AB = window.SH_ABENTEUER;
  if (!AB) return;

  var ATELIER = "spiel/cn/ort-atelier.webp", RESTAURIERUNG = "spiel/dv/ort-restaurierung.webp", PROMENADE = "spiel/sh/ort-promenade.webp";
  var BILD = "spiel/sternennacht.webp";
  function bbFreund(g) { return g.draussen === "fragen" || g.draussen === "wechseln" || g.draussen === "neu" || g.draussen_repariert; }

  /* ---------- the challenge: saving the painting ---------- */
  var SPALTEN = 4, ZEILEN = 3, BX = 160, BY = 130, BW = 480, BH = 330;
  var START_DREH = [0, 1, 0, 2, 3, 0, 0, 1, 0, 2, 0, 0];
  var START_FLECK = [0, 2, 2, 0, 0, 2, 0, 0, 1, 0, 2, 0];
  function fertig(t) { return t.teile.every(function (p) { return p.r === 0 && p.k === 0; }); }
  var retten = {
    pfeile: "alle",
    start: function (api) {
      var t = api.team;
      t.teile = START_DREH.map(function (r, i) { return { r: r, k: START_FLECK[i] }; });
      t.sel = 0; t.wisch = null; t.tipp = -1; t.zeit = 0; t.fertig = false;
      t.mitDV = !!api.m.gestanden;
      api.hinweis("Pfeile: ein Stück wählen. Leertaste: Fleck wegwischen, dann richtig drehen.");
    },
    taste: function (api, k) {
      var t = api.team;
      if (t.fertig) return;
      if (k === "space") {
        var p = t.teile[t.sel];
        if (p.k > 0) { p.k--; t.wisch = [t.sel, performance.now()]; }
        else p.r = (p.r + 1) % 4;
        if (fertig(t)) { t.fertig = true; api.hinweis("Gerettet! Fast wie neu."); setTimeout(function () { api.fertig(true); }, 1400); }
        return;
      }
      if (k === "up" && t.sel < SPALTEN && t.mitDV) { tipp(t); return; }
      var c = t.sel % SPALTEN, r = Math.floor(t.sel / SPALTEN);
      if (k === "left") c = Math.max(0, c - 1); if (k === "right") c = Math.min(SPALTEN - 1, c + 1);
      if (k === "up") r = Math.max(0, r - 1); if (k === "down") r = Math.min(ZEILEN - 1, r + 1);
      t.sel = r * SPALTEN + c;
    },
    tippen: function (api, x, y) {
      var t = api.team;
      if (y < 110 && x > 560 && t.mitDV) { tipp(t); return; }
      var c = Math.floor((x - BX) / (BW / SPALTEN)), r = Math.floor((y - BY) / (BH / ZEILEN));
      if (c < 0 || c >= SPALTEN || r < 0 || r >= ZEILEN) return;
      t.sel = r * SPALTEN + c; retten.taste(api, "space");
    },
    zeichne: function (api, now) {
      var c = api.ctx, t = api.team, img = api.bild(BILD), tw = BW / SPALTEN, th = BH / ZEILEN;
      api.raum(RESTAURIERUNG, "tag");
      c.fillStyle = "rgba(58,29,18,0.35)"; c.fillRect(0, 0, api.W, api.H);
      api.box(110, 40, 580, 64, 16, "#FFF6E1", 4);
      api.text("Das Bild retten", 400, 62, 22, api.INK, true);
      api.text("Erst den Farbfleck wegwischen, dann das Stück richtig herum drehen.", 400, 88, 15, api.INK);
      api.box(BX - 18, BY - 18, BW + 36, BH + 36, 8, "#D9A22B", 5);
      t.teile.forEach(function (p, i) {
        var col = i % SPALTEN, row = Math.floor(i / SPALTEN), x = BX + col * tw, y = BY + row * th;
        c.save(); c.beginPath(); c.rect(x, y, tw, th); c.clip();
        c.translate(x + tw / 2, y + th / 2); c.rotate(p.r * Math.PI / 2);
        var w = p.r % 2 ? th : tw, h = p.r % 2 ? tw : th;
        if (api.ready(img)) c.drawImage(img, col * img.naturalWidth / SPALTEN, row * img.naturalHeight / ZEILEN, img.naturalWidth / SPALTEN, img.naturalHeight / ZEILEN, -w / 2, -h / 2, w, h);
        else { c.fillStyle = "#2F4F8C"; c.fillRect(-w / 2, -h / 2, w, h); }
        c.restore();
        if (p.k > 0) {                                // the spilled paint
          c.save(); c.globalAlpha = p.k === 2 ? 0.95 : 0.55; c.fillStyle = i % 2 ? "#2FA0D8" : "#3FB86B";
          [[0.5, 0.5, 0.36], [0.28, 0.35, 0.18], [0.72, 0.62, 0.2], [0.55, 0.8, 0.14]].forEach(function (b) {
            c.beginPath(); c.ellipse(x + b[0] * tw, y + b[1] * th, b[2] * tw, b[2] * th * 0.85, i, 0, Math.PI * 2); c.fill();
          });
          c.restore();
        }
        c.strokeStyle = "rgba(58,29,18,0.5)"; c.lineWidth = 2; c.strokeRect(x, y, tw, th);
        if (t.tipp === i) { c.strokeStyle = "#E5483B"; c.lineWidth = 5; c.strokeRect(x + 4, y + 4, tw - 8, th - 8); }
      });
      var sc = t.sel % SPALTEN, sr = Math.floor(t.sel / SPALTEN);
      c.strokeStyle = "#F2B632"; c.lineWidth = 6; c.strokeRect(BX + sc * tw + 3, BY + sr * th + 3, tw - 6, th - 6);
      if (t.wisch && now - t.wisch[1] < 450) {        // a sponge wipes
        var wi = t.wisch[0], wx = BX + (wi % SPALTEN) * tw + tw / 2 + Math.sin((now - t.wisch[1]) / 40) * 20, wy = BY + Math.floor(wi / SPALTEN) * th + th / 2;
        var sp = api.bild("spiel/dv/schwamm.webp");
        if (api.ready(sp)) c.drawImage(sp, wx - 30, wy - 24, 60, 48); else api.box(wx - 26, wy - 18, 52, 36, 10, "#F7C52B", 3);
      }
      if (t.mitDV) {
        api.box(568, 12, 214, 40, 14, "#F2B632", 3); api.text("↑ Tipp von Dough Vinci", 675, 32, 15, api.INK);
        api.figur("dv", 0, 70, 560, 220, false);
      }
      api.sh("steht", t.mitDV ? 730 : 70, 560, 150, false);
      if (t.fertig) { api.box(250, 480, 300, 56, 18, "#8FB84E", 4); api.text("Gerettet!", 400, 508, 26, "#FFF6E1", true); }
    },
    auto: function (api) {
      var t = api.team;
      t.teile.forEach(function (p) { p.r = 0; p.k = 0; });
      t.fertig = true; setTimeout(function () { api.fertig(true); }, 300);
    }
  };
  function tipp(t) {
    for (var i = 0; i < t.teile.length; i++) if (t.teile[i].r !== 0 || t.teile[i].k !== 0) { t.tipp = i; return; }
  }

  /* ---------- the story ---------- */
  var DV_ZORN = [
    { w: "dv", m: 3, t: "Mein Meisterwerk! Die Sternennacht über der Limmat! Drei Wochen Arbeit!" }
  ];

  AB.add({
    id: "nichtich", nr: 3, titel: "Das war ich nicht!",
    thema: "Ehrlichkeit · Verantwortung · Angst",
    frage: "Muss man einen Fehler zugeben, wenn ihn keiner gesehen hat?",
    bild: ATELIER, dauer: "etwa 12 Minuten",
    text: "Sweetheart holt im Atelier ein Plakat ab. Dough Vinci ist kurz weg. Ein Topf kippt, und das fast fertige Meisterwerk ist voller Farbe. Niemand hat es gesehen. Und Biscoffs Tasse steht direkt daneben.",
    start: "anfang",
    auto: { "0": [0, 0], "1": [1, 0], "2": [2, 0], "3": [3, 1, 0], "4": [3, 1, 2, 2] },
    spiele: { retten: retten },
    szenen: {
      anfang: [
        { musik: "froh" },
        { ort: ATELIER, licht: "tag" }, { leute: [] }, { sx: 120 },
        { w: "*", t: "Sweetheart klopft am Atelier. Keine Antwort. An der Tür hängt ein Zettel:" },
        { w: "*", t: "«Bin gleich zurück! Hole Farbe. NICHTS ANFASSEN!!! (Vor allem nicht das Meisterwerk.) – D. V.»" },
        { w: "sh", p: "denkt", t: "Er hat gesagt, ich darf mein Plakat fürs Fest abholen. Es liegt bestimmt oben auf dem Regal." },
        { erkunden: {
          ziel: "Schau dich im Atelier um und hol dein Plakat vom Regal.",
          punkte: [
            { id: "bild", x: 400, name: "das Meisterwerk ansehen", t: [
              { w: "*", t: "Auf der Staffelei steht ein riesiges Bild: Die Sternennacht über der Limmat. Der Himmel wirbelt, die Sterne leuchten." },
              { w: "sh", p: "jubelt", t: "Wow. Das ist das Schönste, was er je gemalt hat." }
            ] },
            { id: "tasse", x: 250, name: "die Tasse auf dem Tisch ansehen", t: [
              { w: "*", t: "Eine Tasse mit der Aufschrift «Biscoff Break». Noch lauwarm." },
              { w: "sh", p: "denkt", t: "Biscoff war schon hier. Er bringt Dough Vinci jeden Morgen Kaffee." },
              { setze: { tasse: true } }
            ] },
            { id: "regal", x: 620, name: "das Plakat vom Regal holen", t: [
              { w: "*", t: "Das Plakat liegt ganz oben. Sweetheart stellt sich auf die Zehenspitzen. Noch ein bisschen … noch ein …" },
              { w: "*", t: "KLONK. Ein Farbtopf kippt. Blaue und grüne Farbe läuft quer über den Sternenhimmel." },
              { pose: "besorgt" },
              { w: "sh", p: "besorgt", t: "Nein. Nein, nein, nein." },
              { setze: { unfall: true } }
            ] }
          ],
          fertig: function (m) { return m.unfall ? [{ szene: "unfall" }] : null; }
        } }
      ],

      unfall: [
        { musik: "spannend" },
        { ort: ATELIER, licht: "tag" }, { sx: 420 }, { pose: "besorgt" },
        { w: "*", t: "Es ist ganz still im Atelier. Niemand hat es gesehen." },
        { inneres: {
          frage: "Was jetzt?",
          gedanken: [
            { name: "Schreck", farbe: "#E5483B", t: "Das ist sein schönstes Bild. Und ich habe es kaputt gemacht." },
            { name: "Angst", farbe: "#749CBE", t: "Dough Vinci wird so wütend sein. Vielleicht mag er mich dann nicht mehr." },
            { name: "Eine Ausrede", farbe: "#A68A64", t: function (m) { return m.tasse ? "Biscoffs Tasse steht ja hier. Jeder würde denken, dass … Nein. Oder?" : "Es hat doch keiner gesehen. Vielleicht merkt es gar niemand."; } },
            { name: "Ehrlichkeit", farbe: "#86A47C", t: "Ich war es. Das ist einfach so. Es war ein Unfall, aber es war meiner." },
            { name: "Freundschaft", farbe: "#D97B8A", t: "Ich will nicht, dass Dough Vinci traurig ist. Und ich will nicht, dass jemand anderes Ärger bekommt." }
          ],
          schluss: "Angst haben ist nicht falsch. Die Frage ist nur: Was macht Sweetheart jetzt mit seiner Angst?"
        } },
        { pose: null },
        { frage: "Was macht Sweetheart?", wahl: [
          { t: "Hier warten und es Dough Vinci sagen, sobald er kommt.", tun: [
            { setze: { weg: "sofort" } },
            { w: "*", t: "Sweetheart setzt sich neben die Staffelei. Die Minuten fühlen sich an wie Stunden." },
            { szene: "gestehen" }
          ] },
          { t: "Schnell alles wegputzen, bevor er zurückkommt.", tun: [
            { setze: { weg: "putzen" } },
            { szene: "putzen" }
          ] },
          { t: "Zuerst Choc Noir um Rat fragen.", tun: [
            { setze: { weg: "rat" } },
            { szene: "rat" }
          ] },
          { t: "Leise gehen. Niemand hat es gesehen.", tun: [
            { setze: { weg: "gehen" } },
            { w: "*", t: "Sweetheart schleicht hinaus. Das Plakat bleibt auf dem Regal liegen. Sein Herz klopft so laut, dass man es bestimmt bis zum Brunnen hört." },
            { szene: "beschuldigt" }
          ] }
        ] }
      ],

      putzen: [
        { musik: "spannend" },
        { ort: ATELIER, licht: "tag" }, { sx: 430 },
        { w: "*", t: "Sweetheart nimmt einen Lappen und reibt. Und reibt. Aus dem blauen Fleck wird ein blau-grüner Wirbel." },
        { w: "sh", p: "verwirrt", t: "Jetzt ist der Mond grün. Das ist … schlimmer." },
        { w: "*", t: "Da geht die Tür auf." },
        { szene: "beschuldigt" }
      ],

      rat: [
        { musik: "ruhig" },
        { ort: "spiel/cn/ort-museum.webp", licht: "tag" }, { leute: [{ wer: "cn", x: 520, flip: true }] }, { sx: 300 },
        { w: "*", t: "Sweetheart rennt zum Museum. Choc Noir macht gerade seine Runde." },
        { w: "sh", p: "besorgt", t: "Choc Noir, ich habe etwas Schlimmes gemacht. Aus Versehen. Und keiner hat es gesehen." },
        { w: "cn", m: 0, t: "Ich bin Detektiv. Darum sage ich dir, was ich über Geheimnisse weiss: Die Wahrheit kommt fast immer heraus." },
        { w: "cn", m: 1, t: "Die Frage ist nur, von wem. Es ist besser, wenn sie von dir kommt." },
        { w: "cn", m: 0, t: "Soll ich mitkommen? Ich sage nichts. Ich stehe nur da und sehe streng aus. Das kann ich gut." },
        { w: "sh", p: "mutig", t: "Ja. Bitte." },
        { setze: { mitCN: true } },
        { szene: "gestehen" }
      ],

      beschuldigt: [
        { musik: "spannend" },
        { ort: ATELIER, licht: "tag" },
        { leute: [{ wer: "dv", x: 470, b: 0, flip: true }] },
        { wenn: function (m) { return m.weg === "gehen"; }, dann: [{ sx: 120 }, { w: "*", t: "Eine Stunde später. Aus dem Atelier hört man es bis auf die Strasse." }], sonst: [{ sx: 300 }] },
        DV_ZORN[0],
        { w: "dv", m: 2, t: "Und was steht da? Eine Tasse. «Biscoff Break». BISCOFF!" },
        { stelle: { wer: "bb", x: 650, b: 0, flip: true } },
        { w: "bb", m: 2, t: "Ich? Ich habe dir nur Kaffee gebracht! Ich war gar nicht in der Nähe vom Bild!" },
        { w: "dv", m: 3, t: "Du bist der Einzige, der heute hier war. Und du stolperst IMMER." },
        { wenn: function (m, g) { return bbFreund(g); }, dann: [
          { w: "bb", m: 3, t: "Sweetheart … du kennst mich doch. Beim Turnier hast du mir auch vertraut. Glaubst du mir?" }
        ], sonst: [
          { wenn: function (m, g) { return !!g.draussen; }, dann: [
            { w: "bb", m: 3, t: "Klar. Biscoff war's. Biscoff ist immer schuld. Beim Turnier wollte mich auch keiner." }
          ], sonst: [
            { w: "bb", m: 3, t: "Immer heisst es: Biscoff war's. Dabei habe ich nichts gemacht." }
          ] }
        ] },
        { w: "sh", p: "besorgt", t: function (m) { return m.weg === "putzen" ? "(Der grüne Mond starrt Sweetheart an.)" : "(Sweethearts Hände sind ganz kalt.)"; } },
        { frage: "Was macht Sweetheart?", wahl: [
          { t: "«Halt. Biscoff war es nicht. Ich war es.»", tun: [
            { setze: { spaet: true } },
            { szene: "gestehen" }
          ] },
          { t: "«Vielleicht war es gar nicht Biscoff …»", tun: [
            { w: "dv", m: 2, t: "Ach ja? Wer denn sonst? Ein Gespenst?" },
            { w: "*", t: "Alle schauen Sweetheart an." },
            { frage: "Jetzt ist der Moment.", wahl: [
              { t: "«Ich. Ich war es. Es tut mir leid.»", tun: [{ setze: { spaet: true } }, { szene: "gestehen" }] },
              { t: "Nichts mehr sagen.", tun: [{ szene: "abend" }] }
            ] }
          ] },
          { t: "Nichts sagen.", tun: [
            { w: "bb", m: 3, t: "Na gut. Dann gehe ich eben." },
            { weg: "bb" },
            { w: "dv", m: 0, t: "Sweetheart, dein Plakat liegt da oben. Ich kann jetzt nicht reden." },
            { szene: "abend" }
          ] }
        ] }
      ],

      abend: [
        { musik: "traurig" },
        { ort: PROMENADE, licht: "abend" },
        { leute: [{ id: "bbkiste", bild: "spiel/bb/biscoff-traurig-kiste.webp", x: 560, h: 170 }] }, { sx: 330 },
        { w: "*", t: "Am Abend sitzt Biscoff allein an der Limmat. Sweetheart sieht ihn von weitem." },
        { w: "bb", m: 3, t: "Dough Vinci redet nicht mehr mit mir. Er glaubt, ich hätte sein Bild kaputt gemacht und sei dann einfach gegangen." },
        { w: "sh", p: "besorgt", t: "(Sweetheart kann kaum atmen. Es ist, als würde ein Stein in seinem Bauch liegen.)" },
        { frage: "Was macht Sweetheart?", wahl: [
          { t: "«Biscoff … ich war es. Ich gehe jetzt zu Dough Vinci und sage es ihm.»", tun: [
            { w: "bb", m: 2, t: "Du? … Warum hast du nichts gesagt?" },
            { w: "sh", p: "entschuldigt", t: "Ich hatte Angst. Das ist keine gute Entschuldigung. Aber es ist die Wahrheit." },
            { w: "bb", m: 0, t: "… Ich komme mit." },
            { setze: { spaet: true, bbmit: true } },
            { szene: "gestehen" }
          ] },
          { t: "Einen Brief an Dough Vinci schreiben.", tun: [
            { w: "*", t: "Sweetheart schreibt: «Lieber Dough Vinci. Ich war es. Der Topf ist mir umgekippt. Ich hatte Angst. Biscoff hat nichts gemacht. Es tut mir leid. Sweetheart.»" },
            { w: "*", t: "Er schiebt den Brief unter der Ateliertür durch. Zehn Minuten später geht die Tür auf." },
            { setze: { spaet: true, brief: true } },
            { szene: "gestehen" }
          ] },
          { t: "Nichts sagen und nach Hause gehen.", tun: [
            { setze: { weg: "nie" } },
            { szene: "nacht" }
          ] }
        ] }
      ],

      nacht: [
        { musik: "nacht" },
        { ort: "spiel/sh/ort-zimmer.webp", licht: "nacht" }, { leute: [] }, { sx: 400 }, { pose: "besorgt" },
        { w: "*", t: "In der Nacht kann Sweetheart nicht schlafen. Er denkt an den grünen Mond. Und an Biscoff auf seiner Kiste." },
        { w: "sh", p: "besorgt", t: "Es hat keiner gesehen. Und trotzdem weiss ich es. Ich." },
        { frage: "Am nächsten Morgen …", wahl: [
          { t: "… geht Sweetheart als Erstes ins Atelier.", tun: [
            { setze: { spaet: true, morgen: true } }, { pose: null },
            { szene: "gestehen" }
          ] },
          { t: "… bleibt er im Bett und zieht die Decke über den Kopf.", tun: [
            { merke: { nichtich: "nie" } }, { pose: null },
            { w: "*", t: "Das Geheimnis bleibt. Es wird nicht leichter, nur leiser. Vielleicht findet Sweetheart später noch den Mut." },
            { szene: "schluss" }
          ] }
        ] }
      ],

      gestehen: [
        { musik: "ruhig" },
        { ort: ATELIER, licht: "tag" },
        { leute: [{ wer: "dv", x: 480, b: 0, flip: true }] }, { sx: 300 },
        { wenn: function (m) { return m.mitCN; }, dann: [{ stelle: { wer: "cn", x: 140 } }] },
        { wenn: function (m) { return m.bbmit; }, dann: [{ stelle: { wer: "bb", x: 650, flip: true } }] },
        { wenn: function (m) { return m.weg === "sofort" || m.weg === "rat"; }, dann: [
          { w: "*", t: "Die Tür geht auf. Dough Vinci kommt mit einem Arm voller Farbtöpfe herein." },
          { w: "dv", m: 1, t: "Sweetheart! Hast du dein Plakat? Und hast du mein Meisterwerk gesehen? Ist es nicht …" },
          DV_ZORN[0]
        ] },
        { w: "sh", p: "entschuldigt", t: function (m) {
          if (m.brief) return "Ich habe dir den Brief geschrieben. Es stimmt alles. Ich war es.";
          if (m.spaet) return "Ich war es. Nicht Biscoff. Ich wollte mein Plakat holen, und der Topf ist umgekippt. Ich hatte Angst, es zu sagen.";
          return "Dough Vinci … das war ich. Der Topf ist umgekippt, als ich mein Plakat holen wollte. Es tut mir so leid.";
        } },
        { w: "dv", m: 3, t: "…" },
        { w: "dv", m: 3, t: "Ich bin wütend. Richtig wütend. Drei Wochen, Sweetheart!" },
        { w: "dv", m: 0, t: "Ich brauche einen Moment. Bitte geh nicht weg. Aber sag auch gerade nichts." },
        { w: "*", t: "Dough Vinci läuft dreimal im Kreis um die Staffelei. Dann bleibt er stehen." },
        { wenn: function (m) { return m.spaet; }, dann: [
          { w: "dv", m: 0, t: "Weisst du, was mich am meisten ärgert? Nicht der Fleck. Dass Biscoff fast den Ärger abbekommen hätte." },
          { w: "sh", p: "entschuldigt", t: "Ja. Das war nicht fair. Ich sage es ihm auch noch einmal." },
          { wenn: function (m) { return m.bbmit; }, dann: [
            { w: "dv", m: 3, t: "Biscoff … ich habe dich beschuldigt. Das tut mir leid." },
            { w: "bb", m: 0, t: "Schon gut. Aber nächstes Mal fragst du zuerst, okay?" }
          ], sonst: [
            { w: "dv", m: 3, t: "Und ich muss mich bei Biscoff entschuldigen. Ich habe ihn ziemlich angeschrien." }
          ] }
        ], sonst: [
          { w: "dv", m: 0, t: "Du hättest einfach gehen können. Keiner hätte es gewusst." },
          { w: "sh", p: "denkt", t: "Ich hätte es gewusst." }
        ] },
        { w: "dv", m: 0, t: "Okay. Ich bin immer noch wütend. Aber wütend und Freunde geht gleichzeitig. Hilfst du mir, es zu retten?" },
        { setze: { gestanden: true } },
        { tun: function (m, g) { g.nichtich = m.spaet ? "spaet" : m.weg === "rat" ? "rat" : "sofort"; } },
        { wert: "ehrlichkeit", warum: function (m) { return m.spaet ? "Sweetheart hat zuerst geschwiegen. Dann hat er die Wahrheit doch noch gesagt, obwohl es später schwerer war." : "Sweetheart hatte grosse Angst und hat trotzdem die Wahrheit gesagt. Niemand hat ihn dazu gezwungen."; } },
        { wenn: function (m) { return m.mitCN; }, dann: [{ wert: "dankbarkeit", warum: "Choc Noir ist mitgekommen und hat einfach dagestanden. Manchmal braucht Mut einen Freund daneben." }] },
        { szene: "retten" }
      ],

      retten: [
        { musik: "froh" },
        { ort: RESTAURIERUNG, licht: "tag" }, { leute: [{ wer: "dv", x: 520, flip: true }] }, { sx: 260 },
        { w: "dv", m: 1, t: "In der Restaurierwerkstatt im Museum retten sie sonst die alten Meister. Heute retten wir mich." },
        { spiel: "retten" },
        { w: "*", t: "Fast alles ist wieder wie vorher. Nur in einer Ecke bleibt ein kleiner blau-grüner Wirbel." },
        { w: "dv", m: 2, t: "Weisst du was? Der bleibt. Ich nenne ihn: «Der Moment, in dem Sweetheart ehrlich war.»" },
        { w: "sh", p: "erroetet", t: "Das ist … ein sehr langer Name für einen Fleck." },
        { w: "dv", m: 1, t: "Grosse Kunst hat lange Namen." },
        { wert: "verantwortung", warum: "Sweetheart hat nicht nur gesagt, was passiert ist. Er hat geholfen, es wieder in Ordnung zu bringen." },
        { szene: "augen" }
      ],

      augen: [
        { musik: "ruhig" },
        { augen: {
          titel: "Was ging in den anderen vor?",
          seiten: [
            ["dv", 3, function (m) { return m.spaet ? "Ich war so sicher, dass es Biscoff war. Ich habe gar nicht nachgefragt. Das ärgert mich jetzt fast mehr als der Fleck." : "Zuerst wollte ich nur schreien. Dann habe ich gemerkt: Er hätte einfach gehen können. Ist er aber nicht."; }],
            ["bb", function (m) { return m.spaet ? 3 : 0; }, function (m) { return m.spaet ? "Ich wurde für etwas beschuldigt, das ich nicht gemacht habe. Das Schlimmste war: Fast hätte ich selbst geglaubt, dass ich es war." : "Ich habe meine Tasse im Atelier vergessen. Gut, dass Sweetheart gleich alles gesagt hat. Sonst hätte es bestimmt geheissen: Biscoff war's."; }],
            ["sh", "denkt", function (m) { return m.spaet ? "Mit der Lüge ist alles schwerer geworden, nicht leichter. Die Wahrheit zu sagen war schrecklich. Und danach war es leichter." : "Ich hatte Angst, dass er mich nicht mehr mag. Er war wütend. Und er mag mich trotzdem."; }]
          ],
          schluss: "Ehrlich sein macht nicht alles wieder gut. Aber es ist der Anfang davon."
        } },
        { szene: "schluss" }
      ],

      schluss: [
        { musik: "froh" },
        { tagebuch: {
          text: function (m, g) {
            if (g.nichtich === "nie" || m.weg === "nie") return "Heute ist mir im Atelier ein Farbtopf umgekippt. Keiner hat es gesehen, und Biscoff wurde beschuldigt. Ich habe nichts gesagt. Das Geheimnis liegt jetzt wie ein Stein in meinem Bauch. Vielleicht finde ich morgen den Mut.";
            if (m.spaet) return "Heute habe ich im Atelier aus Versehen Dough Vincis Bild kaputt gemacht. Zuerst habe ich geschwiegen, und Biscoff hat den Ärger bekommen. Dann habe ich es doch gesagt. Dough Vinci war wütend. Aber zusammen haben wir das Bild gerettet.";
            return "Heute hatte ich ziemlich Angst, die Wahrheit zu sagen. Ich dachte, Dough Vinci würde mich danach nicht mehr mögen. Er war tatsächlich wütend. Aber später haben wir gemeinsam versucht, das Bild zu retten.";
          },
          auswahl: [
            "Man kann Angst haben und trotzdem ehrlich sein.",
            "Freunde dürfen auch einmal wütend aufeinander sein.",
            "Ein Fehler muss nicht das Ende einer Freundschaft sein.",
            "Eine Entschuldigung ist manchmal erst der Anfang.",
            "Ein Geheimnis wird nicht leichter, wenn man es versteckt."
          ]
        } },
        { ende: 1 }
      ]
    }
  });
})();
