/* =====================================================================
   DARLINGS – homepage part of DARLINGS World
   «Weiterspielen», remembering which game was opened from a cookie card,
   and two of the six hidden treasures.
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

  /* two treasures hide on this page */
  function verstecke(id, wo, klasse) {
    if (!wo || W.gefunden().indexOf(id) !== -1) return;
    var s = W.SCHAETZE.filter(function (x) { return x.id === id; })[0];
    var b = document.createElement("button");
    b.type = "button"; b.className = "schatz " + klasse;
    b.innerHTML = W.schatzIcon(id);
    b.setAttribute("aria-label", "Etwas Verstecktes: " + s.name);
    b.addEventListener("click", function () {
      W.finde(id);
      b.classList.add("is-weg");
      setTimeout(function () { if (b.parentNode) b.parentNode.removeChild(b); }, 600);
    });
    wo.appendChild(b);
  }
  verstecke("tasse", document.querySelector(".foot"), "schatz--fuss");
  verstecke("rosette", document.querySelector(".howto .wrap"), "schatz--howto");
})();
