/* =====================================================================
   Schulzimmer · Deutsch: Helfer für «Sortiermaschine», «Satz-Detektiv»
   und «Lesen». Geladen nach js/knobel/kern.js (nur auf der Vorschau-Seite).

   window.KnobelDeutsch = {
     RAUM                        das gemalte Schulzimmer
     ARTEN                       N / V / A: Name, Merkwort, Farben (Nomen braun,
                                 Verb blau, Adjektiv gelb; immer mit dem Wort, nie nur
                                 mit der Farbe). Keine Zeichen (Hut, Beine, Pinsel):
                                 die Lehrerin will sie nicht. Die Farben erscheinen erst,
                                 wenn das Kind ein Wort einsortiert oder geprüft hat;
                                 vorher ist alles neutral (kein gelber Rand, kein Fokus
                                 in einer Wortart-Farbe).
     nav(felder, i, key)         Pfeiltasten-Navigation zwischen Feldern {x, y, w, h}
                                 (zum nächsten Feld in der Richtung); gibt den neuen Index
   }
   ===================================================================== */
(function () {
  "use strict";
  var ARTEN = {
    N: { id: "N", name: "Nomen", mehr: "Nomen", merk: "Man schreibt es gross. Davor passt der, die, das oder ein, eine.",
         farbe: "#8A5A2E", hell: "#EBD5BC", dunkel: "#5E3A1A" },
    V: { id: "V", name: "Verb", mehr: "Verben", merk: "Ein Tun-Wort: Es sagt, was jemand tut oder was geschieht.",
         farbe: "#2F6FC4", hell: "#D3E4FA", dunkel: "#1D4C8C" },
    A: { id: "A", name: "Adjektiv", mehr: "Adjektive", merk: "Ein Wie-Wort: Es sagt, wie etwas ist.",
         farbe: "#E8B21E", hell: "#FFF0B3", dunkel: "#9A6F00" }
  };

  /* arrow keys between fields: the nearest field in that direction (rows count more than columns) */
  function nav(felder, i, key) {
    var a = felder[i]; if (!a) return 0;
    var ax = a.x + a.w / 2, ay = a.y + a.h / 2, best = -1, bd = 1e9;
    felder.forEach(function (f, j) {
      if (j === i || f.aus) return;
      var dx = f.x + f.w / 2 - ax, dy = f.y + f.h / 2 - ay, d;
      if (key === "ArrowRight") { if (dx <= 4 || Math.abs(dy) > Math.max(a.h, f.h) * 0.6) return; d = dx; }
      else if (key === "ArrowLeft") { if (dx >= -4 || Math.abs(dy) > Math.max(a.h, f.h) * 0.6) return; d = -dx; }
      else if (key === "ArrowDown") { if (dy <= 8) return; d = dy * 2 + Math.abs(dx); }
      else if (key === "ArrowUp") { if (dy >= -8) return; d = -dy * 2 + Math.abs(dx); }
      else return;
      if (d < bd) { bd = d; best = j; }
    });
    /* right at the end of a row: on to the first field of the next row (and back) */
    if (best === -1 && (key === "ArrowRight" || key === "ArrowLeft")) {
      var j = i + (key === "ArrowRight" ? 1 : -1);
      while (j >= 0 && j < felder.length && felder[j].aus) j += key === "ArrowRight" ? 1 : -1;
      if (j >= 0 && j < felder.length) best = j;
    }
    return best === -1 ? i : best;
  }

  window.KnobelDeutsch = { RAUM: "images/knobel/schulzimmer/zimmer.webp", ARTEN: ARTEN, nav: nav };
})();
