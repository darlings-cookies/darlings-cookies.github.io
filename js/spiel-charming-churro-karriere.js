/* =====================================================================
   DARLINGS – «The Charming Churro – Born to Perform»: the career

   Seven chapters with five levels each, the dance moves for the
   «Tanzbuch» and the studio, and what the others say.

   A level:
     song      id of a song (js/spiel-charming-churro-lieder.js), or
     medley    [{ song, form }, …]  several songs without a stop
     marks     extra mechanics per section, e.g. { A: "r", B: "p" }:
                 e echo dance (watch two bars, then dance them again)
                 r call and response (the partner plays every other bar)
                 p partner notes (hearts: you dance them together)
                 g golden notes (hit them exactly: extra points)
                 w Biscoff notes (they swap their lane on the way)
                 f freestyle notes (any key, as long as it is on the beat)
                 u invisible notes (they fade out on the way)
                 o solo (hit all of it for a bonus)
                 (b, a break where the band stops, is written in the song)
     partner   who dances beside her: gs bb dv noir sh, or "alle"
     rufer     who calls in call and response (default: the partner;
               "reihum" = everyone in turn)
     publikum  who watches from the hall
     buehne    probe jazzclub promenade museum theater backstage zimmer see festplatz
     licht     tag abend nacht
     deko      0 to 4, how far the festival is decorated (chapter 7)
     neu       the card that explains something new
     vorher / nachher   what is said: [who, mood 0–3, text]
                        moods: 0 friendly, 1 happy, 2 surprised, 3 doubtful
     zug       the dance move this level unlocks
     zugabe    an encore after a good show: { song, form, bpm }
   ===================================================================== */
