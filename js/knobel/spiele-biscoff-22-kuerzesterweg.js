/* =====================================================================
   Knobelfabrik · Raum 4 (Biscoff Break) · Spiel 22: «Der kürzeste Weg»
   Biscoff liefert Päckchen an seine Freunde, quer durch die Werkstatt
   voller Kisten. Das Kind plant den Weg Feld für Feld mit den Pfeilen.
   Sobald alle Freunde auf dem Weg liegen, läuft Biscoff los. Jeder Weg,
   der alle erreicht, gilt. Ein kurzer Weg wird extra gelobt, und danach
   zeigt Biscoff, wie kurz es ginge. Ausprobieren ist erlaubt: Leertaste
   nimmt einen Schritt zurück. (Planen, kein Test.)
   Später: Förderbänder, auf denen man nur in Pfeilrichtung fahren kann,
   und eine begrenzte Zahl Schritte.
   Jede Werkstatt wird geprüft: Alle Freunde sind erreichbar, der
   kürzeste Weg wird ausgerechnet (alle Reihenfolgen durchprobiert).
   Schwierigkeit (eine Änderung pro Stufe): Freunde, Kisten, Grösse,
   Förderbänder, Schritt-Grenze.
   ===================================================================== */
(function () {
  "use strict";
  var BC = window.Knobelfabrik;
  var DX = [0, 1, 0, -1], DY = [-1, 0, 1, 0];
  var FREUNDE = [
    { id: "golden-standard", name: "Gold Standard" }, { id: "choc-noir", name: "Choc Noir" },
    { id: "dough-vinci", name: "Dough Vinci" }, { id: "charming-churro", name: "Charming Churro" },
    { id: "the-sweetheart", name: "Sweetheart" }
  ];
  var KISTEN = [{ src: "images/spiel/dv/kiste.webp", satz: "Da steht eine Malkiste." }, { src: "images/spiel/dv/koffer.webp", satz: "Da steht ein Koffer." },
    { src: "images/spiel/gs/dinge/d-kiste.webp", satz: "Da steht eine Kiste mit Tomaten." }];
  var RAUM = "images/spiel/cn/ort-werkstatt.webp", PAKET = "images/knobel/dinge/paket.webp", BAND = "images/knobel/dinge/foerderband.webp";
  var TASTE = { ArrowUp: 0, ArrowRight: 1, ArrowDown: 2, ArrowLeft: 3 };

  function plan(api, p) {
    var C = p.spalten, R = p.zeilen, feld = [], x, y;
    for (y = 0; y < R; y++) { feld.push([]); for (x = 0; x < C; x++) feld[y].push({ art: "frei" }); }
    var start = { x: api.zahl(0, C - 1), y: R - 1 };
    var freie = [];
    for (y = 0; y < R; y++) for (x = 0; x < C; x++) if (!(x === start.x && y === start.y)) freie.push({ x: x, y: y });
    freie = api.mischen(freie);
    var ziele = [];
    for (var i = 0; i < freie.length && ziele.length < p.punkte; i++) {
      var f = freie[i];
      if (Math.abs(f.x - start.x) + Math.abs(f.y - start.y) < 2) continue;
      if (ziele.some(function (z) { return Math.abs(z.x - f.x) + Math.abs(z.y - f.y) < 2; })) continue;
      ziele.push({ x: f.x, y: f.y });
    }
    var rest = freie.filter(function (f) { return !ziele.some(function (z) { return z.x === f.x && z.y === f.y; }); });
    var nKisten = Math.round(C * R * p.dichte);
    rest.slice(0, nKisten).forEach(function (f) { var kb = api.wahl(KISTEN); feld[f.y][f.x] = { art: "kiste", bild: kb.src, satz: kb.satz }; });
    rest.slice(nKisten, nKisten + p.einbahn).forEach(function (f) { feld[f.y][f.x] = { art: "band", d: api.zahl(0, 3) }; });
    ziele.forEach(function (z, j) { feld[z.y][z.x] = { art: "freund", nr: j }; });
    return { C: C, R: R, feld: feld, start: start, ziele: ziele };
  }
  /* may one step from (x,y) in direction d? */
  function darf(w, x, y, d) {
    var nx = x + DX[d], ny = y + DY[d];
    if (nx < 0 || ny < 0 || nx >= w.C || ny >= w.R) return false;
    var a = w.feld[y][x], b = w.feld[ny][nx];
    if (b.art === "kiste") return false;
    if (a.art === "band" && a.d !== d) return false;
    if (b.art === "band" && b.d !== d) return false;
    return true;
  }
  /* shortest ways from one cell to all cells (with the cells on the way) */
  function bfs(w, sx, sy) {
    var dist = {}, vor = {}, q = [[sx, sy]], k0 = sx + "," + sy; dist[k0] = 0;
    while (q.length) {
      var c = q.shift(), k = c[0] + "," + c[1];
      for (var d = 0; d < 4; d++) {
        if (!darf(w, c[0], c[1], d)) continue;
        var nx = c[0] + DX[d], ny = c[1] + DY[d], nk = nx + "," + ny;
        if (dist[nk] !== undefined) continue;
        dist[nk] = dist[k] + 1; vor[nk] = k; q.push([nx, ny]);
      }
    }
    return { dist: dist, vor: vor };
  }
  function weg(bf, x, y) { var out = [], k = x + "," + y; while (k !== undefined) { var t = k.split(","); out.unshift([+t[0], +t[1]]); k = bf.vor[k]; } return out; }
  function perms(l) { if (l.length <= 1) return [l]; var o = []; l.forEach(function (x, i) { perms(l.slice(0, i).concat(l.slice(i + 1))).forEach(function (r) { o.push([x].concat(r)); }); }); return o; }
  /* the shortest tour that visits every friend (any order); null if impossible */
  function kuerzeste(w) {
    var punkte = [w.start].concat(w.ziele), bf = punkte.map(function (pp) { return bfs(w, pp.x, pp.y); });
    var best = null;
    perms(w.ziele.map(function (z, i) { return i + 1; })).forEach(function (ord) {
      var lang = 0, ok = true, von = 0;
      ord.forEach(function (j) { var dd = bf[von].dist[punkte[j].x + "," + punkte[j].y]; if (dd === undefined) ok = false; else lang += dd; von = j; });
      if (ok && (!best || lang < best.lang)) best = { lang: lang, ord: ord };
    });
    if (!best) return null;
    var route = [[w.start.x, w.start.y]], von2 = 0;
    best.ord.forEach(function (j) { route = route.concat(weg(bf[von2], punkte[j].x, punkte[j].y).slice(1)); von2 = j; });
    best.route = route;
    return best;
  }

  BC.spiel({
    id: "kuerzesterweg",
    fokus: "Einen Weg im Voraus planen",
    intro: ["«Ich habe Päckchen für meine Freunde! Aber meine Werkstatt ist … sagen wir … gut gefüllt.»",
            "«Plan mir einen Weg zu allen. Jeder Weg ist gut. Ein kurzer Weg ist super, dann bleibt mehr Zeit für Kaffee.»"],
    anleitung: ["Mit den Pfeilen planst du Biscoffs Weg, Feld für Feld.", "Leertaste: einen Schritt zurück. Sind alle Freunde auf dem Weg, läuft Biscoff los."],
    stufen: BC.leiter({ spalten: 6, zeilen: 5, punkte: 2, dichte: 0.12, einbahn: 0, spielraum: 0 }, [
      { punkte: 3 }, { dichte: 0.18 }, { spalten: 7 }, { einbahn: 2 }, { spielraum: 8 }, { zeilen: 6 },
      { punkte: 4 }, { dichte: 0.24 }, { spielraum: 5 }, { spalten: 8 }, { einbahn: 4 }, { spielraum: 3 },
      { punkte: 5 }, { spielraum: 1 }
    ]),
    runde: { versuche: 5 },
    ueben: { versuche: 1 },
    tasten: { pfeile: "alle", leer: "Zurück" },

    versuch: function (api, p, fertig) {
      var w = null, best = null, n = 0;
      while (!best && n++ < 80) { w = plan(api, p); best = kuerzeste(w); }
      var grenze = p.spielraum ? best.lang + p.spielraum : 0;
      var freunde = api.mischen(FREUNDE).slice(0, w.ziele.length);
      var pfad = [[w.start.x, w.start.y]], phase = "planen", meldung = "", meldungBis = 0, lauf = 0, ab = 0, zeigBest = false, weiterAn = false;
      var cs = Math.floor(Math.min(590 / w.C, 470 / w.R)), ox = 20 + (590 - cs * w.C) / 2, oy = 78 + (470 - cs * w.R) / 2;
      var NEU = { x: 628, y: 470, w: 156, h: 52 };

      function besucht() { var b = {}; pfad.forEach(function (c) { var f = w.feld[c[1]][c[0]]; if (f.art === "freund") b[f.nr] = 1; }); return b; }
      function fehlen() { var b = besucht(); return w.ziele.map(function (z, i) { return i; }).filter(function (i) { return !b[i]; }); }
      function sage(t, ms) { meldung = t; meldungBis = api.jetzt() + (ms || 2400); }
      function schritt(d) {
        if (phase !== "planen") return;
        var c = pfad[pfad.length - 1];
        if (!darf(w, c[0], c[1], d)) {
          var nx = c[0] + DX[d], ny = c[1] + DY[d], ff = nx >= 0 && ny >= 0 && nx < w.C && ny < w.R ? w.feld[ny][nx] : null;
          api.ton("sanft");
          sage(!ff ? "Da ist die Wand." : ff.art === "kiste" ? ff.satz : "Das Förderband fährt in die andere Richtung.");
          return;
        }
        if (grenze && pfad.length - 1 >= grenze) { api.ton("sanft"); sage("Keine Schritte mehr übrig. Mit der Leertaste gehst du zurück und planst neu.", 3200); return; }
        pfad.push([c[0] + DX[d], c[1] + DY[d]]); api.ton("tick");
        if (!fehlen().length) { phase = "laeuft"; lauf = 0; ab = api.jetzt(); api.sag("Biscoff: «Los geht's!»"); api.warte(400, laufen); }
      }
      function zurueck() { if (phase !== "planen" || pfad.length < 2) return; pfad.pop(); api.ton("klick"); }
      function laufen() {
        lauf++; ab = api.jetzt();
        var c = pfad[lauf]; if (c && w.feld[c[1]][c[0]].art === "freund") api.ton("pop");
        if (lauf < pfad.length - 1) api.warte(api.ruhig ? 90 : 170, laufen);
        else api.warte(500, ende);
      }
      function ende() {
        var s = pfad.length - 1, opt = best.lang;
        var anteil = s === opt ? 1 : s <= opt + 2 ? 0.85 : s <= opt + 5 ? 0.7 : 0.6;
        var abschluss = function () {
          if (phase !== "zeigen" && phase !== "fertig") return;
          phase = "fertig";
          fertig({
            loesungGezeigt: s !== opt, pause: s !== opt ? 600 : undefined,   // the green way stayed until the child went on
            richtig: s === opt, anteil: anteil, wert: w.ziele.length,
            text: s === opt ? "Kürzester Weg!" : anteil >= 0.85 ? "Fast der kürzeste!" : "Alle beliefert!",
            info: { schritte: s, opt: opt, kurz: s === opt },
            erklaerung: anteil >= 0.85 ? "" : "Alle haben ihr Päckchen. Dein Weg: " + s + " Schritte. Der grüne Weg schafft es mit " + opt + ". Tipp: Überleg zuerst, in welcher Reihenfolge du die Freunde besuchst."
          });
        };
        /* not the shortest: the green way stays until the child goes on (space or a tap) */
        if (s !== opt) {
          zeigBest = true; phase = "zeigen"; ab = api.jetzt(); weiterAn = false;
          api.sag("So ginge es mit " + opt + " Schritten. Schau es dir in Ruhe an.");
          api.warte(600, function () {
            weiterAn = true;
            api.sag("So ginge es mit " + opt + " Schritten. Weiter: Leertaste oder tippen.");
            api.tasten({ pfeile: false, leer: "Weiter" });
            if (api.auto) api.warte(600, abschluss);
          });
        }
        else { phase = "fertig"; abschluss(); }
      }

      api.taste(function (key, e) {
        if (phase === "zeigen") { if (key === " " && !e.repeat && weiterAn) abschluss(); return; }
        if (phase !== "planen") return;
        if (key === " ") { if (!e.repeat) zurueck(); return; }
        if (TASTE[key] !== undefined) schritt(TASTE[key]);
      });
      api.tipp(function (tx, ty) {
        if (phase === "zeigen") { if (weiterAn) abschluss(); return; }
        if (phase !== "planen") return;
        if (api.drin(tx, ty, NEU.x, NEU.y, NEU.w, NEU.h)) { pfad = [pfad[0]]; api.ton("klick"); sage("Neu planen!", 1000); return; }
        if (!api.drin(tx, ty, ox, oy, cs * w.C, cs * w.R)) return;
        var gx = Math.floor((tx - ox) / cs), gy = Math.floor((ty - oy) / cs), c = pfad[pfad.length - 1];
        if (pfad.length > 1 && pfad[pfad.length - 2][0] === gx && pfad[pfad.length - 2][1] === gy) { zurueck(); return; }
        for (var d = 0; d < 4; d++) if (c[0] + DX[d] === gx && c[1] + DY[d] === gy) { schritt(d); return; }
      });

      var ctx = api.ctx;
      function mitte(x, y) { return [ox + x * cs + cs / 2, oy + y * cs + cs / 2]; }
      function linie(route, farbe, dicke, strich) {
        ctx.save(); ctx.strokeStyle = farbe; ctx.lineWidth = dicke; ctx.lineCap = "round"; ctx.lineJoin = "round"; if (strich) ctx.setLineDash(strich);
        ctx.beginPath(); route.forEach(function (c, i) { var m = mitte(c[0], c[1]); if (i) ctx.lineTo(m[0], m[1]); else ctx.moveTo(m[0], m[1]); }); ctx.stroke(); ctx.restore();
      }
      api.zeichne(function (c2, now) {
        api.hintergrund(RAUM, 0.5);
        api.text("Plan Biscoffs Weg zu allen Freunden!", 310, 40, { size: 22, font: "display", platte: true });
        api.karte(ox - 10, oy - 10, cs * w.C + 20, cs * w.R + 20, { fill: "#E3C08E", radius: 14 });
        var b = besucht();
        for (var y = 0; y < w.R; y++) for (var x = 0; x < w.C; x++) {
          var f = w.feld[y][x], X = ox + x * cs, Y = oy + y * cs;
          ctx.fillStyle = (x + y) % 2 ? "rgba(255,246,225,0.35)" : "rgba(160,110,60,0.12)"; ctx.fillRect(X, Y, cs, cs);
          if (f.art === "kiste") api.bildMalen(f.bild, X + cs * 0.08, Y + cs * 0.1, cs * 0.84, cs * 0.8);
          else if (f.art === "band") {
            ctx.fillStyle = "#7B7F88"; api.rund(X + 4, Y + 4, cs - 8, cs - 8, 8); ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = "#3A1D12"; ctx.stroke();
            ctx.save(); api.rund(X + 6, Y + 6, cs - 12, cs - 12, 7); ctx.clip(); ctx.translate(X + cs / 2, Y + cs / 2); ctx.rotate(f.d * Math.PI / 2);
            /* the painted belt along the direction of travel, the arrows on top */
            var bandB = api.bild(BAND); if (api.bereit(bandB)) { ctx.save(); ctx.rotate(Math.PI / 2); ctx.drawImage(bandB, -cs * 0.62, -cs * 0.3, cs * 1.24, cs * 0.6); ctx.restore(); }
            var off = api.ruhig ? 0 : ((now / 25) % (cs * 0.3));
            ctx.strokeStyle = "#FFE14A"; ctx.lineWidth = 5;
            for (var k = -1; k <= 1; k++) { var yy = k * cs * 0.28 - off + cs * 0.15; if (yy < -cs * 0.4 || yy > cs * 0.4) continue; ctx.beginPath(); ctx.moveTo(-cs * 0.18, yy + cs * 0.1); ctx.lineTo(0, yy - cs * 0.05); ctx.lineTo(cs * 0.18, yy + cs * 0.1); ctx.stroke(); }
            ctx.restore();
          }
        }
        /* the route: the shortest (green) after the walk, the planned one (gold) */
        if (zeigBest) linie(best.route, "rgba(95,160,60,0.85)", cs * 0.22, null);
        linie(pfad, "rgba(242,182,50,0.95)", cs * 0.12, [cs * 0.12, cs * 0.1]);
        ctx.fillStyle = "#FFF6E1"; var sm = mitte(w.start.x, w.start.y); api.form("kreis", sm[0], sm[1], cs * 0.12, "#8FA24B", { dicke: 3 });
        /* friends */
        function geliefert(i) { var z = w.ziele[i]; return b[i] && (phase === "planen" || lauf >= pfad.findIndex(function (c) { return c[0] === z.x && c[1] === z.y; })); }
        w.ziele.forEach(function (z, i) {
          var m = mitte(z.x, z.y), gut = geliefert(i);
          api.figur(freunde[i].id, m[0], Y0(z.y) + cs * 0.95, cs * 0.92);
          if (gut) { api.bildMalen(PAKET, m[0] + cs * 0.08, m[1] + cs * 0.05, cs * 0.4, cs * 0.36); api.form("stern", m[0] + cs * 0.36, m[1] - cs * 0.36, cs * 0.12, "#F2B632", { dicke: 2 }); }
        });
        function Y0(yy) { return oy + yy * cs; }
        /* Biscoff */
        var bp = phase === "planen" ? pfad[pfad.length - 1] : pfad[Math.min(lauf, pfad.length - 1)];
        var bm = mitte(bp[0], bp[1]);
        if (phase === "laeuft" && lauf > 0 && !api.ruhig) {
          var vorher = mitte(pfad[lauf - 1][0], pfad[lauf - 1][1]), t = Math.min(1, (now - ab) / 170);
          bm = [vorher[0] + (bm[0] - vorher[0]) * t, vorher[1] + (bm[1] - vorher[1]) * t];
        }
        api.figur("biscoff-break", bm[0], bm[1] + cs * 0.45, cs * 0.9);
        /* the side panel */
        api.karte(624, 78, 164, 380, { fill: "#FFF6E1", radius: 16 });
        api.text("Päckchen für:", 706, 102, { size: 18 });
        freunde.forEach(function (fr, i) {
          var yy = 140 + i * 50;
          api.bildMalen("images/" + fr.id + ".webp", 630, yy - 20, 36, 40);
          api.text(fr.name, 670, yy, { size: 14, align: "left", max: 80 });
          if (geliefert(i)) api.form("stern", 772, yy, 10, "#F2B632", { dicke: 2 }); else api.form("kreis", 772, yy, 7, "#FFF6E1", { dicke: 2 });
        });
        api.text("Schritte: " + (pfad.length - 1), 706, 400, { size: 20, font: "display" });
        if (grenze) api.text("höchstens " + grenze, 706, 428, { size: 16 });
        if (phase === "zeigen") {
          /* the shortest way stays: «Weiter» instead of «Neu planen», and what the green line means */
          if (weiterAn) api.knopf(NEU.x, NEU.y, NEU.w, NEU.h, "Weiter ▶", { fokus: true, size: 20, fill: "#F2B632" });
          api.text("Grün: der kürzeste Weg, " + best.lang + " Schritte. Dein Weg: " + (pfad.length - 1) + ".", 310, 580, { size: 19, max: 560, platte: true });
        } else if (phase === "planen") api.knopf(NEU.x, NEU.y, NEU.w, NEU.h, "Neu planen", { size: 18 });
        if (meldung && now < meldungBis && phase === "planen") api.text(meldung, 310, 566, { size: 19, max: 460, platte: true });
      });

      api.sag(api.hilfe ? "Pfeile: ein Feld weiter. Bring Biscoff zu beiden Freunden. Leertaste nimmt einen Schritt zurück." : "Plan den Weg! Leertaste: einen Schritt zurück.");
      if (api.auto) {
        var route = best.route.slice(1), umweg = !api.trifft();
        var j = 0;
        (function weiter() {
          if (phase !== "planen" || j >= route.length) return;
          var c = pfad[pfad.length - 1], z = route[j];
          if (umweg && j === 1) {                    // a small detour: one step away and back again
            for (var d = 0; d < 4; d++) if (darf(w, c[0], c[1], d) && darf(w, c[0] + DX[d], c[1] + DY[d], (d + 2) % 4)) { schritt(d); schritt((d + 2) % 4); break; }
            umweg = false;
          }
          c = pfad[pfad.length - 1];
          for (var dd = 0; dd < 4; dd++) if (c[0] + DX[dd] === z[0] && c[1] + DY[dd] === z[1]) { schritt(dd); break; }
          j++; api.warte(140, weiter);
        })();
      }
    },

    auswertung: function (stats) {
      var kurz = stats.versuche.filter(function (r) { return r.info.kurz; }).length;
      var meiste = stats.versuche.reduce(function (m, r) { return Math.max(m, r.info.kurz ? r.wert : 0); }, 0);
      return {
        zeilen: [stats.n + " Mal alle Päckchen geliefert.", kurz + " Mal den kürzesten Weg gefunden."],
        bestes: meiste ? { wert: meiste, text: "Kürzester Weg zu " + meiste + " Freunden", hoeher: true } : null
      };
    }
  });
})();
