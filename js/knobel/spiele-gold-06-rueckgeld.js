/* =====================================================================
   Knobelfabrik · Raum 1 (Gold Standard) · Spiel 6: «Passendes Rückgeld»
   An der Kasse des Cafés: zuerst genau bezahlen (das Total steht oben),
   dann Rückgeld geben. Das Rückgeld rechnet das Kind selbst aus (bezahlt
   minus Total), es wird nie verraten. Später mit möglichst wenigen
   Münzen, oder wenn in der Kasse nicht mehr alles da ist. Mit
   echten Schweizer Münzen und Noten (5, 10, 20, 50 Rappen; 1, 2, 5
   Franken; Noten zu 10, 20, 50 Franken). Ohne Uhr: Die Schwierigkeit
   steckt nur in den Zahlen und in der Aufgabe, nie in der Zeit.
   Schwierigkeit (eine Änderung pro Stufe): Rappen-Schritte (ganze Franken,
   50, 10, 5 Rappen), Betrag bis 5, 10, 20, 50 Franken, Aufgabenart,
   Zwischensumme sichtbar oder nicht.
   ===================================================================== */
(function () {
  "use strict";
  var BC = window.Knobelfabrik;
  var D = "images/spiel/gs/dinge/";
  var GELD = [5, 10, 20, 50, 100, 200, 500, 1000, 2000, 5000];
  var MM = { 5: 17, 10: 19, 20: 21, 50: 18, 100: 23, 200: 27, 500: 31 };   // coin sizes like the real ones
  var NOTE = { 1000: "#F4C542", 2000: "#E46B5D", 5000: "#79B26B" };
  var WAREN = [
    { name: "Gipfeli", src: D + "d-croissant.webp" }, { name: "Kakao", src: D + "d-kakao.webp" },
    { name: "Limonade", src: D + "d-limonade.webp" }, { name: "Cappuccino", src: D + "d-cappuccino.webp" },
    { name: "Keks", src: D + "d-keks.webp" }, { name: "Brötchen", src: D + "broetchen.webp" },
    { name: "Kuchenstück", src: D + "kuchen.webp", mittel: true }, { name: "Pancakes", src: D + "d-pancakes.webp", mittel: true },
    { name: "Suppe", src: D + "suppe.webp", mittel: true }, { name: "Smoothie", src: D + "smoothie.webp", mittel: true },
    { name: "Frühstück", src: D + "d-fruehstueck.webp", mittel: true },
    { name: "Etagere", src: D + "st-etagere.webp", gross: true }, { name: "Keksbox", src: D + "d-box.webp", gross: true },
    { name: "Tomatenkiste", src: D + "d-kiste.webp", gross: true }, { name: "Lebkuchen", src: D + "deko-lebkuchen.webp" }
  ];
  function passend(api, s, maxW, size) {
    var c = api.ctx, f = api.gross ? 1.12 : 1, sz = size;
    c.save();
    for (; sz > 10; sz--) { c.font = "700 " + (sz * f) + "px Andika, Verdana, sans-serif"; if (c.measureText(s).width <= maxW) break; }
    c.restore(); return sz;
  }
  function mit(v) { return v >= 1000 ? "einer " + (v / 100) + "-Franken-Note" : "einem " + (v / 100) + "-Franken-Stück"; }
  var GAESTE = [{ id: "choc-noir", name: "Choc Noir" }, { id: "dough-vinci", name: "Dough Vinci" }, { id: "biscoff-break", name: "Biscoff" },
    { id: "the-sweetheart", name: "Sweetheart" }, { id: "charming-churro", name: "Charming Churro" }];

  function fr(rp) { return "Fr. " + Math.floor(rp / 100) + "." + ("0" + (rp % 100)).slice(-2); }
  function name(v) { return v >= 100 ? (v / 100) + " Fr." : v + " Rp"; }
  function kopf(api, id, x, y, h) {
    if (id === "the-sweetheart") { api.bildMalen("images/the-sweetheart.webp", x - h / 2, y - h / 2, h, h); return; }   // he has no head strip
    var b = api.bild("images/spiel/sh/" + id + "-kopf.webp"); if (!api.bereit(b)) return;
    var fw = b.naturalWidth / 4, w = h * fw / b.naturalHeight;
    api.ctx.drawImage(b, 0, 0, fw, b.naturalHeight, x - w / 2, y - h / 2, w, h);
  }
  /* the fewest coins and notes for an amount, with limited counts (null = unlimited) */
  function wenigste(betrag, sorten, anzahl) {
    var ds = sorten.slice().sort(function (x, y) { return y - x; }), best = null;
    function suche(i, rest, used) {
      if (rest === 0) { if (!best || used.length < best.length) best = used.slice(); return; }
      if (i >= ds.length) return;
      if (best && used.length + Math.ceil(rest / ds[i]) >= best.length) return;
      var v = ds[i], max = Math.min(Math.floor(rest / v), anzahl ? anzahl[v] : 999);
      for (var k = max; k >= 0; k--) {
        for (var j = 0; j < k; j++) used.push(v);
        suche(i + 1, rest - k * v, used);
        used.length -= k;
      }
    }
    suche(0, betrag, []);
    return best;
  }
  /* bounded solvability check: is there any way with these counts? (counts ≤ 4, small search) */
  function moeglich(betrag, sorten, anzahl) {
    var geht = {}; geht[0] = true;
    sorten.forEach(function (v) {
      var neu = {};
      Object.keys(geht).forEach(function (a) { for (var k = 0; k <= anzahl[v]; k++) { var b = Number(a) + k * v; if (b <= betrag) neu[b] = true; } });
      geht = neu;
    });
    return !!geht[betrag];
  }

  function nav(api, n, sp, nk) {
    var o = { i: 0 };
    o.bewege = function (k) {
      var a = o.i, rows = Math.ceil(n / sp);
      if (o.i < n) {
        var r = Math.floor(o.i / sp), c = o.i % sp;
        if (k === "ArrowRight" && c < sp - 1 && o.i + 1 < n) o.i++;
        else if (k === "ArrowLeft" && c > 0) o.i--;
        else if (k === "ArrowUp" && r > 0) o.i -= sp;
        else if (k === "ArrowDown") o.i = o.i + sp < n ? o.i + sp : n;
      } else {
        var j = o.i - n;
        if (k === "ArrowRight" && j < nk - 1) o.i++;
        else if (k === "ArrowLeft" && j > 0) o.i--;
        else if (k === "ArrowUp") o.i = Math.min(n - 1, (rows - 1) * sp + Math.min(j, sp - 1));
      }
      if (o.i !== a) api.ton("tick");
      return o.i !== a;
    };
    return o;
  }

  BC.spiel({
    id: "rueckgeld",
    fokus: "Mit Geld rechnen und geschickt zusammenstellen",
    intro: ["«Willkommen an meiner Kasse! Hier wird genau gezählt, auf den Rappen.»",
            "«Mal bezahlst du genau, mal rechnest du das Rückgeld aus. Lass dir Zeit, eine Uhr gibt es hier nicht.»"],
    anleitung: ["Wähl Münzen und Noten aus der Kasse: Pfeiltasten und Leertaste, oder tippen.", "Mit «Eins zurück» nimmst du die letzte wieder weg. Stimmt alles? Dann «Fertig»."],
    stufen: BC.leiter({ art: "genau", max: 5, raster: 100, summe: 1 }, [
      { raster: 50 }, { max: 10 }, { art: "rueckgeld" }, { raster: 10 }, { summe: 0 }, { max: 20 },
      { art: "wenige" }, { raster: 5 }, { max: 50 }, { art: "knapp" }
    ]),
    runde: { versuche: 6 },
    ueben: { versuche: 2 },
    tasten: { pfeile: "alle", leer: "Nehmen" },

    versuch: function (api, p, fertig) {
      var gast = api.wahl(GAESTE), art = p.art;
      /* the price: a multiple of the step, split into 1–3 things */
      var maxRp = p.max * 100, schritt = p.raster;
      var preis = api.zahl(Math.max(1, Math.ceil((art === "genau" ? 100 : 150) / schritt)), Math.floor((maxRp - (art === "genau" ? 0 : schritt)) / schritt)) * schritt;
      var bezahlt = 0;
      if (art !== "genau") {
        var hoeher = [200, 500, 1000, 2000, 5000].filter(function (v) { return v > preis && v <= Math.max(maxRp, 1000) * 1; });
        bezahlt = hoeher.length ? api.wahl(hoeher.slice(0, 2)) : preis + 1000;
      }
      var betrag = art === "genau" ? preis : bezahlt - preis;
      /* split the total into 1–3 things with believable prices (big totals: big things like a cake) */
      var teile = preis < 300 ? 1 : preis < 1500 ? api.zahl(1, 2) : api.zahl(2, 3), preise = [], rest = preis;
      for (var t = 0; t < teile - 1; t++) {
        var anteilT = rest / (teile - t), pz = Math.round(anteilT * (0.7 + api.rnd() * 0.6) / schritt) * schritt;
        pz = Math.max(schritt, Math.min(rest - schritt * (teile - 1 - t), pz)); preise.push(pz); rest -= pz;
      }
      preise.push(rest);
      var genutzt = {};
      var waren = preise.map(function (pr) {
        var liste = pr <= 650 ? WAREN.filter(function (w) { return !w.gross && !w.mittel; }) : pr <= 1600 ? WAREN.filter(function (w) { return w.mittel; }) : WAREN.filter(function (w) { return w.gross; });
        var frei = liste.filter(function (w) { return !genutzt[w.name]; }); var w = api.wahl(frei.length ? frei : liste); genutzt[w.name] = 1; return w;
      });
      /* what is in the till */
      /* change: everything smaller than what was paid, so the till does not give away how big the change is */
      var sorten = GELD.filter(function (v) { return v >= p.raster && (art === "genau" ? v <= Math.max(betrag, p.raster) : v < bezahlt); });
      if (sorten.indexOf(p.raster) === -1) sorten.unshift(p.raster);
      sorten = sorten.filter(function (v) { return v >= 5; });
      if (p.raster === 100) sorten = sorten.filter(function (v) { return v >= 100; });
      if (p.raster === 50) sorten = sorten.filter(function (v) { return v >= 50; });
      if (p.raster === 10) sorten = sorten.filter(function (v) { return v >= 10; });
      var anzahl = null;
      if (art === "knapp") {
        for (var v = 0; v < 40; v++) {
          anzahl = {}; sorten.forEach(function (s) { anzahl[s] = api.zahl(0, 3); });
          var ideal = wenigste(betrag, sorten, null), fehlt = ideal && ideal.some(function (s) { return !anzahl[s]; });
          if (fehlt && moeglich(betrag, sorten, anzahl)) break;
          anzahl = null;
        }
        if (!anzahl) art = "wenige";            // could not make a fair "something is missing" till: plain task
      }
      var minimal = wenigste(betrag, sorten, anzahl);

      var phase = "wahl", gewaehlt = [], loesungZeigen = false;
      var KN = ["Eins zurück", "Fertig"], sp = Math.min(5, sorten.length), N = nav(api, sorten.length, sp, KN.length);
      function summe() { return gewaehlt.reduce(function (s, v) { return s + v; }, 0); }
      function uebrig(v) { return anzahl ? anzahl[v] - gewaehlt.filter(function (g) { return g === v; }).length : 99; }

      /* the amount is not repeated (the Total is at the top); change is worked out: bezahlt minus Total */
      var auftrag = art === "genau" ? "Bezahl genau das Total." :
        art === "wenige" ? "Rechne das Rückgeld aus. Gib es mit möglichst wenigen Münzen." :
        art === "knapp" ? "Rechne das Rückgeld aus. In der Kasse fehlt schon etwas!" : "Rechne das Rückgeld aus und leg es hin.";
      var aufgabeSatz = art === "genau" ? gast.name + " möchte zahlen. Hilf und bezahl genau." :
        gast.name + " zahlt mit " + mit(bezahlt) + ". Wie viel Rückgeld gibt es?" + (api.hilfe ? " Rechne: bezahlt minus Total." : "");
      api.sag(aufgabeSatz + (api.hilfe ? " " + auftrag : ""));

      function druecke(i) {
        if (phase !== "wahl") return;
        if (i < sorten.length) {
          var w = sorten[i];
          if (uebrig(w) <= 0 || gewaehlt.length >= 24) { api.ton("tick"); return; }
          gewaehlt.push(w); api.ton("pop"); return;
        }
        if (i === sorten.length) { if (gewaehlt.length) { gewaehlt.pop(); api.ton("klick"); } return; }
        if (!gewaehlt.length) { api.ton("tick"); return; }
        phase = "aufloesung"; pruefe();
      }
      function pruefe() {
        var s = summe(), ok = s === betrag, wenig = !minimal || gewaehlt.length <= minimal.length;
        var anteil = ok ? ((art === "wenige" || art === "knapp") && !wenig ? 0.6 : 1) : 0;
        var erkl;
        if (!ok) erkl = "Gebraucht waren " + fr(betrag) + ". Du hast " + fr(s) + " gegeben" + (s < betrag ? ", es fehlen noch " + fr(betrag - s) + "." : ", das sind " + fr(s - betrag) + " zu viel.") +
          (art !== "genau" ? " Rückgeld rechnen: " + fr(bezahlt) + " minus " + fr(preis) + " = " + fr(betrag) + "." : "") +
          (minimal ? " Zum Beispiel so: " + minimal.map(name).join(", ") + "." : "");
        else if (anteil < 1) erkl = "Der Betrag stimmt! Mit weniger Münzen geht es so: " + minimal.map(name).join(", ") + " (" + minimal.length + " Stück statt " + gewaehlt.length + ").";
        /* not quite right: the picture shows how it goes (in place of the till); the engine keeps it
           until the child presses «Weiter» */
        loesungZeigen = !ok || anteil < 1;
        fertig({
          loesung: loesungZeigen,
          richtig: ok && anteil === 1, anteil: anteil, wert: betrag, text: ok && anteil < 1 ? "Stimmt!" : undefined,
          info: { ok: ok, art: art, betrag: betrag },
          erklaerung: erkl || ""
        });
      }
      if (api.auto) {
        var plan = (minimal || []).slice();
        if (!api.trifft() && plan.length) plan.pop();
        var j = 0;
        (function weiter() {
          if (phase !== "wahl") return;
          if (j < plan.length) { var i = sorten.indexOf(plan[j]); N.i = i; druecke(i); j++; api.warte(200, weiter); }
          else { N.i = sorten.length + 1; api.warte(250, function () { if (!gewaehlt.length) gewaehlt.push(sorten[0]); druecke(sorten.length + 1); }); }
        })();
      }

      api.taste(function (key, e) {
        if (phase !== "wahl") return;
        if (key === " ") { if (!e.repeat) druecke(N.i); return; }
        N.bewege(key);
      });
      var rows = Math.ceil(sorten.length / sp), fw = 126, fh = 98;
      function fach(i) { var c = i % sp, r = Math.floor(i / sp); return { x: 400 - sp * fw / 2 + c * fw + 4, y: 318 + r * (fh + 8), w: fw - 8, h: fh }; }
      function knopfFeld(j) { return { x: 400 - 220 + j * 230, y: 318 + rows * (fh + 8) + 4, w: 210, h: 52 }; }
      api.tipp(function (x, y) {
        if (phase !== "wahl") return;
        for (var i = 0; i < sorten.length; i++) { var f = fach(i); if (api.drin(x, y, f.x, f.y, f.w, f.h)) { N.i = i; druecke(i); return; } }
        for (var k = 0; k < KN.length; k++) { var b = knopfFeld(k); if (api.drin(x, y, b.x, b.y, b.w, b.h)) { N.i = sorten.length + k; druecke(sorten.length + k); return; } }
      });

      /* coins like the real ones (sizes in proportion, 5 Rappen golden), notes as coloured cards */
      function geld(v, cx, cy, s) {
        var ctx = api.ctx;
        if (v >= 1000) {
          var w = 92 * s, h = 52 * s;
          api.karte(cx - w / 2, cy - h / 2, w, h, { fill: NOTE[v], radius: 8 * s, dicke: 3, schatten: false });
          ctx.save(); ctx.strokeStyle = "rgba(58,29,18,0.35)"; ctx.lineWidth = 2; api.rund(cx - w / 2 + 6 * s, cy - h / 2 + 6 * s, w - 12 * s, h - 12 * s, 5 * s); ctx.stroke(); ctx.restore();
          api.text(String(v / 100), cx, cy + 1, { size: 24 * s, font: "display" });
          return;
        }
        var r = MM[v] * 1.25 * s;
        ctx.save();
        ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.fillStyle = v === 5 ? "#DDB54C" : "#D3D5DC"; ctx.fill();
        ctx.lineWidth = 3; ctx.strokeStyle = "#3A1D12"; ctx.stroke();
        ctx.beginPath(); ctx.arc(cx, cy, r * 0.78, 0, Math.PI * 2); ctx.strokeStyle = v === 5 ? "rgba(120,80,10,0.5)" : "rgba(90,90,110,0.5)"; ctx.lineWidth = 2; ctx.stroke();
        ctx.restore();
        api.text(v >= 100 ? String(v / 100) : String(v), cx, cy + 1, { size: Math.max(12, r * 0.85), font: "display" });
      }

      api.zeichne(function (ctx) {
        api.hintergrund("images/spiel/gs/ort-cafe.webp", 0.6);
        /* the order and the payment */
        api.karte(30, 14, 740, 150, { fill: "#FFFDF5", radius: 18 });
        kopf(api, gast.id, 84, 66, 76);
        api.text(gast.name, 84, 126, { size: 16, fett: false });
        var wx = 150;
        waren.forEach(function (w, i) {
          api.bildMalen(w.src, wx, 26, 70, 60);
          api.text(w.name, wx + 35, 100, { size: passend(api, w.name, 94, 15) });
          api.text(fr(preise[i]), wx + 35, 124, { size: 18 });
          wx += 98;
        });
        var tx = waren.length >= 3 ? 545 : 470, bx = waren.length >= 3 ? 690 : 640;
        api.text("Total", tx, 44, { size: 18, farbe: "#6B4A3A" });
        api.text(fr(preis), tx, 78, { size: passend(api, fr(preis), 140, 30), font: "display" });
        if (art !== "genau") {
          api.text("bezahlt mit", bx, 40, { size: 17, farbe: "#6B4A3A" });
          geld(bezahlt, bx, 98, bezahlt >= 1000 ? 1.15 : Math.min(1.3, 34 / (MM[bezahlt] * 1.25)));
        } else {
          api.figur("golden-standard", 690, 160, 140, { pose: "auto" });
        }
        /* the task, in words */
        api.karte(60, 176, 680, 46, { fill: "#FFF0C2", radius: 14, schatten: false });
        api.text(auftrag, 400, 199, { size: auftrag.length > 52 ? 18 : 21 });
        /* the tray: what was chosen */
        api.karte(60, 232, 680, 74, { fill: "#E9D2AE", radius: 16, schatten: false });
        var sorted = gewaehlt.slice().sort(function (a, b) { return b - a; }), x = 100;
        sorted.forEach(function (v) { var w = v >= 1000 ? 70 : MM[v] * 2.1; geld(v, x + w / 2 - 20, 269, 0.7); x += w + 4; });
        if (!gewaehlt.length) api.text(art === "genau" ? "Hier legst du das Geld hin." : "Hier legst du das Rückgeld hin.", 400, 269, { size: 18, farbe: "#8A6A55", fett: false });
        if (p.summe || phase === "aufloesung") {
          api.karte(600, 244, 128, 50, { fill: "#FFFFFF", radius: 12, schatten: false });
          api.text(fr(summe()), 664, 269, { size: 22, font: "display" });
        }
        if (phase === "aufloesung") {
          var ok = summe() === betrag;
          api.form(ok ? "stern" : "kreis", 590, 248, 13, ok ? "#F2B632" : "#FBE6AE", { dicke: 3 });
        }
        if (loesungZeigen) { loesungMalen(); return; }
        /* the till */
        for (var i = 0; i < sorten.length; i++) {
          var f = fach(i), leer = anzahl && uebrig(sorten[i]) <= 0;
          api.karte(f.x, f.y, f.w, f.h, { fill: leer ? "#E8DCCB" : "#FFFFFF", fokus: phase === "wahl" && N.i === i, radius: 14 });
          if (!leer) geld(sorten[i], f.x + f.w / 2 - (sorten[i] >= 1000 ? 8 : 0), f.y + 44, sorten[i] >= 1000 ? 0.75 : Math.min(1, 28 / (MM[sorten[i]] * 1.25)));
          api.text(name(sorten[i]), f.x + f.w / 2, f.y + f.h - 14, { size: 17 });
          if (anzahl) api.text(leer ? "leer" : uebrig(sorten[i]) + "×", f.x + f.w - 18, f.y + 16, { size: 15, farbe: leer ? "#8A6A55" : "#3A1D12" });
        }
        KN.forEach(function (s, k) { var b = knopfFeld(k); api.knopf(b.x, b.y, b.w, b.h, s, { fokus: phase === "wahl" && N.i === sorten.length + k, fill: k === 1 ? "#F2B632" : undefined, size: 20 }); });
        /* painted till and money beside the buttons (decoration; the real values are on the coins above) */
        var ky = knopfFeld(0).y - 18;
        if (ky < 520) { api.bildMalen("images/knobel/dinge/kassenschublade.webp", 14, ky, 150, 600 - ky - 6); api.bildMalen("images/knobel/dinge/geld.webp", 650, ky, 136, 600 - ky - 6); }
      });
      /* the solution after a mistake: the amount (for change: the subtraction) and the fewest coins */
      function loesungMalen() {
        var s = summe(), ok = s === betrag;
        api.karte(60, 318, 680, 204, { fill: "#FFFDF5", radius: 18 });
        api.text(ok ? "Der Betrag stimmt! Mit weniger Stück geht es so:" : "So wäre es richtig:", 400, 346, { size: 22, font: "display" });
        var zeile = ok ? fr(betrag) + " mit " + (minimal ? minimal.length : 0) + " Stück statt " + gewaehlt.length :
          art === "genau" ? "Genau bezahlen: " + fr(betrag) : "Rückgeld: " + fr(bezahlt) + " − " + fr(preis) + " = " + fr(betrag);
        api.text(zeile, 400, 384, { size: passend(api, zeile, 640, 22) });
        if (!minimal) return;
        var liste = minimal.slice().sort(function (a, b) { return b - a; });
        var sc = 0.9, breite = function (v) { return v >= 1000 ? 92 * sc + 10 : MM[v] * 2.5 * sc + 10; };
        var tot = liste.reduce(function (t, v) { return t + breite(v); }, 0);
        if (tot > 640) { sc *= 640 / tot; tot = 640; }
        var x = 400 - tot / 2;
        liste.forEach(function (v) { var w = breite(v); geld(v, x + w / 2, 452, sc); x += w; });
        var summeText = liste.map(name).join(" + ") + " = " + fr(betrag);
        api.text(summeText, 400, 502, { size: passend(api, summeText, 640, 18), farbe: "#6B4A3A" });
      }
    },

    auswertung: function (stats) {
      var gut = stats.versuche.filter(function (r) { return r.info.ok; });
      var groesster = gut.reduce(function (m, r) { return Math.max(m, r.info.betrag); }, 0);
      return {
        zeilen: [gut.length + " von " + stats.n + " Beträgen auf den Rappen genau."],
        bestes: groesster ? { wert: groesster, text: "Grösster Betrag genau gegeben: " + fr(groesster), hoeher: true } : null
      };
    }
  });
})();
