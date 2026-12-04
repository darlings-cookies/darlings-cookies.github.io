/* =====================================================================
   Sweethearts Abenteuer – Kapitel 9: «Du bist doch mein Freund!»
   Loyalty · autonomy · conformity. Overnight Dough Vinci painted the
   festival wall; at six in the morning Choc Noir taped the programme over
   it, right onto the wet paint. Both want Sweetheart on their side.
   Ten parts all over the town. Small games: «Spurensuche» (find the clues
   on the wall with a magnifying glass), «Passiert oder gemeint?» (sort
   what happened from what somebody thinks), «Was ist wirklich passiert?»
   (a timeline puzzle) and «Der goldene Rahmen» (decorate the frame so
   that both are happy). The format of this file (teile, stadt, folgen …)
   is explained at the top of js/spiel-the-sweetheart-abenteuer.js.

   Remembered for other adventures (g = D.merk):
     g.partei = "dv" | "cn" | "beide" | "zuhoeren" | "raus"
                (whom Sweetheart backed: Dough Vinci, Choc Noir, told both
                what he saw, let them tell each other, kept out of it)
     g.partei_repariert = true when he made up for taking a side / keeping out
   Refers to: g.nichtich (Kapitel 3), g.draussen / g.draussen_repariert
   (Kapitel 2), always with a fallback.
   ===================================================================== */
