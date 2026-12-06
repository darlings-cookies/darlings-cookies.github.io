/* =====================================================================
   Knobelfabrik · Raum 3 (Dough Vinci) · Spiel 18: «Meisterwerk in Teilen»
   Dough Vincis Mosaik ist zerfallen. Oben links steht der Umriss des
   Kunstwerks, rechts liegen die Teile im Fach. Das Kind nimmt ein Teil,
   schiebt es mit den Pfeiltasten auf die Leinwand und legt es hin; mit
   der Leertaste öffnet sich ein kleines Menü: Hinlegen, Drehen,
   (Spiegeln), Zurück ins Fach. Auf Touch: Teil antippen, auf die
   Leinwand tippen, Knöpfe antippen.
   Geprüft wird geometrisch: Jede Legeart, die den Umriss genau füllt,
   ist richtig (nicht nur die eine, aus der das Bild gebaut wurde).
   Ohne Uhr; «Lösung zeigen» geht immer.
   Schwierigkeit (eine Änderung pro Stufe): Anzahl Teile, Teile liegen
   gedreht im Fach, Teile liegen gespiegelt, Gitter im Umriss weg, ein
   Teil zu viel im Fach.
   ===================================================================== */
(function () {
  "use strict";
  var BC = window.Knobelfabrik;
  var ATELIER = "images/knobel/orte/raum-atelier.webp", CHOC = "#3A1D12";
  var TEILE = [
    [[0, 0], [1, 0], [2, 0]],                     // I3
    [[0, 0], [0, 1], [1, 1]],                     // L3
    [[0, 0], [1, 0], [0, 1], [1, 1]],             // O4
    [[0, 0], [1, 0], [2, 0], [3, 0]],             // I4
    [[0, 0], [0, 1], [0, 2], [1, 2]],             // L4
    [[0, 0], [1, 0], [2, 0], [1, 1]],             // T4
    [[1, 0], [2, 0], [0, 1], [1, 1]],             // S4
    [[0, 0], [1, 0], [0, 1], [1, 1], [0, 2]]      // P5
  ];
  var FARBEN = ["#E0533D", "#3D7FD6", "#F2B632", "#7BAE3A", "#9B59B6", "#F28A3C", "#2BB3A3", "#D96BA0"];
  var G = 8;

  function norm(c) {
    var mx = Math.min.apply(null, c.map(function (z) { return z[0]; })), my = Math.min.apply(null, c.map(function (z) { return z[1]; }));
    return c.map(function (z) { return [z[0] - mx, z[1] - my]; });
  }
  function dreh(c) { return norm(c.map(function (z) { return [-z[1], z[0]]; })); }
  function spiegel(c) { return norm(c.map(function (z) { return [-z[0], z[1]]; })); }
  function lage(c, d, s) { var r = s ? spiegel(c) : norm(c); for (var i = 0; i < d; i++) r = dreh(r); return r; }
  function k(x, y) { return x + "," + y; }

  /* build an artwork: pieces laid next to each other, as compact as possible */
  function bauen(api, p) {
    for (var versuch = 0; versuch < 40; versuch++) {
      var belegt = {}, loesung = [], ok = true;
      for (var i = 0; i < p.teile && ok; i++) {
        var form = api.wahl(TEILE), bestes = [], bestWert = -1;
        for (var d = 0; d < 4; d++) for (var s = 0; s < (p.spiegeln ? 2 : 1); s++) {
          var l = lage(form, d, s), bw = 1 + Math.max.apply(null, l.map(function (z) { return z[0]; })), bh = 1 + Math.max.apply(null, l.map(function (z) { return z[1]; }));
          for (var x = 0; x <= G - bw; x++) for (var y = 0; y <= G - bh; y++) {
            var frei = l.every(function (z) { return !belegt[k(x + z[0], y + z[1])]; });
            if (!frei) continue;
            var kontakt = 0;
            if (i === 0) kontakt = (Math.abs(x + bw / 2 - G / 2) < 2 && Math.abs(y + bh / 2 - G / 2) < 2) ? 1 : 0;
            else l.forEach(function (z) { [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (q) { if (belegt[k(x + z[0] + q[0], y + z[1] + q[1])]) kontakt++; }); });
            if (kontakt > bestWert) { bestWert = kontakt; bestes = []; }
            if (kontakt === bestWert && kontakt > 0) bestes.push({ l: l, x: x, y: y, form: form, d: d, s: s });
          }
        }
        if (!bestes.length) { ok = false; break; }
        var w = api.wahl(bestes);
        w.l.forEach(function (z) { belegt[k(w.x + z[0], w.y + z[1])] = 1; });
        loesung.push(w);
      }
      if (ok) return { ziel: belegt, loesung: loesung };
    }
    return null;
  }

  BC.spiel({
    id: "meisterwerk",
    fokus: "Formen drehen und zusammensetzen",
    intro: ["«Mein Mosaik ist vom Sockel gefallen. In Stücke! Ein Drama in mehreren Teilen.»",
            "«Leg die Teile so auf die Leinwand, dass sie den dunklen Umriss genau füllen. Wie du sie legst, ist deine Sache.»"],
    anleitung: ["Nimm ein Teil aus dem Fach (Leertaste). Schieb es mit den Pfeiltasten.", "Leertaste öffnet das Menü: Hinlegen, Drehen oder zurück ins Fach. Füll den Umriss ganz."],
    stufen: BC.leiter({ teile: 2, drehen: 0, spiegeln: 0, gitter: 1, extra: 0 }, [
      { teile: 3 }, { drehen: 1 }, { teile: 4 }, { gitter: 0 }, { spiegeln: 1 }, { teile: 5 }, { extra: 1 }, { teile: 6 }, { teile: 7 }
    ]),
    runde: { versuche: 4 },
    ueben: { versuche: 1 },
    tasten: { pfeile: "alle", leer: "Wählen" },

    versuch: function (api, p, fertig) {
      var bau = bauen(api, p) || bauen(api, { teile: 2, drehen: 0, spiegeln: 0 });
      var ziel = bau.ziel, zielN = Object.keys(ziel).length;
      /* the pieces in the tray (maybe turned, maybe mirrored, maybe one extra) */
      var teile = bau.loesung.map(function (w, i) {
        var d = p.drehen ? api.zahl(0, 3) : w.d, s = p.spiegeln ? (api.rnd() < 0.5 ? 1 - w.s : w.s) : w.s;
        return { form: w.form, d: d, s: s, liegt: null, farbe: FARBEN[i % FARBEN.length], sol: w };
      });
      if (p.extra) teile.push({ form: api.wahl(TEILE), d: api.zahl(0, 3), s: 0, liegt: null, farbe: FARBEN[teile.length % FARBEN.length], extra: true });
      teile = api.mischen(teile);
      var nT = teile.length;
      /* layout */
      var cs = 52, bx = 40, by = 54, fx = 512, fy = 44, fw = 270, spT = nT > 5 ? 2 : 1, zeilenT = Math.ceil(nT / spT);
      var fh = Math.min(96, 420 / (zeilenT + 0.6)), sw = (fw - (spT - 1) * 10) / spT;
      function slot(i) { return { x: fx + (i % spT) * (sw + 10), y: fy + Math.floor(i / spT) * fh, w: sw, h: fh - 8 }; }
      var loesKnopf = { x: fx, y: fy + zeilenT * fh, w: fw, h: 44 };
      var menu = ["Hinlegen", "Drehen"].concat(p.spiegeln ? ["Spiegeln"] : []).concat(["Zurück"]);
      var my = by + G * cs + 14, mw = (G * cs) / menu.length;
      var modus = "fach", cur = 0, halt = null, mi = 0, phase = "legen", meldung = "", meldungBis = 0, zeigeLoesung = false;
      /* cursor list in the tray: pieces + «Lösung zeigen» */
      function zellen(t) { return lage(t.form, t.d, t.s); }
      function belegtOhne(ausser) { var b = {}; teile.forEach(function (t) { if (t !== ausser && t.liegt) zellen(t).forEach(function (z) { b[k(t.liegt[0] + z[0], t.liegt[1] + z[1])] = t; }); }); return b; }
      function melde(t) { meldung = t; meldungBis = api.jetzt() + 2200; }
      function klemme() {
        var z = zellen(halt.t), bw = 1 + Math.max.apply(null, z.map(function (q) { return q[0]; })), bh = 1 + Math.max.apply(null, z.map(function (q) { return q[1]; }));
        halt.x = Math.max(0, Math.min(G - bw, halt.x)); halt.y = Math.max(0, Math.min(G - bh, halt.y));
      }
      function nimm(i) {
        var t = teile[i];
        halt = { t: t, x: t.liegt ? t.liegt[0] : 2, y: t.liegt ? t.liegt[1] : 2 };
        t.liegt = null; modus = "halten"; mi = 0; klemme(); api.ton("pop");
        api.sag("Pfeiltasten: schieben. Leertaste: Menü (Hinlegen, Drehen …).");
      }
      function hinlegen() {
        var b = belegtOhne(halt.t), z = zellen(halt.t);
        if (z.some(function (q) { return b[k(halt.x + q[0], halt.y + q[1])]; })) { api.ton("sanft"); melde("Da liegt schon ein Teil."); return; }
        halt.t.liegt = [halt.x, halt.y]; halt = null; modus = "fach"; api.ton("klick");
        pruefe();
      }
      function zurueck() { halt = null; modus = "fach"; api.ton("klick"); }
      function aktion(name) {
        if (name === "Hinlegen") hinlegen();
        else if (name === "Drehen") { halt.t.d = (halt.t.d + 1) % 4; klemme(); api.ton("tick"); }
        else if (name === "Spiegeln") { halt.t.s = 1 - halt.t.s; klemme(); api.ton("tick"); }
        else zurueck();
      }
      function pruefe() {
        var b = belegtOhne(null), keys = Object.keys(b);
        var drin = keys.filter(function (q) { return ziel[q]; }).length, draussen = keys.length - drin;
        if (drin === zielN && !draussen) {
          phase = "fertig";
          fertig({ richtig: true, wert: nT - (p.extra ? 1 : 0), info: { stufe: api.stufe, teile: nT }, text: "Ein Meisterwerk!", pause: 1600 });
        } else if (keys.length >= zielN && draussen) melde("Ein Teil ragt über den Umriss hinaus.");
      }
      function aufgeben() {
        if (phase !== "legen") return;
        phase = "fertig"; zeigeLoesung = true;
        if (halt) { halt = null; modus = "fach"; }      // the piece in the hand goes back, so the menu does not hide the solution
        var b = belegtOhne(null), drin = Object.keys(b).filter(function (q) { return ziel[q] && b[q]; }).length;
        fertig({ richtig: false, anteil: Math.min(0.8, drin / zielN), info: { stufe: api.stufe, teile: nT },
          erklaerung: "So hätte es gepasst (siehe Leinwand). Es gibt oft mehrere Lösungen. Tipp: Fang mit dem grössten Teil oder mit einer Ecke an." + (p.extra ? " Ein Teil war zu viel." : "") });
      }

      api.taste(function (key, e) {
        if (phase !== "legen") return;
        if (modus === "fach") {
          var alt = cur;
          if (key === "ArrowDown") cur = cur === nT ? nT : Math.min(nT, cur + spT >= nT ? nT : cur + spT);
          else if (key === "ArrowUp") cur = cur === nT ? Math.max(0, nT - 1) : Math.max(0, cur - spT);
          else if (key === "ArrowRight" && spT > 1 && cur < nT) cur = Math.min(nT - 1, cur + 1);
          else if (key === "ArrowLeft" && spT > 1 && cur < nT) cur = Math.max(0, cur - 1);
          if (cur !== alt) api.ton("tick");
          else if (key === " " && !e.repeat) { if (cur === nT) aufgeben(); else nimm(cur); }
          return;
        }
        if (modus === "halten") {
          if (key === " ") { if (!e.repeat) { modus = "menu"; mi = 0; api.ton("tick"); } return; }
          if (key === "ArrowLeft") halt.x--; else if (key === "ArrowRight") halt.x++; else if (key === "ArrowUp") halt.y--; else if (key === "ArrowDown") halt.y++;
          klemme(); return;
        }
        if (modus === "menu") {
          if (key === "ArrowLeft") { mi = Math.max(0, mi - 1); api.ton("tick"); }
          else if (key === "ArrowRight") { mi = Math.min(menu.length - 1, mi + 1); api.ton("tick"); }
          else if (key === "ArrowUp" || key === "ArrowDown") { modus = "halten"; }
          else if (key === " " && !e.repeat) { var a = menu[mi]; if (a === "Drehen" || a === "Spiegeln") aktion(a); else aktion(a); }
        }
      });
      api.tipp(function (x, y) {
        if (phase !== "legen") return;
        /* tray */
        for (var i = 0; i < nT; i++) { var sl = slot(i); if (api.drin(x, y, sl.x, sl.y, sl.w, sl.h)) { cur = i; if (halt) zurueck(); nimm(i); return; } }
        if (api.drin(x, y, loesKnopf.x, loesKnopf.y, loesKnopf.w, loesKnopf.h)) { cur = nT; aufgeben(); return; }
        /* menu */
        if (halt) for (var m = 0; m < menu.length; m++) if (api.drin(x, y, bx + m * mw + 4, my, mw - 8, 48)) { mi = m; aktion(menu[m]); return; }
        /* board */
        var cx = Math.floor((x - bx) / cs), cy = Math.floor((y - by) / cs);
        if (cx < 0 || cy < 0 || cx >= G || cy >= G) return;
        if (halt) { halt.x = cx; halt.y = cy; modus = "halten"; klemme(); return; }
        var b = belegtOhne(null), t = b[k(cx, cy)];
        if (t) { cur = teile.indexOf(t); nimm(cur); }
      });
      if (api.auto) {
        var plan = teile.filter(function (t) { return !t.extra; }), gut = api.trifft();
        if (!gut) plan = plan.slice(0, 1);
        (function schritt() {
          if (phase !== "legen") return;
          var t = plan.shift();
          if (!t) { if (!gut) aufgeben(); return; }
          var i = teile.indexOf(t); cur = i; nimm(i);
          t.d = t.sol.d; t.s = t.sol.s; halt.x = t.sol.x; halt.y = t.sol.y;
          api.warte(250, function () { hinlegen(); api.warte(250, schritt); });
        })();
      }

      function malTeil(z, x0, y0, s, farbe, alpha, warn) {
        var ctx = api.ctx;
        ctx.save(); ctx.globalAlpha = alpha === undefined ? 1 : alpha;
        z.forEach(function (q) {
          var x = x0 + q[0] * s, y = y0 + q[1] * s;
          ctx.fillStyle = farbe; api.rund(x + 2, y + 2, s - 4, s - 4, s * 0.16); ctx.fill();
          ctx.lineWidth = 3; ctx.strokeStyle = warn && warn(q) ? "#C0392B" : CHOC; ctx.stroke();
          ctx.fillStyle = "rgba(255,255,255,0.3)"; ctx.beginPath(); ctx.ellipse(x + s * 0.32, y + s * 0.3, s * 0.14, s * 0.08, -0.5, 0, 7); ctx.fill();
        });
        ctx.restore();
      }

      api.zeichne(function (ctx, now) {
        api.hintergrund(ATELIER, 0.6);
        /* the canvas with the outline */
        api.karte(bx - 12, by - 12, G * cs + 24, G * cs + 24, { fill: "#FFFDF6", rand: "#B8860B", dicke: 8, radius: 8 });
        for (var gx = 0; gx < G; gx++) for (var gy = 0; gy < G; gy++) {
          var x = bx + gx * cs, y = by + gy * cs;
          if (ziel[k(gx, gy)]) { ctx.fillStyle = "#6E4A38"; ctx.fillRect(x, y, cs, cs); if (p.gitter) { ctx.strokeStyle = "rgba(255,246,225,0.35)"; ctx.lineWidth = 1.5; ctx.strokeRect(x + 1, y + 1, cs - 2, cs - 2); } }
          else { ctx.fillStyle = "rgba(58,29,18,0.12)"; ctx.beginPath(); ctx.arc(x + cs / 2, y + cs / 2, 2.5, 0, 7); ctx.fill(); }
        }
        if (zeigeLoesung) bau.loesung.forEach(function (w, i) { malTeil(w.l, bx + w.x * cs, by + w.y * cs, cs, FARBEN[i % FARBEN.length], 0.55); });
        teile.forEach(function (t) { if (t.liegt) malTeil(zellen(t), bx + t.liegt[0] * cs, by + t.liegt[1] * cs, cs, t.farbe, 1, function (q) { return !ziel[k(t.liegt[0] + q[0], t.liegt[1] + q[1])]; }); });
        if (halt) {
          var b = belegtOhne(halt.t);
          malTeil(zellen(halt.t), bx + halt.x * cs, by + halt.y * cs, cs, halt.t.farbe, api.ruhig ? 0.85 : 0.7 + 0.15 * Math.sin(now / 200), function (q) { return b[k(halt.x + q[0], halt.y + q[1])]; });
          menu.forEach(function (m, i) { api.knopf(bx + i * mw + 4, my, mw - 8, 48, m, { fokus: modus === "menu" && mi === i, size: 18 }); });
        } else if (phase === "legen") api.text(api.hilfe ? "Nimm rechts ein Teil (Leertaste oder antippen)." : "Wähl rechts ein Teil.", bx + G * cs / 2, my + 24, { size: 19, platte: true });
        /* the tray */
        api.text("Fach", fx + fw / 2, fy - 18, { size: 20, font: "display" });
        /* painted mosaic pieces as a little decoration beside the tray title */
        api.bildMalen("images/knobel/dinge/tangram-4.webp", fx + fw / 2 - 66, fy - 32, 26, 26);
        api.bildMalen("images/knobel/dinge/tangram-1.webp", fx + fw / 2 + 40, fy - 32, 26, 26);
        teile.forEach(function (t, i) {
          var sl = slot(i), fokus = modus === "fach" && cur === i && phase === "legen";
          api.karte(sl.x, sl.y, sl.w, sl.h, { fill: t.liegt ? "#EDE3CC" : halt && halt.t === t ? "#FFF0C2" : "#FFFFFF", fokus: fokus, radius: 12 });
          var z = zellen(t), w = 1 + Math.max.apply(null, z.map(function (q) { return q[0]; })), h = 1 + Math.max.apply(null, z.map(function (q) { return q[1]; }));
          var s = Math.min((sl.h - 14) / h, (spT > 1 ? sl.w - 20 : 150) / w, 30), ox = sl.x + (spT > 1 ? (sl.w - w * s) / 2 : 18), oy = sl.y + (sl.h - h * s) / 2;
          malTeil(z, ox, oy, s, t.farbe, t.liegt ? 0.45 : 1);
          if (spT === 1) api.text(t.liegt ? "liegt" : halt && halt.t === t ? "in der Hand" : "im Fach", sl.x + sl.w - 60, sl.y + sl.h / 2, { size: 16, farbe: "#7A5A48" });
          else if (t.liegt) api.form("stern", sl.x + sl.w - 12, sl.y + 12, 9, "#F2B632", { dicke: 2 });
        });
        if (phase === "legen") api.knopf(loesKnopf.x, loesKnopf.y, loesKnopf.w, loesKnopf.h, "Lösung zeigen", { fokus: modus === "fach" && cur === nT, size: 18 });
        if (p.extra && phase === "legen") api.text("Ein Teil ist zu viel!", fx + fw / 2, loesKnopf.y + 66, { size: 16, farbe: "#7A5A48" });
        api.figur("dough-vinci", 735, 598, 95, { src: "images/spiel/dv/dv-idee.webp" });
        if (meldung && now < meldungBis) api.text(meldung, bx + G * cs / 2, by + 8, { size: 19, max: 360, platte: true });
      });
      api.sag(api.hilfe ? "Nimm ein Teil aus dem Fach, schieb es auf den dunklen Umriss und leg es hin. Füll den ganzen Umriss." : "Füll den dunklen Umriss mit den Teilen.");
    },

    auswertung: function (stats) {
      var gut = stats.versuche.filter(function (r) { return r.richtig; });
      var meiste = gut.reduce(function (m, r) { return Math.max(m, r.info.teile); }, 0);
      return {
        zeilen: [gut.length + " von " + stats.n + " Meisterwerken ganz zusammengesetzt."],
        bestes: meiste ? { wert: meiste, text: "Grösstes Mosaik: " + meiste + " Teile", hoeher: true } : null
      };
    }
  });
  BC.spiele.meisterwerk.test = { bauen: bauen };   // for checks
})();
