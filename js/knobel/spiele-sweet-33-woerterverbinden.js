/* =====================================================================
   Knobelfabrik · Raum 6 (Sweetheart) · Spiel 33: «Wörter verbinden»
   Was haben Wörter miteinander zu tun? Gegenteile, Wörter mit fast der
   gleichen Bedeutung, Gruppen («Was passt dazu? Was passt nicht?») und
   Analogien («Hund → bellt, Katze → ?»). Nach jeder Antwort erklärt
   Sweetheart die Verbindung.
   Schwierigkeit (eine Änderung pro Stufe): Anzahl Antworten, Aufgaben-
   arten, ähnliche Ablenker («nah»), schwierigere Analogien.
   Varianten: «Selbst lesen» / «Mit Vorlesen» (eigener Fortschritt).
   ===================================================================== */
(function () {
  "use strict";
  var BC = window.Knobelfabrik, KS = window.KnobelSweet;
  if (!BC || !KS) return;

  /* opposites [word, opposite, kind] — every word appears only once, so the answer is clear */
  var GEGEN = [
    ["gross", "klein", "adj"], ["hell", "dunkel", "adj"], ["laut", "leise", "adj"], ["schnell", "langsam", "adj"], ["warm", "kalt", "adj"],
    ["nass", "trocken", "adj"], ["voll", "leer", "adj"], ["hart", "weich", "adj"], ["lang", "kurz", "adj"], ["dick", "dünn", "adj"],
    ["schwer", "leicht", "adj"], ["früh", "spät", "adj"], ["fröhlich", "traurig", "adj"], ["mutig", "ängstlich", "adj"], ["sauber", "schmutzig", "adj"],
    ["offen", "geschlossen", "adj"], ["hoch", "tief", "adj"], ["stark", "schwach", "adj"], ["süss", "sauer", "adj"], ["glatt", "rau", "adj"],
    ["nah", "fern", "adj"], ["breit", "schmal", "adj"], ["arm", "reich", "adj"], ["krank", "gesund", "adj"], ["alt", "jung", "adj"],
    ["teuer", "billig", "adj"], ["spitz", "stumpf", "adj"], ["richtig", "falsch", "adj"], ["wild", "zahm", "adj"],
    ["Tag", "Nacht", "nomen"], ["Anfang", "Ende", "nomen"], ["Sommer", "Winter", "nomen"], ["Frage", "Antwort", "nomen"], ["Morgen", "Abend", "nomen"],
    ["Lärm", "Stille", "nomen"], ["Sieg", "Niederlage", "nomen"],
    ["kommen", "gehen", "verb"], ["lachen", "weinen", "verb"], ["geben", "nehmen", "verb"], ["gewinnen", "verlieren", "verb"], ["öffnen", "schliessen", "verb"],
    ["kaufen", "verkaufen", "verb"], ["einschlafen", "aufwachen", "verb"], ["sitzen", "stehen", "verb"], ["schieben", "ziehen", "verb"],
    ["werfen", "fangen", "verb"],
    ["oben", "unten", "adv"], ["innen", "aussen", "adv"], ["vorne", "hinten", "adv"], ["links", "rechts", "adv"], ["immer", "nie", "adv"],
    ["alles", "nichts", "adv"], ["hier", "dort", "adv"], ["mit", "ohne", "adv"], ["vor", "nach", "adv"]
  ];
  /* words that mean (almost) the same */
  var GLEICH = [
    [["schnell", "rasch", "flink"], "adj"], [["klug", "schlau", "gescheit"], "adj"], [["lustig", "witzig"], "adj"], [["kaputt", "defekt"], "adj"],
    [["schön", "hübsch"], "adj"], [["müde", "schläfrig"], "adj"], [["mutig", "tapfer"], "adj"], [["wütend", "zornig"], "adj"],
    [["schwierig", "knifflig"], "adj"], [["einfach", "simpel"], "adj"], [["nett", "freundlich"], "adj"],
    [["leise", "still"], "adj"], [["traurig", "betrübt"], "adj"], [["sauber", "rein"], "adj"],
    [["Junge", "Bub"], "nomen"], [["Velo", "Fahrrad"], "nomen"], [["Geschenk", "Präsent"], "nomen"], [["Laden", "Geschäft"], "nomen"],
    [["Arzt", "Doktor"], "nomen"], [["Ende", "Schluss"], "nomen"], [["Lift", "Aufzug"], "nomen"], [["Rüebli", "Karotte"], "nomen"],
    [["Angst", "Furcht"], "nomen"], [["Ferien", "Urlaub"], "nomen"], [["Gipfeli", "Croissant"], "nomen"],
    [["anfangen", "beginnen", "starten"], "verb"], [["aufhören", "enden"], "verb"], [["sprechen", "reden"], "verb"], [["schauen", "gucken"], "verb"],
    [["reparieren", "flicken"], "verb"], [["denken", "überlegen"], "verb"], [["springen", "hüpfen"], "verb"],
    [["bekommen", "erhalten"], "verb"], [["helfen", "unterstützen"], "verb"], [["weinen", "heulen"], "verb"]
  ];
  /* groups; «nah» = a related group for tricky distractors */
  var GRUPPEN = {
    obst: { name: "Obst", w: ["Apfel", "Birne", "Kirsche", "Banane", "Traube", "Pflaume", "Erdbeere", "Orange"], nah: "gemuese" },
    gemuese: { name: "Gemüse", w: ["Karotte", "Gurke", "Erbse", "Lauch", "Spinat", "Kohl", "Zwiebel"], nah: "obst" },
    wasser: { name: "Tiere im Wasser", w: ["Fisch", "Wal", "Hai", "Qualle", "Robbe", "Delfin", "Krake"], nah: "voegel" },
    voegel: { name: "Vögel", w: ["Amsel", "Meise", "Eule", "Spatz", "Adler", "Taube", "Storch"], nah: "insekten" },
    insekten: { name: "Insekten", w: ["Biene", "Ameise", "Käfer", "Fliege", "Mücke", "Hummel", "Wespe"], nah: "voegel" },
    moebel: { name: "Möbel", w: ["Tisch", "Stuhl", "Bett", "Sofa", "Schrank", "Regal", "Kommode"], nah: "kleidung" },
    kleidung: { name: "Kleidung", w: ["Hose", "Jacke", "Rock", "Hemd", "Mütze", "Socke", "Schal"], nah: "koerper" },
    musik: { name: "Musikinstrumente", w: ["Geige", "Flöte", "Trommel", "Gitarre", "Klavier", "Harfe", "Trompete"], nah: "werkzeug" },
    fahrzeug: { name: "Fahrzeuge", w: ["Auto", "Bus", "Zug", "Velo", "Schiff", "Tram", "Traktor"], nah: "werkzeug" },
    wetter: { name: "Wetter", w: ["Regen", "Schnee", "Wind", "Nebel", "Hagel", "Sturm", "Gewitter"], nah: "jahreszeit" },
    farben: { name: "Farben", w: ["rot", "blau", "gelb", "grün", "braun", "lila", "grau"], nah: "formen" },
    formen: { name: "Formen", w: ["Kreis", "Dreieck", "Quadrat", "Rechteck", "Stern", "Oval"], nah: "farben" },
    koerper: { name: "Körperteile", w: ["Arm", "Bein", "Nase", "Ohr", "Knie", "Hand", "Bauch"], nah: "kleidung" },
    werkzeug: { name: "Werkzeuge", w: ["Hammer", "Säge", "Zange", "Bohrer", "Feile", "Schaufel"], nah: "musik" },
    berufe: { name: "Berufe", w: ["Bäckerin", "Pilot", "Malerin", "Koch", "Gärtner", "Ärztin", "Förster"], nah: "koerper" },
    jahreszeit: { name: "Jahreszeiten", w: ["Frühling", "Sommer", "Herbst", "Winter"], nah: "wochentag" },
    wochentag: { name: "Wochentage", w: ["Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag", "Samstag", "Sonntag"], nah: "jahreszeit" },
    getraenke: { name: "Getränke", w: ["Tee", "Saft", "Milch", "Kakao", "Sirup", "Limonade"], nah: "obst" },   // no «Wasser»: it would also fit «Tiere im Wasser»
    zahlen: { name: "Zahlwörter", w: ["eins", "zwei", "drei", "vier", "fünf", "sechs"], nah: "farben" }
  };
  /* analogies: relation → pairs, explanation; «schwer» = more abstract */
  var ANA = {
    laut: { schwer: 0, satz: "So macht das Tier", p: [["Hund", "bellt"], ["Katze", "miaut"], ["Kuh", "muht"], ["Pferd", "wiehert"], ["Hahn", "kräht"], ["Löwe", "brüllt"], ["Biene", "summt"], ["Schwein", "grunzt"], ["Frosch", "quakt"], ["Schaf", "blökt"], ["Ente", "schnattert"]] },
    junges: { schwer: 0, satz: "So heisst das Tierkind", p: [["Kuh", "Kalb"], ["Pferd", "Fohlen"], ["Schaf", "Lamm"], ["Huhn", "Küken"], ["Hund", "Welpe"], ["Frosch", "Kaulquappe"], ["Ziege", "Zicklein"], ["Reh", "Kitz"]] },
    teil: { schwer: 0, satz: "Das erste ist ein Teil vom zweiten", p: [["Blatt", "Baum"], ["Seite", "Buch"], ["Rad", "Velo"], ["Finger", "Hand"], ["Zeh", "Fuss"], ["Taste", "Klavier"], ["Feder", "Vogel"], ["Saite", "Geige"], ["Stufe", "Treppe"], ["Ziegel", "Dach"]] },
    gegenteil: { schwer: 0, satz: "Das sind Gegenteile", p: GEGEN.filter(function (g) { return g[2] === "adj"; }).map(function (g) { return [g[0], g[1]]; }) },
    zuhause: { schwer: 1, satz: "Dort wohnt das Tier", p: [["Vogel", "Nest"], ["Biene", "Bienenstock"], ["Pferd", "Stall"], ["Fuchs", "Bau"], ["Ameise", "Ameisenhaufen"], ["Spinne", "Netz"], ["Hund", "Hundehütte"]] },
    arbeit: { schwer: 1, satz: "Das braucht man bei dieser Arbeit", p: [["Malerin", "Pinsel"], ["Detektiv", "Lupe"], ["Fischer", "Netz"], ["Gärtnerin", "Giesskanne"], ["Koch", "Kochlöffel"], ["Coiffeuse", "Schere"], ["Lehrerin", "Wandtafel"]] },
    mehrzahl: { schwer: 1, satz: "Das zweite ist die Mehrzahl", p: [["Maus", "Mäuse"], ["Haus", "Häuser"], ["Buch", "Bücher"], ["Kind", "Kinder"], ["Apfel", "Äpfel"], ["Baum", "Bäume"], ["Fuss", "Füsse"], ["Ball", "Bälle"], ["Glas", "Gläser"], ["Nuss", "Nüsse"], ["Zahn", "Zähne"]] },
    vorbei: { schwer: 1, satz: "So sagt man es, wenn es schon vorbei ist", p: [["gehen", "ging"], ["sehen", "sah"], ["essen", "ass"], ["lesen", "las"], ["schreiben", "schrieb"], ["singen", "sang"], ["trinken", "trank"], ["fahren", "fuhr"], ["schlafen", "schlief"], ["kommen", "kam"], ["finden", "fand"], ["rufen", "rief"]] },
    mehr: { schwer: 1, satz: "Das zweite ist die Steigerung", p: [["gross", "grösser"], ["klein", "kleiner"], ["alt", "älter"], ["jung", "jünger"], ["lang", "länger"], ["kurz", "kürzer"], ["warm", "wärmer"], ["kalt", "kälter"], ["stark", "stärker"], ["hoch", "höher"], ["gut", "besser"]] }
  };

  BC.spiel({
    id: "woerterverbinden",
    fokus: "Verbindungen zwischen Wörtern finden",
    intro: ["«Wörter haben Freunde! Manche bedeuten das Gegenteil, manche fast das Gleiche, manche gehören zusammen.»",
            "«Findest du die Verbindung? Ich erkläre sie dir jedes Mal.»"],
    anleitung: ["Lies die Aufgabe.", "Wähl das passende Wort mit den Pfeiltasten und der Leertaste, oder tippe es an."],
    varianten: KS.varianten(),
    stufen: BC.leiter({ typen: "gegen", optionen: 3, nah: 0, schwer: 0 }, [
      { optionen: 4 }, { typen: "gegen gleich" }, { typen: "gegen gleich gruppe" }, { nah: 1 },
      { typen: "gegen gleich gruppe ana" }, { optionen: 5 }, { schwer: 1 }, { typen: "gleich gruppe ana nicht" }
    ]),
    runde: { versuche: 8 },
    ueben: { versuche: 2 },
    tasten: { pfeile: "alle", leer: "Wählen" },

    versuch: function (api, p, fertig) {
      var hoeren = api.variante === "hoeren";
      var A = aufgabe(api, p);
      var reihe = api.mischen([A.richtig].concat(A.falsch.slice(0, p.optionen - 1)));
      var soll = reihe.indexOf(A.richtig), phase = "frage", gewaehlt = -1;
      var sp = reihe.length === 4 ? 2 : 3;
      var wahl = KS.liste(api, { items: reihe.map(function (w) { return { text: w }; }), x: 100, y: A.ana ? 270 : 250, w: 600, h: 62, spalten: sp, size: 24,
        aktiv: function () { return phase === "frage"; }, bei: antwort,
        mark: function (i) { if (phase !== "grund") return null; return i === soll ? "gut" : i === gewaehlt ? "falsch" : "aus"; } });
      function antwort(i) {
        if (phase !== "frage") return;
        gewaehlt = i; phase = "grund";
        var gut = i === soll; api.ton(gut ? "gut" : "sanft");
        if (hoeren && !api.auto) KS.vorlesen.sprich(A.grund);
        if (api.auto) api.warte(450, weiter);
      }
      function weiter() {
        if (phase !== "grund") return;
        phase = "ende"; KS.vorlesen.stop();
        var gut = gewaehlt === soll;
        fertig({ richtig: gut, info: { art: A.art }, stumm: true, pause: 200, loesungGezeigt: true });   // the connection was shown with «Weiter»
      }
      function lies() { KS.vorlesen.sprich(A.vorlesen + " Die Wörter sind: " + reihe.join(", ") + "."); }
      api.taste(function (key, e) {
        if (phase === "frage") { if (key === "ArrowUp" && hoeren && wahl.r.i < sp) { lies(); return; } wahl.taste(key, e); return; }
        if (key === " " && !e.repeat) weiter();
      });
      api.tipp(function (x, y) {
        if (hoeren && api.drin(x, y, 640, 8, 150, 40)) { lies(); return; }
        if (phase === "frage") wahl.tipp(x, y); else weiter();
      });
      api.zeichne(function () {
        api.hintergrund(KS.RAUM, 0.66);
        if (hoeren) api.knopf(640, 8, 150, 40, "Nochmal hören", { size: 15 });
        KS.textKarte(api, A.frage, 90, 50, 620, 70, { size: 25, fill: "#FFF6E1" });
        if (A.ana) {
          /* the example pair and the open pair */
          var y = 150;
          [[A.ana[0], A.ana[1]], [A.ana[2], phase === "grund" ? A.richtig : "?"]].forEach(function (pp, j) {
            var x = j ? 430 : 110;
            KS.textKarte(api, pp[0], x, y, 120, 56, { size: 22 });
            api.text("→", x + 140, y + 28, { size: 30, font: "display" });
            KS.textKarte(api, pp[1], x + 160, y, 120, 56, { size: 22, fill: pp[1] === "?" ? "#FFE9A8" : "#FFFFFF" });
          });
        } else if (A.liste) {
          var lw = 600 / A.liste.length;
          A.liste.forEach(function (w, j) { KS.textKarte(api, w, 100 + j * lw + 4, 150, lw - 8, 54, { size: 22 }); });
        }
        wahl.male();
        api.figur("the-sweetheart", 712, 598, 120, { src: phase === "grund" ? (gewaehlt === soll ? "images/spiel/sh/jubelt.webp" : "images/spiel/sh/hoert-zu.webp") : "images/spiel/sh/denkt.webp" });
        if (phase === "grund") KS.hinweis(api, (gewaehlt === soll ? "Genau! " : "") + A.grund, { gut: gewaehlt === soll, weiter: true, w: 600, x: 40 });
      });
      api.sag(hoeren ? "Hör zu (Pfeil nach oben in der ersten Reihe: nochmal hören) und wähl ein Wort." : "Wähl das passende Wort.");
      if (hoeren && !api.auto) api.warte(250, lies);
      if (api.auto) api.warte(500, function () { if (phase !== "frage") return; var i = api.trifft() ? soll : (soll + 1) % reihe.length; wahl.r.i = i; antwort(i); });
    },

    auswertung: function (stats) {
      var arten = { gegen: [0, 0], gleich: [0, 0], gruppe: [0, 0], ana: [0, 0], nicht: [0, 0] };
      stats.versuche.forEach(function (r) { var a = arten[r.info.art]; if (a) { a[1]++; if (r.richtig) a[0]++; } });
      var NAMEN = { gegen: "Gegenteile", gleich: "Gleiche Bedeutung", gruppe: "Was passt dazu?", ana: "Analogien", nicht: "Was passt nicht?" };
      var z = [stats.richtig + " von " + stats.n + " Verbindungen gefunden."];
      var teile = Object.keys(arten).filter(function (k) { return arten[k][1]; }).map(function (k) { return NAMEN[k] + ": " + arten[k][0] + " von " + arten[k][1]; });
      if (teile.length) z.push(teile.join(" · "));
      return { zeilen: z, bestes: stats.n ? { wert: stats.richtig, text: "Beste Runde: " + stats.richtig + " von " + stats.n + " Verbindungen", hoeher: true } : null };
    }
  });

  /* ---------- one task ---------- */
  function gleicheArt(api, art, ohne, n) {
    var l = [];
    GEGEN.forEach(function (g) { if (g[2] === art) l.push(g[0], g[1]); });
    GLEICH.forEach(function (g) { if (g[1] === art) l = l.concat(g[0]); });
    l = l.filter(function (w, i) { return l.indexOf(w) === i && ohne.indexOf(w) === -1; });
    return api.mischen(l).slice(0, n);
  }
  function gegenVon(w) { for (var i = 0; i < GEGEN.length; i++) { if (GEGEN[i][0] === w) return GEGEN[i][1]; if (GEGEN[i][1] === w) return GEGEN[i][0]; } return null; }
  function gleichVon(w) { for (var i = 0; i < GLEICH.length; i++) if (GLEICH[i][0].indexOf(w) !== -1) return GLEICH[i][0].filter(function (x) { return x !== w; }); return []; }
  function zitat(w) { return "«" + w + "»"; }
  /* words that would ALSO be a right answer, so they must never be offered as a wrong one */
  var AUCH_GEGEN = { schwer: ["einfach", "simpel"], leicht: ["schwierig", "knifflig"] };
  var AUCH_GLEICH = { lustig: ["fröhlich"], witzig: ["fröhlich"], einfach: ["leicht"], simpel: ["leicht"], schwierig: ["schwer", "hart"], knifflig: ["schwer", "hart"] };
  function auch(map, woerter) { var l = []; woerter.forEach(function (w) { if (map[w]) l = l.concat(map[w]); }); return l; }

  function aufgabe(api, p) {
    var typen = p.typen.split(" "), art = api.wahl(typen), m = p.optionen - 1;
    if (art === "ana") {
      var rel = api.wahl(Object.keys(ANA).filter(function (k) { return ANA[k].schwer <= p.schwer; }));
      var R = ANA[rel], paare = api.mischen(R.p), a = paare[0], b = paare[1];
      var falsch = paare.slice(2).map(function (x) { return x[1]; }).filter(function (x) { return x !== b[1]; });
      if (!p.nah) falsch = api.mischen(falsch.concat(gleicheArt(api, "adj", [b[1]], 3)));
      var auchRichtig = rel === "gegenteil" ? auch(AUCH_GEGEN, [b[0]]).concat(gleichVon(b[1])) : [];
      falsch = falsch.filter(function (x, i) { return falsch.indexOf(x) === i && x !== b[1] && auchRichtig.indexOf(x) === -1; });
      return { art: "ana", ana: [a[0], a[1], b[0]], richtig: b[1], falsch: falsch,
               frage: "Welches Wort passt? So wie oben, so auch unten.",
               vorlesen: zitat(a[0]) + " passt zu " + zitat(a[1]) + ". Was passt so zu " + zitat(b[0]) + "?",
               grund: R.satz + ": " + zitat(a[0]) + " → " + zitat(a[1]) + ", " + zitat(b[0]) + " → " + zitat(b[1]) + "." };
    }
    if (art === "gruppe" || art === "nicht") {
      var keys = Object.keys(GRUPPEN), gk = api.wahl(keys), G = GRUPPEN[gk];
      var andere = p.nah ? GRUPPEN[G.nah] : GRUPPEN[api.wahl(keys.filter(function (k) { return k !== gk && k !== G.nah; }))];
      var mitglieder = api.mischen(G.w);
      if (art === "gruppe") {
        var zeig = mitglieder.slice(0, 3), r = mitglieder[3];
        var f2 = api.mischen(andere.w).slice(0, Math.min(2, m));
        f2 = f2.concat(api.mischen(GRUPPEN[api.wahl(keys.filter(function (k) { return k !== gk && k !== G.nah; }))].w)).filter(function (x, i, l) { return l.indexOf(x) === i && G.w.indexOf(x) === -1; });
        return { art: "gruppe", liste: zeig, richtig: r, falsch: f2, frage: "Welches Wort passt zu diesen?",
                 vorlesen: "Welches Wort passt zu " + zeig.join(", ") + "?",
                 grund: zeig.join(", ") + " und " + zitat(r) + " gehören zur Gruppe «" + G.name + "»." };
      }
      /* which one does not belong? the options are the list itself */
      var fremd = api.wahl(andere.w), drin = mitglieder.slice(0, m);
      return { art: "nicht", richtig: fremd, falsch: drin, frage: "Welches Wort passt nicht zu den anderen?",
               vorlesen: "Welches Wort passt nicht zu den anderen?",
               grund: drin.join(", ") + ": Das sind " + G.name + ". " + zitat(fremd) + " gehört zu «" + andere.name + "»." };
    }
    if (art === "gleich") {
      var grp = api.wahl(GLEICH), wort = grp[0][0], rr = api.wahl(grp[0].slice(1));
      var fg = []; var gg = gegenVon(wort); if (p.nah && gg) fg.push(gg);
      fg = fg.concat(gleicheArt(api, grp[1], grp[0].concat(gg ? [gg].concat(gleichVon(gg)) : [], auch(AUCH_GLEICH, grp[0])), 5));
      return { art: "gleich", richtig: rr, falsch: fg, frage: "Welches Wort bedeutet fast das Gleiche wie " + zitat(wort) + "?",
               vorlesen: "Welches Wort bedeutet fast das Gleiche wie " + wort + "?",
               grund: zitat(wort) + " und " + zitat(rr) + " bedeuten fast das Gleiche." + (p.nah && gg ? " " + zitat(gg) + " ist das Gegenteil." : "") };
    }
    var g2 = api.wahl(GEGEN), umgekehrt = api.rnd() < 0.5, w2 = umgekehrt ? g2[1] : g2[0], r2 = umgekehrt ? g2[0] : g2[1];
    var fa = []; var syn = gleichVon(w2); if (p.nah && syn.length) fa.push(api.wahl(syn));
    fa = fa.concat(gleicheArt(api, g2[2], [w2, r2].concat(syn, gleichVon(r2), auch(AUCH_GEGEN, [w2])), 5));     // never another word that also fits
    return { art: "gegen", richtig: r2, falsch: fa, frage: "Was ist das Gegenteil von " + zitat(w2) + "?",
             vorlesen: "Was ist das Gegenteil von " + w2 + "?",
             grund: zitat(w2) + " und " + zitat(r2) + " sind Gegenteile." + (p.nah && syn.length ? " " + zitat(fa[0]) + " bedeutet fast das Gleiche wie " + zitat(w2) + "." : "") };
  }
})();