(function () {
  "use strict";
  var AB = window.SH_ABENTEUER;
  if (!AB) return;

  var WAND = "spiel/dv/ort-festmauer.webp", TERRASSE = "spiel/sh/ort-terrasse.webp", BUERO = "spiel/cn/ort-buero.webp";
  var ATELIER = "spiel/cn/ort-atelier.webp", CAFE = "spiel/gs/ort-cafe.webp", BIB = "spiel/cn/ort-bibliothek.webp";
  var TOPF = "spiel/sh/ab/farbtopf-kippt.webp", STREIT = "spiel/sh/ab/bild-streit.webp", DVWUT = "spiel/sh/ab/dv-wuetend-bild.webp";
  var CNSITZT = "spiel/sh/ab/cn-sitzt-traurig.webp", DVSCHAEM = "spiel/sh/ab/bild-dv-schaemt.webp";
  var NAMEN = { dv: "Dough Vinci", cn: "Choc Noir" };
  function seite(m) { return m.weg === "dv" ? "dv" : m.weg === "cn" ? "cn" : null; }
  function andere(m) { return m.weg === "dv" ? "cn" : "dv"; }
  function friedlich(m) { return m.weg === "beide" || m.weg === "zuhoeren"; }

  /* test help: &testm=weg:korrigiert,plan:besuch fills in earlier decisions when a part is started directly */
  function testM() { return { tun: function (m) { var q = /[?&]testm=([^&]+)/.exec(window.location.search); if (!q) return; decodeURIComponent(q[1]).split(",").forEach(function (kv) { var p = kv.split(":"); if (p[0] && m[p[0]] === undefined) m[p[0]] = p[1] === "true" ? true : p[1]; }); } }; }
  function zeilen(api, txt, x, y, breite, size, farbe, mitte) {
    var c = api.ctx, worte = String(txt).split(" "), line = "", out = [];
    c.font = "700 " + size + "px Andika, Verdana, sans-serif";
    worte.forEach(function (w) {
      var test = line ? line + " " + w : w;
      if (c.measureText(test).width > breite && line) { out.push(line); line = w; } else line = test;
    });
    if (line) out.push(line);
    out.forEach(function (l, i) { api.text(l, mitte ? x + breite / 2 : x, y + i * (size + 5), size, farbe || api.INK, false, mitte ? "center" : "left"); });
    return out.length;
  }
  /* a painted picture in a frame, hanging in the scene (for the illustrations with a background) */
  function rahmenBild(id, src, x, y, h, kipp) {
    return { id: id, x: x, male: function (api) {
      var img = api.bild(src); if (!api.ready(img)) return;
      var w = h * img.naturalWidth / img.naturalHeight, c = api.ctx;
      c.save(); c.translate(x, y + h / 2); c.rotate(kipp || 0);
      c.fillStyle = "rgba(0,0,0,0.25)"; c.fillRect(-w / 2 - 6, -h / 2 + 2, w + 18, h + 18);
      c.fillStyle = "#FFF6E1"; c.fillRect(-w / 2 - 10, -h / 2 - 10, w + 20, h + 20);
      c.strokeStyle = api.INK; c.lineWidth = 3; c.strokeRect(-w / 2 - 10, -h / 2 - 10, w + 20, h + 20);
      c.drawImage(img, -w / 2, -h / 2, w, h);
      c.restore();
    } };
  }

  /* the festival wall as it looks in each scene: the sunset, the programme taped over it, later framed in gold (or a grey hole) */
  function wandBild(art) {
    return { id: "wand", x: 0, male: function (api) {
      var c = api.ctx;
      c.save(); c.globalAlpha = art === "loch" ? 0.45 : 0.78;
      var gr = c.createLinearGradient(0, 160, 0, 420);
      gr.addColorStop(0, "#F59AB5"); gr.addColorStop(0.45, "#F2A24B"); gr.addColorStop(1, "#E5683B");
      c.fillStyle = gr; c.beginPath(); c.moveTo(150, 175); c.quadraticCurveTo(400, 150, 655, 190); c.lineTo(650, 415); c.lineTo(155, 418); c.closePath(); c.fill();
      c.fillStyle = "#FFD45A"; c.beginPath(); c.arc(300, 380, 70, Math.PI, 0); c.fill();
      c.restore();
      if (art === "loch") { c.fillStyle = "#8E8A86"; c.beginPath(); c.ellipse(470, 260, 120, 85, 0.1, 0, Math.PI * 2); c.fill(); return; }
      c.save(); c.translate(530, 210); c.rotate(art === "rahmen" ? 0 : -0.05);
      if (art === "rahmen") { c.fillStyle = "#F2B632"; c.strokeStyle = api.INK; c.lineWidth = 3; c.fillRect(-108, -88, 216, 166); c.strokeRect(-108, -88, 216, 166); }
      c.fillStyle = "#FFFDF4"; c.fillRect(-90, -70, 180, 130); c.strokeStyle = api.INK; c.lineWidth = 3; c.strokeRect(-90, -70, 180, 130);
      c.fillStyle = api.INK; c.font = "700 16px Andika, sans-serif"; c.textAlign = "center"; c.fillText("FESTPROGRAMM", 0, -42);
      c.font = "700 11px Andika, sans-serif"; ["18 Uhr  Eröffnung", "19 Uhr  Musik", "20 Uhr  Tanz", "21 Uhr  Laternen"].forEach(function (z, i) { c.fillText(z, 0, -16 + i * 18); });
      c.restore();
      if (art === "klebe") { c.fillStyle = "rgba(205,95,40,0.8)"; [[448, 268, 60], [470, 272, 90], [492, 270, 46], [515, 274, 72]].forEach(function (d) { c.fillRect(d[0] - 5, d[1], 10, d[2]); c.beginPath(); c.arc(d[0], d[1] + d[2], 7, 0, Math.PI * 2); c.fill(); }); }
    } };
  }

  /* =====================================================================
     Small games
     ===================================================================== */

  /* ---------- Teil 2: Spurensuche an der Festwand ---------- */
  var SPUREN = [
    { id: "zettel", x: 528, y: 262, name: "Ein Zettel", t: "Unter dem Programm schaut ein Zettel hervor: «Frisch gem…». Choc Noir konnte ihn gar nicht sehen." },
    { id: "hand", x: 452, y: 196, name: "Ein Handabdruck", t: "Ein oranger Handabdruck auf dem Programm. Choc Noirs Handschuh war in der nassen Farbe." },
    { id: "band", x: 604, y: 160, name: "Klebeband", t: "Frisches Klebeband. Es klebt erst seit heute Morgen hier." },
    { id: "pinsel", x: 176, y: 470, name: "Ein Pinsel", t: "Ein Pinsel, noch feucht. Dough Vinci hat bis spät in die Nacht gemalt." },
    { id: "taube", x: 668, y: 430, name: "Taubenfüsse", t: "Kleine orange Taubenfüsse. Die Farbe war also wirklich noch nass." }
  ];
  function maleSpur(c, s, ink, stark) {
    c.save(); c.globalAlpha = stark ? 1 : 0.8;
    if (s.id === "zettel") { c.fillStyle = "#FFFDF4"; c.fillRect(s.x - 18, s.y - 6, 36, 18); c.strokeStyle = ink; c.lineWidth = 2; c.strokeRect(s.x - 18, s.y - 6, 36, 18); c.fillStyle = "#C5604F"; c.font = "700 9px Andika, sans-serif"; c.fillText("Frisch", s.x - 14, s.y + 6); }
    if (s.id === "hand") { c.fillStyle = "#E7892F"; c.beginPath(); c.ellipse(s.x, s.y + 6, 12, 14, 0, 0, Math.PI * 2); c.fill(); for (var f = 0; f < 4; f++) { c.beginPath(); c.ellipse(s.x - 12 + f * 8, s.y - 12, 3.5, 8, 0, 0, Math.PI * 2); c.fill(); } }
    if (s.id === "band") { c.fillStyle = "rgba(230,220,180,0.95)"; c.save(); c.translate(s.x, s.y); c.rotate(0.6); c.fillRect(-22, -6, 44, 12); c.restore(); }
    if (s.id === "pinsel") { c.strokeStyle = "#8A5A35"; c.lineWidth = 6; c.lineCap = "round"; c.beginPath(); c.moveTo(s.x - 26, s.y + 6); c.lineTo(s.x + 10, s.y - 4); c.stroke(); c.fillStyle = "#E7892F"; c.beginPath(); c.ellipse(s.x + 18, s.y - 6, 10, 6, -0.3, 0, Math.PI * 2); c.fill(); }
    if (s.id === "taube") { c.strokeStyle = "#E7892F"; c.lineWidth = 3; for (var k = 0; k < 3; k++) { var px = s.x - 20 + k * 20, py = s.y + (k % 2) * 10; c.beginPath(); c.moveTo(px, py + 8); c.lineTo(px, py); c.moveTo(px, py); c.lineTo(px - 6, py - 7); c.moveTo(px, py); c.lineTo(px + 6, py - 7); c.moveTo(px, py); c.lineTo(px, py - 9); c.stroke(); } }
    c.restore();
  }
  var spuren = {
    pfeile: "alle",
    start: function (api) {
      var t = api.team;
      t.x = 400; t.y = 300; t.gefunden = {}; t.sagt = null; t.fertig = false;
      api.hinweis("Pfeile: die Lupe bewegen. Leertaste: genau hinschauen. Finde fünf Spuren.");
    },
    taste: function (api, k) {
      var t = api.team;
      if (t.fertig) return;
      if (k === "left") t.x = Math.max(40, t.x - 34);
      if (k === "right") t.x = Math.min(760, t.x + 34);
      if (k === "up") t.y = Math.max(120, t.y - 34);
      if (k === "down") t.y = Math.min(540, t.y + 34);
      if (k === "space") schau(api);
    },
    tippen: function (api, x, y) { api.team.x = Math.max(40, Math.min(760, x)); api.team.y = Math.max(120, Math.min(540, y)); schau(api); },
    zeichne: function (api, now) {
      var c = api.ctx, t = api.team;
      api.raum(WAND, "tag");
      // Dough Vinci's sunset on the wall
      c.save(); c.globalAlpha = 0.78;
      var gr = c.createLinearGradient(0, 160, 0, 420);
      gr.addColorStop(0, "#F59AB5"); gr.addColorStop(0.45, "#F2A24B"); gr.addColorStop(1, "#E5683B");
      c.fillStyle = gr; c.beginPath(); c.moveTo(150, 175); c.quadraticCurveTo(400, 150, 655, 190); c.lineTo(650, 415); c.lineTo(155, 418); c.closePath(); c.fill();
      c.fillStyle = "#FFD45A"; c.beginPath(); c.arc(300, 380, 70, Math.PI, 0); c.fill();
      c.strokeStyle = "rgba(255,240,200,0.7)"; c.lineWidth = 5; for (var r = 0; r < 4; r++) { c.beginPath(); c.moveTo(170, 300 + r * 26); c.quadraticCurveTo(400, 290 + r * 26, 640, 306 + r * 26); c.stroke(); }
      c.restore();
      // the programme taped over the sunset, and the smear
      c.save(); c.translate(530, 210); c.rotate(-0.05);
      c.fillStyle = "#FFFDF4"; c.fillRect(-90, -70, 180, 130); c.strokeStyle = api.INK; c.lineWidth = 3; c.strokeRect(-90, -70, 180, 130);
      c.fillStyle = api.INK; c.font = "700 16px Andika, sans-serif"; c.textAlign = "center"; c.fillText("FESTPROGRAMM", 0, -42);
      c.font = "700 11px Andika, sans-serif"; ["18 Uhr  Eröffnung", "19 Uhr  Musik", "20 Uhr  Tanz", "21 Uhr  Laternen"].forEach(function (z, i) { c.fillText(z, 0, -16 + i * 18); });
      c.restore();
      c.fillStyle = "rgba(205,95,40,0.8)"; [[448, 268, 60], [470, 272, 90], [492, 270, 46], [515, 274, 72]].forEach(function (d) { c.fillRect(d[0] - 5, d[1], 10, d[2]); c.beginPath(); c.arc(d[0], d[1] + d[2], 7, 0, Math.PI * 2); c.fill(); });
      SPUREN.forEach(function (s) { maleSpur(c, s, api.INK, !!t.gefunden[s.id]); });
      // the magnifying glass: what is under it is shown clearly
      c.save(); c.beginPath(); c.arc(t.x, t.y, 46, 0, Math.PI * 2); c.clip();
      c.fillStyle = "rgba(255,255,255,0.18)"; c.fillRect(t.x - 50, t.y - 50, 100, 100);
      SPUREN.forEach(function (s) { if (Math.abs(s.x - t.x) < 70 && Math.abs(s.y - t.y) < 70) maleSpur(c, s, api.INK, true); });
      c.restore();
      c.strokeStyle = "#5A3A2E"; c.lineWidth = 7; c.beginPath(); c.arc(t.x, t.y, 46, 0, Math.PI * 2); c.stroke();
      c.lineWidth = 10; c.lineCap = "round"; c.beginPath(); c.moveTo(t.x + 34, t.y + 34); c.lineTo(t.x + 70, t.y + 70); c.stroke();
      // the list
      api.box(14, 12, 300, 74, 14, "#FFF6E1", 3);
      api.text("Spurensuche an der Festwand", 164, 34, 16, api.INK, true);
      api.text(Object.keys(t.gefunden).length + " von 5 Spuren gefunden", 164, 62, 14, "#C5604F");
      if (t.sagt) { api.box(330, 12, 456, 74, 14, t.sagt.gut ? "#DFF0CF" : "#FFF6E1", 3); zeilen(api, t.sagt.t, 346, 36, 424, 14); }
    },
    auto: function (api) { var t = api.team; SPUREN.forEach(function (s) { t.gefunden[s.id] = true; }); t.fertig = true; setTimeout(function () { api.fertig({ alle: true }); }, 300); }
  };
  function schau(api) {
    var t = api.team, s = SPUREN.filter(function (q) { return !t.gefunden[q.id] && Math.abs(q.x - t.x) < 52 && Math.abs(q.y - t.y) < 52; })[0];
    if (!s) { t.sagt = { t: ["Hier ist nur Farbe. Viel Farbe.", "Nichts Besonderes. Nur eine Ameise.", "Hmm. Weitersuchen!"][Math.floor(Math.random() * 3)], gut: false }; return; }
    t.gefunden[s.id] = true; t.sagt = { t: s.name + ": " + s.t, gut: true };
    if (Object.keys(t.gefunden).length === 5) { t.fertig = true; setTimeout(function () { api.fertig({ alle: true }); }, 2600); }
  }

  /* ---------- Teil 4: Passiert oder gemeint? (sorting notes in the library) ---------- */
  var NOTIZEN = [
    { t: "Dough Vinci hat die ganze Nacht gemalt.", a: 0 },
    { t: "Der Sonnenuntergang ist das schönste Bild der Stadt.", a: 1, wer: "dv" },
    { t: "Um sechs Uhr hat Choc Noir das Programm aufgeklebt.", a: 0 },
    { t: "Die Ecke sah am wenigsten wichtig aus.", a: 1, wer: "cn" },
    { t: "Unter dem Programm klebt ein Zettel: «Frisch gemalt».", a: 0 },
    { t: "Choc Noir hat das mit Absicht gemacht.", a: 1, wer: "dv" },
    { t: "Gold Standard hat gesagt: «Mach doch.»", a: 0 },
    { t: "Ein Programm ist wichtiger als ein Bild.", a: 1, wer: "cn" }
  ];
  var TIPPS_SORT = ["Kann man das sehen oder nachprüfen? Dann ist es passiert.", "Würden alle das gleich sehen? Wenn nicht, ist es eine Meinung oder eine Vermutung."];
  var sortieren = {
    pfeile: "lr",
    start: function (api) {
      var t = api.team;
      t.i = 0; t.falsch = 0; t.sagt = null; t.flug = null; t.links = []; t.rechts = [];
      api.hinweis("← Das ist passiert.   → Das denkt oder glaubt jemand.");
    },
    taste: function (api, k) { if (k === "left") lege(api, 0); if (k === "right") lege(api, 1); },
    tippen: function (api, x) { lege(api, x < 400 ? 0 : 1); },
    zeichne: function (api, now) {
      var c = api.ctx, t = api.team;
      api.raum(BIB, "tag");
      c.fillStyle = "rgba(255,246,225,0.55)"; c.fillRect(0, 0, api.W, api.H);
      api.box(150, 12, 500, 62, 16, "#FFF6E1", 4);
      api.text("Passiert oder gemeint?", 400, 34, 21, api.INK, true);
      api.text("Sweetheart sortiert seine Notizen. Karte " + Math.min(8, t.i + 1) + " von 8", 400, 60, 14, api.INK);
      // the two piles
      [[0, "Das ist passiert", "#86A47C", t.links], [1, "Das denkt oder glaubt jemand", "#8C6BB1", t.rechts]].forEach(function (p) {
        var x = p[0] ? 430 : 30;
        api.box(x, 380, 340, 200, 16, "#FFFDF4", 3);
        api.box(x, 380, 340, 40, 16, p[2], 3);
        api.text((p[0] ? "→ " : "← ") + p[1], x + 170, 400, 16, "#FFF6E1", true);
        p[3].slice(-4).forEach(function (n, k) { zeilen(api, NOTIZEN[n].t, x + 14, 438 + k * 36, 312, 12); });
      });
      // the card
      var n = NOTIZEN[t.i];
      if (n) {
        var dx = t.wackel && now - t.wackel < 420 ? Math.sin((now - t.wackel) / 28) * 8 : 0;
        api.box(170 + dx, 110, 460, 140, 18, "#FFF6E1", 4);
        if (n.wer) api.kopf(n.wer, 0, 214 + dx, 236, 70);
        zeilen(api, n.t, (n.wer ? 260 : 196) + dx, 160, n.wer ? 350 : 410, 20, api.INK, !n.wer);
      }
      if (t.sagt) { api.box(120, 262, 560, 100, 14, t.sagt.gut ? "#DFF0CF" : "#FBD6CF", 3); zeilen(api, t.sagt.t, 140, 292, 520, 15, api.INK, true); }
    },
    auto: function (api) {
      var t = api.team;
      (function weiter() { if (t.i >= NOTIZEN.length) return; lege(api, NOTIZEN[t.i].a); setTimeout(weiter, 300); })();
    }
  };
  function lege(api, seiteNr) {
    var t = api.team, n = NOTIZEN[t.i];
    if (!n || t.zu) return;
    if (seiteNr !== n.a) { t.falsch++; t.wackel = performance.now(); t.sagt = { t: TIPPS_SORT[n.a], gut: false }; return; }
    (seiteNr ? t.rechts : t.links).push(t.i);
    t.sagt = { t: n.a ? "Genau. Das ist eine Meinung" + (n.wer ? " von " + NAMEN[n.wer] + "." : ".") + " Man darf sie haben. Aber sie ist nicht einfach passiert." : "Genau. Das ist passiert. Das kann man nachprüfen.", gut: true };
    t.i++;
    if (t.i >= NOTIZEN.length) { t.zu = true; setTimeout(function () { api.fertig({ falsch: t.falsch }); }, 1800); }
  }

  /* ---------- Teil 5: Was ist wirklich passiert? (timeline) ---------- */
  var KARTEN = [
    { wer: "gs", m: 3, t: "Gestern beim Teigkneten sagt Gold Standard: «Mach doch.» Er hört gar nicht richtig hin." },
    { wer: "dv", m: 1, t: "Dough Vinci malt die ganze Nacht. Einen riesigen Sonnenuntergang über die ganze Festwand." },
    { wer: "dv", m: 0, t: "Er klebt einen kleinen Zettel an den Rand: «Frisch gemalt! Trocknet bis Mittag.»" },
    { wer: "cn", m: 3, t: "Um sechs Uhr kommt Choc Noir mit dem Programm. Es hat keinen Platz mehr an der Wand." },
    { wer: "cn", m: 2, t: "Er klebt das Programm auf die Ecke, die am wenigsten wichtig aussieht. Genau über den Zettel." },
    { wer: "cc", m: 2, t: "Die Farbe ist noch nass. Das Programm klebt fest, der Sonnenuntergang ist verschmiert." }
  ];
  var START = [3, 0, 5, 2, 4, 1];
  var KX = 120, KY = 108, KW = 560, KH = 66, KG = 9;
  function richtig(t) { return t.ord.filter(function (k, i) { return k === i; }).length; }
  var zeitstrahl = {
    pfeile: "ud",
    start: function (api) {
      var t = api.team;
      t.ord = START.slice(); t.sel = 0; t.nimm = null; t.geloest = 0; t.zuege = 0;
      api.hinweis("↑ ↓ eine Karte wählen. Leertaste: nehmen, verschieben, ablegen.");
    },
    taste: function (api, k) {
      var t = api.team;
      if (t.geloest) return;
      if (k === "up" || k === "down") {
        var d = k === "up" ? -1 : 1, ziel = Math.max(0, Math.min(5, t.sel + d));
        if (t.nimm !== null && ziel !== t.sel) { var x = t.ord[ziel]; t.ord[ziel] = t.ord[t.sel]; t.ord[t.sel] = x; t.nimm = ziel; }
        t.sel = ziel; return;
      }
      if (k === "space") {
        if (t.nimm === null) t.nimm = t.sel;
        else { t.nimm = null; t.zuege++; pruefe(api); }
      }
    },
    tippen: function (api, x, y) {
      var t = api.team;
      if (t.geloest || x < KX || x > KX + KW) return;
      var i = Math.floor((y - KY) / (KH + KG));
      if (i < 0 || i > 5) return;
      if (t.nimm === null) { t.sel = i; t.nimm = i; return; }
      var a = t.ord[i]; t.ord[i] = t.ord[t.nimm]; t.ord[t.nimm] = a;
      t.sel = i; t.nimm = null; t.zuege++; pruefe(api);
    },
    zeichne: function (api) {
      var c = api.ctx, t = api.team;
      api.raum(WAND, "tag");
      c.fillStyle = "rgba(58,29,18,0.5)"; c.fillRect(0, 0, api.W, api.H);
      api.box(110, 14, 580, 78, 16, "#FFF6E1", 4);
      api.text("Was ist wirklich passiert?", 400, 40, 24, api.INK, true);
      api.text("Leg die Stücke in die richtige Reihenfolge: zuerst oben, zuletzt unten.", 400, 72, 15, api.INK);
      t.ord.forEach(function (k, i) {
        var kart = KARTEN[k], y = KY + i * (KH + KG), x = KX, gross = t.nimm === i;
        if (gross) x += 14;
        api.box(x, y, KW, KH, 14, t.geloest ? "#DFF0CF" : gross ? "#FFE9A8" : "#FFF6E1", t.sel === i ? 5 : 3);
        if (t.sel === i) { c.strokeStyle = gross ? "#E08A4A" : "#F2B632"; c.lineWidth = 5; api.rr(c, x - 4, y - 4, KW + 8, KH + 8, 16); c.stroke(); }
        api.text(String(i + 1), x + 24, y + KH / 2, 22, "#C5604F", true);
        api.kopf(kart.wer, kart.m, x + 78, y + KH - 3, 58);
        zeilen(api, kart.t, x + 118, y + 22, KW - 136, 15);
      });
      var r = richtig(t);
      api.box(250, 556, 300, 34, 14, t.geloest ? "#86A47C" : "#F2B632", 3);
      api.text(t.geloest ? "Genau so war es!" : r + " von 6 am richtigen Platz", 400, 574, 17, t.geloest ? "#FFF6E1" : api.INK);
    },
    auto: function (api) { api.team.ord = [0, 1, 2, 3, 4, 5]; pruefe(api); }
  };
  function pruefe(api) {
    var t = api.team;
    if (richtig(t) === 6 && !t.geloest) {
      t.geloest = performance.now();
      api.hinweis("Jetzt passt jedes Stück zum nächsten.");
      setTimeout(function () { api.fertig({ zuege: t.zuege }); }, 1500);
    } else if (t.zuege === 6) api.hinweis("Tipp: Was hat Gold Standard schon GESTERN gesagt?");
    else if (t.zuege === 10) api.hinweis("Tipp: Der Zettel kam, bevor das Programm darüber kam.");
  }

  /* ---------- Teil 9: Der goldene Rahmen ---------- */
  var DINGE = ["leer", "pinsel", "lupe", "herz"];
  /* eight places on the frame: two on each side (top, right, bottom, left) */
  var PLAETZE = [[320, 120, 0], [480, 120, 0], [610, 230, 1], [610, 350, 1], [480, 460, 2], [320, 460, 2], [190, 350, 3], [190, 230, 3]];
  function maleDing(c, art, x, y, ink) {
    c.save(); c.translate(x, y); c.lineWidth = 3; c.strokeStyle = ink;
    if (art === "pinsel") { c.rotate(-0.6); c.fillStyle = "#8A5A35"; c.fillRect(-4, -4, 8, 34); c.strokeRect(-4, -4, 8, 34); c.fillStyle = "#E5483B"; c.beginPath(); c.moveTo(-8, -4); c.quadraticCurveTo(0, -36, 8, -4); c.closePath(); c.fill(); c.stroke(); }
    if (art === "lupe") { c.fillStyle = "rgba(160,210,235,0.8)"; c.beginPath(); c.arc(-4, -6, 14, 0, Math.PI * 2); c.fill(); c.lineWidth = 5; c.strokeStyle = "#5A3A2E"; c.stroke(); c.beginPath(); c.moveTo(6, 4); c.lineTo(20, 18); c.stroke(); }
    if (art === "herz") { c.fillStyle = "#E5483B"; c.beginPath(); c.moveTo(0, 14); c.bezierCurveTo(-22, -2, -12, -22, 0, -8); c.bezierCurveTo(12, -22, 22, -2, 0, 14); c.fill(); c.stroke(); }
    if (art === "leer") { c.strokeStyle = "rgba(58,29,18,0.4)"; c.setLineDash([5, 5]); c.beginPath(); c.arc(0, 0, 18, 0, Math.PI * 2); c.stroke(); c.setLineDash([]); }
    c.restore();
  }
  function seiteOk(slots, s) { var a = slots[s * 2], b = slots[s * 2 + 1]; return (a === 1 && b === 2) || (a === 2 && b === 1); }
  var rahmen = {
    pfeile: "lr",
    start: function (api) {
      var t = api.team;
      t.slots = [0, 0, 0, 0, 0, 0, 0, 0]; t.sel = 0; t.fertig = false;
      api.hinweis("← → einen Platz am Rahmen wählen. Leertaste: Pinsel, Lupe, Herz oder leer.");
    },
    taste: function (api, k) {
      var t = api.team;
      if (t.fertig) return;
      if (k === "left") t.sel = (t.sel + 7) % 8;
      if (k === "right") t.sel = (t.sel + 1) % 8;
      if (k === "space") { t.slots[t.sel] = (t.slots[t.sel] + 1) % 4; check(api); }
    },
    tippen: function (api, x, y) {
      var t = api.team, best = -1, d = 9999;
      PLAETZE.forEach(function (p, i) { var q = Math.abs(p[0] - x) + Math.abs(p[1] - y); if (q < d) { d = q; best = i; } });
      if (d < 70) { t.sel = best; rahmen.taste(api, "space"); }
    },
    zeichne: function (api, now) {
      var c = api.ctx, t = api.team;
      api.raum(WAND, "tag");
      c.fillStyle = "rgba(58,29,18,0.35)"; c.fillRect(0, 0, api.W, api.H);
      // the golden frame with the programme inside
      c.fillStyle = "#F2B632"; c.strokeStyle = api.INK; c.lineWidth = 4; api.rr(c, 170, 100, 460, 380, 20); c.fill(); c.stroke();
      c.fillStyle = "#FFFDF4"; api.rr(c, 230, 160, 340, 260, 10); c.fill(); c.stroke();
      api.text("FESTPROGRAMM", 400, 196, 20, api.INK, true);
      ["18 Uhr  Eröffnung", "19 Uhr  Musik", "20 Uhr  Tanz", "21 Uhr  Laternen"].forEach(function (z, i) { api.text(z, 400, 238 + i * 34, 16, api.INK); });
      PLAETZE.forEach(function (p, i) {
        if (t.sel === i && !t.fertig) { c.strokeStyle = "#FFF6E1"; c.lineWidth = 5; c.beginPath(); c.arc(p[0], p[1], 30, 0, Math.PI * 2); c.stroke(); }
        maleDing(c, DINGE[t.slots[i]], p[0], p[1], api.INK);
      });
      var ok = [0, 1, 2, 3].filter(function (s) { return seiteOk(t.slots, s); }).length;
      var pinsel = t.slots.filter(function (s) { return s === 1; }).length, lupen = t.slots.filter(function (s) { return s === 2; }).length;
      api.kopf("dv", pinsel >= lupen && pinsel > 0 ? 1 : lupen > pinsel ? 3 : 0, 70, 300, 90);
      api.kopf("cn", lupen >= pinsel && lupen > 0 ? 1 : pinsel > lupen ? 3 : 0, 730, 300, 90);
      api.box(170, 500, 460, 84, 14, ok === 4 ? "#DFF0CF" : "#FFF6E1", 3);
      api.text("Auf jede Seite: ein Pinsel UND eine Lupe.", 400, 524, 16, api.INK);
      api.text(t.fertig ? "Beide strahlen. Der Rahmen gehört allen!" : ok + " von 4 Seiten passen für beide", 400, 556, 16, t.fertig ? "#3E6B2C" : "#C5604F");
      if (pinsel > lupen + 1) api.text("«Mehr Pinsel! Kunst!»", 70, 170, 13, "#FFF6E1");
      if (lupen > pinsel + 1) api.text("«Mehr Lupen! Ordnung!»", 730, 170, 13, "#FFF6E1");
      if (t.slots.some(function (s) { return s === 3; })) api.text("Ein Herz? Das darf bleiben.", 400, 88, 14, "#FFF6E1");
    },
    auto: function (api) { var t = api.team; t.slots = [1, 2, 2, 1, 1, 2, 2, 1]; check(api); }
  };
  function check(api) {
    var t = api.team;
    if (!t.fertig && [0, 1, 2, 3].every(function (s) { return seiteOk(t.slots, s); })) {
      t.fertig = true; api.hinweis("Jede Seite hat einen Pinsel und eine Lupe!");
      setTimeout(function () { api.fertig({ herzen: t.slots.filter(function (s) { return s === 3; }).length }); }, 1700);
    }
  }

  /* =====================================================================
     The story in ten parts
     ===================================================================== */
  var LEUTE = [
    wandBild("klebe"), { wer: "cc", x: 90, b: 0 }, { wer: "dv", x: 300, b: 2 }, { wer: "cn", x: 560, b: 2, flip: true }, { wer: "gs", x: 715, b: 3, flip: true }
  ];

  AB.add({
    id: "partei", nr: 9, titel: "Du bist doch mein Freund!",
    thema: "Freundschaft · Eigene Meinung · Mut",
    frage: "Muss ein Freund immer auf meiner Seite sein?",
    bild: STREIT, dauer: "etwa 45 Minuten · 10 Teile",
    text: "Dough Vinci hat über Nacht die Festwand bemalt. Choc Noir hat am Morgen das Festprogramm darübergeklebt. Jetzt streiten beide. Und beide wollen, dass Sweetheart sagt, wer recht hat.",
    start: "t1",
    teile: [
      { titel: "Lärm am Morgen", zeit: "Morgen", szene: "t1", text: "Der Morgen vor dem Fest. Irgendwo in der Stadt streitet jemand. Laut." },
      { titel: "Zwei Freunde, eine Wand", zeit: "Morgen", szene: "t2", text: "An der Festwand stehen Dough Vinci und Choc Noir. Beide wollen recht haben." },
      { titel: "Jeder erzählt ein Stück", zeit: "Vormittag", szene: "t3", text: "Sweetheart fragt alle, was heute Nacht passiert ist. Jeder weiss nur ein Stück." },
      { titel: "Passiert oder gemeint?", zeit: "Vormittag", szene: "t4", text: "In der Bibliothek sortiert Sweetheart, was er gehört hat." },
      { titel: "Was ist wirklich passiert?", zeit: "Mittag", szene: "t5", text: "Zurück an der Wand legt Sweetheart die Stücke in die richtige Reihenfolge." },
      { titel: "Sag ihm, dass ich recht habe!", zeit: "Mittag", szene: "t6", text: "Beide schauen Sweetheart an. Jetzt muss er etwas sagen." },
      { titel: "Nach dem Streit", zeit: "Nachmittag", szene: "t7", text: "Auf der Café-Terrasse merkt Sweetheart, was seine Worte bewirkt haben." },
      { titel: "Zurück zu den anderen", zeit: "Nachmittag", szene: "t8", text: "Manches kann man noch geradebiegen. Wenn man hingeht." },
      { titel: "Der goldene Rahmen", zeit: "Abend", szene: "t9", text: "An der Festwand gibt es vielleicht einen Platz für beides." },
      { titel: "Alle an die Wand", zeit: "Abend", szene: "t10", text: "Das Fest beginnt. Wer kommt, wer fehlt?" }
    ],
    /* test paths: Teil 2 first answer, Teil 6 decision, Teil 7 repair choice, Teil 8 Biscoff's question */
    auto: { "0": [2, 2], "1": [0, 0, 0], "2": [1, 1, 1], "3": [2, 3], "4": [0, 4, 0], "5": [1, 0, 2, 1], "6": [2, 1, 2, 0], "7": [2, 4, 1, 1] },
    spiele: { spuren: spuren, sortieren: sortieren, zeitstrahl: zeitstrahl, rahmen: rahmen },
    szenen: {

      /* ---------- Teil 1: Lärm am Morgen ---------- */
      t1: [
        { musik: "froh" }, { licht: "tag" },
        { stadt: {
          ziel: "Vom Festplatz her kommt Geschrei. Geh nachschauen.",
          start: [640, 1190],
          punkte: [
            { id: "t1topf", bild: TOPF, at: [600, 1062], h: 58, name: "den umgekippten Farbtopf ansehen", t: [
              { w: "*", t: "Ein Farbtopf liegt mitten auf dem Weg. Orange Tropfen führen zum Festplatz." },
              { w: "sh", p: "denkt", t: "Orange. Wer malt denn so früh am Morgen schon orange?" }
            ] },
            { id: "t1bb", wer: "bb", at: [522, 958], b: 0, name: "mit Biscoff reden", t: [
              { w: "bb", m: 2, t: "Hast du es gehört? An der Festwand ist Krieg. Ein Farbkrieg. Mit Klebeband." },
              { w: "bb", m: 1, t: "Ich gehe nicht hin. Wenn zwei streiten, fliegt bei mir immer etwas in die Luft. Meistens meine Tasse." },
              { wenn: function (m, g) { return g.draussen_repariert || g.draussen === "fragen"; }, dann: [
                { w: "bb", m: 0, t: "Aber du? Du kannst so etwas. Beim Turnier hast du auch die richtigen Worte gefunden." }
              ] }
            ] },
            { id: "t1cc", wer: "cc", at: [868, 748], flip: true, name: "mit Charming Churro reden", t: [
              { w: "cc", m: 2, t: "Darling! Dough Vinci und Choc Noir schreien sich an. Seit einer halben Stunde. Ohne Pause!" },
              { w: "cc", m: 1, t: "Ich habe zuerst gedacht, es ist ein Theaterstück. Dann habe ich gemerkt: Es gibt kein Ende." }
            ] },
            { id: "t1fest", ort: "festplatz", name: "auf den Festplatz gehen", ziel: true, t: [{ szene: "t2" }] }
          ],
          fertig: function () { return null; }
        } }
      ],

      /* ---------- Teil 2: Zwei Freunde, eine Wand ---------- */
      t2: [
        { musik: "spannend" },
        { ort: WAND, licht: "tag" }, { leute: LEUTE }, { sx: 180 },
        { w: "*", t: "Die grosse Festwand ist über Nacht bunt geworden. Und laut." },
        { w: "dv", m: 3, t: "Er hat mein Bild zugeklebt! Mitten auf den Sonnenuntergang!" },
        { w: "cn", m: 3, t: "Das ist kein Sonnenuntergang. Das ist das Festprogramm. Es hängt seit drei Jahren an dieser Wand." },
        { w: "dv", m: 3, t: "Und seit heute Nacht hängt hier Kunst!" },
        { w: "cn", m: 3, t: "Kunst, die nicht trocken war. Jetzt klebt das Programm fest. Und meine Handschuhe sind orange." },
        { w: "dv", m: 1, t: "Sweetheart! Zum Glück. Du bist doch mein Freund. Sag ihm, dass ich recht habe!" },
        { w: "cn", m: 0, t: "Sweetheart ist auch MEIN Freund. Sag ihm, wie man «Ordnung» schreibt." },
        { w: "sh", p: "verwirrt", t: "Ähm. Guten Morgen?" },
        { wenn: function (m, g) { return g.nichtich && g.nichtich !== "nie"; }, dann: [
          { w: "dv", m: 1, t: "Du hast mir im Atelier auch die Wahrheit gesagt, als es schwer war. Also: Sag die Wahrheit. Die Wahrheit ist, dass ich recht habe." }
        ] },
        { frage: "Was sagt Sweetheart zuerst?", wahl: [
          { t: "«Dough Vinci hat recht. Das Bild ist wunderschön!»", tun: [
            { setze: { erste: "dv" } },
            { w: "dv", m: 1, t: "Siehst du? SIEHST du?" },
            { w: "cn", m: 3, t: "Aha. Schön ist also wichtiger als lesbar. Notiert." },
            { w: "sh", p: "ab/sh-lacht-verlegen", t: "Hm. Eigentlich weiss ich gar nicht genau, was passiert ist." }
          ] },
          { t: "«Choc Noir hat recht. Das Programm muss man lesen können.»", tun: [
            { setze: { erste: "cn" } },
            { w: "cn", m: 1, t: "Danke. Endlich jemand mit Verstand." },
            { w: "dv", m: 3, t: "Verrat! Ein Herz aus Teig und dann so etwas!" },
            { w: "sh", p: "ab/sh-lacht-verlegen", t: "Hm. Eigentlich weiss ich gar nicht genau, was passiert ist." }
          ] },
          { t: "«Moment. Ich will zuerst verstehen, was passiert ist.»", tun: [
            { setze: { erste: "verstehen" } },
            { w: "dv", m: 0, t: "Na gut. Aber schnell. Die Farbe wird trocken, solange wir reden." },
            { w: "cn", m: 0, t: "Ermitteln. Das gefällt mir. Aber ich bin der Detektiv hier." }
          ] }
        ] },
        { w: "sh", p: "denkt", t: "Zuerst schaue ich mir die Wand ganz genau an. Wände lügen nicht. Glaube ich." },
        { w: "cn", m: 2, t: "Nimm meine Ersatzlupe. Aber gib sie zurück. Sie ist von meiner Grossmutter." },
        { spiel: "spuren" },
        { setze: { zettel: true } },
        { w: "sh", p: "denkt", t: "Ein Zettel unter dem Programm. Ein oranger Handschuh. Taubenfüsse. Die Wand erzählt mehr als die beiden zusammen." },
        { leute: [wandBild("klebe"), { wer: "cc", x: 90, b: 0 }, { id: "dvwut", bild: DVWUT, x: 330, h: 230 }, { wer: "cn", x: 590, b: 2, flip: true }] },
        { w: "dv", m: 3, t: "Ich gehe ins Atelier. Dort versteht mich wenigstens die Leinwand." },
        { w: "cn", m: 3, t: "Und ich gehe in mein Büro. Dort ist alles trocken." },
        { w: "*", t: "Beide gehen. In entgegengesetzte Richtungen. Gleichzeitig. Sie merken es nicht einmal." },
        { szene: "t3" }
      ],

      /* ---------- Teil 3: Jeder erzählt ein Stück ---------- */
      t3: [
        { musik: "froh" }, { licht: "tag" },
        { stadt: {
          ziel: "Frag alle, was passiert ist: Dough Vinci im Atelier, Choc Noir in seinem Büro im Museum, Gold Standard im Café.",
          start: [628, 1000],
          punkte: [
            { id: "t3atelier", ort: "atelier", name: "ins Atelier gehen", ziel: true, wenn: function (m) { return !m.dv; }, t: [
              { ort: ATELIER, licht: "tag" }, { leute: [{ wer: "dv", x: 520, b: 0, flip: true }] }, { sx: 240 },
              { w: "dv", m: 0, t: "Ich habe gestern Gold Standard gefragt, ob ich die Festwand bemalen darf. Er hat gesagt: «Mach doch.»" },
              { w: "dv", m: 1, t: "Also habe ich die ganze Nacht gemalt. Für alle! Und dann kommt Herr Ordnung mit seinem Klebeband." },
              { w: "sh", p: "hoert-zu", t: "Hast du Choc Noir gesagt, dass du die Wand bemalst?" },
              { w: "dv", m: 2, t: "… Er schläft nachts. Glaube ich. Niemand weiss, wo Choc Noir nachts ist." },
              { w: "dv", m: 0, t: "Ich habe einen Zettel an den Rand geklebt. «Frisch gemalt». Ganz klein. Grosse Zettel stören die Kunst." },
              { setze: { dv: true } }
            ] },
            { id: "t3museum", ort: "museum", name: "zu Choc Noirs Büro im Museum gehen", ziel: true, wenn: function (m) { return !m.cn; }, t: [
              { ort: BUERO, licht: "tag" }, { leute: [{ wer: "cn", x: 520, b: 0, flip: true }] }, { sx: 240 },
              { w: "cn", m: 0, t: "Um sechs Uhr komme ich. Wie jedes Jahr am Fest-Morgen. Das Programm muss an diese Wand, sonst findet niemand die Bühne." },
              { w: "cn", m: 3, t: "Die ganze Wand voller Farbe. Kein Platz. Also habe ich die Ecke genommen, die am wenigsten wichtig aussieht." },
              { w: "sh", p: "hoert-zu", t: "War die Farbe da noch nass?" },
              { w: "cn", m: 2, t: "Ich habe nicht nachgeschaut. Ich war … ärgerlich. Mich hat keiner gefragt." },
              { w: "cn", m: 0, t: "Hier, meine Notizen. Ein Detektiv schreibt alles auf. Auch wenn er wütend ist. Vor allem dann." },
              { setze: { cn: true } }
            ] },
            { id: "t3cafe", ort: "cafe", name: "ins Café gehen", ziel: true, wenn: function (m) { return !m.gs; }, t: [
              { ort: CAFE, licht: "tag" }, { leute: [{ wer: "gs", x: 520, b: 3, flip: true }] }, { sx: 240 },
              { w: "gs", m: 2, t: "Ich soll «Mach doch» gesagt haben? Ich war gerade beim Teigkneten!" },
              { w: "gs", m: 3, t: "Ich dachte, er meint die kleine Wand hinter dem Café. Nicht DIE Festwand." },
              { w: "gs", m: 0, t: "Und das Programm muss bis Mittag hängen. Die Leute fragen schon, wo die Bühne ist." },
              { setze: { gs: true } }
            ] },
            { id: "t3cc", wer: "cc", at: [868, 748], flip: true, name: "mit Charming Churro reden", t: [
              { w: "cc", m: 1, t: "Ich habe alles gesehen, Darling. Beide waren ein bisschen laut und ein bisschen unfreundlich." },
              { w: "cc", m: 1, t: "Und Choc Noir hat sich aus Versehen in den grossen Pinsel gesetzt. Das war ehrlich gesagt der beste Teil." }
            ] }
          ],
          fertig: function (m) { return m.dv && m.cn && m.gs ? [
            { w: "sh", p: "denkt", t: "Drei Freunde, drei Geschichten. Und alle stimmen ein bisschen. Ich muss das ordnen. In Ruhe." },
            { szene: "t4" }
          ] : null; }
        } }
      ],

      /* ---------- Teil 4: Passiert oder gemeint? ---------- */
      t4: [
        { musik: "ruhig" }, { licht: "tag" },
        { stadt: {
          ziel: "In der Bibliothek ist es still. Dort kann Sweetheart nachdenken.",
          punkte: [
            { id: "t4bib", ort: "bibliothek", name: "in die Bibliothek gehen", ziel: true, t: [
              { ort: BIB, licht: "tag" }, { leute: [] }, { sx: 300 },
              { w: "*", t: "Die Bibliothekarin schaut über ihre Brille: «Hier wird nur geflüstert. Auch Streit.»" },
              { w: "sh", p: "denkt", t: "Manches, was ich gehört habe, ist passiert. Und manches findet nur jemand so. Das sortiere ich jetzt." },
              { spiel: "sortieren" },
              { w: "sh", p: "denkt", t: function (m) { var f = (m.spiel_sortieren && m.spiel_sortieren.falsch) || 0; return f ? "Gar nicht so einfach. Wenn jemand etwas laut genug sagt, klingt es fast wie eine Tatsache." : "Wenn man es aufschreibt, sieht man es sofort: Viel von dem Streit sind Meinungen."; } },
              { w: "sh", p: "denkt", t: "«Choc Noir hat das mit Absicht gemacht» ist gar nicht passiert. Das glaubt nur Dough Vinci." },
              { szene: "t5" }
            ] }
          ],
          fertig: function () { return null; }
        } }
      ],

      /* ---------- Teil 5: Was ist wirklich passiert? ---------- */
      t5: [
        { musik: "froh" }, { licht: "tag" },
        { stadt: {
          ziel: "Zurück zur Festwand. Dort legt Sweetheart die Stücke zusammen.",
          start: [272, 1205],
          punkte: [
            { id: "t5bb", wer: "bb", at: [522, 958], b: 0, name: "mit Biscoff reden", t: [
              { w: "bb", m: 1, t: "Ist der Farbkrieg vorbei? Ich habe einen weissen Lappen dabei. Zum Winken. Für den Frieden." }
            ] },
            { id: "t5fest", ort: "festplatz", name: "zur Festwand gehen", ziel: true, t: [
              { ort: WAND, licht: "tag" }, { leute: [wandBild("klebe"), { wer: "cc", x: 90, b: 0 }] }, { sx: 440 },
              { w: "sh", p: "denkt", t: "Jeder hat mir ein Stück erzählt. Keiner das Ganze. Ich lege die Stücke in die richtige Reihenfolge." },
              { spiel: "zeitstrahl" },
              { w: "sh", p: "denkt", t: "Jetzt sehe ich es. Beide hatten einen Grund. Und beide haben etwas nicht gefragt." },
              { szene: "t6" }
            ] }
          ],
          fertig: function () { return null; }
        } }
      ],

      /* ---------- Teil 6: Sag ihm, dass ich recht habe! ---------- */
      t6: [
        { musik: "spannend" },
        { ort: WAND, licht: "tag" }, { leute: LEUTE }, { sx: 430 },
        { w: "*", t: "Am Mittag stehen alle wieder vor der Wand. Dough Vinci links, Choc Noir rechts. Dazwischen: Sweetheart." },
        { w: "dv", m: 0, t: "Also, Sweetheart? Du hast alle gefragt. Jetzt sag ihm, dass ich recht habe." },
        { w: "cn", m: 0, t: "Oder sag ihm, dass ER aufräumen muss. Das geht auch." },
        { inneres: {
          frage: "Beide schauen Sweetheart an.",
          gedanken: [
            { name: "Freund Dough Vinci", farbe: "#8FA24B", t: "Dough Vinci hat die ganze Nacht gemalt. Für uns alle. Ich will nicht, dass er traurig ist." },
            { name: "Freund Choc Noir", farbe: "#5A3A2E", t: "Choc Noir war um sechs Uhr da. Wie jedes Jahr. Keiner sagt ihm je Danke dafür." },
            { name: "Angst", farbe: "#749CBE", t: "Wenn ich mich nicht für einen entscheide, sind vielleicht beide sauer auf mich." },
            { name: "Gerechtigkeit", farbe: "#DBA946", t: function (m) { return m.erste === "verstehen" ? "Keiner hat ganz recht. Keiner hat ganz unrecht." : "Heute Morgen habe ich schnell einem recht gegeben. Jetzt weiss ich mehr. Keiner hat ganz recht."; } },
            { name: "Ein Wunsch", farbe: "#D97B8A", t: "Ich will einfach, dass wir heute Abend alle zusammen feiern." }
          ],
          schluss: "Ein Freund sein heisst nicht, immer gleicher Meinung zu sein. Sweetheart darf beide gern haben und trotzdem sagen, was er sieht."
        } },
        { frage: "Was sagt Sweetheart?", wahl: [
          { t: "«Dough Vinci hat recht. Choc Noir, du hättest nachschauen müssen.»", tun: [
            { setze: { weg: "dv" } }, { merke: { partei: "dv" } },
            { w: "dv", m: 1, t: "Ha! Kunst gewinnt! Komm, Partner, wir trinken einen Kakao." },
            { w: "cn", m: 3, t: "Aha. So ist das also." },
            { weg: "cn" },
            { w: "*", t: "Choc Noir geht. Ohne Witz. Das ist bei ihm ein schlechtes Zeichen." },
            { szene: "t7" }
          ] },
          { t: "«Choc Noir hat recht. Dough Vinci, du hättest fragen müssen.»", tun: [
            { setze: { weg: "cn" } }, { merke: { partei: "cn" } },
            { w: "cn", m: 1, t: "Danke. Gerechtigkeit ist wiederhergestellt." },
            { w: "dv", m: 3, t: "Gerechtigkeit? Mein Sonnenuntergang ist zerstört, und alle stehen auf der Seite des Klebebands!" },
            { weg: "dv" }, { stelle: { id: "dvweg", bild: "spiel/cn/dough-vinci-empoert.webp", x: 160, h: 200 } },
            { w: "*", t: "Dough Vinci stapft davon. Mit einem Pinsel, aus dem es noch tropft." },
            { weg: "dvweg" },
            { szene: "t7" }
          ] },
          { t: "«Ich sage euch, was ich gesehen habe: Ihr habt beide einen Grund. Und beide habt ihr etwas nicht gefragt.»", tun: [
            { setze: { weg: "beide" } }, { merke: { partei: "beide" } },
            { w: "dv", m: 3, t: "Was? Ich dachte, du bist MEIN Freund!" },
            { w: "cn", m: 2, t: "Das ist … unangenehm genau." },
            { w: "sh", p: "mutig", t: "Ich bin euer Freund. Von euch beiden. Gerade deshalb sage ich es euch." },
            { w: "*", t: "Eine Weile sagt keiner etwas. Eine Taube landet auf dem Programm und rutscht ab." },
            { w: "cn", m: 0, t: "… Ich hätte nachschauen können, ob die Farbe trocken ist." },
            { w: "dv", m: 0, t: "Und ich hätte einen Zettel schreiben können. Einen, den man sieht. Einen RIESIGEN." },
            { szene: "t7" }
          ] },
          { t: "«Erzählt es einander. Nicht mir. Ich höre zu.»", tun: [
            { setze: { weg: "zuhoeren" } }, { merke: { partei: "zuhoeren" } },
            { w: "dv", m: 2, t: "Einander? Aber er hört doch nie zu." },
            { w: "cn", m: 0, t: "Ich höre immer zu. Das ist mein Beruf." },
            { w: "sh", p: "hoert-zu", t: "Dann fang an, Dough Vinci. Und Choc Noir hört zu. Danach umgekehrt." },
            { w: "dv", m: 0, t: "Ich habe die ganze Nacht gemalt. Ich wollte, dass das Fest schön aussieht. Für alle. Auch für dich." },
            { w: "cn", m: 2, t: "… Für mich auch?" },
            { w: "cn", m: 0, t: "Ich war um sechs Uhr da. Ich wollte nur, dass die Leute die Bühne finden. Ich habe nicht gesehen, dass die Farbe nass war." },
            { w: "dv", m: 2, t: "Du hast es nicht gesehen? Ich dachte, du hast es mit Absicht gemacht." },
            { w: "cn", m: 0, t: "Ich mache vieles mit Absicht. Das nicht." },
            { szene: "t7" }
          ] },
          { t: "«Macht das unter euch aus. Ich halte mich raus.»", tun: [
            { setze: { weg: "raus" } }, { merke: { partei: "raus" } },
            { w: "dv", m: 3, t: "Toll. Danke für nichts." },
            { w: "cn", m: 3, t: "Ein neutraler Zeuge. Wie ein Laternenpfahl." },
            { w: "*", t: "Sweetheart geht. Hinter ihm wird es lauter. Dann reisst etwas." },
            { szene: "t7" }
          ] }
        ] }
      ],

      /* ---------- Teil 7: Nach dem Streit ---------- */
      t7: [
        testM(),
        { musik: "ruhig" }, { licht: "tag" },
        { stadt: {
          ziel: "Auf der Café-Terrasse gibt es Kakao. Und Neuigkeiten.",
          start: [628, 1000],
          punkte: [
            { id: "t7bb", wer: "bb", at: [522, 958], b: 0, name: "mit Biscoff reden", wenn: function (m) { return !friedlich(m); }, t: [
              { w: "bb", m: 3, t: function (m) { return m.weg === "raus" ? "Ich habe es gehört. Es hat gerissen. Das Programm UND der Sonnenuntergang. Jetzt sind beide traurig." : "Einer von beiden sitzt jetzt allein. Ich kenne das. Das ist kein schönes Allein."; } }
            ] },
            { id: "t7bb2", wer: "bb", at: [522, 958], b: 1, name: "mit Biscoff reden", wenn: function (m) { return friedlich(m); }, t: [
              { w: "bb", m: 1, t: "Ich habe meinen Friedens-Lappen gar nicht gebraucht! Die zwei trinken zusammen Kakao. Auf der Terrasse. Am SELBEN Tisch!" }
            ] },
            { id: "t7cafe", ort: "cafe", name: "auf die Café-Terrasse gehen", ziel: true, t: [{ szene: "t7b" }] }
          ],
          fertig: function () { return null; }
        } }
      ],
      t7b: [
        { musik: "ruhig" },
        { ort: TERRASSE, licht: "tag" }, { leute: [{ wer: "cc", x: 600, b: 0, flip: true }] }, { sx: 300 },
        { wenn: function (m) { return friedlich(m); }, dann: [
          { stelle: { wer: "dv", x: 420, b: 1, flip: true } }, { stelle: { wer: "cn", x: 720, b: 1, flip: true } },
          { w: "*", t: "Auf der Terrasse sitzen Dough Vinci und Choc Noir am selben Tisch. Sie reden nicht viel. Aber sie teilen sich ein Stück Kuchen." },
          { w: "cc", m: 1, t: "Darling, das hast du gut gemacht. Keiner hat gewonnen. Und trotzdem lächeln beide ein bisschen." },
          { augen: {
            titel: "Der gleiche Morgen, mit anderen Augen.",
            seiten: [
              ["dv", 0, "Ich wollte, dass Sweetheart zu mir hält. Aber ehrlich: Hätte er nur mir recht gegeben, hätte ich nie gemerkt, dass Choc Noir es gar nicht böse gemeint hat."],
              ["cn", 0, "Ich wollte gewinnen. Gegen Farbe. Das ist, wenn man es laut sagt, ein bisschen seltsam."],
              ["gs", 3, "Ich habe «Mach doch» gesagt, ohne zuzuhören. Ein bisschen ist das auch mein Streit."],
              ["sh", "besorgt", "Beide waren meine Freunde. Es war schwer, keinem einfach recht zu geben. Mein Herz hat ganz schön geklopft."]
            ],
            schluss: "Ein Freund darf auch sagen: «Ich sehe es anders.» Das ist manchmal das Freundlichste, was man tun kann."
          } },
          { setze: { augen: true, plan: "zusammen" } },
          { w: "cn", m: 0, t: "Nur ein Problem ist noch da: Das Programm klebt im Sonnenuntergang fest. Und niemand findet die Bühne." },
          { w: "sh", p: "denkt", t: "Und wenn wir das nicht wegmachen? Wenn das Programm einfach … Teil des Bildes wird?" },
          { w: "dv", m: 2, t: "Ein Programm IM Kunstwerk? Mit einem Rahmen aus Gold?" },
          { w: "cn", m: 2, t: "Und mit einer Lupe, damit man die Schrift findet." },
          { w: "dv", m: 1, t: "Ich hole das Gold aus dem Atelier!" },
          { w: "cn", m: 1, t: "Und ich die Lupen-Schablone aus meinem Büro. Wir treffen uns an der Wand." },
          { szene: "t8" }
        ] },
        { wenn: function (m) { return !friedlich(m); }, dann: [
          { w: "*", t: "Mittag. Sweetheart sitzt auf der Café-Terrasse. Sein Kakao wird kalt." },
          { wenn: function (m) { return m.weg === "dv"; }, dann: [
            { stelle: { wer: "dv", x: 420, b: 1, flip: true } },
            { w: "dv", m: 1, t: "Danke, Partner. Du bist der Einzige, der Kunst versteht." },
            { w: "cc", m: 3, t: "Choc Noir sitzt allein in seinem Büro. Er schreibt das Programm von Hand ab. Hundert Mal. Für jede Laterne eins." }
          ] },
          { wenn: function (m) { return m.weg === "cn"; }, dann: [
            { stelle: { wer: "cn", x: 420, b: 3, flip: true } },
            { w: "cn", m: 1, t: "Das Programm hängt jetzt. Ordnung ist das halbe Fest." },
            { w: "cc", m: 3, t: "Und Dough Vinci sitzt in seinem Atelier und streicht seinen Sonnenuntergang grau an. Er sagt, das passe jetzt besser zu seiner Stimmung." }
          ] },
          { wenn: function (m) { return m.weg === "raus"; }, dann: [
            { w: "cc", m: 3, t: "Hast du es gehört? Beim Streiten ist das Programm zerrissen. Und der Sonnenuntergang auch. Jetzt redet keiner mehr mit dem anderen." },
            { w: "cc", m: 0, t: "Sie haben beide gesagt, du hättest helfen können." }
          ] },
          { w: "sh", p: "ab/sh-traurig-herz", t: "Eigentlich wollte ich doch, dass wir heute Abend alle zusammen feiern." },
          { augen: {
            titel: "Der gleiche Streit, mit anderen Augen.",
            seiten: [
              ["dv", 3, "Ich wollte, dass Sweetheart zu mir hält. Wenn ein Freund nicht zu mir hält, wer dann?"],
              ["cn", 3, function (m) { return m.weg === "dv" ? "Er hat einfach dem recht gegeben, der lauter war. Dabei war ich um sechs Uhr da. Wie immer. Keiner sieht das." : "Ich wollte, dass Sweetheart zu mir hält. Ich glaube, ich wollte vor allem, dass jemand sieht, was ich jeden Morgen mache."; }],
              ["gs", 3, "Ich habe «Mach doch» gesagt, ohne zuzuhören. Ein bisschen ist das auch mein Streit."],
              ["sh", "besorgt", function (m) { return m.weg === "raus" ? "Ich wollte keinem wehtun. Darum habe ich nichts gesagt. Aber nichts sagen hat auch wehgetan." : "Ich habe dem einen recht gegeben, damit es schnell vorbei ist. Aber jetzt ist der andere allein."; }]
            ],
            schluss: "Recht geben ist leicht, wenn man jemanden gern hat. Aber ein Freund darf auch sagen: «Ich sehe es anders.»"
          } },
          { setze: { augen: true } },
          { wenn: function (m) { return !!seite(m); }, dann: [
            { frage: "Was macht Sweetheart jetzt?", wahl: [
              { t: function (m) { return "Zu " + NAMEN[andere(m)] + " gehen und ehrlich sagen, dass er es sich zu einfach gemacht hat."; }, tun: [
                { setze: { repariert: true, plan: "besuch" } }, { merke: { partei_repariert: true } }, { szene: "t8" }
              ] },
              { t: "Beide zusammen an die Festwand holen. Charming Churro hilft.", tun: [
                { setze: { repariert: true, plan: "holen" } }, { merke: { partei_repariert: true } },
                { w: "cc", m: 1, t: "Mit Vergnügen, Darling. Ich hole den Detektiv, du den Künstler." },
                { szene: "t8" }
              ] },
              { t: "Nichts mehr machen. Es ist ja nicht sein Streit.", tun: [
                { setze: { plan: "still" } }, { szene: "t8" }
              ] }
            ] }
          ], sonst: [
            { frage: "Was macht Sweetheart jetzt?", wahl: [
              { t: "Zurück zur Wand gehen und sagen, was er gesehen hat.", tun: [
                { setze: { repariert: true, plan: "zurueck" } }, { merke: { partei_repariert: true } }, { szene: "t8" }
              ] },
              { t: "Nichts mehr machen. Es ist ja nicht sein Streit.", tun: [
                { setze: { plan: "still" } }, { szene: "t8" }
              ] }
            ] }
          ] }
        ] }
      ],

      /* ---------- Teil 8: Zurück zu den anderen ---------- */
      t8: [
        testM(),
        { tun: function (m) { if (!m.plan) m.plan = friedlich(m) ? "zusammen" : seite(m) ? "besuch" : "zurueck"; } },
        { musik: "froh" }, { licht: "tag" },
        { stadt: {
          ziel: function (m) {
            if (m.plan === "besuch") return m.weg === "dv" ? "Choc Noir sitzt in seinem Büro im Museum. Geh zu ihm." : "Dough Vinci ist im Atelier. Geh zu ihm.";
            if (m.plan === "holen") return "Hol Dough Vinci im Atelier ab. Charming Churro holt Choc Noir.";
            if (m.plan === "zurueck") return "Geh zurück zur Festwand.";
            if (m.plan === "zusammen") return "Hilf beim Holen: Gold im Atelier, die Lupen-Schablone im Museum. Dann zur Festwand.";
            return "Ein langer Nachmittag. Wohin geht Sweetheart?";
          },
          start: [965, 428],
          punkte: [
            /* go and see the one who is alone */
            { id: "t8besuchcn", ort: "museum", name: "zu Choc Noirs Büro gehen", ziel: true, wenn: function (m) { return m.plan === "besuch" && m.weg === "dv"; }, t: [
              { musik: "ruhig" },
              { ort: BUERO, licht: "tag" }, { leute: [{ id: "cnsitzt", bild: CNSITZT, x: 520, h: 200 }] }, { sx: 260 },
              { w: "*", t: "Choc Noir sitzt im Büro auf dem Boden. Um ihn herum liegen zweiundvierzig handgeschriebene Programme." },
              { w: "sh", p: "entschuldigt", t: "Choc Noir, ich habe vorhin einfach Dough Vinci recht gegeben. Ich wollte, dass es schnell vorbei ist. Dabei hattest du auch einen Grund." },
              { w: "cn", m: 0, t: "… Du hast es dir einfach gemacht." },
              { w: "sh", p: "hoert-zu", t: "Ja. Es tut mir leid." },
              { w: "cn", m: 2, t: "Das tut mir … gut zu hören. Ein bisschen. Ich bin noch nicht fertig mit Ärgerlichsein. Aber ich komme mit." },
              { szene: "t9" }
            ] },
            { id: "t8besuchdv", ort: "atelier", name: "ins Atelier gehen", ziel: true, wenn: function (m) { return m.plan === "besuch" && m.weg === "cn"; }, t: [
              { musik: "ruhig" },
              { ort: ATELIER, licht: "tag" }, { leute: [rahmenBild("dvbild", DVSCHAEM, 540, 150, 250, 0.03)] }, { sx: 230 },
              { w: "*", t: "Dough Vinci steht vor einer Leinwand. Sie ist ganz grau. Er nennt sie «Verrat in Grau»." },
              { w: "sh", p: "entschuldigt", t: "Dough Vinci, ich habe vorhin einfach Choc Noir recht gegeben. Ich wollte, dass es schnell vorbei ist. Dabei hattest du auch einen Grund." },
              { w: "dv", m: 3, t: "Du hast mich vor allen blamiert." },
              { w: "sh", p: "hoert-zu", t: "Das wollte ich nicht. Es tut mir leid." },
              { w: "dv", m: 0, t: "… Na gut. Aber nur, weil Grau mir sowieso nicht steht. Ich komme mit." },
              { szene: "t9" }
            ] },
            /* fetch both, with Churro */
            { id: "t8holen", ort: "atelier", name: "Dough Vinci im Atelier abholen", ziel: true, wenn: function (m) { return m.plan === "holen" && !m.geholt; }, t: [
              { ort: ATELIER, licht: "tag" }, { leute: [{ wer: "dv", x: 520, b: 3, flip: true }] }, { sx: 260 },
              { w: "sh", p: "entschuldigt", t: function (m) { return m.weg === "dv" ? "Dough Vinci, kommst du mit zur Wand? Ich habe dir vorhin recht gegeben, weil es schnell gehen sollte. Aber Choc Noir hatte auch einen Grund." : "Dough Vinci, kommst du mit zur Wand? Ich habe vorhin Choc Noir recht gegeben, weil es schnell gehen sollte. Das war nicht fair."; } },
              { w: "dv", m: 2, t: "Zur Wand? Wo der Klebeband-Detektiv ist? … Na gut. Aber ich nehme meinen grössten Pinsel mit. Zur Sicherheit." },
              { setze: { geholt: true } }
            ] },
            { id: "t8holenfest", ort: "festplatz", name: "mit Dough Vinci zur Festwand gehen", ziel: true, wenn: function (m) { return m.plan === "holen" && m.geholt; }, t: [{ szene: "t9" }] },
            /* go back to the wall */
            { id: "t8zurueck", ort: "festplatz", name: "zur Festwand gehen", ziel: true, wenn: function (m) { return m.plan === "zurueck"; }, t: [{ szene: "t9" }] },
            /* the friendly paths: fetch the gold and the stencil */
            { id: "t8gold", ort: "atelier", name: "das Gold im Atelier holen", ziel: true, wenn: function (m) { return m.plan === "zusammen" && !m.gold; }, t: [
              { ort: ATELIER, licht: "tag" }, { leute: [{ wer: "dv", x: 520, b: 1, flip: true }] }, { sx: 260 },
              { w: "dv", m: 1, t: "Das beste Gold der Stadt! Pass auf, es glänzt so stark, dass Tauben davon niesen." },
              { setze: { gold: true } }
            ] },
            { id: "t8lupe", ort: "museum", name: "die Lupen-Schablone im Museum holen", ziel: true, wenn: function (m) { return m.plan === "zusammen" && !m.lupe; }, t: [
              { ort: BUERO, licht: "tag" }, { leute: [{ wer: "cn", x: 520, b: 1, flip: true }] }, { sx: 260 },
              { w: "cn", m: 1, t: "Die Lupen-Schablone. Streng geheim. Ich habe sie selbst ausgeschnitten. Mit einer Nagelschere. Drei Stunden." },
              { setze: { lupe: true } }
            ] },
            { id: "t8zusammen", ort: "festplatz", name: "zur Festwand gehen", ziel: true, wenn: function (m) { return m.plan === "zusammen" && m.gold && m.lupe; }, t: [{ szene: "t9" }] },
            /* a long afternoon alone: one more chance */
            { id: "t8bb", wer: "bb", at: [522, 958], b: 0, name: "mit Biscoff reden", ziel: true, wenn: function (m) { return m.plan === "still" && !m.still; }, t: [
              { w: "bb", m: 3, t: "Weisst du, was ich mache, wenn zwei Freunde streiten? Ich verstecke mich in der Werkstatt." },
              { w: "bb", m: 0, t: "Aber du bist nicht ich. Du findest manchmal die richtigen Worte. Willst du nicht doch noch hingehen?" },
              { frage: "Was macht Sweetheart?", wahl: [
                { t: "«Du hast recht. Ich gehe doch noch hin.»", tun: [
                  { setze: { repariert: true, spaet: true, plan: "zurueck" } }, { merke: { partei_repariert: true } },
                  { w: "bb", m: 1, t: "Ich komme mit! Mit dem Friedens-Lappen." },
                  { szene: "t9" }
                ] },
                { t: "«Nein. Das ist ihr Streit, nicht meiner.»", tun: [
                  { w: "bb", m: 0, t: "Okay. Das darfst du auch so sehen." },
                  { setze: { still: true } }
                ] }
              ] }
            ] },
            { id: "t8heim", ort: "zimmer", name: "nach Hause gehen", ziel: true, wenn: function (m) { return m.plan === "still" && m.still; }, t: [{ szene: "t9" }] }
          ],
          fertig: function () { return null; }
        } }
      ],

      /* ---------- Teil 9: Der goldene Rahmen ---------- */
      t9: [
        testM(),
        { wenn: function (m) { return m.plan === "still" && !m.repariert; }, dann: [{ szene: "t9still" }] },
        { musik: "froh" },
        { ort: WAND, licht: "tag" }, { leute: [wandBild("klebe"), { wer: "dv", x: 270, b: 1 }, { wer: "cn", x: 590, b: 3, flip: true }, { wer: "gs", x: 715, b: 0, flip: true }] }, { sx: 430 },
        { wenn: function (m) { return m.plan === "holen"; }, dann: [
          { stelle: { wer: "cc", x: 90, b: 1 } },
          { w: "cc", m: 1, t: "Lieferung! Ein Detektiv, frisch abgeholt." },
          { w: "sh", p: "entschuldigt", t: function (m) { return "Ich habe heute Mittag " + NAMEN[seite(m)] + " recht gegeben, weil es schnell gehen sollte. Das war nicht fair. Ihr hattet beide einen Grund."; } }
        ] },
        { wenn: function (m) { return m.plan === "zurueck"; }, dann: [
          { wenn: function (m) { return m.spaet; }, dann: [{ stelle: { wer: "bb", x: 90, b: 1 } }, { w: "bb", m: 1, t: "Wir kommen in Frieden! Ich habe den Lappen dabei." }] },
          { w: "sh", p: "entschuldigt", t: "Ich hätte vorhin nicht einfach gehen sollen. Darf ich euch sagen, was ich gesehen habe?" },
          { w: "cn", m: 0, t: "Ein Zeuge, der zurückkommt. Selten. Sprich." },
          { w: "sh", p: "spricht", t: "Ihr hattet beide einen Grund. Dough Vinci wollte das Fest schön machen. Choc Noir wollte, dass alle die Bühne finden. Und beide habt ihr etwas nicht gefragt." },
          { w: "dv", m: 0, t: "… Das klingt ärgerlich vernünftig." }
        ] },
        { w: "gs", m: 3, t: "Ich muss auch etwas sagen. Ich habe «Mach doch» gesagt, ohne zuzuhören. Entschuldigung, euch beiden." },
        { wenn: function (m) { return m.plan !== "zusammen"; }, dann: [
          { w: "sh", p: "denkt", t: "Und wenn das Programm einfach … Teil des Bildes wird?" },
          { w: "dv", m: 2, t: "Ein Programm IM Kunstwerk? Ein Rahmen aus Gold um die Uhrzeiten?" },
          { w: "cn", m: 2, t: "Und eine kleine Lupe. Damit man die Schrift besser findet." }
        ], sonst: [
          { w: "dv", m: 1, t: "Das Gold ist da! Die Lupen auch! Jetzt nur noch: Wer malt was wohin?" }
        ] },
        { w: "dv", m: 1, t: "Ich male Pinsel an den Rahmen. Überall Pinsel!" },
        { w: "cn", m: 0, t: "Und ich Lupen. Überall Lupen." },
        { w: "sh", p: "spricht", t: "Wie wäre es mit: auf jede Seite ein Pinsel UND eine Lupe?" },
        { spiel: "rahmen" },
        { w: "dv", m: 1, t: "Das ist … Kunst. Mit Ordnung. Ich hasse, wie gut das ist." },
        { w: "cn", m: 1, t: "Warum streiten Farben nie lange? … Weil sie sich am Ende doch mischen." },
        { w: "dv", m: 1, t: "Das war furchtbar. Erzähl ihn nochmal." },
        { wenn: function (m) { return m.spiel_rahmen && m.spiel_rahmen.herzen; }, dann: [
          { w: "cn", m: 2, t: "Da ist noch ein Herz. Wer war das?" },
          { w: "sh", p: "ab/sh-lacht-verlegen", t: "Das … darf bleiben, oder?" }
        ] },
        { wenn: function (m) { return m.weg === "beide"; }, dann: [
          { wert: "integritaet", warum: "Beide wollten, dass er nur ihnen recht gibt. Er hat trotzdem gesagt, was er gesehen hat." },
          { wert: "mut", warum: "Er hat riskiert, dass beide Freunde gleichzeitig sauer auf ihn sind." }
        ] },
        { wenn: function (m) { return m.weg === "zuhoeren"; }, dann: [
          { wert: "respekt", warum: "Er hat nicht für die beiden entschieden. Er hat dafür gesorgt, dass sie einander zuhören." }
        ] },
        { wenn: function (m) { return m.repariert; }, dann: [
          { wert: "verantwortung", warum: "Er hat sich zuerst auf eine Seite gestellt oder ist weggegangen. Dann ist er zurückgekommen und hat es wieder ins Lot gebracht." }
        ] },
        { wert: "verstaendnis", warum: "Er hat die gleiche Nacht von zwei Seiten gesehen. Und gemerkt, dass beide einen Grund hatten." },
        { szene: "t10" }
      ],
      t9still: [
        { musik: "traurig" },
        { ort: WAND, licht: "abend" }, { leute: [wandBild("loch"), { wer: "cc", x: 560, b: 0, flip: true }] }, { sx: 300 },
        { w: "*", t: "Am Abend steht Sweetheart vor der Festwand. In der Mitte ist ein grosses, graues Loch." },
        { w: "cc", m: 3, t: "Dough Vinci feiert im Atelier. Choc Noir in seinem Büro. Jeder für sich. Schade, oder? Ein Fest mit zwei Lücken." },
        { w: "sh", p: "ab/sh-traurig-herz", t: "Ja. Das ist schade." },
        { szene: "t10" }
      ],

      /* ---------- Teil 10: Alle an die Wand ---------- */
      t10: [
        testM(),
        { musik: "nacht" }, { licht: "nacht" },
        { folgen: function (m) { return m.plan === "still" && !m.repariert ? [] : ["dv", "cn"].concat(m.f_bb ? ["bb"] : []).concat(m.f_cc ? ["cc"] : []); } },
        { stadt: {
          ziel: function (m) { return m.plan === "still" && !m.repariert ? "Es ist Nacht. Geh nach Hause." : "Hol alle an die Festwand: Biscoff und Charming Churro fehlen noch. Dann auf den Festplatz."; },
          start: [628, 1000],
          punkte: [
            { id: "t10bb", wer: "bb", at: [522, 958], b: 1, name: "Biscoff abholen", wenn: function (m) { return !(m.plan === "still" && !m.repariert) && !m.f_bb; }, t: [
              { w: "bb", m: 1, t: "Darf ich mit? Ich verspreche, dass ich die Wand nicht anfasse. Höchstens mit den Augen." },
              { setze: { f_bb: true } }
            ] },
            { id: "t10cc", wer: "cc", at: [868, 748], flip: true, name: "Charming Churro abholen", wenn: function (m) { return !(m.plan === "still" && !m.repariert) && !m.f_cc; }, t: [
              { w: "cc", m: 1, t: "Ich komme! Ich habe sogar einen Tanz für den goldenen Rahmen geübt. Er heisst: «Der Rahmen-Walzer»." },
              { setze: { f_cc: true } }
            ] },
            { id: "t10fest", ort: "festplatz", name: "auf den Festplatz gehen", ziel: true, wenn: function (m) { return !(m.plan === "still" && !m.repariert); }, t: [{ szene: "t10b" }] },
            { id: "t10heim", ort: "zimmer", name: "nach Hause gehen", ziel: true, wenn: function (m) { return m.plan === "still" && !m.repariert; }, t: [{ szene: "t10still" }] }
          ],
          fertig: function () { return null; }
        } }
      ],
      t10b: [
        { musik: "fest" },
        { ort: WAND, licht: "nacht" }, { leute: [wandBild("rahmen"), { wer: "dv", x: 280, b: 2 }, { wer: "cn", x: 400, b: 1, flip: true }, { wer: "cc", x: 560, b: 1 }, { wer: "gs", x: 690, b: 2, flip: true }] }, { sx: 150 },
        { w: "*", t: "Die Laternen leuchten. Oben auf der Festwand glüht der Sonnenuntergang. In der Mitte hängt das Programm, in einem goldenen Rahmen. Alle finden die Bühne." },
        { w: "gs", m: 1, t: "Die Leute fragen, wer das gemalt hat." },
        { w: "dv", m: 1, t: "Wir beide. Ich die Farbe, er die Ordnung." },
        { w: "cn", m: 1, t: "Und Sweetheart die Idee. Das notiere ich. Mit Ausrufezeichen." },
        { szene: "schluss" }
      ],
      t10still: [
        { musik: "traurig" },
        { ort: "spiel/sh/ort-zimmer.webp", licht: "nacht" }, { leute: [] }, { sx: 400 },
        { w: "*", t: "Zu Hause schaut Sweetheart aus dem Fenster. Von der Festwand her hört man Musik. Leiser als sonst." },
        { w: "sh", p: "ab/sh-traurig-herz", t: "Vielleicht frage ich morgen, ob ich noch etwas tun kann." },
        { szene: "schluss" }
      ],

      schluss: [
        { musik: "froh" },
        { tagebuch: {
          text: function (m) {
            var a = "Heute haben Dough Vinci und Choc Noir an der Festwand gestritten. Beide wollten, dass ich ihnen recht gebe. Ich habe zuerst alle gefragt und die Spuren an der Wand angeschaut. ";
            if (m.weg === "beide") return a + "Dann habe ich ihnen gesagt, was ich gesehen habe: Beide hatten einen Grund. Zuerst waren beide sauer auf mich. Mein Herz hat geklopft. Am Abend hing das Programm in einem goldenen Rahmen.";
            if (m.weg === "zuhoeren") return a + "Dann habe ich sie einander erzählen lassen, statt zu entscheiden. Ich musste fast nichts sagen. Sie haben es selbst gemerkt. Am Abend hing das Programm in einem goldenen Rahmen.";
            if (m.repariert) return a + (m.weg === "raus" ? "Dann bin ich einfach gegangen. " : "Dann habe ich schnell " + NAMEN[seite(m)] + " recht gegeben. ") + "Danach war einer allein, und das hat sich falsch angefühlt. Ich bin zurückgegangen. Jetzt hängt das Programm in einem goldenen Rahmen.";
            return a + "Am Ende habe ich es gelassen. Heute Abend hatte die Festwand ein graues Loch. Vielleicht kann ich morgen noch etwas tun.";
          },
          auswahl: [
            "Ein Freund darf auch anderer Meinung sein.",
            "Zuerst verstehen, dann urteilen.",
            "Was passiert ist und was jemand glaubt, ist nicht dasselbe.",
            "Man kann zwei Freunde gleichzeitig gern haben.",
            "Nichts sagen ist manchmal auch eine Seite."
          ]
        } },
        { ende: 1 }
      ]
    }
  });
})();
