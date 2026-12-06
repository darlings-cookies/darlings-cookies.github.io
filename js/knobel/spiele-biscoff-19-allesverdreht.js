/* =====================================================================
   Knobelfabrik · Raum 4 (Biscoff Break) · Spiel 19: «Alles verdreht»
   Biscoffs Sortiermaschine schickt Dinge über ein Förderband. Das Schild
   an der Maschine sagt, wonach gerade sortiert wird: Form, Farbe, Anzahl
   oder Art. Mitten in der Runde rattert die Maschine und sortiert plötzlich
   anders. Das Kind schiebt jedes Ding mit den Pfeiltasten in die richtige
   Kiste. (Inspiriert von «task switching», kein Test.)
   Anders als Choc Noirs «Aktenwechsel»: Dinge mit mehreren Eigenschaften
   gleichzeitig (Bild + Sticker), bewegte Dinge, Kisten mit Schildern,
   später drei Kisten und «und»-Regeln («rote Sterne nach links»).
   Farben haben immer ein Muster (Streifen, Punkte, Karo) und einen Namen,
   damit nichts nur an der Farbe hängt.
   Schwierigkeit (eine Änderung pro Stufe): Anzahl Dinge, mögliche
   Regeln, Wechsel pro Runde, angekündigt oder nicht, drei Kisten,
   «und»-Regeln.
   ===================================================================== */
