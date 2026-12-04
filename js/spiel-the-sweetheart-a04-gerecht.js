/* =====================================================================
   Sweethearts Abenteuer – Kapitel 4: «Gleich ist nicht immer gerecht»
   Justice · equality · equity. One day in ten parts, all over the town:
   the Festplatz is decorated for the Laternenfest. Gold Standard hands out
   everything in exactly equal parts. But not everybody has the same task,
   Sweetheart is small, lunch has to be shared, and there is only one
   ladder. The format of this file (teile, stadt …) is explained at the top
   of js/spiel-the-sweetheart-abenteuer.js.

   Remembered for other adventures (g = D.merk):
     g.gerecht = "sagen" | "fragen" | "heimlich" | "still"   (the boxes)
     g.leiter  = "warten" | "reihe" | "zuletzt" | "fragen"    (the ladder)
   Refers to: g.draussen, g.draussen_repariert (Kapitel 2), g.nichtich (Kapitel 3).

   Inside this adventure (m): weg (the boxes), leiter, sahBB (saw Biscoff carry
   chairs for Choc Noir in Teil 5, so he knows why Biscoff is late).
   ===================================================================== */
(function () {
  "use strict";
  var AB = window.SH_ABENTEUER;
  if (!AB) return;

  var PLATZ = "spiel/gs/ort-festplatz.webp", ABEND = "spiel/cn/ort-festplatz-nacht.webp", CAFE_FEST = "spiel/sh/ab/ort-cafe-fest.webp";
  var LEITER = { id: "leiter", bild: "spiel/sh/ab/leiter-farbe.webp", x: 120, h: 220 };
  function zeilen(api, txt, x, y, breite, size, farbe) {
    var c = api.ctx, worte = String(txt).split(" "), line = "", yy = y;
    c.font = "700 " + size + "px Andika, Verdana, sans-serif";
    worte.forEach(function (w) {
      var test = line ? line + " " + w : w;
      if (c.measureText(test).width > breite && line) { api.text(line, x, yy, size, farbe || api.INK); line = w; yy += size + 4; }
      else line = test;
    });
    if (line) api.text(line, x, yy, size, farbe || api.INK);
  }
  var NAMEN = { gs: "Gold Standard", cc: "Churro", dv: "Dough Vinci", bb: "Biscoff", cn: "Choc Noir", sh: "Sweetheart" };

  /* =====================================================================
     Small games
     ===================================================================== */

  /* ---------- Teil 3: Der Kistenturm – stack the two boxes and try to reach ---------- */
  var turm = {
    pfeile: "lr",
    start: function (api) {
      var t = api.team; t.stufe = 0; t.x = 140; t.dir = 1; t.liegen = []; t.fertig = false; t.ruf = null;
      api.hinweis("Die Kiste schwebt hin und her. Leertaste: fallen lassen. Schön gerade stapeln!");
    },
    taste: function (api, k) {
      var t = api.team;
      if (t.fertig || (k !== "space" && k !== "down")) return;
      var ziel = t.liegen.length ? t.liegen[t.liegen.length - 1] : 400, ab = Math.abs(t.x - ziel);
      if (ab > 70) { t.ruf = ["Daneben! Nochmal.", performance.now()]; return; }
      t.liegen.push(t.x); t.ruf = [ab < 20 ? "Perfekt gerade!" : "Etwas schief, aber hält.", performance.now()];
      if (t.liegen.length === 2) { t.fertig = true; t.klettert = performance.now(); setTimeout(function () { api.fertig({ schief: Math.abs(t.liegen[1] - t.liegen[0]) }); }, 3200); }
    },
    tippen: function (api) { turm.taste(api, "space"); },
    zeichne: function (api, now) {
      var c = api.ctx, t = api.team;
      if (!t.letzt) t.letzt = now;
      var dt = Math.min(0.05, (now - t.letzt) / 1000); t.letzt = now;
      if (!t.fertig) { t.x += t.dir * dt * (200 + t.liegen.length * 90); if (t.x > 640) t.dir = -1; if (t.x < 160) t.dir = 1; }
      api.raum(PLATZ, "tag");
      c.fillStyle = "rgba(255,246,225,0.35)"; c.fillRect(0, 0, api.W, api.H);
      api.box(150, 58, 500, 56, 16, "#FFF6E1", 4);
      api.text("Der Kistenturm", 400, 78, 21, api.INK, true);
      api.text("Zwei Kisten. Reicht das bis zur Lichterkette?", 400, 102, 14, api.INK);
      /* the lantern pole with the hook for the light chain */
      c.fillStyle = "#4A3A3A"; c.fillRect(540, 124, 14, 436);
      api.box(500, 130, 94, 30, 10, "#F2B632", 3); api.text("Haken", 547, 145, 13, api.INK);
      c.setLineDash([6, 6]); c.strokeStyle = "#C5604F"; c.lineWidth = 3; c.beginPath(); c.moveTo(300, 146); c.lineTo(500, 146); c.stroke(); c.setLineDash([]);
      var boden = 540, kh = 70;
      t.liegen.forEach(function (x, i) { kiste(api, x, boden - (i + 1) * kh, kh); });
      if (!t.fertig) kiste(api, t.x, 190, kh);
      if (t.fertig) {
        var p = Math.min(1, (now - t.klettert) / 1200), top = boden - 2 * kh, sx = t.liegen[1];
        api.sh("ab/sh-kisten-winkt", sx, top + 4 - p * 4, 170 + p * 10, false);
        var reicht = top - 175;
        c.strokeStyle = "#E5483B"; c.lineWidth = 3; c.setLineDash([4, 5]); c.beginPath(); c.moveTo(sx + 40, reicht); c.lineTo(sx + 40, 146); c.stroke(); c.setLineDash([]);
        api.box(sx - 250, (reicht + 146) / 2 - 22, 190, 44, 12, "#FBD6CF", 3);
        api.text("Fehlen: 2 Kisten Höhe", sx - 155, (reicht + 146) / 2, 14, api.INK);
      } else api.sh("steht", 70, boden + 4, 120, false);
      if (t.ruf && now - t.ruf[1] < 1400) { api.box(220, 470, 260, 48, 14, "#FFF6E1", 3); api.text(t.ruf[0], 350, 494, 16, api.INK); }
    },
    auto: function (api) { var t = api.team; t.liegen = [400, 404]; t.fertig = true; t.klettert = performance.now(); setTimeout(function () { api.fertig({ schief: 4 }); }, 400); }
  };
  function kiste(api, x, y, h) {
    var c = api.ctx;
    api.box(x - 55, y, 110, h, 6, "#C99257", 3);
    c.strokeStyle = "rgba(58,29,18,0.55)"; c.lineWidth = 3;
    c.beginPath(); c.moveTo(x - 55, y); c.lineTo(x + 55, y + h); c.moveTo(x + 55, y); c.lineTo(x - 55, y + h); c.stroke();
  }

  /* ---------- Teil 4: the boxes (the original challenge) ---------- */
  var HELFER = [
    { wer: "gs", aufgabe: "Tische", braucht: 1 },
    { wer: "cc", aufgabe: "Tanzfläche", braucht: 1 },
    { wer: "dv", aufgabe: "Wandbild", braucht: 2 },
    { wer: "bb", aufgabe: "Bühne", braucht: 2 },
    { wer: "sh", aufgabe: "Lichterkette", braucht: 4 }
  ];
  var SAGT = {
    gs: "Nimm ruhig! Ich brauche nur eine. Steht so auf meiner Liste.",
    cc: "Die zweite wollte ich als Hocker zum Ausruhen … Aber du brauchst sie wirklich, oder? Dann nimm sie, Darling.",
    dv: "Zwei Kisten Farbe. Genau richtig für ein Genie.",
    bb: "Zwei Bretter, zwei Kisten. Passt. Glaube ich. Ja, passt."
  };
  function status(h, n) { return n === h.braucht ? "Kann die Aufgabe erledigen." : n < h.braucht ? "Braucht noch " + (h.braucht - n) + "." : "Hat " + (n - h.braucht) + " zu viel."; }
  var KX = [110, 255, 400, 545, 690];
  var kisten = {
    pfeile: "alle",
    start: function (api) {
      var t = api.team;
      t.n = [2, 2, 2, 2, 2]; t.lager = 0; t.sel = 0; t.sagt = null; t.fertig = false; t.gefragt = {};
      api.hinweis("← → einen Helfer wählen. ↓ eine Kiste ins Lager. ↑ eine Kiste aus dem Lager geben.");
    },
    taste: function (api, k) {
      var t = api.team;
      if (t.fertig) return;
      if (k === "left") t.sel = (t.sel + 4) % 5;
      if (k === "right") t.sel = (t.sel + 1) % 5;
      if (k === "down" && t.n[t.sel] > 0) {
        t.n[t.sel]--; t.lager++;
        var w = HELFER[t.sel].wer;
        if (SAGT[w] && !t.gefragt[w]) { t.gefragt[w] = true; t.sagt = [w, t.n[t.sel] < HELFER[t.sel].braucht ? "He! Die brauche ich doch!" : SAGT[w]]; }
        else if (SAGT[w] && t.n[t.sel] < HELFER[t.sel].braucht) t.sagt = [w, "He! Die brauche ich doch!"];
      }
      if ((k === "up" || k === "space") && t.lager > 0) { t.n[t.sel]++; t.lager--; }
      if (HELFER.every(function (h, i) { return t.n[i] === h.braucht; })) {
        t.fertig = true; t.sagt = ["gs", "Alle können ihre Aufgabe machen. Und es ist nicht gleich. Aber … gerecht?"];
        setTimeout(function () { api.fertig(true); }, 2200);
      }
    },
    tippen: function (api, x, y) {
      var t = api.team, best = 0, bd = 999;
      KX.forEach(function (kx, i) { var d = Math.abs(kx - x); if (d < bd) { bd = d; best = i; } });
      t.sel = best;
      if (y > 470) kisten.taste(api, "up"); else if (y > 300) kisten.taste(api, "down");
    },
    zeichne: function (api) {
      var c = api.ctx, t = api.team;
      api.raum(PLATZ, "tag");
      c.fillStyle = "rgba(255,246,225,0.55)"; c.fillRect(0, 0, api.W, api.H);
      api.box(90, 56, 620, 52, 16, "#FFF6E1", 4);
      api.text("Die gerechte Verteilung", 400, 73, 19, api.INK, true);
      api.text("Verteile die Kisten so, dass alle ihre Aufgabe erledigen können.", 400, 95, 13, api.INK);
      HELFER.forEach(function (h, i) {
        var x = KX[i], an = i === t.sel, ok = t.n[i] === h.braucht;
        api.box(x - 66, 116, 132, 348, 16, an ? "#FFF1C2" : "#FFFDF6", an ? 5 : 3);
        if (h.wer === "sh") api.sh("steht", x, 208, 86, false); else api.kopf(h.wer, ok ? 1 : 0, x, 210, 86);
        api.text(h.wer === "sh" ? "Sweetheart" : NAMEN[h.wer], x, 224, 13, api.INK);
        api.text(h.aufgabe, x, 242, 12, "#8C4A6B");
        api.text("Braucht: " + h.braucht, x, 262, 14, api.INK);
        for (var k = 0; k < t.n[i]; k++) {
          var by = 410 - k * 34;
          api.box(x - 30, by, 60, 30, 4, "#C99257", 3);
          c.strokeStyle = "rgba(58,29,18,0.5)"; c.lineWidth = 2; c.beginPath(); c.moveTo(x - 30, by + 15); c.lineTo(x + 30, by + 15); c.stroke();
        }
        api.box(x - 62, 470, 124, 46, 10, ok ? "#CFE8B8" : "#FBD6CF", 2);
        zeilen(api, status(h, t.n[i]), x, 486, 116, 12);
      });
      api.box(300, 528, 200, 58, 14, "#B9824E", 3);
      api.text("Lager: " + t.lager + (t.lager === 1 ? " Kiste" : " Kisten"), 400, 557, 18, "#FFF6E1");
      if (t.sagt) { api.box(20, 528, 270, 64, 14, "#FFF6E1", 3); zeilen(api, t.sagt[1], 155, 548, 250, 12); }
      if (t.fertig) { api.box(520, 528, 260, 58, 14, "#8FB84E", 3); api.text("Alle können loslegen!", 650, 557, 17, "#FFF6E1"); }
    },
    auto: function (api) { var t = api.team; t.n = HELFER.map(function (h) { return h.braucht; }); t.lager = 0; t.fertig = true; setTimeout(function () { api.fertig(true); }, 300); }
  };

  /* ---------- Teil 5: Znüni teilen – ten slices of a cake, five hungry friends ---------- */
  var ESSER = [
    { wer: "gs", hunger: 2, will: 2, sagt: "Zwei Stück. Wie geplant." },
    { wer: "cc", hunger: 1, will: 1, sagt: "Ich habe so viel gefrühstückt, Darling. Eins reicht mir!" },
    { wer: "dv", hunger: 2, will: 3, sagt: "Ein Genie braucht Energie! Drei! … Na gut, mein Bauch sagt zwei." },
    { wer: "bb", hunger: 3, will: 3, sagt: "Ich habe heute noch gar nichts gegessen. Ich musste Stühle tragen …" },
    { wer: "sh", hunger: 2, will: 2, sagt: "Zwei sind genau richtig für mich." }
  ];
  var ZX = [110, 255, 400, 545, 690];
  var znueni = {
    pfeile: "alle",
    start: function (api) {
      var t = api.team; t.n = [2, 2, 2, 2, 2]; t.teller = 0; t.sel = 0; t.sagt = null; t.fertig = false; t.gesehen = {};
      api.hinweis("← → jemanden wählen. ↓ ein Stück zurück auf den Teller. ↑ ein Stück vom Teller geben. Wie hungrig ist wer?");
    },
    taste: function (api, k) {
      var t = api.team;
      if (t.fertig) return;
      if (k === "left") t.sel = (t.sel + 4) % 5;
      if (k === "right") t.sel = (t.sel + 1) % 5;
      var e = ESSER[t.sel];
      if (k === "left" || k === "right") { if (!t.gesehen[e.wer]) { t.gesehen[e.wer] = true; t.sagt = [ESSER[t.sel].wer, ESSER[t.sel].sagt]; } }
      if (k === "down" && t.n[t.sel] > 0) { t.n[t.sel]--; t.teller++; t.sagt = [e.wer, t.n[t.sel] < e.hunger ? "Dann knurrt mein Bauch aber!" : e.sagt]; }
      if ((k === "up" || k === "space") && t.teller > 0) {
        t.n[t.sel]++; t.teller--;
        if (e.wer === "dv" && t.n[t.sel] === 3) t.sagt = ["dv", "Drei! Herrlich! Aber … Biscoff schaut so hungrig. Hm."];
        else if (t.n[t.sel] > e.hunger) t.sagt = [e.wer, "Uff. Das schaffe ich nicht. Jemand anderes braucht es mehr."];
      }
      if (ESSER.every(function (x, i) { return t.n[i] === x.hunger; }) && t.teller === 0) {
        t.fertig = true; t.sagt = ["bb", "Drei Stück! Danke! Jetzt hört mein Bauch endlich auf zu reden."];
        setTimeout(function () { api.fertig(true); }, 2400);
      }
    },
    tippen: function (api, x, y) {
      var t = api.team, best = 0, bd = 999;
      ZX.forEach(function (zx, i) { var d = Math.abs(zx - x); if (d < bd) { bd = d; best = i; } });
      if (best !== t.sel) { t.sel = best; znueni.taste(api, "left"); znueni.taste(api, "right"); }
      if (y > 440) znueni.taste(api, "up"); else if (y > 280) znueni.taste(api, "down");
    },
    zeichne: function (api, now) {
      var c = api.ctx, t = api.team;
      api.raum(CAFE_FEST, "tag");
      c.fillStyle = "rgba(255,246,225,0.5)"; c.fillRect(0, 0, api.W, api.H);
      api.box(110, 56, 580, 52, 16, "#FFF6E1", 4);
      api.text("Znüni für alle", 400, 73, 19, api.INK, true);
      api.text("Zehn Stück Kuchen. Jeder soll satt werden.", 400, 95, 13, api.INK);
      ESSER.forEach(function (e, i) {
        var x = ZX[i], an = i === t.sel, ok = t.n[i] === e.hunger;
        api.box(x - 66, 116, 132, 294, 16, an ? "#FFF1C2" : "#FFFDF6", an ? 5 : 3);
        if (e.wer === "sh") api.sh("steht", x, 204, 82, false); else api.kopf(e.wer, ok ? 1 : t.n[i] < e.hunger ? 3 : 0, x, 206, 82);
        api.text(NAMEN[e.wer], x, 220, 13, api.INK);
        /* the hunger meter: as many bowls as the tummy is empty */
        api.text(t.gesehen[e.wer] || an ? "Hunger: " + "●".repeat(e.hunger) : "Hunger: ?", x, 240, 13, "#8C4A6B");
        for (var k = 0; k < t.n[i]; k++) {
          var sy = 380 - k * 32;
          c.fillStyle = "#E9B872"; c.strokeStyle = api.INK; c.lineWidth = 3;
          c.beginPath(); c.moveTo(x - 30, sy + 24); c.lineTo(x + 30, sy + 24); c.lineTo(x, sy); c.closePath(); c.fill(); c.stroke();
          c.fillStyle = "#F59AB5"; c.fillRect(x - 6, sy + 8, 12, 6);
        }
      });
      var k = api.bild("spiel/gs/dinge/kuchen.webp");
      api.box(300, 424, 200, 64, 14, "#B9824E", 3);
      if (api.ready(k)) c.drawImage(k, 312, 428, 56, 56);
      api.text("Teller: " + t.teller, 440, 456, 18, "#FFF6E1");
      if (t.sagt) {
        api.box(40, 500, 720, 80, 14, "#FFF6E1", 3);
        api.kopf(t.sagt[0], 0, 90, 574, 64);
        zeilen(api, t.sagt[1], 430, 528, 620, 15);
      }
      if (t.fertig) { api.box(520, 424, 240, 64, 14, "#8FB84E", 3); api.text("Alle sind satt!", 640, 456, 18, "#FFF6E1"); }
    },
    auto: function (api) { var t = api.team; t.n = ESSER.map(function (e) { return e.hunger; }); t.teller = 0; t.fertig = true; setTimeout(function () { api.fertig(true); }, 300); }
  };

  /* ---------- Teil 7: one ladder, three tasks (the original challenge) ---------- */
  var KARTEN = [
    { wer: "bb", t: "Biscoff baut das Dach der Bühne" },
    { wer: "sh", t: "Sweetheart hängt die Lichterkette über die Bühne" },
    { wer: "dv", t: "Dough Vinci malt oben am Wandbild" }
  ];
  var ZEITEN = ["Früher Nachmittag", "Später Nachmittag", "Abend"];
  var REGELN = ["Die Lichterkette hängt am Bühnendach.", "Das Wandbild muss unten zuerst trocknen. Das dauert bis zum Abend."];
  function planOk(p) { return p[0] === 0 && p[1] === 1 && p[2] === 2; }
  var plan = {
    pfeile: "alle",
    start: function (api) { var t = api.team; t.p = [2, 0, 1]; t.sel = 0; t.fertig = false; t.versuch = ""; api.hinweis("← → eine Zeit wählen. ↑ ↓ wer die Leiter dann hat. Leertaste: Plan prüfen."); },
    taste: function (api, k) {
      var t = api.team;
      if (t.fertig) return;
      if (k === "left") t.sel = (t.sel + 2) % 3;
      if (k === "right") t.sel = (t.sel + 1) % 3;
      if (k === "up" || k === "down") {
        var neu = (t.p[t.sel] + (k === "down" ? 1 : 2)) % 3, andere = t.p.indexOf(neu);
        t.p[andere] = t.p[t.sel]; t.p[t.sel] = neu; t.versuch = "";
      }
      if (k === "space") {
        if (planOk(t.p)) { t.fertig = true; t.versuch = "Der Plan geht auf! Jeder bekommt die Leiter genau dann, wenn er sie braucht."; setTimeout(function () { api.fertig(true); }, 2200); }
        else if (t.p.indexOf(1) < t.p.indexOf(0)) t.versuch = "Biscoff: «Moment! Woran willst du die Lichter aufhängen? Das Dach ist noch nicht da!»";
        else t.versuch = "Dough Vinci: «So früh? Da ist die Farbe unten noch nass. Dann verläuft alles!»";
      }
    },
    tippen: function (api, x, y) {
      var t = api.team, i = Math.max(0, Math.min(2, Math.floor((x - 70) / 220)));
      if (y > 490) { plan.taste(api, "space"); return; }
      t.sel = i; plan.taste(api, "down");
    },
    zeichne: function (api) {
      var c = api.ctx, t = api.team;
      api.raum(PLATZ, "tag");
      c.fillStyle = "rgba(255,246,225,0.6)"; c.fillRect(0, 0, api.W, api.H);
      api.box(90, 56, 620, 52, 16, "#FFF6E1", 4);
      api.text("Eine Leiter für drei", 400, 73, 19, api.INK, true);
      api.text("Wer bekommt die Leiter wann? Jeder soll fertig werden.", 400, 95, 13, api.INK);
      var lei = api.bild("spiel/sh/ab/leiter-farbe.webp");
      if (api.ready(lei)) c.drawImage(lei, 14, 60, 66, 112);
      REGELN.forEach(function (r, i) { api.box(90, 114 + i * 32, 620, 28, 10, "#FBE9B7", 2); api.text("• " + r, 104, 128 + i * 32, 13, api.INK, false, "left"); });
      ZEITEN.forEach(function (z, i) {
        var x = 80 + i * 220, k = KARTEN[t.p[i]], an = i === t.sel;
        api.box(x, 182, 200, 296, 18, an ? "#FFF1C2" : "#FFFDF6", an ? 5 : 3);
        api.text(z, x + 100, 204, 17, "#8C4A6B", true);
        if (k.wer === "sh") api.sh("ab/sh-kisten-winkt", x + 100, 368, 150, false); else api.kopf(k.wer, 1, x + 100, 350, 130);
        zeilen(api, k.t, x + 100, 390, 180, 14);
        if (an) api.text("▲", x + 100, 456, 16, api.INK);
      });
      api.box(220, 488, 360, 40, 14, "#F2B632", 3); api.text("Leertaste: Plan prüfen", 400, 508, 16, api.INK);
      if (t.versuch) { api.box(40, 538, 720, 54, 12, t.fertig ? "#CFE8B8" : "#FFF6E1", 3); zeilen(api, t.versuch, 400, 556, 690, 14); }
    },
    auto: function (api) { var t = api.team; t.p = [0, 1, 2]; t.fertig = true; setTimeout(function () { api.fertig(true); }, 300); }
  };

  /* ---------- Teil 8: Ganz oben – hang the light chain, one lamp on each hook ---------- */
  var HAKEN = [150, 250, 350, 450, 550, 650];
  var lichter = {
    pfeile: false,
    start: function (api) {
      var t = api.team; t.x = 120; t.dir = 1; t.haengt = []; t.fertig = false; t.ruf = null; t.tempo = 170;
      api.hinweis("Sweetheart rutscht auf der Leiter am Seil entlang. Leertaste, wenn er über einem Haken ist!");
    },
    taste: function (api, k) {
      var t = api.team;
      if (t.fertig || k !== "space") return;
      var n = -1;
      HAKEN.forEach(function (h, i) { if (Math.abs(h - t.x) < 26 && t.haengt.indexOf(i) < 0) n = i; });
      if (n < 0) { t.ruf = ["Da ist kein Haken. Gleich nochmal!", performance.now(), false]; return; }
      t.haengt.push(n); t.ruf = [["Pling!", "Leuchtet!", "Hübsch!", "Noch eine!", "Fast fertig!", "Die letzte!"][t.haengt.length - 1], performance.now(), true];
      t.tempo += 18;
      if (t.haengt.length === HAKEN.length) { t.fertig = true; setTimeout(function () { api.fertig(true); }, 2400); }
    },
    tippen: function (api) { lichter.taste(api, "space"); },
    zeichne: function (api, now) {
      var c = api.ctx, t = api.team;
      if (!t.letzt) t.letzt = now;
      var dt = Math.min(0.05, (now - t.letzt) / 1000); t.letzt = now;
      if (!t.fertig) { t.x += t.dir * dt * t.tempo; if (t.x > 690) t.dir = -1; if (t.x < 110) t.dir = 1; }
      api.raum(ABEND, "abend");
      c.fillStyle = "rgba(20,20,50," + (0.45 - t.haengt.length * 0.05) + ")"; c.fillRect(0, 0, api.W, api.H);
      api.box(150, 58, 500, 52, 16, "#FFF6E1", 4);
      api.text("Ganz oben", 400, 75, 19, api.INK, true);
      api.text("Sechs Lampen an sechs Haken: " + t.haengt.length + " von 6", 400, 97, 13, api.INK);
      /* the wire with its hooks */
      c.strokeStyle = "#3A2A30"; c.lineWidth = 4; c.beginPath(); c.moveTo(80, 170); c.quadraticCurveTo(400, 230, 720, 170); c.stroke();
      HAKEN.forEach(function (h, i) {
        var y = 170 + 60 * (1 - Math.pow((h - 400) / 320, 2)) - 2, an = t.haengt.indexOf(i) >= 0;
        c.strokeStyle = "#3A2A30"; c.lineWidth = 3; c.beginPath(); c.moveTo(h, y); c.lineTo(h, y + 16); c.stroke();
        if (an) {
          var gl = c.createRadialGradient(h, y + 34, 2, h, y + 34, 46); gl.addColorStop(0, "rgba(255,226,120,0.9)"); gl.addColorStop(1, "rgba(255,226,120,0)");
          c.fillStyle = gl; c.beginPath(); c.arc(h, y + 34, 46, 0, Math.PI * 2); c.fill();
          c.fillStyle = ["#F2B632", "#F59AB5", "#8FD07A", "#5AA0C8", "#E5483B", "#C99BE0"][i]; c.strokeStyle = api.INK;
          c.beginPath(); c.ellipse(h, y + 34, 15, 19, 0, 0, Math.PI * 2); c.fill(); c.stroke();
        } else { c.fillStyle = "rgba(255,246,225,0.5)"; c.beginPath(); c.arc(h, y + 20, 6, 0, Math.PI * 2); c.fill(); }
      });
      /* Sweetheart on the ladder, gliding along */
      var ly = 170 + 60 * (1 - Math.pow((t.x - 400) / 320, 2));
      var lei = api.bild("spiel/sh/ab/leiter-farbe.webp");
      if (api.ready(lei)) { var lh = 590 - ly - 110, lw = lh * lei.naturalWidth / lei.naturalHeight; c.drawImage(lei, t.x - lw / 2 + 14, ly + 110, lw, lh); }
      api.sh("jubelt", t.x, ly + 126, 104, t.dir < 0);
      if (t.ruf && now - t.ruf[1] < 1300) { api.box(270, 520, 260, 50, 14, t.ruf[2] ? "#CFE8B8" : "#FBD6CF", 3); api.text(t.ruf[0], 400, 545, 16, api.INK); }
      if (t.fertig) { api.box(250, 440, 300, 56, 18, "#8FB84E", 4); api.text("Alles leuchtet!", 400, 468, 24, "#FFF6E1", true); }
    },
    auto: function (api) { var t = api.team; t.haengt = [0, 1, 2, 3, 4, 5]; t.fertig = true; setTimeout(function () { api.fertig(true); }, 300); }
  };

  /* =====================================================================
     The story in ten parts
     ===================================================================== */
  var LEUTE = [{ wer: "gs", x: 330, flip: true }, { wer: "cc", x: 450 }, { wer: "dv", x: 560, flip: true }, { wer: "bb", x: 690, flip: true }];
  var OHNE_BB = LEUTE.filter(function (p) { return p.wer !== "bb"; });

  AB.add({
    id: "gerecht", nr: 4, titel: "Gleich ist nicht immer gerecht",
    thema: "Gerechtigkeit · Gleichheit · Bedürfnisse",
    frage: "Ist gleich verteilt immer gerecht verteilt?",
    bild: ABEND, dauer: "etwa 45 Minuten · 10 Teile",
    text: "Heute Abend ist Laternenfest. Gold Standard verteilt alles ganz genau gleich, damit keiner streitet. Nur: Nicht alle haben die gleiche Aufgabe, nicht alle sind gleich hungrig. Und Sweetheart ist ziemlich klein.",
    start: "t1",
    teile: [
      { titel: "Laternenfest!", zeit: "Morgen", szene: "t1", text: "Heute Abend ist Laternenfest. Die ganze Stadt hilft mit." },
      { titel: "Zehn Kisten", zeit: "Morgen", szene: "t2", text: "Auf dem Festplatz stehen zehn Kisten. Gold Standard hat ausgerechnet, wie man sie verteilt." },
      { titel: "Zu klein", zeit: "Vormittag", szene: "t3", text: "Zwei Kisten für jeden. Reicht das auch für Sweetheart?" },
      { titel: "Die gerechte Verteilung", zeit: "Vormittag", szene: "t4", text: "Alle Kisten kommen in die Mitte." },
      { titel: "Znüni für alle", zeit: "Mittag", szene: "t5", text: "Mittagspause im Café. Ein Kuchen, fünf Bäuche." },
      { titel: "Eine Leiter", zeit: "Nachmittag", szene: "t6", text: "Es gibt nur eine Leiter. Und drei, die sie brauchen." },
      { titel: "Wer bekommt sie wann?", zeit: "Nachmittag", szene: "t7", text: "Ein Plan für die Leiter." },
      { titel: "Ganz oben", zeit: "Abend", szene: "t8", text: "Endlich: die Lichterkette." },
      { titel: "Laternen anzünden", zeit: "Abend", szene: "t9", text: "Die Laternen in der Stadt warten auf ihr Licht." },
      { titel: "Eine neue Liste", zeit: "Nacht", szene: "t10", text: "Das Laternenfest beginnt. Und Gold Standard hat etwas aufgeschrieben." }
    ],
    /* test paths: the boxes in Teil 3, the ladder in Teil 6, then the new list in Teil 10 */
    auto: {
      "0": [0, 1, 0], "1": [1, 3, 1], "2": [2, 0, 0, 2], "3": [3, 0, 1], "4": [0, 2, 0, 0], "5": [2, 1, 2, 1, 0], "6": [3, 2, 1, 2]
    },
    spiele: { turm: turm, kisten: kisten, znueni: znueni, plan: plan, lichter: lichter },
    szenen: {

      /* ---------- Teil 1: Laternenfest! ---------- */
      t1: [
        { musik: "froh" }, { licht: "tag" },
        { stadt: {
          ziel: "Alle treffen sich auf dem Festplatz. Gold Standard wartet schon.",
          start: [640, 1190],
          punkte: [
            { id: "t1gs", wer: "gs", at: [690, 1010], name: "mit Gold Standard reden", t: [
              { w: "gs", m: 1, t: function (m, g) {
                var vorher = g.draussen === "fragen" || g.draussen_repariert ? "Seit dem Turnier frage ich übrigens zuerst, bevor ich plane. Meistens. " : "";
                return vorher + "Heute Abend ist Laternenfest! Ich habe alles ausgerechnet. Alles! Komm auf den Festplatz.";
              } },
              { w: "gs", m: 0, t: "Ich habe eine Regel: Alle bekommen genau gleich viel. Dann kann keiner streiten." }
            ] },
            { id: "t1cc", wer: "cc", at: [868, 748], flip: true, name: "mit Charming Churro reden", t: [
              { w: "cc", m: 1, t: "Sweetheart! Ich stecke heute die Tanzfläche ab. Mit Bändern in allen Farben!" },
              { w: "cc", m: 1, t: "Und am Abend tanzen wir unter deiner Lichterkette. Du hängst sie doch auf, oder? Ganz oben?" },
              { w: "sh", p: "ab/sh-lacht-verlegen", t: "Ganz oben. Klar. Ganz … oben." }
            ] },
            { id: "t1dv", wer: "dv", at: [300, 728], name: "mit Dough Vinci reden", t: [
              { w: "dv", m: 1, t: function (m, g) { return (g.nichtich === "spaet" || g.nichtich === "sofort" || g.nichtich === "rat" ? "Ich male heute ein riesiges Wandbild. Und diesmal stelle ich alle Farbtöpfe auf den Boden. Man lernt dazu. " : "Ich male heute ein riesiges Wandbild für das Fest. ") + "Aber die Farbe unten muss zuerst trocknen. Kunst braucht Geduld. Sagt man." ; } }
            ] },
            { id: "t1cn", wer: "cn", at: [560, 432], flip: true, name: "mit Choc Noir reden", t: [
              { w: "cn", m: 0, t: "Ich trage die Stühle aus dem Museum zum Festplatz. Vierzig Stück. Ich habe sie gezählt. Zweimal." },
              { w: "cn", m: 0, t: "Warum ist der Stuhl nie müde? Weil er immer sitzt. … Ein Witz. Für die Moral der Truppe." }
            ] },
            { id: "t1fest", ort: "festplatz", name: "auf den Festplatz gehen", ziel: true, t: [{ szene: "t2" }] }
          ],
          fertig: function () { return null; }
        } }
      ],

      /* ---------- Teil 2: Zehn Kisten ---------- */
      t2: [
        { musik: "froh" },
        { ort: PLATZ, licht: "tag" }, { leute: LEUTE }, { sx: 140 },
        { w: "*", t: "Auf dem Festplatz stehen zehn Kisten mit Material." },
        { w: "gs", m: 1, t: "Zehn Kisten, fünf Helfer: zwei für jeden. Gleich ist gerecht. So streitet keiner!" },
        { w: "cc", m: 1, t: "Zwei Kisten! Wie schön ordentlich." },
        { w: "dv", m: 0, t: "Ordnung ist der Feind der Kunst. Aber gut, zwei." },
        { w: "*", t: "Sweetheart schaut nach oben. Die Lichterkette muss an den Laternenmast. Ganz, ganz oben." },
        { erkunden: {
          ziel: "Finde heraus, was alle für ihre Aufgabe brauchen.",
          punkte: [
            { id: "t2gs", x: 330, name: "Gold Standard fragen", t: [
              { w: "gs", m: 1, t: "Ich stelle die Tische auf. Dafür brauche ich eigentlich nur eine Kiste als Stufe. Aber zwei sind gerecht!" },
              { setze: { weiss_gs: true } }
            ] },
            { id: "t2cc", x: 450, name: "Charming Churro fragen", t: [
              { w: "cc", m: 0, t: "Ich stecke die Tanzfläche ab. Dafür reicht eine Kiste mit Bändern. Die zweite ist mein Hocker, wenn die Füsse müde werden." },
              { setze: { weiss_cc: true } }
            ] },
            { id: "t2dv", x: 560, name: "Dough Vinci fragen", t: [
              { w: "dv", m: 1, t: "Zwei Kisten Farbe für das Wandbild. Keine mehr, keine weniger. Selbst ein Genie kann nicht mit Luft malen." },
              { setze: { weiss_dv: true } }
            ] },
            { id: "t2bb", x: 690, name: "Biscoff fragen", t: [
              { w: "bb", m: 1, t: function (m, g) { return (g.nichtich === "spaet" ? "Heute bin ich wenigstens an nichts schuld. Noch nicht. " : "") + "Ich baue die Bühne. Zwei Kisten Bretter, das passt genau."; } },
              { w: "bb", m: 0, t: "Aber zuerst muss ich kurz weg. Choc Noir braucht Hilfe mit den Stühlen. Bin gleich zurück!" },
              { weg: "bb" },
              { setze: { weiss_bb: true } }
            ] }
          ],
          fertig: function (m) {
            var n = (m.weiss_gs ? 1 : 0) + (m.weiss_cc ? 1 : 0) + (m.weiss_dv ? 1 : 0) + (m.weiss_bb ? 1 : 0);
            return n >= 3 && m.weiss_bb ? [{ w: "sh", p: "denkt", t: "Alle haben zwei. Aber nicht alle brauchen zwei. Und ich? Ich probiere es einfach mal." }, { szene: "t3" }] : null;
          }
        } }
      ],

      /* ---------- Teil 3: Zu klein ---------- */
      t3: [
        { musik: "froh" },
        { ort: PLATZ, licht: "tag" }, { leute: OHNE_BB }, { sx: 220 },
        { w: "*", t: "Sweetheart nimmt seine zwei Kisten und stellt sie unter den Laternenmast." },
        { spiel: "turm" },
        { w: "sh", p: "ab/sh-kisten", t: "Mir fehlen noch ungefähr … zwei Kisten Höhe." },
        { musik: "spannend" },
        { w: "sh", p: "spricht", t: "Gold Standard, ich komme nicht bis oben. Kann ich mehr Kisten haben?" },
        { w: "gs", m: 2, t: "Mehr? Aber dann hast du mehr als die anderen. Das wäre ungleich! Und ungleich ist ungerecht. Oder?" },
        { inneres: {
          frage: "Ist das gerecht?",
          gedanken: [
            { name: "Gerechtigkeit", farbe: "#DBA946", t: "Alle haben gleich viel. Aber ich kann meine Aufgabe trotzdem nicht machen." },
            { name: "Ärger", farbe: "#E5483B", t: "Es ist nicht meine Schuld, dass ich klein bin!" },
            { name: "Peinlich", farbe: "#F59AB5", t: "Ich will nicht der sein, der immer mehr braucht." },
            { name: "Verständnis", farbe: "#C5604F", t: "Gold Standard will nur, dass keiner streitet. Das ist ja eigentlich lieb." },
            { name: "Eigene Wünsche", farbe: "#E08A4A", t: "Ich möchte die Lichter so gern selbst aufhängen. Das ist meine Aufgabe." }
          ],
          schluss: "Sweetheart darf sagen, was er braucht. Das ist nicht unverschämt. Und Gold Standard darf eine gute Absicht haben, auch wenn sein Plan nicht passt."
        } },
        { frage: "Was sagt oder tut Sweetheart?", wahl: [
          { t: "«Gleich ist nicht immer gerecht. Ich brauche mehr, weil meine Aufgabe höher ist und ich kleiner bin.»", tun: [
            { setze: { weg: "sagen" } }, { merke: { gerecht: "sagen" } },
            { w: "gs", m: 2, t: "Hm. Das habe ich nicht bedacht. Aber woher nehmen wir die Kisten?" },
            { w: "sh", p: "spricht", t: "Vielleicht braucht nicht jeder zwei. Dürfen wir es zusammen anschauen?" },
            { wert: "selbstachtung", warum: "Sweetheart hat gesagt, was er braucht, ohne sich dafür zu schämen. Auch seine Aufgabe zählt." }
          ] },
          { t: "«Können wir alle einmal sagen, was wir wirklich brauchen?»", tun: [
            { setze: { weg: "fragen" } }, { merke: { gerecht: "fragen" } },
            { w: "gs", m: 0, t: "Alle fragen? Das steht nicht auf meiner Liste. … Na gut. Kurze Runde!" },
            { w: "*", t: "Einer nach dem anderen sagt, was er braucht. Es sind nicht bei allen zwei." },
            { wert: "verstaendnis", warum: "Sweetheart hat gemerkt: Bevor man gerecht verteilen kann, muss man wissen, was die anderen wirklich brauchen." }
          ] },
          { t: "Heimlich zwei Kisten von den anderen nehmen.", tun: [
            { setze: { weg: "heimlich" } }, { merke: { gerecht: "heimlich" } },
            { w: "*", t: "Sweetheart schnappt sich eine Kiste von Charming Churro und eine von Gold Standard. Keiner sieht es." },
            { w: "cc", m: 2, t: "Moment. Wo ist mein Hocker? Ich hatte doch zwei!" },
            { w: "gs", m: 2, t: "Bei mir fehlt auch eine! Hier stimmt etwas nicht. Die Liste stimmt nicht!" },
            { frage: "Alle suchen. Was macht Sweetheart?", wahl: [
              { t: "«Ich war es. Ich hätte fragen sollen.»", tun: [
                { w: "cc", m: 0, t: "Darling, du hättest doch einfach fragen können! Ich hätte dir die Kiste gegeben." },
                { w: "sh", p: "ab/sh-schaemt", t: "Ich dachte, es wäre peinlich, mehr zu brauchen. Ich bringe sie zurück, und dann fragen wir richtig." },
                { wert: "ehrlichkeit", warum: "Sweetheart hat zuerst heimlich genommen. Dann hat er es zugegeben, bevor jemand anderes verdächtigt wurde." }
              ] },
              { t: "Die Kisten heimlich zurückstellen und dann fragen.", tun: [
                { w: "*", t: "Sweetheart stellt die Kisten leise zurück. Dann holt er tief Luft." },
                { w: "sh", p: "spricht", t: "Ich brauche mehr Kisten als die anderen. Darf ich euch fragen, ob jemand eine übrig hat?" },
                { w: "cc", m: 1, t: "Natürlich! Warum hast du nicht gleich gefragt?" },
                { wert: "integritaet", warum: "Sweetheart hat gemerkt, dass Nehmen ohne Fragen sich falsch anfühlt, auch wenn es keiner sieht. Und er hat es geändert." }
              ] }
            ] }
          ] },
          { t: "Nichts sagen und es irgendwie mit zwei Kisten versuchen.", tun: [
            { setze: { weg: "still" } }, { merke: { gerecht: "still" } },
            { w: "*", t: "Sweetheart stellt sich auf die Zehenspitzen auf seine zwei Kisten. Die Kisten wackeln. Sweetheart wackelt." },
            { w: "*", t: "Plumps! Er landet weich in Charming Churros Blumenkiste." },
            { w: "cc", m: 2, t: "Sweetheart! Alles gut?" },
            { w: "sh", p: "verwirrt", t: "Alles gut. Ich wollte nur nicht mehr verlangen als die anderen." },
            { w: "gs", m: 3, t: "Du bist runtergefallen, weil meine Verteilung nicht passt. Das wollte ich nicht. Komm, wir schauen es zusammen an." },
            { wert: "selbstachtung", warum: "Sweetheart hat gemerkt: Wer nie sagt, was er braucht, macht es sich selbst schwer. Auch er darf etwas brauchen." }
          ] }
        ] },
        { szene: "t4" }
      ],

      /* ---------- Teil 4: Die gerechte Verteilung ---------- */
      t4: [
        { musik: "froh" },
        { ort: PLATZ, licht: "tag" }, { leute: OHNE_BB }, { sx: 220 },
        { w: "*", t: "Alle Kisten kommen in die Mitte. Auch Biscoffs zwei, er ist ja noch weg. Jetzt wird neu verteilt." },
        { spiel: "kisten" },
        { w: "gs", m: 0, t: "Nicht alle haben gleich viel. Aber alle können ihre Aufgabe machen." },
        { w: "gs", m: 2, t: "Ist das jetzt gerecht? Meine Liste ist ganz durcheinander." },
        { w: "sh", p: "spricht", t: "Gleich ist manchmal gerecht. Aber nicht immer. Manchmal ist es gerechter, wenn jeder bekommt, was er braucht." },
        { w: "cc", m: 1, t: "Und mein Hocker? Ich setze mich einfach auf Biscoffs Bühne. Die ist ja bald fertig." },
        { w: "gs", m: 0, t: "Wo IST Biscoff eigentlich? Er ist schon eine Stunde weg. Das steht so nicht auf meiner Liste." },
        { wert: "fairness", warum: "Sweetheart hat erlebt, dass gleich verteilt und gerecht verteilt nicht immer dasselbe ist." },
        { w: "gs", m: 1, t: "Egal. Mittagspause! Im Café gibt es Kuchen. Für jeden gleich viel. Natürlich." },
        { w: "*", t: "Gold Standard hört sich selbst zu. Dann zieht er die Augenbrauen hoch." },
        { w: "gs", m: 2, t: "… Oder? Hm." },
        { szene: "t5" }
      ],

      /* ---------- Teil 5: Znüni für alle ---------- */
      t5: [
        { musik: "froh" }, { licht: "tag" },
        { folgen: ["gs", "cc"] },
        { stadt: {
          ziel: "Mittagspause im Café. Unterwegs kannst du nach Biscoff schauen.",
          start: [628, 1000],
          punkte: [
            { id: "t5bb", wer: "bb", at: [560, 432], name: "zu Biscoff und Choc Noir gehen", t: [
              { w: "*", t: "Vor dem Museum stehen Biscoff und Choc Noir. Biscoff trägt drei Stühle auf einmal. Choc Noir humpelt." },
              { w: "bb", m: 2, t: "Sweetheart! Choc Noir ist über einen Stuhl gestolpert. Jetzt trage ich halt alle. Ich komme gleich zum Festplatz!" },
              { w: "cn", m: 3, t: "Ein Detektiv stolpert nicht. Er … untersucht den Boden. Sehr gründlich." },
              { w: "sh", p: "hoert-zu", t: "Soll ich dir einen Stuhl abnehmen?" },
              { w: "bb", m: 1, t: "Geht schon! Aber spar mir ein Stück Kuchen auf, ja? Ich habe heute noch nichts gegessen." },
              { setze: { sahBB: true } }
            ] },
            { id: "t5dv", wer: "dv", at: [300, 728], name: "mit Dough Vinci reden", t: [
              { w: "dv", m: 1, t: "Ich komme mit ins Café! Ein Genie braucht Kuchen. Viel Kuchen." }
            ] },
            { id: "t5cafe", ort: "cafe", name: "ins Café gehen", ziel: true, t: [{ szene: "t5b" }] }
          ],
          fertig: function () { return null; }
        } }
      ],
      t5b: [
        { musik: "froh" },
        { ort: CAFE_FEST, licht: "tag" }, { leute: [{ wer: "gs", x: 330, flip: true }, { wer: "cc", x: 455 }, { wer: "dv", x: 580, flip: true }] }, { sx: 160 },
        { w: "gs", m: 1, t: "Ein Kuchen, zehn Stück. Fünf von uns. Zwei für jeden!" },
        { w: "*", t: "Da geht die Tür auf. Biscoff kommt herein, ganz ausser Atem." },
        { stelle: { wer: "bb", x: 710, b: 1, flip: true } },
        { w: "bb", m: 2, t: "Ist noch Kuchen da? Mein Bauch redet schon den ganzen Morgen mit mir." },
        { w: "gs", m: 0, t: function (m) { return m.weg === "fragen" || m.weg === "sagen" ? "Diesmal frage ich zuerst. Sweetheart, verteilst du? Du kannst das." : "Sweetheart, verteilst du? Ich glaube, ich bin heute nicht mehr der Beste im Verteilen."; } },
        { spiel: "znueni" },
        { w: "cc", m: 1, t: "Ein Stück reicht mir wirklich. Ich hätte das zweite nur gegessen, weil es da war." },
        { w: "dv", m: 0, t: "Drei hätte ich gern gehabt. Aber zwei sind genug. Wollen und brauchen. Hm. Das muss ich malen." },
        { w: "bb", m: 1, t: "Danke, Sweetheart. Jetzt habe ich wieder Kraft für die Bühne. Und für das Dach!" },
        { wert: "verstaendnis", warum: "Sweetheart hat beim Kuchen gemerkt: Wollen und brauchen ist nicht dasselbe. Und hungrig ist nicht jeder gleich." },
        { szene: "t6" }
      ],

      /* ---------- Teil 6: Eine Leiter ---------- */
      t6: [
        { musik: "spannend" },
        { ort: PLATZ, licht: "tag" },
        { leute: [LEITER, { wer: "dv", x: 520, b: 0, flip: true }, { wer: "gs", x: 330, flip: true }] }, { sx: 210 },
        { w: "*", t: "Am Nachmittag gibt es ein neues Problem: Es gibt nur EINE Leiter." },
        { w: "dv", m: 1, t: "Ich hatte sie zuerst! Wer zuerst kommt, malt zuerst. So ist das in der Kunst." },
        { w: "*", t: "Da kommt Biscoff angerannt, mit einem Brett unter dem Arm." },
        { stelle: { wer: "bb", x: 690, flip: true } },
        { w: "bb", m: 2, t: "Ich brauche die Leiter für das Bühnendach! Ich bin spät dran, ich weiss, ich weiss!" },
        { w: "gs", m: 0, t: "Zu spät ist zu spät, Biscoff. Wer zu spät kommt, kommt zuletzt dran. Das ist doch gerecht?" },
        { w: "sh", p: "denkt", t: function (m) { return m.sahBB ? "Moment. Biscoff war spät, weil er für Choc Noir die Stühle getragen hat. Das habe ich gesehen." : "Und ich brauche die Leiter auch, für die Lichterkette …"; } },
        { frage: "Was schlägt Sweetheart vor?", wahl: [
          { t: "«Dough Vinci war zuerst da. Ich warte.»", tun: [
            { setze: { leiter: "warten" } }, { merke: { leiter: "warten" } },
            { w: "dv", m: 1, t: "Danke! Ein Keks mit Geduld." },
            { w: "*", t: "Dough Vinci klettert hinauf und taucht den Pinsel ein. Unten ist die Farbe noch nass. Es tropft. Es läuft. Das Wandbild verläuft." },
            { w: "dv", m: 3, t: "Oh nein. Ich hätte warten sollen, bis es trocken ist. Vielleicht brauchen wir doch einen Plan." },
            { wert: "geduld", warum: "Sweetheart hat gewartet, ohne zu drängeln. Und er hat gesehen, dass auch Warten einen guten Plan braucht." }
          ] },
          { t: "«Wir machen einen Plan: Jeder bekommt die Leiter, wenn er sie braucht.»", tun: [
            { setze: { leiter: "reihe" } }, { merke: { leiter: "reihe" } },
            { w: "gs", m: 1, t: "Ein Plan! Endlich sagt jemand das schönste Wort der Welt." },
            { wert: "fairness", warum: "Sweetheart hat einen Weg gesucht, bei dem alle zu ihrem Recht kommen, nicht nur der Schnellste." }
          ] },
          { t: "«Biscoff kam zu spät, also ist er zuletzt dran.»", tun: [
            { setze: { leiter: "zuletzt" } },
            { w: "bb", m: 3, t: "Aber … ich war zu spät, weil ich Choc Noir geholfen habe, die Stühle zu tragen. Er hat sich am Fuss wehgetan." },
            { wenn: function (m) { return m.sahBB; }, dann: [{ w: "sh", p: "ab/sh-schaemt", t: "Stimmt. Das habe ich ja gesehen. Und trotzdem habe ich es vergessen." }],
              sonst: [{ w: "sh", p: "besorgt", t: "Oh. Das wusste ich nicht." }] },
            { frage: "Und jetzt?", wahl: [
              { t: "«Dann zählt das. Wer anderen hilft, soll dafür nicht bestraft werden.»", tun: [
                { merke: { leiter: "zuletzt" } },
                { w: "bb", m: 1, t: "Echt? Danke, Sweetheart." },
                { wert: "verstaendnis", warum: "Sweetheart hatte schnell geurteilt. Dann hat er erfahren, warum Biscoff zu spät war, und seine Meinung geändert." }
              ] },
              { t: "«Trotzdem: Regel ist Regel.»", tun: [
                { merke: { leiter: "zuletzt" } },
                { w: "bb", m: 3, t: "Okay." },
                { w: "gs", m: 0, t: "Hm. Weisst du, Sweetheart … meine Regeln sind auch nicht immer gut. Das habe ich heute Morgen gelernt." },
                { w: "sh", p: "denkt", t: "… Du hast recht. Eine Regel, die Helfen bestraft, ist keine gute Regel." },
                { wert: "verstaendnis", warum: "Sweetheart hat sich an eine Regel geklammert. Gold Standard hat ihm gezeigt, dass man Regeln auch hinterfragen darf." }
              ] }
            ] }
          ] },
          { t: "«Fragen wir zuerst, was in welcher Reihenfolge passieren muss.»", tun: [
            { setze: { leiter: "fragen" } }, { merke: { leiter: "fragen" } },
            { w: "bb", m: 0, t: "Also … die Lichterkette hängt am Bühnendach. Ohne Dach keine Lichter." },
            { w: "dv", m: 2, t: "Und mein Bild muss unten zuerst trocknen. Hm. Vielleicht war ich doch nicht zuerst dran." },
            { wert: "verstaendnis", warum: "Sweetheart hat zuerst gefragt, was alle brauchen und warum, bevor entschieden wurde." }
          ] }
        ] },
        { szene: "t7" }
      ],

      /* ---------- Teil 7: Wer bekommt sie wann? ---------- */
      t7: [
        { musik: "froh" },
        { ort: PLATZ, licht: "tag" },
        { leute: [LEITER, { wer: "gs", x: 330, flip: true }, { wer: "dv", x: 520, flip: true }, { wer: "bb", x: 690, flip: true }] }, { sx: 210 },
        { w: "gs", m: 1, t: "Also gut. Wer bekommt die Leiter wann?" },
        { spiel: "plan" },
        { w: "*", t: "Zuerst baut Biscoff das Dach. Dann hängt Sweetheart die Lichter auf. Am Abend, wenn alles trocken ist, malt Dough Vinci oben weiter." },
        { wenn: function (m) { return m.leiter === "warten"; }, dann: [
          { w: "dv", m: 0, t: "Und die verlaufene Stelle? Daraus mache ich einen Regenbogen. Das war von Anfang an der Plan. Ganz bestimmt." }
        ] },
        { w: "bb", m: 1, t: "Ein Dach! Fertig! Und es hält! Ich habe es dreimal geschüttelt." },
        { w: "gs", m: 0, t: "Bitte nicht mehr schütteln." },
        { szene: "t8" }
      ],

      /* ---------- Teil 8: Ganz oben ---------- */
      t8: [
        { musik: "froh" },
        { ort: ABEND, licht: "abend" }, { leute: [{ wer: "cc", x: 560, b: 1 }, { wer: "bb", x: 680, flip: true }] }, { sx: 220 },
        { w: "*", t: "Die Sonne geht unter. Jetzt ist Sweetheart dran: die Leiter, die Lichterkette, ganz oben." },
        { w: "cc", m: 1, t: function (m) { return m.weg === "heimlich" ? "Und die Kiste, die du mir heute Morgen stibitzt hast, halte ich jetzt fest. Damit die Leiter nicht wackelt." : "Ich halte die Leiter fest, Darling. Sie wackelt nicht. Ich wackle höchstens mit den Hüften."; } },
        { spiel: "lichter" },
        { w: "sh", p: "ab/sh-kisten-winkt", t: "Es leuchtet! Ich habe es geschafft! Ganz oben!" },
        { w: "bb", m: 1, t: "Und es hängt an meinem Dach! Wir sind ein Team: Dach und Licht." },
        { wert: "selbstachtung", warum: "Sweetheart hat seine eigene Aufgabe geschafft. Mit genug Kisten und einer Leiter, weil er bekommen hat, was er braucht." },
        { szene: "t9" }
      ],

      /* ---------- Teil 9: Laternen anzünden ---------- */
      t9: [
        { musik: "nacht" }, { licht: "abend" },
        { folgen: ["bb"] },
        { stadt: {
          ziel: function (m) { var n = (m._v_t9cn ? 1 : 0) + (m._v_t9gs ? 1 : 0) + (m._v_t9dv ? 1 : 0); return n < 3 ? "Die Laternen in der Stadt warten auf ihr Licht. Zünde bei den Freunden die Laternen an: " + n + " von 3." : "Alle Laternen brennen. Auf zum Festplatz!"; },
          start: [628, 1000],
          punkte: [
            { id: "t9cn", wer: "cn", at: [560, 432], flip: true, name: "Choc Noirs Laterne anzünden", t: [
              { w: "cn", m: 1, t: "Danke. Und danke an Biscoff für die Stühle. Ein Detektiv vergisst nicht, wer ihm geholfen hat." },
              { w: "cn", m: 0, t: function (m) { return m.leiter === "zuletzt" ? "Ich habe gehört, dass er dafür zuletzt an die Leiter durfte. Hm. Das schreibe ich mir auf." : "Wer hilft, sollte nicht der Letzte sein. Das schreibe ich mir auf."; } }
            ] },
            { id: "t9gs", wer: "gs", at: [880, 745], flip: true, name: "Gold Standards Laterne anzünden", t: [
              { w: "gs", m: 0, t: "Weisst du, was ich heute gelernt habe? Gleich ist einfach. Gerecht ist schwieriger. Man muss fragen." },
              { w: "gs", m: 1, t: "Ich habe schon angefangen, eine neue Liste zu schreiben." }
            ] },
            { id: "t9dv", wer: "dv", at: [300, 728], name: "Dough Vincis Laterne anzünden", t: [
              { w: "dv", m: 1, t: function (m) { return m.leiter === "warten" ? "Mein Regenbogen ist fertig! Der, der zuerst ein Unfall war. Pssst." : "Mein Wandbild ist fertig. Getrocknet und alles. Geduld ist doch eine Kunst."; } }
            ] },
            { id: "t9fest", ort: "festplatz", name: "auf den Festplatz gehen", ziel: true, wenn: function (m) { return m._v_t9cn && m._v_t9gs && m._v_t9dv; }, t: [{ szene: "t10" }] }
          ],
          fertig: function () { return null; }
        } }
      ],

      /* ---------- Teil 10: Eine neue Liste ---------- */
      t10: [
        { musik: "fest" },
        { ort: ABEND, licht: "tag" },
        { leute: [{ wer: "gs", x: 300 }, { wer: "cc", x: 410, b: 1 }, { wer: "dv", x: 520, flip: true }, { wer: "bb", x: 630, b: 1, flip: true }, { wer: "cn", x: 730, flip: true }] }, { sx: 160 },
        { w: "*", t: "Die Laternen leuchten. Die Lichterkette hängt über der Bühne, ganz oben. Sweetheart hat sie selbst aufgehängt." },
        { w: "cc", m: 1, t: "Darling, es ist wunderschön. Und schau: Mein Hocker ist jetzt eine Bühne." },
        { w: "gs", m: 0, t: "Ich habe eine neue Liste geschrieben. Aber die erste Regel sollst du aussuchen, Sweetheart." },
        { frage: "Was soll ganz oben auf Gold Standards neuer Liste stehen?", wahl: [
          { t: "«Zuerst fragen, was jeder braucht.»", tun: [{ setze: { regel: "fragen" } }] },
          { t: "«Wer anderen hilft, wird nicht bestraft.»", tun: [{ setze: { regel: "helfen" } }] },
          { t: "«Gleich ist gut. Gerecht ist besser.»", tun: [{ setze: { regel: "gerecht" } }] }
        ] },
        { w: "gs", m: 1, t: function (m) { return "Notiert! Ganz oben: «" + ({ fragen: "Zuerst fragen, was jeder braucht.", helfen: "Wer anderen hilft, wird nicht bestraft.", gerecht: "Gleich ist gut. Gerecht ist besser." }[m.regel]) + "» Und darunter, ganz klein: «Manchmal braucht einer mehr. Das ist okay.»"; } },
        { w: "dv", m: 1, t: "Und daneben habe ich gemalt: ein Herz. Mit Leiter." },
        { szene: "augen" }
      ],
      augen: [
        { musik: "ruhig" },
        { augen: {
          titel: "Was haben die anderen gedacht?",
          seiten: [
            ["gs", 0, "Gleich ist einfach. Dann kann mir keiner vorwerfen, ich hätte jemanden bevorzugt. Aber einfach ist nicht immer richtig."],
            ["cc", 0, "Ich wollte die zweite Kiste als Hocker und das zweite Stück Kuchen, weil es da war. Brauchen und wollen ist nicht das Gleiche."],
            ["bb", function (m) { return m.leiter === "zuletzt" ? 3 : 0; }, "Ich war zu spät, weil ich geholfen habe. Am schlimmsten wäre gewesen, wenn keiner gefragt hätte, warum."],
            ["sh", "denkt", "Ich wollte nicht mehr verlangen als die anderen. Aber ich durfte sagen, was ich brauche. Und die anderen auch."]
          ],
          schluss: "Gerecht heisst nicht immer, dass alle das Gleiche bekommen. Manchmal heisst es, dass alle bekommen, was sie brauchen."
        } },
        { tagebuch: {
          text: function (m) {
            var a = m.weg === "heimlich" ? "Heute habe ich zuerst heimlich Kisten genommen, weil ich mich geschämt habe, mehr zu brauchen. Dann habe ich es richtig gemacht und gefragt." :
              m.weg === "still" ? "Heute wollte ich nicht mehr verlangen als die anderen. Ich bin in die Blumenkiste gefallen. Dann haben wir zusammen neu verteilt." :
              m.weg === "fragen" ? "Heute haben wir alle gesagt, was wir wirklich brauchen. Es waren nicht bei allen zwei Kisten." :
              "Heute habe ich gesagt, dass ich mehr Kisten brauche, weil meine Aufgabe höher ist. Gold Standard war zuerst überrascht.";
            return a + " Beim Kuchen hat Biscoff drei Stück bekommen, weil er am hungrigsten war. Und am Abend habe ich die Lichterkette ganz oben aufgehängt.";
          },
          auswahl: [
            "Gleich ist nicht immer gerecht.",
            "Ich darf sagen, was ich brauche.",
            "Brauchen und wollen ist nicht dasselbe.",
            "Bevor man urteilt, lohnt es sich zu fragen, warum.",
            "Ein guter Plan denkt an alle."
          ]
        } },
        { ende: 1 }
      ]
    }
  });
})();
