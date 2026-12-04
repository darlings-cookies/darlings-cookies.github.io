/* =====================================================================
   Sweethearts Abenteuer – Kapitel 17: «Ich traue mich nicht»
   Civil courage · bystanders · getting help. In ten parts, one Saturday
   at the flea market on the Limmat: Charming Churro sells the bows she
   sewed herself. Two big strangers make fun of them and throw her red
   bow around. Lots of people watch. Nobody does anything. Sweetheart's
   knees shake. The format of this file (teile, stadt, folgen …) is
   explained at the top of js/spiel-the-sweetheart-abenteuer.js.

   Remembered for other adventures (g = D.merk):
     g.mut = "allein" | "zusammen" | "erwachsene" | "ablenken" | "weg"
     g.mut_repariert = true when Sweetheart went to Churro afterwards
       (only on the «weg» path)
   Refers to: g.draussen (Kapitel 2) in Sweetheart's inner voice.
   Herzenskompass: zivilcourage, mut, mitgefuehl, verantwortung, verstaendnis.
   The two big strangers and Frau Brunner (who runs the market) are only
   mentioned in the text; they are never drawn.
   ===================================================================== */
(function () {
  "use strict";
  var AB = window.SH_ABENTEUER;
  if (!AB) return;

  var MARKT = "spiel/sh/ort-promenade.webp", BACKSTAGE = "spiel/cc/ort-backstage.webp", STAND = "spiel/sh/ab/ort-flohmarkt-schleifen.webp",
    ZIMMER = "spiel/sh/ort-zimmer.webp";
  function geholfen(m) { return m.weg === "allein" || m.weg === "zusammen" || m.weg === "erwachsene"; }
  function zeilen(api, txt, x, y, breite, size, farbe) {
    var c = api.ctx, worte = String(txt).split(" "), line = "", yy = y;
    c.font = "700 " + size + "px Andika, Verdana, sans-serif";
    worte.forEach(function (w) {
      var test = line ? line + " " + w : w;
      if (c.measureText(test).width > breite && line) { api.text(line, x, yy, size, farbe || api.INK); line = w; yy += size + 5; }
      else line = test;
    });
    if (line) api.text(line, x, yy, size, farbe || api.INK);
  }
  function schleife(c, x, y, s, farbe) {
    c.fillStyle = farbe || "#D9382F"; c.strokeStyle = "#3A1D12"; c.lineWidth = 2;
    c.beginPath(); c.moveTo(x, y); c.lineTo(x - 18 * s, y - 11 * s); c.lineTo(x - 18 * s, y + 11 * s); c.closePath(); c.fill(); c.stroke();
    c.beginPath(); c.moveTo(x, y); c.lineTo(x + 18 * s, y - 11 * s); c.lineTo(x + 18 * s, y + 11 * s); c.closePath(); c.fill(); c.stroke();
    c.beginPath(); c.arc(x, y, 5 * s, 0, Math.PI * 2); c.fill(); c.stroke();
  }

  /* =====================================================================
     Small games
     ===================================================================== */

  /* ---------- Teil 2: Churros Schleifen-Stand (hang the bows like her sketch) ---------- */
  var FARB = ["#D9382F", "#F2B632", "#5AA0C8", "#F59AB5", "#9A7BC4"], FNAME = ["Rot", "Gelb", "Blau", "Rosa", "Lila"];
  var MUSTER = [3, 1, 0, 2, 4];                        /* rosa, gelb, ROT in der Mitte, blau, lila */
  function bildOben(api, src, h) {
    var img = api.bild(src);
    if (!api.ready(img)) return;
    var w = api.W, hh = w * img.naturalHeight / img.naturalWidth, y = h ? (h - hh) / 2 : 0;
    api.ctx.drawImage(img, 0, Math.min(0, y), w, hh);
  }
  var stand = {
    pfeile: "lr",
    start: function (api) {
      var t = api.team;
      t.haken = [-1, -1, -1, -1, -1]; t.sel = 0; t.fertig = false;
      api.hinweis("← → Haken wählen. Leertaste: Schleife aufhängen, nochmals: andere.");
    },
    taste: function (api, k) {
      var t = api.team;
      if (t.fertig) return;
      if (k === "left") t.sel = (t.sel + 4) % 5;
      if (k === "right") t.sel = (t.sel + 1) % 5;
      if (k !== "space") return;
      t.haken[t.sel] = (t.haken[t.sel] + 1) % 5;
      if (t.haken.every(function (f, i) { return f === MUSTER[i]; })) { t.fertig = true; setTimeout(function () { api.fertig(true); }, 1700); }
    },
    tippen: function (api, x, y) {
      if (y < 230 || y > 470) return;
      api.team.sel = Math.max(0, Math.min(4, Math.floor((x - 100) / 120))); stand.taste(api, "space");
    },
    zeichne: function (api, now) {
      var c = api.ctx, t = api.team;
      c.fillStyle = "#F6E7D2"; c.fillRect(0, 0, api.W, api.H);
      bildOben(api, STAND, 0);
      c.fillStyle = "rgba(255,246,225,0.55)"; c.fillRect(0, 0, api.W, 236);
      api.box(130, 14, 540, 66, 16, "#FFF6E1", 4);
      api.text("Churros Schleifen-Stand", 400, 38, 21, api.INK, true);
      api.text("Häng die Schleifen so auf wie auf Churros Skizze.", 400, 64, 14, api.INK);
      /* the wooden rail with five hooks */
      api.box(70, 236, 660, 26, 10, "#B9824E", 4);
      var richtig = 0;
      t.haken.forEach(function (f, i) {
        var x = 160 + i * 120, an = t.sel === i, ok = f === MUSTER[i];
        if (ok) richtig++;
        c.strokeStyle = "#6E665D"; c.lineWidth = 4; c.beginPath(); c.moveTo(x, 262); c.lineTo(x, 288); c.arc(x + 8, 288, 8, Math.PI, 0, true); c.stroke();
        if (an && !t.fertig) { c.strokeStyle = "#F2B632"; c.lineWidth = 5; api.rr(c, x - 52, 270, 104, 150, 16); c.stroke(); }
        if (f >= 0) {
          var wiegen = Math.sin(now / 400 + i) * 0.06;
          c.save(); c.translate(x, 330); c.rotate(wiegen);
          c.fillStyle = FARB[f]; c.strokeStyle = "#3A1D12"; c.lineWidth = 2;
          c.fillRect(-6, 0, 12, 70); c.strokeRect(-6, 0, 12, 70);
          schleife(c, 0, 0, 1.8, FARB[f]);
          c.restore();
          api.text(FNAME[f], x, 432, 14, api.INK);
        } else api.text("leer", x, 432, 14, "#9C948A");
      });
      /* Churro's sketch */
      api.box(70, 470, 420, 108, 16, "#FFFDF4", 3);
      api.text("Churros Skizze:", 150, 492, 14, "#C5604F");
      MUSTER.forEach(function (f, i) { schleife(c, 120 + i * 78, 536, 1.1, FARB[f]); });
      api.box(510, 486, 210, 50, 14, t.fertig ? "#8FB84E" : "#FFF6E1", 3);
      api.text(t.fertig ? "Genau so!" : richtig + " von 5 richtig", 615, 511, 17, t.fertig ? "#FFF6E1" : api.INK, true);
      api.kopf("cc", t.fertig ? 1 : 0, 760, 598, 80);
    },
    auto: function (api) { var t = api.team; t.haken = MUSTER.slice(); t.fertig = true; setTimeout(function () { api.fertig(true); }, 300); }
  };

  /* ---------- Teil 5: Erst mal atmen (press when the circle is biggest, then smallest) ---------- */
  var atmen = {
    pfeile: false,
    start: function (api) {
      var t = api.team;
      t.t0 = performance.now(); t.halb = 0; t.ruf = null; t.fertig = false; t.letzte = 0;
      api.hinweis("Leertaste, wenn der Kreis ganz gross ist. Und wenn er ganz klein ist.");
    },
    taste: function (api, k) {
      var t = api.team, now = performance.now();
      if (k !== "space" || t.fertig) return;
      var g = groesse(t, now), will = t.halb % 2 === 0 ? "gross" : "klein";
      var gut = will === "gross" ? g > 0.82 : g < 0.18;
      if (gut && now - t.letzte > 900) {
        t.halb++; t.letzte = now;
        t.ruf = { text: will === "gross" ? "Eingeatmet … und jetzt langsam aus." : ["Ausgeatmet. Eins.", "Ausgeatmet. Zwei.", "Ausgeatmet. Drei."][Math.floor(t.halb / 2) - 1], gut: true, at: now };
        if (t.halb >= 6) { t.fertig = true; setTimeout(function () { api.fertig(true); }, 1600); }
      } else if (!gut) t.ruf = { text: "Ganz ruhig. Der Kreis zeigt dir das Tempo.", gut: false, at: now };
    },
    tippen: function (api) { atmen.taste(api, "space"); },
    zeichne: function (api, now) {
      var c = api.ctx, t = api.team, g = groesse(t, now);
      api.raum(MARKT, "tag");
      c.fillStyle = "rgba(40,50,80,0.55)"; c.fillRect(0, 0, api.W, api.H);
      api.box(150, 14, 500, 62, 16, "#FFF6E1", 4);
      api.text("Erst mal atmen", 400, 36, 21, api.INK, true);
      api.text("Drei ruhige Atemzüge. Dann kann Sweetheart besser denken.", 400, 60, 14, api.INK);
      var r = 60 + 120 * g;
      c.fillStyle = "rgba(143,184,78,0.35)"; c.beginPath(); c.arc(400, 300, 180, 0, Math.PI * 2); c.fill();
      c.fillStyle = "rgba(255,246,225,0.9)"; c.strokeStyle = api.INK; c.lineWidth = 4; c.beginPath(); c.arc(400, 300, r, 0, Math.PI * 2); c.fill(); c.stroke();
      api.text(g > 0.5 ? (groesseSteigt(t, now) ? "einatmen …" : "ausatmen …") : (groesseSteigt(t, now) ? "einatmen …" : "ausatmen …"), 400, 300, 22, api.INK, true);
      api.sh(t.halb >= 4 ? "steht" : "ab/sh-erschrocken", 120, 560, 150 - t.halb * 2, false);
      /* the shaking knees, calming down */
      api.box(560, 470, 200, 80, 16, "#FFF6E1", 3);
      api.text("Weiche Knie", 660, 492, 15, api.INK);
      c.fillStyle = "#EFE3CF"; api.rr(c, 580, 508, 160, 22, 10); c.fill();
      c.fillStyle = "#749CBE"; api.rr(c, 580, 508, 160 * Math.max(0.15, 1 - t.halb / 6), 22, 10); c.fill();
      api.text("Atemzüge: " + Math.floor(t.halb / 2) + " von 3", 400, 520, 17, "#FFF6E1");
      if (t.ruf && now - t.ruf.at < 1600) { api.box(220, 548, 360, 44, 14, t.ruf.gut ? "#CFE8B8" : "#FBE9B7", 3); api.text(t.ruf.text, 400, 570, 15, api.INK); }
    },
    auto: function (api) { var t = api.team; t.halb = 6; t.fertig = true; setTimeout(function () { api.fertig(true); }, 300); }
  };
  function groesse(t, now) { return 0.5 - 0.5 * Math.cos((now - t.t0) / 1000 * Math.PI / 2.6); }
  function groesseSteigt(t, now) { return Math.sin((now - t.t0) / 1000 * Math.PI / 2.6) > 0; }

  /* ---------- Teil 8: «Was ist passiert?» – the witness cards ---------- */
  var KARTEN = [
    { t: "Churro legt ihre selbstgenähten Schleifen auf den Tisch.", ic: "schleifen" },
    { t: "Zwei Grosse bleiben stehen und lachen laut über die Schleifen.", ic: "lachen" },
    { t: "Einer nimmt die rote Schleife und wirft sie dem anderen zu.", ic: "werfen" },
    { t: "Churro sagt: «Gebt sie bitte zurück.» Die zwei lachen nur.", ic: "churro" },
    { t: "Die rote Schleife landet im Blumenkasten beim Geländer.", ic: "kasten" }
  ];
  var START = [2, 0, 4, 1, 3];
  var CX = 26, CY = 150, CW = 140, CG = 12, CH = 250;
  function richtig(t) { return t.lage.filter(function (k, i) { return k === i; }).length; }
  function icon(api, k, x, y) {
    var c = api.ctx;
    if (k.ic === "schleifen") { schleife(c, x - 34, y, 0.9, "#D9382F"); schleife(c, x, y - 8, 0.9, "#F2B632"); schleife(c, x + 34, y, 0.9, "#5AA0C8"); }
    if (k.ic === "lachen") { api.box(x - 48, y - 28, 96, 46, 18, "#FFF6E1", 3); api.text("HAHA!", x, y - 5, 20, "#C5604F", true); }
    if (k.ic === "werfen") {
      c.strokeStyle = "#3A1D12"; c.lineWidth = 3; c.setLineDash([6, 6]);
      c.beginPath(); c.moveTo(x - 50, y + 16); c.quadraticCurveTo(x, y - 40, x + 50, y + 16); c.stroke(); c.setLineDash([]);
      schleife(c, x + 6, y - 12, 0.9, "#D9382F");
    }
    if (k.ic === "churro") api.kopf("cc", 3, x, y + 34, 70);
    if (k.ic === "kasten") {
      api.box(x - 46, y + 2, 92, 26, 6, "#B9824E", 3);
      c.fillStyle = "#E86FA0"; [-30, -10, 10, 30].forEach(function (d) { c.beginPath(); c.arc(x + d, y - 4, 8, 0, Math.PI * 2); c.fill(); });
      schleife(c, x + 4, y - 14, 0.8, "#D9382F");
    }
  }
  var zeuge = {
    pfeile: "lr",
    start: function (api) {
      var t = api.team;
      t.lage = START.slice(); t.sel = 0; t.hand = -1; t.fertig = false; t.zuege = 0;
      api.hinweis("← → eine Karte wählen. Leertaste: aufnehmen, dann an einem anderen Platz tauschen.");
    },
    taste: function (api, k) {
      var t = api.team;
      if (t.fertig) return;
      if (k === "left") t.sel = (t.sel + 4) % 5;
      if (k === "right") t.sel = (t.sel + 1) % 5;
      if (k === "space") {
        if (t.hand < 0) { t.hand = t.sel; return; }
        var a = t.lage[t.hand]; t.lage[t.hand] = t.lage[t.sel]; t.lage[t.sel] = a; t.hand = -1; t.zuege++;
        if (richtig(t) === 5) { t.fertig = true; setTimeout(function () { api.fertig({ zuege: t.zuege }); }, 2000); }
      }
    },
    tippen: function (api, x, y) {
      var t = api.team, i = Math.floor((x - CX) / (CW + CG));
      if (i < 0 || i > 4 || y < CY || y > CY + CH) return;
      t.sel = i; zeuge.taste(api, "space");
    },
    zeichne: function (api, now) {
      var c = api.ctx, t = api.team;
      api.raum(MARKT, "tag");
      c.fillStyle = "rgba(255,246,225,0.6)"; c.fillRect(0, 0, api.W, api.H);
      api.box(80, 14, 640, 66, 16, "#FFF6E1", 4);
      api.text("Was ist passiert? Der Reihe nach.", 400, 38, 21, api.INK, true);
      api.text("Frau Brunner vom Markt hört zu. Leg die Karten in die richtige Reihenfolge.", 400, 64, 14, api.INK);
      t.lage.forEach(function (k, i) {
        var x = CX + i * (CW + CG), y = CY, an = i === t.sel, hoch = i === t.hand, kk = KARTEN[k];
        if (hoch) y -= 18;
        api.box(x, y, CW, CH, 14, t.fertig ? "#E2F1D2" : hoch ? "#FFF1C2" : "#FFFDF6", an ? 5 : 3);
        if (an && !t.fertig) { c.strokeStyle = "#F2B632"; c.lineWidth = 5; api.rr(c, x - 4, y - 4, CW + 8, CH + 8, 16); c.stroke(); }
        icon(api, kk, x + CW / 2, y + 52);
        zeilen(api, kk.t, x + CW / 2, y + 120, CW - 18, 13);
        api.box(x + CW / 2 - 18, CY + CH + 14, 36, 30, 10, "#F2B632", 3);
        api.text(String(i + 1), x + CW / 2, CY + CH + 29, 17, api.INK, true);
      });
      var n = richtig(t);
      api.box(170, 470, 460, 50, 14, t.fertig ? "#8FB84E" : "#FFF6E1", 3);
      api.text(t.fertig ? "Genau so war es. Frau Brunner nickt." : n + " von 5 Karten liegen schon am richtigen Platz.", 400, 495, 16, t.fertig ? "#FFF6E1" : api.INK);
      if (t.hand >= 0 && !t.fertig) api.text("Jetzt einen anderen Platz wählen und Leertaste drücken.", 400, 545, 14, api.INK);
    },
    auto: function (api) { var t = api.team; t.lage = [0, 1, 2, 3, 4]; t.fertig = true; setTimeout(function () { api.fertig({ zuege: 0 }); }, 300); }
  };

  /* ---------- Teil 9: Die rote Schleife suchen (a magnifying glass over the flower boxes) ---------- */
  var DINGE = [
    { x: 600, y: 402, art: "schleife", t: "Da! Zwischen den Geranien: die rote Schleife!" },
    { x: 220, y: 380, art: "kaefer", t: "Ein Marienkäfer. Er ist rot. Er ist keine Schleife. Er ist trotzdem sehr nett." },
    { x: 380, y: 430, art: "blatt", t: "Ein rotes Herbstblatt. Fast. Aber nur fast." },
    { x: 470, y: 368, art: "knopf", t: "Ein roter Knopf. Choc Noir notiert: «Beweisstück für etwas anderes.»" },
    { x: 140, y: 440, art: "blatt", t: "Noch ein rotes Blatt. Der Herbst ist sehr gründlich." }
  ];
  var suche = {
    pfeile: "alle",
    start: function (api) {
      var t = api.team;
      t.x = 400; t.y = 300; t.gefunden = {}; t.sagt = null; t.versuche = 0; t.fertig = false;
      api.hinweis("Pfeile: Lupe bewegen. Leertaste: genau hinschauen.");
    },
    taste: function (api, k) {
      var t = api.team;
      if (t.fertig) return;
      if (k === "left") t.x = Math.max(80, t.x - 45);
      if (k === "right") t.x = Math.min(720, t.x + 45);
      if (k === "up") t.y = Math.max(200, t.y - 45);
      if (k === "down") t.y = Math.min(500, t.y + 45);
      if (k === "space") schauen(api);
    },
    tippen: function (api, x, y) { var t = api.team; t.x = Math.max(80, Math.min(720, x)); t.y = Math.max(200, Math.min(500, y)); schauen(api); },
    zeichne: function (api, now) {
      var c = api.ctx, t = api.team, i;
      api.raum(MARKT, "abend");
      /* the railing and the flower boxes */
      c.fillStyle = "#6E5A4A"; c.fillRect(0, 300, api.W, 10);
      for (i = 0; i < 17; i++) c.fillRect(20 + i * 48, 300, 6, 80);
      api.box(60, 380, 680, 90, 12, "#B9824E", 4);
      for (i = 0; i < 42; i++) {
        var fx = 80 + (i * 61) % 640, fy = 360 + (i * 37) % 70, rot = i % 3 === 0;
        c.fillStyle = "#4F8A3A"; c.beginPath(); c.arc(fx + 6, fy + 14, 10, 0, Math.PI * 2); c.fill();
        c.fillStyle = rot ? "#D9382F" : i % 3 === 1 ? "#E86FA0" : "#F59AB5";
        for (var b = 0; b < 5; b++) { c.beginPath(); c.arc(fx + Math.cos(b * 1.26) * 7, fy + Math.sin(b * 1.26) * 7, 6, 0, Math.PI * 2); c.fill(); }
      }
      DINGE.forEach(function (d) {
        if (d.art === "schleife") schleife(c, d.x, d.y, 0.75, "#D9382F");
        if (d.art === "kaefer") { c.fillStyle = "#D9382F"; c.beginPath(); c.arc(d.x, d.y, 9, 0, Math.PI * 2); c.fill(); c.fillStyle = "#3A1D12"; c.beginPath(); c.arc(d.x - 3, d.y - 2, 2, 0, Math.PI * 2); c.arc(d.x + 3, d.y + 2, 2, 0, Math.PI * 2); c.fill(); }
        if (d.art === "blatt") { c.fillStyle = "#C0392B"; c.beginPath(); c.ellipse(d.x, d.y, 12, 7, 0.6, 0, Math.PI * 2); c.fill(); }
        if (d.art === "knopf") { c.fillStyle = "#D9382F"; c.beginPath(); c.arc(d.x, d.y, 8, 0, Math.PI * 2); c.fill(); c.fillStyle = "#3A1D12"; c.fillRect(d.x - 3, d.y - 1, 2, 2); c.fillRect(d.x + 1, d.y - 1, 2, 2); }
      });
      /* dusk: only the magnifying glass shows clearly */
      c.save(); c.fillStyle = "rgba(25,20,45,0.6)";
      c.beginPath(); c.rect(0, 0, api.W, api.H); c.arc(t.x, t.y, 70, 0, Math.PI * 2, true); c.fill("evenodd"); c.restore();
      c.strokeStyle = "#3A1D12"; c.lineWidth = 8; c.beginPath(); c.arc(t.x, t.y, 70, 0, Math.PI * 2); c.stroke();
      c.strokeStyle = "#B9824E"; c.lineWidth = 14; c.beginPath(); c.moveTo(t.x + 50, t.y + 50); c.lineTo(t.x + 100, t.y + 100); c.stroke();
      api.box(130, 14, 540, 66, 16, "#FFF6E1", 4);
      api.text("Die rote Schleife suchen", 400, 38, 21, api.INK, true);
      api.text("Karte fünf sagt: im Blumenkasten beim Geländer.", 400, 64, 14, api.INK);
      api.kopf("cn", t.fertig ? 1 : 0, 740, 180, 84);
      if (t.sagt) { api.box(80, 520, 640, 60, 16, t.fertig ? "#CFE8B8" : "#FFF6E1", 3); zeilen(api, t.sagt, 400, 548, 600, 15); }
    },
    auto: function (api) { var t = api.team; t.x = DINGE[0].x; t.y = DINGE[0].y; t.fertig = true; setTimeout(function () { api.fertig({ versuche: 1 }); }, 300); }
  };
  function schauen(api) {
    var t = api.team, best = null, bd = 60;
    t.versuche++;
    DINGE.forEach(function (d) { var dd = Math.hypot(d.x - t.x, d.y - t.y); if (dd < bd) { bd = dd; best = d; } });
    if (best && best.art === "schleife") { t.fertig = true; t.sagt = best.t; setTimeout(function () { api.fertig({ versuche: t.versuche }); }, 1800); return; }
    if (best) { t.sagt = best.t; return; }
    var ziel = DINGE[0];
    t.sagt = t.versuche >= 3 ? "Choc Noir flüstert: «Weiter " + (ziel.x > t.x ? "rechts" : "links") + ". Und " + (ziel.y > t.y ? "etwas tiefer" : "etwas höher") + ". Spur gesichert.»" : "Nur Geranien. Viele Geranien.";
  }

  /* =====================================================================
     The story in ten parts
     ===================================================================== */
  var LEUTE_MARKT = [
    { wer: "dv", x: 250, b: 0 }, { wer: "gs", x: 360, b: 1, flip: true },
    { wer: "bb", x: 470, b: 2 }, { wer: "cn", x: 580, b: 0, flip: true },
    { wer: "cc", x: 715, b: 0, flip: true }
  ];

  AB.add({
    id: "trauen", nr: 17, titel: "Ich traue mich nicht",
    thema: "Zivilcourage · Mut · Hilfe holen",
    frage: "Was tue ich, wenn ich etwas Unfaires sehe und Angst habe?",
    bild: STAND, dauer: "etwa 40 Minuten · 10 Teile",
    text: "Flohmarkt an der Limmat. Charming Churro verkauft ihre selbstgenähten Schleifen. Dann bleiben zwei Grosse an ihrem Tisch stehen. Viele schauen zu. Keiner sagt etwas. Und Sweetheart hat ganz weiche Knie.",
    start: "t1",
    teile: [
      { titel: "Bilderbücher", zeit: "Samstag früh", szene: "t1", text: "Heute ist Flohmarkt. Sweetheart sucht aus, welche Bücher er verkaufen will." },
      { titel: "Churros Schleifen", zeit: "Morgen", szene: "t2", text: "Charming Churro baut ihren Stand auf. Jede Schleife hat sie selbst genäht." },
      { titel: "Ein Rundgang", zeit: "Vormittag", szene: "t3", text: "Was verkaufen die anderen? Ein Rundgang über den Flohmarkt." },
      { titel: "Zwei Grosse", zeit: "Mittag", szene: "t4", text: "Plötzlich ist da ein Lachen. Kein schönes." },
      { titel: "Weiche Knie", zeit: "Mittag", szene: "t5", text: "Alle schauen zu. Und Sweetheart muss sich entscheiden." },
      { titel: "Was jetzt?", zeit: "Mittag", szene: "t6", text: "Es gibt viele Arten zu helfen. Nicht alle sind laut." },
      { titel: "Danach", zeit: "Nachmittag", szene: "t7", text: "Die zwei sind weg. Aber vorbei ist es noch nicht." },
      { titel: "Der Reihe nach", zeit: "Später", szene: "t8", text: "Frau Brunner vom Markt will genau wissen, was passiert ist." },
      { titel: "Die rote Schleife", zeit: "Abend", szene: "t9", text: "Irgendwo beim Geländer liegt noch etwas Rotes." },
      { titel: "Eine Schleife für Sweetheart", zeit: "Abend", szene: "t10", text: "Der Flohmarkt geht zu Ende. Und Churro hat noch etwas vor." }
    ],
    /* test paths: the decision in Teil 5, then the choice on that path, then Teil 10 */
    auto: { "0": [0, 0, 0], "1": [1, 1], "2": [2, 2], "3": [3, 1, 0], "4": [4, 0, 1], "5": [4, 2, 2] },
    spiele: { stand: stand, atmen: atmen, zeuge: zeuge, suche: suche },
    szenen: {

      /* ---------- Teil 1: Bilderbücher ---------- */
      t1: [
        { musik: "froh" },
        { ort: ZIMMER, licht: "tag" }, { leute: [] }, { sx: 420 },
        { w: "*", t: "Samstag. Heute ist Flohmarkt an der Limmat. Sweetheart hat eine Kiste mit alten Bilderbüchern." },
        { w: "sh", p: "denkt", t: "Welche verkaufe ich? Und welche behalte ich?" },
        { erkunden: {
          ziel: "Schau dir die Bücher an. Welche kommen in die Kiste?",
          punkte: [
            { id: "igel", x: 180, name: "«Der kleine Igel» anschauen", t: [
              { w: "*", t: "«Der kleine Igel hatte Angst vor dem dunklen Wald. Und ging trotzdem hinein, um seine Freundin zu suchen.»" },
              { w: "sh", p: "ab/sh-geruehrt", t: "Das war mein Lieblingsbuch. Das behalte ich." },
              { setze: { igel: true } }
            ] },
            { id: "dino", x: 400, name: "«Dinosaurier zum Anfassen» anschauen", t: [
              { w: "*", t: "Ein Buch mit Dinosauriern zum Anfassen. Der Stegosaurus ist ganz abgegriffen. Er war sehr beliebt." },
              { w: "sh", p: "spricht", t: "Das kommt in die Kiste. Vielleicht freut sich ein Kind darüber." }
            ] },
            { id: "rechnen", x: 640, name: "«Rechnen ist lustig» anschauen", t: [
              { w: "*", t: "«Rechnen ist lustig». Auf der ersten Seite hat jemand dazugeschrieben: «Stimmt nicht.»" },
              { w: "sh", p: "ab/sh-lacht-verlegen", t: "Das war ich. Mit sechs. Das kommt auch in die Kiste." }
            ] }
          ],
          fertig: function (m) { return m._v_igel && m._v_dino && m._v_rechnen ? "t1stadt" : null; }
        } }
      ],
      t1stadt: [
        { musik: "froh" }, { licht: "tag" },
        { stadt: {
          ziel: "Trag die Bücherkiste zum Flohmarkt. Das Schild steht oben links beim Fluss.",
          start: [640, 1190],
          punkte: [
            { id: "t1gs", wer: "gs", at: [880, 745], flip: true, name: "mit Gold Standard reden", t: [
              { w: "gs", m: 1, t: "Ich verkaufe Limonade. Ein Becher pro Minute. Ich habe einen Plan für alles. Auch für Regen: Sonnenschirm umdrehen." },
              { w: "sh", p: "verwirrt", t: "Und für Notfälle?" },
              { w: "gs", m: 0, t: "Für Notfälle … habe ich noch keinen Plan. Gibt es auf Flohmärkten Notfälle?" }
            ] },
            { id: "t1bb", wer: "bb", at: [522, 958], name: "mit Biscoff reden", t: [
              { w: "bb", m: 1, t: "Ich verkaufe gebrauchte Erfindungen! Zum Beispiel diesen Regenschirm. Er geht nur bei Sonne auf." },
              { w: "sh", p: "verwirrt", t: "Wofür braucht man den?" },
              { w: "bb", m: 2, t: "Das ist die Frage, an der ich noch arbeite." }
            ] },
            { id: "t1cn", wer: "cn", at: [560, 432], flip: true, name: "mit Choc Noir reden", t: [
              { w: "cn", m: 0, t: "Ich mache ein Fundbüro auf. Ich beobachte alles. Ich finde alles." },
              { w: "cn", m: 0, t: "Bis jetzt habe ich einen Knopf gefunden. Ich weiss noch nicht, wem er gehört. Das ist Teil der Spannung." }
            ] },
            { id: "t1markt", platz: "flohmarkt", name: "zum Flohmarkt gehen", ziel: true, t: [{ szene: "t2" }] }
          ],
          fertig: function () { return null; }
        } }
      ],

      /* ---------- Teil 2: Churros Schleifen ---------- */
      t2: [
        { musik: "froh" },
        { ort: STAND, licht: "tag" }, { leute: [{ wer: "cc", x: 560, flip: true }] }, { sx: 300 },
        { w: "*", t: "Gleich beim Eingang hat Charming Churro ihren Stand. Überall Bänder und Schleifen. Es sieht aus wie ein Bonbon-Laden für Haare." },
        { w: "cc", m: 1, t: "Darling! Hilfst du mir? Die schönsten Schleifen kommen vorne an die Stange. Hier ist meine Skizze." },
        { spiel: "stand" },
        { w: "cc", m: 1, t: "Perfekt! Und die rote in der Mitte, siehst du? Die ist meine liebste. Sie war die schwierigste." },
        { w: "cc", m: 0, t: "Drei Abende habe ich daran genäht. Wenn sie jemand kauft, der sie wirklich mag … dann ist alles gut." },
        { w: "sh", p: "herz", t: "Sie ist wunderschön." },
        { setze: { rote: true } },
        { szene: "t3" }
      ],

      /* ---------- Teil 3: Ein Rundgang ---------- */
      t3: [
        { musik: "froh" },
        { ort: MARKT, licht: "tag" }, { leute: LEUTE_MARKT }, { sx: 130 },
        { w: "*", t: "Überall Tische, Kisten und Leute, die «Nur ein Franken!» rufen. Sweetheart stellt seine Bücherkiste auf einen kleinen Tisch." },
        { erkunden: {
          ziel: "Schau dich auf dem Flohmarkt um. Besuche die Tische deiner Freunde.",
          punkte: [
            { id: "dv", x: 250, name: "zu Dough Vincis Tisch", t: [
              { w: "dv", m: 0, t: "Porträts! Fünf Minuten, ein Franken. Kunst für alle!" },
              { w: "sh", p: "verwirrt", t: "Ist das … ein Hund?" },
              { w: "dv", m: 2, t: "Das ist Gold Standard. Aber im Stil von morgen." }
            ] },
            { id: "gs", x: 360, name: "zu Gold Standards Limonade", t: [
              { w: "gs", m: 1, t: "Limonade! Frisch gepresst, nach Plan. Ein Becher pro Minute, genau berechnet." },
              { w: "sh", p: "spricht", t: "Und wie viele hast du schon verkauft?" },
              { w: "gs", m: 3, t: "Einen. An mich selbst. Zum Testen. Zweimal." }
            ] },
            { id: "bb", x: 470, name: "zu Biscoffs Erfindungen", t: [
              { w: "bb", m: 1, t: "Ich habe den Sonnen-Schirm verkauft! An einen Mann, der nie aus dem Haus geht. Er sagt, dann passt es." }
            ] },
            { id: "cn", x: 580, name: "zu Choc Noirs Fundbüro", t: [
              { w: "cn", m: 0, t: "Mein Fundbüro. Ich beobachte alles. Ich finde alles." },
              { w: "sh", p: "spricht", t: "Und was hast du heute gefunden?" },
              { w: "cn", m: 1, t: "Immer noch den Knopf. Er ist rot. Er schweigt. Ich respektiere das." }
            ] }
          ],
          fertig: function (m) { return m._v_dv && m._v_gs && m._v_bb && m._v_cn ? "t4" : null; }
        } }
      ],

      /* ---------- Teil 4: Zwei Grosse ---------- */
      t4: [
        { musik: "froh" },
        { ort: MARKT, licht: "tag" }, { leute: LEUTE_MARKT }, { sx: 160 },
        { w: "*", t: "Mittag. Ein Kind kauft Sweethearts Dinosaurier-Buch. Es drückt den Stegosaurus an sich. Sweetheart strahlt." },
        { erkunden: {
          ziel: "Mach eine kleine Pause. Geh zum Geländer.",
          punkte: [
            { id: "enten", x: 150, name: "beim Geländer die Enten anschauen", t: [
              { w: "*", t: "Auf der Limmat schwimmen drei Enten. Eine hat einen Hut. Nein, ein Blatt. Trotzdem sehr elegant." }
            ] },
            { id: "limo", x: 360, name: "eine Limonade kaufen", t: [
              { w: "gs", m: 1, t: "Ein Becher! Mein erster echter Kunde! Du bekommst einen Strohhalm gratis. Und einen Plan dazu." }
            ] }
          ],
          fertig: function (m) { return m._v_enten && m._v_limo ? "t4b" : null; }
        } }
      ],
      t4b: [
        { musik: "spannend" },
        { sx: 140 }, { pose: null },
        { w: "*", t: "Da hört Sweetheart lautes Lachen." },
        { w: "*", t: "Zwei Grosse, die Sweetheart nicht kennt, stehen an Churros Tisch. Sie halten die Schleifen hoch und lachen." },
        { w: "*", t: "«Wer trägt denn so was? Das sieht ja aus wie Geschenkpapier!»" },
        { w: "cc", m: 3, t: "Die sind selbst genäht. Wenn ihr sie nicht mögt, müsst ihr sie nicht kaufen." },
        { w: "*", t: "Einer nimmt die rote Schleife. Er wirft sie dem anderen zu. Hin und her. Hin und her." },
        { w: "cc", m: 3, t: "Gebt sie bitte zurück." },
        { w: "*", t: "Die zwei lachen nur. Um den Tisch herum wird es still. Leute schauen. Gold Standard hält seinen Becher fest. Choc Noir schaut zu. Biscoff schaut auf seine Schuhe." },
        { w: "sh", p: "ab/sh-erschrocken", t: "(Die rote Schleife. Drei Abende.)" },
        { w: "*", t: "Sweethearts Knie werden ganz weich." },
        { szene: "t5" }
      ],

      /* ---------- Teil 5: Weiche Knie ---------- */
      t5: [
        { musik: "spannend" },
        { ort: MARKT, licht: "tag" }, { leute: LEUTE_MARKT }, { sx: 140 }, { pose: "besorgt" },
        { inneres: {
          frage: "Alle schauen zu. Keiner macht etwas.",
          gedanken: [
            { name: "Angst", farbe: "#749CBE", t: "Die zwei sind so gross. Und so laut. Wenn ich etwas sage, lachen sie mich auch aus." },
            { name: "Mitgefühl", farbe: "#D97B8A", t: "Churro hat drei Abende an der roten Schleife genäht. Sie sieht so allein aus da hinter ihrem Tisch." },
            { name: "Zuschauen", farbe: "#A68A64", t: "Die anderen sehen es doch auch. Vielleicht macht ja jemand anders etwas." },
            { name: "Gerechtigkeit", farbe: "#86A47C", t: "Das ist nicht fair. Die Schleife gehört ihr." },
            { name: "Ratlos", farbe: "#8C6BB1", t: function (m, g) { return g.draussen === "still" ? "Beim Turnier habe ich auch nichts gesagt. Ich weiss einfach nicht, wie man das macht." : m.igel ? "Der kleine Igel hatte auch Angst. Aber was hat er dann gemacht?" : "Ich will ja etwas tun. Ich weiss nur nicht, was."; } }
          ],
          schluss: "Angst haben ist nicht falsch. Mut heisst nicht, keine Angst zu haben. Es gibt viele Arten zu helfen, und nicht alle sind laut."
        } },
        { w: "sh", p: "ab/sh-erschrocken", t: "Mein Herz rast. Erst mal atmen." },
        { spiel: "atmen" },
        { pose: null },
        { w: "sh", p: "denkt", t: "Ein bisschen besser. Was mache ich jetzt?" },
        { frage: "Was macht Sweetheart?", wahl: [
          { t: "Selbst hingehen und laut sagen, dass sie aufhören sollen.", tun: [
            { setze: { weg: "allein" } }, { merke: { mut: "allein" } }, { szene: "t6" }
          ] },
          { t: "Zuerst Gold Standard und Choc Noir holen: «Kommt ihr mit?»", tun: [
            { setze: { weg: "zusammen" } }, { merke: { mut: "zusammen" } }, { szene: "t6" }
          ] },
          { t: "Schnell Frau Brunner holen. Sie leitet den Markt.", tun: [
            { setze: { weg: "erwachsene" } }, { merke: { mut: "erwachsene" } }, { szene: "t6" }
          ] },
          { t: "Die zwei ablenken. Mit einem Trick.", tun: [
            { setze: { weg: "ablenken" } }, { merke: { mut: "ablenken" } }, { szene: "t6" }
          ] },
          { t: "Wegschauen. Vielleicht hören sie ja von selbst auf.", tun: [
            { setze: { weg: "weg" } }, { merke: { mut: "weg" } }, { szene: "t6" }
          ] }
        ] }
      ],

      /* ---------- Teil 6: Was jetzt? ---------- */
      t6: [
        { musik: "spannend" },
        { ort: MARKT, licht: "tag" }, { leute: LEUTE_MARKT }, { sx: 140 },
        { wenn: function (m) { return m.weg === "allein"; }, dann: [{ szene: "t6allein" }] },
        { wenn: function (m) { return m.weg === "zusammen"; }, dann: [{ szene: "t6zusammen" }] },
        { wenn: function (m) { return m.weg === "erwachsene"; }, dann: [{ szene: "t6erwachsene" }] },
        { wenn: function (m) { return m.weg === "ablenken"; }, dann: [{ szene: "t6ablenken" }] },
        { szene: "t6weg" }
      ],
      t6allein: [
        { musik: "spannend" },
        { sx: 600 }, { pose: "mutig" },
        { frage: "Was sagt Sweetheart zu den zwei Grossen?", wahl: [
          { t: "«Hey! Gebt das zurück. Das gehört ihr!»", tun: [{ w: "sh", p: "mutig", t: "Hey! Gebt das zurück. Das gehört ihr!" }] },
          { t: "«Hört bitte auf. Das ist nicht lustig.»", tun: [{ w: "sh", p: "mutig", t: "Hört bitte auf. Das ist nicht lustig." }] }
        ] },
        { w: "*", t: "Seine Stimme zittert ein bisschen. Die zwei drehen sich um." },
        { w: "*", t: "«Was willst du denn, Kleiner?»" },
        { w: "*", t: "Einen Moment lang ist es ganz still. Sweetheart bleibt stehen. Dann steht Churro neben ihm. Dann Choc Noir. Dann Gold Standard, mit seinem Becher." },
        { stelle: { wer: "cn", x: 520, b: 2 } }, { stelle: { wer: "gs", x: 410, b: 0, flip: false } },
        { w: "cn", m: 3, t: "Die Schleife. Jetzt." },
        { w: "*", t: "Die zwei schauen sich an. «Langweilig hier», sagt einer. Er wirft die Schleife weg und sie gehen." },
        { pose: null },
        { w: "cc", m: 1, t: "Sweetheart … du hast ja gezittert." },
        { w: "sh", p: "erroetet", t: "Ein bisschen. Okay, sehr." },
        { szene: "t7" }
      ],
      t6zusammen: [
        { musik: "spannend" },
        { sx: 300 },
        { erkunden: {
          ziel: "Frag Gold Standard und Choc Noir, ob sie mitkommen.",
          punkte: [
            { id: "zgs", x: 360, name: "Gold Standard fragen", t: [
              { w: "sh", p: "spricht", t: "Gold Standard, siehst du das? Kommst du mit? Allein traue ich mich nicht." },
              { w: "gs", m: 2, t: "Ich … ja. Ich habe die ganze Zeit gedacht, das macht bestimmt gleich jemand anders." }
            ] },
            { id: "zcn", x: 580, name: "Choc Noir fragen", t: [
              { w: "sh", p: "spricht", t: "Choc Noir, kommst du mit? Zu zweit oder zu dritt ist es leichter." },
              { w: "cn", m: 0, t: "Ich habe beobachtet. Genug beobachtet. Gehen wir." }
            ] },
            { id: "zbb", x: 470, name: "Biscoff fragen", t: [
              { w: "bb", m: 3, t: "Ich … ich schaue lieber auf meine Schuhe. Die sind gerade sehr interessant." },
              { w: "sh", p: "hoert-zu", t: "Das ist okay. Du kannst nachher helfen." }
            ] }
          ],
          fertig: function (m) { return m._v_zgs && m._v_zcn ? "t6zusammen2" : null; }
        } }
      ],
      t6zusammen2: [
        { musik: "spannend" },
        { w: "*", t: "Zu dritt gehen sie zu Churros Tisch. Sie stellen sich einfach neben sie. Ganz ruhig." },
        { stelle: { wer: "gs", x: 520, b: 0 } }, { stelle: { wer: "cn", x: 600, b: 2 } }, { sx: 650 },
        { w: "sh", p: "mutig", t: "Hört bitte auf. Das ist Churros Schleife." },
        { w: "*", t: "Die zwei schauen auf die vier. Dann auf die Leute, die jetzt auch näher kommen. «Ach, war doch nur Spass», sagt einer. Er wirft die Schleife weg und sie gehen." },
        { w: "cc", m: 1, t: "Ihr seid einfach gekommen. Alle zusammen." },
        { szene: "t7" }
      ],
      t6erwachsene: [
        { musik: "spannend" },
        { sx: 300 },
        { w: "sh", p: "besorgt", t: "Frau Brunner sitzt beim Eingang. Schnell!" },
        { erkunden: {
          ziel: "Renn zum Eingang zu Frau Brunner.",
          punkte: [
            { id: "hund", x: 360, name: "am Hund vorbei", t: [
              { w: "*", t: "Ein Hund will Sweetheart einen Teddy verkaufen. Für einen Keks. Sweetheart sagt: «Später!» Der Hund wedelt verständnisvoll." }
            ] },
            { id: "brunner", x: 110, name: "zu Frau Brunner beim Eingang", wenn: function (m) { return m._v_hund; }, t: [
              { w: "sh", p: "besorgt", t: "Frau Brunner! Bei Charming Churro sind zwei Grosse. Sie nehmen ihr die Schleifen weg und lachen sie aus." },
              { w: "*", t: "Frau Brunner steht sofort auf. «Danke, dass du kommst. Zeig mir, wo.»" }
            ] }
          ],
          fertig: function (m) { return m._v_brunner ? "t6erwachsene2" : null; }
        } }
      ],
      t6erwachsene2: [
        { musik: "spannend" },
        { sx: 600 },
        { w: "*", t: "Als die zwei Frau Brunner sehen, wird es still. Sie legen die Schleifen hin. Die rote fliegt noch irgendwohin. Dann sind sie weg." },
        { w: "cc", m: 1, t: "Du bist Hilfe holen gegangen. Ich dachte zuerst, du läufst weg." },
        { w: "sh", p: "erroetet", t: "Ich hatte Angst, allein hinzugehen. Aber wegschauen wollte ich auch nicht." },
        { szene: "t7" }
      ],
      t6ablenken: [
        { musik: "froh" },
        { sx: 560 },
        { frage: "Was ruft Sweetheart?", wahl: [
          { t: "«Da vorne bei der Brücke gibt es Gratis-Glacé! Aber nur noch zwei Minuten!»", tun: [
            { w: "sh", p: "spricht", t: "Hey! Da vorne bei der Brücke gibt es Gratis-Glacé! Aber nur noch zwei Minuten!" }
          ] },
          { t: "«Schaut mal! Da drüben fliegt ein Zeppelin aus Schokolade!»", tun: [
            { w: "sh", p: "spricht", t: "Schaut mal! Da drüben bei der Brücke fliegt ein Zeppelin aus Schokolade!" }
          ] }
        ] },
        { w: "*", t: "Die zwei drehen sich um. «Wo?» Sie lassen alles fallen und rennen los. Die rote Schleife fliegt noch irgendwohin." },
        { w: "bb", m: 2, t: "Wo? Wo gibt es das?" },
        { w: "sh", p: "erroetet", t: "Nirgends, Biscoff. Das war ein Trick." },
        { w: "bb", m: 3, t: "Oh. Schade. Aber ein guter Trick." },
        { szene: "t7" }
      ],
      t6weg: [
        { musik: "traurig" },
        { sx: 140 }, { pose: "besorgt" },
        { w: "*", t: "Sweetheart dreht sich zum Fluss." },
        { erkunden: {
          ziel: "Sweetheart schaut weg.",
          punkte: [
            { id: "zaehlen", x: 150, name: "die Enten zählen", t: [
              { w: "*", t: "Eine Ente. Zwei Enten. Drei Enten. Hinter ihm lachen die zwei. Eine Ente. Zwei Enten. Er fängt immer wieder von vorn an." },
              { w: "sh", p: "besorgt", t: "(Ich höre es trotzdem. Wegschauen macht die Ohren nicht zu.)" }
            ] },
            { id: "umdrehen", x: 640, name: "sich wieder umdrehen", wenn: function (m) { return m._v_zaehlen; }, t: [
              { w: "*", t: "Irgendwann wird es den zwei langweilig und sie gehen. Als Sweetheart sich umdreht, packt Churro ihre Schleifen ein. Viel zu früh." },
              { w: "*", t: "Die rote Schleife ist nicht mehr da." }
            ] }
          ],
          fertig: function (m) { return m._v_umdrehen ? [{ pose: null }, { szene: "t7" }] : null; }
        } }
      ],

      /* ---------- Teil 7: Danach ---------- */
      t7: [
        { musik: "ruhig" },
        { wenn: function (m) { return m.weg === "weg"; }, dann: [{ szene: "t7weg" }] },
        { wenn: function (m) { return m.weg === "ablenken"; }, dann: [{ szene: "t7ablenken" }] },
        { ort: MARKT, licht: "tag" }, { leute: LEUTE_MARKT }, { sx: 200 },
        { w: "*", t: "Die zwei Grossen sind weg. Langsam wird es wieder laut auf dem Flohmarkt. Aber bei den Freunden ist es still." },
        { erkunden: {
          ziel: "Sprich mit den anderen. Wie war das für sie?",
          punkte: [
            { id: "dbb", x: 470, name: "mit Biscoff reden", t: [
              { w: "bb", m: 3, t: "Ich habe die ganze Zeit auf meine Schuhe geschaut. Ich dachte, wenn ich nicht hinschaue, passiert es nicht richtig." },
              { w: "bb", m: 3, t: "Hat nicht geklappt. Meine Schuhe sind jetzt sehr gut angeschaut." }
            ] },
            { id: "dgs", x: 360, name: "mit Gold Standard reden", t: [
              { w: "gs", m: 2, t: function (m) { return m.weg === "zusammen" ? "Gut, dass du gefragt hast. Ich habe die ganze Zeit gewartet, dass jemand anfängt. Und dann warst du das." : "Ich hätte schon längst etwas sagen sollen. Ich habe die ganze Zeit meinen Becher festgehalten."; } },
              { w: "gs", m: 1, t: "Neuer Notfallplan, Punkt eins: Nicht warten, bis jemand anders etwas macht." }
            ] },
            { id: "dcn", x: 580, name: "mit Choc Noir reden", t: [
              { w: "cn", m: 0, t: function (m) { return m.weg === "allein" ? "Mutig. Und ein bisschen leichtsinnig. Allein vor zwei Grossen. Nächstes Mal ruf uns zuerst. Zu zweit ist man sicherer." : m.weg === "erwachsene" ? "Hilfe holen ist kein Weglaufen. Das ist Teamarbeit mit Grossen." : "Beobachten ist wichtig. Aber irgendwann muss man aufhören zu beobachten. Du hast mir dabei geholfen."; } }
            ] }
          ],
          fertig: function (m) { return m._v_dbb && m._v_dgs && m._v_dcn ? [
            { w: "cc", m: 0, t: "Frau Brunner kommt. Sie will wissen, was genau passiert ist. Damit sie mit den zwei reden kann." },
            { szene: "t8" }
          ] : null; }
        } }
      ],
      t7ablenken: [
        { musik: "spannend" },
        { ort: MARKT, licht: "tag" }, { leute: LEUTE_MARKT }, { sx: 640 },
        { w: "*", t: "Eine Viertelstunde später. Von der Brücke her kommen die zwei Grossen zurück. Ohne Glacé. Sie sehen nicht glücklich aus." },
        { w: "cc", m: 3, t: "Sweetheart … sie kommen zurück. Was, wenn sie merken, dass es ein Trick war?" },
        { w: "cn", m: 2, t: "Ablenken war schlau. Aber das Problem war nicht weg, nur bei der Brücke. Jemand sollte Frau Brunner Bescheid sagen." },
        { erkunden: {
          ziel: "Geh mit Churro zu Frau Brunner beim Eingang.",
          punkte: [
            { id: "abrunner", x: 110, name: "mit Churro zu Frau Brunner gehen", t: [
              { w: "sh", p: "spricht", t: "Frau Brunner, zwei Grosse haben Churro ausgelacht und ihre Schleife weggeworfen. Ich habe sie mit einem Trick weggelockt. Aber jetzt kommen sie zurück." },
              { w: "*", t: "Frau Brunner nickt. «Gut, dass ihr es mir sagt. Bleibt bei mir. Ich rede mit den zwei.»" },
              { w: "cc", m: 1, t: "Zu zweit zu ihr gehen war viel leichter als allein." },
              { setze: { gemeldet: true } }
            ] }
          ],
          fertig: function (m) { return m.gemeldet ? "t8" : null; }
        } }
      ],
      t7weg: [
        { musik: "traurig" },
        { ort: ZIMMER, licht: "abend" }, { leute: [] }, { sx: 400 },
        { w: "*", t: "Am Abend zu Hause. Sweetheart kann nicht stillsitzen." },
        { erkunden: {
          ziel: "Sweetheart findet keine Ruhe.",
          punkte: [
            { id: "wigel", x: 200, name: "«Der kleine Igel» aufschlagen", t: [
              { w: "*", t: "«Der kleine Igel hatte Angst vor dem dunklen Wald. Und ging trotzdem hinein, um seine Freundin zu suchen.»" },
              { w: "sh", p: "ab/sh-traurig-herz", t: "Ich bin nicht in den Wald gegangen. Ich habe Enten gezählt." }
            ] },
            { id: "wfenster", x: 640, name: "aus dem Fenster schauen", t: [
              { w: "*", t: "Beim Theater brennt hinten noch Licht. Dort übt Churro manchmal am Abend." }
            ] }
          ],
          fertig: function (m) { return m._v_wigel && m._v_wfenster ? "t7weg2" : null; }
        } }
      ],
      t7weg2: [
        { musik: "ruhig" }, { licht: "abend" },
        { stadt: {
          ziel: "Geh zum Theater. Vielleicht ist Churro dort.",
          start: [640, 1190],
          punkte: [
            { id: "t7dv", wer: "dv", at: [300, 728], name: "mit Dough Vinci reden", t: [
              { w: "dv", m: 3, t: "Churro ist hinter dem Theater. Sie sitzt da schon lange. Ich habe ihr ein Bild gemalt. Es hat nicht geholfen." }
            ] },
            { id: "t7theater", ort: "theater", name: "hinter das Theater gehen", ziel: true, t: [{ szene: "t7spaeter" }] }
          ],
          fertig: function () { return null; }
        } }
      ],
      t7spaeter: [
        { musik: "ruhig" },
        { ort: BACKSTAGE, licht: "abend" },
        { leute: [{ id: "ccmuede", bild: "spiel/sh/churro-erschoepft.webp", x: 560, h: 230 }] }, { sx: 300 },
        { w: "*", t: "Hinter der Bühne sitzt Churro. Allein." },
        { w: "sh", p: "denkt", t: "Ich könnte einfach weitergehen. Sie weiss ja gar nicht, dass ich es gesehen habe." },
        { frage: "Was macht Sweetheart?", wahl: [
          { t: "Zu ihr gehen: «Ich habe es heute gesehen. Und ich habe nichts gemacht.»", tun: [
            { w: "sh", p: "entschuldigt", t: "Churro … ich habe heute alles gesehen. Ich hatte solche Angst. Ich habe zum Fluss geschaut. Es tut mir leid." },
            { w: "cc", m: 3, t: "Du hast es gesehen? … Weisst du, das Schlimmste war nicht die Schleife. Das Schlimmste war, dass alle geschaut haben. Und keiner etwas gesagt hat." },
            { w: "sh", p: "hoert-zu", t: "Das verstehe ich. Ich war einer davon." },
            { w: "cc", m: 0, t: "… Danke, dass du es sagst. Das ist nicht nichts." }
          ] },
          { t: "Sich still neben sie setzen und fragen, wie es ihr geht.", tun: [
            { pose: "ab/sh-sitzt-neben" },
            { w: "*", t: "Sweetheart setzt sich neben Churro auf eine Kiste. Er sagt erst gar nichts." },
            { w: "sh", p: "hoert-zu", t: "Wie geht es dir?" },
            { w: "cc", m: 3, t: "Nicht so gut. Alle haben geschaut. Keiner hat etwas gesagt." },
            { w: "sh", p: "entschuldigt", t: "Ich auch nicht. Ich habe es gesehen und zum Fluss geschaut. Das tut mir leid." },
            { w: "cc", m: 0, t: "… Du bist jetzt da. Das zählt auch ein bisschen." },
            { pose: null }
          ] },
          { t: "Weitergehen. Morgen ist das bestimmt vergessen.", tun: [
            { w: "*", t: "Sweetheart geht drei Schritte weiter. Dann noch einen. Dann bleibt er stehen." },
            { w: "sh", p: "besorgt", t: "Nein. Ich habe heute schon einmal weggeschaut." },
            { w: "sh", p: "entschuldigt", t: "Churro? Ich habe heute alles gesehen. Ich hatte Angst. Es tut mir leid, dass ich nichts gemacht habe." },
            { w: "cc", m: 2, t: "Du bist umgekehrt. … Danke." }
          ] }
        ] },
        { w: "sh", p: "spricht", t: "Darf ich etwas tun? Ich habe alles gesehen. Ich kann Frau Brunner erzählen, was passiert ist. Damit die zwei das nicht noch bei jemand anderem machen." },
        { w: "cc", m: 1, t: "Das würdest du machen? Zusammen?" },
        { setze: { repariert: true } }, { merke: { mut_repariert: true } },
        { szene: "t8" }
      ],

      /* ---------- Teil 8: Der Reihe nach ---------- */
      t8: [
        { musik: "froh" },
        { ort: MARKT, licht: "tag" },
        { wenn: function (m) { return m.weg === "weg"; }, dann: [{ licht: "abend" }] },
        { leute: [{ wer: "cc", x: 560, b: 0, flip: true }, { wer: "cn", x: 680, b: 0, flip: true }] }, { sx: 420 },
        { w: "*", t: function (m) { return m.weg === "weg" ? "Frau Brunner räumt gerade die letzten Tische weg. Sie hört sofort zu." : "Frau Brunner kommt zu Churros Tisch. Sie will genau wissen, was passiert ist."; } },
        { w: "*", t: "«Damit ich mit den beiden reden kann, muss ich wissen, was genau passiert ist. Der Reihe nach, bitte.»" },
        { w: "cc", m: 3, t: "Es ging alles so schnell. Ich weiss gar nicht mehr, was zuerst war." },
        { w: "sh", p: "spricht", t: "Ich habe alles gesehen. Ich helfe dir." },
        { spiel: "zeuge" },
        { w: "*", t: "Frau Brunner schreibt alles auf. «Danke. Ich kenne die zwei. Ich rede mit ihnen. Und mit ihren Eltern.»" },
        { w: "cc", m: 3, t: "Und meine rote Schleife? Die ist immer noch weg." },
        { szene: "t9" }
      ],

      /* ---------- Teil 9: Die rote Schleife ---------- */
      t9: [
        { musik: "ruhig" },
        { ort: MARKT, licht: "abend" },
        { leute: [{ wer: "cc", x: 600, b: 0, flip: true }, { wer: "cn", x: 700, b: 0, flip: true }] }, { sx: 420 },
        { w: "cn", m: 0, t: "Karte fünf: Die Schleife ist im Blumenkasten beim Geländer gelandet. Spur gesichert. Es wird nur langsam dunkel." },
        { w: "cn", m: 1, t: "Hier, nimm meine Lupe. Ich leihe sie nicht jedem. Eigentlich niemandem. Ausser jetzt." },
        { spiel: "suche" },
        { w: "*", t: "Zwischen den Geranien hängt die rote Schleife. Ein bisschen zerknittert. Aber ganz." },
        { w: "cc", m: 1, t: "Meine rote! Sie hat nur ein kleines Abenteuer gemacht." },
        { wenn: function (m) { return geholfen(m); }, dann: [
          { wert: "zivilcourage", warum: function (m) { return m.weg === "erwachsene" ? "Sweetheart hat nicht weggeschaut. Er hat Hilfe geholt, so schnell er konnte. Auch das ist Einstehen für jemanden." : m.weg === "zusammen" ? "Allein hat er sich nicht getraut. Darum hat er andere gefragt. Zusammen sind sie für Churro eingestanden." : "Mit zitternden Knien hat er gesagt, was alle gedacht haben."; } },
          { wenn: function (m) { return m.weg === "erwachsene"; }, dann: [{ wert: "mut", warum: "Hilfe holen hat sich zuerst angefühlt wie Weglaufen. Es war aber mutig: Er hat nicht gewartet, bis jemand anders etwas macht." }] },
          { wenn: function (m) { return m.weg === "allein"; }, dann: [{ wert: "mut", warum: "Er hatte Angst und hat trotzdem etwas gesagt. Choc Noir hatte aber recht: Zu zweit wäre es sicherer gewesen." }] }
        ] },
        { wenn: function (m) { return m.weg === "ablenken"; }, dann: [
          { wert: "verstaendnis", warum: "Ein Trick hat Churro schnell geholfen. Aber Sweetheart hat gemerkt: Damit es wirklich aufhört, muss es auch jemand Grosses wissen." }
        ] },
        { wenn: function (m) { return m.weg === "weg"; }, dann: [
          { wert: "verantwortung", warum: "Am Markt hat er weggeschaut. Am Abend ist er zu Churro gegangen, hat es zugegeben und als Zeuge geholfen." },
          { wert: "mitgefuehl", warum: "Er hat gehört, was für Churro am schlimmsten war: dass alle nur geschaut haben." }
        ] },
        { szene: "t10" }
      ],

      /* ---------- Teil 10: Eine Schleife für Sweetheart ---------- */
      t10: [
        { musik: "froh" },
        { ort: MARKT, licht: "abend" },
        { leute: [{ wer: "cc", x: 520, b: 3, flip: true }, { wer: "gs", x: 630, b: 1, flip: true }, { wer: "bb", x: 730, b: 1, flip: true }] }, { sx: 380 },
        { w: "cc", m: 1, t: "Sweetheart, die rote Schleife verkaufe ich nicht mehr. Sie gehört jetzt dir. Als Erinnerung." },
        { w: "sh", p: "herz", t: "An was? Dass ich Angst hatte?" },
        { w: "cc", m: 1, t: function (m) { return m.weg === "weg" ? "Dass du zurückgekommen bist. Das schaffen nicht alle." : "Dass man Angst haben und trotzdem etwas tun kann."; } },
        { frage: "Was macht Sweetheart mit der roten Schleife?", wahl: [
          { t: "Sie gleich anziehen. Mitten auf den Kopf.", tun: [
            { w: "*", t: "Sweetheart bindet sich die Schleife um. Sie sitzt schief. Churro sagt, schief ist die neue Mode." },
            { w: "cc", m: 1, t: "Darling, du siehst aus wie ein Geschenk. Ein sehr mutiges." }
          ] },
          { t: "Sie als Lesezeichen in «Der kleine Igel» legen.", tun: [
            { w: "sh", p: "ab/sh-geruehrt", t: "Sie kommt in mein Lieblingsbuch. Genau auf die Seite, wo der Igel in den Wald geht." },
            { w: "cc", m: 1, t: "Dann passt sie auf dich auf, wenn du liest." }
          ] },
          { t: "Sie an die Bücherkiste binden. Für den nächsten Flohmarkt.", tun: [
            { w: "sh", p: "spricht", t: "Dann sieht jeder: An diesem Tisch schaut man nicht weg." },
            { w: "gs", m: 1, t: "Das schreibe ich auch auf ein Schild." }
          ] }
        ] },
        { w: "gs", m: 1, t: "Mein Notfallplan hat jetzt einen Punkt eins: Nicht warten, bis jemand anders etwas macht." },
        { w: "bb", m: 1, t: "Und Punkt zwei: Gratis-Glacé nur, wenn es wirklich Gratis-Glacé gibt." },
        { szene: "augen" }
      ],

      augen: [
        { musik: "ruhig" },
        { augen: {
          titel: "Viele haben es gesehen. Jeder hat es anders erlebt.",
          seiten: [
            ["cc", 3, "Die zwei waren gemein. Aber am meisten hat wehgetan, dass alle geschaut haben. Ich habe mich so allein gefühlt, obwohl so viele da waren."],
            ["gs", 2, "Ich dachte, Frau Brunner sieht es bestimmt. Oder jemand anders. Ich wollte keinen Streit. Und je länger ich gewartet habe, desto schwerer wurde es."],
            ["cn", 2, "Ich habe beobachtet. Beobachten ist wichtig. Aber irgendwann muss man aufhören zu beobachten und etwas tun."],
            ["bb", 3, "Ich habe auf meine Schuhe geschaut. Ich dachte, wenn ich nicht hinschaue, passiert es nicht richtig. Hat nicht geklappt."],
            ["sh", "besorgt", function (m) { return m.weg === "weg" ? "Ich wollte so gern etwas tun. Aber die Angst war grösser. Erst am Abend war ich mutig genug." : "Mein Herz hat so laut geklopft. Ich dachte, alle hören es. Aber ich habe gemerkt: Ich muss es nicht allein und nicht perfekt machen."; }]
          ],
          schluss: "Wenn viele zuschauen, denkt jeder: Bestimmt macht jemand anders etwas. Darum macht oft keiner etwas. Es reicht, wenn einer anfängt. Und Hilfe holen ist auch ein Anfang."
        } },
        { szene: "schluss" }
      ],

      schluss: [
        { musik: "froh" },
        { tagebuch: {
          text: function (m) {
            var a = "Heute auf dem Flohmarkt haben zwei Grosse Churro ausgelacht und ihre rote Schleife herumgeworfen. Alle haben geschaut. ";
            if (m.weg === "allein") return a + "Ich habe zuerst tief geatmet. Dann bin ich hingegangen und habe gesagt, sie sollen aufhören. Meine Stimme hat gezittert. Dann sind die anderen gekommen. Choc Noir sagt, nächstes Mal soll ich zuerst Hilfe holen. Vielleicht hat er recht.";
            if (m.weg === "zusammen") return a + "Allein habe ich mich nicht getraut. Darum habe ich Gold Standard und Choc Noir gefragt. Zusammen war es plötzlich gar nicht mehr so schwer.";
            if (m.weg === "erwachsene") return a + "Ich bin zu Frau Brunner gerannt. Churro dachte zuerst, ich laufe weg. Aber Hilfe holen war genau richtig. Frau Brunner redet jetzt mit den beiden.";
            if (m.weg === "ablenken") return a + "Ich habe sie mit einem Trick weggelockt. Das war lustig. Aber dann sind sie zurückgekommen. Darum haben Churro und ich es Frau Brunner erzählt.";
            return a + "Ich habe Enten gezählt. Ich hatte so Angst. Am Abend bin ich zu Churro gegangen und habe es ihr gesagt. Dann habe ich Frau Brunner erzählt, was ich gesehen habe.";
          },
          auswahl: [
            "Man kann Angst haben und trotzdem etwas tun.",
            "Hilfe holen ist auch mutig.",
            "Zu zweit ist man stärker als allein.",
            "Wegschauen tut dem anderen auch weh.",
            "Es reicht, wenn einer anfängt."
          ]
        } },
        { ende: 1 }
      ]
    }
  });
})();
