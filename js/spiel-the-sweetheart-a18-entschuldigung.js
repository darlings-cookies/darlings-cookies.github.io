/* =====================================================================
   Sweethearts Abenteuer – Kapitel 18: «Entschuldigung reicht nicht immer»
   Responsibility · real repair · boundaries. Dough Vinci keeps borrowing
   Sweetheart's coloured pencils (a present from his Grosi) and brings them
   back broken. Every time he says «Sorry!» – and every time it happens
   again. Ten parts, all over the town. The format of this file (teile,
   stadt, folgen …) is explained at the top of js/spiel-the-sweetheart-abenteuer.js.

   Remembered for other adventures (g = D.merk):
     g.entschuldigung = "schongut" | "grenze" | "fragen" | "wut" | "verstecken"
                        (Sweetheart's first answer to the third «Sorry»)
     g.entschuldigung_ende = "verzeihen" | "zeit" | "nie"
                        (what he decided after Dough Vinci's real apology)
     g.entschuldigung_grenze = true (Sweetheart said clearly what he needs;
                        every path gets there in the end)
   Refers to: g.draussen_repariert (Kapitel 2), g.nichtich (Kapitel 3).
   Herzenskompass: selbstachtung, ehrlichkeit, verantwortung, vergebung, geduld, mut, verstaendnis.
   ===================================================================== */
