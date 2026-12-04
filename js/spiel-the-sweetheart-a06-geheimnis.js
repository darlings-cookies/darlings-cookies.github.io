/* =====================================================================
   Sweethearts Abenteuer – Kapitel 6: «Das bleibt unter uns»
   Trust · secrets · responsibility. Ten parts over two days, all over the
   town. Four secrets:
     1. a surprise party for Gold Standard (a good secret: keep it)
     2. Charming Churro tells Sweetheart something personal (privacy)
     3. Dough Vinci broke Choc Noir's magnifying glass and asks him to say
        nothing (loyalty against responsibility)
     4. Biscoff Break gets mean notes and is afraid to tell anyone
        (a secret that is too heavy: get help from a grown-up)
   The format of this file (teile, stadt, folgen …) is explained at the top
   of js/spiel-the-sweetheart-abenteuer.js.

   Small games:
     «geheimschrift»  Teil 2: Churro's shopping list in secret signs
     «schleichen»     Teil 3: carry the party things into the back room
     «spuren»         Teil 6: search Choc Noir's office with his lamp
     «kisten»         Teil 8: three boxes for secrets (keep · private · get help)

   Remembered for other adventures (g = D.merk):
     g.geheimnis = "hilfe"   went with Biscoff to a grown-up right away
                 | "spaet"   kept the promise first, then got help when it got worse
                 | "allein"  tried to find the writer alone first, then got help
     g.lupe = "dv" | "sh" | "spaet" | "still"   who told Choc Noir about the broken glass
                                                (Dough Vinci himself, Sweetheart, later, or nobody)
     g.churro_privat = true   Sweetheart kept what Churro told him to himself
   Refers to (always with a fallback): g.nichtich (Kapitel 3), g.gelacht (Kapitel 5).
   ===================================================================== */
