/* =====================================================================
   DARLINGS – Choc Noir: his part of «Das grosse Fest»
   (js/darlings-gemeinsam.js), and a treasure from another friend.

   Akte FEST «Der Konfettiregen»: the whole town is covered in confetti.
   Choc Noir follows the trail to Biscoff's workshop, finds a cannon with
   a «Lauschohr» and works out with Charming Churro's rehearsal times what
   set it off. Nobody is to blame. The case is plain data in the format of
   js/spiel-choc-noir-akten.js and is open from the start (immerOffen).
   When it is solved, js/spiel-choc-noir-kern.js calls the closing scene
   of the festival story (fest: "cn").

   Biscoff's mug stands forgotten in Choc Noir's office.
   Loaded after js/spiel-choc-noir-akten.js and before js/spiel-choc-noir-kern.js.
   ===================================================================== */
(function () {
  "use strict";
  var N = window.NoirAkte;
  if (!N || !N.faelle) return;

  N.faelle.push({
    id: "FEST", fest: "cn", immerOffen: true,
    titel: "Der Konfettiregen", untertitel: "Ein Teil von «Das grosse Fest». Es regnet bunt. Immer wieder.", zeit: "tag", start: "festplatz",
    werkzeuge: ["lupe", "notizbuch"],
    intro: [
      ["erz", 0, "Der Morgen vor dem grossen DARLINGS-Fest. Die ganze Stadt ist bunt. Auf den Dächern, auf dem Brunnen, auf Choc Noirs Hut: Konfetti."],
      ["noir", 2, "Konfetti. Überall. Und niemand weiss, woher."],
      ["noir", 0, "Ein Fall. Mit der Lupe (Pfeiltasten) schaue ich mir alles an, mit der Leertaste untersuche ich etwas oder spreche mit jemandem."]
    ],
    beweise: {
      a_gs: { name: "Aussage Gold Standard", icon: "💬", art: "aussage", text: "«Seit gestern Abend hat es fünfmal Konfetti geregnet. Immer ganz plötzlich. Mit einem lauten PENG.»" },
      konfetti: { name: "Gestanzte Schnipsel", icon: "🎊", art: "objekt", text: "Runde Schnipsel, alle genau gleich gross. Die hat keine Hand geschnitten. Das war eine Maschine." },
      spur: { name: "Konfettispur", icon: "👣", art: "objekt", text: "Auf dem Festplatz liegt das meiste Konfetti in einer Spur. Sie kommt aus der Richtung der Werkstatt." },
      a_bb: { name: "Aussage Biscoff Break", icon: "💬", art: "aussage", text: "«Die Kanone ging einfach los. Ich habe nichts gedrückt! Ehrlich! Immer am Abend, immer mit einem PENG.»" },
      kanone: { name: "Die Konfetti-Kanone", icon: "🎉", art: "objekt", text: "Eine rosa Kanone auf zwei Rädern. Hinten ein Knopf auf einem Stängel. Auf dem Schild: «Lauschohr. Geht los beim allerhöchsten Ton.»" },
      pfeife: { name: "Biscoffs Pfeife", icon: "🎵", art: "objekt", text: "Eine Trillerpfeife. Sie macht nur ein leises Quietschen. Viel zu tief für das Lauschohr." },
      ton: { name: "Schluss: Ein sehr hoher Ton", icon: "🧠", art: "schluss", text: "Die Kanone geht nur beim allerhöchsten Ton los. Jemand hat gestern Abend fünfmal einen sehr hohen Ton gemacht. Biscoff war es nicht." },
      a_cc: { name: "Aussage Charming Churro", icon: "💬", art: "aussage", text: "«Ich habe gestern Abend mein Lied für das Finale geprobt. Es endet mit einem hohen C. Dem höchsten Ton, den ich kann!»" },
      probe: { name: "Churros Probenzettel", icon: "⏳", art: "foto", text: "Jedes Mal, wenn Charming Churro ihr hohes C gesungen hat, kam kurz danach das PENG." },
      hohesc: { name: "Schluss: Das hohe C", icon: "🧠", art: "schluss", text: "Das Lauschohr hat Charming Churros hohes C gehört. Fünfmal. Darum hat es fünfmal Konfetti geregnet." }
    },
    personen: [
      { id: "gs_fest", wer: "gs", ort: "festplatz", x: 70, y: 97, h: 46, frame: 2,
        gespraech: [
          { ab: 1, zeilen: [["gs", 3, "Ich habe Konfetti im Zucker gefunden. IM ZUCKER, Choc Noir."], ["noir", 0, "Ich arbeite daran."]] },
          { zeilen: [
              ["gs", 2, "Choc Noir! Endlich! Schau dir das an! Mein Café ist voller Konfetti! Und morgen ist das Fest!"],
              ["noir", 0, "Seit wann regnet es?"],
              ["gs", 0, "Seit gestern Abend. Fünfmal. Immer ganz plötzlich, mit einem lauten PENG. Ich habe mitgezählt. Natürlich."],
              ["noir", 2, "Fünfmal. Mit PENG. Notiert."]],
            setzt: "gs1", gibt: "a_gs",
            fragen: [
              { id: "wer", t: "Wer könnte so etwas tun?", zeilen: [["gs", 3, "Dough Vinci? Der wirft doch gern mit Farbe."], ["noir", 0, "Verdacht ist kein Beweis. Das weisst du doch inzwischen."]] }
            ] }
        ] },
      { id: "bb_werk", wer: "bb", ort: "werkstatt", x: 45, y: 96, h: 50, frame: 3,
        gespraech: [
          { ab: 2, zeilen: [["bb", 3, "Bin ich jetzt verhaftet? Muss ich ins Gefängnis? Gibt es dort Kaffee?"], ["noir", 0, "Niemand wird verhaftet. Noch nicht einmal du."]] },
          { zeilen: [
              ["bb", 2, "Choc Noir! Ähm. Hallo. Ich habe … nichts gemacht. Wirklich!"],
              ["noir", 0, "Das sagen alle. Erzähl."],
              ["bb", 3, "Ich habe eine Konfetti-Kanone gebaut. Als Überraschung fürs Fest. Aber sie ging einfach los! Fünfmal! Immer am Abend!"],
              ["bb", 0, "Ich habe nichts gedrückt. Ich habe nur meine Pfeife ausprobiert. Und die quietscht bloss."]],
            setzt: "bb1", gibt: "a_bb" }
        ] },
      { id: "cc_th", wer: "cc", ort: "theater", x: 58, y: 70, h: 46, frame: 1, ab: 2,
        gespraech: [
          { ab: 3, zeilen: [["cc", 1, "Ein Lauschohr? Das mein hohes C hört? Darling, das ist das Schönste, was ich je gehört habe!"]] },
          { zeilen: [
              ["cc", 1, "Choc Noir! Hast du den Konfettiregen gesehen? Ich glaube, die Stadt applaudiert mir!"],
              ["noir", 0, "Was hast du gestern Abend gemacht?"],
              ["cc", 0, "Geprobt! Mein Lied für das Finale. Es endet mit einem hohen C. Dem höchsten Ton, den ich kann."]],
            setzt: "cc1", gibt: "a_cc",
            fragen: [
              { id: "zeiten", t: "Wann genau hast du das hohe C gesungen?", zeilen: [["cc", 3, "Ach, Zeiten! Ich habe mir ein paar Notizen gemacht. Aber sie sind ein bisschen … durcheinander."]],
                raetsel: { typ: "zeitstrahl", titel: "Churros Probe", aufgabe: "Bring Churros Notizen in die richtige Reihenfolge.",
                  karten: ["Charming Churro beginnt mit der Probe.", "Sie singt zum ersten Mal das hohe C.", "Draussen macht es PENG. Konfetti!", "Sie trinkt einen Zimttee gegen das Lampenfieber.", "Sie singt das hohe C noch einmal. Wieder: PENG!"],
                  uhr: ["19:00", "19:20", "19:20", "19:30", "19:45"],
                  start: [2, 4, 0, 3, 1],
                  hinweise: ["Churro: «Zuerst habe ich mich eingesungen. Wie immer.»", "Churro: «Das Konfetti kam gleich nach meinem ersten hohen C.»", "Churro: «Den Tee habe ich zwischen den zwei hohen C getrunken.»", "Churro: «Ganz am Schluss habe ich das hohe C noch einmal gesungen.»"] },
                danach: [["noir", 2, "Hohes C, dann PENG. Tee. Hohes C, wieder PENG."], ["noir", 1, "Interessant. Sehr interessant."]], gibt: "probe", setzt: "zeit1" }
            ] }
        ] },
      { id: "bb_ende", wer: "bb", ort: "theater", x: 26, y: 72, h: 44, frame: 3, ab: 3, gespraech: [{ zeilen: [["bb", 3, "Choc Noir hat mich hierher bestellt. Ich bin sehr nervös."]] }] }
    ],
    spots: [
      { id: "konfetti", ort: "festplatz", x: 46, y: 80, r: 7, icon: "🎊", gr: 2.4, gibt: "konfetti", text: [["noir", 2, "Runde Schnipsel. Alle genau gleich gross."], ["noir", 0, "Die hat keine Hand geschnitten. Das war eine Maschine."]] },
      { id: "spur", ort: "festplatz", x: 86, y: 88, r: 6, icon: "👣", gr: 2, gibt: "spur", text: [["noir", 0, "Hier liegt das meiste Konfetti. Eine lange Spur. Sie kommt aus der Richtung der Werkstatt."]] },
      { id: "hut", ort: "festplatz", x: 18, y: 70, r: 5, icon: "🎩", gr: 1.6, extra: true, text: [["noir", 1, "Konfetti auf meinem Hut. Ich lasse es dort. Als Beweis."]] },
      { id: "kanone", ort: "werkstatt", ab: 1, x: 74, y: 64, r: 9, bild: "spiel/fest/konfetti-kanone.webp", breite: 17, gibt: "kanone", text: [["noir", 2, "Eine Kanone. Rosa und Gold, auf zwei Rädern. Hinten ein Knopf auf einem Stängel."], ["noir", 0, "Auf dem Schild steht: «Lauschohr. Geht los beim allerhöchsten Ton.»"]] },
      { id: "pfeife", ort: "werkstatt", ab: 1, x: 24, y: 40, r: 6, icon: "🎵", gr: 1.8, gibt: "pfeife", text: [["noir", 0, "Biscoffs Trillerpfeife. Ich probiere sie aus."], ["erz", 0, "Quiiietsch."], ["noir", 3, "Ein leises Quietschen. Viel zu tief für ein Lauschohr."]] }
    ],
    schritte: [
      { titel: "Ein bunter Morgen", ort: "festplatz", ziel: "Sprich mit Gold Standard und untersuche das Konfetti auf dem Festplatz.", fertig: ["gs1", "b:konfetti", "b:spur"],
        tipp: [{ wenn: "gs1", t: "Gold Standard steht rechts und zählt Konfetti. Sprich mit ihm." }, { wenn: "b:konfetti", t: "Mitten auf dem Platz liegt ein grosser Haufen. Die Lupe glänzt golden, wenn du nah dran bist." }, { t: "Wohin führt das Konfetti? Schau rechts unten." }] },
      { titel: "Die Spur zur Werkstatt", ort: "werkstatt", ziel: "Die Spur führt zur Werkstatt. Frag Biscoff aus, untersuche seine Erfindung und verbinde zwei Karten an der Ermittlungswand (🧶).",
        start: [["noir", 0, "Die Spur führt zur Werkstatt. Mit der Karte komme ich hin."]],
        fertig: ["bb1", "b:kanone", "b:ton"],
        tipp: [{ wenn: "bb1", t: "Sprich mit Biscoff." }, { wenn: "b:kanone", t: "Rechts steht etwas Grosses, Rosa, auf zwei Rädern." }, { t: "An der Wand: Die Kanone und die Pfeife gehören zusammen." }] },
      { titel: "Der hohe Ton", ort: "theater", ziel: "Wer hat gestern Abend einen sehr hohen Ton gemacht? Geh ins Theater und frag Charming Churro nach ihrer Probe.",
        start: [["noir", 2, "Ein sehr hoher Ton. Ich kenne nur jemanden, der so hoch singen kann."]],
        fertig: ["zeit1", "b:hohesc"],
        tipp: [{ wenn: "cc1", t: "Sprich mit Charming Churro im Theater." }, { wenn: "zeit1", t: "Frag Churro, wann genau sie das hohe C gesungen hat, und ordne ihre Notizen." }, { t: "An der Wand: Churros Probenzettel und der Schluss über den hohen Ton gehören zusammen." }] },
      { titel: "Die Auflösung", ort: "theater", ziel: "Alle sind da. Erkläre, woher der Konfettiregen kommt (⚖️ Auflösen).", anklage: true,
        start: [["erz", 0, "Biscoff kommt ins Theater. Er schaut sehr, sehr nervös."]],
        tipp: "Niemand wollte die Stadt bunt machen. Zeig die Kanone und eine Karte, die erklärt, was sie ausgelöst hat." }
    ],
    links: [
      { a: "kanone", b: "pfeife", gibt: "ton", text: [["noir", 2, "Die Kanone hört nur auf den allerhöchsten Ton. Biscoffs Pfeife quietscht viel zu tief."], ["noir", 0, "Biscoff war es nicht. Jemand anderes hat fünfmal einen sehr hohen Ton gemacht."]] },
      { a: "probe", b: "ton", gibt: "hohesc", text: [["noir", 3, "Hohes C, dann PENG. Jedes Mal."], ["noir", 1, "Das Lauschohr hat Charming Churros hohes C gehört!"]] },
      { a: "a_gs", b: "a_bb", gibt: null, text: [["noir", 0, "Gold Standard hat fünfmal PENG gezählt. Biscoff auch. Wenigstens zählen beide gleich."]] }
    ],
    falschLinks: [{ a: "konfetti", b: "a_cc", text: "Charming Churro mag Glitzer. Aber gestanzte Schnipsel? Das ist keine Spur, das ist ein Vorurteil." }],
    anklage: {
      frage: "Woher kommt der Konfettiregen?",
      optionen: [
        { t: "Dough Vinci hat Konfetti geworfen. Für ein Kunstwerk.", f: "Dough Vinci war diesmal gar nicht dabei. Das ist wirklich ungewöhnlich." },
        { t: "Biscoff hat die Kanone absichtlich losgelassen.", f: "Absichtlich? Biscoff hat nicht einmal etwas gedrückt. Seine Pfeife quietscht viel zu tief." },
        { t: "Die Kanone hört auf den höchsten Ton. Charming Churros hohes C hat sie ausgelöst. Niemand war schuld." },
        { t: "Gold Standard hat die Stadt geschmückt.", f: "Gold Standard schmückt mit Lineal und Plan. Nicht mit Konfettiregen." }
      ],
      richtig: 2, alle: ["kanone"], eins: ["hohesc", "probe", "ton", "a_cc"]
    },
    ende: {
      zeilen: [
        ["noir", 0, "Biscoff hat eine Kanone mit Lauschohr gebaut. Sie geht beim allerhöchsten Ton los."],
        ["noir", 1, "Und Charming Churro hat gestern Abend fünfmal ihr hohes C gesungen. Fünfmal PENG."],
        ["cc", 2, "Dann war der Konfettiregen gar kein Applaus für mich?"],
        ["bb", 3, "Und ich habe gar nichts kaputt gemacht?"],
        ["noir", 0, "Niemand hat etwas falsch gemacht. Eine Kanone hat zugehört. Sehr gut sogar."],
        ["cc", 1, "Ein Lauschohr für mein hohes C. Biscoff, das ist das Schönste, was mir je jemand gebaut hat!"]],
      fazit: "Niemand war schuld. Manchmal passen zwei Dinge einfach zu gut zusammen: eine Kanone, die zuhört, und eine Sängerin mit einem sehr hohen C."
    }
  });

  /* ---------- the treasure: Biscoff's mug, forgotten on the filing cabinet next to the hourglass ---------- */
  var G = window.DarlingsGemeinsam;
  if (!G) return;
  function versteck() {
    var szene = document.querySelector(".ak-buero-szene");
    if (!szene || szene.querySelector(".dg-schatz") || G.hatSchatz("tasse")) return;
    var b = G.schatzKnopf("tasse", "cn__tasse", "Eine Tasse auf dem Regal");
    if (!b) return;
    b.setAttribute("data-nav", "");
    b.style.position = "absolute"; b.style.left = "20%"; b.style.top = "22%";
    b.style.width = "clamp(22px, 3.4vw, 34px)"; b.style.height = "clamp(22px, 3.4vw, 34px)"; b.style.zIndex = "2";
    szene.appendChild(b);
  }
  var beob = new MutationObserver(function () { versteck(); });
  function los() {
    var root = document.getElementById("akte") || document.body;
    beob.observe(root, { childList: true, subtree: true });
    versteck();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", los); else los();
})();
