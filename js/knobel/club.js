/* =====================================================================
   Knobelfabrik – the house you walk through (knobelfabrik.html)

   An entrance hall with six doors (one training room per DARLING), the
   board with all games and the way back to DARLINGS World. In every
   room the host stands at the side and six (Sweetheart: seven) game stations stand on the
   floor. Arrow keys walk, the space bar opens what you stand in front of;
   on touch screens you tap where you want to go (or use the glass
   buttons). All games are always open, nothing has to be unlocked.

   The rooms use painted rooms from the other games as placeholders until
   the Knobelfabrik has its own pictures.

   Test links: knobelfabrik.html?raum=gold|noir|vinci|biscoff|churro|sweet
               knobelfabrik.html?zeige=brett|einst
               knobelfabrik.html?spiel=<id>… (see js/knobel/kern.js)
   ===================================================================== */
(function () {
  "use strict";
  var BC = window.Knobelfabrik, K = window.KnobelKatalog, T = window.DarlingsTasten || null;
  var canvas = document.getElementById("bc-club"), ctx = canvas.getContext("2d");
  var stage = document.getElementById("bc-buehne"), ortEl = document.getElementById("bc-ort"), hinweis = document.getElementById("bc-hinweis");
  var TOUCH = !!(T && T.touch);
  var LW = 1200, LH = 750;                       // logical size of a room
  var BODEN = { oben: 520, unten: 738, links: 40, rechts: 1160 };
  /* Phones held upright get their own arrangement (a narrow, tall house: doors and stations in
     columns), so nothing runs off the screen. Every point keeps both positions: lx/ly (wide)
     and hx/hy (upright); setzeLage() switches between them. Desktop always uses the wide one. */
  var BODEN_HOCH = { halle: { oben: 540, unten: 1140, links: 40, rechts: 580 }, raum: { oben: 660, unten: 1270, links: 40, rechts: 580 } };
  var hochLage = false;
  function boden() {
    if (!hochLage) return BODEN;
    if (ort === HALLE && SIEBEN) { var hh = BODEN_HOCH.halle; return { oben: hh.oben, unten: 1290, links: hh.links, rechts: hh.rechts }; }   // the hall is taller with the seventh door
    if (ort === HALLE || !ort.hochUnten) return BODEN_HOCH[ort === HALLE ? "halle" : "raum"];
    var r = BODEN_HOCH.raum; return { oben: r.oben, unten: ort.hochUnten, links: r.links, rechts: r.rechts };
  }

  function bild(src) { var i = new Image(); i.src = src; return i; }
  function bereit(i) { return !!i && i.complete && i.naturalWidth > 0; }
  var BILDER = {};
  function b(src) { return BILDER[src] || (BILDER[src] = bild(src)); }

  /* ---------- the places ---------- */
  var HALLE = { id: "halle", titel: "Eingangshalle", bild: "images/spiel/dv/ort-galerie.webp", punkte: [] };
  var X6 = [130, 318, 506, 694, 882, 1070];
  /* seven rooms (the preview with room 7, js/knobel/katalog.js): seven narrower doors in a row;
     upright phones: the seventh door in the front row between «World» and «Alle Spiele» */
  var X7 = [120, 280, 440, 600, 760, 920, 1080], SIEBEN = K.RAEUME.length > 6;
  K.RAEUME.forEach(function (r, i) {
    if (i === 6) { HALLE.punkte.push({ art: "tuer", raum: r, x: X7[6], y: 556, hx: 310, hy: 1120, name: r.titel }); return; }
    HALLE.punkte.push({ art: "tuer", raum: r, x: SIEBEN ? X7[i] : X6[i], y: 556, hx: [110, 310, 510][i % 3], hy: i < 3 ? 520 : 840, name: r.titel });
  });
  HALLE.punkte.push({ art: "brett", x: 1050, y: 712, hx: SIEBEN ? 510 : 460, hy: 1120, name: "Alle Spiele" });
  HALLE.punkte.push({ art: "welt", x: 140, y: 712, hx: SIEBEN ? 110 : 160, hy: 1120, name: "Zur DARLINGS World" });

  var RAEUME = {};
  var STATION_XY = [[420, 548], [690, 548], [960, 548], [555, 728], [825, 728], [1095, 728]];
  var STATION_HOCH = [[175, 850], [445, 850], [175, 1050], [445, 1050], [175, 1250], [445, 1250]];
  /* a room with seven games (Sweetheart: + «Lernwörter-Kartei»): four at the back, three in front;
     upright phones: a fourth row with one station in the middle (the room is a bit taller there) */
  var STATION_XY7 = [[400, 548], [610, 548], [820, 548], [1030, 548], [505, 728], [715, 728], [925, 728]];
  var STATION_HOCH7 = [[175, 850], [445, 850], [175, 1050], [445, 1050], [175, 1250], [445, 1250], [310, 1440]];
  /* a room with areas instead of a host (room 7): one big station per area, a sign with the
     room's name, «Startseite» and «Mehr Spiele in der Knobelfabrik» (= the entrance hall) */
  var BEREICH_XY = { 3: [[430, 540], [640, 540], [850, 540]], 4: [[380, 540], [570, 540], [760, 540], [950, 540]] };
  var BEREICH_HOCH = { 3: [[175, 900], [445, 900], [310, 1130]], 4: [[175, 900], [445, 900], [175, 1130], [445, 1130]] };
  function bereichsRaum(r) {
    var ort = { id: r.id, raum: r, titel: "Raum " + r.nr + " · " + r.titel, bild: r.bild, punkte: [], ohneHost: true, hochUnten: 1300 };
    var n = r.bereiche.length > 3 ? 4 : 3, xy = BEREICH_XY[n], hh = BEREICH_HOCH[n];
    r.bereiche.slice(0, 4).forEach(function (be, i) {
      ort.punkte.push({ art: "bereich", bereich: be, x: xy[i][0], y: xy[i][1], hx: hh[i][0], hy: hh[i][1], name: be.titel });
    });
    ort.punkte.push({ art: "halle", text: "Mehr Spiele in der Knobelfabrik", x: 90, y: 726, hx: 150, hy: 1280, name: "Mehr Spiele in der Knobelfabrik" });
    ort.punkte.push({ art: "start", x: 1117, y: 726, hx: 470, hy: 1280, name: "Startseite" });
    return ort;
  }
  K.RAEUME.forEach(function (r) {
    if (r.bereiche) { RAEUME[r.id] = bereichsRaum(r); return; }
    var ort = { id: r.id, raum: r, titel: "Raum " + r.nr + " · " + r.titel, bild: r.bild, punkte: [] };
    ort.punkte.push({ art: "host", x: 150, y: 640, hx: 120, hy: 640, name: "Hallo, " + r.hostName });
    var spiele = K.SPIELE.filter(function (s) { return s.raum === r.id; }), xy = spiele.length > 6 ? STATION_XY7 : STATION_XY, hh = spiele.length > 6 ? STATION_HOCH7 : STATION_HOCH;
    ort.hochUnten = spiele.length > 6 ? 1460 : 1270;     // where the floor ends on upright phones
    spiele.forEach(function (s, i) {
      ort.punkte.push({ art: "station", spiel: s, x: xy[i][0], y: xy[i][1], hx: hh[i][0], hy: hh[i][1], name: s.titel });
    });
    ort.punkte.push({ art: "halle", x: 90, y: 726, hx: 440, hy: 640, name: "Zur Eingangshalle" });
    RAEUME[r.id] = ort;
  });
  [HALLE].concat(K.RAEUME.map(function (r) { return RAEUME[r.id]; })).forEach(function (o) {
    o.punkte.forEach(function (p) { p.lx = p.x; p.ly = p.y; });
  });
  function setzeLage(hoch) {
    if (hoch === hochLage) return;
    hochLage = hoch;
    [HALLE].concat(K.RAEUME.map(function (r) { return RAEUME[r.id]; })).forEach(function (o) {
      o.punkte.forEach(function (p) { p.x = hoch ? p.hx : p.lx; p.y = hoch ? p.hy : p.ly; });
    });
    var s = startPunkt(); held.x = s.x; held.y = s.y; ziel = null; zielPunkt = null; blase = null;
  }
  function startPunkt() {
    if (hochLage) return ort === HALLE ? { x: 310, y: SIEBEN ? 1260 : 1000 } : ort.ohneHost ? { x: 310, y: 1295 } : { x: 330, y: 700 };
    return ort === HALLE ? { x: 600, y: 700 } : ort.ohneHost ? { x: 600, y: 736 } : { x: 330, y: 736 };
  }
  /* where the walker stands to use a point: in front of it; on an upright phone beside a game
     station (between the two columns), so the walker never hides the station */
  function stand(p) {
    if (hochLage && p.art === "bereich") return { x: p.x + (p.x < 310 ? 122 : -122), y: p.y - 16 };
    if (hochLage && p.art === "station") return { x: p.x + (p.x < 310 ? 112 : -112), y: p.y - 16 };
    return { x: p.x, y: Math.min(boden().unten, p.y + 26) };
  }
  function hostPunkt() { return ort.punkte.filter(function (p) { return p.art === "host"; })[0]; }

  /* ---------- the walker (the figure chosen in DARLINGS World) ---------- */
  var avatar = "the-sweetheart";
  try { var w = JSON.parse(window.localStorage.getItem("darlings-welt-v1") || "null"); if (w && w.avatar) avatar = w.avatar; } catch (e) { /* ignore */ }
  if (!K.RAEUME.some(function (r) { return r.host === avatar; })) avatar = "the-sweetheart";
  var GANG = {
    "the-sweetheart": { vorn: "images/spiel/sh/geht-vorn.webp", seite: "images/spiel/sh/geht-seite.webp", hinten: "images/spiel/sh/geht-hinten.webp", steht: "images/spiel/sh/steht.webp" },
    "golden-standard": { vorn: "images/spiel/gs/gs-gehen-vorn.webp", seite: "images/spiel/gs/gs-gehen-seite.webp", hinten: "images/spiel/gs/gs-gehen-hinten.webp" }
  };
  ["biscoff-break", "dough-vinci", "choc-noir", "charming-churro"].forEach(function (id) { GANG[id] = { seite: "images/spiel/gs/geht-" + id + ".webp", streifen: "images/spiel/sh/" + id + "-figur.webp" }; });

  var held = { x: 600, y: 700, dir: 1, blick: "hinten", geht: false, schritt: 0 };
  var ort = HALLE, tasten = {}, ziel = null, zielPunkt = null, blase = null, freiOben = 10;
  var skala = 1, ox = 0, oy = 0;

  function geheZu(o, punkt) {
    ort = o; tasten = {}; ziel = null; zielPunkt = null; blase = null;
    if (punkt) { var sp = stand(punkt); held.x = sp.x; held.y = sp.y; }
    else { var st = startPunkt(); held.x = st.x; held.y = st.y; }
    held.blick = "hinten";
    ortEl.textContent = o.titel;
    document.getElementById("bc-hud-halle").hidden = o === HALLE;
    if (o !== HALLE) {
      var s = BC.save(); if (!s.raeume[o.id]) { s.raeume[o.id] = Date.now(); BC.speichern(); }
      var hp = hostPunkt();
      if (hp) blase = { text: o.raum.gruss, bis: performance.now() + 4200, x: hp.x, y: hp.y - 280 };
      else blase = { text: o.raum.gruss, bis: performance.now() + 4200, x: hochLage ? 310 : 600, y: hochLage ? 640 : 300 };   // no host: the greeting under the room's sign
    }
    zeigeHinweis();
  }

  /* ---------- size ---------- */
  function groesse() {
    var dpr = Math.min(2, window.devicePixelRatio || 1), wd, ht;
    if (TOUCH) { wd = window.innerWidth; ht = window.innerHeight; }
    else { var r = stage.getBoundingClientRect(); wd = r.width; ht = r.height; }
    wd = Math.max(200, Math.round(wd)); ht = Math.max(200, Math.round(ht));
    if (canvas.width !== Math.round(wd * dpr) || canvas.height !== Math.round(ht * dpr)) { canvas.width = Math.round(wd * dpr); canvas.height = Math.round(ht * dpr); }
    if (TOUCH && T) T.voll(stage, true);
  }
  window.addEventListener("resize", function () { setTimeout(groesse, 30); });
  window.addEventListener("orientationchange", function () { setTimeout(groesse, 300); });

  /* ---------- keys and taps ---------- */
  function punktBei(x, y) {
    var best = null, bd = 1e9;
    ort.punkte.forEach(function (p) { var st = stand(p), d = Math.abs(st.x - x) + Math.abs(st.y - y) * 1.4; if (d < (hochLage ? 60 : 95) && d < bd) { bd = d; best = p; } });
    return best;
  }
  BC.basis(function (key, e) {
    if (key === " ") { if (!e.repeat) handle(punktBei(held.x, held.y)); return; }
    tasten[key] = true; ziel = null; zielPunkt = null;
  }, function (key) { tasten[key] = false; });
  window.addEventListener("blur", function () { tasten = {}; });

  canvas.addEventListener("pointerdown", function (e) {
    if (BC.offen() || BC.ui.offen()) return;
    e.preventDefault(); canvas.focus({ preventScroll: true });
    var r = canvas.getBoundingClientRect();
    var px = ((e.clientX - r.left) / r.width * canvas.width - ox) / skala, py = ((e.clientY - r.top) / r.height * canvas.height - oy) / skala;
    var treffer = null;
    ort.punkte.forEach(function (p) { var box = trefferBox(p); if (px > box[0] && px < box[0] + box[2] && py > box[1] && py < box[1] + box[3]) treffer = p; });
    if (treffer) {
      if (punktBei(held.x, held.y) === treffer) { handle(treffer); return; }
      zielPunkt = treffer; ziel = stand(treffer);
    } else {
      var bd = boden(); ziel = { x: Math.max(bd.links, Math.min(bd.rechts, px)), y: Math.max(bd.oben, Math.min(bd.unten, py)) }; zielPunkt = null;
    }
  });
  function trefferBox(p) {
    if (p.art === "tuer") return [p.x - 85, p.y - 306, 170, 330];
    if (p.art === "station") return [p.x - 75, p.y - 170, 150, 200];
    if (p.art === "bereich") return [p.x - 95, p.y - 210, 190, 240];
    if (p.art === "host") return [p.x - 100, p.y - 290, 200, 310];
    return [p.x - 90, p.y - 120, 180, 150];
  }

  function handle(p) {
    if (!p) { zeigeHinweis(true); return; }
    tasten = {}; ziel = null; zielPunkt = null;
    BC.ton("klick");
    if (p.art === "tuer") geheZu(RAEUME[p.raum.id]);
    else if (p.art === "halle") geheZu(HALLE, HALLE.punkte.filter(function (q) { return q.art === "tuer" && q.raum.id === ort.id; })[0]);
    else if (p.art === "welt") window.location.href = "welt.html";
    else if (p.art === "start") window.location.href = window.KNOBEL_STARTSEITE || "index.html";   // the preview page points to the preview homepage
    else if (p.art === "bereich") bereichOeffnen(p);
    else if (p.art === "brett") brett();
    else if (p.art === "host") blase = { text: ort.raum.gruss, bis: performance.now() + 4200, x: p.x, y: p.y - 280 };
    else if (p.art === "station") {
      if (BC.spiele[p.spiel.id]) BC.starte(p.spiel.id);
      else blase = { text: "«" + p.spiel.titel + "» kommt bald!", bis: performance.now() + 2600, x: p.x, y: p.y - 200 };
    }
  }

  /* ---------- an area of room 7: its games (one game: it starts at once) ---------- */
  function bereichsSpiele(raumId, bereichId) { return K.SPIELE.filter(function (s) { return s.raum === raumId && s.bereich === bereichId; }); }
  function bereichOeffnen(p) {
    var be = p.bereich, alle = bereichsSpiele(ort.id, be.id), da = alle.filter(function (s) { return !!BC.spiele[s.id]; });
    if (!da.length) { blase = { text: "«" + be.titel + "» kommt bald!", bis: performance.now() + 2600, x: p.x, y: p.y - 230 }; return; }
    if (alle.length === 1) { BC.starte(da[0].id); return; }
    BC.ui.oeffne(function (box) {
      box.className = "bc-karte bc-karte--brett";
      box.appendChild(BC.el("h2", "bc-titel", be.titel));
      box.appendChild(BC.el("p", "bc-klein", "Such dir aus, was du üben möchtest."));
      var gitter = BC.el("div", "bc-brett__gitter");
      alle.forEach(function (s) { gitter.appendChild(kachel(s)); });
      box.appendChild(gitter);
      var r = BC.el("div", "bc-knoepfe"); r.appendChild(BC.knopf("Zurück", function () { BC.ui.zu(); }, "btn--plain")); box.appendChild(r);
      var erst = box.querySelector(".bc-kachel:not([disabled])"); if (erst) erst.classList.add("is-start");
    }, nachPanel);
  }
  /* a game tile (the board and the areas) */
  function kachel(s, start) {
    var da = !!BC.spiele[s.id], st = da ? BC.stand(s.id) : null;
    var k = BC.knopf("", function () { if (da) BC.starte(s.id); }, "bc-kachel" + (da ? "" : " is-bald") + (start ? " is-start" : ""));
    k.disabled = !da;
    var i = document.createElement("img"); i.src = s.icon; i.alt = ""; i.loading = "lazy"; k.appendChild(i);
    k.appendChild(BC.el("span", "bc-kachel__nr", String(s.nr)));
    k.appendChild(BC.el("span", "bc-kachel__titel", s.titel));
    k.appendChild(BC.el("span", "bc-kachel__stand", !da ? "bald" : st && st.gespielt ? "Stufe " + st.stufe + " · " + st.runden + (st.runden === 1 ? " Runde" : " Runden") : "Neu"));
    k.title = s.kurz;
    return k;
  }

  /* ---------- the board: all games ---------- */
  function kopfBild(id) {
    var d = document.createElement("span"); d.className = "bc-rundkopf"; d.style.backgroundImage = "url(images/" + id + ".webp)"; d.setAttribute("aria-hidden", "true"); return d;
  }
  function brett(fokusRaum) {
    BC.ui.oeffne(function (box) {
      box.className = "bc-karte bc-karte--brett";
      box.appendChild(BC.el("h2", "bc-titel", "Alle Spiele"));
      box.appendChild(BC.el("p", "bc-klein", "Alle Spiele sind immer offen. Such dir einfach eins aus."));
      K.RAEUME.forEach(function (r) {
        var sek = BC.el("section", "bc-brett__raum"); sek.style.setProperty("--farbe", r.farbe);
        var kopf = BC.el("div", "bc-brett__kopf");
        kopf.appendChild(kopfBild(r.host));
        var kt = BC.el("div", "bc-brett__titel"); kt.appendChild(BC.el("b", "", "Raum " + r.nr + " · " + r.titel)); kt.appendChild(BC.el("span", "bc-klein", r.hostName ? "mit " + r.hostName : r.bereiche.map(function (be) { return be.titel; }).join(" · "))); kopf.appendChild(kt);
        kopf.appendChild(BC.knopf("Raum besuchen", function () { BC.ui.zu(); geheZu(RAEUME[r.id]); }, "btn--plain bc-chipknopf"));
        sek.appendChild(kopf);
        var gitter = BC.el("div", "bc-brett__gitter");
        K.SPIELE.filter(function (s) { return s.raum === r.id; }).forEach(function (s, i) {
          gitter.appendChild(kachel(s, fokusRaum === r.id && i === 0));
        });
        sek.appendChild(gitter); box.appendChild(sek);
      });
      var r = BC.el("div", "bc-knoepfe"); r.appendChild(BC.knopf("Zurück", function () { BC.ui.zu(); }, "btn--plain")); box.appendChild(r);
      if (!box.querySelector(".is-start")) { var erst = box.querySelector(".bc-kachel:not([disabled])"); if (erst) erst.classList.add("is-start"); }
    }, nachPanel);
  }
  /* On touch screens the house is played by tapping (no glass buttons over the rooms);
     the glass buttons only come with a game (js/knobel/kern.js). */
  function nachPanel() { if (T) T.aus(); canvas.focus({ preventScroll: true }); }

  /* when a game window closes */
  BC.beiZu(function (was) {
    if (was === "brett") { var id = letztesSpiel(); brett(id ? K.spiel(id).raum : null); return; }
    if (was === "raum") {
      var sid = letztesSpiel(), s = sid ? K.spiel(sid) : null;
      if (s) { var o = RAEUME[s.raum]; geheZu(o, o.punkte.filter(function (p) { return p.spiel === s || (p.bereich && p.bereich.id === s.bereich); })[0]); blase = null; }
    }
    nachPanel();
  });
  function letztesSpiel() { var l = BC.save().zuletzt || []; var s = BC.save().entdeckt || {}; var ids = Object.keys(s).sort(function (a, b) { return s[b] - s[a]; }); return l[0] && s[l[0]] >= (s[ids[0]] || 0) ? l[0] : ids[0]; }

  /* ---------- message line ---------- */
  var hinweisText = null, hinweisWeg = 0;
  function setzeHinweis(t) {
    if (t === hinweisText) return;
    hinweisText = t; hinweis.textContent = t;
    hinweis.classList.remove("is-weg"); clearTimeout(hinweisWeg);
    if (TOUCH && t) hinweisWeg = setTimeout(function () { hinweis.classList.add("is-weg"); }, 5000);   // never covers the room for long
  }
  function zeigeHinweis(nichts) {
    var p = punktBei(held.x, held.y);
    if (p && !nichts) { setzeHinweis(""); return; }
    if (nichts) hinweisText = null;
    setzeHinweis(ort === HALLE
      ? (TOUCH ? "Tippe auf eine Tür, und du läufst hin." : "Lauf mit den Pfeiltasten zu einer Tür. Leertaste: hinein.")
      : (TOUCH ? "Tippe auf ein Spiel." : "Lauf zu einem Spiel und drück die Leertaste."));
  }

  /* ---------- drawing ---------- */
  var CHOC = "#3A1D12";
  function rund(x, y, w, h, r) {
    ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
  }
  function schild(x, y, w, h, farbe, fokus) {
    if (fokus) { ctx.fillStyle = "#FFE14A"; rund(x - 7, y - 7, w + 14, h + 14, 20); ctx.fill(); }
    ctx.fillStyle = "rgba(58,29,18,0.85)"; rund(x + 4, y + 5, w, h, 16); ctx.fill();
    ctx.fillStyle = "#FFF6E1"; rund(x, y, w, h, 16); ctx.fill();
    if (farbe) { ctx.save(); rund(x, y, w, h, 16); ctx.clip(); ctx.fillStyle = farbe; ctx.fillRect(x, y, w, 14); ctx.restore(); }
    ctx.lineWidth = 4; ctx.strokeStyle = CHOC; rund(x, y, w, h, 16); ctx.stroke();
  }
  function schrift(t, x, y, size, max, farbe, display) {
    ctx.font = (display ? "400 " : "700 ") + size + "px " + (display ? "\"Bagel Fat One\", sans-serif" : "Andika, Verdana, sans-serif");
    ctx.fillStyle = farbe || CHOC; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    var worte = String(t).split(" "), zeilen = [], z = "";
    worte.forEach(function (wd) { var s = z ? z + " " + wd : wd; if (max && ctx.measureText(s).width > max && z) { zeilen.push(z); z = wd; } else z = s; });
    zeilen.push(z);
    zeilen.forEach(function (s, i) { ctx.fillText(s, x, y + (i - (zeilen.length - 1) / 2) * size * 1.15); });
  }
  function schriftOben(t, x, y, size, max, farbe) {   // lines going down from y
    ctx.font = "700 " + size + "px Andika, Verdana, sans-serif";
    ctx.fillStyle = farbe || CHOC; ctx.textAlign = "center"; ctx.textBaseline = "top";
    var worte = String(t).split(" "), zeilen = [], z = "";
    worte.forEach(function (wd) { var s = z ? z + " " + wd : wd; if (ctx.measureText(s).width > max && z) { zeilen.push(z); z = wd; } else z = s; });
    zeilen.push(z);
    zeilen.forEach(function (s, i) { ctx.fillText(s, x, y + i * size * 1.12); });
  }
  function bildIn(src, x, y, w, h) {
    var i = b(src); if (!bereit(i)) return;
    var r = i.naturalWidth / i.naturalHeight, dw = w, dh = h; if (w / h > r) dw = h * r; else dh = w / r;
    ctx.drawImage(i, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh);
  }
  function hintergrund(src, cw, ch) {                // in screen pixels: cover the stage, floor at the bottom
    var i = b(src); if (!bereit(i)) return;
    var r = i.naturalWidth / i.naturalHeight, dw = cw, dh = cw / r; if (dh < ch) { dh = ch; dw = ch * r; }
    ctx.drawImage(i, (cw - dw) / 2, ch - dh, dw, dh);
    ctx.fillStyle = "rgba(255,246,225,0.12)"; ctx.fillRect(0, 0, cw, ch);
  }
  function zeichneTuer(p, nah) {
    var r = p.raum, w = SIEBEN ? 150 : 166, h = 228, x = p.x - w / 2, y = p.y - 264, gr = SIEBEN ? 16 : 17;
    schild(x, y, w, h, r.farbe, nah);
    bildIn("images/" + r.host + ".webp", x + 14, y + 20, w - 28, 100);   // room for three title lines on the card
    schrift("Raum " + r.nr, p.x, y + 134, gr, w - 16, "#6A4435");
    schriftOben(r.titel, p.x, y + 150, gr, w - 12, CHOC);
    ctx.fillStyle = "rgba(58,29,18,0.35)"; ctx.beginPath(); ctx.ellipse(p.x, p.y + 14, 62, 13, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = r.farbe; ctx.beginPath(); ctx.ellipse(p.x, p.y + 10, 56, 11, 0, 0, Math.PI * 2); ctx.fill();
  }
  function zeichneStation(p, nah) {
    var s = p.spiel, da = !!BC.spiele[s.id], k = p.y < 650 ? 0.84 : 1, w = 132 * k, h = 128 * k, x = p.x - w / 2, y = p.y - h - 44 * k;
    ctx.fillStyle = "#7A4A2A"; ctx.fillRect(p.x - 34 * k, y + h - 4, 8 * k, 48 * k); ctx.fillRect(p.x + 26 * k, y + h - 4, 8 * k, 48 * k);
    ctx.fillStyle = "rgba(40,20,10,0.28)"; ctx.beginPath(); ctx.ellipse(p.x, p.y + 4, 50 * k, 9 * k, 0, 0, Math.PI * 2); ctx.fill();
    schild(x, y, w, h, ort.raum.farbe, nah);
    ctx.save(); if (!da) ctx.globalAlpha = 0.45;
    bildIn(s.icon, x + 12 * k, y + 18 * k, w - 24 * k, h - 30 * k);
    ctx.restore();
    ctx.fillStyle = CHOC; ctx.beginPath(); ctx.arc(x + 4, y + 4, 17 * k, 0, Math.PI * 2); ctx.fill();
    schrift(String(s.nr), x + 4, y + 5, 17 * k, 0, "#FFF6E1", true);
    var lw = Math.max(w + 30, 150) * k + 10;
    ctx.fillStyle = "rgba(255,246,225,0.94)"; rund(p.x - lw / 2, p.y - 44 * k + 2, lw, 36 * k, 12); ctx.fill();
    ctx.lineWidth = 2.5; ctx.strokeStyle = CHOC; ctx.stroke();
    var gr = 15 * k, label = s.titel + (da ? "" : " · bald");
    ctx.font = "700 " + gr + "px Andika, Verdana, sans-serif";
    while (gr > 10 && ctx.measureText(label).width > lw - 10) { gr -= 0.5; ctx.font = "700 " + gr + "px Andika, Verdana, sans-serif"; }
    schrift(label, p.x, p.y - 26 * k + 2, gr, 0, CHOC);
  }
  function zeichneBrett(p, nah) {
    var w = 190, h = 150, x = p.x - w / 2, y = p.y - h - 40;
    ctx.fillStyle = "#7A4A2A"; ctx.fillRect(p.x - 60, y + h - 6, 10, 52); ctx.fillRect(p.x + 50, y + h - 6, 10, 52);
    schild(x, y, w, h, "#F2B632", nah);
    schrift("Alle Spiele", p.x, y + 34, 24, w - 10, CHOC, true);
    for (var i = 0; i < K.SPIELE.length; i++) {
      var cx = x + 20 + (i % 10) * 16.6, cy = y + 66 + Math.floor(i / 10) * 18;
      var s = K.SPIELE[i], farbe = K.raum(s.raum).farbe;
      ctx.fillStyle = BC.spiele[s.id] ? farbe : "rgba(58,29,18,0.18)"; ctx.beginPath(); ctx.arc(cx, cy, 6.5, 0, Math.PI * 2); ctx.fill();
    }
  }
  function zeichneWelt(p, nah) {
    var w = 170, h = 112, x = p.x - w / 2, y = p.y - h - 36;
    ctx.fillStyle = "#7A4A2A"; ctx.fillRect(p.x - 5, y + h - 4, 10, 44);
    schild(x, y, w, h, "#4E89C9", nah);
    schrift("Zur DARLINGS World", p.x, y + 60, 20, w - 16, CHOC, true);
  }
  function zeichneHallenTuer(p, nah) {
    if (p.text) { wegweiser(p, nah, "← " + p.text, ort.raum.farbe); return; }
    var w = 150, h = 96, x = p.x - 40, y = p.y - h - 40;
    ctx.fillStyle = "#7A4A2A"; ctx.fillRect(p.x + 30, y + h - 4, 10, 44);
    schild(x, y, w, h, "#F2B632", nah);
    schrift("← Zur Eingangshalle", x + w / 2, y + 54, 17, w - 14, CHOC, true);
  }
  /* room 7: a big signpost centred on its point («Startseite», «Mehr Spiele in der Knobelfabrik») */
  function wegweiser(p, nah, text, farbe) {
    var w = 150, h = 104, x = Math.max(8, Math.min(LW - w - 8, p.x - w / 2)), y = p.y - h - 40, mx = x + w / 2;
    ctx.fillStyle = "#7A4A2A"; ctx.fillRect(mx - 5, y + h - 4, 10, 44);
    schild(x, y, w, h, farbe, nah);
    schrift(text, mx, y + 58, 19, w - 18, CHOC, true);
  }
  /* room 7: one big station per area (Lernwörter, Mathe, Lesen, English) */
  function zeichneBereich(p, nah) {
    var be = p.bereich, alle = bereichsSpiele(ort.id, be.id), da = alle.filter(function (s) { return !!BC.spiele[s.id]; }).length;
    var w = 172, h = 168, x = p.x - w / 2, y = p.y - h - 50;
    ctx.fillStyle = "#7A4A2A"; ctx.fillRect(p.x - 46, y + h - 4, 10, 54); ctx.fillRect(p.x + 36, y + h - 4, 10, 54);
    ctx.fillStyle = "rgba(40,20,10,0.28)"; ctx.beginPath(); ctx.ellipse(p.x, p.y + 4, 64, 11, 0, 0, Math.PI * 2); ctx.fill();
    schild(x, y, w, h, be.farbe, nah);
    ctx.save(); if (!da) ctx.globalAlpha = 0.45;
    bildIn(be.icon, x + 14, y + 22, w - 28, h - 34);
    ctx.restore();
    var lw = w + 28;
    ctx.fillStyle = "rgba(255,246,225,0.96)"; rund(p.x - lw / 2, p.y - 50 + 2, lw, 42, 12); ctx.fill();
    ctx.lineWidth = 2.5; ctx.strokeStyle = CHOC; ctx.stroke();
    schrift(be.titel + (da ? "" : " · bald"), p.x, p.y - 29 + 2, 22, lw - 12, CHOC, true);
  }
  /* room 7: the sign with the room's name (instead of a host) */
  function zeichneRaumSchild() {
    var mx = hochLage ? 310 : 600, w = 520, h = 72, x = mx - w / 2, y = hochLage ? 420 : 120;
    ctx.strokeStyle = CHOC; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(x + 70, y - 70); ctx.lineTo(x + 70, y + 4); ctx.moveTo(x + w - 70, y - 70); ctx.lineTo(x + w - 70, y + 4); ctx.stroke();
    schild(x, y, w, h, ort.raum.farbe, false);
    schrift(ort.raum.titel, mx, y + 43, 32, w - 30, CHOC, true);
  }
  function zeichneWillkommen() {                  // the sign hanging over the six doors
    var mx = hochLage ? 310 : 600, w = hochLage ? 560 : 580, h = 72, x = mx - w / 2, y = hochLage ? 112 : 196;
    ctx.strokeStyle = CHOC; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(x + 70, y - 70); ctx.lineTo(x + 70, y + 4); ctx.moveTo(x + w - 70, y - 70); ctx.lineTo(x + w - 70, y + 4); ctx.stroke();
    schild(x, y, w, h, "#F2B632", false);
    schrift("Willkommen in der Knobelfabrik", mx, y + 43, 30, w - 30, CHOC, true);
  }
  function zeichneHost(p) {
    if (ort.raum.host === avatar) return;
    var i = b(K.pose ? K.pose(ort.raum.host, "wartet") : "images/" + ort.raum.host + ".webp");
    if (!bereit(i)) i = b("images/" + ort.raum.host + ".webp");
    if (!bereit(i)) return;
    var h = 270, w = h * i.naturalWidth / i.naturalHeight, wipp = Math.sin(performance.now() / 700) * 2;
    ctx.fillStyle = "rgba(40,20,10,0.3)"; ctx.beginPath(); ctx.ellipse(p.x, p.y, w * 0.3, 11, 0, 0, Math.PI * 2); ctx.fill();
    ctx.drawImage(i, p.x - w / 2, p.y - h + wipp, w, h - wipp);
  }
  function zeichneHeld(now) {
    var g = GANG[avatar] || GANG["the-sweetheart"], src = null, spiegeln = false, streifen = false;
    var bd = boden(), tiefe = (held.y - bd.oben) / (bd.unten - bd.oben), h = hochLage ? 128 + tiefe * 30 : 150 + tiefe * 50;
    var bob = held.geht ? Math.abs(Math.sin(held.schritt)) * 6 : 0, kipp = held.geht ? Math.sin(held.schritt) * 0.05 : 0;
    if (held.geht || held.blick === "seite") { src = g.seite; spiegeln = held.dir < 0; if (held.blick === "vorn" && g.vorn) { src = g.vorn; spiegeln = false; } if (held.blick === "hinten" && g.hinten) { src = g.hinten; spiegeln = false; } }
    else if (g.steht) src = g.steht;
    else if (g.vorn) src = held.blick === "hinten" && g.hinten ? g.hinten : g.vorn;
    else if (g.streifen) { src = g.streifen; streifen = true; }
    else src = g.seite;
    var i = b(src); if (!bereit(i)) return;
    var sw = streifen ? i.naturalWidth / 4 : i.naturalWidth, w = h * sw / i.naturalHeight;
    ctx.fillStyle = "rgba(40,20,10,0.3)"; ctx.beginPath(); ctx.ellipse(held.x, held.y, w * 0.3, 9, 0, 0, Math.PI * 2); ctx.fill();
    ctx.save(); ctx.translate(held.x, held.y - bob); ctx.rotate(kipp); if (spiegeln) ctx.scale(-1, 1);
    ctx.drawImage(i, 0, 0, sw, i.naturalHeight, -w / 2, -h, w, h); ctx.restore();
  }
  function blaseMalen(text, x, y) {
    ctx.font = "700 22px Andika, Verdana, sans-serif";
    var worte = text.split(" "), zeilen = [], z = "";
    worte.forEach(function (wd) { var s = z ? z + " " + wd : wd; if (ctx.measureText(s).width > 420 && z) { zeilen.push(z); z = wd; } else z = s; });
    zeilen.push(z);
    var bw = Math.max.apply(null, zeilen.map(function (s) { return ctx.measureText(s).width; })) + 34, bh = zeilen.length * 27 + 22;
    var links = Math.max(0, -ox / skala) + 10, rechts = Math.min(LW, (canvas.width - ox) / skala) - 10;   // the part of the room that is visible
    var bx = Math.max(links, Math.min(rechts - bw, x - bw / 2)), by = Math.max(10, TOUCH ? freiOben : 10, y - bh);
    ctx.fillStyle = "rgba(58,29,18,0.85)"; rund(bx + 4, by + 5, bw, bh, 18); ctx.fill();
    ctx.fillStyle = "#FFFFFF"; rund(bx, by, bw, bh, 18); ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = CHOC; ctx.stroke();
    ctx.fillStyle = CHOC; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    zeilen.forEach(function (s, i) { ctx.fillText(s, bx + bw / 2, by + 11 + 13.5 + i * 27); });
  }
  function labelMalen(text) {                     // «Leertaste: …» above the walker, in screen pixels
    var sx = held.x * skala + ox, sy = (held.y - 215) * skala + oy;
    var dpr = canvas.width / Math.max(1, canvas.getBoundingClientRect().width), gr = Math.round(15 * dpr);
    ctx.font = "700 " + gr + "px Andika, Verdana, sans-serif";
    var w = ctx.measureText(text).width + gr * 1.4, h = gr * 2;
    sx = Math.max(w / 2 + 6, Math.min(canvas.width - w / 2 - 6, sx)); sy = Math.max(h + 6, sy);
    ctx.fillStyle = CHOC; rund(sx - w / 2 - 3, sy - h - 3, w + 6, h + 6, h / 2 + 3); ctx.fill();
    ctx.fillStyle = "#FFF6E1"; rund(sx - w / 2, sy - h, w, h, h / 2); ctx.fill();
    ctx.fillStyle = CHOC; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(text, sx, sy - h / 2 + 1);
  }

  function zeichne(now) {
    var cw = canvas.width, ch = canvas.height;
    skala = Math.min(cw / LW, ch / LH); ox = (cw - LW * skala) / 2; oy = (ch - LH * skala) / 2;
    if (TOUCH) {
      /* phones and tablets: the house fills the screen below the buttons at the top; upright
         phones use the tall arrangement (see setzeLage) so all doors and stations fit */
      setzeLage(cw < ch);
      var dpr = canvas.width / Math.max(1, canvas.getBoundingClientRect().width);
      var oben = (ortEl.getBoundingClientRect().bottom - stage.getBoundingClientRect().top + 50) * dpr, unten = 12 * dpr;   // room for the hint line too
      var f = hochLage ? (ort === HALLE ? [0, 620, 100, SIEBEN ? 1300 : 1150] : [0, 620, 330, (ort.hochUnten || 1270) + 5]) :(ort === HALLE ? [0, 1200, 186, 745] : [0, 1200, 290, 745]);
      var fw = f[1] - f[0], fh = f[3] - f[2], platz = Math.max(100, ch - oben - unten);
      skala = Math.min(cw / fw, platz / fh);
      ox = (cw - fw * skala) / 2 - f[0] * skala; oy = oben + (platz - fh * skala) / 2 - f[2] * skala;
      freiOben = (oben - oy) / skala;                // speech bubbles stay below the buttons and the hint
    } else if (cw / ch < 1.2) {                      // upright screens: the room fills the height and follows the walker
      skala = Math.max(cw / LW, Math.min(ch / LH, cw / 620)); oy = Math.max(0, (ch - LH * skala) * 0.6);
      ox = Math.max(cw - LW * skala, Math.min(0, cw / 2 - held.x * skala));
    }
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = "#2A1420"; ctx.fillRect(0, 0, cw, ch);
    hintergrund(ort.bild, cw, ch);                   // the painted room fills the whole stage
    ctx.setTransform(skala, 0, 0, skala, ox, oy);
    var nah = punktBei(held.x, held.y);
    var dinge = ort.punkte.map(function (p) { return { y: p.y, p: p }; });
    dinge.push({ y: held.y, held: true });
    dinge.sort(function (a, c) { return a.y - c.y; });
    if (ort === HALLE) { zeichneWillkommen(); ort.punkte.forEach(function (p) { if (p.art === "tuer") zeichneTuer(p, p === nah); }); }
    else if (ort.ohneHost) zeichneRaumSchild();
    dinge.forEach(function (d) {
      if (d.held) { zeichneHeld(now); return; }
      var p = d.p;
      if (p.art === "station") zeichneStation(p, p === nah);
      else if (p.art === "brett") zeichneBrett(p, p === nah);
      else if (p.art === "welt") zeichneWelt(p, p === nah);
      else if (p.art === "halle") zeichneHallenTuer(p, p === nah);
      else if (p.art === "bereich") zeichneBereich(p, p === nah);
      else if (p.art === "start") wegweiser(p, p === nah, "Startseite", ort.raum.farbe);
      else if (p.art === "host") zeichneHost(p);
    });
    if (blase && now < blase.bis) blaseMalen(blase.text, blase.x, blase.y); else blase = null;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    /* upright phones: no name tag over the walker, it would cover the next door (the doors carry their names) */
    if (nah && !held.geht && !BC.ui.offen() && !BC.offen() && !(TOUCH && hochLage)) labelMalen((TOUCH ? "Antippen: " : "Leertaste: ") + ((nah.art === "station" && !BC.spiele[nah.spiel.id]) || (nah.art === "bereich" && bereichBald(nah)) ? nah.name + " (bald)" : nah.name));
  }
  function bereichBald(p) {
    return !bereichsSpiele(ort.id, p.bereich.id).some(function (s) { return !!BC.spiele[s.id]; });
  }

  /* ---------- the loop ---------- */
  var vorher = 0;
  function schritt(now) {
    window.requestAnimationFrame(schritt);
    var dt = Math.min(0.05, (now - (vorher || now)) / 1000); vorher = now;
    if (BC.offen()) return;                          // a game is open: the house waits
    var dx = 0, dy = 0;
    if (!BC.ui.offen()) {
      if (tasten.ArrowLeft) dx -= 1; if (tasten.ArrowRight) dx += 1;
      if (tasten.ArrowUp) dy -= 1; if (tasten.ArrowDown) dy += 1;
      if (!dx && !dy && ziel) {
        var ex = ziel.x - held.x, ey = ziel.y - held.y, d = Math.sqrt(ex * ex + ey * ey);
        if (d < 8) { var zp = zielPunkt; ziel = null; zielPunkt = null; if (zp) handle(zp); }
        else { dx = ex; dy = ey; }
      }
    }
    held.geht = false;
    if (dx || dy) {
      var len = Math.sqrt(dx * dx + dy * dy), v = 330 * dt, bd = boden();
      var nx = Math.max(bd.links, Math.min(bd.rechts, held.x + dx / len * v)), ny = Math.max(bd.oben, Math.min(bd.unten, held.y + dy / len * v));
      held.geht = nx !== held.x || ny !== held.y; held.x = nx; held.y = ny;
      if (Math.abs(dx) > Math.abs(dy) * 0.8) { held.blick = "seite"; held.dir = dx > 0 ? 1 : -1; } else held.blick = dy > 0 ? "vorn" : "hinten";
      if (held.geht) held.schritt += dt * 9; else ziel = null;
    }
    zeigeHinweis();
    try { zeichne(now); } catch (e) { /* keep going if one picture fails */ }
  }

  /* ---------- buttons ---------- */
  document.getElementById("bc-hud-brett").addEventListener("click", function () { tasten = {}; brett(ort.raum ? ort.raum.id : null); });
  document.getElementById("bc-hud-einst").addEventListener("click", function () { tasten = {}; BC.einstellungen(nachPanel); });
  document.getElementById("bc-hud-halle").addEventListener("click", function () { handle({ art: "halle" }); });
  Array.prototype.forEach.call(document.querySelectorAll("[data-bc]"), function (k) {
    k.addEventListener("click", function () {
      tasten = {};
      var was = k.getAttribute("data-bc");
      if (was === "brett") brett(ort.raum ? ort.raum.id : null); else if (was === "einst") BC.einstellungen(nachPanel);
    });
  });

  /* ---------- go ---------- */
  groesse();
  var startRaum = BC.q("raum");
  geheZu(RAEUME[startRaum] || HALLE);
  if (T) T.aus();
  canvas.focus({ preventScroll: true });
  window.requestAnimationFrame(schritt);
  var zeige = BC.q("zeige"), sp = BC.q("spiel");
  if (sp) setTimeout(function () { BC.starte(sp, { variante: BC.q("variante"), phase: BC.q("phase"), auto: !!BC.q("auto"), stufe: BC.q("stufe") }); }, 60);
  else if (zeige === "brett") brett();
  else if (zeige === "einst") BC.einstellungen(nachPanel);
  if (/[?&]probe=1/.test(location.search)) window.__club = { held: held, geheZu: function (id) { geheZu(RAEUME[id] || HALLE); }, punkte: function () { return ort.punkte; },
    /* screen position (CSS pixels, relative to the canvas) of a point, for tap tests */
    schirm: function (x, y) { var r = canvas.getBoundingClientRect(), d = canvas.width / Math.max(1, r.width); return { x: r.left + (x * skala + ox) / d, y: r.top + (y * skala + oy) / d }; } };
})();
