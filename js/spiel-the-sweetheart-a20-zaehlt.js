/* =====================================================================
   Sweethearts Abenteuer – Kapitel 20: «Was wirklich zählt» (the finale)
   Ethical reasoning · collective responsibility · everyone's strength.
   The town gives the old boathouse by the river to whoever repairs it by
   Saturday. Every DARLING wants it for something different – and people
   who are not even in the room need it too. Ten parts, all over the town.
   The format of this file (teile, stadt, folgen …) is explained at the top
   of js/spiel-the-sweetheart-abenteuer.js.

   The finale can be played at ANY time, also first. It looks back on the
   journey through the engine's record (finished adventures by title,
   values in the Herzenskompass, Kapitel 1 from its own save) and through
   the shared memory of other adventures, always with a fallback:
     g.draussen, g.draussen_repariert (Kapitel 2) – Biscoff
     g.nichtich (Kapitel 3) – Dough Vinci; if it is "nie", Sweetheart gets
       one more chance to tell the truth here (then g.nichtich = "spaet")
     g.gerecht (Kapitel 4) – Gold Standard
     g.mut, g.mut_repariert (Kapitel 17) – Charming Churro
     g.entschuldigung (Kapitel 18) – Dough Vinci
     g.ichwichtig_buehne (Kapitel 19) – Sweetheart himself
   Remembered (g = D.merk):
     g.zaehlt = "abstimmen" | "teilen" | "fragen" | "fuermich" | "zuerst"
     g.zaehlt_wahrheit = true when Sweetheart finally told Dough Vinci here
   Herzenskompass: verstaendnis, fairness, respekt, dankbarkeit, integritaet, geduld.
   The mayor, Herr Huber, Frau Brunner, the librarian and the school
   children are only mentioned in the text; they are never drawn.
   ===================================================================== */
