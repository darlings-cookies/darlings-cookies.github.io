/* =====================================================================
   DARLINGS – homepage part of DARLINGS World
   «Weiterspielen»: once a big game has been played, the homepage offers
   the way back into DARLINGS World. The big games (stories, chapters,
   the Fest) open only from the World; the cookie cards open the small
   mini games (the «?mini=1» links in js/katalog.js).
   ===================================================================== */
(function () {
  "use strict";
  var W = window.DarlingsWelt;
  if (!W) return;

  function weiter() {
    var box = document.getElementById("weiterspielen"), a = document.getElementById("weiterspielen-link");
    if (!box || !a) return;
    if (!W.zuletzt()) { box.hidden = true; return; }
    a.href = "welt.html";
    a.textContent = "Weiterspielen in der DARLINGS World";
    box.hidden = false;
  }
  weiter();

  /* The six treasures used to hide here and in the town. Now they hide inside
     the games (js/darlings-gemeinsam.js); whatever was found here still counts. */
})();
