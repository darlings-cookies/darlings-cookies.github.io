/* =====================================================================
   Sweethearts Abenteuer – Kapitel 12: «Darf ich Nein sagen?»
   Personal boundaries, in ten parts all over the town. Today Sweetheart
   wants to finish his heart lantern for the evening at the river. Then
   all his friends need him at once. He visits them, plans his day
   («Mein Tag»: six hours, seven hours of wishes plus his own lantern),
   practises a kind «no» in front of the mirror, brings his answers through
   the town and lives with what comes of them, until the lanterns float.
   The format of this file (teile, stadt …) is explained at the top of
   js/spiel-the-sweetheart-abenteuer.js.

   Small games: «Mein Tag» (planer), «Der Nein-Baukasten» (baukasten),
   «Leiter halten» (leiter), «Die Herzlaterne» (laterne, alone or with friends).

   Remembered for other adventures (g = D.merk):
     g.nein = "klar" | "angebot" | "vage" | "ausrede"   (how he said no)
     g.nein_laterne = true | false   (whether he kept time for his own lantern)
     g.nein_repariert = true when he cleared up a «maybe» or an excuse afterwards
   Refers to: g.leiter (Kapitel 4), g.idee (Kapitel 11), g.geruecht (Kapitel 10),
   g.partei (Kapitel 9), always with a fallback.
   ===================================================================== */
