/* =====================================================================
   DARLINGS – «Sweetheart – Ein Herz voller Mut»: the story, part 1 of 4

   This file holds the frame of the story: the names, the eight
   experiences of the heart, the bag, where everybody normally is, the
   compliment at the end and the four festivals. The ten chapters are in
   spiel-the-sweetheart-kapitel-a.js (00–03), -b.js (04–06) and -c.js
   (07–09). The game itself (walking, drawing, the dialogue box) is in
   spiel-the-sweetheart.js.

   How a conversation is written (a list of steps):
     { w: "dv", m: 1, t: "…" }        someone speaks. w = who (sh, cc, cn, bb, dv, gs,
                                      or "*" for the storyteller), m = which of the four
                                      faces (0 to 3). For Sweetheart: p = his pose.
     { wahl: [ { t, wenn, herz, tun } ] }
                                      the player chooses. wenn = only offered if true,
                                      herz = only offered once that experience is in the
                                      heart (shown with a ♥), tun = what happens then.
                                      schleife: true shows the choices again afterwards
                                      (raus: true leaves). frage = the question shown.
     { setze: { name: value } }       remember something
     { plus: "wir" }                  count towards one of the four festivals
                                      (glanz, wir, frei, klein); never shown as a score
     { wenn: test, dann: [], sonst: [] }
     { nimm: "kaffee" } / { gib: "kaffee" }   into the bag / out of the bag
     { notiz: ["dv", "Titel", "Text"] }       a line for the Inspirationsbuch
     { stueck: "mut", t: "…" }        an experience for the heart
     { kapitel: 4 }                   the next chapter begins
     { spiel: "golden-standard", t, ja }   offers another DARLINGS game (never needed)
     { zu: "name" }                   carry on with another conversation
     { pose: "denkt" }                Sweetheart keeps a pose (null = normal again)
     { geh: ["cafe", x, y] }          the scene moves somewhere else
     { buch: 1 } { kompliment: 1 } { ende: 1 }   book, compliment builder, ending

   Tests get f (everything remembered so far) and hat("thing") for the bag.

   A chapter (KAPITEL[n]) says: titel, thema, zeit, text for its card, start
   (a conversation that begins at once), leute (who is where, what they say,
   whether a «!» shows), dinge (things to look at), betreten / wache (what
   starts by itself), ziel (the line under «Ziel») and vorspul (the memories
   a jump to a later chapter starts with).
   ===================================================================== */
