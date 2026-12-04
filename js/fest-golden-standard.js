/* =====================================================================
   DARLINGS – Gold Standard: his part of «Das grosse Fest»
   (js/darlings-gemeinsam.js).

   «Konfetti im Café»: the morning after the confetti rain the café is
   full of confetti heaps (js/spiel-golden-standard.js sweeps them with F,
   like a puddle). Before the shift Gold Standard decides whether he cleans
   up alone or asks Sweetheart and Biscoff Break to help; if they help,
   they really are in the café for this shift.
   The shift is in «Mehr Spiele», at the top. Afterwards the festival scene
   tells what he does with all that confetti.
   Loaded last, after js/spiel-golden-standard-menue.js.
   ===================================================================== */
(function () {
  "use strict";
  var GOLD = window.GOLD, Gm = window.DarlingsGemeinsam;
  if (!GOLD || !GOLD.core || !GOLD.menue || !Gm || GOLD.core.MINI) return;   // not in the mini game (?mini=1)
  var C = GOLD.core, D = GOLD.D;
  function $(id) { return document.getElementById(id); }

  var FEST = { key: "fest", fest: true, name: "Das grosse Fest: Konfetti im Café",
    text: "Konfetti auf Tischen, Stühlen und im Zucker! Fege alle bunten Haufen weg (F) und bediene dazwischen 6 Gäste.",
    tpl: "cafe", time: 200, tables: 4, menu: ["kuchen", "kaffee", "saft", "burger"],
    gap: [10, 14], maxItems: 2, patience: 95, plates: 5, cups: 5, wash: 12, burn: 14, events: 1, konfetti: 6, ziel: { art: "bestellungen", n: 6 } };
  D.FEST = FEST;
  var vorher = C.shiftByKey;
  C.shiftByKey = function (key) { return key === "fest" ? FEST : vorher(key); };

  function los() {
    Gm.festStart("gs", function (wahl) {
      C.start(FEST, { team: wahl === "team" ? ["the-sweetheart", "biscoff-break"] : [] });
    });
  }

  /* «Mehr Spiele»: the festival shift comes first (the list is rebuilt every time it opens) */
  var liste = $("modi-liste");
  function einfuegen() {
    if (!liste || $("fest-schicht")) return;
    var fertig = Gm.festFertig("gs"), st = C.save.stars.fest || 0;
    var h = document.createElement("h3"); h.className = "golden__zwischen golden__span"; h.id = "fest-titel";
    h.textContent = "Das grosse Fest (ein Teil der Geschichte)";
    var b = document.createElement("button");
    b.type = "button"; b.className = "golden__level"; b.id = "fest-schicht";
    b.innerHTML = "<b></b><small></small>" + (fertig ? "<i></i>" : "");
    b.querySelector("b").textContent = "Konfetti im Café" + (fertig ? " ✓" : "");
    b.querySelector("small").textContent = fertig ? "Schon erlebt. Nochmal spielen? Die Geschichte bleibt, wie du sie entschieden hast." : "Der Morgen nach dem bunten Regen. Morgen ist das grosse Fest!";
    if (fertig) b.querySelector("i").textContent = "★★★★★".slice(0, st) + "☆☆☆☆☆".slice(0, 5 - st);
    b.addEventListener("click", function (e) { e.preventDefault(); e.stopPropagation(); los(); });
    liste.insertBefore(b, liste.firstChild);
    liste.insertBefore(h, b);
  }
  if (liste) {
    new MutationObserver(function () { if (!$("fest-schicht")) einfuegen(); }).observe(liste, { childList: true });
    einfuegen();
  }

  /* after the shift: the festival scene */
  var result = GOLD.menue.result;
  GOLD.menue.result = function (res) {
    result.apply(this, arguments);
    if (!res || !res.cfg || !res.cfg.fest) return;
    Gm.festEnde("gs", function () {
      var w = document.querySelector("#ergebnis .btn, #ergebnis button");
      if (w) { try { w.focus({ preventScroll: true }); } catch (e) {} }
    }, res.team && res.team.length ? "team" : "allein");
  };

  /* for trying things out: ?level=fest starts the shift with its scene */
  if (/[?&]fest=1/.test(window.location.search)) window.setTimeout(los, 300);
})();
