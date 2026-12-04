/* =====================================================================
   Sweethearts Abenteuer – Kapitel 19: «Auch ich bin wichtig»
   Self-respect · self-compassion · saying what one needs. Sweetheart wants
   to read his very first poem at the «Offene Bühne» in the theatre. But he
   says yes to everybody, until nothing is left of his own time and his own
   place on the stage. The format of this file is explained at the top of
   js/spiel-the-sweetheart-abenteuer.js.

   Remembered for other adventures (g = D.merk):
     g.ichwichtig = "weggeben" | "sagen" | "plan" | "platzen" | "zeit"
     g.ichwichtig_buehne = true (Sweetheart read his poem on the stage;
                           every path gets there in the end)
   Refers to: g.entschuldigung_grenze (Kapitel 18) and, by title only, a
   finished adventure «Darf ich Nein sagen?» (another chapter).
   Herzenskompass: selbstachtung, ehrlichkeit, mut, geduld, dankbarkeit.
   ===================================================================== */
(function () {
  "use strict";
  var AB = window.SH_ABENTEUER;
  if (!AB) return;

  var THEATER = "spiel/sh/ort-theater.webp", BUEHNE = "spiel/cc/ort-festbuehne.webp", BACKSTAGE = "spiel/cc/ort-backstage.webp", FLUSS = "spiel/sh/ort-steg-fluss.webp";
  function gespielt(titel) {
    var D = AB.daten ? AB.daten() : null;
    return !!D && AB.liste.some(function (a) { return a.titel === titel && D.gespielt[a.id]; });
  }
  var GEDICHT = [
    "Mein Herz sagt oft und gerne Ja.",
    "Wenn jemand ruft, dann ist es da.",
    "Doch heute hat es leis gefragt:",
    "Wer hört mir zu, wenn ich was sag?",
    "Ein grosses Herz darf auch mal sagen:",
    "Ich hab auch Wünsche, Träume, Fragen.",
    "Und wer auch mal an sich selbst denkt,",
    "hat trotzdem allen viel geschenkt."
  ];

  /* ---------- the challenge: the programme of the open stage ---------- */
  var NUMMERN = {
    gs: { name: "Hallo!", wer: "Gold Standard", n: 1, farbe: "#E3A94E" },
    dv: { name: "Live-Malen", wer: "Dough Vinci", n: 3, farbe: "#8FA24B" },
    cc: { name: "Tanz", wer: "Churro", n: 3, farbe: "#F2B632" },
    bb: { name: "Maschine", wer: "Biscoff", n: 2, farbe: "#D9903A" },
    cn: { name: "Trick", wer: "Choc Noir", n: 1, farbe: "#7A5646" },
    sh: { name: "Gedicht", wer: "Sweetheart", n: 2, farbe: "#F28A3C" }
  };
  var WUENSCHE = [
    { wer: "bb", t: "Ich brauche die Pause zum Aufbauen. Also gleich nach der Pause!", ok: function (r) { return r[1][0] === "bb"; } },
    { wer: "dv", t: "Ich male vor der Pause. Dann kann es trocknen.", ok: function (r) { return r[0].indexOf("dv") >= 0; } },
    { wer: "cc", t: "Nicht direkt nach Dough Vinci. Da ist der Boden voller Farbe!", ok: function (r) { return [0, 1].every(function (z) { var i = r[z].indexOf("cc"); return i <= 0 || r[z][i - 1] !== "dv"; }); } },
    { wer: "cn", t: "Nicht ganz am Schluss. Da sind alle schon müde.", ok: function (r) { return r[1][r[1].length - 1] !== "cn"; } },
    { wer: "sh", t: "Mein Gedicht hat auch einen Platz.", ok: function (r) { return r[0].indexOf("sh") >= 0 || r[1].indexOf("sh") >= 0; } }
  ];
  var ZX = 250, ZW = 66, ZY = [128, 222], TRAY_Y = 336, PLATZ = 6;
  function belegt(row) { return row.reduce(function (s, id) { return s + NUMMERN[id].n; }, 0); }
  function trayX(t) {
    var xs = [], x = 60;
    t.tray.forEach(function (id) { xs.push(x); x += NUMMERN[id].n * 56 + 14; });
    return xs;
  }
  function zeilen(api, txt, x, y, breite, size, farbe) {
    var c = api.ctx, worte = txt.split(" "), line = "", yy = y;
    c.font = "700 " + size + "px Andika, Verdana, sans-serif";
    worte.forEach(function (w) {
      var test = line ? line + " " + w : w;
      if (c.measureText(test).width > breite && line) { api.text(line, x, yy, size, farbe || api.INK, false, "left"); line = w; yy += size + 4; }
      else line = test;
    });
    if (line) api.text(line, x, yy, size, farbe || api.INK, false, "left");
  }
  function pruefe(api) {
    var t = api.team;
    if (t.tray.length || t.hand) return;
    if (WUENSCHE.every(function (w) { return w.ok(t.rows); })) {
      t.fertig = true;
      setTimeout(function () { api.fertig(true); }, 2200);
    } else api.hinweis("Alles verteilt. Aber noch nicht alle Wünsche passen. Schau, wo ein ✗ steht.");
  }
  var programm = {
    pfeile: "alle",
    start: function (api) {
      var t = api.team;
      t.rows = [["gs"], []]; t.tray = ["cc", "dv", "bb", "cn", "sh"]; t.hand = null; t.area = 2; t.sel = 0; t.fertig = false;
      api.hinweis("← → wählen, Leertaste: nehmen. ↑ ↓ zur Reihe, Leertaste: hinlegen. Eine Nummer in der Reihe: Leertaste nimmt sie wieder weg.");
    },
    taste: function (api, k) {
      var t = api.team;
      if (t.fertig) return;
      if (k === "up") { t.area = Math.max(0, t.area - 1); t.sel = 0; return; }
      if (k === "down") { t.area = Math.min(2, t.area + 1); t.sel = 0; return; }
      var len = t.area === 2 ? t.tray.length : t.rows[t.area].length;
      if (k === "left" && len) t.sel = (t.sel + len - 1) % len;
      if (k === "right" && len) t.sel = (t.sel + 1) % len;
      if (k !== "space") return;
      if (t.area === 2) {
        if (t.hand) { t.tray.push(t.hand); t.hand = null; return; }
        if (!t.tray.length) return;
        t.hand = t.tray.splice(Math.min(t.sel, t.tray.length - 1), 1)[0]; t.sel = 0; t.area = 0;
        return;
      }
      var row = t.rows[t.area];
      if (t.hand) {
        if (belegt(row) + NUMMERN[t.hand].n > PLATZ) { api.hinweis("Das passt hier nicht mehr hinein. Nimm eine andere Reihe oder mach Platz."); return; }
        row.push(t.hand); t.hand = null; t.area = 2; t.sel = 0; pruefe(api);
      } else if (row.length) {
        var i = Math.min(t.sel, row.length - 1);
        if (row[i] === "gs") { api.hinweis("Gold Standard begrüsst immer zuerst. Das ist sein Plan."); return; }
        t.tray.push(row.splice(i, 1)[0]); t.sel = 0;
      }
    },
    tippen: function (api, x, y) {
      var t = api.team;
      if (t.fertig) return;
      if (y >= TRAY_Y && y <= TRAY_Y + 60) {
        var xs = trayX(t);
        for (var i = 0; i < xs.length; i++) if (x >= xs[i] && x <= xs[i] + NUMMERN[t.tray[i]].n * 56) { if (t.hand) { t.tray.push(t.hand); t.hand = null; } t.area = 2; t.sel = i; programm.taste(api, "space"); return; }
        return;
      }
      for (var z = 0; z < 2; z++) {
        if (y >= ZY[z] && y <= ZY[z] + 64) {
          t.area = z;
          if (!t.hand) {
            var cx = ZX, row = t.rows[z];
            for (var j = 0; j < row.length; j++) { var w = NUMMERN[row[j]].n * ZW; if (x >= cx && x <= cx + w) { t.sel = j; programm.taste(api, "space"); return; } cx += w; }
          } else programm.taste(api, "space");
          return;
        }
      }
    },
    zeichne: function (api) {
      var c = api.ctx, t = api.team;
      api.raum(THEATER, "tag");
      c.fillStyle = "rgba(255,246,225,0.66)"; c.fillRect(0, 0, api.W, api.H);
      api.box(110, 12, 580, 58, 16, "#FFF6E1", 4);
      api.text("Das Programm der Offenen Bühne", 400, 32, 20, api.INK, true);
      api.text("Ein Kästchen sind fünf Minuten. Alle sollen Platz haben.", 400, 56, 14, api.INK);
      ["Vor der Pause", "Nach der Pause"].forEach(function (lab, z) {
        var y = ZY[z], an = t.area === z;
        api.text(lab, 160, y + 32, 15, api.INK);
        api.box(ZX - 6, y - 6, PLATZ * ZW + 12, 76, 12, an ? "#FFF1C2" : "#F3EBDD", an ? 4 : 2);
        for (var k = 0; k < PLATZ; k++) { c.strokeStyle = "rgba(58,29,18,0.2)"; c.lineWidth = 1; c.strokeRect(ZX + k * ZW, y, ZW, 64); }
        var x = ZX;
        t.rows[z].forEach(function (id, i) {
          var nr = NUMMERN[id], w = nr.n * ZW;
          api.box(x + 2, y + 2, w - 4, 60, 10, nr.farbe, an && i === t.sel && !t.hand ? 5 : 2);
          if (id !== "sh") api.kopf(id, 1, x + 26, y + 58, 50); else api.sh("herz", x + 26, y + 60, 50, false);
          if (w > ZW) api.text(nr.name, x + w / 2 + 22, y + 32, 14, id === "cn" ? "#FFF6E1" : api.INK);
          x += w;
        });
      });
      api.text("– Pause –", ZX + PLATZ * ZW / 2, ZY[0] + 79, 13, "#C5604F");
      api.box(30, TRAY_Y - 10, 740, 80, 14, t.area === 2 ? "#FFF1C2" : "#FFFDF6", t.area === 2 ? 4 : 2);
      var xs = trayX(t);
      if (!t.tray.length) api.text(t.hand ? "" : "Alle Nummern sind im Programm.", 400, TRAY_Y + 30, 15, api.INK);
      t.tray.forEach(function (id, i) {
        var nr = NUMMERN[id], w = nr.n * 56;
        api.box(xs[i], TRAY_Y, w, 60, 10, nr.farbe, t.area === 2 && i === t.sel ? 5 : 2);
        api.text(nr.name, xs[i] + w / 2, TRAY_Y + 22, w > 60 ? 13 : 10, id === "cn" ? "#FFF6E1" : api.INK);
        api.text(nr.n * 5 + " Min.", xs[i] + w / 2, TRAY_Y + 42, 11, id === "cn" ? "#FFF6E1" : api.INK);
      });
      if (t.hand) {
        var h = NUMMERN[t.hand];
        api.box(560, 78, 220, 40, 12, h.farbe, 4);
        api.text("In der Hand: " + h.name, 670, 98, 14, t.hand === "cn" ? "#FFF6E1" : api.INK);
      }
      WUENSCHE.forEach(function (wu, i) {
        var x = i < 3 ? 30 : 410, y = 430 + (i % 3) * 54, offenN = t.tray.length > 0 || !!t.hand;
        var drin = t.rows[0].indexOf(wu.wer) >= 0 || t.rows[1].indexOf(wu.wer) >= 0, ok = wu.ok(t.rows) && (drin || !offenN);
        api.box(x, y, 360, 48, 10, ok ? "#E2F1D2" : offenN ? "#FFFDF6" : "#FBD6CF", 2);
        if (wu.wer === "sh") api.sh("steht", x + 24, y + 46, 40, false); else api.kopf(wu.wer, ok ? 1 : 0, x + 24, y + 46, 42);
        zeilen(api, wu.t, x + 50, y + 16, 270, 12);
        api.text(ok ? "✓" : offenN ? "…" : "✗", x + 340, y + 24, 20, ok ? "#3D7A2A" : "#C5604F");
      });
      if (t.fertig) { api.box(250, 296, 300, 32, 12, "#8FB84E", 3); api.text("Alle haben Platz. Auch Sweetheart!", 400, 312, 15, "#FFF6E1"); }
    },
    auto: function (api) { var t = api.team; t.rows = [["gs", "dv", "sh"], ["bb", "cn", "cc"]]; t.tray = []; t.hand = null; t.fertig = true; setTimeout(function () { api.fertig(true); }, 300); }
  };

  /* ---------- the story ---------- */
  var LEUTE = [
    { wer: "gs", x: 250, b: 0 }, { wer: "dv", x: 380, b: 3 },
    { wer: "bb", x: 520, b: 0 }, { wer: "cc", x: 660, b: 1, flip: true }
  ];

  AB.add({
    id: "wichtig", nr: 19, titel: "Auch ich bin wichtig",
    thema: "Selbstachtung · Ehrlichkeit · Mut",
    frage: "Darf ich auch an mich denken, wenn alle etwas von mir wollen?",
    bild: THEATER, dauer: "etwa 13 Minuten",
    text: "Am Freitag ist im Theater die Offene Bühne. Sweetheart will zum ersten Mal sein eigenes Gedicht vorlesen. Doch alle seine Freunde brauchen ihn. Und Sweetheart sagt zu allen Ja.",
    start: "anfang",
    auto: { "0": [0, 0, 1], "1": [1, 1], "2": [2, 0], "3": [3, 2], "4": [4, 0] },
    spiele: { programm: programm },
    szenen: {
      anfang: [
        { musik: "froh" },
        { ort: THEATER, licht: "tag" }, { leute: LEUTE }, { sx: 120 },
        { w: "*", t: "Am Theater hängt ein Plakat: «OFFENE BÜHNE am Freitag. Jede und jeder darf etwas zeigen!»" },
        { w: "*", t: "Sweetheart hat sein Heft dabei. Darin steht sein allererstes Gedicht. Er hat es noch niemandem gezeigt." },
        { w: "sh", p: "herz", t: "Zehn Minuten nur für mich. Ich habe mich schon eingetragen. Mein Herz klopft jetzt schon." },
        { erkunden: {
          ziel: "Deine Freunde proben auch. Geh zu allen hin.",
          punkte: [
            { id: "cc", x: 660, name: "zu Charming Churro", t: [
              { w: "cc", m: 3, t: "Darling, Katastrophe! Mein Tanz ist zu kurz geworden. Darf ich zwei Minuten von deinem Platz haben? Nur zwei!" },
              { w: "sh", p: "spricht", t: "Ähm. Ja, klar." },
              { w: "cc", m: 1, t: "Du bist ein Schatz!" },
              { setze: { ja_cc: true } }
            ] },
            { id: "dv", x: 380, name: "zu Dough Vinci", t: [
              { w: "dv", m: 0, t: "Ich male am Freitag live. Riesig. Ich brauche jemanden, der am Donnerstag meine Leiter hält. Den ganzen Nachmittag. Du, natürlich!" },
              { w: "sh", p: "verwirrt", t: "Am Donnerstag wollte ich eigentlich mein Gedicht üben … Aber ja. Klar." },
              { setze: { ja_dv: true } }
            ] },
            { id: "bb", x: 520, name: "zu Biscoff", t: [
              { w: "bb", m: 2, t: "Meine Maschine muss noch einmal probelaufen. Donnerstagabend. Hilfst du mir? Sie spuckt manchmal Konfetti. Oder Suppe." },
              { w: "sh", p: "spricht", t: "Ja … ich komme." },
              { setze: { ja_bb: true } }
            ] },
            { id: "gs", x: 250, name: "zu Gold Standard", t: [
              { w: "gs", m: 1, t: "Sweetheart! Laut meinem Plan fehlt noch jemand an der Garderobe. Am Freitag, während der Show. Du wärst perfekt." },
              { w: "sh", p: "besorgt", t: "Während der Show? Da bin ich doch … Ja. Okay." },
              { setze: { ja_gs: true } }
            ] }
          ],
          fertig: function (m) { return m._v_cc && m._v_dv && m._v_bb && m._v_gs ? [{ szene: "liste" }] : null; }
        } }
      ],

      liste: [
        { musik: "spannend" },
        { ort: BACKSTAGE, licht: "tag" }, { leute: [] }, { sx: 400 }, { pose: "sitzt" },
        { w: "*", t: "Hinter der Bühne setzt sich Sweetheart auf eine Bank und schreibt in sein Heft." },
        { w: "*", t: "Donnerstag Nachmittag: Leiter halten. Donnerstagabend: Maschine. Freitag: Garderobe. Mein Platz: zwei Minuten an Churro." },
        { w: "*", t: "Und ganz unten, klein: «Gedicht üben.» Dafür ist keine Zeit mehr. Und für die Bühne auch nicht." },
        { w: "sh", p: "besorgt", t: "Wo bin eigentlich ich auf dieser Liste?" },
        { inneres: {
          frage: "Alle brauchen Sweetheart. Und Sweetheart?",
          gedanken: [
            { name: "Freude am Helfen", farbe: "#E08A4A", t: "Ich helfe gern. Es ist schön, wenn alle mich brauchen." },
            { name: "Angst", farbe: "#749CBE", t: "Wenn ich Nein sage, mögen sie mich vielleicht weniger." },
            { name: "Traurigkeit", farbe: "#8C6BB1", t: "Ich habe so lange an meinem Gedicht geschrieben. Und jetzt liest es niemand." },
            { name: "Müdigkeit", farbe: "#A68A64", t: "Ich bin ganz leer. Wie ein Becher, aus dem alle trinken." },
            { name: "Mein Wunsch", farbe: "#D97B8A", t: function (m, g) { return g.entschuldigung_grenze ? "Bei Grosis Stiften habe ich auch gesagt, was ich brauche. Und Dough Vinci ist trotzdem mein Freund geblieben." : gespielt("Darf ich Nein sagen?") ? "Ich habe schon einmal Nein gesagt. Die Welt ist nicht untergegangen." : "Ich möchte auch einmal auf der Bühne stehen. Nur einmal."; } }
          ],
          schluss: "Helfen ist schön. Aber ein Herz, das nur gibt, wird irgendwann leer. Sweethearts Wünsche zählen auch."
        } },
        { pose: null },
        { leute: [{ wer: "cc", x: 600, b: 1, flip: true }] }, { sx: 330 },
        { w: "cc", m: 1, t: "Da bist du ja! Weisst du was? Mit zwei Minuten wird mein Tanz gut. Aber mit deinem ganzen Platz wird er PERFEKT. Darf ich? Bitte, bitte?" },
        { frage: "Was antwortet Sweetheart?", wahl: [
          { t: "«Klar. Nimm meinen Platz.»", tun: [
            { setze: { weg: "weggeben" } }, { merke: { ichwichtig: "weggeben" } },
            { w: "sh", p: "erroetet", t: "Klar. Nimm ihn." },
            { w: "cc", m: 1, t: "Du bist der Beste, Darling!" },
            { szene: "hauptprobe" }
          ] },
          { t: "«Ich möchte auch auftreten. Mein Gedicht ist mir wichtig.»", tun: [
            { setze: { weg: "sagen" } }, { merke: { ichwichtig: "sagen" } },
            { w: "sh", p: "mutig", t: "Churro … ich möchte auch auftreten. Ich habe ein Gedicht geschrieben. Es ist mir wichtig." },
            { w: "cc", m: 2, t: "Du hast ein Gedicht? Und du willst es vorlesen? Warum hast du das nicht früher gesagt?" },
            { w: "sh", p: "erroetet", t: "Ich wollte, dass alle zufrieden sind." },
            { w: "cc", m: 0, t: "Darling. Ich bin nicht zufrieden, wenn du deswegen traurig bist. Komm, wir fragen die anderen." },
            { setze: { ehrlich: true } },
            { szene: "plan" }
          ] },
          { t: "«Können wir einen Plan machen, damit alle Platz haben? Ich auch?»", tun: [
            { setze: { weg: "plan" } }, { merke: { ichwichtig: "plan" } },
            { w: "sh", p: "spricht", t: "Können wir zusammen einen Plan machen? Damit alle Platz haben. Ich auch. Ich will nämlich ein Gedicht vorlesen." },
            { w: "cc", m: 2, t: "Ein Gedicht? Von dir? Oh, das will ich hören! Und einen Plan … dafür kennen wir ja jemanden." },
            { setze: { ehrlich: true } },
            { szene: "plan" }
          ] },
          { t: "«Nein! Immer wollt ihr alle etwas von mir!»", tun: [
            { setze: { weg: "platzen" } }, { merke: { ichwichtig: "platzen" } },
            { w: "sh", p: "mutig", t: "Nein! Immer wollt ihr alle etwas von mir! Leiter, Maschine, Garderobe, mein Platz! Und ich? Ich bin auch noch da!" },
            { w: "*", t: "Es wird ganz still. Churro lässt ihren Zimtstab fallen. Von hinten schauen Gold Standard und Biscoff herein." },
            { w: "cc", m: 2, t: "Sweetheart … so habe ich dich noch nie gehört." },
            { w: "*", t: "Sweetheart dreht sich um und läuft hinaus. Bis zum Fluss." },
            { szene: "fluss" }
          ] },
          { t: "«Darf ich es mir bis heute Nachmittag überlegen?»", tun: [
            { setze: { weg: "zeit" } }, { merke: { ichwichtig: "zeit" } },
            { w: "sh", p: "denkt", t: "Darf ich es mir bis heute Nachmittag überlegen?" },
            { w: "cc", m: 0, t: "Natürlich, Darling. Überlegen ist erlaubt." },
            { w: "*", t: "Sweetheart geht ein Stück spazieren. Bis zum Fluss." },
            { szene: "fluss" }
          ] }
        ] }
      ],

      hauptprobe: [
        { musik: "traurig" },
        { ort: BACKSTAGE, licht: "abend" }, { leute: [] }, { sx: 380 }, { pose: "sitzt" },
        { w: "*", t: "Donnerstagabend. Hauptprobe. Alle sind auf der Bühne. Sweetheart hat die Leiter gehalten und die Maschine geputzt. Jetzt sitzt er hinter dem Vorhang." },
        { w: "*", t: "Auf seinem Knie liegt das Heft. Er liest sein Gedicht ganz leise. Für niemanden." },
        { w: "*", t: "Da schaut Churro hinter den Vorhang." },
        { leute: [{ id: "ccm", bild: "spiel/sh/churro-erschoepft.webp", x: 610, h: 230 }] },
        { w: "cc", m: 2, t: "Hier bist du! Was liest du da?" },
        { frage: "Was macht Sweetheart?", wahl: [
          { t: "Ehrlich sagen: «Mein Gedicht. Ich wollte es eigentlich vorlesen.»", tun: [
            { pose: null },
            { w: "sh", p: "erroetet", t: "Mein Gedicht. Ich wollte es am Freitag vorlesen. Darum war mir mein Platz eigentlich wichtig." },
            { w: "cc", m: 3, t: "Und du hast ihn mir einfach gegeben? Oh, Sweetheart. Ich habe nur an meinen Tanz gedacht." }
          ] },
          { t: "Das Heft schnell zuklappen: «Nichts. Nur Kritzeleien.»", tun: [
            { pose: null },
            { w: "sh", p: "erroetet", t: "Nichts. Nur Kritzeleien." },
            { w: "cc", m: 0, t: "Darling, ich bin eine Künstlerin. Ich erkenne ein Gedicht, wenn ich eins sehe. Und ich erkenne, wenn jemand traurig ist." },
            { w: "sh", p: "besorgt", t: "… Ich wollte es vorlesen. Aber ich habe dir meinen Platz gegeben. Ich wollte nicht, dass du enttäuscht bist." },
            { w: "cc", m: 3, t: "Und dafür bist jetzt du enttäuscht? Das ist doch kein guter Tausch." }
          ] }
        ] },
        { w: "cc", m: 1, t: "Komm. Wir machen das Programm nochmal. Und diesmal fragen wir zuerst dich." },
        { setze: { ehrlich: true } },
        { szene: "plan" }
      ],

      fluss: [
        { musik: "ruhig" },
        { ort: FLUSS, licht: "tag" }, { leute: [{ id: "cnsitzt", bild: "spiel/sh/choc-noir-sitzt.webp", x: 590, h: 200 }] }, { sx: 330 }, { pose: null },
        { w: "*", t: "Am Fluss sitzt Choc Noir auf der Mauer und beobachtet die Enten. Natürlich." },
        { w: "cn", m: 0, t: function (m) { return m.weg === "platzen" ? "Ich habe dich bis hierher rufen gehört. Die Enten auch." : "Du siehst aus wie jemand, der über etwas nachdenkt. Ich erkenne das. Ich mache das beruflich."; } },
        { w: "sh", p: "besorgt", t: "Alle wollen etwas von mir. Und ich sage immer Ja. Aber eigentlich wollte ich mein Gedicht vorlesen." },
        { w: "cn", m: 2, t: "Hm. Weisst du, was ich bei jedem Fall zuerst mache? Ich schreibe auf, wer beteiligt ist. Auf deiner Liste fehlt jemand." },
        { w: "sh", p: "verwirrt", t: "Wer?" },
        { w: "cn", m: 1, t: "Du." },
        { w: "cn", m: 0, t: "Du darfst auch an dich denken. Das ist nicht egoistisch. Das ist … vollständig." },
        { wenn: function (m) { return m.weg === "platzen"; }, dann: [
          { w: "sh", p: "entschuldigt", t: "Ich habe Churro angeschrien. Das wollte ich nicht. Ich war einfach so voll." },
          { w: "cn", m: 0, t: "Dann sag ihr das. Und sag ihr auch, was du wirklich wolltest. Beides." }
        ] },
        { ort: THEATER }, { leute: LEUTE }, { sx: 400 },
        { w: "*", t: "Sweetheart geht zurück ins Theater. Alle sind noch da." },
        { wenn: function (m) { return m.weg === "platzen"; }, dann: [
          { w: "sh", p: "entschuldigt", t: "Es tut mir leid, dass ich geschrien habe. Das war zu laut. Aber was ich gemeint habe, stimmt trotzdem." },
          { w: "sh", p: "spricht", t: "Ich habe zu allen Ja gesagt. Und jetzt habe ich keine Zeit mehr für mein eigenes Gedicht. Ich möchte es am Freitag vorlesen." },
          { w: "gs", m: 2, t: "Oh. Laut meinem Plan … warst du gar nicht im Plan. Das ist ein schlechter Plan." }
        ], sonst: [
          { w: "sh", p: "mutig", t: "Ich habe überlegt. Ich habe zu allen Ja gesagt. Aber ich möchte auch etwas: Ich möchte am Freitag mein Gedicht vorlesen." },
          { w: "cc", m: 2, t: "Dein Gedicht! Natürlich, Darling. Warum hast du nichts gesagt?" },
          { w: "sh", p: "spricht", t: "Ich wollte, dass alle zufrieden sind. Aber ich gehöre auch zu «alle»." }
        ] },
        { setze: { ehrlich: true } },
        { szene: "plan" }
      ],

      plan: [
        { musik: "froh" },
        { ort: THEATER, licht: "tag" }, { leute: LEUTE }, { sx: 140 },
        { w: "gs", m: 1, t: "Ein neuer Plan! Mein Lieblingswort. Also: Wer hat Sweetheart um Hilfe gebeten? Das verteilen wir neu." },
        { w: "cn", m: 0, t: "Ich halte Dough Vincis Leiter. Ich bin sowieso gern weit oben. Da sieht man alles." },
        { w: "bb", m: 1, t: "Meine Maschine probt am Morgen. Dann hast du am Abend Zeit zum Üben. Und falls sie Suppe spuckt, bist du nicht nass." },
        { w: "gs", m: 1, t: "Und die Garderobe: Nummern! Jeder hängt seine Jacke selbst auf und bekommt eine Nummer. Ich LIEBE Nummern." },
        { w: "cc", m: 0, t: "Bleibt nur noch das Programm. Wer tritt wann auf? Alle haben Wünsche." },
        { spiel: "programm" },
        { w: "gs", m: 1, t: "Perfekt! Und das Beste: Es hat sogar Platz für alle. Wir hätten nur fragen müssen." },
        { w: "cc", m: 1, t: "Mein Tanz ist auch mit fünfzehn Minuten wunderschön. Das weiss ich jetzt." },
        { szene: "show" }
      ],

      show: [
        { musik: "fest" },
        { ort: BUEHNE, licht: "abend" }, { leute: [{ wer: "cc", x: 120, b: 2 }, { wer: "bb", x: 690, b: 1 }] }, { sx: 400 },
        { w: "*", t: "Freitagabend. Das Theater ist voll. Dough Vinci malt ein Bild, das zuerst wie ein Hund aussieht und am Ende wie die ganze Stadt." },
        { w: "*", t: "Nach der Pause spuckt Biscoffs Maschine Konfetti. Keine Suppe. Choc Noir zaubert eine Münze weg und findet sie nie wieder. Churro tanzt, und alle klatschen im Takt." },
        { w: "*", t: "Dann sagt Gold Standard: «Und jetzt: Sweetheart, mit seinem allerersten Gedicht!»" },
        { pose: "herz" },
        { w: "sh", p: "herz", t: function () { return GEDICHT[0] + " " + GEDICHT[1]; } },
        { w: "sh", p: "spricht", t: function () { return GEDICHT[2] + " " + GEDICHT[3]; } },
        { w: "*", t: "Und dann ist es weg. Die nächste Zeile. Einfach weg. Sweetheart starrt ins Publikum. Alle schauen ihn an." },
        { pose: "besorgt" },
        { frage: "Was sagt Sweetheart zu sich selbst?", wahl: [
          { t: "«Ich bin so peinlich. Ich höre auf.»", tun: [
            { w: "sh", p: "besorgt", t: "(Ich bin so peinlich. Ich höre einfach auf …)" },
            { w: "*", t: "Da flüstert Churro vom Rand: «Darling. Atmen. Fang bei der Zeile nochmal an. Das machen alle Profis.»" },
            { w: "sh", p: "denkt", t: "(Okay. Ich darf nervös sein. Das heisst nur, dass es mir wichtig ist.)" },
            { setze: { streng: true } }
          ] },
          { t: "«Atmen. Ich darf nervös sein.»", tun: [
            { w: "sh", p: "denkt", t: "(Atmen. Ich darf nervös sein. Das heisst nur, dass es mir wichtig ist.)" }
          ] },
          { t: "Zu Biscoff schauen, der in der ersten Reihe nickt.", tun: [
            { w: "*", t: "In der ersten Reihe hebt Biscoff seine Tasse und nickt. Ganz langsam. Als wollte er sagen: Du schaffst das." },
            { w: "sh", p: "denkt", t: "(Ich bin nicht allein hier oben.)" }
          ] }
        ] },
        { pose: "mutig" },
        { w: "sh", p: "mutig", t: function () { return GEDICHT[4] + " " + GEDICHT[5]; } },
        { w: "sh", p: "herz", t: function () { return GEDICHT[6] + " " + GEDICHT[7]; } },
        { pose: null },
        { w: "*", t: "Einen Moment ist es ganz still. Dann klatscht das ganze Theater. Biscoff verschüttet vor Freude seinen Kaffee." },
        { merke: { ichwichtig_buehne: true } },
        { wert: "selbstachtung", warum: function (m) { return m.weg === "weggeben" ? "Sweetheart hatte seinen Platz schon verschenkt. Dann hat er gemerkt: Seine Wünsche zählen auch. Und es hatte Platz für alle." : "Sweetheart hat gesagt, was er sich wünscht, obwohl alle etwas von ihm wollten. Und es hatte Platz für alle."; } },
        { wert: "mut", warum: "Er hat sein allererstes Gedicht vor dem ganzen Theater vorgelesen. Mit klopfendem Herzen und einer Pause in der Mitte." },
        { wenn: function (m) { return m.streng; }, dann: [
          { wert: "geduld", warum: "Als er stecken blieb, war er zuerst ganz streng mit sich. Dann hat er gelernt, auch mit sich selbst Geduld zu haben." }
        ] },
        { wenn: function (m) { return m.ehrlich; }, dann: [
          { wert: "ehrlichkeit", warum: function (m) { return m.weg === "platzen" ? "Er hat zu laut gesagt, was ihn stört, und sich für das Schreien entschuldigt. Aber den Wunsch dahinter hat er nicht zurückgenommen." : "Er hat seinen Freunden ehrlich gesagt, wie es ihm wirklich geht. Auch wenn er zuerst nur Ja gesagt hatte."; } }
        ] },
        { szene: "augen" }
      ],

      augen: [
        { musik: "ruhig" },
        { augen: {
          titel: "Eine Woche, viele Ja. Wie haben es die anderen erlebt?",
          seiten: [
            ["cc", 3, "Ich habe nur an meinen Tanz gedacht. Sweetheart sagt immer Ja. Ich habe gar nicht gemerkt, dass er auch etwas wollte."],
            ["gs", 2, "Ich habe einen Plan für alle gemacht. Aber Sweetheart war nicht drauf. Ich dachte, er hilft einfach gern. Das tut er ja auch."],
            ["dv", 0, "Ehrlich? Ich dachte, Leiter halten ist für ihn wie Ferien."],
            ["sh", "denkt", "Ich wollte, dass mich alle mögen. Darum habe ich zu allem Ja gesagt. Aber wenn ich nie sage, was ich will, kann es auch niemand wissen."]
          ],
          schluss: "Niemand hat es böse gemeint. Aber nur Sweetheart konnte sagen, was er braucht. Gut zu anderen sein und gut zu sich sein, das passt zusammen."
        } },
        { szene: "schluss" }
      ],

      schluss: [
        { musik: "nacht" },
        { ort: THEATER, licht: "nacht" }, { leute: LEUTE }, { sx: 140 },
        { w: "cc", m: 1, t: "Sweetheart, darf ich dein Gedicht abschreiben? Ich will es in meine Garderobe hängen." },
        { w: "sh", p: "herz", t: "Ja. Und weisst du was? Dieses Ja meine ich ganz von Herzen." },
        { w: "dv", m: 1, t: "Nächstes Jahr male ich zu deinem Gedicht. Live. Wenn du willst. Du darfst auch Nein sagen. Das kannst du jetzt ja." },
        { wert: "dankbarkeit", warum: "Als er gesagt hat, was er braucht, haben seine Freunde sofort Platz gemacht. Choc Noir, Biscoff, Gold Standard und Churro haben ihm geholfen." },
        { tagebuch: {
          text: function (m) {
            var a = "Diese Woche habe ich zu allen Ja gesagt. Leiter, Maschine, Garderobe, mein Platz auf der Bühne. Für mich war nichts mehr übrig. ";
            var b = { weggeben: "Ich habe Churro sogar meinen ganzen Platz gegeben. Bei der Hauptprobe hat sie mich mit meinem Heft gefunden.",
              sagen: "Dann habe ich Churro gesagt, dass ich auch auftreten will. Es war ganz leicht. Warum habe ich so lange gewartet?",
              plan: "Dann habe ich vorgeschlagen, zusammen einen Plan zu machen. Mit mir drin.",
              platzen: "Dann bin ich geplatzt und habe geschrien. Am Fluss hat Choc Noir gesagt: Auf meiner Liste fehlt jemand. Ich.",
              zeit: "Ich habe mir Zeit zum Überlegen genommen. Am Fluss hat Choc Noir gesagt: Auf meiner Liste fehlt jemand. Ich." }[m.weg] || "";
            return a + b + " Am Freitag habe ich mein Gedicht vorgelesen. Ich bin stecken geblieben. Und dann habe ich weitergemacht.";
          },
          auswahl: [
            "Meine Wünsche zählen auch.",
            "Ein Ja ist nur etwas wert, wenn ich auch Nein sagen kann.",
            "Freunde können nur helfen, wenn ich sage, was ich brauche.",
            "Ich darf nervös sein und es trotzdem tun.",
            "Gut zu mir sein ist nicht egoistisch."
          ]
        } },
        { ende: 1 }
      ]
    }
  });
})();
