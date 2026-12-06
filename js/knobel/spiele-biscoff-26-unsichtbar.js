/* =====================================================================
   Knobelfabrik · Raum 4 (Biscoff Break) · Spiel 26: «Die unsichtbare Maschine»
   Biscoffs neue Maschine verändert Dinge. Leider ist die Anzeige kaputt:
   Man sieht nur, was hineinfährt, und dann die Stationen, eine nach der
   anderen (Farbe wechseln, ¼ drehen, spiegeln, links ↔ rechts tauschen,
   eins mehr, eins weniger). Das Ding selbst bleibt unsichtbar. Am Ende
   wählt das Kind aus 3–4 Bildern, was herauskommt. Ganz ohne Zahlen:
   alles passiert im Kopf.
   Nach einer falschen Wahl spielt die Maschine alles noch einmal ab,
   diesmal mit sichtbarem Ding, Station für Station, und wartet dann auf
   «Weiter». (Im Kopf verändern und mitverfolgen, kein Test.)
   Jede Aufgabe wird im Code ausgerechnet: Jede Station verändert das
   Ding wirklich, und die falschen Bilder entstehen aus typischen
   Verwechslungen (eine Station vergessen, eine doppelt, beim falschen
   Band) oder unterscheiden sich in genau einem Merkmal. Alle Bilder
   sind verschieden, genau eines ist richtig.
   Farben haben immer auch ein Muster (rot voll, blau gestreift, gelb
   gepunktet, grün kariert), damit nichts nur an der Farbe hängt.
   Schwierigkeit (eine Änderung pro Stufe): Anzahl Stationen 1 → 6,
   Arten von Stationen, Reihe aus 1–3 Dingen, 3 oder 4 Bilder, Zeit pro
   Station, ob die Stationen sichtbar bleiben, zuletzt zwei Bänder (A, B).
   ===================================================================== */
