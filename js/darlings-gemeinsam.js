/* =====================================================================
   DARLINGS – what all the games share (the shared save)

   One small record in this browser, "darlings-gemeinsam-v1", that every
   game can write to and DARLINGS World reads:
     fest      the six parts of «Das grosse Fest» that are done, and what
               the child chose in each: { bb: { t, wahl }, … }
     schaetze  the six treasures found inside the games: { tasse: t, … }
   Nothing is sent anywhere.

   «Das grosse Fest – Die Konfetti-Kanone»: one festival story, told from
   six sides. Each game has one part; only together do they make the whole
   story. The texts are here, so the games and the World tell it the same
   way. The finale is played in DARLINGS World on the Festplatz.

   window.DarlingsGemeinsam = {
     lesen()                      the shared record
     SCHAETZE                     the six treasures (id, name, wer, versteckt)
     schatzIcon(id)               an <svg> string    schatzBild(id)  an Image for a canvas
     hatSchatz(id)  findeSchatz(id)   find one: a small celebration, true if new
     schatzKnopf(id, cls)         a ready <button> for a menu (null once found)
     FEST                         the story: titel, teile [...]
     festTeil(id)  festFertig(id)  festWahl(id)  festStand()
     festStart(id, weiter)        the scene before a part (some ask a question first)
     festEnde(id, weiter)         the scene after a part, saves it and celebrates
     festSpeichern(id, wahl)      save a part that a game told in its own way
                                  (playing a part again shows the scene again; the first choice stays,
                                  unless none was saved yet)
     festFinale(weiter)           the finale (DARLINGS World)
     szene(o, weiter)             a story scene over the page (arrows, space or a tap)
     feier(text, icon)            a short celebration
   }
   ===================================================================== */
