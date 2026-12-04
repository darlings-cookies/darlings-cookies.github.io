/* =====================================================================
   Sweethearts Abenteuer – Kapitel 2: «Einer bleibt draussen»
   Belonging · peer pressure · fairness · courage. A town competition:
   nobody wants Biscoff Break in their team. The format of this file is
   explained at the top of js/spiel-the-sweetheart-abenteuer.js.

   Remembered for other adventures (g = D.merk):
     g.draussen = "mitmachen" | "wechseln" | "fragen" | "neu" | "still"
     g.draussen_repariert = true when Sweetheart made up for it afterwards
   ===================================================================== */
(function () {
  "use strict";
  var AB = window.SH_ABENTEUER;
  if (!AB) return;

  var PLATZ = "spiel/gs/ort-festplatz.webp", WERKSTATT = "spiel/cn/ort-werkstatt.webp";
  function mitBB(m) { return m.weg === "wechseln" || m.weg === "fragen" || m.weg === "neu"; }
  function team(m) {
    return { mitmachen: ["gs", "cc"], still: ["gs", "cc"], wechseln: ["bb"], fragen: ["gs", "cc", "bb"], neu: ["bb", "cn"] }[m.weg] || ["gs", "cc"];
  }

  /* ---------- the challenge: the marble run ---------- */
  var N = 0, O = 1, S = 2, Wd = 3;
  var BASIS = { gerade: [O, Wd], kurve: [Wd, S], stein: [] };
  /* [col, row, kind, start rotation, solution rotation or -1 for decoys] */
  var FELDER = [
    [0, 0, "gerade", 1, 0], [1, 0, "kurve", 2, 0], [2, 0, "gerade", 0, -1], [3, 0, "gerade", 0, -1], [4, 0, "kurve", 1, -1],
    [0, 1, "kurve", 0, 3], [1, 1, "kurve", 3, 1], [2, 1, "kurve", 2, -1], [3, 1, "gerade", 1, -1], [4, 1, "stein", 0, -1],
    [0, 2, "kurve", 0, 2], [1, 2, "gerade", 1, 0], [2, 2, "gerade", 1, 0], [3, 2, "gerade", 0, 0], [4, 2, "gerade", 1, 0]
  ];
  var TIPPS = {
    gs: ["Gold Standard", "Wir gehen systematisch vor: vom Becher aus rückwärts! Die untere Reihe muss ganz gerade sein.", [[1, 2], [2, 2], [3, 2], [4, 2]]],
    cc: ["Charming Churro", "Eins, zwei, drei, dreh! Schau mal, wie die Kugel oben links hineinrollt: Das erste Stück muss liegen, nicht stehen.", [[0, 0]]],
    cn: ["Choc Noir", "Spur gesichert: Rechts in der Mitte liegt ein Stein. Oben herum kommt die Kugel nie zum Becher.", [[4, 1]]],
    bb: ["Biscoff Break", "Was, wenn die Kugel zuerst ZURÜCK nach links rollt? Das Stück unter der ersten Kurve muss verkehrt herum zeigen. Komisch, aber genial!", [[1, 1], [0, 1]]]
  };
  function richtungen(f) { return BASIS[f.art].map(function (d) { return (d + f.r) % 4; }); }
  function weg(felder) {                              // where the marble rolls: the cells it passes, and whether it reaches the cup
    function feld(c, r) { return felder.filter(function (f) { return f.c === c && f.z === r; })[0]; }
    var c = 0, r = 0, von = Wd, spur = [], guard = 0;
    while (guard++ < 30) {
      var f = feld(c, r);
      if (!f) return { spur: spur, ok: false };
      var d = richtungen(f);
      if (d.indexOf(von) === -1) return { spur: spur, ok: false };
      var raus = d[0] === von ? d[1] : d[0];
      spur.push([c, r, von, raus]);
      if (c === 4 && r === 2 && raus === O) return { spur: spur, ok: true };
      if (raus === N) r--; else if (raus === S) r++; else if (raus === O) c++; else c--;
      von = (raus + 2) % 4;
    }
    return { spur: spur, ok: false };
  }
  var BX = 190, BY = 150, Z = 100;
  function mitte(c, r) { return [BX + c * Z + Z / 2, BY + r * Z + Z / 2]; }
  function rand(c, r, d) { var m = mitte(c, r); return [m[0] + [0, 1, 0, -1][d] * Z / 2, m[1] + [-1, 0, 1, 0][d] * Z / 2]; }

  var murmel = {
    pfeile: "alle",
    start: function (api) {
      var t = api.team;
      t.felder = FELDER.map(function (f) { return { c: f[0], z: f[1], art: f[2], r: f[3], los: f[4] }; });
      t.sel = [0, 0]; t.tipps = 0; t.zuege = 0; t.tippIndex = 0; t.leuchten = []; t.sprech = null; t.rollt = 0; t.fertig = false;
      t.leute = team(api.m);
      api.hinweis("Pfeile: ein Stück wählen. Leertaste: drehen. ↑ oben: ein Tipp vom Team.");
    },
    taste: function (api, k) {
      var t = api.team;
      if (t.rollt) return;
      if (k === "space") {
        var f = t.felder.filter(function (q) { return q.c === t.sel[0] && q.z === t.sel[1]; })[0];
        if (f && f.art !== "stein") { f.r = (f.r + 1) % 4; t.zuege++; }
        if (weg(t.felder).ok) { t.rollt = performance.now(); }
        return;
      }
      if (k === "up" && t.sel[1] === 0) { tipp(api); return; }
      var dc = k === "left" ? -1 : k === "right" ? 1 : 0, dz = k === "up" ? -1 : k === "down" ? 1 : 0;
      t.sel = [Math.max(0, Math.min(4, t.sel[0] + dc)), Math.max(0, Math.min(2, t.sel[1] + dz))];
    },
    tippen: function (api, x, y) {
      var t = api.team;
      if (t.rollt) return;
      if (y < 110 && x > 560) { tipp(api); return; }
      var c = Math.floor((x - BX) / Z), r = Math.floor((y - BY) / Z);
      if (c < 0 || c > 4 || r < 0 || r > 2) return;
      t.sel = [c, r]; murmel.taste(api, "space");
    },
    zeichne: function (api, now) {
      var c = api.ctx, t = api.team, i;
      api.raum(WERKSTATT, "tag");
      c.fillStyle = "rgba(58,29,18,0.45)"; c.fillRect(0, 0, api.W, api.H);
      api.box(120, 64, 560, 70, 16, "#FFF6E1", 4);
      api.text("Das Stadt-Turnier: Die Murmelbahn", 400, 88, 22, api.INK, true);
      api.text("Die Kugel muss oben links hinein und unten rechts in den Becher.", 400, 116, 15, api.INK);
      api.box(BX - 14, BY - 14, 5 * Z + 28, 3 * Z + 28, 18, "#B9824E", 5);
      t.felder.forEach(function (f) {
        var x = BX + f.c * Z, y = BY + f.z * Z, an = t.leuchten.some(function (p) { return p[0] === f.c && p[1] === f.z; });
        api.box(x + 4, y + 4, Z - 8, Z - 8, 10, f.art === "stein" ? "#9C948A" : an ? "#FFE9A8" : "#E7C48F", 3);
        if (f.art === "stein") {
          c.fillStyle = "#6E665D"; c.beginPath(); c.ellipse(x + Z / 2, y + Z / 2 + 6, 30, 22, 0, 0, Math.PI * 2); c.fill();
          c.strokeStyle = api.INK; c.lineWidth = 3; c.stroke(); return;
        }
        var d = richtungen(f), a = rand(f.c, f.z, d[0]), b = rand(f.c, f.z, d[1]), m = mitte(f.c, f.z);
        c.lineCap = "round";
        [["#5E3A22", 26], ["#C99257", 16]].forEach(function (s) {
          c.strokeStyle = s[0]; c.lineWidth = s[1]; c.beginPath(); c.moveTo(a[0], a[1]);
          if (f.art === "kurve") c.quadraticCurveTo(m[0], m[1], b[0], b[1]); else c.lineTo(b[0], b[1]);
          c.stroke();
        });
      });
      var s = t.sel; c.strokeStyle = "#F2B632"; c.lineWidth = 6; api.rr(c, BX + s[0] * Z + 2, BY + s[1] * Z + 2, Z - 4, Z - 4, 12); c.stroke();
      // the way in and the cup
      c.fillStyle = "#5AA0C8"; c.strokeStyle = api.INK; c.lineWidth = 3;
      c.beginPath(); c.arc(BX - 34, BY + Z / 2, 13, 0, Math.PI * 2); c.fill(); c.stroke();
      api.box(BX + 5 * Z + 18, BY + 2 * Z + 26, 50, 54, 8, "#F2B632", 3); api.text("Becher", BX + 5 * Z + 43, BY + 2 * Z + 96, 13, "#FFF6E1");
      // the team and their tips
      api.box(568, 12, 214, 40, 14, "#F2B632", 3); api.text("↑ Tipp vom Team", 675, 32, 16, api.INK);
      t.leute.forEach(function (w, n) { api.kopf(w, t.sprech && t.sprech[0] === w ? 1 : 0, 80, 250 + n * 110, 86); });
      if (t.sprech) {
        api.box(110, 478, 580, 104, 16, "#FFF6E1", 3);
        api.text(TIPPS[t.sprech[0]][0], 130, 498, 15, "#C5604F", false, "left");
        zeilen(api, TIPPS[t.sprech[0]][1], 130, 524, 540, 16);
      }
      if (t.rollt) {                                 // the marble rolls along the run
        var spur = weg(t.felder).spur, p = Math.min(1, (now - t.rollt) / 2600), n = p * spur.length, k = Math.min(spur.length - 1, Math.floor(n)), q = n - k;
        var st = spur[k], a0 = rand(st[0], st[1], st[2]), b0 = rand(st[0], st[1], st[3]), mm = mitte(st[0], st[1]);
        var bx = (1 - q) * (1 - q) * a0[0] + 2 * q * (1 - q) * mm[0] + q * q * b0[0], by = (1 - q) * (1 - q) * a0[1] + 2 * q * (1 - q) * mm[1] + q * q * b0[1];
        c.fillStyle = "#5AA0C8"; c.beginPath(); c.arc(bx, by, 13, 0, Math.PI * 2); c.fill(); c.strokeStyle = api.INK; c.lineWidth = 3; c.stroke();
        if (p >= 1 && !t.fertig) {
          t.fertig = true;
          api.hinweis("Pling! Die Kugel ist im Becher!");
          setTimeout(function () { api.fertig({ tipps: t.tipps, zuege: t.zuege }); }, 900);
        }
      }
    },
    auto: function (api) {
      var t = api.team;
      t.felder.forEach(function (f) { if (f.los >= 0) f.r = f.los; });
      t.rollt = performance.now();
    }
  };
  function tipp(api) {
    var t = api.team, w = t.leute[t.tippIndex % t.leute.length];
    t.tippIndex++; t.tipps++;
    t.sprech = [w]; t.leuchten = TIPPS[w][2];
  }
  function zeilen(api, txt, x, y, breite, size) {
    var c = api.ctx, worte = txt.split(" "), line = "", yy = y;
    c.font = "700 " + size + "px Andika, Verdana, sans-serif";
    worte.forEach(function (w) {
      var test = line ? line + " " + w : w;
      if (c.measureText(test).width > breite && line) { api.text(line, x, yy, size, api.INK, false, "left"); line = w; yy += size + 6; }
      else line = test;
    });
    if (line) api.text(line, x, yy, size, api.INK, false, "left");
  }

  /* ---------- the story ---------- */
  var LEUTE_PLATZ = [
    { wer: "dv", x: 300, b: 0 }, { wer: "cn", x: 380, b: 0, flip: true },
    { wer: "gs", x: 500, b: 0, flip: true }, { wer: "cc", x: 610, b: 0, flip: true },
    { wer: "bb", x: 735, b: 0, flip: true }
  ];

  AB.add({
    id: "draussen", nr: 2, titel: "Einer bleibt draussen",
    thema: "Zugehörigkeit · Fairness · Mut",
    frage: "Darf man jemanden auslassen, um zu gewinnen?",
    bild: PLATZ, dauer: "etwa 12 Minuten",
    text: "Auf dem Festplatz gibt es ein Stadt-Turnier: Rätsel, Bauen, Tempo. Gold Standard will das stärkste Team. Alle werden gewählt. Nur einer nicht.",
    start: "anfang",
    auto: { "0": [2, 0, 0, 0], "1": [0, 0, 0, 0, 0], "2": [4, 1, 0, 0], "3": [3, 0, 0], "4": [1, 0, 0] },
    spiele: { murmel: murmel },
    szenen: {
      anfang: [
        { musik: "froh" },
        { ort: PLATZ, licht: "tag" }, { leute: LEUTE_PLATZ }, { sx: 150 },
        { w: "*", t: "Samstagmorgen auf dem Festplatz. An der Laterne hängt ein grosses Plakat: «STADT-TURNIER! Teams aus drei oder vier. Der Sieger bekommt den Goldenen Kochlöffel.»" },
        { w: "gs", m: 1, t: "Sweetheart! Perfekt. Ich mache die Teams. Ich habe schon eine Liste. Natürlich." },
        { w: "gs", m: 1, t: "Mein Team: ich, du und Charming Churro. Planen, Herz und Rhythmus. Unschlagbar!" },
        { w: "cc", m: 1, t: "Ooh, ein Team mit Glanz! Ich bin dabei, Darling." },
        { w: "dv", m: 1, t: "Dann nehme ich Choc Noir. Ein Genie und ein Detektiv. Das ist Kunst." },
        { w: "cn", m: 0, t: "Ich bin kein Kunstwerk. Aber ich bin dabei." },
        { w: "*", t: "Biscoff Break steht am Rand. Er hält seine Tasse mit beiden Händen fest." },
        { w: "bb", m: 2, t: "Und … ich? Bei wem bin ich?" },
        { w: "dv", m: 0, t: "Ähm. Wir sind eigentlich komplett. Zu zweit sind wir schneller." },
        { w: "gs", m: 0, t: "Und bei uns … Biscoff, nichts gegen dich. Aber letztes Mal ist der Kuchen explodiert." },
        { w: "bb", m: 3, t: "Das war nur ein kleines bisschen explodiert." },
        { w: "gs", m: 0, t: "Sweetheart, unter uns: Wir wollen doch gewinnen. Mit Biscoff im Team wird das schwierig." },
        { w: "sh", p: "besorgt", t: "Hmm. Ich möchte mich zuerst ein bisschen umschauen." },
        { setze: { gesehen: true } },
        { erkunden: {
          ziel: "Schau dich auf dem Festplatz um. Sprich mit Biscoff und lies das Plakat.",
          punkte: [
            { id: "plakat", x: 170, name: "das Plakat lesen", t: [
              { w: "*", t: "«Aufgabe 1: Rätsel. Aufgabe 2: Die Murmelbahn – baut eine Bahn, die verkehrt herum denkt! Aufgabe 3: Tempo.»" },
              { w: "sh", p: "denkt", t: "Eine Bahn, die verkehrt herum denkt? Wer denkt denn verkehrt herum?" },
              { setze: { plakat: true } }
            ] },
            { id: "dv", x: 340, name: "mit Dough Vinci und Choc Noir reden", t: [
              { w: "dv", m: 1, t: "Wir gewinnen sowieso. Ich male die Murmelbahn einfach schöner als alle anderen." },
              { w: "cn", m: 0, t: "Warum hat die Murmel nie Angst? Weil sie immer die Kurve kriegt." },
              { w: "cn", m: 0, t: "… Das war ein Witz. Du darfst lachen." },
              { w: "sh", p: "verwirrt", t: "Ha. Ha?" }
            ] },
            { id: "cc", x: 610, name: "mit Charming Churro reden", t: [
              { w: "cc", m: 0, t: "Ich freue mich so aufs Turnier! Aber weisst du … Biscoff tut mir ein bisschen leid." },
              { w: "cc", m: 3, t: "Ich will auch nicht, dass Gold Standard sauer wird. Er hat sich so viel Mühe mit der Liste gegeben." },
              { setze: { cc_zweifel: true } }
            ] },
            { id: "gs", x: 500, name: "mit Gold Standard reden", t: [
              { w: "gs", m: 1, t: "Ich habe für jeden von uns eine Aufgabe geplant. Du kümmerst dich um die gute Stimmung. Wichtigster Job!" },
              { w: "gs", m: 0, t: "Biscoff ist lieb. Aber lieb gewinnt keine Turniere." }
            ] },
            { id: "bb", x: 735, name: "zu Biscoff gehen", t: [
              { w: "bb", m: 3, t: "Ist schon gut, Sweetheart. Ich bin es gewohnt. Ich schaue einfach zu." },
              { w: "sh", p: "hoert-zu", t: "Was ist das für ein Heft in deiner Tasche?" },
              { w: "bb", m: 2, t: "Ach, das? Nur Kritzeleien. Eine Murmelbahn, die zuerst zurückrollt, bevor sie ankommt. Blöde Idee wahrscheinlich." },
              { w: "bb", m: 0, t: "Mich hat ja keiner gefragt." },
              { setze: { bb_heft: true } }
            ] }
          ],
          fertig: function (m) { return m._v_bb && m._v_plakat ? [{ szene: "entscheiden" }] : null; }
        } }
      ],

      entscheiden: [
        { musik: "spannend" },
        { ort: PLATZ, licht: "tag" }, { leute: LEUTE_PLATZ }, { sx: 420 },
        { w: "gs", m: 0, t: "Also, Sweetheart? Das Turnier beginnt gleich. Bist du bei uns?" },
        { inneres: {
          frage: "Gold Standard wartet auf eine Antwort.",
          gedanken: [
            { name: "Dazugehören", farbe: "#E08A4A", t: "Ich bin froh, dass Gold Standard mich gewählt hat. Das fühlt sich schön an." },
            { name: "Gewinnen wollen", farbe: "#DBA946", t: "Ich will diesen Goldenen Kochlöffel so sehr!" },
            { name: "Mitgefühl", farbe: "#D97B8A", t: "Biscoff steht ganz allein da und tut so, als wäre es ihm egal." },
            { name: "Angst", farbe: "#749CBE", t: "Wenn ich etwas sage, sind die anderen vielleicht sauer auf mich." },
            { name: "Gerechtigkeit", farbe: "#86A47C", t: function (m) { return m.bb_heft ? "Biscoff hat sogar eine Idee für die Murmelbahn. Aber das ist gar nicht der Punkt: Er hätte auch ohne Idee eine Chance verdient." : "Niemand hat Biscoff überhaupt gefragt, was er kann."; } }
          ],
          schluss: "All das darf gleichzeitig da sein. Sweetheart muss nicht aufhören, gewinnen zu wollen. Er darf trotzdem entscheiden, was er tut."
        } },
        { w: "gs", m: 0, t: "«Wir wollen doch gewinnen. Mit Biscoff im Team wird das schwierig.»" },
        { frage: "Was antwortet Sweetheart?", wahl: [
          { t: "«Du hast recht. Wir wollen schliesslich gewinnen.»", tun: [
            { setze: { weg: "mitmachen" } }, { merke: { draussen: "mitmachen" } },
            { w: "gs", m: 1, t: "Wusste ich es doch! Auf geht's, Team Gold!" },
            { w: "*", t: "Biscoff schaut in seine Tasse. Sweetheart schaut schnell weg." },
            { szene: "turnier" }
          ] },
          { t: "«Dann spiele ich eben mit Biscoff.»", tun: [
            { setze: { weg: "wechseln" } }, { merke: { draussen: "wechseln" } },
            { w: "gs", m: 2, t: "Was? Du verlässt das beste Team der Stadt?" },
            { w: "sh", p: "mutig", t: "Lieber mit einem Freund verlieren als ohne ihn gewinnen." },
            { w: "bb", m: 1, t: "Echt jetzt? Wir zwei? Team … Team Kaffeefleck!" },
            { w: "gs", m: 0, t: "Hmpf. Na gut. Dann sehen wir uns im Finale." },
            { szene: "turnier" }
          ] },
          { t: "«Habt ihr ihn überhaupt gefragt, was er kann?»", tun: [
            { setze: { weg: "fragen" } }, { merke: { draussen: "fragen" } },
            { w: "gs", m: 2, t: "Gefragt? … Nein. Ich dachte, ich weiss es schon." },
            { w: "sh", p: "spricht", t: "Biscoff, erzähl doch mal von deinem Heft." },
            { w: "bb", m: 2, t: "Ich … also … ich habe eine Murmelbahn gezeichnet, die zuerst zurückrollt. Das steht doch auf dem Plakat: verkehrt herum denken." },
            { w: "gs", m: 2, t: "Hm. Das ist … tatsächlich nicht dumm." },
            { w: "sh", p: "spricht", t: "Und auch wenn er keine Idee hätte: Er gehört zu uns. Er sollte mitmachen dürfen." },
            { w: "gs", m: 0, t: "… Du hast recht. Dann sind wir eben vier. Willkommen im Team, Biscoff." },
            { w: "bb", m: 1, t: "Ich verspreche, dass ich nichts explodieren lasse. Fast nichts." },
            { szene: "turnier" }
          ] },
          { t: "«Können wir die Teams anders zusammenstellen? Zum Beispiel auslosen?»", tun: [
            { setze: { weg: "neu" } }, { merke: { draussen: "neu" } },
            { w: "dv", m: 2, t: "Auslosen? Und wenn ich dann mit … also … ja, warum eigentlich nicht." },
            { w: "gs", m: 0, t: "Aber meine Liste!" },
            { w: "cc", m: 1, t: "Darling, eine Liste ist kein Gesetz. Ich finde Auslosen fair." },
            { w: "*", t: "Sie ziehen Zettel aus Biscoffs Kaffeetasse. (Sie ist leer. Fast.)" },
            { w: "*", t: "Team 1: Sweetheart, Biscoff und Choc Noir. Team 2: Gold Standard, Charming Churro und Dough Vinci." },
            { w: "cn", m: 0, t: "Interessant. Ein Herz, ein Erfinder und ein Detektiv. Das hat noch keiner untersucht." },
            { szene: "turnier" }
          ] },
          { t: "Ich sage lieber nichts.", tun: [
            { setze: { weg: "still" } }, { merke: { draussen: "still" } },
            { pose: "besorgt" },
            { w: "*", t: "Sweetheart nickt nur. Die Worte bleiben irgendwo zwischen Herz und Mund stecken." },
            { w: "gs", m: 1, t: "Super! Auf geht's!" },
            { w: "*", t: "Biscoff setzt sich auf eine Kiste am Rand. Er winkt. Ein bisschen zu fröhlich." },
            { pose: null },
            { szene: "turnier" }
          ] }
        ] }
      ],

      turnier: [
        { musik: "froh" },
        { ort: WERKSTATT, licht: "tag" },
        { leute: [] }, { sx: 140 },
        { wenn: function (m) { return m.weg === "wechseln"; }, dann: [{ leute: [{ wer: "bb", x: 300, b: 1 }] }] },
        { wenn: function (m) { return m.weg === "neu"; }, dann: [{ leute: [{ wer: "bb", x: 300, b: 1 }, { wer: "cn", x: 430, flip: true }] }] },
        { wenn: function (m) { return m.weg === "fragen"; }, dann: [{ leute: [{ wer: "gs", x: 300 }, { wer: "cc", x: 420 }, { wer: "bb", x: 540, b: 1, flip: true }] }] },
        { wenn: function (m) { return !mitBB(m); }, dann: [{ leute: [{ wer: "gs", x: 300 }, { wer: "cc", x: 420 }, { id: "bbzu", bild: "spiel/bb/biscoff-traurig-kiste.webp", x: 720, h: 165 }] }] },
        { w: "*", t: "In der Werkstatt stehen die Teams vor ihren Tischen. Das Rätsel ist schon gelöst (Choc Noir war schneller als alle)." },
        { w: "*", t: "Jetzt kommt Aufgabe 2: die Murmelbahn. Die Teile liegen durcheinander." },
        { wenn: function (m) { return !mitBB(m); }, dann: [
          { w: "*", t: "Biscoff sitzt hinten auf einer Kiste und schaut zu." }
        ] },
        { spiel: "murmel" },
        { szene: "ergebnis" }
      ],

      ergebnis: [
        { musik: "ruhig" },
        { ort: PLATZ, licht: "abend" },
        { leute: [{ wer: "gs", x: 360 }, { wer: "cc", x: 470, flip: true }, { wer: "dv", x: 580, flip: true }, { wer: "cn", x: 680, flip: true }] },
        { wenn: function (m) { return mitBB(m); }, dann: [{ stelle: { wer: "bb", x: 250, b: 1 } }], sonst: [{ stelle: { id: "bbzu", bild: "spiel/bb/biscoff-traurig-kiste.webp", x: 735, h: 165 } }] },
        { sx: 150 },
        { w: "*", t: "Am Abend verteilt die Bürgermeisterin den Goldenen Kochlöffel." },
        { wenn: function (m) { return mitBB(m); }, dann: [
          { w: "*", t: function (m) { return m.weg === "fragen" ? "Team Gold gewinnt! Die verkehrte Murmelbahn hat alle verblüfft." : "Das Team von Sweetheart und Biscoff gewinnt die Murmelbahn! Die verkehrte Bahn hat alle verblüfft."; } },
          { w: "bb", m: 1, t: "Die Kugel ist ZURÜCKGEROLLT. Und dann angekommen! Habt ihr das gesehen?" },
          { w: "gs", m: 0, t: function (m) { return m.weg === "fragen" ? "Weisst du was, Sweetheart? Ich hätte mich auch ohne Kochlöffel gefreut. Es war einfach schön zu viert." : "Gratuliere. Ehrlich. Ich habe Biscoff unterschätzt. Und ich glaube, nicht nur bei der Murmelbahn."; } },
          { w: "sh", p: "spricht", t: "Er hätte auch mitmachen dürfen, wenn die Kugel nicht angekommen wäre." },
          { w: "bb", m: 0, t: "Das ist eigentlich das Schönste, was heute jemand gesagt hat." },
          { wert: "fairness", warum: "Sweetheart hat erlebt, dass jeder eine echte Chance verdient. Nicht weil er nützlich ist, sondern weil er dazugehört." },
          { wenn: function (m) { return m.weg === "fragen"; }, dann: [{ wert: "zivilcourage", warum: "Er hat vor allen nachgefragt, obwohl er Angst hatte, dass Gold Standard sauer wird." }] },
          { wenn: function (m) { return m.weg === "wechseln"; }, dann: [{ wert: "mut", warum: "Er hat das beste Team verlassen, um bei einem Freund zu sein, der allein war." }] },
          { wenn: function (m) { return m.weg === "neu"; }, dann: [{ wert: "verstaendnis", warum: "Er hat einen Weg gesucht, der für alle passt, statt einen Schuldigen." }] },
          { szene: "augen" }
        ], sonst: [
          { w: "*", t: "Team Gold wird Zweiter. Die Murmelbahn von Dough Vinci und Choc Noir war schneller." },
          { w: "gs", m: 3, t: "Zweiter. Mit dem stärksten Team. Wie kann das sein?" },
          { w: "*", t: "Hinter der Bühne sitzt Biscoff auf seiner Kiste. Auf seinem Knie liegt das Heft. Die verkehrte Murmelbahn." },
          { szene: "augen" }
        ] }
      ],

      augen: [
        { musik: "ruhig" },
        { augen: {
          titel: "Der gleiche Morgen, vier Mal erlebt.",
          seiten: [
            ["gs", 0, "Ich wollte Biscoff nicht wehtun. Ich hatte einfach Angst, dass wir es nicht schaffen. Und ich wollte, dass meine Liste aufgeht."],
            ["bb", 3, "Alle denken immer, dass ich nichts richtig machen kann. Dabei hatte ich schon eine Idee. Am meisten hat wehgetan, dass keiner gefragt hat."],
            ["dv", 0, "Ich dachte, Biscoff findet es nicht schlimm. Er lacht doch sonst immer über alles."],
            ["sh", "besorgt", function (m) { return mitBB(m) ? "Ich habe gemerkt, dass etwas nicht stimmt. Es war schwer, etwas zu sagen. Aber jetzt bin ich froh." : "Ich habe gemerkt, dass etwas nicht stimmt. Aber ich wollte nicht der Einzige sein, der etwas sagt."; }]
          ],
          schluss: "Jeder hatte seine Gründe. Verstehen, warum jemand etwas getan hat, heisst aber nicht, dass es in Ordnung war, Biscoff draussen zu lassen."
        } },
        { wenn: function (m) { return mitBB(m); }, dann: [{ szene: "schluss" }], sonst: [{ szene: "wiedergut" }] }
      ],

      wiedergut: [
        { musik: "ruhig" },
        { ort: PLATZ, licht: "abend" },
        { leute: [{ id: "bbzu", bild: "spiel/bb/biscoff-traurig-kiste.webp", x: 560, h: 170 }] }, { sx: 380 },
        { w: "*", t: "Sweetheart geht zu Biscoff hinter die Bühne." },
        { w: "bb", m: 3, t: "Oh, hallo. Gratuliere zum zweiten Platz. Wirklich." },
        { frage: "Was macht Sweetheart jetzt?", wahl: [
          { t: "«Es tut mir leid. Ich hätte heute Morgen etwas sagen sollen.»", tun: [
            { w: "sh", p: "entschuldigt", t: function (m) { return m.weg === "still" ? "Ich habe gar nichts gesagt. Ich hatte Angst. Das war nicht fair dir gegenüber." : "Ich wollte unbedingt gewinnen. Dafür habe ich dich draussen gelassen. Das war nicht fair."; } },
            { w: "bb", m: 0, t: "… Danke, dass du das sagst. Es tut trotzdem noch ein bisschen weh." },
            { w: "sh", p: "hoert-zu", t: "Das verstehe ich. Darf ich mir deine Murmelbahn ansehen?" },
            { w: "bb", m: 2, t: "Du willst sie wirklich sehen?" },
            { setze: { repariert: true } }, { merke: { draussen_repariert: true } },
            { szene: "bauen" }
          ] },
          { t: "«Zeig mir deine verkehrte Murmelbahn. Wir bauen sie jetzt zusammen!»", tun: [
            { w: "bb", m: 2, t: "Jetzt? Das Turnier ist doch vorbei." },
            { w: "sh", p: "spricht", t: "Für einen Pokal schon. Aber nicht für eine gute Idee." },
            { setze: { repariert: true } }, { merke: { draussen_repariert: true } },
            { szene: "bauen" }
          ] },
          { t: "Sich einfach still neben ihn setzen.", tun: [
            { w: "*", t: "Sweetheart setzt sich auf den Boden neben die Kiste. Eine Weile sagt keiner etwas." },
            { w: "bb", m: 0, t: "… Weisst du, das hilft schon ein bisschen." },
            { w: "sh", p: "entschuldigt", t: "Ich hätte heute Morgen etwas sagen sollen. Morgen frage ich dich zuerst." },
            { setze: { repariert: true } }, { merke: { draussen_repariert: true } },
            { szene: "bauen" }
          ] },
          { t: "«Nächstes Mal bist du sicher dabei.» Und schnell weitergehen.", tun: [
            { w: "bb", m: 0, t: "Ja. Nächstes Mal. Sicher." },
            { w: "*", t: "Auf dem Heimweg fühlt sich Sweethearts Herz schwer an. Er dreht um." },
            { w: "sh", p: "entschuldigt", t: "Biscoff, warte. Das war gerade zu einfach. Es tut mir leid, dass ich dich heute Morgen allein gelassen habe." },
            { w: "bb", m: 2, t: "Du bist zurückgekommen. Das … hat noch nie jemand gemacht." },
            { setze: { repariert: true, spaet: true } }, { merke: { draussen_repariert: true } },
            { szene: "bauen" }
          ] }
        ] }
      ],

      bauen: [
        { musik: "froh" },
        { ort: WERKSTATT, licht: "abend" },
        { leute: [{ wer: "bb", x: 420, b: 1, flip: true }] }, { sx: 250 },
        { w: "*", t: "In der leeren Werkstatt bauen sie Biscoffs Bahn nach. Die Kugel rollt nach rechts, dann nach unten, dann … ZURÜCK nach links." },
        { w: "bb", m: 1, t: "Und jetzt … PLING! Im Becher!" },
        { w: "*", t: "Hinter ihnen klatscht jemand. Gold Standard steht in der Tür. Dann Charming Churro, Dough Vinci und Choc Noir." },
        { stelle: { wer: "gs", x: 600, flip: true } }, { stelle: { wer: "cc", x: 690, flip: true } },
        { w: "gs", m: 3, t: "Biscoff … die ist besser als unsere. Ich hätte dich fragen sollen. Es tut mir leid." },
        { w: "bb", m: 1, t: "Nächstes Mal machen wir die Teams zusammen. Ohne Liste. Okay, mit einer kleinen Liste." },
        { wert: "verantwortung", warum: "Sweetheart hat zuerst geschwiegen. Dann ist er zurückgegangen und hat es wiedergutgemacht. Auch das ist Verantwortung." },
        { wert: "mitgefuehl", warum: "Er hat gesehen, wie es Biscoff hinter seinem fröhlichen Winken wirklich ging." },
        { szene: "schluss" }
      ],

      schluss: [
        { musik: "fest" },
        { tagebuch: {
          text: function (m) {
            if (m.weg === "fragen") return "Heute hat Gold Standard Biscoff nicht ins Team genommen. Ich hatte Angst, aber ich habe nachgefragt, was Biscoff kann. Er hatte die beste Idee von allen. Aber das Wichtigste war: Er war dabei.";
            if (m.weg === "wechseln") return "Heute wollte niemand Biscoff im Team. Ich bin dann zu ihm gegangen. Gold Standard war zuerst sauer. Wir haben die Murmelbahn trotzdem geschafft, und ich glaube, Gold hat etwas gemerkt.";
            if (m.weg === "neu") return "Heute habe ich vorgeschlagen, die Teams auszulosen. Ich war mit Biscoff und Choc Noir im Team. Ich wusste vorher nicht, wie gut wir zusammenpassen.";
            return (m.weg === "still" ? "Heute habe ich nichts gesagt, als Biscoff draussen bleiben musste. " : "Heute habe ich Gold Standard recht gegeben, weil ich gewinnen wollte. ") +
              "Wir wurden Zweite. Später habe ich gesehen, wie traurig Biscoff war. Ich bin zu ihm gegangen. Wir haben seine verkehrte Murmelbahn gebaut, und am Ende haben alle geklatscht.";
          },
          auswahl: [
            "Jeder verdient eine Chance, nicht nur die Besten.",
            "Man kann gewinnen wollen und trotzdem fair sein.",
            "Schweigen ist auch eine Entscheidung.",
            "Fragen ist besser als glauben, dass man es schon weiss.",
            "Ein Fehler kann der Anfang von etwas Gutem sein."
          ]
        } },
        { ende: 1 }
      ]
    }
  });
})();
