/* =====================================================================
   DARLINGS – «Sweetheart – Ein Herz voller Mut»: the story, part 2 of 4
   Chapters 00 to 03 (the first day). How the steps are written is
   explained at the top of spiel-the-sweetheart-geschichte.js.
   ===================================================================== */
(function () {
  "use strict";
  var G = window.SWEETHEART_GESCHICHTE;
  if (!G) return;
  var R = G.REDEN, K = G.KAPITEL, stadt = G.stadt, platz = G.platz;

  /* =====================================================================
     00  Sprachlos
     ===================================================================== */
  K[0] = {
    titel: "Sprachlos", fertig: function (f) { return !!f.prolog; }, thema: "Vorspiel · Mut", zeit: "morgen",
    text: "In drei Tagen feiern die DARLINGS ihr grosses Fest. Vor dem Theater steht Charming Churro. Sweetheart möchte ihr schon so lange etwas Schönes sagen. Heute traut er sich. Vielleicht.",
    leute: {
      cc: function () { return stadt(990, 482, { rede: "prolog", neu: true }); }
    },
    ziel: function () { return "Geh zu Charming Churro vor dem Theater und sprich sie an (Leertaste)."; },
    vorspul: function (f) { f.prolog = true; }
  };
  R.prolog = [
    { w: "*", t: "Sweetheart nimmt all seinen Mut zusammen." },
    { w: "sh", p: "erroetet", t: "H-hallo, Charming Churro! Ich wollte dir sagen … du bist … also …" },
    { w: "cc", m: 0, t: "Ja, Sweetheart?" },
    { w: "sh", p: "verwirrt", t: "… Die Wörter sind weg. Schon wieder." },
    { w: "cc", m: 1, t: "Das macht nichts! Weisst du was? In drei Tagen ist das Fest. Sag es mir dort, nach meinem Auftritt." },
    { w: "cc", m: 0, t: "Jetzt muss ich zur Probe. Bis bald!" },
    { setze: { prolog: true, b_wand: "skizze" } },
    { w: "*", t: "Sweetheart drückt sein Herz an sich. Drei Tage. Wo findet man bis dahin die richtigen Worte?" },
    { w: "sh", p: "denkt", t: "Vielleicht finde ich sie, wenn ich beim Fest mithelfe. Alle bereiten etwas vor. Ich schaue einfach genau hin." },
    { kapitel: 1 }
  ];

  /* =====================================================================
     01  Ein ganz besonderer Tag
     ===================================================================== */
  function k1_alle(f) { return f.k1_gs && f.k1_cn && f.k1_bb && f.k1_cc && f.a_fertig; }
  K[1] = {
    titel: "Ein ganz besonderer Tag", fertig: function (f) { return !!f.k1_ende; }, thema: "Festvorbereitungen · Neugier", zeit: "morgen",
    text: "Die ganze Stadt bereitet das DARLINGS-Fest vor. Jeder hat einen Plan. Besuche alle fünf Freunde und finde heraus, was sie vorhaben. Ein gelbes ! zeigt dir, wo jemand auf dich wartet.",
    leute: {
      gs: function (f) { return platz("cafe", 160, 454, { theke: true, rede: "k1_gs", neu: !f.k1_gs }); },
      cn: function (f) { return platz("museum", 560, 440, { rede: "k1_cn", neu: !f.k1_cn }); },
      cc: function (f) { return platz("theater", 470, 392, { tanzt: !f.k1_cc, rede: "k1_cc", neu: !f.k1_cc }); },
      bb: function (f) { return f.k1_bb ? platz("festplatz", 652, 450, { sitz: true, rede: "k1_bb" }) : platz("festplatz", 470, 520, { b: 3, rede: "k1_bb", neu: true }); },
      dv: function (f) { return platz("festplatz", 322, 478, { b: f.a_fertig ? 1 : 0, rede: "a_dv", neu: !f.a_fertig && !f.a_gesehen }); }
    },
    dinge: [
      { id: "a_bild", ort: "festplatz", x: 258, y: 552, name: "die Skizze genau ansehen", rede: "a_bild", da: function (f) { return f.a_gesehen; }, neu: function (f) { return !f.a_fertig && !(f.a_farben && f.a_formen && f.a_ecke); } },
      { id: "t_zettel", ort: "theater", x: 262, y: 440, name: "den Zettel an der Pinnwand lesen", rede: "t_zettel", neu: function (f) { return !f.f_zettel; } }
    ],
    wache: function (ort, f) { return k1_alle(f) && !f.k1_ende ? "k1_ende" : null; },
    ziel: function (f) {
      var offen = [];
      if (!f.k1_gs) offen.push("Gold Standard im Café");
      if (!f.k1_cn) offen.push("Choc Noir im Kunstmuseum");
      if (!f.k1_cc) offen.push("Charming Churro im Theater");
      if (!f.k1_bb) offen.push("Biscoff Break auf dem Festplatz");
      if (!f.a_fertig) offen.push("Dough Vinci auf dem Festplatz (er will deine ehrliche Meinung)");
      return "Finde heraus, was alle fürs Fest planen. Noch nicht besucht: " + offen.join(", ") + ".";
    },
    vorspul: function (f, pfad) {
      f.k1_gs = f.k1_cn = f.k1_bb = f.k1_cc = f.a_fertig = f.a_gesehen = f.k1_ende = true; f.b_wand = "skizze"; f.s_ehrlichkeit = true; f.k_fleiss = true; f.k_danke = true;
      f.b_wimpel = pfad === "3" ? "schief" : "gerade"; f.a_weg = pfad === "2" ? "ehrlich" : "ecke";
      if (pfad === "1") { f.f_freude = true; f.p_wir = 1; } else if (pfad === "2") f.p_glanz = 1; else f.p_frei = 1;
    }
  };
  R.k1_gs = [
    { wenn: function (f) { return !f.k1_gs; }, dann: [
      { w: "gs", m: 1, t: "Sweetheart! Rate, wer das Festessen macht. Ich! Kuchen, Saft, Suppe, alles." },
      { w: "gs", m: 0, t: "Hier ist meine Liste. Siebenundvierzig Punkte. Bei vierzig steht: «Liste kontrollieren»." },
      { w: "sh", p: "hoert-zu", t: "Das ist viel für einen allein." },
      { w: "gs", m: 1, t: "Ach was! Ich schaffe das. Ich schaffe immer alles. Übrigens: Charming Churro hat mir heute fürs Frühstück gedankt. Sie sagt jedem Danke, sogar dem Geschirrspüler." },
      { setze: { k1_gs: true, k_danke: true } },
      { notiz: ["gs", "Einsatz", "Er gibt sich unglaublich viel Mühe, damit es allen gut geht."] }
    ], sonst: [ { zu: "gs_ruhe" } ] }
  ];
  R.k1_cn = [
    { wenn: function (f) { return !f.k1_cn; }, dann: [
      { w: "cn", m: 0, t: "Sweetheart. Du kommst wegen des Fests. Gut. Jemand muss den Überblick behalten. Das bin ich." },
      { w: "cn", m: 1, t: "Ich habe den Festplan mit Kreide an die Mauer am Festplatz geschrieben. Wer macht was, und wann. So sieht ihn jeder." },
      { w: "sh", p: "spricht", t: "Und was machst du am Fest am liebsten?" },
      { w: "cn", m: 2, t: "Ich? Ich passe auf, dass es stattfindet. … Die Frage hat mir noch niemand gestellt." },
      { setze: { k1_cn: true } },
      { notiz: ["cn", "Überblick", "Er sorgt dafür, dass alles klappt. Was er selbst am Fest mag, hat ihn noch niemand gefragt."] }
    ], sonst: [ { zu: "cn_ruhe" } ] }
  ];
  R.k1_cc = [
    { wenn: function (f) { return !f.k1_cc; }, dann: [
      { w: "*", t: "Charming Churro dreht sich über die Bühne. Bei der dritten Drehung bleibt sie stehen." },
      { w: "cc", m: 1, t: "Sweetheart! Du kommst genau richtig, ich brauche eine Pause. Am Fest tanze ich und singe den Schlusstanz." },
      { setze: { k1_cc: true } },
      { wahl: [
        { t: "«Was magst du am Auftreten am liebsten?»", tun: [
          { w: "cc", m: 1, t: "Den Moment, bevor der Vorhang aufgeht. Alle halten den Atem an. Und dann lachen sie zusammen!" },
          { setze: { f_freude: true } },
          { notiz: ["cc", "Freude", "Am liebsten mag sie den Moment, in dem alle zusammen lachen."] },
          { w: "cc", m: 0, t: "Das fragt sonst kaum jemand. Die meisten sagen nur: schöne Schleife." }
        ] },
        { t: "«Deine Schleife sieht heute hübsch aus.»", tun: [
          { w: "cc", m: 0, t: "Danke. Die sitzt jeden Tag gleich, weisst du." },
          { w: "sh", p: "verwirrt", t: "Das war wohl nicht das, was sie hören wollte." }
        ] },
        { t: "«Ich will dich nicht stören. Viel Glück!»", tun: [
          { w: "cc", m: 1, t: "Du störst nie. Komm einmal zur Probe, wenn du magst!" }
        ] }
      ] }
    ], sonst: [ { zu: "cc_ruhe" } ] }
  ];
  R.t_zettel = [
    { w: "*", t: "An der Pinnwand hängt ein Zettel mit geschwungener Schrift:" },
    { w: "*", t: "«Schlusstanz am Fest: Alle dürfen mitmachen! Auch wer zwei linke Füsse hat. C. C.»" },
    { setze: { f_zettel: true } },
    { notiz: ["cc", "Mitmachen", "Bei ihrem Schlusstanz dürfen alle mitmachen, auch wer zwei linke Füsse hat."] }
  ];
  /* Biscoff Break and the bunting: do it for him, let him do it, or do it together? */
  R.k1_bb = [
    { wenn: function (f) { return !f.k1_bb; }, dann: [
      { w: "*", t: "Biscoff Break steht mitten auf dem Platz, eingewickelt in eine Wimpelkette." },
      { w: "bb", m: 3, t: "Oh, hallo Sweetheart! Ich hänge die Wimpel auf. Also … gleich. Sobald ich wieder herausfinde." },
      { w: "bb", m: 0, t: "Das ist meine Aufgabe fürs Fest. Meine einzige. Ich möchte sie richtig gut machen." },
      { wahl: [
        { t: "«Gib her, ich mache das schnell für dich.»", tun: [
          { w: "*", t: "Sweetheart wickelt ihn aus und hängt die Wimpel auf. Schnurgerade. In fünf Minuten ist alles fertig." },
          { w: "bb", m: 2, t: "Oh. Schön gerade. … Dann habe ich jetzt wohl nichts mehr zu tun." },
          { setze: { b_wimpel: "gerade", k1_wimpel: "abgenommen" } }, { plus: "glanz" }
        ] },
        { t: "«Ich halte die Leiter. Du hängst sie auf, wie DU es schön findest.»", tun: [
          { pose: "steht" },
          { w: "*", t: "Biscoff Break steigt hinauf. Die Kette hängt am Ende etwas schief. Dafür hat er an jede Lampe eine Schleife gebunden." },
          { pose: null },
          { w: "bb", m: 1, t: "Schau! Schief, aber fröhlich. Wie ich!" },
          { setze: { b_wimpel: "schief", k1_wimpel: "zutrauen" } }, { plus: "frei" }
        ] },
        { t: "«Wie stellst du es dir vor? Dann machen wir es zusammen.»", tun: [
          { w: "bb", m: 1, t: "Von der Laterne zum Brunnen und zurück! Du hältst das eine Ende, ich das andere." },
          { pose: "jubelt" },
          { w: "*", t: "Zu zweit geht es schnell. Zweimal fällt die Kette herunter. Beide Male lachen sie." },
          { pose: null },
          { setze: { b_wimpel: "gerade", k1_wimpel: "zusammen" } }, { plus: "wir" }
        ] }
      ] },
      { setze: { k1_bb: true } },
      { w: "bb", m: 0, t: "Du, ich kenne übrigens jeden in der Stadt. Wenn du mal wissen willst, was irgendwo los ist: Frag mich!" },
      { notiz: ["bb", "Herzlichkeit", "Er kennt jeden in der Stadt und freut sich über jeden. Dinge fallen ihm herunter, Leute nie."] }
    ], sonst: [ { zu: "bb_ruhe" } ] }
  ];
  /* Dough Vinci's sketch for the mural: an honest opinion, please. */
  R.a_start = [
    { w: "dv", m: 1, t: "Sweetheart! Bleib stehen! Du siehst die Skizze für das grösste Wandbild aller Zeiten!" },
    { w: "dv", m: 0, t: "Choc Noir hat mir die Mauer fürs Fest gegeben. Na? Sei ehrlich. Genial, oder?" },
    { setze: { a_gesehen: true } },
    { w: "*", t: "Hm. Die Skizze ist sehr … wild. Sweetheart weiss nicht recht, ob sie ihm gefällt." },
    { w: "sh", p: "denkt", t: "Ich schaue sie mir zuerst genau an. Die Skizze ist gleich hier an der Mauer." }
  ];
  R.a_bild = [
    { wahl: [
      { t: "Die Farbkleckse am Rand ansehen.", wenn: function (f) { return !f.a_farben; }, tun: [ { zu: "a_farben" } ] },
      { t: "Den Wirbel in der Mitte ansehen.", wenn: function (f) { return !f.a_formen; }, tun: [ { zu: "a_formen" } ] },
      { t: "Die Ecke unten rechts ansehen.", wenn: function (f) { return !f.a_ecke; }, tun: [ { zu: "a_ecke" } ] },
      { t: "Genug gesehen.", tun: [] }
    ], frage: "Wohin schaust du?" }
  ];
  R.a_farben = [
    { w: "*", t: "Neben der Skizze hat er Farben ausprobiert: Orange neben Violett, Grün neben Rosa. Das beisst sich fast. Aber es leuchtet!" },
    { setze: { a_farben: true } }, { zu: "a_bild" }
  ];
  R.a_formen = [
    { w: "*", t: "In der Mitte dreht sich ein grosser Wirbel, wie die Limmat bei Wind. Da steckt Bewegung drin." },
    { setze: { a_formen: true } }, { zu: "a_bild" }
  ];
  R.a_ecke = [
    { w: "*", t: "Unten rechts, ganz klein: sechs runde Gesichter. Sind das … die DARLINGS?" },
    { setze: { a_ecke: true } },
    { notiz: ["dv", "Freundschaft", "In seinem wildesten Bild hat er ganz klein seine Freunde versteckt."] }, { zu: "a_bild" }
  ];
  R.a_dv = [
    { wenn: function (f) { return !f.a_gesehen; }, dann: [ { zu: "a_start" } ] },
    { wenn: function (f) { return f.a_fertig; }, dann: [
      { w: "dv", m: 1, t: "Ich fange gleich mit der Farbe an. Tritt zurück, Kunst spritzt!" }
    ], sonst: [
      { wahl: [
        { t: "«Das wird das schönste Bild der Welt!»", wenn: function (f) { return !f.a_alles; }, tun: [
          { w: "dv", m: 1, t: "Ich weiss!" },
          { w: "dv", m: 0, t: "… Was genau gefällt dir denn?" },
          { w: "sh", p: "verwirrt", t: "Äh … alles?" },
          { w: "dv", m: 2, t: "Alles. Hm. Das sagen alle. Schau es dir ruhig nochmals an." },
          { setze: { a_alles: true } }
        ] },
        { t: "«Das gefällt mir überhaupt nicht.»", wenn: function (f) { return !f.a_grob; }, tun: [
          { w: "dv", m: 3, t: "Überhaupt nicht?" },
          { w: "dv", m: 2, t: "… Gut. Ist ja Geschmackssache." },
          { w: "*", t: "Er dreht sich zur Mauer. Ehrlich war das. Aber war es auch freundlich?" },
          { setze: { a_grob: true } },
          { wahl: [
            { t: "«Entschuldige. Das war zu grob. Darf ich nochmals genau hinschauen?»", tun: [
              { w: "sh", p: "entschuldigt", t: "Ich habe gesprochen, bevor ich richtig geschaut habe." },
              { w: "dv", m: 0, t: "… Schau. Aber diesmal bitte mit Begründung." }
            ] },
            { t: "«Du wolltest es ja ehrlich.»", tun: [
              { w: "dv", m: 2, t: "Stimmt. Ehrlich ist gut. Aber «überhaupt nicht» ist ziemlich wenig, um darüber nachzudenken." }
            ] }
          ] }
        ] },
        { t: "«Mir gefällt, wie du die Farben kombinierst. Die leuchten richtig.»", wenn: function (f) { return f.a_farben; }, tun: [
          { w: "dv", m: 3, t: "Das hast du gesehen? Daran habe ich drei Tage gemischt!" },
          { setze: { a_weg: "farben" } }, { zu: "a_schluss" }
        ] },
        { t: "«Der Wirbel in der Mitte sieht aus wie die Limmat bei Wind.»", wenn: function (f) { return f.a_formen; }, tun: [
          { w: "dv", m: 1, t: "GENAU! Endlich sieht es jemand!" },
          { setze: { a_weg: "formen" } }, { zu: "a_schluss" }
        ] },
        { t: "«Es ist nicht ganz mein Geschmack. Aber ich finde deine Ideen mutig.»", wenn: function (f) { return f.a_farben || f.a_formen || f.a_ecke; }, tun: [
          { w: "dv", m: 2, t: "Nicht dein Geschmack?" },
          { w: "dv", m: 0, t: "… Weisst du was? Das glaube ich dir wenigstens. Und «mutig» nehme ich." },
          { setze: { a_weg: "ehrlich" } }, { zu: "a_schluss" }
        ] },
        { t: "«Ich habe uns alle entdeckt, unten in der Ecke. Das hat mich am meisten berührt.»", wenn: function (f) { return f.a_ecke; }, tun: [
          { w: "dv", m: 3, t: "Pssst! Das sollte keiner … Na gut. Ohne euch wäre das Bild leer." },
          { setze: { a_weg: "ecke" } }, { zu: "a_schluss" }
        ] },
        { t: "«Ich schaue es mir noch genauer an.»", tun: [
          { w: "dv", m: 0, t: "Nimm dir Zeit. Grosse Kunst braucht das." }
        ] }
      ] }
    ] }
  ];
  R.a_schluss = [
    { w: "dv", m: 0, t: "Ein kleines ehrliches Kompliment ist mir lieber als ein riesiges, das nichts meint. Aber sag das niemandem." },
    { w: "dv", m: 0, t: "Charming Churro würde das verstehen. Die übt jeden Tag, auch wenn keiner zuschaut. Fast so fleissig wie ich." },
    { setze: { a_fertig: true, k_fleiss: true } },
    { stueck: "ehrlichkeit", t: function (f) {
      return (f.a_grob ? "Zuerst war Sweetheart ehrlich, aber grob. Dann hat er genau hingeschaut. " : f.a_alles ? "«Alles ist schön» war leicht gesagt, aber es hat nichts bedeutet. " : "") +
        "Ehrlich und freundlich zugleich: Das geht, wenn man zuerst genau hinsieht. Ein Kompliment muss nicht riesig sein. Es muss stimmen.";
    } },
    { spiel: "dough-vinci", t: "Dough Vinci malt nicht nur auf Mauern. Nachts schleicht er manchmal ins Museum … Magst du das einmal als Dough Vinci ausprobieren?", ja: "Zum Spiel «Nachts im Museum»" }
  ];
  R.k1_ende = [
    { setze: { k1_ende: true } },
    { w: "*", t: "Die Mittagsglocke läutet. Sweetheart hat alle besucht: Jeder hat einen grossen Plan. Und jeder macht ihn allein." },
    { w: "sh", p: "denkt", t: "Ob das gut geht?" },
    { w: "*", t: "Aus dem Café hört man ein Klirren. Und dann noch eins." },
    { kapitel: 2 }
  ];
  R.bank_1 = [
    { pose: "sitzt" },
    { w: "*", t: "Sweetheart setzt sich auf die Bank an der grossen Mauer. Hier kann er gut nachdenken." },
    { w: "sh", p: "sitzt", t: "Ist ein Kompliment noch ein Kompliment, wenn es nicht stimmt? Und ist die Wahrheit noch nett, wenn sie wehtut?" },
    { w: "*", t: "Was meinst du? Die Bank hat Zeit." },
    { pose: null }
  ];

  /* =====================================================================
     02  Nicht alles läuft nach Plan
     ===================================================================== */
  K[2] = {
    titel: "Nicht alles läuft nach Plan", fertig: function (f) { return !!f.c_fertig; }, thema: "Gold Standard · Mitgefühl", zeit: "nachmittag",
    text: "Im Café stapelt sich das Geschirr, und die erste grosse Bestellung fürs Fest ist fällig. Gold Standard sagt: «Alles bestens!» Stimmt das? Geh ins Café und schau genau hin.",
    leute: {
      gs: function (f) { return platz("cafe", 160, 454, { theke: true, rede: "c_gs", neu: !f.c_begonnen || (f.c_weg === "liefern" && f.c_geliefert && !f.c_fertig) }); },
      cc: function (f, hat) { return platz("theater", 470, 392, { rede: hat("korb") ? "t_korb" : "cc_ruhe", neu: hat("korb") }); },
      bb: function (f) { return platz("festplatz", 652, 450, { sitz: true, rede: f.sq_kaffee ? "bb_ruhe" : "sq_kaffee_bitte", neu: !f.sq_kaffee }); },
      dv: function () { return platz("festplatz", 322, 478, { b: 1, rede: "k2_dv" }); }
    },
    dinge: [
      { id: "c_zettel", ort: "cafe", x: 276, y: 470, name: "den Bestellzettel lesen", rede: "c_zettel", da: function (f) { return !f.c_fertig; }, neu: function (f) { return f.c_begonnen && !f.c_zettel; } },
      { id: "c_geschirr", ort: "cafe", x: 336, y: 572, name: "das schmutzige Geschirr ansehen", rede: "c_geschirr", da: function (f) { return !f.c_fertig && !f.c_heimlich; }, neu: function (f) { return f.c_begonnen && !f.c_geschirr; } }
    ],
    betreten: function (ort, f, hat) {
      if (ort === "cafe" && !f.c_begonnen) return "c_start";
      return null;
    },
    ziel: function (f, hat) {
      if (hat("korb")) return "Bring den Kuchenkorb ins Theater zu Charming Churro.";
      if (f.c_weg === "liefern" && f.c_geliefert) return "Erzähl Gold Standard im Café, dass der Korb angekommen ist.";
      if (!f.c_begonnen) return "Im Café klirrt es. Sieh nach Gold Standard.";
      return "Gold Standard sagt, er brauche keine Hilfe. Schau dich im Café um und rede mit ihm.";
    },
    vorspul: function (f, pfad) {
      f.c_begonnen = f.c_fertig = f.c_zettel = f.c_gefuehl = true; f.s_mitgefuehl = true; f.b_stand = true; f.sq_kaffee = 2;
      f.c_weg = pfad === "2" ? "abgenommen" : pfad === "3" ? "dabei" : "liste";
      if (pfad === "2") { f.p_glanz = (f.p_glanz || 0) + 1; f.c_heimlich = true; } else f.p_wir = (f.p_wir || 0) + 1;
    }
  };
  R.sq_kaffee_bitte = [
    { w: "bb", m: 0, t: "Sweetheart! Ich ruhe mich kurz aus. Wimpel aufhängen macht durstig. Mein Becher ist leider schon wieder leer." },
    { wahl: [
      { t: "«Ich bringe dir einen frischen Kaffee aus dem Café. Versprochen.»", tun: [
        { w: "bb", m: 1, t: "Wirklich? Bei Gold Standard gibt es den besten!" },
        { setze: { sq_kaffee: 1 } }
      ] },
      { t: "«Ruh dich gut aus!»", tun: [
        { w: "bb", m: 0, t: "Mach ich. Darin bin ich gut." },
        { setze: { sq_kaffee: 9 } }
      ] }
    ] }
  ];
  R.k2_dv = [
    { w: "dv", m: 1, t: "Nicht stören! Ich mische das perfekte Orange. Morgen kommt Farbe an die Mauer!" }
  ];
  R.c_start = [
    { w: "*", t: "Im Café klappert und dampft es. Gold Standard rennt zwischen Theke und Tisch hin und her." },
    { w: "gs", m: 0, t: "Sweetheart! Willkommen! Alles bestens hier! Ich brauche keine Hilfe. Wirklich nicht." },
    { w: "*", t: "Hinter ihm kippt ein Tellerstapel fast um." },
    { setze: { c_begonnen: true } }
  ];
  R.c_zettel = [
    { w: "*", t: "«Probe-Essen fürs Fest: 12 Stück Kuchen und 12 Becher Saft ins Theater. Abholen in einer Stunde!»" },
    { w: "sh", p: "denkt", t: "Das ist viel für einen allein. Und das Geschirr stapelt sich auch noch." },
    { setze: { c_zettel: true } }
  ];
  R.c_geschirr = [
    { w: "*", t: "Schmutzige Teller und Tassen, auf allen Tischen." },
    { setze: { c_geschirr: true } },
    { wahl: [
      { t: "Einfach heimlich abräumen und spülen.", tun: [
        { pose: "traegt" },
        { w: "*", t: "Sweetheart stapelt leise die Teller. Da dreht sich Gold Standard um." },
        { pose: null },
        { w: "gs", m: 3, t: "Sweetheart! Ich habe doch gesagt, ich schaffe das!" },
        { w: "gs", m: 2, t: "… Jetzt sieht es aus, als hätte ich es nicht allein gekonnt." },
        { setze: { c_heimlich: true } },
        { wahl: [
          { t: "«Entschuldige. Ich hätte dich fragen sollen.»", tun: [
            { w: "sh", p: "entschuldigt", t: "Ich wollte dir nur etwas abnehmen." },
            { w: "gs", m: 0, t: "Schon gut. Du hast es lieb gemeint. Stell sie einfach dort ab." },
            { setze: { c_entschuldigt: true } }
          ] },
          { t: "«Aber allein schaffst du das doch nie!»", tun: [
            { w: "gs", m: 3, t: "Doch! … Wahrscheinlich. … Vielleicht." },
            { w: "sh", p: "besorgt", t: "Das klang härter, als ich wollte." }
          ] }
        ] }
      ] },
      { t: "Lieber zuerst mit Gold Standard reden.", tun: [
        { w: "sh", p: "denkt", t: "Es ist sein Café. Ich frage ihn." }
      ] }
    ] }
  ];
  R.c_gs = [
    { wenn: function (f) { return f.c_fertig; }, dann: [ { zu: "gs_ruhe" } ] },
    { wenn: function (f) { return f.c_weg === "liefern"; }, dann: [
      { wenn: function (f) { return f.c_geliefert; }, dann: [
        { w: "sh", p: "spricht", t: "Der Korb ist angekommen. Charming Churro sagt: Dein Kuchen rettet die Probe!" },
        { w: "gs", m: 1, t: "Das hat sie gesagt? Und ich musste nicht einmal rennen!" },
        { zu: "c_schluss" }
      ], sonst: [
        { w: "gs", m: 0, t: "Der Korb muss ins Theater, zu Charming Churro. Danke, dass du das übernimmst!" }
      ] }
    ], sonst: [
      { wahl: [
        { t: "«Wie geht es dir denn wirklich?»", wenn: function (f) { return !f.c_gefuehl; }, tun: [
          { w: "gs", m: 0, t: "Gut! Sehr gut! … Na ja." },
          { w: "gs", m: 2, t: "Wenn ich Hilfe brauche, denken alle: Der schafft es ja doch nicht allein. Und dann bin ich nicht mehr der, auf den man sich verlassen kann." },
          { setze: { c_gefuehl: true } },
          { notiz: ["gs", "Sorge", "Hinter «Alles bestens» steckt manchmal die Angst, jemanden zu enttäuschen."] },
          { zu: "c_gs" }
        ] },
        { t: "«Darf ich dir helfen?»", wenn: function (f) { return !f.c_gefragt && !f.c_gefuehl; }, tun: [
          { w: "gs", m: 3, t: "Nein, danke! Ich habe alles im Griff!" },
          { setze: { c_gefragt: true } },
          { w: "sh", p: "denkt", t: "Er hat Nein gesagt. Das muss ich ernst nehmen. Aber sein Gesicht sagt etwas anderes." }
        ] },
        { t: "«Setz dich hin. Ich mache das alles für dich.»", wenn: function (f) { return f.c_gefragt || f.c_heimlich || f.c_gefuehl; }, tun: [
          { w: "gs", m: 2, t: "Alles? … Na gut. Aber nur dieses eine Mal." },
          { pose: "traegt" },
          { w: "*", t: "Sweetheart spült, schneidet Kuchen, füllt Becher und trägt alles ins Theater. Gold Standard sitzt auf einem Hocker und schaut zu." },
          { pose: null },
          { w: "gs", m: 1, t: "Fertig, und alles perfekt! Das ist praktisch. Auf dich kann man sich verlassen, Sweetheart!" },
          { w: "sh", p: "besorgt", t: "Es ist alles geschafft. Aber er hat dabei nur zugeschaut. Und ich spüre meine Füsse." },
          { setze: { c_weg: "abgenommen" } }, { plus: "glanz" },
          { zu: "c_schluss" }
        ] },
        { t: "«Hilfe annehmen heisst nicht, dass du es nicht kannst.»", wenn: function (f) { return f.c_gefuehl; }, tun: [
          { w: "sh", p: "spricht", t: "Sogar der beste Koch hat eine Küche voller Helfer." },
          { w: "gs", m: 2, t: "… Meinst du?" },
          { wahl: [
            { t: "«Sag du mir, was ich tun soll. Du bist der Chef.»", tun: [
              { w: "gs", m: 1, t: "Der Chef … Das gefällt mir. Gut: Du räumst ab, ich backe!" },
              { pose: "traegt" }, { w: "*", t: "Sie arbeiten nebeneinander. Gold Standard pfeift sogar." }, { pose: null },
              { setze: { c_weg: "chef" } }, { plus: "wir" },
              { zu: "c_schluss" }
            ] },
            { t: "«Was ist am dringendsten? Machen wir zusammen eine Liste.»", wenn: function (f) { return f.c_zettel; }, tun: [
              { w: "gs", m: 1, t: "Eine Liste MIT jemandem! Warum bin ich nicht selbst darauf gekommen?" },
              { w: "gs", m: 0, t: "Erstens: die Bestellung fürs Theater. Zweitens: das Geschirr. Drittens: durchatmen. Und hinter jedem Punkt steht ein Name. Nicht immer meiner." },
              { setze: { c_weg: "liste" } }, { plus: "wir" },
              { zu: "c_schluss" }
            ] },
            { t: "«Ich bringe nur die Bestellung ins Theater. Den Rest machst du.»", wenn: function (f) { return f.c_zettel; }, tun: [
              { w: "gs", m: 0, t: "Das ginge. Dann muss ich nicht rennen. Hier ist der Korb!" },
              { nimm: "korb" },
              { setze: { c_weg: "liefern" } }, { plus: "wir" }
            ] },
            { t: "«Ich bleibe einfach ein bisschen bei dir.»", tun: [
              { w: "gs", m: 0, t: "… Das ist nett. Bleib ruhig. Dann erzähle ich beim Arbeiten." },
              { w: "*", t: "Gold Standard backt und redet. Mit jedem Satz werden seine Schultern lockerer." },
              { setze: { c_weg: "dabei" } }, { plus: "wir" },
              { zu: "c_schluss" }
            ] }
          ] }
        ] },
        { t: "«Einen Kaffee für Biscoff Break, bitte.»", wenn: function (f, hat) { return f.sq_kaffee === 1 && !hat("kaffee"); }, tun: [
          { w: "gs", m: 0, t: "Sofort! … Wo sind nur die Becher? … Ah, hier. Bitte sehr!" },
          { nimm: "kaffee" }
        ] },
        { t: "«Dann lasse ich dich arbeiten.»", tun: [
          { w: "gs", m: 0, t: "Genau! Alles bestens!" }
        ] }
      ] }
    ] }
  ];
  R.t_korb = [
    { gib: "korb" },
    { w: "cc", m: 2, t: "Der Kuchen vom Café? Jetzt schon? Sag Gold Standard: Sein Kuchen rettet unsere Probe!" },
    { w: "cc", m: 1, t: "Und danke, dass du ihn getragen hast, Sweetheart." },
    { setze: { c_geliefert: true } }
  ];
  R.c_schluss = [
    { wenn: function (f) { return f.c_weg !== "abgenommen"; }, dann: [
      { w: "gs", m: 1, t: "Weisst du was? Mit Hilfe ist es immer noch MEIN Café. Nur nicht mehr so laut im Kopf." }
    ] },
    { w: "gs", m: 0, t: "Ich stelle gleich den Feststand auf dem Festplatz auf. Der soll schon mal stehen!" },
    { setze: { c_fertig: true, b_stand: true } },
    { stueck: "mitgefuehl", t: function (f) {
      return f.c_weg === "abgenommen" ? "Sweetheart hat gesehen, dass es Gold Standard zu viel war, und ihm alles abgenommen. Die Arbeit ist getan. Aber helfen und abnehmen sind nicht dasselbe: Was braucht jemand wirklich, der sich nicht traut, um Hilfe zu bitten?"
        : f.c_heimlich ? "Sweetheart wollte helfen und hat nicht gefragt. Gut gemeint kam nicht gut an. Aber danach hat er zugehört, und Gold Standard hat erzählt, wie es ihm wirklich geht."
        : "Manchmal lächelt jemand und sagt: Alles bestens. Mitgefühl heisst, genau hinzusehen und zu fragen, bevor man hilft.";
    } },
    { spiel: "golden-standard", t: "Im Café ist immer viel los. Magst du selbst einmal als Gold Standard Gäste bedienen?", ja: "Zum Spiel «Alles im Griff!»" },
    { w: "*", t: "Draussen wird es Abend. Vom Festplatz hört man zwei laute Stimmen." },
    { kapitel: 3 }
  ];
  R.bank_2 = [
    { pose: "sitzt" },
    { w: "sh", p: "sitzt", t: "Gold Standard sagt Nein, wenn man ihm Hilfe anbietet. Soll man jemandem helfen, der gar keine Hilfe will?" },
    { w: "*", t: "Und wenn ja: Wie? Die Limmat rauscht. Eine einfache Antwort hat sie nicht." },
    { pose: null }
  ];

  /* =====================================================================
     03  Zwei Seiten einer Geschichte
     ===================================================================== */
  function k3_beweise(f) { return (f.k3_b1 ? 1 : 0) + (f.k3_b2 ? 1 : 0) + (f.k3_b3 ? 1 : 0); }
  K[3] = {
    titel: "Zwei Seiten einer Geschichte", fertig: function (f) { return !!f.k3_fertig; }, thema: "Dough Vinci und Choc Noir · Verständnis", zeit: "abend",
    text: "Auf der Mauer am Festplatz stand Choc Noirs Festplan. Jetzt ist er unter Dough Vincis Farbe verschwunden. Beide sind sicher, dass sie recht haben. Und beide fragen dich.",
    ort: ["festplatz", 400, 548], start: "k3_start",
    leute: {
      dv: function (f) { return platz("festplatz", 322, 478, { b: f.k3_fertig ? 1 : 2, rede: "k3_dv", neu: !f.k3_fertig && !f.k3_geheim }); },
      cn: function (f) { return platz("festplatz", 470, 505, { b: f.k3_fertig ? 1 : 3, rede: "k3_cn", neu: !f.k3_fertig && k3_beweise(f) >= 2 }); },
      bb: function (f) { return platz("festplatz", 652, 450, { sitz: true, rede: "k3_bb", neu: !f.k3_b2 }); }
    },
    dinge: [
      { id: "k3_wand", ort: "festplatz", x: 258, y: 548, name: "die Mauer genau ansehen", rede: "k3_wand", neu: function (f) { return !f.k3_b1; } },
      { id: "k3_buch", ort: "bibliothek", x: 470, y: 534, name: "im Festbuch nachlesen", rede: "k3_buch", neu: function (f) { return !f.k3_b3; } }
    ],
    ziel: function (f, hat) {
      if (f.k3_fertig) return "Der Streit ist beigelegt.";
      var n = k3_beweise(f);
      if (n >= 2) return "Du weisst jetzt mehr als die beiden. Sprich mit Choc Noir auf dem Festplatz.";
      return "Wer hat recht? Finde heraus, was wirklich abgemacht war: an der Mauer, bei Biscoff Break (er war dabei) und im Festbuch in der Bibliothek. Gefunden: " + n + " von 3 Hinweisen.";
    },
    vorspul: function (f, pfad) {
      f.k3_fertig = f.k3_b1 = f.k3_b2 = f.k3_b3 = f.k3_geheim = f.k3_warum = true; f.s_verstaendnis = true; f.b_wand = "halb"; f.sq_pinsel = 1;
      if (pfad === "2") { f.k3_weg = "gelogen"; f.k3_loesung = "allein"; f.p_glanz = (f.p_glanz || 0) + 1; }
      else if (pfad === "3") { f.k3_weg = "grenze"; f.k3_loesung = "wandplan"; f.p_frei = (f.p_frei || 0) + 1; }
      else { f.k3_weg = "zusammen"; f.k3_loesung = "schild"; f.b_schild = true; f.p_wir = (f.p_wir || 0) + 1; }
    }
  };
  R.k3_start = [
    { setze: { b_wand: "halb" } },
    { w: "cn", m: 3, t: "Mein Festplan. Drei Abende Arbeit, mit Kreide. Jetzt ist er unter Orange." },
    { w: "dv", m: 2, t: "Du hast selbst gesagt: Die Mauer gehört dir!" },
    { w: "cn", m: 0, t: "Ich habe gesagt: Die Mauer gehört dir, SOBALD der Plan abgeschrieben ist." },
    { w: "dv", m: 3, t: "«Sobald» hast du nie gesagt!" },
    { w: "cn", m: 3, t: "Doch." },
    { w: "*", t: "Beide drehen sich um." },
    { w: "dv", m: 0, t: "Sweetheart! Sag du: Wer hat recht?" },
    { wahl: [
      { t: "«Dough Vinci hat recht. Die Mauer war ihm versprochen.»", tun: [
        { w: "dv", m: 1, t: "Ha!" },
        { w: "cn", m: 2, t: "Du warst an dem Abend gar nicht dabei, Sweetheart." },
        { w: "sh", p: "besorgt", t: "Stimmt. Das war zu schnell. Ich weiss ja nur, was die beiden gerade gesagt haben." },
        { setze: { k3_vorschnell: "dv" } }
      ] },
      { t: "«Choc Noir hat recht. Der Plan war wichtig für alle.»", tun: [
        { w: "cn", m: 1, t: "Danke." },
        { w: "dv", m: 2, t: "Du warst an dem Abend gar nicht dabei, Sweetheart!" },
        { w: "sh", p: "besorgt", t: "Stimmt. Das war zu schnell. Ich weiss ja nur, was die beiden gerade gesagt haben." },
        { setze: { k3_vorschnell: "cn" } }
      ] },
      { t: "«Das weiss ich noch nicht. Ich möchte zuerst herausfinden, was wirklich abgemacht war.»", tun: [
        { w: "cn", m: 2, t: "Vernünftig." },
        { w: "dv", m: 0, t: "Dann finde heraus, dass ICH recht habe." }
      ] }
    ] },
    { w: "*", t: "Zwei Freunde, zwei Geschichten. Wer war sonst noch dabei? Und wurde an dem Abend etwas aufgeschrieben?" }
  ];
  R.k3_wand = [
    { w: "*", t: "Am Rand der Mauer ist noch Kreide zu lesen: «… Plan bitte abschreiben bis Dienstag. Wer: ____»" },
    { w: "sh", p: "denkt", t: "Hinter «Wer» steht kein Name. Niemand hat sich eingetragen." },
    { setze: { k3_b1: true } }
  ];
  R.k3_buch = [
    { w: "*", t: "Im Festbuch hat Gold Standard jede Sitzung aufgeschrieben. Die letzte Seite:" },
    { w: "*", t: "«Mauer am Festplatz: Dough Vinci. Festplan vorher abschreiben: (noch offen). Kaffee umgekippt, Sitzung beendet.»" },
    { w: "sh", p: "denkt", t: "«Vorher abschreiben» steht da. Aber auch: «noch offen». Das hat niemand übernommen." },
    { nimm: "protokoll" },
    { setze: { k3_b3: true } }
  ];
  R.k3_bb = [
    { wenn: function (f) { return f.k3_fertig; }, dann: [ { zu: "bb_ruhe" } ] },
    { wenn: function (f) { return !f.k3_b2; }, dann: [
      { w: "bb", m: 3, t: "Die streiten ja laut. Ich war dabei, an dem Abend. Willst du wissen, was ich gehört habe?" },
      { w: "bb", m: 0, t: "Choc Noir hat «sobald» gesagt. Ziemlich sicher. Aber genau da ist mein Kaffee umgekippt." },
      { w: "bb", m: 2, t: "Dough Vinci ist sofort aufgesprungen und hat mir beim Aufwischen geholfen. Der hat den zweiten Teil vom Satz vielleicht gar nicht gehört." },
      { w: "sh", p: "denkt", t: "Dann lügt keiner von beiden. Der eine hat es gesagt. Und der andere hat es wirklich nicht gehört." },
      { setze: { k3_b2: true } },
      { notiz: ["bb", "Augen und Ohren", "Er bekommt alles mit, was in der Stadt passiert. Man muss ihn nur fragen."] }
    ], sonst: [
      { w: "bb", m: 0, t: "Wenn mein Kaffee nicht umgekippt wäre, gäbe es jetzt keinen Streit. Oder?" },
      { w: "sh", p: "spricht", t: "Dein Kaffee kann nichts dafür, dass niemand nachgefragt hat." }
    ] }
  ];
  R.k3_dv = [
    { wenn: function (f) { return f.k3_fertig; }, dann: [
      { w: "dv", m: 1, t: "Das Wandbild wird noch besser als geplant. Sag ich doch immer." }
    ], sonst: [
      { wahl: [
        { t: "«Erzähl mir deine Seite. Von Anfang an.»", wenn: function (f) { return !f.k3_geheim; }, tun: [
          { w: "dv", m: 0, t: "Er hat gesagt, die Mauer gehört mir. Also habe ich gemalt. Fertig." },
          { w: "dv", m: 3, t: "… Na gut. Nicht ganz fertig. Komm näher." },
          { w: "dv", m: 3, t: "Ich habe schon gestern Nacht angefangen. Heimlich. Bitte sag das Choc Noir nicht! Sonst denkt er, ich habe es extra gemacht." },
          { setze: { k3_geheim: true } },
          { w: "sh", p: "besorgt", t: "Ein Geheimnis. Und wenn Choc Noir mich danach fragt?" }
        ] },
        { t: "«Warum denn mitten in der Nacht?»", wenn: function (f) { return f.k3_geheim && !f.k3_warum; }, tun: [
          { w: "dv", m: 1, t: "Weil die Idee mitten in der Nacht kam! Wenn ich bis zum Morgen warte, ist sie weg. Ideen sind wie Seifenblasen." },
          { w: "dv", m: 2, t: "Den Plan habe ich im Dunkeln gar nicht richtig gesehen. Ehrlich." },
          { setze: { k3_warum: true } },
          { notiz: ["dv", "Ideen", "Wenn ihn eine Idee packt, muss er sofort anfangen. Dann sieht er nichts anderes mehr."] }
        ] },
        { t: "«Hast du den Plan beim Malen gesehen?»", wenn: function (f) { return f.k3_b1 && !f.k3_dv_plan; }, tun: [
          { w: "dv", m: 2, t: "Ein bisschen Kreide war da. Ich dachte, das sei alt. Auf Mauern steht immer irgendwas." },
          { setze: { k3_dv_plan: true } }
        ] },
        { t: "«Ich schaue mich weiter um.»", tun: [
          { w: "dv", m: 0, t: "Tu das. Und beeil dich, die Farbe trocknet." }
        ] }
      ] }
    ] }
  ];
  R.k3_cn = [
    { wenn: function (f) { return f.k3_fertig; }, dann: [
      { w: "cn", m: 1, t: "Nächstes Mal schreibe ich hinter jede Aufgabe einen Namen. Und frage nach, ob er gelesen wurde." }
    ], sonst: [
      /* He asks about the night first, if Sweetheart knows the secret. */
      { wenn: function (f) { return f.k3_geheim && !f.k3_weg; }, dann: [
        { w: "cn", m: 0, t: "Sweetheart. Eine Frage. Die Farbe ist an manchen Stellen schon trocken. Weisst du, wann er angefangen hat?" },
        { w: "*", t: "Hinter Choc Noir schüttelt Dough Vinci heftig den Kopf." },
        { wahl: [
          { t: "«Gestern Nacht. Heimlich.»", tun: [
            { w: "dv", m: 2, t: "Sweetheart! Ich dachte, wir sind Freunde …" },
            { wenn: function (f) { return f.k3_warum; }, dann: [
              { w: "sh", p: "spricht", t: "Er hat es nicht extra gemacht, Choc Noir. Die Idee kam mitten in der Nacht, und im Dunkeln hat er den Plan kaum gesehen." },
              { w: "cn", m: 2, t: "Hm. Das wusste ich nicht." },
              { w: "dv", m: 0, t: "… Danke, dass du das auch gesagt hast." },
              { setze: { k3_weg: "wahr", k3_milde: true } }
            ], sonst: [
              { w: "cn", m: 3, t: "Heimlich. In der Nacht. Aha." },
              { w: "*", t: "Dough Vinci schaut auf seine Schuhe. Warum er es getan hat, hat ihn noch niemand gefragt." },
              { setze: { k3_weg: "wahr", dv_gekraenkt: true } }
            ] }
          ] },
          { t: "«Das weiss ich nicht.»", tun: [
            { w: "cn", m: 2, t: "Nicht? Hm. Farbe von heute wäre noch feucht." },
            { w: "cn", m: 0, t: "Gut. Wenn du es sagst. Auf dich habe ich mich immer verlassen." },
            { w: "sh", p: "besorgt", t: "Das hat sich nicht gut angefühlt. Er hat es mir geglaubt. Oder er tut nur so." },
            { setze: { k3_weg: "gelogen" } }
          ] },
          { t: "«Dough Vinci, magst du es ihm selbst sagen? Ich stehe neben dir.»", wenn: function (f) { return f.k3_warum; }, tun: [
            { w: "dv", m: 2, t: "Muss das sein? … Na gut. Aber du bleibst neben mir." },
            { w: "dv", m: 0, t: "Choc Noir … Ich habe gestern Nacht angefangen. Die Idee wäre sonst weg gewesen." },
            { w: "cn", m: 2, t: "Du hättest mich wecken können." },
            { w: "cn", m: 1, t: "Aber du sagst es selbst. Das zählt." },
            { setze: { k3_weg: "zusammen", k3_milde: true } }
          ] },
          { herz: "ehrlichkeit", t: "«Das ist nicht meine Geschichte. Ich will nicht für ihn antworten. Aber anlügen will ich dich auch nicht.»", tun: [
            { w: "cn", m: 2, t: "… Das ist eine ehrliche Antwort. Eine ungewöhnliche. Aber ehrlich." },
            { w: "dv", m: 3, t: "Schon gut, schon gut! Gestern Nacht. Ich war's. Die Idee wäre sonst weg gewesen." },
            { w: "cn", m: 1, t: "Na also. Das hätte ich lieber gleich von dir gehört." },
            { setze: { k3_weg: "grenze", k3_milde: true } }
          ] }
        ] }
      ] },
      { wahl: [
        { t: "«Erzähl mir deine Seite.»", wenn: function (f) { return !f.k3_cn_warum; }, tun: [
          { w: "cn", m: 0, t: "Ohne Plan weiss morgen niemand, was er tun soll. Dann fragen alle mich. Gleichzeitig." },
          { w: "cn", m: 2, t: "Ich habe ihn aufgeschrieben, damit es für alle leicht ist. Auch für mich." },
          { setze: { k3_cn_warum: true } }
        ] },
        { herz: "mitgefuehl", t: "«Bevor wir das lösen: Wie geht es euch beiden eigentlich damit?»", wenn: function (f) { return !f.k3_weich; }, tun: [
          { w: "cn", m: 2, t: "Mir? … Drei Abende. Es fühlt sich an, als wäre meine Arbeit unsichtbar." },
          { w: "dv", m: 3, t: "Und ich dachte, endlich traut mir jemand eine ganze Mauer zu. Und dann ist es gleich wieder falsch." },
          { w: "*", t: "Die beiden sehen sich kurz an. Zum ersten Mal an diesem Abend nicht wütend." },
          { setze: { k3_weich: true } }
        ] },
        { t: "«Ich habe etwas herausgefunden. Hört beide zu.»", wenn: function (f) { return k3_beweise(f) >= 2; }, tun: [ { zu: "k3_loesen" } ] },
        { t: "«Einigt euch doch einfach. Es ist nur eine Mauer.»", wenn: function (f) { return k3_beweise(f) < 2; }, tun: [
          { w: "cn", m: 3, t: "Nur eine Mauer." },
          { w: "dv", m: 2, t: "Nur eine Mauer!" },
          { w: "sh", p: "besorgt", t: "Jetzt sind beide auf mich wütend. Für sie ist es eben nicht «nur». Ich sollte zuerst mehr wissen." }
        ] },
        { t: "«Ich schaue mich weiter um.»", tun: [
          { w: "cn", m: 0, t: "Ich warte hier. Die Mauer läuft nicht weg. Leider." }
        ] }
      ] }
    ] }
  ];
  R.k3_loesen = [
    { wenn: function (f) { return f.k3_b3; }, dann: [
      { gib: "protokoll" },
      { w: "sh", p: "spricht", t: "Im Festbuch steht: «Mauer: Dough Vinci. Plan vorher abschreiben: noch offen.»" }
    ] },
    { wenn: function (f) { return f.k3_b1; }, dann: [
      { w: "sh", p: "spricht", t: "Und an der Mauer steht noch: «Wer: ____». Da hat sich niemand eingetragen." }
    ] },
    { wenn: function (f) { return f.k3_b2; }, dann: [
      { w: "sh", p: "spricht", t: "Biscoff Break sagt: Als Choc Noir «sobald» gesagt hat, hat Dough Vinci gerade Kaffee aufgewischt." }
    ] },
    { w: "cn", m: 2, t: "Dann habe ich es gesagt. Aber ich habe nicht geprüft, ob es angekommen ist." },
    { w: "dv", m: 3, t: "Und ich habe es nicht gehört. Aber ich habe auch nicht gefragt, was die Kreide bedeutet." },
    { w: "sh", p: "spricht", t: "Ihr habt beide ein bisschen recht. Und der Plan fehlt trotzdem. Was machen wir jetzt?" },
    { wahl: [
      { t: "«Ich schreibe den Plan heute Nacht neu. Allein. Dann ist Ruhe.»", tun: [
        { w: "cn", m: 2, t: "Du? Es ist nicht deine Aufgabe." },
        { w: "dv", m: 1, t: "Aber praktisch wäre es!" },
        { w: "*", t: "Sweetheart schreibt bis tief in die Nacht. Am Morgen hängt ein sauberer Plan am Brunnen. Seine Hand tut weh." },
        { setze: { k3_loesung: "allein", b_schild: true } }, { plus: "glanz" }
      ] },
      { t: "«Choc Noir weiss den Plan auswendig. Dough Vinci malt ihn als Schild. Zusammen.»", tun: [
        { w: "cn", m: 2, t: "Ich diktiere, er malt? … Das könnte sogar schöner werden als Kreide." },
        { w: "dv", m: 1, t: "Ein Schild von MIR? Das wird das schönste Schild der Stadt. Diktier, aber langsam!" },
        { w: "*", t: "Eine Stunde später steht am Brunnen ein Festplan-Schild. Mit sehr geraden Zeilen und sehr wilden Buchstaben." },
        { setze: { k3_loesung: "schild", b_schild: true } }, { plus: "wir" }
      ] },
      { t: "«Und wenn der Festplan ein Teil vom Wandbild wird?»", tun: [
        { w: "dv", m: 3, t: "Ein Plan … IM Bild? Zahlen, Namen, Pfeile, mitten in der Farbe?" },
        { w: "cn", m: 2, t: "Das ist nicht vorgesehen. … Es ist allerdings gut sichtbar." },
        { w: "dv", m: 1, t: "Das hat noch nie jemand gemacht. Also machen wir es!" },
        { setze: { k3_loesung: "wandplan" } }, { plus: "frei" }
      ] }
    ] },
    { wenn: function (f) { return f.k3_weg === "gelogen"; }, dann: [
      { w: "*", t: "Choc Noir schaut Sweetheart einen Moment länger an als nötig. Sagen tut er nichts." }
    ] },
    { wenn: function (f) { return f.dv_gekraenkt; }, dann: [
      { w: "dv", m: 2, t: "Übrigens, Sweetheart: Dass du mich verpetzt hast, habe ich nicht vergessen. Aber du hast auch die Sache mit dem Kaffee herausgefunden. Wir sind fast quitt." }
    ] },
    { w: "dv", m: 2, t: "Nur eines noch: Mein Lieblingspinsel ist weg! Im Museum hatte ich ihn noch, hinter der Säule …" },
    { setze: { k3_fertig: true, sq_pinsel: 1 } },
    { notiz: ["cn", "Sorgfalt", "Er schreibt Dinge auf, damit es für alle leicht ist. Wenn seine Arbeit verschwindet, tut ihm das weh."] },
    { stueck: "verstaendnis", t: function (f) {
      return (f.k3_vorschnell ? "Zuerst hat Sweetheart schnell Partei ergriffen. Dann hat er nachgeforscht. " : "") +
        "Zwei Freunde haben dieselbe Sitzung erlebt und zwei verschiedene Geschichten erzählt. Keiner hat gelogen. Wer wissen will, was war, muss nachsehen und nachfragen: Wer war noch dabei? Was wurde aufgeschrieben?" +
        (f.k3_weg === "gelogen" ? " Nur eines liegt Sweetheart noch im Magen: Er hat Choc Noir nicht die Wahrheit gesagt." : "");
    } },
    { spiel: "choc-noir", t: "Choc Noir passt auch nachts auf die Bilder im Museum auf. Magst du einmal mit ihm auf Spurensuche gehen?", ja: "Zum Spiel «Auf frischer Tat»" },
    { w: "*", t: "Es ist spät geworden. Morgen wird weitergebaut. Sweetheart geht nach Hause und schläft sofort ein." },
    { kapitel: 4 }
  ];
  R.bank_3 = [
    { pose: "sitzt" },
    { w: "sh", p: "sitzt", t: "Dough Vinci hat mir ein Geheimnis anvertraut. Choc Noir vertraut mir auch. Kann man zwei Freunden gleichzeitig treu sein?" },
    { w: "*", t: "Und ist ein Geheimnis, das einem anderen schadet, noch ein gutes Geheimnis?" },
    { pose: null }
  ];

  /* ---------- the three automatic test runs, chapters 00 to 03 ---------- */
  G.AUTO["1"].push(
    ["stadt", "cc"],
    ["cafe", "gs"], ["museum", "cn"], ["theater", "t_zettel"], ["theater", "cc", ["am liebsten"]],
    ["festplatz", "bb", ["zusammen"]], ["festplatz", "dv"], ["festplatz", "a_bild", ["Farbkleckse", "Wirbel", "Ecke"]],
    ["festplatz", "dv", ["entdeckt"]],
    ["festplatz", "bb", ["Versprochen"]], ["cafe", "c_zettel"], ["cafe", "gs", ["wirklich"]], ["cafe", "gs", ["Kaffee"]], ["festplatz", "bb"],
    ["cafe", "gs", ["Hilfe annehmen", "Liste", "herausfinden"]],
    ["festplatz", "sq_h1"], ["festplatz", "k3_wand"], ["festplatz", "bb"], ["bibliothek", "k3_buch"], ["bibliothek", "sq_h3"],
    ["festplatz", "dv", ["deine Seite"]], ["festplatz", "dv", ["mitten in der Nacht"]],
    ["festplatz", "cn", ["selbst sagen", "deine Seite"]], ["festplatz", "cn", ["Wie geht es euch"]], ["festplatz", "cn", ["herausgefunden", "als Schild", "Leute"]]
  );
  G.AUTO["2"].push(
    ["stadt", "cc"],
    ["cafe", "gs"], ["museum", "cn"], ["theater", "cc", ["Schleife"]],
    ["festplatz", "bb", ["schnell für dich"]], ["festplatz", "dv"], ["festplatz", "dv", ["schönste Bild"]], ["festplatz", "dv", ["überhaupt nicht", "ehrlich"]],
    ["festplatz", "a_bild", ["Farbkleckse"]], ["festplatz", "dv", ["nicht ganz mein Geschmack"]],
    ["festplatz", "bb", ["Versprochen"]],
    ["cafe", "c_geschirr", ["heimlich", "allein schaffst"]], ["cafe", "gs", ["Darf ich"]], ["cafe", "gs", ["alles für dich", "Choc Noir hat recht"]],
    ["festplatz", "cn", ["Einigt euch"]], ["festplatz", "k3_wand"], ["festplatz", "bb"], ["festplatz", "dv", ["deine Seite"]],
    ["festplatz", "cn", ["weiss ich nicht", "herausgefunden", "Allein", "bisschen stimmt"]]
  );
  G.AUTO["3"].push(
    ["stadt", "cc"],
    ["theater", "cc", ["stören"]], ["cafe", "gs"], ["museum", "cn"],
    ["festplatz", "bb", ["Leiter"]], ["festplatz", "dv"], ["festplatz", "a_bild", ["Wirbel"]], ["festplatz", "dv", ["Limmat bei Wind"]],
    ["festplatz", "bb", ["Ruh dich"]],
    ["cafe", "gs", ["wirklich"]], ["cafe", "gs", ["Hilfe annehmen", "bleibe einfach", "Dough Vinci hat recht"]],
    ["bibliothek", "k3_buch"], ["festplatz", "k3_wand"],
    ["festplatz", "dv", ["deine Seite"]],
    ["festplatz", "cn", ["nicht meine Geschichte", "herausgefunden", "Teil vom Wandbild"]]
  );
})();
