/* =====================================================================
   Knobelfabrik · Raum 2 (Choc Noir) · Spiel 15: «Geheime Wegbeschreibung»
   Nacht im Museum. Überall sind Lichtschranken, nur Choc Noirs geheimer
   Weg ist frei. Er zeigt den Weg kurz: als Linie auf dem Plan, als
   Pfeile auf seiner Notiz, oder beides. Dann verschwindet der Weg, und
   das Kind geht ihn aus dem Kopf bis zum Tresor, Feld für Feld (Pfeile
   oder auf das nächste Feld tippen). Ein falscher Schritt: «Piep!», der
   ganze Weg wird gezeigt und bleibt, bis das Kind «Weiter» drückt.
   (Räumliches Arbeitsgedächtnis, kein Test.)
   Jeder Weg wird geprüft: kein Feld doppelt, nie neben sich selbst,
   höchstens 3 Schritte geradeaus, genug Kurven, Hindernisse nur
   neben dem Weg.
   Schwierigkeit (eine Änderung pro Stufe): Weglänge 3 → 12, Zeigezeit,
   Plangrösse, «nur Plan / nur Notiz» statt beidem, Licht aus (die
   Hindernisse verschwinden im Dunkeln, nur die Taschenlampe leuchtet).
   ===================================================================== */