(function () {
  "use strict";
  var AB = window.SH_ABENTEUER;
  if (!AB) return;

  var ZIMMER = "spiel/sh/ort-zimmer.webp", FLUSS = "spiel/sh/ort-promenade.webp", STEG = "spiel/sh/ort-steg-fluss.webp";
  var CAFE = "spiel/gs/ort-cafe.webp", ATELIER = "spiel/cn/ort-atelier.webp", WERKSTATT = "spiel/cn/ort-werkstatt.webp", THEATER = "spiel/sh/ort-theater.webp";

  function zeilen(api, txt, x, y, breite, size, farbe, align) {
    var c = api.ctx, worte = String(txt).split(" "), line = "", yy = y;
    c.font = "700 " + size + "px Andika, Verdana, sans-serif";
    worte.forEach(function (w) {
      var test = line ? line + " " + w : w;
      if (c.measureText(test).width > breite && line) { api.text(line, x, yy, size, farbe || api.INK, false, align || "left"); line = w; yy += size + 4; }
      else line = test;
    });
    if (line) api.text(line, x, yy, size, farbe || api.INK, false, align || "left");
  }
  function herz(c, x, y, r) {
    c.beginPath(); c.moveTo(x, y + r * 0.9);
    c.bezierCurveTo(x - r * 1.4, y - r * 0.1, x - r * 0.6, y - r * 1.1, x, y - r * 0.35);
    c.bezierCurveTo(x + r * 0.6, y - r * 1.1, x + r * 1.4, y - r * 0.1, x, y + r * 0.9); c.closePath();
  }

  /* =====================================================================
     Small games
     ===================================================================== */

  /* ---------- Teil 4: «Mein Tag» ---------- */
  var WUENSCHE = [
    { id: "laterne", wer: "sh", t: "Meine Herzlaterne fertig basteln", h: 3, farbe: "#F59AB5" },
    { id: "gs", wer: "gs", t: "Im Café helfen: Grossbestellung", h: 2, teil: true, farbe: "#F2B632" },
    { id: "dv", wer: "dv", t: "Modell sitzen für ein Porträt", h: 2, teil: true, farbe: "#8FA24B" },
    { id: "cc", wer: "cc", t: "Bei der Tanzprobe zuschauen", h: 1, farbe: "#E5483B" },
    { id: "bb", wer: "bb", t: "Die Leiter für eine Erfindung halten", h: 1, farbe: "#D9903A" },
    { id: "cn", wer: "cn", t: "Das verlorene Notizbuch suchen", h: 1, farbe: "#5A3A2E" }
  ];
  var ZUSTAND = { "?": "noch offen", ja: "Ja", nein: "Nein", teil: "Nur 1 Stunde" };
  function stunden(w, z) { return z === "ja" ? w.h : z === "teil" ? 1 : 0; }
  function summe(t) { return WUENSCHE.reduce(function (s, w) { return s + stunden(w, t.z[w.id]); }, 0); }
  function offen(t) { return WUENSCHE.some(function (w) { return t.z[w.id] === "?"; }); }
  var RY = 104, RH = 62, RG = 7;
  var NAME = { gs: "Gold Standard", dv: "Dough Vinci", cc: "Churro", bb: "Biscoff", cn: "Choc Noir", sh: "Sweetheart" };

  var planer = {
    pfeile: "ud",
    start: function (api) {
      var t = api.team;
      t.z = {}; WUENSCHE.forEach(function (w) { t.z[w.id] = "?"; });
      t.sel = 0; t.fertig = false;
      api.hinweis("↑ ↓ wählen. Leertaste: Ja, Nein (oder nur 1 Stunde).");
    },
    taste: function (api, k) {
      var t = api.team;
      if (t.fertig) return;
      if (k === "up") t.sel = Math.max(0, t.sel - 1);
      if (k === "down") t.sel = Math.min(WUENSCHE.length, t.sel + 1);
      if (k === "space") waehle(api, t.sel);
    },
    tippen: function (api, x, y) {
      var t = api.team;
      if (t.fertig) return;
      if (y > 530 && x < 520) { t.sel = WUENSCHE.length; waehle(api, t.sel); return; }
      var i = Math.floor((y - RY) / (RH + RG));
      if (x < 520 && i >= 0 && i < WUENSCHE.length) { t.sel = i; waehle(api, i); }
    },
    zeichne: function (api, now) {
      var c = api.ctx, t = api.team, s = summe(t);
      api.raum(ZIMMER, "tag");
      c.fillStyle = "rgba(58,29,18,0.5)"; c.fillRect(0, 0, api.W, api.H);
      api.box(20, 12, 760, 80, 16, "#FFF6E1", 4);
      api.text("Mein Tag", 400, 36, 24, api.INK, true);
      api.text("Sweetheart hat 6 Stunden: von 10 bis 16 Uhr. Was passt hinein?", 400, 70, 15, api.INK);
      WUENSCHE.forEach(function (w, i) {
        var y = RY + i * (RH + RG), z = t.z[w.id], on = t.sel === i;
        api.box(20, y, 490, RH, 14, z === "nein" ? "#EFE3CF" : "#FFF6E1", on ? 5 : 3);
        if (on) { c.strokeStyle = "#F2B632"; c.lineWidth = 5; api.rr(c, 16, y - 4, 498, RH + 8, 16); c.stroke(); }
        if (w.wer === "sh") api.sh("traegt", 58, y + RH - 4, 56); else api.kopf(w.wer, z === "nein" ? 3 : 1, 58, y + RH - 3, 54);
        zeilen(api, w.t, 96, y + 20, 270, 15);
        api.text(w.h + (w.h === 1 ? " Stunde" : " Stunden"), 96, y + 46, 13, "#8A6A4E", false, "left");
        var pill = z === "ja" ? "#86A47C" : z === "nein" ? "#C5604F" : z === "teil" ? "#DBA946" : "#D9CBB5";
        api.box(372, y + 15, 126, 32, 14, pill, 3);
        api.text(ZUSTAND[z], 435, y + 31, 14, z === "?" ? api.INK : "#FFF6E1");
      });
      var fertigOk = !offen(t) && s <= 6, on2 = t.sel === WUENSCHE.length;
      api.box(20, RY + 6 * (RH + RG) + 4, 490, 50, 16, fertigOk ? "#F2B632" : "#D9CBB5", on2 ? 5 : 3);
      if (on2) { c.strokeStyle = "#F2B632"; c.lineWidth = 5; api.rr(c, 16, RY + 6 * (RH + RG), 498, 58, 18); c.stroke(); }
      api.text(fertigOk ? "So mache ich es!" : offen(t) ? "Entscheide zuerst überall" : "Das passt nicht in einen Tag", 265, RY + 6 * (RH + RG) + 30, 18, api.INK, true);
      api.box(536, 104, 244, 482, 16, "#FFF6E1", 3);
      api.text(s + " von 6 Stunden", 658, 128, 17, s > 6 ? "#C5604F" : api.INK);
      var y0 = 148, sh = 66, n = 0;
      for (var h = 0; h < 6; h++) { api.text((10 + h) + " Uhr", 556, y0 + h * sh + 12, 12, "#8A6A4E", false, "left"); c.strokeStyle = "#E3D3BB"; c.lineWidth = 2; c.beginPath(); c.moveTo(600, y0 + h * sh); c.lineTo(768, y0 + h * sh); c.stroke(); }
      WUENSCHE.forEach(function (w) {
        var st = stunden(w, t.z[w.id]);
        if (!st) return;
        var y = y0 + n * sh, hh = st * sh - 4, ueber = n + st > 6;
        api.box(604, Math.min(y, 560), 164, Math.max(16, Math.min(hh, 580 - y)), 10, ueber ? "#F4B9AE" : w.farbe, 2);
        if (y < 560) api.text(w.id === "laterne" ? "Laterne" : NAME[w.wer], 686, y + Math.min(hh, 40) / 2 + 2, 14, ueber ? "#C5604F" : w.wer === "cn" ? "#FFF6E1" : api.INK);
        n += st;
      });
      if (s > 6) { api.box(548, 548, 220, 30, 12, "#C5604F", 2); api.text((s - 6) + " Std. zu viel!", 658, 564, 15, "#FFF6E1"); }
    },
    auto: function (api) {
      var t = api.team, alles = /[?&]pfad=3(?:&|$)/.test(window.location.search);
      if (alles) { t.z = { laterne: "nein", gs: "teil", dv: "teil", cc: "ja", bb: "ja", cn: "ja" }; }
      else t.z = { laterne: "ja", gs: "teil", dv: "nein", cc: "ja", bb: "nein", cn: "nein" };
      t.sel = WUENSCHE.length; waehle(api, t.sel);
    }
  };
  function waehle(api, i) {
    var t = api.team;
    if (i === WUENSCHE.length) {
      if (offen(t)) { api.hinweis("Sag zuerst zu jedem Wunsch Ja oder Nein."); return; }
      if (summe(t) > 6) { api.hinweis("Das sind " + summe(t) + " Stunden. Ein Tag hat nur 6."); return; }
      t.fertig = true;
      var res = { laterne: t.z.laterne === "ja", ja: [], nein: [], teil: [] };
      WUENSCHE.forEach(function (w) { if (w.id !== "laterne") res[t.z[w.id] === "?" ? "nein" : t.z[w.id]].push(w.id); });
      if (!res.laterne && res.nein.length + res.teil.length === 0) res.nein.push("cc");
      setTimeout(function () { api.fertig(res); }, 700);
      return;
    }
    var w = WUENSCHE[i], z = t.z[w.id];
    t.z[w.id] = z === "ja" ? (w.teil ? "teil" : "nein") : z === "teil" ? "nein" : "ja";
    if (w.id === "laterne" && t.z.laterne === "nein") api.hinweis("Und deine Laterne? Auch ein Nein zu dir selbst ist ein Nein.");
    else if (summe(t) > 6) api.hinweis("Das sind " + summe(t) + " Stunden. Ein Tag hat nur 6.");
  }

  /* ---------- Teil 5: «Der Nein-Baukasten» – practise in front of the mirror ---------- */
  var BAU = [
    ["Danke, dass du fragst.", "Ähm … also …", "Du nervst!"],
    ["Heute kann ich nicht.", "Vielleicht … mal schauen …", "Ich bin leider krank."],
    ["Ich habe etwas vor, das mir wichtig ist.", "Aber morgen helfe ich dir gern.", "Tschüss!"]
  ];
  var SPALTE_X = [30, 285, 540], SPALTE_W = 230;
  function spiegelSagt(w) {
    if (w[0] === 2) return { ok: false, t: "Autsch! Das ist zwar ein Nein. Aber es tut weh. Der Spiegel zieht den Kopf ein." };
    if (w[1] === 1) return { ok: false, t: "Hm. Ist das jetzt ein Ja oder ein Nein? Der Spiegel kratzt sich am Rahmen." };
    if (w[1] === 2) return { ok: false, t: "Krank? Du siehst aber ganz gesund aus. Der Spiegel muss es wissen." };
    if (w[2] === 2) return { ok: true, t: "Klar und ehrlich. Ein bisschen kurz am Schluss. Aber man weiss, woran man ist!" };
    if (w[0] === 1) return { ok: true, t: "Ein bisschen zittrig am Anfang. Aber das Nein ist klar und freundlich. Gut so!" };
    return { ok: true, t: "Klar, freundlich und ehrlich. Der Spiegel glänzt vor Stolz." };
  }
  var baukasten = {
    pfeile: "alle",
    start: function (api) {
      var t = api.team;
      t.wahl = [1, 1, 1]; t.spalte = 0; t.versuche = 0; t.sagt = null; t.fertig = false;
      api.hinweis("← → eine Spalte. ↑ ↓ einen Satzteil wählen. Leertaste: dem Spiegel sagen.");
    },
    taste: function (api, k) {
      var t = api.team;
      if (t.fertig) return;
      if (k === "left") t.spalte = Math.max(0, t.spalte - 1);
      if (k === "right") t.spalte = Math.min(2, t.spalte + 1);
      if (k === "up") t.wahl[t.spalte] = (t.wahl[t.spalte] + 2) % 3;
      if (k === "down") t.wahl[t.spalte] = (t.wahl[t.spalte] + 1) % 3;
      if (k === "space") probieren(api);
    },
    tippen: function (api, x, y) {
      var t = api.team;
      if (t.fertig) return;
      if (y > 420 && y < 480) { probieren(api); return; }
      for (var s = 0; s < 3; s++) {
        if (x > SPALTE_X[s] && x < SPALTE_X[s] + SPALTE_W && y > 110 && y < 410) {
          t.spalte = s; var i = Math.floor((y - 120) / 96); if (i >= 0 && i < 3) t.wahl[s] = i;
        }
      }
    },
    zeichne: function (api, now) {
      var c = api.ctx, t = api.team;
      api.raum(ZIMMER, "tag");
      c.fillStyle = "rgba(58,29,18,0.45)"; c.fillRect(0, 0, api.W, api.H);
      api.box(140, 14, 520, 76, 16, "#FFF6E1", 4);
      api.text("Der Nein-Baukasten", 400, 38, 23, api.INK, true);
      api.text("Bau einen Satz. Dann sag ihn dem Spiegel.", 400, 70, 15, api.INK);
      ["Anfang", "Mitte", "Schluss"].forEach(function (titel, s) {
        var x = SPALTE_X[s];
        api.text(titel, x + SPALTE_W / 2, 104, 14, "#FFF6E1");
        BAU[s].forEach(function (satz, i) {
          var y = 120 + i * 96, an = t.wahl[s] === i;
          api.box(x, y, SPALTE_W, 84, 14, an ? "#FFE9A8" : "rgba(255,246,225,0.75)", an ? 4 : 2);
          zeilen(api, satz, x + SPALTE_W / 2, y + 34, SPALTE_W - 24, 15, api.INK, "center");
        });
        if (t.spalte === s) { c.strokeStyle = "#F2B632"; c.lineWidth = 5; api.rr(c, x - 6, 112, SPALTE_W + 12, 296, 18); c.stroke(); }
      });
      api.box(220, 424, 360, 52, 16, "#F2B632", 3);
      api.text("Leertaste: dem Spiegel sagen", 400, 450, 17, api.INK, true);
      /* the mirror */
      c.fillStyle = "#C9E4F0"; c.strokeStyle = "#B9824E"; c.lineWidth = 8;
      c.beginPath(); c.ellipse(70, 528, 46, 56, 0, 0, Math.PI * 2); c.fill(); c.stroke();
      api.sh(t.sagt && t.sagt.ok ? "jubelt" : t.sagt ? "verwirrt" : "spricht", 70, 578, 92);
      api.box(130, 488, 640, 96, 16, t.sagt ? (t.sagt.ok ? "#E3F2D3" : "#FBE3DD") : "#FFF6E1", 3);
      zeilen(api, t.sagt ? "Spiegel: " + t.sagt.t : "Satz: «" + BAU[0][t.wahl[0]] + " " + BAU[1][t.wahl[1]] + " " + BAU[2][t.wahl[2]] + "»", 146, 512, 610, 15);
    },
    auto: function (api) { var t = api.team; t.wahl = [0, 0, 1]; probieren(api); }
  };
  function probieren(api) {
    var t = api.team;
    t.versuche++;
    t.sagt = spiegelSagt(t.wahl);
    if (t.sagt.ok) { t.fertig = true; setTimeout(function () { api.fertig({ versuche: t.versuche, satz: t.wahl.slice() }); }, 2200); }
  }

  /* ---------- Teil 6: «Leiter halten» – keep Biscoff's ladder steady ---------- */
  var DAUER = 14000;
  var leiter = {
    pfeile: "lr",
    start: function (api) {
      var t = api.team;
      t.kipp = 0; t.v = 0; t.t0 = performance.now() + 1500; t.wackler = 0; t.fertig = false; t.ruf = null; t.wind = 0;
      api.hinweis("← → halten die Leiter gerade. Bleib im grünen Feld, bis Biscoff fertig ist!");
    },
    taste: function (api, k) {
      var t = api.team;
      if (t.fertig) return;
      if (k === "left") t.v -= 0.55;
      if (k === "right") t.v += 0.55;
    },
    tippen: function (api, x) { leiter.taste(api, x < 400 ? "left" : "right"); },
    zeichne: function (api, now) {
      var c = api.ctx, t = api.team;
      if (!t.letzt) t.letzt = now;
      var dt = Math.min(0.05, (now - t.letzt) / 1000); t.letzt = now;
      var lauf = now > t.t0 && !t.fertig;
      if (lauf) {
        t.wind = Math.sin((now - t.t0) / 900) * 0.9 + Math.sin((now - t.t0) / 370) * 0.5;
        t.v += (t.wind * 0.9 + t.kipp * 0.6) * dt;
        t.v *= 0.96; t.kipp += t.v * dt;
        if (Math.abs(t.kipp) > 1) { t.wackler++; t.kipp = 0; t.v = 0; t.ruf = { t: ["Huiii!", "Hoppla!", "Festhalten!"][t.wackler % 3], at: now }; }
        if (now - t.t0 > DAUER) { t.fertig = true; setTimeout(function () { api.fertig({ wackler: t.wackler }); }, 1500); }
      }
      api.raum(WERKSTATT, "tag");
      c.fillStyle = "rgba(255,246,225,0.35)"; c.fillRect(0, 0, api.W, api.H);
      api.box(150, 14, 500, 70, 16, "#FFF6E1", 4);
      api.text("Leiter halten", 400, 38, 23, api.INK, true);
      api.text(t.fertig ? "Geschafft! Die Erfindung ist oben." : "Noch " + Math.max(0, Math.ceil((DAUER - Math.max(0, now - t.t0)) / 1000)) + " Sekunden", 400, 68, 15, api.INK);
      /* the ladder, tilting */
      c.save(); c.translate(400, 560); c.rotate(t.kipp * 0.32);
      var img = api.bild("spiel/sh/ab/leiter-farbe.webp");
      if (api.ready(img)) { var h = 360, w = h * img.naturalWidth / img.naturalHeight; c.drawImage(img, -w / 2, -h, w, h); }
      api.kopf("bb", Math.abs(t.kipp) > 0.6 ? 2 : 1, 10, -330, 96);
      c.restore();
      api.sh("mutig", 300, 586, 120);
      /* the balance bar */
      api.box(560, 150, 200, 34, 14, "#FFF6E1", 3);
      c.fillStyle = "#8FD07A"; c.fillRect(620, 154, 80, 26);
      var mx = 660 + t.kipp * 96;
      c.fillStyle = "#E5483B"; c.beginPath(); c.arc(mx, 167, 11, 0, Math.PI * 2); c.fill(); c.strokeStyle = api.INK; c.lineWidth = 3; c.stroke();
      api.box(600, 192, 120, 30, 12, "#FFF6E1", 2); api.text("Wackler: " + t.wackler, 660, 207, 14, api.INK);
      if (t.ruf && now - t.ruf.at < 900) { api.box(560, 240, 200, 48, 14, "#FBD6CF", 3); api.text(t.ruf.t, 660, 264, 19, api.INK, true); }
      if (now < t.t0) api.text("Achtung … los!", 400, 300, 30, "#FFF6E1", true);
    },
    auto: function (api) { var t = api.team; t.fertig = true; setTimeout(function () { api.fertig({ wackler: 1 }); }, 300); }
  };

  /* ---------- Teil 7 and 8: «Die Herzlaterne» – six windows in the right colours ---------- */
  var FARBEN = [["#E5483B", "Rot"], ["#F59AB5", "Rosa"], ["#F2B632", "Gelb"], ["#FFF6E1", "Weiss"]];
  var MUSTER = [0, 1, 0, 2, 3, 2];
  function fensterXY(i) { return [250 + (i % 3) * 100, 230 + Math.floor(i / 3) * 120]; }
  function machLaterne(zusammen) {
    var spiel = {
      pfeile: "alle",
      start: function (api) {
        var t = api.team;
        t.f = zusammen ? [0, -1, -1, 2, -1, 2] : [-1, -1, -1, -1, -1, -1];
        t.sel = zusammen ? 1 : 0; t.fertig = false; t.zuege = 0;
        api.hinweis(zusammen ? "Die anderen helfen schon mit! ← → ↑ ↓ ein Fenster, Leertaste: Farbe wechseln." : "← → ↑ ↓ ein Fenster wählen, Leertaste: Papierfarbe wechseln. Wie auf der Skizze!");
      },
      taste: function (api, k) {
        var t = api.team;
        if (t.fertig) return;
        if (k === "left") t.sel = Math.max(0, t.sel - 1);
        if (k === "right") t.sel = Math.min(5, t.sel + 1);
        if (k === "up" && t.sel > 2) t.sel -= 3;
        if (k === "down" && t.sel < 3) t.sel += 3;
        if (k === "space") {
          t.f[t.sel] = (t.f[t.sel] + 1) % 4; t.zuege++;
          if (t.f.every(function (v, i) { return v === MUSTER[i]; })) { t.fertig = performance.now(); setTimeout(function () { api.fertig({ zuege: t.zuege }); }, 2200); }
        }
      },
      tippen: function (api, x, y) {
        var t = api.team;
        for (var i = 0; i < 6; i++) { var p = fensterXY(i); if (Math.abs(x - p[0]) < 46 && Math.abs(y - p[1]) < 52) { t.sel = i; spiel.taste(api, "space"); } }
      },
      zeichne: function (api, now) {
        var c = api.ctx, t = api.team, licht = !!t.fertig;
        api.raum(zusammen ? STEG : ZIMMER, zusammen ? "nacht" : "abend");
        c.fillStyle = "rgba(30,15,25," + (licht ? 0.35 : 0.5) + ")"; c.fillRect(0, 0, api.W, api.H);
        api.box(130, 14, 540, 70, 16, "#FFF6E1", 4);
        api.text(zusammen ? "Eine Laterne, gebaut von allen" : "Die Herzlaterne", 400, 38, 22, api.INK, true);
        api.text(licht ? "Sie leuchtet!" : "Kleb das Papier so ein wie auf der Skizze.", 400, 68, 15, api.INK);
        /* the lantern body: a big heart with six windows */
        if (licht) { var g = c.createRadialGradient(350, 300, 20, 350, 300, 260); g.addColorStop(0, "rgba(255,210,120,0.55)"); g.addColorStop(1, "rgba(255,210,120,0)"); c.fillStyle = g; c.fillRect(80, 60, 540, 520); }
        c.fillStyle = "#7A3B2A"; herz(c, 350, 330, 190); c.fill(); c.strokeStyle = api.INK; c.lineWidth = 5; c.stroke();
        for (var i = 0; i < 6; i++) {
          var p = fensterXY(i), v = t.f[i];
          c.fillStyle = v < 0 ? "#3A2A30" : FARBEN[v][0];
          if (licht && v >= 0) { c.globalAlpha = 0.85 + Math.sin(now / 300 + i) * 0.15; }
          api.rr(c, p[0] - 40, p[1] - 46, 80, 92, 12); c.fill(); c.globalAlpha = 1;
          c.strokeStyle = api.INK; c.lineWidth = 3; c.stroke();
          if (t.sel === i && !licht) { c.strokeStyle = "#F2B632"; c.lineWidth = 5; api.rr(c, p[0] - 46, p[1] - 52, 92, 104, 14); c.stroke(); }
        }
        c.strokeStyle = "#5E3A22"; c.lineWidth = 4; c.beginPath(); c.moveTo(350, 168); c.lineTo(350, 120); c.stroke();
        /* the sketch */
        api.box(610, 110, 170, 210, 14, "#FFFDF4", 3);
        api.text("Skizze", 695, 130, 15, api.INK);
        MUSTER.forEach(function (v, j) { c.fillStyle = FARBEN[v][0]; api.rr(c, 636 + (j % 3) * 42, 152 + Math.floor(j / 3) * 70, 34, 58, 6); c.fill(); c.strokeStyle = api.INK; c.lineWidth = 2; c.stroke(); });
        if (zusammen) { ["gs", "bb", "cc", "cn"].forEach(function (w, n) { api.kopf(w, licht ? 1 : 0, 640 + (n % 2) * 90, 450 + Math.floor(n / 2) * 96, 80); }); }
        else api.sh(licht ? "herz" : "denkt", 690, 560, 150);
      },
      auto: function (api) { var t = api.team; t.f = MUSTER.slice(); t.fertig = performance.now(); setTimeout(function () { api.fertig({ zuege: 0 }); }, 300); }
    };
    return spiel;
  }

  /* =====================================================================
     Helpers for the story
     ===================================================================== */
  function plan(m) { return m.spiel_planer || { laterne: true, ja: ["cc"], nein: ["dv", "bb", "cn"], teil: ["gs"] }; }
  function abgesagt(m, id) { var p = plan(m); return p.nein.indexOf(id) >= 0; }
  function teil(m, id) { return plan(m).teil.indexOf(id) >= 0; }
  function ja(m, id) { return plan(m).ja.indexOf(id) >= 0; }
  function laterne(m) { return plan(m).laterne; }
  function irgendNein(m) { var p = plan(m); return p.nein.length + p.teil.length > 0; }
  function art(m) { return m.art || "klar"; }
  function erSie(id) { return id === "cc" ? "sie" : "er"; }

  /* the answer each friend gets, depending on how Sweetheart says no */
  function reaktion(id) {
    var r = {
      gs: { klar: "Oh. Ja, klar. Ich frage einfach immer zuerst dich, weil du immer Ja sagst. Ich frage mal Biscoff.", angebot: "Morgen? Morgen backe ich Zimtschnecken. Abgemacht! Heute frage ich Biscoff.", vage: "Vielleicht? Gut, dann rechne ich mit dir. Ich warte im Café!", ausrede: "Krank? Oh nein! Ich bringe dir nachher eine Suppe vorbei.", teil: "Eine Stunde ist super! Eine Stunde mit dir ist wie zwei mit jemand anderem." },
      dv: { klar: "Kein Modell? Dann male ich … mich selbst. Im Spiegel. Das wollte ich sowieso schon lange.", angebot: "Morgen? Morgen ist das Licht anders. Aber gut. Morgen.", vage: "Vielleicht? Dann stelle ich die Staffelei schon mal auf. Ich warte auf dich!", ausrede: "Krank? Du Armer. Ich male dich dann eben gesund. Aus dem Gedächtnis.", teil: "Eine Stunde? Dann male ich nur dein Gesicht. Und den Rest erfinde ich." },
      cc: { klar: "Oh. Schade, Darling. Ich hätte dich so gern dabei gehabt.", angebot: "Morgen tanze ich es dir vor? Okay. Ich bin ein bisschen traurig. Aber nur ein bisschen.", vage: "Vielleicht? Dann warte ich mit dem Anfang, bis du da bist!", ausrede: "Krank? Oh nein! Dann tanze ich dir einen Gute-Besserungs-Tanz. Später." },
      bb: { klar: "Kein Problem! Dann binde ich die Leiter einfach am Laternenpfahl fest. Was kann schon schiefgehen?", angebot: "Morgen? Gut, dann baue ich heute nur den Teil, der nicht so hoch ist.", vage: "Vielleicht? Super, ich warte unten an der Leiter!", ausrede: "Krank? Oh. Dann halte ich die Leiter eben mit dem Fuss." },
      cn: { klar: "Verstanden. Ich suche allein. Ein Detektiv findet sein eigenes Notizbuch. Hoffentlich.", angebot: "Morgen ist es vielleicht schon zu spät. Aber ich verstehe. Ich suche allein.", vage: "Vielleicht. Das ist kein Ja und kein Nein. Verdächtig. Ich warte.", ausrede: "Krank. Interessant. Ich notiere es." }
    };
    return r[id];
  }
  function neinZeilen(id) {
    return [
      { w: "sh", p: "spricht", t: function (m) {
        if (teil(m, id)) return NAME[id] + ", ich kann heute nur eine Stunde. Dann muss ich los.";
        return { klar: NAME[id] + ", heute nicht. Ich habe etwas vor, das mir wichtig ist.", angebot: NAME[id] + ", heute kann ich nicht. Aber morgen helfe ich dir gern.", vage: "Ähm, " + NAME[id] + " … vielleicht … mal schauen …", ausrede: NAME[id] + ", ich … bin leider ein bisschen krank." }[art(m)];
      } },
      { w: id, m: id === "cc" ? 0 : 1, t: function (m) { var r = reaktion(id); return teil(m, id) ? r.teil : r[art(m)]; } }
    ];
  }
  /* the first friend who got a full «no»: he or she comes by in the evening */
  var REIHE = ["dv", "gs", "bb", "cn", "cc"];
  function erster(m) { return REIHE.filter(function (id) { return abgesagt(m, id); })[0] || "dv"; }
  function proFreund(texte, face) {
    return REIHE.map(function (id) {
      return { wenn: function (m) { return erster(m) === id; }, dann: [{ w: id, m: face, t: function (m) { return typeof texte === "function" ? texte(m, id) : texte[id]; } }] };
    });
  }
  var VAGE = {
    dv: "Ich habe zwei Stunden mit der Staffelei auf dich gewartet. Ein Nein wäre mir lieber gewesen als ein Vielleicht. Mit einem Nein hätte ich mich selbst gemalt.",
    gs: "Ich habe mit zweihundert Herzklopfern auf dich gewartet. Am Ende habe ich alles allein gemacht. Ein Nein wäre mir lieber gewesen als ein Vielleicht.",
    bb: "Ich habe eine Stunde unten an der Leiter gewartet. Dann ist die Erfindung von allein heruntergekommen. Mit Knall. Ein Nein wäre mir lieber gewesen.",
    cn: "Dein Vielleicht stand den ganzen Tag in meinem Notizbuch. Mit drei Fragezeichen. Ein Nein wäre mir lieber gewesen.",
    cc: "Ich habe mit dem Anfang gewartet, bis du kommst. Sehr, sehr lange. Ein Nein wäre mir lieber gewesen."
  };
  var AUSREDE = {
    dv: "Krank? Du siehst sehr gesund aus. Und du hast eine Laterne gebastelt. Kranke basteln keine Laternen.",
    gs: "Krank? Ich habe dir eine Suppe gekocht. Sie steht vor deiner Tür. Kalt. Und du bist hier, mit einer Laterne.",
    bb: "Krank? Du siehst aber gar nicht krank aus. Ich habe mir den ganzen Tag Sorgen gemacht.",
    cn: "Krank. Ich habe es notiert. Und jetzt notiere ich: Laterne, gesund, fröhlich. Das passt nicht zusammen.",
    cc: "Krank? Ich habe dir einen Gute-Besserungs-Tanz geübt. Den ganzen Nachmittag."
  };
  /* how each friend's day went without Sweetheart (Teil 9) */
  var OHNE = {
    gs: "Biscoff hat mir im Café geholfen. Zwei Teller sind kaputt. Aber wir haben so gelacht, dass ich die Teller gar nicht vermisse.",
    dv: "Ich habe mich selbst gemalt. Im Spiegel. Ich bin sehr gut getroffen. Vor allem die Mütze.",
    cc: "Ich habe allein geprobt. Am Anfang war es komisch ohne Zuschauer. Dann habe ich für die Tauben getanzt. Sie waren begeistert. Glaube ich.",
    bb: "Ich habe die Leiter am Laternenpfahl festgebunden. Sie hat gehalten! Der Laternenpfahl ist jetzt ein bisschen schief.",
    cn: "Ich habe mein Notizbuch gefunden. Allein. Es war in meiner Manteltasche. Das kommt nicht ins Notizbuch."
  };
  /* a framed picture in the scene (for the illustrations with their own background) */
  function bildRahmen(src, x, y, h, aus) {             // aus: the part of the picture to show, as fractions [x, y, w, h]
    aus = aus || [0, 0, 1, 1];
    return { id: "rahmen", x: x, male: function (api) {
      var img = api.bild(src); if (!api.ready(img)) return;
      var sw = img.naturalWidth * aus[2], sh = img.naturalHeight * aus[3], w = h * sw / sh;
      api.box(x - w / 2 - 10, y - 10, w + 20, h + 20, 14, "#FFF6E1", 4);
      api.ctx.drawImage(img, img.naturalWidth * aus[0], img.naturalHeight * aus[1], sw, sh, x - w / 2, y, w, h);
    } };
  }
  var LEUTE_TUER = [{ wer: "gs", x: 300, b: 1, flip: true }, { wer: "dv", x: 420, b: 1, flip: true }, { wer: "cc", x: 530, b: 1, flip: true }, { wer: "bb", x: 640, b: 3 }, { wer: "cn", x: 740, b: 3, flip: true }];

  /* =====================================================================
     The story in ten parts
     ===================================================================== */
  AB.add({
    id: "nein", nr: 12, titel: "Darf ich Nein sagen?",
    thema: "Grenzen · Ehrlichkeit · Selbstachtung",
    frage: "Ist Nein sagen egoistisch?",
    bild: STEG, dauer: "etwa 45 Minuten · 10 Teile",
    text: "Heute will Sweetheart seine Herzlaterne für den Laternenabend am Fluss fertig basteln. Dann brauchen ihn plötzlich alle seine Freunde. Gleichzeitig.",
    start: "t1",
    teile: [
      { titel: "Eine halbe Laterne", zeit: "Morgen", szene: "t1", text: "Samstagmorgen. Heute Abend ist Laternenabend am Fluss." },
      { titel: "Fünf vor der Tür", zeit: "Morgen", szene: "t2", text: "Es klopft. Und klopft. Und klopft." },
      { titel: "Was brauchen sie wirklich?", zeit: "Vormittag", szene: "t3", text: "Sweetheart besucht seine Freunde, bevor er sich entscheidet." },
      { titel: "Mein Tag", zeit: "Vormittag", szene: "t4", text: "Sechs Stunden. Sieben Stunden Wünsche. Und eine halbe Laterne." },
      { titel: "Vor dem Spiegel", zeit: "Mittag", szene: "t5", text: "Wie sagt man Nein, ohne jemanden zu verletzen?" },
      { titel: "Antworten durch die Stadt", zeit: "Mittag", szene: "t6", text: "Jetzt muss Sweetheart es den anderen auch sagen. Allen." },
      { titel: "Die Herzlaterne", zeit: "Nachmittag", szene: "t7", text: "Am Nachmittag zeigt sich, wofür Zeit geblieben ist." },
      { titel: "Laternenabend", zeit: "Abend", szene: "t8", text: "Am Fluss leuchten die Laternen." },
      { titel: "Wie war dein Tag?", zeit: "Nacht", szene: "t9", text: "Ein Spaziergang durch die Stadt bei Nacht. Und ein paar ehrliche Worte." },
      { titel: "Die Laternen schwimmen", zeit: "Nacht", szene: "t10", text: "Der Tag mit anderen Augen. Und ein Eintrag ins Tagebuch." }
    ],
    /* test paths: Teil 2 (wait / yes yes), Teil 5 (how to say no), Teil 8 (no lantern: what he says), Teil 9 (clearing up) */
    auto: { "0": [0, 0], "1": [1, 1], "2": [0, 2, 0], "3": [0, 0, 1], "4": [0, 3, 1] },
    spiele: { planer: planer, baukasten: baukasten, leiter: leiter, laterne: machLaterne(false), laterne2: machLaterne(true) },
    szenen: {

      /* ---------- Teil 1: Eine halbe Laterne ---------- */
      t1: [
        { musik: "froh" },
        { ort: ZIMMER, licht: "tag" }, { leute: [] }, { sx: 400 },
        { w: "*", t: "Samstagmorgen in Sweethearts Zimmer. Die Sonne kitzelt ihn wach." },
        { erkunden: {
          ziel: "Schau dich in deinem Zimmer um.",
          punkte: [
            { id: "laterne", x: 470, name: "die halbe Laterne ansehen", t: [
              { pose: "denkt" },
              { w: "*", t: "Auf dem Tisch liegt eine halbe Laterne aus rotem Papier. In Herzform. Drei Fenster fehlen noch. Und der Glitzer. Vor allem der Glitzer." },
              { w: "sh", p: "herz", t: "Drei Stunden noch, dann ist sie fertig. Ich freue mich schon seit Tagen darauf." },
              { pose: null }
            ] },
            { id: "kalender", x: 640, name: "auf den Kalender schauen", t: [
              { w: "*", t: "Auf dem Kalender steht in dicker roter Schrift: «LATERNENABEND AM FLUSS! 19 Uhr! Laterne fertig machen!!!»" },
              { w: "sh", p: "denkt", t: "Drei Ausrufezeichen. Ich habe mir das wohl sehr wichtig aufgeschrieben." }
            ] },
            { id: "fenster", x: 220, name: "aus dem Fenster schauen", t: [
              { w: "*", t: "Draussen rennt Gold Standard mit einem Stapel Kuchenblechen vorbei. Dann Dough Vinci mit einer Staffelei. Dann Biscoff mit einer Leiter." },
              { w: "sh", p: "verwirrt", t: "Heute haben es aber alle eilig." }
            ] }
          ],
          fertig: function (m) { return m._v_laterne && m._v_kalender ? [
            { w: "*", t: "Da klopft es an der Tür. Und klopft. Und klopft. Und klopft. Und klopft." },
            { w: "sh", p: "ab/sh-erschrocken", t: "Fünfmal? Wer klopft denn fünfmal?" },
            { szene: "t2" }
          ] : null; }
        } }
      ],

      /* ---------- Teil 2: Fünf vor der Tür ---------- */
      t2: [
        { musik: "spannend" },
        { ort: FLUSS, licht: "tag" }, { leute: LEUTE_TUER }, { sx: 140 },
        { w: "*", t: "Vor der Tür stehen alle fünf. Wie eine Schlange vor einem sehr beliebten Café." },
        { w: "gs", m: 1, t: "Sweetheart! Riesige Bestellung im Café: zweihundert Herzklopfer für heute Abend. Du hilfst doch, oder? Zwei Stunden. Höchstens." },
        { wenn: function (m, g) { return !!g.idee; }, dann: [{ w: "gs", m: 0, t: "Du weisst ja, wie man sie macht. Es ist schliesslich auch dein Cookie." }] },
        { w: "dv", m: 1, t: "Sweetheart! Ich male heute mein Meisterwerk: «Herz im Morgenlicht». Du musst nur zwei Stunden still sitzen. Ganz still. Atmen ist erlaubt. Wenig." },
        { wenn: function (m, g) { return g.partei === "beide" || g.partei === "zuhoeren"; }, dann: [{ w: "dv", m: 0, t: "Und weil du an der Festwand so ehrlich warst, male ich dich mit extra viel Gold." }] },
        { w: "cc", m: 1, t: "Darling! Ich probe heute meinen neuen Tanz. Niemand schaut so schön zu wie du. Nur eine Stunde!" },
        { w: "bb", m: 1, t: "Sweetheart! Meine neue Erfindung muss aufs Dach. Hältst du die Leiter? Eine Stunde. Vielleicht explodiert nichts." },
        { wenn: function (m, g) { return !!g.leiter; }, dann: [{ w: "bb", m: 0, t: "Seit dem Laternenfest weiss ich: Eine Leiter allein ist nichts. Man braucht jemanden, der unten hält." }] },
        { w: "cn", m: 0, t: function (m, g) { return g.geruecht ? "Sweetheart. Mein Notizbuch ist weg. Das mit den Fragezeichen. Ohne Notizbuch bin ich nur ein Keks in Schwarz. Hilf mir suchen." : "Sweetheart. Mein Notizbuch ist weg. Ohne Notizbuch bin ich nur ein Keks in Schwarz. Hilf mir suchen. Eine Stunde."; } },
        { w: "*", t: "Alle schauen Sweetheart an. Fünf Paar Augen. Und auf seinem Tisch wartet eine halbe Laterne." },
        { frage: "Was sagt Sweetheart?", wahl: [
          { t: "«Ich muss kurz überlegen. Ich komme bei euch vorbei.»", tun: [
            { w: "gs", m: 1, t: "Natürlich! Ich bin im Café." },
            { w: "dv", m: 1, t: "Im Atelier. Bei der leeren Leinwand. Sie wartet auf dich." },
            { w: "cc", m: 1, t: "Im Theater, Darling!" },
            { w: "bb", m: 1, t: "In der Werkstatt. Neben der Leiter. Die Leiter wartet auch." },
            { w: "cn", m: 0, t: "Ich bin überall, wo mein Notizbuch nicht ist." }
          ] },
          { t: "«Ja! Ja, klar! Ich helfe allen!»", tun: [
            { setze: { schnell: true } },
            { w: "*", t: "Alle jubeln. Gold Standard umarmt ihn. Dough Vinci auch. Biscoff verschüttet vor Freude Kaffee." },
            { w: "sh", p: "ab/sh-lacht-verlegen", t: "(Moment. Zwei plus zwei plus eins plus eins plus eins … und meine Laterne?)" },
            { w: "sh", p: "ab/sh-erschrocken", t: "Äh … ich komme bei euch vorbei! Gleich! Bis gleich!" },
            { w: "gs", m: 1, t: "Ich bin im Café!" }, { w: "cc", m: 1, t: "Theater!" }, { w: "bb", m: 1, t: "Werkstatt!" }, { w: "dv", m: 1, t: "Atelier!" },
            { w: "cn", m: 0, t: "Ich bin irgendwo. Wie mein Notizbuch." }
          ] }
        ] },
        { weg: "gs" }, { weg: "dv" }, { weg: "cc" }, { weg: "bb" }, { weg: "cn" },
        { w: "sh", p: "denkt", t: "So. Bevor ich etwas verspreche, will ich wissen, was sie wirklich brauchen." },
        { szene: "t3" }
      ],

      /* ---------- Teil 3: Was brauchen sie wirklich? ---------- */
      t3: [
        { musik: "froh" }, { licht: "tag" },
        { stadt: {
          ziel: function (m) { var n = ["t3gs", "t3dv", "t3cc", "t3bb", "t3cn"].filter(function (k) { return m["_v_" + k]; }).length; return n >= 3 ? "Du weisst jetzt genug. Geh nach Hause und plane deinen Tag." : "Besuch deine Freunde und frag, was sie wirklich brauchen."; },
          start: [640, 1190],
          punkte: [
            { id: "t3gs", ort: "cafe", name: "ins Café gehen", t: [
              { ort: CAFE, licht: "tag" }, { leute: [{ wer: "gs", x: 520, b: 1, flip: true }] }, { sx: 260 },
              { w: "*", t: "Im Café stehen schon vierzig Bleche. Auf jedem liegen Herzklopfer, ordentlich in Reihen." },
              { w: "gs", m: 1, t: "Zweihundert Stück bis heute Abend! Ich habe einen Plan. Er ist farbig. Er hat Pfeile." },
              { w: "sh", p: "spricht", t: "Brauchst du wirklich mich? Oder einfach irgendjemanden?" },
              { w: "gs", m: 2, t: "Hm. Ehrlich? Biscoff könnte auch helfen. Aber du bist schneller. Und du zerbrichst keine Teller." },
              { setze: { info_gs: true } }
            ] },
            { id: "t3dv", ort: "atelier", name: "ins Atelier gehen", t: [
              { ort: ATELIER, licht: "tag" }, { leute: [{ id: "staffelei", bild: "spiel/sh/ab/staffelei-leer.webp", x: 560, h: 220 }, { wer: "dv", x: 420, b: 1 }] }, { sx: 220 },
              { w: "dv", m: 1, t: "Da ist sie: die leere Leinwand. Sie wartet auf dein Gesicht. Zwei Stunden. Vielleicht drei. Kunst kennt keine Uhr." },
              { w: "sh", p: "spricht", t: "Und wenn ich heute nicht kann?" },
              { w: "dv", m: 0, t: "Dann … hm. Dann wäre ich enttäuscht. Fünf Minuten lang. Dann würde ich etwas anderes malen. Ich male immer etwas." },
              { setze: { info_dv: true } }
            ] },
            { id: "t3cc", ort: "theater", name: "ins Theater gehen", t: [
              { ort: THEATER, licht: "tag" }, { leute: [{ wer: "cc", x: 480, b: 2, flip: true }] }, { sx: 240 },
              { w: "cc", m: 1, t: "Mein neuer Tanz! Er heisst «Die Laterne im Wind». Ich brauche nur jemanden, der zuschaut. Und am Schluss klatscht." },
              { w: "cc", m: 0, t: "Allein tanzen ist wie allein lachen. Es geht. Aber es ist komisch." },
              { setze: { info_cc: true } }
            ] },
            { id: "t3bb", ort: "werkstatt", name: "in die Werkstatt gehen", t: [
              { ort: WERKSTATT, licht: "tag" }, { leute: [{ id: "leiter", bild: "spiel/sh/ab/leiter-farbe.webp", x: 560, h: 230 }, { wer: "bb", x: 420, b: 1 }] }, { sx: 220 },
              { w: "bb", m: 1, t: "Meine Erfindung: ein Regenschirm, der Konfetti regnen lässt! Er muss aufs Dach. Warum? Weil er oben besser regnet." },
              { w: "sh", p: "denkt", t: "Und die Leiter?" },
              { w: "bb", m: 0, t: "Die wackelt. Ein bisschen. Darum braucht es jemanden unten. Oder einen sehr starken Laternenpfahl." },
              { setze: { info_bb: true } }
            ] },
            { id: "t3cn", wer: "cn", at: [560, 432], flip: true, name: "mit Choc Noir reden", t: [
              { w: "cn", m: 0, t: "Ich habe schon gesucht: unter dem Brunnen, im Museum, in meinem Hut." },
              { w: "cn", m: 0, t: "Ich habe keinen Hut. Das zeigt, wie verzweifelt ich bin." },
              { w: "sh", p: "hoert-zu", t: "Hast du schon in deinen Taschen geschaut?" },
              { w: "cn", m: 2, t: "Ein Detektiv schaut nicht in seine eigenen Taschen. Das wäre zu einfach." },
              { setze: { info_cn: true } }
            ] },
            { id: "t3heim", ort: "zimmer", name: "nach Hause gehen und planen", ziel: true, wenn: function (m) { return ["t3gs", "t3dv", "t3cc", "t3bb", "t3cn"].filter(function (k) { return m["_v_" + k]; }).length >= 3; }, t: [{ szene: "t4" }] }
          ],
          fertig: function () { return null; }
        } }
      ],

      /* ---------- Teil 4: Mein Tag ---------- */
      t4: [
        { musik: "ruhig" },
        { ort: ZIMMER, licht: "tag" }, { leute: [] }, { sx: 400 },
        { w: "*", t: "Zurück in seinem Zimmer. Sweetheart setzt sich vor die halbe Laterne." },
        { inneres: {
          frage: "Alle brauchen Sweetheart. Gleichzeitig.",
          gedanken: [
            { name: "Hilfsbereitschaft", farbe: "#86A47C", t: "Ich helfe gern. Wirklich. Es ist schön, wenn man gebraucht wird." },
            { name: "Angst", farbe: "#749CBE", t: "Wenn ich Nein sage, mögen sie mich vielleicht nicht mehr so sehr." },
            { name: "Eigener Wunsch", farbe: "#F59AB5", t: "Ich freue mich seit Tagen auf meine Laterne. Das ist mir auch wichtig." },
            { name: "Schuldgefühl", farbe: "#8C6BB1", t: "Nein sagen fühlt sich egoistisch an. Ist es das?" },
            { name: "Müdigkeit", farbe: "#A68A64", t: function (m) { return m.schnell ? "Ich habe vorhin allen Ja gerufen, ohne nachzudenken. Jetzt bin ich schon müde, bevor es angefangen hat." : "Und ehrlich gesagt bin ich auch ein bisschen müde."; } }
          ],
          schluss: "Jemandem helfen wollen und selbst etwas wollen: Beides ist in Ordnung. Ein Tag hat trotzdem nur sechs Stunden."
        } },
        { w: "sh", p: "denkt", t: function (m) { return m.info_gs || m.info_dv ? "Ich schaue mir meinen Tag einmal genau an. Und was die anderen gesagt haben." : "Ich schaue mir meinen Tag einmal genau an."; } },
        { spiel: "planer" },
        { w: "sh", p: "denkt", t: function (m) { var n = plan(m).nein.length + plan(m).teil.length; return n === 1 ? "So. Einem Freund muss ich absagen. Oh je." : n + " Freunden muss ich ganz oder halb absagen. Oh je."; } },
        { szene: "t5" }
      ],

      /* ---------- Teil 5: Vor dem Spiegel ---------- */
      t5: [
        { musik: "spannend" },
        { ort: ZIMMER, licht: "tag" }, { leute: [] }, { sx: 400 },
        { w: "sh", p: "spricht", t: "Wie sagt man eigentlich Nein? Ich übe zuerst. Vor dem Spiegel. Der Spiegel ist nie beleidigt." },
        { spiel: "baukasten" },
        { w: "sh", p: "denkt", t: function (m) { var v = (m.spiel_baukasten && m.spiel_baukasten.versuche) || 1; return v > 1 ? "Nach " + v + " Versuchen hat es geklappt. Üben ist leichter als echt sagen. Aber es hilft." : "Beim ersten Versuch! Üben ist leichter als echt sagen. Aber es hilft."; } },
        { w: "*", t: "Dann steht er vor der Tür. Gleich muss er es den anderen wirklich sagen. Sein Herz klopft." },
        { frage: "Wie will Sweetheart Nein sagen?", wahl: [
          { t: "Ehrlich und klar: «Heute nicht. Ich habe etwas vor, das mir wichtig ist.»", tun: [{ setze: { art: "klar" } }, { merke: { nein: "klar" } }] },
          { t: "Ehrlich mit Angebot: «Heute nicht. Aber morgen helfe ich dir gern.»", tun: [{ setze: { art: "angebot" } }, { merke: { nein: "angebot" } }] },
          { t: "Irgendwie dazwischen: «Ähm … vielleicht … mal schauen …»", tun: [{ setze: { art: "vage" } }, { merke: { nein: "vage" } }] },
          { t: "Mit einer Ausrede: «Ich bin leider krank.»", tun: [{ setze: { art: "ausrede" } }, { merke: { nein: "ausrede" } }] }
        ] },
        { wenn: function (m) { return m.art === "klar" || m.art === "angebot"; }, dann: [
          { w: "sh", p: "mutig", t: "Gut. Ich sage es so, wie ich es geübt habe." }
        ], sonst: [
          { w: "sh", p: "erroetet", t: "So ist es einfacher. Glaube ich. Hoffe ich." }
        ] },
        { szene: "t6" }
      ],

      /* ---------- Teil 6: Antworten durch die Stadt ---------- */
      t6: [
        { musik: "froh" }, { licht: "tag" },
        { tun: function (m) { if (!m.art) m.art = "klar"; } },
        { stadt: {
          ziel: "Bring allen fünf deine Antwort. Dort, wo du Ja gesagt hast, hilfst du gleich mit.",
          start: [640, 1190],
          punkte: [
            { id: "t6gs", ort: "cafe", name: "ins Café gehen", t: [
              { ort: CAFE, licht: "tag" }, { leute: [{ wer: "gs", x: 520, b: 0, flip: true }] }, { sx: 260 },
              { wenn: function (m) { return ja(m, "gs"); }, dann: [
                { w: "sh", p: "jubelt", t: "Ich helfe dir! Zwei Stunden!" },
                { w: "*", t: "Zwei Stunden lang rollen sie Teig. Gold Standard zählt laut mit. Bei hundertdreiundachtzig verzählt er sich und fängt fröhlich neu an." },
                { w: "gs", m: 1, t: "Mit dir ist sogar Zählen lustig." }
              ], sonst: neinZeilen("gs").concat([
                { wenn: function (m) { return teil(m, "gs"); }, dann: [{ w: "*", t: "Eine Stunde lang rollen sie Teig. Dann zeigt Gold Standard auf die Tür. «Los, deine Laterne wartet!»" }] }
              ]) }
            ] },
            { id: "t6dv", ort: "atelier", name: "ins Atelier gehen", t: [
              { ort: ATELIER, licht: "tag" }, { leute: [{ id: "staffelei", bild: "spiel/sh/ab/staffelei-leer.webp", x: 560, h: 220 }, { wer: "dv", x: 420, b: 0 }] }, { sx: 220 },
              { wenn: function (m) { return ja(m, "dv"); }, dann: [
                { w: "sh", p: "steht", t: "Ich sitze Modell. Zwei Stunden. Ganz still." },
                { w: "*", t: "Nach zehn Minuten juckt Sweethearts Nase. Nach zwanzig Minuten auch sein Ohr. Dough Vinci malt und summt." },
                { w: "dv", m: 1, t: "Fertig! «Herz im Morgenlicht». Du siehst darauf sehr geduldig aus. Fast heilig." }
              ], sonst: neinZeilen("dv") }
            ] },
            { id: "t6cc", ort: "theater", name: "ins Theater gehen", t: [
              { ort: THEATER, licht: "tag" }, { leute: [{ wer: "cc", x: 480, b: 0, flip: true }] }, { sx: 240 },
              { wenn: function (m) { return ja(m, "cc"); }, dann: [
                { w: "*", t: "Charming Churro tanzt «Die Laterne im Wind». Sie wirbelt, sie flackert, sie geht fast aus und leuchtet wieder." },
                { w: "sh", p: "ab/sh-klatscht", t: "Bravo! Bravo, Churro!" },
                { w: "cc", m: 1, t: "Siehst du? Mit Publikum ist alles doppelt so schön." }
              ], sonst: neinZeilen("cc") }
            ] },
            { id: "t6bb", ort: "werkstatt", name: "in die Werkstatt gehen", t: [
              { ort: WERKSTATT, licht: "tag" }, { leute: [{ id: "leiter", bild: "spiel/sh/ab/leiter-farbe.webp", x: 560, h: 230 }, { wer: "bb", x: 420, b: 0 }] }, { sx: 220 },
              { wenn: function (m) { return ja(m, "bb"); }, dann: [
                { w: "bb", m: 1, t: "Du bist da! Ich steige rauf. Du hältst. Wenn es wackelt: dagegenhalten!" },
                { spiel: "leiter" },
                { w: "bb", m: 1, t: function (m) { var w = (m.spiel_leiter && m.spiel_leiter.wackler) || 0; return w === 0 ? "Kein einziger Wackler! Du bist die beste Leiter-Halte-Person der Stadt." : "Nur " + w + " Mal gewackelt! Und ich bin nicht runtergefallen. Das ist ein Rekord."; } },
                { w: "*", t: "Oben auf dem Dach öffnet sich der Schirm. Es regnet Konfetti. Auf Sweetheart. Nur auf Sweetheart." }
              ], sonst: neinZeilen("bb") }
            ] },
            { id: "t6cn", wer: "cn", at: [560, 432], flip: true, name: "mit Choc Noir reden", t: [
              { wenn: function (m) { return ja(m, "cn"); }, dann: [
                { w: "sh", p: "spricht", t: "Ich helfe dir suchen! Eine Stunde." },
                { w: "*", t: "Sie suchen im Museum, unter jeder Bank und hinter jedem Busch. Dann greift Sweetheart in Choc Noirs Manteltasche." },
                { w: "sh", p: "jubelt", t: "Gefunden!" },
                { w: "cn", m: 2, t: "… Das bleibt unter uns. Ein Detektiv, der in seiner eigenen Tasche … Unter uns." }
              ], sonst: neinZeilen("cn") }
            ] }
          ],
          fertig: function (m) {
            var alle = ["t6gs", "t6dv", "t6cc", "t6bb", "t6cn"].every(function (k) { return m["_v_" + k]; });
            return alle ? [
              { w: "sh", p: "denkt", t: function (m2) { return art(m2) === "klar" || art(m2) === "angebot" ? "Alle wissen Bescheid. Mein Herz klopft immer noch. Aber es ist gesagt." : "Alle wissen … irgendwie Bescheid. Warum fühlt es sich nicht leichter an?"; } },
              { szene: "t7" }
            ] : null;
          }
        } }
      ],

      /* ---------- Teil 7: Die Herzlaterne ---------- */
      t7: [
        { musik: "ruhig" },
        { ort: ZIMMER, licht: "abend" }, { leute: [] }, { sx: 400 },
        { tun: function (m, g) { g.nein_laterne = laterne(m); } },
        { wenn: function (m) { return laterne(m); }, dann: [
          { w: "*", t: "Am Nachmittag hat Sweetheart endlich Zeit für seine Laterne. Papier, Leim, ein bisschen Glitzer. Und ganz viel Geduld." },
          { spiel: "laterne" },
          { w: "sh", p: "herz", t: "Fertig! Sie ist genau so geworden, wie ich sie mir vorgestellt habe." },
          { w: "*", t: "Draussen vor dem Fenster wird es dunkel. Bald geht es los." },
          { szene: "t8" }
        ], sonst: [
          { w: "*", t: "Sweetheart rennt den ganzen Tag. Café, Atelier, Bühne, Leiter, Notizbuch. Alle sagen Danke." },
          { w: "*", t: "Um halb sieben kommt er nach Hause." },
          { erkunden: {
            ziel: "Schau dich um. Was ist aus deinem Tag geworden?",
            punkte: [
              { id: "t7laterne", x: 470, name: "die Laterne ansehen", t: [
                { w: "*", t: "Die halbe Laterne liegt noch genau so da wie am Morgen. Drei Fenster fehlen. Kein Glitzer." },
                { w: "sh", p: "ab/sh-traurig-herz", t: "Für meine Laterne war heute kein Platz." }
              ] },
              { id: "t7uhr", x: 640, name: "auf die Uhr schauen", t: [
                { w: "*", t: "Die Uhr zeigt zwanzig vor sieben. In zwanzig Minuten beginnt der Laternenabend." },
                { w: "sh", p: "besorgt", t: "Das reicht nie. Nicht für drei Fenster und Glitzer." }
              ] }
            ],
            fertig: function (m) { return m._v_t7laterne && m._v_t7uhr ? [
              { w: "sh", p: "denkt", t: "Ich gehe trotzdem hin. Ohne Laterne." },
              { szene: "t8" }
            ] : null; }
          } }
        ] }
      ],

      /* ---------- Teil 8: Laternenabend ---------- */
      t8: [
        { musik: "nacht" },
        { ort: STEG, licht: "nacht" },
        { leute: [{ wer: "gs", x: 330, b: 1 }, { wer: "cc", x: 450, b: 2, flip: true }, { wer: "bb", x: 570, b: 2 }, { wer: "cn", x: 680, b: 0, flip: true }] }, { sx: 180 },
        { w: "*", t: "Am Abend am Fluss. Überall leuchten Laternen. Sie spiegeln sich im Wasser." },
        { wenn: function (m) { return laterne(m); }, dann: [
          { w: "*", t: "Sweetheart trägt seine rote Herzlaterne. Sie leuchtet warm." },
          { w: "cc", m: 1, t: "Oh, Darling! Die ist ja wunderschön. Hast du die heute gemacht?" },
          { w: "sh", p: "herz", t: "Ja. Dafür habe ich mir heute Zeit genommen." },
          { wenn: function (m) { return abgesagt(m, "cc"); }, dann: [
            { w: "cc", m: 0, t: "Ich war heute Mittag ein bisschen traurig, dass du nicht da warst. Das darf ich doch sagen, oder?" },
            { w: "sh", p: "hoert-zu", t: "Klar darfst du das. Es tut mir leid, dass ich nicht konnte." },
            { w: "cc", m: 1, t: "Morgen tanze ich es dir vor. Nur dir. Abgemacht?" }
          ] }
        ], sonst: [
          { w: "*", t: "Sweetheart steht ohne Laterne da. Er versteckt die Hände hinter dem Rücken." },
          { w: "gs", m: 1, t: "Danke nochmal für heute! Ohne dich hätte ich das nie geschafft. Wo ist eigentlich deine Laterne?" },
          { frage: "Was sagt Sweetheart?", wahl: [
            { t: "«Ach, egal. Mir geht's gut.»", tun: [
              { w: "sh", p: "erroetet", t: "Ach … die ist nicht so wichtig. Mir geht's gut." },
              { w: "cc", m: 3, t: "Darling. Du lächelst. Aber nur mit dem Mund. Was ist los?" },
              { w: "sh", p: "ab/sh-traurig-herz", t: "… Ich hatte heute keine Zeit für meine Laterne. Ich habe mich so darauf gefreut." }
            ] },
            { t: "«Ehrlich gesagt bin ich traurig. Ich hatte heute keine Zeit für meine Laterne.»", tun: [
              { w: "sh", p: "ab/sh-traurig-herz", t: "Ehrlich gesagt bin ich ein bisschen traurig. Ich habe den ganzen Tag geholfen. Für meine Laterne war kein Platz mehr." }
            ] }
          ] },
          { w: "gs", m: 3, t: "Warum hast du nichts gesagt? Ich hätte doch jemand anderen gefragt!" },
          { w: "bb", m: 1, t: "Dann bauen wir sie jetzt zusammen! Ich habe Leim. Ich habe IMMER Leim." },
          { spiel: "laterne2" },
          { w: "*", t: "Gold Standard schneidet, Biscoff klebt, Charming Churro summt dazu, Choc Noir leuchtet mit seiner Lampe. Eine rote Herzlaterne. Ein bisschen schief. Wunderschön." },
          { w: "sh", p: "ab/sh-geruehrt", t: "Danke. Ich wusste gar nicht, dass ich auch fragen darf." },
          { setze: { hilfe: true } }
        ] },
        { szene: "t9" }
      ],

      /* ---------- Teil 9: Wie war dein Tag? ---------- */
      t9: [
        { musik: "nacht" },
        { wenn: function (m) { return (art(m) === "vage" || art(m) === "ausrede") && REIHE.some(function (id) { return abgesagt(m, id); }); }, dann: [{ szene: "t9klaeren" }] },
        { licht: "nacht" },
        { folgen: ["cc"] },
        { stadt: {
          ziel: "Ein Spaziergang durch die Stadt bei Nacht. Frag die anderen, wie ihr Tag war. Dann zurück an den Fluss.",
          start: [628, 1000],
          punkte: [
            { id: "t9gs", wer: "gs", at: [690, 1010], name: "Gold Standard fragen, wie sein Tag war", t: [
              { w: "gs", m: 1, t: function (m) { return abgesagt(m, "gs") || teil(m, "gs") ? OHNE.gs : "Zweihundert Herzklopfer! Mit dir. Und kein einziger Teller kaputt."; } },
              { wenn: function (m) { return abgesagt(m, "gs"); }, dann: [{ w: "gs", m: 0, t: "Weisst du was? Ich glaube, ich frage zu oft dich. Weil du immer Ja sagst. Das ist nicht fair dir gegenüber." }] }
            ] },
            { id: "t9dv", wer: "dv", at: [300, 728], name: "Dough Vinci fragen, wie sein Tag war", t: [
              { w: "dv", m: 1, t: function (m) { return abgesagt(m, "dv") ? OHNE.dv : "Ich habe dich gemalt! Das Bild hängt schon. Du siehst darauf sehr geduldig aus."; } }
            ] },
            { id: "t9bb", wer: "bb", at: [522, 958], name: "Biscoff fragen, wie sein Tag war", t: [
              { w: "bb", m: 1, t: function (m) { return abgesagt(m, "bb") ? OHNE.bb : "Der Konfetti-Schirm ist auf dem Dach! Und du hast immer noch Konfetti im Ohr. Ich sehe es von hier."; } }
            ] },
            { id: "t9cn", wer: "cn", at: [868, 748], flip: true, name: "Choc Noir fragen, wie sein Tag war", t: [
              { w: "cn", m: 1, t: function (m) { return abgesagt(m, "cn") ? OHNE.cn : "Das Notizbuch ist wieder da. Ich habe einen neuen Eintrag: «Sweetheart. Findet alles. Auch in fremden Taschen.»"; } }
            ] },
            { id: "t9fluss", platz: "bootshaus", name: "zurück an den Fluss gehen", ziel: true, t: [
              { w: "cc", m: 0, t: function (m) { return abgesagt(m, "cc") ? OHNE.cc : "Danke, dass du heute bei meiner Probe warst. Du klatschst am schönsten."; } },
              { w: "cc", m: 1, t: "Und weisst du was? Dein Nein hat mir gezeigt, dass ich dich auch einfach fragen kann, wie es dir geht." },
              { szene: "t10" }
            ] }
          ],
          fertig: function () { return null; }
        } }
      ],
      t9klaeren: [
        { musik: "ruhig" },
        { ort: STEG, licht: "nacht" }, { leute: [] }, { sx: 280 },
        { tun: function (m) { m.wer = erster(m); } }
      ].concat(REIHE.map(function (id) {
        return { wenn: function (m) { return m.wer === id; }, dann: [{ stelle: { id: "freund", wer: id, x: 520, b: 0, flip: id !== "bb" } }] };
      })).concat([
        { w: "*", t: function (m) { return NAME[m.wer] + " kommt den Fluss entlang. Und bleibt vor Sweetheart stehen."; } },
        { wenn: function (m) { return art(m) === "vage"; }, dann: proFreund(VAGE, 3), sonst: proFreund(AUSREDE, 2) },
        { frage: "Was sagt Sweetheart?", wahl: [
          { t: function (m) { return art(m) === "vage" ? "«Du hast recht. Ich hätte klar Nein sagen sollen. Ich hatte Angst, dass du traurig bist.»" : "«Ich war nicht krank. Ich wollte meine Laterne basteln und habe mich nicht getraut, das zu sagen.»"; }, tun: [
            { setze: { repariert: true } }, { merke: { nein_repariert: true } }
          ].concat(proFreund({
            dv: "Du hättest einfach Nein sagen dürfen. Ich hätte es verstanden. Wahrscheinlich. Nach einem kleinen Drama.",
            gs: "Du hättest einfach Nein sagen dürfen. Dann hätte ich jemand anderen gefragt. Ich frage ja sowieso zu oft dich.",
            bb: "Du hättest einfach Nein sagen dürfen. Ich hätte die Leiter festgebunden. Okay, das wäre auch schiefgegangen. Aber trotzdem.",
            cn: "Ein Nein ist ein klarer Hinweis. Ein Vielleicht ist ein Rätsel. Ich habe heute genug Rätsel gehabt.",
            cc: "Ein ehrliches Nein hätte mich kurz traurig gemacht. Aber dann hätte ich nicht gewartet. Danke, dass du es jetzt sagst."
          }, 0)).concat([
            { w: "sh", p: "entschuldigt", t: "Es tut mir leid. Nächstes Mal sage ich gleich, was los ist." },
            { w: "*", t: "Sie gehen zusammen zu den anderen. Sweetheart sagt es allen. Es ist leichter, als er dachte." }
          ]) },
          { t: "«Tut mir leid.» Und schnell das Thema wechseln.", tun: [
            { w: "*", t: function (m) { return NAME[m.wer] + " nickt nur. «Schöne Laterne.» Dann geht " + erSie(m.wer) + ". Die Laterne leuchtet. Aber nicht mehr ganz so hell wie vorhin."; } },
            { w: "sh", p: "besorgt", t: "Ich glaube, ich muss morgen nochmal mit allen reden. Ehrlich." }
          ] }
        ] },
        { szene: "t10" }
      ]),

      /* ---------- Teil 10: Die Laternen schwimmen ---------- */
      t10: [
        { musik: "nacht" },
        { ort: STEG, licht: "nacht" },
        { leute: [{ wer: "gs", x: 330, b: 1 }, { wer: "cc", x: 450, b: 1, flip: true }, { wer: "bb", x: 570, b: 1 }, { wer: "cn", x: 680, b: 0, flip: true }] }, { sx: 180 },
        { w: "*", t: "Um neun Uhr setzen alle ihre Laternen aufs Wasser. Sie schwimmen langsam die Limmat hinunter. Hunderte kleine Lichter." },
        { w: "*", t: function (m) { return m.hilfe ? "Die schiefe rote Herzlaterne schwimmt mitten unter ihnen. Sie gehört allen ein bisschen." : "Mittendrin schwimmt eine rote Herzlaterne. Sie leuchtet warm."; } },
        { leute: [bildRahmen("spiel/sh/ab/bild-laterne.webp", 520, 150, 300, [0, 0.05, 0.8, 0.8])] },
        { w: "sh", p: "herz", t: "Schön. Einfach schön." },
        { leute: [{ wer: "gs", x: 330, b: 1 }, { wer: "cc", x: 450, b: 1, flip: true }, { wer: "bb", x: 570, b: 1 }, { wer: "cn", x: 680, b: 0, flip: true }] },
        { augen: {
          titel: "Der gleiche Tag, mit anderen Augen.",
          seiten: [
            ["gs", 3, "Ich frage immer zuerst Sweetheart. Weil er immer Ja sagt. Ich habe nie gefragt, ob er eigentlich Zeit hat."],
            ["cc", 0, function (m) { return abgesagt(m, "cc") ? "Sein Nein hat mich kurz traurig gemacht. Aber jetzt weiss ich: Wenn er Ja sagt, meint er es auch." : "Ich habe gar nicht gemerkt, dass er heute etwas Eigenes vorhatte. Er hat so fröhlich zugeschaut."; }],
            ["bb", 0, "Ich dachte, Leiter halten ist doch nichts. Aber wenn alle «nur eine Stunde» wollen, ist der Tag weg."],
            ["sh", "denkt", function (m) { return laterne(m) ? "Ich hatte Angst, egoistisch zu sein. Aber meine Freunde haben es ohne mich geschafft. Und ich habe trotzdem geholfen, wo ich konnte." : "Ich wollte niemanden enttäuschen. Nur mich selbst habe ich vergessen."; }]
          ],
          schluss: "Nein sagen heisst nicht: «Du bist mir egal.» Es heisst: «Ich bin mir auch wichtig.» Ein ehrliches Nein ist manchmal freundlicher als ein halbes Ja."
        } },
        { wenn: function (m) { return laterne(m); }, dann: [
          { wert: "selbstachtung", warum: "Er hat sich Zeit für etwas genommen, das ihm wichtig ist. Obwohl alle ihn gebraucht haben." }
        ], sonst: [
          { wert: "selbstachtung", warum: "Er hat gemerkt, dass er sich selbst vergessen hatte. Und er hat seinen Freunden gesagt, wie es ihm geht." },
          { wert: "dankbarkeit", warum: "Als er endlich gesagt hat, was ihm fehlt, haben ihm alle geholfen. Er darf auch um Hilfe bitten." }
        ] },
        { wenn: function (m) { return art(m) === "klar" || art(m) === "angebot"; }, dann: [
          { wert: "ehrlichkeit", warum: "Er hat Nein gesagt, ohne Ausrede und ohne Vielleicht. Das war nicht leicht. Aber alle wussten, woran sie sind." }
        ] },
        { wenn: function (m) { return m.repariert; }, dann: [
          { wert: "verantwortung", warum: function (m) { return art(m) === "ausrede" ? "Er hat eine Ausrede benutzt. Dann hat er zugegeben, dass es eine war." : "Sein Vielleicht hat andere warten lassen. Er hat es klargestellt und sich entschuldigt."; } }
        ] },
        { wenn: function (m) { return plan(m).ja.length + plan(m).teil.length > 0 && laterne(m); }, dann: [
          { wert: "verlaesslichkeit", warum: "Wo er Ja gesagt hat, war er wirklich da. Ein Ja von ihm ist ein echtes Ja." }
        ] },
        { szene: "schluss" }
      ],
      schluss: [
        { musik: "froh" },
        { tagebuch: {
          text: function (m) {
            var a = "Heute wollten alle gleichzeitig meine Hilfe. Und ich wollte endlich meine Herzlaterne basteln. ";
            if (!laterne(m)) return a + "Ich habe fast allen Ja gesagt. Am Abend hatte ich keine Laterne. Als ich ehrlich gesagt habe, dass ich traurig bin, haben alle zusammen eine gebastelt. Sie ist schief. Sie ist die schönste.";
            if (art(m) === "klar" || art(m) === "angebot") return a + "Ich habe vor dem Spiegel geübt und dann ein paar Freunden Nein gesagt. Mein Herz hat geklopft. Aber niemand war lange böse. Und meine Laterne schwimmt jetzt auf der Limmat.";
            if (m.repariert) return a + (art(m) === "vage" ? "Ich habe «vielleicht» gesagt, weil ich mich nicht getraut habe. Dann haben alle gewartet. " : "Ich habe gesagt, ich sei krank. Das war gar nicht wahr. ") + "Am Abend habe ich es zugegeben. Ein ehrliches Nein wäre allen lieber gewesen.";
            return a + "Ich habe mich nicht getraut, richtig Nein zu sagen. Meine Laterne leuchtet. Aber morgen muss ich noch etwas klarstellen.";
          },
          auswahl: [
            "Nein sagen ist nicht egoistisch.",
            "Ein ehrliches Nein ist besser als ein halbes Ja.",
            "Auch meine Wünsche zählen.",
            "Man darf auch um Hilfe bitten.",
            "Freunde dürfen kurz traurig sein und trotzdem Freunde bleiben."
          ]
        } },
        { ende: 1 }
      ]
    }
  });
})();