(function () {
  "use strict";

  var LEUTE = {
    cc: { name: "Charming Churro", kopf: "charming-churro" },
    gs: { name: "Gold Standard", kopf: "golden-standard", fig: "golden-standard", w: 278 },
    bb: { name: "Biscoff Break", kopf: "biscoff-break", fig: "biscoff-break", w: 286 },
    dv: { name: "Dough Vinci", kopf: "dough-vinci", fig: "dough-vinci", w: 266 },
    noir: { name: "Choc Noir", kopf: "choc-noir", fig: "choc-noir", w: 217 },
    sh: { name: "Sweetheart", posen: ["steht", "jubelt", "erroetet", "besorgt"] },
    erz: { name: "" }
  };

  /* The dance moves. kap: the chapter that brings it (0: she knows it from the start).
     noten: which notes it becomes when a choreography is played as a level
     (lane numbers 0–3; "lang": a long note on that lane). */
  var ZUEGE = [
    { id: "schritt-l", name: "Schritt links", zeichen: "←", text: "Ein eleganter Schritt nach links.", kap: 0, noten: [0] },
    { id: "schritt-r", name: "Schritt rechts", zeichen: "→", text: "Ein eleganter Schritt nach rechts.", kap: 0, noten: [3] },
    { id: "dreh", name: "Cinnamon Spin", zeichen: "↻", text: "Ihre berühmte Zimt-Drehung.", kap: 0, noten: [1, 2] },
    { id: "pose", name: "Bühnenpose", zeichen: "★", text: "Stehen bleiben und strahlen.", kap: 0, noten: { lang: 1 } },
    { id: "sprung", name: "Hüpfer", zeichen: "↑", text: "Ein kleiner, fröhlicher Sprung.", kap: 1, noten: [1] },
    { id: "knicks", name: "Verbeugung", zeichen: "⤵", text: "Eine höfliche Verbeugung zum Publikum.", kap: 1, noten: [2] },
    { id: "zwinker", name: "Augenzwinkern", zeichen: "😉", text: "Ein Zwinkern in die erste Reihe.", kap: 1, noten: [2] },
    { id: "huefte", name: "Hüftschwung", zeichen: "∿", text: "Hin und her, ganz locker.", kap: 1, noten: [1] },
    { id: "chacha", name: "Churro Cha-Cha", zeichen: "⇆", text: "Cha-Cha-Cha! Drei schnelle Schritte.", kap: 1, noten: [0, 3] },
    { id: "swingkick", name: "Swing-Kick", zeichen: "↗", text: "Ein Bein fliegt im Swing nach vorn.", kap: 2, noten: [3] },
    { id: "shuffle", name: "Zimt-Shuffle", zeichen: "⋰", text: "Wippen wie im Blues.", kap: 2, noten: [1] },
    { id: "walzer", name: "Goldener Walzer", zeichen: "◌", text: "Eins-zwei-drei, rundherum.", kap: 2, noten: { lang: 2 } },
    { id: "rutscher", name: "Biscoff-Dreher", zeichen: "↺", text: "Falsch herum gedreht und daraus einen Tanz gemacht.", kap: 2, noten: [2, 1] },
    { id: "praezision", name: "Goldrichtig", zeichen: "✓", text: "Ein Schritt, auf den Punkt genau.", kap: 2, noten: [1] },
    { id: "funk", name: "Cookie-Funk", zeichen: "✌", text: "Schultern hoch, Schultern runter.", kap: 3, noten: [2] },
    { id: "freeze", name: "Freeze", zeichen: "❄", text: "Mitten in der Bewegung einfrieren.", kap: 3, noten: { lang: 2 } },
    { id: "drehsprung", name: "Drehsprung", zeichen: "⟳", text: "Springen und dabei drehen.", kap: 3, noten: [0, 2] },
    { id: "welle", name: "Welle", zeichen: "〰", text: "Eine Welle von Kopf bis Fuss.", kap: 3, noten: [1] },
    { id: "farbwirbel", name: "Farbwirbel", zeichen: "🎨", text: "Drehen, bis die Farben fliegen.", kap: 3, noten: [1, 3] },
    { id: "schatten", name: "Schattenschritt", zeichen: "◐", text: "Leise wie ein Schatten.", kap: 4, noten: [0] },
    { id: "pirouette", name: "Pirouette", zeichen: "✺", text: "Zweimal herum auf einem Bein.", kap: 4, noten: [1, 2] },
    { id: "mondgleiter", name: "Mondgleiter", zeichen: "☾", text: "Rückwärts gleiten wie im Mondlicht.", kap: 4, noten: [3] },
    { id: "tango", name: "Midnight Tango", zeichen: "♠", text: "Ganz tief hinunter, dramatische Pause.", kap: 4, noten: { lang: 3 } },
    { id: "spirale", name: "Mitternachtsspirale", zeichen: "🌀", text: "Drehen und dabei klein werden.", kap: 4, noten: [0, 3] },
    { id: "auftritt", name: "Grosser Auftritt", zeichen: "✧", text: "Mit grossen Schritten ins Licht.", kap: 5, noten: [0] },
    { id: "impro", name: "Improvisation", zeichen: "?", text: "Was passiert, passiert. Und es ist schön.", kap: 5, noten: [2] },
    { id: "stern", name: "Sternenpose", zeichen: "✦", text: "Arme hoch, alles glitzert.", kap: 5, noten: { lang: 1 } },
    { id: "wippe", name: "Blues-Wippe", zeichen: "≈", text: "Langsam vor und zurück.", kap: 5, noten: [1] },
    { id: "verbeugung", name: "Grosse Verbeugung", zeichen: "⌒", text: "Danke, liebes Publikum!", kap: 5, noten: { lang: 2 } },
    { id: "herzklopfen", name: "Herzklopfen", zeichen: "♥", text: "Das Herz hüpft mit.", kap: 6, noten: [2] },
    { id: "kuss", name: "Luftkuss", zeichen: "💋", text: "Ein Kuss für alle im Saal.", kap: 6, noten: { lang: 1 } },
    { id: "stolper", name: "Stolperschritt", zeichen: "↯", text: "Gestolpert? Dann wird es eben ein neuer Tanz.", kap: 6, noten: [0, 1] },
    { id: "schweben", name: "Schwebeschritt", zeichen: "☁", text: "So leicht, als würde sie fliegen.", kap: 6, noten: [3] },
    { id: "wiege", name: "Walzerwiege", zeichen: "◠", text: "Sanft hin und her wie ein Boot.", kap: 6, noten: { lang: 2 } },
    { id: "festhuepfer", name: "Festival-Hüpfer", zeichen: "⇈", text: "Zwei Sprünge, so hoch es geht.", kap: 7, noten: [1, 2] },
    { id: "ola", name: "La-Ola", zeichen: "🙌", text: "Arme hoch, und alle machen mit.", kap: 7, noten: [0, 1] },
    { id: "queen", name: "Queen-Pose", zeichen: "👑", text: "Die Pose einer Königin der Bühne.", kap: 7, noten: { lang: 2 } },
    { id: "finale", name: "Grosses Finale", zeichen: "🎉", text: "Drehen, springen, strahlen. Alles auf einmal.", kap: 7, noten: [1, 2] },
    { id: "alle", name: "Verschiedene Schritte", zeichen: "∞", text: "Ein bisschen von allen. Jeder tanzt anders.", kap: 7, noten: [0, 3] }
  ];

  var KAPITEL = [
    { nr: 1, titel: "Die erste Probe", ort: "Probenraum", buehne: "probe", text: "Charming Churros Probenraum. Grundschritte lernen, den Rhythmus finden." },
    { nr: 2, titel: "Cinnamon Jazz Club", ort: "Gold Standards Café", buehne: "jazzclub", text: "Gold Standard macht aus seinem Café einen Jazzclub: Swing, Blues und Walzer." },
    { nr: 3, titel: "Street Dance", ort: "Dough Vincis Wand an der Promenade", buehne: "promenade", text: "Dough Vinci und Biscoff Break machen ein Strassenfest: Funk und Hip-Hop." },
    { nr: 4, titel: "Tango um Mitternacht", ort: "Das Museum bei Nacht", buehne: "museum", text: "Choc Noir ist «undercover» unterwegs. Ein Tango mit grossen Pausen." },
    { nr: 5, titel: "Hinter dem Vorhang", ort: "Das Theater", buehne: "theater", text: "Ihre erste grosse Theatershow: proben, improvisieren, ein Solo wagen." },
    { nr: 6, titel: "Shall we dance?", ort: "Bei Sweetheart", buehne: "zimmer", text: "Sweetheart möchte so gern mit ihr tanzen. Er muss nicht perfekt sein." },
    { nr: 7, titel: "Queen of the Stage", ort: "Der Festplatz in Zürich", buehne: "festplatz", text: "Das grosse DARLINGS-Fest. Alle Stile, alle Freunde, eine Bühne." }
  ];

  var LEVEL = [
    /* ---------------- Chapter 1 ---------------- */
    { id: "1-1", titel: "Erste Schritte", song: "erste", buehne: "probe", licht: "tag", publikum: [], zug: "sprung",
      neu: { titel: "Noten sind Tanzschritte", text: "Kommt eine Note auf der Linie an, drückst du ihre Zahl. Jede Note ist ein Schritt von Charming Churro." },
      vorher: [["cc", 1, "Guten Morgen, Probenraum! Spiegel geputzt, Schleife gerichtet."], ["cc", 0, "Ich träume von der grössten Show, die die DARLINGS je gesehen haben. Aber jede Show beginnt mit einem ersten Schritt."], ["cc", 1, "Also: Musik an!"]],
      nachher: [["cc", 1, "Hast du das gehört? Der Boden hat mitgeklatscht!"]] },
    { id: "1-2", titel: "Im Takt", song: "swing", buehne: "probe", licht: "tag", publikum: [], zug: "knicks",
      neu: { titel: "Posen und Drehungen", text: "Lange Noten sind Posen: Taste gedrückt halten. Zwei Noten zusammen sind eine Drehung: beide Tasten zugleich." },
      vorher: [["cc", 0, "Ein Tanz ist mehr als Schritte. Manchmal bleibt man stehen und strahlt einfach."], ["cc", 1, "Und manchmal dreht man sich, bis die Schleife flattert!"]],
      nachher: [["cc", 1, "Eine Pose, eine Drehung, eine Verbeugung. Ich bin bereit für mehr."]] },
    { id: "1-3", titel: "Spiegeltanz", song: "spiegel", marks: { E: "e", E2: "e" }, buehne: "probe", licht: "tag", publikum: [], zug: "zwinker",
      neu: { titel: "Echo-Tanz", text: "Zuerst tanzt ihr Spiegelbild zwei Takte vor. Schau gut hin! Danach tanzt du sie nach. Die Noten sind dann nur noch Schatten." },
      vorher: [["cc", 2, "Huch! Mein Spiegelbild tanzt ja schon los!"], ["cc", 0, "Gut, Spiegelbild. Zeig mir deine Schritte. Ich mache sie dir nach."]],
      nachher: [["cc", 1, "Ich und mein Spiegelbild: ein perfektes Team."]] },
    { id: "1-4", titel: "Stopp und Los", song: "stopp", buehne: "probe", licht: "tag", publikum: ["sh"], zug: "huefte",
      neu: { titel: "Pausen im Rhythmus", text: "Manchmal hört die Musik plötzlich auf. Dann drückst du nichts und hältst still. Geschafft? Das gibt Extrapunkte." },
      vorher: [["sh", 2, "Oh! Entschuldigung! Ich wollte gar nicht … ich bin nur zufällig vorbeigelaufen."], ["cc", 1, "Sweetheart! Bleib doch! Ich übe gerade Pausen. Die sind schwieriger, als man denkt."], ["sh", 0, "Pausen? Die kann ich gut. Ich stehe oft einfach still da."]],
      nachher: [["sh", 1, "Das war wunderschön! Auch die stillen Stellen."], ["cc", 1, "Danke, Sweetheart. Stille gehört auch zur Musik."]] },
    { id: "1-5", titel: "Die Generalprobe", song: "chacha", buehne: "probe", licht: "abend", publikum: ["gs", "bb", "sh"], zug: "chacha", zugabe: { song: "chacha", form: ["B", "O"], bpm: 6 },
      neu: { titel: "Das Rampenlicht", text: "Stern-Noten füllen das Rampenlicht. Ist es voll, drückst du die Leertaste: 8 Sekunden lang eine Extra-Show mit doppelten Punkten." },
      vorher: [["gs", 1, "Erste Reihe, Mitte! Ich habe extra eine Stoppuhr dabei."], ["bb", 0, "Ich habe Kaffee dabei. Und Kekse. Ups, das bin ja ich."], ["cc", 1, "Mein erstes Publikum! Licht aus, Spot an!"]],
      nachher: [["gs", 1, "Bravo! Das war Weltklasse! Mindestens!"], ["cc", 1, "Danke! Aber wisst ihr was? Ich hätte auch ohne Publikum getanzt. Weil es so Spass macht."]] },

    /* ---------------- Chapter 2 ---------------- */
    { id: "2-1", titel: "Café au Swing", song: "cafe", buehne: "jazzclub", licht: "abend", publikum: ["gs", "bb"], zug: "swingkick",
      neu: { titel: "Swing", text: "Im Swing hüpft jede zweite Note ein bisschen später. Hör auf die Musik und lass dich mitschwingen." },
      vorher: [["gs", 1, "Willkommen im Cinnamon Jazz Club! Gestern noch ein Café, heute ein Jazzclub. Ich habe alles dreimal geputzt."], ["cc", 2, "Gold Standard, das ist ja wunderschön!"], ["gs", 0, "Natürlich. Und du bist der Star des Abends."]],
      nachher: [["bb", 1, "Ich habe so mitgewippt, dass mein Kaffee getanzt hat."]] },
    { id: "2-2", titel: "Zimt-Blues", song: "blues", marks: { A: "r", B: "r", A2: "r" }, partner: "gs", buehne: "jazzclub", licht: "abend", publikum: ["bb", "sh"], zug: "shuffle",
      neu: { titel: "Ruf und Antwort", text: "Gold Standard spielt einen Takt vor, du antwortest im nächsten. Seine Noten sind lila, die musst du nicht drücken." },
      vorher: [["gs", 0, "Im Blues ist es wie bei einem Gespräch. Ich spiele etwas, du antwortest."], ["cc", 1, "Ein Gespräch ohne Worte? Das kann ich!"], ["gs", 1, "Ich weiss. Darum spiele ich auch extra genau."]],
      nachher: [["gs", 1, "Perfekt geantwortet. Na ja, fast perfekt. Aber mit ganz viel Gefühl."]] },
    { id: "2-3", titel: "Sugar Waltz", song: "walzer", buehne: "jazzclub", licht: "abend", publikum: ["gs", "bb", "sh"], zug: "walzer",
      neu: { titel: "Walzer", text: "Ein Walzer zählt bis drei, nicht bis vier: eins-zwei-drei, eins-zwei-drei. Die Taktlinien zeigen es dir." },
      vorher: [["cc", 0, "Eins-zwei-drei, eins-zwei-drei. Ein Walzer ist wie ein Karussell."], ["sh", 3, "Ich kann nur bis zwei tanzen. Dann stolpere ich."], ["cc", 1, "Dann schau mir zu. Vielleicht tanzen wir später zusammen."]],
      nachher: [["sh", 2, "Sie hat «zusammen» gesagt …"]] },
    { id: "2-4", titel: "Biscoff Boogie", song: "boogie", marks: { A: "w", A2: "w" }, partner: "bb", buehne: "jazzclub", licht: "abend", publikum: ["gs", "sh"], zug: "rutscher",
      neu: { titel: "Biscoff-Dreher", text: "Biscoff dreht sich manchmal in die falsche Richtung. Seine Noten wackeln und wechseln unterwegs die Bahn. Schau genau hin!" },
      vorher: [["bb", 1, "Ich tanze mit! Ich kann Boogie! Glaube ich."], ["cc", 0, "Wunderbar! Ein Schritt nach links, dann …"], ["bb", 2, "Ups. Ich bin nach rechts. Ist das schlimm?"], ["cc", 1, "Schlimm? Das ist ein neuer Tanzschritt!"]],
      nachher: [["bb", 1, "Ich habe einen Tanzschritt erfunden! Aus Versehen. Wie immer."]] },
    { id: "2-5", titel: "Golden Ballroom", song: "ballroom", marks: { A: "gp", B: "p", A2: "gp" }, partner: "gs", buehne: "jazzclub", licht: "nacht", publikum: ["bb", "sh", "dv"], zug: "praezision", zugabe: { song: "cafe", form: ["B", "O"], bpm: 8 },
      neu: { titel: "Partnertanz", text: "Herz-Noten tanzt ihr zusammen. Goldene Noten: Triffst du sie ganz genau, gibt es Extrapunkte. Daneben ist auch nicht schlimm." },
      vorher: [["gs", 0, "Darf ich bitten? Ein Ballroom-Tanz. Jeder Schritt auf den Punkt."], ["cc", 1, "Mit Vergnügen! Aber auf den Punkt oder mit Gefühl?"], ["gs", 1, "Beides! Ich bin schliesslich Gold Standard."]],
      nachher: [["gs", 1, "Das war … goldrichtig."], ["cc", 1, "Und es hat Spass gemacht. Das ist das Wichtigste."]] },

    /* ---------------- Chapter 3 ---------------- */
    { id: "3-1", titel: "Cookie Funk", song: "funk", buehne: "promenade", licht: "abend", publikum: ["dv", "bb"], zug: "funk",
      neu: { titel: "Ganze Routinen", text: "Viele Noten hintereinander sind eine ganze Tanzroutine. Alle 8 Treffer in Folge zeigt sie dir eine Extrafigur." },
      vorher: [["dv", 1, "Willkommen an meiner Wand! Die schönste Wand der Stadt. Ich habe sie selbst bemalt."], ["bb", 0, "Und ich habe die Lautsprecher gebracht. Und einen Kaffee. Für die Lautsprecher."], ["cc", 1, "Street Dance an der Promenade! Lasst den Funk los!"]],
      nachher: [["dv", 0, "Nicht schlecht. Fast so gut wie mein Graffiti."]] },
    { id: "3-2", titel: "Paint the Beat", song: "beat", marks: { A: "r", B: "r" }, partner: "dv", buehne: "promenade", licht: "abend", publikum: ["bb", "gs"], zug: "freeze",
      vorher: [["dv", 0, "Ich male einen Beat, und du tanzt ihn nach. Kunst und Tanz. Das wird legendär."], ["cc", 1, "Dann male laut, Dough Vinci!"]],
      nachher: [["dv", 1, "Siehst du? Was alle anderen Tanzen nennen, ist eigentlich Performancekunst."], ["cc", 1, "Dann bin ich jetzt auch eine Künstlerin."]] },
    { id: "3-3", titel: "Crumble Crew", song: "crew", buehne: "promenade", licht: "abend", publikum: ["dv", "bb", "gs"], zug: "drehsprung",
      neu: { titel: "Tempowechsel", text: "Dieser Song wird immer schneller. Die Taktlinien laufen dann dichter. Bleib locker, der Rhythmus nimmt dich mit." },
      vorher: [["bb", 1, "Ich habe am Knopf gedreht. Jetzt wird die Musik immer schneller. Ups."], ["cc", 1, "Schneller? Perfekt. Dann tanzen wir schneller!"]],
      nachher: [["gs", 1, "Ich habe die Zeit gestoppt. Neuer Rekord! Von irgendwas."]] },
    { id: "3-4", titel: "Tanz-Battle", song: "funk", marks: { A: "r", B: "o" }, partner: "bb", buehne: "promenade", licht: "nacht", publikum: ["dv", "gs", "sh"], zug: "welle",
      neu: { titel: "Battle und Solo", text: "Biscoff und du tanzt abwechselnd. Danach kommt dein Solo: Triffst du alle Solo-Noten, gibt es einen grossen Bonus." },
      vorher: [["dv", 0, "Tanz-Battle! Ich bin die Jury. Und ich bin sehr streng. Und sehr kunstverständig."], ["bb", 1, "Ich trete gegen Charming Churro an? Na gut. Ich habe nichts zu verlieren. Ausser meinem Kaffee."], ["cc", 1, "Möge der lustigste Tanz gewinnen!"]],
      nachher: [["dv", 0, "Die Jury hat entschieden: Unentschieden! Ihr wart beide … sehr kunstvoll."], ["bb", 1, "Juhu, ich habe nicht verloren!"]] },
    { id: "3-5", titel: "Farbexplosion", song: "farbe", marks: { B: "fp" }, partner: "dv", buehne: "promenade", licht: "nacht", publikum: ["bb", "gs", "sh"], zug: "farbwirbel", zugabe: { song: "crew", form: ["C", "O"], bpm: 0 },
      neu: { titel: "Freestyle", text: "Bunte Regenbogen-Noten sind Freestyle: Drück irgendeine Taste, Hauptsache im Takt. Du entscheidest, wie du tanzt." },
      vorher: [["dv", 1, "Jetzt das Finale: Farbe in Bewegung! Keine Regeln, nur Kunst."], ["cc", 1, "Keine Regeln? Dann tanze ich, wie ich mich fühle!"]],
      nachher: [["dv", 1, "Das war ein Meisterwerk. Das zweitgrösste nach meinen eigenen."], ["cc", 1, "Ich nehme das als Kompliment!"]] },

    /* ---------------- Chapter 4 ---------------- */
    { id: "4-1", titel: "Noir Jazz", song: "noirjazz", buehne: "museum", licht: "nacht", publikum: ["noir"], zug: "schatten",
      vorher: [["noir", 3, "Charming Churro. Was machst du nachts im Museum?"], ["cc", 1, "Choc Noir! Ich übe. Hier ist es so schön leise und das Echo ist wunderbar."], ["noir", 0, "Hm. Ich bin nur hier, weil ich undercover arbeite. Mach einfach weiter. Ich bin gar nicht da."]],
      nachher: [["noir", 0, "Für das Protokoll: Ich habe nicht mitgewippt. Nur ein bisschen."]] },
    { id: "4-2", titel: "Undercover Swing", song: "undercover", buehne: "museum", licht: "nacht", publikum: ["noir", "dv"], zug: "pirouette",
      neu: { titel: "Dramatische Pausen", text: "Wenn die Musik stoppt, bleibt alles ganz still. Kein Ton, keine Taste. Hältst du still, gibt es Extrapunkte." },
      vorher: [["noir", 3, "Psst! Jemand schleicht durch den Saal. Wahrscheinlich ein gewisser Künstler."], ["dv", 2, "Ich? Ich bewundere nur die Kunst. Nachts. Mit Spraydosen. Rein zufällig."], ["cc", 1, "Dann tanzen wir eben undercover. Immer schön still bei den Pausen!"]],
      nachher: [["noir", 0, "Gut gemacht. Kein einziges Geräusch zu viel."]] },
    { id: "4-3", titel: "Moonlight Groove", song: "mond", marks: { A: "u" }, buehne: "museum", licht: "nacht", publikum: ["noir", "dv"], zug: "mondgleiter",
      neu: { titel: "Unsichtbare Noten", text: "Licht aus! Manche Noten verschwinden auf halbem Weg. Merk dir, wohin sie laufen, und hör auf die Melodie." },
      vorher: [["noir", 0, "Ich mache das Licht aus. Ein Detektiv sieht auch im Dunkeln."], ["cc", 2, "Und eine Tänzerin tanzt auch im Dunkeln! Glaube ich."]],
      nachher: [["noir", 1, "Beeindruckend. Du hast die Schritte gehört, nicht nur gesehen."]] },
    { id: "4-4", titel: "Midnight Tango", song: "tango", marks: { A: "p", B: "p" }, partner: "noir", buehne: "museum", licht: "nacht", publikum: ["dv", "gs"], zug: "tango",
      vorher: [["cc", 0, "Choc Noir, darf ich um diesen Tango bitten?"], ["noir", 3, "Ich tanze nicht. Ich ermittle."], ["cc", 1, "Dann ermittle eben im Tango. Undercover."], ["noir", 0, "… Na gut. Aber nur, weil es die Lage erfordert."]],
      nachher: [["noir", 1, "Fall gelöst. Der Tango war … ausgezeichnet."], ["dv", 1, "Ich habe alles gesehen! Choc Noir kann tanzen!"], ["noir", 3, "Das bleibt unter uns."]] },
    { id: "4-5", titel: "Medley der Nacht", medley: [{ song: "noirjazz", form: ["A"] }, { song: "undercover", form: ["A", "S", "B"] }, { song: "tango", form: ["P", "A", "O"] }], buehne: "museum", licht: "nacht", publikum: ["noir", "dv", "gs"], zug: "spirale", zugabe: { song: "mond", form: ["B", "O"], bpm: 6 },
      neu: { titel: "Medley", text: "Drei Songs hintereinander, ohne Pause. Achte auf die Wechsel: Tempo und Stil ändern sich." },
      vorher: [["noir", 0, "Letzte Runde vor Sonnenaufgang. Drei Lieder, keine Pause."], ["cc", 1, "Ein Medley! Das ist wie ein ganzer Abend in einem Tanz."]],
      nachher: [["noir", 1, "Die Nacht war ein Erfolg. Und kein einziges Bild wurde bemalt."], ["dv", 3, "Noch nicht."]] },

    /* ---------------- Chapter 5 ---------------- */
    { id: "5-1", titel: "Vorhang auf!", song: "vorhang", buehne: "theater", licht: "abend", publikum: ["gs", "sh"], zug: "auftritt",
      vorher: [["cc", 1, "Meine erste grosse Theatershow! Mit Vorhang, Scheinwerfern und allem."], ["gs", 0, "Ich habe einen Plan für die Show gemacht. Auf 17 Seiten."], ["cc", 1, "Wunderbar! Und jetzt: Fanfare!"]],
      nachher: [["gs", 1, "Seite 1 erledigt! Nur noch 16."]] },
    { id: "5-2", titel: "Backstage-Chaos", song: "chaos", marks: { B: "f" }, buehne: "backstage", licht: "abend", publikum: ["bb", "dv"], zug: "impro",
      neu: { titel: "Improvisieren", text: "Hinter der Bühne geht alles drunter und drüber. Bei den Regenbogen-Noten tanzt du frei: Taste egal, Hauptsache im Takt." },
      vorher: [["bb", 2, "Ups. Ich habe die Requisiten vertauscht. Und die Lichter. Und die Musik."], ["cc", 2, "Die Musik auch?"], ["bb", 1, "Aber sie klingt doch toll, oder?"], ["cc", 1, "Weisst du was? Wir improvisieren!"]],
      nachher: [["bb", 1, "Siehst du? Aus Chaos wird Kunst."], ["dv", 3, "Das ist MEIN Satz."]] },
    { id: "5-3", titel: "Sternenregen", song: "sternen", marks: { C: "o" }, buehne: "theater", licht: "nacht", publikum: ["gs", "bb", "sh"], zug: "stern",
      neu: { titel: "Spotlight-Solo", text: "Im Solo gehört die Bühne nur dir. Triffst du alle Solo-Noten, regnet es Sterne und Extrapunkte." },
      vorher: [["cc", 0, "Jetzt kommt mein Solo. Alle Lichter nur auf mich."], ["sh", 0, "Du schaffst das. Ich drücke dir alle Daumen. Ich habe nur zwei, aber die ganz fest."]],
      nachher: [["sh", 1, "Es hat Sterne geregnet! Wirklich!"]] },
    { id: "5-4", titel: "Improvisieren", song: "blues", marks: { B: "f" }, buehne: "backstage", licht: "nacht", publikum: ["gs", "dv"], zug: "wippe",
      vorher: [["gs", 3, "Das steht nicht in meinem Plan. Seite 12: «Blues». Seite 13: «Improvisieren». Wie plant man Improvisieren?"], ["cc", 1, "Gar nicht! Das ist ja das Schöne daran."]],
      nachher: [["gs", 1, "Ich schreibe auf Seite 13: «Einfach machen». Gute Idee!"]] },
    { id: "5-5", titel: "Die Premiere", medley: [{ song: "vorhang", form: ["A"] }, { song: "sternen", form: ["C"] }, { song: "chaos", form: ["A"] }, { song: "vorhang", form: ["A2", "O"] }], marks: { C: "o" }, buehne: "theater", licht: "nacht", publikum: ["gs", "bb", "dv", "noir", "sh"], zug: "verbeugung", zugabe: { song: "sternen", form: ["A", "O"], bpm: 6 },
      neu: { titel: "Zugabe", text: "Gelingt dir eine tolle Show, ruft das Publikum «Zugabe!». Dann darfst du noch einen kurzen Song tanzen." },
      vorher: [["erz", 0, "Premiere! Das ganze Theater ist voll."], ["cc", 0, "Ich bin ein bisschen aufgeregt."], ["noir", 0, "Das ist normal. Plan A: tanzen. Plan B: weitertanzen."], ["cc", 1, "Danke, Choc Noir. Vorhang auf!"]],
      nachher: [["gs", 1, "Bravo! Bravissimo! Brava!"], ["cc", 1, "Ich verbeuge mich. Danke, danke!"]] },

    /* ---------------- Chapter 6 ---------------- */
    { id: "6-1", titel: "Ein bisschen Mut", song: "mut", marks: { B: "p" }, partner: "sh", buehne: "zimmer", licht: "abend", publikum: [], zug: "herzklopfen",
      vorher: [["sh", 2, "Charming Churro … ich wollte dich etwas fragen. Würdest du … also … könntest du mir das Tanzen zeigen?"], ["cc", 1, "Aber natürlich, Sweetheart!"], ["sh", 3, "Ich bin aber gar nicht gut. Ich stolpere bestimmt."], ["cc", 0, "Dann stolpern wir eben zusammen."]],
      nachher: [["sh", 1, "Ich habe getanzt! Mit dir! Mein Herz klopft so laut."]] },
    { id: "6-2", titel: "Herz an Herz", song: "herz", marks: { A: "r", B: "p" }, partner: "sh", buehne: "zimmer", licht: "abend", publikum: [], zug: "kuss",
      vorher: [["cc", 0, "Jetzt führst du! Du tanzt einen Takt vor, ich antworte."], ["sh", 2, "Ich soll führen? Oh je. Oh je, oh je."], ["cc", 1, "Keine Sorge. Es gibt kein Falsch."]],
      nachher: [["sh", 1, "Du hast mir einfach geantwortet. Egal, was ich gemacht habe."], ["cc", 1, "Genau so geht Tanzen."]] },
    { id: "6-3", titel: "Stolpern erlaubt", song: "serenade", marks: { A: "p", B: "p" }, partner: "sh", buehne: "probe", licht: "abend", publikum: ["bb"], zug: "stolper",
      neu: { titel: "Nicht perfekt sein müssen", text: "Verpasst du eine Note, tanzt Charming Churro einfach weiter. Sie improvisiert. Es geht um die Freude, nicht um Perfektion." },
      vorher: [["sh", 3, "Ich bin vorhin über meine eigenen Füsse gestolpert. Alle haben es gesehen."], ["bb", 1, "Ich stolpere jeden Tag! Meistens über meinen Kaffee."], ["cc", 0, "Sweetheart, Tanzen ist nicht perfekt aussehen. Tanzen ist die Musik geniessen."]],
      nachher: [["sh", 1, "Ich bin wieder gestolpert. Und es war trotzdem schön!"], ["cc", 1, "Siehst du? Ein Stolperschritt ist auch ein Schritt."]] },
    { id: "6-4", titel: "Noch ein Tanz", song: "nochmal", marks: { A: "p", B: "pr" }, partner: "sh", buehne: "see", licht: "abend", publikum: ["gs", "bb"], zug: "schweben",
      vorher: [["sh", 0, "Noch einen Tanz? Bitte. Nur noch einen."], ["cc", 1, "So viele du willst, Sweetheart!"]],
      nachher: [["gs", 1, "Ich habe geweint. Nur ganz kurz. Vor Freude."]] },
    { id: "6-5", titel: "Walzer zu zweit", song: "walzer", marks: { A: "p", A2: "p", B: "p" }, partner: "sh", buehne: "see", licht: "nacht", publikum: ["gs", "bb", "dv", "noir"], zug: "wiege", zugabe: { song: "herz", form: ["B", "O"], bpm: 0 },
      vorher: [["sh", 1, "Eins-zwei-drei! Ich kann bis drei tanzen! Ich habe geübt."], ["cc", 1, "Dann zeig es allen. Zusammen."]],
      nachher: [["sh", 1, "Das war der schönste Tanz meines Lebens."], ["cc", 1, "Meiner auch, Sweetheart. Weil du Spass hattest."]] },

    /* ---------------- Chapter 7 ---------------- */
    { id: "7-1", titel: "Der Festplatz erwacht", song: "everybody", marks: { E: "e" }, rufer: "bb", buehne: "festplatz", licht: "tag", deko: 1, publikum: ["gs", "bb"], zug: "festhuepfer",
      vorher: [["erz", 0, "Der Festplatz in Zürich. Heute Abend ist das grosse DARLINGS-Fest. Noch ist alles leer."], ["gs", 1, "Ich hänge die Fähnchen auf! Alle im gleichen Abstand!"], ["bb", 0, "Ich trage die Lautsprecher. Ups. Den hier verkehrt herum."], ["bb", 1, "Schau, mein Aufbau-Tanz! Mach ihn mir nach!"], ["cc", 1, "Mit Vergnügen! Mit jedem Tanz wird der Platz ein bisschen bunter."]],
      nachher: [["cc", 1, "Schaut, die ersten Fähnchen hängen!"]] },
    { id: "7-2", titel: "Alle zusammen", song: "together", marks: { A: "r", B: "r" }, rufer: "reihum", buehne: "festplatz", licht: "abend", deko: 2, publikum: ["gs", "bb", "dv", "noir", "sh"], zug: "ola",
      neu: { titel: "Alle rufen", text: "Jetzt rufen alle der Reihe nach einen Takt, und du antwortest jedem. Jeder hat seinen eigenen Stil." },
      vorher: [["cc", 1, "Probe mit allen! Jeder ruft, ich antworte."], ["dv", 0, "Ich rufe am kunstvollsten."], ["noir", 0, "Ich rufe am leisesten."], ["sh", 2, "Ich rufe … hoffentlich richtig."]],
      nachher: [["bb", 1, "Wir sind ja eine richtige Band!"]] },
    { id: "7-3", titel: "Queen of the Stage", song: "queen", marks: { C: "o" }, buehne: "festplatz", licht: "abend", deko: 3, publikum: ["gs", "bb", "dv", "noir", "sh"], zug: "queen",
      vorher: [["erz", 0, "Die Sonne geht unter. Die Lichterketten leuchten. Der Platz füllt sich."], ["cc", 0, "Das ist mein Lied. Das Lied, von dem ich immer geträumt habe."]],
      nachher: [["gs", 1, "Die Leute jubeln! Hört ihr das?"]] },
    { id: "7-4", titel: "Das grosse Finale", song: "finale", buehne: "festplatz", licht: "nacht", deko: 4, publikum: ["gs", "bb", "dv", "noir", "sh"], zug: "finale",
      vorher: [["cc", 1, "Jetzt alles, was ich gelernt habe: Swing, Tango, Pop. In einem einzigen Song!"], ["noir", 0, "Ich habe einen Plan B, falls etwas schiefgeht."], ["cc", 1, "Ich brauche keinen Plan B. Ich habe Musik."]],
      nachher: [["dv", 1, "Das Feuerwerk passt perfekt zu meinem Graffiti."]] },
    { id: "7-5", titel: "Verschiedene Schritte", medley: [{ song: "together", form: ["B"] }, { song: "everybody", form: ["B"] }, { song: "finale", form: ["P", "A2", "O"] }], marks: { B: "p" }, partner: "alle", buehne: "festplatz", licht: "nacht", deko: 4, publikum: [], zug: "alle", zugabe: { song: "queen", form: ["A", "O"], bpm: 0 },
      neu: { titel: "Alle auf die Bühne", text: "Zum Schluss tanzen alle mit: jeder auf seine Art. Ganz elegant, ganz chaotisch, ganz cool oder ein bisschen schüchtern." },
      vorher: [["cc", 1, "Kommt alle auf die Bühne!"], ["gs", 2, "Wir? Aber wir tanzen doch gar nicht wie du."], ["cc", 1, "Eben! Niemand muss tanzen wie ich, um dazuzugehören."], ["sh", 1, "Dann tanze ich wie ich. Mit Stolpern."]],
      nachher: [["erz", 0, "Und so tanzten alle DARLINGS auf einer Bühne. Jeder anders. Alle zusammen."], ["cc", 1, "Verschiedene Schritte. Ein Rhythmus. Eine Bühne."]] }
  ];

  LEVEL.forEach(function (l) { l.kap = Number(l.id.split("-")[0]); });

  window.ChurroKarriere = { LEUTE: LEUTE, ZUEGE: ZUEGE, KAPITEL: KAPITEL, LEVEL: LEVEL };
})();
