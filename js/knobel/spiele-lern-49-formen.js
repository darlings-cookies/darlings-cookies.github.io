/* =====================================================================
   Schulzimmer · Mathe · Spiel 49: «Formen und Körper»
   Formen: Quadrat, Rechteck, Dreieck, Viereck, Fünfeck, Sechseck,
   Halbkreis, Kreis benennen oder finden. Körper: Würfel, Quader,
   Zylinder, Kugel erkennen und ihre Eigenschaften (Flächen, Kanten,
   Ecken). Nur tippen oder Pfeiltasten und Leertaste.
   ===================================================================== */
(function () {
  "use strict";
  var BC = window.Knobelfabrik, KM = window.KnobelMathe;
  if (!BC || !KM) return;

  var FORMEN = ["Quadrat", "Rechteck", "Dreieck", "Viereck", "Fünfeck", "Sechseck", "Halbkreis", "Kreis"];
  var BASIS = ["Quadrat", "Rechteck", "Dreieck", "Kreis"];
  /* names that are ALSO true for a shape (a square is a rectangle and a quadrilateral): never offered as «wrong» */
  var AUCH = { Quadrat: ["Rechteck", "Viereck"], Rechteck: ["Viereck"] };
  var WAS = {
    Quadrat: "Ein Quadrat hat vier gleich lange Seiten und vier rechte Winkel.",
    Rechteck: "Ein Rechteck hat vier rechte Winkel. Die gegenüberliegenden Seiten sind gleich lang.",
    Dreieck: "Ein Dreieck hat drei Ecken und drei Seiten.",
    Viereck: "Ein Viereck hat vier Ecken und vier Seiten. Die Seiten müssen nicht gleich lang sein.",
    "Fünfeck": "Ein Fünfeck hat fünf Ecken und fünf Seiten.",
    Sechseck: "Ein Sechseck hat sechs Ecken und sechs Seiten.",
    Halbkreis: "Ein Halbkreis ist ein halber Kreis: eine runde und eine gerade Seite.",
    Kreis: "Ein Kreis ist ganz rund und hat keine Ecken."
  };
  var KOERPER = ["Würfel", "Quader", "Zylinder", "Kugel"];
  /* statements about bodies: which bodies fit (the user's class topic: Flächen, Kanten, Ecken) */
  var AUSSAGEN = [
    { t: "Welcher Körper hat nur eine Fläche?", ja: ["Kugel"], denk: "Die Kugel hat nur eine einzige, gebogene Fläche." },
    { t: "Welcher Körper hat kreisförmige Kanten?", ja: ["Zylinder"], denk: "Beim Zylinder treffen die runden Flächen oben und unten auf die gebogene Fläche: zwei kreisförmige Kanten." },
    { t: "Welcher Körper hat nur Quadrate als Flächen?", ja: ["Würfel"], denk: "Der Würfel hat sechs gleich grosse Quadrate als Flächen." },
    { t: "Welcher Körper hat weder Kanten noch Ecken?", ja: ["Kugel"], denk: "Die Kugel ist überall rund: keine Kante, keine Ecke." },
    { t: "Welche Körper haben 12 Kanten?", ja: ["Würfel", "Quader"], denk: "Würfel und Quader haben je 12 Kanten und 8 Ecken." },
    { t: "Welche Körper haben 8 Ecken?", ja: ["Würfel", "Quader"], denk: "Würfel und Quader haben je 8 Ecken." },
    { t: "Welche Körper haben keine Ecken?", ja: ["Zylinder", "Kugel"], denk: "Zylinder und Kugel haben keine Ecken. Der Zylinder hat aber zwei runde Kanten." },
    { t: "Welche Körper haben 6 Flächen?", ja: ["Würfel", "Quader"], denk: "Würfel und Quader haben je 6 Flächen." },
    { t: "Welche Körper können rollen?", ja: ["Zylinder", "Kugel"], denk: "Zylinder und Kugel haben gebogene Flächen, darum rollen sie." },
    { t: "Welche Körper haben gerade Kanten?", ja: ["Würfel", "Quader"], denk: "Nur Würfel und Quader haben gerade Kanten." }
  ];

  /* ---------- drawing shapes ---------- */
  function polygon(ctx, pts) { ctx.beginPath(); pts.forEach(function (p, i) { if (i) ctx.lineTo(p[0], p[1]); else ctx.moveTo(p[0], p[1]); }); ctx.closePath(); }
  function dreh(pts, cx, cy, w) { var c = Math.cos(w), s = Math.sin(w); return pts.map(function (p) { var x = p[0] - cx, y = p[1] - cy; return [cx + x * c - y * s, cy + x * s + y * c]; }); }
  /* a shape description (random, made once per task) */
  function formMachen(name, R, gedreht, unregel) {
    var w = gedreht ? R.rnd() * Math.PI * 2 : 0, f = { name: name, w: w, pts: null };
    function n(k, start) { var l = []; for (var i = 0; i < k; i++) { var a = start + i / k * Math.PI * 2, r = unregel ? 0.78 + R.rnd() * 0.3 : 1; l.push([Math.cos(a) * r, Math.sin(a) * r]); } return l; }
    if (name === "Quadrat") f.pts = [[-0.75, -0.75], [0.75, -0.75], [0.75, 0.75], [-0.75, 0.75]];
    else if (name === "Rechteck") { var q = 0.42 + R.rnd() * 0.15; f.pts = [[-1, -q], [1, -q], [1, q], [-1, q]]; }
    else if (name === "Dreieck") f.pts = unregel ? [[-1, 0.7], [0.4 + R.rnd() * 0.6, 0.7], [-0.6 + R.rnd() * 1.4, -0.9]] : n(3, -Math.PI / 2);
    else if (name === "Viereck") f.pts = [[-0.9 + R.rnd() * 0.3, -0.6 - R.rnd() * 0.3], [0.5 + R.rnd() * 0.4, -0.8 + R.rnd() * 0.2], [0.9 - R.rnd() * 0.15, 0.4 + R.rnd() * 0.5], [-0.6 + R.rnd() * 0.35, 0.8 - R.rnd() * 0.15]];
    else if (name === "Fünfeck") f.pts = n(5, -Math.PI / 2);
    else if (name === "Sechseck") f.pts = n(6, 0);
    return f;
  }
  function formMalen(api, f, cx, cy, r, farbe) {
    var ctx = api.ctx;
    ctx.save(); ctx.lineWidth = 4; ctx.strokeStyle = "#3A1D12"; ctx.fillStyle = farbe || "#8FC1E3";
    if (f.name === "Kreis") { ctx.beginPath(); ctx.arc(cx, cy, r * 0.85, 0, Math.PI * 2); }
    else if (f.name === "Halbkreis") { ctx.beginPath(); ctx.arc(cx, cy + r * 0.3, r * 0.95, Math.PI + f.w, f.w); ctx.closePath(); }
    else polygon(ctx, dreh(f.pts.map(function (p) { return [cx + p[0] * r, cy + p[1] * r]; }), cx, cy, f.w));
    ctx.fill(); ctx.stroke(); ctx.restore();
  }
  /* bodies, drawn with a little depth */
  function koerperMalen(api, name, cx, cy, r, liegend) {
    var ctx = api.ctx, d = r * 0.35;
    ctx.save(); ctx.lineWidth = 3.5; ctx.strokeStyle = "#3A1D12"; ctx.lineJoin = "round";
    function quader(w, h) {
      var x = cx - w / 2 - d / 2, y = cy - h / 2 + d / 2;
      polygon(ctx, [[x, y], [x + d, y - d], [x + w + d, y - d], [x + w, y]]); ctx.fillStyle = "#F7D9A8"; ctx.fill(); ctx.stroke();
      polygon(ctx, [[x + w, y], [x + w + d, y - d], [x + w + d, y + h - d], [x + w, y + h]]); ctx.fillStyle = "#D99A4E"; ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.rect(x, y, w, h); ctx.fillStyle = "#F2B632"; ctx.fill(); ctx.stroke();
    }
    if (name === "Würfel") quader(r * 1.2, r * 1.2);
    else if (name === "Quader") { if (liegend) quader(r * 1.7, r * 0.8); else quader(r * 0.85, r * 1.55); }
    else if (name === "Zylinder") {
      var w = r * 1.1, h = r * 1.5, e = r * 0.25;
      if (liegend) { w = r * 1.6; h = r * 1.0; }
      var top = cy - h / 2, bot = cy + h / 2;
      ctx.beginPath(); ctx.moveTo(cx - w / 2, top); ctx.lineTo(cx - w / 2, bot); ctx.ellipse(cx, bot, w / 2, e, 0, Math.PI, 0, true); ctx.lineTo(cx + w / 2, top); ctx.closePath();
      ctx.fillStyle = "#8FC1E3"; ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(cx, top, w / 2, e, 0, 0, Math.PI * 2); ctx.fillStyle = "#C9E2F4"; ctx.fill(); ctx.stroke();
    } else {
      var g = ctx.createRadialGradient(cx - r * 0.35, cy - r * 0.35, r * 0.1, cx, cy, r);
      g.addColorStop(0, "#FFD6DE"); g.addColorStop(1, "#E46B8E");
      ctx.beginPath(); ctx.arc(cx, cy, r * 0.95, 0, Math.PI * 2); ctx.fillStyle = g; ctx.fill(); ctx.stroke();
      ctx.setLineDash([6, 6]); ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(cx, cy, r * 0.95, r * 0.28, 0, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.restore();
  }

  /* ---------- the task generator ---------- */
  function aufgabe(p, variante, R) {
    var st = p.st;
    if (variante === "koerper") {
      var modus = st <= 1 ? "name" : st === 2 ? "eins" : st === 3 ? "mehr" : R.wahl(["name", "eins", "mehr"]);
      if (modus === "name") {
        var k = R.wahl(KOERPER);
        return { art: "koerper", modus: "name", ziel: k, liegend: st >= 1 && R.rnd() < 0.5, optionen: R.mischen(KOERPER.slice()), richtig: [k],
                 frage: "Wie heisst dieser Körper?", denk: { "Würfel": "Der Würfel: 6 gleich grosse Quadrate.", Quader: "Der Quader: 6 Rechtecke, je zwei gegenüber gleich gross.", Zylinder: "Der Zylinder: oben und unten ein Kreis, dazwischen eine gebogene Fläche.", Kugel: "Die Kugel ist überall rund." }[k] };
      }
      var liste = AUSSAGEN.filter(function (a) { return modus === "eins" ? a.ja.length === 1 : true; }), a = R.wahl(liste);
      return { art: "koerper", modus: a.ja.length > 1 ? "mehr" : "eins", frage: a.t, optionen: KOERPER.slice(), richtig: a.ja.slice(), denk: a.denk };
    }
    var set = st === 0 ? BASIS : FORMEN, gedreht = st >= 2, unregel = st >= 3;
    var finden = st >= 2 && R.rnd() < (st >= 4 ? 0.5 : 0.35);
    var ziel = R.wahl(set), weg = (AUCH[ziel] || []).concat([ziel]);
    if (finden) {
      /* «Wo ist das …?»: four shapes, only one has that name */
      var andere = R.mischen(set.filter(function (x) { return weg.indexOf(x) === -1 && !(AUCH[x] && AUCH[x].indexOf(ziel) !== -1); })).slice(0, 3);
      var namen = R.mischen(andere.concat([ziel]));
      return { art: "form", modus: "finden", frage: "Wo ist " + (ziel === "Halbkreis" || ziel === "Kreis" ? "der " : "das ") + ziel + "?",
               formen: namen.map(function (nm) { return formMachen(nm, R, gedreht, unregel); }), optionen: namen, richtig: [ziel], denk: WAS[ziel] };
    }
    var opt = R.mischen(FORMEN.filter(function (x) { return weg.indexOf(x) === -1; })).slice(0, 3).concat([ziel]);
    return { art: "form", modus: "name", frage: "Wie heisst diese Form?", form: formMachen(ziel, R, gedreht, unregel), optionen: R.mischen(opt), richtig: [ziel], denk: WAS[ziel] };
  }
  KM.gen = KM.gen || {};
  KM.gen.formen = aufgabe;

  BC.spiel({
    id: "formen",
    fokus: "Formen und Körper erkennen",
    intro: ["Im Schulzimmer liegen lauter Formen und Körper herum.", "Kennst du ihre Namen? Und weisst du, wie viele Ecken sie haben?"],
    anleitung: ["Tipp auf die richtige Antwort.", "Oder: Pfeiltasten wählen, Leertaste nimmt."],
    varianten: [{ id: "formen", name: "Formen" }, { id: "koerper", name: "Körper" }],
    stufen: BC.leiter({ st: 0 }, [{ st: 1 }, { st: 2 }, { st: 3 }, { st: 4 }]),
    tasten: { pfeile: false, leer: false },
    bilder: ["images/knobel/schulzimmer/zimmer.webp"],

    versuch: function (api, p, fertig) {
      var A = aufgabe(p, api.variante || "formen", api), mehr = A.modus === "mehr";
      var n = A.optionen.length, fokus = 0, gewaehlt = [], phase = "wahl", ab = 0, ok = false;
      var bilderOben = A.modus === "finden" || A.art === "koerper" && A.modus !== "name";   // tap the pictures
      var anzahl = n + (mehr ? 1 : 0);                                                         // + «Prüfen»
      api.sag(mehr ? A.frage + " Tipp alle an, dann «Prüfen»." : A.frage);

      function feld(i) {
        if (i === n) return { x: 300, y: 488, w: 200, h: 70 };                                   // «Prüfen»
        if (bilderOben) return { x: 40 + i * 185, y: mehr ? 236 : 172, w: 165, h: mehr ? 230 : 300 };
        return { x: 40 + i * 185, y: 470, w: 165, h: 92 };
      }
      function nimm(i) {
        if (phase !== "wahl") return;
        if (mehr && i < n) { var k = gewaehlt.indexOf(i); if (k === -1) gewaehlt.push(i); else gewaehlt.splice(k, 1); api.ton("pop"); return; }
        if (mehr && !gewaehlt.length) { api.ton("tick"); return; }
        var wahl = mehr ? gewaehlt.map(function (j) { return A.optionen[j]; }) : [A.optionen[i]];
        if (!mehr) gewaehlt = [i];
        var gut = A.richtig.filter(function (r) { return wahl.indexOf(r) !== -1; }).length, falsch = wahl.length - gut;
        ok = gut === A.richtig.length && !falsch;
        phase = "zu"; ab = api.jetzt(); KM.serie = ok ? KM.serie + 1 : 0; api.ton(ok ? "gut" : "sanft");
        var anteil = mehr ? Math.max(0, (gut - falsch) / A.richtig.length) : (ok ? 1 : 0);
        api.warte(ok ? 700 : 400, function () {
          fertig({ richtig: ok, anteil: anteil, info: { modus: A.modus }, pause: ok ? 600 : 2400, erklaerung: ok ? "" : A.denk,
                   text: ok && KM.serie >= 3 && KM.serie % 3 === 0 ? KM.serie + " richtig hintereinander!" : undefined });
        });
      }
      api.taste(function (key, e) {
        if (phase !== "wahl") return;
        if (key === " ") { if (!e.repeat) nimm(fokus); return; }
        var a = fokus;
        if (key === "ArrowLeft" && fokus > 0) fokus--; else if (key === "ArrowRight" && fokus < anzahl - 1) fokus++;
        else if (key === "ArrowDown" && mehr) fokus = n; else if (key === "ArrowUp" && mehr && fokus === n) fokus = 0;
        if (a !== fokus) api.ton("tick");
      });
      api.tipp(function (x, y) {
        if (phase !== "wahl") return;
        for (var i = 0; i < anzahl; i++) { var f = feld(i); if (api.drin(x, y, f.x, f.y, f.w, f.h)) { fokus = i; nimm(i); return; } }
      });
      if (api.auto) api.warte(600, function () {
        var r = A.richtig.map(function (nm) { return A.optionen.indexOf(nm); });
        if (!api.trifft()) r = [(r[0] + 1) % n];
        if (mehr) { r.forEach(function (j) { nimm(j); }); api.warte(300, function () { nimm(n); }); } else nimm(r[0]);
      });

      api.zeichne(function (ctx, now) {
        api.hintergrund("images/knobel/schulzimmer/zimmer.webp", 0.6);
        api.karte(40, 36, 720, mehr ? 180 : 110, { fill: "#FFFDF5", radius: 20 });
        api.text(A.frage, 400, mehr ? 88 : 91, { size: 30, font: "display", max: 680 });
        if (mehr) api.text("Es können mehrere sein.", 400, 140, { size: 20 });
        if (!bilderOben) {
          var bx = 400, by = 308;
          api.karte(250, 160, 300, 296, { fill: "rgba(255,253,245,0.92)", radius: 24, schatten: false });
          if (A.art === "form") formMalen(api, A.form, bx, by, 115, "#8FC1E3");
          else koerperMalen(api, A.ziel, bx, by, 105, A.liegend);
        }
        for (var i = 0; i < n; i++) {
          var f = feld(i), an = phase === "wahl" && fokus === i, sel = gewaehlt.indexOf(i) !== -1;
          var nm = A.optionen[i], istRichtig = A.richtig.indexOf(nm) !== -1;
          var fill = phase === "zu" ? (istRichtig ? "#DFF2C8" : sel ? "#FFDDBE" : "#FFFFFF") : sel ? "#FFF0C2" : "#FFFFFF";
          api.karte(f.x, f.y, f.w, f.h, { fill: fill, fokus: an, radius: 16 });
          if (bilderOben) {
            if (A.art === "form") formMalen(api, A.formen[i], f.x + f.w / 2, f.y + f.h / 2, 62, "#8FC1E3");
            else { koerperMalen(api, nm, f.x + f.w / 2, f.y + f.h / 2 - 14, 52, false); api.text(nm, f.x + f.w / 2, f.y + f.h - 22, { size: 20 }); }
          } else api.text(nm, f.x + f.w / 2, f.y + f.h / 2 + 2, { size: 26, font: "display", max: f.w - 14 });
          if (sel && mehr) api.form("stern", f.x + f.w - 18, f.y + 18, 12, "#F2B632", { dicke: 2 });
          if (phase === "zu" && istRichtig) api.form("stern", f.x + 18, f.y + 18, 12, "#7BC86C", { dicke: 2 });
        }
        if (mehr) api.knopf(300, 488, 200, 70, "Prüfen", { fokus: phase === "wahl" && fokus === n, size: 26, fill: "#F2B632" });
        if (phase === "zu" && ok) KM.funkeln(api, 400, 120, ab, now);
        if (phase === "zu" && !ok && !mehr && !bilderOben) KM.richtigIst(api, "Richtig ist: " + A.richtig[0], 400, 452);
      });
    },

    auswertung: function (stats) {
      var gut = stats.versuche.filter(function (r) { return r.richtig; }).length;
      return { zeilen: [gut + " von " + stats.n + " Fragen richtig beantwortet."] };
    }
  });
})();
