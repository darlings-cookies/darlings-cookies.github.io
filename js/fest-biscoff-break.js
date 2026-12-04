/* =====================================================================
   DARLINGS – Biscoff Break: his part of «Das grosse Fest»
   (js/darlings-gemeinsam.js), and a treasure from another friend.

   Welt 8 «Das grosse Fest» has one level, «Die Konfetti-Kanone»: the
   white cookies get their confetti colours on the way down and must end in
   the right chambers of the cannon. When it is solved the cannon goes off
   (the scene comes from js/darlings-gemeinsam.js).
   It opens once level 1-1 is solved, so nobody has to finish all seven
   worlds first. The start position and the shortest solution below were
   found with the solver (BB.solve), like the other levels.

   Gold Standard's rosette lies next to the machine in «Welten».
   Loaded after js/spiel-biscoff-break-level.js and before
   js/spiel-biscoff-break.js.
   ===================================================================== */
(function () {
  "use strict";
  var BB = window.BB;
  if (!BB) return;
  if (/[?&]mini=1(&|$)/.test(window.location.search)) return;   // the small game from the cookie card: no Fest, no treasure

  BB.WORLDS.push({ id: 8, name: "Das grosse Fest", neu: "Die Konfetti-Kanone (ein Teil von «Das grosse Fest»)",
    text: "Morgen ist das grosse DARLINGS-Fest! Ich baue eine Überraschung: eine Konfetti-Kanone mit Lauschohr. Beim höchsten Ton des Finales macht sie PENG! Aber zuerst müssen die Konfetti-Kekse in die richtigen Farbkammern." });
  BB.LEVELS.push({ id: "8-1", welt: 8, fest: true, name: "Die Konfetti-Kanone",
    t: "Orange, Gelb und Blau: Jede Kammer der Kanone will ihre Farbe. Welcher Weg macht welche Farbe?",
    w: [[180, 170, "1111", 0], [380, 170, "1111", 0], [280, 350, "1111", 0, { off: 45 }]],
    items: "i i i i i i", in: [["w0.0", [0, 1, 2]], ["w1.0", [3, 4, 5]]],
    ch: [["w0.2", "w2.3", "r"], ["w1.2", "w2.0", "y"], ["w0.1", "w1.3", "u"]],
    ex: [["w2.2", { c: "o" }], ["w2.1", { c: "y" }], ["w1.1", { c: "u" }]] });
  window.BB_TUNED = window.BB_TUNED || {};
  window.BB_TUNED["8-1"] = { rot: [0, 0, 0], opt: 12, sol: "0+ 0+ 1+ 0+ 1+ 1- 1- 1- 2+ 1- 2+ 2+" };

  /* the treasure: Golds Rosette, lying beside the machine in «Welten» */
  var G = window.DarlingsGemeinsam;
  if (!G) return;
  var kopf = document.querySelector("#welten .bb__kopfzeile");
  var b = kopf ? G.schatzKnopf("rosette", "bb__schatz", "Etwas Glänzendes neben der Maschine") : null;
  if (b) {
    if (window.getComputedStyle(kopf).position === "static") kopf.style.position = "relative";
    b.style.position = "absolute"; b.style.left = "clamp(56px, 9vw, 92px)"; b.style.bottom = "-6px";
    b.style.width = "28px"; b.style.height = "28px"; b.style.transform = "rotate(-24deg)";
    kopf.appendChild(b);
  }
})();
