/* =====================================================================
   Knobelfabrik · Raum 6 (Sweetheart) · Spiel 32: «Zwischen den Zeilen»
   Ein kurzes Gespräch zwischen DARLINGS. Danach kommen Sätze, und das
   Kind ordnet jeden ein: «Steht fest» (es wird gesagt), «Wahrscheinlich»
   (es wird nicht gesagt, aber man kann es gut vermuten) oder «Weiss man
   nicht» (darüber sagt das Gespräch nichts). Bei Redewendungen («Ich bin
   fix und fertig») fragt Sweetheart, was gemeint ist.
   Gezählt werden nur klare Fälle; nach jeder Antwort kommt der Grund.
   Schwierigkeit (eine Änderung pro Stufe): Anzahl Sätze, Gesprächslänge,
   «Wahrscheinlich» als dritte Möglichkeit, Redewendungen.
   Varianten: «Selbst lesen» / «Mit Vorlesen» (eigener Fortschritt).
   ===================================================================== */
(function () {
  "use strict";
  var BC = window.Knobelfabrik, KS = window.KnobelSweet;
  if (!BC || !KS) return;
  var F = "fest", W = "wahr", U = "unklar";
  var GRUND_U = "Darüber sagt im Gespräch niemand etwas. Es könnte so sein, vielleicht aber auch nicht.";

  /* the conversations: z = lines [who, text]; a = sentences to sort; d = a saying to explain */
  var G = [
    { z: [["gs", "Ich backe heute Zimtkekse für das Café."], ["bb", "Oh! Darf ich nachher einen probieren?"]],
      a: [[F, "Gold Standard backt heute Zimtkekse.", "Das sagt Gold Standard selbst."],
          [F, "Biscoff möchte einen Keks probieren.", "Biscoff fragt, ob er probieren darf."],
          [U, "Biscoff mag Zimt am liebsten.", GRUND_U],
          [U, "Die Kekse sind am Abend alle verkauft.", GRUND_U]] },
    { z: [["cc", "Heute Abend tanze ich im Theater."], ["sh", "Ich komme und schaue dir zu!"]],
      a: [[F, "Charming Churro tanzt heute Abend im Theater.", "Das sagt Charming Churro selbst."],
          [F, "Sweetheart will Charming Churro zuschauen.", "Sweetheart sagt: «Ich komme und schaue dir zu!»"],
          [U, "Charming Churro tanzt einen ganz neuen Tanz.", GRUND_U],
          [U, "Sweetheart bringt Blumen mit.", GRUND_U]] },
    { z: [["bb", "Ich habe seit dem Morgen nichts gegessen. Und jetzt ist schon Nachmittag!"], ["gs", "Hier, nimm ein Gipfeli."]],
      a: [[F, "Biscoff hat seit dem Morgen nichts gegessen.", "Das sagt Biscoff selbst."],
          [W, "Biscoff hat Hunger.", "Er hat lange nichts gegessen. Dann hat man meistens Hunger. Er sagt es aber nicht selbst."],
          [F, "Gold Standard bietet Biscoff ein Gipfeli an.", "Gold Standard sagt: «Hier, nimm ein Gipfeli.»"],
          [U, "Biscoff isst lieber Kuchen als Gipfeli.", GRUND_U]] },
    { z: [["cn", "Ich nehme meinen Schirm mit."], ["dv", "Gute Idee. Der Himmel ist ganz grau."]],
      a: [[F, "Choc Noir nimmt einen Schirm mit.", "Das sagt Choc Noir selbst."],
          [F, "Der Himmel ist grau.", "Das sagt Dough Vinci."],
          [W, "Es könnte bald regnen.", "Bei grauem Himmel regnet es oft, und darum nimmt Choc Noir den Schirm. Sicher ist es aber nicht."],
          [U, "Choc Noir geht ins Museum.", GRUND_U]] },
    { z: [["sh", "Kommst du mit zum See?"], ["cn", "Ich muss noch meinen Bericht fertig schreiben."]],
      a: [[F, "Choc Noir muss noch einen Bericht schreiben.", "Das sagt Choc Noir selbst."],
          [W, "Choc Noir kommt jetzt nicht mit zum See.", "Er sagt nicht «nein». Aber wer noch schreiben muss, kommt jetzt wahrscheinlich nicht mit."],
          [U, "Choc Noir mag den See nicht.", "Darüber sagt er nichts. Er hat nur gerade keine Zeit. Das ist etwas anderes!"],
          [F, "Sweetheart lädt Choc Noir zum See ein.", "Sweetheart fragt: «Kommst du mit zum See?»"]] },
    { z: [["gs", "Wer hat den letzten Keks gegessen?"], ["bb", "Ähm … ich hatte so Hunger."]],
      a: [[F, "Gold Standard fragt nach dem letzten Keks.", "Das ist Gold Standards Frage."],
          [W, "Biscoff hat den letzten Keks gegessen.", "Biscoff sagt nicht «ich war's». Aber seine Antwort klingt sehr danach."],
          [U, "Gold Standard ist wütend.", "Er stellt nur eine Frage. Wie er sich fühlt, sagt er nicht."],
          [U, "Es gibt morgen neue Kekse.", GRUND_U]] },
    { z: [["cc", "Brrr! Meine Nase ist ganz rot und meine Finger sind steif."], ["dv", "Hier, nimm meinen Schal."]],
      a: [[F, "Charming Churros Nase ist rot.", "Das sagt Charming Churro selbst."],
          [W, "Charming Churro friert.", "Eine rote Nase und steife Finger hat man oft, wenn man friert. Sie sagt «Brrr!». Das Wort «frieren» sagt sie aber nicht."],
          [F, "Dough Vinci bietet Charming Churro seinen Schal an.", "Dough Vinci sagt: «Hier, nimm meinen Schal.»"],
          [U, "Der Schal ist ganz neu.", GRUND_U]] },
    { z: [["sh", "Wann beginnt das Konzert?"], ["cc", "Um sieben Uhr."], ["sh", "Dann treffen wir uns um halb sieben beim Brunnen."]],
      a: [[F, "Das Konzert beginnt um sieben Uhr.", "Das sagt Charming Churro."],
          [F, "Sie treffen sich beim Brunnen.", "Das schlägt Sweetheart vor."],
          [W, "Sweetheart will rechtzeitig beim Konzert sein.", "Sie treffen sich eine halbe Stunde vorher. Wahrscheinlich, damit sie nicht zu spät kommen."],
          [U, "Gold Standard kommt auch mit.", GRUND_U]] },
    { z: [["bb", "Mein Velo hat einen Platten."], ["gs", "Dann nimm doch mein Velo."]],
      a: [[F, "Biscoffs Velo hat einen Platten.", "Das sagt Biscoff selbst."],
          [W, "Biscoff kann gerade nicht mit seinem Velo fahren.", "Mit einem platten Reifen fährt man meistens nicht. Ganz sicher sagt es aber niemand."],
          [F, "Gold Standard bietet sein Velo an.", "Gold Standard sagt: «Dann nimm doch mein Velo.»"],
          [U, "Biscoff will zum Bahnhof fahren.", GRUND_U]] },
    { z: [["cn", "Wo ist meine Lupe?"], ["dv", "Die habe ich mir kurz ausgeliehen."], ["cn", "Ohne zu fragen?"]],
      a: [[F, "Dough Vinci hat die Lupe genommen.", "Dough Vinci sagt es selbst."],
          [W, "Dough Vinci hat Choc Noir vorher nicht gefragt.", "Choc Noir fragt «Ohne zu fragen?». Das klingt so. Dough Vinci sagt es aber nicht."],
          [U, "Die Lupe ist kaputt.", GRUND_U],
          [F, "Choc Noir sucht seine Lupe.", "Er fragt: «Wo ist meine Lupe?»"]] },
    { z: [["gs", "Das Café ist heute voll. Alle Tische sind besetzt."], ["cn", "Dann warte ich draussen."]],
      a: [[F, "Alle Tische im Café sind besetzt.", "Das sagt Gold Standard."],
          [W, "Choc Noir möchte ins Café.", "Er wartet draussen. Wahrscheinlich, weil er hinein möchte, sobald ein Tisch frei ist."],
          [U, "Choc Noir trinkt eine heisse Schokolade.", GRUND_U],
          [F, "Choc Noir wartet draussen.", "Das sagt Choc Noir selbst."]] },
    { z: [["dv", "Ich male ein Bild für dich, Charming Churro."], ["cc", "Wie schön! Was malst du?"], ["dv", "Eine Bühne mit Sternen."], ["cc", "Dann hänge ich es in meine Garderobe."]],
      a: [[F, "Dough Vinci malt eine Bühne mit Sternen.", "Das sagt Dough Vinci."],
          [F, "Das Bild ist für Charming Churro.", "Dough Vinci sagt: «Ich male ein Bild für dich, Charming Churro.»"],
          [W, "Charming Churro freut sich über das Bild.", "Sie sagt «Wie schön!» und will es aufhängen. Das klingt nach Freude, auch wenn sie das Wort nicht sagt."],
          [U, "Das Bild ist morgen fertig.", GRUND_U]] },
    { z: [["sh", "Hast du meine rote Mütze gesehen?"], ["bb", "Heute Morgen lag eine rote Mütze im Velokorb."], ["sh", "Ah, dann habe ich sie dort vergessen!"]],
      a: [[F, "Sweetheart sucht seine rote Mütze.", "Er fragt danach."],
          [W, "Die Mütze im Velokorb gehört Sweetheart.", "Sweetheart glaubt es. Es passt gut, aber ganz sicher ist es erst, wenn er nachschaut."],
          [U, "Biscoff hat die Mütze in den Korb gelegt.", GRUND_U],
          [F, "Im Velokorb lag eine rote Mütze.", "Das sagt Biscoff."]] },
    { z: [["cn", "Der Zug nach Bern fährt um zehn."], ["gs", "Es ist schon fünf vor zehn!"], ["cn", "Dann muss ich rennen!"]],
      a: [[F, "Der Zug nach Bern fährt um zehn Uhr.", "Das sagt Choc Noir."],
          [W, "Choc Noir will mit dem Zug nach Bern.", "Er will rennen, damit er den Zug noch erwischt. Das sagt er aber nicht genau so."],
          [U, "Choc Noir besucht in Bern einen Freund.", GRUND_U],
          [F, "Es ist fünf vor zehn.", "Das sagt Gold Standard."]] },
    { z: [["cc", "Ich habe meine Stimme heute ganz verloren."], ["sh", "Soll ich dir einen Tee mit Honig machen?"]],
      a: [[W, "Charming Churro kann heute nicht gut sprechen oder singen.", "Wer «die Stimme verloren» hat, ist heiser. Dann singt man meistens nicht. Aber ganz genau sagt sie es nicht."],
          [F, "Sweetheart bietet Charming Churro einen Tee an.", "Sweetheart fragt: «Soll ich dir einen Tee machen?»"],
          [U, "Charming Churro hat gestern zu laut gesungen.", GRUND_U],
          [U, "Der Tee ist mit Zitrone.", GRUND_U]] },
    { z: [["dv", "Ich brauche noch Blau für den Himmel."], ["bb", "Im Keller steht ein Topf mit blauer Farbe."], ["dv", "Danke, ich hole ihn!"]],
      a: [[F, "Im Keller steht blaue Farbe.", "Das sagt Biscoff."],
          [F, "Dough Vinci holt den Farbtopf.", "Er sagt: «Ich hole ihn!»"],
          [W, "Dough Vinci malt einen Himmel.", "Er braucht Blau für den Himmel. Also malt er wahrscheinlich einen Himmel."],
          [U, "Das Bild ist für das Museum.", GRUND_U]] },
    { z: [["gs", "Morgen ist mein Café zu."], ["bb", "Oh nein! Wo kaufe ich dann meinen Kaffee?"]],
      a: [[F, "Gold Standards Café ist morgen zu.", "Das sagt Gold Standard."],
          [W, "Biscoff kauft sonst oft seinen Kaffee bei Gold Standard.", "Er fragt, wo er dann seinen Kaffee kaufen soll. Das klingt, als ob er sonst dort kauft."],
          [U, "Gold Standard fährt morgen in die Ferien.", "Warum das Café zu ist, sagt niemand."],
          [U, "Biscoff trinkt seinen Kaffee mit Milch.", GRUND_U]] },
    /* sayings: what is meant? */
    { z: [["gs", "Wie war dein Tag in der Werkstatt?"], ["bb", "Puh, ich bin fix und fertig."]],
      d: ["Was meint Biscoff mit «fix und fertig»?", ["Er ist sehr müde.", "Er hat alles fertig gebaut.", "Er ist sehr schnell."], 0,
          "«Fix und fertig» sagt man, wenn man ganz erschöpft und müde ist."],
      a: [[W, "Biscoff war heute in der Werkstatt.", "Gold Standard fragt danach, und Biscoff widerspricht nicht. Gesagt wird es aber nicht."],
          [U, "Biscoff hat heute eine Maschine gebaut.", GRUND_U]] },
    { z: [["cc", "Ich habe deinen Brief gefunden. Er lag unter dem Sofa."], ["sh", "Danke! Mir fällt ein Stein vom Herzen."]],
      d: ["Was meint Sweetheart mit «Mir fällt ein Stein vom Herzen»?", ["Er ist sehr erleichtert.", "Er hat Bauchweh.", "Ein Stein ist heruntergefallen."], 0,
          "So sagt man, wenn eine grosse Sorge weg ist. Dann ist man erleichtert."],
      a: [[F, "Der Brief lag unter dem Sofa.", "Das sagt Charming Churro."],
          [U, "In dem Brief steht ein Gedicht.", GRUND_U]] },
    { z: [["gs", "Gleich geht der Vorhang auf!"], ["cc", "Ich habe Schmetterlinge im Bauch!"]],
      d: ["Was meint Charming Churro mit «Schmetterlinge im Bauch»?", ["Sie ist aufgeregt.", "Sie hat Schmetterlinge gegessen.", "Sie ist müde."], 0,
          "«Schmetterlinge im Bauch» hat man, wenn man aufgeregt ist oder sich sehr freut. Es kribbelt dann im Bauch."],
      a: [[F, "Der Vorhang geht gleich auf.", "Das sagt Gold Standard."],
          [U, "Im Theater sitzen hundert Gäste.", GRUND_U]] },
    { z: [["dv", "Beim Backen habe ich zwei linke Hände."], ["gs", "Komm, ich zeige es dir."]],
      d: ["Was meint Dough Vinci mit «zwei linke Hände»?", ["Er kann nicht gut backen.", "Er hat wirklich zwei linke Hände.", "Er backt am liebsten mit links."], 0,
          "Wer bei etwas «zwei linke Hände» hat, ist dabei ungeschickt. Dough Vinci kann vieles, aber Backen eben nicht so gut."],
      a: [[F, "Gold Standard will Dough Vinci etwas zeigen.", "Gold Standard sagt: «Komm, ich zeige es dir.»"],
          [U, "Dough Vinci möchte Bäcker werden.", GRUND_U]] },
    { z: [["sh", "Kannst du dieses Rätsel lösen?"], ["gs", "Das ist doch ein Kinderspiel!"]],
      d: ["Was meint Gold Standard mit «ein Kinderspiel»?", ["Das ist ganz leicht.", "Das ist ein Spiel nur für Kinder.", "Das ist viel zu schwer."], 0,
          "«Das ist ein Kinderspiel» sagt man, wenn etwas sehr einfach ist."],
      a: [[F, "Sweetheart hat ein Rätsel.", "Er fragt Gold Standard danach."],
          [U, "Gold Standard löst das Rätsel in einer Minute.", GRUND_U]] },
    { z: [["cn", "Wie funktioniert deine neue Maschine?"], ["bb", "Hm. Ich stehe gerade auf dem Schlauch."]],
      d: ["Was meint Biscoff mit «auf dem Schlauch stehen»?", ["Er versteht gerade etwas nicht.", "Er steht auf einem Gartenschlauch.", "Er will die Blumen giessen."], 0,
          "Wer «auf dem Schlauch steht», kommt gerade nicht drauf. Biscoff weiss im Moment nicht weiter."],
      a: [[F, "Biscoff hat eine neue Maschine.", "Choc Noir fragt nach Biscoffs neuer Maschine."],
          [U, "Die Maschine macht Kaffee.", GRUND_U]] },
    { z: [["cc", "Morgen ist mein grosser Auftritt."], ["sh", "Ich drücke dir die Daumen!"]],
      d: ["Was meint Sweetheart mit «Ich drücke dir die Daumen»?", ["Er wünscht Charming Churro Glück.", "Er drückt fest auf ihre Daumen.", "Er will auch auftreten."], 0,
          "«Die Daumen drücken» heisst: Man wünscht jemandem Glück."],
      a: [[F, "Charming Churro hat morgen einen Auftritt.", "Das sagt Charming Churro selbst."],
          [U, "Sweetheart sitzt in der ersten Reihe.", GRUND_U]] },
    { z: [["sh", "Darf ich dir etwas erzählen?"], ["cc", "Natürlich! Ich bin ganz Ohr."]],
      d: ["Was meint Charming Churro mit «Ich bin ganz Ohr»?", ["Sie hört genau zu.", "Sie hat nur Ohren.", "Sie hört schlecht."], 0,
          "«Ganz Ohr sein» heisst: Man hört aufmerksam zu."],
      a: [[F, "Sweetheart möchte etwas erzählen.", "Er fragt, ob er etwas erzählen darf."],
          [U, "Sweetheart erzählt ein Geheimnis.", GRUND_U]] },
    { z: [["gs", "Wo sind nur alle Gipfeli hin?"], ["cn", "Das ist mir ein Rätsel."]],
      d: ["Was meint Choc Noir mit «Das ist mir ein Rätsel»?", ["Er weiss es auch nicht.", "Er möchte ein Rätsel spielen.", "Er hat die Gipfeli versteckt."], 0,
          "«Das ist mir ein Rätsel» heisst: Ich verstehe es nicht und weiss es nicht."],
      a: [[F, "Gold Standard sucht die Gipfeli.", "Er fragt, wo sie hin sind."],
          [U, "Biscoff hat die Gipfeli gegessen.", GRUND_U]] }
  ];
  var KNOEPFE = { fest: "Steht fest", wahr: "Wahrscheinlich", unklar: "Weiss man nicht" };

  BC.spiel({
    id: "zwischenzeilen",
    fokus: "Genau lesen und überlegen, was man daraus schliessen kann",
    intro: ["«Manchmal sagen meine Freunde etwas nicht direkt. Dann muss man zwischen den Zeilen lesen.»",
            "«Was steht fest? Was ist nur wahrscheinlich? Und was weiss man gar nicht? Hilfst du mir?»"],
    anleitung: ["Lies das Gespräch.", "Dann sortierst du die Sätze: Steht fest, wahrscheinlich oder weiss man nicht."],
    varianten: KS.varianten(),
    stufen: BC.leiter({ saetze: 1, zeilen: 2, kat: 2, bildlich: 0 }, [
      { saetze: 2 }, { zeilen: 3 }, { kat: 3 }, { saetze: 3 }, { zeilen: 4 }, { bildlich: 1 }, { saetze: 4 }
    ]),
    runde: { versuche: 5 },
    ueben: { versuche: 1 },
    tasten: { pfeile: "alle", leer: "Wählen" },

    versuch: function (api, p, fertig) {
      var hoeren = api.variante === "hoeren";
      var pool = G.filter(function (g) { return g.z.length <= p.zeilen && (p.bildlich || !g.d) && g.a.some(function (a) { return p.kat === 3 || a[0] !== W; }); });
      var g = api.frisch(pool);
      /* the sentences: only clear ones for this level, with at least one «wahr» if three buttons */
      var arten = p.kat === 3 ? [F, W, U] : [F, U];
      var auswahl = api.mischen(g.a.filter(function (a) { return arten.indexOf(a[0]) !== -1; }));
      var n = Math.min(api.hilfe ? 2 : p.saetze, auswahl.length);
      if (p.kat === 3 && n >= 2 && !auswahl.slice(0, n).some(function (a) { return a[0] === W; })) {
        var w = auswahl.filter(function (a) { return a[0] === W; })[0]; if (w) { auswahl.splice(auswahl.indexOf(w), 1); auswahl.splice(0, 0, w); }
      }
      var fragen = auswahl.slice(0, n).map(function (a) { return { art: "sort", soll: a[0], text: a[1], grund: a[2] }; });
      if (g.d && p.bildlich) fragen.push({ art: "deutung", text: g.d[0], optionen: g.d[1], soll: g.d[2], grund: g.d[3] });
      var k = 0, phase = "lesen", gewaehlt = -1, richtig = 0;
      var optionen = [], wahl = null;

      function neueFrage() {
        var f = fragen[k]; gewaehlt = -1; phase = "frage";
        if (f.art === "sort") {
          optionen = arten.map(function (a) { return { id: a, text: KNOEPFE[a] }; });
          wahl = KS.liste(api, { items: optionen.map(function (o) { return { text: o.text }; }), x: 70, y: 400, w: 660, h: 62, spalten: arten.length, size: 22,
            aktiv: function () { return phase === "frage"; }, bei: antwort, mark: markiere });
        } else {
          var reihe = api.mischen(f.optionen.map(function (t, i) { return { t: t, i: i }; }));
          optionen = reihe;
          wahl = KS.liste(api, { items: reihe.map(function (o) { return { text: o.t }; }), x: 90, y: 378, w: 620, h: 50, spalten: 1, abstand: 8, size: 20,
            aktiv: function () { return phase === "frage"; }, bei: antwort, mark: markiere });
        }
        if (hoeren && !api.auto) KS.vorlesen.sprich(f.art === "sort" ? f.text + ". Steht das fest? Ist es wahrscheinlich? Oder weiss man es nicht?" : f.text + " " + f.optionen.join(". "));
        if (api.auto) api.warte(400, function () { if (phase !== "frage") return; var soll = sollIndex(); wahl.r.i = api.trifft() ? soll : (soll + 1) % optionen.length; antwort(wahl.r.i); });
      }
      function sollIndex() {
        var f = fragen[k];
        if (f.art === "sort") return arten.indexOf(f.soll);
        for (var i = 0; i < optionen.length; i++) if (optionen[i].i === f.soll) return i;
        return 0;
      }
      function markiere(i) {
        if (phase !== "grund") return null;
        if (i === sollIndex()) return "gut";
        return i === gewaehlt ? "falsch" : "aus";
      }
      function antwort(i) {
        if (phase !== "frage") return;
        gewaehlt = i; phase = "grund";
        var gut = i === sollIndex(); if (gut) richtig++;
        api.ton(gut ? "gut" : "sanft");
        if (hoeren && !api.auto) KS.vorlesen.sprich((gut ? "Genau. " : "") + fragen[k].grund);
        if (api.auto) api.warte(500, weiter);
      }
      function weiter() {
        if (phase === "lesen") { neueFrage(); return; }
        if (phase !== "grund") return;
        k++;
        if (k >= fragen.length) {
          phase = "ende"; KS.vorlesen.stop();
          fertig({ richtig: richtig === fragen.length, anteil: richtig / fragen.length, info: { richtig: richtig, n: fragen.length, deutung: !!(g.d && p.bildlich) },
                   text: richtig + " von " + fragen.length + "!", stumm: false, pause: 500,
                   loesungGezeigt: true });   // every reason was shown with «Weiter», the child went on by itself
          return;
        }
        neueFrage();
      }
      function vorlesenGespraech() {
        KS.vorlesen.sprich(g.z.map(function (l) { return KS.NAMEN[l[0]] + " sagt: " + l[1]; }).join(" "));
      }

      api.taste(function (key, e) {
        if (key === "ArrowUp" && hoeren && phase !== "frage") { vorlesenGespraech(); return; }
        if (phase === "frage") {
          if (key === "ArrowUp" && hoeren && (fragen[k].art === "sort" || wahl.r.i === 0)) { vorlesenGespraech(); return; }
          wahl.taste(key, e); return;
        }
        if (key === " " && !e.repeat) weiter();
      });
      api.tipp(function (x, y) {
        if (hoeren && api.drin(x, y, 640, 8, 150, 40)) { vorlesenGespraech(); return; }
        if (phase === "frage") { wahl.tipp(x, y); return; }
        weiter();
      });

      /* drawing */
      var zh = g.z.length <= 2 ? 78 : g.z.length === 3 ? 66 : 56, top = 18;
      api.zeichne(function () {
        api.hintergrund(KS.RAUM, 0.66);
        g.z.forEach(function (l, i) {
          var y = top + i * (zh + 8), rechts = i % 2 === 1;
          KS.kopf(api, l[0], rechts ? 734 : 66, y + zh / 2, zh / 2 - 4, 0);
          KS.textKarte(api, l[1], rechts ? 110 : 120, y, 570, zh, { size: 21, mitte: false, fill: rechts ? "#FFF6E1" : "#FFFFFF" });
          api.text(KS.KURZ[l[0]], rechts ? 664 : 134, y + 12, { size: 13, align: rechts ? "right" : "left", farbe: "#7A5A48" });
        });
        if (hoeren) api.knopf(640, 8, 150, 40, "Nochmal hören", { size: 15 });
        var yFrage = top + g.z.length * (zh + 8) + 6;
        if (phase === "lesen") {
          var hw = KS.hinweis(api, api.hilfe ? "Lies das Gespräch in Ruhe. Dann kommen Sätze dazu." : "Lies das Gespräch.", { y: Math.max(yFrage, 330), weiter: true });
          /* Sweetheart reads (or listens) along, below the hint when there is room */
          var fh = Math.min(170, 596 - hw.y - hw.h - 8);
          if (fh > 90) api.figur("the-sweetheart", 400, 596, fh, { src: "images/knobel/figuren/" + (hoeren ? "sh-hoert" : "sh-liest") + ".webp" });
          return;
        }
        if (phase === "ende") return;
        var f = fragen[k];
        api.text((f.art === "sort" ? "Satz " : "Frage ") + (k + 1) + " von " + fragen.length, 400, Math.max(yFrage, 300) - 2, { size: 17, farbe: "#7A5A48" });
        KS.textKarte(api, f.art === "sort" ? "«" + f.text + "»" : f.text, 90, Math.max(yFrage, 300) + 12, 620, 64, { size: 22, fill: "#FFFFFF", fett: true });
        wahl.male();
        if (phase === "grund") {
          var gut = gewaehlt === sollIndex();
          KS.hinweis(api, (gut ? "Genau! " : (f.art === "sort" ? "Hier passt «" + KNOEPFE[f.soll] + "». " : "Gemeint ist: «" + f.optionen[f.soll] + "» ")) + f.grund, { gut: gut, weiter: true, size: 19 });
        } else if (api.hilfe && f.art === "sort") {
          KS.hinweis(api, "Steht fest = jemand sagt es. Weiss man nicht = darüber sagt niemand etwas." + (p.kat === 3 ? " Wahrscheinlich = nicht gesagt, aber gut zu vermuten." : ""), { size: 17 });
        }
      });

      api.sag(hoeren ? "Hör zu (Pfeil nach oben: nochmal hören). Dann sortierst du die Sätze." : "Lies das Gespräch. Dann sortierst du die Sätze.");
      if (hoeren && !api.auto) api.warte(300, vorlesenGespraech);
      if (api.auto) api.warte(600, weiter);
    },

    auswertung: function (stats) {
      var r = 0, n = 0, d = 0;
      stats.versuche.forEach(function (v) { r += v.info.richtig; n += v.info.n; if (v.info.deutung) d++; });
      var z = [r + " von " + n + " Sätzen passend eingeordnet.", stats.n + " Gespräche gelesen" + (d ? ", davon " + d + " mit einer Redewendung." : ".")];
      return { zeilen: z, bestes: n ? { wert: Math.round(r / n * 100), text: "Beste Runde: " + r + " von " + n + " passend eingeordnet", hoeher: true } : null };
    }
  });
})();
