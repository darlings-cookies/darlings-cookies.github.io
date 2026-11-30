/* =====================================================================
   DARLINGS – «Sweetheart – Ein Herz voller Mut»: the story

   Everything that is told and decided in the game lives in this file:
   who stands where, what they say, what the player can answer and what
   that changes. The game itself (walking, drawing, the dialogue box) is
   in spiel-the-sweetheart.js.

   How a conversation is written (a list of steps):
     { w: "dv", m: 1, t: "…" }        someone speaks. w = who (sh, cc, cn, bb, dv, gs,
                                      or "*" for the storyteller), m = which of the four
                                      faces (0 to 3). For Sweetheart: p = his pose.
     { wahl: [ { t, wenn, tun } ] }   the player chooses. wenn = only offered if true,
                                      tun = what happens then. schleife: true shows the
                                      choices again afterwards (raus: true leaves).
     { setze: { name: value } }       remember something
     { wenn: test, dann: [], sonst: [] }
     { nimm: "kaffee" } / { gib: "kaffee" }   into the bag / out of the bag
     { notiz: ["dv", "Titel", "Text"] }       a line for the Inspirationsbuch
     { stueck: "mut", t: "…" }        a piece of the heart, with what Sweetheart discovered
     { zu: "name" }                   carry on with another conversation
     { pose: "sitzt" }                Sweetheart keeps a pose (null = normal again)
     { kompliment: 1 } / { ende: 1 }  the compliment builder / the ending

   Tests get f (everything remembered so far) and hat("thing") for the bag.
   More quests and characters can be added as data: a new entry in LEUTE or
   DINGE, its conversations in REDEN, and a line in ziel().
   ===================================================================== */