(function () {
  "use strict";

  var NAMEN = { sh: "Sweetheart", cc: "Charming Churro", cn: "Choc Noir", bb: "Biscoff Break", dv: "Dough Vinci", gs: "Gold Standard" };
  var BILDER = { cc: "charming-churro", cn: "choc-noir", bb: "biscoff-break", dv: "dough-vinci", gs: "golden-standard" };
  var ZEIT = { morgen: "Morgen", nachmittag: "Nachmittag", abend: "Abend", nacht: "Nacht" };

  /* The eight experiences of the heart, in the order they are drawn (two rows of four).
     kann = what Sweetheart can do from then on: it opens answers marked with a ♥. */
  var STUECKE = [
    { id: "ehrlichkeit", name: "Ehrlichkeit", farbe: "#86A47C", satz: "Die Wahrheit sagen, auch wenn es schwierig ist.",
      kann: "Sweetheart kann sagen, was er wirklich denkt, und dabei freundlich bleiben. Achte auf Antworten mit ♥." },
    { id: "mitgefuehl", name: "Mitgefühl", farbe: "#D97B8A", satz: "Erkennen, wie es jemandem wirklich geht.",
      kann: "Sweetheart merkt, wenn hinter «Alles bestens» etwas anderes steckt, und kann danach fragen." },
    { id: "verstaendnis", name: "Verständnis", farbe: "#C5604F", satz: "Eine Sache von zwei Seiten ansehen.",
      kann: "Sweetheart kann nachfragen, wie etwas gemeint war, bevor er sich eine Meinung bildet." },
    { id: "fairness", name: "Fairness", farbe: "#DBA946", satz: "An alle denken, nicht nur an die Lautesten.",
      kann: "Sweetheart kann vorschlagen, wie eine Aufgabe oder ein Stück Kuchen gerecht verteilt wird." },
    { id: "verantwortung", name: "Verantwortung", farbe: "#8C6BB1", satz: "Zu dem stehen, was man gesagt und getan hat.",
      kann: "Sweetheart kann einen eigenen Fehler zugeben und anbieten, ihn in Ordnung zu bringen." },
    { id: "grenzen", name: "Grenzen setzen", farbe: "#5E9E9A", satz: "Freundlich Nein sagen dürfen.",
      kann: "Sweetheart kann eine Bitte freundlich ablehnen oder auf später verschieben. Er bleibt trotzdem ein guter Freund." },
    { id: "mut", name: "Mut", farbe: "#749CBE", satz: "Sich etwas trauen, das nicht leicht ist.",
      kann: "Sweetheart traut sich, vor allen etwas zu sagen, auch wenn seine Knie zittern." },
    { id: "zusammenarbeit", name: "Zusammenarbeit", farbe: "#E08A4A", satz: "Gemeinsam schafft man, was allein zu gross ist.",
      kann: "Sweetheart kann Freunde zusammenbringen, damit jeder das tut, was er am besten kann." }
  ];

  var SACHEN = {
    kaffee: "Becher Kaffee", korb: "Kuchenkorb fürs Theater", pinsel: "Dough Vincis Pinsel", wimpel: "Wimpelkette",
    brief_gs: "Einladung «An Gold Standard»", brief_cn: "Einladung «An Choc Noir»", birnen: "Schachtel Glühbirnen",
    protokoll: "Abschrift aus dem Festbuch", essen: "Kiste mit Festessen", tee: "Tasse Tee", notizbuch: "Choc Noirs Notizbuch"
  };

  var KAPITEL = [], REDEN = {}, DINGE = [], VORRANG = [];
  var AUTO = { "1": [], "2": [], "3": [] };
  var AUTOKOMP = { "1": [0, "muehe", 0], "2": [2, "schleife", 1], "3": [1, "hilfe", 2] };
  var M = 1.1;                                     // town positions are given on the painted map and enlarged by this
  function stadt(x, y, more) { var o = more || {}; o.ort = "stadt"; o.x = x * M; o.y = y * M; return o; }
  function platz(ort, x, y, more) { var o = more || {}; o.ort = ort; o.x = x; o.y = y; return o; }

  /* ---------- where everybody is when a chapter says nothing else ---------- */
  var DAHEIM = {
    gs: function () { return platz("cafe", 160, 454, { theke: true, rede: "gs_ruhe" }); },
    dv: function () { return platz("festplatz", 322, 478, { b: 1, rede: "dv_ruhe" }); },
    cn: function () { return platz("museum", 250, 322, { rede: "cn_ruhe" }); },
    bb: function () { return platz("festplatz", 652, 450, { sitz: true, rede: "bb_ruhe" }); },
    cc: function () { return platz("theater", 470, 392, { rede: "cc_ruhe" }); }
  };
  function wo(id, k, f, hat) {
    var kap = KAPITEL[k], fn = kap && kap.leute && kap.leute[id], at = fn ? fn(f, hat) : DAHEIM[id](f, hat);
    if (!at) return null;
    for (var i = 0; i < VORRANG.length; i++) {      // a side story that concerns this friend comes first
      var name = VORRANG[i](id, k, f, hat);
      if (name) { at.rede = name; at.neu = true; break; }
    }
    return at;
  }
  function dinge(k, f, hat) {
    var out = [], kap = KAPITEL[k];
    (kap.dinge || []).concat(DINGE).forEach(function (d) {
      if (d.da && !d.da(f, hat, k)) return;
      out.push({ id: d.id, ort: d.ort, x: d.x, y: d.y, name: typeof d.name === "function" ? d.name(f, hat, k) : d.name,
                 rede: typeof d.rede === "function" ? d.rede(f, hat, k) : d.rede, neu: d.neu ? !!d.neu(f, hat, k) : false, bild: d.bild || "", bildSrc: d.bildSrc || "", hoch: d.hoch || 0 });
    });
    return out;
  }
  function betreten(ort, k, f, hat) {
    var kap = KAPITEL[k];
    return (kap.betreten && kap.betreten(ort, f, hat)) || null;
  }
  /* What starts by itself while walking around. Two safety nets come first, so that a story that was left
     in the middle (for example to play another DARLINGS game) always finds its way again: a chapter's opening
     scene is played if it has not been seen, and a finished chapter leads on to the next one. */
  function wache(ort, k, f, x, y, hat) {
    var kap = KAPITEL[k];
    if (kap.start && !f["auftakt_" + k]) { f["auftakt_" + k] = true; return kap.start; }
    if (kap.fertig && kap.fertig(f) && KAPITEL[k + 1]) return [{ kapitel: k + 1 }];
    return (kap.wache && kap.wache(ort, f, x, y, hat)) || null;
  }
  function ziel(k, f, hat) {
    if (hat("kaffee")) return "Bring Biscoff Break den Kaffee.";
    return KAPITEL[k].ziel(f, hat);
  }

  /* What the game draws depending on the story. */
  function zeig(name, k, f, hat) {
    if (name === "pinsel") return f.sq_pinsel === 1;
    if (name === "kreideplan") return k === 3 && !f.k3_fertig;
    if (name === "sturm") return k === 8;
    if (name === "regen") return k === 8 && !f.k8_morgen;
    if (name === "lichter") return k === 6 || (!!f.b_lichter && k < 8);
    return false;
  }
  function wand(k, f) { return f.b_wand || null; }
  function traegt(f, hat) { return hat("korb") || hat("essen") || hat("wimpel"); }

  /* ---------- the four festivals: every one of them is a good one ---------- */
  var FESTE = {
    glanz: { name: "Das glanzvolle Fest", text: "Ein riesiges Wandbild, eine Bühne voller Lichter, ein Buffet bis zum Brunnen: So prächtig war das DARLINGS-Fest noch nie. Sweetheart hat dafür sehr viel selbst getragen. Beim Feuerwerk sitzt er endlich einmal still, und alle stossen auf ihn an." },
    wir: { name: "Das Fest von allen", text: "Jeder hat etwas beigetragen, und man sieht es: Kein Wimpel hängt wie der andere. An der langen Tafel ist kein Platz leer. Es ist das Fest, bei dem jeder sagen kann: Ein Stück davon ist von mir." },
    frei: { name: "Das Fest, das niemand geplant hat", text: "Fast nichts ist geworden wie auf dem Plan. Das Wandbild hat der Regen mitgemalt, und die Bühne ist dort, wo gerade jemand tanzt. Genau darüber reden alle noch wochenlang: So ein Fest gab es noch nie." },
    klein: { name: "Das kleine Fest", text: "Nicht alles ist fertig geworden, und das ist in Ordnung. Auf einer Decke am Brunnen sitzen sechs Freunde, teilen einen Kuchen und zünden ein paar Laternen an. Kleiner war das Fest noch nie. Gemütlicher auch nicht." }
  };
  function festArt(f) {
    if (FESTE[f.fest_zwang]) return f.fest_zwang;
    if (f.fest) return f.fest;
    var g = f.p_glanz || 0, w = f.p_wir || 0, r = f.p_frei || 0, kl = f.p_klein || 0;
    if (kl >= 2) return "klein";
    if (w >= g && w >= r) return "wir";
    if (r >= g) return "frei";
    return "glanz";
  }

  /* ---------- the compliment builder ---------- */
  var KOMPLIMENT = {
    anfang: ["Ich bewundere an dir,", "Ich finde es besonders schön,", "Mir ist aufgefallen,"],
    mitte: [
      { id: "muehe", t: "wie viel Mühe du dir gibst", wenn: function (f) { return f.f_probe; } },
      { id: "fehler", t: "wie du nach einem Stolperer einfach weitermachst", wenn: function (f) { return f.f_probe; } },
      { id: "mut", t: "wie mutig du auftrittst, auch mit zitternden Knien", wenn: function (f) { return f.f_mut; } },
      { id: "freude", t: "wie viel Freude du anderen schenkst", wenn: function (f) { return f.f_freude; } },
      { id: "mitmachen", t: "wie du alle mitmachen lässt", wenn: function (f) { return f.f_zettel || f.k7_weg === "mitsingen"; } },
      { id: "da", t: "wie du für andere da bist, wenn etwas schiefgeht", wenn: function (f) { return f.k_serviette; } },
      { id: "danke", t: "wie du allen Danke sagst", wenn: function (f) { return f.k_danke; } },
      { id: "fleiss", t: "wie fleissig du übst, auch wenn keiner zuschaut", wenn: function (f) { return f.k_fleiss; } },
      { id: "hilfe", t: "wie du mit anpackst, statt beleidigt zu sein", wenn: function (f) { return f.k6_cc_hilft; } },
      { id: "ehrlich", t: "wie ehrlich du sagst, was du brauchst", wenn: function (f) { return f.k7_stimme_gefragt; } },
      { id: "merken", t: "wie du merkst, wenn es jemandem nicht gut geht", wenn: function (f) { return f.k7_dran; } },
      { id: "schleife", t: "wie schön deine Schleife ist", wenn: function (f) { return !f.f_schleife; } }
    ],
    schluss: ["Das finde ich wirklich besonders.", "Das inspiriert mich.", "Ich hoffe, du weisst, wie wertvoll das ist."]
  };
  /* How well does Sweetheart know her by now? Only what he really did counts. */
  function nah(f) {
    return (f.f_freude ? 1 : 0) + (f.f_mut ? 1 : 0) + (f.f_wunsch ? 1 : 0) + (f.k6_cc_hilft ? 1 : 0) + (f.k7_ehrlich ? 1 : 0) + (f.k7_dran === "ehrlich" ? 1 : 0) + (f.f_probe ? 1 : 0);
  }

  /* ---------- friends when nothing special is going on ---------- */
  REDEN.gs_ruhe = [
    { wahl: [
      { t: "«Einen Kaffee für Biscoff Break, bitte.»", wenn: function (f, hat) { return f.sq_kaffee === 1 && !hat("kaffee"); }, tun: [
        { w: "gs", m: 0, t: "Kommt sofort! … Wo sind nur die Becher? … Ah, hier. Bitte sehr!" },
        { nimm: "kaffee" }
      ] },
      { t: "«Wie läuft es mit dem Festessen?»", tun: [
        { w: "gs", m: 1, t: function (f) { return f.ende ? "Bestens! Und diesmal stimmt es sogar." : f.c_weg === "abgenommen" ? "Gut, gut. Solange du in der Nähe bist, kann ja nichts schiefgehen!" : "Viel besser, seit ich eine Liste habe. Und manchmal frage ich sogar jemanden."; } }
      ] }
    ] }
  ];
  REDEN.dv_ruhe = [ { w: "dv", m: 1, t: function (f) { return f.ende ? "Ich male dich und Charming Churro. Abstrakt natürlich. Ihr seid zwei Kringel." : "Pssst. Ein Genie denkt nach. Sieht aus wie Nichtstun, ist aber Arbeit."; } } ];
  REDEN.cn_ruhe = [ { w: "cn", m: 1, t: function (f) { return f.ende ? "Ich habe heute Abend nichts kontrolliert. Es ist trotzdem nichts passiert. Bemerkenswert." : "Alles ruhig im Museum. So mag ich es."; } } ];
  REDEN.bb_ruhe = [ { w: "bb", m: 1, t: function (f) { return f.ende ? "Sweetheart! Als Nächstes sage ich an: den schönsten Abend des Jahres. Hab ich das gut gesagt?" : "Die Limmat glitzert heute schön. Setz dich ruhig dazu, wenn du magst."; } } ];
  REDEN.cc_ruhe = [ { w: "cc", m: 1, t: function (f) { return f.ende ? "Sweetheart! Bleib ruhig sitzen und schau zu. Und am Schluss tanzt du mit!" : "Eins, zwei, drei, Drehung … Oh, hallo Sweetheart! Ich übe. Nachher habe ich mehr Zeit, ja?"; } } ];

  /* ---------- Sweetheart's room, and his bench on the Festplatz ---------- */
  REDEN.z_buch = [
    { w: "*", t: "Auf dem Pult liegt Sweethearts Inspirationsbuch. Für jeden Freund hat er eine Seite." },
    { buch: 1 }
  ];
  REDEN.z_fenster = [
    { pose: "denkt" },
    { w: "*", t: "Sweetheart lehnt sich ans Fenster und schaut über die Dächer. Hier darf er einfach nur da sein." },
    { w: "sh", p: "denkt", t: function (f) { return f.s_grenzen ? "Ich muss nicht überall gleichzeitig sein. Es reicht, wenn ich dort ganz da bin, wo ich gerade bin." : "So viel ist los in der Stadt. Kurz durchatmen. Dann gehe ich wieder hinaus."; } },
    { pose: null }
  ];
  DINGE.push({ id: "z_buch", ort: "zimmer", x: 430, y: 490, name: "ins Inspirationsbuch schauen", rede: "z_buch" });
  DINGE.push({ id: "z_fenster", ort: "zimmer", x: 150, y: 470, name: "ans Fenster setzen", rede: "z_fenster" });
  DINGE.push({ id: "bank", ort: "festplatz", x: 590, y: 492, name: "auf die Bank setzen und nachdenken",
    da: function (f, hat, k) { return k >= 1 && !!REDEN["bank_" + k]; },
    rede: function (f, hat, k) { return "bank_" + k; },
    neu: function (f, hat, k) { return false; } });

  /* ---------- little stories on the side ---------- */
  /* The lost brush: Dough Vinci misses his favourite brush from chapter 3 on. It lies in the museum. */
  REDEN.sq_pinsel_fund = [
    { w: "*", t: "Hinter der Säule liegt ein Pinsel mit rosa Spitze." },
    { w: "sh", p: "jubelt", t: "Dough Vincis Lieblingspinsel! Den sucht er doch schon ewig." },
    { nimm: "pinsel" }, { setze: { sq_pinsel: 2 } }
  ];
  REDEN.sq_pinsel_da = [
    { gib: "pinsel" }, { setze: { sq_pinsel: 3 } },
    { w: "dv", m: 1, t: "Mein Pinsel! Wo war er? … Hinter der Säule im Museum. Natürlich. Danke, Sweetheart!" },
    { w: "dv", m: 0, t: "Weisst du, über den freue ich mich mehr als über jedes Lob. Aber sag das niemandem." },
    { notiz: ["dv", "Dankbarkeit", "Über seinen alten Pinsel freut er sich mehr als über jedes Lob."] }
  ];
  DINGE.push({ id: "sq_pinsel", ort: "museum", x: 742, y: 372, name: "etwas aufheben", rede: "sq_pinsel_fund",
    da: function (f) { return f.sq_pinsel === 1; }, neu: function () { return true; } });
  VORRANG.push(function (id, k, f, hat) { return id === "dv" && hat("pinsel") ? "sq_pinsel_da" : null; });

  /* A coffee for Biscoff Break: a small promise that can be forgotten, and kept late. */
  REDEN.sq_kaffee_da = [
    { gib: "kaffee" }, { setze: { sq_kaffee: 2 } },
    { w: "bb", m: 1, t: function (f) { return f.sq_kaffee_spaet ? "Der Kaffee! Ich dachte schon, du hättest mich vergessen. Danke, dass du doch noch gekommen bist." : "Frischer Kaffee! Danke, Sweetheart. Den verschütte ich nicht. Wahrscheinlich."; } },
    { wenn: function (f) { return f.sq_kaffee_spaet; }, dann: [
      { w: "sh", p: "entschuldigt", t: "Entschuldige, dass es so lange gedauert hat. Versprochen ist versprochen." },
      { w: "bb", m: 0, t: "Spät gehalten ist auch gehalten." }
    ] }
  ];
  VORRANG.push(function (id, k, f, hat) { return id === "bb" && hat("kaffee") ? "sq_kaffee_da" : null; });

  /* Who is the unknown helper? Small kind things happen in town at night. Three clues, then the answer in chapter 6. */
  REDEN.sq_helfer_1 = [
    { w: "*", t: "Die Blumen am Brunnen sind frisch gegossen. Dabei hat es seit Tagen nicht geregnet." },
    { w: "sh", p: "denkt", t: "Wer giesst hier, bevor alle aufstehen? Auf dem Rand liegt ein dunkler Krümel. Schokolade?" },
    { setze: { sq_h1: true } }
  ];
  REDEN.sq_helfer_2 = [
    { w: "*", t: "Das wacklige Regal ist geflickt. Mit sehr geraden Nägeln, alle im gleichen Abstand." },
    { w: "sh", p: "denkt", t: "Das war jemand, der es sehr genau nimmt. Und der nichts davon erzählt." },
    { setze: { sq_h2: true } }
  ];
  REDEN.sq_helfer_3 = [
    { w: "*", t: "In einem Buch steckt ein Zettel: «Zurückgebracht für B. B., der es vergessen hätte. Keine Ursache.»" },
    { w: "sh", p: "denkt", t: "Jemand bringt heimlich Biscoff Breaks Bücher zurück. Die Schrift ist ganz gerade." },
    { setze: { sq_h3: true } }
  ];
  DINGE.push({ id: "sq_h1", ort: "festplatz", x: 262, y: 440, name: "die Blumen ansehen", rede: "sq_helfer_1",
    da: function (f, hat, k) { return k >= 2 && k <= 6 && !f.sq_h1; }, neu: function () { return true; } });
  DINGE.push({ id: "sq_h2", ort: "werkstatt", x: 706, y: 262, name: "das Regal ansehen", rede: "sq_helfer_2",
    da: function (f, hat, k) { return k >= 3 && k <= 6 && !f.sq_h2; }, neu: function () { return true; } });
  DINGE.push({ id: "sq_h3", ort: "bibliothek", x: 150, y: 262, name: "den Zettel im Buch lesen", rede: "sq_helfer_3",
    da: function (f, hat, k) { return k >= 3 && k <= 6 && !f.sq_h3; }, neu: function () { return true; } });

  /* For ?kapitel=N: begin at a later chapter, with the memories of one way through the earlier ones. */
  function springe(S, k, pfad) {
    for (var i = 0; i < k; i++) if (KAPITEL[i].vorspul) KAPITEL[i].vorspul(S.f, pfad, S);
    S.k = k;
    var kap = KAPITEL[k];
    if (kap.ort) { S.ort = kap.ort[0]; S.x = kap.ort[1]; S.y = kap.ort[2]; }
    else { S.ort = "stadt"; S.x = 640 * M; S.y = 1000 * M; }
  }

  window.SWEETHEART_GESCHICHTE = {
    NAMEN: NAMEN, BILDER: BILDER, ZEIT: ZEIT, STUECKE: STUECKE, SACHEN: SACHEN, KAPITEL: KAPITEL, REDEN: REDEN, DINGE: DINGE, VORRANG: VORRANG,
    KOMPLIMENT: KOMPLIMENT, FESTE: FESTE, AUTO: AUTO, AUTOKOMP: AUTOKOMP,
    wo: wo, dinge: dinge, betreten: betreten, wache: wache, ziel: ziel, zeig: zeig, wand: wand, traegt: traegt, festArt: festArt, nah: nah, springe: springe,
    stadt: stadt, platz: platz,
    /* MINI = the short version (prologue and chapter 1, own save). Since 2026-12-04 the cookie card
       opens the whole story too, so it is switched off; KARTE (?mini=1) only means «opened from the
       cookie card»: the back links then lead to the cookies instead of DARLINGS World. */
    MINI: false,
    KARTE: /[?&]mini=1(?:&|$)/.test(window.location.search)
  };
})();