(function () {
  "use strict";
  var AB = window.SH_ABENTEUER;
  if (!AB) return;

  var ZIMMER = "spiel/sh/ort-zimmer.webp", ATELIER = "spiel/cn/ort-atelier.webp", WERKSTATT = "spiel/cn/ort-werkstatt.webp";
  var CAFE = "spiel/gs/ort-cafe.webp", THEATER = "spiel/sh/ort-theater.webp", PROMENADE = "spiel/sh/ort-promenade.webp";
  var FLOHMARKT = "spiel/sh/ab/ort-flohmarkt-schleifen.webp", CAFEECKE = "spiel/sh/ab/ort-cafe-ecke.webp";
  function bildGerettet(g) { return g.nichtich === "sofort" || g.nichtich === "rat" || g.nichtich === "spaet"; }
  function streit(m) { return m.weg === "grenze" || m.weg === "wut"; }
  function zeilen(api, txt, x, y, breite, size, farbe, links) {
    var c = api.ctx, worte = String(txt).split(" "), line = "", yy = y;
    c.font = "700 " + size + "px Andika, Verdana, sans-serif";
    worte.forEach(function (w) {
      var test = line ? line + " " + w : w;
      if (c.measureText(test).width > breite && line) { api.text(line, x, yy, size, farbe || api.INK, false, links ? "left" : "center"); line = w; yy += size + 5; }
      else line = test;
    });
    if (line) api.text(line, x, yy, size, farbe || api.INK, false, links ? "left" : "center");
    return yy;
  }
  function stift(c, x, y, h, farbe, ink, kaputt) {          // a coloured pencil standing upright, tip up
    var w = 30;
    if (kaputt) {
      c.save(); c.translate(x, y - h * 0.32); c.rotate(-0.35);
      c.fillStyle = farbe; c.fillRect(-w / 2, -h * 0.25, w, h * 0.25); c.strokeStyle = ink; c.lineWidth = 3; c.strokeRect(-w / 2, -h * 0.25, w, h * 0.25);
      c.fillStyle = "#F3D7A6"; c.beginPath(); c.moveTo(-w / 2, -h * 0.25); c.lineTo(0, -h * 0.25 - 26); c.lineTo(w / 2, -h * 0.25); c.closePath(); c.fill(); c.stroke();
      c.restore();
      c.fillStyle = farbe; c.fillRect(x - w / 2, y - h * 0.55, w, h * 0.55); c.strokeStyle = ink; c.lineWidth = 3; c.strokeRect(x - w / 2, y - h * 0.55, w, h * 0.55);
      c.strokeStyle = ink; c.beginPath(); c.moveTo(x - w / 2, y - h * 0.55); c.lineTo(x - 4, y - h * 0.55 - 8); c.lineTo(x + 4, y - h * 0.55 + 4); c.lineTo(x + w / 2, y - h * 0.55 - 6); c.stroke();
      return;
    }
    c.fillStyle = farbe; c.fillRect(x - w / 2, y - h, w, h); c.strokeStyle = ink; c.lineWidth = 3; c.strokeRect(x - w / 2, y - h, w, h);
    c.fillStyle = "#F3D7A6"; c.beginPath(); c.moveTo(x - w / 2, y - h); c.lineTo(x, y - h - 30); c.lineTo(x + w / 2, y - h); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = farbe; c.beginPath(); c.moveTo(x - 6, y - h - 20); c.lineTo(x, y - h - 30); c.lineTo(x + 6, y - h - 20); c.closePath(); c.fill();
  }

  /* =====================================================================
     Small games
     ===================================================================== */

  /* ---------- Teil 1: Grosis Dose – put the pencils back in rainbow order ---------- */
  var STIFTE = [
    { name: "Rot", farbe: "#D6312E", kaputt: true }, { name: "Orange", farbe: "#EE8A2A" }, { name: "Grün", farbe: "#5FA548" },
    { name: "Hellblau", farbe: "#6EC3E8" }, { name: "Blau", farbe: "#2F5FB8" }, { name: "Lila", farbe: "#8C5BB5" }, { name: "Braun", farbe: "#8A5A36" }
  ];
  var dose = {
    pfeile: "lr",
    start: function (api) {
      var t = api.team;
      t.ord = [3, 0, 5, 1, 6, 2, 4]; t.sel = 0; t.hand = -1; t.fertig = false; t.zuege = 0;
      api.hinweis("← → einen Stift wählen. Leertaste: aufnehmen, dann bei einem anderen Platz ablegen (sie tauschen).");
    },
    taste: function (api, k) {
      var t = api.team, n = STIFTE.length;
      if (t.fertig) return;
      if (k === "left") t.sel = (t.sel + n - 1) % n;
      if (k === "right") t.sel = (t.sel + 1) % n;
      if (k !== "space") return;
      if (t.hand < 0) { t.hand = t.sel; return; }
      var a = t.ord[t.hand]; t.ord[t.hand] = t.ord[t.sel]; t.ord[t.sel] = a; t.hand = -1; t.zuege++;
      if (t.ord.every(function (v, i) { return v === i; })) { t.fertig = true; api.hinweis("Wie ein Regenbogen. Aber da fehlt doch einer …"); setTimeout(function () { api.fertig({ zuege: t.zuege }); }, 2200); }
    },
    tippen: function (api, x, y) {
      if (y < 200 || y > 520) return;
      var i = Math.max(0, Math.min(STIFTE.length - 1, Math.floor((x - 120) / 80)));
      api.team.sel = i; dose.taste(api, "space");
    },
    zeichne: function (api, now) {
      var c = api.ctx, t = api.team;
      api.raum(ZIMMER, "tag");
      c.fillStyle = "rgba(58,29,18,0.45)"; c.fillRect(0, 0, api.W, api.H);
      api.box(110, 26, 580, 82, 16, "#FFF6E1", 4);
      api.text("Grosis Stiftdose", 400, 52, 23, api.INK, true);
      api.text("Grosi hat die Farben wie einen Regenbogen sortiert. Bring sie wieder in Ordnung.", 400, 86, 14, api.INK);
      // the lid with Grosi's colour dots
      api.box(150, 128, 500, 52, 14, "#F6E2C0", 3);
      api.text("Deckel:", 196, 154, 13, api.INK);
      var dots = ["#D6312E", "#EE8A2A", null, "#5FA548", "#6EC3E8", "#2F5FB8", "#8C5BB5", "#8A5A36"];
      dots.forEach(function (f, i) {
        var x = 250 + i * 50;
        c.beginPath(); c.arc(x, 154, 14, 0, Math.PI * 2); c.fillStyle = f || "#FFFDF6"; c.fill(); c.strokeStyle = api.INK; c.lineWidth = 2; c.stroke();
        if (!f) api.text(t.fertig ? "?" : "", x, 155, 16, api.INK, true);
        if (!f && !t.fertig) { c.fillStyle = "#F2D046"; c.beginPath(); c.arc(x, 154, 14, 0, Math.PI * 2); c.fill(); c.stroke(); }
      });
      // the open tin
      api.box(100, 470, 600, 70, 14, "#C9A24F", 4);
      t.ord.forEach(function (s, i) {
        var x = 160 + i * 80, y = 480 - (t.hand === i ? 24 : 0), st = STIFTE[s];
        if (t.sel === i) { c.strokeStyle = "#F2B632"; c.lineWidth = 5; api.rr(c, x - 30, 220, 60, 290, 12); c.stroke(); }
        stift(c, x, y, 220, st.farbe, api.INK, st.kaputt);
      });
      if (t.fertig) {
        api.box(180, 548, 440, 44, 14, "#FBD6CF", 3);
        api.text("Der gelbe Stift fehlt. Und der rote ist zerbrochen.", 400, 570, 15, api.INK);
      } else api.text(t.hand >= 0 ? "Wohin soll dieser Stift?" : "Wie auf dem Deckel: zuerst Rot, dann Orange … bis Braun.", 400, 570, 15, "#FFF6E1");
    },
    auto: function (api) { var t = api.team; t.ord = [0, 1, 2, 3, 4, 5, 6]; t.fertig = true; setTimeout(function () { api.fertig({ zuege: 0 }); }, 300); }
  };

  /* ---------- Teil 6: catching a real apology ---------- */
  var ECHT = [
    { t: "Ich habe deine Stifte genommen, ohne zu fragen. Dreimal.", teil: "Sagen, was passiert ist" },
    { t: "Die Stifte sind von deiner Grosi. Darum tut es doppelt weh.", teil: "Verstehen, wie es ihm geht" },
    { t: "Ich kaufe dir einen neuen roten Stift. Von meinem Sackgeld.", teil: "Wiedergutmachen" },
    { t: "Ab jetzt frage ich zuerst. Und ich bringe sie am gleichen Tag zurück.", teil: "Es nächstes Mal anders machen" }
  ];
  var FLOSKEL = [
    { t: "Sorry, aber Kunst braucht Opfer!", dv: "Hmm. Das klingt eher nach einer Ausrede." },
    { t: "Ist doch nur ein Stift.", dv: "Für mich vielleicht. Für Sweetheart nicht." },
    { t: "Sorry halt.", dv: "Das habe ich schon dreimal gesagt. Hat nichts geändert." },
    { t: "Ich habe doch schon Sorry gesagt!", dv: "Ja. Genau das ist ja das Problem." },
    { t: "Tut mir leid, dass DU dich ärgerst.", dv: "Moment. Da ist ja Sweetheart schuld. Das stimmt nicht." },
    { t: "Du hättest sie ja verstecken können.", dv: "Uff. Das war jetzt gemein von mir." }
  ];
  var FOLGE = ["f0", "e0", "f1", "e1", "f2", "e2", "f3", "e3", "f4", "f5"];
  var SPUR = [110, 280, 450], SPEED = 95, KW = 150, KH = 104;
  function naechste(t) {
    var guard = 0;
    while (guard++ < 40) {
      var id = FOLGE[t.i % FOLGE.length]; t.i++;
      if (id.charAt(0) === "e" && t.drin[Number(id.charAt(1))]) continue;
      return { id: id, spur: [1, 0, 2, 1, 2, 0, 1, 2][t.n++ % 8], y: 92 };
    }
    return null;
  }
  var fangen = {
    pfeile: "lr",
    start: function (api) {
      var t = api.team;
      t.korb = 1; t.drin = [false, false, false, false]; t.i = 0; t.n = 0; t.karte = naechste(t); t.last = 0; t.sagt = null; t.fertig = false; t.pause = 0;
      api.hinweis("← → Sweetheart bewegen. Fang die Teile einer echten Entschuldigung. Leere Floskeln lässt du fallen.");
    },
    taste: function (api, k) {
      var t = api.team;
      if (k === "left") t.korb = Math.max(0, t.korb - 1);
      if (k === "right") t.korb = Math.min(2, t.korb + 1);
    },
    tippen: function (api, x) {
      var t = api.team, best = 0, bd = 999;
      SPUR.forEach(function (sx, i) { var d = Math.abs(sx - x); if (d < bd) { bd = d; best = i; } });
      if (x < 560) t.korb = best;
    },
    zeichne: function (api, now) {
      var c = api.ctx, t = api.team, dt = t.last ? Math.min(0.05, (now - t.last) / 1000) : 0;
      t.last = now;
      api.raum(ATELIER, "tag");
      c.fillStyle = "rgba(255,246,225,0.55)"; c.fillRect(0, 0, api.W, api.H);
      api.box(24, 12, 752, 58, 16, "#FFF6E1", 4);
      api.text("Mehr als Sorry", 400, 32, 21, api.INK, true);
      api.text("Dough Vinci übt eine echte Entschuldigung. Hilf ihm, die richtigen Teile zu fangen.", 400, 56, 14, api.INK);
      api.box(566, 84, 214, 500, 16, "#FFFDF6", 3);
      api.text("Eine echte Entschuldigung", 673, 104, 14, "#C5604F");
      ECHT.forEach(function (e, i) {
        var y = 124 + i * 112;
        api.box(578, y, 190, 100, 12, t.drin[i] ? "#E2F1D2" : "#F3EBDD", 2);
        api.text((i + 1) + ". " + e.teil, 673, y + 14, 11, "#8C4A6B");
        if (t.drin[i]) zeilen(api, e.t, 673, y + 36, 174, 12);
        else api.text("?", 673, y + 58, 26, "rgba(58,29,18,0.35)", true);
      });
      if (!t.fertig && t.pause <= now) {
        if (!t.karte) t.karte = naechste(t);
        var k = t.karte;
        if (k) {
          k.y += SPEED * dt;
          var echt = k.id.charAt(0) === "e", d = echt ? ECHT[Number(k.id.charAt(1))] : FLOSKEL[Number(k.id.charAt(1))], kx = SPUR[k.spur];
          api.box(kx - KW / 2, k.y, KW, KH, 12, "#FFF6E1", 3);
          c.fillStyle = "#F59AB5"; c.beginPath(); c.arc(kx - KW / 2 + 14, k.y + 14, 6, 0, Math.PI * 2); c.fill();
          zeilen(api, "«" + d.t + "»", kx, k.y + 22, KW - 20, 12);
          if (k.y + KH >= 452) {
            if (k.spur === t.korb) {
              if (echt) { t.drin[Number(k.id.charAt(1))] = true; t.sagt = ["dv", 1, "Ja! Das gehört dazu."]; }
              else t.sagt = ["dv", 2, d.dv];
            } else if (echt) t.sagt = ["dv", 3, "Oh, das war ein wichtiges Stück. Es kommt bestimmt nochmal."];
            t.karte = null; t.pause = now + 700;
            if (t.drin.every(function (x) { return x; })) { t.fertig = true; t.sagt = ["dv", 1, "Vier Teile. Jetzt ist es eine echte Entschuldigung. Glaube ich."]; setTimeout(function () { api.fertig(true); }, 2200); }
          }
        }
      }
      api.box(30, 548, 520, 8, 4, "#B9824E", 0);
      SPUR.forEach(function (sx, i) { c.fillStyle = i === t.korb ? "rgba(242,182,50,0.35)" : "rgba(58,29,18,0.08)"; c.fillRect(sx - KW / 2, 450, KW, 98); });
      api.sh("traegt", SPUR[t.korb], 552, 104, false);
      if (t.sagt) {
        api.box(30, 82, 280, 74, 14, "#FFF6E1", 3);
        api.kopf("dv", t.sagt[1], 64, 150, 62);
        zeilen(api, t.sagt[2], 104, 104, 196, 12, api.INK, true);
      }
    },
    auto: function (api) { var t = api.team; t.drin = [true, true, true, true]; t.fertig = true; setTimeout(function () { api.fertig(true); }, 300); }
  };

  /* ---------- Teil 8: Das richtige Rot (at the flea market) ---------- */
  var ROTE = [
    { farbe: "#E8562A", sagt: "Zu orange. Grosis Rot ist eher wie eine Erdbeere." },
    { farbe: "#A51F2A", sagt: "Zu dunkel. Das ist eher Kirschsaft." },
    { farbe: "#E8707C", sagt: "Zu rosa. Hübsch, aber nicht Grosis Rot." },
    { farbe: "#D6312E", sagt: null },
    { farbe: "#B93A62", sagt: "Da ist zu viel Lila drin." },
    { farbe: "#F25A47", sagt: "Fast! Aber ein bisschen zu hell." }
  ];
  var rot = {
    pfeile: "lr",
    start: function (api) {
      var t = api.team;
      t.sel = 0; t.falsch = 0; t.sagt = "Halte den kaputten Stift neben die neuen. Welcher ist genau Grosis Rot?"; t.fertig = false; t.weg = {};
      api.hinweis("← → einen Stift wählen. Leertaste: neben Grosis Stift halten.");
    },
    taste: function (api, k) {
      var t = api.team;
      if (t.fertig) return;
      if (k === "left") t.sel = (t.sel + 5) % 6;
      if (k === "right") t.sel = (t.sel + 1) % 6;
      if (k !== "space") return;
      var r = ROTE[t.sel];
      if (!r.sagt) { t.fertig = true; t.sagt = "Genau dieses Rot! Wie eine Erdbeere im Juni."; setTimeout(function () { api.fertig({ falsch: t.falsch }); }, 2000); }
      else { t.falsch++; t.weg[t.sel] = true; t.sagt = r.sagt; }
    },
    tippen: function (api, x, y) {
      if (y < 200 || y > 470) return;
      var i = Math.max(0, Math.min(5, Math.floor((x - 153) / 94)));
      api.team.sel = i; rot.taste(api, "space");
    },
    zeichne: function (api) {
      var c = api.ctx, t = api.team;
      api.raum(FLOHMARKT, "tag");
      c.fillStyle = "rgba(255,246,225,0.55)"; c.fillRect(0, 0, api.W, api.H);
      api.box(130, 18, 540, 62, 16, "#FFF6E1", 4);
      api.text("Das richtige Rot", 400, 40, 22, api.INK, true);
      api.text("Ein Stand voller Farbstifte. Nur einer hat Grosis Rot.", 400, 66, 14, api.INK);
      api.box(40, 120, 110, 110, 14, "#FFFDF6", 3);
      api.text("Grosis Stift", 95, 136, 12, api.INK);
      stift(c, 95, 222, 60, "#D6312E", api.INK, true);
      ROTE.forEach(function (r, i) {
        var x = 200 + i * 94, an = t.sel === i;
        if (an) { c.strokeStyle = "#F2B632"; c.lineWidth = 5; api.rr(c, x - 34, 190, 68, 290, 12); c.stroke(); }
        c.globalAlpha = t.weg[i] && !(t.fertig && !r.sagt) ? 0.45 : 1;
        stift(c, x, 460 - (an ? 14 : 0), 220, r.farbe, api.INK, false);
        c.globalAlpha = 1;
      });
      api.box(120, 500, 560, 70, 14, t.fertig ? "#E2F1D2" : "#FFF6E1", 3);
      api.kopf("dv", t.fertig ? 1 : 0, 162, 566, 58);
      zeilen(api, t.sagt, 420, 524, 440, 14);
    },
    auto: function (api) { var t = api.team; t.sel = 3; t.fertig = true; setTimeout(function () { api.fertig({ falsch: 0 }); }, 300); }
  };

  /* ---------- Teil 10: Ein Herz für Grosi – colour the card ---------- */
  var FARBEN = [
    { name: "Grosis Rot", farbe: "#D6312E" }, { name: "Rosa", farbe: "#F59AB5" }, { name: "Orange", farbe: "#EE8A2A" }, { name: "Gold", farbe: "#F2C14E" }
  ];
  var HX = 400, HY = 268, HR = 165;
  function herzPfad(c) {
    var r = HR;
    c.beginPath(); c.moveTo(HX, HY + r * 1.05);
    c.bezierCurveTo(HX - r * 1.55, HY + r * 0.05, HX - r * 0.95, HY - r * 1.15, HX, HY - r * 0.42);
    c.bezierCurveTo(HX + r * 0.95, HY - r * 1.15, HX + r * 1.55, HY + r * 0.05, HX, HY + r * 1.05); c.closePath();
  }
  function feldRect(i) {                                // 8 parts: 2 rows × 4 columns of the heart's box
    var bx = HX - HR * 1.25, by = HY - HR * 0.82, bw = HR * 2.5 / 4, bh = HR * 1.9 / 2;
    return [bx + (i % 4) * bw, by + Math.floor(i / 4) * bh, bw, bh];
  }
  var herz = {
    pfeile: "alle",
    start: function (api) {
      var t = api.team;
      t.feld = [null, null, null, null, null, null, null, null]; t.sel = 0; t.farbe = 0; t.fertig = false;
      api.hinweis("← → ein Stück vom Herz wählen. ↑ ↓ eine Farbe. Leertaste: ausmalen. Es gibt kein Falsch.");
    },
    taste: function (api, k) {
      var t = api.team;
      if (t.fertig) return;
      if (k === "left") t.sel = (t.sel + 7) % 8;
      if (k === "right") t.sel = (t.sel + 1) % 8;
      if (k === "up") t.farbe = (t.farbe + 3) % 4;
      if (k === "down") t.farbe = (t.farbe + 1) % 4;
      if (k !== "space") return;
      t.feld[t.sel] = FARBEN[t.farbe].farbe;
      var frei = t.feld.indexOf(null);
      if (frei < 0) { t.fertig = true; setTimeout(function () { api.fertig(true); }, 2200); }
      else t.sel = frei;
    },
    tippen: function (api, x, y) {
      var t = api.team;
      if (y > 500) { var f = Math.floor((x - 130) / 140); if (f >= 0 && f < 4) t.farbe = f; return; }
      for (var i = 0; i < 8; i++) { var r = feldRect(i); if (x >= r[0] && x <= r[0] + r[2] && y >= r[1] && y <= r[1] + r[3]) { t.sel = i; herz.taste(api, "space"); return; } }
    },
    zeichne: function (api, now) {
      var c = api.ctx, t = api.team;
      api.raum(ZIMMER, "abend");
      c.fillStyle = "rgba(58,29,18,0.4)"; c.fillRect(0, 0, api.W, api.H);
      api.box(150, 40, 500, 470, 18, "#FFFDF4", 4);
      api.text("Für Grosi", 400, 72, 24, "#C5604F", true);
      api.text(t.fertig ? "" : "← → ein Stück · ↑ ↓ eine Farbe · Leertaste: ausmalen", 400, 100, 13, api.INK);
      c.save(); herzPfad(c); c.clip();
      for (var i = 0; i < 8; i++) {
        var r = feldRect(i);
        c.fillStyle = t.feld[i] || (i % 2 ? "#FFF1E6" : "#FBE6DA"); c.fillRect(r[0], r[1], r[2] + 1, r[3] + 1);
        c.strokeStyle = "rgba(58,29,18,0.25)"; c.lineWidth = 2; c.strokeRect(r[0], r[1], r[2], r[3]);
      }
      if (!t.fertig) { var s = feldRect(t.sel); c.fillStyle = "rgba(242,182,50," + (0.35 + Math.sin(now / 200) * 0.15) + ")"; c.fillRect(s[0], s[1], s[2], s[3]); }
      c.restore();
      herzPfad(c); c.strokeStyle = api.INK; c.lineWidth = 5; c.stroke();
      FARBEN.forEach(function (f, i) {
        var x = 200 + i * 140, an = t.farbe === i;
        api.box(x - 60, 528, 120, 52, 14, f.farbe, an ? 6 : 2);
        api.text(f.name, x, 554, 13, i === 0 ? "#FFF6E1" : api.INK);
      });
      if (t.fertig) { api.box(250, 452, 300, 40, 12, "#8FB84E", 3); api.text("Das schönste Herz für Grosi!", 400, 472, 16, "#FFF6E1"); }
    },
    auto: function (api) { var t = api.team; t.feld = t.feld.map(function (x, i) { return FARBEN[i % 4].farbe; }); t.fertig = true; setTimeout(function () { api.fertig(true); }, 300); }
  };

  /* =====================================================================
     The story in ten parts
     ===================================================================== */
  AB.add({
    id: "entschuldigung", nr: 18, titel: "Entschuldigung reicht nicht immer",
    thema: "Verantwortung · Grenzen · echte Wiedergutmachung",
    frage: "Was ist ein «Sorry» wert, wenn es immer wieder passiert?",
    bild: ZIMMER, dauer: "etwa 45 Minuten · 10 Teile",
    text: "Dough Vinci leiht sich Sweethearts Farbstifte aus. Die Stifte sind ein Geschenk von Grosi. Zum dritten Mal kommen sie kaputt zurück. Und zum dritten Mal sagt Dough Vinci: «Sorry!»",
    start: "t1",
    teile: [
      { titel: "Grosis Stifte", zeit: "Morgen", szene: "t1", text: "Sweetheart will eine Karte für Grosi malen. Da klopft es." },
      { titel: "Was ist ein Sorry wert?", zeit: "Vormittag", szene: "t2", text: "Sweetheart braucht frische Luft. Und ein paar Meinungen." },
      { titel: "Die Antwort", zeit: "Mittag", szene: "t3", text: "Im Atelier wartet Dough Vinci auf eine Antwort." },
      { titel: "Ein Stein im Bauch", zeit: "Nachmittag", szene: "t4", text: "Eine Antwort hat Folgen. Manchmal andere, als man denkt." },
      { titel: "Wo ist der gelbe Stift?", zeit: "Nachmittag", szene: "t5", text: "Ein Stift fehlt immer noch. Die Spur führt quer durch die Stadt." },
      { titel: "Mehr als Sorry", zeit: "Abend", szene: "t6", text: "Wie geht eigentlich eine Entschuldigung, die wirklich etwas bedeutet?" },
      { titel: "Am Fluss", zeit: "Abend", szene: "t7", text: "Jetzt ist Sweetheart dran mit der Antwort." },
      { titel: "Das richtige Rot", zeit: "Am nächsten Morgen", szene: "t8", text: "Auf dem Flohmarkt gibt es tausend Stifte. Aber nur ein richtiges Rot." },
      { titel: "Bis sechs Uhr", zeit: "Eine Woche später", szene: "t9", text: "Hat sich wirklich etwas geändert?" },
      { titel: "Ein Herz für Grosi", zeit: "Abend", szene: "t10", text: "Die Karte für Grosi ist immer noch nicht fertig." }
    ],
    /* test paths: the answer in Teil 3 (then the hiding talk on path 4) and the answer in Teil 7 */
    auto: { "0": [0, 0], "1": [1, 1], "2": [2, 2], "3": [3, 0], "4": [4, 0, 1] },
    spiele: { dose: dose, fangen: fangen, rot: rot, herz: herz },
    szenen: {

      /* ---------- Teil 1: Grosis Stifte ---------- */
      t1: [
        { musik: "froh" },
        { ort: ZIMMER, licht: "tag" }, { leute: [] }, { sx: 330 }, { pose: "ab/sh-schreibt-tisch" },
        { w: "*", t: "Samstagmorgen. Sweetheart sitzt an seinem Tisch. Übermorgen hat Grosi Geburtstag." },
        { w: "sh", p: "ab/sh-schreibt-tisch", t: "Liebe Grosi … Und in die Mitte male ich ein grosses rotes Herz. Mit deinen Stiften." },
        { w: "*", t: "Das Herz ist schon zur Hälfte gemalt. Aber die Stiftdose ist leer. Dough Vinci hat sie. Schon wieder." },
        { pose: null },
        { w: "*", t: "Da klopft es. Dough Vinci steht in der Tür, mit der kleinen Blechdose in der Hand." },
        { leute: [{ wer: "dv", x: 620, b: 3, flip: true }] },
        { w: "dv", m: 1, t: "Hier, deine Stifte! Danke, Kumpel! Mein Bild ist der Hammer geworden." },
        { w: "dv", m: 3, t: "Ach so, der rote … ist ein bisschen … zweiteilig. Sorry! Ehrlich, sorry!" },
        { w: "dv", m: 1, t: "Darf ich sie morgen nochmal? Ich habe eine geniale Idee: ein Bild nur aus Herzen!" },
        { w: "sh", p: "verwirrt", t: "Ich … muss kurz überlegen." },
        { w: "dv", m: 0, t: "Klar. Überleg in Ruhe. Ich bin im Atelier. Sag's mir bis Mittag!" },
        { weg: "dv" },
        { erkunden: {
          ziel: "Schau dir die Dose an. Und was sonst noch in deinem Zimmer liegt.",
          punkte: [
            { id: "t1dose", x: 330, name: "die Stifte einräumen", t: [
              { w: "*", t: "Auf dem Deckel steht in Grosis schöner Schrift: «Für schöne Briefe. Deine Grosi.» Die Stifte liegen wild durcheinander." },
              { spiel: "dose" },
              { w: "sh", p: "ab/sh-traurig-herz", t: "Der rote ist kaputt. Und der gelbe ist gar nicht mehr da." },
              { setze: { dose_kaputt: true } }
            ] },
            { id: "t1kalender", x: 150, name: "den Kalender ansehen", t: [
              { w: "*", t: "Am Kalender hat Sweetheart Kreuzchen gemacht. Montag: «Dough Vinci hat die Stifte.» Mittwoch: «Dough Vinci hat die Stifte.» Heute: «Dough Vinci hat die Stifte.»" },
              { w: "*", t: "Daneben steht klein: Montag – zwei Stifte ohne Spitze. «Sorry!» Mittwoch – der gelbe fehlt. «Oh, sorry, sorry!»" },
              { w: "sh", p: "denkt", t: "Dreimal Sorry. Und dreimal ist wieder etwas passiert." }
            ] },
            { id: "t1karte", x: 470, name: "die Karte für Grosi ansehen", t: [
              { w: "*", t: "Ein grosses Herz, nur halb ausgemalt. Daneben: «Ich hab dich so gern wie …» Weiter ist Sweetheart noch nicht gekommen." },
              { w: "sh", p: "besorgt", t: "Ich wollte das Herz heute fertig malen. Mit dem roten Stift." }
            ] },
            { id: "t1fenster", x: 640, name: "aus dem Fenster schauen", t: [
              { w: "*", t: "Unten auf der Strasse winkt Biscoff mit seiner Tasse. Weiter hinten tanzt Churro über den Platz. Die Stadt ist schon wach." },
              { w: "sh", p: "denkt", t: "Vielleicht hilft frische Luft beim Überlegen." }
            ] }
          ],
          fertig: function (m) { return m._v_t1dose && m._v_t1kalender && m._v_t1karte ? [
            { w: "sh", p: "denkt", t: "Bis Mittag soll ich ihm eine Antwort geben. Ich frage zuerst die anderen, was sie denken." },
            { szene: "t2" }
          ] : null; }
        } }
      ],

      /* ---------- Teil 2: Was ist ein Sorry wert? ---------- */
      t2: [
        { musik: "froh" }, { licht: "tag" },
        { stadt: {
          ziel: "Frag deine Freunde, was ein Sorry wert ist. Dann geh ins Atelier zu Dough Vinci.",
          start: [640, 1190],
          punkte: [
            { id: "t2bb", wer: "bb", at: [522, 958], b: 0, name: "mit Biscoff reden", t: [
              { w: "bb", m: 1, t: "Sorry? Oh, das kann ich. Ich habe letzte Woche dreimal Sorry zur gleichen Lampe gesagt." },
              { w: "bb", m: 3, t: "Sie ist trotzdem dreimal umgefallen. Weil ich sie immer wieder an den gleichen Rand gestellt habe." },
              { w: "sh", p: "denkt", t: "Und dann?" },
              { w: "bb", m: 0, t: "Dann habe ich sie in die Mitte gestellt. Seitdem muss ich nicht mehr Sorry sagen. Nur noch «Hallo, Lampe»." },
            ] },
            { id: "t2cc", wer: "cc", at: [868, 748], flip: true, name: "mit Charming Churro reden", t: [
              { w: "cc", m: 1, t: "Ein Sorry, Darling? Mit Augenaufschlag und einer kleinen Verbeugung zählt es doppelt!" },
              { w: "sh", p: "spricht", t: "Und wenn es danach wieder passiert?" },
              { w: "cc", m: 0, t: "Hmm. Dann zählt es … gar nicht mehr. Ein Sorry ist wie ein Applaus. Wenn man ihn für alles bekommt, bedeutet er nichts." }
            ] },
            { id: "t2gs", wer: "gs", at: [700, 1090], name: "mit Gold Standard reden", t: [
              { w: "gs", m: 1, t: "Ich sage fast nie Sorry. Ich mache nämlich keine Fehler. Ich habe eine Liste." },
              { w: "gs", m: 0, t: "… Gut, einmal. Da habe ich Biscoffs Geburtstag vergessen. Ich habe Sorry gesagt UND einen Kuchen gebacken. Mit drei Schichten." },
              { w: "sh", p: "hoert-zu", t: "Also ist ein Sorry mehr, wenn danach etwas passiert?" },
              { w: "gs", m: 1, t: "Genau. Sorry ist der Anfang. Der Kuchen ist der Rest." }
            ] },
            { id: "t2cn", wer: "cn", at: [560, 432], flip: true, name: "mit Choc Noir reden", t: [
              { w: "cn", m: 0, t: "Ich ermittle gerade. Fall: Grosis Stifte. Beweislage: drei Sorrys, ein kaputter Stift, ein verschwundener." },
              { w: "cn", m: 0, t: "Mein Schluss: Die Sorrys stimmen. Aber sie ändern nichts. Das ist wie ein Schloss ohne Schlüssel." },
              { w: "sh", p: "denkt", t: "Woher weisst du das alles?" },
              { w: "cn", m: 1, t: "Dein Kalender hängt am Fenster. Ich bin Detektiv. Ich schaue durch Fenster. Also … beruflich." }
            ] },
            { id: "t2atelier", ort: "atelier", name: "ins Atelier gehen", ziel: true, wenn: function (m) { return [m._v_t2bb, m._v_t2cc, m._v_t2gs, m._v_t2cn].filter(Boolean).length >= 2; }, t: [{ szene: "t3" }] }
          ],
          fertig: function () { return null; }
        } }
      ],

      /* ---------- Teil 3: Die Antwort ---------- */
      t3: [
        { musik: "spannend" },
        { ort: ATELIER, licht: "tag" }, { leute: [{ wer: "dv", x: 540, b: 3, flip: true }, { wer: "bb", x: 700, b: 2 }] }, { sx: 280 },
        { w: "*", t: "Dough Vincis Atelier. Überall Farbe. In der Ecke trinkt Biscoff Kaffee, weil er hier «den besten Stuhl der Stadt» gefunden hat." },
        { w: "dv", m: 1, t: "Da bist du ja! Also? Morgen nochmal? Bitte, bitte! Mit Sorry obendrauf." },
        { inneres: {
          frage: "Dough Vinci wartet. Er hat ja Sorry gesagt.",
          gedanken: [
            { name: "Ärger", farbe: "#C5604F", t: "Dreimal! Und er tut so, als wäre nichts." },
            { name: "Traurigkeit", farbe: "#749CBE", t: "Das sind Grosis Stifte. Die kann man nicht einfach neu kaufen." },
            { name: "Freundschaft", farbe: "#E08A4A", t: "Ich mag Dough Vinci. Er meint es nicht böse. Er vergisst einfach alles, wenn er eine Idee hat." },
            { name: "Angst vor Streit", farbe: "#A68A64", t: "Wenn ich Nein sage, ist er vielleicht beleidigt. Dann ist alles kompliziert." },
            { name: "Erinnerung", farbe: "#86A47C", t: function (m, g) { return g.draussen_repariert ? "Als ich mich bei Biscoff entschuldigt habe, habe ich danach mit ihm die Murmelbahn gebaut. Erst dann hat es sich echt angefühlt." : bildGerettet(g) ? "Als ich Dough Vincis Bild umgeworfen habe, habe ich danach geholfen, es zu retten. Ein Sorry allein hätte das Bild nicht geflickt." : "Gold Standard hat gesagt: Sorry ist der Anfang. Der Kuchen ist der Rest. Wo ist hier der Kuchen?"; } }
          ],
          schluss: "Wütend sein ist erlaubt. Seinen Freund mögen auch. Beides gleichzeitig. Die Frage ist: Was braucht Sweetheart jetzt?"
        } },
        { frage: "Was sagt Sweetheart?", wahl: [
          { t: "«Schon gut. Nimm sie ruhig wieder.»", tun: [
            { setze: { weg: "schongut" } }, { merke: { entschuldigung: "schongut" } },
            { w: "sh", p: "erroetet", t: "Schon gut. Nimm sie ruhig wieder." },
            { w: "dv", m: 1, t: "Du bist der Beste! Ich hole sie heute Abend!" },
            { w: "bb", m: 2, t: "(Biscoff schaut Sweetheart über den Tassenrand an. Er sagt nichts.)" },
            { szene: "t4" }
          ] },
          { t: "«Nein. Diesmal reicht ein Sorry nicht.»", tun: [
            { setze: { weg: "grenze" } }, { merke: { entschuldigung: "grenze" } },
            { w: "sh", p: "mutig", t: "Nein. Diesmal reicht ein Sorry nicht." },
            { w: "dv", m: 3, t: "Aber … ich habe doch Sorry gesagt!" },
            { w: "sh", p: "spricht", t: "Ja. Dreimal. Und dreimal ist es wieder passiert. Für mich heisst Sorry: Es passiert nicht wieder." },
            { w: "dv", m: 2, t: "Pff. Dann eben nicht. Ich male mein Herzbild halt mit Ketchup." },
            { w: "*", t: "Dough Vinci dreht sich zur Leinwand. Sweetheart geht hinaus. Sein Herz klopft. Aber es fühlt sich auch ein bisschen leichter an." },
            { szene: "t4" }
          ] },
          { t: "«Was willst du denn anders machen, damit es nicht wieder passiert?»", tun: [
            { setze: { weg: "fragen" } }, { merke: { entschuldigung: "fragen" } },
            { w: "sh", p: "spricht", t: "Was willst du denn anders machen, damit es nicht wieder passiert?" },
            { w: "dv", m: 3, t: "Anders? Ich … sage nochmal Sorry? Ganz laut?" },
            { w: "sh", p: "hoert-zu", t: "Das hast du schon dreimal gemacht." },
            { w: "dv", m: 2, t: "Oh. Stimmt. … Ich glaube, ich weiss gar nicht, wie eine Entschuldigung geht, die mehr ist als Sorry." },
            { w: "sh", p: "spricht", t: "Dann finden wir es zusammen heraus." },
            { szene: "t4" }
          ] },
          { t: "«Du bist echt ein Egoist!»", tun: [
            { setze: { weg: "wut" } }, { merke: { entschuldigung: "wut" } },
            { w: "sh", p: "mutig", t: "Du bist echt ein Egoist!" },
            { w: "dv", m: 2, t: "Ein EGOIST? Ich? Ich habe dir letzte Woche einen Hund gemalt!" },
            { w: "dv", m: 2, t: "Weisst du was? Behalt deine Stifte!" },
            { w: "bb", m: 2, t: "Oh. Dicke Luft. Ich trinke einfach sehr leise weiter." },
            { w: "*", t: "Sweetheart läuft hinaus. Die Tür knallt. Diesmal richtig." },
            { szene: "t4" }
          ] },
          { t: "«Ähm. Ich schaue morgen, ob ich sie finde.» (Und sie zu Hause verstecken.)", tun: [
            { setze: { weg: "verstecken" } }, { merke: { entschuldigung: "verstecken" } },
            { w: "sh", p: "erroetet", t: "Ähm. Ich schaue morgen, ob ich sie finde." },
            { w: "dv", m: 1, t: "Okay! Ich komme morgen früh vorbei!" },
            { w: "*", t: "Zu Hause schiebt Sweetheart die Dose ganz hinten unter sein Bett. Hinter die Wintersocken. Da sucht niemand." },
            { szene: "t4" }
          ] }
        ] }
      ],

      /* ---------- Teil 4: Ein Stein im Bauch ---------- */
      t4: [
        { musik: "spannend" },
        { folgen: function (m) { return m.weg === "fragen" ? ["dv"] : []; } },
        { wenn: function (m) { return m.weg === "schongut"; }, dann: [{ szene: "t4schongut" }] },
        { wenn: function (m) { return m.weg === "verstecken"; }, dann: [{ szene: "t4versteckt" }] },
        { licht: "tag" },
        { stadt: {
          ziel: function (m) { return m.weg === "fragen" ? "Geh mit Dough Vinci durch die Stadt. Sammelt Ideen, was eine echte Entschuldigung braucht." : "Sweetheart ist durcheinander. Rede mit jemandem. Dann zurück ins Atelier."; },
          start: [405, 740],
          punkte: [
            { id: "t4cc", wer: "cc", at: [868, 748], flip: true, name: "mit Charming Churro reden", t: [
              { wenn: function (m) { return streit(m); }, dann: [
                { w: "cc", m: 3, t: "Darling, Dough Vinci ist eben an mir vorbeigerannt. Mit Ketchupflasche. Er hat gesagt, du bist streng." },
                { w: "cc", m: 0, t: "Aber er hat dabei so traurig geguckt. Ich glaube, er ärgert sich mehr über sich als über dich." }
              ], sonst: [
                { w: "cc", m: 1, t: "Eine echte Entschuldigung? Die muss man üben, wie einen Tanz. Erst die Schritte, dann das Gefühl." },
                { w: "dv", m: 0, t: "Schritte? Bei einer Entschuldigung?" },
                { w: "cc", m: 1, t: "Schritt eins: sagen, was passiert ist. Den Rest findet ihr selbst heraus, Darlings." }
              ] }
            ] },
            { id: "t4cn", wer: "cn", at: [560, 432], flip: true, name: "mit Choc Noir reden", t: [
              { wenn: function (m) { return m.weg === "wut"; }, dann: [
                { w: "cn", m: 0, t: "Ich habe gehört, es gab ein lautes Wort. Egoist. Das Wort ist jetzt schon auf dem halben Festplatz." },
                { w: "sh", p: "besorgt", t: "Ich wollte es nicht sagen. Aber ich war so wütend." },
                { w: "cn", m: 0, t: "Wütend sein ist kein Verbrechen. Ein gemeines Wort ist ein kleines. Beides darf man aufklären." },
                { setze: { wort_bereut: true } }
              ], sonst: [
                { w: "cn", m: 0, t: function (m) { return m.weg === "grenze" ? "Du hast Nein gesagt. Das war mutig. Ein Nein ist manchmal wie eine Lupe: Danach sieht man klarer." : "Eine Entschuldigung? Fall eins: Wer war es? Fall zwei: Was ist kaputt? Fall drei: Wie macht man es wieder ganz?"; } },
                { w: "cn", m: 1, t: "Und noch etwas: Mir fehlt seit Mittwoch ein Beweisstück. Ein gelber Stift lag bei Biscoffs Werkstatt. Nur so." },
                { setze: { tipp_gelb: true } }
              ] }
            ] },
            { id: "t4gs", wer: "gs", at: [700, 1090], name: "mit Gold Standard reden", t: [
              { w: "gs", m: 0, t: function (m) { return streit(m) ? "Streit? Furchtbar. Laut meinem Plan streitet heute niemand. Aber gut, Pläne sind auch nicht alles." : "Ihr übt Entschuldigen? Ich habe eine Liste dazu. Natürlich."; } },
              { w: "gs", m: 1, t: "Eine gute Entschuldigung hat nicht nur Worte. Sie hat auch etwas zum Anfassen. Etwas, das man wieder ganz macht." }
            ] },
            { id: "t4atelier", ort: "atelier", name: "ins Atelier gehen", ziel: true, wenn: function (m) { return [m._v_t4cc, m._v_t4cn, m._v_t4gs].filter(Boolean).length >= 1; }, t: [{ szene: "t5" }] }
          ],
          fertig: function () { return null; }
        } }
      ],
      t4schongut: [
        { musik: "traurig" },
        { ort: ZIMMER, licht: "abend" }, { leute: [{ wer: "dv", x: 600, b: 1, flip: true }] }, { sx: 330 },
        { w: "*", t: "Am nächsten Abend. Dough Vinci bringt die Dose zurück." },
        { w: "dv", m: 3, t: "Also … der blaue ist irgendwie in meinem Herzbild verschwunden. Er ist jetzt ein Teil der Kunst. Sorry, sorry, sorry!" },
        { w: "sh", p: "erroetet", t: "Schon … gut." },
        { weg: "dv" },
        { w: "*", t: "Aber es ist nicht gut. Sweetheart merkt es im Bauch. Jedes «Schon gut» fühlt sich an wie ein kleiner Stein." },
        { w: "sh", p: "ab/sh-traurig-herz", t: "Ich habe Ja gesagt, obwohl ich Nein meinte. Jetzt weiss Dough Vinci gar nicht, dass es mir wehtut." },
        { w: "sh", p: "mutig", t: "Ich gehe zu ihm. Und diesmal sage ich, was wirklich los ist." },
        { setze: { ehrlich: true } },
        { szene: "t5" }
      ],
      t4versteckt: [
        { musik: "spannend" },
        { ort: ZIMMER, licht: "tag" }, { leute: [{ wer: "dv", x: 600, b: 0, flip: true }] }, { sx: 330 },
        { w: "dv", m: 0, t: "Guten Morgen! Und, hast du die Stifte gefunden?" },
        { w: "sh", p: "erroetet", t: "Ähm. Nein. Sie sind … verloren." },
        { w: "dv", m: 3, t: "Oh nein! Deine Grosi-Stifte? Das ist ja schrecklich! Komm, ich suche mit dir!" },
        { w: "*", t: "Dough Vinci kriecht durchs Zimmer. Unter den Tisch. Hinter den Schrank. Unter das Bett. Hinter die Wintersocken." },
        { w: "dv", m: 2, t: "… Da sind sie ja. Hinter den Socken. Komisch." },
        { w: "*", t: "Es wird sehr still im Zimmer." },
        { frage: "Was sagt Sweetheart jetzt?", wahl: [
          { t: "«Ich habe sie versteckt. Ich wollte nicht, dass du sie wieder nimmst.»", tun: [
            { w: "sh", p: "ab/sh-schaemt", t: "Ich habe sie versteckt. Ich wollte nicht, dass du sie wieder nimmst. Aber ich habe mich nicht getraut, es dir zu sagen." },
            { w: "dv", m: 2, t: "Du hast mich angelogen? … Wegen mir?" },
            { w: "sh", p: "spricht", t: "Ja. Das war nicht gut von mir. Aber dreimal kaputte Stifte war auch nicht gut von dir." },
            { w: "dv", m: 3, t: "… Okay. Das muss ich kurz verdauen. Komm mit ins Atelier. Da denke ich besser." }
          ] },
          { t: "«Keine Ahnung, wie die da hinkommen!»", tun: [
            { w: "sh", p: "verwirrt", t: "Keine Ahnung, wie die da hinkommen!" },
            { w: "dv", m: 3, t: "Sweetheart. Ich bin Künstler, kein Detektiv. Aber das sehe sogar ich." },
            { w: "*", t: "Sweetheart wird ganz rot. Lügen ist anstrengend. Viel anstrengender als die Wahrheit." },
            { w: "sh", p: "ab/sh-schaemt", t: "Okay. Ich habe sie versteckt. Weil du sie immer kaputt zurückbringst. Und ich habe mich nicht getraut, es zu sagen." },
            { w: "dv", m: 0, t: "… Komm mit ins Atelier. Ich muss über etwas nachdenken." }
          ] }
        ] },
        { setze: { ehrlich: true } },
        { szene: "t5" }
      ],

      /* ---------- Teil 5: Wo ist der gelbe Stift? ---------- */
      t5: [
        { musik: "ruhig" },
        { ort: ATELIER, licht: "tag" }, { leute: [{ wer: "dv", x: 520, b: 0, flip: true }] }, { sx: 280 },
        { wenn: function (m) { return m.weg === "grenze"; }, dann: [
          { w: "*", t: "Im Atelier hängt ein Bild aus Ketchup. Es riecht nach Pommes. Dough Vinci steht davor und schaut ziemlich unglücklich." },
          { w: "dv", m: 3, t: "Ketchup trocknet nicht. Und es zieht Fliegen an. Kunst ist manchmal schwer." },
          { w: "sh", p: "spricht", t: "Ich bin nicht gekommen, um zu streiten. Ich bin gekommen, weil du mein Freund bist. Aber mein Nein bleibt." },
          { w: "dv", m: 0, t: "… Okay. Du darfst Nein sagen. Ich hätte es nur gern nicht gehört." }
        ] },
        { wenn: function (m) { return m.weg === "wut"; }, dann: [
          { w: "dv", m: 2, t: "Ah. Der Mann, der mich Egoist genannt hat." },
          { w: "sh", p: "ab/sh-beschaemt", t: "Das Wort war gemein. Es tut mir leid. Aber wütend bin ich trotzdem. Und das darf ich dir sagen." },
          { w: "dv", m: 3, t: "… Fair. Ein bisschen Egoist war ich vielleicht wirklich. Ein Ideengist." }
        ] },
        { wenn: function (m) { return m.weg === "schongut"; }, dann: [
          { w: "sh", p: "spricht", t: "Dough Vinci, ich habe «schon gut» gesagt. Das stimmt nicht. Es ist nicht gut. Das sind Grosis Stifte, und sie kommen immer kaputt zurück." },
          { w: "dv", m: 3, t: "Aber du hast doch gesagt … oh. Du hast es nur gesagt." }
        ] },
        { w: "dv", m: 3, t: "Weisst du, was mir gerade auffällt? Dein gelber Stift. Seit Mittwoch. Ich weiss nicht einmal, wo er ist." },
        { w: "dv", m: 0, t: "Das ist … nicht gut. Komm, wir suchen ihn. Ich war am Mittwoch im Café, im Theater und … irgendwo." },
        { szene: "t5weg" }
      ],
      t5weg: [
        { musik: "froh" }, { licht: "tag" },
        { folgen: ["dv"] },
        { stadt: {
          ziel: function (m) { return m._v_t5cafe && m._v_t5theater ? "Die Spur führt zur Werkstatt!" : "Wo war Dough Vinci am Mittwoch? Frag im Café und im Theater."; },
          start: [405, 740],
          punkte: [
            { id: "t5cafe", ort: "cafe", name: "im Café fragen", ziel: true, wenn: function (m) { return !m._v_t5cafe; }, t: [
              { ort: CAFE, licht: "tag" }, { leute: [{ wer: "gs", x: 560, b: 0, flip: true }, { wer: "dv", x: 380, b: 0 }] }, { sx: 220 },
              { w: "gs", m: 1, t: "Mittwoch? Da hat Dough Vinci meine Servietten bemalt. Mit gelben Sonnen. Zwölf Stück. Ohne zu fragen." },
              { w: "dv", m: 3, t: "Ups. Sie sahen so … traurig aus. So weiss." },
              { w: "gs", m: 0, t: "Den Stift hatte er dann nicht mehr. Er ist weiter zum Theater. Mit Sonnen-Servietten in der Tasche." }
            ] },
            { id: "t5theater", ort: "theater", name: "im Theater fragen", ziel: true, wenn: function (m) { return !m._v_t5theater; }, t: [
              { ort: THEATER, licht: "tag" }, { leute: [{ wer: "cc", x: 580, b: 1, flip: true }, { wer: "dv", x: 380, b: 0 }] }, { sx: 220 },
              { w: "cc", m: 1, t: "Mittwoch? Darling, da hat mir Dough Vinci einen gelben Stern auf die Wange gemalt. Für die Probe. Fabelhaft!" },
              { w: "cc", m: 0, t: "Und dann hat er den Stift Biscoff gegeben. Biscoff brauchte etwas, um eine Schraube zu markieren." },
              { w: "sh", p: "verwirrt", t: "Er hat ihn … weiter ausgeliehen?" },
              { w: "dv", m: 3, t: "Ich … ja. Ich dachte, Stift ist Stift." }
            ] },
            { id: "t5werk", ort: "werkstatt", name: "in die Werkstatt gehen", ziel: true, wenn: function (m) { return m._v_t5cafe && m._v_t5theater; }, t: [
              { ort: WERKSTATT, licht: "tag" }, { leute: [{ wer: "bb", x: 600, b: 1, flip: true }, { wer: "dv", x: 400, b: 3 }] }, { sx: 220 },
              { w: "bb", m: 2, t: "Ein gelber Stift? Ja, hier! Ich habe damit jede Schraube markiert, die ich schon festgedreht habe. Siehst du? Lauter gelbe Punkte." },
              { w: "bb", m: 3, t: "Ich dachte, er gehört Dough Vinci. Er hat ihn mir einfach gegeben." },
              { w: "*", t: "Der gelbe Stift ist nur noch halb so lang. Und er riecht nach Maschinenöl." },
              { w: "dv", m: 3, t: "Ich habe deinen Stift verliehen, obwohl er gar nicht mir gehört. Das ist eigentlich das vierte Mal." },
              { w: "sh", p: "ab/sh-traurig-herz", t: "Ich bin froh, dass er wieder da ist. Auch wenn er jetzt klein ist." },
              { w: "bb", m: 1, t: "Ich schleife ihn dir noch schön spitz. Mit meiner Maschine. Sie macht nur noch ganz selten Funken." },
              { setze: { gelb: true } },
              { szene: "t6" }
            ] }
          ],
          fertig: function () { return null; }
        } }
      ],

      /* ---------- Teil 6: Mehr als Sorry ---------- */
      t6: [
        { musik: "ruhig" },
        { ort: ATELIER, licht: "abend" },
        { leute: [{ wer: "dv", x: 520, b: 0, flip: true }, { wer: "bb", x: 690, b: 2 }] }, { sx: 280 },
        { w: "*", t: "Zurück im Atelier. Die Sonne geht unter. Biscoff hat sich wieder auf den besten Stuhl der Stadt gesetzt." },
        { w: "sh", p: "spricht", t: "Ich will nicht mehr nur Sorry hören. Ich will, dass es nicht mehr passiert." },
        { w: "dv", m: 3, t: "Ich meine jedes Sorry ernst! Wirklich! In dem Moment. Dann kommt eine Idee und alles andere ist weg." },
        { w: "bb", m: 3, t: "Das kenne ich. Bei mir war es eine Lampe. Ich habe sie dann in die Mitte gestellt." },
        { wenn: function (m, g) { return bildGerettet(g); }, dann: [
          { w: "dv", m: 3, t: "Weisst du was komisch ist? Als mein Sternennacht-Bild kaputt war, hast du mir geholfen, es zu retten. Das war viel mehr als Sorry. Warum merke ich das erst jetzt?" }
        ] },
        { w: "dv", m: 0, t: "Also gut. Wie geht eine Entschuldigung, die mehr ist als Sorry? Hilf mir. Ich will das üben." },
        { spiel: "fangen" },
        { stelle: { wer: "dv", x: 470, b: 0, flip: true } },
        { w: "dv", m: 0, t: "Okay. Ich versuche es. Richtig diesmal." },
        { w: "dv", m: 3, t: "Ich habe deine Stifte genommen, ohne zu fragen. Dreimal. Und den gelben habe ich sogar weiter verliehen." },
        { w: "dv", m: 3, t: "Die Stifte sind von deiner Grosi. Ich glaube, darum tut es doppelt weh. Das habe ich nicht gesehen." },
        { w: "dv", m: 0, t: "Ich kaufe dir einen neuen roten Stift. Von meinem Sackgeld. Morgen auf dem Flohmarkt." },
        { w: "dv", m: 0, t: "Und ab jetzt frage ich zuerst. Und ich bringe die Sachen am gleichen Tag zurück. Ich schreibe es mir auf die Hand." },
        { w: "bb", m: 1, t: "Wow. Das war eine Entschuldigung mit allem. Wie ein Kuchen mit vier Schichten." },
        { wenn: function (m) { return m.weg === "wut"; }, dann: [
          { w: "sh", p: "entschuldigt", t: "Und ich … Es tut mir nochmal leid, dass ich Egoist gesagt habe. Ich war wütend. Das durfte ich sein. Aber das Wort war gemein." },
          { w: "sh", p: "spricht", t: "Nächstes Mal sage ich lieber, was mich ärgert, statt dir einen Namen zu geben." },
          { w: "dv", m: 1, t: "Angenommen. Ich bin ja auch eher ein … Ideengist." },
          { wert: "verantwortung", warum: "Sweetheart hat gemerkt, dass auch seine eigene Entschuldigung echt sein muss. Er war im Recht und hat trotzdem für das gemeine Wort Verantwortung übernommen." }
        ] },
        { wenn: function (m) { return m.weg === "grenze"; }, dann: [
          { wert: "mut", warum: "Er hat Nein gesagt, obwohl sein Freund beleidigt war. Und er ist trotzdem wieder hingegangen." }
        ] },
        { wenn: function (m) { return m.weg === "fragen"; }, dann: [
          { wert: "verstaendnis", warum: "Er hat nicht geschimpft, sondern gefragt. So hat Dough Vinci selbst herausgefunden, was ihm gefehlt hat." }
        ] },
        { wenn: function (m) { return m.ehrlich; }, dann: [
          { wert: "ehrlichkeit", warum: function (m) { return m.weg === "verstecken" ? "Er hat die Stifte versteckt und gelogen. Dann hat er die Wahrheit gesagt, obwohl es peinlich war." : "Er hat «schon gut» gesagt, obwohl es nicht gut war. Dann ist er hingegangen und hat gesagt, wie es wirklich ist."; } }
        ] },
        { szene: "t7" }
      ],

      /* ---------- Teil 7: Am Fluss ---------- */
      t7: [
        { musik: "ruhig" },
        { ort: PROMENADE, licht: "abend" }, { leute: [{ wer: "dv", x: 520, b: 0, flip: true }] }, { sx: 330 },
        { w: "*", t: "Sweetheart und Dough Vinci gehen ein Stück am Fluss entlang. Die Laternen gehen an." },
        { w: "dv", m: 0, t: "Du musst nichts sagen. Wirklich. Ich wollte nur, dass du weisst: Ich habe es verstanden." },
        { w: "sh", p: "denkt", t: "Er hat es verstanden. Aber was will ich eigentlich jetzt?" },
        { frage: "Was antwortet Sweetheart auf die echte Entschuldigung?", wahl: [
          { t: "«Ich verzeihe dir. Wenn du fragst, darfst du sie wieder ausleihen.»", tun: [
            { setze: { ende: "verzeihen" } }, { merke: { entschuldigung_ende: "verzeihen" } },
            { w: "sh", p: "herz", t: "Danke. Ich verzeihe dir. Wenn du fragst, darfst du sie wieder ausleihen. Bis am Abend." },
            { w: "dv", m: 1, t: "Abgemacht! Ich frage. Ich bringe zurück. Ich bin ein neuer Dough Vinci!" },
            { wert: "vergebung", warum: "Sweetheart hat nicht beim ersten Sorry verziehen, sondern als Dough Vinci verstanden hat, was los war. Und er gibt ihm eine neue Chance." }
          ] },
          { t: "«Danke. Ich brauche aber noch ein bisschen Zeit.»", tun: [
            { setze: { ende: "zeit" } }, { merke: { entschuldigung_ende: "zeit" } },
            { w: "sh", p: "hoert-zu", t: "Danke. Das war eine richtige Entschuldigung. Ich brauche aber noch ein bisschen Zeit, bis es sich wieder gut anfühlt." },
            { w: "dv", m: 0, t: "Okay. Das ist fair. Ich warte. Warten übe ich gerade sowieso." },
            { wert: "geduld", warum: "Sweetheart hat gemerkt: Man muss nicht sofort verzeihen. Er darf sich Zeit lassen. Und Dough Vinci darf sie ihm geben." }
          ] },
          { t: "«Grosis Stifte leihe ich nicht mehr aus. Aber andere schon.»", tun: [
            { setze: { ende: "nie" } }, { merke: { entschuldigung_ende: "nie" } },
            { w: "sh", p: "spricht", t: "Danke. Ich bin nicht mehr böse. Aber Grosis Stifte leihe ich nicht mehr aus. Die sind mir zu wichtig. Meine anderen Stifte darfst du fragen." },
            { w: "dv", m: 0, t: "Fair. Grosi-Stifte sind heilig. Das verstehe sogar ich." },
            { wert: "vergebung", warum: "Sweetheart ist nicht mehr böse auf Dough Vinci. Verzeihen heisst aber nicht, dass alles wieder genau gleich sein muss." }
          ] }
        ] },
        { merke: { entschuldigung_grenze: true } },
        { wert: "selbstachtung", warum: function (m) { return m.weg === "schongut" ? "Er hat zuerst «schon gut» gesagt und sich dabei schlecht gefühlt. Dann hat er gesagt, was er braucht. Seine Sachen und seine Gefühle zählen auch." : "Sweetheart hat gesagt, was er braucht. Auch wenn sein Freund zuerst beleidigt war. Seine Sachen und seine Gefühle zählen auch."; } },
        { augen: {
          titel: "Drei Mal Sorry. Wie haben es die anderen erlebt?",
          seiten: [
            ["dv", 3, "Ich sage immer Sorry, und ich meine es auch. Aber ich habe nie gemerkt, dass sich danach nichts ändert. Für mich war es nur ein Stift. Für Sweetheart war es Grosi."],
            ["sh", "besorgt", function (m) { return m.weg === "schongut" || m.weg === "verstecken" ? "Ich wollte keinen Streit. Darum habe ich nichts Richtiges gesagt. Aber dann wusste Dough Vinci ja gar nicht, dass es mir wehtut." : "Ich hatte Angst, dass er beleidigt ist. Er war es auch. Aber danach konnten wir wirklich reden."; }],
            ["bb", 2, "Ich hatte plötzlich einen gelben Stift und habe nicht gefragt, woher. Vielleicht hätte ich auch fragen können."],
            ["gs", 0, "Von aussen sah es aus wie ein Streit um Stifte. Aber eigentlich ging es darum, ob man sich aufeinander verlassen kann."]
          ],
          schluss: "Ein Sorry ist ein Anfang. Echt wird es, wenn man versteht, was der andere fühlt, etwas wiedergutmacht und es nächstes Mal anders macht."
        } },
        { szene: "t8" }
      ],

      /* ---------- Teil 8: Das richtige Rot ---------- */
      t8: [
        { musik: "froh" }, { licht: "tag" },
        { folgen: ["dv"] },
        { stadt: {
          ziel: "Dough Vinci hat sein Sackgeld dabei. Geht zusammen zum Flohmarkt.",
          start: [640, 1190],
          punkte: [
            { id: "t8cn", wer: "cn", at: [450, 820], flip: true, name: "mit Choc Noir reden", t: [
              { w: "cn", m: 0, t: "Ihr geht auf den Flohmarkt? Dort gibt es den grössten Stiftstand der Stadt. Und eine Frau, die alles über Farben weiss." },
              { w: "dv", m: 1, t: "Ich habe mein ganzes Sackgeld dabei. Drei Franken und ein Knopf." }
            ] },
            { id: "t8floh", platz: "flohmarkt", name: "zum Flohmarkt gehen", ziel: true, t: [
              { ort: FLOHMARKT, licht: "tag" }, { leute: [{ wer: "dv", x: 520, b: 0, flip: true }] }, { sx: 300 },
              { w: "*", t: "Am Flohmarkt flattern Schleifen und Bänder. An einem Stand liegen hundert Farbstifte in einer Holzkiste." },
              { w: "*", t: "Die Frau am Stand lächelt: «Sucht ihr etwas Bestimmtes?»" },
              { w: "dv", m: 0, t: "Ja. Genau dieses Rot. Es ist sehr wichtig. Es ist … Grosi-Rot." },
              { spiel: "rot" },
              { w: "*", t: "Die Frau nickt: «Ein Franken.» Dough Vinci zählt seine Münzen. Dann legt er den Knopf wieder zurück in die Tasche." },
              { w: "dv", m: 1, t: function (m) { return m.ende === "nie" ? "Für Grosis Karte. Nicht zum Ausleihen. Versprochen. Er gehört nur dir." : "Für dich. Und für Grosi. Das ist mein Teil vom Wiedergutmachen."; } },
              { w: "sh", p: "ab/sh-geruehrt", t: "Danke, Dough Vinci. Das bedeutet mir viel." },
              { setze: { neuer_roter: true } },
              { szene: "t9" }
            ] }
          ],
          fertig: function () { return null; }
        } }
      ],

      /* ---------- Teil 9: Bis sechs Uhr ---------- */
      t9: [
        { musik: "froh" }, { licht: "abend" },
        { stadt: {
          ziel: function (m) { return m._v_t9dv ? "Um sechs Uhr will Dough Vinci alles zurückbringen. Geh nach Hause und warte." : "Eine Woche später. Dough Vinci wartet beim Atelier. Er will etwas fragen."; },
          start: [640, 1190],
          punkte: [
            { id: "t9dv", wer: "dv", at: [300, 728], name: "mit Dough Vinci reden", ziel: true, t: [
              { w: "dv", m: 0, t: function (m) { return m.ende === "nie" ? "Hallo! Darf ich mir deinen Spitzer ausleihen? Nicht die Grosi-Stifte. Keine Sorge. Nur den Spitzer. Bis sechs Uhr." : "Hallo! Ich frage: Darf ich den grünen Stift ausleihen? Bis heute Abend um sechs. Steht schon auf meiner Hand."; } },
              { w: "*", t: "Auf Dough Vincis Hand steht wirklich etwas: «FRAGEN. 18 UHR. NICHT WEITERGEBEN.» Darunter ein kleines Herz." },
              { w: "sh", p: "spricht", t: "Ja. Bis sechs." }
            ] },
            { id: "t9gs", wer: "gs", at: [700, 1090], name: "mit Gold Standard reden", t: [
              { w: "gs", m: 1, t: "Weisst du, was Dough Vinci gemacht hat? Er hat eine Ausleih-Liste! Mit Spalten! Ich bin so stolz. Ich habe geweint. Ein bisschen." }
            ] },
            { id: "t9bb", wer: "bb", at: [522, 958], b: 0, name: "mit Biscoff reden", t: [
              { w: "bb", m: 2, t: "Dough Vinci hat mir meinen Schraubenzieher zurückgebracht. GEWASCHEN. Wer wäscht einen Schraubenzieher?" },
              { w: "bb", m: 1, t: "Ach, und dein gelber Stift ist fertig. Spitz wie eine Nadel. Er hat nur einmal Funken gemacht." },
              { setze: { gelb_spitz: true } }
            ] },
            { id: "t9cc", wer: "cc", at: [868, 748], flip: true, name: "mit Charming Churro reden", t: [
              { w: "cc", m: 1, t: "Darling, Dough Vinci hat mich gefragt, ob er meinen Glitzer ausleihen darf. GEFRAGT! Ich bin fast in Ohnmacht gefallen. Vor Freude." }
            ] },
            { id: "t9heim", ort: "zimmer", name: "nach Hause gehen", ziel: true, wenn: function (m) { return m._v_t9dv; }, t: [{ szene: "t10" }] }
          ],
          fertig: function () { return null; }
        } }
      ],

      /* ---------- Teil 10: Ein Herz für Grosi ---------- */
      t10: [
        { musik: "ruhig" },
        { ort: ZIMMER, licht: "abend" }, { leute: [] }, { sx: 330 },
        { w: "*", t: "Sweetheart wartet. Die Uhr tickt. Fünf vor sechs. Es klopft." },
        { leute: [{ wer: "dv", x: 600, b: 3, flip: true }] },
        { w: "dv", m: 1, t: "Fünf vor sechs! Alles zurück. Sauber. Und den Deckel habe ich auch geputzt." },
        { w: "*", t: function (m) { return "In der Dose liegt alles, was Dough Vinci ausgeliehen hat. Daneben der neue rote Stift" + (m.gelb_spitz ? " und der kleine gelbe, spitz wie eine Nadel." : ".") + " Und eine kleine Zeichnung."; } },
        { w: "dv", m: 1, t: "Für Grosis Karte. Ein Herz. Diesmal sieht es sogar aus wie ein Herz." },
        { weg: "dv" },
        { w: "*", t: "Dann ist Sweetheart allein. Vor ihm liegt die Karte für Grosi. Das halbe Herz wartet." },
        { spiel: "herz" },
        { pose: "ab/sh-schreibt-tisch" },
        { w: "sh", p: "ab/sh-schreibt-tisch", t: "Liebe Grosi, ich hab dich so gern wie … wie ein Herz, das wieder ganz geworden ist." },
        { pose: null },
        { w: "*", t: "Am nächsten Morgen bringt Sweetheart die Karte zur Post. Ganz vorsichtig. Als wäre sie aus Glas." },
        { tagebuch: {
          text: function (m) {
            var a = "Dough Vinci hat dreimal meine Grosi-Stifte kaputt zurückgebracht. Und dreimal Sorry gesagt. ";
            var b = { schongut: "Zuerst habe ich «schon gut» gesagt. Aber es war nicht gut. Dann bin ich zu ihm gegangen und habe es ihm gesagt.",
              grenze: "Ich habe Nein gesagt. Er war beleidigt und hat mit Ketchup gemalt. Aber dann hat er verstanden, warum.",
              fragen: "Ich habe ihn gefragt, was er anders machen will. Er wusste es zuerst selbst nicht.",
              wut: "Ich habe ihn Egoist genannt. Das war nicht gut. Am Ende haben wir uns beide entschuldigt. Richtig.",
              verstecken: "Ich habe die Stifte versteckt und gelogen. Lügen ist anstrengend. Die Wahrheit war besser." }[m.weg] || "";
            return a + b + " Wir haben den gelben Stift in Biscoffs Werkstatt gefunden und auf dem Flohmarkt ein neues Rot gekauft. Jetzt weiss ich: Eine echte Entschuldigung hat vier Teile. Und Dough Vinci bringt jetzt alles um sechs zurück.";
          },
          auswahl: [
            "Ein Sorry ist ein Anfang, nicht das Ende.",
            "Ich darf Nein sagen, auch zu einem Freund.",
            "Verzeihen darf Zeit brauchen.",
            "Wütend sein ist okay. Gemeine Wörter nicht.",
            "Wer sagt, was ihn stört, gibt dem anderen eine Chance."
          ]
        } },
        { ende: 1 }
      ]
    }
  });
})();
