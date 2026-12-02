/* =====================================================================
   DARLINGS – «Gold Standard – The Golden Café»: the data
   (the story chapters and shifts, the rooms, recipes, upgrades,
   decorations, ribbons and the team). Only plain data lives here;
   js/spiel-golden-standard.js plays it, js/spiel-golden-standard-menue.js
   shows the menus. Things you can safely change are all in this file.
   ===================================================================== */
(function () {
  "use strict";
  var GOLD = window.GOLD = window.GOLD || {};

  /* ---------- the six DARLINGS cookies (only characters already introduced) ---------- */
  var SORTS = [
    { id: "gs", who: "golden-standard", name: "Classic Chocolate Chip", kurz: "Gold Standard", farbe: "#F2B632", glas: "glas-schoko" },
    { id: "bb", who: "biscoff-break",   name: "Biscoff",                kurz: "Biscoff Break", farbe: "#7FB3D3", glas: "glas-kekse" },
    { id: "cn", who: "choc-noir",       name: "Triple Chocolate Chip",  kurz: "Choc Noir",     farbe: "#C8392D", glas: "glas-kakao" },
    { id: "dv", who: "dough-vinci",     name: "Oreo",                   kurz: "Dough Vinci",   farbe: "#EE5C8F", glas: "glas-oreo" },
    { id: "sh", who: "the-sweetheart",  name: "Salted Caramel",         kurz: "Sweetheart",    farbe: "#F29CA3", glas: "glas-karamell" },
    { id: "cc", who: "charming-churro", name: "Cinnamon Toast Crunch",  kurz: "Charming Churro", farbe: "#C97B3A", glas: "glas-zimt" }
  ];

  /* ---------- the painted rooms (images/spiel/gs/ort-*.webp) ----------
     fl = where the back wall meets the floor (0 top … 1 bottom), fx = which part to show
     when the room is narrow, lamps = where the painted lamps are (for evening light). */
  var ROOMS = {
    cafe:      { name: "Café",           img: "ort-cafe",      fl: 0.60, fx: 0.42, lamps: [[0.28, 0.08], [0.50, 0.11], [0.76, 0.09], [0.18, 0.33], [0.33, 0.35], [0.73, 0.33]] },
    backstube: { name: "Backstube",      img: "ort-backstube", fl: 0.60, fx: 0.47, lamps: [[0.29, 0.12], [0.51, 0.13], [0.74, 0.12], [0.44, 0.42], [0.48, 0.42], [0.87, 0.17]] },
    terrasse:  { name: "Terrasse",       img: "ort-terrasse",  fl: 0.62, fx: 0.62, outside: true, lamps: [[0.08, 0.27], [0.78, 0.10], [0.86, 0.13], [0.93, 0.08]] },
    vorrat:    { name: "Vorratskammer",  img: "ort-vorrat",    fl: 0.66, fx: 0.36, lamps: [[0.33, 0.09], [0.66, 0.09]] },
    kueche:    { name: "Küche",          img: "ort-kueche",    fl: 0.60, fx: 0.52, lamps: [[0.23, 0.18], [0.50, 0.11], [0.44, 0.22], [0.78, 0.18]] },
    jazz:      { name: "Cinnamon Jazz Club", img: "ort-jazzclub", fl: 0.58, fx: 0.58, night: true, lamps: [[0.08, 0.18], [0.16, 0.05], [0.21, 0.24], [0.56, 0.11], [0.68, 0.33], [0.99, 0.05]] },
    museum:    { name: "Museum",         img: "ort-museum",    fl: 0.53, fx: 0.56, boden: [0.30, 0.66], lamps: [[0.06, 0.07], [0.50, 0.30], [0.95, 0.32]] },
    festplatz: { name: "Festplatz",      img: "ort-festplatz", fl: 0.55, fx: 0.55, outside: true, boden: [0.27, 0.70], lamps: [[0.12, 0.40], [0.32, 0.37], [0.50, 0.12], [0.66, 0.40], [0.86, 0.40]] },
    zelt:      { name: "Festzelt",       img: "ort-festzelt",  fl: 0.55, fx: 0.40, boden: [0.24, 0.78], lamps: [[0.10, 0.04], [0.30, 0.06], [0.52, 0.04], [0.74, 0.06], [0.93, 0.05]] }
  };
  /* boden = [from, to]: the walking floor is taken from this clean part of the painting
     (these three paintings have tables, flowers and a trolley painted in the front). */

  /* ---------- layouts: which rooms stand side by side, and what stands where ----------
     back = groups along the back wall, isle = groups on the floor (y about 306),
     tables = how many guest tables in that room (the shift may ask for fewer),
     bin = the bin stands in this room. Groups only appear if the menu needs them. */
  var TEMPLATES = {
    cafe: { name: "Café", areas: [
      { room: "cafe", x0: 0, x1: 800, back: ["spuele", "zutaten", "herd", "pfanne", "getraenke", "kuchen"], isle: ["anrichte"], tables: 4, bin: true, door: true }] },
    backstube: { name: "Café mit Backstube", areas: [
      { room: "backstube", x0: 0, x1: 345, back: ["backen"], isle: ["kuehlen", "deko"], bin: true },
      { room: "cafe", x0: 345, x1: 800, back: ["spuele", "getraenke", "kuchen"], isle: ["anrichte", "theke"], tables: 3, door: true }] },
    terrasse: { name: "Café und Terrasse", areas: [
      { room: "cafe", x0: 0, x1: 370, back: ["spuele", "getraenke", "kuchen"], isle: ["anrichte"], bin: true },
      { room: "terrasse", x0: 370, x1: 800, back: [], isle: ["vitrine", "theke"], tables: 3, door: true }] },
    brunch: { name: "Küche und Café", areas: [
      { room: "kueche", x0: 0, x1: 350, back: ["zutaten", "backen", "pfanne", "herd"], isle: ["deko", "vitrine"], bin: true },
      { room: "cafe", x0: 350, x1: 800, back: ["spuele", "getraenke", "kuchen"], isle: ["anrichte"], tables: 3, door: true }] },
    gross: { name: "Das grosse Café", areas: [
      { room: "vorrat", x0: 0, x1: 150, back: ["vorrat"], isle: ["lieferung"], bin: true },
      { room: "backstube", x0: 150, x1: 440, back: ["backen"], isle: ["kuehlen", "deko"] },
      { room: "cafe", x0: 440, x1: 800, back: ["spuele", "getraenke"], isle: ["anrichte", "theke"], tables: 3, door: true }] },
    jazz: { name: "Cinnamon Jazz Club", areas: [
      { room: "kueche", x0: 0, x1: 330, back: ["spuele", "getraenke"], isle: ["anrichte", "vitrine"], bin: true },
      { room: "jazz", x0: 330, x1: 800, back: ["kuchen"], isle: ["buehne"], tables: 4, door: true }] },
    vernissage: { name: "Backstube und Museum", areas: [
      { room: "backstube", x0: 0, x1: 360, back: ["backen", "getraenke"], isle: ["kuehlen", "deko"], bin: true },
      { room: "museum", x0: 360, x1: 800, back: ["spuele"], isle: ["anrichte", "korb", "theke"], tables: 2, door: true }] },
    nacht: { name: "Küche und Café bei Nacht", areas: [
      { room: "kueche", x0: 0, x1: 340, back: ["backen", "getraenke"], isle: ["kuehlen", "anrichte"], bin: true },
      { room: "cafe", x0: 340, x1: 800, back: ["spuele", "kuchen"], isle: ["theke"], tables: 3, door: true }] },
    fest: { name: "Festzelt und Festplatz", areas: [
      { room: "zelt", x0: 0, x1: 345, back: ["backen"], isle: ["kuehlen", "deko"], bin: true },
      { room: "festplatz", x0: 345, x1: 800, back: ["spuele", "getraenke"], isle: ["anrichte", "korb", "theke", "buehne"], tables: 3, door: true }] }
  };

  /* ---------- what guests can order ----------
     plate = put together on a plate (needs), cup = a drink, box = a cookie box to take away.
     from = where it comes from (for the recipe book). */
  var DISHES = {
    kuchen:    { name: "Kuchen", needs: ["kuchen"], how: "Teller nehmen, zur Kuchentheke: fertig." },
    burger:    { name: "Burger", needs: ["broetchen", "tomate", "kaese"], how: "Tomate aufs Brett und schneiden (F). Mit dem Teller Brötchen, Tomate und Käse holen." },
    salat:     { name: "Salat", needs: ["salat", "tomate"], how: "Salat und Tomate schneiden (F) und auf den Teller legen." },
    suppe:     { name: "Tomatensuppe", needs: ["suppe", "zwiebel"], how: "Eine ganze Tomate in den Topf: Die Suppe kocht von allein, aber sie brennt an, wenn du sie vergisst! Zwiebel schneiden. Beides auf den Teller." },
    pancakes:  { name: "Pancakes", needs: ["pancake"], how: "Pancake-Teig aus dem Regal, in den Mixer (F), dann in die Pfanne. Fertig auf den Teller." },
    fruehstueck: { name: "Frühstücksteller", needs: ["spiegelei", "broetchen"], how: "Ein Ei in die Pfanne, dann Spiegelei und Brötchen auf den Teller." },
    croissant: { name: "Croissant", needs: ["croissant"], how: "Croissant-Blech aus dem Regal direkt in den Ofen, abkühlen lassen, auf den Teller." },
    kaffee:    { name: "Kaffee", cup: true, how: "An der Kaffeemaschine F drücken. Der Kaffee läuft von allein. Dann mit der Leertaste nehmen." },
    cappuccino: { name: "Cappuccino", cup: true, how: "Erst einen Kaffee machen, dann zur Milchschaum-Düse: Leertaste." },
    kakao:     { name: "Heisse Schokolade", cup: true, how: "An der Kakaomaschine F drücken und warten." },
    saft:      { name: "Saft", cup: true, how: "Am Saftspender die Leertaste drücken: sofort fertig." },
    limonade:  { name: "Limonade", cup: true, how: "Am Limonadenhahn die Leertaste drücken." }
  };
  SORTS.forEach(function (s) {
    DISHES["keks-" + s.id] = { name: s.kurz + "-Cookie", needs: ["keks-" + s.id], sort: s.id,
      how: "Zutaten «" + s.name + "» aus dem Regal, Mixer (F), formen (F), backen, abkühlen lassen. Mit dem Teller am Gitter holen." };
  });
  var VARIANTS = {
    deko: { name: "verziert", text: "von Dough Vinci verziert", how: "Den Teller auf den Dekotisch stellen und mit F verzieren (mit Dough Vinci im Team geht es von allein)." },
    zimt: { name: "mit Zimt", text: "mit Zimt", how: "Mit dem Getränk zum Zimtstreuer: Leertaste." }
  };

  /* ---------- the story: 8 chapters with 6 shifts each ----------
     The first five shifts of chapter 1 are the five shifts of the old game (keys "1" … "5"),
     so saved stars stay. Fields of a shift (all optional except name):
       tpl      layout (see TEMPLATES)        menu   what guests may order
       time     seconds (0 = no clock)         tables number of guest tables
       gap      seconds between guests         maxItems  most things in one order
       patience seconds a guest waits          plates/cups clean dishes at the start
       wash     seconds the dishwasher runs    burn   seconds until something ready burns
       events   0 none, 1 friendly, 2 also spills, paint and changed orders
       ziel     the goal: { art: "ruf" | "bestellungen" | "backen" | "boxen" | "gruppe" | "catering" | "sauber" | "nullabfall" | "team", n }
       vitrine  cookies already in the display case { gs: 6 }   vorrat  limited ingredients { gs: 2 }
       box      share of takeaway boxes (0 … 1)  wellen  guests come in waves (jazz)
       licht    "abend" | "nacht"   gaeste  only these DARLINGS come   lieblinge  everyone orders their own cookie
       extra    special events: "kunst", "spur", "auftritt", "kaputt", "lieferung", "inspektion", "hilfe"
       hints    yellow tips   neu  a short line about what is new */
  var ALL6 = ["kuchen", "kaffee", "saft", "burger", "salat", "suppe"];
  var CHAPTERS = [
    { id: 1, name: "Ein perfekter Morgen", ort: "Das kleine Café", bild: "gs-tablett",
      intro: "«Ein perfektes Café führe ich natürlich ganz allein. Kochen, servieren, abwaschen: alles im Griff!»",
      shifts: [
        { key: "1", name: "Ein perfekter Morgen", text: "2 Tische, Kuchen und Kaffee. Mit Tipps.", tpl: "cafe", time: 150, tables: 2, menu: ["kuchen", "kaffee"],
          gap: [9, 13], maxItems: 2, patience: 85, plates: 6, cups: 6, wash: 10, burn: 14, events: 0, hints: true, ziel: { art: "ruf" } },
        { key: "2", name: "Frühstück für alle", text: "3 Tische. Neu: Saft und Burger, also schneiden!", tpl: "cafe", time: 180, tables: 3, menu: ["kuchen", "kaffee", "saft", "burger"],
          gap: [9, 13], maxItems: 2, patience: 80, plates: 5, cups: 4, wash: 12, burn: 14, events: 1, ziel: { art: "ruf" } },
        { key: "3", name: "Zeit fürs Mittagessen", text: "4 Tische. Neu: Salat und Tomatensuppe. Das Geschirr wird knapp.", tpl: "cafe", time: 200, tables: 4, menu: ALL6,
          gap: [9, 13], maxItems: 2, patience: 80, plates: 4, cups: 3, wash: 15, burn: 12, events: 1, ziel: { art: "ruf" } },
        { key: "4", name: "Alles auf einmal", text: "Grosse Bestellungen, Pfützen und Farbspuren.", tpl: "cafe", time: 220, tables: 4, menu: ALL6,
          gap: [7, 11], maxItems: 3, patience: 78, plates: 4, cups: 3, wash: 15, burn: 11, events: 2, ziel: { art: "ruf" } },
        { key: "5", name: "Volles Haus", text: "Alle Tische voll! Nur für echte Profis.", tpl: "cafe", time: 240, tables: 4, menu: ALL6,
          gap: [5, 9], maxItems: 3, patience: 70, plates: 4, cups: 3, wash: 15, burn: 10, events: 2, ziel: { art: "ruf" } },
        { key: "1-6", name: "Die erste Inspektion", text: "Choc Noir kommt mit Lupe und Notizbuch. Halte alles sauber!", tpl: "cafe", time: 210, tables: 4, menu: ALL6,
          gap: [8, 12], maxItems: 2, patience: 80, plates: 4, cups: 3, wash: 14, burn: 12, events: 2, extra: ["inspektion"], ziel: { art: "sauber", n: 75 },
          neu: "Eine Inspektion: Pfützen, schmutzige Tische und Angebranntes fallen auf." }
      ] },
    { id: 2, name: "Frisch aus dem Ofen", ort: "Die neue Backstube", bild: "gs-ruehren",
      intro: "«Ein Café ohne frisch gebackene DARLINGS-Cookies? Undenkbar! Zum Glück gibt es jetzt eine Backstube.»",
      shifts: [
        { key: "2-1", name: "Der erste Teig", text: "Backe Gold-Standard-Cookies: Zutaten, Mixer, formen, backen, abkühlen.", tpl: "backstube", time: 200, tables: 2, menu: ["keks-gs", "kaffee"],
          gap: [12, 16], maxItems: 2, patience: 110, plates: 6, cups: 5, wash: 10, burn: 14, events: 0, hints: true, ziel: { art: "bestellungen", n: 4 },
          neu: "Vorbereitung: Bevor das Café öffnet, kannst du in Ruhe vorbacken. Dann zum Schild an der Tür: Leertaste." },
        { key: "2-2", name: "Zwei Sorten", text: "Gold Standard und Biscoff: zwei Teige, ein Ofen.", tpl: "backstube", time: 210, tables: 3, menu: ["keks-gs", "keks-bb", "kaffee", "saft"],
          gap: [10, 14], maxItems: 2, patience: 95, plates: 5, cups: 4, wash: 12, burn: 13, events: 1, ziel: { art: "bestellungen", n: 6 } },
        { key: "2-3", name: "Biscoff hilft mit", text: "Neu im Team: Biscoff Break an der Kaffeemaschine. Und Cappuccino!", tpl: "backstube", time: 220, tables: 3, menu: ["keks-gs", "keks-bb", "kaffee", "cappuccino"],
          gap: [9, 13], maxItems: 2, patience: 90, plates: 5, cups: 5, wash: 12, burn: 13, events: 1, ziel: { art: "bestellungen", n: 8 }, team: ["biscoff-break"],
          neu: "Biscoff Break macht Getränke und bringt sie selbst an den Tisch." },
        { key: "2-4", name: "Backstuben-Challenge", text: "Backe 24 Cookies, bevor die Uhr abläuft.", tpl: "backstube", time: 180, tables: 2, menu: ["keks-gs", "keks-bb", "kaffee"],
          gap: [14, 18], maxItems: 1, patience: 110, plates: 5, cups: 5, wash: 12, burn: 13, events: 0, ziel: { art: "backen", n: 24 } },
        { key: "2-5", name: "Choc Noirs Lieblingskeks", text: "Neu: Triple Chocolate Chip. Choc Noir schaut genau hin.", tpl: "backstube", time: 220, tables: 3, menu: ["keks-gs", "keks-bb", "keks-cn", "kuchen", "kaffee", "cappuccino"],
          gap: [9, 13], maxItems: 2, patience: 88, plates: 5, cups: 5, wash: 12, burn: 12, events: 1, ziel: { art: "bestellungen", n: 9 } },
        { key: "2-6", name: "Der grosse Backtag", text: "Drei Sorten, volle Tische und ein heisser Ofen.", tpl: "backstube", time: 240, tables: 3, menu: ["keks-gs", "keks-bb", "keks-cn", "kuchen", "kaffee", "cappuccino", "saft"],
          gap: [7, 11], maxItems: 3, patience: 85, plates: 5, cups: 4, wash: 13, burn: 11, events: 2, ziel: { art: "ruf" } }
      ] },
    { id: 3, name: "Die grosse Terrasse", ort: "Terrasse an der Limmat", bild: "gs-box",
      intro: "«Sonne, Aussicht und frische Luft! Auf der Terrasse ist Platz für viel mehr Gäste. Und zum Mitnehmen gibt es jetzt auch etwas.»",
      shifts: [
        { key: "3-1", name: "Sonne auf der Terrasse", text: "Draussen sitzen die Gäste. Cookies liegen schon in der Vitrine.", tpl: "terrasse", time: 210, tables: 3, menu: ["keks-gs", "keks-bb", "kuchen", "kaffee", "limonade"],
          gap: [9, 13], maxItems: 2, patience: 90, plates: 5, cups: 5, wash: 12, burn: 13, events: 1, vitrine: { gs: 8, bb: 8 }, ziel: { art: "bestellungen", n: 8 },
          neu: "Neu: Limonade. Die Vitrine hat nur so viele Cookies, wie darin liegen." },
        { key: "3-2", name: "Zum Mitnehmen", text: "An der Theke wollen Gäste Cookie-Boxen. Box holen, füllen, abgeben.", tpl: "terrasse", time: 210, tables: 2, menu: ["keks-gs", "keks-bb", "kaffee", "limonade"],
          gap: [9, 13], maxItems: 2, patience: 95, plates: 5, cups: 5, wash: 12, burn: 13, events: 1, vitrine: { gs: 12, bb: 12 }, box: 0.55, ziel: { art: "boxen", n: 5 },
          neu: "Cookie-Box: leere Box holen, an der Vitrine Cookies hineinlegen, an der Theke abgeben." },
        { key: "3-3", name: "Sweetheart begrüsst die Gäste", text: "Neu im Team: Sweetheart räumt ab und sorgt für gute Laune.", tpl: "terrasse", time: 220, tables: 3, menu: ["keks-gs", "keks-bb", "keks-sh", "kuchen", "kaffee", "cappuccino", "limonade"],
          gap: [8, 12], maxItems: 2, patience: 85, plates: 5, cups: 4, wash: 12, burn: 13, events: 1, vitrine: { gs: 8, bb: 8, sh: 8 }, box: 0.3, ziel: { art: "bestellungen", n: 10 }, team: ["the-sweetheart"],
          neu: "Sweetheart räumt Tische ab, wäscht ab, und die Gäste warten bei ihm geduldiger." },
        { key: "3-4", name: "Die Reservierung", text: "Eine Gruppe hat einen Tisch reserviert. Bereite ihre grosse Bestellung vor!", tpl: "terrasse", time: 220, tables: 3, menu: ["keks-gs", "keks-bb", "keks-sh", "kuchen", "kaffee", "cappuccino", "limonade"],
          gap: [11, 15], maxItems: 2, patience: 90, plates: 6, cups: 5, wash: 12, burn: 13, events: 1, vitrine: { gs: 8, bb: 8, sh: 8 }, gruppe: { at: 70, n: 5 }, ziel: { art: "gruppe" },
          neu: "Die Gruppe kommt um 1:10 und bestellt fünf Sachen. Bereite vor!" },
        { key: "3-5", name: "Ein heisser Tag", text: "Alle wollen Limonade und Boxen zum Mitnehmen.", tpl: "terrasse", time: 230, tables: 3, menu: ["keks-gs", "keks-bb", "keks-sh", "kaffee", "limonade", "saft"],
          gap: [7, 10], maxItems: 2, patience: 80, plates: 5, cups: 6, wash: 12, burn: 13, events: 2, vitrine: { gs: 10, bb: 10, sh: 10 }, box: 0.4, ziel: { art: "ruf" } },
        { key: "3-6", name: "Terrassen-Ansturm", text: "Serviere 12 Bestellungen. Schnell, aber mit Herz!", tpl: "terrasse", time: 210, tables: 3, menu: ["keks-gs", "keks-bb", "keks-sh", "kuchen", "kaffee", "cappuccino", "limonade"],
          gap: [5, 8], maxItems: 2, patience: 75, plates: 5, cups: 5, wash: 11, burn: 12, events: 2, vitrine: { gs: 12, bb: 12, sh: 12 }, box: 0.35, ziel: { art: "bestellungen", n: 12 } }
      ] },
    { id: 4, name: "Brunch für alle", ort: "Die grosse Küche", bild: "gs-notiz",
      intro: "«Pancakes, Spiegeleier, Kakao mit Zimt … Zum Brunch wünscht sich jeder etwas anderes. Das wird eine Kunst!»",
      shifts: [
        { key: "4-1", name: "Pancakes!", text: "Teig in den Mixer, dann in die Pfanne. Nicht anbrennen lassen!", tpl: "brunch", time: 210, tables: 3, menu: ["pancakes", "kaffee", "saft"],
          gap: [10, 14], maxItems: 2, patience: 95, plates: 5, cups: 5, wash: 12, burn: 12, events: 1, ziel: { art: "bestellungen", n: 7 },
          neu: "Neu: die Pfanne. Sie brät von allein, aber was fertig ist, brennt bald an." },
        { key: "4-2", name: "Frühstücksteller", text: "Spiegelei und Brötchen. Neu: heisse Schokolade.", tpl: "brunch", time: 220, tables: 3, menu: ["pancakes", "fruehstueck", "kaffee", "kakao"],
          gap: [9, 13], maxItems: 2, patience: 90, plates: 5, cups: 5, wash: 12, burn: 12, events: 1, ziel: { art: "bestellungen", n: 8 } },
        { key: "4-3", name: "Dough Vincis Kunstwerke", text: "Neu im Team: Dough Vinci verziert die Teller. Manche Gäste wollen es verziert.", tpl: "brunch", time: 220, tables: 3, menu: ["pancakes", "kuchen", "keks-dv", "kaffee", "kakao"],
          gap: [9, 13], maxItems: 2, patience: 90, plates: 6, cups: 5, wash: 12, burn: 12, events: 1, deko: 0.45, vitrine: { dv: 10 }, ziel: { art: "bestellungen", n: 8 }, team: ["dough-vinci"],
          neu: "Ein Stern ✦ auf dem Zettel heisst «verziert». Teller auf den Dekotisch stellen: Dough Vinci macht den Rest." },
        { key: "4-4", name: "Mit Zimt, bitte!", text: "Charming Churros Tipp: Zimt auf Cappuccino und Kakao.", tpl: "brunch", time: 220, tables: 3, menu: ["pancakes", "fruehstueck", "kaffee", "cappuccino", "kakao"],
          gap: [8, 12], maxItems: 2, patience: 88, plates: 5, cups: 5, wash: 12, burn: 12, events: 1, zimt: 0.45, ziel: { art: "bestellungen", n: 9 },
          neu: "Ein Zimtstern auf dem Zettel heisst «mit Zimt». Getränk zum Zimtstreuer bringen." },
        { key: "4-5", name: "Vorbereitung ist alles", text: "Nur wenig Zutaten und nichts wegwerfen! Plane gut.", tpl: "brunch", time: 220, tables: 3, menu: ["pancakes", "fruehstueck", "kaffee", "kakao"],
          gap: [9, 13], maxItems: 2, patience: 95, plates: 5, cups: 5, wash: 12, burn: 14, events: 1, vorrat: { pancake: 4, ei: 5 }, ziel: { art: "nullabfall" },
          neu: "Heute gibt es nur 4 Pancake-Teige und 5 Eier. Und nichts kommt in den Abfall!" },
        { key: "4-6", name: "Der grosse Brunch", text: "Eine Gruppe, verzierte Teller und Zimt überall.", tpl: "brunch", time: 240, tables: 3, menu: ["pancakes", "fruehstueck", "kuchen", "kaffee", "cappuccino", "kakao"],
          gap: [8, 12], maxItems: 3, patience: 85, plates: 6, cups: 5, wash: 12, burn: 12, events: 2, deko: 0.3, zimt: 0.3, gruppe: { at: 80, n: 5 }, ziel: { art: "ruf" } }
      ] },
    { id: 5, name: "Das Café wächst", ort: "Vorratskammer, Backstube und Café", bild: "gs-tablett",
      intro: "«Drei Räume, zwei Öfen, viele Gäste … Vielleicht muss ich ja doch nicht alles allein machen?»",
      shifts: [
        { key: "5-1", name: "Die Vorratskammer", text: "Die Zutaten sind knapp. Eine Lieferung kommt später.", tpl: "gross", time: 230, tables: 3, menu: ["keks-gs", "keks-bb", "keks-sh", "kaffee", "cappuccino"],
          gap: [9, 13], maxItems: 2, patience: 90, plates: 5, cups: 5, wash: 12, burn: 12, events: 1, vorrat: { gs: 2, bb: 1, sh: 1 }, extra: ["lieferung"], ziel: { art: "bestellungen", n: 8 },
          neu: "Wenn die Lieferkiste kommt: Kiste nehmen und ins Regal räumen." },
        { key: "5-2", name: "Choc Noir übernimmt die Qualität", text: "Neu im Team: Choc Noir passt auf, dass nichts anbrennt.", tpl: "gross", time: 230, tables: 3, menu: ["keks-gs", "keks-bb", "keks-cn", "keks-sh", "kaffee", "cappuccino"],
          gap: [8, 12], maxItems: 2, patience: 88, plates: 5, cups: 5, wash: 12, burn: 10, events: 1, ziel: { art: "bestellungen", n: 10 }, team: ["choc-noir"], oefen: 2,
          neu: "Choc Noir holt Fertiges aus dem Ofen und merkt, wenn etwas Falsches serviert werden soll." },
        { key: "5-3", name: "Ein Team, viele Hände", text: "Wähle drei Helfer. Lass dein Team 12 Aufgaben erledigen.", tpl: "gross", time: 230, tables: 3, menu: ["keks-gs", "keks-bb", "keks-cn", "keks-sh", "kaffee", "cappuccino", "kakao"],
          gap: [7, 11], maxItems: 2, patience: 85, plates: 5, cups: 5, wash: 12, burn: 11, events: 2, oefen: 2, ziel: { art: "team", n: 12 } },
        { key: "5-4", name: "Kaputt?!", text: "Heute streiken die Maschinen. Reparieren mit F!", tpl: "gross", time: 230, tables: 3, menu: ["keks-gs", "keks-bb", "keks-cn", "keks-sh", "kaffee", "cappuccino", "kakao"],
          gap: [8, 12], maxItems: 2, patience: 88, plates: 5, cups: 5, wash: 12, burn: 11, events: 2, oefen: 2, extra: ["kaputt", "spur"], ziel: { art: "ruf" },
          neu: "Eine kaputte Maschine raucht. Hingehen und F drücken, dann geht sie wieder." },
        { key: "5-5", name: "Null Verschwendung", text: "Backe nur, was gebraucht wird. Nichts in den Abfall!", tpl: "gross", time: 230, tables: 3, menu: ["keks-gs", "keks-bb", "keks-cn", "keks-sh", "kaffee", "cappuccino"],
          gap: [8, 12], maxItems: 2, patience: 90, plates: 5, cups: 5, wash: 12, burn: 13, events: 1, oefen: 2, box: 0.3, ziel: { art: "nullabfall" } },
        { key: "5-6", name: "Inspektion im grossen Café", text: "Drei Räume, und alles soll glänzen.", tpl: "gross", time: 240, tables: 3, menu: ["keks-gs", "keks-bb", "keks-cn", "keks-sh", "kaffee", "cappuccino", "kakao"],
          gap: [7, 11], maxItems: 2, patience: 85, plates: 5, cups: 5, wash: 12, burn: 11, events: 2, oefen: 2, box: 0.25, extra: ["inspektion"], ziel: { art: "sauber", n: 75 } }
      ] },
    { id: 6, name: "Cinnamon Jazz Club", ort: "Der Jazzclub nebenan", bild: "gs-teller",
      intro: "«Charming Churro singt heute Abend! Vor der Show und in der Pause kommen alle gleichzeitig. Also: vorbereiten!»",
      shifts: [
        { key: "6-1", name: "Soundcheck", text: "Neu im Team: Charming Churro. Ihre Auftritte machen die Gäste geduldig.", tpl: "jazz", time: 210, tables: 3, menu: ["kuchen", "keks-cc", "kaffee", "kakao"],
          gap: [10, 14], maxItems: 2, patience: 90, plates: 5, cups: 5, wash: 12, burn: 12, events: 1, vitrine: { cc: 10 }, licht: "abend", ziel: { art: "bestellungen", n: 7 }, team: ["charming-churro"],
          neu: "Charming Churro tritt auf: Während der Show warten alle Gäste ganz geduldig." },
        { key: "6-2", name: "Vor der Show", text: "Die Gäste kommen in Wellen. Bereite Getränke vor!", tpl: "jazz", time: 220, tables: 4, menu: ["kuchen", "keks-cc", "keks-gs", "kaffee", "cappuccino", "kakao"],
          gap: [9, 13], maxItems: 2, patience: 85, plates: 6, cups: 6, wash: 12, burn: 12, events: 1, vitrine: { cc: 10, gs: 10 }, wellen: [[5, 4], [95, 4]], licht: "abend", ziel: { art: "bestellungen", n: 8 },
          neu: "Wellen: Viele Gäste auf einmal. In der Vorbereitung kannst du Getränke auf die Anrichte stellen." },
        { key: "6-3", name: "Pause im Konzert", text: "In der Pause wollen alle gleichzeitig etwas.", tpl: "jazz", time: 220, tables: 4, menu: ["kuchen", "keks-cc", "keks-gs", "kaffee", "cappuccino", "kakao"],
          gap: [11, 15], maxItems: 2, patience: 80, plates: 6, cups: 6, wash: 12, burn: 12, events: 2, vitrine: { cc: 10, gs: 10 }, wellen: [[5, 3], [80, 4], [150, 4]], zimt: 0.25, licht: "abend", ziel: { art: "ruf" } },
        { key: "6-4", name: "Zugabe!", text: "Die Show wird länger. Halte die Gäste glücklich.", tpl: "jazz", time: 240, tables: 4, menu: ["kuchen", "keks-cc", "keks-gs", "keks-sh", "kaffee", "cappuccino", "kakao"],
          gap: [8, 12], maxItems: 2, patience: 82, plates: 6, cups: 6, wash: 12, burn: 12, events: 2, vitrine: { cc: 10, gs: 10, sh: 8 }, wellen: [[5, 4], [120, 4]], zimt: 0.3, licht: "nacht", extra: ["auftritt"], ziel: { art: "bestellungen", n: 12 } },
        { key: "6-5", name: "Kakao um Mitternacht", text: "Spät in der Nacht: Kakao mit Zimt für alle.", tpl: "jazz", time: 220, tables: 4, menu: ["keks-cc", "keks-sh", "kaffee", "kakao", "cappuccino"],
          gap: [8, 12], maxItems: 2, patience: 85, plates: 6, cups: 6, wash: 12, burn: 12, events: 1, vitrine: { cc: 12, sh: 10 }, zimt: 0.5, licht: "nacht", ziel: { art: "bestellungen", n: 10 } },
        { key: "6-6", name: "Churros grosse Jazz-Nacht", text: "Volles Haus, drei Wellen und eine Zugabe.", tpl: "jazz", time: 250, tables: 4, menu: ["kuchen", "keks-cc", "keks-gs", "keks-sh", "kaffee", "cappuccino", "kakao"],
          gap: [7, 11], maxItems: 3, patience: 80, plates: 6, cups: 6, wash: 12, burn: 11, events: 2, vitrine: { cc: 12, gs: 10, sh: 10 }, wellen: [[5, 4], [90, 4], [170, 4]], zimt: 0.3, licht: "nacht", extra: ["auftritt"], ziel: { art: "ruf" } }
      ] },
    { id: 7, name: "Catering durch die Stadt", ort: "Museum, Nachtcafé und mehr", bild: "gs-box",
      intro: "«Die ganze Stadt will DARLINGS-Cookies! Für jedes Fest das Richtige, und alles pünktlich.»",
      shifts: [
        { key: "7-1", name: "Dough Vincis Vernissage", text: "Ausstellung im Museum: Fülle den Catering-Korb und bediene die Kunstfreunde.", tpl: "vernissage", time: 240, tables: 2, menu: ["keks-dv", "keks-gs", "keks-bb", "kaffee", "cappuccino"],
          gap: [11, 15], maxItems: 2, patience: 90, plates: 5, cups: 5, wash: 12, burn: 12, events: 1, deko: 0.5, box: 0.3, catering: [["dv", "dv", "dv", "dv"], ["gs", "gs", "bb", "bb"]], extra: ["kunst"], ziel: { art: "catering" },
          neu: "Catering: Zwei Boxen gehören in den Korb. Die Liste steht oben rechts." },
        { key: "7-2", name: "Choc Noirs Mitternachtsdienst", text: "Eine Nacht voller Ermittlungen: Choc Noir und sein Team brauchen Kaffee.", tpl: "nacht", time: 230, tables: 3, menu: ["keks-cn", "keks-gs", "kaffee", "cappuccino", "kakao"],
          gap: [8, 12], maxItems: 2, patience: 85, plates: 5, cups: 6, wash: 12, burn: 12, events: 1, licht: "nacht", box: 0.25, extra: ["spur"], ziel: { art: "bestellungen", n: 8 } },
        { key: "7-3", name: "Sweethearts Überraschung", text: "Jeder Gast bekommt seinen Lieblings-Cookie. Sweetheart hat alles geplant.", tpl: "backstube", time: 240, tables: 3, menu: ["keks-gs", "keks-bb", "keks-cn", "keks-dv", "keks-sh", "keks-cc", "kaffee", "kakao"],
          gap: [9, 13], maxItems: 2, patience: 95, plates: 6, cups: 5, wash: 12, burn: 12, events: 1, lieblinge: true, ziel: { art: "bestellungen", n: 8 },
          neu: "Jeder DARLING bestellt seinen eigenen Cookie. Backe auf Vorrat!" },
        { key: "7-4", name: "Lieferung für die Bibliothek", text: "Vier Catering-Boxen, und das Café ist auch noch offen.", tpl: "vernissage", time: 240, tables: 2, menu: ["keks-gs", "keks-bb", "keks-cn", "kaffee", "kakao"],
          gap: [12, 16], maxItems: 2, patience: 95, plates: 5, cups: 5, wash: 12, burn: 12, events: 1, catering: [["gs", "gs", "gs", "gs"], ["bb", "bb", "cn", "cn"], ["cn", "cn", "cn", "cn"], ["gs", "bb", "cn", "gs"]], ziel: { art: "catering" } },
        { key: "7-5", name: "Die Nachtschicht", text: "Nachts zum Mitnehmen: Boxen und Kakao an der Theke.", tpl: "nacht", time: 230, tables: 3, menu: ["keks-cn", "keks-sh", "keks-gs", "kakao", "cappuccino"],
          gap: [7, 11], maxItems: 2, patience: 85, plates: 5, cups: 6, wash: 12, burn: 12, events: 2, licht: "nacht", box: 0.5, zimt: 0.3, ziel: { art: "boxen", n: 5 } },
        { key: "7-6", name: "Der grosse Catering-Tag", text: "Catering, Inspektion und volle Tische.", tpl: "vernissage", time: 250, tables: 2, menu: ["keks-dv", "keks-gs", "keks-bb", "keks-sh", "kaffee", "cappuccino"],
          gap: [10, 14], maxItems: 2, patience: 90, plates: 5, cups: 5, wash: 12, burn: 12, events: 2, deko: 0.4, catering: [["sh", "sh", "sh", "sh"], ["dv", "dv", "bb", "bb"], ["gs", "gs", "sh", "sh"]], extra: ["inspektion", "kunst"], ziel: { art: "catering" } }
      ] },
    { id: 8, name: "Das grosse DARLINGS-Fest", ort: "Festzelt und Festplatz", bild: "gs-teller",
      intro: "«Das ganze Fest isst bei uns! Allein schaffe ich das nie. Aber zusammen …»",
      shifts: [
        { key: "8-1", name: "Der Aufbau", text: "Vor dem Fest: Backe in der Vorbereitung 24 Cookies vor.", tpl: "fest", time: 200, tables: 3, menu: ["keks-gs", "keks-bb", "keks-cc", "kaffee", "limonade"],
          gap: [10, 14], maxItems: 2, patience: 95, plates: 6, cups: 6, wash: 12, burn: 12, events: 1, licht: "abend", ziel: { art: "backen", n: 24 } },
        { key: "8-2", name: "Der Kaffeestand", text: "Alle wollen Kaffee. Biscoff, hilf!", tpl: "fest", time: 220, tables: 3, menu: ["keks-gs", "keks-bb", "kaffee", "cappuccino", "kakao", "limonade"],
          gap: [7, 10], maxItems: 2, patience: 85, plates: 6, cups: 7, wash: 12, burn: 12, events: 1, zimt: 0.3, licht: "abend", ziel: { art: "bestellungen", n: 12 } },
        { key: "8-3", name: "Der Dessertstand", text: "Verzierte Cookies und Boxen für die Festgäste.", tpl: "fest", time: 230, tables: 3, menu: ["keks-gs", "keks-dv", "keks-sh", "keks-cc", "kaffee", "limonade"],
          gap: [8, 12], maxItems: 2, patience: 88, plates: 6, cups: 6, wash: 12, burn: 12, events: 1, deko: 0.4, box: 0.4, extra: ["kunst"], licht: "abend", ziel: { art: "boxen", n: 6 } },
        { key: "8-4", name: "Mittagsansturm", text: "Eine Gruppe, die Theke und volle Tische.", tpl: "fest", time: 230, tables: 3, menu: ["keks-gs", "keks-bb", "keks-cn", "keks-cc", "kaffee", "cappuccino", "limonade"],
          gap: [6, 9], maxItems: 2, patience: 80, plates: 6, cups: 6, wash: 11, burn: 11, events: 2, box: 0.3, gruppe: { at: 90, n: 6 }, licht: "abend", extra: ["auftritt"], ziel: { art: "ruf" } },
        { key: "8-5", name: "Alle helfen mit", text: "Heute ist das ganze Team dabei. Lass alle mithelfen!", tpl: "fest", time: 240, tables: 3, menu: ["keks-gs", "keks-bb", "keks-cn", "keks-dv", "keks-sh", "keks-cc", "kaffee", "cappuccino", "kakao", "limonade"],
          gap: [6, 9], maxItems: 2, patience: 82, plates: 6, cups: 6, wash: 11, burn: 11, events: 2, deko: 0.3, zimt: 0.3, box: 0.3, slots: 5, licht: "nacht", ziel: { art: "team", n: 20 } },
        { key: "8-6", name: "Das grosse DARLINGS-Fest", text: "Das Finale: Catering, Gruppe, Theke und Charming Churro auf der Bühne.", tpl: "fest", time: 270, tables: 3, menu: ["keks-gs", "keks-bb", "keks-cn", "keks-dv", "keks-sh", "keks-cc", "kaffee", "cappuccino", "kakao", "limonade"],
          gap: [6, 9], maxItems: 3, patience: 82, plates: 6, cups: 6, wash: 11, burn: 11, events: 2, deko: 0.3, zimt: 0.3, box: 0.3, slots: 5, licht: "nacht", gruppe: { at: 120, n: 6 },
          catering: [["gs", "bb", "cn", "dv"], ["sh", "cc", "gs", "sh"]], extra: ["auftritt", "kunst"], ziel: { art: "ruf" }, finale: true }
      ] }
  ];

  /* ---------- extra modes ---------- */
  var MODES = {
    endlos: { key: "endlos", name: "Endlos-Café", text: "Immer mehr Gäste. Wie lange hältst du den guten Ruf?", tpl: "cafe", time: 0, tables: 4, menu: ALL6,
      gap: [9, 13], maxItems: 3, patience: 78, plates: 4, cups: 3, wash: 15, burn: 11, events: 2, endless: true },
    frei: { key: "frei", name: "Gemütliches Café", text: "Ohne Uhr und ohne Ungeduld: in Ruhe ausprobieren.", tpl: "cafe", time: 0, tables: 4, menu: ALL6,
      gap: [6, 9], maxItems: 2, patience: 0, plates: 5, cups: 4, wash: 10, burn: 40, events: 1, relaxed: true }
  };
  var BACKSTUBE = [
    { key: "b1", name: "Blech um Blech", text: "Backe 24 Cookies in drei Minuten.", tpl: "backstube", time: 180, tables: 2, menu: ["keks-gs", "keks-bb", "kaffee"], gap: [14, 18], maxItems: 1, patience: 120, plates: 5, cups: 5, wash: 12, burn: 13, events: 0, ziel: { art: "backen", n: 24 } },
    { key: "b2", name: "Drei Sorten", text: "Je ein Blech Gold Standard, Biscoff und Choc Noir: 18 Cookies.", tpl: "backstube", time: 170, tables: 2, menu: ["keks-gs", "keks-bb", "keks-cn"], gap: [16, 20], maxItems: 1, patience: 120, plates: 5, cups: 5, wash: 12, burn: 12, events: 0, ziel: { art: "backen", n: 18, sorten: 3 } },
    { key: "b3", name: "Boxen-Profi", text: "Sechs Cookie-Boxen für die Theke.", tpl: "backstube", time: 220, tables: 1, menu: ["keks-gs", "keks-bb", "keks-sh"], gap: [10, 13], maxItems: 1, patience: 110, plates: 5, cups: 5, wash: 12, burn: 12, events: 0, box: 0.85, ziel: { art: "boxen", n: 6 } },
    { key: "b4", name: "Knappe Zutaten", text: "Nur zwei Teige pro Sorte und nichts wegwerfen.", tpl: "backstube", time: 220, tables: 2, menu: ["keks-gs", "keks-bb", "keks-sh"], gap: [10, 13], maxItems: 2, patience: 110, plates: 5, cups: 5, wash: 12, burn: 13, events: 0, box: 0.4, vorrat: { gs: 2, bb: 2, sh: 2 }, ziel: { art: "nullabfall" } },
    { key: "b5", name: "Kunst am Keks", text: "Acht verzierte Cookies. Ohne Dough Vinci: F am Dekotisch.", tpl: "backstube", time: 230, tables: 3, menu: ["keks-dv", "keks-gs", "keks-cc"], gap: [10, 13], maxItems: 1, patience: 110, plates: 6, cups: 5, wash: 12, burn: 12, events: 0, deko: 1, ziel: { art: "bestellungen", n: 8 } },
    { key: "b6", name: "Der Meisterbäcker", text: "Alle sechs Sorten in den Catering-Korb.", tpl: "vernissage", time: 260, tables: 1, menu: ["keks-gs", "keks-bb", "keks-cn", "keks-dv", "keks-sh", "keks-cc"], gap: [18, 24], maxItems: 1, patience: 120, plates: 5, cups: 5, wash: 12, burn: 12, events: 0,
      catering: [["gs", "gs", "bb", "bb"], ["cn", "cn", "dv", "dv"], ["sh", "sh", "cc", "cc"]], ziel: { art: "catering" } }
  ];
  var ZUSAMMEN = [
    { key: "z1", name: "Zu zweit: Kaffee und Kuchen", text: "Einer mit den Tasten, einer tippt. Gemeinsame Punkte!", tpl: "cafe", time: 180, tables: 3, menu: ["kuchen", "kaffee", "saft", "burger"], gap: [8, 12], maxItems: 2, patience: 85, plates: 5, cups: 5, wash: 11, burn: 14, events: 1, ziel: { art: "bestellungen", n: 10 } },
    { key: "z2", name: "Zu zweit: Die Backstube", text: "Einer backt, einer serviert.", tpl: "backstube", time: 210, tables: 3, menu: ["keks-gs", "keks-bb", "keks-cn", "kaffee", "cappuccino"], gap: [8, 11], maxItems: 2, patience: 85, plates: 5, cups: 5, wash: 11, burn: 12, events: 1, ziel: { art: "bestellungen", n: 12 } },
    { key: "z3", name: "Zu zweit: Das Fest", text: "Theke, Tische, Korb: Ihr schafft das zusammen.", tpl: "fest", time: 240, tables: 3, menu: ["keks-gs", "keks-bb", "keks-cc", "keks-sh", "kaffee", "limonade", "kakao"], gap: [6, 9], maxItems: 2, patience: 82, plates: 6, cups: 6, wash: 11, burn: 11, events: 2, box: 0.3, licht: "abend",
      catering: [["gs", "gs", "cc", "cc"], ["bb", "sh", "bb", "sh"]], ziel: { art: "ruf" } }
  ];

  /* ---------- the team: the five DARLINGS who can help (from when on) ---------- */
  var TEAM = [
    { id: "biscoff-break", name: "Biscoff Break", rolle: "Barista", ab: "2-3", farbe: "#7FB3D3",
      text: "Macht Kaffee, Cappuccino, Kakao und Limonade und bringt sie an den Tisch.", gut: ["kaffee", "cappuccino", "kakao", "saft", "limonade"] },
    { id: "the-sweetheart", name: "Sweetheart", rolle: "Gästebetreuung", ab: "3-3", farbe: "#F29CA3",
      text: "Begrüsst die Gäste (sie warten geduldiger), räumt Tische ab und wäscht ab.", gut: ["tische"] },
    { id: "dough-vinci", name: "Dough Vinci", rolle: "Food-Künstler", ab: "4-3", farbe: "#EE5C8F",
      text: "Verziert jeden Teller auf dem Dekotisch sofort. Verzierte Bestellungen bringen doppelt Trinkgeld.", gut: ["deko"] },
    { id: "choc-noir", name: "Choc Noir", rolle: "Qualitätskontrolle", ab: "5-2", farbe: "#C8392D",
      text: "Holt Fertiges aus Ofen und Pfanne, bevor es anbrennt, und merkt falsche Bestellungen.", gut: ["ofen"] },
    { id: "charming-churro", name: "Charming Churro", rolle: "Unterhaltung", ab: "6-1", farbe: "#C97B3A",
      text: "Tritt immer wieder auf: Dann warten alle Gäste geduldig, und es kommen mehr Gäste.", gut: ["buehne"] }
  ];

  /* ---------- the Café-Werkstatt: upgrades bought with café coins (never real money) ----------
     Each one changes one number (see effect names in the game). */
  var UPGRADES = [
    { id: "kaffee1", name: "Schnellere Kaffeemaschine", text: "Kaffee in 3.5 statt 5 Sekunden.", preis: 150, bild: "kaffee", gruppe: "Getränke" },
    { id: "kaffee2", name: "Turbo-Kaffeemaschine", text: "Kaffee in 2.5 Sekunden.", preis: 300, bild: "kaffee", gruppe: "Getränke", braucht: "kaffee1" },
    { id: "kakao1", name: "Schneller Kakao", text: "Heisse Schokolade in 4 statt 6 Sekunden.", preis: 140, bild: "kakao", gruppe: "Getränke" },
    { id: "milch", name: "Profi-Milchdüse", text: "Milchschaum in einem Augenblick.", preis: 90, bild: "cappuccino", gruppe: "Getränke" },
    { id: "tassen", name: "Mehr Tassen", text: "2 saubere Tassen mehr in jeder Schicht.", preis: 80, bild: "tasse", gruppe: "Getränke" },
    { id: "ofen2", name: "Zweiter Backofen", text: "Zwei Bleche gleichzeitig backen.", preis: 250, bild: "ofen", gruppe: "Backstube" },
    { id: "heissluft", name: "Heissluftofen", text: "Backen in 6.5 statt 9 Sekunden.", preis: 220, bild: "ofen", gruppe: "Backstube" },
    { id: "blech", name: "Grösseres Blech", text: "9 statt 6 Cookies pro Blech.", preis: 180, bild: "blech", gruppe: "Backstube" },
    { id: "mixer", name: "Doppelmixer", text: "Der Teig ist in 2.5 statt 4 Sekunden fertig.", preis: 130, bild: "mixer", gruppe: "Backstube" },
    { id: "gitter", name: "Kühlgitter XL", text: "Cookies kühlen doppelt so schnell ab.", preis: 120, bild: "gitter", gruppe: "Backstube" },
    { id: "form", name: "Ausstecher-Set", text: "Formen geht doppelt so schnell.", preis: 100, bild: "teig", gruppe: "Backstube" },
    { id: "vorrat", name: "Grössere Vorratskammer", text: "Bei knappen Zutaten: 1 Teig mehr von jeder Sorte.", preis: 120, bild: "glas", gruppe: "Backstube" },
    { id: "eieruhr", name: "Goldene Eieruhr", text: "Alles brennt 4 Sekunden später an.", preis: 110, bild: "uhr", gruppe: "Küche" },
    { id: "messer", name: "Scharfes Messer", text: "Schneiden in 1 statt 1.5 Sekunden.", preis: 90, bild: "messer", gruppe: "Küche" },
    { id: "pfanne", name: "Grosse Pfanne", text: "Die Pfanne brät schneller.", preis: 120, bild: "pfanne", gruppe: "Küche" },
    { id: "spueler1", name: "Grösserer Geschirrspüler", text: "6 statt 4 Teile auf einmal.", preis: 180, bild: "spuele", gruppe: "Küche" },
    { id: "spueler2", name: "Schnellspüler", text: "Der Geschirrspüler ist ein Drittel schneller.", preis: 200, bild: "spuele", gruppe: "Küche" },
    { id: "teller", name: "Mehr Teller", text: "2 saubere Teller mehr in jeder Schicht.", preis: 80, bild: "teller", gruppe: "Küche" },
    { id: "flaeche", name: "Zusätzliche Arbeitsfläche", text: "Ein Platz mehr auf der Anrichte.", preis: 100, bild: "anrichte", gruppe: "Café" },
    { id: "tablett", name: "Serviertablett", text: "Trage bis zu 3 fertige Sachen auf einmal.", preis: 200, bild: "tablett", gruppe: "Café" },
    { id: "rollwagen", name: "Rollwagen", text: "Beim Abräumen 6 statt 4 Teile tragen.", preis: 90, bild: "wagen", gruppe: "Café" },
    { id: "schuhe", name: "Bequeme Schuhe", text: "Gold Standard läuft etwas schneller.", preis: 140, bild: "schuh", gruppe: "Café" },
    { id: "boden", name: "Rutschfester Boden", text: "Weniger Pfützen.", preis: 100, bild: "boden", gruppe: "Café" },
    { id: "tuer", name: "Zweite Tür", text: "Eine Abkürzung zwischen den Räumen.", preis: 160, bild: "tuer", gruppe: "Café" },
    { id: "stuehle", name: "Gemütliche Stühle", text: "Die Gäste warten 10 % länger.", preis: 150, bild: "stuhl", gruppe: "Gäste" },
    { id: "blumen", name: "Blumen auf den Tischen", text: "Die Gäste warten 5 % länger.", preis: 60, bild: "blume", gruppe: "Gäste" },
    { id: "glocke", name: "Goldene Glocke", text: "Die Gäste bestellen schneller.", preis: 60, bild: "glocke", gruppe: "Gäste" },
    { id: "lichter", name: "Lichterkette", text: "Jede Schicht beginnt mit etwas besserem Ruf.", preis: 70, bild: "licht", gruppe: "Gäste" },
    { id: "musik", name: "Musikbox", text: "Der Gold-Fokus lädt schneller.", preis: 120, bild: "musik", gruppe: "Gäste" },
    { id: "kasse", name: "Goldene Kasse", text: "10 % mehr Café-Münzen.", preis: 150, bild: "kasse", gruppe: "Gäste" },
    { id: "trinkgeld", name: "Trinkgeldglas", text: "+5 Münzen für jede schnelle Bestellung.", preis: 100, bild: "glas", gruppe: "Gäste" },
    { id: "tisch", name: "Extra-Tisch", text: "Ein Tisch mehr im Café. Mehr Gäste, aber auch mehr Arbeit! (Ein- und ausschaltbar.)", preis: 160, bild: "tisch", gruppe: "Gäste", schalter: true },
    { id: "tafel", name: "Kreidetafel «Tagesangebot»", text: "Gäste bestellen öfter, was schon fertig ist.", preis: 90, bild: "tafel", gruppe: "Gäste" }
  ];

  /* ---------- decorations for «Mein Traumcafé» (only for looks) ---------- */
  var DEKO = [
    { id: "zitronenbaum", name: "Zitronenbäumchen", preis: 60, bild: "deko-zitronenbaum", h: 92 },
    { id: "hortensie", name: "Hortensie", preis: 40, bild: "deko-hortensie", h: 64 },
    { id: "tafel", name: "Kreidetafel", preis: 40, bild: "deko-tafel", h: 70 },
    { id: "kranz", name: "Herzkranz", preis: 50, bild: "deko-kranz", h: 54, wand: true },
    { id: "lichterkette", name: "Lichterkette", preis: 50, bild: "deko-lichterkette", h: 36, wand: true },
    { id: "wandlampe", name: "Wandlampe", preis: 45, bild: "deko-wandlampe", h: 46, wand: true },
    { id: "regal", name: "Herzregal", preis: 70, bild: "deko-regal", h: 64, wand: true },
    { id: "etagere", name: "Etagere", preis: 55, bild: "deko-etagere", h: 60 },
    { id: "kasse", name: "Alte Kasse", preis: 65, bild: "deko-kasse", h: 56 },
    { id: "lebkuchen", name: "Lebkuchenmann", preis: 30, bild: "deko-lebkuchen", h: 40, wand: true }
  ];

  /* ---------- ribbons (blue first-place ribbons) ---------- */
  var RIBBONS = [
    { id: "griff", name: "Alles im Griff", text: "Eine Schicht zu Ende gebracht." },
    { id: "blitz", name: "Blitzblank", text: "Feierabend ohne ein einziges schmutziges Geschirr." },
    { id: "profi", name: "Küchenprofi", text: "Zehn Sachen richtig serviert (zusammengezählt)." },
    { id: "multi", name: "Multitasking-Meister", text: "Kaffee, Topf und Geschirrspüler liefen gleichzeitig." },
    { id: "gast", name: "Der perfekte Gastgeber", text: "Kein Gast ist in einer Schicht ungeduldig gegangen." },
    { id: "hilf", name: "Hilfsbereit", text: "In einer Schicht dreimal aufgewischt." },
    { id: "gold", name: "Gold Standard", text: "5 Sterne in «Alles auf einmal» oder «Volles Haus»." },
    { id: "ofenfrisch", name: "Ofenfrisch", text: "Das erste Blech Cookies gebacken." },
    { id: "baecker", name: "Meisterbäcker", text: "100 Cookies gebacken (zusammengezählt)." },
    { id: "alle6", name: "Alle sechs Sorten", text: "Jede DARLINGS-Sorte mindestens einmal gebacken." },
    { id: "vorbereitet", name: "Gut vorbereitet", text: "In der Vorbereitung 2 Bleche gebacken." },
    { id: "boxen", name: "Zum Mitnehmen", text: "10 Cookie-Boxen abgegeben (zusammengezählt)." },
    { id: "gruppe", name: "Die grosse Runde", text: "Eine Gruppe ganz bedient." },
    { id: "kunst", name: "Kunst auf dem Teller", text: "5 verzierte Teller serviert." },
    { id: "zimt", name: "Zimt-Zauber", text: "5 Getränke mit Zimt serviert." },
    { id: "pfanne", name: "Pfannen-Profi", text: "Eine ganze Brunch-Schicht ohne Angebranntes." },
    { id: "null", name: "Null Verschwendung", text: "Eine Schicht ohne Abfall (mit mindestens 5 Bestellungen)." },
    { id: "sauber", name: "Inspektion bestanden", text: "Bei einer Inspektion 90 % Sauberkeit." },
    { id: "team", name: "Gemeinsam sind wir besser", text: "Dein Team hat in einer Schicht 15 Aufgaben erledigt." },
    { id: "alleteam", name: "Alle an Bord", text: "Mit jedem Teammitglied mindestens einmal gearbeitet." },
    { id: "catering", name: "Pünktlich geliefert", text: "Einen Catering-Korb ganz gefüllt." },
    { id: "jazz", name: "Standing Ovation", text: "Eine Jazz-Schicht mit 5 Sternen." },
    { id: "werkstatt", name: "Handwerker", text: "5 Sachen in der Café-Werkstatt gekauft." },
    { id: "traum", name: "Mein Traumcafé", text: "Eine Dekoration aufgestellt." },
    { id: "muenzen", name: "Goldene Münzen", text: "1000 Café-Münzen verdient (zusammengezählt)." },
    { id: "zusammen", name: "Zusammen schmeckt's besser", text: "Eine Schicht zu zweit gespielt." },
    { id: "fest", name: "Das grosse DARLINGS-Fest", text: "Das Finale geschafft." },
    { id: "alle48", name: "The Golden Café", text: "Alle 48 Schichten mit mindestens 3 Sternen." }
  ];

  GOLD.D = {
    SORTS: SORTS, ROOMS: ROOMS, TEMPLATES: TEMPLATES, DISHES: DISHES, VARIANTS: VARIANTS,
    CHAPTERS: CHAPTERS, MODES: MODES, BACKSTUBE: BACKSTUBE, ZUSAMMEN: ZUSAMMEN,
    TEAM: TEAM, UPGRADES: UPGRADES, DEKO: DEKO, RIBBONS: RIBBONS,
    QUOTE: "«Das perfekte Café ist nicht das, in dem alles perfekt ist. Es ist das, in dem alle einen Platz haben.»"
  };
  /* every story shift knows its chapter and number */
  CHAPTERS.forEach(function (c) { c.shifts.forEach(function (s, i) { s.ch = c.id; s.nr = i + 1; s.story = true; }); });
})();
