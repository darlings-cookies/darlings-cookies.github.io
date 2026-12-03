/* =====================================================================
   DARLINGS – «Dough Vinci – The Art of Chaos»: the story

   Eight chapters with 77 challenges. Each challenge: { id, titel, t
   (technique, see DV.T), p (its settings), vor / nach (conversations),
   gibt (a tool for the art case) }. Stars reveal the secret masterpieces.
   The next chapter opens when 7 of 10 challenges of a chapter are done.
   ===================================================================== */
(function () {
  "use strict";
  var DV = window.DV;

  /* The twelve tools in Dough Vinci's art case. */
  DV.WERKZEUGE = [
    { id: "farbtopf", name: "Farbtopf", bild: "topf-rot", text: "Für Kleckse. Im freien Malen wirft er dicke Farbkleckse." },
    { id: "pinsel", name: "Pinsel", bild: "pinsel-rund", text: "Der Klassiker: für feine Linien im freien Malen." },
    { id: "schwamm", name: "Schwamm", bild: "schwamm", text: "Wischt weg, was nicht gefällt. Beim Restaurieren entfernt er Schmutz." },
    { id: "farbkanone", name: "Farbkanone", bild: "roller-gross", text: "Im Museum werden die Zielkreise grösser. Im freien Malen: riesige Kleckse." },
    { id: "farbroller", name: "Farbroller", bild: "roller-sterne", text: "Im Tupfbild tupft der Pinsel neun Punkte auf einmal. Im freien Malen: breite Streifen." },
    { id: "projektor", name: "Projektor", bild: "scheinwerfer", text: "Zeigt Vorlagen deutlicher: Tupfbild, Spraylinien, Spiegelbild und versteckte Schäden." },
    { id: "spraydose", name: "Spraydose", bild: "dose-2", text: "Für Wände in der Stadt und weiche Nebel im freien Malen." },
    { id: "schablonen", name: "Schablonen", bild: "schablone-stern", text: "Stempelt Formen. Im freien Malen wählst du die Form mit einem zweiten Druck aufs Werkzeug." },
    { id: "spritzpinsel", name: "Spritzpinsel", bild: "pinsel-faecher", text: "Spritzt feine Tropfen. Beim Sprühen wird der Strahl schmaler und genauer." },
    { id: "mosaikset", name: "Mosaikset", bild: "pastell", text: "Zeigt beim Mosaik, wo oben ist. Im freien Malen: bunte Mosaiksteine." },
    { id: "spachtel", name: "Spachtel", bild: "spachtel2", text: "Füllt Risse in alten Bildern. Im freien Malen: dicke, raue Farbe." },
    { id: "meisterpinsel", name: "Meisterpinsel", bild: "pinsel-breit", text: "Malt in allen Farben des Regenbogens. Nur für echte Meister." }
  ];
  DV.werkzeug = function (id) { for (var i = 0; i < DV.WERKZEUGE.length; i++) if (DV.WERKZEUGE[i].id === id) return DV.WERKZEUGE[i]; return null; };

  /* The museum paintings by number (see js/spiel-dough-vinci.js). */
  var B = { monalisa: 0, sternennacht: 1, schrei: 2, welle: 3, perle: 4, sonnenblumen: 5, gothic: 6, zimmer: 7, adam: 8, kuss: 9, jatte: 10, babel: 11, nachtwache: 12, wanderer: 13, seerosen: 14 };
  DV.BNR = B;
  function file(name) { return window.DVKlassik ? window.DVKlassik.bilder[B[name]].file : name + ".webp"; }

  var K = [];
  DV.KAPITEL = K;

  /* ---------- 1 · Nachts im Museum ---------- */
  K.push({ nr: 1, titel: "Nachts im Museum", bild: "ort-klassik", licht: "nacht", text: "Die berühmtesten Bilder der Welt hängen im Museum. Dough Vinci findet: Sie könnten noch besser werden.",
    liste: [
      { id: "1-1", titel: "Die erste Nacht", t: "aktion", p: { bild: B.monalisa, sekunden: 90 },
        vor: [["erz", "", "Zürich, kurz vor Mitternacht. Im Museum ist es still. Fast."], ["dv", "schleicht", "Psst. Die Mona Lisa lächelt seit 500 Jahren gleich. Zeit für etwas Neues."], ["cn", "lampe", "Hm? War da ein Geräusch?"]],
        nach: [["dv", "jubelt", "Sonnenbrille, Clownnase, neuer Hut. Leonardo wäre stolz."], ["cn", "grummel", "Wer war das?! Und warum lächelt sie jetzt noch mehr?"]] },
      { id: "1-2", titel: "Wirbel am Himmel", t: "aktion", p: { bild: B.sternennacht, sekunden: 90 },
        vor: [["dv", "palette", "Van Gogh hat den Himmel wirbeln lassen. Ich lasse ihn tanzen!"]], nach: [["dv", "spritzer", "Ein Himmel muss nicht einfach blau sein!"]] },
      { id: "1-3", titel: "Der Schrei", t: "aktion", p: { bild: B.schrei, sekunden: 90 },
        vor: [["dv", "idee", "Der arme Kerl schreit. Vielleicht, weil sein Bild so wenig Pink hat?"]], nach: [["cn", "stirn", "So schaue ich, wenn ich seine Werke entdecke."]] },
      { id: "1-4", titel: "Die grosse Welle", t: "aktion", p: { bild: B.welle, sekunden: 90 }, gibt: "schwamm",
        vor: [["dv", "palette", "Diese Welle braucht eindeutig noch mehr Drama."]],
        nach: [["cn", "notiz", "Notiz: Täter hinterlässt Farbspuren. Sehr viele Farbspuren."], ["dv", "putzt", "Und ich habe einen Schwamm gefunden. Nur für den Notfall."]] },
      { id: "1-5", titel: "Die Patrouille", t: "nacht", p: { bilder: [B.perle], saal: 1, tempo: 0.8, start: 1 },
        vor: [["erz", "", "Neu: Choc Noir macht jetzt Rundgänge durch alle Säle."], ["dv", "versteckt", "Wenn er kommt, verstecke ich mich. Hinter einer Statue, einer Bank, einem Vorhang …"], ["erz", "", "Geh zum Bild mit dem Pinsel-Zeichen und mal es an. Dann zurück zum Ausgang ganz links. Kommt Choc Noir mit seiner Lampe: ↓ zum Verstecken."]],
        nach: [["dv", "jubelt", "Er ist direkt an mir vorbeigelaufen!"], ["cn", "denkt", "Ich hätte schwören können, da war jemand …"]] },
      { id: "1-6", titel: "Ein verdächtiges Geräusch", t: "nacht", p: { bilder: [B.sonnenblumen, B.gothic], saal: 1, tempo: 0.9, laut: true },
        vor: [["erz", "", "Achtung: Ganz harte Würfe (fast volle Kraft) machen Lärm. Dann kommt Choc Noir früher."], ["cn", "funk", "Zentrale? Hier Choc Noir. Ich höre heute Nacht besonders gut."]],
        nach: [["dv", "steht", "Leise werfen ist auch eine Kunst."]] },
      { id: "1-7", titel: "Die Inspektion", t: "nacht", p: { bilder: [B.zimmer, B.kuss], saal: 2, tempo: 1, inspektion: true },
        vor: [["cn", "notiz", "Heute gibt es eine Sonderinspektion. Ohne Vorwarnung."], ["erz", "", "Wenn «!!» erscheint, kommt er gleich. Schnell verstecken!"]],
        nach: [["cn", "alarm", "Leer?! Aber die Bilder sind … bunter."]] },
      { id: "1-8", titel: "Versteckspiel", t: "nacht", p: { bilder: [B.jatte, B.babel, B.wanderer], saal: 2, tempo: 1.15, laut: true },
        vor: [["dv", "schleicht", "Drei Bilder, drei Säle, ein Detektiv. Klingt nach einer guten Nacht."]], nach: [["dv", "jubelt", "Drei Meisterwerke! Und keiner hat's gesehen."]] },
      { id: "1-9", titel: "Die grosse Verfolgung", t: "flucht", p: { laenge: 2600, tempo: 1 },
        vor: [["cn", "alarm", "HAB ICH DICH! Stehen bleiben!"], ["dv", "geht", "Ganz sicher nicht!"], ["erz", "", "Renn! ↑ oder Leertaste: springen. ↓: ducken."]],
        nach: [["cn", "stirn", "Wie ist der über die Bank gekommen?!"]] },
      { id: "1-10", titel: "Von Angesicht zu Angesicht", t: "nacht", p: { bilder: [B.nachtwache, B.seerosen], saal: 3, tempo: 1.1, begegnung: true, laut: true }, gibt: "farbkanone",
        vor: [["erz", "", "Heute steht Choc Noir plötzlich vor dir. Rede dich heraus! Die richtige Antwort bringt dir einen Vorsprung."]],
        nach: [["cn", "zwinkert", "Du bist gut. Aber ich bin besser. Nächstes Mal."], ["dv", "jubelt", "Für so viel Mut gibt's die Farbkanone! Grössere Ziele, grössere Kleckse."]] }
    ] });

  /* ---------- 2 · Der Meister der Farben ---------- */
  K.push({ nr: 2, titel: "Der Meister der Farben", bild: "ort-restaurierung2", text: "Im Farblabor entdeckt Dough Vinci, wie Farben entstehen. Und ein Maler, der nur mit Punkten gemalt hat.",
    liste: [
      { id: "2-1", titel: "Rot und Gelb", t: "farbe", p: { farbe: "Orange" }, vor: [["dv", "mischt", "Rot und Gelb. Was kommt da wohl heraus?"]], nach: [["dv", "jubelt", "Orange! Ich bin ein Genie."]] },
      { id: "2-2", titel: "Grün wie Gras", t: "farbe", p: { farbe: "Grasgrün" }, vor: [["dv", "idee", "Grasgrün hat mehr Gelb als Blau. Glaube ich."]] },
      { id: "2-3", titel: "Lauter Punkte", t: "punkte", p: { bild: file("jatte"), cols: 18, rows: 12, farben: 4 },
        vor: [["dv", "palette", "Georges Seurat hat ein ganzes Bild aus winzigen Punkten gemalt. Zwei Jahre lang!"], ["dv", "idee", "Ich schaffe es schneller."]], nach: [["dv", "spritzer", "Von nah: Punkte. Von weit: ein Sonntag am See. Zauberei!"]] },
      { id: "2-4", titel: "Pfirsich", t: "farbe", p: { farbe: "Pfirsich" }, vor: [["dv", "mischt", "Pfirsich: ein bisschen Rot, ein bisschen Gelb und viel Weiss."]] },
      { id: "2-5", titel: "Seerosen", t: "punkte", p: { bild: file("seerosen"), cols: 20, rows: 13, farben: 4 }, gibt: "farbroller",
        vor: [["dv", "palette", "Monet hat seinen Teich hunderte Male gemalt. Ich tupfe ihn einmal, aber richtig."]], nach: [["dv", "jubelt", "Neu im Künstlerkoffer: der Farbroller! Jetzt tupfe ich neun Punkte auf einmal."]] },
      { id: "2-6", titel: "Türkis", t: "farbe", p: { farbe: "Türkis" }, vor: [["dv", "mischt", "Türkis ist Blau, das ein bisschen Grün sein möchte."]] },
      { id: "2-7", titel: "Der Spiegel", t: "symmetrie", p: { muster: "schmetterling" }, vor: [["dv", "idee", "Ein Schmetterling ist links und rechts gleich. Fast wie ein Spiegel."]] },
      { id: "2-8", titel: "Sonnenblumen", t: "punkte", p: { bild: file("sonnenblumen"), cols: 20, rows: 14, farben: 5 }, vor: [["dv", "palette", "Gelb auf Gelb auf Gelb. Mutig, van Gogh. Gefällt mir."]] },
      { id: "2-9", titel: "Lavendel", t: "farbe", p: { farbe: "Lavendel" }, vor: [["dv", "mischt", "Lavendel ist Violett mit viel Licht."]] },
      { id: "2-10", titel: "Die Nacht aus Punkten", t: "punkte", p: { bild: file("sternennacht"), cols: 22, rows: 14, farben: 5 }, gibt: "projektor",
        vor: [["dv", "idee", "Die Sternennacht aus lauter Punkten. Das wird mein Meisterstück!"]], nach: [["dv", "jubelt", "Für den Meister der Farben: ein Projektor! Er zeigt Vorlagen viel deutlicher."]] }
    ] });

  /* ---------- 3 · Zürich braucht Farbe ---------- */
  K.push({ nr: 3, titel: "Zürich braucht Farbe", bild: "../images/spiel/sh/ort-promenade.webp", text: "Die Stadt erlaubt Dough Vinci, ein paar Wände zu bemalen. Ganz offiziell. Mit Erlaubnis!",
    liste: [
      { id: "3-1", titel: "Die erste Wand", t: "spray", p: { formen: ["stern"], farbe: "Himbeere", wand: "promenade" }, gibt: "spraydose",
        vor: [["gs", "", "Dough Vinci! Die Stadt hat dir eine Wand an der Limmat erlaubt. Eine. Nur die mit dem grünen Schild."], ["dv", "sprueht", "Eine ist ein Anfang."]], nach: [["dv", "jubelt", "Eine Spraydose für den Koffer! Ab jetzt sprühe ich auch im freien Malen."]] },
      { id: "3-2", titel: "Herz und Welle", t: "spray", p: { formen: ["herz", "welle"], farbe: "Rot", wand: "promenade", dose: 7 } },
      { id: "3-3", titel: "Die Theaterwand", t: "spray", p: { formen: ["krone", "blitz"], farbe: "Violett", wand: "theater", dose: 4 },
        vor: [["cc", "", "Darling! Meine Theaterwand braucht Glanz! Eine Krone, bitte. Und einen Blitz, für den grossen Auftritt."]] },
      { id: "3-4", titel: "Schablonen", t: "schablone", p: { wand: "promenade", ziele: [{ s: "herz", x: 0.3, y: 0.45, farbe: "Rot" }, { s: "stern", x: 0.7, y: 0.5, rot: 45, farbe: "Gelb" }] }, gibt: "schablonen",
        vor: [["dv", "palette", "Mit Schablonen geht's schneller: hinlegen, drehen, sprühen."]], nach: [["dv", "jubelt", "Die Schablonen kommen in den Koffer!"]] },
      { id: "3-5", titel: "Der Festplatz", t: "schablone", p: { wand: "festplatz", ziele: [{ s: "krone", x: 0.25, y: 0.35, farbe: "Gold" }, { s: "pfote", x: 0.72, y: 0.3, rot: 315, farbe: "Braun" }, { s: "smiley", x: 0.5, y: 0.72, farbe: "Orange" }] },
        vor: [["bb", "", "Ich hab die Wand schon mal abgestaubt! Mit Kaffee. Aus Versehen."]] },
      { id: "3-6", titel: "Die Unterschrift", t: "spray", p: { formen: ["dv", "spirale"], farbe: "Türkis", wand: "cafe", dose: 2 },
        vor: [["gs", "", "Eine Wand im Café darfst du gestalten. Aber ordentlich, bitte."], ["dv", "idee", "Ordentlich chaotisch. Mit Unterschrift."]] },
      { id: "3-7", titel: "Schmetterlinge", t: "schablone", p: { wand: "theater", ziele: [{ s: "schmetterling", x: 0.25, y: 0.3, rot: 315, farbe: "Lavendel" }, { s: "blume", x: 0.72, y: 0.32, farbe: "Himbeere" }, { s: "funkeln", x: 0.5, y: 0.7, rot: 45, farbe: "Gelb" }] } },
      { id: "3-8", titel: "Sonne über der Stadt", t: "spray", p: { formen: ["sonne", "haus"], farbe: "Sonnenorange", wand: "cafe", licht: "abend", dose: 3 } },
      { id: "3-9", titel: "Das Wandbild am Abend", t: "schablone", p: { wand: "festplatz", licht: "abend", ziele: [{ s: "stadt", x: 0.5, y: 0.74, g: 200, farbe: "Nachtblau" }, { s: "sternschnuppe", x: 0.26, y: 0.26, farbe: "Gelb" }, { s: "regenbogen", x: 0.72, y: 0.3, farbe: "Himmelblau" }, { s: "herzen", x: 0.24, y: 0.52, rot: 45, farbe: "Rosa" }, { s: "blitz", x: 0.82, y: 0.6, rot: 90, farbe: "Orange" }] }, gibt: "spritzpinsel",
        vor: [["sh", "", "Darf ich zuschauen? Ich bin ganz leise."], ["dv", "palette", "Du darfst sogar die Farben aussuchen. Rosa für die Herzen?"]],
        nach: [["sh", "", "Das ist das schönste Wandbild von ganz Zürich!"], ["dv", "jubelt", "Mit dem Spritzpinsel sprühe ich jetzt noch genauer."]] }
    ] });

  /* ---------- 4 · Das kreative Chaos ---------- */
  K.push({ nr: 4, titel: "Das kreative Chaos", bild: "../images/spiel/cn/ort-atelier.webp", text: "Im Atelier ist ein Bilderstapel umgefallen. Zerrissen, verdreht, durcheinander. Perfekt für neue Ideen.",
    liste: [
      { id: "4-1", titel: "Zerrissen", t: "collage", p: { bild: file("kuss"), n: 3, m: 2 }, vor: [["bb", "", "Ich bin nur kurz über den Stapel gestolpert. Ehrlich."], ["dv", "idee", "Zerrissen ist nicht kaputt. Zerrissen ist Collage!"]] },
      { id: "4-2", titel: "Verdreht", t: "mosaik", p: { bild: file("schrei"), n: 3, m: 3 } },
      { id: "4-3", titel: "Die Maske", t: "symmetrie", p: { muster: "maske" }, vor: [["dv", "palette", "Ein Porträt von Choc Noir. Er muss es ja nicht wissen."]] },
      { id: "4-4", titel: "Das Zimmer", t: "collage", p: { bild: file("zimmer"), n: 4, m: 2, seed: 5 } },
      { id: "4-5", titel: "Das Mädchen", t: "mosaik", p: { bild: file("perle"), n: 4, m: 4, seed: 2 }, gibt: "mosaikset", nach: [["dv", "jubelt", "Ein Mosaikset für den Koffer! Ab jetzt zeigt ein gelber Strich, wo oben ist."]] },
      { id: "4-6", titel: "Der Keks", t: "symmetrie", p: { muster: "keks" } },
      { id: "4-7", titel: "American Gothic", t: "collage", p: { bild: file("gothic"), n: 3, m: 3, seed: 7 }, vor: [["dv", "idee", "Die zwei schauen so ernst. Vielleicht, weil ihr Bild in Stücken liegt?"]] },
      { id: "4-8", titel: "Über dem Nebel", t: "mosaik", p: { bild: file("wanderer"), n: 4, m: 3, seed: 4 } },
      { id: "4-9", titel: "Ein Gefühl malen", t: "frei", p: { thema: "Mal ein Gefühl, ohne ein Gesicht zu malen.", form: "quer", min: 30 },
        vor: [["dv", "palette", "Kein Rätsel, keine Regeln. Nur ein Gefühl. Freude? Wut? Kitzel im Bauch?"]], nach: [["dv", "jubelt", "Interessant. Gewagt. Ein bisschen chaotisch. Gefällt mir."]] },
      { id: "4-10", titel: "Die Nachtwache", t: "collage", p: { bild: file("nachtwache"), n: 4, m: 3, seed: 9 }, vor: [["cn", "stolz", "Die Nachtwache. Endlich ein Bild über meinen Beruf."], ["dv", "idee", "In zwölf Stücken."]] }
    ] });

  /* ---------- 5 · Kunst in drei Dimensionen ---------- */
  K.push({ nr: 5, titel: "Kunst in drei Dimensionen", bild: "ort-skulptur", text: "Im Skulpturensaal lernt Dough Vinci: Kunst kann man auch von hinten anschauen. Und vorne gross, hinten klein.",
    liste: [
      { id: "5-1", titel: "Die Säule", t: "skulptur", p: { ziel: ["sockel", "saeule2", "kapitell"], extra: ["steine"] }, vor: [["dv", "idee", "Eine Skulptur ist wie ein Bild, nur zum Rundherumgehen."]] },
      { id: "5-2", titel: "Weit weg", t: "perspektive", p: { modus: "groesse", dinge: ["saeule2", "verhuellt", "sockel"] }, vor: [["dv", "palette", "Je weiter weg, desto kleiner. So sieht's echt aus."]] },
      { id: "5-3", titel: "Modern", t: "skulptur", p: { ziel: ["wuerfel:Rot", "kugel:Gelb", "kegel:Blau"], extra: ["zylinder:Grün", "ring:Gold"] } },
      { id: "5-4", titel: "Der lange Gang", t: "perspektive", p: { modus: "reihe", dinge: ["saeule2", "staffelei", "verhuellt", "kapitell", "steine"] } },
      { id: "5-5", titel: "Kopfstand", t: "skulptur", p: { ziel: ["sockel", "kegel:Türkis^", "kugel:Rot", "ring:Gold"], extra: ["wuerfel:Gelb"] }, vor: [["bb", "", "Ich habe eine Skulptur gebaut! Leider verkehrt herum."], ["dv", "idee", "Verkehrt herum ist manchmal genau richtig. ↑ dreht ein Teil."]] },
      { id: "5-6", titel: "Ganz hinten", t: "perspektive", p: { modus: "groesse", dinge: ["saeule2", "staffelei", "verhuellt", "kapitell", "leiter"] } },
      { id: "5-7", titel: "Nur ein Schatten", t: "skulptur", p: { ziel: ["sockel", "saeule2", "bueste"], extra: ["hand", "verhuellt"], schatten: true }, vor: [["cn", "lupe", "Die Büste ist verschwunden. Nur ihr Schatten an der Wand ist noch da."], ["dv", "palette", "Dann bauen wir sie aus dem Schatten nach!"]] },
      { id: "5-8", titel: "Sechs Dinge", t: "perspektive", p: { modus: "reihe", dinge: ["saeule2", "leiter", "verhuellt", "staffelei", "kapitell", "steine"], raum: "ort-gang" } },
      { id: "5-9", titel: "Der Turm", t: "skulptur", p: { ziel: ["sockel", "wuerfel:Türkis", "zylinder:Himbeere", "kugel:Gold", "kegel:Rot^"], extra: ["ring:Violett", "wuerfel:Gelb"], schatten: true }, gibt: "spachtel",
        nach: [["dv", "jubelt", "Ein Spachtel für den Koffer! Ich glaube, den brauche ich bald."]] }
    ] });

  /* ---------- 6 · Die verlorenen Meisterwerke ---------- */
  K.push({ nr: 6, titel: "Die verlorenen Meisterwerke", bild: "ort-restaurierung", text: "Beim Transport wurden Bilder beschädigt. Choc Noir braucht Hilfe. Ausgerechnet von Dough Vinci.",
    liste: [
      { id: "6-1", titel: "Ein Hilferuf", t: "restaurierung", p: { bild: file("monalisa"), schaeden: 4, immer: true },
        vor: [["cn", "arme", "Dough Vinci. Ich muss mit dir reden."], ["dv", "steht", "Ich war's nicht! Diesmal echt nicht."], ["cn", "stirn", "Ich weiss. Die Kiste ist vom Lastwagen gefallen. Die Bilder sind beschädigt. Und du … kennst dich mit Farbe aus."], ["dv", "jubelt", "Choc Noir braucht MEINE Hilfe?"], ["cn", "grummel", "Sag es nicht weiter."]],
        nach: [["cn", "denkt", "… Gute Arbeit."], ["dv", "jubelt", "Wie bitte? Ich hab das nicht gehört!"]] },
      { id: "6-2", titel: "Sonnenblumen mit Flecken", t: "restaurierung", p: { bild: file("sonnenblumen"), schaeden: 5, noir: true, immer: true }, vor: [["cn", "lupe", "Ich suche, du reparierst. Ich zeige dir versteckte Schäden mit meiner Lupe."]] },
      { id: "6-3", titel: "Babel in Stücken", t: "collage", p: { bild: file("babel"), n: 4, m: 3, seed: 3 }, vor: [["cn", "notiz", "Laut Lieferschein war das ein Bild. Jetzt sind es zwölf."]] },
      { id: "6-4", titel: "Die Perle", t: "restaurierung", p: { bild: file("perle"), schaeden: 6, noir: true, immer: true } },
      { id: "6-5", titel: "Ein Blau aus Stein", t: "farbe", p: { farbe: "Nachtblau" }, vor: [["cn", "lupe", "Vermeer machte sein Blau aus einem teuren Stein. Wir haben nur Farbtöpfe."], ["dv", "mischt", "Blau und ein Hauch Schwarz. Das reicht für ein Wunder."]] },
      { id: "6-6", titel: "Der Kuss", t: "restaurierung", p: { bild: file("kuss"), schaeden: 6, immer: true } },
      { id: "6-7", titel: "Seerosen im Mosaik", t: "mosaik", p: { bild: file("seerosen"), n: 4, m: 4, seed: 6 } },
      { id: "6-8", titel: "Die Nachtwache", t: "restaurierung", p: { bild: file("nachtwache"), schaeden: 7, noir: true, immer: true } },
      { id: "6-9", titel: "Der Wanderer", t: "restaurierung", p: { bild: file("wanderer"), schaeden: 7, immer: true } },
      { id: "6-10", titel: "Die Sternennacht", t: "restaurierung", p: { bild: file("sternennacht"), schaeden: 8, noir: true, immer: true },
        vor: [["cn", "arme", "Das letzte Bild. Das wichtigste."]],
        nach: [["cn", "zwinkert", "Wir sind ein gutes Team. Für einen Farbspritzer wie dich."], ["dv", "jubelt", "Und du bist ein guter Detektiv. Für jemanden, der nie malt."], ["cn", "denkt", "… Wer sagt, dass ich nie male?"]] }
    ] });

  /* ---------- 7 · Die grosse Vernissage ---------- */
  var GAL = [
    { file: file("sonnenblumen"), titel: "Sonnenblumen", tags: ["gelb", "blumen"] },
    { file: file("welle"), titel: "Die Welle", tags: ["wasser", "blau", "drama"] },
    { file: file("kuss"), titel: "Der Kuss", tags: ["gold", "liebe"] },
    { file: file("nachtwache"), titel: "Nachtwache", tags: ["nacht", "detektiv"] },
    { file: file("seerosen"), titel: "Seerosen", tags: ["wasser", "blumen", "ruhe"] },
    { file: file("sternennacht"), titel: "Sternennacht", tags: ["nacht", "blau"] },
    { file: file("jatte"), titel: "Sonntag", tags: ["sonntag", "ruhe", "punkte"] },
    { file: file("schrei"), titel: "Der Schrei", tags: ["drama", "gefuehl"] }
  ];
  K.push({ nr: 7, titel: "Die grosse Vernissage", bild: "ort-bankett", licht: "abend", text: "Dough Vinci darf seine eigene Ausstellung machen. Und alle DARLINGS wollen ein Bild von ihm.",
    liste: [
      { id: "7-1", titel: "Bilder aufhängen", t: "ausstellung", p: { gaeste: [{ who: "gs", wunsch: "Etwas mit Gold, bitte!", tag: "gold" }, { who: "bb", wunsch: "Was Gemütliches. Wie ein Sonntag.", tag: "sonntag" }, { who: "cn", wunsch: "Etwas Nächtliches. Mit Wache.", tag: "detektiv" }], bilder: GAL.slice(0, 7) },
        vor: [["dv", "palette", "Meine erste eigene Ausstellung! Jeder Gast soll sein Lieblingsbild finden."]] },
      { id: "7-2", titel: "Auftrag: Das Café-Wappen", t: "symmetrie", p: { muster: "krone", wappen: true }, auftrag: "gs",
        vor: [["gs", "", "Ich brauche ein Wappen für meine Speisekarte. Perfekt symmetrisch. Bitte keine Kleckse."], ["dv", "idee", "Keine Kleckse. Ich versuche es. Ehrlich."]], nach: [["gs", "", "Perfekt! Fast so ordentlich wie ich."], ["gs", "", "Ab heute steht es auf jeder Speisekarte in meinem Café. Schau mal in meinem Spiel nach!"]] },
      { id: "7-3", titel: "Auftrag: Biscoffs Tasse", t: "spray", p: { formen: ["tasse", "herz"], farbe: "Karamell", wand: "cafe", dose: 1 }, auftrag: "bb",
        vor: [["bb", "", "Kannst du mir eine Traumtasse malen? Mit einem Herz drauf. Und vielleicht ohne Sprung."]], nach: [["bb", "", "Die ist ja noch schöner als meine echte! Die zerbreche ich nie. Wahrscheinlich."]] },
      { id: "7-4", titel: "Auftrag: Das Detektivporträt", t: "punkte", p: { bild: file("nachtwache"), cols: 20, rows: 13, farben: 3 }, auftrag: "cn",
        vor: [["cn", "arme", "Für mein Büro. Ein Bild. Aber nur drei Farben. Und nichts Pinkes."], ["dv", "spritzer", "Nur drei Farben?! Das ist … eine Herausforderung. Angenommen!"]], nach: [["cn", "stolz", "Dunkel, ernst, geheimnisvoll. Wie ich."]] },
      { id: "7-5", titel: "Auftrag: Ein Bild für Churro", t: "frei", p: { thema: "Mal für Charming Churro, wie toll sie tanzt.", form: "herz", min: 30 }, auftrag: "sh",
        vor: [["sh", "", "Ich möchte Charming Churro etwas schenken. Ein Bild. Aber ich kann nicht so gut malen …"], ["dv", "palette", "Du sagst mir, was du fühlst. Ich male es. Und du malst mit!"]], nach: [["sh", "", "Sie wird es lieben!"]] },
      { id: "7-6", titel: "Auftrag: Das Theaterplakat", t: "schablone", p: { wand: "theater", ziele: [{ s: "stern", x: 0.5, y: 0.3, g: 170, farbe: "Gold" }, { s: "herzen", x: 0.25, y: 0.62, farbe: "Himbeere" }, { s: "funkeln", x: 0.76, y: 0.62, farbe: "Türkis" }, { s: "blitz", x: 0.8, y: 0.25, rot: 45, farbe: "Orange" }] }, auftrag: "cc",
        vor: [["cc", "", "Darling! Mein neues Stück braucht ein Plakat. Knallig! Funkelnd! Wie ich!"]], nach: [["cc", "", "Fabelhaft! Die ganze Stadt wird kommen!"]] },
      { id: "7-7", titel: "Mehr Gäste", t: "ausstellung", p: { gaeste: [{ who: "sh", wunsch: "Etwas über die Liebe …", tag: "liebe" }, { who: "cc", wunsch: "Drama, Darling! Viel Drama!", tag: "drama" }, { who: "bb", wunsch: "Blumen! Ich mag Blumen.", tag: "blumen" }, { who: "cn", wunsch: "Etwas Blaues. Und Nächtliches.", tag: "nacht" }], bilder: GAL, raum: "ort-bankett" } },
      { id: "7-8", titel: "Mein Selbstporträt", t: "frei", p: { thema: "Mal ein Selbstporträt von Dough Vinci. Oder von dir!", form: "hoch", min: 30 } },
      { id: "7-9", titel: "Alle sind da", t: "ausstellung", p: { gaeste: [{ who: "gs", wunsch: "Gold. Immer Gold.", tag: "gold" }, { who: "bb", wunsch: "Wasser, so schön ruhig.", tag: "ruhe" }, { who: "cn", wunsch: "Ein Detektivbild!", tag: "detektiv" }, { who: "sh", wunsch: "Ganz viele Blumen.", tag: "blumen" }, { who: "cc", wunsch: "Ein Bild voller Gefühl!", tag: "gefuehl" }], bilder: GAL, raum: "ort-bankett" } },
      { id: "7-10", titel: "Live-Painting", t: "aktion", p: { bild: B.kuss, sekunden: 90, saal: 2, noir: false },
        vor: [["erz", "", "Zum Schluss der Vernissage: Dough Vinci malt live. Alle schauen zu. Sogar Choc Noir. Er klatscht. Ein bisschen."]], nach: [["cn", "zwinkert", "Ich gebe zu: Das war gut."]] }
    ] });

  /* ---------- 8 · Das ultimative Meisterwerk ---------- */
  K.push({ nr: 8, titel: "Das ultimative Meisterwerk", bild: "ort-festmauer", licht: "abend", text: "Für das DARLINGS-Fest malen alle zusammen ein riesiges Wandbild an der grossen Mauer beim Festplatz. Jeder auf seine Art.",
    liste: [
      { id: "8-1", titel: "Die Sonne", t: "spray", p: { formen: ["sonne"], farbe: "Sonnenorange", wand: "festmauer", dose: 3, helfer: ["gs"] }, vor: [["gs", "pinsel", "Ich habe alles organisiert: 40 Farbtöpfe, 12 Pinsel, 3 Leitern. Alphabetisch sortiert."], ["dv", "jubelt", "Dann fangen wir mit der Sonne an!"]] },
      { id: "8-2", titel: "Sweethearts Herzen", t: "schablone", p: { wand: "festmauer", helfer: ["sh"], ziele: [{ s: "herz", x: 0.3, y: 0.4, farbe: "Rot" }, { s: "herzen", x: 0.7, y: 0.42, rot: 315, farbe: "Rosa" }] }, vor: [["sh", "pinsel", "Darf ich ein Herz beitragen? Oder zwei? Oder drei?"]] },
      { id: "8-3", titel: "Biscoffs Unfall", t: "farbe", p: { farbe: "Keksbraun" }, vor: [["bb", "pinsel", "Ups. Ich habe den Kaffee in den Farbtopf geschüttet."], ["dv", "idee", "Warte! Das ist ja ein wunderschönes Keksbraun. Misch es nochmal, genau so!"]], nach: [["bb", "pinsel", "Ich habe eine neue Technik erfunden! Die Biscoff-Methode."]] },
      { id: "8-4", titel: "Churros Schwung", t: "spray", p: { formen: ["welle", "spirale"], farbe: "Himbeere", wand: "festmauer", licht: "abend", dose: 0, helfer: ["cc"] }, vor: [["cc", "pinsel", "Ein Wandbild braucht Bewegung, Darling! Wie ein Tanz!"]] },
      { id: "8-5", titel: "Die Fest-Skulptur", t: "skulptur", p: { ziel: ["sockel", "wuerfel:Gold", "kugel:Himbeere", "ring:Türkis", "kegel:Orange"], extra: ["zylinder:Grün"], raum: "ort-skulptur2" }, vor: [["cn", "notiz", "Ich prüfe, ob alles sicher steht. Sicherheit geht vor."]] },
      { id: "8-6", titel: "Lampen in die Tiefe", t: "perspektive", p: { modus: "groesse", dinge: ["scheinwerfer", "staffelei", "scheinwerfer", "leiter", "staffelei"], raum: "ort-gang" } },
      { id: "8-7", titel: "Das grosse Bild", t: "schablone", p: { wand: "festmauer", licht: "abend", helfer: ["gs", "bb", "sh", "cc"], ziele: [{ s: "berge", x: 0.5, y: 0.3, g: 210, farbe: "Lavendel" }, { s: "stadt", x: 0.5, y: 0.76, g: 210, farbe: "Nachtblau" }, { s: "sternschnuppe", x: 0.18, y: 0.2, farbe: "Gold" }, { s: "funkeln", x: 0.84, y: 0.2, rot: 45, farbe: "Gelb" }, { s: "herz", x: 0.2, y: 0.55, farbe: "Rot" }, { s: "smiley", x: 0.82, y: 0.55, farbe: "Orange" }] } },
      { id: "8-8", titel: "Choc Noir malt mit", t: "symmetrie", p: { muster: "eule", raum: "ort-festmauer", licht: "abend", partner: "cn" },
        vor: [["cn", "arme", "Ihr seid alle voller Farbe. Das ist … unordentlich."], ["cn", "denkt", "Gib mir einen Pinsel."], ["dv", "jubelt", "WAS?!"], ["cn", "pinsel", "Ich male die linke Seite. Du die rechte. Genau gespiegelt. Ich kontrolliere."]],
        nach: [["dv", "jubelt", "Choc Noir hat gemalt! Das glaubt mir keiner."], ["cn", "pinsel", "Und du erzählst es auch keinem."]] },
      { id: "8-9", titel: "Unser Wandbild", t: "frei", p: { thema: "Das Fest-Wandbild: Mal, was du willst. Alle Werkzeuge sind dabei!", form: "quer", min: 40, alle: true }, gibt: "meisterpinsel",
        vor: [["erz", "", "Der letzte Teil des Wandbilds gehört dir. Ganz frei."], ["dv", "palette", "Kunst heisst nicht, alles richtig zu machen. Kunst heisst, Möglichkeiten zu sehen, wo andere keine sehen."]],
        nach: [["erz", "", "Das Wandbild ist fertig. Alle DARLINGS stehen davor: voller Farbe, müde und glücklich."], ["cn", "pinsel", "Nicht schlecht, Dough Vinci. Gar nicht schlecht."], ["dv", "jubelt", "Für mich: der Meisterpinsel! Er malt in allen Farben des Regenbogens."]] }
    ] });

  var ALL = [];
  K.forEach(function (k) { k.liste.forEach(function (c, i) { c.kap = k.nr; c.nr = i + 1; ALL.push(c); }); });
  DV.CHALLENGES = ALL;
  DV.challenge = function (id) { for (var i = 0; i < ALL.length; i++) if (ALL[i].id === id) return ALL[i]; return null; };
  DV.sterneVon = function (id) { return DV.save.done[id] || 0; };
  DV.sterneKapitel = function (k) { return k.liste.reduce(function (a, c) { return a + DV.sterneVon(c.id); }, 0); };
  DV.geschafftKapitel = function (k) { return k.liste.filter(function (c) { return DV.sterneVon(c.id) > 0; }).length; };
  DV.kapitelOffen = function (nr) {
    if (nr === 1 || DV.ALLE) return true;
    var prev = K[nr - 2];
    return DV.geschafftKapitel(prev) >= Math.min(7, prev.liste.length);
  };
  DV.sterneGesamt = function () { return ALL.reduce(function (a, c) { return a + DV.sterneVon(c.id); }, 0); };

  /* ---------- the secret masterpieces: every star uncovers a piece ---------- */
  DV.MEISTERWERKE = [
    { id: "mw1", titel: "Geheimes Meisterwerk I", kap: [1, 2], n: 5, file: file("seerosen"), name: "Seerosen (Claude Monet)" },
    { id: "mw2", titel: "Geheimes Meisterwerk II", kap: [3, 4], n: 6, file: file("welle"), name: "Die grosse Welle (Katsushika Hokusai)" },
    { id: "mw3", titel: "Geheimes Meisterwerk III", kap: [5, 6], n: 7, file: file("sternennacht"), name: "Sternennacht (Vincent van Gogh)" },
    { id: "mw4", titel: "Das DARLINGS-Wandbild", kap: [7, 8], n: 8, file: null, name: "Das grosse Fest-Wandbild der DARLINGS" }
  ];
  DV.kachelnOffen = function (mw) {
    var s = 0; mw.kap.forEach(function (n) { s += DV.sterneKapitel(K[n - 1]); });
    return Math.min(mw.n * mw.n, s);
  };
  /* The order in which the pieces appear (the same every time). */
  DV.kachelReihe = function (mw) {
    var list = []; for (var i = 0; i < mw.n * mw.n; i++) list.push(i);
    for (var k = list.length - 1; k > 0; k--) { var r = Math.floor(DV.rnd(k * 2.3 + mw.n) * (k + 1)), t = list[k]; list[k] = list[r]; list[r] = t; }
    return list;
  };

  /* ---------- playing one challenge ---------- */
  DV.spiele = function (c, back) {
    var tech = DV.T[c.t];
    DV.say("");
    var vorher = DV.sterneVon(c.id), mw = DV.MEISTERWERKE.filter(function (m) { return m.kap.indexOf(c.kap) !== -1; })[0], kachelnVorher = DV.kachelnOffen(mw);
    function ende(stars) {
      var neu = stars > vorher;
      if (neu) { DV.save.done[c.id] = stars; }
      var extra = [];
      if (stars > 0 && c.gibt && DV.gibWerkzeug(c.gibt)) extra.push("Neues Werkzeug: " + DV.werkzeug(c.gibt).name + "!");
      if (c.auftrag && stars > 0) DV.save.auftraege[c.auftrag] = 1;
      var nk = DV.kachelnOffen(mw) - kachelnVorher;
      if (nk > 0) extra.push(nk === 1 ? "1 neues Teil im geheimen Meisterwerk" : nk + " neue Teile im geheimen Meisterwerk");
      DV.store();
      DV.go(DV.Pause(c));
      DV.result({ stars: stars, title: stars ? (stars === 3 ? "Meisterhaft!" : "Geschafft!") : "Erwischt!", text: stars ? lob(stars) : "Choc Noir war schneller. Versuch es gleich nochmal!", extra: extra, pose: stars ? (stars === 3 ? "dv-jubelt" : "dv-spritzer") : "dv-steht" }, function () {
        if (stars > 0) DV.talk(c.nach || [], back); else back();
      });
    }
    var start = function () {
      if (c.t === "nacht") DV.go(DV.Nacht(c.p, ende));
      else if (c.t === "flucht") DV.go(DV.Flucht(c.p, ende));
      else if (c.t === "frei") DV.go(DV.Freimalen({ thema: c.p.thema, form: c.p.form, min: c.p.min, alle: c.p.alle, auftrag: c.auftrag, titel: c.titel, done: ende }));
      else DV.go(tech(c.p, ende));
    };
    DV.go(DV.Pause(c));
    DV.talk(c.vor || [], start);
  };
  function lob(s) {
    var L3 = ["Ein echtes Meisterwerk!", "Fantastisch! Da staunt sogar Choc Noir.", "Perfekt! Das hänge ich ins Atelier."];
    var L2 = ["Schön gemacht! Mit etwas Übung gibt's drei Sterne.", "Gut! Fast perfekt."];
    var L1 = ["Geschafft! Ein bisschen chaotisch. Gefällt mir trotzdem."];
    var l = s === 3 ? L3 : s === 2 ? L2 : L1;
    return l[Math.floor(Math.random() * l.length)];
  }
  /* A quiet scene behind conversations and results. */
  DV.Pause = function (c) {
    var k = DV.KAPITEL[(c.kap || 1) - 1];
    return { name: "pause", title: c.titel, tasten: { leer: "Weiter" }, noBar: true,
      draw: function (ctx, now) {
        DV.room(ctx, k.bild, k.licht);
        ctx.fillStyle = "rgba(20,8,10,0.3)"; ctx.fillRect(0, 0, 800, 600);
        DV.outline(ctx, "Kapitel " + k.nr + " · " + c.nr + ": " + c.titel, 400, 40, 26, "#FFE14A");
      } };
  };
})();