(function () {
  "use strict";
  var BC = window.Knobelfabrik;
  var G = "images/spiel/gs/dinge/", V = "images/spiel/dv/";
  var FORMEN = [{ id: "stern", name: "Stern", mehr: "Sterne" }, { id: "kreis", name: "Kreis", mehr: "Kreise" }, { id: "dreieck", name: "Dreieck", mehr: "Dreiecke" }];
  var FARBEN = [
    { id: "rot", name: "rot", c: "#D94B3B", muster: "streifen" },
    { id: "blau", name: "blau", c: "#4A86C5", muster: "punkte" },
    { id: "gelb", name: "gelb", c: "#F2B632", muster: "karo" }
  ];
  var ARTEN = [
    { id: "essen", name: "Essen", bilder: [G + "d-keks.webp", G + "d-croissant.webp", G + "kuchen.webp", G + "erdbeere.webp", G + "broetchen.webp"] },
    { id: "trinken", name: "Trinken", bilder: [G + "d-milch.webp", G + "saft.webp", G + "kaffee.webp", G + "d-limonade.webp", G + "d-cappuccino.webp"] },
    { id: "malen", name: "Malzeug", bilder: [V + "pinsel-rund.webp", V + "pinsel-breit.webp", V + "palette.webp", V + "roller-gross.webp", V + "pinselglas.webp"] }
  ];
  var DIMS = ["form", "farbe", "anzahl", "art"];
  var DIM_NAME = { form: "Form", farbe: "Farbe", anzahl: "Anzahl", art: "Art" };
  var WITZE = ["Plopp! Die Maschine spuckt es wieder aus.", "Hatschi! Die Kiste hat geniest.", "Boing! Das wollte die Kiste nicht.", "Huch! Das hüpft zurück.", "Klonk! Falsche Kiste, sagt die Maschine."];
  var MASCHINE = "images/knobel/dinge/sortiermaschine.webp", RAUM = "images/spiel/cn/ort-werkstatt.webp";

  /* a value of a dimension, as a label: {text, malen(api,x,y,s)} */
  function wertName(dim, v) {
    if (dim === "form") return FORMEN[v].mehr;
    if (dim === "farbe") return FARBEN[v].name;
    if (dim === "anzahl") return String(v + 1);
    return ARTEN[v].name;
  }
  function muster(api, art, x, y, r, farbe) {
    var ctx = api.ctx;
    ctx.save(); ctx.clip();
    ctx.strokeStyle = "rgba(255,255,255,0.55)"; ctx.fillStyle = "rgba(255,255,255,0.7)"; ctx.lineWidth = 2.5;
    var i, j;
    if (art === "streifen") for (i = -r * 2; i < r * 2; i += 11) { ctx.beginPath(); ctx.moveTo(x + i, y - r); ctx.lineTo(x + i + r, y + r); ctx.stroke(); }
    else if (art === "punkte") for (i = -r; i <= r; i += 10) for (j = -r; j <= r; j += 10) { ctx.beginPath(); ctx.arc(x + i + ((j / 10) % 2 ? 5 : 0), y + j, 2.2, 0, Math.PI * 2); ctx.fill(); }
    else for (i = -r; i <= r; i += 12) { ctx.beginPath(); ctx.moveTo(x + i, y - r); ctx.lineTo(x + i, y + r); ctx.moveTo(x - r, y + i); ctx.lineTo(x + r, y + i); ctx.stroke(); }
    ctx.restore();
  }
  /* a sticker: shape + colour + pattern */
  function sticker(api, form, farbe, x, y, r) {
    var F = FARBEN[farbe];
    api.form(FORMEN[form].id, x, y, r, F.c, { dicke: 3 });
    var ctx = api.ctx; ctx.save(); ctx.translate(0, 0);
    /* the pattern inside the shape: redraw the path, then clip */
    ctx.beginPath();
    pfad(api, FORMEN[form].id, x, y, r);
    muster(api, F.muster, x, y, r, F.c);
    ctx.restore();
    api.form(FORMEN[form].id, x, y, r, "rgba(0,0,0,0)", { dicke: 3 });
  }
  function pfad(api, art, x, y, r) {
    var ctx = api.ctx, i, a;
    if (art === "kreis") ctx.arc(x, y, r, 0, Math.PI * 2);
    else if (art === "dreieck") { ctx.moveTo(x, y - r); ctx.lineTo(x + r * 0.95, y + r * 0.75); ctx.lineTo(x - r * 0.95, y + r * 0.75); ctx.closePath(); }
    else for (i = 0; i < 10; i++) { a = -Math.PI / 2 + i / 10 * Math.PI * 2; var rr = i % 2 ? r * 0.45 : r; ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
    ctx.closePath();
  }
  /* one thing on the belt: a crate card with a picture (Art) and 1–3 stickers (Form, Farbe, Anzahl) */
  function dingMalen(api, d, x, y, s, alpha) {
    var w = 176 * s, h = 156 * s;
    api.karte(x - w / 2, y - h / 2, w, h, { fill: "#FFFFFF", radius: 16 * s, alpha: alpha });
    api.bildMalen(d.bild, x - w / 2 + 10 * s, y - h / 2 + 8 * s, w - 20 * s, 70 * s, { alpha: alpha });
    var n = d.anzahl + 1, r = 21 * s, abst = 50 * s;
    for (var i = 0; i < n; i++) sticker(api, d.form, d.farbe, x - (n - 1) * abst / 2 + i * abst, y + h / 2 - 36 * s, r);
  }
  /* the label of a crate */
  function schild(api, regel, k, x, y, w, h, hell) {
    api.karte(x, y, w, h, { fill: hell ? "#FFE14A" : "#FFF6E1", radius: 12, schatten: false, dicke: 3 });
    var cx = x + w / 2, cy = y + h / 2;
    if (regel.kombi) {
      if (k === 0) {
        sticker(api, regel.form, regel.farbe, cx - w / 2 + 30, cy, 15);
        api.text(FARBEN[regel.farbe].name + "e " + FORMEN[regel.form].mehr, cx + 18, cy, { size: 17, max: w - 64 });
      } else api.text("alles andere", cx, cy, { size: 18 });
      return;
    }
    var d = regel.dim;
    if (d === "form") { api.form(FORMEN[k].id, cx - w / 2 + 28, cy, 15, "#FFF6E1", { dicke: 3 }); api.text(FORMEN[k].mehr, cx + 14, cy, { size: 18 }); }
    else if (d === "farbe") { api.ctx.beginPath(); api.rund(cx - w / 2 + 12, cy - 15, 32, 30, 8); api.ctx.fillStyle = FARBEN[k].c; api.ctx.fill(); api.ctx.beginPath(); api.rund(cx - w / 2 + 12, cy - 15, 32, 30, 8); muster(api, FARBEN[k].muster, cx - w / 2 + 28, cy, 18); api.ctx.beginPath(); api.rund(cx - w / 2 + 12, cy - 15, 32, 30, 8); api.ctx.lineWidth = 3; api.ctx.strokeStyle = "#3A1D12"; api.ctx.stroke(); api.text(FARBEN[k].name, cx + 14, cy, { size: 18 }); }
    else if (d === "anzahl") { for (var i = 0; i <= k; i++) api.form("kreis", cx - w / 2 + 22 + i * 16, cy, 6, "#3A1D12", { dicke: 2 }); api.text(String(k + 1), cx + 22, cy, { size: 24, font: "display" }); }
    else { api.bildMalen(ARTEN[k].bilder[0], cx - w / 2 + 8, cy - 18, 40, 36); api.text(ARTEN[k].name, cx + 16, cy, { size: 18 }); }
  }
  function zielKiste(regel, d) {
    if (regel.kombi) return (d.form === regel.form && d.farbe === regel.farbe) ? 0 : 1;
    return d[regel.dim];
  }
  function regelSatz(regel) {
    if (regel.kombi) return "Nur " + FARBEN[regel.farbe].name + "e " + FORMEN[regel.form].mehr + " nach links. Alles andere nach rechts.";
    return "Sortiert nach " + DIM_NAME[regel.dim] + "!";
  }

  BC.spiel({
    id: "allesverdreht",
    bilder: [].concat.apply([MASCHINE], ARTEN.map(function (a) { return a.bilder; })),
    fokus: "Umdenken, wenn sich eine Regel ändert",
    intro: ["«Meine neue Sortiermaschine! Sie sortiert alles. Nach Form, nach Farbe … manchmal auch nach Laune.»",
            "«Schau aufs Schild: Dort steht, wonach sie gerade sortiert. Und wenn sie rattert, hat sie umgedacht. Du auch?»"],
    anleitung: ["Schau aufs Schild an der Maschine.", "Schieb jedes Ding mit den Pfeiltasten in die passende Kiste. Oder tipp auf die Kiste."],
    stufen: BC.leiter({ dinge: 8, dims: 2, wechsel: 1, ansage: 1, faecher: 2, kombi: 0 }, [
      { dinge: 10 }, { dims: 3 }, { wechsel: 2 }, { ansage: 0 }, { faecher: 3 }, { dims: 4 },
      { wechsel: 3 }, { dinge: 12 }, { kombi: 1 }, { wechsel: 4 }, { dinge: 14 }
    ]),
    runde: { versuche: 4, aufgaben: 6 },
    ueben: { versuche: 1 },
    tasten: { pfeile: "lr", leer: false },

    versuch: function (api, p, fertig) {
      var n = api.hilfe ? 6 : api.ueben ? 7 : p.dinge;
      var dims = DIMS.slice(0, p.dims);
      /* where the rule changes */
      var wechselBei = [], frei = [];
      for (var i = 2; i <= n - 2; i++) frei.push(i);
      frei = api.mischen(frei);
      var anzahlW = api.hilfe ? 1 : Math.min(p.wechsel, Math.floor((n - 2) / 2));
      while (wechselBei.length < anzahlW && frei.length) {
        var c = frei.pop();
        if (wechselBei.every(function (w) { return Math.abs(w - c) >= 2; })) wechselBei.push(c);
      }
      /* the rules, one after the other, each different from the one before */
      function neueRegel(alt) {
        var faecher = p.faecher;
        if (p.kombi && alt && !alt.kombi && api.rnd() < 0.45) return { kombi: true, form: api.zahl(0, faecher - 1), farbe: api.zahl(0, faecher - 1), faecher: 2 };
        var moegl = dims.filter(function (d) { return !alt || alt.kombi || d !== alt.dim; });
        return { dim: api.wahl(moegl), faecher: faecher };
      }
      var regeln = [neueRegel(null)];
      wechselBei.forEach(function () { regeln.push(neueRegel(regeln[regeln.length - 1])); });
      wechselBei.sort(function (a, b) { return a - b; });
      function regelFuer(k) { var r = 0; wechselBei.forEach(function (w) { if (k >= w) r++; }); return regeln[r]; }
      /* the things, so that both / all crates get used and combos happen */
      var dinge = [];
      for (i = 0; i < n; i++) {
        var reg = regelFuer(i), f = p.faecher, d;
        d = { form: api.zahl(0, f - 1), farbe: api.zahl(0, f - 1), anzahl: api.zahl(0, f - 1), art: api.zahl(0, f - 1) };
        if (reg.kombi && api.rnd() < 0.45) { d.form = reg.form; d.farbe = reg.farbe; }
        d.bild = api.wahl(ARTEN[d.art].bilder);
        dinge.push(d);
      }

      var k = -1, ding = null, regel = regeln[0], phase = "start", ab = 0, ziel = -1, wahl = -1, fehler = 0, wechselFehler = 0, nachWechsel = false;
      var banner = "", bannerBis = 0, lampe = 0, witz = "", witzBis = 0, richtigK = 0;
      var kisten = function () { return regel.faecher; };
      function kisteX(kk) { var nn = kisten(); return nn === 2 ? [205, 595][kk] : [150, 400, 650][kk]; }

      function naechstes() {
        k++;
        if (k >= n) { ende(); return; }
        var neu = regelFuer(k);
        if (neu !== regel) {
          regel = neu; nachWechsel = true; lampe = api.jetzt();
          api.tasten({ pfeile: regel.faecher === 3 ? "alle" : "lr", leer: false });
          if (p.ansage || api.hilfe) {
            banner = "Rattatatt! Neue Regel: " + regelSatz(regel); bannerBis = api.jetzt() + 1700;
            api.ton("tusch"); api.sag("Biscoff: «Huch, sie hat umgedacht!» " + regelSatz(regel));
            api.warte(1500, kommt); return;
          }
          api.ton("klick");
        }
        kommt();
      }
      function kommt() {
        ding = dinge[k]; ziel = zielKiste(regel, ding); wahl = -1; phase = "kommt"; ab = api.jetzt();
        api.warte(api.ruhig ? 50 : 420, function () {
          phase = "wahl"; ab = api.jetzt();
          if (api.hilfe) api.sag(regelSatz(regel) + " Welche Kiste passt?");
          if (api.auto) api.warte(380, function () { if (phase === "wahl") schiebe(api.trifft() ? ziel : (ziel + 1) % kisten()); });
        });
      }
      function schiebe(kk) {
        if (phase !== "wahl" || kk < 0 || kk >= kisten()) return;
        wahl = kk; phase = "fliegt"; ab = api.jetzt();
        var gut = kk === ziel;
        if (gut) { richtigK++; api.ton("pop"); }
        else { fehler++; if (nachWechsel) wechselFehler++; api.ton("sanft"); witz = api.wahl(WITZE); witzBis = api.jetzt() + 1500; }
        nachWechsel = false;
        api.warte(gut ? (api.ruhig ? 250 : 450) : 1300, function () {
          if (!gut) { phase = "korrektur"; ab = api.jetzt(); api.warte(api.ruhig ? 300 : 650, erklaeren); }
          else { phase = "leer"; api.warte(150, naechstes); }
        });
      }
      /* after a wrong crate: the thing stays in the right crate with the reason, until the child goes on */
      function erklaeren() {
        phase = "erklaert"; ab = api.jetzt();
        api.sag(grund() + " Weiter: Leertaste oder tippen.");
        api.tasten({ pfeile: false, leer: "Weiter" });
        if (api.auto) api.warte(600, weiterNachErklaerung);
      }
      function weiterNachErklaerung() {
        if (phase !== "erklaert") return;
        phase = "leer"; api.ton("klick");
        api.tasten({ pfeile: regel.faecher === 3 ? "alle" : "lr", leer: false });
        api.warte(150, naechstes);
      }
      function grund() {
        var paar = regel.kombi ? FARBEN[regel.farbe].name + "e " + FORMEN[regel.form].mehr : "";
        if (regel.kombi) return ziel === 0 ? "Das sind " + paar + ". Darum nach links." : "Nur " + paar + " gehören nach links. Das hier gehört nach rechts.";
        return "Sortiert nach " + DIM_NAME[regel.dim] + ": " + wertName(regel.dim, ding[regel.dim]) + ". Darum diese Kiste.";
      }
      function ende() {
        phase = "ende";
        fertig({
          richtig: fehler === 0, anteil: richtigK / n, text: richtigK + " von " + n + "!",
          info: { richtig: richtigK, n: n, wechsel: wechselBei.length, wechselFehler: wechselFehler },
          loesung: false,             // each wrong crate was already explained (and waited for) right away
          erklaerung: richtigK >= n * 0.65 ? "" : "Tipp: Schau nach jedem Rattern aufs Schild. Es sagt dir, wonach die Maschine jetzt sortiert. Die anderen Dinge auf dem Bild sind dann egal."
        });
      }

      api.taste(function (key, e) {
        if (phase === "erklaert") { if (key === " " && !e.repeat && api.jetzt() - ab > 400) weiterNachErklaerung(); return; }
        if (e.repeat || phase !== "wahl") return;
        var nn = kisten();
        if (key === "ArrowLeft") schiebe(0);
        else if (key === "ArrowRight") schiebe(nn - 1);
        else if (key === "ArrowDown" && nn === 3) schiebe(1);
      });
      api.tipp(function (x, y) {
        if (phase === "erklaert") { if (api.jetzt() - ab > 400) weiterNachErklaerung(); return; }
        if (phase !== "wahl" || y < 380) return;
        var nn = kisten(), best = 0, bd = 1e9;
        for (var kk = 0; kk < nn; kk++) { var dd = Math.abs(x - kisteX(kk)); if (dd < bd) { bd = dd; best = kk; } }
        schiebe(best);
      });

      api.zeichne(function (ctx, now) {
        api.hintergrund(RAUM, 0.45);
        /* the machine and its sign */
        api.bildMalen(MASCHINE, 280, 6, 240, 170);
        var blink = !api.ruhig && now - lampe < 900 && Math.floor((now - lampe) / 150) % 2 === 0;
        api.karte(222, 176, 356, 62, { fill: blink ? "#FFE14A" : "#FFFFFF", radius: 14 });
        if (regel.kombi) api.text("Nur " + FARBEN[regel.farbe].name + "e " + FORMEN[regel.form].mehr + " links", 400, 207, { size: 22, font: "display" });
        else api.text("Sortiert nach: " + DIM_NAME[regel.dim], 400, 207, { size: 24, font: "display" });
        api.form("kreis", 246, 207, 9, blink ? "#D94B3B" : "#8FA24B", { dicke: 3 });
        /* Biscoff at the crank */
        api.bildMalen("images/spiel/bb/biscoff-kurbelt.webp", 18, 70, 190, 172);
        /* the belt */
        ctx.fillStyle = "#6B4A35"; api.rund(370, 238, 60, 150, 8); ctx.fill();
        ctx.strokeStyle = "#3A1D12"; ctx.lineWidth = 4; ctx.stroke();
        var off = api.ruhig ? 0 : (now / 12) % 24;
        ctx.strokeStyle = "rgba(255,246,225,0.35)"; ctx.lineWidth = 3;
        for (var yy = 242 + off; yy < 386; yy += 24) { ctx.beginPath(); ctx.moveTo(374, yy); ctx.lineTo(426, yy); ctx.stroke(); }
        /* the crates */
        var nn = kisten();
        for (var kk = 0; kk < nn; kk++) {
          var kx = kisteX(kk), hell = (phase === "fliegt" && wahl === kk && wahl === ziel) || ((phase === "korrektur" || phase === "erklaert") && kk === ziel);
          api.karte(kx - 112, 448, 224, 132, { fill: "#B97A45", radius: 14 });
          ctx.strokeStyle = "rgba(58,29,18,0.45)"; ctx.lineWidth = 3;
          ctx.beginPath(); ctx.moveTo(kx - 104, 492); ctx.lineTo(kx + 104, 492); ctx.moveTo(kx - 104, 536); ctx.lineTo(kx + 104, 536); ctx.stroke();
          schild(api, regel, kk, kx - 104, 400, 208, 44, hell);
          var pf = nn === 2 ? ["←", "→"][kk] : ["←", "↓", "→"][kk];
          api.text(pf, kx, 560, { size: 26, font: "display", farbe: "#FFF6E1" });
        }
        /* the thing */
        if (ding && phase !== "leer" && phase !== "ende") {
          var t = Math.min(1, (now - ab) / (api.ruhig ? 1 : 380)), x = 400, y = 322, s = 0.85, alpha = 1;
          if (phase === "kommt") { y = 232 + 90 * t; s = 0.6 + 0.25 * t; }
          else if (phase === "fliegt") {
            var gut = wahl === ziel, tt = Math.min(1, (now - ab) / (api.ruhig ? 1 : 420));
            if (gut) { x = 400 + (kisteX(wahl) - 400) * tt; y = 322 + 168 * tt; s = 0.85 - 0.35 * tt; alpha = 1 - 0.6 * tt; }
            else {
              var hop = tt < 0.5 ? tt * 2 : 1, back = tt < 0.5 ? 0 : (tt - 0.5) * 2;
              x = 400 + (kisteX(wahl) - 400) * hop * (1 - back * 0.6); y = 322 + 140 * hop - 120 * Math.sin(back * Math.PI) - 40 * back;
              s = 0.75;
            }
          } else if (phase === "korrektur") {
            var tk = Math.min(1, (now - ab) / (api.ruhig ? 1 : 600));
            var sx = 400 + (kisteX(wahl) - 400) * 0.4;
            x = sx + (kisteX(ziel) - sx) * tk; y = 340 + 150 * tk; s = 0.75 - 0.3 * tk; alpha = 1 - 0.5 * tk;
          } else if (phase === "erklaert") { x = kisteX(ziel); y = 496; s = 0.5; }
          dingMalen(api, ding, x, y, s, alpha);
          if (phase === "wahl" && api.hilfe && now - ab > 2200) {
            var hx = kisteX(ziel); ctx.save(); ctx.globalAlpha = 0.5 + 0.5 * Math.sin(now / 200);
            api.form("stern", hx, 380, 16, "#FFE14A"); ctx.restore();
          }
        }
        api.text(Math.max(0, Math.min(n, k + 1)) + " / " + n, 740, 30, { size: 20, platte: true });
        if (now < witzBis && witz && phase !== "erklaert") api.text(witz, Math.max(180, Math.min(620, kisteX(Math.max(0, wahl)))), 352, { size: 20, max: 300, platte: true });
        if (phase === "erklaert") {
          api.text(grund(), 400, 292, { size: 22, max: 540, platte: true });
          api.text("Weiter: Leertaste oder tippen", 400, 356, { size: 17, platte: "#FFE14A" });
        }
        if (now < bannerBis && banner) {
          api.karte(110, 262, 580, 96, { fill: "#FFE14A", radius: 22 });
          api.text(banner, 400, 310, { size: 26, font: "display", max: 540 });
        }
      });
      api.sag(api.hilfe ? "Das Schild sagt, wonach sortiert wird. Schieb das Ding in die passende Kiste." : "Schau aufs Schild. Pfeil nach links oder rechts" + (p.faecher === 3 ? " (oder unten)." : "."));
      api.tasten({ pfeile: regel.faecher === 3 ? "alle" : "lr", leer: false });
      if (api.hilfe) { banner = regelSatz(regel); bannerBis = api.jetzt() + 1800; }
      api.warte(api.hilfe ? 1800 : 600, naechstes);
    },

    auswertung: function (stats) {
      var ok = 0, alle = 0, wf = 0, w = 0;
      stats.versuche.forEach(function (r) { ok += r.info.richtig; alle += r.info.n; wf += r.info.wechselFehler; w += r.info.wechsel; });
      var beste = stats.versuche.reduce(function (m, r) { return Math.max(m, r.info.richtig === r.info.n ? r.info.n : 0); }, 0);
      return {
        zeilen: [ok + " von " + alle + " Dingen in der richtigen Kiste.",
                 w ? "Nach " + w + " neuen Regeln " + (w - wf) + " Mal sofort richtig umgedacht." : "Diesmal blieb die Regel gleich."],
        bestes: { wert: Math.round(ok / Math.max(1, alle) * 100), text: ok + " von " + alle + " richtig sortiert", hoeher: true }
      };
    }
  });
})();
