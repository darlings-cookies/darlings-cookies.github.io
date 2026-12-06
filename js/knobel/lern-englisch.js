/* =====================================================================
   Schulzimmer · English: gemeinsame Helfer für «English Words»,
   «Englisch-Memory» und «English Reading». Geladen nach js/knobel/kern.js,
   js/knobel/sweet-hilfe.js und js/knobel/englisch-units.js.

   window.KnobelEnglischHilfe = {
     EINTRAEGE            alle Einträge der Units 1–6, Wort für Wort aus
                          englisch-units.js: { id: "u3-12", unit, i, en, de, satz, bild }
     units()              die gewählten Units (gespeichert, mehrere möglich)
     pool(filter)         die Einträge der gewählten Units
     unitWahl(h, titel)   die Chips «Unit 1» … «Unit 6» für die Startkarte
                          (mehrere wählen; ändert sich an Ort und Stelle)
     box()                save.englisch: { units, k: { id: Fach-Daten }, best, deutsch, gelesen }
     merke(id, ok), zustand(id), zaehle(liste), faellig(n, pool)   Karteikasten wie bei den Lernwörtern
     mische(liste)
   }
   Bilder: nur wo ein gemaltes Bild genau passt (geprüft auf einem Kontaktbogen).
   ===================================================================== */
(function () {
  "use strict";
  var BC = window.Knobelfabrik, D = window.KnobelEnglisch;
  if (!BC || !D) return;

  /* pictures that show exactly the thing (checked by eye); everything else has no picture */
  var BILDER = {
    "cheese": "images/spiel/gs/dinge/kaese.webp",
    "egg": "images/spiel/gs/dinge/ei.webp",
    "carrot": "images/spiel/gs/dinge/karotten.webp",
    "table": "images/spiel/gs/dinge/st-tisch-holz.webp",
    "stone": "images/spiel/dv/steine.webp",
    "hand": "images/spiel/dv/hand.webp"
  };

  var EINTRAEGE = [];
  D.units.forEach(function (u) {
    u.woerter.forEach(function (w, i) {
      EINTRAEGE.push({ id: "u" + u.nr + "-" + (i + 1), unit: u.nr, i: i + 1, en: w.en, de: w.de, satz: !!w.satz, bild: BILDER[w.en] || null });
    });
  });
  var NACH_ID = {};
  EINTRAEGE.forEach(function (e) { NACH_ID[e.id] = e; });
  var UNITS = D.units.map(function (u) { return u.nr; });

  var TAG = 24 * 3600 * 1000, ABSTAND = [0, 0, 1, 2, 4, 7];

  function box() {
    var s = BC.save();
    if (!s.englisch || typeof s.englisch !== "object") s.englisch = {};
    var e = s.englisch;
    if (!Array.isArray(e.units)) e.units = UNITS.slice();
    e.units = e.units.filter(function (n, k) { return UNITS.indexOf(n) !== -1 && e.units.indexOf(n) === k; }).sort(function (a, b) { return a - b; });
    if (!e.units.length) e.units = UNITS.slice();
    if (!e.k || typeof e.k !== "object") e.k = {};
    if (!e.best || typeof e.best !== "object") e.best = {};
    if (!e.gelesen || typeof e.gelesen !== "object") e.gelesen = {};
    return e;
  }
  function units() { return box().units.slice(); }
  function pool(filter) {
    var u = units();
    return EINTRAEGE.filter(function (e) { return u.indexOf(e.unit) !== -1 && (!filter || filter(e)); });
  }
  function heute() { var d = new Date(); return d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate(); }
  function tagesbeginn() { var d = new Date(); d.setHours(0, 0, 0, 0); return d.getTime(); }
  function zustand(id) {
    var r = box().k[id];
    if (!r) return "neu";
    return r.tage && r.tage.length >= 3 ? "kann" : "ueben";
  }
  function zaehle(liste) {
    var z = { neu: 0, ueben: 0, kann: 0 };
    (liste || EINTRAEGE).forEach(function (e) { z[zustand(e.id)]++; });
    return z;
  }
  function merke(id, ok) {
    var k = box().k, r = k[id];
    if (!r) r = k[id] = { f: 1, tage: [], n: 0, falsch: 0, naechst: 0 };
    r.n++;
    if (ok) {
      r.f = Math.min(5, (r.f || 1) + 1);
      if (r.tage.indexOf(heute()) === -1) r.tage.push(heute());
      r.naechst = tagesbeginn() + ABSTAND[r.f] * TAG;
    } else { r.f = 1; r.tage = []; r.falsch++; r.naechst = 0; }
    BC.speichern();
  }
  /* due ones from the low boxes first, then new ones (in list order), then the soonest */
  function faellig(n, liste) {
    var k = box().k, jetzt = Date.now();
    var f = liste.filter(function (e) { var r = k[e.id]; return r && (r.naechst || 0) <= jetzt; })
                 .sort(function (a, b) { var ra = k[a.id], rb = k[b.id]; return (ra.f - rb.f) || ((ra.naechst || 0) - (rb.naechst || 0)); });
    var neu = liste.filter(function (e) { return !k[e.id]; });
    var spaeter = liste.filter(function (e) { var r = k[e.id]; return r && (r.naechst || 0) > jetzt; })
                       .sort(function (a, b) { return k[a.id].naechst - k[b.id].naechst; });
    return f.concat(neu, spaeter).slice(0, n);
  }
  function mische(l) { l = l.slice(); for (var i = l.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), x = l[i]; l[i] = l[j]; l[j] = x; } return l; }

  /* the unit chips on the start card: several at once, at least one stays chosen */
  function unitWahl(h, satz) {
    var e = box(), el = h.el, knopf = h.knopf;
    var wrap = el("div", "bc-varianten bc-kartenwahl");
    wrap.appendChild(el("span", "bc-klein", "Welche Units? Du kannst mehrere wählen."));
    var gr = el("div", "bc-kartenwahl__gruppen");
    UNITS.forEach(function (n) {
      var an = e.units.indexOf(n) !== -1;
      var b = knopf((an ? "✓ " : "") + "Unit " + n, function () {
        var l = e.units.slice(), k = l.indexOf(n);
        if (k === -1) l.push(n); else if (l.length > 1) l.splice(k, 1); else { BC.ton("tick"); return; }
        e.units = l.sort(function (a, b) { return a - b; }); BC.speichern(); h.neu();
      }, "btn--plain bc-chipknopf bc-kartenwahl__gruppe" + (an ? " is-an" : ""));
      b.setAttribute("aria-pressed", an ? "true" : "false");
      b.setAttribute("aria-label", "Unit " + n + (an ? ", gewählt" : ""));
      gr.appendChild(b);
    });
    wrap.appendChild(gr);
    var alle = e.units.length === UNITS.length;
    wrap.appendChild(el("span", "bc-klein bc-kartenwahl__satz", alle ? "Gewählt: alle Units." : "Gewählt: " + (e.units.length === 1 ? "Unit " : "Units ") + e.units.join(", ") + "."));
    if (satz) wrap.appendChild(el("span", "bc-klein bc-kartenwahl__satz", satz));
    return wrap;
  }

  window.KnobelEnglischHilfe = {
    EINTRAEGE: EINTRAEGE, UNITS: UNITS, eintrag: function (id) { return NACH_ID[id] || null; },
    box: box, units: units, pool: pool, unitWahl: unitWahl,
    merke: merke, zustand: zustand, zaehle: zaehle, faellig: faellig, mische: mische, heute: heute
  };
})();
