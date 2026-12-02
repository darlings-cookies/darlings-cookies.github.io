/* =====================================================================
   DARLINGS – Choc Noir, Detektiv-Akademie: the case files 002–008

   Case 001 «Nachts im Museum» is the museum chase (js/spiel-choc-noir.js).
   Each case here is plain data that js/spiel-choc-noir-kern.js plays:

     schritte   the investigation steps; a step is done when all its
                «fertig» flags are set ("b:x" = evidence x is in the notebook)
     beweise    evidence cards (art: objekt, aussage, schluss, foto)
     personen   who stands where (x, y = feet in % of the picture, h = height)
                and what they say (the first «gespraech» that fits is used)
     spots      things to look at with the magnifying glass; «raetsel» opens
                a puzzle of js/spiel-choc-noir-raetsel.js first
     links      pairs of cards that make a conclusion on the evidence wall
     anklage    the final question and the evidence that proves it

   ab / bis = first / last step in which something is there,
   wenn / nicht = flags that must (not) be set.
   Lines are [who, expression 0–3, text]; who: noir, gs, dv, bb, cc, sh, erz.
   Dough Vinci also has 4 (laughing) and 5 (offended). A person can show a
   single picture instead of the usual figure: bild: "cn/dough-vinci-lacht".

   The two characters that are not introduced yet appear
   nowhere in these cases.
   ===================================================================== */
