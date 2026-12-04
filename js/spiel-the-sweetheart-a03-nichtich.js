/* =====================================================================
   Sweethearts Abenteuer – Kapitel 3: «Das war ich nicht!»
   Honesty · guilt · responsibility. In ten parts over two days, all over
   the town. In Dough Vinci's atelier Sweetheart knocks over a paint pot
   onto an almost finished painting. Nobody sees it, and Biscoff's mug
   stands right next to it. The format of this file (teile, stadt …) is
   explained at the top of js/spiel-the-sweetheart-abenteuer.js.

   Remembered for other adventures (g = D.merk):
     g.nichtich = "sofort" | "rat" | "spaet" | "nie"
   Refers to: g.draussen, g.draussen_repariert (Kapitel 2) when Biscoff is blamed.

   Inside this adventure (m): weg = "sofort" | "putzen" | "rat" | "gehen" (Teil 3),
   gestanden (told the truth), spaet (only after Biscoff was blamed), mitCN, bbmit,
   brief, tag2 (the second day), bett (stayed in bed), nie (never told).
   ===================================================================== */
(function () {
  "use strict";
  var AB = window.SH_ABENTEUER;
  if (!AB) return;

  var ATELIER = "spiel/cn/ort-atelier.webp", RESTAURIERUNG = "spiel/dv/ort-restaurierung.webp", PROMENADE = "spiel/sh/ort-promenade.webp";
  var MUSEUM = "spiel/cn/ort-museum.webp", ZIMMER = "spiel/sh/ort-zimmer.webp", CAFE = "spiel/gs/ort-cafe.webp", WERKSTATT = "spiel/cn/ort-werkstatt.webp";
  var BILD = "spiel/sternennacht.webp", KISTE = "spiel/bb/biscoff-traurig-kiste.webp";
  var TOPF = { id: "topf", bild: "spiel/sh/ab/farbtopf-kippt.webp", x: 470, h: 110 };
  var DV_WUT = { id: "dvwut", bild: "spiel/sh/ab/dv-wuetend-bild.webp", x: 560, h: 270 };
  function bbFreund(g) { return g.draussen === "fragen" || g.draussen === "wechseln" || g.draussen === "neu" || g.draussen_repariert; }
  function zeilen(api, txt, x, y, breite, size, align, farbe) {
    var c = api.ctx, worte = String(txt).split(" "), line = "", yy = y;
    c.font = "700 " + size + "px Andika, Verdana, sans-serif";
    worte.forEach(function (w) {
      var test = line ? line + " " + w : w;
      if (c.measureText(test).width > breite && line) { api.text(line, x, yy, size, farbe || api.INK, false, align || "center"); line = w; yy += size + 6; }
      else line = test;
    });
    if (line) api.text(line, x, yy, size, farbe || api.INK, false, align || "center");
    return yy;
  }
  /* a painted picture in a frame, drawn into the scene (for the illustrations with their own background) */
  function rahmenBild(id, src, x, y, w) {
    return { id: id, x: x, male: function (api) {
      var img = api.bild(src); if (!api.ready(img)) return;
      var h = w * img.naturalHeight / img.naturalWidth;
      api.box(x - w / 2 - 10, y - 10, w + 20, h + 20, 8, "#D9A22B", 4);
      api.ctx.drawImage(img, x - w / 2, y, w, h);
    } };
  }
  /* the masterpiece on its easel, with or without the spilled paint (male) */
  function meisterwerk(x, y, w, fleck) {
    return { id: "werk", x: x, male: function (api) {
      var c = api.ctx, img = api.bild(BILD), h = w * 0.72;
      var st = api.bild("spiel/dv/staffelei.webp");
      if (api.ready(st)) { var sh = h * 2.1, sw = sh * st.naturalWidth / st.naturalHeight; c.drawImage(st, x - sw / 2, y - 30, sw, sh); }
      api.box(x - w / 2 - 8, y - 8, w + 16, h + 16, 4, "#B9824E", 4);
      if (api.ready(img)) c.drawImage(img, x - w / 2, y, w, h);
      if (fleck === "klein") {
        c.fillStyle = "rgba(47,160,216,0.9)"; c.beginPath(); c.ellipse(x + w * 0.36, y + h * 0.78, w * 0.06, h * 0.07, 0.4, 0, Math.PI * 2); c.fill();
        c.fillStyle = "rgba(63,184,107,0.9)"; c.beginPath(); c.ellipse(x + w * 0.4, y + h * 0.74, w * 0.035, h * 0.045, 0.4, 0, Math.PI * 2); c.fill();
      } else if (fleck) {
        c.fillStyle = "rgba(47,160,216,0.88)"; c.beginPath(); c.ellipse(x - w * 0.08, y + h * 0.45, w * 0.3, h * 0.24, 0.3, 0, Math.PI * 2); c.fill();
        c.fillStyle = "rgba(63,184,107,0.85)"; c.beginPath(); c.ellipse(x + w * 0.18, y + h * 0.6, w * 0.22, h * 0.18, -0.4, 0, Math.PI * 2); c.fill();
        if (fleck === "gruen") { c.fillStyle = "#58C06A"; c.beginPath(); c.arc(x + w * 0.3, y + h * 0.2, w * 0.07, 0, Math.PI * 2); c.fill(); }
      }
    } };
  }

  /* =====================================================================
     Small games
     ===================================================================== */

  /* ---------- Teil 2: Auf Zehenspitzen – reach the poster on the top shelf ---------- */
  var zehen = {
    pfeile: "alle",
    start: function (api) {
      var t = api.team;
      t.hoch = 0; t.wackel = 0; t.v = 0.08; t.fertig = false; t.hoppla = 0; t.ruf = null;
      api.hinweis("Leertaste: strecken. ← → das Gleichgewicht halten. Nicht zu wild!");
    },
    taste: function (api, k) {
      var t = api.team;
      if (t.fertig) return;
      if (k === "left") t.v -= 0.5;
      if (k === "right") t.v += 0.5;
      if (k === "space" || k === "up") {
        t.hoch = Math.min(1, t.hoch + 0.11); t.v += (Math.random() < 0.5 ? -1 : 1) * (0.25 + t.hoch * 0.45);
        if (t.hoch >= 1) { t.fertig = true; t.ruf = "Geschafft! Das Plakat …"; setTimeout(function () { api.fertig({ hoppla: t.hoppla }); }, 1100); }
      }
      if (k === "down") t.hoch = Math.max(0, t.hoch - 0.1);
    },
    tippen: function (api, x) { zehen.taste(api, x < 260 ? "left" : x > 540 ? "right" : "space"); },
    zeichne: function (api, now) {
      var c = api.ctx, t = api.team;
      if (!t.letzt) t.letzt = now;
      var dt = Math.min(0.05, (now - t.letzt) / 1000); t.letzt = now;
      if (!t.fertig) {
        t.wackel += t.v * dt; t.v += t.wackel * dt * (0.6 + t.hoch); t.v *= 0.99;
        if (Math.abs(t.wackel) > 1) { t.hoppla++; t.wackel = 0; t.v = 0.2; t.hoch = Math.max(0, t.hoch - 0.22); t.ruf = "Hoppla! Fast gefallen."; t.rufAt = now; }
      }
      api.raum(ATELIER, "tag");
      c.fillStyle = "rgba(58,29,18,0.25)"; c.fillRect(0, 0, api.W, api.H);
      api.box(150, 58, 500, 56, 16, "#FFF6E1", 4);
      api.text("Auf Zehenspitzen", 400, 78, 21, api.INK, true);
      api.text("Das Plakat liegt ganz oben auf dem Regal.", 400, 102, 14, api.INK);
      /* the shelf, the poster and the paint pots on it */
      c.fillStyle = "#8C5A33"; c.fillRect(250, 196, 300, 14); c.strokeStyle = api.INK; c.lineWidth = 3; c.strokeRect(250, 196, 300, 14);
      api.box(330, 150, 110, 46, 6, "#F59AB5", 3); api.text("♥ ★", 385, 173, 20, "#FFF6E1", true);
      ["topf-blau", "topf-tuerkis", "topf-gelb"].forEach(function (n, i) {
        var img = api.bild("spiel/dv/" + n + ".webp"); if (api.ready(img)) c.drawImage(img, 448 + i * 32, 156, 40, 40);
      });
      /* the balance meter */
      api.box(240, 520, 320, 30, 14, "#FFF6E1", 3);
      c.fillStyle = "#8FD07A"; c.fillRect(352, 523, 96, 24);
      c.fillStyle = "#E5483B"; c.beginPath(); c.arc(400 + t.wackel * 150, 535, 11, 0, Math.PI * 2); c.fill(); c.stroke();
      api.text("Gleichgewicht", 400, 568, 14, "#FFF6E1");
      /* Sweetheart on two boxes, stretching */
      var y = 500, hh = 230 + t.hoch * 70;
      c.save(); c.translate(400, y); c.rotate(t.wackel * 0.22); c.translate(-400, -y);
      api.sh("ab/sh-kisten", 400, y, hh, false);
      c.restore();
      /* the height bar */
      api.box(640, 196, 34, 294, 14, "#FFF6E1", 3);
      c.fillStyle = "#F2B632"; c.fillRect(644, 486 - 286 * t.hoch, 26, 286 * t.hoch);
      api.text("hoch", 657, 506, 13, "#FFF6E1");
      if (t.ruf && (t.fertig || now - (t.rufAt || 0) < 1300)) { api.box(80, 440, 220, 48, 14, t.fertig ? "#CFE8B8" : "#FBD6CF", 3); api.text(t.ruf, 190, 464, 15, api.INK); }
    },
    auto: function (api) { var t = api.team; t.hoch = 1; t.fertig = true; setTimeout(function () { api.fertig({ hoppla: 0 }); }, 300); }
  };

  /* ---------- Teil 4 and 7: Die richtigen Worte – build an honest confession ---------- */
  var SAETZE = [
    { titel: "Was ist passiert?", karten: [
      ["Da ist irgendwie ein Topf umgefallen.", "So klingt es, als wäre es einfach passiert. Aber wer war dabei?"],
      ["Ich war es. Der Topf ist umgekippt, als ich mein Plakat holen wollte.", ""],
      ["Biscoffs Tasse stand ja direkt daneben …", "Das schiebt den Verdacht auf jemand anderen. Biscoff hat nichts gemacht."]
    ] },
    { titel: "Was tut mir leid?", karten: [
      ["Ist ja nicht so schlimm, oder?", "Für Dough Vinci ist es sehr schlimm. Es kleinzureden hilft ihm nicht."],
      ["Ich bin der schlechteste Keks der Welt!", "Sweetheart hat einen Fehler gemacht. Das macht ihn nicht schlecht. Und gerade geht es um Dough Vinci."],
      ["Es tut mir leid. Ich weiss, wie wichtig dir das Bild ist.", ""]
    ] },
    { titel: "Was will ich tun?", karten: [
      ["Ich möchte helfen, es wieder in Ordnung zu bringen.", ""],
      ["Du malst einfach ein neues, ja?", "Das ist leicht gesagt. Und wer macht die Arbeit?"],
      ["Können wir es einfach vergessen?", "Vergessen geht nicht so schnell. Wiedergutmachen schon eher."]
    ] }
  ];
  function machWorte(art) {                             // art: "sagen" (out loud) or "brief" (a letter)
    var spiel = {
      pfeile: "alle",
      start: function (api) {
        var t = api.team; t.zeile = 0; t.sel = [0, 0, 0]; t.fest = [-1, -1, -1]; t.sagt = null; t.umwege = 0; t.fertig = false;
        api.hinweis("↑ ↓ eine Zeile wählen. ← → einen Satz wählen. Leertaste: diesen Satz nehmen.");
      },
      taste: function (api, k) {
        var t = api.team;
        if (t.fertig) return;
        if (k === "up") t.zeile = Math.max(0, t.zeile - 1);
        if (k === "down") t.zeile = Math.min(2, t.zeile + 1);
        if (k === "left") t.sel[t.zeile] = (t.sel[t.zeile] + 2) % 3;
        if (k === "right") t.sel[t.zeile] = (t.sel[t.zeile] + 1) % 3;
        if (k === "space") {
          var karte = SAETZE[t.zeile].karten[t.sel[t.zeile]];
          if (karte[1]) { t.sagt = karte[1]; t.umwege++; return; }
          t.fest[t.zeile] = t.sel[t.zeile]; t.sagt = null;
          var frei = t.fest.indexOf(-1);
          if (frei < 0) { t.fertig = true; setTimeout(function () { api.fertig({ umwege: t.umwege }); }, 2400); }
          else t.zeile = frei;
        }
      },
      tippen: function (api, x, y) {
        var t = api.team, z = Math.floor((y - 144) / 122);
        if (z < 0 || z > 2) return;
        var s = Math.max(0, Math.min(2, Math.floor((x - 30) / 247)));
        t.zeile = z; t.sel[z] = s; spiel.taste(api, "space");
      },
      zeichne: function (api) {
        var c = api.ctx, t = api.team;
        api.raum(art === "brief" ? ZIMMER : ATELIER, art === "brief" ? "abend" : "tag");
        c.fillStyle = "rgba(58,29,18,0.5)"; c.fillRect(0, 0, api.W, api.H);
        api.box(130, 58, 540, 56, 16, "#FFF6E1", 4);
        api.text(art === "brief" ? "Ein Brief an Dough Vinci" : "Die richtigen Worte", 400, 78, 21, api.INK, true);
        api.text("Ehrlich, ohne Ausreden. Drei Sätze.", 400, 102, 14, api.INK);
        SAETZE.forEach(function (s, z) {
          var y = 116 + z * 122, an = z === t.zeile;
          api.text((z + 1) + ". " + s.titel, 40, y + 14, 15, an ? "#F2B632" : "#FFF6E1", false, "left");
          s.karten.forEach(function (k, i) {
            var x = 30 + i * 247, gewaehlt = t.fest[z] === i, sel = an && t.sel[z] === i;
            if (t.fest[z] >= 0 && !gewaehlt) { c.globalAlpha = 0.35; }
            api.box(x, y + 28, 235, 84, 12, gewaehlt ? "#CFE8B8" : sel ? "#FFF1C2" : "#FFFDF6", sel ? 5 : 2);
            zeilen(api, k[0], x + 117, y + 48, 215, 13);
            c.globalAlpha = 1;
          });
        });
        if (t.sagt) { api.box(90, 494, 620, 66, 14, "#FBD6CF", 3); zeilen(api, t.sagt, 400, 516, 590, 15); }
        else if (t.fertig) {
          api.box(60, 490, 680, 100, 14, art === "brief" ? "#FFFDF4" : "#CFE8B8", 3);
          zeilen(api, (art === "brief" ? "Lieber Dough Vinci. " : "") + t.fest.map(function (f, z) { return SAETZE[z].karten[f][0]; }).join(" ") + (art === "brief" ? " Sweetheart" : ""), 400, 508, 650, 14);
        } else api.text("Nicht jeder Satz, der sich leicht anfühlt, ist ehrlich.", 400, 526, 15, "#FFF6E1");
        if (art === "brief") api.sh("ab/sh-schreibt-tisch", 740, 470, 150, false);
      },
      auto: function (api) {
        var t = api.team;
        t.fest = SAETZE.map(function (s) { for (var i = 0; i < 3; i++) if (!s.karten[i][1]) return i; return 0; });
        t.fertig = true; setTimeout(function () { api.fertig({ umwege: 0 }); }, 300);
      }
    };
    return spiel;
  }

  /* ---------- Teil 8: Gedanken sortieren – what I know, and what I am afraid of ---------- */
  function gedankenListe(m) {
    var l = [["Der Farbtopf ist umgekippt.", 0], ["Dough Vinci wird mich nie wieder mögen.", 1]];
    if (m.gestanden) {
      l.push(["Ich habe Dough Vinci die Wahrheit gesagt.", 0], ["Dough Vinci war wütend.", 0], ["Er hat gesagt: Wütend und Freunde geht gleichzeitig.", 0], ["Morgen klappt die Rettung bestimmt nicht.", 1]);
    } else {
      l.push(["Biscoff wurde beschuldigt.", 0], ["Ich habe nichts gesagt.", 0], ["Wenn ich es sage, lachen mich alle aus.", 1], ["Es wird nie herauskommen.", 1]);
    }
    l.push(["Alle werden denken, ich bin ein schlechter Keks.", 1], ["Es war ein Unfall.", 0]);
    return l;
  }
  var gedanken = {
    pfeile: "lr",
    start: function (api) {
      var t = api.team; t.liste = gedankenListe(api.m); t.i = 0; t.links = []; t.rechts = []; t.sagt = null; t.fertig = false;
      api.hinweis("← «Das weiss ich»  ·  → «Das befürchte ich». Tippen geht auch.");
    },
    taste: function (api, k) {
      var t = api.team;
      if (t.fertig) { return; }
      if (k !== "left" && k !== "right") return;
      var g = t.liste[t.i], seite = k === "left" ? 0 : 1;
      if (seite !== g[1]) { t.sagt = g[1] === 0 ? "Hm. Das ist wirklich passiert. Das weiss Sweetheart." : "Weiss Sweetheart das wirklich? Oder fühlt es sich nur so an?"; return; }
      (seite ? t.rechts : t.links).push(g[0]); t.sagt = null; t.i++;
      if (t.i >= t.liste.length) { t.fertig = true; setTimeout(function () { api.fertig(true); }, 3200); }
    },
    tippen: function (api, x) { gedanken.taste(api, x < 400 ? "left" : "right"); },
    zeichne: function (api, now) {
      var c = api.ctx, t = api.team;
      api.raum(ZIMMER, "nacht");
      c.fillStyle = "rgba(20,20,50,0.45)"; c.fillRect(0, 0, api.W, api.H);
      api.box(150, 58, 500, 56, 16, "#FFF6E1", 4);
      api.text("Gedanken sortieren", 400, 78, 21, api.INK, true);
      api.text("Was weiss Sweetheart wirklich? Und was befürchtet er nur?", 400, 102, 14, api.INK);
      [["Das weiss ich", "#CFE8B8", 20, t.links], ["Das befürchte ich", "#C9D6F2", 420, t.rechts]].forEach(function (s) {
        api.box(s[2], 122, 360, 284, 16, "rgba(255,246,225,0.88)", 3);
        api.text(s[0], s[2] + 180, 142, 17, api.INK, true);
        s[3].forEach(function (z, i) { api.box(s[2] + 12, 160 + i * 48, 336, 42, 10, s[1], 2); zeilen(api, z, s[2] + 180, 174 + i * 48, 320, 12); });
      });
      if (!t.fertig) {
        var g = t.liste[t.i], y = 424 + Math.sin(now / 500) * 4;
        api.box(200, y, 400, 64, 30, "#FFFDF6", 4);
        zeilen(api, g[0], 400, y + 22, 370, 15);
        api.text("◀", 170, y + 32, 26, "#FFF6E1"); api.text("▶", 630, y + 32, 26, "#FFF6E1");
      } else {
        api.box(90, 412, 620, 80, 16, "#FFF6E1", 3);
        zeilen(api, "Befürchtungen fühlen sich nachts an wie Tatsachen. Aber sie sind keine. Was Sweetheart wirklich weiss, steht links.", 400, 436, 590, 15);
      }
      if (t.sagt) { api.box(140, 500, 520, 50, 14, "#FBD6CF", 3); api.text(t.sagt, 400, 525, 14, api.INK); }
      api.sh("ab/sh-traurig-herz", 740, 590, 120, false);
    },
    auto: function (api) { var t = api.team; t.liste.forEach(function (g) { (g[1] ? t.rechts : t.links).push(g[0]); }); t.i = t.liste.length; t.fertig = true; setTimeout(function () { api.fertig(true); }, 300); }
  };

  /* ---------- Teil 9: saving the painting (the original challenge) ---------- */
  var SPALTEN = 4, ZEILEN = 3, BX = 160, BY = 130, BW = 480, BH = 330;
  var START_DREH = [0, 1, 0, 2, 3, 0, 0, 1, 0, 2, 0, 0];
  var START_FLECK = [0, 2, 2, 0, 0, 2, 0, 0, 1, 0, 2, 0];
  function fertigBild(t) { return t.teile.every(function (p) { return p.r === 0 && p.k === 0; }); }
  var retten = {
    pfeile: "alle",
    start: function (api) {
      var t = api.team;
      t.teile = START_DREH.map(function (r, i) { return { r: r, k: START_FLECK[i] }; });
      t.sel = 0; t.wisch = null; t.tipp = -1; t.fertig = false;
      t.mitDV = !!api.m.gestanden;
      api.hinweis("Pfeile: ein Stück wählen. Leertaste: Fleck wegwischen, dann richtig drehen.");
    },
    taste: function (api, k) {
      var t = api.team;
      if (t.fertig) return;
      if (k === "space") {
        var p = t.teile[t.sel];
        if (p.k > 0) { p.k--; t.wisch = [t.sel, performance.now()]; }
        else p.r = (p.r + 1) % 4;
        if (fertigBild(t)) { t.fertig = true; api.hinweis("Gerettet! Fast wie neu."); setTimeout(function () { api.fertig(true); }, 1400); }
        return;
      }
      if (k === "up" && t.sel < SPALTEN && t.mitDV) { tippRetten(t); return; }
      var c = t.sel % SPALTEN, r = Math.floor(t.sel / SPALTEN);
      if (k === "left") c = Math.max(0, c - 1); if (k === "right") c = Math.min(SPALTEN - 1, c + 1);
      if (k === "up") r = Math.max(0, r - 1); if (k === "down") r = Math.min(ZEILEN - 1, r + 1);
      t.sel = r * SPALTEN + c;
    },
    tippen: function (api, x, y) {
      var t = api.team;
      if (y < 56 && x < 240 && t.mitDV) { tippRetten(t); return; }
      var c = Math.floor((x - BX) / (BW / SPALTEN)), r = Math.floor((y - BY) / (BH / ZEILEN));
      if (c < 0 || c >= SPALTEN || r < 0 || r >= ZEILEN) return;
      t.sel = r * SPALTEN + c; retten.taste(api, "space");
    },
    zeichne: function (api, now) {
      var c = api.ctx, t = api.team, img = api.bild(BILD), tw = BW / SPALTEN, th = BH / ZEILEN;
      api.raum(RESTAURIERUNG, "tag");
      c.fillStyle = "rgba(58,29,18,0.35)"; c.fillRect(0, 0, api.W, api.H);
      api.box(250, 54, 300, 64, 16, "#FFF6E1", 4);
      api.text("Das Bild retten", 400, 76, 22, api.INK, true);
      api.text("Erst den Fleck wegwischen, dann drehen.", 400, 102, 14, api.INK);
      api.box(BX - 18, BY - 18, BW + 36, BH + 36, 8, "#D9A22B", 5);
      t.teile.forEach(function (p, i) {
        var col = i % SPALTEN, row = Math.floor(i / SPALTEN), x = BX + col * tw, y = BY + row * th;
        c.save(); c.beginPath(); c.rect(x, y, tw, th); c.clip();
        c.translate(x + tw / 2, y + th / 2); c.rotate(p.r * Math.PI / 2);
        var w = p.r % 2 ? th : tw, h = p.r % 2 ? tw : th;
        if (api.ready(img)) c.drawImage(img, col * img.naturalWidth / SPALTEN, row * img.naturalHeight / ZEILEN, img.naturalWidth / SPALTEN, img.naturalHeight / ZEILEN, -w / 2, -h / 2, w, h);
        else { c.fillStyle = "#2F4F8C"; c.fillRect(-w / 2, -h / 2, w, h); }
        c.restore();
        if (p.k > 0) {
          c.save(); c.globalAlpha = p.k === 2 ? 0.95 : 0.55; c.fillStyle = i % 2 ? "#2FA0D8" : "#3FB86B";
          [[0.5, 0.5, 0.36], [0.28, 0.35, 0.18], [0.72, 0.62, 0.2], [0.55, 0.8, 0.14]].forEach(function (b) {
            c.beginPath(); c.ellipse(x + b[0] * tw, y + b[1] * th, b[2] * tw, b[2] * th * 0.85, i, 0, Math.PI * 2); c.fill();
          });
          c.restore();
        }
        c.strokeStyle = "rgba(58,29,18,0.5)"; c.lineWidth = 2; c.strokeRect(x, y, tw, th);
        if (t.tipp === i) { c.strokeStyle = "#E5483B"; c.lineWidth = 5; c.strokeRect(x + 4, y + 4, tw - 8, th - 8); }
      });
      var sc = t.sel % SPALTEN, sr = Math.floor(t.sel / SPALTEN);
      c.strokeStyle = "#F2B632"; c.lineWidth = 6; c.strokeRect(BX + sc * tw + 3, BY + sr * th + 3, tw - 6, th - 6);
      if (t.wisch && now - t.wisch[1] < 450) {
        var wi = t.wisch[0], wx = BX + (wi % SPALTEN) * tw + tw / 2 + Math.sin((now - t.wisch[1]) / 40) * 20, wy = BY + Math.floor(wi / SPALTEN) * th + th / 2;
        var sp = api.bild("spiel/dv/schwamm.webp");
        if (api.ready(sp)) c.drawImage(sp, wx - 30, wy - 24, 60, 48); else api.box(wx - 26, wy - 18, 52, 36, 10, "#F7C52B", 3);
      }
      if (t.mitDV) {
        api.box(18, 12, 230, 40, 14, "#F2B632", 3); api.text("↑ Tipp von Dough Vinci", 133, 32, 15, api.INK);
        api.figur("dv", 0, 70, 560, 220, false);
      }
      api.sh("steht", t.mitDV ? 730 : 70, 560, 150, false);
      if (t.fertig) { api.box(250, 480, 300, 56, 18, "#8FB84E", 4); api.text("Gerettet!", 400, 508, 26, "#FFF6E1", true); }
    },
    auto: function (api) {
      var t = api.team;
      t.teile.forEach(function (p) { p.r = 0; p.k = 0; });
      t.fertig = true; setTimeout(function () { api.fertig(true); }, 300);
    }
  };
  function tippRetten(t) {
    for (var i = 0; i < t.teile.length; i++) if (t.teile[i].r !== 0 || t.teile[i].k !== 0) { t.tipp = i; return; }
  }

  /* =====================================================================
     The story in ten parts
     ===================================================================== */
  var DV_ZORN = { w: "dv", m: 3, t: "Mein Meisterwerk! Die Sternennacht über der Limmat! Drei Wochen Arbeit!" };

  /* the confession: from Teil 5 (that day) or later (the evening, the next morning) */
  var GESTEHEN = [
    { musik: "ruhig" },
    { ort: ATELIER, licht: "tag" },
    { wenn: function (m) { return m.abendGestehen; }, dann: [{ licht: "abend" }] },
    { leute: [meisterwerk(400, 150, 190, true), { wer: "dv", x: 560, b: 0, flip: true }] }, { sx: 260 },
    { wenn: function (m) { return m.mitCN; }, dann: [{ stelle: { wer: "cn", x: 120 } }] },
    { wenn: function (m) { return m.bbmit; }, dann: [{ stelle: { wer: "bb", x: 690, flip: true } }] },
    { wenn: function (m) { return m.weg === "sofort" || m.weg === "rat"; }, dann: [
      { w: "*", t: "Die Tür geht auf. Dough Vinci kommt mit einem Arm voller Farbtöpfe herein." },
      { w: "dv", m: 1, t: "Sweetheart! Hast du dein Plakat? Und hast du mein Meisterwerk gesehen? Ist es nicht …" },
      { weg: "dv" }, { stelle: DV_WUT },
      DV_ZORN,
      { weg: "dvwut" }, { stelle: { wer: "dv", x: 560, b: 0, flip: true } }
    ] },
    { w: "sh", p: "entschuldigt", t: function (m) {
      if (m.brief) return "Ich habe dir den Brief geschrieben. Es stimmt alles. Ich war es.";
      if (m.spaet) return "Ich war es. Nicht Biscoff. Ich wollte mein Plakat holen, und der Topf ist umgekippt. Ich hatte Angst, es zu sagen.";
      return "Dough Vinci … das war ich. Der Topf ist umgekippt, als ich mein Plakat holen wollte. Es tut mir so leid.";
    } },
    { w: "dv", m: 3, t: "…" },
    { w: "dv", m: 3, t: "Ich bin wütend. Richtig wütend. Drei Wochen, Sweetheart!" },
    { w: "dv", m: 0, t: "Ich brauche einen Moment. Bitte geh nicht weg. Aber sag auch gerade nichts." },
    { w: "*", t: "Dough Vinci läuft dreimal im Kreis um die Staffelei. Dann bleibt er stehen." },
    { wenn: function (m) { return m.spaet; }, dann: [
      { w: "dv", m: 0, t: "Weisst du, was mich am meisten ärgert? Nicht der Fleck. Dass Biscoff fast den Ärger abbekommen hätte." },
      { w: "sh", p: "ab/sh-beschaemt", t: "Ja. Das war nicht fair. Ich sage es ihm auch noch einmal." },
      { wenn: function (m) { return m.bbmit; }, dann: [
        { w: "dv", m: 3, t: "Biscoff … ich habe dich beschuldigt. Ohne zu fragen. Das tut mir leid." },
        { w: "bb", m: 0, t: "Schon gut. Aber nächstes Mal fragst du zuerst, okay?" },
        { setze: { dvEntschuldigt: true } }
      ] }
    ], sonst: [
      { w: "dv", m: 0, t: "Du hättest einfach gehen können. Keiner hätte es gewusst." },
      { w: "sh", p: "denkt", t: "Ich hätte es gewusst." }
    ] },
    { w: "dv", m: 0, t: "Okay. Ich bin immer noch wütend. Aber wütend und Freunde geht gleichzeitig." },
    { setze: { gestanden: true } },
    { tun: function (m, g) { g.nichtich = m.spaet ? "spaet" : m.weg === "rat" ? "rat" : "sofort"; } },
    { wert: "ehrlichkeit", warum: function (m) { return m.spaet ? "Sweetheart hat zuerst geschwiegen. Dann hat er die Wahrheit doch noch gesagt, obwohl es später schwerer war." : "Sweetheart hatte grosse Angst und hat trotzdem die Wahrheit gesagt. Niemand hat ihn dazu gezwungen."; } },
    { wenn: function (m) { return m.mitCN; }, dann: [{ wert: "dankbarkeit", warum: "Choc Noir ist mitgekommen und hat einfach dagestanden. Manchmal braucht Mut einen Freund daneben." }] },
    { wenn: function (m) { return m.tag2; }, dann: [
      { w: "dv", m: 1, t: "Und jetzt komm. Die Restaurierwerkstatt im Museum ist schon offen. Wir retten es zusammen." },
      { szene: "t9" }
    ], sonst: [
      { wenn: function (m) { return m.abendGestehen; }, dann: [
        { w: "dv", m: 0, t: "Morgen früh retten wir es. Zusammen. Heute Abend muss ich erst einmal … in ein Kissen schreien." },
        { szene: "t8" }
      ], sonst: [
        { w: "dv", m: 0, t: "Morgen früh retten wir es. Aber dafür brauche ich ein paar Dinge. Hilfst du mir, sie zu holen? Ich räume hier inzwischen auf. Und atme." },
        { szene: "t6" }
      ] }
    ] }
  ];

  AB.add({
    id: "nichtich", nr: 3, titel: "Das war ich nicht!",
    thema: "Ehrlichkeit · Verantwortung · Angst",
    frage: "Muss man einen Fehler zugeben, wenn ihn keiner gesehen hat?",
    bild: ATELIER, dauer: "etwa 45 Minuten · 10 Teile",
    text: "Sweetheart holt im Atelier sein Plakat fürs Fest ab. Dough Vinci ist kurz weg. Ein Topf kippt, und das fast fertige Meisterwerk ist voller Farbe. Niemand hat es gesehen. Und Biscoffs Tasse steht direkt daneben.",
    start: "t1",
    teile: [
      { titel: "Der Weg zum Atelier", zeit: "Morgen", szene: "t1", text: "Sweetheart darf heute sein Plakat fürs Fest im Atelier abholen." },
      { titel: "Nichts anfassen!", zeit: "Morgen", szene: "t2", text: "An der Ateliertür hängt ein Zettel. Drinnen ist niemand." },
      { titel: "Was jetzt?", zeit: "Morgen", szene: "t3", text: "Ein Farbtopf ist umgekippt. Niemand hat es gesehen." },
      { titel: "Die längsten Minuten", zeit: "Vormittag", szene: "t4", text: "Jede Minute fühlt sich an wie eine Stunde." },
      { titel: "Wer war's?", zeit: "Mittag", szene: "t5", text: "Dough Vinci kommt zurück." },
      { titel: "Was die anderen sagen", zeit: "Nachmittag", szene: "t6", text: "In der Stadt spricht sich schnell herum, was passiert ist." },
      { titel: "An der Limmat", zeit: "Abend", szene: "t7", text: "Am Abend ist es ruhig am Fluss. Fast zu ruhig." },
      { titel: "Die Nacht", zeit: "Nacht", szene: "t8", text: "Im Dunkeln werden Gedanken manchmal riesig." },
      { titel: "Das Bild retten", zeit: "Am nächsten Morgen", szene: "t9", text: "Ein neuer Tag. Und eine Chance, etwas wieder gut zu machen." },
      { titel: "Ein Fleck mit Namen", zeit: "Mittag", szene: "t10", text: "Manche Spuren bleiben. Vielleicht ist das gar nicht schlimm." }
    ],
    /* test paths (choice indexes in the order they come): 0 tell at once, 1 clean up and tell when Biscoff is blamed,
       2 ask Choc Noir, 3 leave, tell in the evening with Biscoff, 4 never tell, 5 tell the next morning,
       6 tell Choc Noir in the afternoon, 7 a letter in the evening, 8 stay in bed, then knock after all */
    auto: {
      "0": [0, 0], "1": [1, 0, 0, 0, 0, 1], "2": [2, 2], "3": [3, 0, 2, 1, 0], "4": [3, 1, 2, 1, 2, 1, 1],
      "5": [3, 0, 1, 1, 1, 2, 0], "6": [3, 1, 2, 0, 0], "7": [3, 1, 2, 1, 1], "8": [3, 1, 2, 1, 2, 1, 0]
    },
    spiele: { zehen: zehen, worte: machWorte("sagen"), brief: machWorte("brief"), gedanken: gedanken, retten: retten },
    szenen: {

      /* ---------- Teil 1: Der Weg zum Atelier ---------- */
      t1: [
        { musik: "froh" }, { licht: "tag" },
        { stadt: {
          ziel: "Geh ins Atelier und hol dein Plakat fürs Fest.",
          start: [640, 1190],
          punkte: [
            { id: "t1bb", wer: "bb", at: [522, 958], b: 0, name: "mit Biscoff reden", t: [
              { w: "bb", m: 1, t: "Morgen, Sweetheart! Ich komme gerade aus dem Atelier. Ich bringe Dough Vinci jeden Morgen einen Kaffee." },
              { w: "bb", m: 0, t: "Heute war er nicht da. Da habe ich die Tasse einfach auf den Tisch gestellt. Er findet sie schon." },
              { w: "bb", m: 1, t: "Er malt seit drei Wochen an einem Meisterwerk. Keiner darf es ansehen. Nicht mal ich. Und ich bringe den Kaffee!" },
              { setze: { tasseWeiss: true } }
            ] },
            { id: "t1cc", wer: "cc", at: [868, 748], flip: true, name: "mit Charming Churro reden", t: [
              { w: "cc", m: 1, t: "Sweetheart, Darling! Holst du heute dein Plakat fürs Fest? Ich will es als Erste sehen!" },
              { w: "sh", p: "jubelt", t: "Es ist ein Herz. Mit Sternen drum herum." },
              { w: "cc", m: 1, t: "Natürlich ist es ein Herz. Bei dir ist alles ein Herz." }
            ] },
            { id: "t1gs", wer: "gs", at: [690, 1010], name: "mit Gold Standard reden", t: [
              { w: "gs", m: 1, t: "Guten Morgen! Fünf Plakate fehlen noch für die Festmauer. Deines ist Nummer drei auf meiner Liste." },
              { w: "gs", m: 0, t: "Dough Vinci hat gesagt: Nichts im Atelier anfassen. Vor allem nicht das Meisterwerk. Er hat es dreimal gesagt. Ich habe mitgezählt." }
            ] },
            { id: "t1atelier", ort: "atelier", name: "ins Atelier gehen", ziel: true, t: [{ szene: "t2" }] }
          ],
          fertig: function () { return null; }
        } }
      ],

      /* ---------- Teil 2: Nichts anfassen! ---------- */
      t2: [
        { musik: "froh" },
        { ort: ATELIER, licht: "tag" }, { leute: [meisterwerk(400, 150, 190, false)] }, { sx: 120 },
        { w: "*", t: "Sweetheart klopft. Keine Antwort. An der Tür hängt ein Zettel:" },
        { w: "*", t: "«Bin gleich zurück! Hole Farbe. NICHTS ANFASSEN!!! (Vor allem nicht das Meisterwerk.) – D. V.»" },
        { w: "sh", p: "denkt", t: "Er hat gesagt, ich darf mein Plakat holen. Es liegt bestimmt oben auf dem Regal. Das ist ja kein Anfassen. Nur ein Holen." },
        { erkunden: {
          ziel: "Schau dich im Atelier um und hol dein Plakat vom Regal.",
          punkte: [
            { id: "t2bild", x: 400, name: "das Meisterwerk ansehen", t: [
              { w: "*", t: "Auf der Staffelei steht ein riesiges Bild: die Sternennacht über der Limmat. Der Himmel wirbelt, die Sterne leuchten." },
              { w: "sh", p: "ab/sh-geruehrt", t: "Wow. Das ist das Schönste, was er je gemalt hat." }
            ] },
            { id: "t2tasse", x: 250, name: "die Tasse auf dem Tisch ansehen", t: [
              { w: "*", t: "Eine Tasse mit der Aufschrift «Biscoff Break». Noch lauwarm." },
              { w: "sh", p: "denkt", t: function (m) { return m.tasseWeiss ? "Biscoffs Morgenkaffee. Dough Vinci hat ihn noch nicht getrunken." : "Biscoff war schon hier. Er bringt Dough Vinci jeden Morgen Kaffee."; } },
              { setze: { tasse: true } }
            ] },
            { id: "t2pinsel", x: 160, name: "die Pinsel ansehen", t: [
              { w: "*", t: "Ein Glas voller Pinsel. Einer hat ein Schild: «NICHT BENUTZEN. Glückspinsel.»" },
              { w: "sh", p: "verwirrt", t: "Ein Glückspinsel. Das passt zu Dough Vinci." }
            ] },
            { id: "t2regal", x: 620, name: "das Plakat vom Regal holen", t: [
              { w: "*", t: "Das Plakat liegt ganz oben. Sweetheart stellt zwei Kisten übereinander und klettert hinauf." },
              { spiel: "zehen" },
              { w: "*", t: "Geschafft! Sweetheart zieht das Plakat heraus. Und dabei streift er …" },
              { stelle: TOPF },
              { w: "*", t: "KLONK. Ein Farbtopf kippt. Blaue und grüne Farbe läuft quer über den Sternenhimmel." },
              { weg: "werk" }, { stelle: meisterwerk(400, 150, 190, true) },
              { pose: "ab/sh-erschrocken" },
              { w: "sh", p: "ab/sh-erschrocken", t: "Nein. Nein, nein, nein." },
              { setze: { unfall: true } }
            ] }
          ],
          fertig: function (m) { return m.unfall ? [{ pose: null }, { szene: "t3" }] : null; }
        } }
      ],

      /* ---------- Teil 3: Was jetzt? ---------- */
      t3: [
        { musik: "spannend" },
        { ort: ATELIER, licht: "tag" }, { leute: [meisterwerk(400, 150, 190, true), TOPF] }, { sx: 230 }, { pose: "ab/sh-erschrocken" },
        { w: "*", t: "Es ist ganz still im Atelier. Niemand hat es gesehen. Nur die Tasse." },
        { inneres: {
          frage: "Was jetzt?",
          gedanken: [
            { name: "Schreck", farbe: "#E5483B", t: "Das ist sein schönstes Bild. Und ich habe es kaputt gemacht." },
            { name: "Angst", farbe: "#749CBE", t: "Dough Vinci wird so wütend sein. Vielleicht mag er mich dann nicht mehr." },
            { name: "Eine Ausrede", farbe: "#A68A64", t: function (m) { return m.tasse ? "Biscoffs Tasse steht ja hier. Jeder würde denken, dass … Nein. Oder?" : "Es hat doch keiner gesehen. Vielleicht merkt es gar niemand."; } },
            { name: "Ehrlichkeit", farbe: "#86A47C", t: "Ich war es. Das ist einfach so. Es war ein Unfall, aber es war meiner." },
            { name: "Freundschaft", farbe: "#D97B8A", t: "Ich will nicht, dass Dough Vinci traurig ist. Und ich will nicht, dass jemand anderes Ärger bekommt." }
          ],
          schluss: "Angst haben ist nicht falsch. Die Frage ist nur: Was macht Sweetheart jetzt mit seiner Angst?"
        } },
        { pose: null },
        { frage: "Was macht Sweetheart?", wahl: [
          { t: "Hier warten und es Dough Vinci sagen, sobald er kommt.", tun: [{ setze: { weg: "sofort" } }, { szene: "t4" }] },
          { t: "Schnell alles wegputzen, bevor er zurückkommt.", tun: [{ setze: { weg: "putzen" } }, { szene: "t4" }] },
          { t: "Zuerst Choc Noir um Rat fragen.", tun: [{ setze: { weg: "rat" } }, { szene: "t4" }] },
          { t: "Leise gehen. Niemand hat es gesehen.", tun: [{ setze: { weg: "gehen" } }, { szene: "t4" }] }
        ] }
      ],

      /* ---------- Teil 4: Die längsten Minuten ---------- */
      t4: [
        { wenn: function (m) { return m.weg === "sofort"; }, dann: [{ szene: "t4warten" }] },
        { wenn: function (m) { return m.weg === "putzen"; }, dann: [{ szene: "t4putzen" }] },
        { wenn: function (m) { return m.weg === "rat"; }, dann: [{ szene: "t4rat" }] },
        { szene: "t4gehen" }
      ],
      t4warten: [
        { musik: "spannend" },
        { ort: ATELIER, licht: "tag" }, { leute: [meisterwerk(400, 150, 190, true), TOPF] }, { sx: 230 },
        { w: "*", t: "Sweetheart setzt sich neben die Staffelei. Die Kirchturmuhr schlägt. Viertel nach. Halb. Die Minuten werden immer länger." },
        { w: "sh", p: "denkt", t: "Was sage ich nur? Ich will es richtig sagen. Ohne Ausreden." },
        { spiel: "worte" },
        { w: "sh", p: "mutig", t: "Okay. So sage ich es. Auch wenn meine Stimme zittert." },
        { w: "*", t: "Draussen hört man Schritte. Und das Klirren von Farbtöpfen." },
        { szene: "t5" }
      ],
      t4putzen: [
        { musik: "spannend" },
        { ort: ATELIER, licht: "tag" }, { leute: [meisterwerk(400, 150, 190, true), TOPF] }, { sx: 300 },
        { w: "*", t: "Sweetheart sucht etwas zum Putzen. Schnell, schnell." },
        { frage: "Womit putzt Sweetheart?", schleife: true, wahl: [
          { t: "Mit dem Lappen vom Tisch.", wenn: function (m) { return !m.lappen; }, tun: [
            { setze: { lappen: true } },
            { w: "*", t: "Er reibt. Und reibt. Aus dem blauen Fleck wird ein blau-grüner Wirbel. Ein grosser." }
          ] },
          { t: "Mit Wasser aus dem Pinselglas.", wenn: function (m) { return !m.wasser; }, tun: [
            { setze: { wasser: true } },
            { w: "*", t: "Platsch. Jetzt läuft die Farbe nach unten. Der Mond ist grün. Ganz grün." },
            { weg: "werk" }, { stelle: meisterwerk(400, 150, 190, "gruen") },
            { w: "sh", p: "verwirrt", t: "Jetzt ist der Mond grün. Das ist … schlimmer." }
          ] },
          { t: "Aufhören. Es wird nur schlimmer.", raus: true, tun: [
            { w: "sh", p: "ab/sh-beschaemt", t: "Ich mache alles nur noch schlimmer." }
          ] }
        ] },
        { w: "*", t: "Da geht die Tür auf." },
        { szene: "t5" }
      ],
      t4rat: [
        { musik: "spannend" }, { licht: "tag" },
        { stadt: {
          ziel: "Choc Noir macht seine Runde im Kunstmuseum. Lauf hin!",
          start: [405, 780],
          punkte: [
            { id: "t4cc", wer: "cc", at: [868, 748], flip: true, name: "an Charming Churro vorbeigehen", t: [
              { w: "cc", m: 1, t: "Darling! Hast du dein Plakat? Zeig mal!" },
              { w: "sh", p: "ab/sh-lacht-verlegen", t: "Gleich! Ich muss nur schnell … etwas fragen." },
              { w: "cc", m: 2, t: "Du bist ja ganz blass. Hast du einen Geist gesehen?" }
            ] },
            { id: "t4museum", ort: "museum", name: "ins Museum gehen", ziel: true, t: [{ szene: "t4rat2" }] }
          ],
          fertig: function () { return null; }
        } }
      ],
      t4rat2: [
        { musik: "ruhig" },
        { ort: MUSEUM, licht: "tag" }, { leute: [{ wer: "cn", x: 540, flip: true }] }, { sx: 280 },
        { w: "sh", p: "ab/sh-erschrocken", t: "Choc Noir, ich habe etwas Schlimmes gemacht. Aus Versehen. Und keiner hat es gesehen." },
        { w: "cn", m: 0, t: "Ich bin Detektiv. Darum sage ich dir, was ich über Geheimnisse weiss: Die Wahrheit kommt fast immer heraus." },
        { w: "cn", m: 1, t: "Die Frage ist nur, von wem. Es ist besser, wenn sie von dir kommt." },
        { w: "cn", m: 0, t: "Ein guter Detektiv bereitet sich vor. Wir üben, was du sagst. Ohne Ausreden." },
        { spiel: "worte" },
        { w: "cn", m: 0, t: "Gut. Soll ich mitkommen? Ich sage nichts. Ich stehe nur da und sehe streng aus. Das kann ich." },
        { w: "sh", p: "mutig", t: "Ja. Bitte." },
        { setze: { mitCN: true } },
        { szene: "t5" }
      ],
      t4gehen: [
        { musik: "spannend" }, { licht: "tag" },
        { stadt: {
          ziel: "Nach Hause. Schnell weg vom Atelier.",
          start: [405, 780],
          punkte: [
            { id: "t4gcc", wer: "cc", at: [868, 748], flip: true, name: "an Charming Churro vorbeigehen", t: [
              { w: "cc", m: 1, t: "Darling! Hast du dein Plakat? Zeig mal!" },
              { frage: "Was sagt Sweetheart?", wahl: [
                { t: "«Ich … habe es vergessen.»", tun: [
                  { w: "cc", m: 2, t: "Vergessen? Du redest seit einer Woche von nichts anderem!" },
                  { w: "*", t: "Eine kleine Lüge. Sie fühlt sich grösser an, als sie ist." }
                ] },
                { t: "«Später. Mir ist gerade nicht so gut.»", tun: [
                  { w: "cc", m: 3, t: "Oh. Dann geh dich ausruhen, Darling. Ich bringe dir nachher Zimtschnecken." }
                ] }
              ] }
            ] },
            { id: "t4ggs", wer: "gs", at: [690, 1010], name: "an Gold Standard vorbeigehen", t: [
              { w: "gs", m: 0, t: "Sweetheart! Plakat Nummer drei? Ich muss es abhaken." },
              { w: "sh", p: "ab/sh-schaemt", t: "Noch nicht. Ich … muss heim." },
              { w: "gs", m: 2, t: "Du siehst aus, als hättest du einen Kuchen fallen lassen. Ich kenne diesen Blick. Ich hatte ihn letzte Woche." }
            ] },
            { id: "t4heim", ort: "zimmer", name: "nach Hause gehen", ziel: true, t: [
              { ort: ZIMMER, licht: "tag" }, { leute: [] }, { sx: 400 }, { pose: "besorgt" },
              { w: "*", t: "Sweetheart sitzt auf seinem Bett. Eine Stunde lang. Sein Herz klopft so laut, dass man es bestimmt bis zum Brunnen hört." },
              { w: "*", t: "Dann hört man es durch das offene Fenster. Bis hierher. Ein Schrei aus dem Atelier." },
              { pose: null },
              { w: "sh", p: "ab/sh-erschrocken", t: "Dough Vinci ist zurück." },
              { szene: "t5" }
            ] }
          ],
          fertig: function () { return null; }
        } }
      ],

      /* ---------- Teil 5: Wer war's? ---------- */
      t5: [
        { wenn: function (m) { return m.weg === "sofort" || m.weg === "rat"; }, dann: [{ szene: "gestehen" }] },
        { musik: "spannend" },
        { ort: ATELIER, licht: "tag" }, { leute: [meisterwerk(400, 150, 190, true), DV_WUT] },
        { wenn: function (m) { return m.wasser; }, dann: [{ weg: "werk" }, { stelle: meisterwerk(400, 150, 190, "gruen") }] },
        { wenn: function (m) { return m.weg === "gehen"; }, dann: [{ sx: 120 }, { w: "*", t: "Sweetheart rennt zurück zum Atelier. Die Tür steht offen." }], sonst: [{ sx: 260 }] },
        DV_ZORN,
        { w: "dv", m: 2, t: "Und was steht da? Eine Tasse. «Biscoff Break». BISCOFF!" },
        { stelle: { wer: "bb", x: 720, b: 0, flip: true } },
        { w: "bb", m: 2, t: "Ich? Ich habe dir nur Kaffee gebracht! Ich war gar nicht in der Nähe vom Bild!" },
        { w: "dv", m: 3, t: "Du bist der Einzige, der heute hier war. Und du stolperst IMMER." },
        { wenn: function (m, g) { return bbFreund(g); }, dann: [
          { w: "bb", m: 3, t: "Sweetheart … du kennst mich doch. Beim Turnier hast du mir auch vertraut. Glaubst du mir?" }
        ], sonst: [
          { wenn: function (m, g) { return !!g.draussen; }, dann: [
            { w: "bb", m: 3, t: "Klar. Biscoff war's. Biscoff ist immer schuld. Beim Turnier wollte mich auch keiner." }
          ], sonst: [
            { w: "bb", m: 3, t: "Immer heisst es: Biscoff war's. Dabei habe ich nichts gemacht." }
          ] }
        ] },
        { w: "sh", p: "ab/sh-schaemt", t: function (m) { return m.weg === "putzen" ? "(Der grüne Mond starrt Sweetheart an.)" : "(Sweethearts Hände sind ganz kalt.)"; } },
        { frage: "Was macht Sweetheart?", wahl: [
          { t: "«Halt. Biscoff war es nicht. Ich war es.»", tun: [
            { setze: { spaet: true, bbmit: true } }, { weg: "dvwut" },
            { szene: "gestehen" }
          ] },
          { t: "«Vielleicht war es gar nicht Biscoff …»", tun: [
            { w: "dv", m: 2, t: "Ach ja? Wer denn sonst? Ein Gespenst?" },
            { w: "*", t: "Alle schauen Sweetheart an." },
            { frage: "Jetzt ist der Moment.", wahl: [
              { t: "«Ich. Ich war es. Es tut mir leid.»", tun: [{ setze: { spaet: true, bbmit: true } }, { weg: "dvwut" }, { szene: "gestehen" }] },
              { t: "Nichts mehr sagen.", tun: [
                { w: "bb", m: 3, t: "Na gut. Dann gehe ich eben." }, { weg: "bb" },
                { w: "dv", m: 0, t: "Sweetheart, dein Plakat liegt da oben. Ich kann jetzt nicht reden." },
                { szene: "t6" }
              ] }
            ] }
          ] },
          { t: "Nichts sagen.", tun: [
            { w: "bb", m: 3, t: "Na gut. Dann gehe ich eben." },
            { weg: "bb" },
            { w: "dv", m: 0, t: "Sweetheart, dein Plakat liegt da oben. Ich kann jetzt nicht reden." },
            { szene: "t6" }
          ] }
        ] }
      ],
      gestehen: GESTEHEN,

      /* ---------- Teil 6: Was die anderen sagen ---------- */
      t6: [
        { wenn: function (m) { return m.gestanden; }, dann: [{ szene: "t6holen" }] },
        { musik: "traurig" }, { licht: "tag" },
        { stadt: {
          ziel: "In der ganzen Stadt reden alle über das Bild. Geh durch die Stadt. Am Abend sitzt jemand an der Limmat.",
          start: [405, 780],
          punkte: [
            { id: "t6cc", wer: "cc", at: [868, 748], flip: true, name: "mit Charming Churro reden", t: [
              { w: "cc", m: 3, t: "Hast du gehört? Biscoff soll Dough Vincis Meisterwerk kaputt gemacht haben! Und dann einfach gegangen sein!" },
              { w: "cc", m: 3, t: "Er hat geweint, Darling. Ich habe es gesehen. Er hat so getan, als wäre ihm nur etwas ins Auge geflogen." },
              { w: "sh", p: "ab/sh-beschaemt", t: "(Sweetheart schaut auf seine Füsse.)" }
            ] },
            { id: "t6gs", wer: "gs", at: [690, 1010], name: "mit Gold Standard reden", t: [
              { w: "gs", m: 3, t: "Dough Vinci hat gesagt, das Fest ist für ihn gelaufen. Ohne sein Meisterwerk hängt er gar nichts auf." },
              { w: "gs", m: 0, t: "Ich habe Plakat Nummer drei von meiner Liste gestrichen. Deines. Dough Vinci wollte niemanden mehr ins Atelier lassen." }
            ] },
            { id: "t6cn", wer: "cn", at: [560, 432], flip: true, name: "mit Choc Noir reden", t: [
              { w: "cn", m: 0, t: "Ich ermittle. Der Fall «Sternennacht». Beweisstück eins: blaue und grüne Farbe." },
              { w: "cn", m: 0, t: "Beweisstück zwei: An Biscoffs Tasse ist keine Farbe. Hm." },
              { w: "cn", m: 2, t: "Beweisstück drei … Sweetheart, warum ist an deinem Fuss blaue Farbe?" },
              { frage: "Was sagt Sweetheart?", wahl: [
                { t: "«Weil ich es war. Der Topf ist mir umgekippt.»", tun: [
                  { w: "cn", m: 0, t: "Das dachte ich mir. Danke, dass du es mir sagst. Jetzt fehlt nur noch einer, der es hören muss." },
                  { w: "cn", m: 0, t: "Ich komme mit. Ich stehe nur da und sehe streng aus." },
                  { setze: { spaet: true, mitCN: true } },
                  { szene: "gestehen" }
                ] },
                { t: "«Das ist … Farbe von meinem Plakat.»", tun: [
                  { w: "cn", m: 0, t: "Dein Plakat liegt noch im Atelier. Ein Detektiv notiert alles." },
                  { w: "*", t: "Choc Noir schreibt etwas in sein Heft. Er sagt nichts mehr. Das ist fast schlimmer." },
                  { setze: { luege: true } }
                ] }
              ] }
            ] },
            { id: "t6limmat", platz: "bootshaus", name: "zur Limmat gehen", ziel: true, wenn: function (m) { return m._v_t6cc || m._v_t6gs; }, t: [{ szene: "t7" }] }
          ],
          fertig: function () { return null; }
        } }
      ],
      t6holen: [
        { musik: "ruhig" }, { licht: "tag" },
        { stadt: {
          ziel: function (m) { var n = (m.schwamm ? 1 : 0) + (m.pinsel ? 1 : 0) + (m.firnis ? 1 : 0); return n < 3 ? "Hol für die Rettung: einen Schwamm (Café), einen feinen Pinsel (Museum) und Firnis (Werkstatt). " + n + " von 3." : "Alles beisammen! Bring es ins Atelier."; },
          start: [405, 780],
          punkte: [
            { id: "t6cafe", ort: "cafe", name: "ins Café gehen", t: [
              { ort: CAFE, licht: "tag" }, { leute: [{ wer: "gs", x: 520, flip: true }] }, { sx: 280 },
              { w: "gs", m: 2, t: "Ein Schwamm? Für ein Meisterwerk? Ich habe schon davon gehört. Die ganze Stadt redet davon." },
              { w: "gs", m: 0, t: function (m) { return m.spaet ? "Und dass zuerst Biscoff verdächtigt wurde. Gut, dass du es noch gesagt hast. Spät, aber gesagt." : "Und dass du es gleich gesagt hast. Weisst du, wie selten das ist? Ich hätte mich wahrscheinlich hinter einer Liste versteckt."; } },
              { w: "gs", m: 1, t: "Hier. Mein bester Schwamm. Er hat schon drei Torten gerettet." },
              { setze: { schwamm: true } }
            ] },
            { id: "t6museum", ort: "museum", name: "ins Museum gehen", t: [
              { ort: MUSEUM, licht: "tag" }, { leute: [{ wer: "cn", x: 540, flip: true }] }, { sx: 280 },
              { w: "cn", m: 0, t: "Ein feiner Pinsel aus der Restaurierwerkstatt. Ich leihe ihn dir. Gegen Quittung. Spass. Ohne Quittung." },
              { w: "cn", m: 1, t: function (m) { return m.mitCN ? "Du warst vorhin mutig. Ich habe streng ausgesehen, aber innen habe ich mitgezittert." : "Ehrlichkeit. Beweisstück eins für einen guten Freund."; } },
              { setze: { pinsel: true } }
            ] },
            { id: "t6werkstatt", ort: "werkstatt", name: "in die Werkstatt gehen", t: [
              { ort: WERKSTATT, licht: "tag" }, { leute: [{ wer: "bb", x: 540, b: 0, flip: true }] }, { sx: 280 },
              { w: "bb", m: 0, t: function (m) { return m.spaet ? "Firnis? Klar. Weisst du … für einen Moment habe ich fast selbst geglaubt, dass ich es war. Danke, dass du es gesagt hast." : "Firnis? Klar. Gut, dass du es gleich gesagt hast. Sonst hätte es bestimmt geheissen: Biscoff war's. Meine Tasse stand ja da."; } },
              { w: "bb", m: 1, t: "Und vorsichtig tragen. Nicht stolpern. Glaub mir, ich kenne mich aus mit Stolpern." },
              { setze: { firnis: true } }
            ] },
            { id: "t6atelier", ort: "atelier", name: "ins Atelier zurückgehen", ziel: true, wenn: function (m) { return m.schwamm && m.pinsel && m.firnis; }, t: [
              { ort: ATELIER, licht: "abend" }, { leute: [{ id: "leer", bild: "spiel/sh/ab/staffelei-leer.webp", x: 400, h: 230 }, { wer: "dv", x: 560, flip: true }] }, { sx: 260 },
              { w: "*", t: "Die Staffelei ist leer. Dough Vinci hat das Bild schon in die Restaurierwerkstatt gebracht." },
              { w: "dv", m: 0, t: "Du hast alles geholt? Auch den feinen Pinsel? Hm." },
              { w: "dv", m: 0, t: "Ich bin immer noch ein bisschen wütend. Aber nur noch ein bisschen. Komm heute Abend an die Limmat, wenn du magst." },
              { szene: "t7" }
            ] }
          ],
          fertig: function () { return null; }
        } }
      ],

      /* ---------- Teil 7: An der Limmat ---------- */
      t7: [
        { wenn: function (m) { return m.gestanden; }, dann: [{ szene: "t7dv" }] },
        { musik: "traurig" },
        { ort: PROMENADE, licht: "abend" },
        { leute: [{ id: "bbkiste", bild: KISTE, x: 560, h: 170 }] }, { sx: 330 },
        { w: "*", t: "Am Abend sitzt Biscoff allein an der Limmat. Sweetheart sieht ihn von weitem." },
        { w: "bb", m: 3, t: "Dough Vinci redet nicht mehr mit mir. Er glaubt, ich hätte sein Bild kaputt gemacht und sei dann einfach gegangen." },
        { wenn: function (m) { return m.luege; }, dann: [{ w: "bb", m: 3, t: "Und Choc Noir schaut mich so komisch an. Als wüsste er etwas." }] },
        { w: "sh", p: "ab/sh-traurig-herz", t: "(Sweetheart kann kaum atmen. Es ist, als würde ein Stein in seinem Bauch liegen.)" },
        { frage: "Was macht Sweetheart?", wahl: [
          { t: "«Biscoff … ich war es. Ich gehe jetzt zu Dough Vinci und sage es ihm.»", tun: [
            { w: "bb", m: 2, t: "Du? … Warum hast du nichts gesagt?" },
            { w: "sh", p: "entschuldigt", t: "Ich hatte Angst. Das ist keine gute Entschuldigung. Aber es ist die Wahrheit." },
            { w: "bb", m: 0, t: "… Ich komme mit." },
            { setze: { spaet: true, bbmit: true, abendGestehen: true } },
            { szene: "gestehen" }
          ] },
          { t: "Einen Brief an Dough Vinci schreiben.", tun: [
            { w: "*", t: "Sweetheart rennt nach Hause und setzt sich an seinen Tisch." },
            { spiel: "brief" },
            { w: "*", t: "Er schiebt den Brief unter der Ateliertür durch. Zehn Minuten später geht die Tür auf." },
            { setze: { spaet: true, brief: true, abendGestehen: true } },
            { szene: "gestehen" }
          ] },
          { t: "Nichts sagen und nach Hause gehen.", tun: [
            { w: "*", t: "Sweetheart sagt «Gute Nacht». Biscoff nickt nur." },
            { szene: "t8" }
          ] }
        ] }
      ],
      t7dv: [
        { musik: "ruhig" },
        { ort: PROMENADE, licht: "abend" }, { leute: [{ wer: "dv", x: 540, b: 0, flip: true }] }, { sx: 300 },
        { wenn: function (m) { return m.bbmit; }, dann: [{ stelle: { wer: "bb", x: 690, flip: true } }] },
        { w: "*", t: "An der Limmat ist es ruhig. Dough Vinci schaut aufs Wasser. Die Sterne gehen langsam auf." },
        { w: "dv", m: 0, t: "Weisst du, was komisch ist? Die echten Sterne sehen ein bisschen aus wie mein Fleck. Wirbelig." },
        { frage: "Was macht Sweetheart?", wahl: [
          { t: "Fragen: «Willst du darüber reden?»", tun: [
            { w: "dv", m: 3, t: "Ein bisschen. Ich hatte Angst, dass ich nie wieder so etwas Schönes male. Das hat mich so wütend gemacht." },
            { w: "sh", p: "hoert-zu", t: "Das verstehe ich. Du kannst es. Du hast es schon einmal gekonnt." },
            { wert: "mitgefuehl", warum: "Sweetheart hat gefragt, wie es Dough Vinci geht, statt nur an seine eigene Schuld zu denken." }
          ] },
          { t: "Einen Witz machen, damit er wieder lacht.", tun: [
            { w: "sh", p: "ab/sh-lacht-verlegen", t: "Weisst du, wie man einen grünen Mond nennt? … Einen Spinat-Mond." },
            { w: "dv", m: 0, t: "… Noch nicht, Sweetheart. Ich lache bald wieder. Aber noch nicht." },
            { w: "sh", p: "ab/sh-schaemt", t: "Okay. Dann bleibe ich einfach noch ein bisschen da." }
          ] },
          { t: "Sich einfach still daneben setzen.", tun: [
            { pose: "sitzt" },
            { w: "*", t: "Sweetheart setzt sich neben Dough Vinci auf die Mauer. Sie schauen zusammen aufs Wasser. Lange." },
            { w: "dv", m: 1, t: "… Danke. Das ist gerade genau richtig." },
            { pose: null },
            { wert: "geduld", warum: "Sweetheart hat Dough Vinci Zeit gelassen, wütend zu sein, ohne ihn zu drängen." }
          ] }
        ] },
        { wenn: function (m) { return m.spaet && !m.dvEntschuldigt; }, dann: [
          { stelle: { wer: "bb", x: 690, flip: true } },
          { w: "*", t: "Da kommt Biscoff den Weg entlang. Dough Vinci steht auf." },
          { w: "dv", m: 3, t: "Biscoff. Ich habe dich heute angeschrien. Ohne zu fragen. Das tut mir leid." },
          { w: "bb", m: 0, t: "Schon gut. Aber nächstes Mal fragst du zuerst, okay?" },
          { setze: { dvEntschuldigt: true } }
        ] },
        { w: "dv", m: 1, t: "Morgen früh in der Restaurierwerkstatt. Sei pünktlich. Und fass nichts an. Ausser das, was ich sage." },
        { szene: "t8" }
      ],

      /* ---------- Teil 8: Die Nacht ---------- */
      t8: [
        { musik: "nacht" },
        { ort: ZIMMER, licht: "nacht" }, { leute: [] }, { sx: 400 }, { pose: "besorgt" },
        { w: "*", t: function (m) { return m.gestanden ? "In der Nacht kann Sweetheart nicht gleich schlafen. In seinem Kopf drehen sich die Gedanken wie der Sternenhimmel." : "In der Nacht kann Sweetheart nicht schlafen. Er denkt an den grünen Mond. Und an Biscoff auf seiner Kiste."; } },
        { pose: null },
        { spiel: "gedanken" },
        { wenn: function (m) { return m.gestanden; }, dann: [
          { w: "sh", p: "denkt", t: "Ich habe es gesagt. Er war wütend. Und er hat trotzdem «morgen» gesagt." },
          { w: "*", t: "Irgendwann schläft Sweetheart ein. Er träumt von Sternen. Ein paar davon sind grün." },
          { setze: { tag2: true } },
          { szene: "t9" }
        ], sonst: [
          { w: "sh", p: "ab/sh-traurig-herz", t: "Es hat keiner gesehen. Und trotzdem weiss ich es. Ich." },
          { frage: "Am nächsten Morgen …", wahl: [
            { t: "… geht Sweetheart als Erstes ins Atelier.", tun: [
              { setze: { spaet: true, morgen: true, tag2: true } },
              { szene: "gestehen" }
            ] },
            { t: "… bleibt er im Bett und zieht die Decke über den Kopf.", tun: [
              { setze: { bett: true, tag2: true } },
              { szene: "t9" }
            ] }
          ] }
        ] }
      ],

      /* ---------- Teil 9: Das Bild retten ---------- */
      t9: [
        { wenn: function (m) { return m.bett && !m.gestanden; }, dann: [{ szene: "t9morgen" }] },
        { musik: "froh" },
        { ort: RESTAURIERUNG, licht: "tag" }, { leute: [{ wer: "dv", x: 540, flip: true }] }, { sx: 260 },
        { wenn: function (m) { return m.mitCN; }, dann: [{ stelle: { wer: "cn", x: 690, flip: true } }] },
        { w: "dv", m: 1, t: "In der Restaurierwerkstatt retten sie sonst die alten Meister. Heute retten wir mich." },
        { wenn: function (m) { return m.schwamm; }, dann: [{ w: "dv", m: 1, t: "Mit Gold Standards Torten-Schwamm und Choc Noirs feinem Pinsel. Und mit Biscoffs Firnis, damit es glänzt." }] },
        { spiel: "retten" },
        { w: "*", t: "Fast alles ist wieder wie vorher. Nur in einer Ecke bleibt ein kleiner blau-grüner Wirbel." },
        { w: "dv", m: 2, t: "Weisst du was? Der bleibt. Ich nenne ihn: «Der Moment, in dem Sweetheart ehrlich war.»" },
        { w: "sh", p: "erroetet", t: "Das ist … ein sehr langer Name für einen Fleck." },
        { w: "dv", m: 1, t: "Grosse Kunst hat lange Namen." },
        { wert: "verantwortung", warum: "Sweetheart hat nicht nur gesagt, was passiert ist. Er hat geholfen, es wieder in Ordnung zu bringen." },
        { szene: "t10" }
      ],
      /* stayed in bed: one more chance on the way past the atelier */
      t9morgen: [
        { musik: "traurig" }, { licht: "tag" },
        { stadt: {
          ziel: "Ein neuer Morgen. Der Weg zum Festplatz führt am Atelier vorbei.",
          start: [640, 1190],
          punkte: [
            { id: "t9bb", bild: KISTE, at: [522, 958], h: 78, name: "zu Biscoff gehen", t: [
              { w: "bb", m: 3, t: "Morgen. Ich gehe heute nicht zum Fest. Alle schauen mich so an." },
              { w: "sh", p: "ab/sh-traurig-herz", t: "(Das Herz in Sweethearts Händen fühlt sich schwer an.)" }
            ] },
            { id: "t9atelier", ort: "atelier", name: "an der Ateliertür stehen bleiben", ziel: true, t: [
              { w: "*", t: "Sweetheart steht vor der Ateliertür. Drinnen hört man leises Kratzen. Dough Vinci versucht allein, sein Bild zu retten." },
              { frage: "Was macht Sweetheart?", wahl: [
                { t: "Anklopfen. Jetzt oder nie.", tun: [
                  { setze: { spaet: true, morgen: true } },
                  { wert: "mut", warum: "Nach einer ganzen Nacht mit dem Geheimnis hat Sweetheart doch noch angeklopft. Es war schwer. Er hat es trotzdem getan." },
                  { szene: "gestehen" }
                ] },
                { t: "Weitergehen.", tun: [
                  { setze: { nie: true } }, { merke: { nichtich: "nie" } },
                  { w: "*", t: "Sweetheart geht weiter. Das Geheimnis bleibt. Es wird nicht leichter, nur leiser." },
                  { w: "*", t: "Vielleicht findet Sweetheart später noch den Mut. Manche Türen bleiben eine Weile offen." },
                  { szene: "schluss" }
                ] }
              ] }
            ] }
          ],
          fertig: function () { return null; }
        } }
      ],

      /* ---------- Teil 10: Ein Fleck mit Namen ---------- */
      t10: [
        { musik: "froh" }, { licht: "tag" },
        { folgen: function (m) { return m.bbmit || m.spaet ? ["dv", "bb"] : ["dv"]; } },
        { stadt: {
          ziel: "Dough Vinci hängt sein Bild im Kunstmuseum auf. Für das Fest. Geh mit.",
          start: [452, 470],
          punkte: [
            { id: "t10cc", wer: "cc", at: [868, 748], flip: true, name: "Charming Churro holen", t: [
              { w: "cc", m: 1, t: "Das Bild ist gerettet? Darling, das muss ich sehen! Und dein Plakat endlich auch!" }
            ] },
            { id: "t10museum", ort: "museum", name: "ins Museum gehen", ziel: true, t: [{ szene: "t10b" }] }
          ],
          fertig: function () { return null; }
        } }
      ],
      t10b: [
        { musik: "fest" },
        { ort: MUSEUM, licht: "tag" },
        { leute: [rahmenBild("bild", BILD, 400, 70, 230), { wer: "dv", x: 560, b: 1, flip: true }, { wer: "cc", x: 660, flip: true }] }, { sx: 220 },
        { wenn: function (m) { return m.bbmit || m.spaet; }, dann: [{ stelle: { wer: "bb", x: 120 } }] },
        { wenn: function (m) { return m.mitCN; }, dann: [{ stelle: { wer: "cn", x: 740, flip: true } }] },
        { w: "*", t: "Im Kunstmuseum hängt die Sternennacht über der Limmat. Unten rechts: ein kleiner blau-grüner Wirbel. Daneben ein Schild." },
        { w: "*", t: "«Der Moment, in dem Sweetheart ehrlich war. Farbe, Mut und ein umgekippter Topf.»" },
        { w: "cc", m: 1, t: "Darling, du bist jetzt ein Kunstwerk! Also, ein Teil davon." },
        { wenn: function (m) { return m.spaet; }, dann: [
          { w: "bb", m: 1, t: "Und ich bin der, der den Kaffee gebracht hat. Das sollte auch auf dem Schild stehen." },
          { w: "dv", m: 1, t: "Nächstes Bild, Biscoff. Versprochen. «Der Kaffee, der fast verdächtig war.»" }
        ] },
        { w: "dv", m: 0, t: "Und Sweetheart: Dein Plakat. Es lag die ganze Zeit oben auf dem Regal. Ein Herz mit Sternen." },
        { w: "sh", p: "jubelt", t: "Das hätte ich fast vergessen!" },
        { szene: "augen" }
      ],
      augen: [
        { musik: "ruhig" },
        { augen: {
          titel: "Was ging in den anderen vor?",
          seiten: [
            ["dv", 3, function (m) { return m.spaet ? "Ich war so sicher, dass es Biscoff war. Ich habe gar nicht nachgefragt. Das ärgert mich jetzt fast mehr als der Fleck." : "Zuerst wollte ich nur schreien. Dann habe ich gemerkt: Er hätte einfach gehen können. Ist er aber nicht."; }],
            ["bb", function (m) { return m.spaet ? 3 : 0; }, function (m) { return m.spaet ? "Ich wurde für etwas beschuldigt, das ich nicht gemacht habe. Das Schlimmste war: Fast hätte ich selbst geglaubt, dass ich es war." : "Ich habe meine Tasse im Atelier vergessen. Gut, dass Sweetheart gleich alles gesagt hat. Sonst hätte es bestimmt geheissen: Biscoff war's."; }],
            ["cn", 0, function (m) { return m.luege ? "Ich hatte die Farbe an seinem Fuss gesehen. Ich habe nichts gesagt, weil ich wollte, dass er es selbst sagt. Das war vielleicht auch nicht ganz richtig." : "Die Wahrheit kommt fast immer heraus. Es ist schöner, wenn sie jemand mitbringt, statt dass man sie findet."; }],
            ["sh", "denkt", function (m) { return m.spaet ? "Mit dem Geheimnis ist alles schwerer geworden, nicht leichter. Die Wahrheit zu sagen war schrecklich. Und danach war es leichter." : "Ich hatte Angst, dass er mich nicht mehr mag. Er war wütend. Und er mag mich trotzdem."; }]
          ],
          schluss: "Ehrlich sein macht nicht alles wieder gut. Aber es ist der Anfang davon."
        } },
        { szene: "schluss" }
      ],

      schluss: [
        { wenn: function (m) { return m.nie; }, dann: [{ musik: "ruhig" }], sonst: [{ musik: "fest" }] },
        { tagebuch: {
          text: function (m) {
            if (m.nie) return "Heute ist mir im Atelier ein Farbtopf umgekippt. Keiner hat es gesehen, und Biscoff wurde beschuldigt. Ich habe nichts gesagt. Heute Morgen bin ich am Atelier vorbeigegangen. Das Geheimnis liegt jetzt wie ein Stein in meinem Bauch. Vielleicht finde ich morgen den Mut.";
            if (m.spaet) return "Gestern habe ich im Atelier aus Versehen Dough Vincis Bild kaputt gemacht. Zuerst habe ich geschwiegen, und Biscoff hat den Ärger bekommen. Dann habe ich es doch gesagt. Dough Vinci war wütend. Aber zusammen haben wir das Bild gerettet, und jetzt hängt es im Museum.";
            return "Gestern hatte ich ziemlich Angst, die Wahrheit zu sagen. Ich dachte, Dough Vinci würde mich danach nicht mehr mögen. Er war tatsächlich wütend. Aber heute haben wir zusammen das Bild gerettet. Ein kleiner Fleck ist geblieben. Er hat jetzt einen Namen.";
          },
          auswahl: [
            "Man kann Angst haben und trotzdem ehrlich sein.",
            "Freunde dürfen auch einmal wütend aufeinander sein.",
            "Ein Fehler muss nicht das Ende einer Freundschaft sein.",
            "Eine Entschuldigung ist manchmal erst der Anfang.",
            "Ein Geheimnis wird nicht leichter, wenn man es versteckt."
          ]
        } },
        { ende: 1 }
      ]
    }
  });
})();
