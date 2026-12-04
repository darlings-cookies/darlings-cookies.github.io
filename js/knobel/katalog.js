/* =====================================================================
   Knobelfabrik – the list of rooms, games and stickers
   (shared by knobelfabrik.html and by the Abenteuerpass in welt.html)

   Only READS the Knobelfabrik save "darlings-knobelfabrik-v1" (written by
   js/knobel/kern.js). Nothing is sent anywhere.

   window.KnobelKatalog = {
     KEY        "darlings-knobelfabrik-v1"
     RAEUME     the six training rooms (id, host, title, colour, picture)
     SPIELE     all 36 games (id, raum, nr, titel, kurz, art, icon)
     ARTEN      the kinds of thinking a game practises (names for children)
     raum(id), spiel(id)
     lesen()    the save (or an empty one)
     sticker()  the stickers: [{ id, name, wer, da, text, wie }]
   }

   A game's «art» is only a label for children («Merken», «Rechnen» …),
   never a score or a statement about the child.
   ===================================================================== */
(function () {
  "use strict";

  var KEY = "darlings-knobelfabrik-v1";

  var RAEUME = [
    { id: "gold", nr: 1, host: "golden-standard", hostName: "Gold Standard", titel: "Gedächtnis & Zahlen",
      farbe: "#F2B632", bild: "images/spiel/gs/ort-cafe.webp",
      gruss: "«Willkommen in meinem Denk-Café! Hier wird gemerkt, gezählt und gerechnet. Alles nach Plan!»" },
    { id: "noir", nr: 2, host: "choc-noir", hostName: "Choc Noir", titel: "Aufmerksamkeit & Konzentration",
      farbe: "#5A3A2E", bild: "images/spiel/cn/ort-buero.webp",
      gruss: "«Ein Detektiv sieht alles. Fast alles. Komm rein, aber leise.»" },
    { id: "vinci", nr: 3, host: "dough-vinci", hostName: "Dough Vinci", titel: "Logik & räumliches Denken",
      farbe: "#8FA24B", bild: "images/spiel/cn/ort-atelier.webp",
      gruss: "«Formen! Muster! Spiegelbilder! Willkommen im Atelier der klugen Kleckse.»" },
    { id: "biscoff", nr: 4, host: "biscoff-break", hostName: "Biscoff Break", titel: "Flexibles Denken & Planung",
      farbe: "#D9903A", bild: "images/spiel/cn/ort-werkstatt.webp",
      gruss: "«Hallo! Hier wird getüftelt. Und manchmal auch umgedacht. Meistens beides.»" },
    { id: "churro", nr: 5, host: "charming-churro", hostName: "Charming Churro", titel: "Tempo & Rhythmus",
      farbe: "#D94B3B", bild: "images/spiel/sh/ort-theater.webp",
      gruss: "«Darling! Die Bühne gehört dir. Schauen, hören, im Takt bleiben!»" },
    { id: "sweet", nr: 6, host: "the-sweetheart", hostName: "Sweetheart", titel: "Sprache & soziales Denken",
      farbe: "#F28A3C", bild: "images/spiel/sh/ort-zimmer.webp",
      gruss: "«Schön, dass du da bist. Hier geht es um Wörter. Und darum, wie andere denken.»" }
  ];

  var ARTEN = {
    merken: "Merken", rechnen: "Rechnen", hinschauen: "Genau hinschauen", bremsen: "Bremsen und warten",
    logik: "Logisch denken", raum: "Räumlich denken", umdenken: "Umdenken", planen: "Planen",
    tempo: "Schnell schauen", rhythmus: "Rhythmus", woerter: "Wörter", andere: "Andere verstehen"
  };

  /* All 36 games. A game is playable once its file has called Knobelfabrik.spiel({ id: … }). */
  var S = "images/spiel/";
  var SPIELE = [
    { id: "bestellung", raum: "gold", nr: 1, titel: "Bestellung bitte!", kurz: "Bestellungen merken", art: "merken", icon: S + "gs/dinge/d-tablett.webp" },
    { id: "inventur", raum: "gold", nr: 2, titel: "Keksinventur", kurz: "Kekse in Kisten mitzählen", art: "rechnen", icon: S + "gs/dinge/d-box.webp" },
    { id: "rechenkette", raum: "gold", nr: 3, titel: "Rechenkette", kurz: "Im Kopf weiterrechnen", art: "rechnen", icon: S + "gs/gs-notiz.webp" },
    { id: "rezeptur", raum: "gold", nr: 4, titel: "Die geheime Rezeptur", kurz: "Zutaten in der richtigen Reihenfolge", art: "merken", icon: S + "gs/dinge/glas-mehl.webp" },
    { id: "wowar", raum: "gold", nr: 5, titel: "Wo war das nochmal?", kurz: "Plätze im Regal merken", art: "merken", icon: S + "gs/dinge/deko-regal.webp" },
    { id: "rueckgeld", raum: "gold", nr: 6, titel: "Passendes Rückgeld", kurz: "Mit Franken und Rappen zahlen", art: "rechnen", icon: S + "gs/dinge/deko-kasse.webp" },

    { id: "spurensuche", raum: "noir", nr: 7, titel: "Spurensuche", kurz: "Die richtigen Spuren finden", art: "hinschauen", icon: S + "dv/cn-lupe.webp" },
    { id: "nichtsoschnell", raum: "noir", nr: 8, titel: "Nicht so schnell!", kurz: "Nur beim richtigen Signal drücken", art: "bremsen", icon: S + "dv/cn-alarm.webp" },
    { id: "fingerabdruck", raum: "noir", nr: 9, titel: "Der falsche Fingerabdruck", kurz: "Kleine Unterschiede entdecken", art: "hinschauen", icon: S + "dv/hand.webp" },
    { id: "frischetat", raum: "noir", nr: 10, titel: "Auf frischer Tat", kurz: "Mehrere Kameras im Blick", art: "hinschauen", icon: S + "dv/cn-funk.webp" },
    { id: "aktenwechsel", raum: "noir", nr: 11, titel: "Aktenwechsel", kurz: "Sortieren, wenn die Regel wechselt", art: "umdenken", icon: S + "dv/cn-notiz.webp" },
    { id: "augenblick", raum: "noir", nr: 12, titel: "Der kurze Augenblick", kurz: "Kurz schauen, dann erinnern", art: "merken", icon: S + "dv/auge.webp" },

    { id: "kopfkunst", raum: "vinci", nr: 13, titel: "Kunst auf dem Kopf", kurz: "Gedrehte Bilder erkennen", art: "raum", icon: S + "dv/rahmen-zier.webp" },
    { id: "fehlendesstueck", raum: "vinci", nr: 14, titel: "Das fehlende Stück", kurz: "Muster zu Ende denken", art: "logik", icon: S + "dv/leinwand-sechseck.webp" },
    { id: "spiegelkunst", raum: "vinci", nr: 15, titel: "Spiegelkunst", kurz: "Die andere Hälfte ergänzen", art: "raum", icon: S + "dv/schablone-schmetterling.webp" },
    { id: "farbklecks", raum: "vinci", nr: 16, titel: "Der falsche Farbklecks", kurz: "Was passt nicht dazu?", art: "logik", icon: S + "dv/dv-spritzer.webp" },
    { id: "farbenchaos", raum: "vinci", nr: 17, titel: "Farbenchaos", kurz: "Auf die Farbe achten, nicht auf die Form", art: "bremsen", icon: S + "dv/palette.webp" },
    { id: "meisterwerk", raum: "vinci", nr: 18, titel: "Meisterwerk in Teilen", kurz: "Formen zusammensetzen", art: "raum", icon: S + "dv/staffelei.webp" },

    { id: "allesverdreht", raum: "biscoff", nr: 19, titel: "Alles verdreht", kurz: "Die Maschine sortiert plötzlich anders", art: "umdenken", icon: S + "bb/maschine.webp" },
    { id: "kugelbahn", raum: "biscoff", nr: 20, titel: "Die Kugelbahn", kurz: "Eine Bahn bauen, die ans Ziel führt", art: "planen", icon: S + "sh/ab/murmelbahn-tisch.webp" },
    { id: "tassenchaos", raum: "biscoff", nr: 21, titel: "Tassenchaos", kurz: "Unter welcher Tasse ist es?", art: "merken", icon: S + "gs/dinge/d-togo.webp" },
    { id: "kuerzesterweg", raum: "biscoff", nr: 22, titel: "Der kürzeste Weg", kurz: "Einen guten Weg planen", art: "planen", icon: S + "dv/kiste.webp" },
    { id: "maschinencode", raum: "biscoff", nr: 23, titel: "Maschinen-Code", kurz: "Den Code mit Hinweisen knacken", art: "logik", icon: S + "bb/biscoff-kurbelt.webp" },
    { id: "rueckwaerts", raum: "biscoff", nr: 24, titel: "Rückwärtsgang", kurz: "Reihen rückwärts wiedergeben", art: "merken", icon: S + "bb/biscoff-schraubt.webp" },

    { id: "tanzschritte", raum: "churro", nr: 25, titel: "Tanzschritte", kurz: "Churros Tanz nachmachen", art: "merken", icon: S + "cc/churro-wirbel.webp" },
    { id: "takt", raum: "churro", nr: 26, titel: "Im richtigen Takt", kurz: "Einen Rhythmus nachklopfen", art: "rhythmus", icon: S + "cc/churro-singt-hoch.webp" },
    { id: "spotlight", raum: "churro", nr: 27, titel: "Spotlight", kurz: "Schnell das Richtige erkennen", art: "tempo", icon: S + "dv/scheinwerfer.webp" },
    { id: "buehnenwechsel", raum: "churro", nr: 28, titel: "Bühnenwechsel", kurz: "Neue Signale, neue Regeln", art: "umdenken", icon: S + "cc/churro-sprung.webp" },
    { id: "vorhangauf", raum: "churro", nr: 29, titel: "Vorhang auf", kurz: "Nur auf die richtigen Zeichen reagieren", art: "bremsen", icon: S + "cc/churro-knicks.webp" },
    { id: "doppelauftritt", raum: "churro", nr: 30, titel: "Doppelauftritt", kurz: "Zwei Dinge gleichzeitig", art: "rhythmus", icon: S + "cc/biscoff-tanzt.webp" },

    { id: "wortschatz", raum: "sweet", nr: 31, titel: "Wortschatzkiste", kurz: "Wörter aus Buchstaben bauen", art: "woerter", icon: S + "sh/ab/sh-schreibt.webp" },
    { id: "zwischenzeilen", raum: "sweet", nr: 32, titel: "Zwischen den Zeilen", kurz: "Was kann man daraus schliessen?", art: "woerter", icon: S + "sh/spricht.webp" },
    { id: "woerterverbinden", raum: "sweet", nr: 33, titel: "Wörter verbinden", kurz: "Was haben die Wörter gemeinsam?", art: "woerter", icon: S + "sh/denkt.webp" },
    { id: "geschichte", raum: "sweet", nr: 34, titel: "Die verlorene Geschichte", kurz: "Eine Geschichte ordnen", art: "logik", icon: S + "sh/ab/sh-schreibt-feder.webp" },
    { id: "andereaugen", raum: "sweet", nr: 35, titel: "Mit anderen Augen", kurz: "Wer weiss was?", art: "andere", icon: S + "sh/hoert-zu.webp" },
    { id: "wasnoch", raum: "sweet", nr: 36, titel: "Was könnte noch sein?", kurz: "Mehrere Erklärungen finden", art: "andere", icon: S + "sh/verwirrt.webp" }
  ];
  var NACH_ID = {}, RAUM_ID = {};
  SPIELE.forEach(function (s) { NACH_ID[s.id] = s; });
  RAEUME.forEach(function (r) { RAUM_ID[r.id] = r; });

  function leer() { return { v: 1, spiele: {}, entdeckt: {}, raeume: {}, tage: {}, sticker: {}, zuletzt: [], selbst: 0, geuebt: 0, nochmalSchwer: {}, einst: {} }; }
  function lesen() {
    var o = leer();
    try {
      var raw = JSON.parse(window.localStorage.getItem(KEY) || "null");
      if (raw && typeof raw === "object") Object.keys(o).forEach(function (k) { if (raw[k] !== undefined && raw[k] !== null) o[k] = raw[k]; });
    } catch (e) { /* a broken save counts as empty */ }
    return o;
  }

  /* how many rounds were finished in a room / in a game (any variant) */
  function runden(save, test) {
    var n = 0;
    Object.keys(save.spiele || {}).forEach(function (k) {
      var id = k.split("/")[0], s = NACH_ID[id];
      if (s && test(s)) n += Number(save.spiele[k].runden) || 0;
    });
    return n;
  }
  function verschiedene(save, test) {
    var ids = {};
    Object.keys(save.spiele || {}).forEach(function (k) {
      var id = k.split("/")[0], s = NACH_ID[id];
      if (s && test(s) && Number(save.spiele[k].runden) > 0) ids[id] = true;
    });
    return Object.keys(ids).length;
  }
  function imRaum(r) { return function (s) { return s.raum === r; }; }

  /* The stickers reward trying, exploring and coming back. Never speed, never a ranking. */
  function sticker(save) {
    save = save || lesen();
    var entdeckt = Object.keys(save.entdeckt || {}).length;
    var raeumeBesucht = Object.keys(save.raeume || {}).length;
    var raeumeGespielt = RAEUME.filter(function (r) { return runden(save, imRaum(r.id)) > 0; }).length;
    var alleRunden = runden(save, function () { return true; });
    var tage = Object.keys(save.tage || {}).length;
    var dranbleiber = Object.keys(save.nochmalSchwer || {}).length > 0;
    var liste = [
      { id: "erste", name: "Erste Runde", wer: "", da: alleRunden >= 1,
        text: "Du hast deine erste Runde in der Knobelfabrik gespielt.", wie: "Spiel eine Runde in der Knobelfabrik." },
      { id: "raumreise", name: "Einmal überall", wer: "", da: raeumeBesucht >= 6,
        text: "Du hast alle sechs Trainingsräume besucht.", wie: "Besuch alle sechs Räume in der Knobelfabrik." },
      { id: "gedaechtnis", name: "Gedächtnisdetektiv", wer: "golden-standard", da: verschiedene(save, function (s) { return s.art === "merken"; }) >= 3,
        text: "Du hast drei verschiedene Merk-Spiele ausprobiert.", wie: "Probier drei verschiedene Spiele zum Merken aus." },
      { id: "zahlen", name: "Zahlenfreund", wer: "golden-standard", da: runden(save, function (s) { return s.art === "rechnen"; }) >= 3,
        text: "Drei Runden mit Zahlen. Gold Standard ist begeistert.", wie: "Spiel drei Runden mit Zahlen in Gold Standards Raum." },
      { id: "spuernase", name: "Spürnase", wer: "choc-noir", da: runden(save, imRaum("noir")) >= 3,
        text: "Drei Runden bei Choc Noir. Dir entgeht so schnell nichts.", wie: "Spiel drei Runden in Choc Noirs Raum." },
      { id: "ecke", name: "Um-die-Ecke-Denker", wer: "dough-vinci", da: verschiedene(save, function (s) { return s.art === "logik" || s.art === "raum"; }) >= 3,
        text: "Drei verschiedene Knobel-Spiele mit Mustern und Formen.", wie: "Probier drei verschiedene Logik- oder Formen-Spiele aus." },
      { id: "tueftler", name: "Tüftlerherz", wer: "biscoff-break", da: verschiedene(save, imRaum("biscoff")) >= 2,
        text: "Ausprobieren, umbauen, nochmal versuchen. So tüftelt man!", wie: "Spiel zwei verschiedene Spiele in Biscoffs Werkstatt." },
      { id: "rhythmus", name: "Rhythmusgefühl", wer: "charming-churro", da: runden(save, imRaum("churro")) >= 3,
        text: "Drei Runden auf Churros Bühne. Bravo, Darling!", wie: "Spiel drei Runden auf Churros Bühne." },
      { id: "woerter", name: "Wortentdecker", wer: "the-sweetheart", da: runden(save, function (s) { return s.art === "woerter"; }) >= 2,
        text: "Du hast mit Wörtern geknobelt.", wie: "Spiel zwei Runden mit Wörtern bei Sweetheart." },
      { id: "perspektive", name: "Perspektivenwechsel", wer: "the-sweetheart", da: verschiedene(save, function (s) { return s.art === "andere"; }) >= 1,
        text: "Du hast eine Situation mit anderen Augen angeschaut.", wie: "Spiel «Mit anderen Augen» oder «Was könnte noch sein?»." },
      { id: "dranbleiber", name: "Dranbleiber", wer: "", da: dranbleiber,
        text: "Eine Runde war knifflig, und du bist trotzdem zurückgekommen.", wie: "Spiel ein Spiel nochmal, das beim letzten Mal schwierig war." },
      { id: "selbst", name: "Ich wähle selbst", wer: "", da: (save.selbst || 0) >= 1,
        text: "Du hast selbst bestimmt, ob es leichter oder schwerer sein soll.", wie: "Stell bei einem Spiel selbst «leichter» oder «schwerer» ein." },
      { id: "ueben", name: "Übung macht Spass", wer: "", da: (save.geuebt || 0) >= 3,
        text: "Du hast in Ruhe geübt, ohne dass es zählt.", wie: "Spiel dreimal eine Übungsrunde." },
      { id: "sechs", name: "Sechs Räume, sechs Ideen", wer: "", da: raeumeGespielt >= 6,
        text: "In jedem Raum hast du mindestens eine Runde gespielt.", wie: "Spiel in jedem der sechs Räume eine Runde." },
      { id: "wieder", name: "Schön, dass du wieder da bist", wer: "", da: tage >= 3,
        text: "Du warst an drei verschiedenen Tagen in der Knobelfabrik. Ganz ohne Pflicht.", wie: "Komm an drei verschiedenen Tagen vorbei, wann immer du Lust hast." },
      { id: "neugier", name: "Neugierig", wer: "", da: entdeckt >= 10,
        text: "Zehn verschiedene Spiele entdeckt.", wie: "Entdeck zehn verschiedene Spiele." },
      { id: "alles", name: "Alleskönner? Noch lange nicht!", wer: "", da: entdeckt >= SPIELE.length,
        text: "Alle 36 Spiele entdeckt. Und es gibt immer noch etwas zu lernen.", wie: "Entdeck alle 36 Spiele in der Knobelfabrik." }
    ];
    return liste;
  }

  window.KnobelKatalog = {
    KEY: KEY, RAEUME: RAEUME, SPIELE: SPIELE, ARTEN: ARTEN,
    raum: function (id) { return RAUM_ID[id] || null; },
    spiel: function (id) { return NACH_ID[id] || null; },
    lesen: lesen, leer: leer, sticker: sticker
  };
})();