(function () {
  "use strict";

  var KEY = "darlings-gemeinsam-v1";
  var BASE = /\/spiele\//.test(window.location.pathname) ? "../" : "";
  var INK = "#3A1D12";

  /* ---------- the shared record ---------- */
  function leer() { return { v: 1, fest: {}, schaetze: {} }; }
  function lesen() {
    var o = leer();
    try {
      var raw = JSON.parse(window.localStorage.getItem(KEY) || "null");
      if (raw && typeof raw === "object") {
        if (raw.fest && typeof raw.fest === "object") Object.keys(raw.fest).forEach(function (k) {
          var f = raw.fest[k]; if (TEIL[k] && f) o.fest[k] = { t: Number(f.t) || 1, wahl: typeof f.wahl === "string" ? f.wahl : "" };
        });
        if (raw.schaetze && typeof raw.schaetze === "object") Object.keys(raw.schaetze).forEach(function (k) {
          if (SCHATZ[k] && raw.schaetze[k]) o.schaetze[k] = Number(raw.schaetze[k]) || 1;
        });
      }
    } catch (e) { /* no storage: everything still works, it is just forgotten */ }
    return o;
  }
  function schreiben(o) { try { window.localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) {} }

  /* ---------- the six treasures: each hides in ANOTHER friend's game ---------- */
  var SCHAETZE = [
    { id: "rosette", name: "Golds Rosette", wer: "golden-standard", versteckt: "biscoff-break", spiel: "Biscoff Breaks Spiel" },
    { id: "tasse", name: "Biscoffs Tasse", wer: "biscoff-break", versteckt: "choc-noir", spiel: "Choc Noirs Spiel" },
    { id: "lupe", name: "Noirs Lupe", wer: "choc-noir", versteckt: "dough-vinci", spiel: "Dough Vincis Spiel" },
    { id: "pinsel", name: "Vincis Pinsel", wer: "dough-vinci", versteckt: "golden-standard", spiel: "Gold Standards Spiel" },
    { id: "herz", name: "Sweethearts Herz", wer: "the-sweetheart", versteckt: "charming-churro", spiel: "Charming Churros Spiel" },
    { id: "note", name: "Churros Musiknote", wer: "charming-churro", versteckt: "the-sweetheart", spiel: "Sweethearts Spiel" }
  ];
  var SCHATZ = {};
  SCHAETZE.forEach(function (s) { SCHATZ[s.id] = s; });
  var ICONS = {
    rosette: '<path d="M22 34 L16 56 L23 52 L27 59 L31 38Z M42 34 L48 56 L41 52 L37 59 L33 38Z" fill="#2F5DA8" stroke="' + INK + '" stroke-width="3" stroke-linejoin="round"/>' +
      '<circle cx="32" cy="26" r="20" fill="#3D6FD1" stroke="' + INK + '" stroke-width="3.5"/><circle cx="32" cy="26" r="12" fill="#FFF6E1" stroke="' + INK + '" stroke-width="3"/>' +
      '<text x="32" y="32" text-anchor="middle" font-family="Bagel Fat One, sans-serif" font-size="16" fill="' + INK + '">1</text>',
    tasse: '<path d="M44 26 h6 a8 8 0 0 1 0 16 h-6" fill="none" stroke="' + INK + '" stroke-width="4"/>' +
      '<path d="M12 18 h34 v30 a8 8 0 0 1 -8 8 h-18 a8 8 0 0 1 -8 -8Z" fill="#4E89C9" stroke="' + INK + '" stroke-width="3.5" stroke-linejoin="round"/>' +
      '<ellipse cx="29" cy="19" rx="15" ry="4" fill="#5A3324" stroke="' + INK + '" stroke-width="2.5"/><path d="M22 9 q3 -4 0 -7 M32 10 q3 -4 0 -7" fill="none" stroke="#C9B8A8" stroke-width="2.5" stroke-linecap="round"/>',
    lupe: '<path d="M38 38 L56 56" stroke="' + INK + '" stroke-width="9" stroke-linecap="round"/><path d="M38 38 L56 56" stroke="#7A4A2C" stroke-width="5" stroke-linecap="round"/>' +
      '<circle cx="26" cy="26" r="17" fill="#CDEBF5" stroke="#E2B13C" stroke-width="5"/><circle cx="26" cy="26" r="19.5" fill="none" stroke="' + INK + '" stroke-width="2.5"/>' +
      '<path d="M18 20 q4 -6 10 -6" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/>',
    pinsel: '<path d="M12 54 L36 28" stroke="' + INK + '" stroke-width="9" stroke-linecap="round"/><path d="M12 54 L36 28" stroke="#C8873F" stroke-width="5" stroke-linecap="round"/>' +
      '<path d="M34 24 l6 -6 l6 6 l-6 6Z" fill="#B9BEC6" stroke="' + INK + '" stroke-width="2.5"/>' +
      '<path d="M42 16 q8 -10 14 -10 q0 7 -10 14Z" fill="#E8508F" stroke="' + INK + '" stroke-width="2.5" stroke-linejoin="round"/><circle cx="52" cy="22" r="3" fill="#8FC24B"/>',
    herz: '<path d="M32 56 C10 40 6 28 12 18 C18 8 30 10 32 20 C34 10 46 8 52 18 C58 28 54 40 32 56Z" fill="#E34B5A" stroke="' + INK + '" stroke-width="3.5" stroke-linejoin="round"/>' +
      '<path d="M18 22 q2 -6 8 -6" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity="0.8"/>',
    note: '<path d="M24 46 V12 L50 6 V40" fill="none" stroke="' + INK + '" stroke-width="5" stroke-linejoin="round"/><path d="M24 14 L50 8" stroke="' + INK + '" stroke-width="7"/>' +
      '<ellipse cx="17" cy="47" rx="9" ry="7" fill="#D94B3B" stroke="' + INK + '" stroke-width="3"/><ellipse cx="43" cy="41" rx="9" ry="7" fill="#D94B3B" stroke="' + INK + '" stroke-width="3"/>',
    konfetti: '<g stroke="' + INK + '" stroke-width="2.5" stroke-linejoin="round"><rect x="8" y="10" width="12" height="8" rx="2" fill="#E53B6E" transform="rotate(-20 14 14)"/>' +
      '<rect x="38" y="6" width="12" height="8" rx="2" fill="#F2B632" transform="rotate(25 44 10)"/><rect x="24" y="26" width="12" height="8" rx="2" fill="#3D6FD1" transform="rotate(-8 30 30)"/>' +
      '<rect x="46" y="34" width="12" height="8" rx="2" fill="#3FA64B" transform="rotate(30 52 38)"/><rect x="10" y="40" width="12" height="8" rx="2" fill="#8E5BD0" transform="rotate(15 16 44)"/>' +
      '<rect x="30" y="48" width="12" height="8" rx="2" fill="#F07A2E" transform="rotate(-30 36 52)"/></g>'
  };
  function schatzIcon(id) {
    return '<svg viewBox="0 0 64 64" width="64" height="64" aria-hidden="true" focusable="false">' + (ICONS[id] || "") + "</svg>";
  }
  var bilder = {};
  function schatzBild(id) {
    if (!bilder[id]) {
      var i = new Image();
      i.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(schatzIcon(id).replace("<svg ", '<svg xmlns="http://www.w3.org/2000/svg" '));
      bilder[id] = i;
    }
    return bilder[id];
  }
  function hatSchatz(id) { return !!lesen().schaetze[id]; }
  function gefundenSchatz() { var w = lesen(); return SCHAETZE.filter(function (s) { return w.schaetze[s.id]; }).map(function (s) { return s.id; }); }
  /* The treasures found in the town before they moved into the games still count (DARLINGS World adds them). */
  function alleGefunden() {
    var n = gefundenSchatz();
    try {
      var welt = JSON.parse(window.localStorage.getItem("darlings-welt-v1") || "null");
      if (welt && welt.schaetze) Object.keys(welt.schaetze).forEach(function (k) { if (welt.schaetze[k] && SCHATZ[k] && n.indexOf(k) === -1) n.push(k); });
    } catch (e) {}
    return n;
  }
  function findeSchatz(id) {
    if (!SCHATZ[id]) return false;
    var w = lesen(), neu = !w.schaetze[id];
    if (neu) { w.schaetze[id] = Date.now(); schreiben(w); }
    var s = SCHATZ[id], n = alleGefunden().length;
    feier(neu ? "Gefunden: " + s.name + "! " + (n < SCHAETZE.length ? "Noch " + (SCHAETZE.length - n) + " in den anderen Spielen versteckt." :
      "Alle sechs Schätze! In der DARLINGS World wartet in deinem Abenteuerpass eine Überraschung.") : s.name + " hast du schon gefunden.", id);
    return neu;
  }
  /* A small button for a menu that the arrows and the space bar can reach (and a finger). */
  function schatzKnopf(id, cls, label) {
    if (!SCHATZ[id] || hatSchatz(id)) return null;
    stil();
    var b = document.createElement("button");
    b.type = "button";
    b.className = "dg-schatz" + (cls ? " " + cls : "");
    b.innerHTML = schatzIcon(id);
    b.setAttribute("aria-label", label || "Etwas Verstecktes");
    b.title = label || "Etwas Verstecktes";
    b.addEventListener("click", function (e) {
      e.preventDefault(); e.stopPropagation();
      findeSchatz(id);
      b.classList.add("is-weg");
      setTimeout(function () { if (b.parentNode) b.parentNode.removeChild(b); }, 650);
    });
    return b;
  }

  /* =====================================================================
     DAS GROSSE FEST – Die Konfetti-Kanone
     Lines: [who, face 0–3 (friendly, happy, surprised, doubtful), text, picture?, more?]
     who: gs bb cn dv cc sh, or erz (the storyteller; with a picture it is shown too).
     more: { ort: a place below (the picture changes), kanone: true/false
     (Biscoff's confetti cannon stands on the left), konfetti: true (it
     starts to rain confetti), knall: true (the cannon goes off: PENG!) }
     ===================================================================== */
  var WER = { gs: "golden-standard", bb: "biscoff-break", cn: "choc-noir", dv: "dough-vinci", cc: "charming-churro", sh: "the-sweetheart" };
  var NAMEN = { gs: "Gold Standard", bb: "Biscoff Break", cn: "Choc Noir", dv: "Dough Vinci", cc: "Charming Churro", sh: "Sweetheart", erz: "" };
  var ORT = {
    werkstatt: "images/spiel/cn/ort-werkstatt.webp", theater: "images/spiel/sh/ort-theater.webp", buero: "images/spiel/cn/ort-buero.webp",
    cafe: "images/spiel/gs/ort-cafe.webp", festwand: "images/spiel/dv/ort-festmauer.webp", festplatz: "images/spiel/cn/ort-festplatz.webp",
    backstage: "images/spiel/cc/ort-backstage.webp", festnacht: "images/spiel/cn/ort-festplatz-nacht.webp"
  };
  /* where a tall picture is cut when the scene is wide (the lanterns of the night Festplatz stay in view) */
  var ORT_LAGE = {}; ORT_LAGE[ORT.festnacht] = "50% 30%";
  var KANONE = "images/spiel/fest/konfetti-kanone.webp";
  var B = { kurbelt: "images/spiel/bb/biscoff-kurbelt.webp", traurig: "images/spiel/bb/biscoff-traurig-kiste.webp",
    singt: "images/spiel/cc/churro-singt-hoch.webp", zeigt: "images/spiel/gs/gs-zeigt.webp" };

  var FEST = {
    titel: "Das grosse Fest",
    untertitel: "Die Konfetti-Kanone",
    text: "Morgen ist das grosse DARLINGS-Fest in Zürich. Doch seit gestern Abend regnet es immer wieder Konfetti über der Stadt. Jeder der sechs DARLINGS erlebt ein anderes Stück der Geschichte. Erst zusammen ergeben sie das Ganze.",
    teile: [
      { id: "bb", wer: "biscoff-break", titel: "Die Konfetti-Kanone", ort: "werkstatt",
        wo: "Biscoff Breaks Spiel: «Welten» und dort Welt 8, «Das grosse Fest».",
        offen: "In Biscoffs Werkstatt klappert, zischt und pfeift es. Was baut er da?",
        kurz: "Biscoff hat für das Finale eine Konfetti-Kanone mit Lauschohr gebaut. Beim Sortieren der Konfetti-Kekse ist sie plötzlich losgegangen.",
        ende: { ort: "werkstatt", kanone: true, zeilen: [
          ["bb", 1, "Geschafft! Alle Konfetti-Kekse sind in der Kanone. Jetzt nur noch das Lauschohr einstellen …", B.kurbelt],
          ["erz", 0, "Da ertönt von irgendwoher ein ganz hoher Ton. Die Kanone zittert. Und dann: PENG!", null, { knall: true }],
          ["erz", 0, "Eine bunte Wolke schiesst durchs offene Fenster. Über die Dächer, über den Fluss, über die ganze Stadt."],
          ["bb", 2, "Oh. Oh nein. Ich habe doch gar nichts gedrückt! Und der Regler klemmt auf «RIESIG»!"],
          ["bb", 3, "Was mache ich jetzt bloss?", B.traurig]],
          wahl: { frage: "Was macht Biscoff jetzt?", optionen: [
            { wert: "ehrlich", t: "Er erzählt den anderen ehrlich, was passiert ist.", zeilen: [["bb", 0, "Du hast recht. Ich sage es ihnen. Auch wenn es ein bisschen peinlich ist."]] },
            { wert: "allein", t: "Er versucht zuerst, alles allein aufzuräumen.", zeilen: [["bb", 3, "Ich räume ganz schnell alles weg. Niemand merkt etwas. … Hoffentlich."]] }] },
          nach: [["erz", 0, "Biscoff weiss noch nicht, wer den hohen Ton gesungen hat. Und in der Stadt wundern sich alle über den bunten Regen."]] } },

      { id: "cc", wer: "charming-churro", titel: "Das hohe C", ort: "theater",
        wo: "Charming Churros Spiel: im Startmenü «Das grosse Fest».",
        offen: "Am Abend vor dem Fest probt Charming Churro im leeren Theater. Ganz allein. Oder?",
        kurz: "Charming Churro hat ihr Lied für das Finale geprobt. Jedes Mal, wenn sie das hohe C sang, regnete es draussen Konfetti.",
        ende: { ort: "theater", zeilen: [
          ["erz", 0, "Ganz am Schluss holt Charming Churro tief Luft. Und singt ihr hohes C, so hoch wie ein Stern.", B.singt],
          ["erz", 0, "Draussen vor dem Fenster: PENG! Bunte Schnipsel wirbeln durch die Nacht.", B.singt, { konfetti: true }],
          ["cc", 2, "Schon wieder! Jedes Mal, wenn ich mein hohes C singe, regnet es draussen Konfetti. Fünfmal schon!"],
          ["cc", 1, "Ich weiss nicht, woher es kommt. Vielleicht applaudiert mir die ganze Stadt?"],
          ["cc", 3, "Weisst du was? Mein Lampenfieber ist plötzlich weg."]],
          wahl: { frage: "Wie will Charming Churro am Fest singen?", optionen: [
            { wert: "hoch", t: "Mit dem hohen C. So laut sie kann!", zeilen: [["cc", 1, "Wenn mir die Stadt Konfetti schenkt, dann singe ich für die ganze Stadt, Darling!"]] },
            { wert: "leise", t: "Etwas leiser. Das Fest gehört allen, nicht nur ihr.", zeilen: [["cc", 0, "Ich muss nicht die Lauteste sein. Ich will, dass alle mitsingen."]] }] } } },

      { id: "cn", wer: "choc-noir", titel: "Der Konfettiregen", ort: "buero",
        wo: "Choc Noirs Spiel: im Büro die Akte «FEST».",
        offen: "Am Morgen liegt die ganze Stadt voller Konfetti. Ein Fall für Choc Noir.",
        kurz: "Choc Noir hat herausgefunden: Die Kanone hat ein Lauschohr und geht beim höchsten Ton los. Charming Churros hohes C hat sie ausgelöst. Niemand war schuld.",
        ende: { ort: "buero", zeilen: [
          ["cn", 0, "Eine Kanone mit Lauschohr. Und eine Sängerin mit einem sehr hohen C."],
          ["cn", 2, "Niemand wollte etwas Böses. Das ist für einen Detektiv fast ein bisschen langweilig."],
          ["cn", 0, "Bleibt eine Frage: Was passiert mit der Kanone?"]],
          wahl: { frage: "Was schreibt Choc Noir in seinen Bericht?", optionen: [
            { wert: "plan", t: "Die Kanone darf ans Fest. Mit einem guten Plan.", zeilen: [["cn", 1, "Ich bewache sie persönlich. Plan A: PENG. Plan B: auch PENG, aber später."]] },
            { wert: "sicher", t: "Die Kanone bleibt sicher in der Werkstatt.", zeilen: [["cn", 3, "Sicher ist sicher. Am Fest werfen wir das Konfetti eben von Hand."]] }] } } },

      { id: "gs", wer: "golden-standard", titel: "Konfetti im Café", ort: "cafe",
        wo: "Gold Standards Spiel: «Mehr Spiele» und dort «Das grosse Fest».",
        offen: "Gold Standards Café sieht aus, als hätte jemand eine Wolke ausgeschüttelt.",
        kurz: "Gold Standard hat sein Café vom Konfetti befreit, das Konfetti nach Farben sortiert und Dough Vinci geschenkt. Für das Fest backt er Konfetti-Kekse.",
        start: { ort: "cafe", konfetti: true, zeilen: [
          ["erz", 0, "Am Morgen nach dem bunten Regen. Gold Standard schliesst sein Café auf."],
          ["gs", 2, "Konfetti! Auf den Tischen! In den Tassen! Im Zucker!"],
          ["gs", 3, "Gleich kommen die ersten Gäste. Und morgen ist das grosse Fest."]],
          wahl: { frage: "Wie räumt Gold Standard auf?", optionen: [
            { wert: "allein", t: "Ganz allein. Wie immer.", zeilen: [["gs", 0, "Ein perfektes Café führe ich allein. Fegen, servieren, polieren. Alles im Griff!"]] },
            { wert: "team", t: "Er bittet Sweetheart und Biscoff um Hilfe.", zeilen: [["gs", 3, "Hilfe annehmen ist auch eine Art, perfekt zu sein. Glaube ich."]] }] },
          nach: [["gs", 0, "So geht es: Zu einem Konfetti-Haufen laufen und F drücken. Und dazwischen die Gäste bedienen.", B.zeigt]] },
        ende: { ort: "cafe", zeilen: [
          ["gs", 1, "Sauber! Und alle Gäste sind satt."],
          ["gs", 0, "Das Konfetti habe ich natürlich nach Farben sortiert. Rot, Gelb, Blau, Grün und Gold. In fünf Gläser. Mit Etiketten."],
          ["gs", 3, "Wegwerfen? Viel zu schade. Ich bringe die Gläser zu Dough Vinci. Er weiss bestimmt etwas damit anzufangen."],
          ["gs", 1, "Und für das Fest backe ich Konfetti-Kekse. Mit bunten Streuseln. Ordentlich verteilt."]] } },

      { id: "dv", wer: "dough-vinci", titel: "Das Konfetti-Bild", ort: "festwand",
        wo: "Dough Vincis Spiel: im Atelier «Aufträge» und dort der Fest-Auftrag.",
        offen: "Vor Dough Vincis Atelier stehen fünf Gläser voller Konfetti. Mit Etiketten.",
        kurz: "Dough Vinci hat aus Gold Standards Konfetti ein riesiges Bild auf die Festwand geklebt. Ein Bild aus tausend bunten Punkten.",
        ende: { ort: "festwand", konfetti: true, zeilen: [
          ["dv", 1, "Ein Bild aus tausend Schnipseln. Es glitzert sogar!"],
          ["dv", 0, "Jetzt fehlt nur noch die Mitte der Festwand. Das grösste Stück. Das wichtigste Stück."]],
          wahl: { frage: "Was klebt Dough Vinci in die Mitte?", optionen: [
            { wert: "herz", t: "Ein riesiges Herz aus rotem Konfetti.", zeilen: [["dv", 1, "Ein Herz! Damit jeder sieht: Dieses Fest ist für alle."]] },
            { wert: "alle", t: "Alle DARLINGS, Hand in Hand.", zeilen: [["dv", 1, "Alle zusammen. Jeder in seiner Farbe. Sogar Choc Noir. In Schwarz, natürlich."]] },
            { wert: "kanone", t: "Die Konfetti-Kanone, mitten im Knall.", zeilen: [["dv", 2, "Die Kanone! Mit einem riesigen PENG! Das ist Kunst mit Knall."]] }] } } },

      { id: "sh", wer: "the-sweetheart", titel: "Ein Fest für alle", ort: "festplatz",
        wo: "Sweethearts Spiel: In der Stadt liegt Konfetti auf dem Weg. Folg der Spur!",
        offen: "Auf dem Weg zum Festplatz liegt eine Spur aus Konfetti. Wohin führt sie?",
        kurz: "Sweetheart hat Biscoff vor seiner Werkstatt gefunden. Er hat ihm zugehört, und zusammen hatten sie eine Idee: Die Kanone gehört ins Finale. Mit Absicht."
      }
    ]
  };
  var TEIL = {};
  FEST.teile.forEach(function (t, i) { t.nr = i + 1; TEIL[t.id] = t; });

  function festTeil(id) { return TEIL[id] || null; }
  function festFertig(id) { return !!lesen().fest[id]; }
  function festWahl(id) { var f = lesen().fest[id]; return f ? f.wahl : ""; }
  function festStand() {
    var w = lesen(), fertig = FEST.teile.filter(function (t) { return w.fest[t.id]; });
    var wahl = {}; FEST.teile.forEach(function (t) { wahl[t.id] = w.fest[t.id] ? w.fest[t.id].wahl : ""; });
    return { n: fertig.length, alle: fertig.length === FEST.teile.length, fertig: fertig.map(function (t) { return t.id; }), wahl: wahl };
  }
  function festSpeichern(id, wahl, still) {
    if (!TEIL[id]) return false;
    var w = lesen(), neu = !w.fest[id];
    if (neu || (wahl && !w.fest[id].wahl)) { w.fest[id] = { t: Date.now(), wahl: wahl || (w.fest[id] ? w.fest[id].wahl : "") }; schreiben(w); }
    var n = festStand().n;
    if (neu && !still) feier("Das grosse Fest: Teil " + n + " von " + FEST.teile.length + " erlebt! " + (n < FEST.teile.length ?
      "In der DARLINGS World siehst du auf dem Festplatz, was sich verändert hat." : "Alle sechs Teile! Auf dem Festplatz der DARLINGS World beginnt jetzt das Fest."), "konfetti");
    return neu;
  }

  /* a choice made before a part is played (Gold Standard decides how to clean up) */
  var vorher = {};
  function festStart(id, weiter) {
    var t = TEIL[id];
    if (!t || !t.start) { if (weiter) weiter(""); return; }
    szene(szeneVon(t, t.start), function (wahl) { vorher[id] = wahl || ""; if (weiter) weiter(wahl || ""); });
  }
  function festEnde(id, weiter, wahlVorher) {
    var t = TEIL[id];
    if (!t) { if (weiter) weiter(); return; }
    var vor = wahlVorher || vorher[id] || "";
    if (!t.ende) { festSpeichern(id, vor, true); zumFestplatz(function () { if (weiter) weiter(); }); return; }
    szene(szeneVon(t, t.ende), function (wahl) {
      festSpeichern(id, wahl || vor, true);
      zumFestplatz(function () { if (weiter) weiter(wahl || vor); });
    });
  }
  /* After every part: a card that leads to the Festplatz in DARLINGS World (or lets the child stay). */
  function zumFestplatz(weiter) {
    var st = festStand(), total = FEST.teile.length;
    var text = st.alle
      ? "Alle sechs Teile sind erlebt! Auf dem Festplatz in der DARLINGS World beginnt jetzt das grosse Finale."
      : "Teil " + st.n + " von " + total + " ist erlebt. Auf dem Festplatz in der DARLINGS World siehst du, was sich verändert hat, und wo der nächste Teil wartet.";
    szene({ ober: FEST.titel, titel: st.alle ? "Das Finale wartet!" : "Teil " + st.n + " von " + total + " geschafft!", bild: ORT.festplatz, konfetti: true,
      zeilen: [["erz", "", text]],
      wahl: { frage: "Wie geht es weiter?", optionen: [
        { t: "Weiter auf dem Festplatz in der DARLINGS World", wert: "welt" },
        { t: "Hier weiterspielen", wert: "hier" }] } },
      function (w) {
        if (w === "welt") { window.location.href = BASE + "welt.html?ziel=festplatz"; return; }
        if (weiter) weiter();
      });
  }
  function szeneVon(t, s) {
    return { ober: FEST.titel + " · Teil " + t.nr + " von " + FEST.teile.length, titel: t.titel, bild: ORT[s.ort] || ORT.festplatz, konfetti: !!s.konfetti, kanone: !!s.kanone,
      zeilen: s.zeilen, wahl: s.wahl, nach: s.nach, knopf: s === t.start ? "Los geht's!" : "Weiter" };
  }

  /* ---------- the finale: how it ends depends on what the child chose ---------- */
  function festEnding(w) {
    var gemeinsam = 0, knall = 0;
    if (w.bb === "ehrlich") gemeinsam++;
    if (w.gs === "team") gemeinsam++;
    if (w.sh === "zusammen" || w.sh === "zuhoeren") gemeinsam++;
    if (w.cc === "leise") gemeinsam++;
    if (w.dv === "alle") gemeinsam++;
    if (w.cc === "hoch") knall++;
    if (w.cn === "plan") knall++;
    if (w.dv === "kanone") knall++;
    if (w.sh === "genial") knall++;
    if (w.cn === "sicher") return { id: "anders", titel: "Das ungewöhnliche Fest", text: "Die Kanone blieb zu Hause, und trotzdem regnete es Konfetti. Manchmal wird ein Plan B das Schönste am ganzen Fest." };
    if (gemeinsam >= 3) return { id: "gemeinsam", titel: "Das Fest der Gemeinschaft", text: "Jeder hat geholfen, jeder hat zugehört. So ein Fest schafft keiner allein." };
    if (knall >= 3) return { id: "knall", titel: "Das spektakuläre Fest", text: "Ein Ton, ein Knall, ein Bild aus tausend Punkten: Dieses Fest hat die ganze Stadt gesehen. Und gehört." };
    return { id: "klein", titel: "Das kleine, feine Fest", text: "Nicht alles war perfekt. Aber alle waren da, und genau das zählt." };
  }
  function festFinale(weiter) {
    var w = festStand().wahl, e = festEnding(w), kanone = w.cn !== "sicher";
    var mitte = { herz: "In der Mitte: ein riesiges Herz.", alle: "In der Mitte: wir alle, Hand in Hand.", kanone: "In der Mitte: die Kanone. Mit Knall." }[w.dv] || "In der Mitte: alle Farben der Stadt.";
    var P = "images/spiel/dv/";
    /* It starts on the Festplatz at night (with the cannon, if it may come), moves to the
       festival wall for Dough Vinci's picture, back to the Festplatz for the high C, and ends
       at the wall in the confetti rain. */
    var zeilen = [
      ["erz", 0, "Der Abend des grossen DARLINGS-Fests. Lichterketten leuchten über dem Festplatz in Zürich."],
      ["gs", 1, w.gs === "team" ? "Konfetti-Kekse für alle! Zusammen mit Sweetheart und Biscoff gebacken. Zu dritt ging es viel schneller." : "Konfetti-Kekse für alle! Jede Streusel von mir persönlich gesetzt.", B.zeigt],
      ["dv", 1, "Und hier, die Festwand: mein Konfetti-Bild! " + mitte, P + "dv-jubelt.webp", { ort: "festwand" }],
      ["bb", w.bb === "ehrlich" ? 1 : 3, w.bb === "ehrlich" ? "Ich habe allen gesagt, dass es meine Kanone war. Und niemand war böse. Im Gegenteil!" : "Ich wollte alles allein aufräumen. Aber Sweetheart hat mich gefunden. Zum Glück.", P + "bb-pinsel.webp"],
      ["sh", 1, w.sh === "genial" ? "Biscoff, deine Kanone ist genial. Heute sehen es alle." : w.sh === "zuhoeren" ? "Manchmal muss man nichts Grosses sagen. Zuhören reicht schon." : "Fehler passieren. Darum räumen Freunde zusammen auf.", P + "sh-pinsel.webp"]
    ];
    if (kanone) zeilen.push(["cn", 0, "Die Kanone steht bereit. Ich bewache sie. Plan A: PENG.", P + "cn-pinsel.webp"]);
    else zeilen.push(["bb", 3, "Meine Kanone bleibt heute in der Werkstatt. Ein bisschen schade ist es schon …", B.traurig],
      ["cn", 0, "Dafür hat jeder eine Handvoll Konfetti. Auch du, Biscoff.", P + "cn-pinsel.webp"]);
    zeilen.push(
      ["cc", 1, w.cc === "leise" ? "Und jetzt singen wir alle zusammen. Den letzten Ton singt die ganze Stadt!" : "Und jetzt, Darlings … mein hohes C!", B.singt, { ort: "festnacht" }],
      kanone ? ["erz", 0, "Ein Ton, so hoch wie ein Stern. Die Kanone hört ihn. PENG!", null, { knall: true }]
        : ["erz", 0, "Ein Ton, so hoch wie ein Stern. Alle werfen ihr Konfetti in die Luft.", null, { konfetti: true }],
      ["erz", 0, "Bunter Regen fällt auf den Festplatz, auf das Konfetti-Bild und auf sechs sehr glückliche DARLINGS.", null, { ort: "festwand" }],
      ["cn", 1, "Fall gelöst. Niemand war schuld. Und alle waren dabei."]);
    szene({ ober: FEST.titel + " · Das Finale", titel: FEST.untertitel, bild: ORT.festnacht, kanone: kanone, gross: true, zeilen: zeilen, wandbild: wandbild(w.dv),
      schluss: { titel: e.titel, text: e.text } }, function () { if (weiter) weiter(e); });
  }

  /* Dough Vinci's confetti picture on the festival wall: many dots, and in the middle what the child chose. */
  function wandbild(mitte) {
    var f = ["#E53B6E", "#F2B632", "#3D6FD1", "#3FA64B", "#8E5BD0", "#F07A2E"], r = "", i, x, y, z = 7;
    function zufall() { z = (z * 9301 + 49297) % 233280; return z / 233280; }
    for (i = 0; i < 420; i++) {
      x = zufall() * 196 + 2; y = zufall() * 96 + 2;
      r += '<rect x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="3.2" height="2.2" rx=".5" fill="' + f[i % 6] + '" transform="rotate(' + Math.round(zufall() * 180) + " " + x.toFixed(1) + " " + y.toFixed(1) + ')"/>';
    }
    var m = "";
    if (mitte === "herz") m = '<path d="M100 86 C68 66 60 50 68 37 C76 25 94 27 100 40 C106 27 124 25 132 37 C140 50 132 66 100 86Z" fill="#E34B5A" stroke="' + INK + '" stroke-width="2.5"/>';
    else if (mitte === "kanone") m = '<image href="' + BASE + KANONE + '" xlink:href="' + BASE + KANONE + '" x="66" y="8" width="70" height="84" preserveAspectRatio="xMidYMid meet"/>';
    else ["#F2B632", "#D9903A", "#5A3A2E", "#8FA24B", "#D94B3B", "#F28A3C"].forEach(function (c, k) {
      m += '<circle cx="' + (60 + k * 16) + '" cy="50" r="8" fill="' + c + '" stroke="' + INK + '" stroke-width="2"/><rect x="' + (55 + k * 16) + '" y="58" width="10" height="16" rx="4" fill="' + c + '" stroke="' + INK + '" stroke-width="2"/>';
    });
    return '<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 200 100" width="100%" height="100%" preserveAspectRatio="none" aria-hidden="true"><rect width="200" height="100" rx="3" fill="#FFF6E1" opacity=".55"/>' + r + m + "</svg>";
  }

  /* =====================================================================
     The story scene: a painted place, the one who speaks, their words.
     Space, Enter or → (or a tap) goes on; with a question the arrows choose.
     While it is open it keeps the keys for itself, so the game underneath
     does not move.
     ===================================================================== */
  var stilDa = false;
  function stil() {
    if (stilDa) return; stilDa = true;
    var css = "" +
      ".dg-szene{position:fixed;inset:0;z-index:2000;display:flex;align-items:center;justify-content:center;padding:12px;background:rgba(30,12,20,.62);font-family:var(--font-body,Andika,Verdana,sans-serif);}" +
      ".dg-karte{position:relative;width:min(860px,100%);max-height:100%;overflow:auto;-webkit-overflow-scrolling:touch;display:flex;flex-direction:column;background:#FFF6E1;color:" + INK + ";border:4px solid " + INK + ";border-radius:24px;box-shadow:0 8px 0 " + INK + ";}" +
      ".dg-bild{position:relative;flex:none;width:100%;height:clamp(170px,46vh,470px);background:#6B3A2A center/cover no-repeat;border-bottom:4px solid " + INK + ";overflow:hidden;}" +
      ".dg-wandbild{position:absolute;left:23%;top:19%;width:43%;height:42%;z-index:1;filter:drop-shadow(0 2px 2px rgba(0,0,0,.25));}" +
      ".dg-ober{position:absolute;left:10px;top:10px;z-index:3;padding:3px 12px;background:rgba(255,246,225,.94);border:3px solid " + INK + ";border-radius:999px;font-weight:700;font-size:.85rem;}" +
      ".dg-titel{position:absolute;right:10px;top:10px;z-index:3;padding:2px 14px;background:#FFE14A;border:3px solid " + INK + ";border-radius:999px;font-family:var(--font-display,'Bagel Fat One',sans-serif);font-size:1.05rem;}" +
      ".dg-figur{position:absolute;bottom:3%;left:50%;height:80%;max-width:60%;object-fit:contain;transform:translateX(-50%);filter:drop-shadow(0 6px 4px rgba(0,0,0,.35));z-index:2;animation:dg-auf .35s ease both;}" +
      ".dg-figur[hidden],.dg-szene [hidden]{display:none !important}" +
      ".dg-bild.is-wand .dg-figur{left:81%;height:72%;max-width:34%;}" +
      ".dg-ding{position:absolute;left:3%;bottom:4%;height:54%;width:auto;z-index:2;filter:drop-shadow(0 6px 4px rgba(0,0,0,.35));transform-origin:30% 90%;}" +
      ".dg-ding.is-knall{animation:dg-wackel .5s ease;}" +
      ".dg-bild.has-ding .dg-figur{left:66%;height:74%;max-width:52%;}" +
      ".dg-knall{position:absolute;width:0;height:0;z-index:3;pointer-events:none;}" +
      ".dg-knall i{position:absolute;left:-5px;top:-4px;width:10px;height:7px;border-radius:2px;animation:dg-schuss 1.6s cubic-bezier(.2,.7,.4,1) both;}" +
      ".dg-peng{position:absolute;left:0;top:0;transform:translate(-20%,-120%);font-family:var(--font-display,'Bagel Fat One',sans-serif);font-size:clamp(1.6rem,5vw,2.8rem);line-height:1;color:#FFE14A;" +
        "text-shadow:3px 0 0 " + INK + ",-3px 0 0 " + INK + ",0 3px 0 " + INK + ",0 -3px 0 " + INK + ",2px 2px 0 " + INK + ",-2px -2px 0 " + INK + ",2px -2px 0 " + INK + ",-2px 2px 0 " + INK + ";white-space:nowrap;animation:dg-peng 1.4s ease both;}" +
      ".dg-text{padding:14px 18px 16px;}" +
      ".dg-name{font-family:var(--font-display,'Bagel Fat One',sans-serif);font-size:1.2rem;min-height:1.2em;}" +
      ".dg-satz{margin-top:4px;font-size:clamp(1.02rem,2.4vw,1.2rem);font-weight:700;line-height:1.4;min-height:2.8em;}" +
      ".dg-satz.is-erz{font-style:italic;font-weight:400;}" +
      ".dg-frage{margin-top:6px;font-family:var(--font-display,'Bagel Fat One',sans-serif);font-size:1.15rem;}" +
      ".dg-wahl{display:flex;flex-direction:column;gap:8px;margin-top:8px;}" +
      ".dg-wahl button,.dg-weiter{font:inherit;font-weight:700;color:" + INK + ";cursor:pointer;border:3px solid " + INK + ";border-radius:16px;background:#fff;box-shadow:0 3px 0 " + INK + ";}" +
      ".dg-wahl button{padding:10px 14px;text-align:left;font-size:1.02rem;}" +
      ".dg-wahl button.is-an,.dg-wahl button:focus-visible{background:#FFE14A;outline:none;}" +
      ".dg-unten{display:flex;justify-content:flex-end;margin-top:10px;}" +
      ".dg-weiter{padding:8px 22px;font-family:var(--font-display,'Bagel Fat One',sans-serif);font-weight:400;font-size:1.05rem;background:#FFE14A;}" +
      ".dg-schluss{padding:4px 0 2px;text-align:center;}" +
      ".dg-schluss h2{font-family:var(--font-display,'Bagel Fat One',sans-serif);font-size:clamp(1.5rem,4vw,2.2rem);line-height:1.1;}" +
      ".dg-schluss p{margin-top:8px;font-size:1.1rem;font-weight:700;line-height:1.4;}" +
      ".dg-konfetti{position:absolute;inset:0;pointer-events:none;z-index:1;overflow:hidden;}" +
      ".dg-konfetti i{position:absolute;top:-6%;width:9px;height:13px;border-radius:2px;animation:dg-fall linear infinite;}" +
      ".dg-feier{position:fixed;left:50%;top:18%;z-index:2100;display:flex;align-items:center;gap:12px;max-width:min(560px,calc(100% - 24px));padding:12px 18px;background:#FFF6E1;color:" + INK + ";" +
        "border:4px solid " + INK + ";border-radius:22px;box-shadow:0 6px 0 " + INK + ";font-family:var(--font-body,Andika,Verdana,sans-serif);font-weight:700;font-size:1.05rem;line-height:1.35;transform:translate(-50%,-20px) scale(.9);opacity:0;transition:transform .35s cubic-bezier(.3,1.6,.5,1),opacity .25s;cursor:pointer;}" +
      ".dg-feier.is-da{transform:translate(-50%,0) scale(1);opacity:1;}" +
      ".dg-feier svg{width:68px;height:68px;flex:none;animation:dg-dreh 1.2s ease both;}" +
      ".dg-feier .dg-funken{position:absolute;inset:-18px;pointer-events:none;}" +
      ".dg-feier .dg-funken i{position:absolute;width:10px;height:10px;border-radius:50%;background:#F2B632;animation:dg-funke .9s ease-out both;}" +
      ".dg-schatz{display:inline-grid;place-items:center;width:40px;height:40px;padding:0;border:0;background:none;cursor:pointer;opacity:.92;transition:transform .2s;}" +
      ".dg-schatz svg{width:100%;height:100%;}" +
      ".dg-schatz:hover,.dg-schatz:focus,.dg-schatz.is-gewaehlt,.dg-schatz.is-fokus{transform:scale(1.25) rotate(-8deg);outline:3px dashed " + INK + ";outline-offset:3px;border-radius:50%;}" +
      ".dg-schatz.is-weg{transform:scale(1.8) translateY(-30px);opacity:0;transition:transform .5s,opacity .5s;}" +
      "@keyframes dg-fall{from{transform:translateY(0) rotate(0)}to{transform:translateY(118vh) rotate(720deg)}}" +
      "@keyframes dg-auf{from{transform:translate(-50%,16px);opacity:0}to{transform:translate(-50%,0);opacity:1}}" +
      "@keyframes dg-dreh{0%{transform:scale(.2) rotate(-40deg)}60%{transform:scale(1.25) rotate(10deg)}100%{transform:scale(1) rotate(0)}}" +
      "@keyframes dg-funke{from{transform:translate(0,0) scale(1);opacity:1}to{transform:translate(var(--dx),var(--dy)) scale(.3);opacity:0}}" +
      "@keyframes dg-wackel{0%,100%{transform:rotate(0)}20%{transform:rotate(-5deg) scale(1.04)}45%{transform:rotate(3deg)}70%{transform:rotate(-1.5deg)}}" +
      "@keyframes dg-schuss{0%{transform:translate(0,0) rotate(0);opacity:1}50%{transform:translate(var(--dx),var(--dy)) rotate(300deg);opacity:1}100%{transform:translate(var(--fx),var(--fy)) rotate(640deg);opacity:0}}" +
      "@keyframes dg-peng{0%{transform:translate(-20%,-120%) scale(.2) rotate(-12deg);opacity:0}25%{transform:translate(-20%,-120%) scale(1.2) rotate(-6deg);opacity:1}75%{transform:translate(-20%,-120%) scale(1) rotate(-6deg);opacity:1}100%{transform:translate(-20%,-150%) scale(1) rotate(-6deg);opacity:0}}" +
      "@media (prefers-reduced-motion:reduce){.dg-konfetti,.dg-knall i{display:none}.dg-figur,.dg-feier svg,.dg-ding{animation:none}}" +
      "@media (max-width:520px){.dg-szene{padding:6px}.dg-karte{border-radius:18px}.dg-text{padding:10px 12px 12px}.dg-bild{height:clamp(150px,36vh,320px)}" +
        ".dg-ober{font-size:.75rem;padding:2px 10px;left:8px;top:8px}.dg-titel{left:8px;right:auto;top:38px;font-size:.92rem;padding:1px 10px}}";
    var s = document.createElement("style"); s.textContent = css; document.head.appendChild(s);
  }
  var FARBEN = ["#E53B6E", "#F2B632", "#3D6FD1", "#3FA64B", "#8E5BD0", "#F07A2E", "#FFFFFF"];
  function konfettiIn(box, n) {
    var k = document.createElement("div"); k.className = "dg-konfetti";
    for (var i = 0; i < n; i++) {
      var c = document.createElement("i");
      c.style.left = (Math.random() * 100).toFixed(1) + "%";
      c.style.background = FARBEN[i % FARBEN.length];
      c.style.animationDuration = (2.6 + Math.random() * 2.8).toFixed(2) + "s";
      c.style.animationDelay = (-Math.random() * 5).toFixed(2) + "s";
      c.style.transform = "rotate(" + Math.round(Math.random() * 360) + "deg)";
      k.appendChild(c);
    }
    box.appendChild(k);
  }

  var offen = null;          // the scene that is open
  function figurVon(z) {
    if (z[3]) return BASE + z[3];
    return WER[z[0]] ? BASE + "images/" + WER[z[0]] + ".webp" : "";
  }
  function szene(o, weiter) {
    stil();
    if (offen) schliesse();
    var root = document.createElement("div"); root.className = "dg-szene"; root.setAttribute("role", "dialog"); root.setAttribute("aria-modal", "true");
    var karte = document.createElement("div"); karte.className = "dg-karte"; root.appendChild(karte);
    var bild = document.createElement("div"); bild.className = "dg-bild"; karte.appendChild(bild);
    if (o.ober) { var ob = document.createElement("p"); ob.className = "dg-ober"; ob.textContent = o.ober; bild.appendChild(ob); }
    if (o.titel) { var ti = document.createElement("p"); ti.className = "dg-titel"; ti.textContent = o.titel; bild.appendChild(ti); }
    var wb = null;
    if (o.wandbild) { wb = document.createElement("div"); wb.className = "dg-wandbild"; wb.innerHTML = o.wandbild; bild.appendChild(wb); }
    /* Biscoff's confetti cannon, made only for scenes that use it */
    var braucht = !!o.kanone;
    (o.zeilen || []).concat(o.nach || [], o.wahl ? [].concat.apply([], o.wahl.optionen.map(function (op) { return op.zeilen || []; })) : []).forEach(function (z) {
      if (z[4] && (z[4].kanone || z[4].knall)) braucht = true;
    });
    var ding = null, kanoneAn = !!o.kanone, ortJetzt = "";
    if (braucht) { ding = document.createElement("img"); ding.className = "dg-ding"; ding.alt = "Die Konfetti-Kanone"; ding.src = BASE + KANONE; ding.hidden = true; bild.appendChild(ding); }
    function setzeKanone() {
      var an = !!ding && kanoneAn && ortJetzt !== ORT.festwand;     // the festival wall has no room for it
      if (ding) ding.hidden = !an;
      bild.classList.toggle("has-ding", an);
    }
    function setzeOrt(pfad) {
      if (!pfad || pfad === ortJetzt) return;
      ortJetzt = pfad;
      bild.style.backgroundImage = "url('" + BASE + pfad + "')";
      bild.style.backgroundPosition = ORT_LAGE[pfad] || "";
      var wand = !!wb && pfad === ORT.festwand;
      if (wb) wb.hidden = !wand;
      bild.classList.toggle("is-wand", wand);
      setzeKanone();
    }
    setzeOrt(o.bild);
    var konfettiDa = false;
    function konfettiAn() { if (konfettiDa) return; konfettiDa = true; konfettiIn(bild, o.gross ? 70 : 40); }
    if (o.konfetti) konfettiAn();
    function knall() {                     // PENG! A burst of confetti out of the muzzle, then it rains
      kanoneAn = true; setzeKanone();
      if (!ding || ding.hidden) { konfettiAn(); return; }
      var w = ding.offsetWidth || ding.offsetHeight, bw = bild.clientWidth, bh = bild.clientHeight;
      var box = document.createElement("div"); box.className = "dg-knall";
      box.style.left = Math.round(ding.offsetLeft + w * 0.68) + "px"; box.style.top = Math.round(ding.offsetTop + ding.offsetHeight * 0.26) + "px";
      for (var k = 0; k < 44; k++) {
        var c = document.createElement("i"), r1 = Math.random(), r2 = Math.random();
        var dx = (0.06 + r1 * 0.42) * bw, dy = -(0.12 + r2 * 0.5) * bh;
        c.style.background = FARBEN[k % FARBEN.length];
        c.style.setProperty("--dx", Math.round(dx) + "px"); c.style.setProperty("--dy", Math.round(dy) + "px");
        c.style.setProperty("--fx", Math.round(dx * 1.25) + "px"); c.style.setProperty("--fy", Math.round(dy + bh * 0.55) + "px");
        c.style.animationDelay = (Math.random() * 0.18).toFixed(2) + "s";
        box.appendChild(c);
      }
      var peng = document.createElement("b"); peng.className = "dg-peng"; peng.textContent = "PENG!"; peng.setAttribute("aria-hidden", "true"); box.appendChild(peng);
      bild.appendChild(box);
      ding.classList.remove("is-knall"); void ding.offsetWidth; ding.classList.add("is-knall");
      setTimeout(function () { if (box.parentNode) box.parentNode.removeChild(box); }, 2200);
      setTimeout(konfettiAn, 550);
    }
    var fig = document.createElement("img"); fig.className = "dg-figur"; fig.alt = ""; fig.hidden = true; bild.appendChild(fig);
    var text = document.createElement("div"); text.className = "dg-text"; karte.appendChild(text);
    var name = document.createElement("p"); name.className = "dg-name"; text.appendChild(name);
    var satz = document.createElement("p"); satz.className = "dg-satz"; satz.setAttribute("aria-live", "polite"); text.appendChild(satz);
    var frage = document.createElement("p"); frage.className = "dg-frage"; frage.hidden = true; text.appendChild(frage);
    var wahlBox = document.createElement("div"); wahlBox.className = "dg-wahl"; wahlBox.hidden = true; text.appendChild(wahlBox);
    var unten = document.createElement("div"); unten.className = "dg-unten"; text.appendChild(unten);
    var knopf = document.createElement("button"); knopf.type = "button"; knopf.className = "dg-weiter"; knopf.textContent = "Weiter"; unten.appendChild(knopf);
    document.body.appendChild(root);

    var liste = (o.zeilen || []).slice(), i = 0, phase = "zeilen", gewaehlt = "", wahlI = 0, knoepfe = [];
    function zeige(z) {
      var wer = z[0];
      name.textContent = NAMEN[wer] || "";
      satz.textContent = wer === "erz" ? z[2] : "«" + z[2] + "»";
      satz.classList.toggle("is-erz", wer === "erz");
      var mehr = z[4] || {};
      if (mehr.ort) setzeOrt(ORT[mehr.ort]);
      if (mehr.kanone !== undefined) { kanoneAn = !!mehr.kanone; setzeKanone(); }
      var src = wer === "erz" ? (z[3] ? BASE + z[3] : "") : figurVon(z);
      if (src) {
        var neu = fig.getAttribute("src") !== src;
        if (neu) { fig.hidden = true; fig.src = src; }
        fig.alt = NAMEN[wer] || ""; fig.hidden = false;
        if (neu || wer !== "erz") { fig.style.animation = "none"; void fig.offsetWidth; fig.style.animation = ""; }
      }
      else fig.hidden = true;
      if (mehr.konfetti) konfettiAn();
      if (mehr.knall) setTimeout(knall, 280);
    }
    function markiere(n) {
      wahlI = (n + knoepfe.length) % knoepfe.length;
      knoepfe.forEach(function (b, k) { b.classList.toggle("is-an", k === wahlI); });
      try { knoepfe[wahlI].focus({ preventScroll: true }); } catch (e) {}
    }
    function zeigeWahl() {
      phase = "wahl";
      frage.hidden = false; frage.textContent = o.wahl.frage;
      wahlBox.hidden = false; wahlBox.textContent = ""; knoepfe = [];
      unten.hidden = true;
      o.wahl.optionen.forEach(function (op, k) {
        var b = document.createElement("button"); b.type = "button"; b.textContent = op.t;
        b.addEventListener("click", function (e) { e.stopPropagation(); waehle(k); });
        wahlBox.appendChild(b); knoepfe.push(b);
      });
      markiere(0);
    }
    function waehle(k) {
      var op = o.wahl.optionen[k]; gewaehlt = op.wert;
      frage.hidden = true; wahlBox.hidden = true; unten.hidden = false;
      liste = (op.zeilen || []).concat(o.nach || []); i = 0; phase = "nachher";
      weiterZeile();
    }
    function zeigeSchluss() {
      phase = "schluss";
      fig.hidden = true; name.textContent = ""; satz.textContent = ""; satz.hidden = true;
      var s = document.createElement("div"); s.className = "dg-schluss";
      var h = document.createElement("h2"); h.textContent = o.schluss.titel; s.appendChild(h);
      var p = document.createElement("p"); p.textContent = o.schluss.text; s.appendChild(p);
      text.insertBefore(s, unten);
      knopf.textContent = "Fertig";
      try { knopf.focus({ preventScroll: true }); } catch (e) {}
    }
    function weiterZeile() {
      if (phase === "wahl") return;
      if (phase === "schluss") { fertig(); return; }
      if (i < liste.length) {
        zeige(liste[i]); i++;
        var letzte = i >= liste.length && !(phase === "zeilen" && o.wahl) && !o.schluss;
        knopf.textContent = letzte ? (o.knopf || "Weiter") : "Weiter";
        try { knopf.focus({ preventScroll: true }); } catch (e) {}
        return;
      }
      if (phase === "zeilen" && o.wahl) { zeigeWahl(); return; }
      if (o.schluss && phase !== "schluss") { zeigeSchluss(); return; }
      fertig();
    }
    function fertig() {
      schliesse();
      if (weiter) weiter(gewaehlt);
    }
    knopf.addEventListener("click", function (e) { e.stopPropagation(); weiterZeile(); });
    bild.addEventListener("click", function () { if (phase !== "wahl") weiterZeile(); });
    root.addEventListener("pointerdown", function (e) { e.stopPropagation(); });

    offen = { root: root, taste: function (key) {
      if (phase === "wahl") {
        if (key === "ArrowUp" || key === "ArrowLeft") markiere(wahlI - 1);
        else if (key === "ArrowDown" || key === "ArrowRight") markiere(wahlI + 1);
        else if (key === " " || key === "Enter") waehle(wahlI);
        return;
      }
      if (key === " " || key === "Enter" || key === "ArrowRight" || key === "ArrowDown") weiterZeile();
    } };
    weiterZeile();
  }
  function schliesse() {
    if (!offen) return;
    var r = offen.root; offen = null;
    if (r.parentNode) r.parentNode.removeChild(r);
  }
  /* the keys belong to the scene while it is open */
  var TASTEN = { " ": 1, Spacebar: 1, Enter: 1, ArrowLeft: 1, ArrowRight: 1, ArrowUp: 1, ArrowDown: 1 };
  window.addEventListener("keydown", function (e) {
    if (!offen) return;
    var k = e.key === "Spacebar" ? " " : e.key;
    if (e.code === "Space") k = " ";
    if (!TASTEN[k]) return;
    e.preventDefault(); e.stopImmediatePropagation();
    if (e.repeat && k === " ") return;
    offen.taste(k);
  }, true);
  ["keyup", "keypress"].forEach(function (typ) {
    window.addEventListener(typ, function (e) {
      if (!offen) return;
      if (TASTEN[e.key] || e.code === "Space") { e.preventDefault(); e.stopImmediatePropagation(); }
    }, true);
  });

  /* ---------- a short celebration ---------- */
  var feierEl = null, feierTimer = 0;
  function feier(text, icon) {
    stil();
    if (!feierEl) {
      feierEl = document.createElement("div"); feierEl.className = "dg-feier"; feierEl.setAttribute("role", "status");
      feierEl.addEventListener("click", function () { feierEl.classList.remove("is-da"); });
      document.body.appendChild(feierEl);
    }
    feierEl.innerHTML = (icon && ICONS[icon] ? schatzIcon(icon) : "") + "<span></span><div class=\"dg-funken\"></div>";
    feierEl.querySelector("span").textContent = text;
    var f = feierEl.querySelector(".dg-funken");
    for (var i = 0; i < 14; i++) {
      var c = document.createElement("i"), a = i / 14 * Math.PI * 2;
      c.style.left = "52px"; c.style.top = "50%";
      c.style.setProperty("--dx", Math.round(Math.cos(a) * 70) + "px"); c.style.setProperty("--dy", Math.round(Math.sin(a) * 60) + "px");
      c.style.background = FARBEN[i % FARBEN.length];
      f.appendChild(c);
    }
    void feierEl.offsetWidth;
    feierEl.classList.add("is-da");
    clearTimeout(feierTimer);
    feierTimer = setTimeout(function () { feierEl.classList.remove("is-da"); }, 4600);
  }

  window.DarlingsGemeinsam = {
    KEY: KEY, BASE: BASE, lesen: lesen,
    SCHAETZE: SCHAETZE, schatz: function (id) { return SCHATZ[id] || null; }, schatzIcon: schatzIcon, schatzBild: schatzBild,
    hatSchatz: hatSchatz, gefundenSchatz: gefundenSchatz, alleGefunden: alleGefunden, findeSchatz: findeSchatz, schatzKnopf: schatzKnopf,
    FEST: FEST, NAMEN: NAMEN, festTeil: festTeil, festFertig: festFertig, festWahl: festWahl, festStand: festStand,
    festStart: festStart, festEnde: festEnde, festSpeichern: festSpeichern, festZumFestplatz: function (weiter) { zumFestplatz(weiter); }, festFinale: festFinale, festEnding: festEnding,
    szene: szene, szeneOffen: function () { return !!offen; }, feier: feier
  };
})();
