/* =====================================================================
   Knobelfabrik · Raum 6 (Sweetheart) · Spiel 36: «Was könnte noch sein?»
   Eine alltägliche Situation, die man so oder so verstehen kann. Zuerst
   sortiert das Kind: Was ist eine Tatsache (steht da, kann man sehen
   oder hören) und was ist eine Vermutung? Dann sammelt es mögliche
   Erklärungen. Mehrere sind richtig; nur Erklärungen, die den Tatsachen
   widersprechen, passen nicht. Zum Schluss ein Gedanke, was man tun
   könnte (wird nicht bewertet).
   Gezählt wird nur, was sich klar prüfen lässt: Tatsache oder Vermutung,
   und ob eine Erklärung zu den Tatsachen passt. Keine Bewertung von
   Gefühlen oder Personen.
   Schwierigkeit (eine Änderung pro Stufe): Anzahl Sätze zum Sortieren,
   Anzahl Erklärungen, wie viele man sammeln soll, feinere Situationen.
   Varianten: «Selbst lesen» / «Mit Vorlesen» (eigener Fortschritt).
   ===================================================================== */
(function () {
  "use strict";
  var BC = window.Knobelfabrik, KS = window.KnobelSweet;
  if (!BC || !KS) return;
  var T = true, V = false;
  var GRUND_T = "Das steht so da. Man kann es sehen oder hören.";
  var GRUND_V = "Das steht nicht da. Es könnte so sein, aber man weiss es nicht sicher. Das ist eine Vermutung.";

  /* f: [text, fact?]; e: [text, fits?, why it does not fit]; tun: an idea (not scored) */
  var S = [
    { wer: ["cc", "cn"], t: "Charming Churro winkt Choc Noir zu. Choc Noir winkt nicht zurück. Er schaut in sein Notizbuch.",
      f: [["Choc Noir winkt nicht zurück.", T], ["Choc Noir schaut in sein Notizbuch.", T], ["Choc Noir ist böse auf Charming Churro.", V], ["Choc Noir will nicht mit Charming Churro reden.", V]],
      e: [["Er hat Charming Churro nicht gesehen.", T], ["Er denkt gerade über einen Fall nach.", T], ["Er liest etwas Wichtiges.", T], ["Er ist mit seinen Gedanken woanders.", T],
          ["Er hat Charming Churro angeschaut und zurückgewinkt.", V, "Das passt nicht: Er winkt ja nicht zurück."], ["Er hat gar kein Notizbuch dabei.", V, "Das passt nicht: Er schaut in sein Notizbuch."]],
      tun: "Charming Churro könnte einfach fragen: «Hallo Choc Noir! Hast du mich gesehen?»" },
    { wer: ["bb"], t: "Biscoff kommt zu spät zum Treffen am Brunnen. Er ist ausser Atem und hat Öl an den Händen.",
      f: [["Biscoff kommt zu spät.", T], ["Biscoff hat Öl an den Händen.", T], ["Biscoff hat das Treffen vergessen.", V], ["Biscoff ist absichtlich zu spät gekommen.", V]],
      e: [["Er hat noch an einer Maschine gearbeitet.", T], ["Sein Velo war kaputt, und er hat es geflickt.", T], ["Er hat die Zeit vergessen.", T], ["Er hat jemandem geholfen.", T],
          ["Er war schon vor allen anderen am Brunnen.", V, "Das passt nicht: Er kommt ja zu spät."], ["Er hat ganz saubere Hände.", V, "Das passt nicht: Er hat Öl an den Händen."]],
      tun: "Die anderen könnten fragen: «Ist alles gut? Was ist passiert?»" },
    { wer: ["dv"], t: "Dough Vinci sitzt allein auf einer Bank. Er hat seinen Malblock auf dem Schoss, aber er malt nicht.",
      f: [["Dough Vinci sitzt allein auf der Bank.", T], ["Er malt gerade nicht.", T], ["Dough Vinci ist traurig.", V], ["Niemand will mit Dough Vinci spielen.", V]],
      e: [["Er sucht eine Idee für ein Bild.", T], ["Er ruht sich kurz aus.", T], ["Er wartet auf jemanden.", T], ["Vielleicht ist er traurig.", T],
          ["Er malt gerade ein riesiges Bild.", V, "Das passt nicht: Er malt gerade nicht."], ["Er sitzt mit vielen Freunden zusammen.", V, "Das passt nicht: Er sitzt allein."]],
      tun: "Man könnte sich dazusetzen und fragen: «Darf ich mich zu dir setzen?»" },
    { wer: ["gs", "bb"], fein: 1, t: "Gold Standard stellt einen Teller Kekse auf den Tisch. Zehn Minuten später ist der Teller leer. Biscoff sitzt am Tisch und hat Krümel am Mund.",
      f: [["Der Teller ist leer.", T], ["Biscoff hat Krümel am Mund.", T], ["Biscoff hat alle Kekse gegessen.", V], ["Biscoff hat die Kekse heimlich genommen.", V]],
      e: [["Biscoff hat ein paar Kekse gegessen.", T], ["Andere Gäste haben auch Kekse gegessen.", T], ["Jemand hat die Kekse in eine Dose gepackt.", T], ["Biscoff hat Gold Standard gefragt und durfte essen.", T],
          ["Auf dem Teller liegen noch viele Kekse.", V, "Das passt nicht: Der Teller ist leer."], ["Gold Standard hat gar keine Kekse hingestellt.", V, "Das passt nicht: Er hat einen Teller Kekse hingestellt."]],
      tun: "Gold Standard könnte fragen: «Wer hat denn die Kekse gegessen? Haben sie geschmeckt?»" },
    { wer: ["sh", "cc"], t: "Sweetheart ruft Charming Churro an. Sie nimmt nicht ab.",
      f: [["Charming Churro nimmt nicht ab.", T], ["Sweetheart ruft Charming Churro an.", T], ["Charming Churro will nicht mit Sweetheart reden.", V], ["Charming Churro ist wütend auf Sweetheart.", V]],
      e: [["Sie probt gerade auf der Bühne.", T], ["Ihr Telefon ist leise gestellt.", T], ["Sie schläft schon.", T], ["Ihr Akku ist leer.", T],
          ["Sie hat abgenommen und lange mit ihm geredet.", V, "Das passt nicht: Sie nimmt ja nicht ab."], ["Sweetheart hat gar nicht angerufen.", V, "Das passt nicht: Er ruft sie an."]],
      tun: "Sweetheart könnte es später nochmal probieren oder eine Nachricht schreiben." },
    { wer: ["cn", "bb"], fein: 1, t: "Biscoff stolpert über seine eigenen Füsse. Choc Noir lacht laut.",
      f: [["Biscoff stolpert.", T], ["Choc Noir lacht.", T], ["Choc Noir lacht Biscoff aus.", V], ["Biscoff hat sich wehgetan.", V]],
      e: [["Biscoff hat dabei ein lustiges Gesicht gemacht.", T], ["Choc Noir hat sich erschrocken und lacht darum.", T], ["Choc Noir lacht über etwas anderes.", T], ["Biscoff lacht selbst auch mit.", T],
          ["Choc Noir ist ganz still geblieben.", V, "Das passt nicht: Choc Noir lacht laut."], ["Biscoff ist gar nicht gestolpert.", V, "Das passt nicht: Biscoff stolpert."]],
      tun: "Choc Noir könnte fragen: «Hast du dir wehgetan?» Und Biscoff kann sagen, ob er mitlachen mag." },
    { wer: ["gs"], t: "Gold Standard schaut auf die Uhr und seufzt. Im Café warten noch drei Gäste auf ihr Essen.",
      f: [["Gold Standard schaut auf die Uhr.", T], ["Drei Gäste warten auf ihr Essen.", T], ["Gold Standard hat keine Lust mehr zu arbeiten.", V], ["Gold Standard ist müde.", V]],
      e: [["Er möchte, dass es schneller geht.", T], ["Er ist müde.", T], ["Er wartet auf eine Lieferung.", T], ["Er macht sich Sorgen um die Gäste.", T],
          ["Im Café sitzt niemand mehr.", V, "Das passt nicht: Drei Gäste warten noch."], ["Gold Standard hat gar nicht auf die Uhr geschaut.", V, "Das passt nicht: Er schaut auf die Uhr."]],
      tun: "Jemand könnte fragen: «Kann ich dir helfen?»" },
    { wer: ["cc"], t: "Charming Churro trägt heute keine rote Schleife. Sonst trägt sie immer eine.",
      f: [["Charming Churro trägt heute keine Schleife.", T], ["Sonst trägt sie eine rote Schleife.", T], ["Charming Churro mag ihre Schleife nicht mehr.", V], ["Charming Churro hat die Schleife verloren.", V]],
      e: [["Sie hat die Schleife verloren.", T], ["Die Schleife ist in der Wäsche.", T], ["Sie wollte einmal etwas Neues ausprobieren.", T], ["Sie hatte es am Morgen eilig.", T],
          ["Sie trägt heute zwei rote Schleifen.", V, "Das passt nicht: Sie trägt heute keine Schleife."], ["Sie hat noch nie eine Schleife getragen.", V, "Das passt nicht: Sonst trägt sie immer eine."]],
      tun: "Man könnte freundlich fragen: «Heute ohne Schleife? Steht dir auch!»" },
    { wer: ["bb", "sh"], t: "Biscoff macht die Werkstatttür zu, als Sweetheart vorbeikommt.",
      f: [["Biscoff macht die Tür zu.", T], ["Sweetheart kommt vorbei.", T], ["Biscoff will Sweetheart nicht sehen.", V], ["Biscoff hat ein Geheimnis.", V]],
      e: [["In der Werkstatt ist es laut, und er will niemanden stören.", T], ["Er baut eine Überraschung.", T], ["Es zieht kalt herein.", T], ["Er hat Sweetheart gar nicht gesehen.", T],
          ["Biscoff macht die Tür ganz weit auf.", V, "Das passt nicht: Er macht die Tür zu."], ["Sweetheart ist gar nicht vorbeigekommen.", V, "Das passt nicht: Sweetheart kommt vorbei."]],
      tun: "Sweetheart könnte klopfen und fragen: «Störe ich gerade?»" },
    { wer: ["dv", "cn"], fein: 1, t: "Dough Vinci schenkt Choc Noir ein Bild. Choc Noir sagt nur: «Hm.»",
      f: [["Dough Vinci schenkt Choc Noir ein Bild.", T], ["Choc Noir sagt «Hm».", T], ["Choc Noir gefällt das Bild nicht.", V], ["Choc Noir freut sich nicht.", V]],
      e: [["Er überlegt, was das Bild zeigt.", T], ["Er ist überrascht und weiss nicht, was er sagen soll.", T], ["Er redet nie viel.", T], ["Er findet das Bild schön, zeigt es aber nicht so.", T],
          ["Choc Noir sagt: «Was für ein wunderschönes Bild!»", V, "Das passt nicht: Er sagt nur «Hm»."], ["Dough Vinci hat gar kein Bild dabei.", V, "Das passt nicht: Er schenkt ihm ein Bild."]],
      tun: "Dough Vinci könnte fragen: «Was denkst du über das Bild?»" },
    { wer: ["sh", "gs"], fein: 1, t: "Sweetheart sieht, dass Gold Standard weint. Gold Standard hält einen Brief in der Hand.",
      f: [["Gold Standard weint.", T], ["Er hält einen Brief in der Hand.", T], ["Im Brief steht etwas Trauriges.", V], ["Gold Standard ist traurig.", V]],
      e: [["Im Brief steht eine traurige Nachricht.", T], ["Im Brief steht etwas so Schönes, dass er vor Freude weint.", T], ["Er vermisst jemanden.", T], ["Er hat vorher Zwiebeln geschnitten.", T],
          ["Gold Standard lacht laut und hat keine Tränen.", V, "Das passt nicht: Er weint."], ["Gold Standard hält nichts in der Hand.", V, "Das passt nicht: Er hält einen Brief."]],
      tun: "Sweetheart könnte sich dazusetzen und fragen: «Magst du erzählen, was los ist?»" },
    { wer: ["cc"], t: "Charming Churro sitzt in der Pause allein und isst ihr Znüni.",
      f: [["Charming Churro sitzt allein.", T], ["Charming Churro isst ihr Znüni.", T], ["Charming Churro hat keine Freunde.", V], ["Charming Churro möchte allein sein.", V]],
      e: [["Sie möchte kurz Ruhe haben.", T], ["Ihre Freunde sind noch nicht da.", T], ["Sie denkt über ihren Tanz nach.", T], ["Sie würde gerne mit jemandem reden.", T],
          ["Sie sitzt mit vielen anderen zusammen.", V, "Das passt nicht: Sie sitzt allein."], ["Sie hat gar kein Znüni dabei.", V, "Das passt nicht: Sie isst ihr Znüni."]],
      tun: "Man könnte fragen: «Darf ich mich zu dir setzen?» und gut hinhören, was sie sagt." },
    { wer: ["gs"], t: "Mitten im Kartenspiel sagt Gold Standard: «Ich höre auf.» Er legt seine Karten hin.",
      f: [["Gold Standard legt die Karten hin.", T], ["Er sagt: «Ich höre auf.»", T], ["Gold Standard kann nicht verlieren.", V], ["Gold Standard hat verloren.", V]],
      e: [["Er muss zurück ins Café.", T], ["Er hat Kopfweh.", T], ["Das Spiel macht ihm gerade keinen Spass.", T], ["Er hat gemerkt, dass es schon spät ist.", T],
          ["Er spielt einfach weiter.", V, "Das passt nicht: Er hört auf."], ["Er hält seine Karten fest in der Hand.", V, "Das passt nicht: Er legt sie hin."]],
      tun: "Die anderen könnten fragen: «Schade! Warum hörst du auf?»" },
    { wer: ["cn"], t: "Choc Noir kommt mit nassen Schuhen ins Museum.",
      f: [["Choc Noirs Schuhe sind nass.", T], ["Choc Noir kommt ins Museum.", T], ["Draussen regnet es.", V], ["Choc Noir ist in eine Pfütze getreten.", V]],
      e: [["Draussen regnet es.", T], ["Er ist in eine Pfütze getreten.", T], ["Er war vorher am See.", T], ["Ein Rasensprenger hat ihn erwischt.", T],
          ["Seine Schuhe sind ganz trocken.", V, "Das passt nicht: Seine Schuhe sind nass."], ["Er ist gar nicht ins Museum gekommen.", V, "Das passt nicht: Er kommt ins Museum."]],
      tun: "Jemand könnte fragen: «Möchtest du ein Tuch für deine Schuhe?»" },
    { wer: ["sh", "bb"], t: "Sweetheart hat Biscoff zu seinem Fest eingeladen. Biscoff kommt nicht.",
      f: [["Biscoff kommt nicht.", T], ["Sweetheart hat Biscoff eingeladen.", T], ["Biscoff mag Sweetheart nicht.", V], ["Biscoff hat die Einladung vergessen.", V]],
      e: [["Er hat die Einladung nicht bekommen.", T], ["Er ist krank.", T], ["Er hat es vergessen.", T], ["Er musste etwas anderes Wichtiges tun.", T],
          ["Biscoff tanzt mitten auf dem Fest.", V, "Das passt nicht: Biscoff kommt nicht."], ["Sweetheart hat niemanden eingeladen.", V, "Das passt nicht: Er hat Biscoff eingeladen."]],
      tun: "Sweetheart könnte Biscoff morgen fragen: «Ich habe dich vermisst. Ist alles gut?»" },
    { wer: ["dv", "gs"], t: "Dough Vinci rennt an Gold Standard vorbei, ohne Hallo zu sagen.",
      f: [["Dough Vinci rennt.", T], ["Er sagt nicht Hallo.", T], ["Dough Vinci ist unhöflich.", V], ["Dough Vinci ist wütend auf Gold Standard.", V]],
      e: [["Er hat es sehr eilig.", T], ["Er hat Gold Standard nicht gesehen.", T], ["Er hat eine Idee und will sie schnell malen.", T], ["Er will den Bus noch erwischen.", T],
          ["Er bleibt stehen und ruft laut «Hallo!».", V, "Das passt nicht: Er rennt vorbei, ohne Hallo zu sagen."], ["Er geht ganz langsam.", V, "Das passt nicht: Er rennt."]],
      tun: "Gold Standard könnte ihm nachrufen: «Hallo Dough Vinci! Viel Glück!» und ihn später fragen." }
  ];

  BC.spiel({
    id: "wasnoch",
    fokus: "Tatsachen und Vermutungen unterscheiden und mehrere Erklärungen finden",
    intro: ["«Manchmal passiert etwas, und man denkt sofort: Aha, so ist es! Aber vielleicht ist es ganz anders.»",
            "«Lass uns zuerst schauen, was wirklich passiert ist. Und dann sammeln wir, was alles sein könnte.»"],
    anleitung: ["Zuerst sortierst du: Tatsache oder Vermutung?", "Dann sammelst du Erklärungen. Es gibt nicht nur eine richtige!"],
    varianten: KS.varianten(),
    stufen: BC.leiter({ saetze: 2, erkl: 4, mind: 2, fein: 0 }, [
      { saetze: 3 }, { erkl: 5 }, { mind: 3 }, { saetze: 4 }, { erkl: 6 }, { fein: 1 }
    ]),
    runde: { versuche: 3, aufgaben: 5 },
    ueben: { versuche: 1 },
    tasten: { pfeile: "alle", leer: "Wählen" },

    versuch: function (api, p, fertig) {
      var hoeren = api.variante === "hoeren";
      var s = api.frisch(S.filter(function (x) { return p.fein || !x.fein; }));
      var saetze = api.mischen(s.f).slice(0, api.hilfe ? 2 : p.saetze);
      var nOk = p.erkl >= 6 ? 4 : p.erkl - 1, nNein = p.erkl - nOk;
      var erkl = api.mischen(api.mischen(s.e.filter(function (e) { return e[1]; })).slice(0, nOk).concat(api.mischen(s.e.filter(function (e) { return !e[1]; })).slice(0, nNein)));
      var mind = Math.min(api.hilfe ? 2 : p.mind, nOk);
      var phase = "lesen", k = 0, gewaehlt = -1, sortRichtig = 0, an = erkl.map(function () { return false; }), gefragt = false, punkte2 = 0, wahl = null;

      function sortListe() {
        wahl = KS.liste(api, { items: [{ text: "Tatsache: Das ist passiert.", form: "quadrat", farbe: "#8FC46A" }, { text: "Vermutung: Das könnte sein.", form: "tropfen", farbe: "#9FC3E8" }],
          x: 70, y: 380, w: 660, h: 70, spalten: 2, size: 20, aktiv: function () { return phase === "sort"; }, bei: sortiere,
          mark: function (i) { if (phase !== "sortGrund") return null; var soll = saetze[k][1] ? 0 : 1; return i === soll ? "gut" : i === gewaehlt ? "falsch" : "aus"; } });
      }
      function erklListe() {
        var items = erkl.map(function (e) { return { text: e[0] }; }).concat([{ text: "Fertig gesammelt" }]);
        wahl = KS.liste(api, { items: items, x: 50, y: 166, w: 700, h: items.length > 6 ? 54 : 64, spalten: 2, abstand: 10, size: 18, aktiv: function () { return phase === "erkl"; }, bei: tippeErkl,
          mark: function (i) {
            if (i === erkl.length) return phase === "erkl" ? null : "aus";
            if (phase === "erkl") return an[i] ? "an" : null;
            var e = erkl[i];
            if (an[i]) return e[1] ? "gut" : "falsch";
            return e[1] ? null : "aus";
          } });
      }
      function weiter() {
        if (phase === "lesen") { phase = "sort"; api.sag("Tatsache oder Vermutung? Pfeile und Leertaste."); sortListe(); sprichSatz(); return; }
        if (phase === "sortGrund") {
          k++;
          if (k < saetze.length) { phase = "sort"; gewaehlt = -1; sortListe(); sprichSatz(); return; }
          phase = "erkl"; api.sag("Wähl alle Erklärungen, die passen könnten. Dann «Fertig gesammelt»."); erklListe();
          if (hoeren && !api.auto) KS.vorlesen.sprich("Was könnte alles sein? Wähle mindestens " + mind + " Erklärungen, die passen könnten. " + erkl.map(function (e) { return e[0]; }).join(" "));
          if (api.auto) autoErkl();
          return;
        }
        if (phase === "erklGrund") { phase = "tun"; if (hoeren && !api.auto) KS.vorlesen.sprich(s.tun); if (api.auto) api.warte(300, weiter); return; }
        if (phase === "tun") {
          phase = "ende"; KS.vorlesen.stop();
          var anteil = (sortRichtig + punkte2) / (saetze.length + 1);
          var okAn = erkl.filter(function (e, i) { return an[i] && e[1]; }).length;
          fertig({ richtig: anteil >= 0.99, anteil: anteil, info: { sort: sortRichtig, sortN: saetze.length, erkl: okAn, widerspruch: erkl.filter(function (e, i) { return an[i] && !e[1]; }).length },
                   text: "Gut überlegt!", pause: 400, loesungGezeigt: true });   // every reason was shown with «Weiter»
        }
      }
      function sprichSatz() { if (hoeren && !api.auto) KS.vorlesen.sprich(saetze[k][0] + " Tatsache oder Vermutung?"); if (api.auto) api.warte(350, function () { if (phase !== "sort") return; var soll = saetze[k][1] ? 0 : 1; var i = api.trifft() ? soll : 1 - soll; wahl.r.i = i; sortiere(i); }); }
      function sortiere(i) {
        if (phase !== "sort") return;
        gewaehlt = i; phase = "sortGrund";
        var gut = (i === 0) === saetze[k][1]; if (gut) sortRichtig++;
        api.ton(gut ? "gut" : "sanft");
        if (hoeren && !api.auto) KS.vorlesen.sprich(saetze[k][1] ? GRUND_T : GRUND_V);
        if (api.auto) api.warte(300, weiter);
      }
      function tippeErkl(i) {
        if (phase !== "erkl") return;
        if (i < erkl.length) { an[i] = !an[i]; api.ton(an[i] ? "pop" : "klick"); return; }
        var okAn = erkl.filter(function (e, j) { return an[j] && e[1]; }).length;
        if (okAn < mind && !gefragt) { gefragt = true; meldung = "Fällt dir noch eine Möglichkeit ein? Wähl mindestens " + mind + ". Oder drück nochmal «Fertig gesammelt»."; api.ton("klick"); return; }
        var falsch = erkl.filter(function (e, j) { return an[j] && !e[1]; }).length;
        punkte2 = Math.max(0, Math.min(1, okAn / mind) - 0.5 * falsch);
        phase = "erklGrund"; meldung = "";
        api.ton(falsch ? "sanft" : "gut");
        if (hoeren && !api.auto) KS.vorlesen.sprich(erklText());
        if (api.auto) api.warte(300, weiter);
      }
      var meldung = "";
      function erklText() {
        var okAn = erkl.filter(function (e, j) { return an[j] && e[1]; }).length, alleOk = erkl.filter(function (e) { return e[1]; }).length;
        var falsch = erkl.filter(function (e, j) { return an[j] && !e[1]; });
        var t = okAn + " mögliche Erklärungen gesammelt" + (alleOk > okAn ? " (möglich wären " + alleOk + ")" : "") + ". Mehrere können stimmen, und man weiss nicht, welche es ist.";
        if (falsch.length) t += " " + falsch.map(function (e) { return e[2]; }).join(" ");
        return t;
      }
      function autoErkl() {
        var okIdx = [], i;
        for (i = 0; i < erkl.length; i++) if (erkl[i][1]) okIdx.push(i);
        okIdx.slice(0, mind).forEach(function (j) { an[j] = true; });
        if (!api.trifft()) for (i = 0; i < erkl.length; i++) if (!erkl[i][1]) { an[i] = true; break; }
        api.warte(300, function () { gefragt = true; tippeErkl(erkl.length); });
      }
      function lies() {
        if (phase === "lesen") KS.vorlesen.sprich(s.t);
        else if (phase === "sort") KS.vorlesen.sprich(s.t + " " + saetze[k][0] + " Tatsache oder Vermutung?");
        else if (phase === "erkl") KS.vorlesen.sprich(erkl.map(function (e) { return e[0]; }).join(" "));
        else KS.vorlesen.sprich(s.tun);
      }
      api.taste(function (key, e) {
        if (phase === "sort" || phase === "erkl") { if (key === "ArrowUp" && hoeren && wahl.r.i < 2) { lies(); return; } wahl.taste(key, e); return; }
        if (key === " " && !e.repeat) weiter();
        else if (key === "ArrowUp" && hoeren) lies();
      });
      api.tipp(function (x, y) {
        if (hoeren && api.drin(x, y, 640, 8, 150, 40)) { lies(); return; }
        if (phase === "sort" || phase === "erkl") { wahl.tipp(x, y); return; }
        weiter();
      });

      api.zeichne(function () {
        api.hintergrund(KS.RAUM, 0.66);
        if (hoeren) api.knopf(640, 8, 150, 40, "Nochmal hören", { size: 15 });
        var klein = phase === "erkl" || phase === "erklGrund";
        KS.textKarte(api, s.t, 50, 56, 700, klein ? 74 : 96, { size: klein ? 19 : 23, fill: "#FFF6E1" });
        api.text(phase === "lesen" ? "Was ist passiert?" : phase === "sort" || phase === "sortGrund" ? "Tatsache oder Vermutung? (" + (k + 1) + " von " + saetze.length + ")" : phase === "tun" ? "Und jetzt?" : "Was könnte alles sein?", 400, 32, { size: 20, font: "display", platte: true });
        if (phase === "lesen") {
          s.wer.forEach(function (w, i) { api.figur(KS.BILD[w].replace("images/", "").replace(".webp", ""), 400 - (s.wer.length - 1) * 110 + i * 220, 440, 220, { spiegeln: i === 1 }); });
          KS.hinweis(api, api.hilfe ? "Lies genau. Gleich fragen wir: Was steht wirklich da?" : "Leertaste oder tippen: weiter", { y: 470, size: 18 });
          return;
        }
        if (phase === "sort" || phase === "sortGrund") {
          KS.textKarte(api, "«" + saetze[k][0] + "»", 110, 230, 580, 74, { size: 24, fill: "#FFFFFF", fett: true });
          wahl.male();
          if (phase === "sortGrund") {
            var gut = (gewaehlt === 0) === saetze[k][1];
            KS.hinweis(api, (gut ? "Genau! " : "") + (saetze[k][1] ? GRUND_T : GRUND_V), { gut: gut, weiter: true, size: 18 });
          } else if (api.hilfe) KS.hinweis(api, "Tatsache = steht da, man kann es sehen oder hören. Vermutung = steht nicht da, man denkt es sich.", { size: 17, y: 470 });
          return;
        }
        if (phase === "erkl" || phase === "erklGrund") {
          wahl.male();
          if (phase === "erkl") {
            var n = an.filter(function (x) { return x; }).length;
            api.text("Gewählt: " + n + " · Sammle mindestens " + mind + ". Mehrere können stimmen!", 400, 148, { size: 16, farbe: "#7A5A48" });
            if (meldung) KS.hinweis(api, meldung, { size: 17 });
          } else KS.hinweis(api, erklText(), { gut: !erkl.some(function (e, j) { return an[j] && !e[1]; }), weiter: true, size: 17 });
          return;
        }
        if (phase === "tun") {
          /* someone tells an idea: Sweetheart, or Dough Vinci when Sweetheart is part of the story */
          var rat = s.wer.indexOf("sh") >= 0 && s.wer.indexOf("dv") < 0 ? "dv" : "sh";
          api.figur(rat === "dv" ? "dough-vinci" : "the-sweetheart", 150, 560, 230, { src: "images/knobel/figuren/" + rat + "-erzaehlt.webp" });
          KS.textKarte(api, s.tun, 280, 210, 470, 140, { size: 22, fill: "#FFFFFF" });
          KS.hinweis(api, "Das ist nur eine Idee. Man kann auch etwas anderes tun. Weiter: Leertaste oder tippen", { y: 470, x: 280, w: 470, size: 16 });
        }
      });
      api.sag(hoeren ? "Hör zu (Pfeil nach oben: nochmal hören)." : "Lies, was passiert ist.");
      if (hoeren && !api.auto) api.warte(250, lies);
      if (api.auto) api.warte(400, weiter);
    },

    auswertung: function (stats) {
      var s = 0, sn = 0, e = 0;
      stats.versuche.forEach(function (r) { s += r.info.sort; sn += r.info.sortN; e += r.info.erkl; });
      return { zeilen: ["Tatsache oder Vermutung: " + s + " von " + sn + " passend sortiert.", e + " mögliche Erklärungen gesammelt. Es gibt nie nur eine!"],
               bestes: e ? { wert: e, text: "Meiste Erklärungen in einer Runde: " + e, hoeher: true } : null };
    }
  });
})();
