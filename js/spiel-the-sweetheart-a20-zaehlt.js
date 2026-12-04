/* =====================================================================
   Sweethearts Abenteuer – Kapitel 20: «Was wirklich zählt» (the finale)
   Ethical reasoning · collective responsibility · everyone's strength.
   The town gives the old boathouse by the river to whoever repairs it by
   Saturday. Every DARLING wants it for something different – and people
   who are not even in the room need it too. The format of this file is
   explained at the top of js/spiel-the-sweetheart-abenteuer.js.

   The finale can be played at ANY time, also first. It looks back on the
   journey through the engine's record (finished adventures by title,
   values in the Herzenskompass, Kapitel 1 from its own save) and through
   the shared memory of other adventures, always with a fallback:
     g.draussen, g.draussen_repariert (Kapitel 2) – Biscoff
     g.nichtich (Kapitel 3) – Dough Vinci; if it is "nie", Sweetheart gets
       one more chance to tell the truth here (then g.nichtich = "spaet")
     g.gerecht (Kapitel 4) – Gold Standard
     g.mut, g.mut_repariert (Kapitel 17) – Charming Churro
     g.entschuldigung (Kapitel 18) – Dough Vinci
     g.ichwichtig_buehne (Kapitel 19) – Sweetheart himself
   Remembered (g = D.merk):
     g.zaehlt = "abstimmen" | "teilen" | "fragen" | "fuermich" | "zuerst"
     g.zaehlt_wahrheit = true when Sweetheart finally told Dough Vinci here
   Herzenskompass: verstaendnis, fairness, respekt, dankbarkeit, integritaet.
   The mayor, Herr Huber and the school children are only mentioned in
   the text; they are never drawn.
   ===================================================================== */
