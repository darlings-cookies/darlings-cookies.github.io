/* =====================================================================
   Knobelfabrik · Raum 6 (Sweetheart): Helfer für die sechs Spiele
   (Sprache & soziales Denken). Geladen nach js/knobel/kern.js.

   window.KnobelSweet = {
     RAUM                         das gemalte Zimmer von Sweetheart
     NAMEN, ER                    Namen der sechs DARLINGS und «er»/«sie»
     kopf(api, wer, x, y, r, m)   rundes Kopfbild (m: 0 ruhig, 1 froh, 2 staunend, 3 traurig)
     vorlesen                     { kann, sprich(text), stop() } (Web Speech, de-CH/de)
     varianten()                  [Lesen] («Mit Vorlesen» ist abgeschaltet: klang zu roboterhaft)
     liste(api, cfg)              eine Auswahl mit Karten: Pfeile, Leertaste, Tippen
     umbruch(api, text, max, size)  Zeilen für einen Text
     wahrHinweis(api, text, …)    eine Erklärungs-Karte im Bild
   }
   Nichts hier bewertet Gefühle oder Personen: gezählt wird nur, was sich
   klar prüfen lässt (wer was weiss, was im Text steht).
   ===================================================================== */
(function () {
  "use strict";
  var RAUM = "images/knobel/orte/raum-sweetheart.webp";
  var NAMEN = { gs: "Gold Standard", dv: "Dough Vinci", cn: "Choc Noir", bb: "Biscoff", cc: "Charming Churro", sh: "Sweetheart" };
  var KURZ = { gs: "Gold Standard", dv: "Dough Vinci", cn: "Choc Noir", bb: "Biscoff", cc: "Charming Churro", sh: "Sweetheart" };
  var ER = { gs: "er", dv: "er", cn: "er", bb: "er", cc: "sie", sh: "er" };
  var IHN = { gs: "ihn", dv: "ihn", cn: "ihn", bb: "ihn", cc: "sie", sh: "ihn" };
  var IHM = { gs: "ihm", dv: "ihm", cn: "ihm", bb: "ihm", cc: "ihr", sh: "ihm" };
  var SEIN = { gs: "sein", dv: "sein", cn: "sein", bb: "sein", cc: "ihr", sh: "sein" };
  var FARBE = { gs: "#F2B632", dv: "#8FA24B", cn: "#5A3A2E", bb: "#D9903A", cc: "#D94B3B", sh: "#F28A3C" };
  var BILD = { gs: "images/golden-standard.webp", dv: "images/dough-vinci.webp", cn: "images/choc-noir.webp",
               bb: "images/biscoff-break.webp", cc: "images/charming-churro.webp", sh: "images/the-sweetheart.webp" };
  /* head strips: four faces each (0 calm, 1 happy, 2 surprised, 3 sad) */
  var KOPF = { gs: ["images/spiel/sh/golden-standard-kopf.webp", 4], dv: ["images/spiel/sh/dough-vinci-kopf.webp", 4],
               cn: ["images/spiel/sh/choc-noir-kopf.webp", 4], bb: ["images/spiel/sh/biscoff-break-kopf.webp", 4],
               cc: ["images/spiel/sh/charming-churro-kopf.webp", 4] };
  var SH_POSE = ["images/spiel/sh/steht.webp", "images/spiel/sh/jubelt.webp", "images/spiel/sh/verwirrt.webp", "images/spiel/sh/besorgt.webp"];

  function kopf(api, wer, x, y, r, m) {
    var ctx = api.ctx;
    m = m || 0;
    ctx.save();
    ctx.beginPath(); ctx.arc(x, y, r + 4, 0, Math.PI * 2); ctx.fillStyle = "#3A1D12"; ctx.fill();
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fillStyle = "#FFF6E1"; ctx.fill(); ctx.clip();
    var k = KOPF[wer];
    if (k) {
      var b = api.bild(k[0]);
      if (api.bereit(b)) {
        var fw = b.naturalWidth / k[1], fh = b.naturalHeight, s = (r * 2.05) / Math.max(fw, fh);
        ctx.drawImage(b, fw * Math.min(k[1] - 1, m), 0, fw, fh, x - fw * s / 2, y - fh * s / 2 + r * 0.06, fw * s, fh * s);
      }
    } else {
      var p = api.bild(wer === "sh" ? SH_POSE[m] || SH_POSE[0] : BILD[wer]);
      if (api.bereit(p)) {
        var sc = (r * 2.6) / p.naturalWidth;          // the head is the top part of the picture
        ctx.drawImage(p, x - p.naturalWidth * sc / 2, y - r * 1.02, p.naturalWidth * sc, p.naturalHeight * sc);
      }
    }
    ctx.restore();
  }

  /* ---------- reading aloud (optional, only where the browser can) ---------- */
  var SS = window.speechSynthesis || null, stimme = null;
  function waehleStimme() {
    if (!SS || !SS.getVoices) return;
    var v = SS.getVoices() || [];
    stimme = v.filter(function (s) { return /^de[-_]CH/i.test(s.lang); })[0] ||
             v.filter(function (s) { return /^de/i.test(s.lang); })[0] || null;
  }
  if (SS) { waehleStimme(); if ("onvoiceschanged" in SS) SS.onvoiceschanged = waehleStimme; }
  var vorlesen = {
    kann: false,        // switched off everywhere (user 2026-12-06: the computer voice sounds too robotic)
    sprich: function (text) {
      if (!vorlesen.kann) return;
      var E = window.Knobelfabrik && window.Knobelfabrik.einst;
      if (E && (!E.ton || !E.laut)) return;
      try {
        SS.cancel();
        var u = new window.SpeechSynthesisUtterance(String(text).replace(/[«»]/g, ""));
        u.lang = stimme ? stimme.lang : "de-CH"; if (stimme) u.voice = stimme;
        u.rate = 0.92; u.volume = Math.max(0.2, (E && E.laut) || 0.7);
        SS.speak(u);
      } catch (e) { /* no voice: never mind */ }
    },
    stop: function () { if (vorlesen.kann) try { SS.cancel(); } catch (e) {} }
  };
  function varianten() {
    return [{ id: "lesen", name: "Selbst lesen" }];   // no «Mit Vorlesen» any more
  }
  /* stop reading when a game window closes */
  ["bc-ende", "bc-pause"].forEach(function (id) { var b = document.getElementById(id); if (b) b.addEventListener("click", function () { vorlesen.stop(); }); });

  /* ---------- text helpers ---------- */
  function umbruch(api, text, max, size, fett) {
    var ctx = api.ctx, gross = api.gross ? 1.12 : 1;
    ctx.save(); ctx.font = (fett === false ? "400 " : "700 ") + size * gross + "px Andika, Verdana, sans-serif";
    var zeilen = [];
    String(text).split("\n").forEach(function (absatz) {
      var z = "";
      absatz.split(" ").forEach(function (w) { var t = z ? z + " " + w : w; if (ctx.measureText(t).width > max && z) { zeilen.push(z); z = w; } else z = t; });
      zeilen.push(z);
    });
    ctx.restore();
    return zeilen;
  }
  /* a text in a card, shrinking the font until it fits the box */
  function textKarte(api, text, x, y, w, h, o) {
    o = o || {};
    api.karte(x, y, w, h, { fill: o.fill || "#FFFFFF", fokus: o.fokus, radius: o.radius || 14, rand: o.rand, dicke: o.dicke, schatten: o.schatten, alpha: o.alpha });
    var size = o.size || 22, pad = o.pad || 14, links = o.links ? (o.links + pad) : pad, z, gross = api.gross ? 1.12 : 1;
    /* o.eineZeile: rather a smaller font than a broken line («10 · 10» never splits); a number = the
       smallest font for one line (below it the text may wrap), true = always one line */
    /* every line must really fit: a single long word («Süssigkeiten», «Fischstäbchen») can not be
       broken, so it makes the font smaller too (down to 10 for a narrow phone card) */
    var max = w - links - pad;
    function breitOk(zeilen, gr) {
      var c = api.ctx; c.save(); c.font = (o.fett === false ? "400 " : "700 ") + gr * gross + "px Andika, Verdana, sans-serif";
      var ok = zeilen.every(function (t) { return c.measureText(t).width <= max; }); c.restore(); return ok;
    }
    var start = size, eine = o.eineZeile === true ? 10 : (o.eineZeile || 0), fertig = false;
    if (eine) for (size = start; size >= eine; size -= 1) { z = umbruch(api, text, max, size, o.fett); if (z.length === 1 && size * gross * 1.22 <= h - 10 && breitOk(z, size)) { fertig = true; break; } }
    if (!fertig) for (size = start; size >= 10; size -= 1) { z = umbruch(api, text, max, size, o.fett); if (z.length * size * gross * 1.22 <= h - 10 && breitOk(z, size)) { fertig = true; break; } }
    if (!fertig) { size = 10; z = umbruch(api, text, max, size, o.fett); if (window.__knobel) (window.__ueberlauf = window.__ueberlauf || []).push(String(text)); }   // for checks
    var lh = size * gross * 1.22, y0 = y + h / 2 - (z.length - 1) * lh / 2;
    z.forEach(function (t, i) { api.text(t, o.mitte === false ? x + links : x + links + (w - links - pad) / 2, y0 + i * lh, { size: size, align: o.mitte === false ? "left" : "center", fett: o.fett, farbe: o.farbe }); });
  }

  /* ---------- a choice of cards ----------
     cfg: { items: [{ text, bild, wer, form }], x, y, w, h, spalten, abstand, size,
            mark: fn(i) → null | "an" | "gut" | "falsch" | "aus", bei: fn(i), aktiv: fn() → bool }
     returns { r, taste(key, e), tipp(x, y), male(), feld(i) } */
  function liste(api, cfg) {
    var n = cfg.items.length, sp = cfg.spalten || n, ab = cfg.abstand === undefined ? 12 : cfg.abstand;
    var zeilen = Math.ceil(n / sp), r = api.raster(n, sp);
    var fw = (cfg.w - ab * (sp - 1)) / sp, fh = cfg.h;
    function feld(i) {
      var zeile = Math.floor(i / sp), inZeile = Math.min(sp, n - zeile * sp);
      var x0 = cfg.x + (cfg.w - (inZeile * fw + (inZeile - 1) * ab)) / 2;      // centre a short last row
      return { x: x0 + (i % sp) * (fw + ab), y: cfg.y + zeile * (fh + ab), w: fw, h: fh };
    }
    function aktiv() { return !cfg.aktiv || cfg.aktiv(); }
    var L = {
      r: r, feld: feld, hoehe: zeilen * fh + (zeilen - 1) * ab,
      taste: function (key, e) {
        if (!aktiv()) return false;
        if (key === " ") { if (!e || !e.repeat) { api.ton("klick"); cfg.bei(r.i); } return true; }
        /* a short last row: «down» from the row above still reaches it */
        if (key === "ArrowDown" && r.i + sp >= n && Math.floor(r.i / sp) < Math.floor((n - 1) / sp)) { r.i = n - 1; api.ton("tick"); return true; }
        return r.bewege(key);
      },
      tipp: function (x, y) {
        if (!aktiv()) return false;
        for (var i = 0; i < n; i++) { var f = feld(i); if (api.drin(x, y, f.x, f.y, f.w, f.h)) { r.i = i; api.ton("klick"); cfg.bei(i); return true; } }
        return false;
      },
      male: function (fokusAn) {
        for (var i = 0; i < n; i++) {
          var f = feld(i), it = cfg.items[i], m = cfg.mark ? cfg.mark(i) : null;
          /* api.neutral (Schulzimmer): a chosen card stays white, with a thick line and a star (no colour) */
          var an = m === "an", neutralAn = an && api.neutral;
          var fill = m === "gut" ? "#DFF2C8" : m === "falsch" ? "#FFE3C4" : an ? (api.neutral ? "#FFFFFF" : "#FFE9A8") : m === "aus" ? "#EFE6D6" : "#FFFFFF";
          var fokus = fokusAn !== false && aktiv() && r.i === i;
          var links = 0;
          if (it.wer || it.bild || it.form) {
            links = Math.min(fh - 16, 64);
            api.karte(f.x, f.y, f.w, f.h, { fill: fill, fokus: fokus, radius: 14, dicke: neutralAn ? 7 : 4 });
            if (it.wer) kopf(api, it.wer, f.x + 14 + links / 2, f.y + f.h / 2, links / 2 - 2, it.m || 0);
            else if (it.bild) api.bildMalen(it.bild, f.x + 10, f.y + 8, links + 4, f.h - 16);
            else api.form(it.form, f.x + 14 + links / 2, f.y + f.h / 2, links / 2 - 6, it.farbe || "#F2B632");
            if (it.text) textKarte(api, it.text, f.x + links + 12, f.y + 4, f.w - links - 16, f.h - 8, { size: cfg.size || 22, fill: "rgba(0,0,0,0)", schatten: false, dicke: 0.01, rand: "rgba(0,0,0,0)" });
          } else {
            textKarte(api, it.text, f.x, f.y, f.w, f.h, { size: cfg.size || 22, fill: fill, fokus: fokus, dicke: neutralAn ? 7 : 4 });
          }
          if (m === "gut") api.form("stern", f.x + f.w - 16, f.y + 14, 12, "#F2B632", { dicke: 3 });
          else if (m === "falsch") api.form("kreis", f.x + f.w - 16, f.y + 14, 10, "#FBE6AE", { dicke: 3 });
          else if (neutralAn) api.form("stern", f.x + f.w - 18, f.y + 17, 13, "#FFFFFF", { dicke: 3 });
          else if (m === "an") api.form("herz", f.x + f.w - 16, f.y + 16, 11, "#E2574C", { dicke: 3 });
        }
      }
    };
    return L;
  }

  /* an explanation box inside the picture, with «Weiter» */
  function hinweis(api, text, o) {
    o = o || {};
    var x = o.x === undefined ? 60 : o.x, w = o.w || 680, size = o.size || 20;
    var z = umbruch(api, text, w - 40, size), lh = size * (api.gross ? 1.12 : 1) * 1.24, h = z.length * lh + 30 + (o.weiter ? 44 : 0);
    var y = o.y === undefined ? 600 - h - 14 : o.y;
    api.karte(x, y, w, h, { fill: o.gut === false ? "#FFF0C2" : o.gut ? "#E7F5D6" : "#FFFFFF", radius: 18 });
    z.forEach(function (t, i) { api.text(t, x + 20, y + 18 + lh / 2 + i * lh, { size: size, align: "left" }); });
    if (o.weiter) api.text("Weiter: Leertaste oder tippen", x + w - 20, y + h - 22, { size: 16, align: "right", farbe: "#7A5A48" });
    return { x: x, y: y, w: w, h: h };
  }

  window.KnobelSweet = {
    RAUM: RAUM, NAMEN: NAMEN, KURZ: KURZ, ER: ER, IHN: IHN, IHM: IHM, SEIN: SEIN, FARBE: FARBE, BILD: BILD,
    kopf: kopf, vorlesen: vorlesen, varianten: varianten, umbruch: umbruch, textKarte: textKarte, liste: liste, hinweis: hinweis,
    gross: function (s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  };
})();
