/* =====================================================================
   Schulzimmer · Deutsch: Helfer für «Sortiermaschine», «Satz-Detektiv»
   und «Lesen». Geladen nach js/knobel/kern.js (nur auf der Vorschau-Seite).

   window.KnobelDeutsch = {
     RAUM                        das gemalte Schulzimmer
     ARTEN                       N / V / A: Name, Merkwort, Farben (Nomen braun,
                                 Verb blau, Adjektiv gelb; immer mit Zeichen und Wort,
                                 nie nur mit der Farbe)
     symbol(api, typ, x, y, s)   das Zeichen der Wortart: Hut (Nomen), Beine (Verb),
                                 Pinsel (Adjektiv), mittig bei x, y, Grösse s
     nav(felder, i, key)         Pfeiltasten-Navigation zwischen Feldern {x, y, w, h}
                                 (zum nächsten Feld in der Richtung); gibt den neuen Index
   }
   ===================================================================== */
(function () {
  "use strict";
  var CHOC = "#3A1D12";
  var ARTEN = {
    N: { id: "N", name: "Nomen", mehr: "Nomen", merk: "Es trägt einen Hut: den grossen Anfangsbuchstaben.",
         farbe: "#8A5A2E", hell: "#EBD5BC", dunkel: "#5E3A1A" },
    V: { id: "V", name: "Verb", mehr: "Verben", merk: "Ein Tun-Wort: Es sagt, was jemand tut oder was geschieht.",
         farbe: "#2F6FC4", hell: "#D3E4FA", dunkel: "#1D4C8C" },
    A: { id: "A", name: "Adjektiv", mehr: "Adjektive", merk: "Ein Wie-Wort: Es sagt, wie etwas ist.",
         farbe: "#E8B21E", hell: "#FFF0B3", dunkel: "#9A6F00" }
  };

  /* the three signs, drawn with choc outlines like everything else */
  function symbol(api, typ, x, y, s) {
    var ctx = api.ctx, a = ARTEN[typ]; if (!a) return;
    ctx.save(); ctx.translate(x, y); ctx.scale(s / 40, s / 40);
    ctx.lineWidth = 3; ctx.strokeStyle = CHOC; ctx.lineJoin = "round"; ctx.lineCap = "round";
    if (typ === "N") {                       // a little top hat
      ctx.fillStyle = a.farbe;
      ctx.beginPath(); ctx.ellipse(0, 10, 19, 6, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-11, 9); ctx.lineTo(-10, -16); ctx.quadraticCurveTo(0, -20, 10, -16); ctx.lineTo(11, 9); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#F2B632"; ctx.fillRect(-10.5, 1, 21, 5); ctx.strokeRect(-10.5, 1, 21, 5);
    } else if (typ === "V") {                // two little legs with shoes, mid-step
      ctx.strokeStyle = CHOC; ctx.lineWidth = 7;
      ctx.beginPath(); ctx.moveTo(-6, -16); ctx.lineTo(-10, 6); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(6, -16); ctx.lineTo(10, 4); ctx.stroke();
      ctx.strokeStyle = a.farbe; ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.moveTo(-6, -16); ctx.lineTo(-10, 6); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(6, -16); ctx.lineTo(10, 4); ctx.stroke();
      ctx.lineWidth = 3; ctx.strokeStyle = CHOC; ctx.fillStyle = a.farbe;
      ctx.beginPath(); ctx.ellipse(-14, 10, 9, 5, -0.15, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(15, 8, 9, 5, 0.25, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    } else {                                 // a paintbrush with a drop of yellow
      ctx.rotate(-0.7);
      ctx.fillStyle = "#C98A4B"; ctx.beginPath(); ctx.rect(-4, -4, 8, 26); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#D3D5DC"; ctx.beginPath(); ctx.rect(-5.5, -12, 11, 9); ctx.fill(); ctx.stroke();
      ctx.fillStyle = a.farbe; ctx.beginPath(); ctx.moveTo(-5.5, -12); ctx.quadraticCurveTo(-6, -24, 0, -28); ctx.quadraticCurveTo(6, -24, 5.5, -12); ctx.closePath(); ctx.fill(); ctx.stroke();
    }
    ctx.restore();
  }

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

  window.KnobelDeutsch = { RAUM: "images/knobel/schulzimmer/zimmer.webp", ARTEN: ARTEN, symbol: symbol, nav: nav };
})();
