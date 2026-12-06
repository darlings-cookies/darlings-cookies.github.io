/* =====================================================================
   Schulzimmer · Mathe: shared helpers for the number games
   (loaded after kern.js, before the spiele-lern-*.js files)

   KnobelMathe.block(api, o)   a number pad on the canvas plus answer fields
       o.felder   [{ stellen: 4, nach: "Rp." }, …]   one or more answer fields
       o.x, o.y, o.w, o.h      where the pad is drawn (default: the bottom strip)
       o.ok(werte)             called with the typed numbers (array) after «OK»
     returns { taste(key, e), tipp(x, y), malen(), feld(i, x, y, w, h), aktiv, werte,
               zu(), auto(antworten, trifft) }
     Keys: digits, Backspace, Enter (api.ziffern() is switched on by block),
     arrows move over the pad, space presses the key in focus.
   KnobelMathe.funkeln(api, x, y, ab, now)   a little burst of stars (after a right answer)
   KnobelMathe.serie                         right answers in a row (per page visit)
   KnobelMathe.zahl(n)                       «1 250» style with a thin space for 4+ digits
   ===================================================================== */
(function () {
  "use strict";
  var TASTEN = ["1", "2", "3", "4", "5", "⌫", "6", "7", "8", "9", "0", "OK"];

  function zahl(n) {
    var s = String(n);
    return s.length >= 5 ? s.replace(/\B(?=(\d{3})+(?!\d))/g, " ") : s;   // 10 000, but 1250
  }

  function block(api, o) {
    o = o || {};
    var felder = o.felder || [{ stellen: 4 }];
    var X = o.x !== undefined ? o.x : 60, Y = o.y !== undefined ? o.y : 434, BW = o.w || 680, BH = o.h || 160;   // big keys: also for fingers on a phone
    var kw = BW / 6, kh = BH / 2;
    var b = { werte: felder.map(function () { return ""; }), aktiv: 0, fokus: 0, zu: false, rects: [] };
    api.ziffern();

    function taste(i) { var c = i % 6, r = Math.floor(i / 6); return { x: X + c * kw + 4, y: Y + r * kh + 4, w: kw - 8, h: kh - 8 }; }
    function ziffer(d) {
      if (b.zu) return;
      var f = felder[b.aktiv], w = b.werte[b.aktiv];
      if (w.length >= (f.stellen || 4)) { api.ton("tick"); return; }
      if (w === "0") w = "";
      b.werte[b.aktiv] = w + d; api.ton("pop");
    }
    function zurueck() {
      if (b.zu) return;
      if (!b.werte[b.aktiv] && b.aktiv > 0) { b.aktiv--; api.ton("tick"); return; }
      b.werte[b.aktiv] = b.werte[b.aktiv].slice(0, -1); api.ton("klick");
    }
    function ok() {
      if (b.zu) return;
      if (b.werte[b.aktiv] === "") { api.ton("tick"); return; }
      var leer = b.werte.indexOf("");
      if (leer !== -1) { b.aktiv = leer; api.ton("klick"); return; }   // a field is still empty: go there
      b.zu = true; api.ton("klick");
      if (o.ok) o.ok(b.werte.map(Number));
    }
    function druecke(i) {
      var t = TASTEN[i];
      if (t === "⌫") zurueck(); else if (t === "OK") ok(); else ziffer(t);
    }
    b.taste = function (key, e) {
      if (b.zu) return;
      if (/^[0-9]$/.test(key)) { ziffer(key); return; }
      if (key === "Backspace" || key === "Delete") { zurueck(); return; }
      if (key === "Enter") { ok(); return; }
      if (key === " ") { if (!e || !e.repeat) druecke(b.fokus); return; }
      var c = b.fokus % 6, r = Math.floor(b.fokus / 6), a = b.fokus;
      if (key === "ArrowLeft" && c > 0) b.fokus--; else if (key === "ArrowRight" && c < 5) b.fokus++;
      else if (key === "ArrowUp" && r > 0) b.fokus -= 6; else if (key === "ArrowDown" && r < 1) b.fokus += 6;
      if (a !== b.fokus) api.ton("tick");
    };
    b.tipp = function (x, y) {
      if (b.zu) return;
      for (var i = 0; i < 12; i++) { var t = taste(i); if (api.drin(x, y, t.x, t.y, t.w, t.h)) { b.fokus = i; druecke(i); return; } }
      for (var j = 0; j < b.rects.length; j++) { var r = b.rects[j]; if (r && api.drin(x, y, r.x, r.y, r.w, r.h)) { b.aktiv = j; api.ton("tick"); return; } }
    };
    /* an answer field (the game says where); the active one has a yellow frame and a cursor */
    b.feld = function (i, x, y, w, h, o2) {
      o2 = o2 || {};
      b.rects[i] = { x: x, y: y, w: w, h: h };
      var an = !b.zu && b.aktiv === i && felder.length >= 1;
      var fill = o2.fill || (an ? "#FFFFFF" : "#FFF6E1");
      api.karte(x, y, w, h, { fill: fill, radius: 12, fokus: an, schatten: false, dicke: 3 });
      var s = b.werte[i];
      api.text(s === "" ? (an ? "" : "?") : zahl(s), x + w / 2, y + h / 2 + 2, { size: o2.size || Math.min(40, h * 0.62), font: "display", farbe: s === "" ? "#B79A86" : "#3A1D12" });
      if (an && Math.floor(api.jetzt() / 450) % 2 === 0) {
        api.ctx.save(); api.ctx.font = "400 " + (o2.size || Math.min(40, h * 0.62)) + "px \"Bagel Fat One\", sans-serif";
        var tw = s === "" ? 0 : api.ctx.measureText(zahl(s)).width;
        api.ctx.fillStyle = "#3A1D12"; api.ctx.fillRect(x + w / 2 + tw / 2 + 3, y + h * 0.22, 3, h * 0.56); api.ctx.restore();
      }
    };
    b.malen = function () {
      if (b.zu) return;
      for (var i = 0; i < 12; i++) {
        var t = taste(i), k = TASTEN[i], spez = k === "OK" || k === "⌫";
        api.knopf(t.x, t.y, t.w, t.h, k, { fokus: b.fokus === i, size: k === "OK" ? 28 : 32, fill: k === "OK" ? "#F2B632" : spez ? "#FBE6AE" : "#FFFFFF" });
      }
    };
    /* test mode: type the answers by itself (a wrong one when trifft is false) */
    b.auto = function (antworten, trifft) {
      var plan = [];
      antworten.forEach(function (a, i) {
        var v = trifft ? a : (i === antworten.length - 1 ? a + (a >= 10 ? 10 : 1) : a);
        String(v).split("").forEach(function (d) { plan.push(d); });
        plan.push("Enter");
      });
      var k = 0;
      (function weiter() {
        if (b.zu || k >= plan.length) return;
        b.taste(plan[k++], {}); api.warte(160, weiter);
      })();
    };
    return b;
  }

  /* a burst of little stars around (x, y), for about 0.9 s after «ab» */
  function funkeln(api, x, y, ab, now) {
    var t = (now - ab) / 900; if (t < 0 || t > 1 || api.ruhig) return;
    for (var i = 0; i < 8; i++) {
      var w = i / 8 * Math.PI * 2 + 0.3, r = 30 + t * 70;
      api.ctx.save(); api.ctx.globalAlpha = 1 - t;
      api.form("stern", x + Math.cos(w) * r, y + Math.sin(w) * r * 0.7, 11 - t * 5, i % 2 ? "#F2B632" : "#FFE14A", { dicke: 2 });
      api.ctx.restore();
    }
  }

  /* one typed task from start to end:
       o.felder   answer fields (see block), o.loesung [numbers, one per field]
       o.malen(ctx, now, z)   draws the task; z = { phase: "wahl"|"gut"|"falsch", b: the block, ab: time of the answer }
       o.denk     a short way to think (the engine shows it as a tip card after 5 weak tasks in a row)
       o.info, o.wert, o.fertig(fertig-function)
     the pad is drawn by rechne itself (below the task) */
  function rechne(api, o, fertig) {
    var z = { phase: "wahl", ab: 0 };
    var b = z.b = block(api, { felder: o.felder, x: o.padX, y: o.padY, w: o.padW, h: o.padH, ok: function (werte) {
      var gut = 0; werte.forEach(function (v, i) { if (v === o.loesung[i]) gut++; });
      var alles = gut === werte.length;
      z.phase = alles ? "gut" : "falsch"; z.ab = api.jetzt(); z.werte = werte;
      KM.serie = alles ? KM.serie + 1 : 0;
      var text;
      if (alles && KM.serie >= 3 && KM.serie % 3 === 0) text = KM.serie + " richtig hintereinander!";
      api.warte(alles ? 700 : 300, function () {
        fertig({ richtig: alles, anteil: gut / werte.length, wert: o.wert, info: o.info || {}, text: text,
          pause: alles ? 600 : 2400, erklaerung: alles ? "" : (o.denk || "") });
      });
    } });
    api.taste(function (key, e) { b.taste(key, e); });
    api.tipp(function (x, y) { b.tipp(x, y); });
    api.zeichne(function (ctx, now) {
      o.malen(ctx, now, z);
      b.malen();
      if (z.phase === "gut") funkeln(api, o.funkelX || 400, o.funkelY || 200, z.ab, now);
    });
    if (api.auto) api.warte(500, function () { b.auto(o.loesung, api.trifft()); });
    return z;
  }

  /* a calculation in one line, centred at (cx, cy): teile = ["350 + 270 =", { feld: 0, w: 150 }, …]
     o.size (text size), o.z (state of rechne: colours the fields after the answer), o.loesung */
  function ausdruck(api, teile, cx, cy, o) {
    o = o || {};
    var size = o.size || 44, ctx = api.ctx, gap = 14, breiten = [];
    ctx.save(); ctx.font = "400 " + size * (api.gross ? 1.12 : 1) + "px \"Bagel Fat One\", sans-serif";
    teile.forEach(function (t) { breiten.push(typeof t === "string" ? ctx.measureText(t).width : t.w); });
    ctx.restore();
    var ges = breiten.reduce(function (a, b) { return a + b; }, 0) + gap * (teile.length - 1), x = cx - ges / 2;
    teile.forEach(function (t, i) {
      if (typeof t === "string") api.text(t, x + breiten[i] / 2, cy, { size: size, font: "display" });
      else {
        var fill;
        if (o.z && o.z.phase !== "wahl") fill = o.z.werte && o.loesung && o.z.werte[t.feld] === o.loesung[t.feld] ? "#DFF2C8" : "#FFDDBE";
        o.z.b.feld(t.feld, x, cy - size * 0.78, t.w, size * 1.56, { fill: fill, size: size * 0.86 });
      }
      x += breiten[i] + gap;
    });
  }
  /* after a wrong answer: «Richtig ist: …» on a green plate */
  function richtigIst(api, text, x, y) {
    api.ctx.save(); api.ctx.font = "700 26px Andika, Verdana, sans-serif";
    var w = api.ctx.measureText(text).width + 60; api.ctx.restore();
    api.karte(x - w / 2, y - 24, w, 48, { fill: "#DFF2C8", radius: 24, schatten: false, dicke: 3 });
    api.text(text, x, y + 1, { size: 24 });
  }

  var KM = window.KnobelMathe = { block: block, funkeln: funkeln, zahl: zahl, serie: 0, rechne: rechne, ausdruck: ausdruck, richtigIst: richtigIst };
})();
