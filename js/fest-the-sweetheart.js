/* =====================================================================
   DARLINGS – Sweetheart: his part of «Das grosse Fest»
   (js/darlings-gemeinsam.js), and a treasure from another friend.

   «Ein Fest für alle»: from chapter 1 on, a trail of confetti lies on the
   path below the Festplatz. At its end, in front of his workshop, Biscoff
   Break sits alone on a crate, sure that he has ruined the festival.
   What Sweetheart says is the child's choice; together they have the
   idea that turns the accident into the finale.

   Charming Churro's music note lies by the bushes behind the theatre.
   Both are «Dinge» in the format of js/spiel-the-sweetheart-geschichte.js
   (with a picture, drawn by js/spiel-the-sweetheart.js).
   Loaded after js/spiel-the-sweetheart-kapitel-c.js and before js/spiel-the-sweetheart.js.
   ===================================================================== */
(function () {
  "use strict";
  var S = window.SWEETHEART_GESCHICHTE, G = window.DarlingsGemeinsam;
  if (!S || !G || S.MINI) return;                 // not in the mini game of the cookie card

  var fertig = G.festFertig("sh"), note = G.hatSchatz("note");

  /* ---------- the confetti trail ---------- */
  S.DINGE.push({ id: "fest_konfetti", ort: "stadt", x: 680 * 1.1, y: 1030 * 1.1, name: "der Konfettispur folgen", rede: "fest_sh",
    bild: "konfetti", da: function (f, hat, k) { return k >= 1 && !fertig; }, neu: function () { return !fertig; } });
  /* at the end of the trail: Biscoff, sitting sad on a crate in front of his workshop */
  S.DINGE.push({ id: "fest_biscoff", ort: "stadt", x: 726 * 1.1, y: 1082 * 1.1, name: "mit Biscoff reden", rede: "fest_sh",
    bild: "biscoff-kiste", bildSrc: "../images/spiel/bb/biscoff-traurig-kiste.webp", hoch: 104,
    da: function (f, hat, k) { return k >= 1 && !fertig; } });
  S.REDEN.fest_sh = [
    { w: "*", t: "Eine Spur aus Konfetti. Sie führt vom Festplatz bis zu Biscoffs Werkstatt." },
    { w: "*", t: "Dort sitzt Biscoff Break. Ganz allein, auf einer Kiste vor der Tür." },
    { w: "bb", m: 3, t: "Oh. Hallo, Sweetheart. Ich habe das ganze Fest kaputt gemacht." },
    { w: "sh", p: "besorgt", t: "Kaputt gemacht? Was ist denn passiert?" },
    { w: "bb", m: 3, t: "Meine Konfetti-Kanone. Sie ist einfach losgegangen. Immer wieder. Jetzt ist die ganze Stadt bunt, und alle müssen putzen." },
    { frage: "Was sagt Sweetheart?", wahl: [
      { t: "«Fehler passieren. Komm, wir räumen zusammen auf.»", tun: [
        { setze: { fest_sh: "zusammen" } },
        { w: "sh", p: "spricht", t: "Fehler passieren. Komm, wir räumen zusammen auf. Zu zweit geht es doppelt so schnell." },
        { w: "bb", m: 1, t: "Zusammen? Wirklich? Danke, Sweetheart." }] },
      { t: "«Deine Kanone ist eigentlich genial!»", tun: [
        { setze: { fest_sh: "genial" } },
        { w: "sh", p: "jubelt", t: "Weisst du was? Deine Kanone ist eigentlich genial! Die ganze Stadt sieht aus wie ein Fest." },
        { w: "bb", m: 2, t: "Genial? Meine Kanone? Das hat noch nie jemand über eine meiner Erfindungen gesagt." }] },
      { t: "Sich einfach dazusetzen und zuhören.", tun: [
        { setze: { fest_sh: "zuhoeren" } },
        { w: "*", t: "Sweetheart setzt sich neben Biscoff. Er sagt nichts. Er hört einfach zu." },
        { w: "bb", m: 0, t: "… Weisst du, das tut gut. Einfach, dass jemand da ist." }] }
    ] },
    { w: "sh", p: "denkt", t: "Und wenn die Kanone morgen beim Finale losgeht? Mit Absicht? Wenn alle zusammen singen?" },
    { w: "bb", m: 1, t: "Beim Finale! Mit Absicht! Sweetheart, das ist die beste Idee des ganzen Jahres!" },
    { w: "sh", p: "erroetet", t: "Und vielleicht … stehe ich dann neben Charming Churro, wenn es PENG macht." },
    { tun: function (f) { fertig = true; G.festSpeichern("sh", f.fest_sh || "", true); setTimeout(function () { G.festZumFestplatz(); }, 300); } }
  ];

  /* ---------- the treasure: a music note in the bushes behind the theatre ---------- */
  S.DINGE.push({ id: "schatz_note", ort: "stadt", x: 1108 * 1.1, y: 742 * 1.1, name: "etwas Rotes im Gebüsch ansehen", rede: "schatz_note",
    bild: "note", da: function () { return !note; } });
  S.REDEN.schatz_note = [
    { w: "sh", p: "denkt", t: "Da glänzt etwas im Gebüsch …" },
    { w: "sh", p: "jubelt", t: "Eine Musiknote! Die gehört doch Charming Churro!" },
    { tun: function () { note = true; G.findeSchatz("note"); } }
  ];
})();