(function () {
  "use strict";
  var BC = window.Knobelfabrik;
  var DX = [0, 1, 0, -1], DY = [-1, 0, 1, 0];
  var WORT = ["nach oben", "nach rechts", "nach unten", "nach links"];
  var TASTE = { ArrowUp: 0, ArrowRight: 1, ArrowDown: 2, ArrowLeft: 3 };
  var D = "images/spiel/dv/";
  var DINGE = [D + "saeule2.webp", D + "verhuellt.webp", D + "sockel.webp", D + "bueste.webp"];
  var RAUM = "images/spiel/cn/ort-museum.webp", TRESOR = "images/knobel/dinge/tresor.webp";
  var LAMPE = D + "cn-lampe.webp", NOTIZ = D + "cn-notiz.webp";
  var CHOC = "#3A1D12";

  function richtungVon(a, b) { for (var d = 0; d < 4; d++) if (a[0] + DX[d] === b[0] && a[1] + DY[d] === b[1]) return d; return -1; }

  /* a random secret route of L steps: no cell twice, never touching itself, at most 3 steps straight */
  function wegSuchen(z, C, R, L) {
    for (var versuch = 0; versuch < 600; versuch++) {
      var sx = z.zahl(0, C - 1), sy = z.zahl(0, R - 1);
      var weg = [[sx, sy]], belegt = {}, ok = true, gerade = 0, letzte = -1;
      belegt[sx + "," + sy] = 1;
      while (weg.length < L + 1) {
        var c = weg[weg.length - 1], moegl = [];
        for (var d = 0; d < 4; d++) {
          var nx = c[0] + DX[d], ny = c[1] + DY[d];
          if (nx < 0 || ny < 0 || nx >= C || ny >= R || belegt[nx + "," + ny]) continue;
          if (d === letzte && gerade >= 3) continue;
          var beruehrt = false;
          for (var e = 0; e < 4; e++) { var ax = nx + DX[e], ay = ny + DY[e]; if (ax === c[0] && ay === c[1]) continue; if (belegt[ax + "," + ay]) beruehrt = true; }
          if (!beruehrt) moegl.push(d);
        }
        if (!moegl.length) { ok = false; break; }
        var d2 = moegl[Math.floor(z.rnd() * moegl.length)];
        gerade = d2 === letzte ? gerade + 1 : 1; letzte = d2;
        weg.push([c[0] + DX[d2], c[1] + DY[d2]]); belegt[(c[0] + DX[d2]) + "," + (c[1] + DY[d2])] = 1;
      }
      if (!ok) continue;
      var kurven = 0;
      for (var i = 2; i < weg.length; i++) if (richtungVon(weg[i - 2], weg[i - 1]) !== richtungVon(weg[i - 1], weg[i])) kurven++;
      if (kurven < Math.min(L - 1, Math.ceil(L / 3))) continue;
      return weg;
    }
    return null;
  }
  /* the museum plan: the route, things standing next to it (never on it) */
  function plan(z, p) {
    var C = p.spalten, R = p.zeilen, weg = null;
    while (!weg) weg = wegSuchen(z, C, R, p.laenge);
    var aufWeg = {}; weg.forEach(function (c) { aufWeg[c[0] + "," + c[1]] = 1; });
    var frei = [];
    for (var y = 0; y < R; y++) for (var x = 0; x < C; x++) if (!aufWeg[x + "," + y]) frei.push([x, y]);
    frei = z.mischen(frei);
    var dinge = {}, n = Math.round(C * R * p.dichte);
    frei.slice(0, n).forEach(function (f) { dinge[f[0] + "," + f[1]] = z.wahl(DINGE); });
    var richt = []; for (var i = 0; i < weg.length - 1; i++) richt.push(richtungVon(weg[i], weg[i + 1]));
    return { C: C, R: R, weg: weg, dinge: dinge, richt: richt };
  }
  window.__wegbeschreibung = { plan: plan, richtungVon: richtungVon };

  BC.spiel({
    id: "wegbeschreibung",
    bilder: DINGE.concat([RAUM, TRESOR, LAMPE, NOTIZ]),
    fokus: "Einen Weg merken und aus dem Kopf gehen",
    intro: ["«Nacht im Museum. Überall sind Lichtschranken. Nur mein geheimer Weg ist frei.»",
            "«Ich zeig ihn dir nur kurz. Dann gehst du ihn aus dem Kopf. Bis zum Tresor.»"],
    anleitung: ["Präg dir den Weg gut ein. Leertaste: «Gemerkt!»", "Dann gehst du ihn mit den Pfeilen, Feld für Feld. Oder tipp auf das nächste Feld."],
    stufen: BC.leiter({ laenge: 3, spalten: 5, zeilen: 5, art: "beides", proSchritt: 900, dunkel: 0, dichte: 0.16 }, [
      { laenge: 4 }, { laenge: 5 }, { art: "wechsel" }, { proSchritt: 750 }, { spalten: 6 }, { laenge: 6 },
      { dunkel: 1 }, { laenge: 7 }, { zeilen: 6 }, { proSchritt: 600 }, { laenge: 8 }, { spalten: 7 },
      { laenge: 9 }, { proSchritt: 500 }, { laenge: 10 }, { laenge: 11 }, { laenge: 12 }
    ]),
    runde: { versuche: 8, aufgaben: 8 },
    ueben: { versuche: 1 },
    tasten: { pfeile: "alle", leer: "Gemerkt" },

    versuch: function (api, p, fertig) {
      var w = plan(api, p), L = w.weg.length - 1, richt = w.richt;
      var art = api.hilfe ? "beides" : p.art === "wechsel" ? api.wahl(["karte", "pfeile"]) : p.art;
      var langsam = (api.hilfe ? 1.5 : 1) * (api.ohneZeit ? 1.4 : 1);
      var segMs = 380 * (api.hilfe ? 1.4 : 1), halten = Math.max(1800, p.proSchritt * L) * langsam;
      var phase = "laden", meldung = "", gezeigt = 0, pos = 0, falsch = null, ab = 0, vorher = null, blick = 1;
      var start = w.weg[0], ziel = w.weg[L];
      var cs = Math.floor(Math.min(570 / w.C, 436 / w.R)), ox = 20 + (590 - cs * w.C) / 2, oy = 76 + (440 - cs * w.R) / 2;
      var GEMERKT = { x: 630, y: 470, w: 152, h: 52 };
      var ctx = api.ctx;

      function zeigeNaechstes() {
        gezeigt++;
        api.ton("tick");
        if (gezeigt < L) { api.warte(segMs, zeigeNaechstes); return; }
        phase = "halten"; ab = api.jetzt();
        api.sag(api.hilfe ? "Merk dir den Weg. Bereit? Leertaste oder «Gemerkt!»." : "Präg ihn dir ein … Leertaste: «Gemerkt!»");
        api.warte(halten, losGehen);
        if (api.auto) api.warte(Math.min(halten, 900), losGehen);
      }
      function losGehen() {
        if (phase !== "halten") return;
        phase = "licht"; ab = api.jetzt(); api.ton("klick");
        api.sag(p.dunkel ? "Licht aus! Jetzt du: Geh den Weg im Dunkeln." : "Jetzt du! Geh den geheimen Weg bis zum Tresor.");
        api.tasten({ pfeile: "alle", leer: false });
        api.warte(api.hilfe ? 900 : 600, function () { phase = "gehen"; ab = api.jetzt(); if (api.auto) autoGehen(); });
      }
      function schritt(d) {
        if (phase !== "gehen") return;
        var c = w.weg[pos];
        if (d === 1) blick = 1; else if (d === 3) blick = -1;
        if (d !== richt[pos]) {
          falsch = [c[0] + DX[d], c[1] + DY[d]];
          phase = "loesung"; ab = api.jetzt();
          meldung = (pos === 0 ? "Der erste Schritt ging " : (pos === 1 ? "Der erste Schritt stimmte. " : "Die ersten " + pos + " Schritte stimmten. ") + "Dann ging es ") + WORT[richt[pos]] + ".";
          api.sag("Piep! Da war eine Lichtschranke. " + meldung);
          fertig({
            richtig: false, anteil: Math.min(0.8, pos / L), loesung: true, wert: L, text: "Piep! Lichtschranke.",
            info: { laenge: L, ok: false, schritte: pos },
            erklaerung: "Tipp: Sag dir den Weg leise vor, zum Beispiel: hoch, hoch, rechts, runter. Oder merk dir, an welchen Dingen er vorbeigeht."
          });
          return;
        }
        vorher = c; pos++; ab = api.jetzt(); api.ton("tick");
        if (pos === L) {
          phase = "geschafft"; api.ton("pop");
          api.sag("Choc Noir: «Sauber. Kein einziger Piep.»");
          fertig({ richtig: true, wert: L, text: "Beim Tresor!", info: { laenge: L, ok: true, schritte: L }, pause: 1100 });
        }
      }
      function autoGehen() {
        var fehlerBei = api.trifft() ? -1 : api.zahl(0, L - 1);
        (function weiter() {
          if (phase !== "gehen") return;
          if (pos === fehlerBei) { schritt((richt[pos] + 1 + api.zahl(0, 2)) % 4); return; }
          schritt(richt[pos]);
          api.warte(240, weiter);
        })();
      }

      api.taste(function (key, e) {
        if (key === " ") { if (!e.repeat && phase === "halten") losGehen(); return; }
        if (phase === "gehen" && TASTE[key] !== undefined && !e.repeat) schritt(TASTE[key]);
      });
      api.tipp(function (tx, ty) {
        if (phase === "halten") { if (api.drin(tx, ty, GEMERKT.x, GEMERKT.y, GEMERKT.w, GEMERKT.h)) losGehen(); return; }
        if (phase !== "gehen" || !api.drin(tx, ty, ox, oy, cs * w.C, cs * w.R)) return;
        var gx = Math.floor((tx - ox) / cs), gy = Math.floor((ty - oy) / cs), c = w.weg[pos];
        for (var d = 0; d < 4; d++) if (c[0] + DX[d] === gx && c[1] + DY[d] === gy) { schritt(d); return; }
      });

      function mitte(c) { return [ox + c[0] * cs + cs / 2, oy + c[1] * cs + cs / 2]; }
      function linie(bis, farbe, dicke, strich) {
        ctx.save(); ctx.strokeStyle = farbe; ctx.lineWidth = dicke; ctx.lineCap = "round"; ctx.lineJoin = "round"; if (strich) ctx.setLineDash(strich);
        ctx.beginPath();
        for (var i = 0; i <= bis; i++) { var m = mitte(w.weg[i]); if (i) ctx.lineTo(m[0], m[1]); else ctx.moveTo(m[0], m[1]); }
        ctx.stroke(); ctx.restore();
      }
      /* a fat arrow pointing in direction d, centred at x, y */
      function pfeil(x, y, s, d, farbe, rand) {
        ctx.save(); ctx.translate(x, y); ctx.rotate(d * Math.PI / 2);
        ctx.beginPath();
        ctx.moveTo(0, -s * 0.5); ctx.lineTo(s * 0.42, -s * 0.05); ctx.lineTo(s * 0.17, -s * 0.05); ctx.lineTo(s * 0.17, s * 0.48);
        ctx.lineTo(-s * 0.17, s * 0.48); ctx.lineTo(-s * 0.17, -s * 0.05); ctx.lineTo(-s * 0.42, -s * 0.05); ctx.closePath();
        ctx.fillStyle = farbe || "#F2B632"; ctx.fill(); ctx.lineJoin = "round"; ctx.lineWidth = Math.max(2, s * 0.07); ctx.strokeStyle = rand || CHOC; ctx.stroke();
        ctx.restore();
      }
      /* the arrows of the route in a grid (the note) */
      function pfeilListe(x0, y0, spalten, s, abst, bis, o) {
        o = o || {};
        for (var i = 0; i < Math.min(bis, L); i++) {
          var x = x0 + (i % spalten) * abst + abst / 2, y = y0 + Math.floor(i / spalten) * abst + abst / 2;
          if (o.markiert === i) { ctx.save(); ctx.fillStyle = "#FFE14A"; api.rund(x - abst / 2 + 2, y - abst / 2 + 2, abst - 4, abst - 4, 10); ctx.fill(); ctx.restore(); }
          pfeil(x, y, s, richt[i], o.gut === undefined ? "#F2B632" : i < o.gut ? "#8FC46A" : i === o.markiert ? "#F2B632" : "#FFF6E1");
        }
      }
      function ding(src, X, Y) { api.bildMalen(src, X + cs * 0.12, Y + cs * 0.06, cs * 0.76, cs * 0.84); }

      api.zeichne(function (c2, now) {
        api.hintergrund(RAUM, 0);
        ctx.fillStyle = "rgba(16,10,30,0.58)"; ctx.fillRect(0, 0, 800, 600);        // night in the museum
        var titel = phase === "loesung" ? "So ging der geheime Weg" : phase === "laden" || phase === "zeigen" || phase === "halten" ? "Choc Noirs geheime Wegbeschreibung" : "Geh den geheimen Weg zum Tresor!";
        api.text(titel, 310, 38, { size: 22, font: "display", platte: true, max: 560 });

        var zeigen = phase === "laden" || phase === "zeigen" || phase === "halten";
        var imDunkeln = p.dunkel && (phase === "licht" || phase === "gehen");
        api.karte(ox - 10, oy - 10, cs * w.C + 20, cs * w.R + 20, { fill: "#4A3550", radius: 14 });
        var hell = {}; for (var k = 0; k <= pos; k++) hell[w.weg[k][0] + "," + w.weg[k][1]] = 1;
        for (var y = 0; y < w.R; y++) for (var x = 0; x < w.C; x++) {
          var X = ox + x * cs, Y = oy + y * cs, key = x + "," + y;
          ctx.fillStyle = (x + y) % 2 ? "#EADFCB" : "#D9C7AE"; ctx.fillRect(X, Y, cs, cs);
          ctx.strokeStyle = "rgba(58,29,18,0.18)"; ctx.lineWidth = 1; ctx.strokeRect(X + 0.5, Y + 0.5, cs - 1, cs - 1);
          if (imDunkeln && !hell[key]) { ctx.fillStyle = "rgba(22,14,34,0.93)"; ctx.fillRect(X, Y, cs, cs); continue; }
          if (w.dinge[key]) ding(w.dinge[key], X, Y);
        }
        /* the arrows only (no plan): the note covers the plan while it is shown */
        if (zeigen && art === "pfeile") {
          ctx.fillStyle = "rgba(30,20,44,0.88)"; ctx.fillRect(ox, oy, cs * w.C, cs * w.R);     // no plan while the note is shown
          var spalten = Math.min(L, 6), s = 56, abst = 70, rows = Math.ceil(L / spalten);
          var bw = Math.max(spalten * abst + 40, 360), bh = rows * abst + 110, bx = ox + cs * w.C / 2 - bw / 2, by = oy + cs * w.R / 2 - bh / 2;
          api.karte(bx, by, bw, bh, { fill: "#FFF6E1", radius: 18 });
          api.text("Choc Noirs Notiz", bx + bw / 2, by + 30, { size: 22, font: "display" });
          pfeilListe(bx + bw / 2 - spalten * abst / 2, by + 58, spalten, s, abst, gezeigt);
          api.text("Start: wo Choc Noir steht", bx + bw / 2, by + bh - 24, { size: 16, fett: false });
        } else {
          /* the route: drawn step by step while shown; green in the solution; your steps in gold */
          if (zeigen && gezeigt > 0) linie(gezeigt, "rgba(242,182,50,0.95)", cs * 0.18, null);
          if (phase === "loesung") linie(L, "rgba(95,160,60,0.9)", cs * 0.2, null);
          if ((phase === "gehen" || phase === "geschafft" || phase === "loesung") && pos > 0) linie(pos, "rgba(242,182,50,0.95)", cs * 0.1, [cs * 0.1, cs * 0.09]);
          if (zeigen && gezeigt > 0 || phase === "loesung") {
            /* little arrows on the route show the direction */
            var bisA = phase === "loesung" ? L : gezeigt;
            for (var a = 0; a < bisA; a++) { var m1 = mitte(w.weg[a]), m2 = mitte(w.weg[a + 1]); pfeil((m1[0] + m2[0]) / 2, (m1[1] + m2[1]) / 2, cs * 0.3, richt[a], phase === "loesung" ? "#BFE3A0" : "#FFF6E1"); }
          }
          if (phase === "loesung" && falsch && falsch[0] >= 0 && falsch[1] >= 0 && falsch[0] < w.C && falsch[1] < w.R) {
            var fm = mitte(falsch);
            api.form("kreis", fm[0], fm[1], cs * 0.26, "#FFF0C2", { dicke: 3 });
            api.text("✕", fm[0], fm[1] + 1, { size: Math.round(cs * 0.3), farbe: "#D94B3B", halo: false });
          }
          /* the start mark and the safe */
          var sm = mitte(start); api.form("kreis", sm[0], sm[1] + cs * 0.32, cs * 0.1, "#8FA24B", { dicke: 3 });
        }
        if (!(zeigen && art === "pfeile")) {
          var zm = mitte(ziel);
          api.bildMalen(TRESOR, zm[0] - cs * 0.36, zm[1] - cs * 0.34, cs * 0.72, cs * 0.66);
          if (phase === "geschafft" && !api.ruhig) api.form("stern", zm[0] + cs * 0.34, zm[1] - cs * 0.34, cs * 0.14 + Math.sin(now / 120) * 2, "#F2B632", { dicke: 2 });
        }
        /* Choc Noir with his torch (in the dark the torch lights his field) */
        if (!(zeigen && art === "pfeile")) {
          var cm = mitte(w.weg[pos]);
          if (vorher && phase === "gehen" && !api.ruhig) {
            var vm = mitte(vorher), t = Math.min(1, (now - ab) / 140);
            cm = [vm[0] + (cm[0] - vm[0]) * t, vm[1] + (cm[1] - vm[1]) * t];
          }
          if (imDunkeln) {
            ctx.save(); var gr = ctx.createRadialGradient(cm[0], cm[1], 4, cm[0], cm[1], cs * 0.9);
            gr.addColorStop(0, "rgba(255,240,180,0.35)"); gr.addColorStop(1, "rgba(255,240,180,0)");
            ctx.fillStyle = gr; ctx.fillRect(cm[0] - cs, cm[1] - cs, cs * 2, cs * 2); ctx.restore();
          }
          api.figur("choc-noir", cm[0], cm[1] + cs * 0.46, cs * 0.9, { src: LAMPE, spiegeln: blick < 0 });
        }

        /* the side panel */
        api.karte(624, 76, 164, 382, { fill: "#FFF6E1", radius: 16 });
        if (zeigen) {
          if (art === "beides") {
            api.text("Notiz", 706, 100, { size: 20, font: "display" });
            pfeilListe(631, 118, 3, 40, 50, gezeigt);
          } else if (art === "karte") {
            api.text("Merk dir den Weg auf dem Plan!", 706, 130, { size: 17, max: 140 });
          } else api.text("Merk dir die Pfeile!", 706, 130, { size: 17, max: 140 });
          api.bildMalen(NOTIZ, 650, art === "beides" && L > 9 ? 330 : 300, 112, art === "beides" && L > 9 ? 120 : 150);
          if (phase === "halten") api.knopf(GEMERKT.x, GEMERKT.y, GEMERKT.w, GEMERKT.h, "Gemerkt!", { size: 20, fokus: true });
        } else if (phase === "loesung") {
          api.text("Der Weg", 706, 100, { size: 20, font: "display" });
          pfeilListe(631, 118, 3, 40, 50, L, { gut: pos, markiert: pos });
          api.text("Grün: schon richtig. Im gelben Feld: so ging es weiter.", 706, 410, { size: 14, max: 146 });
        } else {
          api.text("Schritte", 706, 100, { size: 20, font: "display" });
          for (var j = 0; j < L; j++) {
            var px = 652 + (j % 4) * 36, py = 140 + Math.floor(j / 4) * 36;
            api.form(j < pos ? "stern" : "kreis", px, py, j < pos ? 13 : 9, j < pos ? "#F2B632" : "#FFF6E1", { dicke: 3 });
          }
          api.text(p.dunkel ? "Im Dunkeln siehst du nur, wo du schon warst." : "Pfeile: ein Feld weiter. Oder tipp auf das nächste Feld.", 706, 330, { size: 15, max: 146 });
        }
        if (phase === "loesung") api.text(meldung, 310, 558, { size: 19, max: 540, platte: true });
        if (phase === "licht") api.text(p.dunkel ? "Licht aus!" : "Jetzt du!", ox + cs * w.C / 2, oy + cs * w.R / 2, { size: 44, font: "display", platte: "#FFE14A" });
      });

      api.sag(api.hilfe ? "Schau: Choc Noir zeigt dir seinen geheimen Weg. Die Pfeile stehen auch auf seiner Notiz." : "Schau gut hin …");
      api.mitBildern(DINGE.concat([TRESOR, LAMPE]), function () {
        phase = "zeigen"; ab = api.jetzt();
        api.warte(api.hilfe ? 900 : 500, zeigeNaechstes);
      });
    },

    auswertung: function (stats) {
      var ganz = stats.versuche.filter(function (r) { return r.richtig; });
      var laengste = ganz.reduce(function (m, r) { return Math.max(m, r.info.laenge); }, 0);
      return {
        zeilen: [ganz.length + " von " + stats.n + " geheimen Wegen ganz gefunden."],
        bestes: laengste ? { wert: laengste, text: "Längster Weg aus dem Kopf: " + laengste + " Schritte", hoeher: true } : null
      };
    }
  });
})();
