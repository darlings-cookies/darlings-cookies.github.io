/* =====================================================================
   DARLINGS – «Sweetheart – Ein Herz voller Mut»: the story, part 4 of 4
   Chapters 07 to 09 (the third day and the festival). How the steps are
   written is explained at the top of spiel-the-sweetheart-geschichte.js.
   ===================================================================== */
(function () {
  "use strict";
  var G = window.SWEETHEART_GESCHICHTE;
  if (!G) return;
  var R = G.REDEN, K = G.KAPITEL, platz = G.platz;

  /* =====================================================================
     07  Hinter dem Vorhang
     ===================================================================== */
  K[7] = {
    titel: "Hinter dem Vorhang", fertig: function (f) { return !!f.k7_fertig; }, thema: "Charming Churro · Mut", zeit: "nachmittag",
    text: "Morgen ist das Fest. Heute ist Generalprobe. Unter Sweethearts Tür liegt ein Zettel: «Kommst du um drei? Ich brauche einen ehrlichen Zuschauer. C. C.»",
    ort: ["zimmer", 260, 540], start: "k7_start",
    leute: {
      cc: function (f) { var tanzt = f.k7_gesehen && !f.k7_ehrlich && !f.k7_fertig; return platz("theater", 470, 392, { tanzt: tanzt, bild: !tanzt && !f.k7_fertig ? "churro-heiser" : undefined, rede: "k7_cc", neu: !f.k7_fertig }); },
      dv: function (f) { return platz("atelier", 626, 318, { b: 1, rede: "k7_dv" }); },
      bb: function (f) { return platz("festplatz", 652, 450, { sitz: true, rede: "k7_bb" }); }
    },
    dinge: [
      { id: "t_platz", ort: "theater", x: 196, y: 500, name: "auf die Bank setzen und genau zuschauen", rede: "k7_zuschauen",
        da: function (f) { return f.k7_begonnen && !f.k7_gesehen; }, neu: function () { return true; } }
    ],
    betreten: function (ort, f) { return ort === "theater" && !f.k7_begonnen ? "k7_theater" : null; },
    ziel: function (f) {
      if (!f.k7_begonnen) return "Charming Churro wartet im Theater auf dich.";
      if (!f.k7_gesehen) return "Sie möchte wissen, wie ihre Drehung aussieht. Stell dich an die Bank und schau genau zu, oder antworte ihr gleich.";
      if (!f.k7_fertig) return "Sprich mit Charming Churro.";
      return "Geschafft.";
    },
    vorspul: function (f, pfad) {
      f.k7_begonnen = f.k7_gesehen = f.k7_fertig = true; f.s_mut = true; f.b_buehne = true; f.f_probe = true;
      f.k7_weg = pfad === "2" ? "druck" : pfad === "3" ? "tanz" : "mitsingen"; f.k7_ehrlich = pfad !== "2"; f.k7_dran = pfad === "2" ? true : "ehrlich";
      if (pfad === "1") { f.f_mut = f.f_wunsch = f.k7_stimme_gefragt = true; f.p_wir = (f.p_wir || 0) + 1; } else if (pfad === "2") f.p_glanz = (f.p_glanz || 0) + 1; else f.p_frei = (f.p_frei || 0) + 1;
    }
  };
  R.k7_start = [
    { setze: { b_buehne: true } },
    { w: "*", t: function (f) { return f.k6_muede ? "Sweetheart wacht erst am Mittag auf. Seine Füsse tun noch weh von gestern." : "Sweetheart wacht ausgeschlafen auf. Draussen wird gehämmert: Auf dem Festplatz steht seit heute Morgen eine kleine Bühne."; } },
    { w: "sh", p: "denkt", t: "Ein ehrlicher Zuschauer. Das hat sie geschrieben. Nicht: ein Bewunderer." }
  ];
  R.k7_dv = [ { w: "dv", m: 1, t: function (f) { return f.k7_weg === "mitsingen" ? "Texttafeln für den Refrain! Jeder Buchstabe eine andere Farbe. Lesen kann man es trotzdem. Fast." : "Ich male das Bühnenbild. Charming Churro wollte «etwas Ruhiges». Ich habe Orange genommen. Ruhiges Orange."; } } ];
  R.k7_bb = [ { w: "bb", m: 1, t: function (f) { return f.k4_mod !== "cc" ? "Ich übe meine Ansage! «Willkommen am DARLINGS-Fest!» Zu laut? Zu leise? Zu viel Kaffee?" : "Morgen ist das Fest. Ich halte dann das Klebeband bereit. Man weiss ja nie."; } } ];
  R.k7_theater = [
    { setze: { k7_begonnen: true } },
    { w: "*", t: "Das Theater ist leer. Hinter dem Vorhang raschelt es." },
    { w: "cc", m: 0, t: "Sweetheart. Du bist gekommen." },
    { w: "*", t: "Ihre Stimme klingt wie Schmirgelpapier." },
    { w: "cc", m: 3, t: "Ich habe zu viel geübt. Sag es keinem, ja? Zuerst der Tanz. Schau genau hin und sag mir ehrlich, wie die Drehung ist." }
  ];
  R.k7_zuschauen = [
    { pose: "hoert-zu" },
    { w: "*", t: "Sweetheart stellt sich an den Rand und schaut. Nicht auf die Schleife. Auf die Füsse, die Arme, den Blick." },
    { w: "*", t: "Erste Drehung, zweite Drehung: Sie schaut geradeaus. Bei der dritten schaut sie auf ihre Füsse. Und stolpert." },
    { w: "sh", p: "denkt", t: "Jedes Mal an der gleichen Stelle. Und jedes Mal schaut sie kurz vorher nach unten." },
    { pose: null },
    { setze: { k7_gesehen: true, f_probe: true } }
  ];
  R.k7_cc = [
    { wenn: function (f) { return f.k7_fertig; }, dann: [ { zu: "cc_ruhe" } ] },
    /* part one: an honest opinion for someone he admires */
    { wenn: function (f) { return !f.k7_drehung; }, dann: [
      { w: "cc", m: 0, t: "Und? Wie war die Drehung? Ehrlich." },
      { wahl: [
        { t: "«Perfekt! Wie immer!»", tun: [
          { w: "cc", m: 2, t: "Das sagen alle. Dann stolpere ich wohl perfekt." },
          { w: "sh", p: "besorgt", t: "Sie hat um eine ehrliche Antwort gebeten. Und ich habe ihr eine nette gegeben." },
          { setze: { k7_schmeichel: true } }
        ] },
        { t: "«Bei der dritten Drehung schaust du auf deine Füsse. Davor nie. Vielleicht liegt es daran?»", wenn: function (f) { return f.k7_gesehen; }, raus: true, tun: [
          { w: "sh", p: "mutig", t: "Die ersten zwei sind wunderschön. Bei der dritten traust du dir nicht." },
          { w: "cc", m: 3, t: "Auf die Füsse? … Moment." },
          { w: "*", t: "Sie dreht sich. Eins, zwei, und bei drei schaut sie Sweetheart an statt den Boden. Sie steht." },
          { w: "cc", m: 1, t: "Das hat mir noch nie jemand gesagt! Alle sagen immer nur: wunderschön." },
          { setze: { k7_ehrlich: true, k7_drehung: true } },
          { notiz: ["cc", "Ehrlichkeit", "Ein ehrlicher Hinweis ist ihr lieber als zehnmal «wunderschön»."] }
        ] },
        { t: "«Ich habe nicht genau genug hingeschaut. Darf ich mich hinsetzen und nochmals zusehen?»", wenn: function (f) { return !f.k7_gesehen; }, raus: true, tun: [
          { w: "cc", m: 1, t: "Gern! Die Bank dort links. Ich mache sie nochmals." }
        ] },
        { t: "«Etwas stimmt bei der dritten Drehung nicht. Aber ich weiss nicht, was.»", wenn: function (f) { return f.k7_schmeichel && !f.k7_gesehen; }, raus: true, tun: [
          { w: "cc", m: 0, t: "Das ist schon ehrlicher. Stell dich an die Bank und schau nochmals genau hin, ja?" }
        ] },
        { t: "«Lass uns über das Lied reden.»", wenn: function (f) { return f.k7_schmeichel; }, raus: true, tun: [
          { w: "cc", m: 0, t: "Ja. Das Lied." },
          { setze: { k7_drehung: true } }
        ] }
      ], schleife: true }
    ] },
    { wenn: function (f) { return f.k7_drehung && !f.k7_weg; }, dann: [ { zu: "k7_lied" } ] },
    { wenn: function (f) { return f.k7_weg && !f.k7_fertig; }, dann: [ { zu: "k7_dran" } ] }
  ];
  /* part two: her voice is gone */
  R.k7_lied = [
    { wenn: function (f) { return !f.k7_lied; }, dann: [
      { w: "cc", m: 3, t: "Aber das Lied. Mit dieser Stimme? Alle erwarten den Schlusstanz mit Gesang. Vielleicht sage ich alles ab." },
      { wenn: function (f) { return f.k4_mod === "cc"; }, dann: [
        { w: "cc", m: 2, t: "Und ansagen soll ich auch noch. Ich hätte nie Ja sagen sollen, nur weil alle es wollten." }
      ] },
      { setze: { k7_lied: true } }
    ] },
    { wahl: [
      { t: "«Was brauchst DU denn?»", wenn: function (f) { return !f.k7_stimme_gefragt; }, tun: [
        { w: "cc", m: 3, t: "Ich? … Ehrlich? Dass ich nicht allein dort oben stehe, wenn meine Stimme bricht." },
        { setze: { k7_stimme_gefragt: true } },
        { notiz: ["cc", "Ehrlich zu sich", "Wenn man sie fragt, sagt sie ehrlich, was sie braucht."] }
      ] },
      { t: "«Bist du nervös wegen morgen?»", wenn: function (f) { return !f.f_mut; }, tun: [
        { w: "cc", m: 3, t: "Immer! Mir zittern jedes Mal die Knie. Ich gehe trotzdem hinaus." },
        { setze: { f_mut: true } },
        { notiz: ["cc", "Mut", "Ihr zittern die Knie, und sie tritt trotzdem auf."] }
      ] },
      { herz: "grenzen", t: "«Du darfst auch Nein sagen. Sogar zu einem ganzen Lied.»", wenn: function (f) { return !f.k7_nein_cc; }, tun: [
        { w: "cc", m: 2, t: "Darf ich das? … Das hast du gerade erst selbst gelernt, oder? Man sieht es dir an." },
        { setze: { k7_nein_cc: true, k7_stimme_gefragt: true } }
      ] },
      { t: "«Biscoff Break könnte ansagen. Er wünscht es sich schon lange.»", wenn: function (f) { return f.k4_mod === "cc"; }, tun: [
        { w: "cc", m: 1, t: "Biscoff Break? Natürlich! Er kennt jeden beim Namen. Ich frage ihn noch heute. Eine Sorge weniger!" },
        { setze: { k4_mod: "bb_spaet" } }
      ] },
      { t: "«Du musst singen! Alle freuen sich darauf.»", raus: true, tun: [
        { w: "cc", m: 2, t: "… Ja. Du hast recht. Ich darf niemanden enttäuschen." },
        { w: "sh", p: "besorgt", t: "Das klang gerade wie Gold Standard vor ein paar Tagen." },
        { setze: { k7_weg: "druck" } }, { plus: "glanz" }
      ] },
      { t: "«Und wenn alle den Refrain mitsingen? Dann trägt dich das ganze Fest.»", wenn: function (f) { return f.f_zettel || f.k7_stimme_gefragt; }, raus: true, tun: [
        { w: "cc", m: 1, t: "Alle zusammen … Auf meinem Zettel steht ja: Alle dürfen mitmachen. Das gilt wohl auch für mich!" },
        { w: "cc", m: 0, t: "Dough Vinci malt den Text auf Tafeln. Und ich singe nur die leisen Stellen." },
        { setze: { k7_weg: "mitsingen" } }, { plus: "wir" }
      ] },
      { t: "«Dann tanz ohne Lied. Dein Tanz erzählt auch ohne Worte.»", raus: true, tun: [
        { w: "cc", m: 3, t: "Ein Schlusstanz ganz ohne Gesang? Das gab es noch nie." },
        { w: "cc", m: 1, t: "… Dann gibt es das eben jetzt. Nur Schritte, und die Leute klatschen den Takt." },
        { setze: { k7_weg: "tanz" } }, { plus: "frei" }
      ] }
    ], schleife: true },
    { zu: "k7_dran" }
  ];
  /* part three: today it is his turn to be asked */
  R.k7_dran = [
    { wenn: function (f) { return !f.k7_dran_start; }, dann: [
      { w: "cc", m: 0, t: "So. Und jetzt du. Setz dich." },
      { pose: "hoert-zu" },
      { w: "cc", m: 2, t: function (f) { return f.k6_plan === "alles" ? "Du bist gestern in meiner Probe eingeschlafen. Du hast Ringe unter den Augen. Wie geht es DIR, Sweetheart?" : f.k6_nein === false ? "Dough Vinci erzählt, du seist an seiner Leiter eingeschlafen. Wie geht es DIR, Sweetheart?" : "Seit drei Tagen rennst du für alle durch die Stadt. Wie geht es eigentlich DIR, Sweetheart?"; } },
      { setze: { k7_dran_start: true } }
    ] },
    { wahl: [
      { t: "«Mir geht's gut! Was kann ich noch für dich tun?»", tun: [
        { w: "cc", m: 0, t: "Das war nicht die Frage." }
      ] },
      { t: "«Warum fragst du?»", tun: [
        { w: "cc", m: 1, t: "Weil du immer alle fragst. Und dich fragt keiner." }
      ] },
      { t: "«Ehrlich? Ich bin müde. Ich will allen helfen und weiss manchmal nicht mehr, wo ich anfangen soll.»", raus: true, tun: [
        { w: "sh", p: "besorgt", t: "Und ich habe Angst: Wenn ich nicht helfe, wozu bin ich dann da?" },
        { w: "cc", m: 3, t: "Oh, Sweetheart." },
        { w: "cc", m: 1, t: "Heute helfe ICH dir. Hier ist Tee. Du trinkst ihn und tust zehn Minuten lang gar nichts. Das ist eine Regieanweisung." },
        { w: "cc", m: 0, t: "Du musst dir bei uns nichts verdienen. Wir mögen dich nicht, weil du nützlich bist." },
        { setze: { k7_dran: "ehrlich" } },
        { notiz: ["cc", "Hinsehen", "Sie hat gemerkt, dass ich müde war, bevor ich es selbst gesagt habe."] }
      ] },
      { t: "«Ein bisschen müde. Aber das geht schon.»", raus: true, tun: [
        { w: "cc", m: 0, t: "«Das geht schon» sage ich auch immer. Hier ist Tee. Trink ihn trotzdem." },
        { setze: { k7_dran: true } },
        { notiz: ["cc", "Hinsehen", "Sie hat gemerkt, dass ich müde war, obwohl ich es nicht zugeben wollte."] }
      ] }
    ], schleife: true },
    { pose: null },
    { wahl: [
      { t: "«Was wünschst du dir für morgen?»", tun: [
        { w: "cc", m: 3, t: "Dass jemand fragt, wie es mir vor dem Auftritt geht. Und nicht nur sagt: schöne Schleife." },
        { w: "cc", m: 0, t: "Du hast heute gefragt. Das ist mir aufgefallen." },
        { setze: { f_wunsch: true } },
        { notiz: ["cc", "Wunsch", "Sie möchte, dass man mehr sieht als ihre Schleife."] }
      ] },
      { t: "«Danke für den Tee.»", tun: [
        { w: "cc", m: 1, t: "Danke für die Wahrheit." }
      ] }
    ] },
    { setze: { k7_fertig: true } },
    { stueck: "mut", t: function (f) {
      return (f.k7_ehrlich ? "Jemandem, den man bewundert, etwas Ehrliches zu sagen, braucht Mut. Charming Churro hat sich mehr darüber gefreut als über jedes «wunderschön». " : "«Perfekt!» war leicht gesagt. Charming Churro hatte um etwas Schwierigeres gebeten: die Wahrheit. ") +
        (f.k7_dran === "ehrlich" ? "Und noch mehr Mut braucht es, zuzugeben, dass man selbst nicht mehr kann. Sweetheart hat es gesagt. Und es wurde ihm geholfen." : "Zuzugeben, dass man selbst müde ist, ist auch Mut. Sweetheart hat es halb gesagt. Den Tee hat er trotzdem bekommen.");
    } },
    { spiel: "charming-churro", t: "Morgen steht Charming Churro auf der Bühne. Magst du mit ihr den Takt üben?", ja: "Zum Spiel «Bühne frei!»" },
    { w: "*", t: "Als Sweetheart nach Hause geht, ziehen dunkle Wolken über das Grossmünster. Der Wind reisst an den Wimpeln." },
    { kapitel: 8 }
  ];
  R.bank_7 = [
    { pose: "denkt" },
    { w: "sh", p: "denkt", t: "Mag man mich, weil ich helfe? Oder würde man mich auch mögen, wenn ich einmal gar nichts tue?" },
    { w: "*", t: "Eine Taube setzt sich neben ihn. Sie will nichts von ihm. Sie sitzt einfach da." },
    { pose: null }
  ];

  /* =====================================================================
     08  Ein Fest in Gefahr
     ===================================================================== */
  function bbMutlos(f) { return ((f.k1_wimpel === "abgenommen" ? 1 : 0) + (f.k4_brief === "abgenommen" ? 1 : 0) + (f.k6_lichter === "abgenommen" ? 1 : 0) + (f.k5_weg === "fuerihn" ? 1 : 0)) >= 2 && !f.k8_bb_gut; }
  function streit(f) { return (f.dv_gekraenkt || f.cn_kuehl || (f.k3_weg === "gelogen" && !f.k3_gut)) && !f.k8_gut; }
  function k8_alle(f) { return f.k8_wand && f.k8_buehne && f.k8_essen; }
  K[8] = {
    titel: "Ein Fest in Gefahr", fertig: function (f) { return !!f.k8_fertig; }, thema: "Alle zusammen · Zusammenarbeit", zeit: "nacht",
    text: "In der Nacht fegt ein Gewitter über die Stadt. Am frühen Morgen stehen alle auf dem Festplatz und schauen, was übrig ist. In ein paar Stunden soll das Fest beginnen.",
    ort: ["festplatz", 400, 560], start: "k8_start",
    leute: {
      dv: function (f) { return platz("festplatz", 322, 478, { b: f.k8_wand ? 1 : 2, rede: "k8_dv" }); },
      cn: function (f) { return platz("festplatz", 280, 574, { b: f.k8_wand ? 1 : 0, rede: "k8_cn" }); },
      gs: function (f) { return platz("festplatz", 560, 548, { b: f.k8_essen ? 1 : 3, rede: "k8_gs" }); },
      bb: function (f) { return platz("festplatz", 652, 450, { sitz: true, rede: "k8_bb" }); },
      cc: function (f) { return platz("festplatz", 470, 490, { b: 0, bild: f.k8_buehne ? undefined : "churro-erschoepft", rede: "k8_cc" }); }
    },
    dinge: [
      { id: "k8_wand", ort: "festplatz", x: 258, y: 548, name: "das verregnete Wandbild ansehen", rede: "k8_wand", da: function (f) { return !f.k8_wand; }, neu: function () { return true; } },
      { id: "k8_buehne", ort: "festplatz", x: 400, y: 452, name: "die umgewehte Bühne ansehen", rede: "k8_buehne", da: function (f) { return !f.k8_buehne; }, neu: function () { return true; } },
      { id: "k8_stand", ort: "festplatz", x: 690, y: 590, name: "den nassen Feststand ansehen", rede: "k8_stand", da: function (f) { return !f.k8_essen; }, neu: function () { return true; } }
    ],
    wache: function (ort, f) { return k8_alle(f) && !f.k8_fertig ? "k8_ende" : null; },
    ziel: function (f) {
      var offen = [];
      if (!f.k8_wand) offen.push("das Wandbild");
      if (!f.k8_buehne) offen.push("die Bühne");
      if (!f.k8_essen) offen.push("der Feststand");
      return offen.length ? "Drei Dinge hat der Sturm erwischt. Sieh sie dir an und entscheide mit den anderen, was damit geschieht. Noch offen: " + offen.join(", ") + "." : "Der Morgen kommt.";
    },
    vorspul: function (f, pfad) {
      f.k8_wand = f.k8_buehne = f.k8_essen = f.k8_fertig = f.k8_morgen = true; f.s_zusammenarbeit = true;
      var art = pfad === "2" ? "glanz" : pfad === "3" ? "frei" : pfad === "4" ? "klein" : "wir";
      f["p_" + art] = (f["p_" + art] || 0) + 3;
      f.k8_w = f.k8_b = f.k8_e = pfad === "2" ? "selbst" : pfad === "3" ? "anders" : pfad === "4" ? "weg" : "zusammen";
      f.b_wand = pfad === "3" || pfad === "4" ? "regen" : f.k3_loesung === "wandplan" ? "plan" : "fertig";
      if (pfad === "3" || pfad === "4") f.b_buehne = false;
    }
  };
  R.k8_start = [
    { setze: { b_wand: "regen" } },
    { w: "*", t: "Das Wandbild ist in langen Streifen die Mauer hinuntergelaufen. Das Bühnendach liegt neben dem Brunnen. Auf dem Feststand schwimmen die Kekse." },
    { w: "gs", m: 3, t: "Das Festessen. Drei Tage Arbeit." },
    { w: "dv", m: 2, t: "Mein Meisterwerk. Es weint." },
    { w: "cc", m: 3, t: "Und in ein paar Stunden kommen die Gäste." },
    { wenn: function (f) { return f.c_weg === "abgenommen" && !f.k5_gs_zus; }, dann: [
      { w: "gs", m: 0, t: "Aber Sweetheart macht das schon. Oder, Sweetheart? Du machst das doch immer." },
      { w: "*", t: "Alle schauen Sweetheart an." },
      { wahl: [
        { herz: "grenzen", t: "«Nein. Nicht allein. Das ist zu viel für einen. Aber ich bin dabei.»", tun: [
          { w: "gs", m: 3, t: "Nein? … Du hast recht. Ich habe mich daran gewöhnt, dass du es einfach machst. Das war bequem. Für mich." },
          { setze: { k8_gs_gut: true } }
        ] },
        { t: "«Ich … ich versuche es.»", tun: [
          { w: "cc", m: 2, t: "Sweetheart. Du hast mir gestern gesagt, dass du müde bist." }
        ] }
      ] }
    ], sonst: [
      { w: "gs", m: 2, t: "Ich mache eine Liste. Nein. WIR machen eine Liste. Hinter jedem Punkt ein Name." }
    ] },
    { wenn: function (f) { return streit(f); }, dann: [
      { w: "*", t: "Dough Vinci und Choc Noir stehen so weit auseinander, wie der Platz es erlaubt. Zwischen ihnen und Sweetheart ist noch etwas nicht in Ordnung." }
    ] },
    { w: "sh", p: "denkt", t: "Drei Dinge sind kaputt: das Wandbild, die Bühne, das Essen. Bei jedem gibt es mehr als einen Weg. Ich schaue mir alles an." }
  ];
  /* What is still unsettled between friends can be put right before working together. */
  R.k8_gutmachen = [
    { wenn: function (f) { return f.k3_weg === "gelogen" && !f.k3_gut; }, dann: [
      { w: "sh", p: "entschuldigt", t: "Choc Noir, bevor wir anfangen: An dem Abend an der Mauer habe ich dich angelogen. Ich wusste, wann er gemalt hat. Es tut mir leid." },
      { w: "cn", m: 2, t: "Ich wusste es. Aber es zu hören, ist etwas anderes. Erledigt." },
      { setze: { k3_gut: true } }
    ] },
    { wenn: function (f) { return f.cn_kuehl; }, dann: [
      { w: "sh", p: "entschuldigt", t: "Und ich habe etwas weitergesagt, das du mir anvertraut hast. Ich hätte dich fragen sollen." },
      { w: "cn", m: 1, t: "Ja. Hättest du. Frag mich nächstes Mal. Ich sage wahrscheinlich Ja." },
      { setze: { cn_kuehl: false } }
    ] },
    { wenn: function (f) { return f.dv_gekraenkt; }, dann: [
      { w: "sh", p: "entschuldigt", t: "Dough Vinci, ich habe dein Geheimnis verraten, ohne zu fragen, warum du es getan hast. Das war nicht fair." },
      { w: "dv", m: 0, t: "Stimmt. War es nicht. … Aber du sagst es wenigstens. Komm, halt mal den Pinsel." },
      { setze: { dv_gekraenkt: false } }
    ] },
    { setze: { k8_gut: true } }
  ];
  R.k8_wand = [
    { w: "*", t: "Orange ist in Blau gelaufen, Blau in Rosa. Unten rechts sind die sechs kleinen Gesichter noch zu erkennen." },
    { w: "dv", m: 2, t: "Drei Tage. Weg. Für ein neues reicht die Zeit nie." },
    { wahl: [
      { t: "«Ich male es mit dir nach, Strich für Strich, bis es aussieht wie vorher.»", tun: [
        { w: "dv", m: 0, t: "Du? Na gut. Du malst den Hintergrund. Aber nicht über die Linien!" },
        { pose: "spricht" }, { w: "*", t: "Sweetheart malt, bis ihm der Arm zittert. Am Mittag leuchtet das Bild wieder wie neu." }, { pose: null },
        { setze: { k8_wand: true, k8_w: "selbst", b_wand: "fertig" } }, { plus: "glanz" }
      ] },
      { t: "«Dough Vinci malt. Choc Noir spannt die Plane und sagt, wo es noch tropft. Ich mische Farben.»", tun: [
        { wenn: function (f) { return streit(f); }, dann: [
          { w: "cn", m: 3, t: "Ich soll mit ihm …? Und mit dir?" },
          { w: "sh", p: "besorgt", t: "Zuerst muss ich etwas in Ordnung bringen." },
          { zu: "k8_wand_gut" }
        ], sonst: [ { zu: "k8_wand_zus" } ] }
      ] },
      { t: "«Schaut mal genau hin. Der Regen hat mitgemalt. Vielleicht ist es so sogar besonders?»", tun: [
        { w: "dv", m: 3, t: "Der Regen … als zweiter Künstler? Die Streifen sehen aus wie die Limmat. Von oben. Bei Sturm." },
        { w: "cn", m: 2, t: "Es war nicht geplant. Aber niemand sonst hat ein Bild, an dem das Wetter mitgearbeitet hat." },
        { w: "dv", m: 1, t: "Ich signiere trotzdem. Gross. Der Regen kann nicht schreiben." },
        { setze: { k8_wand: true, k8_w: "anders", b_wand: "regen" } }, { plus: "frei" }
      ] },
      { t: "«Lassen wir die Mauer, wie sie ist. Es ist nur noch ein halber Tag.»", tun: [
        { w: "dv", m: 2, t: "Ein Fest ohne fertiges Wandbild. … Die Gesichter unten rechts sind wenigstens noch da." },
        { w: "sh", p: "spricht", t: "Die sind das Wichtigste daran." },
        { setze: { k8_wand: true, k8_w: "weg", b_wand: "regen" } }, { plus: "klein" }
      ] }
    ] }
  ];
  R.k8_wand_gut = [ { zu: "k8_gutmachen" } ];
  R.k8_gutmachen.push({ zu: "k8_wand_zus" });
  R.k8_wand_zus = [
    { w: "cn", m: 0, t: "Plane ist gespannt. Links oben tropft es noch. Jetzt nicht mehr." },
    { w: "dv", m: 1, t: "Und ich male darüber, als wäre nichts gewesen. Sweetheart: mehr Orange!" },
    { pose: "jubelt" }, { w: "*", t: "Einer malt, einer hält trocken, einer mischt. Am Mittag ist das Bild schöner als vorher. Sagt jedenfalls Dough Vinci." }, { pose: null },
    { wenn: function (f) { return f.k3_loesung === "wandplan"; }, dann: [ { setze: { b_wand: "plan" } } ], sonst: [ { setze: { b_wand: "fertig" } } ] },
    { setze: { k8_wand: true, k8_w: "zusammen" } }, { plus: "wir" }
  ];
  R.k8_buehne = [
    { w: "*", t: "Das Dach mit der Aufschrift «DARLINGS-FEST» hängt schief. Zwei Pfosten sind geknickt. Die Bretter sind heil." },
    { w: "cc", m: 3, t: "Darauf kann ich nicht tanzen. Und es regnet vielleicht nochmals." },
    { wahl: [
      { t: "«Ich hämmere sie wieder zusammen. Allein geht es am schnellsten.»", tun: [
        { pose: "traegt" }, { w: "*", t: "Sweetheart schleppt Pfosten, hält, hämmert. Die anderen schauen zu und wissen nicht recht, wo sie anfassen sollen." }, { pose: null },
        { w: "bb", m: 2, t: "Ich hätte die Nägel halten können." },
        { setze: { k8_buehne: true, k8_b: "selbst" } }, { plus: "glanz" }
      ] },
      { t: "«Gold Standard plant. Biscoff Break holt aus der Werkstatt, was fehlt. Charming Churro zeigt, wo sie Platz braucht.»", tun: [
        { wenn: function (f) { return bbMutlos(f); }, dann: [
          { w: "bb", m: 2, t: "Ich? Lieber nicht. Bei dir geht nie etwas schief, Sweetheart. Mach du das." },
          { w: "sh", p: "entschuldigt", t: "Biscoff Break, ich habe dir in den letzten Tagen zu oft etwas aus der Hand genommen. Das tut mir leid. Es sah aus wie Hilfe. Aber es hat dir gesagt: Du kannst es nicht." },
          { w: "bb", m: 3, t: "… Ein bisschen hat es das, ja." },
          { w: "sh", p: "spricht", t: "Diese Aufgabe gehört dir. Und wenn etwas herunterfällt, heben wir es auf." },
          { setze: { k8_bb_gut: true } }
        ] },
        { w: "gs", m: 1, t: "Zwei Pfosten, zwölf Nägel, ein Seil. Liste fertig!" },
        { w: "bb", m: 1, t: "Bin schon unterwegs! Ich weiss, wo alles liegt. Ich habe ja mit allen geredet." },
        { w: "*", t: "Ein Nagel fällt in den Brunnen. Niemand schimpft. Eine Stunde später steht die Bühne." },
        { setze: { k8_buehne: true, k8_b: "zusammen" } }, { plus: "wir" }
      ] },
      { t: "«Wer sagt, dass eine Bühne ein Dach braucht? Die Stufen am Brunnen sind auch eine.»", tun: [
        { w: "cc", m: 3, t: "Auf den Brunnenstufen? Mit dem Wasser im Rücken und allen rundherum?" },
        { w: "cc", m: 1, t: "… Das ist eigentlich schöner als jede Bühne." },
        { setze: { k8_buehne: true, k8_b: "anders", b_buehne: false } }, { plus: "frei" }
      ] },
      { t: "«Dieses Jahr gibt es keine Bühne. Getanzt wird auf dem Platz, mitten unter allen.»", tun: [
        { w: "cc", m: 0, t: "Ohne Bühne. Kleiner. … Aber näher. Einverstanden." },
        { setze: { k8_buehne: true, k8_b: "weg", b_buehne: false } }, { plus: "klein" }
      ] }
    ] }
  ];
  R.k8_stand = [
    { w: "*", t: "Hundert Herzkekse, aufgeweicht. Zwei Kuchen unter der Plane sind trocken geblieben." },
    { w: "gs", m: 3, t: function (f) { return f.c_weg === "abgenommen" && !f.k8_gs_gut && !f.k5_gs_zus ? "Das schaffe ich nie nochmals. Sweetheart, du backst doch sicher …?" : "Das schaffe ich allein nie nochmals. … Ich habe gerade «allein» gesagt. Merkt ihr das?"; } },
    { wahl: [
      { t: "«Ich backe bis zum Abend alles neu. Zeig mir nur den Ofen.»", tun: [
        { pose: "traegt" }, { w: "*", t: "Sweetheart backt. Blech um Blech. Gold Standard schreibt daneben eine Liste, was Sweetheart noch backen soll." }, { pose: null },
        { setze: { k8_essen: true, k8_e: "selbst" } }, { plus: "glanz" }
      ] },
      { t: "«Jeder bringt etwas aus seiner Küche mit. Gold Standard sagt, was noch fehlt.»", tun: [
        { w: "gs", m: 2, t: "Ich darf … alle fragen? Um Essen? Für MEIN Buffet?" },
        { w: "cn", m: 0, t: "Ich besitze eine Schachtel sehr gerader Waffeln." },
        { w: "dv", m: 1, t: "Ich habe Brot. Es ist bunt, aber das soll so sein." },
        { w: "gs", m: 1, t: "Ein Buffet von allen. Das habe ich noch nie gemacht. Ich brauche eine neue Liste!" },
        { setze: { k8_essen: true, k8_e: "zusammen" } }, { plus: "wir" }
      ] },
      { t: "«Aus den nassen Keksen machen wir etwas Neues: Krümel-Dessert im Becher!»", tun: [
        { w: "gs", m: 3, t: "Aufgeweichte Kekse? Als Dessert? Das steht in keinem Rezeptbuch!" },
        { w: "bb", m: 1, t: "Mit Kaffee darüber! Darin bin ich Fachmann." },
        { w: "gs", m: 1, t: "… Es schmeckt. Es schmeckt sogar sehr. Ich nenne es «Gewitterbecher»." },
        { setze: { k8_essen: true, k8_e: "anders" } }, { plus: "frei" }
      ] },
      { t: "«Zwei Kuchen sind trocken geblieben. Die reichen, wenn wir teilen.»", tun: [
        { w: "gs", m: 2, t: "Zwei Kuchen für ein ganzes Fest. Dünne Stücke." },
        { w: "sh", p: "spricht", t: "Dünn, aber für jeden eines. Und wer den Rand mag, bekommt den Rand." },
        { setze: { k8_essen: true, k8_e: "weg" } }, { plus: "klein" }
      ] }
    ] }
  ];
  R.k8_dv = [ { w: "dv", m: 2, t: function (f) { return f.k8_wand ? (f.k8_w === "anders" ? "Der Regen und ich. Ein ungleiches Duo. Aber es hat was." : "Die Mauer ist gerettet. Sprich nicht mit dem Künstler, er ist erschöpft.") : "Schau dir die Mauer an. Nein, schau lieber nicht hin."; } } ];
  R.k8_cn = [ { w: "cn", m: 0, t: function (f) { return k8_alle(f) ? "Ich habe nachgezählt. Alles ist geregelt. Ich musste es nicht allein regeln." : "Ich habe das Gewitter nicht verhindert. Es stand nicht auf der Liste."; } } ];
  R.k8_gs = [ { w: "gs", m: 2, t: function (f) { return f.k8_essen ? "Es wird ein Buffet geben. Anders als geplant. Ich gewöhne mich daran." : "Schau dir den Feststand an. Die Kekse schwimmen."; } } ];
  R.k8_bb = [ { w: "bb", m: 0, t: function (f) { return bbMutlos(f) ? "Ich setze mich lieber hin. Dann geht wenigstens nichts kaputt." : "Sag mir, wo ich anpacken soll! Ich habe sogar trockene Schuhe an. Einen."; } } ];
  R.k8_cc = [ { w: "cc", m: 0, t: function (f) { return f.k8_buehne ? "Ich weiss jetzt, wo ich tanze. Das genügt." : "Schau dir die Bühne an. Oder das, was davon übrig ist."; } } ];
  R.k8_ende = [
    { setze: { k8_fertig: true, k8_morgen: true } },
    { w: "*", t: "Die Wolken reissen auf. Über dem Grossmünster wird es hell." },
    { w: "sh", p: "denkt", t: function (f) {
      var s = (f.k8_w === "selbst" ? 1 : 0) + (f.k8_b === "selbst" ? 1 : 0) + (f.k8_e === "selbst" ? 1 : 0);
      return s >= 2 ? "Es ist fast alles geschafft. Das meiste davon habe ich getragen. Es wird ein prächtiges Fest. Und ich werde es im Sitzen feiern."
        : "Vor drei Tagen hätte ich versucht, alles allein zu retten. Heute habe ich gefragt: Wer kann was? Und plötzlich waren wir sechs.";
    } },
    { stueck: "zusammenarbeit", t: function (f) {
      var s = (f.k8_w === "selbst" ? 1 : 0) + (f.k8_b === "selbst" ? 1 : 0) + (f.k8_e === "selbst" ? 1 : 0), z = (f.k8_w === "zusammen" ? 1 : 0) + (f.k8_b === "zusammen" ? 1 : 0) + (f.k8_e === "zusammen" ? 1 : 0);
      return s >= 2 ? "Sweetheart hat das Fest fast im Alleingang gerettet. Die anderen standen daneben und wussten nicht, wo sie anfassen sollten. Zusammenarbeiten heisst auch: anderen Platz lassen, damit sie mittragen können."
        : z >= 2 ? "Einer malt, einer hält trocken, einer plant, einer rennt, eine zeigt, wo es hingehört. Keiner hätte das Fest allein gerettet. Zusammen ging es in einem halben Tag."
        : "Nicht alles wurde so, wie es geplant war. Aber jede Entscheidung haben sie gemeinsam getroffen. Auch das ist Zusammenarbeit: zusammen entscheiden, was man loslässt und was man neu erfindet.";
    } },
    { w: "*", t: "Am Abend füllt sich der Festplatz." },
    { kapitel: 9 }
  ];
  R.bank_8 = [
    { pose: "denkt" },
    { w: "sh", p: "denkt", t: "Muss ein Fest perfekt sein, damit es ein gutes Fest ist? Oder reicht es, wenn alle dabei sind?" },
    { w: "*", t: "Die Bank ist noch nass. Sweetheart bleibt lieber stehen und schaut über den Platz." },
    { pose: null }
  ];

  /* =====================================================================
     09  Ein Herz voller Mut
     ===================================================================== */
  function k9_runde(f) { return f.k9_gs && f.k9_dv && f.k9_cn && f.k9_bb; }
  K[9] = {
    titel: "Ein Herz voller Mut", thema: "Das grosse Finale · Die eigenen Worte", zeit: "abend",
    text: "Das DARLINGS-Fest beginnt. Es ist nicht das Fest, das auf dem Plan stand. Es ist das Fest, das in diesen drei Tagen entstanden ist. Geh über den Platz und besuche deine Freunde.",
    ort: ["festplatz", 420, 578], start: "k9_start",
    leute: {
      gs: function (f) { return platz("festplatz", 590, 548, { b: 1, rede: "k9_gs", neu: !f.k9_gs }); },
      dv: function (f) { return platz("festplatz", 322, 478, { b: 1, rede: "k9_dv", neu: !f.k9_dv }); },
      cn: function (f) { return platz("festplatz", 652, 450, { bild: "choc-noir-sitzt", rede: "k9_cn", neu: !f.k9_cn }); },
      bb: function (f) { return platz("festplatz", 276, 574, { b: 1, bild: f.k4_mod === "cc" ? "biscoff-mikro-tasse" : "biscoff-mikro", rede: "k9_bb", neu: !f.k9_bb }); },
      cc: function (f) { return platz("festplatz", 462, 492, { b: f.ende ? 1 : 0, tanzt: !!f.k9_tanz && !f.k9_cc_da, rede: "finale", neu: !!f.k9_ueberrascht && !f.ende }); }
    },
    wache: function (ort, f) { return ort === "festplatz" && k9_runde(f) && !f.k9_ueberrascht ? "k9_ueberraschung" : null; },
    ziel: function (f) {
      if (f.ende) return "Das Fest geht weiter. Du kannst mit allen reden, solange du magst.";
      if (!k9_runde(f)) return "Besuche deine Freunde auf dem Festplatz: Gold Standard, Dough Vinci, Choc Noir und Biscoff Break.";
      return "Charming Churro hat getanzt. Jetzt ist der Moment. Sprich sie an.";
    },
    vorspul: function () {}
  };
  R.k9_start = [
    { w: "*", t: function (f) { return G.FESTE[G.festArt(f)].text; } },
    { w: "bb", m: 1, t: function (f) { return f.k4_mod !== "cc" ? "Willkommen am DARLINGS-Fest! Guten Abend, Sweetheart! Guten Abend, Taube auf dem Brunnen! Guten Abend, alle!" : "Guten Abend, Sweetheart! Charming Churro sagt gleich an. Ich halte ihr das Mikrofon. Mit beiden Händen."; } },
    { w: "sh", p: "jubelt", t: "Es ist wirklich ein Fest geworden." }
  ];
  R.k9_gs = [
    { wenn: function (f) { return !f.k9_gs; }, dann: [
      { w: "*", t: "Charming Churro hat Gold Standard eben den «Goldenen Kochlöffel» überreicht. Er hält ihn mit beiden Händen." },
      { wenn: function (f) { return f.c_weg === "abgenommen" && !f.k5_gs_zus && !f.k8_gs_gut && f.k8_e !== "zusammen"; }, dann: [
        { w: "gs", m: 2, t: "Sweetheart. Der Löffel gehört eigentlich dir. Du hast in diesen Tagen meine halbe Arbeit gemacht, und ich habe es geschehen lassen." },
        { w: "gs", m: 0, t: "Nächstes Jahr frage ich früher. Und ich packe selbst mit an. Den Löffel hängen wir ins Café, für alle." }
      ], sonst: [
        { w: "gs", m: 1, t: "Der Löffel gehört dem ganzen Team! Ich habe eine Liste gemacht, wer alles geholfen hat. Sie ist sehr lang. Mein Name steht auch drauf, aber nicht zuoberst." },
        { w: "gs", m: 0, t: "Weisst du, was komisch ist? Mit Hilfe fühlt es sich immer noch nach MEINEM Buffet an." }
      ] },
      { setze: { k9_gs: true } },
      { notiz: ["gs", "Team", "Er ist immer noch der Fleissigste. Aber er muss nicht mehr alles allein sein."] }
    ], sonst: [ { w: "gs", m: 1, t: "Greif zu! Es hat genug. Diesmal habe ich nicht allein gezählt." } ] }
  ];
  R.k9_dv = [
    { wenn: function (f) { return !f.k9_dv; }, dann: [
      { w: "dv", m: 1, t: function (f) { return f.b_wand === "regen" ? "Schau: Ich habe signiert. «DOUGH VINCI». Und darunter, kleiner: «und der Regen»." : f.k8_w === "zusammen" ? "Schau: Ich habe signiert. «DOUGH VINCI», in den grössten Buchstaben der Stadt. Und darunter, kleiner: «und Freunde»." : "Schau: Ich habe signiert. «DOUGH VINCI», in den grössten Buchstaben der Stadt!"; } },
      { wenn: function (f) { return f.dv_gekraenkt; }, dann: [
        { w: "dv", m: 0, t: "Und wegen der Sache an der Mauer, als du mich verpetzt hast: Wir sind quitt. Du hast die Wahrheit gesagt. Ich hätte sie selbst sagen sollen." },
        { setze: { dv_gekraenkt: false } }
      ] },
      { w: "dv", m: 0, t: "Du warst der Erste, der mir ehrlich gesagt hat, was er sieht. Seither frage ich nicht mehr «Genial, oder?». Ich frage: «Was siehst du?» Meistens." },
      { setze: { k9_dv: true } },
      { notiz: ["dv", "Künstler", "Er signiert immer noch in den grössten Buchstaben. Aber er fragt jetzt, was die anderen sehen."] }
    ], sonst: [ { w: "dv", m: 1, t: "Nicht anlehnen! Die Signatur ist noch feucht." } ] }
  ];
  R.k9_cn = [
    { wenn: function (f) { return !f.k9_cn; }, dann: [
      { w: "*", t: "Choc Noir sitzt auf der Bank. Vor ihm steht ein Teller mit Kuchen. Er bewacht nichts." },
      { w: "cn", m: 1, t: function (f) { return f.k6_cn === "allein" ? "Ich sitze. Gold Standard hat heute Morgen mein Notizbuch gefunden und einfach die Hälfte abgeschrieben. Es ist ungewohnt. Ich empfehle es." : "Ich sitze. Ich esse Kuchen. Die Bühnentür bewacht sich heute selbst. Es ist ungewohnt. Ich empfehle es."; } },
      { wenn: function (f) { return f.cn_kuehl; }, dann: [
        { w: "cn", m: 0, t: "Sweetheart. Wegen neulich: Du hast etwas weitergesagt, das ich dir anvertraut hatte. Und es hat mir geholfen. Beides stimmt." },
        { w: "cn", m: 1, t: "Frag mich nächstes Mal. Ich sage wahrscheinlich Ja." },
        { setze: { cn_kuehl: false } }
      ] },
      { wenn: function (f) { return f.k3_weg === "gelogen" && !f.k3_gut; }, dann: [
        { w: "cn", m: 0, t: "Und das mit der trockenen Farbe: Ich weiss es längst. Setz dich. Der Kuchen reicht für zwei." },
        { setze: { k3_gut: true } }
      ] },
      { setze: { k9_cn: true } },
      { notiz: ["cn", "Pause", "Auch wer auf alle aufpasst, darf einmal einfach dasitzen."] }
    ], sonst: [ { w: "cn", m: 1, t: "Die Mitte vom Kuchen ist noch da. Ich habe sie für mich reserviert. Mit einem Zettel." } ] }
  ];
  R.k9_bb = [
    { wenn: function (f) { return !f.k9_bb; }, dann: [
      { wenn: function (f) { return f.k4_mod !== "cc"; }, dann: [
        { w: "bb", m: 1, t: "Sweetheart! Ich habe alle begrüsst. Jeden beim Namen! Das Mikrofon ist mir nur zweimal heruntergefallen. Beide Male hat jemand gerufen: «Macht nichts!»" }
      ], sonst: [
        { w: "bb", m: 1, t: "Sweetheart! Vorhin blieb Charming Churro die Stimme weg, mitten in der Ansage. Da habe ich einfach weitergeredet. Ich kannte ja alle Namen!" },
        { w: "bb", m: 3, t: "Sie hat gesagt, den Rest des Abends soll ich ansagen. Ich!" }
      ] },
      { w: "bb", m: 0, t: function (f) { return bbMutlos(f) ? "Weisst du, was ich mir für nächstes Jahr wünsche? Dass du mir etwas zutraust. Auch wenn es dann schief hängt." : "Danke, dass du mir Dinge zugetraut hast. Auch die, die dann schief hingen."; } },
      { setze: { k9_bb: true } },
      { notiz: ["bb", "Gastgeber", "Wenn er alle begrüsst, fühlt sich jeder willkommen. Das kann nur er."] }
    ], sonst: [ { w: "bb", m: 1, t: "Als Nächstes sage ich an: den schönsten Abend des Jahres! Hab ich das gut gesagt?" } ] }
  ];
  /* The surprise for Sweetheart: it does not depend on anything he has done. */
  R.k9_ueberraschung = [
    { setze: { k9_ueberrascht: true } },
    { w: "bb", m: 1, t: "Und jetzt kommt etwas, das auf keinem Festplan steht! Sweetheart, komm bitte nach vorn." },
    { w: "sh", p: "verwirrt", t: "Ich? Habe ich etwas vergessen? Soll ich etwas tragen?" },
    { w: "cc", m: 1, t: "Nichts tragen. Nur dastehen." },
    { w: "gs", m: 1, t: "Du hast ein Buch, in das du schreibst, was dir an uns auffällt. Wir haben uns eine Seite ausgeliehen." },
    { notiz: ["sh", "Gold Standard", "Er fragt nicht nur «Kann ich helfen?». Er fragt «Wie geht es dir?»."] },
    { notiz: ["sh", "Dough Vinci", "Er sagt mir die Wahrheit. Und hält mir trotzdem die Leiter. Meistens."] },
    { notiz: ["sh", "Choc Noir", "Er hat mich gefragt, was ICH am Fest mag. Antwort: Kuchen. Im Sitzen."] },
    { notiz: ["sh", "Biscoff Break", "Bei ihm darf mir etwas herunterfallen."] },
    { notiz: ["sh", "Charming Churro", "Er hört zu. Das können nicht viele."] },
    { buch: 1 },
    { w: "cn", m: 0, t: "Damit das klar ist: Die Seite gibt es nicht, weil du genug geholfen hast. Wir haben nicht gezählt." },
    { w: "dv", m: 1, t: "Die gäbe es auch, wenn du drei Tage auf der Bank gesessen hättest. Na gut, dann stünde etwas anderes drin." },
    { w: "sh", p: "herz", t: "…!" },
    { w: "*", t: "Zum ersten Mal seit drei Tagen muss Sweetheart gar nichts tun. Er steht einfach da. Es ist genug." },
    { w: "*", t: function (f) {
      return f.k7_weg === "mitsingen" ? "Dann tanzt Charming Churro den Schlusstanz. Beim Refrain hält Dough Vinci die Texttafeln hoch, und der ganze Platz singt für sie mit."
        : f.k7_weg === "tanz" ? "Dann tanzt Charming Churro den Schlusstanz. Ohne ein einziges Wort. Der Platz klatscht den Takt, und bei der dritten Drehung schaut sie nach vorn."
        : "Dann tanzt und singt Charming Churro den Schlusstanz. Bei der hohen Stelle bricht ihre Stimme. Einen Moment ist es still. Dann singt Biscoff Break einfach weiter, falsch und laut, und alle stimmen ein.";
    } },
    { setze: { k9_tanz: true, k9_cc_da: true } },
    { w: "*", t: "Der Applaus verklingt. Charming Churro kommt von den Stufen herunter, ausser Atem." },
    { w: "sh", p: "denkt", t: "Nach ihrem Auftritt, hat sie gesagt. Jetzt." }
  ];
  /* The finale: his own words. */
  R.finale = [
    { wenn: function (f) { return !f.k9_ueberrascht; }, dann: [
      { w: "cc", m: 1, t: "Sweetheart! Ich bin gleich dran. Geh ruhig noch zu den anderen, wir sehen uns nach dem Tanz." }
    ], sonst: [
      { wenn: function (f) { return f.ende; }, dann: [ { zu: "cc_ruhe" } ], sonst: [
        { wenn: function (f) { return !f.f_begonnen; }, dann: [
          { w: "cc", m: 1, t: "Sweetheart! Drei Tage sind um. Hast du deine Wörter gefunden?" },
          { w: "sh", p: "erroetet", t: "Ich glaube schon. Sie waren gar nicht verloren. Ich musste nur zuerst hinschauen." },
          { setze: { f_begonnen: true } }
        ] },
        { wahl: [
          { t: "«Darf ich dich vorher noch etwas fragen? Was magst du am Auftreten am liebsten?»", wenn: function (f) { return !f.f_freude; }, tun: [
            { w: "cc", m: 1, t: "Den Moment, bevor es losgeht. Alle halten den Atem an. Und dann lachen sie zusammen!" },
            { setze: { f_freude: true } },
            { notiz: ["cc", "Freude", "Am liebsten mag sie den Moment, in dem alle zusammen lachen."] }
          ] },
          { t: "«Warst du eben nervös?»", wenn: function (f) { return !f.f_mut; }, tun: [
            { w: "cc", m: 3, t: "Und wie! Mir zittern jedes Mal die Knie. Ich gehe trotzdem hinaus." },
            { setze: { f_mut: true } },
            { notiz: ["cc", "Mut", "Ihr zittern die Knie, und sie tritt trotzdem auf."] }
          ] },
          { t: "«Ich möchte dir etwas sagen.»", raus: true, tun: [
            { kompliment: 1 },
            { zu: "f_antwort" }
          ] },
          { t: "«Einen Moment noch.»", raus: true, tun: [
            { w: "cc", m: 0, t: "Ich laufe nicht weg. Ich bin viel zu ausser Atem." }
          ] }
        ], schleife: true }
      ] }
    ] }
  ];
  var ANTWORT = {
    muehe: "Du hast die Proben gesehen. Die Drehung hat mich hundert Versuche gekostet. Dass das jemand bemerkt …",
    fehler: "Das Stolpern hast du also auch gesehen. Und gerade das fandest du schön? … Danke.",
    mut: "Jetzt kennst du mein Geheimnis mit den Knien. Und du hast dich heute auch getraut.",
    freude: "Genau dafür mache ich das alles. Dass du das siehst, macht MIR Freude.",
    mitmachen: "Heute haben wirklich alle mitgemacht. Sogar die Taube. Schön, dass dir das aufgefallen ist.",
    da: "Hat Biscoff Break das erzählt? Ich dachte, die Serviette hätte niemand gesehen.",
    danke: "Ein Danke kostet nichts. Aber dass es jemandem auffällt … Danke, Sweetheart.",
    fleiss: "Wer hat das verraten, Dough Vinci? Der übt selbst heimlich!",
    hilfe: "Du hattest so viel um die Ohren. Da war das doch das Mindeste. … Aber schön, dass es bei dir angekommen ist.",
    ehrlich: "Das habe ich mich erst getraut, als du gefragt hast, was ICH brauche.",
    merken: "Du hast das die ganze Woche für alle anderen gemacht. Einer musste es für dich tun."
  };
  R.f_antwort = [
    { wenn: function (f) { return !f.komp_mitte; }, dann: [
      { w: "sh", p: "denkt", t: "Ich überlege es mir noch einmal." }
    ], sonst: [
      { w: "sh", p: "mutig", t: function (f) { return "«" + f.komp_satz + "»"; } },
      { wenn: function (f) { return f.komp_mitte === "schleife"; }, dann: [
        { w: "cc", m: 0, t: "Danke. Die Schleife mag ich auch." },
        { w: "cc", m: 1, t: "Das höre ich oft. Aber du hast dich getraut! Und du hast in diesen Tagen doch so viel mehr gesehen. Versuch es nochmals, ich höre zu." },
        { setze: { f_schleife: true, komp_mitte: null } }
      ], sonst: [
        { w: "cc", m: 2, t: function (f) { return ANTWORT[f.komp_mitte] || "Das hat mir noch niemand gesagt."; } },
        { w: "cc", m: 1, t: "Das ist das schönste Kompliment seit Langem. Weil es stimmt." },
        { wenn: function (f) { return G.nah(f) >= 3; }, dann: [
          { w: "cc", m: 0, t: "Weisst du, was ich an DIR mag? Du hörst zu. Und seit gestern weiss ich: Du sagst auch, wenn du selbst nicht mehr kannst." },
          { w: "cc", m: 1, t: "Tanzt du den Schlusstanz mit mir? Als zwei, die sich inzwischen richtig gut kennen. Und alles andere … das schauen wir, wenn die Musik vorbei ist." },
          { w: "sh", p: "herz", t: "…! Ich habe zwei linke Füsse." },
          { w: "cc", m: 1, t: "Steht auf meinem Zettel: Die dürfen mit." }
        ], sonst: [
          { w: "cc", m: 0, t: "Danke, Sweetheart. Das tut gut. Ich merke gerade: Du weisst viel über mich. Und ich weiss noch fast nichts über dich." },
          { w: "cc", m: 1, t: "Das möchte ich ändern. Erzählst du mir beim Schlusstanz, was DU magst? Ich höre zu." },
          { w: "sh", p: "herz", t: "…! Das hat mich noch niemand gefragt." }
        ] },
        { notiz: ["cc", "Herz", "Sie freut sich am meisten über Worte, die wirklich zu ihr passen."] },
        { w: "*", t: "Sweethearts Herz ist voll. Nicht, weil er die perfekten Worte gefunden hat. Sondern weil er hingeschaut, zugehört und sich getraut hat. Und weil er selbst gesehen wurde." },
        { setze: { ende: true } },
        { ende: 1 }
      ] }
    ] }
  ];
  R.bank_9 = [
    { pose: "denkt" },
    { w: "*", t: "Sweetheart lehnt sich einen Moment an die Bank. Lichter, Stimmen, Musik." },
    { w: "sh", p: "denkt", t: "Vor drei Tagen wollte ich nur ein Kompliment finden. Jetzt kenne ich fünf Freunde besser. Und mich selbst auch." },
    { pose: null }
  ];

  /* ---------- the automatic test runs, chapters 07 to 09 ---------- */
  G.AUTO["4"] = G.AUTO["3"].slice();                // a fourth run: like the third, but the festival stays small
  G.AUTOKOMP["4"] = [2, "fehler", 0];
  G.AUTO["1"].push(
    ["theater", "t_platz"],
    ["theater", "cc", ["dritten Drehung", "brauchst DU", "nervös", "Refrain mitsingen", "Warum fragst", "Ehrlich?", "wünschst"]],
    ["festplatz", "k8_wand", ["spannt die Plane"]], ["festplatz", "k8_buehne", ["Gold Standard plant"]], ["festplatz", "k8_stand", ["aus seiner Küche"]],
    ["festplatz", "gs"], ["festplatz", "dv"], ["festplatz", "cn"], ["festplatz", "bb"],
    ["festplatz", "cc", ["etwas sagen"]]
  );
  G.AUTO["2"].push(
    ["theater", "cc", ["Perfekt", "über das Lied", "Du musst singen", "geht's gut", "das geht schon", "Danke für den Tee", "versuche es"]],
    ["festplatz", "k8_wand", ["male es mit dir"]], ["festplatz", "k8_buehne", ["Allein geht"]], ["festplatz", "k8_stand", ["backe bis zum Abend"]],
    ["festplatz", "gs"], ["festplatz", "dv"], ["festplatz", "cn"], ["festplatz", "bb"],
    ["festplatz", "cc", ["etwas sagen"]], ["festplatz", "cc", ["etwas sagen"]]
  );
  var ende3 = [
    ["theater", "cc", ["nochmals zusehen"]], ["theater", "t_platz"],
    ["theater", "cc", ["dritten Drehung", "Nein sagen", "tanz ohne Lied", "Ehrlich?", "Danke für den Tee"]]
  ];
  G.AUTO["3"].push.apply(G.AUTO["3"], ende3.concat([
    ["festplatz", "k8_wand", ["Der Regen hat mitgemalt"]], ["festplatz", "k8_buehne", ["Stufen am Brunnen"]], ["festplatz", "k8_stand", ["Krümel-Dessert"]],
    ["festplatz", "dv"], ["festplatz", "cn"], ["festplatz", "gs"], ["festplatz", "bb"],
    ["festplatz", "cc", ["am liebsten", "nervös", "etwas sagen"]]
  ]));
  G.AUTO["4"].push.apply(G.AUTO["4"], ende3.concat([
    ["festplatz", "k8_wand", ["wie sie ist"]], ["festplatz", "k8_buehne", ["keine Bühne"]], ["festplatz", "k8_stand", ["trocken geblieben"]],
    ["festplatz", "dv"], ["festplatz", "cn"], ["festplatz", "gs"], ["festplatz", "bb"],
    ["festplatz", "cc", ["etwas sagen"]]
  ]));
})();