(function () {
  "use strict";
  var N = window.NoirAkte = window.NoirAkte || {};

  var GRAFFITI = '<svg viewBox="0 0 200 110" xmlns="http://www.w3.org/2000/svg"><rect x="8" y="14" width="184" height="84" fill="none" stroke="#C9971C" stroke-width="3"/><circle cx="58" cy="56" r="30" fill="#E8B52E" stroke="#3D6FD1" stroke-width="5"/><g stroke-width="8"><line x1="104" y1="30" x2="184" y2="30" stroke="#3D6FD1"/><line x1="104" y1="48" x2="184" y2="48" stroke="#E8B52E"/><line x1="104" y1="66" x2="184" y2="66" stroke="#3D6FD1"/><line x1="104" y1="84" x2="184" y2="84" stroke="#E8B52E"/></g><text x="58" y="68" font-size="34" text-anchor="middle" fill="#1F3F8A" font-family="Georgia" font-weight="bold">1</text></svg>';
  var SCHNURRBART = '<svg viewBox="0 0 60 20" xmlns="http://www.w3.org/2000/svg"><path d="M30 6 C22 0 8 2 2 12 C10 8 20 12 30 9 C40 12 50 8 58 12 C52 2 38 0 30 6Z" fill="#E46FA6" stroke="#9C2B63" stroke-width="1.5"/></svg>';
  var LEERER_RAHMEN = '<svg viewBox="0 0 70 100" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="lr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3A2A36"/><stop offset="1" stop-color="#1E1620"/></linearGradient></defs><rect x="2" y="2" width="66" height="96" fill="url(#lr)" stroke="#7A5A1C" stroke-width="3"/><text x="35" y="62" font-size="40" text-anchor="middle" fill="#F2B632" font-family="Georgia" font-weight="bold">?</text></svg>';
  var STERNENNACHT = '<div style="aspect-ratio:70/100;background:#1E2A4A url(../images/spiel/sternennacht.webp) 50% 50%/cover;box-shadow:inset 0 0 0 2px #7A5A1C"></div>';
  /* a free-standing wooden festival wall for the painted Festplatz (cases 003 and 008) */
  var FESTWAND = '<svg viewBox="0 0 200 150" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="fwH" x1="0" x2="1"><stop offset="0" stop-color="#6B4426"/><stop offset=".45" stop-color="#A8743F"/><stop offset="1" stop-color="#5C3A20"/></linearGradient><linearGradient id="fwP" x1="0" y1="0" x2=".4" y2="1"><stop offset="0" stop-color="#F6E3BE"/><stop offset="1" stop-color="#D8B485"/></linearGradient><radialGradient id="fwS" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#3A1D12" stop-opacity=".45"/><stop offset="1" stop-color="#3A1D12" stop-opacity="0"/></radialGradient></defs><ellipse cx="27" cy="146" rx="16" ry="4" fill="url(#fwS)"/><ellipse cx="173" cy="146" rx="16" ry="4" fill="url(#fwS)"/><rect x="21" y="12" width="12" height="134" rx="2" fill="url(#fwH)" stroke="#3A1D12" stroke-width="2"/><rect x="167" y="12" width="12" height="134" rx="2" fill="url(#fwH)" stroke="#3A1D12" stroke-width="2"/><rect x="12" y="16" width="176" height="98" rx="4" fill="#8A5A33" stroke="#3A1D12" stroke-width="2.5"/><rect x="17" y="21" width="166" height="88" rx="2" fill="url(#fwP)"/><rect x="17" y="21" width="166" height="88" rx="2" fill="none" stroke="#C9A06A" stroke-width="1.5"/><rect x="6" y="6" width="188" height="12" rx="3" fill="url(#fwH)" stroke="#3A1D12" stroke-width="2.5"/><g stroke="#3A1D12" stroke-width="1"><path d="M14 18 L20 28 L26 18Z" fill="#E53B6E"/><path d="M40 18 L46 28 L52 18Z" fill="#F2B632"/><path d="M66 18 L72 28 L78 18Z" fill="#7B4FB8"/><path d="M122 18 L128 28 L134 18Z" fill="#E53B6E"/><path d="M148 18 L154 28 L160 18Z" fill="#F2B632"/><path d="M174 18 L180 28 L186 18Z" fill="#7B4FB8"/></g><circle cx="100" cy="12" r="7" fill="#E8B66A" stroke="#3A1D12" stroke-width="1.5"/><g fill="#6B4426"><circle cx="97" cy="10" r="1.4"/><circle cx="102" cy="11" r="1.4"/><circle cx="99" cy="15" r="1.4"/></g></svg>';
  var DANKE = '<svg viewBox="0 0 220 90" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="dk" x1="0" x2="1"><stop offset="0" stop-color="#E53B2E"/><stop offset=".3" stop-color="#F7C52B"/><stop offset=".6" stop-color="#3F9B57"/><stop offset="1" stop-color="#2F6FDE"/></linearGradient></defs><text x="110" y="40" font-size="34" text-anchor="middle" fill="url(#dk)" stroke="#2A1A14" stroke-width="2" font-family="Londrina Solid, Bagel Fat One, sans-serif">DANKE,</text><text x="110" y="80" font-size="34" text-anchor="middle" fill="url(#dk)" stroke="#2A1A14" stroke-width="2" font-family="Londrina Solid, Bagel Fat One, sans-serif">CHOC NOIR!</text></svg>';

  N.faelle = [

  /* =================================================================
     AKTE 002 – Der verschwundene Schneebesen
     ================================================================= */
  {
    id: "002", titel: "Der verschwundene Schneebesen", untertitel: "Gold Standard ist sich ganz sicher. Leider.", zeit: "tag", start: "cafe",
    werkzeuge: ["lupe", "notizbuch"],
    intro: [
      ["erz", 0, "Ein ganz normaler Morgen. Bis jemand in Choc Noirs Büro stürmt."],
      ["gs", 2, "Choc Noir! Ein Notfall! Mein goldener Schneebesen ist weg! Komm sofort ins Café!"],
      ["noir", 2, "Ein verschwundener Schneebesen. Ich nehme den Fall an."],
      ["noir", 0, "So ermittle ich: Mit den Pfeiltasten bewege ich die Lupe. Mit der Leertaste schaue ich etwas an oder spreche mit jemandem. Antippen geht auch."]
    ],
    beweise: {
      a_gs: { name: "Aussage Gold Standard", icon: "💬", art: "aussage", text: "«Um 8 Uhr habe ich den Schneebesen zum Polieren auf den Tisch gelegt. Dann war Dough Vinci hier.»" },
      a_gs2: { name: "Aussage Gold Standard", icon: "💬", art: "aussage", text: "«Biscoff Break hat heute Morgen die Lieferkisten fürs Fest gepackt. Auf meinem Tisch.»" },
      staub: { name: "Abdruck im Zuckerstaub", icon: "✺", art: "objekt", text: "Ein langer Abdruck mit rundem Ende und feinen Drähten auf dem Tisch. Hier lag der Schneebesen wirklich." },
      kruemel: { name: "Biscoff-Krümel", icon: "🍪", art: "objekt", text: "Eine Krümelspur vom Tisch Richtung Strasse." },
      fleck: { name: "Kaffeefleck", icon: "☕", art: "objekt", text: "Ein Fleck in Tassenform auf dem Stuhl. Jemand hatte es eilig." },
      a_dv: { name: "Aussage Dough Vinci", icon: "💬", art: "aussage", text: "«Ich habe um halb neun nur einen Kaffee gekauft.»" },
      erinnerung: { name: "Dough Vincis Erinnerung", icon: "🎨", art: "aussage", text: "Um 8:31 Uhr wackelte Biscoffs Kistenstapel. Etwas Goldenes landete in einer Kiste." },
      politur: { name: "Goldpolitur-Tupfer", icon: "✨", art: "objekt", text: "Ein frischer Tupfer goldene Politur auf der Promenade. Genau die Politur für einen Schneebesen." },
      farbe: { name: "Frische Farbe", icon: "🎨", art: "objekt", text: "Farbspritzer neben dem Regenbogen. Dough Vinci war hier. Keine Überraschung." },
      getragen: { name: "Schluss: Er wurde getragen", icon: "🧠", art: "schluss", text: "Der Schneebesen lag auf dem Tisch und kam bis zur Promenade. Schneebesen haben keine Beine. Jemand hat ihn mitgenommen." },
      lieferschein: { name: "Lieferschein", icon: "📄", art: "objekt", text: "«7 Kisten fürs Fest, vom Café zur Werkstatt.» Unterschrieben mit einem Kaffeefleck." },
      zeitstrahl: { name: "Biscoffs Morgen", icon: "⏳", art: "foto", text: "Der Schneebesen lag schon auf dem Tisch, als Biscoff dort die Kisten gestapelt hat." },
      kistenidee: { name: "Schluss: Er ist in einer Kiste", icon: "🧠", art: "schluss", text: "Biscoff hat beim Stapeln etwas Goldenes in eine Kiste gepackt. Der Schneebesen ist in einer Lieferkiste!" },
      kiste: { name: "Kiste Nr. 3", icon: "📦", art: "objekt", text: "Die Café-Kiste: Tassen-Stempel, rote Schnur, Nummer 3. Durch einen Spalt glitzert etwas Goldenes." },
      a_bb: { name: "Aussage Biscoff Break", icon: "💬", art: "aussage", text: "«Da lag so ein goldenes Ding auf dem Tisch. Ich dachte, das ist Deko fürs Fest!»" }
    },
    personen: [
      { id: "gs_cafe", wer: "gs", ort: "cafe", x: 36, y: 99, h: 40, frame: 3, bis: 1,
        gespraech: [
          { ab: 1, zeilen: [["gs", 3, "Und? Hast du Dough Vinci schon verhaftet?"], ["noir", 0, "Ich verhafte niemanden ohne Beweise. Nicht einmal Dough Vinci."]] },
          { zeilen: [
              ["gs", 2, "Choc Noir! Endlich! Mein goldener Schneebesen ist weg! Mein Preis vom grossen Backwettbewerb!"],
              ["noir", 0, "Ein Schneebesen. Aus Gold."],
              ["gs", 3, "Vergoldet. Mit dem schlägt man keinen Rahm. Den poliert man."],
              ["gs", 0, "Um acht Uhr habe ich ihn hier auf den Tisch gelegt. Zum Polieren. Ganz sicher."],
              ["gs", 3, "Und wer war vorhin hier? Dough Vinci! Mit Farbe an den Fingern!"],
              ["noir", 2, "Ein Verdacht. Noch kein Beweis."]],
            setzt: "gs1", gibt: "a_gs",
            fragen: [
              { id: "wer", t: "Wer war heute Morgen noch hier?", zeilen: [["gs", 0, "Biscoff Break. Er hat die Lieferkisten fürs Fest gepackt. Auf meinem Tisch."], ["gs", 3, "Wie immer etwas … schwungvoll."]], gibt: "a_gs2" },
              { id: "sicher", t: "Bist du ganz sicher, dass du ihn hingelegt hast?", zeilen: [["gs", 3, "Ich bin Gold Standard. Ich bin mir immer sicher."], ["noir", 1, "Notiert."]] }
            ] }
        ] },
      { id: "dv_prom", wer: "dv", ort: "promenade", x: 34, y: 93, h: 52, frame: 0,
        gespraech: [
          { zeilen: [
              ["dv", 0, "Ah, der Herr Detektiv. Bin ich wieder verdächtig?"],
              ["noir", 0, "Du warst heute Morgen im Café."],
              ["dv", 1, "Ich habe einen Kaffee gekauft. Künstler brauchen Koffein. Und Inspiration."],
              ["dv", 5, "Ein goldener Schneebesen? Bitte. Ich rühre Farbe mit dem Pinsel um."]],
            gibt: "a_dv", setzt: "dv1",
            fragen: [
              { id: "gesehen", t: "Hast du im Café etwas gesehen?", zeilen: [["dv", 3, "Hm. Da war etwas. Warte, ich male es dir im Kopf nach …"]], rueckblick: "rb1" },
              { id: "farbe", t: "Warum hast du Farbe an den Fingern?", zeilen: [["dv", 0, "Ich bin Künstler. Ich habe immer Farbe an den Fingern. Das ist kein Beweis, das ist ein Lebensstil."]] }
            ] }
        ] },
      { id: "bb_werk", wer: "bb", ort: "werkstatt", x: 45, y: 96, h: 50, frame: 0,
        gespraech: [
          { ab: 3, wenn: "b:kiste", zeilen: [
              ["bb", 3, "Oh! Jetzt weiss ich wieder, was ich dir sagen wollte!"],
              ["bb", 0, "Da lag so ein goldenes Ding auf dem Tisch. Ich dachte, das ist Deko fürs Fest!"],
              ["noir", 2, "Deko. Natürlich."]], gibt: "a_bb" },
          { ab: 2, zeilen: [
              ["bb", 2, "Choc Noir! Ich wollte dir eh etwas sagen. Etwas Wichtiges! … Was war es nur?"],
              ["erz", 0, "Biscoff dreht sich schwungvoll um. Ein Stapel Kisten wackelt."],
              ["noir", 0, "Bitte nichts anfassen. … Zu spät."],
              ["bb", 1, "Ups! Alles gut, die sind leer. Glaube ich."]],
            setzt: "bb1",
            fragen: [
              { id: "zettel", t: "Erzähl mir deinen Morgen. In der richtigen Reihenfolge.", zeilen: [["bb", 2, "Reihenfolge ist nicht so meins. Aber ich habe mir Zettel gemacht! Sie sind nur … etwas durcheinander."]],
                raetsel: { typ: "zeitstrahl", titel: "Biscoffs Morgen", aufgabe: "Bring Biscoffs Zettel in die richtige Reihenfolge.",
                  karten: ["Gold Standard legt den Schneebesen auf den Tisch.", "Biscoff stapelt die Kisten auf dem Tisch.", "Dough Vinci kauft einen Kaffee.", "Die oberste Kiste wackelt.", "Biscoff trägt alle Kisten weg."],
                  uhr: ["8:00", "8:15", "8:30", "8:31", "8:45"],
                  start: [3, 0, 4, 2, 1],
                  hinweise: ["Biscoff: «Als ich die Kisten gestapelt habe, lag der Schneebesen schon da.»", "Biscoff: «Dough Vinci kam, als die Kisten schon standen.»", "Dough Vinci hat gesehen, wie die Kiste gewackelt hat.", "Biscoff: «Nach dem Wackeln habe ich alles schnell weggebracht.»"] },
                danach: [["noir", 2, "Der Schneebesen lag also auf dem Tisch, als Biscoff dort Kisten gestapelt hat. Interessant."]], gibt: "zeitstrahl", setzt: "zeit1" }
            ] }
        ] },
      { id: "gs_werk", wer: "gs", ort: "werkstatt", x: 74, y: 97, h: 50, frame: 0, ab: 4,
        gespraech: [{ zeilen: [["gs", 3, "Ich bin da. Ich habe nicht viel Zeit. Ich muss einen neuen Schneebesen … gewinnen."], ["noir", 0, "Das wird nicht nötig sein."]] }] }
    ],
    spots: [
      { id: "staub", ort: "cafe", x: 56, y: 55, r: 6, icon: "✺", gr: 2.2, gibt: "staub", text: [["noir", 2, "Ein langer Abdruck im Zuckerstaub. Mit rundem Ende und feinen Drähten. Hier lag wirklich etwas."]] },
      { id: "kruemel", ort: "cafe", x: 18, y: 92, r: 6, icon: "🍪", gr: 1.8, gibt: "kruemel", text: [["noir", 0, "Biscoff-Krümel. Eine ganze Spur davon. Richtung Strasse."]] },
      { id: "fleck", ort: "cafe", x: 86, y: 70, r: 5, icon: "☕", gr: 1.6, extra: true, gibt: "fleck", text: [["noir", 0, "Ein Kaffeefleck in Tassenform. Jemand hatte es eilig. Freiwilliger Hinweis, aber ich notiere ihn."]] },
      { id: "uv_fenster", ort: "cafe", x: 80, y: 18, r: 7, uv: "Ich bin die Nr. 1", gr: 1.6, braucht: "uv", geheim: true, text: [["noir", 1, "Mit der UV-Lampe sieht man es: Jemand hat mit Geheimtinte ans Fenster geschrieben: «Ich bin die Nr. 1». Sehr ordentliche Schrift."], ["noir", 2, "Ich verrate nicht, wer. Aber ich ahne es."]] },
      { id: "politur", ort: "promenade", ab: 1, x: 50, y: 86, r: 6, icon: "✨", gr: 1.8, gibt: "politur", text: [["noir", 2, "Ein frischer Tupfer goldene Politur. Genau die Politur, mit der Gold Standard seinen Schneebesen poliert."]] },
      { id: "farbe", ort: "promenade", ab: 1, x: 22, y: 76, r: 6, icon: "🎨", gr: 1.6, extra: true, gibt: "farbe", text: [["noir", 0, "Frische Farbe. Dough Vinci war hier. Das ist allerdings keine Überraschung."]] },
      { id: "lieferschein", ort: "werkstatt", ab: 2, x: 26, y: 37, r: 6, icon: "📄", gr: 1.8, gibt: "lieferschein", text: [["noir", 2, "Ein Lieferschein: «7 Kisten fürs Fest, vom Café zur Werkstatt.» Unterschrieben mit einem Kaffeefleck."]] },
      { id: "kisten", ort: "werkstatt", ab: 3, x: 92, y: 82, r: 8, icon: "📦", gr: 3, gibt: "kiste",
        text: [["noir", 2, "Sieben Kisten. Gold Standard hat gesagt, wie seine Café-Kisten aussehen. Welche ist es?"]],
        raetsel: { typ: "original", art: "kiste", titel: "Die richtige Kiste", aufgabe: "Welche Kiste kommt aus dem Café?",
          beschreibung: ["Café-Kisten haben einen Stempel mit einer Tasse.", "Sie sind mit roter Schnur verschnürt.", "Heute war es die Nummer 3.", "Der Deckel ist zugeklebt."],
          ziel: [2, 0, 0, 1], kandidaten: [[1, 0, 0, 1], [2, 1, 0, 1], [2, 0, 0, 1], [2, 0, 1, 1], [2, 0, 0, 0]], richtig: 2 },
        nachher: [["noir", 3, "Kiste Nummer drei. Durch einen Spalt glitzert etwas Goldenes."], ["noir", 2, "Ich öffne sie erst, wenn alle dabei sind. Beweise sind für alle da."]] }
    ],
    schritte: [
      { titel: "Der Tatort", ort: "cafe", ziel: "Sprich mit Gold Standard und untersuche die Café-Terrasse mit der Lupe.", fertig: ["gs1", "b:staub", "b:kruemel"],
        tipp: [{ wenn: "gs1", t: "Sprich zuerst mit Gold Standard." }, { wenn: "b:staub", t: "Auf dem runden Tisch ist etwas im Zuckerstaub. Die Lupe glänzt golden, wenn du nah dran bist." }, { t: "Schau auf den Boden. Wer krümelt hier so?" }] },
      { titel: "Der erste Verdacht", ort: "promenade", ziel: "Dough Vinci malt auf der Promenade. Frag ihn aus und such Spuren. Dann verbinde zwei passende Karten an der Ermittlungswand.",
        start: [["noir", 0, "Gold Standard verdächtigt Dough Vinci. Ich gehe zur Promenade. Mit der Karte komme ich überall hin."]],
        fertig: ["rb1", "b:politur", "b:getragen"],
        tipp: [{ wenn: "rb1", t: "Frag Dough Vinci, was er im Café gesehen hat." }, { wenn: "b:politur", t: "Am Boden der Promenade glänzt etwas Goldenes." }, { t: "Öffne die Wand (🧶). Der Goldpolitur-Tupfer und der Abdruck im Zuckerstaub gehören zusammen." }] },
      { titel: "Biscoff erinnert sich … fast", ort: "werkstatt", ziel: "Biscoff Break hat die Kisten in die Werkstatt gebracht. Frag ihn nach seinem Morgen.",
        fertig: ["zeit1", "b:lieferschein", "b:kistenidee"],
        tipp: [{ wenn: "zeit1", t: "Frag Biscoff nach seinem Morgen und ordne seine Zettel." }, { wenn: "b:lieferschein", t: "Auf der Werkbank links liegt Papier." }, { t: "An der Wand: Biscoffs Morgen und Dough Vincis Erinnerung passen zusammen." }] },
      { titel: "Die richtige Kiste", ort: "werkstatt", ziel: "Sieben Kisten. In einer steckt die Wahrheit. Untersuche den Kistenstapel.", fertig: ["b:kiste"],
        tipp: "Der Kistenstapel steht rechts unten. Vergleiche jede Kiste mit der Beschreibung." },
      { titel: "Die Auflösung", ort: "werkstatt", ziel: "Gold Standard ist da. Erkläre, was mit dem Schneebesen passiert ist (⚖️ Auflösen).", anklage: true,
        start: [["erz", 0, "Gold Standard kommt in die Werkstatt geeilt."]],
        tipp: "Niemand wollte ihn stehlen. Zeig die Kiste und eine Karte, die erklärt, wie er hineinkam." }
    ],
    links: [
      { a: "politur", b: "staub", gibt: "getragen", text: [["noir", 2, "Der Schneebesen lag auf dem Tisch. Seine frische Politur tropft auf der Promenade. Schneebesen haben keine Beine."], ["noir", 0, "Jemand hat ihn mitgenommen. Absichtlich oder nicht."]] },
      { a: "zeitstrahl", b: "erinnerung", gibt: "kistenidee", text: [["noir", 3, "Biscoff stapelt Kisten neben dem Schneebesen. Die Kiste wackelt, etwas Goldenes fällt hinein …"], ["noir", 1, "Der Schneebesen ist in einer Lieferkiste!"]] },
      { a: "a_dv", b: "erinnerung", gibt: null, text: [["noir", 2, "Dough Vinci hat wirklich nur Kaffee getrunken. Das ist … ungewohnt."]] }
    ],
    falschLinks: [{ a: "a_gs", b: "a_dv", text: "Gold Standard sagt, Dough Vinci war da. Dough Vinci sagt, er war da. Das ist kein Widerspruch. Das ist einfach … wahr." }],
    rueckblicke: {
      rb1: { ort: "cafe", bilder: [
        { zeit: "8:30", x: 22, text: "Dough Vinci betritt das Café. Er will nur einen Kaffee." },
        { zeit: "8:31", x: 40, text: "Biscoff Break stapelt Kisten auf dem Tisch. Viel zu hoch. Die oberste wackelt …" },
        { zeit: "8:31", x: 46, aktion: { text: "Hilf Dough Vinci, die wackelnde Kiste aufzufangen: Leertaste (oder antippen), wenn der Kreis im grünen Feld ist!", symbol: "📦", leer: "Auffangen!" }, text: "Schnell!" },
        { zeit: "8:32", x: 46, text: "Gefangen! Aber aus der Kiste rutscht etwas Goldenes. Biscoff stopft es zurück, ohne hinzuschauen.", textDaneben: "Plumps! Die Kiste fällt. Biscoff packt alles schnell wieder ein, auch etwas Goldenes vom Tisch." },
        { zeit: "8:45", x: 60, text: "Dann trägt Biscoff alle Kisten fort. Dough Vinci trinkt seinen Kaffee. Kunst muss warten." }
      ], danach: [["noir", 2, "Dough Vinci hat also gesehen, wie etwas Goldenes in einer Kiste verschwand."], ["noir", 0, "Und er war es nicht. Das ist … ungewohnt."]], setzt: "rb1", gibt: "erinnerung" }
    },
    anklage: {
      frage: "Was ist mit dem Schneebesen passiert?",
      optionen: [
        { t: "Dough Vinci hat ihn gestohlen.", f: "Eine interessante Theorie. Jetzt fehlen nur noch die Beweise. Dough Vinci hat nur Kaffee getrunken." },
        { t: "Biscoff Break hat ihn gestohlen.", f: "Gestohlen? Biscoff kann sich ja nicht einmal merken, wo er seine Tasse hinstellt. Das war keine Absicht." },
        { t: "Niemand hat ihn gestohlen. Biscoff hat ihn aus Versehen in eine Lieferkiste gepackt." },
        { t: "Gold Standard hat ihn gar nicht auf den Tisch gelegt.", f: "Der Abdruck im Zuckerstaub sagt etwas anderes. Er lag dort." }
      ],
      richtig: 2, alle: ["kiste"], eins: ["zeitstrahl", "erinnerung", "kistenidee", "a_bb"]
    },
    ende: {
      zeilen: [
        ["erz", 0, "Choc Noir öffnet Kiste Nummer drei. Zwischen Girlanden und Papierherzen: der goldene Schneebesen."],
        ["gs", 1, "Mein Schneebesen! Er glänzt noch!"],
        ["gs", 2, "Ich war mir so sicher, dass jemand ihn gestohlen hat."],
        ["noir", 1, "Sicher sein ist gut. Nachschauen ist besser."],
        ["bb", 3, "Tut mir leid. Ich dachte wirklich, das ist Deko."],
        ["gs", 0, "Schon gut. Er sieht ja auch aus wie die beste Deko der Welt."],
        ["noir", 1, "Fall abgeschlossen. Bis Dough Vinci wieder eine Idee hat."]],
      werkzeug: "kamera", fazit: "Niemand hat den Schneebesen gestohlen. Manchmal ist die einfachste Erklärung die richtige."
    }
  },

  /* =================================================================
     AKTE 003 – Das geheimnisvolle Graffiti
     ================================================================= */
  {
    id: "003", titel: "Das geheimnisvolle Graffiti", untertitel: "Über Nacht ist ein Bild aufgetaucht. Sehr ordentlich.", zeit: "tag", start: "festplatz",
    werkzeuge: ["spurenscanner"],
    intro: [
      ["erz", 0, "Am Morgen steht die ganze Stadt vor der Festwand. Über Nacht ist dort ein Bild aufgetaucht."],
      ["noir", 0, "Farbe. Wand. Nacht. Ich kenne nur einen, der so etwas tut."],
      ["noir", 2, "Neu in meiner Ausrüstung: der Spurenscanner. Damit vergleiche ich Schuhabdrücke."]
    ],
    beweise: {
      farbprobe: { name: "Farbprobe", icon: "🧪", art: "objekt", text: "Goldfarbe mit Glitzer. Sie riecht nach Vanille." },
      schuhspur: { name: "Schuhabdruck", icon: "👣", art: "objekt", text: "Ein Abdruck vor der Wand. Runde Sohle, Querstreifen, zwei Punkte, runder Absatz." },
      lineal: { name: "Lineal mit Goldfarbe", icon: "📏", art: "objekt", text: "Ein Lineal mit frischer Goldfarbe. Wer malt Graffiti mit einem Lineal?" },
      ordentlich: { name: "Das Bild", icon: "🖼️", art: "objekt", text: "Alle Linien schnurgerade. Alle Kreise perfekt rund. Kein einziger Tropfen." },
      a_dv: { name: "Aussage Dough Vinci", icon: "💬", art: "aussage", text: "«Ich war gestern Abend im Theater. Bei der Probe von Charming Churro.»" },
      stil: { name: "Dough Vincis Urteil", icon: "🎨", art: "aussage", text: "«Kein Tropfen, kein Mut, nur Lineal. Das war jemand, der Ordnung liebt.»" },
      ausleihe: { name: "Leerer Platz im Regal", icon: "🏷️", art: "objekt", text: "Im Atelier fehlt ein Topf «Deko-Gold mit Glitzer, Vanilleduft». Etikett: «Ausgeliehen fürs Café».", },
      a_cc: { name: "Aussage Charming Churro", icon: "💬", art: "aussage", text: "«Ich schreibe immer auf, wer wo ist. Für mein Publikumsbuch!»" },
      gitter3: { name: "Wer war um 21 Uhr wo?", icon: "▦", art: "foto", text: "Dough Vinci: Theater. Biscoff Break: Bibliothek. Sweetheart: Café. Gold Standard: Festplatz." },
      unschuldig: { name: "Schluss: Dough Vinci war es nicht", icon: "🧠", art: "schluss", text: "Dough Vincis Alibi stimmt: Er sass um 21 Uhr im Theater." },
      a_gs: { name: "Aussage Gold Standard", icon: "💬", art: "aussage", text: "«Ich war den ganzen Abend im Café. Inventur.»" },
      widerspruch: { name: "Widerspruch", icon: "⚡", art: "schluss", text: "Gold Standard sagt, er war im Café. Aber Sweetheart war dort allein, und um 21 Uhr war Gold Standard auf dem Festplatz." },
      skizze: { name: "Zerrissene Skizze", icon: "📐", art: "foto", text: "Ein Entwurf des Bildes, mit Lineal gezeichnet. Darauf steht: «Entwurf Nr. 7 – perfekt?»" },
      schuhvergleich: { name: "Spurenvergleich", icon: "👞", art: "foto", text: "Der Abdruck vor der Wand passt genau zu Gold Standards Schuhen." }
    },
    deko: [{ ort: "festplatz", x: 36, y: 14.6, w: 28, html: FESTWAND }, { ort: "festplatz", x: 39.6, y: 20.4, w: 20.8, html: GRAFFITI }],
    personen: [
      { id: "dv_at", wer: "dv", ort: "atelier", x: 46, y: 97, h: 54, bild: "cn/dough-vinci-empoert",
        gespraech: [
          { ab: 2, zeilen: [["dv", 0, "Ich helfe dir immer noch. Nur damit klar ist: Ich würde so etwas nie malen."]] },
          { zeilen: [
              ["noir", 0, "Dough Vinci. Die Festwand. Gestern Nacht."],
              ["dv", 5, "Das da an der Festwand? Diese Farbkomposition? Bitte. Ich habe einen Ruf zu verlieren."],
              ["dv", 0, "Gold auf Beige. Linien wie mit dem Lineal. Kein einziger Tropfen. Das ist kein Graffiti, das ist eine Einkaufsliste."],
              ["noir", 2, "Wo warst du gestern Abend?"],
              ["dv", 1, "Im Theater. Bei der Probe von Charming Churro. Frag sie."]],
            gibt: "a_dv", setzt: "dv3",
            fragen: [
              { id: "stil", t: "Wer malt denn so?", zeilen: [["dv", 2, "Jemand, der Ordnung liebt. Der alles abhakt. Der sich ärgert, wenn ein Kreis nicht ganz rund ist."], ["dv", 0, "Ich helfe dir. Nur damit endlich jemand Echtes verdächtigt wird."]], gibt: "stil", setzt: "partner" }
            ] }
        ] },
      { id: "cc_th", wer: "cc", ort: "theater", x: 58, y: 70, h: 46, frame: 1, ab: 2,
        gespraech: [
          { zeilen: [
              ["cc", 1, "Choc Noir! Kommst du zu meiner nächsten Probe?"],
              ["noir", 0, "Ich ermittle. War Dough Vinci gestern Abend hier?"],
              ["cc", 0, "Ich schreibe immer auf, wer wo ist. Für mein Publikumsbuch! Aber die Seite ist ein bisschen durcheinander geraten."]],
            gibt: "a_cc", setzt: "cc3",
            fragen: [
              { id: "buch", t: "Darf ich dein Publikumsbuch sehen?", zeilen: [["cc", 1, "Natürlich! Aber du musst selbst herausfinden, wer wo war. Ich habe es etwas … künstlerisch aufgeschrieben."]],
                raetsel: { typ: "gitter", titel: "Wo waren alle um 21 Uhr?", kat: "Ort", zeilen: ["Dough Vinci", "Biscoff Break", "Sweetheart", "Gold Standard"], spalten: ["Theater", "Bibliothek", "Café", "Festplatz"],
                  hinweise: ["Dough Vinci war im Theater oder in der Bibliothek.", "Wer in der Bibliothek war, hat ein Buch über Kekse gelesen. Das war nicht Dough Vinci.", "Sweetheart war im Café.", "Biscoff Break war nicht auf dem Festplatz."],
                  loesung: [0, 1, 2, 3] },
                danach: [["noir", 3, "Gold Standard war um 21 Uhr auf dem Festplatz. Vor der Wand."]], gibt: "gitter3" }
            ] }
        ] },
      { id: "gs_cafe", wer: "gs", ort: "cafe", x: 36, y: 99, h: 40, frame: 3, ab: 3,
        gespraech: [
          { wenn: "b:widerspruch", zeilen: [["gs", 2, "Ich … ich sage nichts mehr ohne meine Liste."]] },
          { zeilen: [
              ["noir", 0, "Gold Standard. Wo warst du gestern Abend um 21 Uhr?"],
              ["gs", 2, "Ich? Im Café. Inventur. Den ganzen Abend. Ganz sicher."],
              ["noir", 2, "Den ganzen Abend."]],
            gibt: "a_gs", setzt: "gs3",
            fragen: [
              { id: "pruef", t: "Das prüfe ich nach.", zeilen: [["noir", 0, "Ich vergleiche alle Aussagen mit dem, was ich sicher weiss."]],
                raetsel: { typ: "widerspruch", titel: "Wer sagt nicht die Wahrheit?",
                  fakten: ["Um 21 Uhr war Gold Standard laut Publikumsbuch auf dem Festplatz.", "Um 21 Uhr sass Sweetheart im Café.", "Das Café war offen, aber niemand stand hinter der Theke."],
                  aussagen: [{ wer: "Sweetheart", text: "Ich habe im Café Tee getrunken. Ganz allein." }, { wer: "Gold Standard", text: "Ich war den ganzen Abend im Café." }, { wer: "Biscoff Break", text: "Ich habe in der Bibliothek ein Buch über Kekse gelesen." }],
                  richtig: 1 },
                danach: [["gs", 2, "Ich … ich war vielleicht kurz draussen. Ganz kurz. Zum Lüften."]], gibt: "widerspruch" }
            ] }
        ] },
      { id: "gs_end", wer: "gs", ort: "festplatz", x: 70, y: 97, h: 46, frame: 3, ab: 5, gespraech: [{ zeilen: [["gs", 2, "Warum sind alle hier? Ist etwas passiert?"]] }] },
      { id: "dv_end", wer: "dv", ort: "festplatz", x: 28, y: 97, h: 50, frame: 0, ab: 5, gespraech: [{ zeilen: [["dv", 1, "Ich bin gespannt. Wirklich."]] }] }
    ],
    spots: [
      { id: "bild", ort: "festplatz", x: 50, y: 31, r: 8, gibt: "ordentlich", setzt: "verdacht", text: [["noir", 2, "Alle Linien schnurgerade. Alle Kreise perfekt rund. Kein einziger Tropfen."], ["noir", 0, "Graffiti. Nachts. Das war Dough Vinci. Fall gelöst."], ["noir", 2, "… Fast. Erst einmal sammle ich Beweise."]] },
      { id: "farbprobe", ort: "festplatz", x: 59, y: 39.4, r: 4.5, icon: "✨", gr: 1.8, gibt: "farbprobe", text: [["noir", 2, "Eine Farbprobe von der Wand: Gold, mit Glitzer. Sie riecht nach … Vanille?"]] },
      { id: "schuhspur", ort: "festplatz", x: 48, y: 63, r: 6, icon: "👣", gr: 2.2, gibt: "schuhspur", text: [["noir", 0, "Schuhabdrücke vor der Wand. Runde Sohle, Querstreifen. Der Spurenscanner speichert das Muster."]] },
      { id: "lineal", ort: "festplatz", x: 21, y: 76, r: 5, icon: "📏", gr: 2, dreh: 30, gibt: "lineal", text: [["noir", 3, "Ein Lineal. Mit Goldfarbe. Wer malt Graffiti mit einem Lineal?"]] },
      { id: "uv_wand", ort: "festplatz", x: 41.6, y: 41.4, r: 4.5, uv: "Entwurf 7 ✓", gr: 1.4, braucht: "uv", geheim: true, text: [["noir", 1, "Mit UV-Licht: Ganz unten an der Wand ein kleines Häkchen. «Entwurf 7 ✓». Wer hakt ein Graffiti ab?"]] },
      { id: "regal", ort: "atelier", ab: 1, x: 27, y: 27, r: 8, gibt: "ausleihe",
        text: [["noir", 0, "Dough Vincis Farbregal. Welche Farbe passt zur Probe von der Wand?"]],
        raetsel: { typ: "widerspruch", titel: "Welche Farbe war es?", frage: "Die Probe von der Wand: Gold, mit Glitzer, Vanilleduft. Welcher Platz im Regal passt?",
          fakten: ["Die Farbprobe ist goldfarben.", "Sie glitzert.", "Sie riecht nach Vanille."],
          aussagen: [{ text: "Topf «Sonnengold»: ohne Glitzer, riecht nach Farbe." }, { text: "Topf «Blitzgold»: mit Glitzer, riecht nach Zitrone." }, { text: "Leerer Platz. Etikett: «Deko-Gold mit Glitzer, Vanilleduft – ausgeliehen fürs Café»." }, { text: "Topf «Kanariengelb»: mit Glitzer, riecht nach Vanille." }],
          richtig: 2, falschText: "Vergleiche alle drei Dinge: Farbe, Glitzer und Duft." },
        nachher: [["noir", 2, "Ausgeliehen fürs Café. Interessant."]] },
      { id: "papierkorb", ort: "cafe", ab: 3, x: 63, y: 40, r: 7, icon: "🗑️", gr: 2, gibt: "skizze",
        text: [["noir", 0, "Im Blumenkasten steckt zerrissenes Papier. Das setze ich zusammen."]],
        raetsel: { typ: "zettel", titel: "Die zerrissene Skizze", spalten: 3, reihen: 2, seed: 33, zeichnung: function (x, W, H) {
          x.fillStyle = "#FBF3DE"; x.fillRect(0, 0, W, H);
          x.strokeStyle = "rgba(61,111,209,0.18)"; for (var i = 10; i < W; i += 16) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, H); x.stroke(); }
          x.strokeStyle = "#3D6FD1"; x.lineWidth = 3; x.beginPath(); x.arc(80, 110, 46, 0, Math.PI * 2); x.stroke();
          x.strokeStyle = "#C9971C"; x.lineWidth = 5; for (var k = 0; k < 4; k++) { x.beginPath(); x.moveTo(150, 70 + k * 24); x.lineTo(300, 70 + k * 24); x.stroke(); }
          x.fillStyle = "#2A1A14"; x.font = "bold 18px Georgia, serif"; x.fillText("Entwurf Nr. 7 – perfekt?", 70, 34);
          x.font = "14px Georgia, serif"; x.fillText("Kreis: 46 mm genau!", 30, 190); x.fillText("✓ Lineal  ✓ Gold", 200, 190);
        } },
        nachher: [["noir", 2, "Eine Skizze des Bildes. Mit Lineal. «Entwurf Nr. 7 – perfekt?»"], ["noir", 0, "Sieben Entwürfe. Für ein Graffiti. Das ist kein Künstler. Das ist ein Perfektionist."]] },
      { id: "schuhe", ort: "cafe", ab: 4, x: 22, y: 82, r: 7, icon: "👟", gr: 2.4, gibt: "schuhvergleich",
        text: [["noir", 0, "Alle haben ihre Schuhe vor der Tür gelassen. Zeit für den Spurenscanner."]],
        raetsel: { typ: "spur", art: "schuh", titel: "Spurenvergleich", aufgabe: "Welcher Schuh hat den Abdruck vor der Wand gemacht?", probeText: "Der Abdruck vor der Wand:",
          ziel: [0, 0, 2, 0], kandidaten: [[1, 0, 2, 0], [0, 2, 2, 0], [0, 0, 1, 1], [0, 0, 2, 0]], richtig: 3, namen: ["Dough Vinci", "Biscoff Break", "Sweetheart", "Gold Standard"] },
        nachher: [["noir", 3, "Der Abdruck passt genau. Zu Gold Standards Schuhen."]] }
    ],
    schritte: [
      { titel: "Das Bild an der Wand", ort: "festplatz", ziel: "Untersuche das Bild an der Festwand und den Boden davor.", fertig: ["verdacht", "b:farbprobe", "b:schuhspur", "b:lineal"],
        tipp: [{ wenn: "verdacht", t: "Schau dir zuerst das Bild in der Mitte der Wand an." }, { wenn: "b:farbprobe", t: "Rechts unten am Bild glitzert etwas." }, { wenn: "b:schuhspur", t: "Vor der Wand sind Abdrücke auf dem Boden." }, { t: "Neben dem Blumenkasten links liegt noch etwas Gerades." }] },
      { titel: "Dough Vinci ist beleidigt", ort: "atelier", ziel: "Stell Dough Vinci im Atelier zur Rede. Prüf auch sein Farbregal.",
        start: [["noir", 0, "Ich besuche den Hauptverdächtigen. Im Atelier."]], fertig: ["dv3", "partner", "b:ausleihe"],
        tipp: [{ wenn: "dv3", t: "Sprich mit Dough Vinci." }, { wenn: "partner", t: "Frag Dough Vinci, wer denn so malt." }, { t: "Das Farbregal steht links oben." }] },
      { titel: "Wo waren alle?", ort: "theater", ziel: "Prüf Dough Vincis Alibi bei Charming Churro im Theater. Dann zur Ermittlungswand.",
        fertig: ["b:gitter3", "b:unschuldig"],
        tipp: [{ wenn: "b:gitter3", t: "Frag Charming Churro nach ihrem Publikumsbuch." }, { t: "An der Wand: Dough Vincis Aussage und «Wer war um 21 Uhr wo?» passen zusammen." }] },
      { titel: "Ein Widerspruch", ort: "cafe", ziel: "Gold Standard war um 21 Uhr auf dem Festplatz. Frag ihn im Café, warum. Schau dich auch dort um.",
        start: [["noir", 2, "Gold Standard. Auf dem Festplatz. Um 21 Uhr. Das will ich genauer wissen."]], fertig: ["b:widerspruch", "b:skizze"],
        tipp: [{ wenn: "b:widerspruch", t: "Sprich mit Gold Standard und prüf seine Aussage." }, { t: "Im Blumenkasten am Fenster steckt Papier." }] },
      { titel: "Die letzte Spur", ort: "cafe", ziel: "Vergleiche den Schuhabdruck von der Wand mit den Schuhen vor der Café-Tür.", fertig: ["b:schuhvergleich"],
        tipp: "Die Schuhe stehen links unten neben der Bank." },
      { titel: "Die Auflösung", ort: "festplatz", ziel: "Alle sind an der Festwand. Erkläre, wer das Bild gemalt hat (⚖️ Auflösen).", anklage: true,
        start: [["noir", 0, "Ich rufe alle zur Festwand."]],
        tipp: "Der Schuhabdruck verrät es. Dazu noch ein Beweis, der zeigt, wie ordentlich gemalt wurde." }
    ],
    links: [
      { a: "a_dv", b: "gitter3", gibt: "unschuldig", erfolg: "unvoreingenommen", text: [["noir", 2, "Dough Vinci sass um 21 Uhr im Theater. Sein Alibi stimmt."], ["noir", 0, "Ich hatte ihn verdächtigt. Ein Detektiv muss zugeben, wenn neue Beweise etwas anderes sagen."]] },
      { a: "farbprobe", b: "ausleihe", gibt: null, text: [["noir", 2, "Die Farbe von der Wand ist die ausgeliehene Deko-Farbe. Ausgeliehen fürs Café."]] },
      { a: "lineal", b: "ordentlich", gibt: null, text: [["noir", 0, "Ein Lineal und schnurgerade Linien. Wer immer das war: Er liebt Ordnung mehr als Graffiti."]] }
    ],
    falschLinks: [{ a: "ordentlich", b: "a_dv", text: "Dass Dough Vinci beleidigt ist, beweist nichts. Er ist oft beleidigt." }],
    anklage: {
      frage: "Wer hat das Bild an die Festwand gemalt?",
      optionen: [
        { t: "Dough Vinci", f: "Eine interessante Theorie. Aber Dough Vinci sass im Theater. Und er hätte mindestens einen Tropfen gemalt." },
        { t: "Biscoff Break", f: "Biscoff las in der Bibliothek ein Buch über Kekse. Und seine Schuhe passen nicht." },
        { t: "Sweetheart", f: "Sweetheart trank im Café Tee. Allein. Sein Schuh passt nicht." },
        { t: "Gold Standard" },
        { t: "Niemand. Das Bild war schon immer da.", f: "Gestern war die Wand noch leer. Das weiss die ganze Stadt." }
      ],
      richtig: 3, alle: ["schuhvergleich"], eins: ["skizze", "widerspruch", "ausleihe", "lineal"]
    },
    ende: {
      zeilen: [
        ["gs", 2, "… Ja. Ich war es."],
        ["gs", 3, "Ich wollte zeigen, dass ich auch Kunst kann. Perfekte Kunst. Sieben Entwürfe habe ich gemacht."],
        ["gs", 2, "Aber es ist nicht perfekt. Der Kreis oben links ist zwei Millimeter zu klein."],
        ["dv", 2, "Für einen Anfänger … gar nicht so schlecht."],
        ["dv", 4, "Die Linien sind langweilig. Aber die Farbe ist mutig. Nächstes Mal malen wir zusammen. Ohne Lineal."],
        ["gs", 1, "Ohne Lineal? … Na gut. Ich versuche es."],
        ["noir", 2, "Ich habe zuerst Dough Vinci verdächtigt. Die Beweise haben etwas anderes gesagt."],
        ["noir", 1, "Fall abgeschlossen. Bis Dough Vinci wieder eine Idee hat."],
        ["dv", 5, "Diesmal war es nicht einmal meine Idee!"]],
      werkzeug: "uv", fazit: "Der erste Verdacht war falsch. Gut, dass Beweise mehr zählen als Vermutungen."
    }
  },

  /* =================================================================
     AKTE 004 – Chaos im Café
     ================================================================= */
  {
    id: "004", titel: "Chaos im Café", untertitel: "Alles steht am falschen Platz.", zeit: "tag", start: "cafe",
    intro: [
      ["erz", 0, "Halb acht. Gold Standard schliesst sein Café auf. Und erstarrt."],
      ["gs", 2, "Choc Noir! Mein Café! Alles steht am falschen Platz! Und mein Rezept ist weg!"],
      ["noir", 0, "Ich komme. Und ich bringe meine Kamera mit."]
    ],
    beweise: {
      a_gs: { name: "Aussage Gold Standard", icon: "💬", art: "aussage", text: "«Gestern um 20 Uhr war alles perfekt. Ich habe es fotografiert. Um 7 Uhr habe ich aufgeschlossen.»" },
      foto: { name: "Fotovergleich", icon: "📷", art: "foto", text: "Das Rezept fehlt. Ein Ballettschuh liegt da, wo Blumen waren. Und überall Zimtzucker-Glitzer." },
      absaetze: { name: "Kleine runde Abdrücke", icon: "👠", art: "objekt", text: "Abdrücke von hohen Absätzen. Ins Café hinein, im Kreis herum, wieder hinaus." },
      becher: { name: "Biscoff-Becher", icon: "☕", art: "objekt", text: "Ein Becher mit der Aufschrift «Biscoff Break». Noch lauwarm." },
      schluessel: { name: "Schlüssel unter dem Blumentopf", icon: "🔑", art: "objekt", text: "Der Ersatzschlüssel liegt unter dem Blumentopf. Davon wissen nur Freunde." },
      bb_widerspruch: { name: "Biscoffs Widerspruch", icon: "⚡", art: "schluss", text: "Biscoff sagt, er war nicht hier. Aber sein Becher ist noch warm." },
      a_bb: { name: "Aussage Biscoff Break", icon: "💬", art: "aussage", text: "«Als ich kam, standen alle Tische an der Wand. Wie eine Tanzfläche! Ich habe alles weggeräumt … irgendwohin.»" },
      bons: { name: "Die Bestellzettel", icon: "▦", art: "foto", text: "6:30 Uhr Zimttee: Charming Churro. Dough Vinci: schwarzer Kaffee. Biscoff: Milchkaffee. Sweetheart: Kakao." },
      frueh: { name: "Schluss: Jemand tanzte im Café", icon: "🧠", art: "schluss", text: "Um halb sieben war jemand mit hohen Absätzen im Café und hat getanzt: Charming Churro." },
      a_cc: { name: "Aussage Charming Churro", icon: "💬", art: "aussage", text: "«Ich habe im Café geprobt. Im Theater war der Boden frisch gewachst. Gold Standard hat mir den Schlüssel einmal gezeigt.»" },
      rezept: { name: "Das Rezept", icon: "📜", art: "objekt", text: "Das Zimtschnecken-Rezept. Es klebte zwischen Charming Churros Notenblättern." }
    },
    personen: [
      { id: "gs_cafe", wer: "gs", ort: "cafe", x: 41, y: 99, h: 40, frame: 3,
        gespraech: [
          { ab: 1, zeilen: [["gs", 3, "Hast du schon jemanden? Ich will wissen, wer mein Café durcheinandergebracht hat."]] },
          { zeilen: [
              ["gs", 2, "Die Zuckerdosen im Besteckschrank! Die Gabeln im Kühlschrank! Und mein Rezept für Zimtschnecken ist weg!"],
              ["gs", 0, "Gestern um acht Uhr abends war alles perfekt. Ich habe es fotografiert. Hier."],
              ["noir", 2, "Ein Vorher-Foto. Sehr gut. Damit vergleiche ich."]],
            gibt: "a_gs", setzt: "gs4",
            fragen: [{ id: "auf", t: "Wann hast du heute aufgeschlossen?", zeilen: [["gs", 0, "Um sieben Uhr. Pünktlich. Wie immer."], ["gs", 3, "Und vorher war abgeschlossen. Den Ersatzschlüssel kennen nur Freunde."]] }] }
        ] },
      { id: "bb_cafe", wer: "bb", ort: "cafe", x: 22, y: 99, h: 40, frame: 1, ab: 1, bis: 1,
        gespraech: [
          { ab: 1, wenn: "b:bb_widerspruch", zeilen: [["bb", 3, "Na gut. Ich war hier. Ich wollte nur aufräumen!"], ["noir", 0, "Aufräumen."], ["bb", 0, "Als ich kam, standen alle Tische an der Wand. Wie für eine Tanzfläche! Ich habe alles weggeräumt … irgendwohin."]], gibt: "a_bb", setzt: "bb4" },
          { ab: 1, zeilen: [
              ["bb", 1, "Choc Noir! Ich helfe dir suchen! Ich bin super im Suchen!"],
              ["noir", 0, "Bitte nichts anfassen."],
              ["erz", 0, "Biscoff greift nach der Zuckerdose. Zucker rieselt auf den Boden."],
              ["noir", 2, "… Zu spät."]],
            fragen: [
              { id: "hier", t: "Warst du heute Morgen schon hier?", zeilen: [["bb", 0, "Ich? Hier? Heute Morgen? Nein, nein. Ich war die ganze Zeit … woanders."], ["noir", 2, "Woanders. Das prüfe ich."]],
                raetsel: { typ: "widerspruch", titel: "Was stimmt nicht?",
                  fakten: ["Biscoffs Becher steht lauwarm auf dem Tisch.", "Um 6 Uhr war das Café noch abgeschlossen.", "Den Ersatzschlüssel unter dem Blumentopf kennen nur Freunde."],
                  aussagen: [{ wer: "Gold Standard", text: "Ich habe um 7 Uhr aufgeschlossen." }, { wer: "Biscoff Break", text: "Ich war heute Morgen nicht im Café." }, { wer: "Gold Standard", text: "Gestern Abend war alles perfekt." }],
                  richtig: 1 },
                gibt: "bb_widerspruch" }
            ] },
          { zeilen: [["bb", 1, "Hallo Choc Noir! Schöner Morgen, oder? Ganz normaler Morgen."], ["noir", 2, "Verdächtig normal."]] }
        ] },
      { id: "cc_th", wer: "cc", ort: "theater", x: 56, y: 70, h: 46, frame: 0, ab: 2,
        gespraech: [
          { zeilen: [
              ["cc", 2, "Choc Noir! Was für ein Auftritt! Kommst du zur Probe?"],
              ["noir", 0, "Ich komme wegen des Cafés. Jemand hat dort heute Morgen getanzt."],
              ["cc", 3, "Oh. Ja. Das war ich. Ich habe dort geprobt. Hier im Theater war der Boden frisch gewachst!"],
              ["cc", 0, "Gold Standard hat mir den Ersatzschlüssel einmal gezeigt. Und nachher habe ich alles aufgeräumt … glaube ich."]],
            gibt: "a_cc", setzt: "cc4",
            fragen: [{ id: "rez", t: "Hast du ein Rezept mitgenommen?", zeilen: [["cc", 2, "Ein Rezept? Nein! Ich habe nur meine Notenblätter mitgenommen."], ["noir", 2, "Nur die Notenblätter. Hm."]] }] }
        ] },
      { id: "cc_end", wer: "cc", ort: "cafe", x: 12, y: 99, h: 40, frame: 0, ab: 3, gespraech: [{ zeilen: [["cc", 3, "Ich hoffe, Gold Standard ist nicht zu böse."]] }] },
      { id: "bb_end", wer: "bb", ort: "cafe", x: 26, y: 99, h: 40, frame: 0, ab: 3, gespraech: [{ zeilen: [["bb", 3, "Ich habe nur geholfen. Glaube ich."]] }] }
    ],
    spots: [
      { id: "foto", ort: "cafe", x: 58, y: 48, r: 7, icon: "📷", gr: 1.8, gibt: "foto", wenn: "gs4",
        text: [["noir", 0, "Jetzt vergleiche ich Gold Standards Foto mit dem Café, wie es jetzt aussieht."]],
        raetsel: { typ: "fehler", bild: "ort-terrasse", titelVor: "Gestern, 20 Uhr (Foto)", titelNach: "Heute, 7:30 Uhr",
          objekte: [{ e: "📜", x: 60, y: 50 }, { e: "💐", x: 66, y: 42 }, { e: "🫙", x: 82, y: 30 }, { e: "☕", x: 50, y: 52 }, { e: "🍴", x: 40, y: 66 }, { e: "🧁", x: 20, y: 44 }, { e: "🍬", x: 88, y: 64 }, { e: "🕯️", x: 74, y: 52 }],
          unterschiede: [{ i: 0, art: "weg" }, { i: 1, art: "anders", e2: "🩰" }, { i: 2, art: "verschoben", dx: -8, dy: 6 }, { i: 6, art: "anders", e2: "✨" }, { i: 4, art: "verschoben", dx: 7, dy: -7 }] },
        nachher: [["noir", 2, "Das Rezept fehlt. Statt Blumen liegt da ein Ballettschuh. Und Glitzer. Zimtzucker-Glitzer."]] },
      { id: "absaetze", ort: "cafe", x: 55, y: 93, r: 6, icon: "👠", gr: 1.8, gibt: "absaetze", text: [["noir", 2, "Kleine runde Abdrücke. Wie von hohen Absätzen. Hinein, im Kreis herum und wieder hinaus."], ["noir", 0, "Hat hier jemand … getanzt?"]] },
      { id: "becher", ort: "cafe", x: 44, y: 52, r: 5, icon: "☕", gr: 1.8, gibt: "becher", text: [["noir", 0, "Ein Becher. Aufschrift: «Biscoff Break». Noch lauwarm."]] },
      { id: "schluessel", ort: "cafe", x: 6, y: 66, r: 6, icon: "🔑", gr: 1.4, extra: true, gibt: "schluessel", text: [["noir", 1, "Unter dem Blumentopf: der Ersatzschlüssel. Das ist kein gutes Versteck. Aber ein freundliches."]] },
      { id: "bons", ort: "cafe", ab: 1, x: 82, y: 24, r: 6, icon: "🧾", gr: 1.8, gibt: "bons",
        text: [["noir", 0, "Ein Stapel Bestellzettel. Ohne Namen, nur mit Uhrzeit. Die Gäste trinken immer dasselbe. Wer hat was bestellt?"]],
        raetsel: { typ: "gitter", titel: "Wer hat was bestellt?", kat: "Getränk", zeilen: ["Dough Vinci", "Sweetheart", "Biscoff Break", "Charming Churro"], spalten: ["Schwarzer Kaffee", "Kakao", "Milchkaffee", "Zimttee"],
          hinweise: ["Biscoff Break trinkt nie etwas ohne Milch.", "Dough Vinci trinkt Kaffee so schwarz wie seine Laune am Morgen.", "Sweetheart hat nicht den Milchkaffee bestellt.", "Wer eine Schleife trägt, hat etwas mit Zimt bestellt."],
          loesung: [0, 1, 2, 3] },
        nachher: [["noir", 3, "Der Zimttee ist von 6:30 Uhr. Eine halbe Stunde, bevor Gold Standard aufgeschlossen hat."], ["noir", 2, "Charming Churro war also schon hier, als das Café noch zu war."]] },
      { id: "noten", ort: "theater", ab: 2, wenn: "cc4", x: 92, y: 63, r: 6, icon: "🎼", gr: 2, gibt: "rezept",
        text: [["noir", 2, "Charming Churros Notenblätter. Zwei Seiten kleben zusammen. Es riecht nach Zimt …"], ["noir", 1, "Das Zimtschnecken-Rezept! Es klebte zwischen den Noten."]] },
      { id: "uv_spiegel", ort: "theater", ab: 2, x: 10, y: 34, r: 6, uv: "♥ 5-6-7-8 ♥", gr: 1.4, braucht: "uv", geheim: true, text: [["noir", 1, "Unter UV-Licht leuchtet auf dem Spiegel: «5, 6, 7, 8». Charming Churros Geheimnotiz für ihren Einsatz."]] }
    ],
    schritte: [
      { titel: "Alles verdreht", ort: "cafe", ziel: "Sprich mit Gold Standard, vergleiche sein Foto mit dem Café und such Spuren.", fertig: ["gs4", "b:foto", "b:absaetze", "b:becher"],
        tipp: [{ wenn: "gs4", t: "Sprich zuerst mit Gold Standard." }, { wenn: "b:foto", t: "Auf dem Tisch in der Mitte liegt jetzt die Kamera mit dem Foto." }, { wenn: "b:absaetze", t: "Schau auf den Boden vor dem Tisch." }, { t: "Auf dem Tisch steht noch ein Becher." }] },
      { titel: "Biscoff hilft", ort: "cafe", ziel: "Biscoff ist plötzlich da und will helfen. Prüf, was er sagt. Und finde heraus, wer was bestellt hat.",
        start: [["erz", 0, "Die Tür fliegt auf. Biscoff Break stolpert herein."]], fertig: ["bb4", "b:bons"],
        tipp: [{ wenn: "b:bb_widerspruch", t: "Frag Biscoff, ob er heute Morgen schon hier war." }, { wenn: "bb4", t: "Sprich nochmal mit Biscoff." }, { t: "Am Fenster oben rechts liegen Bestellzettel." }] },
      { titel: "Hinter dem Vorhang", ort: "theater", ziel: "Verbinde an der Wand die Absatz-Abdrücke mit den Bestellzetteln. Dann ab ins Theater.",
        fertig: ["b:frueh", "cc4", "b:rezept"],
        tipp: [{ wenn: "b:frueh", t: "An der Wand: Die Abdrücke von hohen Absätzen und die Bestellzettel passen zusammen." }, { wenn: "cc4", t: "Sprich mit Charming Churro im Theater." }, { t: "Rechts auf den Kisten liegen Notenblätter." }] },
      { titel: "Die Auflösung", ort: "cafe", ziel: "Alle sind im Café. Erkläre, was passiert ist (⚖️ Auflösen).", anklage: true,
        start: [["noir", 0, "Zurück ins Café. Alle sollen hören, was passiert ist."]],
        tipp: "Es waren zwei. Eine hat getanzt, einer hat «aufgeräumt». Zeig Biscoffs Widerspruch und einen Beweis für das Tanzen." }
    ],
    links: [
      { a: "absaetze", b: "bons", gibt: "frueh", text: [["noir", 2, "Abdrücke von hohen Absätzen, im Kreis. Und ein Zimttee um halb sieben."], ["noir", 1, "Jemand mit Schleife und hohen Schuhen hat hier getanzt. Charming Churro."]] },
      { a: "becher", b: "a_gs", gibt: null, text: [["noir", 0, "Der Becher ist warm, und Gold Standard hat erst um sieben aufgeschlossen. Biscoff war also kurz vor sieben hier."]] }
    ],
    anklage: {
      frage: "Was ist im Café passiert?",
      optionen: [
        { t: "Biscoff hat alles absichtlich verstellt.", f: "Absichtlich? Biscoff? Er wollte helfen. Das ist bei ihm meistens das Problem." },
        { t: "Charming Churro hat im Café geprobt. Danach hat Biscoff «aufgeräumt», und alles landete am falschen Platz." },
        { t: "Dough Vinci hat das Café umdekoriert.", f: "Dough Vinci hat nur einen schwarzen Kaffee getrunken. Er hatte diesmal gar keine Idee." },
        { t: "Gold Standard hat selbst alles vergessen.", f: "Gold Standard vergisst nichts. Er hat sogar ein Foto." }
      ],
      richtig: 1, alle: ["bb_widerspruch"], eins: ["frueh", "absaetze", "bons", "rezept", "a_cc", "foto"]
    },
    ende: {
      zeilen: [
        ["gs", 3, "Ihr habt in meinem Café getanzt. Und dann alles … umsortiert."],
        ["cc", 3, "Es tut mir leid. Ich hätte fragen sollen."],
        ["bb", 3, "Und ich hätte fragen sollen, wo die Sachen hingehören."],
        ["gs", 0, "… Wisst ihr was? Morgen um halb sieben räumen wir zusammen auf."],
        ["gs", 1, "Und danach darf Charming Churro hier tanzen. Mit Erlaubnis. Und ich backe Zimtschnecken."],
        ["noir", 1, "Fall abgeschlossen. Bis Dough Vinci wieder eine Idee hat."],
        ["bb", 1, "Der hatte diesmal gar keine!"],
        ["noir", 2, "Eben. Verdächtig."]],
      werkzeug: "codeknacker", fazit: "Niemand wollte etwas Böses. Aber fragen hätte viel Chaos gespart."
    }
  },

  /* =================================================================
     AKTE 005 – Der anonyme Brief
     ================================================================= */
  {
    id: "005", titel: "Der anonyme Brief", untertitel: "Verdacht ist kein Beweis.", zeit: "abend", start: "theater",
    werkzeuge: ["uv", "codeknacker"],
    intro: [
      ["erz", 0, "Abend im Theater. Charming Churro hält einen Brief in der Hand. Er ist in Geheimschrift geschrieben."],
      ["cc", 2, "Choc Noir! Jemand hat mir einen Brief geschrieben. Ohne Namen!"],
      ["noir", 1, "Gut, dass ich jetzt einen Codeknacker habe."]
    ],
    beweise: {
      brief: { name: "Der Brief", icon: "✉️", art: "objekt", text: "Geheimschrift, ohne Absender. Auf dem i sitzt ein kleines Herz." },
      botschaft: { name: "Die Botschaft", icon: "🗝️", art: "foto", text: "«Deine Show lässt die ganze Stadt LEUCHTEN. Danke.»" },
      umschlag: { name: "Der Umschlag", icon: "💌", art: "objekt", text: "Ein paar Salzkörner kleben daran. Und er riecht nach Karamell." },
      uvherz: { name: "Leuchtendes Herz", icon: "💗", art: "objekt", text: "Auf der Pinnwand im Theater leuchtet unter UV-Licht ein gemaltes Herz. Mit Geheimtinte." },
      ausleihe: { name: "Ausleihkarte", icon: "📇", art: "foto", text: "Das Buch «Geheimschriften für Anfänger» hat jemand ausgeliehen, dessen Name mit S beginnt." },
      a_bb: { name: "Aussage Biscoff Break", icon: "💬", art: "aussage", text: "«Sweetheart hatte das Geheimschriften-Buch. Er war ganz rot im Gesicht.»" },
      nervoes: { name: "Sweetheart ist nervös", icon: "😳", art: "aussage", text: "Sweetheart wird sehr nervös, wenn man ihn nach dem Brief fragt." },
      kein_beweis: { name: "Schluss: Nervös ist kein Beweis", icon: "🧠", art: "schluss", text: "Nervös sein beweist nichts. Vielleicht ist er einfach schüchtern. Ich brauche echte Beweise." },
      handschrift: { name: "Handschriftvergleich", icon: "✍️", art: "foto", text: "Die Schrift im Brief passt genau zu Sweethearts Schrift: Herz auf dem i, schräg, rot, mit Schnörkel." },
      gestaendnis: { name: "Sweetheart erzählt", icon: "💬", art: "aussage", text: "«Ja, der Brief ist von mir. Ich wollte ihr nur etwas Nettes sagen. Ohne dass es peinlich ist.»" }
    },
    personen: [
      { id: "cc_th", wer: "cc", ort: "theater", x: 58, y: 70, h: 46, frame: 2, bis: 2,
        gespraech: [
          { ab: 1, zeilen: [["cc", 0, "Hast du schon eine Spur? Ich bin so neugierig!"]] },
          { zeilen: [
              ["cc", 2, "Hier ist er. Lauter Zeichen! Ich kann sie nicht lesen."],
              ["noir", 2, "Ein Herz auf dem i. Kein Name. Ich knacke den Code."]],
            gibt: "brief", setzt: "cc5",
            fragen: [
              { id: "code", t: "Zeig mir den Brief genauer.", zeilen: [["noir", 0, "Mein Codeknacker kennt fast alle Zeichen. Zwei fehlen noch. Die errate ich aus dem Satz."]],
                raetsel: { typ: "code", art: "symbol", wort: "LEUCHTEN", ohne: "CH", titel: "Der Brief in Geheimschrift",
                  schluessel: { A: "★", B: "♥", C: "♦", D: "♣", E: "♠", F: "●", G: "▲", H: "■", I: "◆", J: "☀", K: "☂", L: "☾", M: "✿", N: "✚", O: "✦", P: "⬟", Q: "♪", R: "⚑", S: "✈", T: "☘", U: "⌘", V: "✪", W: "⬢", X: "❖", Y: "✧", Z: "☁" },
                  extra: "Der Satz im Brief: «Deine Show lässt die ganze Stadt _ _ _ _ _ _ _ _. Danke.»" },
                danach: [["cc", 1, "«Deine Show lässt die ganze Stadt leuchten.» Wie lieb! Aber … von wem?"], ["noir", 0, "Das finde ich heraus."]], gibt: "botschaft" }
            ] }
        ] },
      { id: "bb_bib", wer: "bb", ort: "bibliothek", x: 30, y: 98, h: 48, frame: 2, ab: 1,
        gespraech: [
          { zeilen: [["bb", 1, "Choc Noir! Pssst! Wir sind in der Bibliothek."], ["noir", 0, "Ich flüstere bereits."]],
            fragen: [{ id: "buch", t: "Hast du jemanden mit einem Buch über Geheimschriften gesehen?", zeilen: [["bb", 2, "Ja! Sweetheart. Er hatte so ein Buch unter dem Arm. Er war ganz rot im Gesicht."], ["bb", 0, "Oder war das nur das Licht? Das Licht hier ist sehr rot."]], gibt: "a_bb", setzt: "bb5" }] }
        ] },
      { id: "sh_at", wer: "sh", ort: "atelier", x: 70, y: 96, h: 42, frame: 2, ab: 2, bis: 2,
        gespraech: [
          { zeilen: [
              ["noir", 0, "Sweetheart. Ich ermittle wegen eines Briefes an Charming Churro."],
              ["sh", 2, "Ein Brief? Ich? Ich … ich muss jetzt Blumen giessen. Ganz dringend. Alle Blumen."],
              ["erz", 0, "Sweetheart wird knallrot und schaut auf seine Füsse."]],
            gibt: "nervoes", setzt: "sh_nervoes" }
        ] },
      { id: "dv_at", wer: "dv", ort: "atelier", x: 32, y: 97, h: 52, bild: "cn/dough-vinci-lacht", ab: 2, bis: 2,
        gespraech: [
          { zeilen: [["dv", 0, "Ein Liebesbrief? Wie romantisch. Und wie langweilig. Ich schreibe nur mit der Spraydose."]],
            fragen: [{ id: "schrift", t: "Kennst du die Handschriften der anderen?", zeilen: [["dv", 1, "Natürlich. Handschriften sind wie Pinselstriche. Ich habe von allen eine Unterschrift für meine Galerie gesammelt. Vergleich selbst."]],
              raetsel: { typ: "original", art: "brief", titel: "Handschriften vergleichen", aufgabe: "Welche Handschrift passt zum Brief?",
                beschreibung: ["Auf dem i sitzt ein Herz.", "Die Schrift steht schräg.", "Die Tinte ist rot.", "Die Buchstaben sind mit Schnörkel."],
                ziel: [0, 0, 0, 0], kandidaten: [[1, 0, 0, 0], [0, 1, 0, 0], [0, 0, 1, 0], [0, 0, 0, 0]], richtig: 3, namen: ["Dough Vinci", "Gold Standard", "Biscoff Break", "Sweetheart"] },
              danach: [["noir", 2, "Die Schrift im Brief ist Sweethearts Schrift."]], gibt: "handschrift" }] }
        ] },
      { id: "sh_zi", wer: "sh", ort: "zimmer", x: 58, y: 96, h: 50, frame: 1, ab: 3, wenn: "angeklopft",
        gespraech: [
          { wenn: "entschieden", zeilen: [["sh", 0, "Danke, dass du angeklopft hast, Choc Noir."]] },
          { zeilen: [
              ["sh", 1, "Du hast es herausgefunden, oder?"],
              ["sh", 2, "Ja. Der Brief ist von mir. Ich wollte ihr nur etwas Nettes sagen. Ohne dass es peinlich ist."],
              ["noir", 0, "Es ist nicht verboten, nett zu sein. Nicht einmal anonym."]],
            gibt: "gestaendnis", setzt: "sh_erzaehlt",
            fragen: [
              { id: "selbst", t: "Möchtest du es ihr selbst sagen?", zeilen: [["sh", 3, "Selbst? … Vielleicht. Wenn du dabei bist. Aber reden muss ich selbst."], ["noir", 1, "Abgemacht. Das ist deine Geschichte, nicht meine."]], setzt: ["sh_selbst", "entschieden"] },
              { id: "ich", t: "Soll ich es ihr sagen?", zeilen: [["sh", 2, "Ja … bitte. Ich werde sonst so rot wie eine Tomate."], ["noir", 0, "Gut. Ich sage es ihr. Freundlich. Ohne Tomate."]], setzt: ["noir_sagt", "entschieden"] }
            ] }
        ] },
      { id: "cc_zi", wer: "cc", ort: "zimmer", x: 24, y: 96, h: 44, frame: 0, ab: 4, gespraech: [{ zeilen: [["cc", 2, "Choc Noir hat gesagt, ich soll herkommen. Was ist denn los?"]] }] }
    ],
    spots: [
      { id: "umschlag", ort: "theater", x: 62, y: 84, r: 6, icon: "💌", gr: 2, gibt: "umschlag", text: [["noir", 2, "Der Umschlag. Ein paar Salzkörner kleben daran. Und er riecht nach … Karamell."]] },
      { id: "uvherz", ort: "theater", x: 35, y: 28, r: 7, uv: "♥", gr: 3.4, braucht: "uv", gibt: "uvherz", text: [["noir", 1, "Mit der UV-Lampe: Auf der Pinnwand leuchtet ein kleines Herz. Frisch gemalt. Mit Geheimtinte."]] },
      { id: "karte", ort: "bibliothek", ab: 1, x: 50.4, y: 47, r: 6, icon: "📇", gr: 2, gibt: "ausleihe",
        text: [["noir", 0, "Die Ausleihkarte für «Geheimschriften für Anfänger». Jemand hat seinen Namen abgerissen. In Stücke."]],
        raetsel: { typ: "zettel", titel: "Die zerrissene Ausleihkarte", zeilen: ["Geheimschriften", "für Anfänger", "geliehen von: S…"], spalten: 3, reihen: 2, seed: 55, tinte: "#3A1D12" },
        nachher: [["noir", 2, "Geliehen von «S…». Der Rest fehlt. S wie … viele Möglichkeiten."]] },
      { id: "geheimfach", ort: "bibliothek", ab: 1, x: 22, y: 42, r: 6, uv: "S ♥ C ?", gr: 1.4, braucht: "uv", geheim: true, text: [["noir", 1, "Am Globus leuchtet unter UV etwas: «S ♥ C ?». Jemand hat hier geübt. Ich notiere es nicht. Manches bleibt privat."]] },
      { id: "tuer", ort: "zimmer", ab: 3, x: 50, y: 45, r: 50, nicht: "angeklopft", text: [["noir", 2, "Sweethearts Zimmer. Die Tür ist angelehnt. Er ist drin, aber er hat mich noch nicht bemerkt."]],
        raetsel: { typ: "auswahl", titel: "Was tust du?", frage: "Darfst du einfach in sein Zimmer und suchen?",
          optionen: ["Einfach hineingehen und nach Beweisen suchen.", "Anklopfen und fragen, ob du reinkommen darfst.", "Durchs Fenster schauen."], richtig: 1,
          falschText: "Nein. Ein guter Detektiv schnüffelt nicht ohne Erlaubnis in fremden Zimmern.", tipp: "Wie würdest du es gern haben, wenn es dein Zimmer wäre?" },
        setzt: "angeklopft", nachher: [["erz", 0, "Klopf, klopf."], ["sh", 3, "Herein? … Oh. Choc Noir."]] }
    ],
    schritte: [
      { titel: "Ein Brief ohne Namen", ort: "theater", ziel: "Knack den Code des Briefes. Untersuche dann das Theater, auch mit der UV-Lampe (🔦).", fertig: ["b:botschaft", "b:umschlag", "b:uvherz"],
        tipp: [{ wenn: "b:botschaft", t: "Sprich mit Charming Churro und lass dir den Brief zeigen." }, { wenn: "b:umschlag", t: "Auf dem Boden vor der Bühne liegt etwas." }, { t: "Schalte die UV-Lampe ein (🔦) und schau dir die Pinnwand links an." }] },
      { titel: "In der Bibliothek", ort: "bibliothek", ziel: "Wer kann Geheimschrift? Such in der Bibliothek nach dem Buch und frag Biscoff.",
        start: [["noir", 0, "Wer Geheimschrift schreibt, hat sie irgendwo gelernt. In der Bibliothek."]], fertig: ["b:ausleihe", "bb5"],
        tipp: [{ wenn: "b:ausleihe", t: "Auf dem runden Tisch hinten in der Mitte liegt eine Karte." }, { t: "Frag Biscoff Break, wen er gesehen hat." }] },
      { titel: "Nervös ist kein Beweis", ort: "atelier", ziel: "Sweetheart ist im Atelier. Sprich mit ihm und mit Dough Vinci. Denk an der Wand nach.",
        fertig: ["sh_nervoes", "b:kein_beweis", "b:handschrift"],
        tipp: [{ wenn: "sh_nervoes", t: "Sprich mit Sweetheart." }, { wenn: "b:kein_beweis", t: "An der Wand: Was beweist Sweethearts Nervosität eigentlich? Verbinde sie mit der Botschaft." }, { t: "Dough Vinci kennt alle Handschriften." }] },
      { titel: "Das Zimmer", ort: "zimmer", ziel: "Alle Spuren führen zu Sweetheart. Er ist in seinem Zimmer. Was tust du?", fertig: ["entschieden"],
        start: [["noir", 2, "Alle Spuren führen zu Sweetheart. Ich gehe zu seinem Haus."]],
        tipp: [{ wenn: "angeklopft", t: "Schau dir die Tür an. Es ist nicht dein Zimmer." }, { t: "Sprich mit Sweetheart. Wer soll es Charming Churro sagen?" }] },
      { titel: "Die Auflösung", ort: "zimmer", ziel: "Charming Churro ist da. Zeig, wer den Brief geschrieben hat (⚖️ Auflösen).", anklage: true,
        start: [["erz", 0, "Charming Churro klopft an. Auch sie fragt, bevor sie reinkommt."]],
        tipp: "Die Handschrift beweist es. Dazu ein zweiter echter Beweis, kein Gefühl." }
    ],
    links: [
      { a: "nervoes", b: "botschaft", gibt: "kein_beweis", text: [["noir", 2, "Sweetheart wird nervös. Ist das ein Beweis?"], ["noir", 0, "Nein. Nervös sein beweist nichts. Vielleicht ist er einfach schüchtern. Verdacht ist eine Frage. Ein Beweis ist eine Antwort."]] },
      { a: "umschlag", b: "a_bb", gibt: null, text: [["noir", 2, "Karamell und Salz. Sweetheart ist ein Cookie mit gesalzenem Karamell. Das passt. Aber es ist noch kein Beweis."]] }
    ],
    falschLinks: [{ a: "nervoes", b: "a_bb", text: "Nervös und rot im Gesicht. Das klingt verdächtig. Aber Gefühle sind keine Beweise." }],
    anklage: {
      frage: "Wer hat den Brief geschrieben?",
      optionen: [
        { t: "Dough Vinci", f: "Dough Vinci schreibt nur mit der Spraydose. Und ohne Herz auf dem i." },
        { t: "Biscoff Break", f: "Biscoffs Schrift ist blau. Und meistens voller Kaffeeflecken." },
        { t: "Gold Standard", f: "Gold Standard hätte unterschrieben. Mit Datum und Uhrzeit." },
        { t: "Sweetheart" },
        { t: "Charming Churro selbst", f: "Sich selbst einen Brief schreiben? Eine interessante Theorie. Aber die Handschrift passt nicht." }
      ],
      richtig: 3, alle: ["handschrift"], eins: ["ausleihe", "uvherz", "umschlag", "a_bb"],
      falsch: "Ein Geständnis ist gut. Aber ich zeige lieber echte Spuren. Die Handschrift und noch etwas."
    },
    ende: {
      zeilen: [
        { wenn: "sh_selbst", z: ["sh", 1, "Charming Churro … der Brief … war von mir."] },
        { wenn: "sh_selbst", z: ["cc", 1, "Dann sage ich es dir jetzt ohne Geheimschrift: Danke, Sweetheart. Das war das schönste Kompliment der Woche."] },
        { wenn: "sh_selbst", z: ["sh", 1, "…"] },
        { wenn: "noir_sagt", z: ["noir", 0, "Der Brief ist von Sweetheart. Er wollte dir etwas Nettes sagen. Ohne dass es peinlich wird."] },
        { wenn: "noir_sagt", z: ["cc", 1, "Sweetheart? Wie süss! Danke, Sweetheart. Das war das schönste Kompliment der Woche."] },
        { wenn: "noir_sagt", z: ["sh", 1, "…"] },
        ["noir", 2, "Ich habe Sweetheart verdächtigt, weil er nervös war. Aber erst die Beweise haben gezeigt, dass er es wirklich war."],
        ["noir", 1, "Und der Täter hat nur etwas Nettes getan. Mein liebster Fall bisher."],
        ["noir", 1, "Fall abgeschlossen. Bis Dough Vinci wieder eine Idee hat."]],
      werkzeug: "karte", fazit: "Verdacht ist eine Frage. Ein Beweis ist eine Antwort."
    }
  },

  /* =================================================================
     AKTE 006 – Der Fall der falschen Fährte
     ================================================================= */
  {
    id: "006", titel: "Der Fall der falschen Fährte", untertitel: "Alles spricht gegen Dough Vinci. Zu viel.", zeit: "abend", start: "museum",
    werkzeuge: ["uv", "karte"],
    intro: [
      ["erz", 0, "Abend im Kunstmuseum. Die Marmorbüste links im Saal hat einen neuen Schnurrbart. Einen pinken."],
      ["noir", 0, "Ein Schnurrbart. Pink. Auf Marmor."],
      ["noir", 2, "Ich weiss schon, wer das war. Zumindest glaube ich das."]
    ],
    beweise: {
      pinsel: { name: "Pinker Pinsel", icon: "🖌️", art: "objekt", text: "Ein pinker Pinsel. Ganz neu. Kein einziger alter Farbfleck am Griff." },
      signatur: { name: "Karte mit «DV»", icon: "🃏", art: "objekt", text: "Eine Karte, unterschrieben mit «DV». Ohne Kringel. Nicht unterstrichen." },
      pinkspur: { name: "Pinke Fussspuren", icon: "👣", art: "objekt", text: "Pinke Fussspuren Richtung Ausgang. Alle genau gleich gross." },
      schablone: { name: "Klebeband-Reste", icon: "🩹", art: "objekt", text: "Unter UV-Licht: Klebeband auf dem Boden. Die Spuren wurden mit einer Schablone gemacht." },
      a_dv: { name: "Aussage Dough Vinci", icon: "💬", art: "aussage", text: "«Ein pinker Schnurrbart auf Marmor? Das ist künstlerisch billig. Das war ich nicht.»" },
      echt: { name: "Dough Vincis echte Unterschrift", icon: "✍️", art: "foto", text: "Seine echte Unterschrift: «DV», mit Kringel, rosa Tropfen, unterstrichen." },
      alte_pinsel: { name: "Dough Vincis Pinsel", icon: "🎨", art: "objekt", text: "Alle seine Pinsel sind alt, voller Farbe, und sein Name ist eingeritzt." },
      falsch_pinsel: { name: "Schluss: Der Pinsel ist nicht seiner", icon: "🧠", art: "schluss", text: "Der Pinsel im Museum ist neu. Dough Vinci benutzt nur alte Pinsel. Jemand hat ihn hingelegt." },
      falsch_signatur: { name: "Schluss: Gefälschte Unterschrift", icon: "🧠", art: "schluss", text: "Die Unterschrift auf der Karte ist gefälscht. Kein Kringel, nicht unterstrichen." },
      route: { name: "Der Weg der Spuren", icon: "🗺️", art: "foto", text: "Die pinken Spuren führen vom Museum über Atelier und Festplatz zum Theater." },
      requisiten: { name: "Requisitenkiste", icon: "🎭", art: "objekt", text: "«Requisiten für: Der Meisterdieb». Darin: pinke Pinsel, Schablonen, Karten mit «DV» und Bühnenschminke." },
      a_cc: { name: "Aussage Charming Churro", icon: "💬", art: "aussage", text: "«Ich wollte testen, ob meine Requisiten echt genug aussehen. Und wer merkt das am besten? Der beste Detektiv der Stadt!»" }
    },
    deko: [{ ort: "museum", x: 34, y: 36.5, w: 1.8, html: SCHNURRBART }],
    personen: [
      { id: "dv_at", wer: "dv", ort: "atelier", x: 46, y: 97, h: 54, bild: "cn/dough-vinci-empoert",
        gespraech: [
          { ab: 2, zeilen: [["dv", 2, "Hast du den Fälscher schon? Ich will ihm persönlich erklären, wie man einen Schnurrbart malt."]] },
          { zeilen: [
              ["noir", 0, "Dough Vinci. Die Büste. Der Schnurrbart. Der Pinsel. Deine Unterschrift."],
              ["dv", 5, "Ein Schnurrbart? In Pink? Auf einer Marmorbüste? Das ist … das ist künstlerisch so billig!"],
              ["dv", 5, "Jemand imitiert meinen Stil. Und zwar schlecht. Das ist eine Beleidigung!"]],
            gibt: "a_dv", setzt: "dv6",
            fragen: [{ id: "sig", t: "Zeig mir deine echte Unterschrift.", zeilen: [["dv", 0, "Gern. Ich unterschreibe immer gleich. Ich habe Standards. Hier sind ein paar Proben, aber nur eine ist von mir."], ["dv", 1, "Meine: «DV». Mit Kringel. Rosa Tropfen. Unterstrichen, natürlich."]],
              raetsel: { typ: "original", art: "signatur", titel: "Die echte Unterschrift", aufgabe: "Welche Unterschrift ist wirklich von Dough Vinci?",
                beschreibung: ["Er schreibt «DV».", "Unterschrift mit Kringel.", "Der Farbtropfen ist rosa.", "Sie ist unterstrichen."],
                ziel: [0, 0, 0, 0], kandidaten: [[0, 1, 0, 1], [0, 0, 0, 0], [1, 0, 0, 0], [0, 0, 1, 0], [0, 1, 0, 0]], richtig: 1 },
              gibt: "echt" }] }
        ] },
      { id: "cc_th", wer: "cc", ort: "theater", x: 58, y: 70, h: 46, frame: 1, ab: 3, wenn: "b:requisiten",
        gespraech: [
          { zeilen: [
              ["cc", 1, "Erwischt! Ja, das war ich."],
              ["cc", 0, "Wir spielen bald «Der Meisterdieb». Ich wollte testen, ob meine Requisiten echt genug aussehen."],
              ["cc", 1, "Und wer merkt so etwas am besten? Der beste Detektiv der Stadt!"],
              ["noir", 2, "Du hast … mich getestet."],
              ["cc", 2, "Und du hast bestanden! Fast. Am Anfang hast du doch an Dough Vinci gedacht, oder?"],
              ["noir", 0, "… Kurz."],
              ["cc", 1, "Keine Sorge. Der Schnurrbart ist Bühnenschminke. Die lässt sich abwaschen."]],
            gibt: "a_cc", setzt: "cc6" }
        ] }
    ],
    spots: [
      { id: "pinsel", ort: "museum", x: 8, y: 46.5, r: 6, icon: "🖌️", gr: 2, dreh: -30, gibt: "pinsel", text: [["noir", 2, "Ein pinker Pinsel. Er sieht ganz neu aus. Kein einziger alter Farbfleck am Griff."]] },
      { id: "signatur", ort: "museum", x: 20.6, y: 55.6, r: 6, icon: "🃏", gr: 2, gibt: "signatur", text: [["noir", 0, "Eine Karte auf der Bank. Unterschrieben: «DV». Wie praktisch."]] },
      { id: "spuren", ort: "museum", x: 50, y: 80, r: 7, icon: "👣", gr: 2.2, gibt: "pinkspur", text: [["noir", 2, "Pinke Fussspuren Richtung Ausgang. Alle genau gleich gross. Seltsam ordentlich."]] },
      { id: "schablone", ort: "museum", x: 68, y: 88, r: 6, uv: "▭ ▭ ▭", gr: 1.6, braucht: "uv", gibt: "schablone", text: [["noir", 3, "Unter UV-Licht: Klebeband-Reste auf dem Boden. Die Spuren wurden mit einer Schablone gemacht!"]] },
      { id: "buste", ort: "museum", x: 34.6, y: 36, r: 5, extra: true, text: [["noir", 1, "Der Schnurrbart. Bei genauem Hinsehen: Er glänzt wie Schminke, nicht wie Farbe."]], setzt: "schminke" },
      { id: "pinselkrug", ort: "atelier", ab: 1, x: 92.6, y: 74, r: 7, gibt: "alte_pinsel", text: [["noir", 0, "Dough Vincis Pinsel. Alle alt, voller Farbe. In jeden ist sein Name eingeritzt."]] },
      { id: "spur_prom", ort: "promenade", ab: 2, x: 52, y: 84, r: 7, icon: "👣", gr: 2, gibt: "route",
        text: [["noir", 0, "Hier sind die pinken Spuren wieder. Mit der Ermittlungskarte zeichne ich ihren Weg nach."]],
        raetsel: { typ: "route", titel: "Der Weg der pinken Spuren", start: "museum", orte: ["museum", "cafe", "atelier", "theater", "festplatz", "bibliothek", "werkstatt"],
          hinweise: ["Vom Museum gehen die Spuren zuerst zum Haus mit den Staffeleien.", "Danach überqueren sie den Platz mit dem Herzbrunnen.", "Zuletzt verschwinden sie im Haus mit den Theatermasken."],
          loesung: ["museum", "atelier", "festplatz", "theater"] },
        nachher: [["noir", 2, "Museum, Atelier, Festplatz … Theater."]] },
      { id: "kiste", ort: "theater", ab: 3, x: 90, y: 64, r: 7, icon: "🎭", gr: 2, gibt: "requisiten", text: [["noir", 3, "Eine Kiste: «Requisiten für: Der Meisterdieb». Darin: pinke Pinsel, Schablonen, Karten mit «DV»."], ["noir", 2, "Und Bühnenschminke. In Pink."]] }
    ],
    schritte: [
      { titel: "Alles spricht gegen ihn", ort: "museum", ziel: "Untersuche das Museum. Vergiss die UV-Lampe nicht (🔦).", fertig: ["b:pinsel", "b:signatur", "b:pinkspur", "b:schablone"],
        tipp: [{ wenn: "b:pinsel", t: "Auf der Vitrine links liegt etwas." }, { wenn: "b:signatur", t: "Auf der roten Bank liegt eine Karte." }, { wenn: "b:pinkspur", t: "Schau auf den Boden in der Mitte." }, { t: "Schalte die UV-Lampe ein und schau dir den Boden rechts an." }] },
      { titel: "Dough Vinci ist empört", ort: "atelier", ziel: "Frag Dough Vinci im Atelier. Vergleiche seine echte Unterschrift und seine Pinsel. Denk an der Wand nach.",
        start: [["noir", 2, "Alles zeigt auf Dough Vinci. Fast zu schön, um wahr zu sein."]], fertig: ["dv6", "b:falsch_pinsel", "b:falsch_signatur"],
        tipp: [{ wenn: "dv6", t: "Sprich mit Dough Vinci." }, { wenn: "b:echt", t: "Frag Dough Vinci nach seiner echten Unterschrift." }, { wenn: "b:alte_pinsel", t: "Rechts unten steht ein Krug mit Pinseln." }, { wenn: "b:falsch_pinsel", t: "An der Wand: Der pinke Pinsel und Dough Vincis Pinsel passen nicht zusammen." }, { t: "An der Wand: Die Karte mit «DV» und die echte Unterschrift vergleichen." }] },
      { titel: "Die Spur durch die Stadt", ort: "promenade", ziel: "Die pinken Spuren führen durch die Stadt. Zeichne ihren Weg mit der Ermittlungskarte nach.", fertig: ["b:route"],
        start: [["noir", 0, "Die Spuren gehen auch draussen weiter. Ich folge ihnen."]], tipp: "Auf der Promenade, unten in der Mitte, sind wieder Spuren." },
      { titel: "Im Theater", ort: "theater", ziel: "Die Spuren enden im Theater. Such dort weiter.", fertig: ["b:requisiten", "cc6"],
        tipp: [{ wenn: "b:requisiten", t: "Rechts stehen Kisten." }, { t: "Sprich mit Charming Churro." }] },
      { titel: "Die Auflösung", ort: "theater", ziel: "Erkläre, wer die falsche Fährte gelegt hat (⚖️ Auflösen).", anklage: true,
        start: [["erz", 0, "Dough Vinci stürmt ins Theater. Er hat die Spuren auch gesehen."]],
        tipp: "Die Requisitenkiste zeigt, woher alles kommt. Dazu ein Beweis, dass die Spuren falsch waren." }
    ],
    links: [
      { a: "pinsel", b: "alte_pinsel", gibt: "falsch_pinsel", text: [["noir", 2, "Der Pinsel im Museum ist neu. Dough Vinci benutzt nur alte Pinsel mit seinem Namen."], ["noir", 0, "Jemand hat diesen Pinsel hingelegt. Damit ich ihn finde."]] },
      { a: "signatur", b: "echt", gibt: "falsch_signatur", erfolg: "unvoreingenommen", text: [["noir", 3, "Kein Kringel. Nicht unterstrichen. Die Unterschrift ist gefälscht."], ["noir", 2, "Ich war mir so sicher. Aber die Beweise passen nicht zu Dough Vinci. Also ändere ich meine Meinung."]] },
      { a: "pinkspur", b: "schablone", gibt: null, text: [["noir", 0, "Spuren mit Schablone. Niemand läuft so ordentlich. Diese Spuren wurden gemacht, nicht gelaufen."]] }
    ],
    falschLinks: [{ a: "a_dv", b: "signatur", text: "Dass Dough Vinci beleidigt ist, beweist nichts. Er ist oft beleidigt. Ich brauche einen Vergleich." }],
    anklage: {
      frage: "Wer hat die falsche Fährte gelegt?",
      optionen: [
        { t: "Dough Vinci, um alle zu verwirren.", f: "Dough Vinci würde nie ohne Kringel unterschreiben. Er hat Standards." },
        { t: "Charming Churro, um ihre Requisiten zu testen." },
        { t: "Biscoff Break, aus Versehen.", f: "Aus Versehen eine Schablone basteln? Selbst für Biscoff ist das zu viel Versehen." },
        { t: "Niemand. Dough Vinci war es wirklich.", f: "Eine interessante Theorie. Aber die Unterschrift ist gefälscht und der Pinsel ist neu." }
      ],
      richtig: 1, alle: ["requisiten"], eins: ["route", "falsch_signatur", "falsch_pinsel", "schablone", "a_cc"]
    },
    ende: {
      zeilen: [
        ["dv", 3, "Bühnenschminke? Auf einer Marmorbüste? Charming Churro, das ist …"],
        ["dv", 0, "… eigentlich ein mutiger Farbton."],
        ["cc", 1, "Danke!"],
        ["dv", 2, "Aber die Unterschrift: nächstes Mal mit Kringel. Und unterstrichen. Ich habe Standards."],
        ["noir", 2, "Am Anfang habe ich nur gesehen, was ich sehen wollte. Die Wahrheit war wichtiger, als recht zu haben."],
        ["noir", 1, "Fall abgeschlossen. Bis Dough Vinci wieder eine Idee hat."],
        ["dv", 5, "Diesmal hatte jemand anders die Idee! Ich bin hier das Opfer!"],
        ["noir", 1, "Notiert."]],
      werkzeug: "geraeusch", fazit: "Zu viele Beweise auf einmal können auch eine falsche Fährte sein."
    }
  },

  /* =================================================================
     AKTE 007 – Das verschwundene Meisterwerk
     ================================================================= */
  {
    id: "007", titel: "Das verschwundene Meisterwerk", untertitel: "Ein leerer Rahmen. Und ein unfreiwilliges Team.", zeit: "nacht", start: "museum",
    werkzeuge: ["geraeusch"],
    intro: [
      ["erz", 0, "Nacht im Kunstmuseum. Morgen ist die grosse Ausstellung. Gold Standard ruft an. Er klingt sehr hoch."],
      ["gs", 2, "Choc Noir! Die «Sternennacht» ist weg! Der Rahmen ist leer!"],
      ["noir", 0, "Ich komme. In der Nacht ist meine Lupe auch eine Taschenlampe."]
    ],
    beweise: {
      a_gs: { name: "Aussage Gold Standard", icon: "💬", art: "aussage", text: "«Um 22 Uhr war die Sternennacht noch da. Ich habe es auf meiner Liste abgehakt.»" },
      rahmen: { name: "Der leere Rahmen", icon: "🖼️", art: "objekt", text: "Der Rahmen hängt noch. Kein Kratzer. Keine Spur von Gewalt." },
      rillen: { name: "Rillen im Boden", icon: "〰️", art: "objekt", text: "Unter dem Bild: feine Rillen im Boden. Wie Schienen." },
      schild: { name: "Kleines Schild", icon: "🔖", art: "objekt", text: "«Sicherheitssystem N.O.I.R. – bei Alarm wird das wertvollste Bild gesichert.»" },
      gaestebuch: { name: "Das Gästebuch", icon: "▦", art: "foto", text: "Gold Standard 21 Uhr, Charming Churro 22 Uhr, Biscoff Break 23 Uhr, Dough Vinci Mitternacht." },
      a_bb: { name: "Aussage Biscoff Break", icon: "💬", art: "aussage", text: "«Um 23 Uhr habe ich meinen Becher kurz auf einen roten Knopf bei der Keks-Statue gestellt.»" },
      alarm: { name: "Schluss: Der Alarm", icon: "🧠", art: "schluss", text: "Biscoffs Becher hat den Alarm des Sicherheitssystems ausgelöst." },
      bauplan: { name: "Der Bauplan", icon: "📐", art: "foto", text: "Sicherheitssystem N.O.I.R. Bei Alarm fährt das wertvollste Bild in ein Geheimfach im Boden. Erfinder: Choc Noir." },
      fach: { name: "Schluss: Das Geheimfach", icon: "🧠", art: "schluss", text: "Die Rillen sind Schienen. Das Bild ist ins Geheimfach unter dem Boden gefahren." },
      fach_offen: { name: "Klopfzeichen", icon: "🎧", art: "foto", text: "Das richtige Klopfmuster öffnet die Klappe im Boden." },
      bild: { name: "Die Sternennacht", icon: "🌌", art: "objekt", text: "Unversehrt im Geheimfach. Gut gesichert. Sehr gut sogar." }
    },
    deko: [{ ort: "museum", x: 87.6, y: 20.8, w: 7.6, html: LEERER_RAHMEN, nicht: "zurueck" }, { ort: "museum", x: 87.6, y: 20.8, w: 7.6, html: STERNENNACHT, wenn: "zurueck" }],
    personen: [
      { id: "gs_mu", wer: "gs", ort: "museum", x: 31, y: 93, h: 36, frame: 3,
        gespraech: [
          { ab: 1, zeilen: [["gs", 2, "Morgen um zehn kommen die Gäste. Bitte beeil dich. Aber gründlich. Aber schnell."]] },
          { zeilen: [
              ["gs", 2, "Um 22 Uhr war die Sternennacht noch da. Ich habe es auf meiner Liste abgehakt! Und jetzt …"],
              ["noir", 0, "Jetzt ist sie weg. Wer war heute Abend im Museum?"],
              ["gs", 0, "Alle haben sich ins Gästebuch eingetragen. Es liegt rechts in der Vitrine. Aber ohne Uhrzeit, nur mit Hinweisen. Ich hatte keinen Stift mit Uhr."]],
            gibt: "a_gs", setzt: "gs7" }
        ] },
      { id: "dv_mu", wer: "dv", ort: "museum", x: 15, y: 95, h: 40, frame: 0,
        gespraech: [
          { ab: 1, zeilen: [["dv", 0, "Ich helfe dir. Ausnahmsweise. Die Sternennacht ist mein Lieblingsbild."]] },
          { zeilen: [
              ["dv", 2, "Bevor du fragst: Ich war es nicht. Ich hätte sie nicht gestohlen."],
              ["dv", 1, "Ich hätte sie verbessert."],
              ["noir", 0, "Du hilfst mir."],
              ["dv", 3, "Ich? Dir? … Nur, weil die Sternennacht mein Lieblingsbild ist. Und nur heute."]],
            setzt: "partner",
            fragen: [{ id: "auge", t: "Was fällt einem Künstler hier auf?", zeilen: [["dv", 0, "Der Rahmen. Niemand nimmt ein Bild aus dem Rahmen, ohne ihn zu zerkratzen. Ausser … es ging von selbst."]] }] }
        ] },
      { id: "bb_mu", wer: "bb", ort: "museum", x: 46, y: 92, h: 34, frame: 0, ab: 1,
        gespraech: [
          { zeilen: [["bb", 1, "Hallo! Ich habe gehört, hier ist etwas los. Ich war vorhin auch schon da!"]],
            fragen: [{ id: "becher", t: "Was hast du um 23 Uhr hier gemacht?", wenn: "b:gaestebuch", zeilen: [["bb", 0, "Ich wollte die Bilder anschauen. Mit Kaffee."], ["bb", 2, "Ich habe meinen Becher kurz abgestellt. Auf so einem roten Knopf bei der Keks-Statue. Der hat so schön gepasst."], ["noir", 3, "Ein roter Knopf."]], gibt: "a_bb", setzt: "bb7" }] }
        ] },
      { id: "dv_bib", wer: "dv", ort: "bibliothek", x: 84, y: 98, h: 50, frame: 3, ab: 2,
        gespraech: [{ zeilen: [["dv", 1, "Dein Bauplan? Du hast das System gebaut und vergessen? Das muss ich malen. Sofort."], ["noir", 0, "Wehe."]] }] }
    ],
    spots: [
      { id: "rahmen", ort: "museum", x: 91.4, y: 30, r: 7, gibt: "rahmen", text: [["noir", 2, "Der Rahmen hängt noch. Kein Kratzer. Keine Spur von Gewalt."], ["noir", 0, "Als hätte sich das Bild einfach in Luft aufgelöst."]] },
      { id: "rillen", ort: "museum", x: 81.4, y: 63, r: 6, icon: "〰️", gr: 1.6, gibt: "rillen", text: [["noir", 2, "Unter dem Bild: feine Rillen im Boden. Wie Schienen."]] },
      { id: "schild", ort: "museum", x: 59, y: 61, r: 5, icon: "🔖", gr: 1.4, gibt: "schild", text: [["noir", 0, "Ein kleines Schild bei der Keks-Statue: «Sicherheitssystem N.O.I.R. – bei Alarm wird das wertvollste Bild gesichert.»"], ["noir", 2, "N.O.I.R. Den Namen habe ich schon einmal gehört. Irgendwo."]] },
      { id: "dino", ort: "museum", x: 27, y: 24, r: 6, uv: "Hier war ich! BB", gr: 1.3, braucht: "uv", geheim: true, text: [["noir", 1, "UV-Licht an der Säule neben dem Stadtbild: «Hier war ich! BB». Biscoff hat mit Geheimtinte unterschrieben. Wenigstens ehrlich."]] },
      { id: "gaestebuch", ort: "museum", ab: 1, x: 93.4, y: 58, r: 7, icon: "📖", gr: 1.6, gibt: "gaestebuch",
        text: [["noir", 0, "Das Gästebuch. Keine Uhrzeiten. Nur Hinweise. Typisch."]],
        raetsel: { typ: "gitter", titel: "Wer kam wann?", kat: "Uhrzeit", zeilen: ["Gold Standard", "Charming Churro", "Biscoff Break", "Dough Vinci"], spalten: ["21 Uhr", "22 Uhr", "23 Uhr", "Mitternacht"],
          hinweise: ["Gold Standard kam früher als alle anderen.", "Dough Vinci kam genau eine Stunde nach Biscoff Break.", "Charming Churro kam nicht um Mitternacht."],
          loesung: [0, 1, 2, 3] },
        nachher: [["noir", 2, "Um 22 Uhr war das Bild noch da. Danach kamen Biscoff um 23 Uhr und Dough Vinci um Mitternacht."]] },
      { id: "bauplan", ort: "bibliothek", ab: 2, x: 50.4, y: 47, r: 6, icon: "📐", gr: 2, gibt: "bauplan",
        text: [["noir", 0, "In der Abteilung «Museumstechnik» liegt ein zerrissener Plan. Er riecht nach … meinem Büro."]],
        raetsel: { typ: "zettel", titel: "Der zerrissene Bauplan", spalten: 3, reihen: 3, seed: 77, zeichnung: function (x, W, H) {
          x.fillStyle = "#DDE8F5"; x.fillRect(0, 0, W, H);
          x.strokeStyle = "rgba(31,63,138,0.25)"; for (var i = 0; i < W; i += 14) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, H); x.stroke(); } for (var j = 0; j < H; j += 14) { x.beginPath(); x.moveTo(0, j); x.lineTo(W, j); x.stroke(); }
          x.strokeStyle = "#1F3F8A"; x.lineWidth = 3; x.strokeRect(30, 40, 150, 100); x.strokeRect(200, 40, 90, 60);
          x.fillStyle = "#1F3F8A"; x.font = "bold 15px Georgia, serif"; x.fillText("SYSTEM N.O.I.R.", 100, 26);
          x.font = "12px Georgia, serif"; x.fillText("Saal 3: Geheimfach im Boden", 36, 160); x.fillText("Klopfzeichen: Glocke, Schritte,", 36, 178); x.fillText("Schritte, Tür, Pfiff.  – C. N.", 36, 194);
          x.strokeStyle = "#C8392D"; x.setLineDash([5, 4]); x.beginPath(); x.moveTo(105, 90); x.lineTo(105, 140); x.stroke(); x.setLineDash([]);
        } },
        nachher: [["noir", 3, "«System N.O.I.R. Saal 3: Geheimfach im Boden. Klopfzeichen …» Unterschrift: C. N."], ["noir", 3, "Das … ist meine Handschrift."], ["noir", 2, "Ich habe das System vor zwei Jahren gebaut. Und dann vergessen, wie gründlich es ist."]] },
      { id: "klopfen", ort: "museum", ab: 3, x: 79, y: 72, r: 7, icon: "🎧", gr: 1.8, gibt: "fach_offen",
        text: [["noir", 0, "Der Geräuschdetektor hört: Hier klingt der Boden hohl. Jetzt das Klopfzeichen aus dem Bauplan."]],
        raetsel: { typ: "ton", titel: "Das Klopfzeichen", folge: [0, 2, 2, 1, 3], text: "Hör dir das Klopfzeichen an und klopf es nach: Glocke, Schritte, Schritte, Tür, Pfiff. Mit den Pfeiltasten oder durch Antippen." },
        nachher: [["erz", 0, "Klack. Eine Klappe im Boden springt auf. Darunter: ein Zahlenschloss mit Buchstaben."]] },
      { id: "schloss", ort: "museum", ab: 3, wenn: "b:fach_offen", x: 74, y: 82, r: 6, icon: "🔒", gr: 1.8, gibt: "bild",
        text: [["noir", 2, "Das Schloss will ein Passwort. Ich habe es selbst ausgedacht. Hoffentlich war ich damals schlau."], ["dv", 1, "Lass mich raten: Es ist dein Name."]],
        raetsel: { typ: "code", art: "verschiebung", schritt: 2, wort: "MASKE", titel: "Das Passwort", extra: "Auf dem Schloss steht: «Verschlüsselt. Jeder Buchstabe 2 weiter.»" },
        nachher: [["noir", 1, "«MASKE». Nicht mein Name. Ha."], ["dv", 2, "Fast dein Name."], ["erz", 0, "Die Klappe gleitet zur Seite. Darin liegt, gut gepolstert, die Sternennacht."]] }
    ],
    schritte: [
      { titel: "Ein leerer Rahmen", ort: "museum", ziel: "Sprich mit Gold Standard und Dough Vinci. Untersuche den leeren Rahmen und den Boden darunter.",
        fertig: ["gs7", "partner", "b:rahmen", "b:rillen", "b:schild"],
        tipp: [{ wenn: "gs7", t: "Sprich mit Gold Standard." }, { wenn: "partner", t: "Sprich mit Dough Vinci." }, { wenn: "b:rahmen", t: "Der leere Rahmen hängt rechts an der Wand." }, { wenn: "b:rillen", t: "Schau auf den Boden unter dem Rahmen." }, { t: "Bei der grossen Keks-Statue in der Mitte steht ein kleines Schild." }] },
      { titel: "Das Gästebuch", ort: "museum", ziel: "Finde heraus, wer wann im Museum war. Frag dann Biscoff, der plötzlich auch hier ist.",
        start: [["erz", 0, "Die Tür quietscht. Biscoff Break schaut herein."]], fertig: ["b:gaestebuch", "bb7"],
        tipp: [{ wenn: "b:gaestebuch", t: "Das Gästebuch liegt in der Vitrine rechts." }, { t: "Frag Biscoff, was er um 23 Uhr gemacht hat." }] },
      { titel: "Ein Plan in der Bibliothek", ort: "bibliothek", ziel: "Verbinde an der Wand Biscoffs Becher mit dem Schild. Dann such in der Bibliothek nach Plänen des Museums.",
        start: [["dv", 0, "Wer ein Museum baut, hinterlässt Pläne. Wer Pläne hat, hat eine Bibliothek. Ich bin genial."], ["noir", 2, "Gelegentlich."]],
        fertig: ["b:alarm", "b:bauplan", "b:fach"],
        tipp: [{ wenn: "b:alarm", t: "An der Wand: Biscoffs Aussage und das Schild bei der Keks-Statue gehören zusammen." }, { wenn: "b:bauplan", t: "Auf dem runden Tisch in der Bibliothek liegt ein Plan." }, { t: "An der Wand: Die Rillen im Boden und der Bauplan." }] },
      { titel: "Klopf, klopf", ort: "museum", ziel: "Zurück ins Museum. Finde das Geheimfach unter dem Rahmen und öffne es.", fertig: ["b:bild"],
        tipp: [{ wenn: "b:fach_offen", t: "Unter dem Rahmen auf dem Boden klingt es hohl. Das Klopfzeichen steht auf dem Bauplan." }, { t: "Jetzt das Schloss: Jeder Buchstabe ist 2 weiter hinten im ABC. Geh 2 zurück." }] },
      { titel: "Die Auflösung", ort: "museum", ziel: "Erkläre allen, wie die Sternennacht verschwunden ist (⚖️ Auflösen).", anklage: true,
        start: [["noir", 2, "Jetzt kommt der schwierigste Teil. Die Wahrheit sagen."]],
        tipp: "Es war kein Dieb. Zeig den Bauplan und, was den Alarm ausgelöst hat." }
    ],
    links: [
      { a: "a_bb", b: "schild", gibt: "alarm", text: [["noir", 3, "Ein roter Knopf bei der Keks-Statue. Und daneben das Schild: «Bei Alarm wird das wertvollste Bild gesichert»."], ["noir", 2, "Biscoffs Becher hat den Alarm ausgelöst."]] },
      { a: "rillen", b: "bauplan", gibt: "fach", text: [["noir", 2, "Die Rillen im Boden sind Schienen. Bei Alarm fährt das Bild hinunter in ein Geheimfach."], ["noir", 0, "Das Bild wurde nicht gestohlen. Es wurde gesichert."]] },
      { a: "a_gs", b: "gaestebuch", gibt: null, text: [["noir", 0, "Um 22 Uhr war das Bild noch da. Danach kamen nur Biscoff und Dough Vinci."]] }
    ],
    falschLinks: [{ a: "gaestebuch", b: "rahmen", text: "Dough Vinci kam als Letzter. Das macht ihn nicht zum Dieb. Nur zum Nachtmenschen." }],
    anklage: {
      frage: "Wie ist die Sternennacht verschwunden?",
      optionen: [
        { t: "Dough Vinci hat sie um Mitternacht gestohlen.", f: "Eine interessante Theorie. Aber Dough Vinci kam erst, als das Bild schon weg war. Und er hat mir geholfen." },
        { t: "Biscoff Break hat sie mitgenommen.", f: "Biscoff hatte nur einen Becher in der Hand. Und der war das Problem." },
        { t: "Choc Noirs eigenes Sicherheitssystem hat sie ins Geheimfach gefahren. Biscoffs Becher hat den Alarm ausgelöst." },
        { t: "Gold Standard hat sie versteckt, um die Ausstellung spannender zu machen.", f: "Gold Standard? Spannung? Er wollte nur, dass alles auf seiner Liste abgehakt ist." }
      ],
      richtig: 2, alle: ["bauplan"], eins: ["alarm", "a_bb", "fach", "bild", "schild"]
    },
    ende: {
      zeilen: [
        ["noir", 3, "Der Täter … bin ich. Beziehungsweise meine Erfindung."],
        ["dv", 4, "Der grosse Choc Noir hat sich selbst bestohlen! Das male ich. Das wird mein Meisterwerk!"],
        ["noir", 0, "Wehe."],
        ["gs", 1, "Hauptsache, die Ausstellung ist gerettet. Ich hake ab: Sternennacht – da."],
        ["bb", 3, "Tut mir leid wegen dem Knopf."],
        ["noir", 2, "Die Wahrheit ist wichtiger, als recht zu haben. Auch wenn sie peinlich ist."],
        ["noir", 1, "Und Dough Vinci: Danke. Ohne dich wäre ich nicht auf die Bibliothek gekommen."],
        ["dv", 3, "Hast du gerade Danke gesagt? Zu mir?"],
        ["noir", 1, "Fall abgeschlossen. Täter: ich. Das bleibt unter uns."],
        ["dv", 1, "Auf keinen Fall!"]],
      deko: "zurueck", erfolge: ["teamplayer"], fazit: "Auch ein Meisterdetektiv kann sich irren. Er muss es nur zugeben."
    }
  },

  /* =================================================================
     AKTE 008 – Operation Mitternacht
     ================================================================= */
  {
    id: "008", titel: "Operation Mitternacht", untertitel: "Ein Detektiv. Vier seltsame Dinge. Eine Nacht.", zeit: "nacht", start: "werkstatt",
    intro: [
      ["erz", 0, "Kurz vor Mitternacht. In Choc Noirs Büro klingelt alles gleichzeitig."],
      ["noir", 3, "Klappern in der Werkstatt. Licht im Theater. Musik vom Festplatz. Und auf meinem Schreibtisch liegt … ein Zettel mit Zahlen?"],
      ["noir", 2, "Vier Orte. Ein Detektiv. Ich kann nicht überall gleichzeitig sein."],
      ["noir", 0, "Ich brauche Hilfe. Das sage ich nicht oft."]
    ],
    beweise: {
      a_bb: { name: "Biscoffs Beobachtung", icon: "👃", art: "aussage", text: "«Alle Zettel heute Nacht riechen nach Kuchen. Frischem Kuchen!»" },
      hinweis1: { name: "Botschaft 1", icon: "🔢", art: "foto", text: "Zahlencode aus der Werkstatt: THEATER." },
      hinweis2: { name: "Botschaft 2", icon: "🎵", art: "foto", text: "Die Melodie aus dem Theater führt in die Bibliothek: «Regal mit der Leiter»." },
      wer_schrieb: { name: "Wer schrieb was?", icon: "▦", art: "foto", text: "Biscoff: Zahlencode. Charming Churro: Melodie. Gold Standard: Bücherrätsel. Dough Vinci: Graffiti." },
      hinweis3: { name: "Botschaft 3", icon: "🧩", art: "foto", text: "«Komm um Mitternacht zum Festplatz. Allein. Oder nicht allein.»" },
      gestalt: { name: "Die Gestalt im Dunkeln", icon: "🎂", art: "objekt", text: "Die Gestalt war Dough Vinci. Er trug etwas Grosses, Rundes. Mit Kerzen." },
      zusammen: { name: "Schluss: Sie stecken alle dahinter", icon: "🧠", art: "schluss", text: "Jede Botschaft kam von einem anderen Freund, und alle riechen nach Kuchen. Sie stecken alle zusammen dahinter." }
    },
    deko: [{ ort: "festplatz", x: 36, y: 14.6, w: 28, html: FESTWAND }, { ort: "festplatz", x: 39, y: 23, w: 22, html: DANKE, wenn: "party" }],
    personen: [
      { id: "bb_w", wer: "bb", ort: "werkstatt", x: 44, y: 96, h: 50, frame: 3,
        gespraech: [
          { ab: 1, zeilen: [["bb", 1, "Ich helfe dir! Ich bemerke immer Dinge, die sonst keiner bemerkt. Meistens zu spät."]] },
          { zeilen: [
              ["bb", 3, "Choc Noir! Hier hat es geklappert! Ganz laut!"],
              ["noir", 0, "Was machst du um Mitternacht in der Werkstatt?"],
              ["bb", 0, "Ich? Ich … helfe. Dir! Genau. Ich bin dein Helfer heute Nacht."],
              ["noir", 2, "Gut. Ich kann Hilfe brauchen."]],
            setzt: "h_bb",
            fragen: [{ id: "nase", t: "Ist dir etwas aufgefallen?", zeilen: [["bb", 2, "Ja! Alle Zettel heute Nacht riechen nach Kuchen. Frischem Kuchen!"], ["noir", 2, "Kuchen. Notiert."]], gibt: "a_bb" }] }
        ] },
      { id: "cc_t", wer: "cc", ort: "theater", x: 58, y: 70, h: 46, frame: 1, ab: 1,
        gespraech: [{ zeilen: [["cc", 1, "Choc Noir! Was für ein Zufall! Ich bin … rein zufällig hier. Um Mitternacht."], ["cc", 0, "Ich helfe dir! Ich habe ein Gehör für Musik. Auf der Bühne spielt seit einer Stunde eine Melodie."]], setzt: "h_cc" }] },
      { id: "gs_b", wer: "gs", ort: "bibliothek", x: 30, y: 98, h: 50, frame: 1, ab: 2,
        gespraech: [{ zeilen: [["gs", 1, "Choc Noir! Ich organisiere! Wir brauchen eine Liste. Ich habe eine Liste."], ["noir", 2, "Natürlich hast du eine Liste."], ["gs", 0, "Eine Liste, wer welche Botschaft geschrieben hat. Also … eine Liste mit Hinweisen. Ich bin nicht verdächtig."]], setzt: "h_gs" }] },
      { id: "gs_f", wer: "gs", ort: "festplatz", x: 70, y: 98, h: 44, frame: 2, ab: 4, gespraech: [{ zeilen: [["gs", 1, "Psst! Noch nicht! … Ich meine: Hallo, Choc Noir."]] }] },
      { id: "cc_f", wer: "cc", ort: "festplatz", x: 86, y: 98, h: 42, frame: 1, ab: 4, gespraech: [{ zeilen: [["cc", 1, "Gleich ist Mitternacht!"]] }] },
      { id: "bb_f", wer: "bb", ort: "festplatz", x: 16, y: 98, h: 44, frame: 1, ab: 4, gespraech: [{ zeilen: [["bb", 1, "Ich habe nichts fallen lassen! Noch nicht."]] }] },
      { id: "sh_f", wer: "sh", ort: "festplatz", x: 52, y: 98, h: 40, frame: 0, ab: 4, gespraech: [{ zeilen: [["sh", 1, "Hallo, Choc Noir. Schön, dass du da bist."]] }] },
      { id: "dv_f", wer: "dv", ort: "festplatz", x: 32, y: 98, h: 48, bild: "cn/dough-vinci-lacht", ab: 4, gespraech: [{ zeilen: [["dv", 1, "Schau nicht auf die Wand. Noch nicht."]] }] }
    ],
    spots: [
      { id: "kiste", ort: "werkstatt", x: 92, y: 82, r: 7, icon: "🔢", gr: 1.8, gibt: "hinweis1",
        text: [["noir", 0, "In der Zahnrad-Kiste klemmt ein Zettel. Lauter Zahlen."]],
        raetsel: { typ: "code", art: "zahl", wort: "THEATER", titel: "Botschaft 1: Der Zahlencode" },
        nachher: [["noir", 2, "THEATER. Mein nächstes Ziel. Und der Zettel riecht tatsächlich nach Kuchen."]] },
      { id: "werkzeugwand", ort: "werkstatt", x: 24, y: 27, r: 6, extra: true, text: [["noir", 1, "An der Werkzeugwand fehlt ein Tortenheber. Wer braucht um Mitternacht einen Tortenheber?"]], setzt: "tortenheber" },
      { id: "melodie", ort: "theater", ab: 1, x: 58, y: 44, r: 8, icon: "🎵", gr: 2, gibt: "hinweis2",
        text: [["noir", 0, "Auf der Bühne steht eine Spieldose. Sie spielt eine Melodie aus Geräuschen."], ["cc", 1, "Spiel sie nach! Dann passiert etwas. Glaube ich."]],
        raetsel: { typ: "ton", titel: "Botschaft 2: Die Melodie", folge: [3, 0, 1, 0, 2, 3] },
        nachher: [["erz", 0, "Die Spieldose klickt. Ein Zettel fällt heraus: «Bibliothek. Regal mit der Leiter.»"]] },
      { id: "liste", ort: "bibliothek", ab: 2, x: 50.4, y: 47, r: 6, icon: "📋", gr: 2, gibt: "wer_schrieb",
        text: [["gs", 0, "Hier ist meine Liste. Sie ist … ein Rätsel. Ich wollte es dir nicht zu leicht machen."]],
        raetsel: { typ: "gitter", titel: "Wer schrieb welche Botschaft?", kat: "Botschaft", zeilen: ["Biscoff Break", "Charming Churro", "Gold Standard", "Dough Vinci"], spalten: ["Zahlencode", "Melodie", "Bücherrätsel", "Graffiti"],
          hinweise: ["Wer die Melodie gemacht hat, singt jeden Tag auf der Bühne.", "Dough Vinci hat keine Zahlen geschrieben und kein Rätsel gebastelt.", "Gold Standard hat das Bücherrätsel gemacht. Ordentlich, mit Inhaltsverzeichnis.", "Biscoff Break hat etwas geschrieben, das man nicht singen kann."],
          loesung: [0, 1, 2, 3] },
        nachher: [["noir", 3, "Biscoff, Charming Churro, Gold Standard, Dough Vinci. Jede Botschaft von einem anderen Freund."]] },
      { id: "regal", ort: "bibliothek", ab: 2, x: 68.4, y: 38, r: 7, icon: "📕", gr: 1.8, gibt: "hinweis3",
        text: [["noir", 0, "Im Regal bei der Leiter steckt ein zerrissener Zettel zwischen zwei Büchern."]],
        raetsel: { typ: "zettel", titel: "Botschaft 3", zeilen: ["Komm um Mitternacht", "zum Festplatz.", "Allein. Oder nicht."], spalten: 3, reihen: 3, seed: 88, tinte: "#9C2B63" },
        nachher: [["noir", 2, "«Komm um Mitternacht zum Festplatz. Allein. Oder nicht.» Das ist entweder eine Falle. Oder …"]] },
      { id: "schatten", ort: "promenade", ab: 3, x: 62, y: 70, r: 10, icon: "👤", gr: 2.6, gibt: "gestalt",
        text: [["noir", 2, "Da! Eine Gestalt mit etwas Grossem, Rundem. Sie geht Richtung Festplatz. Ich folge ihr, ohne gesehen zu werden."]],
        raetsel: { typ: "beschatten", titel: "Beschatten", figur: "dough-vinci-seite", bild: "ort-promenade", wer: "die Gestalt", laenge: 90 },
        nachher: [["noir", 3, "Die Gestalt ist … Dough Vinci. Mit einer Torte. Mit Kerzen."], ["noir", 2, "Er hat mich nicht gesehen. Glaube ich."]] }
    ],
    schritte: [
      { titel: "Klappern in der Werkstatt", ort: "werkstatt", ziel: "Biscoff ist in der Werkstatt. Lass dir helfen und finde die erste Botschaft.", fertig: ["h_bb", "b:a_bb", "b:hinweis1"],
        tipp: [{ wenn: "h_bb", t: "Sprich mit Biscoff Break." }, { wenn: "b:a_bb", t: "Frag Biscoff, ob ihm etwas aufgefallen ist." }, { t: "Rechts unten steht eine Zahnrad-Kiste." }] },
      { titel: "Licht im Theater", ort: "theater", ziel: "Im Theater brennt Licht. Charming Churro hilft dir mit der Melodie.", fertig: ["h_cc", "b:hinweis2"],
        start: [["noir", 0, "Die erste Botschaft sagt: Theater. Ich gehe hin."]], tipp: [{ wenn: "h_cc", t: "Sprich mit Charming Churro." }, { t: "Auf der Bühne steht eine Spieldose." }] },
      { titel: "Die Bibliothek", ort: "bibliothek", ziel: "Gold Standard wartet mit einer Liste. Finde heraus, wer welche Botschaft geschrieben hat, und such im Regal bei der Leiter.",
        fertig: ["h_gs", "b:wer_schrieb", "b:hinweis3"],
        tipp: [{ wenn: "h_gs", t: "Sprich mit Gold Standard." }, { wenn: "b:wer_schrieb", t: "Gold Standards Liste liegt auf dem Tisch." }, { t: "Das Regal mit der Leiter steht rechts." }] },
      { titel: "Schatten auf der Promenade", ort: "promenade", ziel: "Verbinde an der Wand, was die Botschaften gemeinsam haben. Dann folge der Gestalt auf der Promenade.",
        start: [["noir", 0, "Auf dem Weg zum Festplatz komme ich an der Promenade vorbei. Da bewegt sich etwas."]],
        fertig: ["b:zusammen", "b:gestalt"],
        tipp: [{ wenn: "b:zusammen", t: "An der Wand: «Wer schrieb was?» und Biscoffs Beobachtung über den Kuchen." }, { t: "Auf der Promenade ist eine Gestalt. Halte die Leertaste, um ihr zu folgen, und lass los, wenn sie sich umdreht." }] },
      { titel: "Die Auflösung", ort: "festplatz", ziel: "Mitternacht auf dem Festplatz. Wer steckt hinter Operation Mitternacht (⚖️ Auflösen)?", anklage: true,
        start: [["erz", 0, "Mitternacht. Der Festplatz ist dunkel. Zu dunkel."]],
        tipp: "Es war nicht einer. Zeig, wer welche Botschaft geschrieben hat." }
    ],
    links: [
      { a: "wer_schrieb", b: "a_bb", gibt: "zusammen", text: [["noir", 2, "Jede Botschaft kam von einem anderen Freund. Und alle Zettel riechen nach Kuchen."], ["noir", 3, "Sie stecken alle zusammen dahinter. Aber warum?"]] },
      { a: "gestalt", b: "hinweis3", gibt: null, text: [["noir", 2, "Eine Torte. Mitternacht. Der Festplatz. Ich habe einen Verdacht. Einen sehr seltsamen Verdacht."]] }
    ],
    anklage: {
      frage: "Wer steckt hinter Operation Mitternacht?",
      optionen: [
        { t: "Dough Vinci ganz allein.", f: "Dough Vinci hat nur das Graffiti gemacht. Die anderen Botschaften kamen von anderen." },
        { t: "Biscoff Break ganz allein.", f: "Biscoff kann sich nicht einmal einen Code merken. Er hatte Hilfe." },
        { t: "Ein Meisterdieb aus einer anderen Stadt.", f: "Eine interessante Theorie. Aber Meisterdiebe riechen selten nach Kuchen." },
        { t: "Alle meine Freunde zusammen." }
      ],
      richtig: 3, alle: ["wer_schrieb"], eins: ["a_bb", "gestalt", "zusammen", "hinweis3"]
    },
    ende: {
      deko: "party",
      zeilen: [
        ["erz", 0, "Die Lichterkette geht an. An der Festwand leuchtet ein riesiges Graffiti: «DANKE, CHOC NOIR!»"],
        ["gs", 1, "Überraschung!"],
        ["cc", 1, "Du passt immer auf uns auf. Heute passen wir auf dich auf."],
        ["dv", 4, "Ich habe die Wand gemalt. Mit Erlaubnis. Diesmal."],
        ["bb", 1, "Und ich habe die Torte nicht fallen lassen! … Fast nicht."],
        ["sh", 1, "Jeder braucht mal jemanden, der an ihn denkt. Auch du."],
        ["noir", 3, "… Ich bin sprachlos. Das kommt in meinen Akten selten vor."],
        ["noir", 2, "Ich dachte, ich muss alles allein lösen. Aber heute Nacht hat jeder von euch etwas gefunden, das ich allein nicht gefunden hätte."],
        ["noir", 1, "Fall abgeschlossen. Und diesmal bleibe ich zur Feier."]],
      fazit: "Der beste Detektiv der Stadt ist nicht allein. Er hat Freunde."
    }
  }
  ];
})();
