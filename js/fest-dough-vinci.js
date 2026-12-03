/* =====================================================================
   DARLINGS – Dough Vinci: his part of «Das grosse Fest»
   (js/darlings-gemeinsam.js), and a treasure from another friend.

   «Das Konfetti-Bild»: Gold Standard brings five jars of confetti, sorted
   by colour. Dough Vinci glues a picture of tiny dots onto the festival
   wall (the «Tupfbild» technique with confetti colours). It hangs on the
   commissions board in the atelier (js/spiel-dough-vinci-atelier.js) as
   a «Fest-Auftrag» and is open from the start. Afterwards the festival
   scene asks what goes into the middle of the wall.
   It does not count as one of the five commissions, so it changes
   nothing in the other games.

   Choc Noir's magnifying glass is pinned to the corner of the same board.
   Loaded after js/spiel-dough-vinci-kampagne.js and before
   js/spiel-dough-vinci-atelier.js.
   ===================================================================== */
(function () {
  "use strict";
  var DV = window.DV, G = window.DarlingsGemeinsam;
  if (!DV || !DV.spiele || !G) return;

  var FEST = {
    id: "fest", fest: true, von: "gs", kap: 8, nr: "Fest-Auftrag", titel: "Das Konfetti-Bild",
    t: "punkte", p: { bild: "sternennacht.webp", cols: 20, rows: 13, farben: 5 },
    vor: [
      ["erz", "", "Vor Dough Vincis Atelier stehen fünf Gläser voller Konfetti. Nach Farben sortiert. Mit Etiketten."],
      ["gs", "", "Für dich, Dough Vinci. Rot, Gelb, Blau, Grün und Gold. Wegwerfen wäre zu schade. Und unordentlich."],
      ["dv", "idee", "Konfetti! Weisst du, was das ist? Lauter kleine Farbpunkte!"],
      ["dv", "palette", "Ein Maler hat einmal ganze Bilder aus Punkten gemalt. Ich klebe meins aus Konfetti. Auf die Festwand! Eine Sternennacht für die Festnacht."]],
    nach: [["dv", "jubelt", "Ein Bild aus tausend Schnipseln. Gold Standard wird staunen."]]
  };
  FEST.los = function () {
    DV.spiele(FEST, function () {
      if (DV.sterneVon(FEST.id) > 0) G.festEnde("dv", function () { DV.go(DV.Auftraege()); });
      else DV.go(DV.Auftraege());
    });
  };
  DV.FEST = FEST;

  /* Choc Noir's magnifying glass, pinned to the top corner of the commissions board.
     A button like the others: the arrows reach it, the space bar picks it up. */
  DV.schatzKnopf = function () {
    if (G.hatSchatz("lupe")) return null;
    var b = { x: 726, y: 60, w: 40, h: 40, lupe: true, text: "" };
    b.act = function () { G.findeSchatz("lupe"); b.weg = true; b.off = true; DV.say("Eine Lupe? Die gehört doch Choc Noir! Was macht die in meinem Atelier?"); };
    b.zeichne = function (c, on, now) {
      if (b.weg) return;
      var img = G.schatzBild("lupe"), cx = b.x + b.w / 2, cy = b.y + b.h / 2;
      if (on) { c.strokeStyle = "#FFE14A"; c.lineWidth = 5; c.beginPath(); c.arc(cx, cy, 25, 0, Math.PI * 2); c.stroke(); }
      if (img && img.complete) { c.save(); c.translate(cx, cy); c.rotate(0.5 + Math.sin(now / 900) * 0.05); c.drawImage(img, -17, -17, 34, 34); c.restore(); }
      if (Math.floor(now / 700) % 4 === 0) { c.fillStyle = "#FFFFFF"; c.beginPath(); c.arc(cx - 6, cy - 9, 3, 0, Math.PI * 2); c.fill(); }
    };
    return b;
  };
})();
