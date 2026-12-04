/* =====================================================================
   DARLINGS – Charming Churro: her part of «Das grosse Fest»
   (js/darlings-gemeinsam.js), and a treasure from another friend.

   «Das hohe C»: the evening before the festival she rehearses her song
   for the finale («Sternenregen») alone in the theatre. It is played like
   a career level, with its own button in the start menu; afterwards the
   festival scene tells what happened outside the window.

   Sweetheart's heart lies at Charming Churro's feet in the start menu.
   Loaded last, after js/spiel-charming-churro-studio.js.
   ===================================================================== */
(function () {
  "use strict";
  var C = window.ChurroSpiel, G = window.DarlingsGemeinsam;
  if (!C || !C.playLevel || !G || C.MINI) return;   // not in the mini game (?mini=1)
  function $(id) { return document.getElementById(id); }

  var FEST = {
    id: "fest", fest: true, kap: 7, nr: 1e6, titel: "Das hohe C", song: "sternen", buehne: "theater", licht: "abend", publikum: [],
    neu: { titel: "Das grosse Fest", text: "Ein Teil der Geschichte vom grossen Fest. Tanz Churros Probe bis zum Schluss: Ganz am Ende kommt ihr hohes C." },
    vorher: [
      ["erz", 0, "Am Abend vor dem grossen DARLINGS-Fest. Das Theater ist leer. Nur Charming Churro steht auf der Bühne."],
      ["cc", 0, "Mein Lied für das Finale. Ganz am Schluss kommt mein hohes C. Der schwierigste Ton von allen."],
      ["cc", 3, "Was, wenn er mir morgen nicht gelingt? Vor der ganzen Stadt?"],
      ["cc", 1, "Nur keine Panik, Darling. Noch einmal von vorn!"]],
    nachher: [
      ["erz", 0, "Der letzte Ton. Ganz hoch. Und draussen vor dem Fenster: PENG! Bunte Schnipsel wirbeln durch die Nacht."],
      ["cc", 2, "Konfetti? Für mich?"]]
  };
  C.FEST_LEVEL = FEST;

  /* a button in the start menu, right after «Karriere» */
  var knoepfe = document.querySelector("#start .churro__knoepfe"), kar = knoepfe ? knoepfe.querySelector("[data-zeige='karriere']") : null;
  if (knoepfe) {
    var b = document.createElement("button");
    b.type = "button"; b.className = "btn"; b.id = "fest-start";
    b.textContent = G.festFertig("cc") ? "Das grosse Fest ✓" : "Das grosse Fest";
    b.title = "Ein Teil der Geschichte vom grossen Fest: «Das hohe C»";
    b.addEventListener("click", function () { C.playLevel(FEST); });
    if (kar && kar.nextSibling) knoepfe.insertBefore(b, kar.nextSibling); else knoepfe.appendChild(b);
  }

  /* after the dance: the festival scene */
  if (C.ui && C.ui.ende) {
    var ende = C.ui.ende;
    C.ui.ende = function (res) {
      ende.apply(this, arguments);
      if (!res || !res.cfg || !res.cfg.level || !res.cfg.level.fest || res.cfg.modus !== "karriere") return;
      G.festEnde("cc", function () {
        var fb = $("fest-start"); if (fb) fb.textContent = "Das grosse Fest ✓";
        var w = $("erg-zurueck") || $("erg-weiter"); if (w) { try { w.focus({ preventScroll: true }); } catch (e) {} }
      });
    };
  }

  /* the treasure: Sweetheart's heart, at Charming Churro's feet in the start menu */
  var panel = document.querySelector("#start .churro__panel--start");
  var herz = panel ? G.schatzKnopf("herz", "cc__herz", "Ein kleines rotes Herz") : null;
  if (herz) {
    if (window.getComputedStyle(panel).position === "static") panel.style.position = "relative";
    herz.style.position = "absolute"; herz.style.width = "28px"; herz.style.height = "28px"; herz.style.zIndex = "2";
    panel.appendChild(herz);
    var bild = panel.querySelector(".churro__star");
    var setze = function () {           // just beside her left shoe, wherever the picture is
      if (!bild || !herz.parentNode) return;
      herz.style.left = Math.round(bild.offsetLeft + bild.offsetWidth * 0.12) + "px";
      herz.style.top = Math.round(bild.offsetTop + bild.offsetHeight - 34) + "px";
    };
    setze();
    if (bild) bild.addEventListener("load", setze);
    window.addEventListener("resize", setze);
    document.addEventListener("click", function () { setTimeout(setze, 0); });
  }
})();
