/* =====================================================================
   DARLINGS – «Sweetheart – Ein Herz voller Mut»: the story, part 3 of 4
   Chapters 04 to 06 (the second day). How the steps are written is
   explained at the top of spiel-the-sweetheart-geschichte.js.
   ===================================================================== */
(function () {
  "use strict";
  var G = window.SWEETHEART_GESCHICHTE;
  if (!G) return;
  var R = G.REDEN, K = G.KAPITEL, stadt = G.stadt, platz = G.platz, M = 1.1;

  /* =====================================================================
     04  Dabei sein ist alles?
     ===================================================================== */
  function k4_briefe(f) { return f.k4_brief && f.k4_b_gs && f.k4_b_cn; }
  K[4] = {
    titel: "Dabei sein ist alles?", fertig: function (f) { return !!f.k4_fertig; }, thema: "Biscoff Break · Fairness", zeit: "morgen",
    text: "Der zweite Tag. Im Café verteilt Gold Standard die Aufgaben fürs Fest. Alle bekommen etwas Grosses. Nur einer nicht.",
    ort: ["cafe", 300, 548], start: "k4_start",
    leute: {
      gs: function (f) { return platz("cafe", 160, 454, { theke: true, rede: "k4_gs", neu: k4_briefe(f) && !f.k4_fertig }); },
      bb: function (f) {
        if (f.k4_fertig) return platz("festplatz", 652, 450, { sitz: true, rede: "bb_ruhe" });
        if (f.k4_brief === "selbst") return null;                         // he is out delivering the invitations himself
        if (f.k4_brief === "zusammen") return null;                       // he walks along with Sweetheart
        return platz("festplatz", 470, 520, { b: f.k4_brief ? 2 : 0, rede: "k4_bb", neu: !f.k4_brief });
      },
      cn: function (f) { return platz("museum", 250, 322, { rede: "k4_cn" }); }
    },
    ziel: function (f, hat) {
      if (!f.k4_brief) return "Biscoff Break wartet auf dem Festplatz. Er möchte dir etwas zeigen.";
      if (hat("brief_gs") || hat("brief_cn")) return "Trag die Einladungen aus: eine zu Gold Standard ins Café, eine zu Choc Noir ins Kunstmuseum.";
      if (!f.k4_fertig) return "Im Café wird abgestimmt, wer durchs Fest führt. Geh zu Gold Standard.";
      return "Geschafft.";
    },
    vorspul: function (f, pfad) {
      f.k4_brief = pfad === "2" ? "abgenommen" : pfad === "3" ? "selbst" : "zusammen"; f.k4_b_gs = f.k4_b_cn = f.k4_fertig = true; f.s_fairness = true;
      f.k4_mod = pfad === "2" ? "cc" : "bb"; f.k4_wunsch = pfad !== "2"; f.k4_spruch = pfad === "2"; f.k4_verteidigt = pfad !== "2";
      if (pfad === "2") f.p_glanz = (f.p_glanz || 0) + 1; else if (pfad === "3") f.p_frei = (f.p_frei || 0) + 2; else f.p_wir = (f.p_wir || 0) + 2;
    }
  };
  R.k4_start = [
    { w: "gs", m: 1, t: "Aufgaben für heute! Dough Vinci: das Wandbild. Charming Churro: die Probe. Choc Noir: alles kontrollieren. Ich: das Festessen." },
    { w: "gs", m: 0, t: "Und Biscoff Break … hält das Klebeband." },
    { w: "bb", m: 2, t: "Klebeband halten. Klar. Das kann ich." },
    { w: "*", t: "Biscoff Break geht hinaus. Gold Standard beugt sich zu Sweetheart." },
    { w: "gs", m: 0, t: "Unter uns: Er lässt halt alles fallen. Mit Klebeband kann wenigstens nichts passieren. Stimmt doch, oder?" },
    { wahl: [
      { t: "«Na ja … ein bisschen stimmt das schon.»", tun: [
        { w: "gs", m: 1, t: "Eben! Siehst du." },
        { w: "*", t: "An der Tür bewegt sich etwas. Stand da noch jemand?" },
        { setze: { k4_spruch: true } }
      ] },
      { t: "«Er lässt Dinge fallen. Aber nie Leute.»", tun: [
        { w: "gs", m: 2, t: "Hm. So habe ich das noch nie gesehen." },
        { setze: { k4_verteidigt: true } }
      ] },
      { herz: "mitgefuehl", t: "«Hast du ihn gefragt, was er gern machen würde?»", tun: [
        { w: "gs", m: 3, t: "Gefragt? … Nein. Ich habe verteilt. Das ging schneller." },
        { w: "gs", m: 2, t: "Na gut. Er kann die letzten zwei Einladungen austragen. Aber nur die zwei!" },
        { setze: { k4_verteidigt: true, k4_gefragt_gs: true } }
      ] },
      { t: "Nichts sagen.", tun: [
        { w: "*", t: "Sweetheart sagt nichts. Gold Standard nickt, als wäre das ein Ja." },
        { setze: { k4_still: true } }
      ] }
    ] },
    { w: "*", t: "Draussen winkt Biscoff Break vom Festplatz herüber." }
  ];
  R.k4_bb = [
    { wenn: function (f) { return !f.k4_brief; }, dann: [
      { w: "bb", m: 1, t: "Sweetheart! Schau, ich habe doch noch eine richtige Aufgabe bekommen: zwei Einladungen zur Generalprobe austragen!" },
      { w: "*", t: "Er hält zwei Umschläge hoch. Aus beiden schaut die Karte ein Stück heraus." },
      { w: "*", t: "Im Umschlag «An Gold Standard» steckt: «Bitte bewache am Fest die Bühnentür.» Im Umschlag «An Choc Noir»: «Bitte backe 100 Herzkekse.»" },
      { w: "sh", p: "denkt", t: "Die Karten sind vertauscht. Er hat es nicht bemerkt. Was mache ich?" },
      { wahl: [
        { t: "«Was würdest du am Fest eigentlich am allerliebsten machen?»", wenn: function (f) { return !f.k4_wunsch; }, tun: [
          { w: "bb", m: 3, t: "Ich? … Ansagen. Alle begrüssen, jeden beim Namen. «Willkommen am DARLINGS-Fest!»" },
          { w: "bb", m: 2, t: "Aber das fragt mich keiner. Ich bin der mit dem Klebeband." },
          { setze: { k4_wunsch: true } },
          { notiz: ["bb", "Wunsch", "Am liebsten würde er am Fest alle begrüssen, jeden beim Namen."] }
        ] },
        { t: "«Gib her. Ich tausche die Karten und trage sie schnell für dich aus.»", raus: true, tun: [
          { w: "bb", m: 2, t: "Vertauscht? Oh. … Ja, mach du das lieber. Bei dir geht nichts schief." },
          { nimm: "brief_gs" }, { nimm: "brief_cn" },
          { setze: { k4_brief: "abgenommen" } }, { plus: "glanz" },
          { w: "*", t: "Biscoff Break setzt sich auf den Brunnenrand und dreht eine Rolle Klebeband zwischen den Händen." }
        ] },
        { t: "«Schau dir die Karten nochmals genau an, bevor du losgehst.»", raus: true, tun: [
          { w: "bb", m: 3, t: "Die Karten? … «Bewache die Tür» für Gold Standard? Der kann doch gar nicht stillstehen! Die sind ja vertauscht!" },
          { w: "bb", m: 1, t: "Das habe ICH gemerkt! Also, fast. Ich tausche sie und flitze los. Bis später!" },
          { w: "*", t: "Er rennt los, kommt zurück, holt die Umschläge, die er liegen gelassen hat, und rennt wieder los." },
          { setze: { k4_brief: "selbst", k4_b_gs: true, k4_b_cn: true } }, { plus: "frei" },
          { w: "*", t: "Eine halbe Stunde später weiss die ganze Stadt, dass Generalprobe ist. Er hat es unterwegs einfach allen erzählt." }
        ] },
        { t: "«Die Karten sind vertauscht. Wollen wir sie zusammen richtig einstecken und austragen?»", raus: true, tun: [
          { w: "bb", m: 1, t: "Vertauscht? Gut, dass du es sagst! Ja, komm mit. Ich kenne die Abkürzungen." },
          { nimm: "brief_gs" }, { nimm: "brief_cn" },
          { setze: { k4_brief: "zusammen" } }, { plus: "wir" }
        ] }
      ], schleife: true }
    ], sonst: [
      { w: "bb", m: 2, t: "Ich warte hier. Mit dem Klebeband. Falls jemand Klebeband braucht." }
    ] }
  ];
  /* The invitations are handed over (a side story in front of the usual conversation). */
  G.VORRANG.push(function (id, k, f, hat) {
    if (k !== 4) return null;
    if (id === "gs" && hat("brief_gs")) return "k4_b_gs";
    if (id === "cn" && hat("brief_cn")) return "k4_b_cn";
    return null;
  });
  R.k4_b_gs = [
    { gib: "brief_gs" }, { setze: { k4_b_gs: true } },
    { wenn: function (f) { return f.k4_brief === "zusammen"; }, dann: [
      { w: "bb", m: 1, t: "Guten Morgen, Gold Standard! Post! Und dein Ofen piept, hörst du? Das dritte Blech ist fertig." },
      { w: "gs", m: 3, t: "Das dritte …? Tatsächlich! Woher weisst du, dass es das dritte ist?" },
      { w: "bb", m: 0, t: "Ich habe mitgezählt, als ich vorhin vorbeiging. Mach ich immer." },
      { w: "sh", p: "hoert-zu", t: "Er merkt sich, was jeder gerade braucht. Das ist mir noch nie aufgefallen." },
      { setze: { k4_staerke: true } }
    ], sonst: [
      { w: "gs", m: 1, t: "«100 Herzkekse backen»? Wird gemacht! … Moment. Bringst DU die? Sollte das nicht Biscoff Break machen?" },
      { w: "sh", p: "besorgt", t: "Ich … habe es ihm abgenommen." },
      { w: "gs", m: 0, t: "Siehst du. Sag ich ja." }
    ] }
  ];
  R.k4_b_cn = [
    { gib: "brief_cn" }, { setze: { k4_b_cn: true } },
    { wenn: function (f) { return f.k4_brief === "zusammen"; }, dann: [
      { w: "bb", m: 1, t: "Choc Noir! Post für dich. Und ich soll dir von der Bibliothek sagen: Dein Buch über Türschlösser ist da." },
      { w: "cn", m: 2, t: "Das hatte ich vor drei Wochen bestellt. Woher weisst du das?" },
      { w: "bb", m: 0, t: "Ich rede halt mit allen." },
      { w: "cn", m: 1, t: "«Bühnentür bewachen.» Verstanden. Danke, Biscoff Break. Du bist pünktlicher als die Post." },
      { setze: { k4_staerke: true } }
    ], sonst: [
      { w: "cn", m: 0, t: "«Bühnentür bewachen.» Verstanden. … Die Karte war zuerst im falschen Umschlag, sehe ich. Der Knick ist anders." },
      { w: "cn", m: 2, t: "Und du trägst sie aus. Nicht Biscoff Break. Interessant." }
    ] }
  ];
  R.k4_cn = [ { w: "cn", m: 0, t: "Ich kontrolliere heute alles. Zuerst kontrolliere ich die Liste, auf der steht, was ich kontrolliere." } ];
  R.k4_gs = [
    { wenn: function (f) { return f.k4_fertig; }, dann: [ { zu: "gs_ruhe" } ] },
    { wenn: function (f) { return !k4_briefe(f); }, dann: [
      { w: "gs", m: 0, t: "Keine Zeit, keine Zeit! Zuerst müssen die Einladungen raus. Dann stimmen wir ab." }
    ], sonst: [
      { geh: ["cafe", 300, 548] },
      { w: "gs", m: 1, t: "Alle da? Gut. Wir brauchen noch jemanden, der am Fest durchs Programm führt." },
      { w: "gs", m: 0, t: "Dough Vinci ist für Charming Churro. Choc Noir auch. Ich auch. Sie ist die Beliebteste, das ist doch klar. Sweetheart?" },
      { w: "*", t: "Biscoff Break steht ganz hinten bei der Tür und schaut auf seine Schuhe." },
      { wahl: [
        { t: "«Charming Churro. Alle sind für sie.»", tun: [
          { w: "cc", m: 0, t: "Oh. Ich? Zusätzlich zum Tanz und zum Lied? … Ja. Gern. Irgendwie schaffe ich das schon." },
          { w: "bb", m: 2, t: "Klar. Sie ist toll." },
          { w: "*", t: "Alle klatschen. Niemand hat gefragt, ob es sonst noch jemand gern gemacht hätte." },
          { setze: { k4_mod: "cc" } }
        ] },
        { t: "«Ich bin für Biscoff Break.»", tun: [
          { w: "gs", m: 3, t: "Biscoff Break? Der lässt doch das Mikrofon fallen! Warum er?" },
          { wenn: function (f) { return f.k4_staerke || f.k4_wunsch; }, dann: [
            { w: "sh", p: "spricht", t: function (f) { return f.k4_staerke ? "Dann fällt es eben. Aber er kennt jeden in der Stadt beim Namen. Und er merkt sich, was jeder braucht. Wer könnte besser alle begrüssen?" : "Weil er es sich wünscht. Und weil er jeden in der Stadt beim Namen kennt. Wer könnte besser alle begrüssen?"; } },
            { w: "cc", m: 1, t: "Ehrlich gesagt: Ich habe mit Tanz und Lied genug zu tun. Ich bin auch für Biscoff Break!" },
            { w: "bb", m: 3, t: "Ich? Wirklich ich?" },
            { setze: { k4_mod: "bb" } }, { plus: "wir" }
          ], sonst: [
            { w: "sh", p: "verwirrt", t: "Äh … weil er nett ist?" },
            { w: "gs", m: 0, t: "Nett sind wir alle. Vier Stimmen gegen eine: Charming Churro macht es." },
            { w: "bb", m: 1, t: "Du hast für mich gestimmt, Sweetheart? … Das hat noch nie jemand." },
            { w: "sh", p: "denkt", t: "Ich hätte Gründe gebraucht. Ich weiss gar nicht richtig, was er gut kann. Ich habe ihn nie gefragt." },
            { setze: { k4_mod: "cc", k4_stimme: true } }
          ] }
        ] },
        { t: "«Haben wir Charming Churro gefragt, ob sie das will? Und ob es sonst jemand gern machen würde?»", tun: [
          { w: "gs", m: 3, t: "Gefragt? Wir haben abgestimmt. Das ist doch gerecht!" },
          { w: "cc", m: 3, t: "Ehrlich? Ich hätte Ja gesagt, weil alle es wollen. Aber ich habe mit Tanz und Lied schon genug zu tun." },
          { w: "*", t: "Ganz hinten geht langsam eine Hand hoch." },
          { w: "bb", m: 3, t: "Ich … würde es gern machen. Wenn ich darf." },
          { w: "cn", m: 2, t: "Er kennt alle Namen. Das ist ein Vorteil, den ich nicht bestreiten kann." },
          { setze: { k4_mod: "bb", k4_wunsch: true } }, { plus: "wir" }
        ] },
        { t: "«Machen wir eine Probe: Wer mag, zeigt kurz, wie er das Fest eröffnen würde.»", tun: [
          { w: "cc", m: 1, t: "Gute Idee! Ich zuerst: «Guten Abend, verehrtes Publikum …» Hm. Klingt wie im Theater." },
          { w: "*", t: "Biscoff Break tritt vor, stolpert über das Kabel und fängt das Mikrofon mit dem Fuss." },
          { w: "bb", m: 1, t: "Hoppla! Guten Abend, Gold Standard, dein Ofen piept! Guten Abend, Choc Noir, dein Buch ist da! Guten Abend, Taube auf dem Brunnen!" },
          { w: "*", t: "Alle lachen. Aber diesmal lacht er zuerst, und alle lachen mit ihm." },
          { w: "dv", m: 1, t: "Der soll das machen. Das ist ja Kunst!" },
          { setze: { k4_mod: "bb" } }, { plus: "frei" }
        ] }
      ] },
      { zu: "k4_kuchen" }
    ] }
  ];
  /* One last piece of cake, two friends who want it. */
  R.k4_kuchen = [
    { w: "gs", m: 1, t: "Abgemacht! Zur Feier gibt es Kuchen. … Oh. Es ist nur noch ein Stück da." },
    { w: "bb", m: 0, t: "Ich habe seit dem Morgen nichts gegessen." },
    { w: "cn", m: 0, t: "Ich habe die ganze Nacht aufgepasst. Den Kuchen habe ich mir seit Stunden versprochen." },
    { w: "gs", m: 2, t: "Sweetheart, sag du. Ich will keinen enttäuschen." },
    { wahl: [
      { t: "«Fragen wir zuerst: Was mögt ihr am Kuchen eigentlich am liebsten?»", wenn: function (f) { return !f.k_gefragt; }, tun: [
        { w: "bb", m: 1, t: "Den knusprigen Rand!" },
        { w: "cn", m: 1, t: "Die Mitte. Dort ist die meiste Schokolade." },
        { setze: { k_gefragt: true } }
      ] },
      { t: "«Genau in der Mitte teilen.»", raus: true, tun: [
        { w: "cn", m: 0, t: "Gerecht." },
        { w: "bb", m: 0, t: "Ein halbes ist besser als keines." },
        { w: "*", t: "Beide kauen. Ganz zufrieden sieht keiner aus, aber gestritten wird nicht." },
        { setze: { k_weg: "halb" } }
      ] },
      { t: "«Einer teilt, der andere darf zuerst wählen.»", raus: true, tun: [
        { w: "cn", m: 1, t: "Das ist schlau. So teilt man ganz genau." },
        { w: "bb", m: 1, t: "Ich teile! … Oh. Jetzt muss ich mir wirklich Mühe geben." },
        { setze: { k_weg: "waehlen" } }
      ] },
      { t: "«Biscoff Break bekommt den Rand, Choc Noir die Mitte.»", raus: true, wenn: function (f) { return f.k_gefragt; }, tun: [
        { w: "bb", m: 1, t: "Der ganze Rand für mich? Perfekt!" },
        { w: "cn", m: 1, t: "Und die Mitte für mich. Niemand muss auf etwas verzichten." },
        { setze: { k_weg: "passend" } }
      ] },
      { t: "«Choc Noir bekommt es. Er hat am meisten gearbeitet.»", raus: true, tun: [
        { w: "bb", m: 2, t: "Oh. Okay." },
        { w: "cn", m: 2, t: "Danke. Aber so richtig schmeckt es mir nicht, wenn Biscoff Break zuschaut. … Hier, die Hälfte." },
        { setze: { k_weg: "cn" } }
      ] }
    ], schleife: true },
    { setze: { k4_fertig: true } },
    { notiz: ["cn", "Gerechtigkeit", "Er denkt genau darüber nach, was gerecht ist. Und teilt dann doch."] },
    { stueck: "fairness", t: function (f) {
      var a = f.k4_mod === "cc" && !f.k4_stimme ? "Alle waren für die Beliebteste, und Sweetheart hat mitgestimmt. Eine Abstimmung ist gerecht, wenn alle zu Wort gekommen sind. Einer wurde gar nicht gefragt."
        : f.k4_stimme ? "Sweetheart hat für Biscoff Break gestimmt, aber ohne gute Gründe. Wer sich für jemanden einsetzen will, muss wissen, was der andere kann und will."
        : "Die meisten Stimmen bekommt oft, wer am beliebtesten ist. Fair ist es erst, wenn man auch die Leisen fragt: Wer möchte? Wer kann was?";
      var b = f.k_weg === "passend" ? " Und beim Kuchen: Gerecht heisst nicht immer, dass alle genau gleich viel bekommen. Wer fragt, was jeder mag, findet manchmal etwas Besseres."
        : f.k_weg === "halb" ? " Und beim Kuchen: Halb und halb ist gerecht. Trotzdem war keiner ganz zufrieden. Vielleicht hätte eine Frage mehr geholfen."
        : f.k_weg === "waehlen" ? " Und beim Kuchen: Einer teilt, der andere wählt. Gerechtigkeit kann man sich auch ausdenken." : " Und beim Kuchen hat am Ende einer von selbst geteilt.";
      return a + b;
    } },
    { w: "*", t: "Am Nachmittag wird auf dem Festplatz gemalt, gehämmert und Kaffee getrunken. Vor allem Kaffee." },
    { kapitel: 5 }
  ];
  R.bank_4 = [
    { pose: "denkt" },
    { w: "sh", p: "denkt", t: "Alle haben abgestimmt. Ist etwas schon gerecht, nur weil die meisten dafür sind?" },
    { w: "*", t: "Und was ist mit dem, der sich nicht traut, die Hand zu heben?" },
    { pose: null }
  ];

  /* =====================================================================
     05  Worte können wehtun
     ===================================================================== */
  function k5_spur(f) { return (f.k5_s1 ? 1 : 0) + (f.k5_s2 ? 1 : 0) + (f.k5_s3 ? 1 : 0); }
  K[5] = {
    titel: "Worte können wehtun", fertig: function (f) { return !!f.k5_fertig; }, thema: "Freundschaft unter Druck · Verantwortung", zeit: "nachmittag",
    text: "Ein verschütteter Kaffee, ein schneller Witz, und alle lachen. Eine Stunde später erzählt man sich in der Stadt etwas ganz anderes. Wie wird aus einem Witz ein Gerücht?",
    ort: ["festplatz", 400, 548], start: "k5_start",
    leute: {
      bb: function (f) { return f.k5_fertig ? platz("festplatz", 652, 450, { sitz: true, rede: "bb_ruhe" }) : platz("bibliothek", 470, 340, { b: 2, rede: "k5_bb", neu: !f.k5_weg }); },
      gs: function (f) { return platz("cafe", 160, 454, { theke: true, rede: "k5_gs", neu: !f.k5_s1 }); },
      cc: function (f) { return platz("theater", 470, 392, { rede: "k5_cc", neu: f.k5_s1 && !f.k5_s2 }); },
      dv: function (f) { return platz("festplatz", 322, 478, { b: f.k5_s3 ? 3 : 1, rede: "k5_dv", neu: f.k5_s2 && !f.k5_s3 }); }
    },
    ziel: function (f) {
      if (f.k5_fertig) return "Geschafft.";
      if (!f.k5_s1) return "Biscoff Break ist verschwunden. Hör dich um: Gold Standard im Café weiss immer, was man sich erzählt.";
      if (!f.k5_gefunden) return "Wo ist Biscoff Break? Er mag stille Orte. Und woher kommt das Gerücht? Frag der Reihe nach, wer es von wem hat (" + k5_spur(f) + " von 3).";
      return "Biscoff Break sitzt in der Bibliothek. Finde heraus, woher das Gerücht kommt (" + k5_spur(f) + " von 3), und rede mit ihm.";
    },
    vorspul: function (f, pfad) {
      f.k5_fertig = f.k5_s1 = f.k5_s2 = f.k5_s3 = f.k5_gefunden = f.w_zugehoert = true; f.k_serviette = true; f.s_verantwortung = true; f.b_wand = "halb";
      f.k5_weg = pfad === "2" ? "fuerihn" : pfad === "3" ? "warten" : "selbst"; f.k5_versprochen = pfad !== "3"; f.k5_steht = pfad === "2";
      if (pfad === "2") { f.k5_last = true; f.p_glanz = (f.p_glanz || 0) + 2; } else if (pfad === "3") f.p_frei = (f.p_frei || 0) + 1; else f.p_wir = (f.p_wir || 0) + 1;
    }
  };
  R.k5_start = [
    { w: "*", t: "Biscoff Break bringt allen Kaffee an die Mauer. Auf dem letzten Meter stolpert er. Der Kaffee landet auf dem Boden, auf seinen Schuhen und ein bisschen auf dem Wandbild." },
    { w: "dv", m: 1, t: "Biscoff Break malt jetzt auch! Mit Kaffee!" },
    { w: "*", t: "Alle lachen. Biscoff Break lacht auch. Dann sammelt er die Becher ein und geht." },
    { w: "*", t: "Eine Stunde später ist er nirgends zu sehen. Und im Café wird getuschelt." }
  ];
  R.k5_gs = [
    { wenn: function (f) { return f.k5_fertig; }, dann: [ { zu: "gs_ruhe" } ] },
    { wenn: function (f) { return !f.k5_s1; }, dann: [
      { w: "gs", m: 2, t: function (f) { return "Sweetheart, hast du es gehört? Biscoff Break macht das Fest kaputt. Das sagen alle." + (f.k4_mod === "bb" ? " Vielleicht sollte er doch lieber nicht ansagen." : ""); } },
      { wahl: [
        { t: "«Wer ist denn «alle»? Von wem hast du das?»", tun: [
          { w: "gs", m: 3, t: "Von … hm. Von Charming Churro. Die hat erzählt, er habe Kaffee über das Wandbild gekippt." },
          { setze: { k5_s1: true } }
        ] },
        { t: "«Wirklich? Was hat er denn gemacht?»", tun: [
          { w: "gs", m: 0, t: "Das ganze Wandbild ruiniert! Mit einer Kanne Kaffee! Sagt man. Ich habe es von Charming Churro." },
          { w: "sh", p: "denkt", t: "Eine Kanne? Ich war dabei. Es war ein Becher, und ein paar Spritzer. Die Geschichte wird beim Erzählen grösser." },
          { setze: { k5_s1: true } }
        ] }
      ] },
      { wenn: function (f) { return f.k4_spruch; }, dann: [
        { w: "gs", m: 0, t: "Und du hast heute Morgen doch selbst gesagt, es stimmt ein bisschen, dass er alles fallen lässt!" },
        { wahl: [
          { t: "«Das habe ich nicht so gemeint.»", tun: [
            { w: "gs", m: 2, t: "Gesagt hast du es aber. Und ich habe es weitererzählt: «Sogar Sweetheart findet das.»" },
            { w: "sh", p: "besorgt", t: "Sogar Sweetheart findet das. Mein Satz ist ohne mich durch die Stadt gelaufen." },
            { setze: { k5_ausrede: true } }
          ] },
          { t: "«Stimmt. Das habe ich gesagt. Es war bequem und nicht fair. Ich sage es Biscoff Break selbst.»", tun: [
            { w: "gs", m: 3, t: "Oh. … Und ich habe es weitererzählt: «Sogar Sweetheart findet das.» Das war auch nicht fair." },
            { setze: { k5_steht: true } }
          ] }
        ] }
      ], sonst: [
        { wenn: function (f) { return f.k4_verteidigt; }, dann: [
          { w: "gs", m: 2, t: "Du hast heute Morgen gesagt: Er lässt Dinge fallen, aber nie Leute. Ich hätte besser zuhören sollen." }
        ] }
      ] },
      /* What Gold Standard expects now depends on what happened in the café in chapter 02. */
      { wenn: function (f) { return f.c_weg === "abgenommen"; }, dann: [
        { w: "gs", m: 1, t: "Ach, und Sweetheart: Die Lieferliste fürs Fest machst du, ja? Wie letztes Mal. Du kannst das so gut!" },
        { wahl: [
          { t: "«Ja … klar.»", tun: [
            { w: "*", t: "Sweetheart nimmt die Liste. Sie reicht bis zum Boden." },
            { setze: { k5_last: true } }, { plus: "glanz" }
          ] },
          { t: "«Zeig mir, wie du sie machst. Dann machen wir sie zusammen.»", tun: [
            { w: "gs", m: 2, t: "Zusammen? Letztes Mal ging es doch auch ohne mich. … Na gut. Komm, ich zeige dir meinen Trick mit den Farben." },
            { setze: { k5_gs_zus: true } }, { plus: "wir" }
          ] }
        ] }
      ], sonst: [
        { w: "gs", m: 1, t: "Übrigens: Ich habe das Festessen aufgeteilt, wie wir es im Café geübt haben. Hinter jedem Punkt steht ein Name. Nicht immer meiner!" }
      ] }
    ], sonst: [
      { w: "gs", m: 2, t: "Ich erzähle heute nichts mehr weiter. Wer weiss, was am Ende daraus wird." }
    ] }
  ];
  R.k5_cc = [
    { wenn: function (f) { return f.k5_fertig; }, dann: [ { zu: "cc_ruhe" } ] },
    { wenn: function (f) { return !f.k5_s2; }, dann: [
      { w: "sh", p: "spricht", t: "Charming Churro, hast du erzählt, Biscoff Break mache das Fest kaputt?" },
      { w: "cc", m: 3, t: "Das habe ich nie gesagt! Ich habe nur erzählt, was Dough Vinci gerufen hat: «Biscoff Break malt jetzt mit Kaffee.»" },
      { w: "cc", m: 2, t: "Lustig fand ich es eigentlich nicht. Ich habe ihm eine Serviette gereicht. Er hat so komisch gelacht." },
      { setze: { k5_s2: true, k_serviette: true } },
      { notiz: ["cc", "Aufmerksamkeit", "Als alle lachten, hat sie nicht gelacht. Sie hat ihm eine Serviette gereicht."] },
      { w: "sh", p: "denkt", t: "Sie hat einen Witz weitererzählt. Ohne das Lachen dazu klang er wie eine Nachricht." }
    ], sonst: [
      { w: "cc", m: 0, t: "Wenn du Biscoff Break findest: Sag ihm, ich warte mit der Probe, bis er wieder mag." }
    ] }
  ];
  R.k5_dv = [
    { wenn: function (f) { return f.k5_fertig; }, dann: [ { zu: "dv_ruhe" } ] },
    { wenn: function (f) { return !f.k5_s3; }, dann: [
      { w: "dv", m: 1, t: "Der Kaffee-Witz? Der war gut, oder? Der Fleck hat übrigens eine schöne Form. Ich lasse ihn drin." },
      { wahl: [
        { t: "«In der Stadt erzählt man jetzt, Biscoff Break mache das Fest kaputt.»", tun: [
          { w: "dv", m: 3, t: "Was? Das habe ich nie gesagt! Das war ein WITZ!" },
          { w: "sh", p: "spricht", t: "Dein Witz ist weitererzählt worden. Ohne dein Grinsen dazu." },
          { w: "dv", m: 2, t: "Aber er hat doch selbst gelacht!" },
          { wahl: [
            { herz: "verstaendnis", t: "«Manchmal lacht man mit, damit es schneller vorbei ist. Hast du das noch nie gemacht?»", tun: [
              { w: "dv", m: 3, t: "… Doch. Als Choc Noir mein erstes Bild «interessant» genannt hat." },
              { setze: { k5_dv_versteht: true } }
            ] },
            { t: "«Lachen heisst nicht immer, dass es lustig war.»", tun: [
              { w: "dv", m: 2, t: "Hm. Woher soll ich das denn wissen?" },
              { w: "sh", p: "spricht", t: "Indem man fragt." }
            ] }
          ] },
          { setze: { k5_s3: true } }
        ] },
        { t: "«Ja, der war lustig.»", tun: [
          { w: "dv", m: 1, t: "Sag ich doch." },
          { w: "sh", p: "besorgt", t: "Jetzt habe ich auch noch mitgelacht. Dabei wollte ich etwas ganz anderes sagen." }
        ] }
      ] }
    ], sonst: [
      { w: "dv", m: 2, t: "Ich wollte doch nur einen Witz machen. Wo ist er überhaupt?" }
    ] }
  ];
  R.k5_bb = [
    { wenn: function (f) { return !f.k5_gefunden; }, dann: [
      { w: "*", t: "Zwischen den Regalen, ganz hinten, sitzt Biscoff Break auf einem Bücherstapel." },
      { w: "bb", m: 0, t: "Oh. Hallo, Sweetheart. Hier findet mich sonst nie jemand." },
      { w: "bb", m: 2, t: "Das mit dem Kaffee vorhin … war doch lustig. Oder?" },
      { setze: { k5_gefunden: true } },
      { wahl: [
        { t: "«Ja, total lustig!»", tun: [
          { w: "bb", m: 0, t: "Ja … ha ha." },
          { w: "*", t: "Er schaut auf seine Kaffeeflecken." },
          { w: "sh", p: "besorgt", t: "Das war nicht, was er gebraucht hat." }
        ] },
        { t: "«Du siehst nicht aus, als ob du es lustig fandest.»", tun: [
          { w: "bb", m: 3, t: "… Merkt man das? Eigentlich war es mir furchtbar peinlich." },
          { setze: { w_zugehoert: true } }
        ] },
        { t: "«Darf ich mich zu dir setzen?»", tun: [
          { pose: "hoert-zu" },
          { w: "bb", m: 0, t: "Klar. Der Stapel daneben ist bequem. Lexikon A bis K." },
          { w: "*", t: "Eine Weile sagt niemand etwas. Dann seufzt Biscoff Break." },
          { w: "bb", m: 3, t: "Weisst du … ich habe mitgelacht. Aber innen drin hat es gezwickt." },
          { pose: null },
          { setze: { w_zugehoert: true, w_gesessen: true } }
        ] }
      ] }
    ] },
    { wenn: function (f) { return !f.w_zugehoert; }, dann: [
      { wahl: [
        { t: "«Entschuldige. Wie war es wirklich für dich?»", tun: [
          { w: "bb", m: 3, t: "Peinlich. Alle haben mich angeschaut. Und ich habe am lautesten gelacht, damit es schneller vorbei ist." },
          { setze: { w_zugehoert: true } }
        ] }
      ] }
    ] },
    { wenn: function (f) { return !f.k5_gesagt; }, dann: [
      { w: "bb", m: 2, t: "Und jetzt sagen alle, ich mache das Fest kaputt. Ich habe es bis hierher gehört. Vielleicht stimmt es ja. Ich mache einfach nicht mehr mit." },
      { setze: { k5_gesagt: true } },
      { wenn: function (f) { return f.k4_spruch; }, dann: [
        { w: "bb", m: 2, t: "Sogar du hast gesagt, es stimmt ein bisschen. Heute Morgen im Café. Ich stand an der Tür, Sweetheart." },
        { wahl: [
          { t: "«Das hast du falsch verstanden.»", tun: [
            { w: "bb", m: 0, t: "Ich lasse viel fallen. Aber meine Ohren sind gut." },
            { w: "sh", p: "besorgt", t: "Er hat recht. Ich habe es gesagt. Abstreiten macht es nicht ungesagt." }
          ] },
          { t: "«Ja. Das habe ich gesagt. Es tut mir leid. Es war bequem, Gold Standard recht zu geben, und es war nicht fair.»", tun: [
            { w: "sh", p: "entschuldigt", t: "Ich hätte sagen sollen, was ich wirklich über dich denke." },
            { w: "bb", m: 3, t: "… Danke, dass du es nicht abstreitest. Was denkst du denn wirklich?" },
            { w: "sh", p: "spricht", t: "Dass dir Dinge herunterfallen. Und dass du der Einzige bist, der merkt, wie es allen geht." },
            { setze: { k5_steht: true } }
          ] }
        ] }
      ] }
    ] },
    { wenn: function (f) { return k5_spur(f) < 2; }, dann: [
      { w: "sh", p: "denkt", t: "Ich weiss noch nicht, woher das Gerücht überhaupt kommt. Bevor ich etwas verspreche, höre ich mich um." },
      { w: "bb", m: 0, t: "Ich bleibe hier. Bei Lexikon A bis K." }
    ], sonst: [
      { w: "sh", p: "spricht", t: "Ich habe nachgefragt. Niemand hat gesagt, du machst das Fest kaputt. Es war Dough Vincis Witz. Beim Weitererzählen ist das Lachen verloren gegangen, und aus einem Becher wurde eine Kanne." },
      { w: "bb", m: 3, t: "Ein Witz, der gewachsen ist? … Der Witz hat trotzdem wehgetan." },
      { wahl: [
        { t: "«Ich gehe jetzt zu allen und stelle es für dich richtig.»", tun: [
          { w: "bb", m: 2, t: "Für mich? … Ja. Mach du das. Du kannst das besser." },
          { w: "*", t: "Sweetheart läuft von Tür zu Tür und erklärt es jedem einzeln. Am Abend glaubt niemand mehr das Gerücht. Biscoff Break hat dabei kein Wort gesagt." },
          { setze: { k5_weg: "fuerihn" } }, { plus: "glanz" }
        ] },
        { t: "«Wie möchtest DU es haben? Es ist deine Geschichte.»", tun: [
          { w: "bb", m: 3, t: "Ich … möchte es Dough Vinci selbst sagen. Dass es wehgetan hat. Aber bleibst du in der Nähe?" },
          { w: "sh", p: "spricht", t: "Ich stehe direkt neben dir." },
          { setze: { k5_weg: "selbst" } }, { plus: "wir" }
        ] },
        { t: "«Charming Churro kann alle zusammenrufen. Dann hören es alle auf einmal, und richtig.»", wenn: function (f) { return f.k5_s2; }, tun: [
          { w: "bb", m: 1, t: "Sie hat mir die Serviette gegeben. Ihr glaube ich. Ja, frag sie!" },
          { w: "*", t: "Charming Churro klatscht dreimal in die Hände, und alle kommen ins Theater. Darin ist sie gut." },
          { setze: { k5_weg: "cc" } }, { plus: "wir" }
        ] },
        { t: "«Dann bleiben wir eben hier. Sollen sie ruhig merken, dass du fehlst.»", tun: [
          { pose: "hoert-zu" },
          { w: "*", t: "Sie lesen im Lexikon. Bei «Kaffee» müssen beide lachen. Draussen wird es stiller und stiller: Niemand hat heute jemanden gegrüsst." },
          { pose: null },
          { w: "*", t: "Dann geht die Tür auf. Dough Vinci, mit Farbe im Gesicht." },
          { w: "dv", m: 3, t: "Hier bist du! Auf dem Platz ist es so still ohne dich, dass man die Farbe trocknen hört." },
          { setze: { k5_weg: "warten" } }, { plus: "frei" }
        ] }
      ] },
      { zu: "k5_schluss" }
    ] }
  ];
  R.k5_schluss = [
    { wenn: function (f) { return f.k5_weg === "fuerihn"; }, dann: [
      { w: "dv", m: 3, t: "Biscoff Break! Sweetheart sagt, mein Witz hat dich gestört. Stimmt das?" },
      { w: "bb", m: 2, t: "Hat er das gesagt? … Ja. Ich hätte es dir gern selbst gesagt. Aber ja." }
    ], sonst: [
      { w: "bb", m: 3, t: "Dough Vinci … dein Witz heute. Ich habe gelacht, aber es hat mir wehgetan." },
      { w: "dv", m: 3, t: function (f) { return f.k5_dv_versteht ? "Ich weiss. Du hast gelacht, damit es schneller vorbei ist. Das kenne ich." : "Echt? Das wollte ich nicht. Ich fand nur den Fleck so schön geformt."; } }
    ] },
    { w: "dv", m: 0, t: "Entschuldige, Biscoff Break. Nächstes Mal mache ich Witze über MEINE Flecken. Davon habe ich genug." },
    { w: "bb", m: 1, t: "Abgemacht!" },
    { w: "gs", m: 1, t: "Und ich wollte auch etwas Nettes sagen: Für deine Verhältnisse hast du die Einladungen richtig gut verteilt, Biscoff Break!" },
    { w: "*", t: "Biscoff Breaks Lächeln rutscht ein kleines Stück." },
    { wahl: [
      { herz: "verstaendnis", t: "«Gold Standard, wie hast du das gemeint: «für deine Verhältnisse»?»", tun: [
        { w: "gs", m: 3, t: "Na, als Lob! … Oh. Da steckt drin: Sonst kannst du nichts. Das wollte ich nicht sagen." },
        { w: "gs", m: 1, t: "Nochmals: Du hast die Einladungen gut verteilt. Punkt." },
        { w: "bb", m: 1, t: "Das ist ein viel schöneres Lob. Es ist auch kürzer." },
        { setze: { k5_lob: true } }
      ] },
      { t: "Nichts sagen. Er hat es ja nett gemeint.", tun: [
        { w: "bb", m: 0, t: "Danke, Gold Standard. Nur das mit den «Verhältnissen» … das kannst du nächstes Mal weglassen." },
        { w: "gs", m: 3, t: "Oh. Ja. Klar." },
        { w: "sh", p: "denkt", t: "Er hat es selbst gesagt. Ganz ruhig. Das hätte er heute Morgen noch nicht getan." }
      ] }
    ] },
    { notiz: ["bb", "Humor", "Er kann über seine eigenen Missgeschicke lachen. Trotzdem hat er Gefühle, die man verletzen kann."] },
    { notiz: ["dv", "Grösse", "Wenn er merkt, dass er jemandem wehgetan hat, sagt er Entschuldigung. Ohne Ausrede."] },
    { setze: { k5_fertig: true } },
    { stueck: "verantwortung", t: function (f) {
      return "Niemand wollte Biscoff Break wehtun. Einer hat einen Witz gemacht, eine hat ihn weitererzählt, einer hat ihn grösser gemacht. Jeder nur ein kleines Stück. Zusammen wurde ein Gerücht daraus." +
        (f.k4_spruch ? (f.k5_steht ? " Ein Stück davon war Sweethearts eigener Satz. Er hat ihn nicht abgestritten, sondern ist dazu gestanden." : " Ein Stück davon war Sweethearts eigener Satz. «Nicht so gemeint» macht ihn nicht ungesagt.") : " Sweetheart hat bei jedem nachgefragt: Von wem hast du das? So ist das Gerücht immer kleiner geworden.");
    } },
    { geh: ["theater", 400, 520] },
    { w: "cc", m: 1, t: "Sweetheart, warte! Heute Abend ist Probe. Ich brauche jemanden, der ehrlich zuschaut. Kommst du? Versprochen?" },
    { wahl: [
      { t: "«Versprochen!»", tun: [
        { w: "cc", m: 1, t: "Schön! Um acht, wenn die Glocke läutet." },
        { setze: { k5_versprochen: true } }
      ] },
      { t: "«Ich möchte gern. Aber versprechen kann ich es nicht: Im Moment brauchen mich so viele.»", tun: [
        { w: "cc", m: 0, t: "Das ist ehrlich. Dann freue ich mich einfach, falls du kommst." },
        { setze: { k5_versprochen: false } }
      ] }
    ] },
    { w: "*", t: "Die Sonne geht hinter dem Grossmünster unter. Um acht läutet die Glocke." },
    { kapitel: 6 }
  ];
  R.bank_5 = [
    { pose: "denkt" },
    { w: "sh", p: "denkt", t: "Wenn fünf Leute je ein kleines Stück zu etwas Gemeinem beitragen: Wer ist dann schuld? Keiner? Alle?" },
    { w: "*", t: "Und was ist mit dem, der nur zugehört und nichts gesagt hat?" },
    { pose: null }
  ];

  /* =====================================================================
     06  Auch Helden brauchen Hilfe
     ===================================================================== */
  K[6] = {
    titel: "Auch Helden brauchen Hilfe", fertig: function (f) { return !!f.k6_fertig; }, thema: "Choc Noir · Grenzen setzen", zeit: "nacht",
    text: "Es ist Abend, und alle brauchen Sweetheart gleichzeitig. Kann man an drei Orten zugleich sein? Und wer passt eigentlich auf den auf, der immer auf alle aufpasst?",
    ort: ["stadt", 640 * M, 960 * M], start: "k6_start",
    leute: {
      bb: function (f) { return !f.k6_lichter && (f.k6_plan === "bb" || f.k6_plan === "sagen") ? platz("werkstatt", 480, 340, { b: 3, rede: "k6_bb", neu: true }) : platz("werkstatt", 480, 340, { b: f.b_lichter ? 1 : 2, rede: "k6_bb_ruhe" }); },
      cc: function (f) { return platz("theater", 470, 392, { tanzt: !f.k6_probe_vorbei, rede: "k6_cc", neu: f.k6_weiter === "theater" }); },
      cn: function (f) { return platz("museum", 250, 322, { b: f.k6_cn ? 1 : 2, rede: "k6_cn", neu: f.k6_weiter === "museum" && !f.k6_cn }); },
      dv: function (f) { return f.k6_cn && !f.k6_fertig ? stadt(452, 440, { b: 1, rede: "k6_dv", neu: true }) : platz("festplatz", 322, 478, { b: 1, rede: "dv_ruhe" }); }
    },
    dinge: [
      { id: "k6_birnen", ort: "werkstatt", x: 580, y: 262, name: "im Regal nach Glühbirnen suchen", rede: "k6_birnen",
        da: function (f, hat) { return (f.k6_plan === "bb" || f.k6_plan === "sagen") && !f.k6_lichter && !hat("birnen"); }, neu: function () { return true; } },
      { id: "k6_buch", ort: "museum", x: 150, y: 316, name: "das offene Notizbuch ansehen", rede: "k6_buch",
        da: function (f) { return f.k6_weiter === "museum" && !f.k6_notiz; }, neu: function () { return true; } }
    ],
    betreten: function (ort, f) {
      if (ort === "museum" && f.k6_weiter === "museum" && !f.k6_schlaf) return "k6_museum";
      return null;
    },
    ziel: function (f, hat) {
      if (!f.k6_plan) return "Alle brauchen dich gleichzeitig.";
      if (f.k6_weiter === "werkstatt") return hat("birnen") ? "Bring die Glühbirnen zu Biscoff Break an die Werkbank." : "Hilf Biscoff Break in der Werkstatt mit der Lichterkette. Im Regal gibt es Glühbirnen.";
      if (f.k6_weiter === "theater") return "Geh ins Theater zu Charming Churro.";
      if (f.k6_cn && !f.k6_fertig) return "Vor dem Museum wartet Dough Vinci mit einer Leiter.";
      if (f.k6_weiter === "museum") return "Im Kunstmuseum brennt noch Licht. Sieh nach Choc Noir.";
      return "Geschafft.";
    },
    vorspul: function (f, pfad) {
      f.k6_plan = pfad === "2" ? "alles" : pfad === "3" ? "probe" : "sagen"; f.k6_fertig = true; f.s_grenzen = true; f.k6_notiz = true; f.k6_probe_vorbei = true;
      f.k6_cn = pfad === "2" ? "allein" : pfad === "3" ? "verraten" : "gefragt"; f.k6_nein = pfad !== "2";
      if (pfad === "1") { f.k6_cc_hilft = true; f.f_probe = true; f.b_lichter = true; f.p_wir = (f.p_wir || 0) + 2; }
      else if (pfad === "2") { f.k6_muede = true; f.b_lichter = true; f.p_glanz = (f.p_glanz || 0) + 2; }
      else { f.f_probe = true; f.b_lichter = true; f.p_frei = (f.p_frei || 0) + 1; f.cn_kuehl = true; }
    }
  };
  R.k6_start = [
    { w: "*", t: "Die Glocke läutet acht. Im Theater beginnt die Probe." },
    { w: "bb", m: 3, t: "Sweetheart! Die Lichterkette fürs Fest! Ich habe mich daraufgesetzt. Nur ganz kurz! Bleibst du und hilfst mir in der Werkstatt?" },
    { w: "gs", m: 0, t: function (f) { return f.c_weg === "abgenommen" || f.k5_last ? "Sweetheart! Das Essen für die Probe muss auf den Festplatz. Du machst das, ja? Wie immer!" : "Sweetheart! Hast du einen Moment? Jemand müsste das Essen für die Probe auf den Festplatz tragen."; } },
    { w: "sh", p: "besorgt", t: function (f) { return f.k5_versprochen ? "Die Lichter. Das Essen. Und ich habe Charming Churro versprochen, zur Probe zu kommen. Ich kann nicht an drei Orten zugleich sein." : "Die Lichter. Das Essen. Und Charming Churro freut sich, wenn ich zur Probe komme. Ich kann nicht an drei Orten zugleich sein."; } },
    { wahl: [
      { t: "«Biscoff Break ist ganz aufgelöst. Ich bleibe bei ihm.»", tun: [
        { setze: { k6_plan: "bb", k6_weiter: "werkstatt" } },
        { w: "gs", m: 2, t: "Dann trage ich das Essen eben selbst. Geht schon. Geht immer." },
        { geh: ["werkstatt", 400, 540] },
        { w: "*", t: "In der Werkstatt liegt die Lichterkette auf der Werkbank. Sieben Birnen sind zerbrochen." }
      ] },
      { t: function (f) { return f.k5_versprochen ? "«Versprochen ist versprochen. Ich gehe direkt zur Probe.»" : "«Ich gehe zur Probe.»"; }, tun: [
        { setze: { k6_plan: "probe" } },
        { w: "bb", m: 2, t: "Oh. Ja. Klar. Ich versuche es allein." },
        { w: "gs", m: 2, t: "Dann trage ich das Essen eben selbst." },
        { zu: "k6_probe" }
      ] },
      { t: "«Zuerst sage ich Charming Churro Bescheid. Vielleicht finden wir zusammen eine Lösung.»", tun: [
        { setze: { k6_plan: "sagen" } },
        { geh: ["theater", 400, 520] },
        { w: "sh", p: "spricht", t: "Charming Churro, ich möchte kommen. Aber Biscoff Break hat die Lichterkette zerbrochen und ist ganz verzweifelt, und das Essen muss auch noch auf den Platz." },
        { w: "cc", m: 1, t: "Danke, dass du es mir sagst und nicht einfach wegbleibst!" },
        { w: "cc", m: 0, t: "Weisst du was? Wir fangen eine halbe Stunde später an. Das Essen nehme ich mit, das Café liegt auf meinem Weg. Und du hilfst Biscoff Break." },
        { w: "sh", p: "erroetet", t: "Du … hilfst mir?" },
        { w: "cc", m: 1, t: "Warum nicht? Du bist nicht der Einzige hier, der helfen kann." },
        { setze: { k6_cc_hilft: true, k6_weiter: "werkstatt" } }, { plus: "wir" },
        { notiz: ["cc", "Anpacken", "Als ich nicht kommen konnte, war sie nicht beleidigt. Sie hat einfach mitgeholfen."] },
        { geh: ["werkstatt", 400, 540] },
        { w: "*", t: "In der Werkstatt liegt die Lichterkette auf der Werkbank. Sieben Birnen sind zerbrochen." }
      ] },
      { t: "«Choc Noir schafft immer alles. Ich bitte ihn, die Lichter und das Essen zu übernehmen.»", tun: [
        { setze: { k6_plan: "cn" } },
        { geh: ["museum", 400, 480] },
        { w: "cn", m: 0, t: "Lichterkette und Essen. Zusätzlich zur Nachtwache. Natürlich. Ich mache das." },
        { w: "*", t: "Er gähnt, ohne den Mund zu öffnen. Sweetheart bemerkt es kaum." },
        { zu: "k6_probe" }
      ] },
      { t: "«Ich schaffe alle drei. Wenn ich renne.»", tun: [
        { setze: { k6_plan: "alles", k6_muede: true, b_lichter: true, k6_lichter: "abgenommen" } }, { plus: "glanz" },
        { pose: "traegt" },
        { w: "*", t: "Sweetheart rennt. Kiste auf den Festplatz. Zurück in die Werkstatt, Birnen einschrauben, Biscoff Break schaut zu. Weiter ins Theater." },
        { pose: null },
        { geh: ["theater", 400, 520] },
        { w: "*", t: "Er lässt sich auf die Bank fallen. Charming Churro beginnt zu tanzen. Nach zehn Sekunden schläft er." },
        { w: "cc", m: 0, t: "Sweetheart? … Du schnarchst sehr leise. Das ist höflich." },
        { w: "cc", m: 2, t: "Du warst da. Aber gesehen hast du nichts, oder? Du siehst aus, als hättest du heute für fünf gearbeitet." },
        { setze: { k6_probe_vorbei: true, k6_weiter: "museum" } },
        { w: "*", t: "Auf dem Heimweg sieht Sweetheart: Im Kunstmuseum brennt noch Licht." }
      ] }
    ] }
  ];
  R.k6_birnen = [
    { w: "*", t: "Im Regal steht eine Schachtel: «Glühbirnen, bunt, 12 Stück». Daneben klebt ein Zettel in gerader Schrift: «Nachgefüllt. Keine Ursache.»" },
    { nimm: "birnen" }
  ];
  R.k6_bb = [
    { wenn: function (f, hat) { return !hat("birnen"); }, dann: [
      { w: "bb", m: 3, t: "Sieben Birnen kaputt! Irgendwo hier muss es neue geben. Im Regal vielleicht?" }
    ], sonst: [
      { w: "bb", m: 1, t: "Du hast Birnen gefunden! Jetzt müssen sie nur noch hinein." },
      { wahl: [
        { t: "«Gib her, ich schraube sie schnell selbst ein.»", tun: [
          { w: "*", t: "Sweetheart schraubt sieben Birnen ein. Es geht schnell. Biscoff Break hält die leere Schachtel." },
          { w: "bb", m: 2, t: "Danke. Jetzt habe ich sie kaputt gemacht, und du hast sie geflickt." },
          { setze: { k6_lichter: "abgenommen" } }
        ] },
        { t: "«Ich reiche dir die Birnen. Du schraubst.»", tun: [
          { pose: "spricht" },
          { w: "*", t: "Eine Birne rollt unter die Werkbank. Die anderen sechs sitzen. Die siebte auch, nach dem dritten Versuch." },
          { pose: null },
          { w: "bb", m: 1, t: "Sie leuchtet! Kaputt gemacht UND geflickt: beides ich!" },
          { setze: { k6_lichter: "zutrauen" } }
        ] }
      ] },
      { gib: "birnen" }, { setze: { b_lichter: true } },
      { wenn: function (f) { return f.k6_plan === "sagen"; }, dann: [
        { w: "*", t: "Die Lichterkette leuchtet. Und Sweetheart kommt genau richtig zur verschobenen Probe." },
        { zu: "k6_probe" }
      ], sonst: [
        { w: "*", t: "Die Lichterkette leuchtet. Aber die Glocke hat längst neun geschlagen. Die Probe!" },
        { setze: { k6_weiter: "theater" } }
      ] }
    ] }
  ];
  R.k6_bb_ruhe = [ { w: "bb", m: 1, t: function (f) { return f.b_lichter ? "Schau, wie sie leuchten! Ich setze mich nie wieder auf etwas. Ausser auf Stühle." : "Ich probiere es weiter. Irgendwann leuchtet sie."; } } ];
  /* The rehearsal, seen properly (or after the lights). */
  R.k6_probe = [
    { geh: ["theater", 300, 480] },
    { pose: "hoert-zu" },
    { w: "*", t: "Sweetheart stellt sich leise an den Rand. Charming Churro dreht sich, stolpert bei der dritten Drehung, lacht kurz. «Nochmal!»" },
    { w: "*", t: "Sie übt die Drehung fünfmal. Beim sechsten Mal klappt sie." },
    { pose: null },
    { w: "sh", p: "hoert-zu", t: "Von aussen sieht es so leicht aus. Dabei steckt so viel Üben darin." },
    { setze: { f_probe: true, k6_probe_vorbei: true, k6_weiter: "museum" } },
    { notiz: ["cc", "Üben", "Die schwierige Drehung übt sie sechsmal hintereinander. Stolpern bringt sie zum Lachen, nicht zum Aufgeben."] },
    { wenn: function (f) { return f.k6_plan === "probe"; }, dann: [
      { w: "*", t: function (f) { return f.k1_wimpel === "zutrauen" || f.k4_brief === "selbst" ? "Später am Abend: In der Werkstatt blinkt es. Biscoff Break hat die Lichterkette allein geflickt. Sie blinkt in einem Rhythmus, den niemand geplant hat." : "Später am Abend: In der Werkstatt ist es dunkel. Biscoff Break hat lange gewartet und ist dann nach Hause gegangen. Die Lichterkette liegt noch auf der Werkbank."; } },
      { wenn: function (f) { return f.k1_wimpel === "zutrauen" || f.k4_brief === "selbst"; }, dann: [ { setze: { b_lichter: true, k6_lichter: "allein" } }, { plus: "frei" } ], sonst: [ { plus: "klein" } ] }
    ] },
    { wenn: function (f) { return f.k6_plan === "cn"; }, dann: [ { setze: { b_lichter: true, k6_lichter: "cn" } } ] },
    { w: "*", t: "Auf dem Heimweg sieht Sweetheart: Im Kunstmuseum brennt noch Licht." }
  ];
  R.k6_cc = [
    { wenn: function (f) { return f.k6_weiter === "theater"; }, dann: [
      { w: "*", t: "Die Bühne ist fast dunkel. Charming Churro packt ihre Tanzschuhe ein." },
      { wenn: function (f) { return f.k5_versprochen; }, dann: [
        { w: "cc", m: 2, t: "Du hast es versprochen, Sweetheart. Ich habe dreimal zur Tür geschaut." },
        { wahl: [
          { t: "«Es tut mir leid. Biscoff Break brauchte mich. Ich hätte dir Bescheid sagen sollen.»", tun: [
            { w: "sh", p: "entschuldigt", t: "Ich habe nur daran gedacht, wem ich helfen kann. Nicht daran, wer auf mich wartet." },
            { w: "cc", m: 0, t: "Dass du ihm geholfen hast, verstehe ich. Sag mir nächstes Mal Bescheid. Dann ist es kein gebrochenes Versprechen, sondern ein verschobenes." },
            { setze: { k6_cc: "entschuldigt" } }
          ] },
          { t: "«Ich konnte doch nichts dafür! Alle wollten etwas von mir.»", tun: [
            { w: "cc", m: 2, t: "Das glaube ich dir. Aber ich war auch eine von «allen». Und mir hattest du etwas versprochen." },
            { w: "sh", p: "besorgt", t: "Sie hat recht. Das Versprechen galt ihr." },
            { setze: { k6_cc: "ausrede" } }
          ] }
        ] }
      ], sonst: [
        { w: "cc", m: 0, t: "Du hast es doch noch geschafft! Du hattest ja gesagt, dass du es nicht versprechen kannst. Die Probe ist vorbei, aber schön, dass du da bist." },
        { setze: { k6_cc: "ehrlich" } }
      ] },
      { setze: { k6_probe_vorbei: true, k6_weiter: "museum" } },
      { w: "*", t: "Auf dem Heimweg sieht Sweetheart: Im Kunstmuseum brennt noch Licht." }
    ], sonst: [
      { w: "cc", m: 1, t: function (f) { return f.k6_probe_vorbei ? "Geh schlafen, Sweetheart. Morgen ist Generalprobe." : "Gleich geht es los!"; } }
    ] }
  ];
  /* Late at night in the museum. */
  R.k6_museum = [
    { setze: { k6_schlaf: true } },
    { w: "*", t: "Choc Noir steht an seinem Pult. Sehr gerade. Mit geschlossenen Augen. Vor ihm liegt ein offenes Notizbuch." },
    { w: "sh", p: "besorgt", t: "Schläft er etwa im Stehen?" }
  ];
  R.k6_buch = [
    { w: "*", t: "In gerader Schrift steht da: «Jede Nacht: Blumen am Brunnen giessen (5 Uhr). Regal in der Werkstatt flicken. B. B.s Bücher zurückbringen. Glühbirnen nachfüllen. Wandbild bewachen. Festplan. Bühnentür.»" },
    { wenn: function (f) { return f.k6_plan === "cn"; }, dann: [
      { w: "*", t: "Und ganz unten, frisch: «Lichterkette flicken. Essen tragen. (Für Sweetheart.)» Beides ist abgehakt." }
    ] },
    { w: "sh", p: "denkt", t: function (f) { return f.sq_h1 || f.sq_h2 || f.sq_h3 ? "Die gegossenen Blumen. Die geraden Nägel. Der Zettel im Buch. Der unbekannte Helfer ist Choc Noir! Jede Nacht. Und niemand weiss es." : "Das alles macht er? Jede Nacht? Und niemand weiss es."; } },
    { setze: { k6_notiz: true } },
    { notiz: ["cn", "Der unbekannte Helfer", "Nachts erledigt er heimlich hundert kleine Dinge für alle. Er erzählt nie davon."] }
  ];
  R.k6_cn = [
    { wenn: function (f) { return f.k6_weiter !== "museum" && !f.k6_cn; }, dann: [
      { w: "cn", m: 0, t: "Nachtwache. Bitte leise. Die Bilder schlafen." }
    ], sonst: [
      { wenn: function (f) { return f.k6_cn; }, dann: [
        { w: "cn", m: 1, t: function (f) { return f.k6_cn === "allein" ? "Danke für heute Nacht. Morgen mache ich es wieder allein. Das ist am einfachsten." : f.k6_cn === "verraten" ? "Es ist leichter jetzt. Das stelle ich fest. Über den Rest reden wir ein andermal." : "Ich habe um Hilfe gebeten. Es ist nichts Schlimmes passiert. Bemerkenswert."; } }
      ], sonst: [
        { w: "cn", m: 3, t: "Ich schlafe nicht. Ich habe meine Augenlider kontrolliert. Von innen." },
        { wenn: function (f) { return f.k3_weg === "gelogen" && !f.k3_gut; }, dann: [
          { w: "cn", m: 0, t: "Übrigens, Sweetheart. Die Farbe an der Mauer war trocken. Ich wusste an dem Abend schon, dass er nachts gemalt hat. Ich hätte es lieber von dir gehört." },
          { wahl: [
            { t: "«Es tut mir leid. Ich wollte ihn nicht verraten und habe dich angelogen.»", tun: [
              { w: "sh", p: "entschuldigt", t: "Es hat sich seither schwer angefühlt." },
              { w: "cn", m: 1, t: "Danke. Das zu sagen war auch nicht leicht. Die Sache ist für mich erledigt." },
              { setze: { k3_gut: true } }
            ] },
            { t: "«…»", tun: [
              { w: "cn", m: 0, t: "Schon gut. Du weisst, wo du mich findest." },
              { setze: { cn_kuehl: true } }
            ] }
          ] }
        ] },
        { wenn: function (f) { return !f.k6_notiz; }, dann: [
          { w: "sh", p: "denkt", t: "Auf dem Pult liegt sein Notizbuch, offen. Vielleicht verstehe ich dann, warum er so müde ist." }
        ], sonst: [
          { w: "sh", p: "spricht", t: "Choc Noir, das ist viel zu viel für einen allein." },
          { w: "cn", m: 2, t: "Es ist genau so viel, wie nötig ist. Sag es bitte niemandem. Wenn alle wissen, dass ich müde bin, verlässt sich keiner mehr auf mich." },
          { wahl: [
            { herz: "verantwortung", t: "«Ich habe dir heute Abend auch noch etwas aufgeladen. Das war nicht fair. Es tut mir leid.»", wenn: function (f) { return f.k6_plan === "cn" && !f.k6_zurueck; }, tun: [
              { w: "cn", m: 2, t: "Eine Entschuldigung dafür, dass man mich um Hilfe bittet. Das ist neu." },
              { w: "cn", m: 1, t: "Ich hätte Nein sagen können. Ich weiss nur nicht, wie das geht." },
              { setze: { k6_zurueck: true } }
            ] },
            { t: "«In Ordnung, ich sage nichts. Aber heute Nacht helfe ich dir.»", raus: true, tun: [
              { pose: "traegt" },
              { w: "*", t: "Zu zweit giessen sie, flicken, tragen, bewachen. Um fünf Uhr früh ist die Liste leer. Sweetheart sieht alles doppelt." },
              { pose: null },
              { w: "cn", m: 1, t: "Danke. Morgen mache ich es wieder allein." },
              { w: "sh", p: "besorgt", t: "Ich habe sein Geheimnis bewahrt. Aber morgen Nacht ist er wieder allein damit. Und ich bin jetzt auch müde." },
              { setze: { k6_cn: "allein", k6_muede: true } }, { plus: "glanz" }
            ] },
            { t: "«Das geht so nicht weiter. Ich hole jetzt die anderen.»", raus: true, tun: [
              { w: "cn", m: 3, t: "Sweetheart. Ich hatte dich um etwas gebeten." },
              { w: "*", t: "Zehn Minuten später stehen alle im Museum. Gold Standard nimmt die Blumen, Biscoff Break die Bücher, Dough Vinci bewacht sein Wandbild selbst." },
              { w: "cn", m: 2, t: "Es ist … leichter jetzt. Das stelle ich fest. Aber du hast etwas weitergesagt, das ich dir anvertraut habe." },
              { w: "sh", p: "besorgt", t: "Ich habe ihm geholfen. Und gleichzeitig sein Vertrauen übergangen. Beides stimmt." },
              { setze: { k6_cn: "verraten", cn_kuehl: true } }, { plus: "wir" }
            ] },
            { t: "«Darf ich den anderen sagen, dass du eine Pause brauchst? Oder magst du es ihnen selbst sagen?»", raus: true, tun: [
              { w: "cn", m: 2, t: "… Du fragst mich." },
              { w: "cn", m: 0, t: "Ich sage es selbst. Morgen früh. Bleibst du dabei stehen?" },
              { w: "*", t: "Am Morgen stellt sich Choc Noir vor alle hin, sehr gerade." },
              { w: "cn", m: 0, t: "Ich benötige Unterstützung. Das ist eine Feststellung. … Und eine Bitte." },
              { w: "gs", m: 1, t: "Na endlich! Gib mir die Hälfte von deiner Liste. Ich liebe Listen!" },
              { setze: { k6_cn: "gefragt" } }, { plus: "wir" }
            ] }
          ], schleife: true },
          { w: "sh", p: "spricht", t: "Und was machst DU eigentlich am Fest am liebsten? Du hast mir nie geantwortet." },
          { w: "cn", m: 2, t: "… Kuchen essen. Im Sitzen. Ohne dabei etwas zu bewachen." },
          { notiz: ["cn", "Wunsch", "Am Fest möchte er einmal nur dasitzen und Kuchen essen, ohne etwas zu bewachen."] },
          { w: "*", t: "Vor dem Museum steht jemand mit einer sehr langen Leiter." }
        ] }
      ] }
    ] }
  ];
  /* One more request, in the middle of the night: may he say no? */
  R.k6_dv = [
    { w: "dv", m: 1, t: "Sweetheart! Gut, dass du wach bist! Hältst du mir die Leiter? Nachts male ich am besten. Dauert nur drei Stunden." },
    { w: "sh", p: "besorgt", t: "Drei Stunden. Mir fallen fast die Augen zu. Aber er fragt so nett." },
    { wahl: [
      { t: "«Ja … klar.»", tun: [
        { w: "*", t: "Sweetheart hält die Leiter. Eine Stunde. Zwei. Bei der dritten schläft er im Stehen ein, und die Leiter wackelt." },
        { w: "dv", m: 3, t: "Hoppla! Sweetheart! Du schläfst ja!" },
        { w: "dv", m: 0, t: "Du hättest Nein sagen dürfen, weisst du? Ich hätte einen Stuhl genommen. Oder gewartet. Ich bin doch kein Unmensch." },
        { w: "sh", p: "verwirrt", t: "Ich hätte Nein sagen dürfen?" },
        { setze: { k6_nein: false, k6_muede: true } }
      ] },
      { t: "«Heute nicht mehr, Dough Vinci. Ich bin zu müde. Morgen früh halte ich sie dir gern.»", tun: [
        { w: "dv", m: 3, t: "Oh. Okay. … Du bist ja ganz grau im Gesicht. Geh schlafen!" },
        { w: "dv", m: 1, t: "Ich nehme einen Stuhl. Morgen früh, abgemacht. Bring Gipfeli mit." },
        { w: "sh", p: "erroetet", t: "Er ist gar nicht böse. Ich habe Nein gesagt, und wir sind immer noch Freunde." },
        { setze: { k6_nein: true } }
      ] },
      { t: "«Nein. Aber frag doch Biscoff Break, der ist noch wach und hat heute gute Laune.»", tun: [
        { w: "dv", m: 1, t: "Biscoff Break und eine Leiter? Mutig. Gefällt mir. Gute Nacht, Sweetheart!" },
        { w: "sh", p: "erroetet", t: "Ich habe Nein gesagt und ihm trotzdem weitergeholfen. Das geht also." },
        { setze: { k6_nein: true } }
      ] }
    ] },
    { setze: { k6_fertig: true } },
    { stueck: "grenzen", t: function (f) {
      var a = f.k6_plan === "alles" ? "Sweetheart wollte an drei Orten zugleich sein und war am Ende an keinem richtig. "
        : f.k6_plan === "sagen" ? "Sweetheart konnte nicht alles schaffen und hat es gesagt. Da hat ihm plötzlich jemand geholfen. "
        : f.k6_plan === "cn" ? "Sweetheart hat seine Aufgaben weitergegeben, ausgerechnet an den, der schon am meisten trug. " : "Sweetheart musste wählen, und jemand blieb dabei zurück. Das gehört zum Wählen. ";
      return a + (f.k6_nein ? "Und er hat zum ersten Mal Nein gesagt. Niemand war böse. Wer müde ist, darf das sagen." : "Und er hat Ja gesagt, obwohl er nicht mehr konnte. Dough Vinci hätte ein Nein gut verstanden. Wer nie Nein sagt, dem fallen irgendwann die Augen zu.") +
        " Choc Noir kann das übrigens auch nicht: Nein sagen.";
    } },
    { w: "*", t: "Sweetheart schläft bis weit in den Morgen. Zum ersten Mal seit Tagen weckt ihn niemand." },
    { kapitel: 7 }
  ];
  R.bank_6 = [
    { pose: "denkt" },
    { w: "sh", p: "denkt", t: "Wenn mir jemand etwas anvertraut und es ihm dabei schlecht geht: Muss ich schweigen? Darf ich Hilfe holen?" },
    { w: "*", t: "Die Laternen spiegeln sich im Brunnen. Vielleicht gibt es etwas dazwischen: fragen." },
    { pose: null }
  ];

  /* ---------- the three automatic test runs, chapters 04 to 06 ---------- */
  G.AUTO["1"].push(
    ["festplatz", "bb", ["allerliebsten", "zusammen richtig"]], ["cafe", "gs"], ["museum", "cn"], ["werkstatt", "sq_h2"],
    ["cafe", "gs", ["gefragt, ob sie", "am liebsten", "Rand"]],
    ["cafe", "gs", ["Von wem"]], ["theater", "cc"], ["festplatz", "dv", ["erzählt man", "schneller vorbei"]],
    ["bibliothek", "bb", ["setzen", "deine Geschichte", "für deine Verhältnisse", "Versprochen", "Bescheid"]],
    ["werkstatt", "k6_birnen"], ["werkstatt", "bb", ["reiche dir"]],
    ["museum", "k6_buch"], ["museum", "cn", ["selbst sagen"]], ["stadt", "dv", ["Heute nicht mehr"]]
  );
  G.AUTO["2"].push(
    ["festplatz", "bb", ["Gib her"]], ["cafe", "gs"], ["museum", "cn"],
    ["cafe", "gs", ["Alle sind für sie", "Mitte teilen"]],
    ["cafe", "gs", ["Was hat er", "nicht so gemeint", "klar"]], ["theater", "cc"], ["festplatz", "dv", ["der war lustig"]], ["festplatz", "dv", ["erzählt man", "Lachen heisst"]],
    ["bibliothek", "bb", ["total lustig", "Entschuldige", "Das habe ich gesagt", "stelle es für dich", "Nichts sagen", "Versprochen!", "alle drei"]],
    ["museum", "cn", ["tut mir leid"]], ["museum", "k6_buch"], ["museum", "cn", ["ich sage nichts"]], ["stadt", "dv", ["klar"]]
  );
  G.AUTO["3"].push(
    ["festplatz", "bb", ["nochmals genau"]],
    ["cafe", "gs", ["Probe: Wer", "zuerst wählen"]],
    ["cafe", "gs", ["Von wem"]], ["theater", "cc"],
    ["bibliothek", "bb", ["nicht aus", "bleiben wir eben", "Nichts sagen", "versprechen kann ich", "zur Probe"]],
    ["museum", "k6_buch"], ["museum", "cn", ["hole jetzt"]], ["stadt", "dv", ["frag doch"]]
  );
})();
