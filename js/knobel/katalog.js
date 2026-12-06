/* =====================================================================
   Knobelfabrik – the list of rooms, games and stickers
   (shared by knobelfabrik.html and by the Abenteuerpass in welt.html)

   Only READS the Knobelfabrik save "darlings-knobelfabrik-v1" (written by
   js/knobel/kern.js). Nothing is sent anywhere.

   window.KnobelKatalog = {
     KEY        "darlings-knobelfabrik-v1"
     RAEUME     the six training rooms (id, host, title, colour, picture);
                with window.KNOBEL_LERNRAUM = true (preview page) also room 7,
                the «Schulzimmer» (no host character, areas instead, see LERNRAUM below)
     SPIELE     all 37 games (id, raum, nr, titel, kurz, art, icon)
     ARTEN      the kinds of thinking a game practises (names for children)
     raum(id), spiel(id)
     lesen()    the save (or an empty one)
     sticker()  the stickers: [{ id, name, bild, wer, da, text, wie }] (bild: the painted sticker)
     pose(host, name)  a painted host pose (denkt erklaert jubelt ermutigt wartet)
                or face (neugierig staunt stolz) in images/knobel/figuren/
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
      farbe: "#8FA24B", bild: "images/knobel/orte/raum-atelier.webp",
      gruss: "«Formen! Muster! Spiegelbilder! Willkommen im Atelier der klugen Kleckse.»" },
    { id: "biscoff", nr: 4, host: "biscoff-break", hostName: "Biscoff Break", titel: "Flexibles Denken & Planung",
      farbe: "#D9903A", bild: "images/spiel/cn/ort-werkstatt.webp",
      gruss: "«Hallo! Hier wird getüftelt. Und manchmal auch umgedacht. Meistens beides.»" },
    { id: "churro", nr: 5, host: "charming-churro", hostName: "Charming Churro", titel: "Tempo & Rhythmus",
      farbe: "#D94B3B", bild: "images/knobel/orte/raum-churro.webp",
      gruss: "«Darling! Die Bühne gehört dir. Schauen, hören, im Takt bleiben!»" },
    { id: "sweet", nr: 6, host: "the-sweetheart", hostName: "Sweetheart", titel: "Sprache & soziales Denken",
      farbe: "#F28A3C", bild: "images/knobel/orte/raum-sweetheart.webp",
      gruss: "«Schön, dass du da bist. Hier geht es um Wörter. Und darum, wie andere denken.»" }
  ];

  /* ---------- room 7: the class room (only when the page sets window.KNOBEL_LERNRAUM) ----------
     The working name lives ONLY here (LERNRAUM.name). It has no host character: «host» is a
     neutral painted object (a path under images/ without .webp; hostName stays empty), and
     instead of one station per game it has areas («bereiche»); a game in this room says which
     area it belongs to with «bereich». Later games: { id, raum: "lern", bereich: "mathe", … }. */
  var MIT_LERNRAUM = typeof window !== "undefined" && window.KNOBEL_LERNRAUM === true;
  var LERNRAUM = {
    name: "Schulzimmer",
    id: "lern",
    symbol: "knobel/schulzimmer/tafel"
  };
  /* Colours: brown, yellow and blue stay free for the word types (Nomen brown, Adjektiv yellow,
     Verb blue) in the German games; the room and its areas use teal, red, green and violet. */
  if (MIT_LERNRAUM) RAEUME.push({
    id: LERNRAUM.id, nr: 7, host: LERNRAUM.symbol, ohneHost: true, hostName: "", titel: LERNRAUM.name,
    fokusNeutral: true,          // keyboard focus is a white ring, never yellow (yellow = Adjektiv)
    farbe: "#2E9C8F", bild: "images/knobel/schulzimmer/zimmer.webp",
    gruss: "Willkommen im " + LERNRAUM.name + "!",
    bereiche: [
      { id: "deutsch", titel: "Deutsch", icon: "images/knobel/schulzimmer/deutsch.webp", farbe: "#D94B3B" },
      { id: "mathe", titel: "Mathe", icon: "images/knobel/schulzimmer/mathe.webp", farbe: "#5FA04E" },
      { id: "english", titel: "English", icon: "images/knobel/schulzimmer/english.webp", farbe: "#8A5BB8" }
    ]
  });
  /* the room's games that are not built yet: shown as «bald» in their area (preview only) */
  var LERN_BALD = [
    { id: "sortiermaschine", raum: LERNRAUM.id, bereich: "deutsch", nr: 38, titel: "Sortiermaschine", kurz: "Nomen, Verben und Adjektive sortieren", art: "woerter", icon: "images/knobel/schulzimmer/sortiermaschine.webp" },
    { id: "satzdetektiv", raum: LERNRAUM.id, bereich: "deutsch", nr: 39, titel: "Satz-Detektiv", kurz: "Wortarten im Satz finden", art: "woerter", icon: "images/knobel/schulzimmer/satzdetektiv.webp" },
    { id: "lesen", raum: LERNRAUM.id, bereich: "deutsch", nr: 40, titel: "Lesen", kurz: "Texte lesen und Fragen beantworten", art: "woerter", icon: "images/knobel/schulzimmer/lesen.webp" },
    { id: "english-words", raum: LERNRAUM.id, bereich: "english", nr: 41, titel: "English Words", kurz: "Vocabulary Units 1–6", art: "woerter", icon: "images/knobel/schulzimmer/english-words.webp" },
    { id: "english-memory", raum: LERNRAUM.id, bereich: "english", nr: 42, titel: "Englisch-Memory", kurz: "Schnelles Memory mit englischen Wörtern", art: "woerter", icon: "images/knobel/schulzimmer/speed-memory.webp" },
    { id: "english-reading", raum: LERNRAUM.id, bereich: "english", nr: 43, titel: "English Reading", kurz: "Englische Texte lesen", art: "woerter", icon: "images/knobel/schulzimmer/english-reading.webp" }
  ];

  var ARTEN = {
    merken: "Merken", rechnen: "Rechnen", hinschauen: "Genau hinschauen", bremsen: "Bremsen und warten",
    logik: "Logisch denken", raum: "Räumlich denken", umdenken: "Umdenken", planen: "Planen",
    tempo: "Schnell schauen", rhythmus: "Rhythmus", woerter: "Wörter", andere: "Andere verstehen", mathe: "Mathe"
  };

  /* All 37 games (36 + the «Lernwörter-Kartei»). A game is playable once its file has called Knobelfabrik.spiel({ id: … }). */
  var I = "images/knobel/icons/";     // the painted board icons (one per game)
  var SPIELE = [
    { id: "bestellung", raum: "gold", nr: 1, titel: "Bestellung bitte!", kurz: "Bestellungen merken", art: "merken", icon: I + "roh-1-2.webp" },
    { id: "inventur", raum: "gold", nr: 2, titel: "Keksinventur", kurz: "Kekse in Kisten mitzählen", art: "rechnen", icon: I + "inventur.webp" },
    { id: "rechenkette", raum: "gold", nr: 3, titel: "Rechenkette", kurz: "Im Kopf weiterrechnen", art: "rechnen", icon: I + "rechenkette.webp" },
    { id: "rezeptur", raum: "gold", nr: 4, titel: "Die geheime Rezeptur", kurz: "Zutaten in der richtigen Reihenfolge", art: "merken", icon: I + "rezeptur.webp" },
    { id: "wowar", raum: "gold", nr: 5, titel: "Wo war das nochmal?", kurz: "Plätze im Regal merken", art: "merken", icon: I + "wowar.webp" },
    { id: "rueckgeld", raum: "gold", nr: 6, titel: "Passendes Rückgeld", kurz: "Genau zahlen und Rückgeld rechnen", art: "rechnen", icon: I + "rueckgeld.webp" },

    { id: "nichtsoschnell", raum: "noir", nr: 8, titel: "Nicht so schnell!", kurz: "Nur beim richtigen Signal drücken", art: "bremsen", icon: I + "nichtsoschnell.webp" },
    { id: "fingerabdruck", raum: "noir", nr: 9, titel: "Der falsche Fingerabdruck", kurz: "Kleine Unterschiede entdecken", art: "hinschauen", icon: I + "fingerabdruck.webp" },
    { id: "frischetat", raum: "noir", nr: 10, titel: "Auf frischer Tat", kurz: "Mehrere Kameras im Blick", art: "hinschauen", icon: I + "roh-2-4.webp" },
    /* «Aktenwechsel» (spiel 11) is hidden: too close to «Farbenchaos» (user 2026-12-06); the file js/knobel/spiele-noir-11-aktenwechsel.js stays */
    { id: "augenblick", raum: "noir", nr: 12, titel: "Der kurze Augenblick", kurz: "Kurz schauen, dann erinnern", art: "merken", icon: I + "augenblick.webp" },

    { id: "fehlendesstueck", raum: "vinci", nr: 14, titel: "Das fehlende Stück", kurz: "Muster zu Ende denken", art: "logik", icon: I + "roh-3-3.webp" },
    { id: "spiegelkunst", raum: "vinci", nr: 15, titel: "Spiegelkunst", kurz: "Die andere Hälfte ergänzen", art: "raum", icon: I + "spiegelkunst.webp" },
    { id: "farbklecks", raum: "vinci", nr: 16, titel: "Der falsche Farbklecks", kurz: "Was passt nicht dazu?", art: "logik", icon: I + "roh-3-4.webp" },
    { id: "farbenchaos", raum: "vinci", nr: 17, titel: "Farbenchaos", kurz: "Auf die Farbe achten, nicht auf die Form", art: "bremsen", icon: I + "roh-3-6.webp" },
    { id: "meisterwerk", raum: "vinci", nr: 18, titel: "Meisterwerk in Teilen", kurz: "Formen zusammensetzen", art: "raum", icon: I + "meisterwerk.webp" },

    { id: "allesverdreht", raum: "biscoff", nr: 19, titel: "Alles verdreht", kurz: "Die Maschine sortiert plötzlich anders", art: "umdenken", icon: I + "allesverdreht.webp" },
    { id: "kugelbahn", raum: "biscoff", nr: 20, titel: "Die Kugelbahn", kurz: "Eine Bahn bauen, die ans Ziel führt", art: "planen", icon: I + "kugelbahn.webp" },
    { id: "tassenchaos", raum: "biscoff", nr: 21, titel: "Tassenchaos", kurz: "Unter welcher Tasse ist es?", art: "merken", icon: I + "tassenchaos.webp" },
    { id: "kuerzesterweg", raum: "biscoff", nr: 22, titel: "Der kürzeste Weg", kurz: "Einen guten Weg planen", art: "planen", icon: I + "roh-4-5.webp" },
    { id: "maschinencode", raum: "biscoff", nr: 23, titel: "Maschinen-Code", kurz: "Den Code mit Hinweisen knacken", art: "logik", icon: I + "maschinencode.webp" },
    { id: "rueckwaerts", raum: "biscoff", nr: 24, titel: "Rückwärtsgang", kurz: "Reihen rückwärts wiedergeben", art: "merken", icon: I + "rueckwaerts.webp" },

    { id: "takt", raum: "churro", nr: 26, titel: "Im richtigen Takt", kurz: "Einen Rhythmus nachklopfen", art: "rhythmus", icon: I + "roh-5-5.webp" },
    { id: "spotlight", raum: "churro", nr: 27, titel: "Spotlight", kurz: "Schnell das Richtige erkennen", art: "tempo", icon: I + "roh-5-2.webp" },
    { id: "vorhangauf", raum: "churro", nr: 29, titel: "Vorhang auf", kurz: "Nur auf die richtigen Zeichen reagieren", art: "bremsen", icon: I + "roh-5-3.webp" },
    { id: "doppelauftritt", raum: "churro", nr: 30, titel: "Doppelauftritt", kurz: "Zwei Dinge gleichzeitig", art: "rhythmus", icon: I + "doppelauftritt.webp" },

    { id: "wortschatz", raum: "sweet", nr: 31, titel: "Wortschatzkiste", kurz: "Wörter aus Buchstaben bauen", art: "woerter", icon: I + "wortschatz.webp" },
    { id: "zwischenzeilen", raum: "sweet", nr: 32, titel: "Zwischen den Zeilen", kurz: "Was kann man daraus schliessen?", art: "woerter", icon: I + "zwischenzeilen.webp" },
    { id: "woerterverbinden", raum: "sweet", nr: 33, titel: "Wörter verbinden", kurz: "Was haben die Wörter gemeinsam?", art: "woerter", icon: I + "woerterverbinden.webp" },
    { id: "geschichte", raum: "sweet", nr: 34, titel: "Die verlorene Geschichte", kurz: "Eine Geschichte ordnen", art: "logik", icon: I + "geschichte.webp" },
    { id: "andereaugen", raum: "sweet", nr: 35, titel: "Mit anderen Augen", kurz: "Wer weiss was?", art: "andere", icon: I + "andereaugen.webp" },
    { id: "wasnoch", raum: "sweet", nr: 36, titel: "Was könnte noch sein?", kurz: "Mehrere Erklärungen finden", art: "andere", icon: I + "wasnoch.webp" },
    /* in the preview it lives in room 7 (area «Lernwörter»); on the live site in Sweetheart's room */
    { id: "lernwoerter", raum: MIT_LERNRAUM ? LERNRAUM.id : "sweet", bereich: "deutsch", nr: 37, titel: "Lernwörter-Kartei", kurz: "Die 300 Lernwörter üben", art: "woerter", icon: "images/knobel/schulzimmer/lernwoerter.webp" }
  ];
  if (MIT_LERNRAUM) SPIELE = SPIELE.concat(LERN_BALD);
  /* room 7, area «Mathe»: speed memories with own generated tasks (js/knobel/spiele-lern-44, 45, 46) */
  var LERN_MATHE = [
    { id: "einmaleins", raum: LERNRAUM.id, bereich: "mathe", nr: 44, titel: "Einmaleins-Memory", kurz: "Mal-Aufgaben und Ergebnisse finden", art: "mathe", icon: "images/knobel/schulzimmer/einmaleins.webp" },
    { id: "teilen", raum: LERNRAUM.id, bereich: "mathe", nr: 45, titel: "Dividieren-Memory", kurz: "Durch-Aufgaben und Ergebnisse finden", art: "mathe", icon: "images/knobel/schulzimmer/dividieren.webp" },
    { id: "plus", raum: LERNRAUM.id, bereich: "mathe", nr: 46, titel: "Plus-Memory", kurz: "Plus bis 100 oder bis 1000", art: "mathe", icon: "images/knobel/schulzimmer/plus.webp" },
    { id: "minus", raum: LERNRAUM.id, bereich: "mathe", nr: 47, titel: "Minus-Memory", kurz: "Minus bis 100 oder bis 1000", art: "mathe", icon: "images/knobel/schulzimmer/minus.webp" }
  ];
  if (MIT_LERNRAUM) SPIELE = SPIELE.concat(LERN_MATHE);

  /* ---------- new games, hidden preview only (knobelfabrik-vorschau.html sets window.KNOBEL_NEU) ----------
     «ersetzt»: the live game this one takes the place of (it is left out in the preview).
     Icons are placeholders until the user paints new ones. */
  var MIT_NEU = typeof window !== "undefined" && window.KNOBEL_NEU === true;
  var NEU = [
    { id: "kellner", raum: "gold", nr: 1, titel: "Der vergessliche Kellner", kurz: "Bestellungen merken, auch wenn etwas dazwischenkommt", art: "merken", icon: I + "kellner.webp", ersetzt: "bestellung" },
    { id: "bekannt", raum: "noir", nr: 12.1, titel: "Kommt mir bekannt vor!", kurz: "Beweisstücke wiedererkennen", art: "merken", icon: I + "bekannt.webp" },
    { id: "blitzcode", raum: "noir", nr: 12.2, titel: "Blitzcode", kurz: "Geheime Zeichen entschlüsseln", art: "tempo", icon: I + "blitzcode.webp" },
    { id: "wegbeschreibung", raum: "noir", nr: 12.3, titel: "Geheime Wegbeschreibung", kurz: "Einen Weg merken und ohne Karte finden", art: "planen", icon: I + "roh-4-5.webp", ersetzt: "kuerzesterweg" },
    { id: "unsichtbar", raum: "biscoff", nr: 24.1, titel: "Die unsichtbare Maschine", kurz: "Veränderungen im Kopf mitverfolgen", art: "merken", icon: I + "unsichtbar.webp" }
  ];
  if (MIT_NEU) SPIELE = SPIELE.filter(function (s) { return !NEU.some(function (n) { return n.ersetzt === s.id; }); }).concat(NEU).sort(function (a, b) { return a.nr - b.nr; });   // a new game takes the place (and number) of the one it replaces
  /* the painted host poses and faces in images/knobel/figuren/ */
  var KURZ = { "golden-standard": "gs", "choc-noir": "cn", "dough-vinci": "dv", "biscoff-break": "bb", "charming-churro": "cc", "the-sweetheart": "sh" };
  var POSEN = ["denkt", "erklaert", "jubelt", "ermutigt", "wartet"];
  var GESICHTER = ["neugierig", "staunt", "stolz"];
  function pose(host, name) {
    var k = KURZ[host]; if (!k) return "images/" + host + ".webp";
    if (GESICHTER.indexOf(name) !== -1) {
      if (k === "bb" && name !== "staunt") name = "staunt";   // the other two Biscoff faces show eyelash flicks: not used
      return "images/knobel/figuren/" + k + "-gesicht-" + name + ".webp";
    }
    if (k === "bb" && name === "denkt") name = "wartet";       // Biscoff «denkt» has eyelash flicks on the closed eyes: not used
    return "images/knobel/figuren/" + k + "-" + (POSEN.indexOf(name) !== -1 ? name : "wartet") + ".webp";
  }
  /* the numbers shown on the games: always 1, 2, 3 … room by room, without gaps (removed or hidden
     games leave none); the order inside a room follows the old numbers */
  (function () {
    var z = 0;
    RAEUME.forEach(function (r) {
      SPIELE.filter(function (s) { return s.raum === r.id; })
            .sort(function (a, b) { return a.nr - b.nr; })
            .forEach(function (s) { s.nr = ++z; });
    });
  })();
  var NACH_ID = {}, RAUM_ID = {};
  SPIELE.forEach(function (s) { NACH_ID[s.id] = s; });
  RAEUME.forEach(function (r) { RAUM_ID[r.id] = r; });

  /* lernwoerter: the card box of «Lernwörter-Kartei» { k: { nr: { f, tage, n, falsch, naechst } }, wahl } */
  function leer() { return { v: 1, spiele: {}, entdeckt: {}, raeume: {}, tage: {}, sticker: {}, zuletzt: [], selbst: 0, geuebt: 0, nochmalSchwer: {}, einst: {}, lernwoerter: {}, englisch: {}, mathe: {} }; }
  /* how many Lernwörter count as «Kann ich!» (right on three different days) */
  function kannIch(save) {
    var k = (save.lernwoerter && save.lernwoerter.k) || {};
    return Object.keys(k).filter(function (n) { return k[n] && k[n].tage && k[n].tage.length >= 3; }).length;
  }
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
      { id: "erste", name: "Erstes Abenteuer!", bild: "images/knobel/sticker/erstes-abenteuer.webp", wer: "", da: alleRunden >= 1,
        text: "Du hast deine erste Runde in der Knobelfabrik gespielt.", wie: "Spiel eine Runde in der Knobelfabrik." },
      { id: "raumreise", name: "Super geschafft!", bild: "images/knobel/sticker/super-geschafft.webp", wer: "", da: raeumeBesucht >= 6,
        text: "Du hast alle sechs Trainingsräume besucht.", wie: "Besuch alle sechs Räume in der Knobelfabrik." },
      { id: "gedaechtnis", name: "Sternensammler*in", bild: "images/knobel/sticker/sternensammler.webp", wer: "golden-standard", da: verschiedene(save, function (s) { return s.art === "merken"; }) >= 3,
        text: "Du hast drei verschiedene Merk-Spiele ausprobiert.", wie: "Probier drei verschiedene Spiele zum Merken aus." },
      { id: "zahlen", name: "Ziele erreicht!", bild: "images/knobel/sticker/ziele-erreicht.webp", wer: "golden-standard", da: runden(save, function (s) { return s.art === "rechnen"; }) >= 3,
        text: "Drei Runden mit Zahlen. Gold Standard ist begeistert.", wie: "Spiel drei Runden mit Zahlen in Gold Standards Raum." },
      { id: "spuernase", name: "Detektiv-Talent!", bild: "images/knobel/sticker/detektiv-talent.webp", wer: "choc-noir", da: runden(save, imRaum("noir")) >= 3,
        text: "Drei Runden bei Choc Noir. Dir entgeht so schnell nichts.", wie: "Spiel drei Runden in Choc Noirs Raum." },
      { id: "ecke", name: "Kreativ-Champion!", bild: "images/knobel/sticker/kreativ-champion.webp", wer: "dough-vinci", da: verschiedene(save, function (s) { return s.art === "logik" || s.art === "raum"; }) >= 3,
        text: "Drei verschiedene Knobel-Spiele mit Mustern und Formen.", wie: "Probier drei verschiedene Logik- oder Formen-Spiele aus." },
      { id: "tueftler", name: "Clever gelöst!", bild: "images/knobel/sticker/clever-geloest.webp", wer: "biscoff-break", da: verschiedene(save, imRaum("biscoff")) >= 2,
        text: "Ausprobieren, umbauen, nochmal versuchen. So tüftelt man!", wie: "Spiel zwei verschiedene Spiele in Biscoffs Werkstatt." },
      { id: "rhythmus", name: "Musik-Meister*in!", bild: "images/knobel/sticker/musik-meister.webp", wer: "charming-churro", da: runden(save, imRaum("churro")) >= 3,
        text: "Drei Runden auf Charming Churros Bühne. Bravo, Darling!", wie: "Spiel drei Runden auf Charming Churros Bühne." },
      { id: "woerter", name: "Wortentdecker*in", bild: "images/knobel/sticker/kopf-sweetheart.webp", wer: "the-sweetheart", da: runden(save, function (s) { return s.art === "woerter"; }) >= 2,
        text: "Du hast mit Wörtern geknobelt.", wie: "Spiel zwei Runden mit Wörtern bei Sweetheart." },
      { id: "perspektive", name: "Herzens-Darling!", bild: "images/knobel/sticker/herzens-darling.webp", wer: "the-sweetheart", da: verschiedene(save, function (s) { return s.art === "andere"; }) >= 1,
        text: "Du hast eine Situation mit anderen Augen angeschaut.", wie: "Spiel «Mit anderen Augen» oder «Was könnte noch sein?»." },
      { id: "dranbleiber", name: "Ausdauer-Talent!", bild: "images/knobel/sticker/ausdauer-talent.webp", wer: "", da: dranbleiber,
        text: "Eine Runde war knifflig, und du bist trotzdem zurückgekommen.", wie: "Spiel ein Spiel nochmal, das beim letzten Mal schwierig war." },
      { id: "selbst", name: "Ich wähle selbst", bild: "images/knobel/sticker/kopf-churro.webp", wer: "", da: (save.selbst || 0) >= 1,
        text: "Du hast selbst bestimmt, ob es leichter oder schwerer sein soll.", wie: "Stell bei einem Spiel selbst «leichter» oder «schwerer» ein." },
      { id: "ueben", name: "Fortschritts-Profi!", bild: "images/knobel/sticker/fortschritts-profi.webp", wer: "", da: (save.geuebt || 0) >= 3,
        text: "Du hast in Ruhe geübt, ohne dass es zählt.", wie: "Spiel dreimal eine Übungsrunde." },
      { id: "sechs", name: "Teamwork-Star!", bild: "images/knobel/sticker/teamwork-star.webp", wer: "", da: raeumeGespielt >= 6,
        text: "In jedem Raum hast du mindestens eine Runde gespielt.", wie: "Spiel in jedem der sechs Räume eine Runde." },
      { id: "wieder", name: "Feier-Champion!", bild: "images/knobel/sticker/feier-champion.webp", wer: "", da: tage >= 3,
        text: "Du warst an drei verschiedenen Tagen in der Knobelfabrik. Ganz ohne Pflicht.", wie: "Komm an drei verschiedenen Tagen vorbei, wann immer du Lust hast." },
      { id: "neugier", name: "Wissens-Entdecker*in!", bild: "images/knobel/sticker/wissens-entdecker.webp", wer: "", da: entdeckt >= 10,
        text: "Zehn verschiedene Spiele entdeckt.", wie: "Entdeck zehn verschiedene Spiele." },
      { id: "lern20", name: "Schreib-Talent!", bild: "images/spiel/sh/ab/sh-schreibt-feder.webp", wer: "the-sweetheart", da: kannIch(save) >= 20,
        text: "20 Lernwörter sitzen: «Kann ich!»", wie: "Übe in der «Lernwörter-Kartei», bis 20 Wörter «Kann ich!» sind." },
      { id: "lern100", name: "100 Lernwörter!", bild: "images/knobel/sticker/ziele-erreicht.webp", wer: "the-sweetheart", da: kannIch(save) >= 100,
        text: "100 Lernwörter sitzen. Sweetheart ist ganz gerührt.", wie: "Übe in der «Lernwörter-Kartei», bis 100 Wörter «Kann ich!» sind." },
      { id: "mathe", name: "Mathe-Sternensammler*in!", bild: "images/knobel/sticker/sternensammler.webp", wer: "", da: MIT_LERNRAUM && runden(save, function (s) { return s.art === "mathe"; }) >= 5,
        text: "Fünf Runden Mathe im Schulzimmer. Rechnen macht stark!", wie: "Spiel fünf Runden Mathe im Schulzimmer." },
      { id: "mathevielfalt", name: "Mathe-Entdecker*in!", bild: "images/knobel/sticker/clever-geloest.webp", wer: "", da: MIT_LERNRAUM && verschiedene(save, function (s) { return s.art === "mathe"; }) >= 2,
        text: "Zwei verschiedene Mathe-Memorys ausprobiert.", wie: "Spiel zwei verschiedene Mathe-Memorys im Schulzimmer." },
      { id: "alles", name: "Abenteuerpass komplett!", bild: "images/knobel/sticker/pass-komplett.webp", wer: "", da: entdeckt >= SPIELE.length,
        text: "Alle " + SPIELE.length + " Spiele der Knobelfabrik entdeckt. Und es gibt immer noch etwas zu lernen.", wie: "Entdeck alle " + SPIELE.length + " Spiele in der Knobelfabrik." }
    ];
    /* the Schulzimmer's German games (preview only): before the last sticker */
    if (MIT_LERNRAUM) liste.splice(liste.length - 1, 0,
      { id: "sortierprofi", name: "Sortier-Profi!", bild: "images/knobel/schulzimmer/sortiermaschine.webp", wer: "", da: runden(save, function (s) { return s.id === "sortiermaschine"; }) >= 3,
        text: "Drei Runden an der Sortiermaschine: Nomen, Verben und Adjektive am richtigen Platz.", wie: "Spiel drei Runden «Sortiermaschine» im Schulzimmer." },
      { id: "satzdetektiv", name: "Satz-Detektiv!", bild: "images/knobel/schulzimmer/satzdetektiv.webp", wer: "", da: runden(save, function (s) { return s.id === "satzdetektiv"; }) >= 3,
        text: "Drei Fälle gelöst: Du findest jede Wortart im Satz.", wie: "Spiel drei Runden «Satz-Detektiv» im Schulzimmer." },
      { id: "leseratte", name: "Leseratte!", bild: "images/knobel/sticker/wissens-entdecker.webp", wer: "", da: runden(save, function (s) { return s.id === "lesen"; }) >= 3,
        text: "Drei Runden gelesen und nachgedacht.", wie: "Spiel drei Runden «Lesen» im Schulzimmer." });
    /* Schulzimmer · English (only where the room exists) */
    if (MIT_LERNRAUM) {
      var en = save.englisch || {}, enK = en.k || {};
      var enKann = Object.keys(enK).filter(function (n) { return enK[n] && enK[n].tage && enK[n].tage.length >= 3; }).length;
      liste.splice(liste.length - 1, 0,
        { id: "english30", name: "English-Profi!", bild: "images/knobel/schulzimmer/english.webp", wer: "", da: enKann >= 30,
          text: "30 englische Wörter und Sätze sitzen: «Kann ich!»", wie: "Übe in «English Words», bis 30 Einträge «Kann ich!» sind." },
        { id: "speedmemory", name: "Blitz-Memory!", bild: "images/knobel/schulzimmer/speed-memory.webp", wer: "", da: runden(save, function (s) { return s.id === "english-memory"; }) >= 3,
          text: "Drei Runden «Englisch-Memory» gespielt. Schnell und genau!", wie: "Spiel drei Runden «Englisch-Memory»." },
        { id: "reading6", name: "Reading-Star!", bild: "images/knobel/schulzimmer/english-reading.webp", wer: "", da: Object.keys(en.gelesen || {}).length >= 6,
          text: "Sechs englische Texte gelesen.", wie: "Lies sechs Texte in «English Reading»." });
    }
    if (!MIT_LERNRAUM) liste = liste.filter(function (s) { return s.id !== "mathe" && s.id !== "mathevielfalt"; });   // Schulzimmer stickers only with room 7
    return liste;
  }

  window.KnobelKatalog = {
    KEY: KEY, RAEUME: RAEUME, SPIELE: SPIELE, ARTEN: ARTEN,
    raum: function (id) { return RAUM_ID[id] || null; },
    spiel: function (id) { return NACH_ID[id] || null; },
    lesen: lesen, leer: leer, sticker: sticker, pose: pose, KURZ: KURZ, kannIch: kannIch,
    LERNRAUM: LERNRAUM, mitLernraum: MIT_LERNRAUM, mitNeu: MIT_NEU
  };
})();