(function () {
  "use strict";

  var NAMEN = { sh: "Sweetheart", cc: "Charming Churro", cn: "Choc Noir", bb: "Biscoff Break", dv: "Dough Vinci", gs: "Gold Standard" };
  var BILDER = { cc: "charming-churro", cn: "choc-noir", bb: "biscoff-break", dv: "dough-vinci", gs: "golden-standard" };

  /* The five pieces of the heart, in the order they are drawn. */
  var STUECKE = [
    { id: "mitgefuehl", name: "Mitgefühl", satz: "Erkennen, wie sich andere fühlen.", farbe: "#D97B8A" },
    { id: "fairness", name: "Fairness", satz: "Die Bedürfnisse von allen beachten.", farbe: "#DBA946" },
    { id: "ehrlichkeit", name: "Ehrlichkeit", satz: "Die Wahrheit sagen, auch wenn es schwierig ist.", farbe: "#86A47C" },
    { id: "mut", name: "Mut", satz: "Sich etwas trauen, das nicht leicht ist.", farbe: "#749CBE" },
    { id: "verstaendnis", name: "Verständnis", satz: "Etwas aus verschiedenen Blickwinkeln sehen.", farbe: "#C5604F" }
  ];

  var SACHEN = { kaffee: "Becher Kaffee", korb: "Kuchenkorb fürs Theater", pinsel: "Dough Vincis Pinsel" };

  function voll(f) { return f.s_mitgefuehl && f.s_fairness && f.s_ehrlichkeit && f.s_mut && f.s_verstaendnis; }
  function cookieBereit(f) { return f.c_fertig && f.w_fertig && f.m_weg && !f.k_fertig; }

  /* ---------- who is where ---------- */
  var LEUTE = [
    { id: "cc",
      wo: function (f) { return !f.prolog ? { ort: "stadt", x: 1010, y: 925, b: 0 } : { ort: "theater", x: 400, y: 232, b: f.ende ? 3 : 0 }; },
      neu: function (f) { return voll(f) && !f.ende; },
      rede: function (f) { return !f.prolog ? "prolog" : f.ende ? "cc_danach" : voll(f) ? "finale" : "cc_frueh"; } },

    { id: "dv",
      wo: function (f) {
        if (f.w_dv === "geholt" && !f.w_fertig) return { ort: "stadt", x: 356, y: 478, b: 3 };
        if (!f.m_weg) return f.m_noir ? { ort: "museum", x: 716, y: 322, b: 0, halb: true } : { ort: "museum", x: 470, y: 300, b: 1 };
        return { ort: "atelier", x: 626, y: 318, b: f.a_fertig ? 2 : 0 };
      },
      neu: function (f) { return (!f.m_begonnen) || (f.m_weg && !f.a_fertig && !f.a_gesehen) || (f.w_zugehoert && !f.w_dv && !f.w_fertig); },
      rede: function (f) {
        if (f.w_dv === "geholt" && !f.w_fertig) return "w_bank";
        if (!f.m_weg) return f.m_noir ? "m_versteck" : "m_dv";
        return "a_dv";
      } },

    { id: "cn",
      wo: function (f) {
        if (cookieBereit(f) || (f.k_fertig && !f.ende)) return { ort: "cafe", x: 520, y: 330, b: f.k_fertig ? 3 : 0 };
        if (f.m_noir || f.m_weg) return { ort: "museum", x: f.m_weg ? 250 : 400, y: f.m_weg ? 320 : 470, b: 0 };
        return null;
      },
      neu: function (f) { return (f.m_noir && !f.m_weg) || (f.m_weg === "gelogen" && !f.s_ehrlichkeit) || (cookieBereit(f) && !f.k_cn); },
      rede: function (f) {
        if (cookieBereit(f)) return "k_cn";
        if (!f.m_weg) return "m_frage";
        if (f.m_weg === "gelogen" && !f.s_ehrlichkeit) return "m_gutmachen";
        return "cn_ruhe";
      } },

    { id: "bb",
      wo: function (f) {
        if (!f.w_fertig) return { ort: "stadt", x: 292, y: 474, sitz: true, b: 0 };
        return { ort: "cafe", x: 290, y: 330, b: f.k_fertig ? 2 : 0 };
      },
      neu: function (f) { return !f.w_begonnen || (f.w_dv && !f.w_fertig) || (cookieBereit(f) && !f.k_bb); },
      rede: function (f) {
        if (!f.w_fertig) return f.w_dv ? "w_bank" : "w_bb";
        if (cookieBereit(f)) return "k_bb";
        return "bb_ruhe";
      } },

    { id: "gs",
      wo: function (f) { return { ort: "cafe", x: 400, y: 292, b: f.c_fertig ? 0 : 3 }; },
      neu: function (f) { return !f.c_begonnen || cookieBereit(f) || (f.c_weg === "liefern" && f.c_geliefert && !f.c_fertig); },
      rede: function (f) {
        if (!f.c_fertig) return "c_gs";
        if (cookieBereit(f)) return "k_gs";
        return "gs_ruhe";
      } }
  ];

  /* ---------- things to look at or pick up ---------- */
  var DINGE = [
    { id: "m_bild", ort: "museum", x: 400, y: 246, name: "das Bild ansehen", rede: "m_bild",
      neu: function (f) { return f.m_begonnen && !f.m_bild; } },
    { id: "m_eimer", ort: "museum", x: 92, y: 300, name: "den Eimer ansehen", rede: "m_eimer",
      da: function (f) { return !f.m_geputzt; } },
    { id: "m_pinsel", ort: "museum", x: 742, y: 372, name: "etwas aufheben", rede: "m_pinsel",
      da: function (f, hat) { return f.a_pinsel && !hat("pinsel") && !f.a_pinsel_da; },
      neu: function () { return true; } },
    { id: "c_zettel", ort: "cafe", x: 590, y: 250, name: "den Bestellzettel lesen", rede: "c_zettel",
      da: function (f) { return !f.c_fertig; }, neu: function (f) { return f.c_begonnen && !f.c_zettel; } },
    { id: "c_geschirr", ort: "cafe", x: 150, y: 420, name: "das Geschirr ansehen", rede: "c_geschirr",
      da: function (f) { return !f.c_fertig; } },
    { id: "a_farben", ort: "atelier", x: 300, y: 248, name: "die Farben ansehen", rede: "a_farben",
      da: function (f) { return !!f.m_weg; }, neu: function (f) { return f.a_gesehen && !f.a_farben; } },
    { id: "a_formen", ort: "atelier", x: 400, y: 248, name: "die Mitte ansehen", rede: "a_formen",
      da: function (f) { return !!f.m_weg; }, neu: function (f) { return f.a_gesehen && !f.a_formen; } },
    { id: "a_ecke", ort: "atelier", x: 500, y: 248, name: "die Ecke unten ansehen", rede: "a_ecke",
      da: function (f) { return !!f.m_weg; }, neu: function (f) { return f.a_gesehen && !f.a_ecke; } },
    { id: "t_zettel", ort: "theater", x: 92, y: 340, name: "den Zettel lesen", rede: "t_zettel",
      neu: function (f) { return voll(f) && !f.f_zettel; } },
    { id: "t_platz", ort: "theater", x: 400, y: 470, name: "hinsetzen und zuschauen", rede: "t_platz",
      neu: function (f) { return voll(f) && !f.f_probe; } },
    { id: "s_skate", ort: "stadt", x: 535, y: 606, name: "das Schild lesen", rede: "s_zu" },
    { id: "s_park", ort: "stadt", x: 980, y: 606, name: "das Schild lesen", rede: "s_zu" }
  ];

  /* ---------- the conversations ---------- */
  var REDEN = {};

  /* ----- Prologue ----- */
  REDEN.prolog = [
    { w: "*", t: "Vor dem Theater steht Charming Churro. Sweetheart nimmt all seinen Mut zusammen." },
    { w: "sh", p: "erroetet", t: "H-hallo, Charming Churro! Ich wollte dir sagen … du bist … also …" },
    { w: "cc", m: 0, t: "Ja, Sweetheart?" },
    { w: "sh", p: "verwirrt", t: "… Die Wörter sind weg. Schon wieder." },
    { w: "cc", m: 1, t: "Das macht nichts! Ich muss jetzt zur Probe. Besuch mich im Theater, wenn du sie gefunden hast!" },
    { setze: { prolog: true } },
    { w: "*", t: "Sweetheart drückt sein Herz an sich. Wo findet man die richtigen Worte?" },
    { w: "sh", p: "denkt", t: "Vielleicht bei den anderen. Jeder von ihnen ist auf seine Art besonders. Ich schaue einfach genau hin." }
  ];

  REDEN.cc_frueh = [
    { w: "cc", m: 0, t: "Sweetheart! Schön, dass du vorbeischaust. Hast du deine Wörter gefunden?" },
    { w: "sh", p: "erroetet", t: "Äh … fast! Heute ist … schönes Wetter. Im Theater. Drinnen." },
    { w: "cc", m: 1, t: "Du bist lustig! Komm wieder, wenn dein Herz voll ist. Ich muss weiterproben." }
  ];

  REDEN.s_zu = [
    { w: "*", t: "Ein Zaun, dahinter eine dunkle Gestalt: ???" },
    { w: "*", t: "Auf dem Schild steht: «Hier ist bald etwas los …»" },
    { w: "sh", p: "denkt", t: "Wer hier wohl bald zu finden ist? Ich bin gespannt." }
  ];

  /* ----- Quest 1: Das verschwundene Meisterwerk (Ehrlichkeit) ----- */
  REDEN.m_start = [
    { w: "dv", m: 1, t: "Sweetheart! Schau dir das an! Endlich hat dieses langweilige Bild etwas Persönlichkeit." },
    { w: "dv", m: 0, t: "Aber verrate mich bloss nicht an Choc Noir, ja?" },
    { setze: { m_begonnen: true } },
    { w: "*", t: "Schau dich in Ruhe um. Du kannst das Bild ansehen und mit Dough Vinci reden." }
  ];
  REDEN.m_bild = [
    { w: "*", t: "Die Mona Lisa trägt jetzt eine Sonnenbrille und eine rote Nase. Die Farbe glänzt noch feucht." },
    { w: "sh", p: "denkt", t: "Lustig sieht es ja aus. Aber das Bild gehört allen, die ins Museum kommen." },
    { setze: { m_bild: true } }
  ];
  REDEN.m_eimer = [
    { w: "*", t: "Ein Eimer mit Wasser und ein Schwamm." },
    { w: "sh", p: "denkt", t: "Solange die Farbe feucht ist, kann man sie abwaschen. Zu mehreren ginge das schnell." },
    { setze: { m_eimer: true } }
  ];
  REDEN.m_dv = [
    { wahl: [
      { t: "Warum hast du das gemacht?", wenn: function (f) { return !f.m_warum; }, tun: [
        { w: "dv", m: 0, t: "Weil alle nur vorbeilaufen! Niemand schaut die Bilder richtig an." },
        { w: "dv", m: 3, t: "Ich wollte, dass die Leute wieder stehen bleiben und staunen. Kaputt machen wollte ich nichts. Ehrlich." },
        { setze: { m_warum: true } },
        { notiz: ["dv", "Ideen", "Er traut sich, Dinge anders zu machen als alle anderen."] }
      ] },
      { t: "Hast du Angst vor Choc Noir?", wenn: function (f) { return !f.m_angst; }, tun: [
        { w: "dv", m: 2, t: "Angst? Ich? … Na gut. Ein bisschen. Er ist so streng, wenn es um die Bilder geht." },
        { setze: { m_angst: true } }
      ] },
      { t: "Ich schaue mich noch um.", tun: [
        { w: "dv", m: 0, t: "Mach nur. Aber pssst!" }
      ] }
    ] }
  ];
  REDEN.m_versteck = [
    { w: "dv", m: 3, t: "Pssst! Ich bin gar nicht da!" }
  ];
  /* Choc Noir comes in. */
  REDEN.m_noir = [
    { setze: { m_noir: true } },
    { w: "*", t: "Schritte! Dough Vinci springt hinter die Säule. Choc Noir kommt herein." },
    { w: "cn", m: 0, t: "Sweetheart, hast du Dough Vinci gesehen? Irgendjemand hat hier die Bilder verändert." },
    { w: "*", t: "Hinter der Säule schüttelt Dough Vinci heftig den Kopf." },
    { zu: "m_frage" }
  ];
  REDEN.m_frage = [
    { w: "sh", p: "besorgt", t: "Ich mag sie beide. Was sage ich jetzt?" },
    { wahl: [
      { t: "«Es war Dough Vinci. Er hat die Mona Lisa übermalt.»", tun: [
        { w: "cn", m: 3, t: "Dough Vinci! Komm sofort hervor!" },
        { w: "dv", m: 2, t: "Sweetheart! Ich dachte, wir sind Freunde …" },
        { w: "cn", m: 0, t: "Danke, dass du ehrlich warst, Sweetheart. Leicht war das sicher nicht." },
        { wenn: function (f) { return f.m_warum; }, dann: [
          { w: "sh", p: "spricht", t: "Choc Noir, er wollte nichts kaputt machen. Er wollte, dass die Leute wieder hinschauen." },
          { w: "cn", m: 2, t: "Hm. Das wusste ich nicht." },
          { w: "dv", m: 0, t: "… Danke, dass du das auch gesagt hast." },
          { setze: { m_weg: "verraten", m_milde: true } }
        ], sonst: [
          { w: "*", t: "Dough Vinci schaut auf seine Schuhe. Warum er es getan hat, hat ihn noch niemand gefragt." },
          { setze: { m_weg: "verraten" } }
        ] },
        { zu: "m_schluss" }
      ] },
      { t: "«Ich habe nichts gesehen.»", tun: [
        { w: "cn", m: 2, t: "Nichts gesehen? Du stehst direkt vor dem Bild, Sweetheart." },
        { w: "cn", m: 0, t: "Gut. Ich suche weiter. Auf dich habe ich mich immer verlassen." },
        { w: "*", t: "Choc Noir geht in den nächsten Saal. Dough Vinci kommt hervor." },
        { w: "dv", m: 1, t: "Puh! Du bist ein echter Freund!" },
        { w: "sh", p: "besorgt", t: "Mir ist nicht wohl dabei. Jetzt sucht er die ganze Nacht weiter." },
        { w: "dv", m: 3, t: "Hm. So habe ich das noch gar nicht gesehen." },
        { wahl: [
          { t: "«Komm, wir gehen ihm nach und sagen es ihm.»", tun: [
            { w: "dv", m: 2, t: "… Na gut. Aber du bleibst neben mir." },
            { zu: "m_zusammen" }
          ] },
          { t: "«Lassen wir es für heute.»", tun: [
            { w: "dv", m: 0, t: "Einverstanden. Ich gehe ins Atelier und male etwas Eigenes." },
            { setze: { m_weg: "gelogen" } },
            { w: "*", t: "Das Bild bleibt, wie es ist. Und Choc Noir sucht." }
          ] }
        ] }
      ] },
      { t: "«Dough Vinci, komm. Wir sagen es ihm zusammen.»", wenn: function (f) { return f.m_warum; }, tun: [
        { w: "dv", m: 2, t: "Muss das sein? … Na gut. Aber du bleibst neben mir." },
        { zu: "m_zusammen" }
      ] },
      { t: "«Choc Noir, hörst du dir zuerst die ganze Geschichte an?»", wenn: function (f) { return f.m_bild || f.m_warum; }, tun: [
        { w: "cn", m: 2, t: "Die ganze Geschichte? Gut. Ich höre zu." },
        { wenn: function (f) { return f.m_warum; }, dann: [
          { w: "sh", p: "spricht", t: "Jemand wollte, dass die Besucher wieder stehen bleiben und staunen. Böse gemeint war es nicht." },
          { w: "cn", m: 1, t: "Dann möchte ich das von ihm selbst hören." }
        ], sonst: [
          { w: "sh", p: "spricht", t: "Ich weiss selbst noch nicht alles. Aber er hatte bestimmt einen Grund." },
          { w: "cn", m: 2, t: "Dann fragen wir ihn." }
        ] },
        { w: "dv", m: 3, t: "Du … schimpfst gar nicht?" },
        { w: "cn", m: 0, t: "Zuerst zuhören. Dann schimpfen. Vielleicht." },
        { w: "dv", m: 0, t: "Ich wollte nur, dass die Leute wieder richtig hinschauen." },
        { setze: { m_weg: "angehoert", m_milde: true } },
        { zu: "m_schluss" }
      ] },
      { t: "«Gib mir einen Moment. Ich möchte mich zuerst umsehen.»", wenn: function (f) { return !(f.m_bild && f.m_warum && f.m_eimer); }, tun: [
        { w: "cn", m: 0, t: "Gut. Ich warte hier bei der Tür." }
      ] }
    ] }
  ];
  REDEN.m_zusammen = [
    { w: "dv", m: 0, t: "Choc Noir … ich war's. Ich wollte, dass die Leute wieder staunen." },
    { w: "cn", m: 2, t: "Du hättest fragen können." },
    { w: "cn", m: 1, t: "Aber du bist selbst gekommen. Das zählt." },
    { setze: { m_weg: "zusammen", m_milde: true } },
    { zu: "m_schluss" }
  ];
  REDEN.m_schluss = [
    { w: "cn", m: 0, t: "Die Farbe muss wieder weg. Das Bild gehört allen." },
    { wenn: function (f) { return f.m_eimer; }, dann: [
      { w: "sh", p: "spricht", t: "Da hinten stehen ein Eimer und ein Schwamm. Zu dritt geht es schnell!" },
      { w: "cn", m: 1, t: "Zu dritt? … Einverstanden." },
      { w: "*", t: "Sie putzen zusammen. Die Mona Lisa lächelt wieder wie früher. Fast ein bisschen erleichtert." }
    ], sonst: [
      { w: "dv", m: 2, t: "Ich hole einen Schwamm …" },
      { w: "*", t: "Dough Vinci putzt, bis die Mona Lisa wieder aussieht wie früher." }
    ] },
    { setze: { m_geputzt: true } },
    { wenn: function (f) { return f.m_milde; }, dann: [
      { w: "cn", m: 2, t: "Und Dough Vinci: Im Atelier hängt eine leere Leinwand. Mal etwas Eigenes. Ich komme es mir ansehen." },
      { w: "dv", m: 1, t: "Wirklich? Das mache ich!" },
      { notiz: ["cn", "Zuhören", "Er passt auf, was allen gehört. Und er hört zu, wenn man ihn darum bittet."] }
    ], sonst: [
      { w: "dv", m: 2, t: "Ich gehe dann mal ins Atelier." },
      { notiz: ["cn", "Verantwortung", "Er kümmert sich um die Bilder, auch wenn es niemand bemerkt."] }
    ] },
    { stueck: "ehrlichkeit", t: function (f) {
      return f.m_weg === "verraten" && !f.m_milde ? "Die Wahrheit zu sagen war schwer, denn ein Freund wurde traurig. Ehrlich sein und freundlich sein: Beides zusammen ist eine Kunst. Vielleicht fragt Sweetheart nächstes Mal zuerst nach dem Warum."
        : f.m_weg === "verraten" ? "Sweetheart hat die Wahrheit gesagt und trotzdem für seinen Freund gesprochen. Ehrlich und freundlich: Das geht zusammen."
        : f.m_weg === "zusammen" ? "Es ist leichter, die Wahrheit zu sagen, wenn jemand neben einem steht."
        : "Zur Wahrheit gehört die ganze Geschichte. Wer zuerst zuhört, versteht mehr.";
    } }
  ];
  REDEN.m_gutmachen = [
    { w: "cn", m: 0, t: "Sweetheart. Ich weiss inzwischen, wer es war. Er hatte Farbkleckse an den Schuhen." },
    { w: "cn", m: 2, t: "Ich hätte es lieber von dir gehört." },
    { wahl: [
      { t: "«Es tut mir leid. Ich wollte ihn nicht verraten und habe dich angelogen.»", tun: [
        { w: "sh", p: "entschuldigt", t: "Es hat sich die ganze Zeit schwer angefühlt." },
        { w: "cn", m: 1, t: "Danke. Das zu sagen war auch nicht leicht." },
        { w: "cn", m: 0, t: "Das Bild ist wieder sauber. Und Dough Vinci hat mir beim Putzen geholfen. Freiwillig. Fast." },
        { setze: { m_geputzt: true } },
        { notiz: ["cn", "Verantwortung", "Er kümmert sich um die Bilder, auch wenn es niemand bemerkt. Und er trägt nichts nach."] },
        { stueck: "ehrlichkeit", t: "Sweetheart hat zuerst geschwiegen, um einen Freund zu schützen. Aber die Lüge hat sich schwer angefühlt. Es ist nie zu spät, etwas richtigzustellen." }
      ] },
      { t: "«…»", tun: [
        { w: "cn", m: 0, t: "Schon gut. Du weisst, wo du mich findest." }
      ] }
    ] }
  ];
  REDEN.m_pinsel = [
    { w: "*", t: "Hinter der Säule liegt ein Pinsel mit rosa Spitze." },
    { w: "sh", p: "jubelt", t: "Dough Vincis Lieblingspinsel! Hier hat er sich ja versteckt." },
    { nimm: "pinsel" }
  ];
  REDEN.cn_ruhe = [
    { w: "cn", m: 1, t: function (f) { return f.ende ? "Ich habe gehört, du hast deine Wörter gefunden. Gut gemacht." : "Alles ruhig im Museum. So mag ich es."; } }
  ];

  /* ----- Quest 2: Nicht alles muss perfekt sein (Mitgefühl) ----- */
  REDEN.c_start = [
    { w: "*", t: "Im Café klappert und dampft es. Gold Standard rennt hin und her." },
    { w: "gs", m: 0, t: "Sweetheart! Willkommen! Alles bestens hier! Ich brauche keine Hilfe. Wirklich nicht." },
    { w: "*", t: "Hinter ihm kippt ein Tellerstapel fast um." },
    { setze: { c_begonnen: true } }
  ];
  REDEN.c_zettel = [
    { w: "*", t: "«Bestellung fürs Theater: 12 Stück Kuchen, 12 Becher Saft. Abholen in einer Stunde!»" },
    { w: "sh", p: "denkt", t: "Das ist viel für einen allein. Und das Geschirr stapelt sich auch noch." },
    { setze: { c_zettel: true } }
  ];
  REDEN.c_geschirr = [
    { w: "*", t: "Schmutzige Teller und Tassen, auf allen Tischen." },
    { wahl: [
      { t: "Einfach heimlich abräumen.", tun: [
        { w: "*", t: "Sweetheart stapelt leise die Teller. Da dreht sich Gold Standard um." },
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
  REDEN.c_gs = [
    { wenn: function (f) { return f.c_weg === "liefern"; }, dann: [
      { wenn: function (f) { return f.c_geliefert; }, dann: [
        { w: "sh", p: "spricht", t: "Der Korb ist angekommen. Charming Churro sagt: Dein Kuchen rettet die Probe!" },
        { w: "gs", m: 1, t: "Das hat sie gesagt? Und ich musste nicht einmal rennen!" },
        { zu: "c_schluss" }
      ], sonst: [
        { w: "gs", m: 0, t: "Der Korb muss ins Theater, zu Charming Churro. Danke, dass du das übernimmst!" }
      ] }
    ], sonst: [
      { wenn: function (f) { return f.c_gegangen && !f.c_wieder; }, dann: [
        { w: "gs", m: 2, t: "Oh. Du bist wieder da." },
        { setze: { c_wieder: true } }
      ] },
      { wahl: [
        { t: "«Wie geht es dir denn wirklich?»", wenn: function (f) { return !f.c_gefuehl; }, tun: [
          { w: "gs", m: 0, t: "Gut! Sehr gut! … Na ja." },
          { w: "gs", m: 2, t: "Wenn ich Hilfe brauche, denken alle: Der schafft es ja doch nicht allein." },
          { setze: { c_gefuehl: true } },
          { notiz: ["gs", "Einsatz", "Er gibt sich unglaublich viel Mühe, damit es allen gut geht. Manchmal hat er Angst, jemanden zu enttäuschen."] },
          { zu: "c_gs" }
        ] },
        { t: "«Darf ich dir helfen?»", wenn: function (f) { return !f.c_gefragt && !f.c_gefuehl; }, tun: [
          { w: "gs", m: 3, t: "Nein, danke! Ich habe alles im Griff!" },
          { setze: { c_gefragt: true } },
          { w: "sh", p: "denkt", t: "Er hat Nein gesagt. Das muss ich ernst nehmen. Aber sein Gesicht sagt etwas anderes." }
        ] },
        { t: "«Hilfe annehmen heisst nicht, dass du es nicht kannst.»", wenn: function (f) { return f.c_gefuehl; }, tun: [
          { w: "sh", p: "spricht", t: "Sogar der beste Koch hat eine Küche voller Helfer." },
          { w: "gs", m: 2, t: "… Meinst du?" },
          { wahl: [
            { t: "«Sag du mir, was ich tun soll. Du bist der Chef.»", tun: [
              { w: "gs", m: 1, t: "Der Chef … Das gefällt mir. Gut: Du räumst ab, ich backe!" },
              { setze: { c_weg: "chef" } },
              { zu: "c_schluss" }
            ] },
            { t: "«Ich bringe nur die Bestellung ins Theater. Den Rest machst du.»", wenn: function (f) { return f.c_zettel; }, tun: [
              { w: "gs", m: 0, t: "Das ginge. Dann muss ich nicht rennen. Hier ist der Korb!" },
              { nimm: "korb" },
              { setze: { c_weg: "liefern" } }
            ] },
            { t: "«Ich bleibe einfach ein bisschen bei dir.»", tun: [
              { w: "gs", m: 0, t: "… Das ist nett. Bleib ruhig. Dann erzähle ich beim Arbeiten." },
              { w: "*", t: "Gold Standard backt und redet. Mit jedem Satz werden seine Schultern lockerer." },
              { setze: { c_weg: "dabei" } },
              { zu: "c_schluss" }
            ] }
          ] }
        ] },
        { t: "«Was ist am dringendsten? Machen wir eine Liste.»", wenn: function (f) { return f.c_zettel; }, tun: [
          { w: "gs", m: 1, t: "Eine Liste! Warum bin ich nicht selbst darauf gekommen?" },
          { w: "gs", m: 0, t: "Erstens: die Bestellung fürs Theater. Zweitens: das Geschirr. Drittens: durchatmen." },
          { setze: { c_weg: "liste" } },
          { zu: "c_schluss" }
        ] },
        { t: "«Einen Kaffee für Biscoff Break, bitte.»", wenn: function (f, hat) { return f.w_kaffee && !f.w_kaffee_da && !hat("kaffee"); }, tun: [
          { w: "gs", m: 0, t: "Sofort! … Wo sind nur die Becher? … Ah, hier. Bitte sehr!" },
          { nimm: "kaffee" }
        ] },
        { t: "«Dann lasse ich dich arbeiten.»", tun: [
          { w: "gs", m: 0, t: "Genau! Alles bestens!" },
          { setze: { c_gegangen: true } }
        ] }
      ] }
    ] }
  ];
  REDEN.c_schluss = [
    { w: "gs", m: 1, t: "Weisst du was? Mit Hilfe ist es immer noch MEIN Café. Nur nicht mehr so laut im Kopf." },
    { setze: { c_fertig: true } },
    { stueck: "mitgefuehl", t: function (f) {
      return f.c_heimlich ? "Sweetheart wollte helfen und hat nicht gefragt. Gut gemeint kam nicht gut an. Aber danach hat er zugehört, und Gold Standard hat erzählt, wie es ihm wirklich geht."
        : "Manchmal lächelt jemand und sagt: Alles bestens. Mitgefühl heisst, genau hinzusehen und zu fragen, bevor man hilft.";
    } }
  ];
  REDEN.gs_ruhe = [
    { wahl: [
      { t: "«Einen Kaffee für Biscoff Break, bitte.»", wenn: function (f, hat) { return f.w_kaffee && !f.w_kaffee_da && !hat("kaffee"); }, tun: [
        { w: "gs", m: 0, t: "Kommt sofort! Bitte sehr." },
        { nimm: "kaffee" }
      ] },
      { t: "«Wie läuft es?»", tun: [
        { w: "gs", m: 1, t: function (f) { return f.ende ? "Bestens! Und diesmal stimmt es sogar." : "Viel besser. Ich habe jetzt eine Liste. Und manchmal frage ich sogar jemanden."; } }
      ] }
    ] }
  ];

  /* ----- Quest: Das war doch nur ein Witz! (Verständnis) ----- */
  REDEN.w_bb = [
    { wenn: function (f) { return !f.w_begonnen; }, dann: [
      { w: "*", t: "Biscoff Break sitzt allein auf der Bank an der Limmat. Sein Becher ist leer." },
      { w: "bb", m: 0, t: "Oh, hallo Sweetheart! Hast du es gehört? Heute Morgen habe ich meinen Kaffee verschüttet. Vor allen!" },
      { w: "bb", m: 1, t: "Dough Vinci hat gerufen: «Biscoff Break malt jetzt auch, mit Kaffee!» Alle haben gelacht. Ich auch." },
      { w: "bb", m: 2, t: "War doch lustig … oder?" },
      { setze: { w_begonnen: true } }
    ] },
    { wenn: function (f, hat) { return hat("kaffee"); }, dann: [
      { gib: "kaffee" },
      { setze: { w_kaffee_da: true } },
      { w: "bb", m: 1, t: function (f) { return f.w_vergessen ? "Der Kaffee! Ich dachte schon, du hättest mich vergessen. Danke, dass du doch noch gekommen bist." : "Frischer Kaffee! Danke, Sweetheart. Den verschütte ich nicht. Wahrscheinlich."; } }
    ], sonst: [
      { wenn: function (f) { return f.w_kaffee && f.w_vergessen && !f.w_erinnert; }, dann: [
        { w: "bb", m: 2, t: "Oh, Sweetheart. Kommt der Kaffee noch? Ich habe gewartet." },
        { w: "sh", p: "entschuldigt", t: "Entschuldige! Ich war so lange unterwegs. Ich hole ihn im Café." },
        { w: "bb", m: 0, t: "Schon gut. Versprochen ist versprochen, oder?" },
        { setze: { w_erinnert: true } }
      ] }
    ] },
    { wenn: function (f) { return !f.w_zugehoert; }, dann: [
      { wahl: [
        { t: "«Ja, total lustig!»", tun: [
          { w: "bb", m: 0, t: "Ja … ha ha." },
          { w: "*", t: "Er schaut in seinen leeren Becher." },
          { setze: { w_gelacht: true } }
        ] },
        { t: "«Du siehst nicht aus, als ob du es lustig fandest.»", tun: [
          { w: "bb", m: 3, t: "… Merkt man das? Eigentlich war es mir furchtbar peinlich." },
          { setze: { w_zugehoert: true } },
          { zu: "w_bb" }
        ] },
        { t: "«Darf ich mich zu dir setzen?»", tun: [
          { pose: "sitzt" },
          { w: "bb", m: 0, t: "Klar. Hier ist Platz." },
          { w: "*", t: "Sie schauen eine Weile auf die Limmat. Niemand sagt etwas. Dann seufzt Biscoff Break." },
          { w: "bb", m: 3, t: "Weisst du … ich habe mitgelacht. Aber innen drin hat es gezwickt." },
          { pose: null },
          { setze: { w_zugehoert: true, w_gesessen: true } },
          { zu: "w_bb" }
        ] }
      ] }
    ], sonst: [
      { wenn: function (f) { return !f.w_wunsch_gehoert; }, dann: [
        { w: "bb", m: 2, t: "Dough Vinci hat es sicher nicht böse gemeint. Aber alle haben mich angeschaut." }
      ] },
      { wahl: [
        { t: "«Soll ich mit Dough Vinci reden?»", wenn: function (f) { return !f.w_wunsch_gehoert; }, tun: [
          { w: "bb", m: 2, t: "Hmm. Lieber nicht für mich reden." },
          { w: "bb", m: 0, t: "Aber frag ihn doch, ob er kurz herkommt. Sagen möchte ich es ihm selbst." },
          { setze: { w_wunsch_gehoert: true } }
        ] },
        { t: "«Ich hole dir einen frischen Kaffee.»", wenn: function (f) { return !f.w_kaffee; }, tun: [
          { w: "bb", m: 1, t: "Das wäre schön! Im Café bei Gold Standard gibt es den besten." },
          { setze: { w_kaffee: true } }
        ] },
        { t: "«Ich bleibe noch ein bisschen bei dir.»", tun: [
          { w: "bb", m: 0, t: "Das ist nett. Die Limmat glitzert heute schön." }
        ] }
      ] }
    ] }
  ];
  /* Dough Vinci about the joke: offered inside his other conversations. */
  REDEN.w_dv = [
    { w: "dv", m: 1, t: "Der Kaffee-Witz? Der war gut, oder?" },
    { wahl: [
      { t: "«Biscoff Break war es peinlich.»", tun: [
        { w: "dv", m: 2, t: "Er hat doch selbst gelacht! Woher soll ich denn wissen, dass ihn das stört?" },
        { wahl: [
          { t: "«Manchmal lacht man mit, damit es schneller vorbei ist.»", tun: [
            { w: "dv", m: 3, t: "… Oh. Das habe ich auch schon gemacht." },
            { w: "dv", m: 0, t: "Ich gehe zu ihm an die Bank." },
            { setze: { w_dv: "geholt", w_fuerihn: true } }
          ] },
          { t: "«Stimmt. Wissen konntest du es nicht.»", tun: [
            { w: "dv", m: 0, t: "Eben. … Aber jetzt weiss ich es. Ich gehe zu ihm an die Bank." },
            { setze: { w_dv: "geholt", w_fuerihn: true } }
          ] }
        ] }
      ] },
      { t: "«Biscoff Break möchte dir etwas sagen. Kommst du mit zur Bank?»", wenn: function (f) { return f.w_wunsch_gehoert; }, tun: [
        { w: "dv", m: 3, t: "Mir? Das klingt ernst. … Ich komme." },
        { setze: { w_dv: "geholt" } }
      ] },
      { t: "«Schon gut. Vergiss es.»", tun: [
        { w: "dv", m: 0, t: "Wie du meinst." }
      ] }
    ] }
  ];
  REDEN.w_bank = [
    { wenn: function (f) { return f.w_fuerihn; }, dann: [
      { w: "bb", m: 2, t: function (f) { return f.w_wunsch_gehoert ? "Du hast es ihm schon gesagt, Sweetheart? Ich wollte es eigentlich selbst tun." : "Oh. Du hast mit ihm geredet, Sweetheart?"; } },
      { w: "bb", m: 0, t: "Aber ich weiss, du wolltest helfen." },
      { w: "dv", m: 3, t: "Biscoff Break, stimmt das? Hat dich mein Witz gestört?" },
      { w: "bb", m: 3, t: "Ja. Ich habe gelacht, aber es hat wehgetan." }
    ], sonst: [
      { w: "bb", m: 3, t: "Dough Vinci … dein Witz heute Morgen. Ich habe gelacht, aber es hat mir wehgetan." },
      { w: "dv", m: 3, t: "Echt? Das wollte ich nicht. Ich fand nur den Kaffeefleck so schön geformt." }
    ] },
    { w: "dv", m: 0, t: "Entschuldige, Biscoff Break. Nächstes Mal mache ich Witze über MEINE Flecken. Davon habe ich genug." },
    { w: "bb", m: 1, t: "Abgemacht!" },
    { notiz: ["bb", "Humor", "Er kann über seine eigenen Missgeschicke lachen. Trotzdem hat er Gefühle, die man verletzen kann."] },
    { notiz: ["dv", "Grösse", "Wenn er merkt, dass er jemandem wehgetan hat, sagt er Entschuldigung. Ohne Ausrede."] },
    { w: "bb", m: 0, t: "Weisst du, wer heute Morgen NICHT gelacht hat? Charming Churro. Sie hat mir einfach eine Serviette gereicht." },
    { setze: { w_fertig: true, k_serviette: true } },
    { wenn: function (f) { return f.w_kaffee && !f.w_kaffee_da; }, dann: [
      { w: "bb", m: 1, t: "Ich gehe jetzt ins Café. Den Kaffee hole ich mir selbst, mach dir keine Sorgen!" },
      { setze: { w_kaffee_da: true } }
    ], sonst: [
      { w: "bb", m: 1, t: "Ich gehe jetzt ins Café. Mal sehen, ob es noch Cookies gibt." }
    ] },
    { stueck: "verstaendnis", t: function (f) {
      return "Dough Vinci wollte niemandem wehtun. Und trotzdem hat es wehgetan. Beides kann gleichzeitig wahr sein." +
        (f.w_fuerihn && f.w_wunsch_gehoert ? " Und Sweetheart hat gemerkt: Helfen heisst auch fragen, WIE jemand Hilfe möchte." : f.w_gesessen ? " Manchmal hilft es am meisten, sich einfach dazuzusetzen." : "");
    } }
  ];
  REDEN.bb_ruhe = [
    { w: "bb", m: 1, t: function (f) { return f.ende ? "Sweetheart! Ich habe gehört, es hat geklappt. Darauf einen Kaffee!" : "Hier im Café ist es gemütlich. Und mein Becher ist voll."; } }
  ];

  /* ----- Quest: Der letzte Cookie (Fairness) ----- */
  REDEN.k_start = [
    { w: "gs", m: 2, t: "Sweetheart, gut, dass du kommst! Ein Cookie, zwei Gäste. Ich will keinen enttäuschen." },
    { w: "bb", m: 0, t: "Ich habe seit dem Morgen nichts gegessen. Mein Kaffee ist ja auf dem Boden gelandet." },
    { w: "cn", m: 0, t: "Ich habe die ganze Nacht im Museum aufgepasst. Den Cookie habe ich mir seit Stunden versprochen." },
    { setze: { k_begonnen: true } },
    { w: "sh", p: "denkt", t: "Beide haben einen guten Grund. Ich frage am besten alle drei, bevor ich etwas vorschlage." }
  ];
  REDEN.k_bb = [
    { w: "bb", m: 0, t: "Ehrlich? Ich teile auch. Am liebsten mag ich sowieso den knusprigen Rand." },
    { setze: { k_bb: true } }
  ];
  REDEN.k_cn = [
    { wenn: function (f) { return f.m_weg === "gelogen" && !f.s_ehrlichkeit; }, dann: [ { zu: "m_gutmachen" } ] },
    { w: "cn", m: 2, t: "Teilen ist gut. Aber wer teilt, nimmt oft das grössere Stück. Dann gibt es Streit." },
    { w: "cn", m: 1, t: "Am liebsten mag ich die Mitte. Dort ist die meiste Schokolade." },
    { setze: { k_cn: true } }
  ];
  REDEN.k_gs = [
    { wenn: function (f) { return !f.k_gs; }, dann: [
      { w: "gs", m: 0, t: "In zwanzig Minuten ist ein neues Blech fertig, noch warm. Aber einer müsste warten." },
      { setze: { k_gs: true } }
    ] },
    { wahl: [
      { t: "«Der Cookie wird genau in der Mitte geteilt.»", tun: [
        { w: "cn", m: 0, t: "Gerecht." },
        { w: "bb", m: 0, t: "Ein halber ist besser als keiner." },
        { w: "*", t: "Beide kauen. Ganz zufrieden sieht keiner aus, aber gestritten wird nicht." },
        { setze: { k_weg: "halb" } }, { zu: "k_schluss" }
      ] },
      { t: "«Einer teilt, der andere darf zuerst wählen.»", wenn: function (f) { return f.k_cn; }, tun: [
        { w: "cn", m: 1, t: "Das ist schlau. So teilt man ganz genau." },
        { w: "bb", m: 1, t: "Ich teile! … Oh. Jetzt muss ich mir wirklich Mühe geben." },
        { setze: { k_weg: "waehlen" } }, { zu: "k_schluss" }
      ] },
      { t: "«Biscoff Break bekommt den Rand, Choc Noir die Mitte.»", wenn: function (f) { return f.k_bb && f.k_cn; }, tun: [
        { w: "bb", m: 1, t: "Der ganze Rand für mich? Perfekt!" },
        { w: "cn", m: 1, t: "Und die Mitte für mich. Niemand muss auf etwas verzichten." },
        { setze: { k_weg: "passend" } }, { zu: "k_schluss" }
      ] },
      { t: "«Choc Noir bekommt ihn. Er hat die ganze Nacht gearbeitet.»", tun: [
        { wenn: function (f) { return f.k_gs; }, dann: [
          { w: "sh", p: "spricht", t: "Und Biscoff Break bekommt den ersten vom neuen Blech, noch warm." },
          { w: "bb", m: 1, t: "Warm? Dann warte ich gern!" },
          { w: "cn", m: 1, t: "Einverstanden. Danke, Biscoff Break." }
        ], sonst: [
          { w: "bb", m: 2, t: "Oh. Okay." },
          { w: "cn", m: 2, t: "Danke. Aber so richtig schmeckt er mir nicht, wenn Biscoff Break zuschaut." }
        ] },
        { setze: { k_weg: "cn" } }, { zu: "k_schluss" }
      ] },
      { t: "«Biscoff Break bekommt ihn. Er hatte heute schon genug Pech.»", tun: [
        { wenn: function (f) { return f.k_gs; }, dann: [
          { w: "sh", p: "spricht", t: "Und Choc Noir bekommt den ersten vom neuen Blech, noch warm." },
          { w: "cn", m: 1, t: "Warm ist er am besten. Ich warte." },
          { w: "bb", m: 1, t: "Danke, Choc Noir!" }
        ], sonst: [
          { w: "cn", m: 3, t: "Pech ist kein Grund … Aber gut." },
          { w: "bb", m: 3, t: "Danke. Magst du abbeissen, Choc Noir?" }
        ] },
        { setze: { k_weg: "bb" } }, { zu: "k_schluss" }
      ] },
      { t: "«Ich frage zuerst noch die anderen.»", wenn: function (f) { return !(f.k_bb && f.k_cn); }, tun: [
        { w: "gs", m: 0, t: "Gute Idee. Ich halte den Cookie so lange fest." }
      ] }
    ] }
  ];
  REDEN.k_schluss = [
    { setze: { k_fertig: true, k_danke: true } },
    { notiz: ["cn", "Gerechtigkeit", "Er denkt genau darüber nach, was gerecht ist."] },
    { w: "gs", m: 1, t: "Geschafft! Übrigens: Charming Churro sagt hier jedem Danke. Sogar dem Geschirrspüler." },
    { stueck: "fairness", t: function (f) {
      return f.k_weg === "passend" ? "Gerecht heisst nicht immer: alle bekommen genau das Gleiche. Wer fragt, was jeder am liebsten mag, findet manchmal etwas Besseres."
        : f.k_weg === "halb" ? "Halb und halb ist gerecht. Und trotzdem war keiner ganz zufrieden. Vielleicht hätte eine Frage mehr geholfen: Was brauchst du eigentlich?"
        : f.k_weg === "waehlen" ? "Einer teilt, der andere wählt: So passen beide gut auf. Gerecht sein kann man sich auch ausdenken."
        : f.k_gs ? "Nicht beide bekamen dasselbe. Aber beide bekamen etwas Gutes. Gerecht heisst: an alle denken."
        : "Einer bekam den Cookie, der andere schaute zu. Beide Gründe waren gut. Gerecht zu sein ist manchmal wirklich schwierig.";
    } }
  ];

  /* ----- Quest: Kunst ist Geschmackssache (Mut) ----- */
  REDEN.a_start = [
    { w: "dv", m: 1, t: "Sweetheart! Mein neues Bild! Das grösste Meisterwerk aller Zeiten!" },
    { w: "dv", m: 0, t: "Na? Sei ehrlich. Genial, oder?" },
    { setze: { a_gesehen: true } },
    { w: "*", t: "Hm. Das Bild ist sehr … bunt. Sweetheart weiss nicht recht, ob es ihm gefällt." },
    { w: "sh", p: "denkt", t: "Ich schaue es mir zuerst genau an. Links, in der Mitte und unten in der Ecke." }
  ];
  REDEN.a_farben = [
    { w: "*", t: "Orange neben Violett, Grün neben Rosa. Das beisst sich fast. Aber es leuchtet!" },
    { setze: { a_farben: true } }
  ];
  REDEN.a_formen = [
    { w: "*", t: "In der Mitte dreht sich ein grosser Wirbel, wie die Limmat bei Wind. Da steckt Bewegung drin." },
    { setze: { a_formen: true } }
  ];
  REDEN.a_ecke = [
    { w: "*", t: "Unten rechts, ganz klein: sechs runde Gesichter. Sind das … die DARLINGS?" },
    { setze: { a_ecke: true } },
    { notiz: ["dv", "Freundschaft", "In seinem wildesten Bild hat er ganz klein seine Freunde versteckt."] }
  ];
  REDEN.a_dv = [
    { wenn: function (f, hat) { return hat("pinsel"); }, dann: [
      { gib: "pinsel" }, { setze: { a_pinsel_da: true } },
      { w: "dv", m: 1, t: "Mein Pinsel! Wo war er? … Hinter der Säule. Natürlich. Danke, Sweetheart!" },
      { notiz: ["dv", "Dankbarkeit", "Über seinen alten Pinsel freut er sich mehr als über jedes Lob."] }
    ] },
    { wenn: function (f) { return f.a_fertig; }, dann: [
      { wahl: [
        { t: "«Wegen deinem Witz heute Morgen …»", wenn: function (f) { return f.w_zugehoert && !f.w_dv && !f.w_fertig; }, tun: [ { zu: "w_dv" } ] },
        { t: "«Was machst du gerade?»", tun: [
          { w: "dv", m: 1, t: function (f) { return f.ende ? "Ich male dich und Charming Churro. Abstrakt natürlich. Ihr seid zwei Kringel." : f.a_pinsel && !f.a_pinsel_da ? "Ich suche immer noch meinen Lieblingspinsel. Im Museum hatte ich ihn noch …" : "Das nächste Meisterwerk. Aber pssst."; } }
        ] }
      ] }
    ], sonst: [
      { wahl: [
        { t: "«Das ist das schönste Bild der Welt!»", tun: [
          { w: "dv", m: 1, t: "Ich weiss!" },
          { w: "dv", m: 0, t: "… Was genau gefällt dir denn?" },
          { w: "sh", p: "verwirrt", t: "Äh … alles?" },
          { w: "dv", m: 2, t: "Alles. Hm. Das sagen alle. Schau es dir ruhig nochmals an." },
          { setze: { a_alles: true } }
        ] },
        { t: "«Das gefällt mir überhaupt nicht.»", wenn: function (f) { return !f.a_grob; }, tun: [
          { w: "dv", m: 3, t: "Überhaupt nicht?" },
          { w: "dv", m: 2, t: "… Gut. Ist ja Geschmackssache." },
          { w: "*", t: "Er dreht sich zur Wand. Ehrlich war das. Aber war es auch freundlich?" },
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
        { t: "«Mir gefällt, wie du die Farben kombiniert hast. Die leuchten richtig.»", wenn: function (f) { return f.a_farben; }, tun: [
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
        { t: "«Wegen deinem Witz heute Morgen …»", wenn: function (f) { return f.w_zugehoert && !f.w_dv && !f.w_fertig; }, tun: [ { zu: "w_dv" } ] },
        { t: "«Ich schaue es mir noch genauer an.»", tun: [
          { w: "dv", m: 0, t: "Nimm dir Zeit. Grosse Kunst braucht das." }
        ] }
      ] }
    ] }
  ];
  REDEN.a_schluss = [
    { w: "dv", m: 0, t: "Ein kleines ehrliches Kompliment ist mir lieber als ein riesiges, das nichts meint. Aber sag das niemandem." },
    { wenn: function (f) { return f.m_milde; }, dann: [
      { w: "dv", m: 1, t: "Choc Noir war übrigens schon hier. Er hat genickt. ZWEIMAL." }
    ] },
    { w: "dv", m: 0, t: "Charming Churro würde das Bild verstehen. Die übt jeden Tag, auch wenn keiner zuschaut. Fast so fleissig wie ich." },
    { w: "dv", m: 2, t: "Nur unterschreiben kann ich es nicht: Mein Lieblingspinsel ist weg. Im Museum hatte ich ihn noch …" },
    { setze: { a_fertig: true, k_fleiss: true, a_pinsel: true } },
    { stueck: "mut", t: function (f) {
      return (f.a_grob ? "Zuerst war Sweetheart ehrlich, aber grob. Dann hat er genau hingeschaut. " : f.a_alles ? "«Alles ist schön» war leicht gesagt, aber es hat nichts bedeutet. " : "") +
        "Es braucht Mut, ehrlich und freundlich zugleich zu sein. Ein Kompliment muss nicht riesig sein. Es muss stimmen.";
    } }
  ];

  /* ----- Finale: Das perfekte Kompliment ----- */
  REDEN.t_zettel = [
    { w: "*", t: "An der Wand hängt ein Zettel mit geschwungener Schrift:" },
    { w: "*", t: "«Schlusstanz: Alle dürfen mitmachen! Auch wer zwei linke Füsse hat. C. C.»" },
    { setze: { f_zettel: true } }
  ];
  REDEN.t_platz = [
    { pose: "sitzt" },
    { w: "*", t: "Sweetheart setzt sich leise in die dritte Reihe." },
    { w: "*", t: "Charming Churro dreht sich, stolpert, lacht kurz. «Nochmal!» Sie übt die Drehung fünfmal. Beim sechsten Mal klappt sie." },
    { pose: null },
    { w: "sh", p: "hoert-zu", t: "Von aussen sieht es so leicht aus. Dabei steckt so viel Üben darin." },
    { setze: { f_probe: true } }
  ];
  REDEN.finale = [
    { wenn: function (f) { return !f.f_begonnen; }, dann: [
      { w: "cc", m: 0, t: "Sweetheart! Du warst lange unterwegs. Hast du deine Wörter gefunden?" },
      { w: "sh", p: "erroetet", t: "Ich glaube schon. Aber zuerst … darf ich dich etwas fragen?" },
      { w: "cc", m: 1, t: "Mich? Gern! Das fragt sonst kaum jemand." },
      { setze: { f_begonnen: true } }
    ] },
    { wahl: [
      { t: "«Was magst du am Theater am liebsten?»", wenn: function (f) { return !f.f_freude; }, tun: [
        { w: "cc", m: 1, t: "Den Moment, bevor der Vorhang aufgeht. Alle halten den Atem an. Und dann lachen sie zusammen!" },
        { setze: { f_freude: true } },
        { notiz: ["cc", "Freude", "Am liebsten mag sie den Moment, in dem alle zusammen lachen."] }
      ] },
      { t: "«Bist du auch manchmal nervös?»", wenn: function (f) { return !f.f_mut; }, tun: [
        { w: "cc", m: 3, t: "Immer! Mir zittern jedes Mal die Knie. Ich gehe trotzdem hinaus." },
        { setze: { f_mut: true } },
        { notiz: ["cc", "Mut", "Ihr zittern die Knie, und sie tritt trotzdem auf."] }
      ] },
      { t: "«Was wünschst du dir?»", wenn: function (f) { return !f.f_wunsch; }, tun: [
        { w: "cc", m: 3, t: "Dass jemand fragt, wie die Probe war. Und nicht nur sagt: schöne Schleife." },
        { w: "cc", m: 0, t: "Du hast gerade gefragt. Das ist mir aufgefallen." },
        { setze: { f_wunsch: true } },
        { notiz: ["cc", "Wunsch", "Sie möchte, dass man mehr sieht als ihre Schleife."] }
      ] },
      { t: "«Ich möchte dir etwas sagen.»", raus: true, tun: [
        { wenn: function (f) { return f.f_probe || f.f_freude || f.f_mut || f.f_zettel || f.k_serviette || f.k_danke || f.k_fleiss; }, dann: [
          { kompliment: 1 },
          { zu: "f_antwort" }
        ], sonst: [
          { w: "sh", p: "verwirrt", t: "Ich weiss noch zu wenig über dich. Darf ich dir zuerst bei der Probe zuschauen?" },
          { w: "cc", m: 1, t: "Setz dich ruhig in die dritte Reihe!" }
        ] }
      ] },
      { t: "«Ich schaue mich noch ein wenig um.»", raus: true, tun: [
        { w: "cc", m: 0, t: "Gern. Ich bin hier." }
      ] }
    ], schleife: true }
  ];
  /* What she answers to the middle part of the sentence. */
  var ANTWORT = {
    muehe: "Du hast die Probe gesehen? Die Drehung hat mich fünf Versuche gekostet. Dass das jemand bemerkt …",
    fehler: "Das Stolpern hast du also auch gesehen. Und gerade das fandest du schön? … Danke.",
    mut: "Jetzt kennst du mein Geheimnis mit den Knien. Und du hast dich heute auch getraut.",
    freude: "Genau dafür mache ich das alles. Dass du das siehst, macht MIR Freude.",
    mitmachen: "Du hast meinen Zettel gelesen! Dann tanzt du am Schluss mit. Keine Widerrede.",
    da: "Hat Biscoff Break das erzählt? Ich dachte, das hätte niemand gesehen.",
    danke: "Ein Danke kostet nichts. Aber dass es jemandem auffällt … Danke, Sweetheart.",
    fleiss: "Wer hat das verraten, Dough Vinci? Der übt selbst heimlich!"
  };
  REDEN.f_antwort = [
    { wenn: function (f) { return !f.komp_mitte; }, dann: [
      { w: "sh", p: "denkt", t: "Ich überlege es mir noch einmal." }
    ], sonst: [
      { w: "sh", p: "mutig", t: function (f) { return "«" + f.komp_satz + "»"; } },
      { wenn: function (f) { return f.komp_mitte === "schleife"; }, dann: [
        { w: "cc", m: 0, t: "Danke. Die Schleife mag ich auch." },
        { w: "cc", m: 1, t: "Das höre ich oft. Aber weisst du was? Du hast dich getraut! Magst du mich noch ein bisschen besser kennenlernen? Dann findest du sicher noch mehr." },
        { setze: { f_schleife: true, komp_mitte: null } }
      ], sonst: [
        { w: "cc", m: 2, t: function (f) { return ANTWORT[f.komp_mitte] || "Das hat mir noch niemand gesagt."; } },
        { w: "cc", m: 1, t: "Das ist das schönste Kompliment seit Langem. Weil es stimmt." },
        { w: "cc", m: 0, t: "Weisst du, was ich an DIR mag? Du hörst zu. Das können nicht viele." },
        { w: "sh", p: "herz", t: "…!" },
        { notiz: ["cc", "Herz", "Sie freut sich am meisten über Worte, die wirklich zu ihr passen."] },
        { w: "*", t: "Sweethearts Herz ist voll. Nicht, weil er perfekte Worte gefunden hat. Sondern weil er hingeschaut hat." },
        { setze: { ende: true } },
        { ende: 1 }
      ] }
    ] }
  ];
  REDEN.cc_danach = [
    { w: "cc", m: 1, t: "Sweetheart! Bleib ruhig sitzen und schau zu. Und am Schluss tanzt du mit!" }
  ];

  /* ---------- the compliment builder ---------- */
  var KOMPLIMENT = {
    anfang: ["Ich bewundere an dir,", "Ich finde es besonders schön,", "Mir ist aufgefallen,"],
    mitte: [
      { id: "muehe", t: "wie viel Mühe du dir gibst", wenn: function (f) { return f.f_probe; } },
      { id: "fehler", t: "wie du nach einem Fehler einfach weitermachst", wenn: function (f) { return f.f_probe; } },
      { id: "mut", t: "wie mutig du auftrittst, auch mit zitternden Knien", wenn: function (f) { return f.f_mut; } },
      { id: "freude", t: "wie viel Freude du anderen schenkst", wenn: function (f) { return f.f_freude; } },
      { id: "mitmachen", t: "wie du alle mitmachen lässt", wenn: function (f) { return f.f_zettel; } },
      { id: "da", t: "wie du für andere da bist, wenn etwas schiefgeht", wenn: function (f) { return f.k_serviette; } },
      { id: "danke", t: "wie du allen Danke sagst", wenn: function (f) { return f.k_danke; } },
      { id: "fleiss", t: "wie fleissig du übst, auch wenn keiner zuschaut", wenn: function (f) { return f.k_fleiss; } },
      { id: "schleife", t: "wie schön deine Schleife ist", wenn: function (f) { return !f.f_schleife; } }
    ],
    schluss: ["Das finde ich wirklich besonders.", "Das inspiriert mich.", "Ich hoffe, du weisst, wie wertvoll das ist."]
  };

  /* ---------- things that happen by themselves ---------- */
  /* On entering a place. */
  function betreten(ort, f, hat) {
    if (ort === "museum" && !f.m_begonnen) return "m_start";
    if (ort === "cafe" && !f.c_begonnen) return "c_start";
    if (ort === "cafe" && cookieBereit(f) && !f.k_begonnen) return "k_start";
    if (ort === "atelier" && f.m_weg && !f.a_gesehen) return "a_start";
    if (ort === "theater" && hat("korb")) return "t_korb";
    return null;
  }
  REDEN.t_korb = [
    { gib: "korb" },
    { w: "cc", m: 2, t: "Der Kuchen vom Café? Jetzt schon? Sag Gold Standard: Sein Kuchen rettet unsere Probe!" },
    { w: "cc", m: 1, t: "Und danke, dass du ihn getragen hast, Sweetheart." },
    { setze: { c_geliefert: true } }
  ];
  /* While walking around: x, y = where Sweetheart is. */
  function wache(ort, f, x, y) {
    if (ort === "museum" && f.m_begonnen && !f.m_noir && !f.m_weg) {
      // Choc Noir comes after Sweetheart has looked at two things, or when he heads for the door after one
      var seen = (f.m_bild ? 1 : 0) + (f.m_warum ? 1 : 0) + (f.m_angst ? 1 : 0) + (f.m_eimer ? 1 : 0);
      if (seen >= 2 || (seen >= 1 && y > 530)) return "m_noir";
    }
    return null;
  }
  /* After a piece of the heart: has a promise been left waiting? */
  function nachStueck(f) {
    if (f.w_kaffee && !f.w_kaffee_da) f.w_vergessen = true;
  }

  /* The line under «Ziel» beside the game. */
  function ziel(f, hat) {
    if (!f.prolog) return "Sprich Charming Churro vor dem Theater an (E oder Leertaste).";
    if (f.ende) return "Geschafft! Du kannst weiter durch die Stadt spazieren und mit allen reden.";
    if (voll(f)) return "Dein Herz ist voll! Charming Churro probt im Theater. Lerne sie kennen, bevor du ihr etwas sagst.";
    if (hat("korb")) return "Bring den Kuchenkorb ins Theater.";
    if (hat("kaffee")) return "Bring Biscoff Break den Kaffee an die Bank bei der Limmat.";
    if (f.m_noir && !f.m_weg) return "Choc Noir wartet im Museum auf deine Antwort.";
    if (f.w_dv === "geholt" && !f.w_fertig) return "Dough Vinci ist zur Bank an der Limmat gegangen.";
    var offen = [];
    if (!f.m_weg) offen.push("im Kunstmuseum");
    else if (f.m_weg === "gelogen" && !f.s_ehrlichkeit) offen.push("bei Choc Noir (er sucht immer noch)");
    if (!f.c_fertig) offen.push("im Café");
    if (!f.w_fertig) offen.push("auf der Bank an der Limmat");
    if (f.m_weg && !f.a_fertig) offen.push("im Atelier");
    if (cookieBereit(f)) offen.push("im Café (dort gibt es Streit um einen Cookie)");
    if (!offen.length) return "Schau dich um und rede mit allen.";
    return "Schau dich um. Etwas los ist " + offen.join(", ") + ".";
  }

  /* For trying things out: ?auto=1 and ?auto=2 play the whole story by themselves.
     Each line: place, who or what, and words that pick the answers in order. */
  var AUTO = {
    "1": [
      ["stadt", "cc"],
      ["museum", "m_bild"], ["museum", "dv", ["Warum"]], ["museum", "m_eimer"],
      ["museum", "cn", ["ganze Geschichte"]],
      ["cafe", "c_zettel"], ["cafe", "gs", ["wirklich"]], ["cafe", "gs", ["Hilfe annehmen", "Bestellung ins Theater"]],
      ["theater", null], ["cafe", "gs"],
      ["stadt", "bb", ["setzen"]], ["stadt", "bb", ["Dough Vinci reden"]], ["stadt", "bb", ["frischen Kaffee"]],
      ["atelier", "a_farben"], ["atelier", "a_formen"], ["atelier", "a_ecke"],
      ["atelier", "dv", ["Witz", "möchte dir etwas sagen"]],
      ["stadt", "bb"],
      ["atelier", "dv", ["entdeckt"]],
      ["cafe", "bb"], ["cafe", "cn"], ["cafe", "gs", ["Rand"]],
      ["museum", "m_pinsel"], ["atelier", "dv", ["Was machst"]],
      ["theater", "t_zettel"], ["theater", "t_platz"],
      ["theater", "cc", ["am liebsten", "nervös", "wünschst", "etwas sagen"]]
    ],
    "2": [
      ["stadt", "cc"],
      ["museum", "dv", ["Angst"]], ["museum", "m_bild"],
      ["museum", "cn", ["nichts gesehen", "Lassen wir"]],
      ["cafe", "c_geschirr", ["heimlich", "allein schaffst"]], ["cafe", "gs", ["Darf ich"]], ["cafe", "gs", ["wirklich"]],
      ["cafe", "gs", ["Hilfe annehmen", "Chef"]],
      ["stadt", "bb", ["total lustig"]], ["stadt", "bb", ["nicht aus"]], ["stadt", "bb", ["frischen Kaffee"]],
      ["atelier", "dv", ["schönste Bild"]], ["atelier", "dv", ["überhaupt nicht", "ehrlich"]],
      ["atelier", "a_farben"],
      ["atelier", "dv", ["Witz", "peinlich", "schneller vorbei"]],
      ["stadt", "bb"],
      ["atelier", "dv", ["nicht ganz mein Geschmack"]],
      ["stadt", "bb"],
      ["cafe", "cn", ["tut mir leid"]], ["cafe", "gs", ["Mitte geteilt"]],
      ["theater", "cc", ["etwas sagen"]],
      ["theater", "t_platz"],
      ["theater", "cc", ["etwas sagen"]]
    ]
  };

  window.SWEETHEART_GESCHICHTE = {
    NAMEN: NAMEN, BILDER: BILDER, STUECKE: STUECKE, SACHEN: SACHEN, LEUTE: LEUTE, DINGE: DINGE, REDEN: REDEN,
    KOMPLIMENT: KOMPLIMENT, betreten: betreten, wache: wache, nachStueck: nachStueck, ziel: ziel, voll: voll, AUTO: AUTO
  };
})();
