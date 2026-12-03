/* =====================================================================
   DARLINGS – homepage part of DARLINGS World
   «Weiterspielen» and remembering which game was opened from a cookie card.
   ===================================================================== */
(function () {
  "use strict";
  var W = window.DarlingsWelt;
  if (!W) return;

  /* «Weiterspielen»: the last game opened from the world or from a card */
  function weiter() {
    var box = document.getElementById("weiterspielen"), a = document.getElementById("weiterspielen-link");
    if (!box || !a) return;
    var f = W.zuletzt();
    if (!f) { box.hidden = true; return; }
    a.href = f.spiel;
    a.textContent = "Weiterspielen: " + f.titel;
    a.setAttribute("aria-label", "Weiterspielen: " + f.titel + " mit " + f.name);
    a.onclick = function () { W.merkeSpiel(f.id); };
    box.hidden = false;
  }
  weiter();

  /* the game buttons on the cookie cards are made by js/app.js */
  document.addEventListener("click", function (event) {
    var a = event.target && event.target.closest ? event.target.closest("a.card__game") : null;
    if (!a) return;
    var href = a.getAttribute("href") || "";
    W.FIGUREN.forEach(function (f) { if (href.indexOf(f.spiel) !== -1) W.merkeSpiel(f.id); });
  });

  /* The six treasures used to hide here and in the town. Now they hide inside
     the games (js/darlings-gemeinsam.js); whatever was found here still counts. */
})();