(function () {
  "use strict";
  var AB = window.SH_ABENTEUER;
  if (!AB) return;

  var PLATZ = "spiel/gs/ort-festplatz.webp", KELLER = "spiel/gs/ort-keller.webp", ZIMMER = "spiel/sh/ort-zimmer.webp";
  var BOOT = "spiel/sh/ab/ort-bootshaus.webp", BOOTINNEN = "spiel/sh/ab/ort-bootshaus-innen.webp";
  var BIBLIOTHEK = "spiel/cn/ort-bibliothek.webp", FLOHMARKT = "spiel/sh/ab/ort-flohmarkt-schleifen.webp";
  function D() { return AB.daten ? AB.daten() : { gespielt: {}, werte: {} }; }
  function bbFreund(g) { return g.draussen === "fragen" || g.draussen === "wechseln" || g.draussen === "neu" || g.draussen_repariert; }
  function mutGeholfen(g) { return g.mut === "allein" || g.mut === "zusammen" || g.mut === "erwachsene" || g.mut === "ablenken"; }
  function festGespielt() {
    try { var s = JSON.parse(window.localStorage.getItem("darlings-sweetheart-2") || "null"); return !!(s && s.f && s.f.ende); } catch (err) { return false; }
  }
  function erlebt() {
    var d = D();
    return AB.liste.filter(function (a) { return a.id !== "zaehlt" && d.gespielt[a.id]; }).sort(function (a, b) { return a.nr - b.nr; });
  }
  function werteZahl() {
    var d = D();
    return (AB.WERTE || []).filter(function (w) { return (d.werte[w.id] || []).length; }).length;
  }
  function rueckblick() {
    var liste = erlebt(), fest = festGespielt();
    if (!liste.length && !fest) return "Sweetheart schlägt sein Tagebuch auf. Es ist noch ganz neu. Vielleicht fängt heute etwas Grosses an.";
    var titel = liste.slice(0, 3).map(function (a) { return "«" + a.titel + "»"; });
    if (fest) titel.unshift("«Das grosse Fest»");
    var rest = liste.length + (fest ? 1 : 0) - titel.length;
    return "Sweetheart blättert in seinem Tagebuch. " + titel.join(", ") + (rest > 0 ? " und noch " + rest + (rest === 1 ? " Abenteuer" : " andere Abenteuer") : "") +
      ". Und in seinem Herzenskompass leuchten " + werteZahl() + " von 16 Stücken.";
  }
  function zeilen(api, txt, x, y, breite, size, farbe, mitte) {
    var c = api.ctx, worte = String(txt).split(" "), line = "", yy = y;
    c.font = "700 " + size + "px Andika, Verdana, sans-serif";
    worte.forEach(function (w) {
      var test = line ? line + " " + w : w;
      if (c.measureText(test).width > breite && line) { api.text(line, x, yy, size, farbe || api.INK, false, mitte ? "center" : "left"); line = w; yy += size + 4; }
      else line = test;
    });
    if (line) api.text(line, x, yy, size, farbe || api.INK, false, mitte ? "center" : "left");
  }
  var NAMEN = { gs: "Gold Standard", dv: "Dough Vinci", cc: "Charming Churro", bb: "Biscoff", cn: "Choc Noir" };

  /* =====================================================================
     Small games
     ===================================================================== */

  /* ---------- Teil 6: Das Leck – search the dark cellar with a lamp ---------- */
  var LECK = [628, 196];
  var leck = {
    pfeile: "alle",
    start: function (api) {
      var t = api.team;
      t.x = 200; t.y = 380; t.fertig = false; t.sagt = "Irgendwo tropft es. Leuchte die Wände ab. Leertaste: hier ist es!"; t.versuche = 0;
      api.hinweis("Pfeile: die Lampe bewegen. Leertaste: «Hier tropft es!»");
    },
    taste: function (api, k) {
      var t = api.team;
      if (t.fertig) return;
      if (k === "left") t.x = Math.max(60, t.x - 40);
      if (k === "right") t.x = Math.min(740, t.x + 40);
      if (k === "up") t.y = Math.max(70, t.y - 40);
      if (k === "down") t.y = Math.min(540, t.y + 40);
      if (k !== "space") return;
      var d = Math.hypot(t.x - LECK[0], t.y - LECK[1]);
      t.versuche++;
      if (d < 70) { t.fertig = true; t.sagt = "Spur gefunden! Ein Loch im Dach. Das Wasser läuft die Wand hinunter."; setTimeout(function () { api.fertig({ versuche: t.versuche }); }, 2000); }
      else t.sagt = d < 180 ? "Ganz nah! Ich höre es tropfen. Noch ein bisschen weiter " + (t.y > LECK[1] + 50 ? "nach oben." : t.x < LECK[0] ? "nach rechts." : "nach links.") : "Hier ist es trocken. Hör mal: Das Tropfen kommt eher von " + (t.x < LECK[0] ? "rechts" : "links") + (t.y > LECK[1] + 120 ? ", weiter oben." : ".");
    },
    tippen: function (api, x, y) { var t = api.team; t.x = Math.max(60, Math.min(740, x)); t.y = Math.max(70, Math.min(540, y)); leck.taste(api, "space"); },
    zeichne: function (api, now) {
      var c = api.ctx, t = api.team;
      api.raum(KELLER, "tag");
      // drops from the leak (only visible in the light)
      for (var i = 0; i < 3; i++) {
        var p = ((now / 900) + i / 3) % 1;
        c.fillStyle = "#5AA0C8"; c.beginPath(); c.ellipse(LECK[0], LECK[1] + p * 260, 5, 8, 0, 0, Math.PI * 2); c.fill();
      }
      c.fillStyle = "rgba(90,160,200,0.45)"; c.beginPath(); c.ellipse(LECK[0], LECK[1] + 270, 50, 12, 0, 0, Math.PI * 2); c.fill();
      // the darkness with a hole for the lamp
      var r = t.fertig ? 900 : 95;
      c.fillStyle = "rgba(12,8,18,0.9)"; c.beginPath(); c.rect(0, 0, api.W, api.H); c.arc(t.x, t.y, r, 0, Math.PI * 2, true); c.fill();
      var g = c.createRadialGradient(t.x, t.y, 10, t.x, t.y, r); g.addColorStop(0, "rgba(255,236,160,0.25)"); g.addColorStop(1, "rgba(255,236,160,0)");
      c.fillStyle = g; c.beginPath(); c.arc(t.x, t.y, r, 0, Math.PI * 2); c.fill();
      api.box(170, 12, 460, 64, 14, "#FFF6E1", 3);
      api.text("Wo tropft es?", 400, 34, 20, api.INK, true);
      api.text("Pfeile: Lampe bewegen · Leertaste: «Hier tropft es!»", 400, 60, 13, api.INK);
      api.box(110, 514, 580, 72, 14, t.fertig ? "#E2F1D2" : "#FFF6E1", 3);
      api.kopf("cn", t.fertig ? 1 : 0, 150, 580, 58);
      zeilen(api, t.sagt, 420, 534, 470, 14, api.INK, true);
    },
    auto: function (api) { var t = api.team; t.x = LECK[0]; t.y = LECK[1]; t.fertig = true; setTimeout(function () { api.fertig({ versuche: 1 }); }, 300); }
  };

  /* ---------- Teil 7: Zuhören – catch the important sentences in Herr Huber's long story ---------- */
  var HUBER = [
    { t: "Vor vierzig Jahren war hier alles voller Boote. Rote, blaue, eins hatte sogar einen Hut." },
    { t: "Mein erstes Boot hiess Lisbeth. Wie meine Tante. Sie konnte nicht schwimmen. Das Boot schon." },
    { t: "Das alte Ventil im Keller muss man zuerst nach links drehen. Zweimal.", wichtig: "Zweimal nach links." },
    { t: "Einmal ist mir eine Ente ins Boot gestiegen. Sie ist bis zur Brücke mitgefahren. Ohne zu bezahlen." },
    { t: "Im Winter friert der Steg manchmal. Dann rutscht man wie auf Seife." },
    { t: "Und danach einmal nach rechts. Ganz fest. Dann ist es zu.", wichtig: "Dann einmal nach rechts." },
    { t: "Früher gab es hier jeden Sonntag Musik. Mit einer Handorgel. Ich habe dazu gepfiffen. Falsch, aber laut." },
    { t: "Wisst ihr, was das Schönste an einem Bootshaus ist? Dass man nie allein darin ist. Irgendwer kommt immer vorbei." }
  ];
  var zuhoeren = {
    pfeile: false,
    start: function (api) {
      var t = api.team;
      t.i = 0; t.t0 = performance.now(); t.notiz = []; t.sagt = null; t.fertig = false; t.runde = 0; t.daneben = 0;
      api.hinweis("Hör Herrn Huber gut zu. Leertaste, wenn er etwas über das Ventil sagt!");
    },
    taste: function (api, k) {
      var t = api.team;
      if (t.fertig || k !== "space") return;
      var s = HUBER[t.i];
      if (s.wichtig) {
        if (t.notiz.indexOf(s.wichtig) < 0) t.notiz.push(s.wichtig);
        t.sagt = "Notiert: «" + s.wichtig + "»";
        if (t.notiz.length >= 2) { t.fertig = true; setTimeout(function () { api.fertig({ daneben: t.daneben, runden: t.runde }); }, 2200); }
      } else { t.daneben++; t.sagt = "Eine schöne Geschichte. Aber nicht übers Ventil."; }
    },
    tippen: function (api) { zuhoeren.taste(api, "space"); },
    zeichne: function (api, now) {
      var c = api.ctx, t = api.team;
      if (!t.fertig && now - t.t0 > 4200) {
        t.i++; t.t0 = now; t.sagt = null;
        if (t.i >= HUBER.length) { t.i = 0; t.runde++; }
      }
      api.raum(BOOT, "abend");
      c.fillStyle = "rgba(40,20,40,0.35)"; c.fillRect(0, 0, api.W, api.H);
      api.box(140, 12, 520, 64, 14, "#FFF6E1", 3);
      api.text("Herr Huber erzählt", 400, 34, 20, api.INK, true);
      api.text("Leertaste, wenn er etwas über das Ventil sagt!", 400, 60, 13, api.INK);
      var s = HUBER[t.i], a = Math.min(1, (now - t.t0) / 400);
      c.globalAlpha = a;
      api.box(90, 120, 620, 150, 18, "#FFFDF4", 4);
      c.fillStyle = "#FFFDF4"; c.beginPath(); c.moveTo(380, 268); c.lineTo(420, 268); c.lineTo(392, 300); c.closePath(); c.fill();
      api.text("Herr Huber:", 120, 146, 14, "#C5604F", false, "left");
      zeilen(api, "«" + s.t + "»", 120, 176, 560, 18);
      c.globalAlpha = 1;
      if (t.runde > 0 && t.i === 0 && now - t.t0 < 4200) api.text("(Habe ich das schon erzählt? Egal, nochmal von vorn!)", 400, 296, 13, "#FFF6E1");
      // progress of the story
      HUBER.forEach(function (x, i) { c.fillStyle = i === t.i ? "#F2B632" : "rgba(255,246,225,0.5)"; c.beginPath(); c.arc(400 - (HUBER.length - 1) * 11 + i * 22, 330, 6, 0, Math.PI * 2); c.fill(); });
      api.sh("hoert-zu", 230, 560, 150, false);
      // Sweetheart's notes
      api.box(470, 380, 290, 150, 14, "#FFF6E1", 3);
      api.text("Sweethearts Notizen", 615, 402, 14, "#C5604F");
      t.notiz.forEach(function (n, i) { api.text("✓ " + n, 490, 436 + i * 32, 15, api.INK, false, "left"); });
      if (!t.notiz.length) api.text("(noch leer)", 615, 450, 13, "rgba(58,29,18,0.5)");
      if (t.sagt) { api.box(140, 540, 520, 46, 14, t.sagt.charAt(0) === "N" ? "#E2F1D2" : "#FFF1C2", 3); api.text(t.sagt, 400, 563, 15, api.INK); }
    },
    auto: function (api) { var t = api.team; t.notiz = ["Zweimal nach links.", "Dann einmal nach rechts."]; t.fertig = true; setTimeout(function () { api.fertig({ daneben: 0, runden: 0 }); }, 300); }
  };

  /* ---------- Teil 7: Das Ventil – left, left, right ---------- */
  var RICHTIG = ["l", "l", "r"];
  var ventil = {
    pfeile: "lr",
    start: function (api) {
      var t = api.team;
      t.folge = []; t.dreh = 0; t.ziel = 0; t.fertig = false; t.sagt = "Was hat Herr Huber gesagt? ← dreht nach links, → nach rechts.";
      api.hinweis("← links drehen, → rechts drehen. So, wie Herr Huber es erzählt hat.");
    },
    taste: function (api, k) {
      var t = api.team;
      if (t.fertig || (k !== "left" && k !== "right")) return;
      var r = k === "left" ? "l" : "r";
      t.folge.push(r); t.ziel += r === "l" ? -Math.PI / 2 : Math.PI / 2;
      var ok = t.folge.every(function (x, i) { return x === RICHTIG[i]; });
      if (!ok) { t.sagt = "Knirsch! Es klemmt. Zurück auf Anfang. Wie war das nochmal?"; t.folge = []; t.ziel = 0; return; }
      if (t.folge.length === RICHTIG.length) { t.fertig = true; t.sagt = "Klack! Das Ventil ist zu. Kein Tropfen mehr!"; setTimeout(function () { api.fertig(true); }, 2000); }
      else t.sagt = t.folge.length === 1 ? "Es bewegt sich! Weiter so." : "Noch ein Dreh …";
    },
    tippen: function (api, x) { ventil.taste(api, x < 400 ? "left" : "right"); },
    zeichne: function (api, now) {
      var c = api.ctx, t = api.team;
      t.dreh += (t.ziel - t.dreh) * 0.15;
      api.raum(KELLER, "tag");
      c.fillStyle = "rgba(20,12,24,0.5)"; c.fillRect(0, 0, api.W, api.H);
      api.box(160, 14, 480, 52, 14, "#FFF6E1", 3);
      api.text("Das alte Ventil", 400, 40, 20, api.INK, true);
      // the pipe and the wheel
      c.fillStyle = "#8A8F96"; c.fillRect(0, 290, 800, 40); c.strokeStyle = api.INK; c.lineWidth = 3; c.strokeRect(-4, 290, 808, 40);
      c.save(); c.translate(400, 300); c.rotate(t.dreh);
      c.strokeStyle = "#B23A2E"; c.lineWidth = 18; c.beginPath(); c.arc(0, 0, 110, 0, Math.PI * 2); c.stroke();
      c.strokeStyle = api.INK; c.lineWidth = 3; c.beginPath(); c.arc(0, 0, 120, 0, Math.PI * 2); c.stroke(); c.beginPath(); c.arc(0, 0, 100, 0, Math.PI * 2); c.stroke();
      for (var i = 0; i < 4; i++) { c.save(); c.rotate(i * Math.PI / 2); c.fillStyle = "#B23A2E"; c.fillRect(-8, -100, 16, 100); c.strokeRect(-8, -100, 16, 100); c.restore(); }
      c.fillStyle = "#6E665D"; c.beginPath(); c.arc(0, 0, 22, 0, Math.PI * 2); c.fill(); c.stroke();
      c.restore();
      api.box(600, 90, 180, 96, 12, "#FFF6E1", 2);
      api.text("Notizen:", 690, 108, 13, "#C5604F");
      api.text("Zweimal nach links.", 690, 134, 12, api.INK);
      api.text("Dann einmal nach rechts.", 690, 158, 12, api.INK);
      t.folge.forEach(function (f, i) { api.text(f === "l" ? "↺" : "↻", 330 + i * 70, 470, 34, "#FFF6E1", true); });
      api.box(140, 520, 520, 56, 14, t.fertig ? "#E2F1D2" : "#FFF6E1", 3);
      zeilen(api, t.sagt, 400, 540, 490, 15, api.INK, true);
      if (!t.fertig) { api.text("←", 120, 300, 40, "#FFF6E1", true); api.text("→", 680, 300, 40, "#FFF6E1", true); }
    },
    auto: function (api) { var t = api.team; t.folge = RICHTIG.slice(); t.fertig = true; setTimeout(function () { api.fertig(true); }, 300); }
  };

  /* ---------- Teil 8: the week plan of the boathouse ---------- */
  var TAGE = ["Mo", "Di", "Mi", "Do", "Fr", "Sa"], ZEIT = ["Vormittag", "Nachmittag"];
  var WER = ["gs", "dv", "cc", "bb", "cn", "sh"];
  var WAS = { gs: "Café", dv: "Atelier", cc: "Tanz", bb: "Werkstatt", cn: "Leseclub", sh: "Für alle" };
  var FARBE = { gs: "#E3A94E", dv: "#8FA24B", cc: "#F2B632", bb: "#D9903A", cn: "#7A5646", sh: "#F28A3C" };
  function zellen(p, w) { var r = []; p.forEach(function (tag, d) { tag.forEach(function (x, z) { if (x === w) r.push([d, z]); }); }); return r; }
  function gleicherTag(p, a, b) { return p.some(function (tag) { return (tag[0] === a || tag[1] === a) && (tag[0] === b || tag[1] === b); }); }
  var WUENSCHE = [
    { wer: "dv", t: "Ich brauche Licht. Darum nur am Vormittag.", ok: function (p) { return zellen(p, "dv").every(function (c) { return c[1] === 0; }); } },
    { wer: "gs", t: "Das Café am Nachmittag. Dann haben die Leute Zeit.", ok: function (p) { return zellen(p, "gs").every(function (c) { return c[1] === 1; }); } },
    { wer: "sh", t: "Offen für alle am Nachmittag, auch für die Schulkinder.", ok: function (p) { return zellen(p, "sh").every(function (c) { return c[1] === 1; }); } },
    { wer: "cc", t: "Tanzen ist laut. Nicht am gleichen Tag wie der Leseclub.", ok: function (p) { return !gleicherTag(p, "cc", "cn"); } },
    { wer: "cn", t: "Lesen braucht Ruhe. Nicht am gleichen Tag wie Churro.", ok: function (p) { return !gleicherTag(p, "cc", "cn"); } },
    { wer: "bb", t: "Meine Werkstatt staubt. Nicht am gleichen Tag wie das Café.", ok: function (p) { return !gleicherTag(p, "bb", "gs"); } }
  ];
  var LOESUNG = [["dv", "gs"], ["dv", "gs"], ["cc", "sh"], ["cc", "sh"], ["cn", "bb"], ["cn", "bb"]];
  var GX = 150, GY = 96, GW = 100, GH = 78;
  function anzahl(p, w) { return zellen(p, w).length; }
  function voll(p) { return p.every(function (tag) { return tag[0] && tag[1]; }); }
  var wochenplan = {
    pfeile: "alle",
    start: function (api) {
      var t = api.team;
      t.p = TAGE.map(function () { return [null, null]; }); t.d = 0; t.z = 0; t.fertig = false; t.druck = 0; t.tipp = false;
      api.hinweis("Pfeile: ein Feld wählen. Leertaste: wer ist dann im Bootshaus? Alle bekommen zwei Felder.");
    },
    taste: function (api, k) {
      var t = api.team;
      if (t.fertig) return;
      if (k === "left") t.d = (t.d + 5) % 6;
      if (k === "right") t.d = (t.d + 1) % 6;
      if (k === "up" || k === "down") t.z = 1 - t.z;
      if (k !== "space") return;
      var jetzt = t.p[t.d][t.z], i = jetzt ? WER.indexOf(jetzt) + 1 : 0, next = null;
      for (var n = 0; n < WER.length + 1; n++, i++) {
        if (i >= WER.length) { next = null; break; }
        if (anzahl(t.p, WER[i]) < 2) { next = WER[i]; break; }
      }
      t.p[t.d][t.z] = next; t.druck++;
      if (t.druck === 30 && !t.tipp) { t.tipp = true; api.hinweis("Tipp: Fang mit den Wünschen an, die genau eine Tageszeit wollen. Dough Vinci, Gold Standard, Sweetheart."); }
      if (voll(t.p) && WUENSCHE.every(function (w) { return w.ok(t.p); })) { t.fertig = true; setTimeout(function () { api.fertig(true); }, 2400); }
    },
    tippen: function (api, x, y) {
      var t = api.team, d = Math.floor((x - GX) / GW), z = Math.floor((y - GY) / GH);
      if (d < 0 || d > 5 || z < 0 || z > 1) return;
      t.d = d; t.z = z; wochenplan.taste(api, "space");
    },
    zeichne: function (api) {
      var c = api.ctx, t = api.team, ganz = voll(t.p);
      api.raum(BOOTINNEN, "abend");
      c.fillStyle = "rgba(255,246,225,0.7)"; c.fillRect(0, 0, api.W, api.H);
      api.box(110, 10, 580, 62, 16, "#FFF6E1", 4);
      api.text("Der Wochenplan fürs Bootshaus", 400, 30, 20, api.INK, true);
      api.text("Alle sechs bekommen zwei Felder. Und alle Wünsche sollen passen.", 400, 56, 14, api.INK);
      TAGE.forEach(function (tag, d) { api.text(tag, GX + d * GW + GW / 2, GY - 10, 15, api.INK, true); });
      ZEIT.forEach(function (z, i) { api.text(z, GX - 70, GY + i * GH + GH / 2, 13, api.INK); });
      var schlecht = {};
      if (ganz) WUENSCHE.forEach(function (w) {
        if (w.ok(t.p)) return;
        if (w.wer === "cc" || w.wer === "cn" || w.wer === "bb") {
          var a = w.wer === "bb" ? ["bb", "gs"] : ["cc", "cn"];
          t.p.forEach(function (tag, d) { if ((tag[0] === a[0] || tag[1] === a[0]) && (tag[0] === a[1] || tag[1] === a[1])) { schlecht[d + "-0"] = schlecht[d + "-1"] = true; } });
        } else zellen(t.p, w.wer).forEach(function (cc) { if (cc[1] !== (w.wer === "dv" ? 0 : 1)) schlecht[cc[0] + "-" + cc[1]] = true; });
      });
      t.p.forEach(function (tag, d) {
        tag.forEach(function (w, z) {
          var x = GX + d * GW, y = GY + z * GH, an = d === t.d && z === t.z;
          api.box(x + 3, y + 3, GW - 6, GH - 6, 10, w ? FARBE[w] : "#FFFDF6", schlecht[d + "-" + z] ? 4 : 2);
          if (schlecht[d + "-" + z]) { c.strokeStyle = "#C5604F"; c.lineWidth = 4; api.rr(c, x + 3, y + 3, GW - 6, GH - 6, 10); c.stroke(); }
          if (w) {
            if (w === "sh") api.sh("herz", x + GW / 2, y + 50, 42, false); else api.kopf(w, 1, x + GW / 2, y + 52, 46);
            api.text(WAS[w], x + GW / 2, y + 64, 12, w === "cn" ? "#FFF6E1" : api.INK);
          }
          if (an && !t.fertig) { c.strokeStyle = "#F2B632"; c.lineWidth = 5; api.rr(c, x, y, GW, GH, 12); c.stroke(); }
        });
      });
      WER.forEach(function (w, i) {
        var x = 70 + i * 112, n = anzahl(t.p, w);
        api.box(x - 46, 262, 96, 34, 10, n === 2 ? "#E2F1D2" : "#FFFDF6", 2);
        api.text(WAS[w] + " " + n + "/2", x + 2, 279, 12, api.INK);
      });
      WUENSCHE.forEach(function (wu, i) {
        var x = i < 3 ? 20 : 406, y = 310 + (i % 3) * 64, ok = wu.ok(t.p);
        api.box(x, y, 374, 56, 10, ok && ganz ? "#E2F1D2" : !ok ? "#FBD6CF" : "#FFFDF6", 2);
        if (wu.wer === "sh") api.sh("steht", x + 26, y + 52, 44, false); else api.kopf(wu.wer, ok ? 1 : 0, x + 26, y + 52, 46);
        zeilen(api, wu.t, x + 56, y + 20, 270, 12);
        api.text(ok ? (ganz ? "✓" : "…") : "✗", x + 354, y + 28, 20, ok ? "#3D7A2A" : "#C5604F");
      });
      if (t.fertig) { api.box(220, 506, 360, 40, 12, "#8FB84E", 3); api.text("Ein Haus. Sechs Wünsche. Alle haben Platz.", 400, 526, 15, "#FFF6E1"); }
      else if (ganz) { api.box(200, 506, 400, 40, 12, "#FFF6E1", 2); api.text("Alle Felder sind voll. Wo steht noch ein ✗?", 400, 526, 14, api.INK); }
    },
    auto: function (api) { var t = api.team; t.p = LOESUNG.map(function (x) { return x.slice(); }); t.fertig = true; setTimeout(function () { api.fertig(true); }, 300); }
  };

  /* ---------- Teil 9: a painted moment (Sweetheart with his lantern) ---------- */
  var laterneBild = {
    pfeile: false,
    start: function (api) { api.team.t0 = performance.now(); api.hinweis("Leertaste: weiter."); },
    taste: function (api, k) { if (k === "space" && performance.now() - api.team.t0 > 700) api.fertig(true); },
    tippen: function (api) { laterneBild.taste(api, "space"); },
    zeichne: function (api, now) {
      var c = api.ctx, t = api.team, img = api.bild("spiel/sh/ab/bild-laterne.webp");
      api.raum(BOOT, "nacht");
      c.fillStyle = "rgba(14,10,30,0.55)"; c.fillRect(0, 0, api.W, api.H);
      c.globalAlpha = Math.min(1, (now - t.t0) / 600);
      if (api.ready(img)) { var h = 440, w = h * img.naturalWidth / img.naturalHeight; api.box(400 - w / 2 - 10, 30, w + 20, h + 20, 16, "#FFF6E1", 4); c.drawImage(img, 400 - w / 2, 40, w, h); }
      c.globalAlpha = 1;
      api.box(120, 512, 560, 64, 14, "#FFF6E1", 3);
      zeilen(api, "Heute Abend leuchtet das Bootshaus. Sweetheart bringt allen eine Laterne. Niemand soll vergessen werden.", 400, 532, 520, 15, api.INK, true);
    },
    auto: function (api) { setTimeout(function () { api.fertig(true); }, 300); }
  };

  /* =====================================================================
     The story in ten parts
     ===================================================================== */
  var LEUTE_PLATZ = [
    { wer: "gs", x: 240, b: 1 }, { wer: "dv", x: 350, b: 2 },
    { wer: "cc", x: 470, b: 0, flip: true }, { wer: "bb", x: 590, b: 0 },
    { wer: "cn", x: 710, b: 0, flip: true }
  ];
  var LEUTE_INNEN = [
    { wer: "gs", x: 260, b: 0 }, { wer: "dv", x: 370, b: 3 },
    { wer: "cc", x: 480, b: 2, flip: true }, { wer: "bb", x: 600, b: 3 },
    { wer: "cn", x: 715, b: 2, flip: true }
  ];
  function eingeladen(m) { return ["gs", "dv", "cc", "bb", "cn"].filter(function (w) { return m["inv_" + w]; }); }
  function einladen(w, zeile, m2) {
    var steps = [{ w: w, m: m2 === undefined ? 1 : m2, t: zeile }, { setze: {} }, { folgen: function (m) { return eingeladen(m).slice(-3); } }];
    steps[1].setze["inv_" + w] = true;
    return steps;
  }

  AB.add({
    id: "zaehlt", nr: 20, titel: "Was wirklich zählt",
    thema: "Verantwortung für alle · Verständnis · Fairness",
    frage: "Wenn alle etwas anderes wollen: Was ist dann gerecht?",
    bild: BOOT, dauer: "etwa 50 Minuten · 10 Teile",
    text: "Die Stadt schenkt das alte Bootshaus am Fluss allen, die es bis Samstag reparieren. Gold Standard will ein Café, Dough Vinci ein Atelier, Churro ein Tanzstudio, Biscoff eine Werkstatt, Choc Noir einen Leseclub. Und Sweetheart? Ein grosses Abenteuer für alle.",
    start: "t1",
    teile: [
      { titel: "Mein Tagebuch", zeit: "Montagmorgen", szene: "t1", text: "Sweetheart schaut zurück. Und dann aus dem Fenster." },
      { titel: "Die Glocke auf dem Festplatz", zeit: "Montag", szene: "t2", text: "Auf dem Festplatz läutet die Glocke. Die Bürgermeisterin hat eine Neuigkeit." },
      { titel: "Das alte Bootshaus", zeit: "Montagmittag", szene: "t3", text: "Am Fluss steht ein Haus, das niemand mehr benutzt. Noch nicht." },
      { titel: "Wer bekommt das Haus?", zeit: "Montagmittag", szene: "t4", text: "Fünf Freunde, fünf Wünsche, ein Haus." },
      { titel: "Die Leisen", zeit: "Dienstag", szene: "t5", text: "Wer braucht das Haus noch, sagt es aber nicht laut?" },
      { titel: "Wasser im Keller", zeit: "Donnerstag", szene: "t6", text: "Bevor jemand das Haus benutzt, muss es repariert werden. Und im Keller steht Wasser." },
      { titel: "Das alte Ventil", zeit: "Donnerstagabend", szene: "t7", text: "Herr Huber erzählt gern lange Geschichten. Irgendwo darin steckt die Lösung." },
      { titel: "Ein Plan für alle", zeit: "Freitag", szene: "t8", text: "Das Haus ist trocken. Jetzt kommt die schwierigste Aufgabe." },
      { titel: "Laternen am Fluss", zeit: "Samstagabend", szene: "t9", text: "Heute wird das Bootshaus eingeweiht. Alle sollen dabei sein." },
      { titel: "Was wirklich zählt", zeit: "Samstagnacht", szene: "t10", text: "Ein Haus, sechs Freunde und ganz viele Laternen." }
    ],
    /* test paths: the decision in Teil 4 (and on path 0 the second answer after the vote) */
    auto: { "0": [0, 0], "1": [1], "2": [2], "3": [3], "4": [4] },
    spiele: { leck: leck, zuhoeren: zuhoeren, ventil: ventil, wochenplan: wochenplan, laterne: laterneBild },
    szenen: {

      /* ---------- Teil 1: Mein Tagebuch ---------- */
      t1: [
        { musik: "ruhig" },
        { ort: ZIMMER, licht: "tag" }, { leute: [] }, { sx: 330 }, { pose: "ab/sh-schreibt-feder" },
        { w: "*", t: function () { return rueckblick(); } },
        { pose: null },
        { erkunden: {
          ziel: "Schau dich in deinem Zimmer um.",
          punkte: [
            { id: "t1regal", x: 150, name: "das Regal ansehen", t: [
              { w: "*", t: function (m, g) {
                var dinge = [];
                if (g.draussen) dinge.push("eine kleine Murmel von Biscoffs verkehrter Bahn");
                if (g.entschuldigung) dinge.push("Grosis Stiftdose mit dem neuen roten Stift");
                if (g.ichwichtig_buehne) dinge.push("das Programmheft der Offenen Bühne");
                if (g.nichtich) dinge.push("ein Postkarten-Bild der Sternennacht");
                return dinge.length ? "Auf dem Regal liegen Erinnerungen: " + dinge.join(", ") + "." : "Auf dem Regal ist noch viel Platz. Platz für neue Erinnerungen.";
              } },
              { w: "sh", p: "ab/sh-geruehrt", t: function (m, g) { return g.draussen || g.entschuldigung || g.ichwichtig_buehne || g.nichtich ? "Bei jedem Ding weiss ich noch, wie es sich angefühlt hat. Nicht immer gut. Aber immer wichtig." : "Irgendwann ist dieses Regal voll. Mit Geschichten."; } }
            ] },
            { id: "t1fenster", x: 620, name: "aus dem Fenster schauen", t: [
              { w: "*", t: "Ganz hinten am Fluss steht ein altes Bootshaus. Das Dach ist schief. Seit Jahren war niemand mehr drin." },
              { w: "sh", p: "denkt", t: "Eigentlich schade. So ein schönes Haus. Und keiner benutzt es." }
            ] },
            { id: "t1tagebuch", x: 330, name: "ins Tagebuch schreiben", t: [
              { pose: "ab/sh-schreibt-feder" },
              { w: "sh", p: "ab/sh-schreibt-feder", t: "Liebes Tagebuch. Heute möchte ich etwas machen, bei dem alle dabei sind. Wirklich alle." },
              { pose: null }
            ] }
          ],
          fertig: function (m) { return m._v_t1fenster && m._v_t1tagebuch ? [
            { w: "*", t: "Da läutet draussen die grosse Glocke vom Festplatz. Dreimal. Das heisst: Neuigkeiten!" },
            { szene: "t2" }
          ] : null; }
        } }
      ],

      /* ---------- Teil 2: Die Glocke auf dem Festplatz ---------- */
      t2: [
        { musik: "froh" }, { licht: "tag" },
        { stadt: {
          ziel: "Die Glocke läutet auf dem Festplatz. Geh hin!",
          start: [640, 1190],
          punkte: [
            { id: "t2bb", wer: "bb", at: [522, 958], b: 0, name: "mit Biscoff reden", t: [
              { w: "bb", m: 2, t: "Die Glocke! Ich renne. Also, ich gehe schnell. Mit Kaffee kann man nicht rennen." }
            ] },
            { id: "t2fest", ort: "festplatz", name: "auf den Festplatz gehen", ziel: true, t: [
              { ort: PLATZ, licht: "tag" }, { leute: LEUTE_PLATZ }, { sx: 120 },
              { w: "*", t: "Die Bürgermeisterin steigt auf eine Kiste." },
              { w: "*", t: "«Das alte Bootshaus am Fluss steht seit Jahren leer. Wer es bis Samstag repariert, darf es ein Jahr lang benutzen. Es gehört dann allen, die mitgemacht haben.»" },
              { w: "gs", m: 1, t: "Ein Bootshaus! Das wird mein zweites Café. Ich habe schon eine Liste. Natürlich." },
              { w: "dv", m: 1, t: "Ein Atelier am Wasser! Das Licht! Die Enten! Die Kunst!" },
              { w: "*", t: "Alle reden gleichzeitig. Sweetheart geht von einem zum anderen." },
              { erkunden: {
                ziel: "Frag alle, wofür sie das Bootshaus wollen.",
                punkte: [
                  { id: "t2gs", x: 240, name: "mit Gold Standard reden", t: [
                    { w: "gs", m: 1, t: "Ein Café mit Terrasse am Fluss. Mit Kuchen am Nachmittag, wenn die Leute Zeit haben." },
                    { w: "gs", m: 0, t: function (m, g) { return g.gerecht === "sagen" || g.gerecht === "fragen" ? "Und ich weiss seit dem Laternenfest: Gleich ist nicht immer gerecht. Also schauen wir, wer wie viel braucht. Oder? … Oder ich mache einfach eine Liste." : g.gerecht === "heimlich" ? "Und diesmal zähle ich alles genau. Kisten, Stühle, Tassen. Man weiss ja nie, wer heimlich etwas nimmt." : "Ich habe schon ausgerechnet: sechs Tische passen hinein. Genau sechs."; } }
                  ] },
                  { id: "t2dv", x: 350, name: "mit Dough Vinci reden", t: [
                    { w: "dv", m: 1, t: "Ein offenes Atelier! Jeder darf malen. Aber nur am Vormittag, da ist das Licht am schönsten." },
                    { wenn: function (m, g) { return !!g.entschuldigung; }, dann: [
                      { w: "dv", m: 0, t: "Und keine Sorge: Wenn ich Farben ausleihe, frage ich vorher. Siehst du? Neuer Dough Vinci. Steht immer noch auf meiner Hand." }
                    ] },
                    { wenn: function (m, g) { return g.nichtich === "nie"; }, dann: [
                      { w: "dv", m: 0, t: "Mein Sternennacht-Bild hängt übrigens wieder. Ich habe damals ja Biscoff verdächtigt. Wer es wirklich war, weiss ich bis heute nicht." },
                      { w: "sh", p: "ab/sh-schaemt", t: "(Ich weiss es. Ich war es.)" },
                      { setze: { nagt: true } }
                    ] }
                  ] },
                  { id: "t2cc", x: 470, name: "mit Charming Churro reden", t: [
                    { w: "cc", m: 1, t: "Ein Tanzstudio mit Spiegeln! Musik, Licht, Applaus!" },
                    { w: "cc", m: 0, t: function (m, g) {
                      if (mutGeholfen(g)) return "Weisst du, seit dem Flohmarkt fühle ich mich mit dir viel mutiger. Du warst da, als es darauf ankam.";
                      if (g.mut === "weg" && g.mut_repariert) return "Weisst du noch, der Flohmarkt? Du hast zuerst weggeschaut. Aber du bist zurückgekommen. Das vergesse ich nicht.";
                      return "Und du, Darling? Du sagst immer, was die anderen wollen. Was willst eigentlich du?";
                    } }
                  ] },
                  { id: "t2bb2", x: 590, name: "mit Biscoff reden", t: [
                    { w: "bb", m: 2, t: "Eine Werkstatt für alle! Mit Werkzeug zum Ausleihen. Es staubt halt ein bisschen. Und knallt manchmal." },
                    { w: "bb", m: 0, t: function (m, g) {
                      if (bbFreund(g)) return "Weisst du noch, die Murmelbahn? Du hast mich damals gefragt, was ich kann. Darum frage ich jetzt dich: Machst du mit?";
                      if (g.draussen) return "Aber wahrscheinlich bekommen es eh die anderen. Bei Gruppen bin ich meistens der, der draussen bleibt.";
                      return "Aber wahrscheinlich will es eh jemand Wichtigeres. Ich frage lieber nicht zu laut.";
                    } }
                  ] },
                  { id: "t2cn", x: 710, name: "mit Choc Noir reden", t: [
                    { w: "cn", m: 0, t: "Ein Leseclub. Ruhig. Mit Krimis. Und ohne Konfetti." },
                    { w: "cn", m: 2, t: "Ich habe übrigens schon ermittelt: Das Dach ist undicht, der Keller ist nass, und alle wollen etwas anderes. Ein klassischer Fall." }
                  ] }
                ],
                fertig: function (m) { return m._v_t2gs && m._v_t2dv && m._v_t2cc && m._v_t2bb2 && m._v_t2cn ? [
                  { w: "gs", m: 1, t: "Genug geredet! Wir schauen es uns an. Alle zum Fluss!" },
                  { szene: "t3" }
                ] : null; }
              } }
            ] }
          ],
          fertig: function () { return null; }
        } }
      ],

      /* ---------- Teil 3: Das alte Bootshaus ---------- */
      t3: [
        { musik: "froh" }, { licht: "tag" },
        { folgen: ["gs", "bb", "cc"] },
        { stadt: {
          ziel: "Geh mit allen zum Bootshaus. Der Wegweiser steht links am Fluss.",
          start: [628, 1000],
          punkte: [
            { id: "t3cn", wer: "cn", at: [300, 728], name: "mit Choc Noir reden", t: [
              { w: "cn", m: 0, t: "Ich gehe vor und sichere Spuren. Bitte nicht auf die Spuren treten. Oder auf mich." }
            ] },
            { id: "t3boot", platz: "bootshaus", name: "zum Bootshaus gehen", ziel: true, t: [
              { ort: BOOT, licht: "tag" }, { leute: [{ wer: "gs", x: 610, b: 0, flip: true }, { wer: "bb", x: 700, b: 0, flip: true }] }, { sx: 240 },
              { w: "*", t: "Am Fluss steht das alte Bootshaus. Die Tür klemmt, das Dach ist schief, und es riecht nach nassem Holz. Und trotzdem: Es ist wunderschön." },
              { erkunden: {
                ziel: "Schau dir das Bootshaus von aussen an.",
                punkte: [
                  { id: "t3tuer", x: 470, name: "an der Tür rütteln", t: [
                    { w: "*", t: "Die Tür klemmt. Biscoff drückt. Gold Standard zieht. Dann geht sie auf. Zusammen mit der Klinke." },
                    { w: "bb", m: 1, t: "Die Klinke repariere ich. Ich habe zwölf Klinken zu Hause. Fragt nicht warum." }
                  ] },
                  { id: "t3dach", x: 330, name: "das Dach ansehen", t: [
                    { w: "*", t: "Im Dach ist ein Loch, so gross wie ein Teller. Ein Spatz schaut heraus und beschwert sich." },
                    { w: "gs", m: 0, t: "Punkt eins auf meiner Reparaturliste: Dach. Punkt zwei: Spatz fragen, ob er bleiben will." }
                  ] },
                  { id: "t3steg", x: 720, name: "zum Steg gehen", t: [
                    { w: "*", t: "Auf dem Steg sitzt ein alter Mann mit Strohhut und flickt sein Ruderboot. Das ist Herr Huber. Er kommt seit vierzig Jahren hierher." },
                    { w: "*", t: "Er schaut kurz auf, nickt und flickt weiter. Er sagt nichts. Aber er hört alles." },
                    { setze: { huber_gesehen: true } }
                  ] },
                  { id: "t3fenster", x: 140, name: "durchs Fenster schauen", t: [
                    { w: "*", t: "Vor dem Fenster sitzen drei Schulkinder auf der Mauer und machen Hausaufgaben auf den Knien." },
                    { w: "*", t: "Eines fragt leise: «Dürfen wir hier mal drinnen Hausaufgaben machen? Zu Hause ist es so laut.» Aber niemand antwortet. Die Grossen sind zu beschäftigt." },
                    { setze: { kinder_gesehen: true } }
                  ] }
                ],
                fertig: function (m) { return m._v_t3tuer && m._v_t3dach && m._v_t3steg ? [
                  { w: "*", t: "Dann gehen alle hinein." },
                  { szene: "t4" }
                ] : null; }
              } }
            ] }
          ],
          fertig: function () { return null; }
        } }
      ],

      /* ---------- Teil 4: Wer bekommt das Haus? ---------- */
      t4: [
        { musik: "spannend" },
        { ort: BOOTINNEN, licht: "tag" }, { leute: LEUTE_INNEN }, { sx: 130 },
        { w: "*", t: "Drinnen hängen Ruder an der Wand und ein altes Boot an der Decke. Durch das Tor sieht man den Fluss." },
        { w: "gs", m: 0, t: "Hier kommt die Theke hin." },
        { w: "dv", m: 2, t: "Hier kommt meine Staffelei hin!" },
        { w: "cc", m: 2, t: "Genau da wollte ich tanzen!" },
        { w: "bb", m: 3, t: "Und meine Werkbank?" },
        { w: "cn", m: 3, t: "Ich höre hier drin kein einziges ruhiges Wort." },
        { w: "*", t: function (m) { return (m.kinder_gesehen ? "Draussen sitzen immer noch die Schulkinder auf der Mauer. " : "") + (m.huber_gesehen ? "Und auf dem Steg flickt Herr Huber sein Boot. " : "") + "Aber das hört gerade keiner. Alle werden lauter."; } },
        { w: "gs", m: 3, t: "So kommen wir nicht weiter. Ich habe einen Vorschlag: Wir stimmen ab!" },
        { pose: "denkt" },
        { inneres: {
          frage: "Alle wollen das Bootshaus. Alle haben gute Gründe.",
          gedanken: [
            { name: "Mein Wunsch", farbe: "#D97B8A", t: function (m, g) { return g.ichwichtig_buehne ? "Ich wünsche mir einen Ort, an dem alle willkommen sind. Seit der Offenen Bühne weiss ich: Das darf ich auch laut sagen." : "Ich wünsche mir einen Ort, an dem alle willkommen sind. Aber darf ich das überhaupt sagen?"; } },
            { name: "Verständnis", farbe: "#C5604F", t: "Gold, Dough, Churro, Biscoff, Choc Noir: Jeder Wunsch ist schön. Keiner ist falsch." },
            { name: "Angst vor Streit", farbe: "#749CBE", t: "Gleich streiten alle. Vielleicht ist danach die Freundschaft kaputt." },
            { name: "Gerechtigkeit", farbe: "#86A47C", t: "Herr Huber und die Schulkinder sind auch da. Sie fragt keiner." },
            { name: "Hoffnung", farbe: "#DBA946", t: "Vielleicht gibt es eine Lösung, an die noch keiner gedacht hat." }
          ],
          schluss: "Wenn viele etwas brauchen, gibt es selten eine Lösung, die für alle perfekt ist. Aber es gibt Lösungen, bei denen niemand vergessen wird."
        } },
        { pose: null },
        { frage: "Was sagt Sweetheart?", wahl: [
          { t: "«Gut, stimmen wir ab. Die Mehrheit entscheidet.»", tun: [
            { setze: { weg: "abstimmen" } }, { merke: { zaehlt: "abstimmen" } }, { szene: "t4abstimmen" }
          ] },
          { t: "«Jeder bekommt einen Teil der Woche!»", tun: [
            { setze: { weg: "teilen" } }, { merke: { zaehlt: "teilen" } },
            { w: "sh", p: "spricht", t: "Wartet! Und wenn jeder einen Teil der Woche bekommt? Ein Haus, sechs Wünsche." },
            { w: "gs", m: 2, t: "Einen Plan für alle? Das ist … der schönste Plan, den ich nicht selbst gemacht habe." },
            { w: "cn", m: 0, t: "Und Herr Huber? Und die Schulkinder?" },
            { w: "sh", p: "spricht", t: "Die fragen wir auch. Am Nachmittag mache ich das Haus für alle auf." },
            { szene: "t5" }
          ] },
          { t: "«Wir haben jemanden vergessen: Herr Huber und die Schulkinder.»", tun: [
            { setze: { weg: "fragen" } }, { merke: { zaehlt: "fragen" } },
            { w: "sh", p: "spricht", t: "Moment. Wir haben jemanden vergessen. Herr Huber ist schon vierzig Jahre hier. Und die Kinder draussen warten." },
            { w: "*", t: "Alle drehen sich um. Herr Huber schaut überrascht von seinem Boot auf. «Mich fragt ja sonst nie jemand.»" },
            { w: "*", t: "«Ich brauche nur den Steg am Sonntag. Und ab und zu jemanden, der mit mir redet.» Die Kinder sagen: «Und wir einen ruhigen Tisch am Nachmittag.»" },
            { w: "bb", m: 2, t: "Ein Tisch für Hausaufgaben? Den baue ich. Mit Schublade für Radiergummis." },
            { wert: "respekt", warum: "Sweetheart hat an die gedacht, die nicht laut waren und nicht zur Gruppe gehörten: Herr Huber und die Schulkinder." },
            { szene: "t5" }
          ] },
          { t: "«Ich will es für meinen Herzensort. Ich hatte die Idee zuerst!»", tun: [
            { setze: { weg: "fuermich" } }, { merke: { zaehlt: "fuermich" } },
            { w: "sh", p: "mutig", t: "Ich will das Bootshaus für meinen Herzensort! Ich hatte die Idee schon vor allen anderen!" },
            { w: "*", t: "Alle schauen Sweetheart an. So kennen sie ihn nicht." },
            { w: "cn", m: 1, t: "Interessant. Jetzt klingt Sweetheart genau wie wir alle." },
            { w: "sh", p: "ab/sh-lacht-verlegen", t: "… Oh. Stimmt. Jeder will es für sich. Ich auch." },
            { w: "sh", p: "spricht", t: "Mein Wunsch ist nicht falsch. Aber er ist auch nicht wichtiger als eurer. Was, wenn jeder einen Teil der Woche bekommt?" },
            { wert: "verstaendnis", warum: "Sweetheart hat gemerkt, dass sein Wunsch genauso zählt wie die der anderen. Nicht weniger. Aber auch nicht mehr." },
            { szene: "t5" }
          ] },
          { t: "«Zuerst reparieren wir das Haus. Zusammen. Dann reden wir.»", tun: [
            { setze: { weg: "zuerst" } }, { merke: { zaehlt: "zuerst" } },
            { w: "sh", p: "spricht", t: "Wisst ihr was? Bis Samstag muss das Haus repariert sein. Sonst bekommt es keiner. Lasst uns zuerst zusammen arbeiten. Dann reden wir." },
            { w: "gs", m: 0, t: "Erst die Arbeit, dann der Streit. Das steht in keinem meiner Pläne. Aber es ist gut." },
            { szene: "t5" }
          ] }
        ] }
      ],
      t4abstimmen: [
        { musik: "spannend" },
        { w: "*", t: "Alle heben die Hand. Café: Gold Standard, Churro und Biscoff. («Wegen dem Kuchen», murmelt Biscoff.)" },
        { w: "*", t: "Atelier: Dough Vinci. Leseclub: Choc Noir. Und Sweetheart stimmt für «für alle». Allein." },
        { w: "gs", m: 1, t: "Drei Stimmen! Das Café gewinnt. Demokratie!" },
        { w: "bb", m: 3, t: "Ich habe für Kuchen gestimmt. Aber jetzt hat meine Werkstatt gar keinen Platz. Das habe ich nicht zu Ende gedacht." },
        { w: "dv", m: 2, t: "Mein Atelier ist einfach … weg? Mit einer Hand voll Stimmen?" },
        { w: "*", t: "Vom Steg ruft Herr Huber: «Und mich hat keiner gefragt. Ich bin seit vierzig Jahren hier.»" },
        { w: "sh", p: "denkt", t: "Die Mehrheit hat gewonnen. Und trotzdem sind jetzt ganz viele traurig. Und manche durften gar nicht mitstimmen." },
        { frage: "Was macht Sweetheart jetzt?", wahl: [
          { t: "«Abstimmen war fair. Aber gerecht ist es noch nicht. Können wir teilen?»", tun: [
            { w: "sh", p: "spricht", t: "Abstimmen war fair. Jeder hatte eine Stimme. Aber jetzt sind vier traurig und einer froh. Können wir nicht teilen? Jeder einen Teil der Woche?" }
          ] },
          { t: "«Herr Huber hat recht. Wir fragen zuerst alle, die das Haus brauchen.»", tun: [
            { w: "sh", p: "spricht", t: "Herr Huber hat recht. Und die Schulkinder durften auch nicht abstimmen. Wir sollten zuerst alle fragen und dann zusammen einen Plan machen." }
          ] }
        ] },
        { w: "gs", m: 3, t: "Hm. Mein Café hätte gewonnen. Aber ich will nicht in einem Café stehen, vor dem alle meine Freunde traurig sind." },
        { wert: "fairness", warum: "Sweetheart hat gemerkt: Eine Abstimmung ist fair. Aber wenn die Mehrheit alles bekommt und die anderen nichts, ist es noch nicht gerecht." },
        { szene: "t5" }
      ],

      /* ---------- Teil 5: Die Leisen ---------- */
      t5: [
        { musik: "ruhig" }, { licht: "tag" },
        { folgen: [] },
        { stadt: {
          ziel: function (m) { return m._v_t5bib ? "Jetzt fehlt nur noch einer: Herr Huber am Bootshaus." : "Wer braucht das Haus noch? Frag in der Bibliothek nach den Schulkindern."; },
          start: [628, 1000],
          punkte: [
            { id: "t5cn", wer: "cn", at: [560, 432], flip: true, name: "mit Choc Noir reden", t: [
              { w: "cn", m: 0, t: function (m) { return m.weg === "fragen" ? "Ich ermittle mit. Fall: Wer wurde noch nicht gefragt? Die Leisen sind am schwersten zu finden. Sie machen keine Spuren." : "Ich habe nachgedacht. Bei jedem Fall gibt es Zeugen, die niemand befragt. Weil sie leise sind. Die sind oft die wichtigsten."; } },
              { w: "cn", m: 1, t: "Mein Tipp: die Bibliothek. Und der Steg. Und vielleicht der Flohmarkt." }
            ] },
            { id: "t5gs", wer: "gs", at: [700, 1090], name: "mit Gold Standard reden", t: [
              { w: "gs", m: 0, t: function (m) { return m.weg === "abstimmen" ? "Ich habe die ganze Nacht über die Abstimmung nachgedacht. Drei gegen drei ist nicht ganz gleich. Und Herr Huber durfte gar nicht mitmachen." : "Ich mache eine neue Liste: «Leute, die wir vergessen könnten». Sie wird hoffentlich kurz."; } }
            ] },
            { id: "t5floh", platz: "flohmarkt", name: "zum Flohmarkt gehen", t: [
              { ort: FLOHMARKT, licht: "tag" }, { leute: [] }, { sx: 300 },
              { w: "*", t: "Frau Brunner vom Schleifenstand packt gerade ihre Bänder ein. Es fängt an zu tröpfeln." },
              { w: "*", t: "«Das Bootshaus? Ach, wenn es regnet, könnte der Flohmarkt dort unterstehen. Nur ab und zu. Aber mich fragt ja keiner.»" },
              { w: "sh", p: "hoert-zu", t: "Ich frage. Und ich schreibe es auf." },
              { setze: { brunner: true } }
            ] },
            { id: "t5bib", ort: "bibliothek", name: "in die Bibliothek gehen", ziel: true, wenn: function (m) { return !m._v_t5bib; }, t: [
              { ort: BIBLIOTHEK, licht: "tag" }, { leute: [] }, { sx: 280 },
              { w: "*", t: "Die Bibliothekarin flüstert: «Die drei Kinder von der Mauer? Die kommen jeden Tag. Aber hier ist es am Nachmittag voll. Sie brauchen einen eigenen Tisch. Einen ruhigen.»" },
              { w: "*", t: "Auf einem Zettel am Brett steht in Kinderschrift: «Wir suchen einen Ort für Hausaufgaben. Wir sind ganz leise. Versprochen.»" },
              { w: "sh", p: "ab/sh-geruehrt", t: "Sie haben es aufgeschrieben, weil niemand zugehört hat." },
              { setze: { kinder: true } }
            ] },
            { id: "t5boot", platz: "bootshaus", name: "zu Herrn Huber gehen", ziel: true, wenn: function (m) { return m._v_t5bib; }, t: [
              { ort: BOOT, licht: "abend" }, { leute: [] }, { sx: 330 },
              { w: "*", t: "Herr Huber sitzt auf dem Steg. Sweetheart setzt sich dazu." },
              { w: "*", t: "«Ich brauche nicht viel. Den Steg am Sonntag. Und ab und zu jemanden, der mit mir redet. Seit meine Frau nicht mehr da ist, ist es still hier.»" },
              { w: "sh", p: "hoert-zu", t: "Dann komme ich am Sonntag vorbei. Zum Reden." },
              { setze: { huber: true } },
              { w: "sh", p: "denkt", t: function (m) { return "Auf meinem Zettel stehen jetzt nicht nur unsere fünf Wünsche. Sondern auch die Schulkinder, Herr Huber" + (m.brunner ? " und Frau Brunner." : "."); } },
              { szene: "t6" }
            ] }
          ],
          fertig: function () { return null; }
        } }
      ],

      /* ---------- Teil 6: Wasser im Keller ---------- */
      t6: [
        { musik: "froh" },
        { ort: KELLER, licht: "tag" }, { leute: [] }, { sx: 140 },
        { w: "*", t: "Donnerstag. Zuerst muss das Haus repariert werden. Im Keller steht das Wasser bis zu den Knöcheln. Und keiner weiss, woher es kommt." },
        { leute: [{ id: "gszeigt", bild: "spiel/gs/gs-zeigt.webp", x: 330, h: 190 }] },
        { w: "gs", m: 1, t: "Aufgaben! Biscoff repariert die Pumpe. Dough Vinci streicht die Wände. Churro gibt den Takt an. Und Choc Noir sucht das Leck!" },
        { leute: [{ id: "cnlampe", bild: "spiel/dv/cn-lampe.webp", x: 560, h: 170 }] },
        { w: "cn", m: 0, t: "Heute leuchtest du, Sweetheart. Ich habe die Lampe. Aber du hast die besseren Ohren. Hör, wo es tropft." },
        { spiel: "leck" },
        { leute: [{ id: "bbkurbel", bild: "spiel/bb/biscoff-kurbelt.webp", x: 560, h: 180 }] },
        { w: "bb", m: 1, t: "Die alte Pumpe! Wenn ich hier kurble … und da drücke … Sie läuft! Und sie hat nur einmal geknallt!" },
        { leute: [{ id: "cctanz", bild: "spiel/sh/churro-tanzt.webp", x: 560, h: 220 }] },
        { w: "cc", m: 1, t: "Und jetzt alle Kisten nach oben! Im Takt, Darlings: Hau – ruck! Hau – ruck!" },
        { leute: [] },
        { w: "*", t: "Und dann? Dann klemmt das grosse Ventil. Das Wasser kommt immer wieder. Keiner kriegt es zu. Nicht einmal mit Gold Standards Plan." },
        { w: "bb", m: 3, t: "Ich habe nach links gedreht. Nach rechts. Mit Hammer. Ohne Hammer. Es ist ein sehr sturer Hahn." },
        { w: "sh", p: "denkt", t: "Herr Huber ist seit vierzig Jahren hier. Vielleicht weiss er etwas." },
        { szene: "t7" }
      ],

      /* ---------- Teil 7: Das alte Ventil ---------- */
      t7: [
        { musik: "ruhig" },
        { ort: BOOT, licht: "abend" }, { leute: [] }, { sx: 330 },
        { w: "*", t: "Sweetheart setzt sich zu Herrn Huber auf den Steg. Herr Huber fängt an zu erzählen. Sehr lange." },
        { w: "sh", p: "hoert-zu", t: "(Irgendwo in dieser Geschichte steckt vielleicht etwas über das Ventil. Ich muss gut zuhören.)" },
        { spiel: "zuhoeren" },
        { w: "*", t: "«Danke fürs Zuhören, mein Junge. Das macht sonst keiner so lange.»" },
        { wert: "geduld", warum: "Sweetheart hat Herrn Huber zugehört, auch bei den langen Geschichten über Enten und Tanten. Mittendrin war die Lösung." },
        { ort: KELLER, licht: "tag" }, { leute: [{ wer: "bb", x: 620, b: 2, flip: true }] }, { sx: 260 },
        { w: "bb", m: 2, t: "Du weisst, wie es geht? Zeig es mir!" },
        { spiel: "ventil" },
        { w: "bb", m: 1, t: "Links, links, rechts! Es geht! Sweetheart, wie hast du das herausgefunden?" },
        { w: "sh", p: "herz", t: "Ich habe einfach zugehört." },
        { w: "cn", m: 1, t: "Zuhören. Unterschätzte Ermittlungsmethode." },
        { leute: [{ id: "dvmalt", bild: "spiel/dv/dv-malt.webp", x: 560, h: 200 }] },
        { w: "*", t: "Am Abend streicht Dough Vinci die letzte Wand. Sweetheart hilft ihm." },
        { wenn: function (m, g) { return g.nichtich === "nie"; }, dann: [
          { w: "sh", p: "denkt", t: "(Das Sternennacht-Bild. Ich habe es nie gesagt. Jetzt sind wir allein. Jetzt könnte ich.)" },
          { frage: "Was macht Sweetheart?", wahl: [
            { t: "«Dough Vinci … das mit deinem Sternennacht-Bild. Das war ich.»", tun: [
              { w: "sh", p: "ab/sh-schaemt", t: "Dough Vinci … dein Sternennacht-Bild. Damals. Das war ich. Nicht Biscoff. Ich hatte solche Angst, es zu sagen." },
              { w: "*", t: "Dough Vinci hört auf zu malen. Lange sagt er nichts." },
              { w: "dv", m: 2, t: "Das ist lange her. … Ich war damals so wütend auf Biscoff." },
              { w: "dv", m: 0, t: "Danke, dass du es mir jetzt sagst. Das war bestimmt schwer. Aber sag es auch Biscoff. Er hat das verdient." },
              { w: "sh", p: "spricht", t: "Mache ich. Heute noch." },
              { merke: { nichtich: "spaet", zaehlt_wahrheit: true } },
              { wert: "integritaet", warum: "Niemand hätte es je erfahren. Sweetheart hat trotzdem die Wahrheit über das Sternennacht-Bild gesagt. Auch nach so langer Zeit." }
            ] },
            { t: "Weiter malen und nichts sagen.", tun: [
              { w: "*", t: "Sweetheart malt weiter. Der Pinsel ist schwer. Das Geheimnis auch." },
              { w: "sh", p: "besorgt", t: "(Vielleicht ein anderes Mal. Es ist nie zu spät. Aber leichter wird es auch nicht.)" }
            ] }
          ] }
        ] },
        { szene: "t8" }
      ],

      /* ---------- Teil 8: Ein Plan für alle ---------- */
      t8: [
        { musik: "froh" },
        { ort: BOOTINNEN, licht: "abend" }, { leute: LEUTE_INNEN }, { sx: 130 },
        { w: "*", t: "Das Haus ist trocken. Jetzt kommt die schwierigste Aufgabe: Wer darf wann hinein?" },
        { w: "sh", p: "spricht", t: function (m) { return "Ich habe alle gefragt. Auch die Leisen. Die Schulkinder brauchen einen ruhigen Nachmittag" + (m.huber ? ", Herr Huber den Steg am Sonntag" : "") + (m.brunner ? ", und Frau Brunner ein Dach, wenn es regnet." : "."); } },
        { w: "gs", m: 1, t: "Ich habe einen leeren Wochenplan gezeichnet. Leer! Das ist mir noch nie passiert." },
        { spiel: "wochenplan" },
        { w: "cn", m: 1, t: "Fall gelöst. Alle sechs haben Platz. Und kein Tanz am gleichen Tag wie meine Krimis." },
        { w: "cc", m: 1, t: "Und an zwei Nachmittagen ist das Haus für alle offen. Für die Schulkinder. Und am Sonntag gehört der Steg Herrn Huber." },
        { wenn: function (m) { return m.brunner; }, dann: [
          { w: "bb", m: 1, t: "Und wenn es regnet, darf der Flohmarkt rein. Dann ist es nicht mehr nur ein Bootshaus. Dann ist es ein Allehaus." }
        ] },
        { wert: "verstaendnis", warum: "Sweetheart hat alle Wünsche angeschaut und ernst genommen, auch die der Leisen. Am Ende hat jeder etwas abgegeben und alle haben etwas bekommen." },
        { szene: "t9" }
      ],

      /* ---------- Teil 9: Laternen am Fluss ---------- */
      t9: [
        { musik: "nacht" }, { licht: "nacht" },
        { spiel: "laterne" },
        { folgen: [] },
        { stadt: {
          ziel: function (m) { return eingeladen(m).length >= 5 && m.inv_kinder ? "Alle sind eingeladen! Zum Bootshaus!" : "Bring allen eine Laterne und lade sie zur Einweihung ein. Auch die Schulkinder."; },
          start: [640, 1190],
          punkte: [
            { id: "t9gs", wer: "gs", at: [1080, 425], flip: true, name: "Gold Standard einladen", t: einladen("gs", "Eine Laterne für mich? Ich nehme sie mit ins Café. Nein, ich komme mit. Das steht jetzt auf meiner Liste.") },
            { id: "t9cc", wer: "cc", at: [868, 748], flip: true, name: "Charming Churro einladen", t: einladen("cc", "Eine Einweihung mit Laternen? Darling, ich tanze den ganzen Weg!") },
            { id: "t9dv", wer: "dv", at: [300, 728], name: "Dough Vinci einladen", t: einladen("dv", "Ich komme! Ich habe die Tür bemalt. Die müssen alle sehen.") },
            { id: "t9bb", wer: "bb", at: [880, 1190], b: 2, flip: true, name: "Biscoff einladen", t: einladen("bb", "Eingeladen? Von Anfang an? Ich bringe Kuchen. Ohne Explosion. Versprochen.") },
            { id: "t9cn", wer: "cn", at: [560, 432], flip: true, name: "Choc Noir einladen", t: einladen("cn", "Ich wurde eingeladen. Ich notiere das. Unter «schöne Fälle».", 0) },
            { id: "t9bib", ort: "bibliothek", name: "die Schulkinder einladen", t: [
              { ort: BIBLIOTHEK, licht: "abend" }, { leute: [] }, { sx: 280 },
              { w: "*", t: "Die Bibliothekarin gibt die Laterne an die drei Kinder weiter. Sie strahlen. «Wir dürfen wirklich kommen? Auch wenn wir nicht mitgeholfen haben?»" },
              { w: "sh", p: "herz", t: "Ihr gehört dazu. Und morgen Nachmittag steht euer Tisch bereit." },
              { setze: { inv_kinder: true } }
            ] },
            { id: "t9boot", platz: "bootshaus", name: "zum Bootshaus gehen", ziel: true, wenn: function (m) { return eingeladen(m).length >= 5 && m.inv_kinder; }, t: [{ szene: "t10" }] }
          ],
          fertig: function () { return null; }
        } }
      ],

      /* ---------- Teil 10: Was wirklich zählt ---------- */
      t10: [
        { musik: "fest" },
        { ort: BOOT, licht: "nacht" },
        { leute: [{ wer: "gs", x: 250, b: 2 }, { wer: "dv", x: 360, b: 2 }, { wer: "cc", x: 470, b: 3, flip: true }, { wer: "bb", x: 590, b: 1 }, { wer: "cn", x: 710, b: 1, flip: true }] }, { sx: 130 },
        { w: "*", t: "Samstagabend. Am Bootshaus hängen Laternen. Auf die Tür hat Dough Vinci den Wochenplan gemalt. Er sieht aus wie ein Regenbogen mit Uhrzeiten." },
        { w: "*", t: "Herr Huber sitzt auf dem Steg und hat sein Boot frisch gestrichen. Die Schulkinder haben ihren Tisch mit Schublade für Radiergummis." },
        { w: "bb", m: 1, t: function (m, g) { return bbFreund(g) ? "Weisst du noch, die Murmelbahn? Seit damals frage ich mich nicht mehr, ob ich dazugehöre." : g.draussen ? "Heute war ich von Anfang an dabei. Ganz. Das fühlt sich gut an." : "Eine Werkstatt für alle. Und ich bin mittendrin. Wer hätte das gedacht."; } },
        { w: "cc", m: 1, t: function (m, g) { return mutGeholfen(g) ? "Am Flohmarkt warst du für mich da. Heute warst du für alle da." : g.mut === "weg" && g.mut_repariert ? "Am Flohmarkt hast du zuerst weggeschaut. Heute warst du der Erste, der an alle gedacht hat. Menschen können sich ändern. Kekse auch." : "Du hast heute an alle gedacht, Darling. Sogar an die, die nicht laut waren."; } },
        { w: "gs", m: 1, t: function (m, g) { return g.gerecht === "sagen" || g.gerecht === "fragen" ? "Gleich ist nicht immer gerecht. Das habe ich von dir gelernt. Und heute nochmal." : "Weisst du, was ich heute gelernt habe? Der beste Plan ist der, auf dem alle draufstehen."; } },
        { w: "dv", m: 1, t: function (m, g) { return g.zaehlt_wahrheit ? "Und Biscoff und ich haben vorhin zusammen gelacht. Über ein Bild, das umgefallen ist. Danke, dass du ehrlich warst." : g.entschuldigung ? "Ich habe übrigens gefragt, bevor ich die Farben für die Tür genommen habe. Deine. Siehst du? Neuer Dough Vinci." : "Die Tür ist mein bestes Bild. Weil ihr alle drauf seid."; } },
        { w: "cn", m: 1, t: "Ich habe einen Witz für heute. Warum ist das Bootshaus so glücklich? … Weil endlich alle im gleichen Boot sitzen." },
        { w: "*", t: "Diesmal lachen alle. Sogar Herr Huber. Sogar die Schulkinder, obwohl sie den Witz nicht ganz verstehen." },
        { w: "sh", p: "herz", t: function (m, g) { var n = erlebt().length; return (n >= 3 ? "Ich habe so viel erlebt. Ich habe Fehler gemacht und manche wiedergutgemacht. " : "") + (g.ichwichtig_buehne ? "Und diesmal habe ich gleich am Anfang gesagt, was ich mir wünsche. " : "") + "Ich glaube, ich weiss jetzt, was wirklich zählt: dass niemand draussen bleibt. Auch ich nicht."; } },
        { wert: "dankbarkeit", warum: "Jeder hat mit seiner Stärke geholfen: Plan, Spürnase, Erfindung, Farbe, Takt. Und Sweetheart mit seinem Zuhören. Alleine hätte es keiner geschafft." },
        { augen: {
          titel: "Ein Haus, sechs Freunde. Was haben sie heute erlebt?",
          seiten: [
            ["gs", 3, "Ich wollte ein Café. Ich habe gelernt, dass ein Plan nicht perfekt ist, wenn nur ich darin vorkomme."],
            ["dv", 0, "Ich habe nur an mein Licht gedacht. Dass Choc Noir Ruhe braucht, habe ich gar nicht gesehen. Jetzt male ich am Morgen und er liest am Nachmittag."],
            ["cc", 0, "Am Anfang war ich traurig, dass ich nicht jeden Tag tanzen darf. Aber zwei Vormittage mit allen sind schöner als jeden Tag allein."],
            ["bb", 1, "Ich habe gemerkt, dass ich nicht zu Ende denke. Aber diesmal haben die anderen für mich mitgedacht. Und ich habe den Hausaufgabentisch gebaut."],
            ["cn", 2, "Ich habe Spuren gesammelt. Die wichtigste Spur war: Jeder hatte recht. Nur nicht allein. Und die Leisen hinterlassen die leisesten Spuren."],
            ["sh", "denkt", function (m) { return m.weg === "fuermich" ? "Ich wollte das Haus zuerst nur für mich. Das war nicht schlimm. Wichtig war, dass ich danach wieder an alle gedacht habe." : "Ich hatte Angst, dass der Streit unsere Freundschaft kaputt macht. Aber Streit kann auch ein Anfang sein, wenn man danach zuhört."; }]
          ],
          schluss: "Was wirklich zählt, ist nicht, wer gewinnt. Sondern dass alle gesehen werden. Auch die, die nicht laut sind. Auch man selbst."
        } },
        { tagebuch: {
          text: function (m) {
            var a = { abstimmen: "Zuerst haben wir abgestimmt. Das Café hat gewonnen, aber fast alle waren traurig. Dann haben wir geteilt.",
              teilen: "Ich habe vorgeschlagen, die Woche zu teilen. Gold Standard hat gesagt, es sei der schönste Plan, den er nicht selbst gemacht hat.",
              fragen: "Ich habe Herrn Huber und die Schulkinder gefragt. Sie waren die Leisesten, aber sie hatten die wichtigsten Wünsche.",
              fuermich: "Zuerst wollte ich das Haus nur für mich. Choc Noir hat gesagt, ich klinge wie alle. Er hatte recht. Dann haben wir geteilt.",
              zuerst: "Ich habe gesagt: Zuerst reparieren, dann reden. Beim Arbeiten haben wir uns schon fast nicht mehr gestritten." }[m.weg] || "";
            var n = erlebt().length;
            return "Heute haben wir zusammen das alte Bootshaus gerettet. Jeder hat etwas anderes gewollt. " + a +
              " Herr Huber hat mir verraten, wie das alte Ventil aufgeht. Weil ich zugehört habe. Und am Abend hatten alle eine Laterne, auch die Schulkinder." +
              (n ? " Wenn ich in mein Tagebuch schaue, sehe ich " + (n + 1) + " Abenteuer. In keinem war ich perfekt. Aber in allen habe ich etwas verstanden." : " Mein Tagebuch fängt gerade erst an. Ich bin gespannt, was ich noch alles erlebe.");
          },
          auswahl: [
            "Die Mehrheit hat nicht immer recht.",
            "Jeder Wunsch zählt, meiner auch.",
            "Die Leisen haben oft die wichtigsten Wünsche.",
            "Zusammen schafft man, was keiner allein kann.",
            "Ein grosses Herz heisst nicht, alles richtig zu machen."
          ]
        } },
        { ende: 1 }
      ]
    }
  });
})();