(function () {
  "use strict";
  var AB = window.SH_ABENTEUER;
  if (!AB) return;

  var CAFE = "spiel/gs/ort-cafe.webp", BACKSTAGE = "spiel/cc/ort-backstage.webp", BUERO = "spiel/cn/ort-buero.webp",
    WERKSTATT = "spiel/cn/ort-werkstatt.webp", BIBLIOTHEK = "spiel/cn/ort-bibliothek.webp", ATELIER = "spiel/cn/ort-atelier.webp",
    ZIMMER = "spiel/sh/ort-zimmer.webp", HINTERZIMMER = "spiel/sh/ab/ort-cafe-ecke.webp", PARTY = "spiel/sh/ab/ort-cafe-fest.webp",
    FLOHMARKT = "spiel/sh/ab/ort-flohmarkt-schleifen.webp", TERRASSE = "spiel/sh/ort-terrasse.webp", STADTHAUS = "spiel/dv/ort-bankett.webp";
  var KISTE = "spiel/bb/biscoff-traurig-kiste.webp", ZETTEL = "spiel/sh/ab/bb-zettel.webp", CN_TRAURIG = "spiel/sh/ab/cn-sitzt-traurig.webp";

  function zeilen(api, txt, x, y, breite, size, align, farbe) {
    var c = api.ctx, worte = String(txt).split(" "), line = "", yy = y;
    c.font = "700 " + size + "px Andika, Verdana, sans-serif";
    worte.forEach(function (w) {
      var test = line ? line + " " + w : w;
      if (c.measureText(test).width > breite && line) { api.text(line, x, yy, size, farbe || api.INK, false, align || "left"); line = w; yy += size + 6; }
      else line = test;
    });
    if (line) api.text(line, x, yy, size, farbe || api.INK, false, align || "left");
  }
  function bildAuf(api, src, x, y, h) {
    var img = api.bild(src); if (!api.ready(img)) return;
    var w = h * img.naturalWidth / img.naturalHeight; api.ctx.drawImage(img, x - w / 2, y - h, w, h);
  }

  /* =====================================================================
     Small games
     ===================================================================== */

  /* ---------- Teil 2: Churro's shopping list in secret signs ---------- */
  var ZEICHEN = { T: "stern", O: "kreis", R: "herz", E: "dreieck", B: "quadrat", A: "mond", L: "tropfen", N: "raute" };
  var CODE = [
    { wort: "TORTE", optionen: ["ROTER", "TORTE", "ORTE"] },
    { wort: "BALLONE", optionen: ["BALLONE", "BANANE", "BOOTE"] },
    { wort: "LATERNE", optionen: ["ELTERN", "BLATT", "LATERNE"] }
  ];
  function form(c, art, x, y, r, farbe) {
    c.save(); c.fillStyle = farbe; c.strokeStyle = "#3A1D12"; c.lineWidth = 2.5; c.beginPath();
    var i, a;
    if (art === "stern") { for (i = 0; i < 10; i++) { a = -Math.PI / 2 + i * Math.PI / 5; c.lineTo(x + Math.cos(a) * (i % 2 ? r * 0.45 : r), y + Math.sin(a) * (i % 2 ? r * 0.45 : r)); } c.closePath(); }
    else if (art === "kreis") c.arc(x, y, r * 0.85, 0, Math.PI * 2);
    else if (art === "herz") { c.moveTo(x, y + r * 0.8); c.bezierCurveTo(x - r * 1.3, y - r * 0.1, x - r * 0.6, y - r * 1.1, x, y - r * 0.4); c.bezierCurveTo(x + r * 0.6, y - r * 1.1, x + r * 1.3, y - r * 0.1, x, y + r * 0.8); c.closePath(); }
    else if (art === "dreieck") { c.moveTo(x, y - r); c.lineTo(x + r * 0.95, y + r * 0.75); c.lineTo(x - r * 0.95, y + r * 0.75); c.closePath(); }
    else if (art === "quadrat") c.rect(x - r * 0.75, y - r * 0.75, r * 1.5, r * 1.5);
    else if (art === "mond") { c.arc(x, y, r * 0.85, Math.PI * 0.3, Math.PI * 1.7, false); c.arc(x + r * 0.4, y, r * 0.65, Math.PI * 1.5, Math.PI * 0.5, true); c.closePath(); }
    else if (art === "tropfen") { c.moveTo(x, y - r); c.bezierCurveTo(x + r, y, x + r * 0.7, y + r * 0.9, x, y + r * 0.9); c.bezierCurveTo(x - r * 0.7, y + r * 0.9, x - r, y, x, y - r); c.closePath(); }
    else if (art === "raute") { c.moveTo(x, y - r); c.lineTo(x + r * 0.75, y); c.lineTo(x, y + r); c.lineTo(x - r * 0.75, y); c.closePath(); }
    c.fill(); c.stroke(); c.restore();
  }
  var FORMFARBE = { stern: "#F2B632", kreis: "#5AA0C8", herz: "#E5483B", dreieck: "#8FB84E", quadrat: "#B9705A", mond: "#8C6BB1", tropfen: "#3D6FD1", raute: "#F59AB5" };
  var geheimschrift = {
    pfeile: "lr",
    start: function (api) {
      var t = api.team; t.i = 0; t.sel = 0; t.msg = null; t.fehler = 0; t.wart = false; t.fertig = false;
      api.hinweis("← → ein Wort wählen. Leertaste: Das steht da! Der Schlüssel unten hilft.");
    },
    taste: function (api, k) {
      var t = api.team; if (t.wart || t.fertig) return;
      var r = CODE[t.i];
      if (k === "left") t.sel = (t.sel + 2) % 3;
      if (k === "right") t.sel = (t.sel + 1) % 3;
      if (k !== "space") return;
      if (r.optionen[t.sel] === r.wort) {
        t.msg = ["Richtig: " + r.wort + "!", "#3E7A2E"]; t.wart = true;
        setTimeout(function () {
          t.wart = false; t.i++; t.sel = 0; t.msg = null;
          if (t.i >= CODE.length) { t.fertig = true; t.i = CODE.length - 1; api.hinweis("Die ganze Liste ist entschlüsselt!"); setTimeout(function () { api.fertig({ fehler: t.fehler }); }, 1000); }
        }, 1100);
      } else {
        t.fehler++;
        var falsch = r.optionen[t.sel], n = 0;
        while (n < r.wort.length && falsch.charAt(n) === r.wort.charAt(n)) n++;
        t.msg = ["Noch nicht. Schau beim " + (n + 1) + ". Zeichen in den Schlüssel: Welcher Buchstabe ist das?", "#C5604F"];
      }
    },
    tippen: function (api, x, y) {
      var t = api.team;
      if (y > 330 && y < 410) { var o = Math.floor((x - 100) / 200); if (o >= 0 && o < 3) { t.sel = o; geheimschrift.taste(api, "space"); } }
    },
    zeichne: function (api, now) {
      var c = api.ctx, t = api.team, r = CODE[t.i];
      api.raum(CAFE, "tag");
      c.fillStyle = "rgba(58,29,18,0.45)"; c.fillRect(0, 0, api.W, api.H);
      api.box(60, 40, 680, 270, 18, "#FFF8E6", 4);
      api.text("Churros geheime Einkaufsliste · Zeile " + (t.i + 1) + " von 3", 400, 66, 18, api.INK, true);
      c.strokeStyle = "rgba(90,160,200,0.35)"; c.lineWidth = 1;
      for (var l = 90; l < 300; l += 26) { c.beginPath(); c.moveTo(80, l); c.lineTo(720, l); c.stroke(); }
      var n = r.wort.length, w = 64, x0 = 400 - (n - 1) * w / 2;
      for (var i = 0; i < n; i++) form(c, ZEICHEN[r.wort.charAt(i)], x0 + i * w, 170, 24, FORMFARBE[ZEICHEN[r.wort.charAt(i)]]);
      api.text("Was steht da?", 400, 240, 17, "#5A3A2E");
      r.optionen.forEach(function (o, k) {
        var x = 100 + k * 200, on = t.sel === k;
        api.box(x + 10, 334 - (on ? 6 : 0), 180, 64, 14, on ? "#F2B632" : "#FFF6E1", on ? 5 : 3);
        api.text(o, x + 100, 366 - (on ? 6 : 0), 22, api.INK, true);
      });
      /* the key */
      api.box(60, 420, 680, 96, 16, "#FFF6E1", 3);
      api.text("Der Schlüssel", 400, 438, 14, "#5A3A2E");
      Object.keys(ZEICHEN).forEach(function (b, k) {
        var kx = 112 + k * 82;
        form(c, ZEICHEN[b], kx, 474, 15, FORMFARBE[ZEICHEN[b]]);
        api.text("= " + b, kx + 30, 476, 17, api.INK, true);
      });
      if (t.msg) { api.box(60, 526, 680, 60, 14, "#FFF6E1", 3); zeilen(api, t.msg[0], 400, 548, 640, 15, "center", t.msg[1]); }
    },
    auto: function (api) { var t = api.team; t.fertig = true; setTimeout(function () { api.fertig({ fehler: 0 }); }, 300); }
  };

  /* ---------- Teil 3: sneaking the party things into the back room ---------- */
  var DINGE = [
    { name: "die Girlande", bild: "spiel/gs/dinge/deko-lichterkette.webp", h: 36 },
    { name: "die Ballone", bild: null, h: 80 },
    { name: "die Torte", bild: "spiel/gs/dinge/kuchen.webp", h: 62 }
  ];
  var AUSREDEN = ["Äh … das ist ein sehr grosser Hut!", "Das ist … Kunst! Von Dough Vinci!", "Ich trainiere für einen Kuchenlauf!", "Ich trage nichts. Das trägt mich."];
  var START_X = 90, TUER_X = 700, SCHRITT = 46;
  var schleichen = {
    pfeile: "lr",
    start: function (api) {
      var t = api.team;
      t.x = START_X; t.n = 0; t.erwischt = 0; t.zustand = "arbeit"; t.bis = performance.now() + 2200; t.rede = null; t.redeBis = 0; t.fertig = false; t.schritt = 0;
      api.hinweis("→ oder tippen: ein Schritt. Wenn Gold Standard sich umdreht: stillhalten!");
    },
    taste: function (api, k) { if (k === "right" || k === "space") schritt(api); else if (k === "left") { var t = api.team; t.x = Math.max(START_X, t.x - SCHRITT); } },
    tippen: function (api) { schritt(api); },
    zeichne: function (api, now) {
      var c = api.ctx, t = api.team;
      takt(api, now);
      api.raum(CAFE, "tag");
      api.box(TUER_X + 10, 300, 80, 256, 10, "#7A3B2E", 4);
      api.text("Hinter-", TUER_X + 50, 340, 14, "#FFF6E1"); api.text("zimmer", TUER_X + 50, 358, 14, "#FFF6E1");
      for (var i = 0; i < t.n; i++) api.text("✓", TUER_X + 32 + i * 18, 400, 20, "#8FB84E", true);
      var gx = 440, gy = 470;
      if (t.zustand === "arbeit") { bildAuf(api, "spiel/gs/gs-putzen.webp", gx, gy, 150); api.text("♪", gx + 70, gy - 150 + Math.sin(now / 300) * 5, 26, api.INK, true); }
      else if (t.zustand === "warnung") { api.figur("gs", 1, gx, gy, 160, true); api.box(gx - 30, gy - 210, 60, 40, 14, "#FFF6E1", 3); api.text("Hm?", gx, gy - 190, 18, api.INK, true); }
      else { api.figur("gs", 0, gx, gy, 160, false); api.box(gx - 22, gy - 214, 44, 44, 16, "#F2B632", 3); api.text("!", gx, gy - 191, 26, api.INK, true); }
      var d = DINGE[Math.min(t.n, DINGE.length - 1)], wackel = Math.sin(t.schritt * 1.7) * 3;
      if (!t.fertig) {
        api.sh("traegt", t.x, 560 - Math.abs(wackel), 140, false);
        if (d.bild) bildAuf(api, d.bild, t.x, 430 + wackel, d.h);
        else ballone(c, t.x, 420 + wackel, now);
      } else api.sh("jubelt", TUER_X - 40, 560, 140, false);
      api.box(150, 64, 500, 50, 16, "#FFF6E1", 4);
      api.text("Psst! Die Überraschung: " + t.n + " von " + DINGE.length + " im Hinterzimmer", 400, 89, 18, api.INK, true);
      if (t.rede && now < t.redeBis) {
        api.box(120, 128, 560, 84, 16, "#FFF6E1", 4);
        api.text(t.rede[0], 140, 152, 16, "#C5604F", false, "left");
        api.text(t.rede[1], 140, 184, 17, api.INK, false, "left");
      }
    },
    auto: function (api) { var t = api.team; t.n = DINGE.length; t.fertig = true; setTimeout(function () { api.fertig({ erwischt: 0 }); }, 300); }
  };
  function ballone(c, x, y, now) {
    [["#E5483B", -22, 0], ["#5AA0C8", 0, -26], ["#F2B632", 22, 0]].forEach(function (b, i) {
      var bx = x + b[1] + Math.sin(now / 500 + i) * 3, by = y + b[2] - 40;
      c.strokeStyle = "#3A1D12"; c.lineWidth = 2; c.beginPath(); c.moveTo(bx, by + 22); c.lineTo(x, y + 20); c.stroke();
      c.fillStyle = b[0]; c.beginPath(); c.ellipse(bx, by, 18, 22, 0, 0, Math.PI * 2); c.fill(); c.stroke();
    });
  }
  function takt(api, now) {
    var t = api.team;
    if (t.fertig || now < t.bis) return;
    if (t.zustand === "arbeit") { t.zustand = "warnung"; t.bis = now + 850; }
    else if (t.zustand === "warnung") { t.zustand = "schaut"; t.bis = now + 1700; }
    else { t.zustand = "arbeit"; t.bis = now + 1500 + Math.random() * 1800; }
  }
  function schritt(api) {
    var t = api.team, now = performance.now();
    if (t.fertig || (t.rede && now < t.redeBis && t.zurueck)) return;
    if (t.zustand === "schaut") {
      t.erwischt++; t.zurueck = true;
      t.rede = [api.m.verraten ? "Gold Standard (hält sich die Augen zu)" : "Gold Standard", api.m.verraten ? "«Ich sehe nichts! Gar nichts! … Ist das eine Torte?»" : "«Sweetheart? Was trägst du da?»"];
      t.redeBis = now + 1600;
      setTimeout(function () { t.rede = ["Sweetheart", AUSREDEN[(t.erwischt - 1) % AUSREDEN.length]]; t.redeBis = performance.now() + 1500; t.x = START_X; t.zurueck = false; t.zustand = "arbeit"; t.bis = performance.now() + 2200; }, 1500);
      return;
    }
    t.x += SCHRITT; t.schritt++;
    if (t.x >= TUER_X - 10) {
      t.n++; t.x = START_X;
      if (t.n >= DINGE.length) {
        t.fertig = true; api.hinweis("Geschafft! Alles ist versteckt.");
        setTimeout(function () { api.fertig({ erwischt: t.erwischt }); }, 1200);
      } else api.hinweis(DINGE[t.n - 1].name.charAt(0).toUpperCase() + DINGE[t.n - 1].name.slice(1) + " ist drin. Jetzt " + DINGE[t.n].name + "!");
    }
  }

  /* ---------- Teil 6: searching Choc Noir's office with his lamp ---------- */
  var SPUREN = [
    { id: "splitter", x: 210, y: 470, name: "Glassplitter", text: "Glassplitter. Ganz fein. Von einer Lupe?" },
    { id: "farbe", x: 610, y: 300, name: "pinker Fingerabdruck", text: "Ein Fingerabdruck. In Pink. Wer hat immer Farbe an den Fingern?" },
    { id: "kaffee", x: 470, y: 520, name: "Kaffeering", text: "Ein Kaffeering am Fensterbrett. Wer trinkt so viel Kaffee?" },
    { id: "etui", x: 368, y: 384, name: "leeres Lupen-Etui", text: "Das Etui der Lupe. Offen. Nur noch der leere Griff liegt darin. Das Glas fehlt." }
  ];
  function spurMalen(c, s, alpha) {
    c.save(); c.globalAlpha = alpha;
    if (s.id === "splitter") { c.fillStyle = "#CFE8F5"; c.strokeStyle = "#3A1D12"; c.lineWidth = 2; [[0, 0], [16, 6], [-12, 10], [6, -10]].forEach(function (p, i) { c.beginPath(); c.moveTo(s.x + p[0], s.y + p[1] - 8); c.lineTo(s.x + p[0] + 7 + i, s.y + p[1] + 4); c.lineTo(s.x + p[0] - 6, s.y + p[1] + 5); c.closePath(); c.fill(); c.stroke(); }); }
    if (s.id === "farbe") { c.fillStyle = "#F06EB5"; c.beginPath(); c.ellipse(s.x, s.y, 13, 17, 0.2, 0, Math.PI * 2); c.fill(); c.strokeStyle = "rgba(120,20,80,0.6)"; c.lineWidth = 1.5; for (var r = 4; r < 15; r += 4) { c.beginPath(); c.ellipse(s.x, s.y, r * 0.8, r, 0.2, 0, Math.PI * 2); c.stroke(); } }
    if (s.id === "kaffee") { c.strokeStyle = "#7A4A26"; c.lineWidth = 5; c.beginPath(); c.arc(s.x, s.y, 20, 0, Math.PI * 1.75); c.stroke(); }
    if (s.id === "etui") {                             // an open case lying over the painted magnifying glass: the glass is gone
      c.fillStyle = "#5A3A2E"; c.strokeStyle = "#3A1D12"; c.lineWidth = 2.5; c.beginPath(); c.ellipse(s.x, s.y, 50, 30, -0.08, 0, Math.PI * 2); c.fill(); c.stroke();
      c.fillStyle = "#B9705A"; c.beginPath(); c.ellipse(s.x, s.y + 2, 38, 20, -0.08, 0, Math.PI * 2); c.fill();
      c.strokeStyle = "#C9A23A"; c.lineWidth = 5; c.beginPath(); c.arc(s.x - 6, s.y + 2, 13, 0, Math.PI * 2); c.stroke();
      c.beginPath(); c.moveTo(s.x + 6, s.y + 6); c.lineTo(s.x + 30, s.y + 14); c.stroke();
    }
    c.restore();
  }
  var spuren = {
    pfeile: "alle",
    start: function (api) {
      var t = api.team; t.x = 400; t.y = 380; t.gefunden = {}; t.msg = null; t.fertig = false;
      api.hinweis("Pfeile: die Lampe bewegen. Leertaste: genau hinschauen.");
    },
    taste: function (api, k) {
      var t = api.team; if (t.fertig) return;
      if (k === "left") t.x = Math.max(60, t.x - 44); if (k === "right") t.x = Math.min(740, t.x + 44);
      if (k === "up") t.y = Math.max(170, t.y - 44); if (k === "down") t.y = Math.min(560, t.y + 44);
      if (k === "space") schauen(api);
    },
    tippen: function (api, x, y) { var t = api.team; t.x = Math.max(60, Math.min(740, x)); t.y = Math.max(170, Math.min(560, y)); schauen(api); },
    zeichne: function (api, now) {
      var c = api.ctx, t = api.team;
      api.raum(BUERO, "tag");
      c.save(); c.fillStyle = "rgba(15,8,12,0.82)"; c.beginPath(); c.rect(0, 0, api.W, api.H); c.arc(t.x, t.y, 78, 0, Math.PI * 2, true); c.fill(); c.restore();
      var g = c.createRadialGradient(t.x, t.y, 20, t.x, t.y, 82); g.addColorStop(0, "rgba(255,240,190,0.18)"); g.addColorStop(1, "rgba(255,240,190,0)"); c.fillStyle = g; c.fillRect(t.x - 90, t.y - 90, 180, 180);
      SPUREN.forEach(function (s) {
        var d = Math.hypot(s.x - t.x, s.y - t.y);
        if (t.gefunden[s.id]) { spurMalen(c, s, 1); c.strokeStyle = "#8FB84E"; c.lineWidth = 4; c.beginPath(); c.arc(s.x, s.y, 30, 0, Math.PI * 2); c.stroke(); }
        else if (d < 78) spurMalen(c, s, Math.max(0.25, 1 - d / 90));
      });
      c.strokeStyle = "#F2B632"; c.lineWidth = 3; c.beginPath(); c.arc(t.x, t.y, 78, 0, Math.PI * 2); c.stroke();
      api.box(150, 18, 500, 74, 16, "#FFF6E1", 4);
      api.text("Spurensuche im Detektivbüro", 400, 42, 20, api.INK, true);
      api.text("Gefunden: " + Object.keys(t.gefunden).length + " von " + SPUREN.length, 400, 72, 15, "#5A3A2E");
      if (t.msg) { api.box(110, 500, 580, 64, 14, "#FFF6E1", 3); zeilen(api, t.msg, 400, 524, 560, 15, "center"); }
      api.kopf("cn", t.fertig ? 1 : 0, 740, 596, 84);
    },
    auto: function (api) { var t = api.team; SPUREN.forEach(function (s) { t.gefunden[s.id] = true; }); t.fertig = true; setTimeout(function () { api.fertig({}); }, 300); }
  };
  function schauen(api) {
    var t = api.team, hit = null;
    SPUREN.forEach(function (s) { if (!t.gefunden[s.id] && Math.hypot(s.x - t.x, s.y - t.y) < 46) hit = s; });
    if (!hit) { t.msg = "Hier ist nichts. Leuchte woanders hin."; return; }
    t.gefunden[hit.id] = true; t.msg = hit.text;
    if (Object.keys(t.gefunden).length === SPUREN.length) { t.fertig = true; api.hinweis("Alle Spuren gesichert!"); setTimeout(function () { api.fertig({}); }, 1800); }
  }

  /* ---------- Teil 8: three boxes for secrets ---------- */
  var KISTEN = ["Schöne Überraschung: behalten", "Gehört dem anderen: nicht weitererzählen", "Zu schwer: Hilfe holen"];
  var KARTEN = [
    { t: "Gold Standard plant heimlich ein Geschenk für Churros Geburtstag.", k: 0, warum: "Ein Geschenk wird bald ganz von allein eine Freude." },
    { t: "Churro erzählt dir, dass sie vor jedem Auftritt Bauchweh hat.", k: 1, warum: "Das gehört Churro. Sie entscheidet, wer es wissen darf." },
    { t: "Jemand sagt zu Biscoff: «Wenn du das erzählst, passiert etwas.»", k: 2, warum: "Wenn jemand droht oder wehtut, braucht es eine erwachsene Vertrauensperson." },
    { t: "Dough Vinci malt heimlich ein Bild für das Café.", k: 0, warum: "Eine Überraschung! Die darf man für sich behalten." },
    { t: "Choc Noir schläft noch mit seinem alten Plüschhund.", k: 1, warum: "Das ist privat. Niemand muss es wissen, ausser er will es erzählen." },
    { t: "Ein Kind nimmt einem anderen jeden Tag das Znüni weg und sagt: «Sag's keinem.»", k: 2, warum: "Das hört nicht von allein auf. Hilfe holen ist kein Petzen." }
  ];
  var kisten = {
    pfeile: "alle",
    start: function (api) {
      var t = api.team; t.i = 0; t.sel = 1; t.msg = null; t.wart = false; t.fertig = false; t.fehler = 0; t.drin = [0, 0, 0];
      api.hinweis("← ↓ → eine Kiste wählen. Leertaste: Das Geheimnis hineinlegen.");
    },
    taste: function (api, k) {
      var t = api.team; if (t.wart || t.fertig) return;
      if (k === "left") t.sel = 0; if (k === "down" || k === "up") t.sel = 1; if (k === "right") t.sel = 2;
      if (k !== "space") return;
      var karte = KARTEN[t.i];
      if (t.sel === karte.k) {
        t.drin[t.sel]++; t.msg = [karte.warum, "#3E7A2E"]; t.wart = true;
        setTimeout(function () {
          t.wart = false; t.i++; t.msg = null; t.sel = 1;
          if (t.i >= KARTEN.length) { t.fertig = true; t.i = KARTEN.length - 1; api.hinweis("Alle Geheimnisse sind sortiert."); setTimeout(function () { api.fertig({ fehler: t.fehler }); }, 1200); }
        }, 2200);
      } else {
        t.fehler++;
        t.msg = [t.sel === 2 ? "Hm. Muss das wirklich jemand Erwachsenes wissen? Tut hier jemandem etwas weh?" : karte.k === 2 ? "Schau nochmals hin: Hier geht es jemandem schlecht, und es hört nicht von allein auf." : t.sel === 0 ? "Ist das eine Überraschung, die bald Freude macht? Oder gehört es jemandem ganz persönlich?" : "Gehört es jemandem ganz persönlich? Oder wird es bald eine Freude für alle?", "#C5604F"];
      }
    },
    tippen: function (api, x, y) { if (y > 380) { api.team.sel = Math.max(0, Math.min(2, Math.floor((x - 40) / 240))); kisten.taste(api, "space"); } },
    zeichne: function (api, now) {
      var c = api.ctx, t = api.team, karte = KARTEN[t.i];
      api.raum(ZIMMER, "nacht");
      c.fillStyle = "rgba(20,12,30,0.55)"; c.fillRect(0, 0, api.W, api.H);
      api.box(130, 16, 540, 54, 16, "#FFF6E1", 4);
      api.text("Drei Kisten für Geheimnisse · " + Math.min(t.i + 1, KARTEN.length) + " von " + KARTEN.length, 400, 43, 19, api.INK, true);
      if (!t.fertig || t.wart) {
        var wy = 96 + Math.sin(now / 600) * 3;
        api.box(170, wy, 460, 120, 14, "#FFFDF4", 4);
        c.fillStyle = "#E5483B"; c.beginPath(); c.arc(190, wy + 18, 7, 0, Math.PI * 2); c.fill();
        zeilen(api, karte.t, 400, wy + 36, 410, 18, "center");
      }
      var farben = ["#F2B632", "#8C6BB1", "#3D6FD1"];
      KISTEN.forEach(function (n, i) {
        var x = 40 + i * 240, on = t.sel === i, y = 400 - (on ? 10 : 0);
        api.box(x + 10, y, 220, 150, 16, on ? "#FFE9A8" : "#E7C48F", on ? 6 : 3);
        c.fillStyle = farben[i]; c.fillRect(x + 24, y + 14, 192, 14);
        zeilen(api, n, x + 120, y + 52, 196, 15, "center");
        for (var j = 0; j < t.drin[i]; j++) api.box(x + 40 + j * 30, y + 112, 24, 18, 4, "#FFFDF4", 2);
      });
      if (t.msg) { api.box(90, 236, 620, 120, 14, t.msg[1] === "#3E7A2E" ? "#E3F2D3" : "#FBD6CF", 3); zeilen(api, t.msg[0], 400, 268, 580, 17, "center"); }
    },
    auto: function (api) { var t = api.team; t.fertig = true; setTimeout(function () { api.fertig({ fehler: 0 }); }, 300); }
  };

  /* =====================================================================
     The grown-up Biscoff trusts: where to find them
     ===================================================================== */
  var ERWACHSENE = {
    bib: { name: "die Bibliothekarin", raum: BIBLIOTHEK, punkt: { ort: "bibliothek", name: "in die Bibliothek gehen" } },
    grosi: { name: "Biscoffs Grosi", raum: TERRASSE, punkt: { platz: "flohmarkt", name: "zu Grosi gehen (sie wohnt beim Flohmarkt)" } },
    bm: { name: "die Bürgermeisterin", raum: STADTHAUS, punkt: { ort: "museum", name: "ins Stadthaus beim Museum gehen" } }
  };
  function werWahl() {
    return { frage: "Wem vertraut Biscoff? Zu wem gehen sie?", wahl: [
      { t: "Zur Bibliothekarin. Sie hört immer zu.", tun: [{ setze: { wer: "bib" } }] },
      { t: "Zu Biscoffs Grosi. Sie kennt ihn am besten.", tun: [{ setze: { wer: "grosi" } }] },
      { t: "Zur Bürgermeisterin. Sie kennt alle in der Stadt.", tun: [{ setze: { wer: "bm" } }] }
    ] };
  }
  function erwachsenPunkt(id, weiterSzene) {             // one door per grown-up; only the chosen one is there
    return ["bib", "grosi", "bm"].map(function (w) {
      var e = ERWACHSENE[w], p = { id: id + w, ziel: true, wenn: function (m) { return m.wer === w; }, t: [{ szene: weiterSzene }] };
      for (var k in e.punkt) p[k] = e.punkt[k];
      return p;
    });
  }
  function grossName(m) { var n = ERWACHSENE[m.wer || "bib"].name; return n.charAt(0).toUpperCase() + n.slice(1); }

  /* =====================================================================
     The story in ten parts
     ===================================================================== */
  AB.add({
    id: "geheimnis", nr: 6, titel: "Das bleibt unter uns",
    thema: "Vertrauen · Geheimnisse · Verantwortung",
    frage: "Muss man ein Geheimnis immer für sich behalten?",
    bild: CAFE, dauer: "etwa 45 Minuten · 10 Teile",
    text: "In zwei Tagen erzählen Sweetheart vier Freunde ein Geheimnis. Eins ist eine schöne Überraschung. Eins gehört nur der Person, die es erzählt. Und eins ist viel zu schwer, um es allein zu tragen.",
    start: "t1",
    teile: [
      { titel: "Psst!", zeit: "Morgen", szene: "t1", text: "Morgen wird das Café ein Jahr alt. Und irgendwer flüstert." },
      { titel: "Die Geheimschrift", zeit: "Vormittag", szene: "t2", text: "Eine Einkaufsliste, die Gold Standard nicht lesen darf. Und eine Stadt voller Dinge, die man holen muss." },
      { titel: "Leise, leiser, am leisesten", zeit: "Mittag", szene: "t3", text: "Alles muss ins Hinterzimmer. Ohne dass Gold Standard etwas merkt." },
      { titel: "Nur dir", zeit: "Mittag", szene: "t4", text: "Charming Churro sitzt allein hinter der Bühne." },
      { titel: "Was ist mit Churro los?", zeit: "Nachmittag", szene: "t5", text: "Gold Standard macht sich Sorgen. Und er stellt eine Frage." },
      { titel: "Die verschwundene Lupe", zeit: "Nachmittag", szene: "t6", text: "Choc Noir hat einen Fall. Leider ist es sein eigener." },
      { titel: "Ein Zettel im Werkzeugkasten", zeit: "Abend", szene: "t7", text: "Biscoff ist seit Tagen so still. Heute Abend erfährt Sweetheart, warum." },
      { titel: "Drei Kisten", zeit: "Nacht", szene: "t8", text: "Manche Geheimnisse sind leicht. Manche sind viel zu schwer." },
      { titel: "Hilfe holen", zeit: "Morgen", szene: "t9", text: "Ein neuer Tag. Heute ist die Party. Und heute wird etwas anders." },
      { titel: "Überraschung!", zeit: "Abend", szene: "t10", text: "Licht aus. Alle sind still. Die Tür geht auf." }
    ],
    /* test paths (choice indexes in order): Gold's question, ribbon colour, Churro, Gold about Churro (+repair), the magnifying glass (+suspicion),
       Biscoff's promise, then (depending on the way) the grown-up, «schlimmer», Choc Noir's suspicion */
    auto: { "0": [1, 0, 1, 1, 0, 0, 0], "1": [2, 1, 0, 0, 0, 1, 1, 0, 1], "2": [0, 2, 2, 3, 2, 1, 2, 1, 2, 0], "3": [1, 0, 0, 2, 3, 0, 2], "4": [0, 1, 1, 0, 1, 2, 0, 1, 0, 0], "5": [1, 0, 0, 1, 2, 1, 0, 1, 1] },
    spiele: { geheimschrift: geheimschrift, schleichen: schleichen, spuren: spuren, kisten: kisten },
    szenen: {

      /* ---------- Teil 1: Psst! ---------- */
      t1: [
        { musik: "froh" }, { licht: "tag" },
        { stadt: {
          ziel: "Ein ganz normaler Morgen. Geh ins Café zum Frühstück.",
          start: [640, 1190],
          punkte: [
            { id: "t1bb", wer: "bb", at: [522, 958], b: 0, name: "Biscoff Guten Morgen sagen", t: [
              { w: "*", t: "Biscoff steht vor der Werkstatt. Als er Sweetheart sieht, knüllt er schnell ein Stück Papier zusammen." },
              { w: "bb", m: 2, t: "Oh! Morgen, Sweetheart! Das ist nur … ein Einkaufszettel. Ein alter. Ganz alt." },
              { w: "sh", p: "hoert-zu", t: "Alles gut bei dir?" },
              { w: "bb", m: 1, t: "Klar! Ich bin der fröhlichste Keks der Stadt. Frag, wen du willst." },
              { w: "*", t: "Er lächelt. Aber nur mit dem Mund." },
              { setze: { bb_frueh: true } }
            ] },
            { id: "t1cn", wer: "cn", at: [560, 432], flip: true, name: "mit Choc Noir reden", t: [
              { w: "cn", m: 0, t: "Ich habe heute frei. Ein Detektiv ohne Fall ist wie Brot ohne Butter." },
              { w: "cn", m: 0, t: "… Man kann es essen. Aber es fehlt etwas." },
              { w: "sh", p: "ab/sh-lacht-verlegen", t: "Vielleicht passiert heute ja noch etwas." },
              { w: "cn", m: 1, t: "Hoffentlich. Ich habe meine Lupe extra frisch geputzt." }
            ] },
            { id: "t1cafe", ort: "cafe", name: "ins Café gehen", ziel: true, t: [{ szene: "t1b" }] }
          ],
          fertig: function () { return null; }
        } }
      ],
      t1b: [
        { musik: "froh" },
        { ort: CAFE, licht: "tag" }, { leute: [{ wer: "cc", x: 430, b: 1, flip: true }, { wer: "dv", x: 540, b: 1, flip: true }] }, { sx: 200 },
        { w: "*", t: "Im Café ist Gold Standard in der Küche. Charming Churro und Dough Vinci winken Sweetheart aufgeregt zu sich." },
        { w: "cc", m: 1, t: "Darling! Psst! Morgen ist das Café genau ein Jahr alt. Wir machen eine Überraschungsparty für Gold Standard!" },
        { w: "dv", m: 1, t: "Girlande, Ballone, eine Torte so hoch wie ich. Aber: Das bleibt unter uns. Kein Wort!" },
        { w: "sh", p: "jubelt", t: "Eine Überraschung! Ich sage nichts. Versprochen." },
        { stelle: { wer: "gs", x: 680, b: 0, flip: true } },
        { w: "gs", m: 2, t: "Was flüstert ihr denn da? Ihr flüstert nie. Das ist verdächtig." },
        { frage: "Was sagt Sweetheart?", wahl: [
          { t: "«Wir überlegen, welche Glace die beste ist.»", tun: [
            { w: "gs", m: 1, t: "Vanille. Ganz klar. Das ist keine Frage, das ist eine Tatsache." },
            { w: "*", t: "Gold Standard geht zufrieden zurück in die Küche. Churro zwinkert Sweetheart zu." },
            { setze: { tarnung: true } } ] },
          { t: "«Das ist eine Überraschung. Mehr sage ich nicht!»", tun: [
            { w: "gs", m: 2, t: "Eine Überraschung? Für wen? Für mich? Nein, sag nichts! Ich will es nicht wissen! … Ein bisschen schon." },
            { w: "*", t: "Gold Standard geht in die Küche. Er summt. Sehr laut." },
            { setze: { ehrlich: true } } ] },
          { t: "«Morgen gibt es eine Party für dich!»", tun: [
            { w: "*", t: "Es ist einfach herausgerutscht. Charming Churro schlägt beide Hände vors Gesicht." },
            { w: "cc", m: 3, t: "Darling!" },
            { w: "gs", m: 2, t: "Eine … Party? Was für eine Party? Ich habe nichts gehört. Ich habe absolut nichts gehört!" },
            { w: "gs", m: 1, t: "Und morgen bin ich trotzdem sehr überrascht. Versprochen." },
            { w: "sh", p: "erroetet", t: "Entschuldigung. Ich war so aufgeregt." },
            { setze: { verraten: true } } ] }
        ] },
        { weg: "gs" },
        { w: "dv", m: 0, t: "Okay. Wir brauchen noch viele Sachen. Churro hat eine Liste geschrieben." },
        { w: "cc", m: 1, t: "In Geheimschrift, Darling! Falls Gold Standard sie findet. Er liest nämlich alles, was nach Liste aussieht." },
        { szene: "t2" }
      ],

      /* ---------- Teil 2: Die Geheimschrift ---------- */
      t2: [
        { musik: "froh" },
        { ort: CAFE, licht: "tag" }, { leute: [{ wer: "cc", x: 560, b: 1, flip: true }] }, { sx: 240 },
        { w: "cc", m: 1, t: "Hier ist die Liste. Statt Buchstaben habe ich Zeichen gemalt. Der Schlüssel steht unten. Kannst du sie lesen?" },
        { spiel: "geheimschrift" },
        { w: "cc", m: 1, t: function (m) { var f = (m.spiel_geheimschrift && m.spiel_geheimschrift.fehler) || 0; return f ? "Torte, Ballone, Laterne! Siehst du, mit etwas Hinschauen geht es. Gold Standard schafft das nie. Hoffe ich." : "Torte, Ballone, Laterne! Ohne einen Fehler! Bist du sicher, dass du kein Geheimagent bist?"; } },
        { w: "cc", m: 0, t: "Die Torte bäckt Gold Standards Lieferant. Dough Vinci macht die Girlande im Atelier. Und die Ballone gibt es auf dem Flohmarkt." },
        { w: "cc", m: 1, t: "Hol du die Girlande und die Ballone. Ich verstecke die Torte. Treffpunkt: wieder hier!" },
        { szene: "t2stadt" }
      ],
      t2stadt: [
        { musik: "froh" }, { licht: "tag" },
        { stadt: {
          ziel: function (m) { return m._v_t2atelier && m._v_t2floh ? "Du hast alles. Zurück ins Café!" : "Hol die Girlande im Atelier und die Ballone auf dem Flohmarkt."; },
          start: [965, 440],
          punkte: [
            { id: "t2atelier", ort: "atelier", name: "die Girlande im Atelier holen", ziel: true, t: [
              { ort: ATELIER, licht: "tag" }, { leute: [{ wer: "dv", x: 520, b: 1, flip: true }] }, { sx: 220 },
              { w: "dv", m: 1, t: "Die Girlande! Sieben Meter lang. Jedes Fähnchen ein Kunstwerk. Hier: ein Gold-Standard-Löffel. Hier: ein Gold-Standard-Lächeln." },
              { w: "sh", p: "spricht", t: "Und hier … ein Fleck?" },
              { w: "dv", m: 0, t: "Das ist kein Fleck. Das ist ein Gefühl." },
              { w: "*", t: "Sweetheart rollt die Girlande vorsichtig zusammen und steckt sie unter den Arm." },
              { setze: { girlande: true } }
            ] },
            { id: "t2floh", platz: "flohmarkt", name: "zum Flohmarkt gehen", ziel: true, t: [
              { ort: FLOHMARKT, licht: "tag" }, { leute: [] }, { sx: 400 },
              { w: "*", t: "Auf dem Flohmarkt gibt es einen Stand mit Bändern, Schleifen und Ballonen. Die Marktfrau lächelt." },
              { w: "*", t: "«Ballone für eine Party? Welche Farbe sollen die Bänder haben?»" },
              { frage: "Welche Bänder nimmt Sweetheart?", wahl: [
                { t: "Goldene. Für Gold Standard.", tun: [{ setze: { band: "goldene" } }, { w: "*", t: "«Gold für einen Goldigen», sagt die Marktfrau und knotet die Bänder fest." }] },
                { t: "Rote. Wie ein Herz.", tun: [{ setze: { band: "rote" } }, { w: "*", t: "«Rot ist immer richtig», sagt die Marktfrau." }] },
                { t: "Blaue. Wie Gold Standards Stirnband.", tun: [{ setze: { band: "blaue" } }, { w: "*", t: "«Da hat aber jemand genau hingeschaut», sagt die Marktfrau." }] }
              ] },
              { w: "sh", p: "jubelt", t: "Danke! Pssst … es ist eine Überraschung." },
              { w: "*", t: "«Ich sage nichts», flüstert die Marktfrau. «Geheimnisse sind auf dem Flohmarkt gut aufgehoben.»" }
            ] },
            { id: "t2gs", wer: "gs", at: [880, 745], flip: true, name: "mit Gold Standard reden", t: [
              { w: "gs", m: 0, t: "Sweetheart! Warum trägst du … nein. Sag nichts. Ich frage nicht. Ich frage gar nichts." },
              { w: "gs", m: 2, t: function (m) { return m.verraten ? "Ich halte mir jetzt einfach die Augen zu, bis du vorbei bist. Sag Bescheid." : "Ich bin heute nur ein bisschen neugierig. Ein ganz normales bisschen."; } },
              { w: "*", t: "Gold Standard schaut in die Luft und pfeift. Sehr unauffällig. Sehr auffällig." }
            ] },
            { id: "t2cafe", ort: "cafe", name: "zurück ins Café gehen", ziel: true, wenn: function (m) { return m._v_t2atelier && m._v_t2floh; }, t: [{ szene: "t3" }] }
          ],
          fertig: function () { return null; }
        } }
      ],

      /* ---------- Teil 3: Leise, leiser, am leisesten ---------- */
      t3: [
        { musik: "spannend" },
        { ort: CAFE, licht: "tag" }, { leute: [{ wer: "cc", x: 430, b: 1, flip: true }, { wer: "dv", x: 540, b: 1, flip: true }] }, { sx: 200 },
        { w: "dv", m: 0, t: "Okay. Alles muss ins Hinterzimmer. Aber Gold Standard putzt genau davor." },
        { w: "cc", m: 1, t: "Du bist der Kleinste und der Leiseste, Darling. Du schaffst das!" },
        { spiel: "schleichen" },
        { ort: HINTERZIMMER, licht: "tag" }, { leute: [{ wer: "cc", x: 520, b: 1, flip: true }] }, { sx: 260 },
        { w: "*", t: function (m) { return ((m.spiel_schleichen && m.spiel_schleichen.erwischt) ? "Alles ist im Hinterzimmer. Gold Standard hat ein paar sehr seltsame Ausreden gehört. Er hat nicht nachgefragt. " : "Alles ist im Hinterzimmer. Gold Standard hat nichts gemerkt. Oder er tut sehr gut so. ") + "Die " + (m.band || "roten") + " Bänder baumeln an den Ballonen."; } },
        { w: "cc", m: 1, t: "Perfekt. Dieses Geheimnis ist ein schönes Geheimnis. Es wird morgen ganz von allein ein Geschenk." },
        { w: "cc", m: 3, t: "So. Ich … muss noch kurz zur Probe. Ins Theater. Bis später." },
        { w: "*", t: "Churro lächelt. Aber ihre Augen sind ganz müde." },
        { szene: "t4" }
      ],

      /* ---------- Teil 4: Nur dir ---------- */
      t4: [
        { musik: "ruhig" }, { licht: "tag" },
        { stadt: {
          ziel: "Churro wirkte so müde. Schau im Theater nach ihr.",
          start: [965, 440],
          punkte: [
            { id: "t4bb", bild: ZETTEL, at: [700, 1100], h: 92, name: "zu Biscoff gehen", t: [
              { w: "*", t: "Biscoff steht allein auf dem Weg. Er liest einen Zettel. Als er Sweetheart sieht, stopft er ihn in die Tasche." },
              { w: "bb", m: 2, t: "Nichts! Gar nichts! Ich muss … in die Werkstatt. Wichtige Schrauben." },
              { w: "sh", p: "besorgt", t: "Biscoff, warte …" },
              { w: "*", t: "Aber Biscoff ist schon weg." },
              { setze: { bb_seltsam: true } }
            ] },
            { id: "t4theater", ort: "theater", name: "ins Theater gehen", ziel: true, t: [{ szene: "t4b" }] }
          ],
          fertig: function () { return null; }
        } }
      ],
      t4b: [
        { musik: "ruhig" },
        { ort: BACKSTAGE, licht: "tag" }, { leute: [{ id: "cc", bild: "spiel/sh/churro-erschoepft.webp", x: 560, h: 190 }] }, { sx: 260 },
        { w: "*", t: "Hinter der Bühne sitzt Charming Churro allein vor dem Spiegel." },
        { w: "cc", m: 3, t: "Oh. Sweetheart. Ich habe dich gar nicht kommen hören." },
        { w: "sh", p: "besorgt", t: "Ist alles gut? Du siehst müde aus." },
        { w: "cc", m: 3, t: "Kann ich dir etwas sagen? Aber nur dir." },
        { w: "cc", m: 3, t: "Gestern bei der Probe habe ich meinen Text vergessen. Mitten im Lied. Einfach weg. Und dann habe ich hier hinten geweint." },
        { w: "cc", m: 3, t: "Morgen soll ich an der Party singen. Ich habe Angst, dass es wieder passiert. Bitte erzähl das niemandem. Ich will nicht, dass mich alle anders ansehen." },
        { frage: "Was sagt Sweetheart?", wahl: [
          { t: "«Danke, dass du mir das sagst. Das bleibt bei mir.»", tun: [
            { w: "cc", m: 0, t: "Danke, Darling. Es tut gut, dass es jemand weiss. Und es nicht weitererzählt." } ] },
          { t: "«Sollen wir das Lied zusammen üben? Ganz ohne Publikum?»", tun: [
            { w: "cc", m: 1, t: "Ohne Publikum? Das habe ich noch nie gemacht. … Ja. Das wäre schön." },
            { w: "*", t: "Sie üben das Lied zweimal. Beim zweiten Mal fehlt nur noch ein Wort. Sweetheart summt es ihr leise vor." },
            { setze: { geuebt: true } } ] },
          { t: "«Das passiert allen mal. Sogar Gold Standard vergisst manchmal seine Liste.»", tun: [
            { w: "cc", m: 2, t: "Gold Standard? Seine Liste? Niemals!" },
            { w: "sh", p: "spricht", t: "Doch. Letzte Woche stand auf seinem Einkaufszettel nur «Dings»." },
            { w: "cc", m: 1, t: "Hahaha! «Dings»! … Danke, Darling. Das hilft." } ] }
        ] },
        { szene: "t5" }
      ],

      /* ---------- Teil 5: Was ist mit Churro los? ---------- */
      t5: [
        { musik: "froh" }, { licht: "tag" },
        { stadt: {
          ziel: "Gold Standard hat nach dir gefragt. Er ist im Café.",
          start: [935, 740],
          punkte: [
            { id: "t5dv", wer: "dv", at: [300, 728], name: "mit Dough Vinci reden", t: [
              { w: "*", t: "Dough Vinci hat beide Hände in den Jackentaschen. In einer Tasche klirrt es leise." },
              { w: "dv", m: 1, t: "Schöner Tag, oder? Ein sehr schöner Tag. Es ist nichts passiert. Gar nichts. Warum fragst du?" },
              { w: "sh", p: "verwirrt", t: "Ich habe doch gar nichts gefragt." },
              { w: "dv", m: 0, t: "Eben. Sehr gut. Frag auch weiterhin nichts." }
            ] },
            { id: "t5cn", wer: "cn", at: [520, 420], flip: true, name: "mit Choc Noir reden", t: [
              { w: "cn", m: 3, t: "Sweetheart. Etwas Schreckliches ist geschehen. Mein Büro ist durchsucht worden. Von mir. Ich suche etwas." },
              { w: "cn", m: 0, t: "Ich sage noch nicht, was. Ein Detektiv redet nicht über laufende Ermittlungen. … Es ist meine Lupe." },
              { setze: { cn_sucht: true } }
            ] },
            { id: "t5cafe", ort: "cafe", name: "ins Café gehen", ziel: true, t: [{ szene: "t5b" }] }
          ],
          fertig: function () { return null; }
        } }
      ],
      t5b: [
        { musik: "spannend" },
        { ort: CAFE, licht: "tag" }, { leute: [{ wer: "gs", x: 560, b: 0, flip: true }] }, { sx: 300 },
        { w: "gs", m: 0, t: "Sweetheart, sag mal: Was ist eigentlich mit Churro los? Sie ist so still heute. Das ist nicht normal. Churro ist nie still." },
        { frage: "Was antwortet Sweetheart?", wahl: [
          { t: "Alles erzählen: Text vergessen, geweint, Angst vor morgen.", tun: [
            { w: "sh", p: "spricht", t: "Sie hat gestern bei der Probe den Text vergessen und hinten geweint. Sie hat Angst vor morgen." },
            { w: "gs", m: 3, t: "Oh. Das wusste ich nicht. Die Arme." },
            { w: "*", t: "Später am Nachmittag sagt Gold Standard zu Churro: «Keine Sorge wegen dem Text, ich habe es gehört.» Churro wird ganz rot. Dann schaut sie Sweetheart an." },
            { stelle: { wer: "cc", x: 440, b: 0 } },
            { w: "cc", m: 3, t: "Du hast es ihm erzählt? Ich habe doch gesagt: nur dir." },
            { frage: "Was macht Sweetheart?", wahl: [
              { t: "«Du hast recht. Das war nicht meine Geschichte. Es tut mir leid.»", tun: [
                { w: "cc", m: 0, t: "… Ich weiss, dass du helfen wolltest. Aber das nächste Mal fragst du mich zuerst, okay?" },
                { w: "sh", p: "entschuldigt", t: "Okay. Versprochen." },
                { setze: { privat_repariert: true } },
                { wert: "verantwortung", warum: "Sweetheart hat etwas weitererzählt, das nicht ihm gehörte. Er hat es zugegeben und versprochen, beim nächsten Mal zuerst zu fragen." } ] },
              { t: "«Ich wollte doch nur helfen!»", tun: [
                { w: "cc", m: 3, t: "Helfen ist schön. Aber es war MEINE Geschichte, Darling." },
                { w: "sh", p: "entschuldigt", t: "… Ja. Ich hätte dich fragen sollen. Es tut mir leid." },
                { setze: { privat_repariert: true } },
                { wert: "verantwortung", warum: "Zuerst wollte Sweetheart sich verteidigen. Dann hat er gemerkt, dass es Churros Geschichte war, nicht seine." } ] }
            ] } ] },
          { t: "«Das soll sie dir selbst erzählen, wenn sie möchte.»", tun: [
            { w: "gs", m: 2, t: "Hm. Ein Geheimnis also. In Ordnung. Ich frage sie selbst. Ganz sanft. Ohne Liste." },
            { setze: { privat: true } }, { merke: { churro_privat: true } },
            { wert: "respekt", warum: "Sweetheart hat Churros Geschichte bei ihr gelassen. Was jemand anvertraut, gehört der Person, die es erzählt." } ] },
          { t: "«Frag sie doch, ob sie etwas braucht. Sie freut sich bestimmt.»", tun: [
            { w: "gs", m: 1, t: "Gute Idee. Ich bringe ihr einen Tee. Mit Zitrone. Zitrone hilft immer." },
            { setze: { privat: true } }, { merke: { churro_privat: true } },
            { wert: "respekt", warum: "Sweetheart hat nichts verraten und Gold Standard trotzdem geholfen, für Churro da zu sein." } ] },
          { t: "«Nichts! Gar nichts! Alles bestens!»", tun: [
            { w: "gs", m: 2, t: "Du sagst «gar nichts» genau so wie ich, wenn ich etwas verstecke." },
            { w: "sh", p: "erroetet", t: "Also … es gibt etwas. Aber es ist Churros Sache. Frag sie selbst." },
            { setze: { privat: true } }, { merke: { churro_privat: true } } ] }
        ] },
        { szene: "t6" }
      ],

      /* ---------- Teil 6: Die verschwundene Lupe ---------- */
      t6: [
        { musik: "spannend" }, { licht: "tag" },
        { stadt: {
          ziel: "Choc Noir sucht immer noch. Sein Büro ist beim Museum.",
          start: [965, 440],
          punkte: [
            { id: "t6gs", wer: "gs", at: [868, 748], flip: true, name: "mit Gold Standard reden", wenn: function (m) { return m.privat; }, t: [
              { w: "gs", m: 1, t: "Ich habe Churro einen Tee gebracht. Mit Zitrone. Sie hat gelächelt und gesagt: «Danke, dass du nicht nachfragst.»" },
              { w: "gs", m: 0, t: "Ich habe nicht nachgefragt. Das war das Schwerste, was ich heute gemacht habe." }
            ] },
            { id: "t6cc", wer: "cc", at: [868, 748], flip: true, name: "mit Charming Churro reden", wenn: function (m) { return m.privat_repariert; }, t: [
              { w: "cc", m: 0, t: "Ich bin nicht mehr böse, Darling. Nur noch ein ganz kleines bisschen. So gross wie eine Rosine." },
              { w: "sh", p: "entschuldigt", t: "Ich frage dich nächstes Mal zuerst." }
            ] },
            { id: "t6museum", ort: "museum", name: "ins Detektivbüro gehen", ziel: true, t: [{ szene: "t6b" }] }
          ],
          fertig: function () { return null; }
        } }
      ],
      t6b: [
        { musik: "spannend" },
        { ort: BUERO, licht: "tag" }, { leute: [{ id: "cnt", bild: CN_TRAURIG, x: 560, h: 170 }] }, { sx: 220 },
        { w: "*", t: "Im Detektivbüro sitzt Choc Noir auf dem Boden. Mitten in seinen Akten." },
        { w: "cn", m: 3, t: "Meine Lupe ist weg. MEINE Lupe. Ein Detektiv ohne Lupe ist wie … wie ein Detektiv ohne Lupe." },
        { w: "cn", m: 0, t: "Hilfst du mir? Ich habe noch meine Taschenlampe. Wir suchen nach Spuren. Gründlich." },
        { spiel: "spuren" },
        { weg: "cnt" }, { stelle: { wer: "cn", x: 560, b: 2, flip: true } },
        { w: "cn", m: 0, t: "Glassplitter. Die Lupe ist kaputt. Ein Kaffeering am Fenster. Und ein pinker Fingerabdruck." },
        { w: "cn", m: 0, t: "Kaffee … Biscoff war heute Morgen hier. Biscoff …" },
        { stelle: { wer: "dv", x: 330, b: 0 } },
        { w: "*", t: "Dough Vinci kommt herein. Er zieht Sweetheart sofort in die Ecke. In seiner Jackentasche klirrt etwas." },
        { w: "dv", m: 3, t: "Psst. Ich war's. Ich wollte mit der Lupe Sonnenlicht auf meine Farben lenken. Für Kunst! Dann ist sie runtergefallen. Das Glas ist kaputt." },
        { w: "dv", m: 3, t: "Bitte sag nichts. Er bringt mich um. Also, nicht wirklich. Aber er schaut mich eine Woche lang so an." },
        { wenn: function (m, g) { return !!g.nichtich; }, dann: [
          { w: "sh", p: "denkt", t: function (m, g) { return g.nichtich === "nie" ? "Das kenne ich. Beim Farbtopf im Atelier habe ich auch nichts gesagt. Es hat sich lange schwer angefühlt." : "Das kenne ich. Beim Farbtopf im Atelier war ich es. Es zu sagen war schwer. Aber danach war es leichter."; } }
        ] },
        { frage: "Was macht Sweetheart?", wahl: [
          { t: "«Sag du es ihm. Ich komme mit, wenn du willst.»", tun: [
            { setze: { lupe: "dv" } }, { merke: { lupe: "dv" } },
            { w: "dv", m: 2, t: "Mitkommen? Du würdest neben mir stehen? Während er mich so anschaut?" },
            { w: "sh", p: "mutig", t: "Ja." },
            { w: "dv", m: 3, t: "Choc Noir … der Fall ist gelöst. Ich war's. Das Glas ist kaputt. Es tut mir leid." },
            { w: "cn", m: 3, t: "…" },
            { w: "cn", m: 0, t: "Ein Geständnis. Das ist selten. Ich bin trotzdem sauer. Mindestens bis morgen." },
            { w: "dv", m: 0, t: "Ich kaufe dir ein neues Glas. Und ich male dir einen Rahmen dazu. Einen schönen." },
            { wert: "verlaesslichkeit", warum: "Sweetheart hat Dough Vinci nicht verraten und ihn trotzdem nicht allein gelassen. Er ist mitgegangen, als es schwer war." } ] },
          { t: "Choc Noir selbst sagen, was passiert ist.", tun: [
            { setze: { lupe: "sh" } }, { merke: { lupe: "sh" } },
            { w: "sh", p: "spricht", t: "Choc Noir, du musst nicht weitersuchen. Die Lupe ist runtergefallen. Dough Vinci wollte es dir nicht sagen, weil er Angst hatte." },
            { w: "dv", m: 3, t: "Sweetheart! Ich habe dir vertraut!" },
            { w: "cn", m: 0, t: "Danke für die Information. Dough Vinci … wir reden. Später." },
            { w: "*", t: "Dough Vinci schaut Sweetheart nicht mehr an. Es fühlt sich nicht gut an. Aber auch nicht ganz falsch." },
            { w: "sh", p: "entschuldigt", t: "Dough Vinci, ich wollte dich nicht verraten. Aber Choc Noir hat überall gesucht. Ich hätte dich zuerst fragen sollen, ob du es selbst sagen willst." },
            { w: "dv", m: 0, t: "… Ja. Das hättest du. Aber vielleicht hätte ich es auch selbst sagen sollen." },
            { wert: "ehrlichkeit", warum: "Sweetheart hat die Wahrheit gesagt, damit Choc Noir nicht weiter im Dunkeln sucht. Und er hat gemerkt, dass man dabei auch an den anderen denken muss." } ] },
          { t: "Nichts sagen. Versprochen ist versprochen.", tun: [
            { setze: { lupe: "still" } }, { merke: { lupe: "still" } },
            { w: "sh", p: "besorgt", t: "Okay. Ich sage nichts." },
            { w: "cn", m: 0, t: "Der Kaffeering. Biscoff war heute Morgen hier. Biscoff …" },
            { w: "sh", p: "ab/sh-erschrocken", t: "Oh nein. Jetzt denkt er, es war Biscoff." },
            { frage: "Choc Noir verdächtigt Biscoff. Was jetzt?", wahl: [
              { t: "«Es war nicht Biscoff.» Und Dough Vinci anschauen.", tun: [
                { w: "dv", m: 3, t: "… Okay, okay. Ich war's. Biscoff war es nicht. Es tut mir leid, Choc Noir." },
                { w: "cn", m: 0, t: "Ein Geständnis. Spät, aber vollständig. Ich bin trotzdem sauer. Bis morgen. Mindestens." },
                { setze: { lupe: "spaet" } }, { merke: { lupe: "spaet" } },
                { wert: "fairness", warum: "Sweetheart wollte sein Versprechen halten. Aber als Biscoff unschuldig verdächtigt wurde, hat er nicht mehr geschwiegen." } ] },
              { t: "Weiter schweigen.", tun: [
                { w: "*", t: "Sweetheart sagt nichts. Choc Noir schreibt «Biscoff?» auf einen Zettel und pinnt ihn an die Wand. Das Fragezeichen ist sehr gross." },
                { setze: { verdacht: true } } ] }
            ] } ] },
          { t: "«Lass uns das Glas zuerst flicken. Dann sagen wir es ihm zusammen.»", tun: [
            { setze: { lupe: "dv" } }, { merke: { lupe: "dv" } },
            { w: "*", t: "Sie versuchen, das Glas mit Leim zu flicken. Es sieht aus wie ein Spinnennetz." },
            { w: "cn", m: 2, t: "Was macht ihr da? … Ist das meine Lupe? Mit einem Spinnennetz?" },
            { w: "dv", m: 3, t: "Ich war's. Sie ist runtergefallen. Wir wollten sie flicken, bevor wir es dir sagen." },
            { w: "cn", m: 0, t: "Ein Detektiv sieht alles. Auch geflickte Lupen. … Aber danke, dass ihr es sagt. Ich bin trotzdem sauer. Bis morgen." },
            { wert: "verantwortung", warum: "Sweetheart hat Dough Vinci geholfen, den Schaden wiedergutzumachen und es dann trotzdem zu sagen." } ] }
        ] },
        { szene: "t7" }
      ],

      /* ---------- Teil 7: Ein Zettel im Werkzeugkasten ---------- */
      t7: [
        { musik: "ruhig" }, { licht: "abend" },
        { stadt: {
          ziel: "Es wird Abend. Biscoff war heute so seltsam. Schau in der Werkstatt nach ihm.",
          start: [452, 430],
          punkte: [
            { id: "t7cn", wer: "cn", at: [620, 760], flip: true, name: "mit Choc Noir reden", wenn: function (m) { return m.verdacht; }, t: [
              { w: "cn", m: 0, t: "Der Fall Lupe ist fast gelöst. Ich muss nur noch mit Biscoff reden. Morgen. Gründlich." },
              { w: "sh", p: "besorgt", t: "Biscoff …" },
              { w: "*", t: "Sweetheart weiss es besser. Und sagt nichts. Es fühlt sich an wie ein Stein in der Tasche." }
            ] },
            { id: "t7dv", wer: "dv", at: [300, 728], name: "mit Dough Vinci reden", wenn: function (m) { return m.lupe === "dv" || m.lupe === "sh" || m.lupe === "spaet"; }, t: [
              { w: "dv", m: 0, t: "Choc Noir redet wieder mit mir. In ganzen Sätzen. Kurzen Sätzen. Aber Sätzen." },
              { w: "dv", m: 1, t: "Ich male ihm einen Rahmen für die neue Lupe. Mit Fingerabdrücken drauf. Er mag Fingerabdrücke." }
            ] },
            { id: "t7werk", ort: "werkstatt", name: "in die Werkstatt gehen", ziel: true, t: [{ szene: "t7b" }] }
          ],
          fertig: function () { return null; }
        } }
      ],
      t7b: [
        { musik: "traurig" },
        { ort: WERKSTATT, licht: "abend" }, { leute: [{ id: "bbz", bild: ZETTEL, x: 540, h: 200 }] }, { sx: 260 },
        { w: "*", t: "In der Werkstatt steht Biscoff vor seinem Werkzeugkasten. Er hält einen zerknitterten Zettel." },
        { w: "sh", p: "besorgt", t: "Biscoff? Was ist das für ein Zettel?" },
        { w: "bb", m: 3, t: "Nichts. Also … Seit einer Woche liegt jeden Morgen so ein Zettel in meinem Werkzeugkasten." },
        { w: "*", t: "Auf dem Zettel steht: «Tollpatsch. Bleib weg vom Fest. Sonst …»" },
        { w: "bb", m: 3, t: "Ich weiss nicht, wer das schreibt. Wenn ich es jemandem erzähle, wird es bestimmt schlimmer." },
        { w: "bb", m: 3, t: "Bitte versprich mir, dass du es niemandem sagst. Niemandem. Versprochen?" },
        { inneres: {
          frage: "Biscoff wartet auf ein Versprechen.",
          gedanken: [
            { name: "Treue", farbe: "#E08A4A", t: "Er vertraut mir. Ein guter Freund verrät nichts. Oder?" },
            { name: "Angst", farbe: "#749CBE", t: "Was, wenn es wirklich schlimmer wird, wenn wir etwas sagen?" },
            { name: "Sorge", farbe: "#D97B8A", t: "Seit einer Woche. Jeden Morgen. Das hört nicht von allein auf." },
            { name: "Hilflosigkeit", farbe: "#8C6BB1", t: "Ich weiss nicht, was ich tun soll. Ich bin doch auch nur ein Keks." },
            { name: "Mut", farbe: "#3D6FD1", t: "Manche Geheimnisse sind zu schwer für zwei Kekse allein." }
          ],
          schluss: "Eine Überraschung darf man für sich behalten. Und was jemand Persönliches erzählt, gehört ihm. Aber wenn jemandem wehgetan wird, ist es kein Geheimnis zum Behalten. Dann braucht es Hilfe."
        } },
        { frage: "Was sagt Sweetheart?", wahl: [
          { t: "«Das ist zu schwer für uns zwei. Lass uns zusammen zu einer Erwachsenen gehen.»", tun: [
            { setze: { weg: "hilfe" } }, { merke: { geheimnis: "hilfe" } },
            { w: "bb", m: 2, t: "Aber du hast doch gesagt … ich meine, ich wollte doch, dass du …" },
            { w: "sh", p: "mutig", t: "Ich gehe mit dir. Ich lasse dich nicht allein damit. Das ist kein Verrat. Das ist Hilfe." },
            { w: "bb", m: 3, t: "… Okay. Aber du redest zuerst." },
            { szene: "t8" } ] },
          { t: "«Versprochen. Ich sage nichts.»", tun: [
            { setze: { weg: "spaet" } }, { merke: { geheimnis: "spaet" } },
            { w: "bb", m: 0, t: "Danke. Du bist ein echter Freund." },
            { szene: "t8" } ] },
          { t: "«Ich finde heraus, wer das schreibt. Wie ein Detektiv!»", tun: [
            { setze: { weg: "allein" } }, { merke: { geheimnis: "allein" } },
            { w: "bb", m: 2, t: "Du? Allein? Aber nicht Choc Noir fragen, ja? Niemand soll es wissen." },
            { w: "sh", p: "mutig", t: "Morgen ganz früh lege ich mich auf die Lauer. Hinter dem Fass vor der Werkstatt." },
            { szene: "t8" } ] }
        ] }
      ],

      /* ---------- Teil 8: Drei Kisten ---------- */
      t8: [
        { musik: "ruhig" },
        { wenn: function (m) { return m.weg === "hilfe"; }, dann: [
          { ort: WERKSTATT, licht: "abend" }, { leute: [{ wer: "bb", x: 540, b: 0 }] }, { sx: 260 },
          { w: "*", t: "Wem vertraut Biscoff? Sweetheart fragt ihn das. Biscoff überlegt lange." },
          werWahl(),
          { szene: "t8weg" }
        ], sonst: [{ szene: "t8nacht" }] }
      ],
      t8weg: [
        { musik: "ruhig" }, { licht: "abend" },
        { folgen: ["bb"] },
        { stadt: {
          ziel: function (m) { return "Geh mit Biscoff zu " + ERWACHSENE[m.wer || "bib"].name.replace("die ", "der ") + "."; },
          start: [990, 1205],
          punkte: erwachsenPunkt("t8", "erzaehlen"),
          fertig: function () { return null; }
        } }
      ],
      /* telling a grown-up everything: used by both ways (right away in the evening, or the next morning) */
      erzaehlen: [
        { musik: "ruhig" },
        { wenn: function (m) { return m.wer === "grosi"; }, dann: [{ ort: TERRASSE, licht: "tag" }] },
        { wenn: function (m) { return m.wer === "bm"; }, dann: [{ ort: STADTHAUS, licht: "tag" }] },
        { wenn: function (m) { return !m.wer || m.wer === "bib"; }, dann: [{ ort: BIBLIOTHEK, licht: "tag" }] },
        { wenn: function (m) { return m.weg === "hilfe"; }, dann: [{ licht: "abend" }] },
        { leute: [{ wer: "bb", x: 420, b: 0, flip: true }] }, { sx: 280 },
        { wenn: function (m) { return m.mitCN; }, dann: [{ stelle: { wer: "cn", x: 540, b: 0, flip: true } }] },
        { w: "*", t: function (m) { return "Sweetheart und Biscoff erzählen alles. " + grossName(m) + " hört ganz ruhig zu. Sie liest die Zettel. Alle."; } },
        { w: "*", t: "«Danke, dass ihr gekommen seid. Das war mutig. Und richtig. So etwas müsst ihr nicht allein lösen. Darum kümmern sich jetzt Erwachsene.»" },
        { w: "*", t: "«Und Biscoff: Du hast nichts falsch gemacht. Gar nichts.»" },
        { w: "bb", m: 3, t: "Ich dachte, es wird schlimmer, wenn ich es sage." },
        { w: "bb", m: 0, t: "Jetzt fühlt es sich … leichter an. Als hätte ich einen Rucksack abgestellt." },
        { wert: "mut", warum: function (m) { return m.weg === "hilfe" ? "Sweetheart hat sofort gemerkt, dass dieses Geheimnis zu schwer war. Er ist mit Biscoff zu einer Erwachsenen gegangen." : "Sweetheart hat zuerst geschwiegen. Als es schlimmer wurde, hat er Hilfe geholt. Hilfe holen ist kein Verrat."; } },
        { wert: "zivilcourage", warum: "Er ist für Biscoff eingestanden, obwohl Biscoff Angst hatte und obwohl er nicht wusste, wer hinter den Zetteln steckt." },
        { wenn: function (m) { return m.weg === "hilfe"; }, dann: [{ szene: "t8nacht" }], sonst: [{ szene: "t10" }] }
      ],
      t8nacht: [
        { musik: "nacht" },
        { ort: ZIMMER, licht: "nacht" }, { leute: [] }, { sx: 400 }, { pose: "ab/sh-schreibt-feder" },
        { w: "*", t: function (m) { return m.weg === "hilfe" ? "In der Nacht liegt Sweetheart wach. Nicht vor Sorge. Er denkt nach. So viele Geheimnisse an einem Tag." : "In der Nacht kann Sweetheart nicht schlafen. Er denkt an den Zettel. Und an all die anderen Geheimnisse von heute."; } },
        { w: "sh", p: "denkt", t: "Ich stelle mir drei Kisten vor. Eine für schöne Überraschungen. Eine für Dinge, die anderen gehören. Und eine für Dinge, die zu schwer sind." },
        { pose: null },
        { spiel: "kisten" },
        { wenn: function (m) { return m.weg === "hilfe"; }, dann: [
          { w: "sh", p: "ab/sh-geruehrt", t: "Biscoffs Zettel gehörte in die dritte Kiste. Und wir haben das Richtige gemacht. Jetzt kann ich schlafen." }
        ], sonst: [
          { w: "sh", p: "ab/sh-traurig-herz", t: "Biscoffs Zettel … der gehört in die dritte Kiste. Nicht in die zweite. Ich habe es versprochen. Aber war das ein Versprechen, das man halten soll?" },
          { setze: { einsicht: true } }
        ] },
        { pose: null },
        { szene: "t9" }
      ],

      /* ---------- Teil 9: Hilfe holen ---------- */
      t9: [
        { musik: "ruhig" },
        { wenn: function (m) { return m.weg === "hilfe"; }, dann: [{ szene: "t9frueh" }], sonst: [{ szene: "t9schlimmer" }] }
      ],
      t9schlimmer: [
        { musik: "spannend" },
        { wenn: function (m) { return m.weg === "allein"; }, dann: [
          { ort: WERKSTATT, licht: "tag" }, { leute: [] }, { sx: 120 },
          { w: "*", t: "Ganz früh am Morgen versteckt sich Sweetheart hinter einem Fass vor der Werkstatt. Er wartet. Und wartet." },
          { w: "*", t: "Er sieht nur einen Schatten, der schnell wegrennt. Viel grösser als er. Er traut sich nicht, hinterherzulaufen." },
          { w: "sh", p: "ab/sh-erschrocken", t: "Das ist kein Fall für einen Keks allein." }
        ] },
        { ort: WERKSTATT, licht: "tag" }, { leute: [{ id: "bbk", bild: KISTE, x: 540, h: 180 }] }, { sx: 260 },
        { w: "*", t: "Biscoff sitzt auf einer Kiste. Auf dem neuen Zettel steht: «Du gehörst nicht zu ihnen. Bleib heute zu Hause.»" },
        { w: "bb", m: 3, t: "Ich gehe nicht an die Party. Ich bleibe hier. Dann hört es vielleicht auf." },
        { w: "sh", p: "besorgt", t: function (m) { return m.weg === "allein" ? "Ich habe es allein versucht. Ich habe es nicht geschafft. Und das ist okay. Das muss man nicht allein schaffen." : "Ich habe es versprochen. Aber jetzt geht Biscoff nicht einmal mehr an die Party. Es ist schlimmer geworden, nicht besser."; } },
        { frage: "Was macht Sweetheart jetzt?", wahl: [
          { t: "«Biscoff, ich halte dieses Versprechen nicht mehr. Wir holen Hilfe. Zusammen.»", tun: [
            { w: "bb", m: 3, t: "Du hast es versprochen …" },
            { w: "sh", p: "entschuldigt", t: "Ich weiss. Aber ich habe dir auch versprochen, dein Freund zu sein. Und ein Freund lässt dich damit nicht allein." },
            { w: "bb", m: 3, t: "… Ich bin so müde davon, Sweetheart. Okay. Gehen wir." } ] },
          { t: "«Wir holen Choc Noir. Und dann gehen wir zusammen zu einer Erwachsenen.»", tun: [
            { stelle: { wer: "cn", x: 380, b: 2 } },
            { w: "cn", m: 0, t: "Zettel. Jeden Tag. Drohungen. Das ist kein Fall für Detektive. Das ist ein Fall für Erwachsene. Ich komme mit." },
            { w: "bb", m: 3, t: "Ihr kommt beide mit? … Okay." },
            { setze: { mitCN: true } } ] }
        ] },
        { weg: "bbk" }, { stelle: { wer: "bb", x: 540, b: 0 } },
        { w: "*", t: "Wem vertraut Biscoff? Sweetheart fragt ihn das. Biscoff überlegt lange." },
        werWahl(),
        { szene: "t9weg" }
      ],
      t9weg: [
        { musik: "ruhig" }, { licht: "tag" },
        { folgen: function (m) { return m.mitCN ? ["bb", "cn"] : ["bb"]; } },
        { stadt: {
          ziel: function (m) { return "Geh mit Biscoff zu " + ERWACHSENE[m.wer || "bib"].name.replace("die ", "der ") + "."; },
          start: [990, 1205],
          punkte: [verdachtPunkt("t9v")].concat(erwachsenPunkt("t9", "erzaehlen")),
          fertig: function () { return null; }
        } }
      ],
      t9frueh: [
        { musik: "froh" }, { licht: "tag" },
        { stadt: {
          ziel: "Heute ist die Party! Schau bei Biscoff in der Werkstatt vorbei.",
          start: [640, 1190],
          punkte: [
            verdachtPunkt("t9fv"),
            { id: "t9fcc", wer: "cc", at: [868, 748], flip: true, name: "mit Charming Churro reden", t: [
              { w: "cc", m: 1, t: function (m) { return m.geuebt ? "Ich habe heute Morgen das Lied nochmals gesungen. Unter der Dusche. Alle Wörter! Na ja. Fast alle." : "Heute Abend singe ich. Mein Bauch tanzt schon. Ohne mich."; } },
              { w: "sh", p: "spricht", t: "Wenn dir ein Wort fehlt, singen wir es einfach mit." },
              { w: "cc", m: 1, t: "Versprochen, Darling?" }, { w: "sh", p: "jubelt", t: "Versprochen. Das ist ein gutes Versprechen." }
            ] },
            { id: "t9fwerk", ort: "werkstatt", name: "zu Biscoff in die Werkstatt gehen", ziel: true, t: [
              { ort: WERKSTATT, licht: "tag" }, { leute: [{ wer: "bb", x: 520, b: 1, flip: true }] }, { sx: 240 },
              { w: "bb", m: 1, t: function (m) { return "Heute Morgen lag kein Zettel im Werkzeugkasten. " + grossName(m) + " war schon ganz früh hier. Mit zwei anderen Erwachsenen."; } },
              { w: "bb", m: 0, t: "Sie haben gesagt, sie kümmern sich darum. Und dass ich heute ganz normal an die Party gehen soll." },
              { w: "bb", m: 1, t: "Also komme ich. Mit meiner besten Tasse." },
              { w: "sh", p: "ab/sh-geruehrt", t: "Ich bin so froh, Biscoff." },
              { szene: "t10" }
            ] }
          ],
          fertig: function () { return null; }
        } }
      ],

      /* ---------- Teil 10: Überraschung! ---------- */
      t10: [
        { musik: "froh" }, { licht: "abend" },
        { folgen: ["bb"] },
        { stadt: {
          ziel: "Gleich kommt Gold Standard zurück. Schnell ins Café, Licht aus!",
          start: [640, 1000],
          punkte: [
            { id: "t10cafe", ort: "cafe", name: "ins Café schleichen", ziel: true, t: [{ szene: "t10b" }] }
          ],
          fertig: function () { return null; }
        } }
      ],
      t10b: [
        { musik: "fest" },
        { ort: PARTY, licht: "abend" },
        { leute: [{ wer: "cc", x: 300, b: 1 }, { wer: "dv", x: 400, b: 1 }, { wer: "cn", x: 500, b: 0, flip: true }, { wer: "bb", x: 600, b: 1 }] }, { sx: 170 },
        { w: "*", t: function (m) { return "Im Café hängt die Girlande. Die Ballone mit den " + (m.band || "roten") + " Bändern schweben an der Decke. Das Licht ist aus. Alle sind ganz still. Die Tür geht auf."; } },
        { stelle: { wer: "gs", x: 700, b: 2, flip: true } },
        { w: "*", t: "«ÜBERRASCHUNG!»" },
        { w: "gs", m: 2, t: function (m) { return m.verraten ? "Eine Party? Für mich? Das hätte ich NIE gedacht! … Okay, ich wusste es. Aber ich bin trotzdem überrascht. Weil ihr alle da seid." : "Für … mich? Ein Jahr Café? Ihr habt daran gedacht? Und ich habe NICHTS gemerkt?"; } },
        { w: "dv", m: 1, t: "Doch. Ein paar sehr komische Hüte vielleicht." },
        { w: "cc", m: 1, t: function (m) { return m.geuebt ? "Und jetzt … ein Lied. Ich habe geübt. Mit jemandem, der nichts verraten hat." : "Und jetzt ein Lied. Aber nicht allein. Singt ihr mit? Dann ist es egal, wenn ich ein Wort vergesse."; } },
        { w: "*", t: "Charming Churro singt. Bei der zweiten Strophe fehlt ihr ein Wort. Alle singen es einfach mit. Niemand lacht. Churro strahlt." },
        { wenn: function (m) { return m.lupe === "dv" || m.lupe === "sh" || m.lupe === "spaet"; }, dann: [
          { w: "cn", m: 1, t: "Und Dough Vinci hat mir eine neue Lupe geschenkt. Mit einem Rahmen voller Fingerabdrücke. Sehr detektivisch." }
        ], sonst: [
          { w: "cn", m: 0, t: "Ich habe übrigens einen Verdächtigen im Fall der Lupe. Biscoff, wir müssen reden." },
          { w: "bb", m: 2, t: "Was? Ich? Ich habe nur meinen Kaffee neben dein Fenster gestellt!" },
          { w: "dv", m: 3, t: "… Es war nicht Biscoff. Ich war's. Es tut mir leid. Ich hätte es sofort sagen sollen." },
          { w: "cn", m: 0, t: "Fall gelöst. Spät. Ich bin sauer. Aber Biscoff, entschuldige den Verdacht." },
          { w: "sh", p: "entschuldigt", t: "Ich wusste es auch. Ich habe geschwiegen, weil ich es versprochen hatte. Dabei wurde Biscoff verdächtigt. Es tut mir leid, Biscoff." },
          { w: "bb", m: 0, t: "… Danke, dass du es jetzt sagst." }
        ] },
        { w: "bb", m: 1, t: "Und ich bin da. Ich hätte fast gefehlt." },
        { w: "gs", m: 1, t: "Ihr seid die beste Überraschung, die ein Café haben kann." },
        { wenn: function (m) { return m.privat || m.privat_repariert; }, dann: [
          { wert: "verlaesslichkeit", warum: function (m) { return m.privat ? "Sweetheart hat für sich behalten, was Churro ihm anvertraut hat. Auf ihn kann man zählen." : "Sweetheart hat erlebt, wie es sich anfühlt, wenn ein Vertrauen gebrochen wird, und wie man es wieder aufbaut."; } }
        ] },
        { w: "*", t: "Zwei Tage später wissen alle, wer die Zettel geschrieben hat: ein paar ältere Kekse vom Hafen. Die Erwachsenen haben mit ihnen geredet. Sie müssen sich bei Biscoff entschuldigen. Es kommen keine Zettel mehr." },
        { w: "bb", m: 1, t: function (m) { return m.weg === "hilfe" ? "Danke, dass du mich nicht allein gelassen hast. Auch nicht, als ich dich darum gebeten habe." : "Danke, dass du dein Versprechen gebrochen hast. Das klingt komisch. Aber es stimmt."; } },
        { szene: "augen" }
      ],
      augen: [
        { musik: "ruhig" },
        { augen: {
          titel: "Vier Geheimnisse, vier Gefühle.",
          seiten: [
            ["cc", 3, "Ich wollte nicht, dass mich alle anders ansehen. Ich bin doch die, die immer strahlt. Es hat gutgetan, dass einer es weiss und es bei sich behält."],
            ["dv", 3, "Ich hatte Angst, dass Choc Noir nie mehr mit mir redet. Darum wollte ich, dass Sweetheart schweigt. Dabei war das Schweigen das Schwerste."],
            ["bb", 3, "Ich dachte, wenn ich es erzähle, wird es schlimmer. Ich habe mich geschämt, obwohl ich gar nichts falsch gemacht habe."],
            ["sh", "denkt", "Ich dachte, ein guter Freund verrät nie etwas. Jetzt weiss ich: Es kommt darauf an, was für ein Geheimnis es ist."]
          ],
          schluss: "Eine Überraschung macht Freude. Etwas Persönliches gehört dem, der es erzählt. Aber ein Geheimnis, bei dem jemandem wehgetan wird, darf und soll man einer erwachsenen Vertrauensperson erzählen."
        } },
        { szene: "schluss" }
      ],
      schluss: [
        { musik: "froh" },
        { tagebuch: {
          text: function (m) {
            var a = "In zwei Tagen hat mir fast jeder ein Geheimnis erzählt. Die Party für Gold Standard war ein schönes Geheimnis. ";
            a += m.privat ? "Was Churro mir erzählt hat, bleibt bei mir. " : "Churros Geschichte habe ich weitererzählt. Das war nicht meine. Ich habe mich entschuldigt. ";
            a += m.weg === "hilfe" ? "Und Biscoff bekam gemeine Zettel. Wir sind noch am gleichen Abend zusammen zu einer Erwachsenen gegangen." : "Und Biscoff bekam gemeine Zettel. Zuerst habe ich versprochen zu schweigen. Als es schlimmer wurde, habe ich das Versprechen gebrochen und Hilfe geholt.";
            return a;
          },
          auswahl: [
            "Eine Überraschung ist ein schönes Geheimnis.",
            "Was mir jemand anvertraut, gehört ihm.",
            "Hilfe holen ist kein Verrat.",
            "Manche Geheimnisse sind zu schwer für Kinder allein.",
            "Man kann jemanden nicht verraten und trotzdem nicht schweigen."
          ]
        } },
        { ende: 1 }
      ]
    }
  });

  /* Choc Noir suspects Biscoff (only when Sweetheart stayed silent about the magnifying glass): one more chance */
  function verdachtPunkt(id) {
    return { id: id, wer: "cn", at: [640, 700], flip: true, name: "mit Choc Noir reden", wenn: function (m) { return m.verdacht && !m.verdachtWeg; }, t: [
      { w: "cn", m: 0, t: "Biscoff! Da bist du ja. Der Fall Lupe. Der Kaffeering. Wir müssen reden." },
      { w: "bb", m: 2, t: "Was? Ich? Ich habe nur meinen Kaffee ans Fenster gestellt!" },
      { frage: "Choc Noir verdächtigt immer noch Biscoff. Und Biscoff hat gerade genug Sorgen.", wahl: [
        { t: "Dough Vinci holen. «Sag es ihm. Ich bleibe neben dir.»", tun: [
          { w: "*", t: "Sweetheart holt Dough Vinci aus dem Atelier. Dough Vinci schaut auf seine Schuhe. Dann auf Choc Noir." },
          { w: "dv", m: 3, t: "Es war nicht Biscoff. Ich war's. Die Lupe ist runtergefallen. Es tut mir leid. Ich hätte es gestern sagen sollen." },
          { w: "cn", m: 0, t: "Fall gelöst. Spät. Biscoff, entschuldige. Dough Vinci, wir reden. Später. Lange." },
          { w: "sh", p: "entschuldigt", t: "Ich wusste es auch. Ich hätte nicht so lange schweigen dürfen, als Biscoff verdächtigt wurde." },
          { setze: { lupe: "spaet", verdachtWeg: true } }, { merke: { lupe: "spaet" } },
          { wert: "fairness", warum: "Sweetheart wollte sein Versprechen halten. Aber er hat nicht zugelassen, dass Biscoff weiter für etwas verdächtigt wurde, das er nicht getan hat." } ] },
        { t: "Nichts sagen.", tun: [
          { w: "*", t: "Sweetheart sagt nichts. Choc Noir schreibt etwas in sein Notizbuch. Biscoff schaut verwirrt." },
          { setze: { verdachtWeg: true } } ] }
      ] }
    ] };
  }
})();