(function () {
  "use strict";
  var AB = window.SH_ABENTEUER;
  if (!AB) return;

  var PLATZ = "spiel/gs/ort-festplatz.webp", FLUSS = "spiel/sh/ort-steg-fluss.webp", KELLER = "spiel/gs/ort-keller.webp";
  function D() { return AB.daten ? AB.daten() : { gespielt: {}, werte: {} }; }
  function bbFreund(g) { return g.draussen === "fragen" || g.draussen === "wechseln" || g.draussen === "neu" || g.draussen_repariert; }
  function mutGeholfen(g) { return g.mut === "allein" || g.mut === "zusammen" || g.mut === "erwachsene" || g.mut === "ablenken"; }
  function festGespielt() {
    try { var s = JSON.parse(window.localStorage.getItem("darlings-sweetheart-2") || "null"); return !!(s && s.f && s.f.ende); } catch (err) { return false; }
  }
  function erlebt() {
    var d = D();
    return AB.liste.filter(function (a) { return a.id !== "zaehlt" && d.gespielt[a.id]; }).sort(function (a, b) { return a.nr - b.nr; });
  }
  function werteZahl() {
    var d = D();
    return (AB.WERTE || []).filter(function (w) { return (d.werte[w.id] || []).length; }).length;
  }
  function rueckblick() {
    var liste = erlebt(), fest = festGespielt();
    if (!liste.length && !fest) return "Sweetheart schlägt sein Tagebuch auf. Es ist noch ganz neu. Vielleicht fängt heute etwas Grosses an.";
    var titel = liste.slice(0, 3).map(function (a) { return "«" + a.titel + "»"; });
    if (fest) titel.unshift("«Das grosse Fest»");
    var rest = liste.length + (fest ? 1 : 0) - titel.length;
    return "Sweetheart blättert in seinem Tagebuch. " + titel.join(", ") + (rest > 0 ? " und noch " + rest + (rest === 1 ? " Abenteuer" : " andere Abenteuer") : "") +
      ". Und in seinem Herzenskompass leuchten " + werteZahl() + " von 16 Stücken.";
  }

  /* ---------- the challenge: the week plan of the boathouse ---------- */
  var TAGE = ["Mo", "Di", "Mi", "Do", "Fr", "Sa"], ZEIT = ["Vormittag", "Nachmittag"];
  var WER = ["gs", "dv", "cc", "bb", "cn", "sh"];
  var WAS = { gs: "Café", dv: "Atelier", cc: "Tanz", bb: "Werkstatt", cn: "Leseclub", sh: "Für alle" };
  var FARBE = { gs: "#E3A94E", dv: "#8FA24B", cc: "#F2B632", bb: "#D9903A", cn: "#7A5646", sh: "#F28A3C" };
  function zellen(p, w) { var r = []; p.forEach(function (tag, d) { tag.forEach(function (x, z) { if (x === w) r.push([d, z]); }); }); return r; }
  function gleicherTag(p, a, b) { return p.some(function (tag) { return (tag[0] === a || tag[1] === a) && (tag[0] === b || tag[1] === b); }); }
  var WUENSCHE = [
    { wer: "dv", t: "Ich brauche Licht. Darum nur am Vormittag.", ok: function (p) { return zellen(p, "dv").every(function (c) { return c[1] === 0; }); } },
    { wer: "gs", t: "Das Café am Nachmittag. Dann haben die Leute Zeit.", ok: function (p) { return zellen(p, "gs").every(function (c) { return c[1] === 1; }); } },
    { wer: "sh", t: "Offen für alle am Nachmittag, auch für die Schulkinder.", ok: function (p) { return zellen(p, "sh").every(function (c) { return c[1] === 1; }); } },
    { wer: "cc", t: "Tanzen ist laut. Nicht am gleichen Tag wie der Leseclub.", ok: function (p) { return !gleicherTag(p, "cc", "cn"); } },
    { wer: "cn", t: "Lesen braucht Ruhe. Nicht am gleichen Tag wie Churro.", ok: function (p) { return !gleicherTag(p, "cc", "cn"); } },
    { wer: "bb", t: "Meine Werkstatt staubt. Nicht am gleichen Tag wie das Café.", ok: function (p) { return !gleicherTag(p, "bb", "gs"); } }
  ];
  var LOESUNG = [["dv", "gs"], ["dv", "gs"], ["cc", "sh"], ["cc", "sh"], ["cn", "bb"], ["cn", "bb"]];
  var GX = 150, GY = 96, GW = 100, GH = 78;
  function anzahl(p, w) { return zellen(p, w).length; }
  function voll(p) { return p.every(function (tag) { return tag[0] && tag[1]; }); }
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
  var wochenplan = {
    pfeile: "alle",
    start: function (api) {
      var t = api.team;
      t.p = TAGE.map(function () { return [null, null]; }); t.d = 0; t.z = 0; t.fertig = false; t.druck = 0; t.tipp = false;
      api.hinweis("Pfeile: ein Feld wählen. Leertaste: wer ist dann im Bootshaus? Alle bekommen zwei Felder.");
    },
    taste: function (api, k) {
      var t = api.team;
      if (t.fertig) return;
      if (k === "left") t.d = (t.d + 5) % 6;
      if (k === "right") t.d = (t.d + 1) % 6;
      if (k === "up" || k === "down") t.z = 1 - t.z;
      if (k !== "space") return;
      var jetzt = t.p[t.d][t.z], i = jetzt ? WER.indexOf(jetzt) + 1 : 0, next = null;
      for (var n = 0; n < WER.length + 1; n++, i++) {
        if (i >= WER.length) { next = null; break; }
        if (anzahl(t.p, WER[i]) < 2) { next = WER[i]; break; }
      }
      t.p[t.d][t.z] = next; t.druck++;
      if (t.druck === 30 && !t.tipp) { t.tipp = true; api.hinweis("Tipp: Fang mit den Wünschen an, die genau eine Tageszeit wollen. Dough Vinci, Gold Standard, Sweetheart."); }
      if (voll(t.p) && WUENSCHE.every(function (w) { return w.ok(t.p); })) { t.fertig = true; setTimeout(function () { api.fertig(true); }, 2400); }
    },
    tippen: function (api, x, y) {
      var t = api.team, d = Math.floor((x - GX) / GW), z = Math.floor((y - GY) / GH);
      if (d < 0 || d > 5 || z < 0 || z > 1) return;
      t.d = d; t.z = z; wochenplan.taste(api, "space");
    },
    zeichne: function (api) {
      var c = api.ctx, t = api.team, ganz = voll(t.p);
      api.raum(FLUSS, "abend");
      c.fillStyle = "rgba(255,246,225,0.7)"; c.fillRect(0, 0, api.W, api.H);
      api.box(110, 10, 580, 62, 16, "#FFF6E1", 4);
      api.text("Der Wochenplan fürs Bootshaus", 400, 30, 20, api.INK, true);
      api.text("Alle sechs bekommen zwei Felder. Und alle Wünsche sollen passen.", 400, 56, 14, api.INK);
      TAGE.forEach(function (tag, d) { api.text(tag, GX + d * GW + GW / 2, GY - 10, 15, api.INK, true); });
      ZEIT.forEach(function (z, i) { api.text(z, GX - 70, GY + i * GH + GH / 2, 13, api.INK); });
      var schlecht = {};
      if (ganz) WUENSCHE.forEach(function (w) {
        if (w.ok(t.p)) return;
        if (w.wer === "cc" || w.wer === "cn" || w.wer === "bb") {
          var a = w.wer === "bb" ? ["bb", "gs"] : ["cc", "cn"];
          t.p.forEach(function (tag, d) { if ((tag[0] === a[0] || tag[1] === a[0]) && (tag[0] === a[1] || tag[1] === a[1])) { schlecht[d + "-0"] = schlecht[d + "-1"] = true; } });
        } else zellen(t.p, w.wer).forEach(function (cc) { if (cc[1] !== (w.wer === "dv" ? 0 : 1)) schlecht[cc[0] + "-" + cc[1]] = true; });
      });
      t.p.forEach(function (tag, d) {
        tag.forEach(function (w, z) {
          var x = GX + d * GW, y = GY + z * GH, an = d === t.d && z === t.z;
          api.box(x + 3, y + 3, GW - 6, GH - 6, 10, w ? FARBE[w] : "#FFFDF6", schlecht[d + "-" + z] ? 4 : 2);
          if (schlecht[d + "-" + z]) { c.strokeStyle = "#C5604F"; c.lineWidth = 4; api.rr(c, x + 3, y + 3, GW - 6, GH - 6, 10); c.stroke(); }
          if (w) {
            if (w === "sh") api.sh("herz", x + GW / 2, y + 50, 42, false); else api.kopf(w, 1, x + GW / 2, y + 52, 46);
            api.text(WAS[w], x + GW / 2, y + 64, 12, w === "cn" ? "#FFF6E1" : api.INK);
          }
          if (an && !t.fertig) { c.strokeStyle = "#F2B632"; c.lineWidth = 5; api.rr(c, x, y, GW, GH, 12); c.stroke(); }
        });
      });
      // who still needs fields
      WER.forEach(function (w, i) {
        var x = 70 + i * 112, n = anzahl(t.p, w);
        api.box(x - 46, 262, 96, 34, 10, n === 2 ? "#E2F1D2" : "#FFFDF6", 2);
        api.text(WAS[w] + " " + n + "/2", x + 2, 279, 12, api.INK);
      });
      WUENSCHE.forEach(function (wu, i) {
        var x = i < 3 ? 20 : 406, y = 310 + (i % 3) * 64, ok = wu.ok(t.p);
        api.box(x, y, 374, 56, 10, ok && ganz ? "#E2F1D2" : !ok ? "#FBD6CF" : "#FFFDF6", 2);
        if (wu.wer === "sh") api.sh("steht", x + 26, y + 52, 44, false); else api.kopf(wu.wer, ok ? 1 : 0, x + 26, y + 52, 46);
        zeilen(api, wu.t, x + 56, y + 20, 270, 12);
        api.text(ok ? (ganz ? "✓" : "…") : "✗", x + 354, y + 28, 20, ok ? "#3D7A2A" : "#C5604F");
      });
      if (t.fertig) { api.box(220, 506, 360, 40, 12, "#8FB84E", 3); api.text("Ein Haus. Sechs Wünsche. Alle haben Platz.", 400, 526, 15, "#FFF6E1"); }
      else if (ganz) { api.box(200, 506, 400, 40, 12, "#FFF6E1", 2); api.text("Alle Felder sind voll. Wo steht noch ein ✗?", 400, 526, 14, api.INK); }
    },
    auto: function (api) { var t = api.team; t.p = LOESUNG.map(function (x) { return x.slice(); }); t.fertig = true; setTimeout(function () { api.fertig(true); }, 300); }
  };

  /* ---------- the story ---------- */
  var LEUTE_PLATZ = [
    { wer: "gs", x: 240, b: 1 }, { wer: "dv", x: 350, b: 2 },
    { wer: "cc", x: 470, b: 0, flip: true }, { wer: "bb", x: 590, b: 0 },
    { wer: "cn", x: 710, b: 0, flip: true }
  ];
  var LEUTE_FLUSS = [
    { wer: "gs", x: 260, b: 0 }, { wer: "dv", x: 370, b: 3 },
    { wer: "cc", x: 480, b: 2, flip: true }, { wer: "bb", x: 600, b: 3 },
    { wer: "cn", x: 715, b: 2, flip: true }
  ];

  AB.add({
    id: "zaehlt", nr: 20, titel: "Was wirklich zählt",
    thema: "Verantwortung für alle · Verständnis · Fairness",
    frage: "Wenn alle etwas anderes wollen: Was ist dann gerecht?",
    bild: FLUSS, dauer: "etwa 15 Minuten",
    text: "Die Stadt schenkt das alte Bootshaus am Fluss allen, die es bis Samstag reparieren. Gold Standard will ein Café, Dough Vinci ein Atelier, Churro ein Tanzstudio, Biscoff eine Werkstatt, Choc Noir einen Leseclub. Und Sweetheart? Ein grosses Abenteuer für alle.",
    start: "anfang",
    auto: { "0": [0, 0, 0], "1": [1, 1, 0], "2": [2, 0, 1], "3": [3, 0, 2], "4": [4, 0, 0] },
    spiele: { wochenplan: wochenplan },
    szenen: {
      anfang: [
        { musik: "froh" },
        { ort: PLATZ, licht: "tag" }, { leute: LEUTE_PLATZ }, { sx: 120 },
        { w: "*", t: function () { return rueckblick(); } },
        { w: "*", t: "Da läutet auf dem Festplatz die Glocke. Die Bürgermeisterin steigt auf eine Kiste." },
        { w: "*", t: "«Das alte Bootshaus am Fluss steht seit Jahren leer. Wer es bis Samstag repariert, darf es ein Jahr lang benutzen. Es gehört dann allen, die mitgemacht haben.»" },
        { w: "gs", m: 1, t: "Ein Bootshaus! Das wird mein zweites Café. Ich habe schon eine Liste. Natürlich." },
        { w: "dv", m: 1, t: "Ein Atelier am Wasser! Das Licht! Die Enten! Die Kunst!" },
        { w: "*", t: "Alle reden gleichzeitig. Sweetheart geht von einem zum anderen." },
        { erkunden: {
          ziel: "Frag alle, wofür sie das Bootshaus wollen.",
          punkte: [
            { id: "gs", x: 240, name: "mit Gold Standard reden", t: [
              { w: "gs", m: 1, t: "Ein Café mit Terrasse am Fluss. Mit Kuchen am Nachmittag, wenn die Leute Zeit haben." },
              { w: "gs", m: 0, t: function (m, g) { return g.gerecht === "sagen" || g.gerecht === "fragen" ? "Und ich weiss seit dem Laternenfest: Gleich ist nicht immer gerecht. Also schauen wir, wer wie viel braucht. Oder? … Oder ich mache einfach eine Liste." : g.gerecht === "heimlich" ? "Und diesmal zähle ich alles genau. Kisten, Stühle, Tassen. Man weiss ja nie, wer heimlich etwas nimmt." : "Ich habe schon ausgerechnet: sechs Tische passen hinein. Genau sechs."; } }
            ] },
            { id: "dv", x: 350, name: "mit Dough Vinci reden", t: [
              { w: "dv", m: 1, t: "Ein offenes Atelier! Jeder darf malen. Aber nur am Vormittag, da ist das Licht am schönsten." },
              { wenn: function (m, g) { return !!g.entschuldigung; }, dann: [
                { w: "dv", m: 0, t: "Und keine Sorge: Wenn ich Farben ausleihe, frage ich vorher. Siehst du? Neuer Dough Vinci. Steht immer noch auf meiner Hand." }
              ] },
              { wenn: function (m, g) { return g.nichtich === "nie"; }, dann: [
                { w: "dv", m: 0, t: "Mein Sternennacht-Bild hängt übrigens wieder. Ich habe damals ja Biscoff verdächtigt. Wer es wirklich war, weiss ich bis heute nicht." },
                { w: "sh", p: "erroetet", t: "(Ich weiss es. Ich war es.)" },
                { setze: { nagt: true } }
              ] }
            ] },
            { id: "cc", x: 470, name: "mit Charming Churro reden", t: [
              { w: "cc", m: 1, t: "Ein Tanzstudio mit Spiegeln! Musik, Licht, Applaus!" },
              { w: "cc", m: 0, t: function (m, g) {
                if (mutGeholfen(g)) return "Weisst du, seit dem Flohmarkt fühle ich mich mit dir viel mutiger. Du warst da, als es darauf ankam.";
                if (g.mut === "weg" && g.mut_repariert) return "Weisst du noch, der Flohmarkt? Du hast zuerst weggeschaut. Aber du bist zurückgekommen. Das vergesse ich nicht.";
                return "Und du, Darling? Du sagst immer, was die anderen wollen. Was willst eigentlich du?";
              } }
            ] },
            { id: "bb", x: 590, name: "mit Biscoff reden", t: [
              { w: "bb", m: 2, t: "Eine Werkstatt für alle! Mit Werkzeug zum Ausleihen. Es staubt halt ein bisschen. Und knallt manchmal." },
              { w: "bb", m: 0, t: function (m, g) {
                if (bbFreund(g)) return "Weisst du noch, die Murmelbahn? Du hast mich damals gefragt, was ich kann. Darum frage ich jetzt dich: Machst du mit?";
                if (g.draussen) return "Aber wahrscheinlich bekommen es eh die anderen. Bei Gruppen bin ich meistens der, der draussen bleibt.";
                return "Aber wahrscheinlich will es eh jemand Wichtigeres. Ich frage lieber nicht zu laut.";
              } }
            ] },
            { id: "cn", x: 710, name: "mit Choc Noir reden", t: [
              { w: "cn", m: 0, t: "Ein Leseclub. Ruhig. Mit Krimis. Und ohne Konfetti." },
              { w: "cn", m: 2, t: "Ich habe übrigens schon Spuren gesammelt: Das Dach ist undicht, der Keller ist nass, und alle wollen etwas anderes. Ein klassischer Fall." }
            ] }
          ],
          fertig: function (m) { return m._v_gs && m._v_dv && m._v_cc && m._v_bb && m._v_cn ? [{ szene: "bootshaus" }] : null; }
        } }
      ],

      bootshaus: [
        { musik: "froh" },
        { ort: FLUSS, licht: "tag" }, { leute: LEUTE_FLUSS }, { sx: 130 },
        { w: "*", t: "Am Fluss steht das alte Bootshaus. Die Tür klemmt, das Dach ist schief, und es riecht nach nassem Holz." },
        { w: "gs", m: 0, t: "Hier kommt die Theke hin." },
        { w: "dv", m: 2, t: "Hier kommt meine Staffelei hin!" },
        { w: "cc", m: 2, t: "Genau da wollte ich tanzen!" },
        { w: "bb", m: 3, t: "Und meine Werkbank?" },
        { w: "cn", m: 3, t: "Ich höre hier drin kein einziges ruhiges Wort." },
        { w: "*", t: "Auf dem Steg sitzt Herr Huber. Er flickt hier seit vierzig Jahren sein Ruderboot. Und vor der Tür warten drei Schulkinder: «Dürfen wir hier mal Hausaufgaben machen? Zu Hause ist es so laut.»" },
        { w: "*", t: "Aber das hört gerade keiner. Alle werden lauter." },
        { w: "gs", m: 3, t: "So kommen wir nicht weiter. Ich habe einen Vorschlag: Wir stimmen ab!" },
        { pose: "denkt" },
        { inneres: {
          frage: "Alle wollen das Bootshaus. Alle haben gute Gründe.",
          gedanken: [
            { name: "Mein Wunsch", farbe: "#D97B8A", t: function (m, g) { return g.ichwichtig_buehne ? "Ich wünsche mir einen Ort, an dem alle willkommen sind. Seit der Offenen Bühne weiss ich: Das darf ich auch laut sagen." : "Ich wünsche mir einen Ort, an dem alle willkommen sind. Aber darf ich das überhaupt sagen?"; } },
            { name: "Verständnis", farbe: "#C5604F", t: "Gold, Dough, Churro, Biscoff, Choc Noir: Jeder Wunsch ist schön. Keiner ist falsch." },
            { name: "Angst vor Streit", farbe: "#749CBE", t: "Gleich streiten alle. Vielleicht ist danach die Freundschaft kaputt." },
            { name: "Gerechtigkeit", farbe: "#86A47C", t: "Herr Huber und die Schulkinder sind auch da. Sie fragt keiner." },
            { name: "Hoffnung", farbe: "#DBA946", t: "Vielleicht gibt es eine Lösung, an die noch keiner gedacht hat." }
          ],
          schluss: "Wenn viele etwas brauchen, gibt es selten eine Lösung, die für alle perfekt ist. Aber es gibt Lösungen, bei denen niemand vergessen wird."
        } },
        { pose: null },
        { frage: "Was sagt Sweetheart?", wahl: [
          { t: "«Gut, stimmen wir ab. Die Mehrheit entscheidet.»", tun: [
            { setze: { weg: "abstimmen" } }, { merke: { zaehlt: "abstimmen" } }, { szene: "abstimmen" }
          ] },
          { t: "«Jeder bekommt einen Teil der Woche!»", tun: [
            { setze: { weg: "teilen" } }, { merke: { zaehlt: "teilen" } },
            { w: "sh", p: "spricht", t: "Wartet! Und wenn jeder einen Teil der Woche bekommt? Ein Haus, sechs Wünsche." },
            { w: "gs", m: 2, t: "Einen Plan für alle? Das ist … der schönste Plan, den ich nicht selbst gemacht habe." },
            { w: "cn", m: 0, t: "Und Herr Huber? Und die Schulkinder?" },
            { w: "sh", p: "spricht", t: "Die fragen wir auch. Am Nachmittag mache ich das Haus für alle auf." },
            { szene: "reparieren" }
          ] },
          { t: "«Wir haben jemanden vergessen: Herr Huber und die Schulkinder.»", tun: [
            { setze: { weg: "fragen" } }, { merke: { zaehlt: "fragen" } },
            { w: "sh", p: "spricht", t: "Moment. Wir haben jemanden vergessen. Herr Huber ist schon vierzig Jahre hier. Und die Kinder dort warten." },
            { w: "*", t: "Alle drehen sich um. Herr Huber schaut überrascht von seinem Boot auf. «Mich fragt ja sonst nie jemand.»" },
            { w: "*", t: "«Ich brauche nur den Steg am Sonntag. Und ab und zu jemanden, der mit mir redet.» Die Kinder sagen: «Und wir einen ruhigen Tisch am Nachmittag.»" },
            { w: "bb", m: 2, t: "Ein Tisch für Hausaufgaben? Den baue ich. Mit Schublade für Radiergummis." },
            { wert: "respekt", warum: "Sweetheart hat an die gedacht, die nicht laut waren und nicht zur Gruppe gehörten: Herr Huber und die Schulkinder." },
            { szene: "reparieren" }
          ] },
          { t: "«Ich will es für meinen Herzensort. Ich hatte die Idee zuerst!»", tun: [
            { setze: { weg: "fuermich" } }, { merke: { zaehlt: "fuermich" } },
            { w: "sh", p: "mutig", t: "Ich will das Bootshaus für meinen Herzensort! Ich hatte die Idee schon vor allen anderen!" },
            { w: "*", t: "Alle schauen Sweetheart an. So kennen sie ihn nicht." },
            { w: "cn", m: 1, t: "Interessant. Jetzt klingt Sweetheart genau wie wir alle." },
            { w: "sh", p: "erroetet", t: "… Oh. Stimmt. Jeder will es für sich. Ich auch." },
            { w: "sh", p: "spricht", t: "Mein Wunsch ist nicht falsch. Aber er ist auch nicht wichtiger als eurer. Was, wenn jeder einen Teil der Woche bekommt?" },
            { wert: "verstaendnis", warum: "Sweetheart hat gemerkt, dass sein Wunsch genauso zählt wie die der anderen. Nicht weniger. Aber auch nicht mehr." },
            { szene: "reparieren" }
          ] },
          { t: "«Zuerst reparieren wir das Haus. Zusammen. Dann reden wir.»", tun: [
            { setze: { weg: "zuerst" } }, { merke: { zaehlt: "zuerst" } },
            { w: "sh", p: "spricht", t: "Wisst ihr was? Bis Samstag muss das Haus repariert sein. Sonst bekommt es keiner. Lasst uns zuerst zusammen arbeiten. Dann reden wir." },
            { w: "gs", m: 0, t: "Erst die Arbeit, dann der Streit. Das steht in keinem meiner Pläne. Aber es ist gut." },
            { szene: "reparieren" }
          ] }
        ] }
      ],

      abstimmen: [
        { musik: "spannend" },
        { w: "*", t: "Alle heben die Hand. Café: Gold Standard, Churro und Biscoff. («Wegen dem Kuchen», murmelt Biscoff.)" },
        { w: "*", t: "Atelier: Dough Vinci. Leseclub: Choc Noir. Und Sweetheart stimmt für «für alle». Allein." },
        { w: "gs", m: 1, t: "Drei Stimmen! Das Café gewinnt. Demokratie!" },
        { w: "bb", m: 3, t: "Ich habe für Kuchen gestimmt. Aber jetzt hat meine Werkstatt gar keinen Platz. Das habe ich nicht zu Ende gedacht." },
        { w: "dv", m: 2, t: "Mein Atelier ist einfach … weg? Mit einer Hand voll Stimmen?" },
        { w: "*", t: "Vom Steg ruft Herr Huber: «Und mich hat keiner gefragt. Ich bin seit vierzig Jahren hier.»" },
        { w: "sh", p: "denkt", t: "Die Mehrheit hat gewonnen. Und trotzdem sind jetzt ganz viele traurig. Und manche durften gar nicht mitstimmen." },
        { frage: "Was macht Sweetheart jetzt?", wahl: [
          { t: "«Abstimmen war fair. Aber gerecht ist es noch nicht. Können wir teilen?»", tun: [
            { w: "sh", p: "spricht", t: "Abstimmen war fair. Jeder hatte eine Stimme. Aber jetzt sind vier traurig und einer froh. Können wir nicht teilen? Jeder einen Teil der Woche?" }
          ] },
          { t: "«Herr Huber hat recht. Wir fragen zuerst alle, die das Haus brauchen.»", tun: [
            { w: "sh", p: "spricht", t: "Herr Huber hat recht. Und die Schulkinder durften auch nicht abstimmen. Wir sollten zuerst alle fragen und dann zusammen einen Plan machen." }
          ] }
        ] },
        { w: "gs", m: 3, t: "Hm. Mein Café hätte gewonnen. Aber ich will nicht in einem Café stehen, vor dem alle meine Freunde traurig sind." },
        { wert: "fairness", warum: "Sweetheart hat gemerkt: Eine Abstimmung ist fair. Aber wenn die Mehrheit alles bekommt und die anderen nichts, ist es noch nicht gerecht." },
        { szene: "reparieren" }
      ],

      reparieren: [
        { musik: "froh" },
        { ort: KELLER, licht: "tag" }, { leute: [] }, { sx: 140 },
        { w: "*", t: "Zuerst muss das Haus repariert werden. Im Keller steht das Wasser bis zu den Knöcheln. Und keiner weiss, woher es kommt." },
        { leute: [{ id: "gszeigt", bild: "spiel/gs/gs-zeigt.webp", x: 330, h: 190 }] },
        { w: "gs", m: 1, t: "Aufgaben! Choc Noir sucht das Leck. Biscoff repariert die Pumpe. Dough Vinci streicht die Wände. Churro … gibt den Takt an!" },
        { leute: [{ id: "cnlampe", bild: "spiel/dv/cn-lampe.webp", x: 560, h: 170 }] },
        { w: "cn", m: 2, t: "Spur gefunden. Das Wasser kommt durch ein Loch im Dach und läuft die Wand hinunter. Ganz hinten in der Ecke." },
        { leute: [{ id: "bbkurbel", bild: "spiel/bb/biscoff-kurbelt.webp", x: 560, h: 180 }] },
        { w: "bb", m: 1, t: "Die alte Pumpe! Wenn ich hier kurble … und da drücke … Sie läuft! Und sie hat nur einmal geknallt!" },
        { leute: [{ id: "cctanz", bild: "spiel/sh/churro-tanzt.webp", x: 560, h: 220 }] },
        { w: "cc", m: 1, t: "Und jetzt alle Kisten nach oben! Im Takt, Darlings: Hau – ruck! Hau – ruck!" },
        { w: "*", t: "Und dann? Dann klemmt das grosse Ventil. Keiner kriegt es zu. Nicht einmal mit Gold Standards Plan." },
        { leute: [] },
        { w: "sh", p: "denkt", t: "Herr Huber ist seit vierzig Jahren hier. Vielleicht weiss er etwas." },
        { w: "*", t: "Sweetheart geht zum Steg. Er setzt sich zu Herrn Huber und hört zu. Herr Huber erzählt von früher. Sehr lange. Und mittendrin sagt er: «Das alte Ventil? Das muss man zuerst nach links drehen. Dann nach rechts. Das wusste nur ich.»" },
        { w: "bb", m: 1, t: "Links, dann rechts! Es geht! Sweetheart, wie hast du das herausgefunden?" },
        { w: "sh", p: "herz", t: "Ich habe einfach zugehört." },
        { w: "cn", m: 1, t: "Zuhören. Unterschätzte Ermittlungsmethode." },
        { leute: [{ id: "dvmalt", bild: "spiel/dv/dv-malt.webp", x: 560, h: 200 }] },
        { w: "*", t: "Am Abend streicht Dough Vinci die letzte Wand. Sweetheart hilft ihm." },
        { wenn: function (m, g) { return g.nichtich === "nie"; }, dann: [
          { w: "sh", p: "denkt", t: "(Das Sternennacht-Bild. Ich habe es nie gesagt. Jetzt sind wir allein. Jetzt könnte ich.)" },
          { frage: "Was macht Sweetheart?", wahl: [
            { t: "«Dough Vinci … das mit deinem Sternennacht-Bild. Das war ich.»", tun: [
              { w: "sh", p: "entschuldigt", t: "Dough Vinci … dein Sternennacht-Bild. Damals. Das war ich. Nicht Biscoff. Ich hatte solche Angst, es zu sagen." },
              { w: "*", t: "Dough Vinci hört auf zu malen. Lange sagt er nichts." },
              { w: "dv", m: 2, t: "Das ist lange her. … Ich war damals so wütend auf Biscoff." },
              { w: "dv", m: 0, t: "Danke, dass du es mir jetzt sagst. Das war bestimmt schwer. Aber sag es auch Biscoff. Er hat das verdient." },
              { w: "sh", p: "spricht", t: "Mache ich. Heute noch." },
              { merke: { nichtich: "spaet", zaehlt_wahrheit: true } },
              { wert: "integritaet", warum: "Niemand hätte es je erfahren. Sweetheart hat trotzdem die Wahrheit über das Sternennacht-Bild gesagt. Auch nach so langer Zeit." }
            ] },
            { t: "Weiter malen und nichts sagen.", tun: [
              { w: "*", t: "Sweetheart malt weiter. Der Pinsel ist schwer. Das Geheimnis auch." },
              { w: "sh", p: "besorgt", t: "(Vielleicht ein anderes Mal. Es ist nie zu spät. Aber leichter wird es auch nicht.)" }
            ] }
          ] }
        ] },
        { szene: "plan" }
      ],

      plan: [
        { musik: "froh" },
        { ort: FLUSS, licht: "abend" }, { leute: LEUTE_FLUSS }, { sx: 130 },
        { w: "*", t: "Das Haus ist trocken. Jetzt kommt die schwierigste Aufgabe: Wer darf wann hinein?" },
        { w: "gs", m: 1, t: "Ich habe einen leeren Wochenplan gezeichnet. Leer! Das ist mir noch nie passiert." },
        { spiel: "wochenplan" },
        { w: "cn", m: 1, t: "Fall gelöst. Alle sechs haben Platz. Und kein Tanz am gleichen Tag wie meine Krimis." },
        { w: "cc", m: 1, t: "Und an zwei Nachmittagen ist das Haus für alle offen. Auch für die Schulkinder. Und für Herrn Huber." },
        { wert: "verstaendnis", warum: "Sweetheart hat alle Wünsche angeschaut und ernst genommen. Am Ende hat jeder etwas abgegeben und alle haben etwas bekommen." },
        { szene: "einweihung" }
      ],

      einweihung: [
        { musik: "fest" },
        { ort: FLUSS, licht: "nacht" },
        { leute: [{ wer: "gs", x: 250, b: 2 }, { wer: "dv", x: 360, b: 2 }, { wer: "cc", x: 470, b: 3, flip: true }, { wer: "bb", x: 590, b: 1 }, { wer: "cn", x: 710, b: 1, flip: true }] }, { sx: 130 },
        { w: "*", t: "Samstagabend. Am Bootshaus hängen Laternen. Auf die Tür hat Dough Vinci den Wochenplan gemalt. Er sieht aus wie ein Regenbogen mit Uhrzeiten." },
        { w: "*", t: "Herr Huber sitzt auf dem Steg und hat sein Boot frisch gestrichen. Die Schulkinder haben ihren Tisch mit Schublade für Radiergummis." },
        { w: "bb", m: 1, t: function (m, g) { return bbFreund(g) ? "Weisst du noch, die Murmelbahn? Seit damals frage ich mich nicht mehr, ob ich dazugehöre." : g.draussen ? "Heute war ich von Anfang an dabei. Ganz. Das fühlt sich gut an." : "Eine Werkstatt für alle. Und ich bin mittendrin. Wer hätte das gedacht."; } },
        { w: "cc", m: 1, t: function (m, g) { return mutGeholfen(g) ? "Am Flohmarkt warst du für mich da. Heute warst du für alle da." : g.mut === "weg" && g.mut_repariert ? "Am Flohmarkt hast du zuerst weggeschaut. Heute warst du der Erste, der an alle gedacht hat. Menschen können sich ändern. Kekse auch." : "Du hast heute an alle gedacht, Darling. Sogar an die, die nicht laut waren."; } },
        { w: "gs", m: 1, t: function (m, g) { return g.gerecht === "sagen" || g.gerecht === "fragen" ? "Gleich ist nicht immer gerecht. Das habe ich von dir gelernt. Und heute nochmal." : "Weisst du, was ich heute gelernt habe? Der beste Plan ist der, auf dem alle draufstehen."; } },
        { w: "dv", m: 1, t: function (m, g) { return g.zaehlt_wahrheit ? "Und Biscoff und ich haben vorhin zusammen gelacht. Über ein Bild, das umgefallen ist. Danke, dass du ehrlich warst." : g.entschuldigung ? "Ich habe übrigens gefragt, bevor ich die Farben für die Tür genommen habe. Deine. Siehst du? Neuer Dough Vinci." : "Die Tür ist mein bestes Bild. Weil ihr alle drauf seid."; } },
        { w: "cn", m: 1, t: "Ich habe einen Witz für heute. Warum ist das Bootshaus so glücklich? … Weil endlich alle im gleichen Boot sitzen." },
        { w: "*", t: "Diesmal lachen alle. Sogar Herr Huber." },
        { w: "sh", p: "herz", t: function (m, g) { var n = erlebt().length; return (n >= 3 ? "Ich habe so viel erlebt. Ich habe Fehler gemacht und manche wiedergutgemacht. " : "") + (g.ichwichtig_buehne ? "Und heute habe ich gleich am Anfang gesagt, was ich mir wünsche. " : "") + "Ich glaube, ich weiss jetzt, was wirklich zählt: dass niemand draussen bleibt. Auch ich nicht."; } },
        { wert: "dankbarkeit", warum: "Jeder hat mit seiner Stärke geholfen: Plan, Spürnase, Erfindung, Farbe, Takt. Und Sweetheart mit seinem Zuhören. Alleine hätte es keiner geschafft." },
        { szene: "augen" }
      ],

      augen: [
        { musik: "ruhig" },
        { augen: {
          titel: "Ein Haus, sechs Freunde. Was haben sie heute erlebt?",
          seiten: [
            ["gs", 3, "Ich wollte ein Café. Ich habe gelernt, dass ein Plan nicht perfekt ist, wenn nur ich darin vorkomme."],
            ["dv", 0, "Ich habe nur an mein Licht gedacht. Dass Choc Noir Ruhe braucht, habe ich gar nicht gesehen. Jetzt male ich am Morgen und er liest am Nachmittag."],
            ["cc", 0, "Am Anfang war ich traurig, dass ich nicht jeden Tag tanzen darf. Aber zwei Vormittage mit allen sind schöner als jeden Tag allein."],
            ["bb", 1, "Ich habe für Kuchen gestimmt und dabei meine eigene Werkstatt vergessen. Manchmal denke ich nicht zu Ende. Aber diesmal haben die anderen für mich mitgedacht."],
            ["cn", 2, "Ich habe Spuren gesammelt. Die wichtigste Spur war: Jeder hatte recht. Nur nicht allein."],
            ["sh", "denkt", function (m) { return m.weg === "fuermich" ? "Ich wollte das Haus zuerst nur für mich. Das war nicht schlimm. Wichtig war, dass ich danach wieder an alle gedacht habe." : "Ich hatte Angst, dass der Streit unsere Freundschaft kaputt macht. Aber Streit kann auch ein Anfang sein, wenn man danach zuhört."; }]
          ],
          schluss: "Was wirklich zählt, ist nicht, wer gewinnt. Sondern dass alle gesehen werden. Auch die, die nicht laut sind. Auch man selbst."
        } },
        { szene: "schluss" }
      ],

      schluss: [
        { musik: "fest" },
        { tagebuch: {
          text: function (m) {
            var a = { abstimmen: "Zuerst haben wir abgestimmt. Das Café hat gewonnen, aber fast alle waren traurig. Dann haben wir geteilt.",
              teilen: "Ich habe vorgeschlagen, die Woche zu teilen. Gold Standard hat gesagt, es sei der schönste Plan, den er nicht selbst gemacht hat.",
              fragen: "Ich habe Herrn Huber und die Schulkinder gefragt. Sie waren die Leisesten, aber sie hatten die wichtigsten Wünsche.",
              fuermich: "Zuerst wollte ich das Haus nur für mich. Choc Noir hat gesagt, ich klinge wie alle. Er hatte recht. Dann haben wir geteilt.",
              zuerst: "Ich habe gesagt: Zuerst reparieren, dann reden. Beim Arbeiten haben wir uns schon fast nicht mehr gestritten." }[m.weg] || "";
            var n = erlebt().length;
            return "Heute haben wir zusammen das alte Bootshaus gerettet. Jeder hat etwas anderes gewollt. " + a +
              " Herr Huber hat mir verraten, wie das alte Ventil aufgeht. Weil ich zugehört habe." +
              (n ? " Wenn ich in mein Tagebuch schaue, sehe ich " + (n + 1) + " Abenteuer. In keinem war ich perfekt. Aber in allen habe ich etwas verstanden." : " Mein Tagebuch fängt gerade erst an. Ich bin gespannt, was ich noch alles erlebe.");
          },
          auswahl: [
            "Die Mehrheit hat nicht immer recht.",
            "Jeder Wunsch zählt, meiner auch.",
            "Die Leisen haben oft die wichtigsten Wünsche.",
            "Zusammen schafft man, was keiner allein kann.",
            "Ein grosses Herz heisst nicht, alles richtig zu machen."
          ]
        } },
        { ende: 1 }
      ]
    }
  });
})();