(function () {
  "use strict";
  var BC = window.Knobelfabrik;
  var CHOC = "#3A1D12";
  var FARBEN = {
    rot: { c: "#D94B3B", name: "rot", muster: "voll" }, blau: { c: "#4A86C5", name: "blau", muster: "streifen" },
    gelb: { c: "#F2B632", name: "gelb", muster: "punkte" }, gruen: { c: "#5FA04A", name: "grün", muster: "karo" }
  };
  var FARB_IDS = ["rot", "blau", "gelb", "gruen"];
  var SCHIEF = ["dreieck", "tropfen", "herz"], ALLE = ["dreieck", "tropfen", "herz", "kreis", "quadrat", "stern"];
  var RAUM = "images/spiel/cn/ort-werkstatt.webp", MASCHINE = "images/spiel/bb/maschine.webp", KURBEL = "images/spiel/bb/biscoff-kurbelt.webp";
  var BAND = ["A", "B"];

  /* ---------- the model (pure, checked in tests via window.__unsichtbar) ---------- */
  function schief(f) { return SCHIEF.indexOf(f) >= 0; }
  function kopie(b) { return b.map(function (it) { return { f: it.f, c: it.c, r: it.r }; }); }
  function schluessel(b) { return b.map(function (it) { return it.f + "-" + it.c + "-" + (schief(it.f) ? it.r : 0); }).join("|"); }
  function alleSchluessel(s) { return s.map(schluessel).join(" / "); }
  function anwenden(b, st) {
    var n = kopie(b), t;
    if (st.art === "farbe") n.forEach(function (it) { if (it.c === st.von) it.c = st.zu; });
    else if (st.art === "drehen") n.forEach(function (it) { if (schief(it.f)) it.r = (it.r + st.dir + 4) % 4; });
    else if (st.art === "spiegeln") n.forEach(function (it) { if (schief(it.f)) it.r = (4 - it.r) % 4; });
    else if (st.art === "tauschen") { if (n.length >= 2) { t = n[0]; n[0] = n[n.length - 1]; n[n.length - 1] = t; } }
    else if (st.art === "mehr") { if (n.length) n.push({ f: n[n.length - 1].f, c: n[n.length - 1].c, r: n[n.length - 1].r }); }
    else if (st.art === "weniger") { if (n.length > 1) n.pop(); }
    return n;
  }
  /* the whole machine; mod: { weg: i } forgets station i, { doppelt: i } does it twice, { anders: i } on the other belt */
  function laufen(start, seq, mod) {
    var s = start.map(kopie);
    mod = mod || {};
    seq.forEach(function (st, i) {
      if (mod.weg === i) return;
      var b = mod.anders === i ? 1 - st.band : st.band;
      if (!s[b]) return;
      s[b] = anwenden(s[b], st);
      if (mod.doppelt === i) s[b] = anwenden(s[b], st);
    });
    return s;
  }
  function gruppe(st) { return st.art === "mehr" || st.art === "weniger" ? "m" : st.art; }
  /* all stations of one kind that really change this belt */
  function moegliche(z, b, kind, arten, maxLaenge) {
    var out = [];
    if (kind === "f") {
      var da = []; b.forEach(function (it) { if (da.indexOf(it.c) < 0) da.push(it.c); });
      da.forEach(function (von) { FARB_IDS.forEach(function (zu) { if (zu !== von) out.push({ art: "farbe", von: von, zu: zu }); }); });
    } else if (kind === "d") {
      out.push({ art: "drehen", dir: 1 });
      if (arten.indexOf("l") >= 0) out.push({ art: "drehen", dir: -1 });
    } else if (kind === "s") { if (b.length === 1) out.push({ art: "spiegeln" }); }
    else if (kind === "t") out.push({ art: "tauschen" });
    else if (kind === "m") { if (b.length < maxLaenge) out.push({ art: "mehr" }); out.push({ art: "weniger" }); }
    var k = schluessel(b);
    return z.mischen(out.filter(function (st) { return schluessel(anwenden(b, st)) !== k; }));
  }
  function neuesDing(z, n) {
    var formen = [z.wahl(SCHIEF)].concat(z.mischen(ALLE));     // always one thing that shows turning and mirroring
    var gewaehlt = [];
    formen.forEach(function (f) { if (gewaehlt.length < n && gewaehlt.indexOf(f) < 0) gewaehlt.push(f); });
    gewaehlt = z.mischen(gewaehlt);
    return gewaehlt.map(function (f) { return { f: f, c: z.wahl(FARB_IDS), r: schief(f) ? z.zahl(0, 3) : 0 }; });
  }
  function optionen(z, start, seq, ziel, n, maxLaenge) {
    var gesehen = {}, fehler = [], einzeln = [];
    gesehen[alleSchluessel(ziel)] = 1;
    function dazu(liste, s) {
      if (s.some(function (b) { return !b.length || b.length > maxLaenge; })) return;
      var k = alleSchluessel(s); if (gesehen[k]) return; gesehen[k] = 1; liste.push(s);
    }
    seq.forEach(function (st, i) {
      dazu(fehler, laufen(start, seq, { weg: i }));
      dazu(fehler, laufen(start, seq, { doppelt: i }));
      if (start.length === 2) dazu(fehler, laufen(start, seq, { anders: i }));
    });
    /* one feature different from the right answer */
    ziel.forEach(function (b, bi) {
      b.forEach(function (it, j) {
        FARB_IDS.forEach(function (c) { if (c !== it.c) { var s = ziel.map(kopie); s[bi][j].c = c; dazu(einzeln, s); } });
        if (schief(it.f)) [1, 2, 3].forEach(function (d) { var s = ziel.map(kopie); s[bi][j].r = (it.r + d) % 4; dazu(einzeln, s); });
      });
      if (b.length >= 2) { var s2 = ziel.map(kopie); s2[bi] = anwenden(b, { art: "tauschen" }); dazu(einzeln, s2); }
    });
    fehler = z.mischen(fehler); einzeln = z.mischen(einzeln);
    /* mostly typical mix-ups, at least one «one feature different» when there are enough */
    var nF = Math.min(fehler.length, n - 2 >= 1 ? n - 2 : n - 1);
    var wahl = fehler.slice(0, nF).concat(einzeln).concat(fehler.slice(nF)).slice(0, n - 1);
    if (wahl.length < n - 1) return null;
    var liste = z.mischen(wahl.concat([ziel]));
    return { liste: liste, richtig: liste.indexOf(liste.filter(function (s) { return alleSchluessel(s) === alleSchluessel(ziel); })[0]) };
  }
  function aufgabe(z, p) {
    var nb = p.baender, maxLaenge = nb === 2 ? 3 : 4;
    for (var versuch = 0; versuch < 800; versuch++) {
      var start = [];
      for (var b = 0; b < nb; b++) start.push(neuesDing(z, nb === 2 ? z.zahl(1, Math.min(2, p.laenge)) : p.laenge));
      if (nb === 2 && schluessel(start[0]) === schluessel(start[1])) continue;
      var baender = [];
      for (var k = 0; k < p.stationen; k++) baender.push(nb === 2 ? k % 2 : 0);
      baender = z.mischen(baender);
      var seq = [], cur = start.map(kopie), letzte = [null, null], ok = true;
      for (k = 0; k < p.stationen && ok; k++) {
        var bb = baender[k], kinds = z.mischen(p.arten.replace("l", "").split("")), st = null;
        for (var ki = 0; ki < kinds.length && !st; ki++) {
          var c = moegliche(z, cur[bb], kinds[ki], p.arten, maxLaenge).filter(function (s) { return gruppe(s) !== letzte[bb]; });
          if (c.length) st = c[0];
        }
        if (!st) { ok = false; break; }
        st.band = bb; seq.push(st); cur[bb] = anwenden(cur[bb], st); letzte[bb] = gruppe(st);
      }
      if (!ok) continue;
      /* at least two kinds of stations when there are two or more; every belt comes out changed */
      var arten = {}; seq.forEach(function (s) { arten[gruppe(s)] = 1; });
      if (seq.length >= 2 && Object.keys(arten).length < 2) continue;
      if (cur.some(function (bx, i) { return schluessel(bx) === schluessel(start[i]); })) continue;
      var o = optionen(z, start, seq, cur, p.optionen, maxLaenge);
      if (!o) continue;
      return { start: start, seq: seq, ziel: cur, optionen: o.liste, richtig: o.richtig };
    }
    return null;
  }
  window.__unsichtbar = { aufgabe: aufgabe, laufen: laufen, anwenden: anwenden, schluessel: schluessel, alleSchluessel: alleSchluessel };

  /* ---------- texts ---------- */
  function titel(st) {
    return st.art === "farbe" ? "Farbe wechseln" : st.art === "drehen" ? "¼ drehen" : st.art === "spiegeln" ? "Spiegeln"
      : st.art === "tauschen" ? "Tauschen" : st.art === "mehr" ? "Eins mehr" : "Eins weniger";
  }
  function unter(st) {
    return st.art === "farbe" ? FARBEN[st.von].name + " → " + FARBEN[st.zu].name : st.art === "drehen" ? (st.dir > 0 ? "nach rechts ↻" : "nach links ↺")
      : st.art === "spiegeln" ? "seitenverkehrt" : st.art === "tauschen" ? "ganz links ↔ ganz rechts"
      : st.art === "mehr" ? "noch eins wie das rechte" : "das rechte fällt weg";
  }
  function erklaerung(st) {
    return st.art === "farbe" ? "Alles " + (FARBEN[st.von].name === "grün" ? "Grüne" : FARBEN[st.von].name.charAt(0).toUpperCase() + FARBEN[st.von].name.slice(1) + "e") + " wird " + FARBEN[st.zu].name + "."
      : st.art === "drehen" ? "Jedes Ding dreht sich eine Viertelrunde " + (st.dir > 0 ? "nach rechts." : "nach links.")
      : st.art === "spiegeln" ? "Wie im Spiegel: Was nach links zeigt, zeigt nach rechts."
      : st.art === "tauschen" ? "Das linke und das rechte Ding tauschen den Platz."
      : st.art === "mehr" ? "Das rechte Ding wird kopiert." : "Das rechte Ding fällt heraus.";
  }

  BC.spiel({
    id: "unsichtbar",
    bilder: [RAUM, MASCHINE, KURBEL],
    fokus: "Veränderungen im Kopf mitverfolgen",
    intro: ["«Meine neue Maschine! Sie dreht, färbt, spiegelt … Nur die Anzeige ist kaputt. Ups. Man sieht nichts mehr drin.»",
            "«Schau, was hineinfährt und was jede Station macht. Dann sag mir, was herauskommt. Ich hab's nämlich selbst vergessen.»"],
    anleitung: ["Merk dir das Ding. Dann verändere es im Kopf, Station für Station.", "Wähl am Ende, was herauskommt: Pfeile und Leertaste, oder tippen."],
    stufen: BC.leiter({ stationen: 1, laenge: 1, arten: "fd", optionen: 3, zeit: 2600, spur: 1, baender: 1 }, [
      { stationen: 2 }, { arten: "fds" }, { optionen: 4 }, { laenge: 2 }, { arten: "fdst" }, { stationen: 3 },
      { arten: "fdstm" }, { laenge: 3 }, { zeit: 2100 }, { spur: 0 }, { stationen: 4 }, { arten: "fdstml" },
      { baender: 2 }, { stationen: 5 }, { zeit: 1700 }, { stationen: 6 }
    ]),
    runde: { versuche: 6, aufgaben: 6 },
    ueben: { versuche: 1 },
    tasten: { pfeile: "lr", leer: "Wählen" },

    versuch: function (api, p, fertig) {
      var a = aufgabe(api, p);
      var nb = a.start.length, n = a.seq.length, opt = a.optionen;
      var langsam = (api.hilfe ? 1.5 : 1) * (api.ohneZeit ? 1.4 : 1);
      var zeit = p.zeit * langsam;
      var phase = "laden", k = -1, ab = 0, gewaehlt = -1, gezeigt = 0, zeilenAb = 0;
      var r = api.raster(opt.length, opt.length);
      function laengste(liste) { var m = 1; liste.forEach(function (s) { s.forEach(function (b) { m = Math.max(m, b.length); }); }); return m; }
      var ctx = api.ctx;
      var zustaende = [a.start.map(kopie)];
      a.seq.forEach(function (st, i) { var s = zustaende[i].map(kopie); s[st.band] = anwenden(s[st.band], st); zustaende.push(s); });

      /* ----- drawing helpers ----- */
      function pfad(f, R) {
        var i, w;
        ctx.beginPath();
        if (f === "kreis") ctx.arc(0, 0, R, 0, Math.PI * 2);
        else if (f === "quadrat") ctx.rect(-R * 0.82, -R * 0.82, R * 1.64, R * 1.64);
        else if (f === "dreieck") { ctx.moveTo(0, -R); ctx.lineTo(R * 0.95, R * 0.75); ctx.lineTo(-R * 0.95, R * 0.75); ctx.closePath(); }
        else if (f === "stern") { for (i = 0; i < 10; i++) { w = -Math.PI / 2 + i / 10 * Math.PI * 2; var rr = i % 2 ? R * 0.47 : R; ctx.lineTo(Math.cos(w) * rr, Math.sin(w) * rr); } ctx.closePath(); }
        else if (f === "herz") { ctx.moveTo(0, R * 0.85); ctx.bezierCurveTo(-R * 1.5, -R * 0.1, -R * 0.8, -R * 1.1, 0, -R * 0.35); ctx.bezierCurveTo(R * 0.8, -R * 1.1, R * 1.5, -R * 0.1, 0, R * 0.85); ctx.closePath(); }
        else { ctx.moveTo(0, -R); ctx.bezierCurveTo(R * 0.9, -R * 0.1, R * 0.9, R * 0.9, 0, R * 0.9); ctx.bezierCurveTo(-R * 0.9, R * 0.9, -R * 0.9, -R * 0.1, 0, -R); ctx.closePath(); }
      }
      function muster(m, R) {
        var x, y;
        ctx.fillStyle = "rgba(255,248,232,0.6)"; ctx.strokeStyle = "rgba(255,248,232,0.6)";
        if (m === "streifen") for (y = -R; y < R; y += R * 0.42) ctx.fillRect(-R * 1.5, y, R * 3, R * 0.15);
        else if (m === "punkte") { for (y = -R; y <= R; y += R * 0.45) for (x = -R; x <= R; x += R * 0.45) { ctx.beginPath(); ctx.arc(x + ((Math.round(y / (R * 0.45)) % 2) ? R * 0.22 : 0), y, R * 0.09, 0, Math.PI * 2); ctx.fill(); } }
        else if (m === "karo") { ctx.lineWidth = Math.max(1.5, R * 0.08); for (x = -R * 1.2; x <= R * 1.2; x += R * 0.4) { ctx.beginPath(); ctx.moveTo(x, -R * 1.2); ctx.lineTo(x, R * 1.2); ctx.moveTo(-R * 1.2, x); ctx.lineTo(R * 1.2, x); ctx.stroke(); } }
      }
      function ding(it, x, y, R, o) {
        o = o || {};
        var s = o.s === undefined ? 1 : o.s; if (s <= 0.02) return;
        ctx.save(); ctx.translate(x, y); ctx.scale((o.sx === undefined ? 1 : o.sx) * s, s);
        ctx.rotate((schief(it.f) ? it.r : 0) * Math.PI / 2 + (o.dreh || 0));
        pfad(it.f, R);
        ctx.fillStyle = FARBEN[o.farbe || it.c].c; ctx.fill();
        ctx.save(); ctx.clip(); muster(FARBEN[o.farbe || it.c].muster, R); ctx.restore();
        pfad(it.f, R); ctx.lineJoin = "round"; ctx.lineWidth = Math.max(2.5, R * 0.1); ctx.strokeStyle = CHOC; ctx.stroke();
        ctx.restore();
      }
      /* one belt's row centred at cx, cy; anim: the change of station st from the state before (t 0..1) */
      function reihe(b, cx, cy, w, h, anim, maxN) {
        var nn = b.length, R = Math.min(h * 0.36, w / (Math.max(nn, maxN || 2, 2) * 2.5)), d = R * 2.5;
        if (anim && anim.t < 1) {
          var st = anim.st, t = anim.t, vor = anim.vor, nv = vor.length, Rv = Math.min(h * 0.36, w / (Math.max(nv, maxN || 2, 2) * 2.5)), dv = Rv * 2.5;
          vor.forEach(function (it, j) {
            var x = cx - (nv - 1) * dv / 2 + j * dv, o = {};
            if (st.art === "farbe" && it.c === st.von && t > 0.5) o.farbe = st.zu;
            if (st.art === "drehen" && schief(it.f)) o.dreh = st.dir * t * Math.PI / 2;
            if (st.art === "spiegeln" && schief(it.f)) o.sx = Math.cos(Math.PI * t);
            if (st.art === "tauschen" && nv >= 2 && (j === 0 || j === nv - 1)) {
              var ziel = j === 0 ? cx + (nv - 1) * dv / 2 : cx - (nv - 1) * dv / 2;
              ding(it, x + (ziel - x) * t, cy - Math.sin(Math.PI * t) * h * 0.3 * (j === 0 ? 1 : -1), Rv, o); return;
            }
            if (st.art === "weniger" && j === nv - 1) o.s = 1 - t;
            ding(it, x, cy, Rv, o);
          });
          if (st.art === "mehr") ding(b[nn - 1], cx - (nv - 1) * dv / 2 + nv * dv, cy, Rv, { s: t });
          return;
        }
        b.forEach(function (it, j) { ding(it, cx - (nn - 1) * d / 2 + j * d, cy, R); });
      }
      function bandMarke(bi, x, y, s) {
        api.form("kreis", x, y, s, bi ? "#FFF6E1" : "#FFE14A", { dicke: 3 });
        api.text(BAND[bi], x, y + 1, { size: Math.round(s * 1.1), font: "display", halo: false });
      }
      /* the station's symbol, centred at x, y in a box of size s */
      function symbol(st, x, y, s) {
        ctx.save(); ctx.lineCap = "round"; ctx.lineJoin = "round";
        if (st.art === "farbe") {
          ding({ f: "kreis", c: st.von, r: 0 }, x - s * 0.3, y, s * 0.17);
          ding({ f: "kreis", c: st.zu, r: 0 }, x + s * 0.3, y, s * 0.17);
          ctx.strokeStyle = CHOC; ctx.lineWidth = s * 0.06; ctx.beginPath(); ctx.moveTo(x - s * 0.08, y); ctx.lineTo(x + s * 0.08, y); ctx.moveTo(x + s * 0.02, y - s * 0.07); ctx.lineTo(x + s * 0.09, y); ctx.lineTo(x + s * 0.02, y + s * 0.07); ctx.stroke();
        } else if (st.art === "drehen") {
          var R = s * 0.3, a0 = -Math.PI * 0.5, a1 = a0 + st.dir * Math.PI * 1.5;
          ctx.strokeStyle = CHOC; ctx.lineWidth = s * 0.08; ctx.beginPath(); ctx.arc(x, y, R, a0, a1, st.dir < 0); ctx.stroke();
          var ex = x + Math.cos(a1) * R, ey = y + Math.sin(a1) * R, tang = a1 + st.dir * Math.PI / 2;
          ctx.fillStyle = CHOC; ctx.beginPath();
          ctx.moveTo(ex + Math.cos(tang) * s * 0.14, ey + Math.sin(tang) * s * 0.14);
          ctx.lineTo(ex + Math.cos(tang + 2.3) * s * 0.12, ey + Math.sin(tang + 2.3) * s * 0.12);
          ctx.lineTo(ex + Math.cos(tang - 2.3) * s * 0.12, ey + Math.sin(tang - 2.3) * s * 0.12); ctx.closePath(); ctx.fill();
          api.text("¼", x, y + 1, { size: Math.round(s * 0.26), halo: false });
        } else if (st.art === "spiegeln") {
          ctx.strokeStyle = "#6FA8C9"; ctx.lineWidth = s * 0.05; ctx.setLineDash([s * 0.07, s * 0.06]); ctx.beginPath(); ctx.moveTo(x, y - s * 0.4); ctx.lineTo(x, y + s * 0.4); ctx.stroke(); ctx.setLineDash([]);
          ding({ f: "dreieck", c: "gelb", r: 3 }, x - s * 0.24, y, s * 0.16);
          ding({ f: "dreieck", c: "gelb", r: 1 }, x + s * 0.24, y, s * 0.16);
        } else if (st.art === "tauschen") {
          api.karte(x - s * 0.42, y - s * 0.12, s * 0.24, s * 0.24, { radius: 5, schatten: false, dicke: 3, fill: "#FFFFFF" });
          api.karte(x + s * 0.18, y - s * 0.12, s * 0.24, s * 0.24, { radius: 5, schatten: false, dicke: 3, fill: "#FFFFFF" });
          ctx.strokeStyle = CHOC; ctx.lineWidth = s * 0.05;
          ctx.beginPath(); ctx.arc(x, y - s * 0.02, s * 0.3, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
          ctx.beginPath(); ctx.arc(x, y + s * 0.02, s * 0.3, Math.PI * 0.15, Math.PI * 0.85); ctx.stroke();
          ctx.fillStyle = CHOC;
          [[x + s * 0.27, y - s * 0.14, 0.6], [x - s * 0.27, y + s * 0.14, 3.75]].forEach(function (q) {
            ctx.beginPath(); ctx.moveTo(q[0] + Math.cos(q[2]) * s * 0.08, q[1] + Math.sin(q[2]) * s * 0.08);
            ctx.lineTo(q[0] + Math.cos(q[2] + 2.3) * s * 0.08, q[1] + Math.sin(q[2] + 2.3) * s * 0.08);
            ctx.lineTo(q[0] + Math.cos(q[2] - 2.3) * s * 0.08, q[1] + Math.sin(q[2] - 2.3) * s * 0.08); ctx.closePath(); ctx.fill();
          });
        } else {
          api.form("kreis", x, y, s * 0.34, st.art === "mehr" ? "#DFF2C8" : "#FFE3D6", { dicke: 3 });
          ctx.strokeStyle = CHOC; ctx.lineWidth = s * 0.09; ctx.beginPath(); ctx.moveTo(x - s * 0.17, y); ctx.lineTo(x + s * 0.17, y);
          if (st.art === "mehr") { ctx.moveTo(x, y - s * 0.17); ctx.lineTo(x, y + s * 0.17); }
          ctx.stroke();
        }
        ctx.restore();
      }
      /* a station as a small chip: symbol + title (+ belt letter) */
      function chip(st, x, y, w, h, o) {
        o = o || {};
        api.karte(x, y, w, h, { fill: o.fill || "#FFF6E1", radius: 12, schatten: false, dicke: 3 });
        var sx = x + h * 0.55;
        if (nb === 2) { bandMarke(st.band, x + 15, y + h / 2, 11); sx += 20; }
        symbol(st, sx, y + h / 2, h * 0.9);
        var tx = sx + h * 0.5;
        api.text(o.lang ? titel(st) + ": " + unter(st) : st.art === "farbe" ? unter(st) : st.art === "drehen" ? (st.dir > 0 ? "nach rechts" : "nach links") : titel(st), tx, y + h / 2 + 1, { size: o.size || 15, align: "left", max: x + w - tx - 6 });
      }

      /* ----- the flow ----- */
      function rein() {
        phase = "rein"; ab = api.jetzt();
        api.sag(api.hilfe ? "Schau genau: Dieses Ding fährt gleich in die Maschine. Merk es dir gut!" : nb === 2 ? "Zwei Bänder! Merk dir beide Dinge." : "Merk dir das Ding!");
        var dauer = (Math.max(2200, zeit) + 500 * (a.start[0].length + (nb === 2 ? a.start[1].length : 0) - 1)) * (api.hilfe ? 1.3 : 1);
        api.warte(dauer, function () { phase = "hinein"; ab = api.jetzt(); api.ton("klick"); api.warte(api.ruhig ? 300 : 800, naechsteStation); });
      }
      function naechsteStation() {
        k++;
        if (k >= n) { frage(); return; }
        phase = "station"; ab = api.jetzt(); api.ton("pop");
        api.sag("Station " + (k + 1) + ": " + erklaerung(a.seq[k]));
        api.warte(zeit, function () { phase = "pause"; api.warte(api.hilfe ? 500 : 320, naechsteStation); });
      }
      function frage() {
        phase = "frage"; ab = api.jetzt(); api.ton("klick");
        api.sag(api.hilfe ? "Was kommt heraus? Geh die Stationen im Kopf durch. Pfeile und Leertaste, oder tippen." : "Was kommt heraus?");
        if (api.auto) api.warte(700, function () {
          var falsch = opt.map(function (o, i) { return i; }).filter(function (i) { return i !== a.richtig; });
          var i = api.trifft() ? a.richtig : api.wahl(falsch); r.i = i; waehle(i);
        });
      }
      function waehle(i) {
        if (phase !== "frage") return;
        gewaehlt = i;
        if (i === a.richtig) {
          phase = "gut";
          fertig({ richtig: true, wert: n, info: { stationen: n, baender: nb, ok: true }, text: api.wahl(["Richtig!", "Genau das!", "Durchschaut!"]), pause: 1100 });
          return;
        }
        phase = "falsch"; api.ton("sanft");
        api.sag("Nicht ganz. Die Maschine zeigt dir jetzt, was drin passiert ist.");
        api.warte(1100, function () { phase = "nochmal"; gezeigt = 1; zeilenAb = api.jetzt(); api.warte(api.ruhig ? 700 : 900, zeile); });
      }
      var proZeile = (api.ruhig ? 900 : 1500) * (api.hilfe ? 1.2 : 1);
      function zeile() {
        if (gezeigt > n) {
          phase = "warten"; api.tasten({ pfeile: false, leer: "Weiter" });
          api.sag("So kommt es heraus. Schau es dir in Ruhe an. Weiter: Leertaste oder tippen.");
          if (api.auto) api.warte(1500, abschluss);
          return;
        }
        gezeigt++; zeilenAb = api.jetzt(); api.ton("tick");
        api.warte(proZeile, zeile);
      }
      function abschluss() {
        if (phase !== "warten") return;
        phase = "ende";
        fertig({ richtig: false, loesungGezeigt: true, pause: 300, stumm: true, wert: n, info: { stationen: n, baender: nb, ok: false },
          erklaerung: "Tipp: Sag dir bei jeder Station leise, wie das Ding jetzt aussieht. Zum Beispiel: «rotes Dreieck, zeigt nach oben … jetzt nach rechts.»" });
      }

      api.taste(function (key, e) {
        if (phase === "warten") { if (key === " " && !e.repeat) abschluss(); return; }
        if (phase !== "frage") return;
        if (key === " ") { if (!e.repeat) waehle(r.i); return; }
        r.bewege(key);
      });
      var OW = opt.length === 3 ? 214 : 172, OG = opt.length === 3 ? 26 : 16, OH = nb === 2 ? 240 : 190, OY = p.spur ? 196 : 160;
      var OX = 400 - (opt.length * OW + (opt.length - 1) * OG) / 2;
      function oKarte(i) { return { x: OX + i * (OW + OG), y: OY, w: OW, h: OH }; }
      api.tipp(function (x, y) {
        if (phase === "warten") { if (api.drin(x, y, 596, 534, 188, 54) || y > 120) abschluss(); return; }
        if (phase !== "frage") return;
        for (var i = 0; i < opt.length; i++) { var o = oKarte(i); if (api.drin(x, y, o.x, o.y, o.w, o.h)) { r.i = i; waehle(i); return; } }
      });

      function zustand(s, x, y, w, h, o) {
        o = o || {};
        api.karte(x, y, w, h, { fill: o.fill || "#FFFFFF", fokus: o.fokus, radius: 14, schatten: o.schatten, dicke: o.dicke });
        if (nb === 2 && o.quer) {
          for (var bq = 0; bq < 2; bq++) {
            bandMarke(bq, x + 16 + bq * w / 2, y + h / 2, 11);
            reihe(s[bq], x + bq * w / 2 + w / 4 + 10, y + h / 2, w / 2 - 40, h * 0.8, null, o.maxN);
          }
          ctx.save(); ctx.strokeStyle = "rgba(58,29,18,0.25)"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x + w / 2, y + 8); ctx.lineTo(x + w / 2, y + h - 8); ctx.stroke(); ctx.restore();
        } else if (nb === 2) {
          for (var bi = 0; bi < 2; bi++) {
            var yy = y + h * (bi ? 0.74 : 0.27);
            bandMarke(bi, x + 18, yy, 12);
            reihe(s[bi], x + w / 2 + 12, yy, w - 50, h * 0.44, o.anim && o.anim.band === bi ? o.anim : null, o.maxN);
          }
          ctx.save(); ctx.strokeStyle = "rgba(58,29,18,0.25)"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x + 10, y + h / 2); ctx.lineTo(x + w - 10, y + h / 2); ctx.stroke(); ctx.restore();
        } else reihe(s[0], x + w / 2, y + h / 2, w - 20, h * 0.86, o.anim, o.maxN);
      }
      function laufband(x, y, w, now, an) {
        ctx.fillStyle = "#6B4A35"; api.rund(x, y, w, 30, 10); ctx.fill(); ctx.strokeStyle = CHOC; ctx.lineWidth = 4; ctx.stroke();
        var off = an && !api.ruhig ? (now / 12) % 28 : 0;
        ctx.save(); ctx.beginPath(); ctx.rect(x + 4, y + 2, w - 8, 26); ctx.clip();
        ctx.strokeStyle = "rgba(255,246,225,0.3)"; ctx.lineWidth = 3;
        for (var xx = x + off; xx < x + w; xx += 28) { ctx.beginPath(); ctx.moveTo(xx, y + 4); ctx.lineTo(xx, y + 26); ctx.stroke(); }
        ctx.restore();
      }
      function anzeige(x, y, now) {
        /* the broken display: static noise and «???» */
        api.karte(x, y, 132, 58, { fill: "#4B4F57", radius: 10, dicke: 4 });
        ctx.save(); ctx.beginPath(); ctx.rect(x + 8, y + 8, 116, 42); ctx.clip();
        ctx.fillStyle = "#2B2E35"; ctx.fillRect(x + 8, y + 8, 116, 42);
        var t = api.ruhig ? 0 : Math.floor(now / 90);
        for (var i = 0; i < 40; i++) { var q = (i * 7919 + t * 104729) % 9973; ctx.fillStyle = "rgba(220,225,235," + (0.15 + (q % 5) / 10) + ")"; ctx.fillRect(x + 8 + (q % 116), y + 8 + ((q >> 3) % 42), 6, 2); }
        ctx.restore();
        api.text("???", x + 66, y + 30, { size: 22, font: "display", farbe: "#FFF6E1" });
        api.text("Anzeige kaputt", x + 66, y + 72, { size: 14 });
      }

      api.zeichne(function (c2, now) {
        api.hintergrund(RAUM, 0.5);
        var t;
        if (phase === "laden" || phase === "rein" || phase === "hinein" || phase === "station" || phase === "pause") {
          var wackeln = phase === "station" && !api.ruhig && now - ab < 500 ? Math.sin(now / 30) * 3 : 0;
          api.bildMalen(MASCHINE, 520 + wackeln, 150, 250, 260);
          anzeige(580, 70, now);
          var bandY = nb === 2 ? [280, 420] : [380];
          bandY.forEach(function (by, bi) { laufband(20, by, 540, now, phase === "hinein"); if (nb === 2) bandMarke(bi, 44, by + 15, 14); });
          api.bildMalen(KURBEL, 604, 438, 176, 154);
          if (phase === "rein" || phase === "hinein" || phase === "laden") {
            api.text("Das fährt in die Maschine:", 280, 40, { size: 24, font: "display", platte: true });
            t = phase === "hinein" ? Math.min(1, (now - ab) / 800) : 0;
            for (var bi = 0; bi < nb; bi++) {
              var w0 = nb === 2 ? 250 : 320, h0 = nb === 2 ? 104 : 200, x0 = (nb === 2 ? 150 : 110) + (api.ruhig ? 0 : t * 330), y0 = (nb === 2 ? [170, 310] : [176])[bi];
              if (phase === "laden") continue;
              ctx.save(); ctx.globalAlpha = 1 - (api.ruhig ? (t > 0 ? 1 : 0) : t * t);
              if (nb === 2) bandMarke(bi, x0 - 22, y0 + h0 / 2, 14);
              api.karte(x0, y0, w0, h0, { fill: "#FFFFFF", radius: 18 });
              reihe(a.start[bi], x0 + w0 / 2, y0 + h0 / 2, w0 - 24, h0 * 0.8);
              ctx.restore();
            }
          } else {
            var st = a.seq[k] || a.seq[n - 1];
            api.text("Station " + (k + 1) + " von " + n, 280, nb === 2 ? 36 : 40, { size: 24, font: "display", platte: true });
            if (phase === "station") {
              var kx = 40, ky = 92, kw = 470, kh = nb === 2 ? 176 : 200;
              api.karte(kx, ky, kw, kh, { fill: "#FFF6E1", radius: 22 });
              if (nb === 2) { bandMarke(st.band, kx + 34, ky + 34, 20); api.text("Band " + BAND[st.band], kx + 64, ky + 35, { size: 20, align: "left" }); }
              symbol(st, kx + 100, ky + kh / 2 + (nb === 2 ? 14 : 0), 130);
              api.text(titel(st), kx + 190, ky + kh / 2 - 28 + (nb === 2 ? 14 : 0), { size: 30, font: "display", align: "left", max: 270 });
              api.text(unter(st), kx + 190, ky + kh / 2 + 18 + (nb === 2 ? 14 : 0), { size: 22, align: "left", max: 270 });
            }
            /* dots: which station */
            for (var j = 0; j < n; j++) api.form("kreis", 275 - (n - 1) * 14 + j * 28, nb === 2 ? 76 : 316, 8, j < k ? CHOC : j === k ? "#F2B632" : "#FFF6E1", { dicke: 3 });
            if (p.spur && k > 0) {
              var cw = 170, sp = Math.min(k, 6);
              api.text("Bisher:", 40, 462, { size: 16, align: "left" });
              for (var s2 = 0; s2 < sp; s2++) chip(a.seq[s2], 40 + (s2 % 3) * (cw + 10), 476 + Math.floor(s2 / 3) * 40, cw, 34, { size: 13 });
            }
          }
          return;
        }
        if (phase === "frage" || phase === "gut" || phase === "falsch") {
          api.text("Was kommt heraus?", 400, 38, { size: 28, font: "display", platte: true });
          if (p.spur) {
            var pw = Math.min(150, (760 - (n - 1) * 8) / n), px0 = 400 - (n * pw + (n - 1) * 8) / 2;
            api.text("Die Stationen:", 400, 84, { size: 16 });
            a.seq.forEach(function (st3, i) { chip(st3, px0 + i * (pw + 8), 104, pw, 44, { size: pw < 130 ? 12 : 14 }); });
          }
          opt.forEach(function (s, i) {
            var o = oKarte(i), gut = phase !== "frage" && i === a.richtig && phase === "gut", weg = phase === "falsch" && i === gewaehlt;
            zustand(s, o.x, o.y, o.w, o.h, { maxN: laengste(opt), fokus: phase === "frage" && r.i === i, fill: gut ? "#DFF2C8" : weg ? "#FFF0C2" : "#FFFFFF" });
            if (gut) api.form("stern", o.x + o.w - 14, o.y + 14, 16, "#F2B632", { dicke: 3 });
          });
          api.bildMalen(KURBEL, 20, 450, 160, 140);
          return;
        }
        /* the replay: the thing is visible now, station by station */
        api.text("So arbeitet die Maschine", 400, 24, { size: 24, font: "display", platte: true });
        var rows = n + 1, rh = Math.min(96, 444 / rows), y1 = 54, CW = 290, SX = 350, SW = nb === 2 ? 420 : 300;
        for (var z = 0; z < Math.min(gezeigt, rows); z++) {
          var yy = y1 + z * rh, neu = phase === "nochmal" && z === gezeigt - 1 && z > 0;
          t = neu && !api.ruhig ? Math.min(1, Math.max(0, (now - zeilenAb - 250) / 700)) : 1;
          if (z === 0) {
            api.karte(24, yy + 4, CW, rh - 8, { fill: "#FFE14A", radius: 12, schatten: false, dicke: 3 });
            api.text("Hinein", 24 + CW / 2, yy + rh / 2, { size: 18, font: "display" });
          } else chip(a.seq[z - 1], 24, yy + 4, CW, rh - 8, { size: 14, lang: rh > 60 && nb === 1 });
          api.text("→", 332, yy + rh / 2, { size: 22 });
          var anim = z > 0 && t < 1 ? { st: a.seq[z - 1], t: t, vor: zustaende[z - 1][a.seq[z - 1].band], band: a.seq[z - 1].band } : null;
          var letzte = z === rows - 1 && phase !== "nochmal";
          if (nb === 2) {
            /* two belts: A and B side by side, each with the full row height */
            for (var bz = 0; bz < 2; bz++) {
              var bx = SX + bz * 218;
              api.karte(bx, yy + 3, 208, rh - 6, { schatten: false, dicke: 3, radius: 14, fill: letzte ? "#DFF2C8" : z > 0 && a.seq[z - 1].band === bz ? "#FFFBEA" : "#FFFFFF" });
              bandMarke(bz, bx + 18, yy + rh / 2, 12);
              reihe(zustaende[z][bz], bx + 116, yy + rh / 2, 170, (rh - 6) * 0.86, anim && anim.band === bz ? anim : null, laengste(zustaende));
            }
          } else zustand(zustaende[z], SX, yy + 3, SW, rh - 6, { maxN: laengste(zustaende), anim: anim, schatten: false, dicke: 3, fill: letzte ? "#DFF2C8" : "#FFFFFF" });
          if (letzte) { api.form("stern", nb === 2 ? 24 + CW - 18 : SX + SW + 22, nb === 2 ? yy + 18 : yy + rh / 2, 15, "#F2B632", { dicke: 3 }); }
        }
        if (phase === "warten" || phase === "ende") {
          api.text("Grün mit Stern: das kommt heraus.", 24, 520, { size: 17, align: "left", max: 330 });
          api.text("Du hattest gewählt:", 24, 556, { size: 15, align: "left" });
          zustand(opt[gewaehlt], 178, 530, nb === 2 ? 400 : 220, 58, { schatten: false, dicke: 3, fill: "#FFF0C2", quer: true, maxN: laengste(opt) });
          if (phase === "warten") api.knopf(596, 534, 188, 54, "Weiter ▶", { fokus: true, size: 22, fill: "#F2B632" });
        }
      });

      api.sag(api.hilfe ? "Schau gut zu!" : "Gleich geht's los …");
      api.warte(api.hilfe ? 700 : 400, rein);
    },

    auswertung: function (stats) {
      var ganz = stats.versuche.filter(function (r) { return r.richtig; });
      var meiste = ganz.reduce(function (m, r) { return Math.max(m, r.info.stationen); }, 0);
      var zwei = ganz.filter(function (r) { return r.info.baender === 2; }).length;
      var z = [ganz.length + " von " + stats.n + " Maschinen durchschaut."];
      if (zwei) z.push(zwei + " Mal sogar mit zwei Bändern!");
      return { zeilen: z, bestes: meiste ? { wert: meiste, text: "Meiste Stationen im Kopf: " + meiste, hoeher: true } : null };
    }
  });
})();
