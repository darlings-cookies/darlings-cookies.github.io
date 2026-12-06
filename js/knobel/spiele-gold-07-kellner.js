/* =====================================================================
   Knobelfabrik · Raum 1 (Gold Standard) · «Der vergessliche Kellner»
   (in the hidden preview it takes the place of «Bestellung bitte!»)
   Gäste bestellen im Café: welche Sachen und wie viele. Dann wird die
   Bestellung zugedeckt, und bevor das Kind servieren darf, kommt etwas
   dazwischen: eine kurze Café-Aufgabe zum Mitmachen (kein Merkspiel):
     «herz»    Milchschaum-Herz: die Milch giessen, wenn der Zeiger im
               Herz-Feld ist (Leertaste oder tippen, 2–3 Mal)
     «fangen»  Gipfeli fangen: fallende Gipfeli mit dem Tablett auffangen
               (Pfeil links / rechts oder tippen; nicht bei «weniger Bewegung»)
     «teller»  Schmutzig oder sauber? Teller zum Spülen (links) oder ins
               Regal (rechts) bringen
   Die Zwischenaufgabe zählt nicht für das Ergebnis (nur ein kleines Lob).
   Danach serviert das Kind aus dem Kopf, Gast für Gast. Die Lösung zeigt
   «bestellt / serviert» und wartet auf «Weiter».
   Inspiriert von Aufgaben zum komplexen Arbeitsgedächtnis (Merken trotz
   Ablenkung, Umbestellen = Aktualisieren), kein Test.
   Schwierigkeit (eine Änderung pro Stufe): Anzahl Sachen (insgesamt),
   Mengen, Länge der Zwischenaufgabe (kurz, länger, zwei hintereinander),
   Anzahl Gäste (1 → 2 → 3, die Sachen werden auf sie verteilt), grössere
   Karte, ein Gast bestellt um («Ach, doch lieber …»), kürzere Zeigezeit.
   ===================================================================== */
(function () {
  "use strict";
  var BC = window.Knobelfabrik;
  var D = "images/spiel/gs/dinge/";
  var KARTE = [
    { id: "gipfeli", name: "Gipfeli", mehr: "Gipfeli", src: D + "d-croissant.webp" },
    { id: "cappuccino", name: "Cappuccino", mehr: "Cappuccinos", src: D + "d-cappuccino.webp" },
    { id: "kakao", name: "Kakao", mehr: "Kakaos", src: D + "d-kakao.webp" },
    { id: "milch", name: "Milch", mehr: "Milch", src: D + "d-milch.webp" },
    { id: "limonade", name: "Limonade", mehr: "Limonaden", src: D + "d-limonade.webp" },
    { id: "kuchen", name: "Kuchen", eins: "Stück Kuchen", mehr: "Stück Kuchen", src: D + "kuchen.webp" },
    { id: "pancakes", name: "Pancakes", eins: "Teller Pancakes", mehr: "Teller Pancakes", src: D + "d-pancakes.webp" },
    { id: "keks", name: "Keks", mehr: "Kekse", src: D + "d-keks.webp" },
    { id: "saft", name: "Orangensaft", mehr: "Orangensäfte", src: D + "saft.webp" },
    { id: "smoothie", name: "Smoothie", mehr: "Smoothies", src: D + "smoothie.webp" },
    { id: "suppe", name: "Suppe", mehr: "Suppen", src: D + "suppe.webp" },
    { id: "broetchen", name: "Brötchen", mehr: "Brötchen", src: D + "broetchen.webp" },
    { id: "salat", name: "Salat", mehr: "Salate", src: D + "salat.webp" }
  ];
  var GAST_KOEPFE = ["choc-noir", "dough-vinci", "biscoff-break", "charming-churro"].map(function (id) { return "images/spiel/sh/" + id + "-kopf.webp"; });
  var CAFE = "images/spiel/gs/ort-cafe.webp";
  var TABLETT = "images/knobel/dinge/tablett.webp", SPUELE = D + "station-spuele.webp", REGAL = D + "deko-regal.webp";
  var BILDER = KARTE.concat(GAST_KOEPFE, ["images/the-sweetheart.webp", CAFE, TABLETT, SPUELE, REGAL, D + "d-gipfeli.webp"]);   // loaded when the game is opened
  var GAESTE = [
    { id: "choc-noir", name: "Choc Noir" }, { id: "dough-vinci", name: "Dough Vinci" },
    { id: "biscoff-break", name: "Biscoff" }, { id: "the-sweetheart", name: "Sweetheart" },
    { id: "charming-churro", name: "Charming Churro" }
  ];
  var CHOC = "#3B2416", GOLD = "#F2B632", CREME = "#FFFDF5", BRAUN = "#6B4A3A";

  /* the first picture of a guest's head strip (images/spiel/sh/<id>-kopf.webp, 4 pictures side by side) */
  function kopf(api, id, x, y, h) {
    if (id === "the-sweetheart") { api.bildMalen("images/the-sweetheart.webp", x - h / 2, y - h / 2, h, h); return; }   // he has no head strip
    var b = api.bild("images/spiel/sh/" + id + "-kopf.webp"); if (!api.bereit(b)) return;
    var fw = b.naturalWidth / 4, w = h * fw / b.naturalHeight;
    api.ctx.drawImage(b, 0, 0, fw, b.naturalHeight, x - w / 2, y - h / 2, w, h);
  }
  /* a font size that fits a word into a width */
  function passend(api, s, maxW, size) {
    var c = api.ctx, f = api.gross ? 1.12 : 1, sz = size;
    c.save();
    for (; sz > 10; sz--) { c.font = "700 " + (sz * f) + "px Andika, Verdana, sans-serif"; if (c.measureText(s).width <= maxW) break; }
    c.restore(); return sz;
  }
  /* cards in a grid, then a row of buttons: arrows move, also between the two */
  function nav(api, n, sp, nk) {
    var o = { i: 0 };
    o.bewege = function (k) {
      var a = o.i, rows = Math.ceil(n / sp);
      if (o.i < n) {
        var r = Math.floor(o.i / sp), c = o.i % sp;
        if (k === "ArrowRight" && c < sp - 1 && o.i + 1 < n) o.i++;
        else if (k === "ArrowLeft" && c > 0) o.i--;
        else if (k === "ArrowUp" && r > 0) o.i -= sp;
        else if (k === "ArrowDown") o.i = o.i + sp < n ? o.i + sp : n;
      } else {
        var j = o.i - n;
        if (k === "ArrowRight" && j < nk - 1) o.i++;
        else if (k === "ArrowLeft" && j > 0) o.i--;
        else if (k === "ArrowUp") o.i = Math.min(n - 1, (rows - 1) * sp + Math.min(j, sp - 1));
      }
      if (o.i !== a) api.ton("tick");
      return o.i !== a;
    };
    return o;
  }
  function anzahl(liste) { return liste.reduce(function (s, p) { return s + p.n; }, 0); }
  function wort(ding, n) { return n + " " + (n === 1 ? ding.eins || ding.name : ding.mehr || ding.name); }
  function textBestellung(b) { return b.map(function (p) { return wort(p.ding, p.n); }).join(", "); }

  /* the orders of one task: «sachen» different things, spread over the guests as evenly as possible;
     with «wechsel» one guest then swaps one thing for a new one (same number). Exposed for checks. */
  function bestellen(api, p) {
    var gaeste = api.mischen(GAESTE).slice(0, p.kunden);
    var frei = api.mischen(KARTE);
    var teil = gaeste.map(function () { return Math.floor(p.sachen / p.kunden); });
    api.mischen(gaeste.map(function (g, i) { return i; })).slice(0, p.sachen % p.kunden).forEach(function (i) { teil[i]++; });
    var bestellungen = teil.map(function (k) {
      var b = [];
      for (var i = 0; i < k; i++) b.push({ ding: frei.shift(), n: api.zahl(1, p.menge) });
      return b;
    });
    var wechsel = null;
    if (p.wechsel) {
      var gi = api.zahl(0, gaeste.length - 1), pi = api.zahl(0, bestellungen[gi].length - 1), posten = bestellungen[gi][pi];
      wechsel = { gast: gi, alt: posten.ding, neu: frei.shift(), n: posten.n };
    }
    /* the menu: everything ordered (also the thing that was swapped away) plus some more, in a fixed order */
    var karte = [];
    bestellungen.forEach(function (b) { b.forEach(function (x) { karte.push(x.ding); }); });
    if (wechsel) karte.push(wechsel.neu);
    var soll = Math.min(KARTE.length, Math.max(p.auswahl, karte.length + 2));
    while (karte.length < soll && frei.length) karte.push(frei.shift());
    karte.sort(function (a, b) { return KARTE.indexOf(a) - KARTE.indexOf(b); });
    /* what is shown first, and what counts at the end (after the change of mind) */
    var gezeigt = bestellungen.map(function (b) { return b.map(function (x) { return { ding: x.ding, n: x.n }; }); });
    var ziel = bestellungen.map(function (b, i) {
      return b.map(function (x) { return wechsel && i === wechsel.gast && x.ding === wechsel.alt ? { ding: wechsel.neu, n: x.n, neu: true } : { ding: x.ding, n: x.n }; });
    });
    return { gaeste: gaeste, gezeigt: gezeigt, ziel: ziel, wechsel: wechsel, karte: karte };
  }
  /* how much of one guest's order was served right: right pieces / max(ordered, served) */
  function wertung(b, gew) {
    var gut = 0;
    b.forEach(function (x) { gut += Math.min(x.n, gew.filter(function (d) { return d === x.ding; }).length); });
    return gut / Math.max(anzahl(b), gew.length);
  }
  window.__kellner = { bestellen: bestellen, wertung: wertung, KARTE: KARTE };

  BC.spiel({
    id: "kellner",
    bilder: BILDER,
    fokus: "Bestellungen im Kopf behalten, auch wenn etwas dazwischenkommt",
    intro: ["«Hilfe, ich bin heute ein vergesslicher Kellner! Merkst du dir die Bestellungen für mich?»",
            "«Aber Achtung: Bevor du servierst, kommt immer kurz etwas dazwischen. Danach servierst du aus dem Kopf: was und wie viel.»"],
    anleitung: ["Merk dir die Bestellung. Dann kommt kurz etwas dazwischen.",
                "Danach wählst du aus der Karte: Pfeiltasten und Leertaste, oder tippen. Zweimal wählen heisst zwei Stück."],
    stufen: BC.leiter({ kunden: 1, sachen: 2, menge: 1, dazwischen: 1, wechsel: 0, zeigen: 2600, auswahl: 6 }, [
      { sachen: 3 }, { menge: 2 }, { dazwischen: 2 }, { kunden: 2 }, { auswahl: 8 }, { sachen: 4 }, { wechsel: 1 },
      { kunden: 3 }, { zeigen: 2200 }, { dazwischen: 3 }, { sachen: 5 }, { auswahl: 10 }, { menge: 3 }, { sachen: 6 },
      { zeigen: 1800 }, { auswahl: 12 }
    ]),
    runde: { versuche: 5, aufgaben: 5 },
    ueben: { versuche: 1 },
    tasten: { pfeile: "alle", leer: "Wählen" },

    versuch: function (api, p, fertig) {
      var auftrag = bestellen(api, p);
      var gaeste = auftrag.gaeste, gezeigt = auftrag.gezeigt, bestellungen = auftrag.ziel, wechsel = auftrag.wechsel, karte = auftrag.karte;
      var faktor = (api.hilfe ? 1.5 : 1) * (api.ohneZeit ? 1.4 : 1);
      var zeigen = (p.zeigen + 700 * anzahl([].concat.apply([], gezeigt))) * faktor;

      var phase = "zeigen", wer = 0, gewaehlt = [], antworten = [], ab = api.jetzt();
      var sp = karte.length <= 6 ? 3 : karte.length <= 8 ? 4 : karte.length <= 10 ? 5 : 6;
      var KN = ["Eins weg", "Fertig"], N = nav(api, karte.length, sp, KN.length);
      var mini = null, dazwischenInfo = { herzen: 0, gipfeli: 0, teller: 0 };
      var lang = p.dazwischen === 2;

      api.tasten({ pfeile: false, leer: false });

      function verdecken() {
        api.ton("pop"); phase = "zu";
        api.sag("Zugedeckt! Behalte die Bestellung im Kopf.");
        api.warte(900 * (api.hilfe ? 1.4 : 1), function () {
          if (wechsel) zeigeWechsel(); else starteDazwischen();
        });
      }
      /* a guest changes their mind: «Ach, doch lieber …» */
      function zeigeWechsel() {
        phase = "wechsel"; api.ton("klick");
        api.sag(gaeste[wechsel.gast].name + " ruft: «Ach, doch lieber " + wort(wechsel.neu, wechsel.n) + " statt " + wort(wechsel.alt, wechsel.n) + "!»");
        api.warte(3600 * faktor, starteDazwischen);
      }

      /* ---------- the in-between tasks (they do not count) ---------- */
      function starteDazwischen() {
        phase = "dazwischen";
        var arten = api.ruhig ? ["herz", "teller"] : ["herz", "fangen", "teller"];
        var erste = api.hilfe ? "herz" : api.frisch(arten), folge = [erste];
        if (p.dazwischen >= 3) folge.push(api.wahl(arten.filter(function (a) { return a !== erste; })));
        var k = 0;
        (function naechste() {
          var bau = folge[k] === "herz" ? miniHerz : folge[k] === "fangen" ? miniFangen : miniTeller;
          mini = bau(function () {
            mini.fertig = true; mini.fertigAb = api.jetzt();
            api.tasten({ pfeile: false, leer: false });
            api.warte(1100, function () {
              k++;
              if (k < folge.length) naechste();
              else { mini = null; phase = "luecke"; api.sag("Jetzt servierst du! Was wurde bestellt?"); api.warte(900, starteWahl); }
            });
          });
          mini.nr = k; mini.von = folge.length;
          api.tasten(mini.tasten); api.sag(mini.sag);
          mini.los();
        })();
      }
      /* 1. a milk-foam heart: pour when the pointer is in the heart zone */
      function miniHerz(zurueck) {
        var m = { titel: "Giess ein Milchschaum-Herz!", tasten: { pfeile: false, leer: "Giessen!" },
                  sag: "Drück die Leertaste oder tippe, wenn der Zeiger im Herz-Feld ist." + (api.hilfe ? " Das zählt nicht, es ist nur zum Spass." : "") };
        var versuche = lang ? 3 : 2, ZW = lang ? 80 : 96, periode = lang ? 1500 : 1800;
        var BX = 150, BW = 500, BY = 470, BH = 40, CX = 340, CY = 262;
        var spuren = [], st = null, meldung = null;
        var plaetze = versuche === 2 ? [[-40, 6], [40, 6]] : [[-52, 20], [0, -30], [52, 20]];
        function zeiger(now) { var t = ((now - st.ab) / periode) % 2; return BX + (t < 1 ? t : 2 - t) * BW; }
        function neu() {
          var z = BX + BW * 0.32 + api.rnd() * (BW * 0.68 - ZW - 6);
          st = { ab: api.jetzt(), zone: z, stop: null, plan: null };
          var meins = st;
          api.warte(periode * 3 + 400, function () { if (st === meins && st.stop === null) giessen(true); });
        }
        function giessen(zuSpaet) {
          if (!st || st.stop !== null || m.fertig) return;
          var x = zeiger(api.jetzt()); st.stop = x;
          var gut = !zuSpaet && x >= st.zone - 8 && x <= st.zone + ZW + 8;
          spuren.push(gut ? "herz" : "klecks");
          if (gut) dazwischenInfo.herzen++;
          api.ton(gut ? "pop" : "klick");
          meldung = gut ? api.wahl(["Ein Herz!", "Wunderschön!", "Schön gegossen!"]) : zuSpaet ? "Zu spät. Macht nichts!" : "Ein Klecks. Auch lecker!";
          api.warte(950, function () {
            meldung = null;
            if (spuren.length < versuche) neu();
            else {
              var h = spuren.filter(function (s) { return s === "herz"; }).length;
              m.schluss = h === versuche ? "Wunderschöne Herzen!" : h ? h + (h === 1 ? " Herz" : " Herzen") + ", fein!" : "Kleckse sind auch lecker!";
              zurueck();
            }
          });
        }
        m.los = function () { api.warte(700, neu); };
        m.taste = function (key, e) { if (key === " " && !e.repeat) giessen(false); };
        m.tipp = function () { giessen(false); };
        m.zeichne = function (ctx, now) {
          if (api.auto && st && st.stop === null) {
            if (st.plan === null) st.plan = api.trifft();
            var ax = zeiger(now), drin = ax >= st.zone - 8 && ax <= st.zone + ZW + 8;
            if (st.plan ? (ax > st.zone + 12 && ax < st.zone + ZW - 12) : (now - st.ab > 500 && !drin)) giessen(false);
          }
          api.hostFigur(690, 440, 230);
          /* the cup seen from above, on its saucer */
          api.form("kreis", CX, CY, 140, CREME, { dicke: 4 });
          api.rund(CX + 104, CY - 18, 64, 36, 18); ctx.fillStyle = "#FFFFFF"; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = CHOC; ctx.stroke();
          api.form("kreis", CX, CY, 112, "#FFFFFF", { dicke: 4 });
          api.form("kreis", CX, CY, 96, "#A86F45", { dicke: 3, rand: "#7A4A2A" });
          api.form("kreis", CX, CY, 78, "#BF8A5E", { dicke: 0.01, rand: "#BF8A5E" });
          spuren.forEach(function (s, i) {
            var q = plaetze[i];
            if (s === "herz") api.form("herz", CX + q[0], CY + q[1], 34, "#FFF3DC", { dicke: 3, rand: "#E2C49C" });
            else api.form("tropfen", CX + q[0], CY + q[1], 22, "#F3E3C8", { dicke: 3, rand: "#E2C49C", drehen: 0.6 });
          });
          /* the bar with the heart zone and the pointer */
          api.karte(BX, BY, BW, BH, { fill: "#FFF6E1", radius: 12, dicke: 3, schatten: false });
          if (st) {
            api.rund(st.zone, BY + 4, ZW, BH - 8, 8); ctx.fillStyle = "#BFE3A6"; ctx.fill();
            ctx.save(); ctx.setLineDash([6, 5]); ctx.lineWidth = 3; ctx.strokeStyle = "#4E8A3A"; ctx.stroke(); ctx.restore();
            api.form("herz", st.zone + ZW / 2, BY + BH / 2 + 2, 11, "#FFFFFF", { dicke: 2.5, rand: "#4E8A3A" });
          }
          var px = st ? (st.stop !== null ? st.stop : zeiger(now)) : BX;
          ctx.save(); ctx.beginPath(); ctx.moveTo(px - 13, BY - 22); ctx.lineTo(px + 13, BY - 22); ctx.lineTo(px, BY - 2); ctx.closePath();
          ctx.fillStyle = "#FFFFFF"; ctx.fill(); ctx.lineWidth = 3.5; ctx.strokeStyle = CHOC; ctx.stroke();
          ctx.fillStyle = CHOC; ctx.fillRect(px - 2, BY, 4, BH); ctx.restore();
          /* one mark per pour: heart, splash or still to come */
          for (var i = 0; i < versuche; i++) {
            var x = 400 - (versuche - 1) * 26 + i * 52, s = spuren[i];
            if (s === "herz") api.form("herz", x, 548, 16, GOLD, { dicke: 3 });
            else if (s) api.form("tropfen", x, 548, 14, "#F3E3C8", { dicke: 3 });
            else api.form("kreis", x, 548, 12, "#FFFFFF", { dicke: 3 });
          }
          if (meldung) api.text(meldung, 400, 418, { size: 24, font: "display", platte: true });
        };
        return m;
      }
      /* 2. catch the falling croissants with the tray (left / right) */
      function miniFangen(zurueck) {
        var m = { titel: "Fang die Gipfeli!", tasten: { pfeile: "lr", leer: false },
                  sag: "Pfeil links und rechts, oder tippe dorthin, wo das Gipfeli fällt." };
        var SP = [175, 325, 475, 625], n = lang ? 7 : 5, fall = lang ? 2100 : 2400, abstand = lang ? 1000 : 1200;
        var Y0 = 150, YF = 432, korb = api.zahl(1, 2), teile = [], gefangen = 0, blitz = -9999, start0 = 0, b = api.zahl(0, 3);
        for (var i = 0; i < n; i++) {
          if (i) { var alt = b; b = api.wahl([0, 1, 2, 3].filter(function (c) { return c !== alt && Math.abs(c - alt) <= 2; })); }
          teile.push({ bahn: b, i: i, status: "fall", auto: api.trifft() });
        }
        m.los = function () {
          start0 = api.jetzt() + 900;
          teile.forEach(function (t) {
            t.start = start0 + t.i * abstand;
            api.warte(t.start + fall - api.jetzt(), function () {
              if (korb === t.bahn) { t.status = "drin"; gefangen++; dazwischenInfo.gipfeli++; blitz = api.jetzt(); api.ton("pop"); }
              else t.status = "weg";
            });
            if (api.auto) api.warte(t.start + fall - 320 - api.jetzt(), function () { korb = t.auto ? t.bahn : (t.bahn + 1) % 4; });
          });
          api.warte(start0 + (n - 1) * abstand + fall + 700 - api.jetzt(), function () {
            m.schluss = gefangen === n ? "Alle " + n + " Gipfeli gefangen!" : gefangen ? gefangen + " Gipfeli gefangen!" : "Die Spatzen freuen sich!";
            zurueck();
          });
        };
        function bewege(k) { var a = korb; korb = Math.max(0, Math.min(3, korb + k)); if (a !== korb) api.ton("tick"); }
        m.taste = function (key, e) {
          if (e.repeat) return;
          if (key === "ArrowLeft") bewege(-1); else if (key === "ArrowRight") bewege(1);
        };
        m.tipp = function (x) {
          var best = 0; SP.forEach(function (sx, j) { if (Math.abs(x - sx) < Math.abs(x - SP[best])) best = j; });
          if (best !== korb) { korb = best; api.ton("tick"); }
        };
        m.zeichne = function (ctx, now) {
          SP.forEach(function (sx) { ctx.save(); ctx.globalAlpha = 0.45; api.rund(sx - 64, 120, 128, 420, 20); ctx.fillStyle = CREME; ctx.fill(); ctx.restore(); });
          api.karte(640, 22, 140, 56, { fill: CREME, radius: 16, dicke: 3 });
          api.bildMalen(D + "d-gipfeli.webp", 650, 28, 58, 44);
          api.text(String(gefangen), 738, 51, { size: 30, font: "display" });
          teile.forEach(function (t) {
            if (!t.start || now < t.start || t.status === "drin" || m.fertig) return;
            var y = Y0 + (now - t.start) / fall * (YF - Y0);
            if (t.status === "weg" && y > 640) return;
            ctx.save(); if (t.status === "weg") ctx.globalAlpha = Math.max(0, 1 - (y - YF) / 140);
            api.bildMalen(D + "d-gipfeli.webp", SP[t.bahn] - 50, y - 36, 100, 72);
            ctx.restore();
          });
          var tx = SP[korb];
          api.bildMalen(TABLETT, tx - 82, YF + 2, 164, 92);
          if (now - blitz < 450) api.bildMalen(D + "d-gipfeli.webp", tx - 44, YF - 14, 88, 64);   // it lands on the tray
          if (now - blitz < 500) {
            var hoch = api.ruhig ? 0 : (now - blitz) / 500 * 30;
            api.text("+1", tx, YF - 6 - hoch, { size: 28, font: "display", farbe: "#4E8A3A" });
          }
        };
        return m;
      }
      /* 3. dirty or clean? plates to the sink (left) or onto the shelf (right) */
      function miniTeller(zurueck) {
        var m = { titel: "Schmutzig oder sauber?", tasten: { pfeile: "lr", leer: false },
                  sag: "Schmutzig: Pfeil links zum Spülen. Sauber: Pfeil rechts ins Regal. Oder tippe auf die Seite." };
        var n = lang ? 7 : 5, arten = [true, true, false, false];
        while (arten.length < n) arten.push(api.rnd() < 0.5);
        var teller = api.mischen(arten).map(function (s) {
          var t = { schmutzig: s, flecken: [], kruemel: [], wisch: api.rnd() * Math.PI * 2 };
          if (s) {
            var k = api.zahl(3, 4);
            for (var j = 0; j < k; j++) t.flecken.push({ x: (api.rnd() - 0.5) * 80, y: (api.rnd() - 0.5) * 70, r: 11 + api.rnd() * 12 });
            for (j = 0; j < 7; j++) t.kruemel.push({ x: (api.rnd() - 0.5) * 110, y: (api.rnd() - 0.5) * 100, r: 3 + api.rnd() * 2 });
          }
          return t;
        });
        var i = 0, weg = null, hinweis = null, wackel = -9999;
        function druecke(dir) {
          if (i >= n || weg || m.fertig) return;
          var t = teller[i], gut = (dir === "links") === t.schmutzig;
          if (!gut) {
            hinweis = t.schmutzig ? "Hoppla, da sind Flecken! Zum Spülen ←" : "Hoppla, der glänzt! Ins Regal →";
            wackel = api.jetzt(); api.ton("klick"); return;
          }
          hinweis = null; weg = { dir: dir, ab: api.jetzt() }; api.ton("pop"); dazwischenInfo.teller++;
          api.warte(api.ruhig ? 150 : 320, function () {
            weg = null; i++;
            if (i >= n) { m.schluss = "Alles versorgt!"; zurueck(); }
            else if (api.auto) autoT();
          });
        }
        function autoT() {
          api.warte(450, function () {
            if (i >= n) return;
            var richtig = teller[i].schmutzig ? "links" : "rechts";
            if (api.trifft()) druecke(richtig);
            else { druecke(richtig === "links" ? "rechts" : "links"); api.warte(450, function () { druecke(richtig); }); }
          });
        }
        m.los = function () { if (api.auto) autoT(); };
        m.taste = function (key, e) {
          if (e.repeat) return;
          if (key === "ArrowLeft") druecke("links"); else if (key === "ArrowRight") druecke("rechts");
        };
        m.tipp = function (x) { druecke(x < 400 ? "links" : "rechts"); };
        function malTeller(ctx, t, x, y, s) {
          ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
          api.form("kreis", 0, 0, 92, "#FFFFFF", { dicke: 4 });
          ctx.beginPath(); ctx.arc(0, 0, 64, 0, Math.PI * 2); ctx.lineWidth = 3; ctx.strokeStyle = "#E8DCC8"; ctx.stroke();
          if (t.schmutzig) {
            ctx.beginPath(); ctx.arc(0, 0, 44, t.wisch, t.wisch + 1.9); ctx.lineWidth = 13; ctx.lineCap = "round"; ctx.strokeStyle = "#A9643A"; ctx.stroke();   // a smear of sauce
            t.flecken.forEach(function (f) {
              ctx.fillStyle = "#8A4B2A";
              ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2); ctx.fill();
              ctx.beginPath(); ctx.arc(f.x + f.r * 0.7, f.y + f.r * 0.3, f.r * 0.6, 0, Math.PI * 2); ctx.fill();
            });
            ctx.fillStyle = "#C98B4E";
            t.kruemel.forEach(function (k) { ctx.beginPath(); ctx.arc(k.x, k.y, k.r, 0, Math.PI * 2); ctx.fill(); });
          } else {
            ctx.beginPath(); ctx.arc(0, 0, 74, -2.5, -1.5); ctx.lineWidth = 7; ctx.lineCap = "round"; ctx.strokeStyle = "#CFE3F0"; ctx.stroke();
            api.form("stern", 52, -50, 13, "#FFE9A6", { dicke: 2.5 });
            api.form("stern", -56, 44, 9, "#FFE9A6", { dicke: 2 });
          }
          ctx.restore();
        }
        m.zeichne = function (ctx, now) {
          /* the two places, with a picture, a shape and a word each */
          api.karte(26, 130, 220, 310, { fill: CREME, radius: 18 });
          api.bildMalen(SPUELE, 36, 140, 200, 190);
          api.form("tropfen", 66, 372, 15, "#BFE0F2", { dicke: 3 });
          api.text("Schmutzig", 92, 372, { size: 24, font: "display", align: "left" });
          api.text("← Spülen", 136, 412, { size: 22, farbe: BRAUN });
          api.karte(554, 130, 220, 310, { fill: CREME, radius: 18 });
          api.bildMalen(REGAL, 566, 168, 196, 140);
          api.form("stern", 600, 372, 15, "#FFE9A6", { dicke: 3 });
          api.text("Sauber", 624, 372, { size: 24, font: "display", align: "left" });
          api.text("Ins Regal →", 664, 412, { size: 22, farbe: BRAUN });
          if (i < n) {
            var t = teller[i], x = 400, s = 1;
            if (weg) {
              var f = api.ruhig ? 1 : Math.min(1, (now - weg.ab) / 300);
              x = 400 + (weg.dir === "links" ? -1 : 1) * 265 * f; s = 1 - 0.5 * f;
            } else if (!api.ruhig && now - wackel < 350) x += Math.sin((now - wackel) / 25) * 9;
            malTeller(ctx, t, x, 290, s);
            api.text("Teller " + (i + 1) + " von " + n, 400, 418, { size: 20, farbe: BRAUN });
          }
          if (hinweis) api.text(hinweis, 400, 486, { size: 22, platte: true });
        };
        return m;
      }

      /* ---------- serving from memory ---------- */
      function starteWahl() {
        phase = "wahl"; gewaehlt = []; N.i = 0;
        api.tasten({ pfeile: "alle", leer: "Wählen" });
        var g = gaeste[wer];
        api.sag("Was hat " + g.name + " bestellt?" + (api.hilfe ? " Wähl jede Sache so oft, wie sie bestellt wurde. Dann «Fertig»." : ""));
        if (api.auto) autoSpielen();
      }
      function zahlVon(ding) { return gewaehlt.filter(function (d) { return d === ding; }).length; }
      function druecke(i) {
        if (phase !== "wahl") return;
        if (i < karte.length) { if (gewaehlt.length < 12) { gewaehlt.push(karte[i]); api.ton("pop"); } return; }
        if (i === karte.length) { if (gewaehlt.length) { gewaehlt.pop(); api.ton("klick"); } return; }
        antworten.push(gewaehlt.slice()); wer++;
        if (wer < gaeste.length) { phase = "luecke"; api.ton("klick"); api.warte(450, starteWahl); }
        else { phase = "warten"; api.warte(300, pruefe); }
      }
      function pruefe() {
        phase = "aufloesung";
        var anteile = bestellungen.map(function (b, i) { return wertung(b, antworten[i]); });
        var anteil = anteile.reduce(function (s, a) { return s + a; }, 0) / anteile.length;
        var alles = anteile.every(function (a) { return a === 1; });
        var fast = !alles && anteil >= 0.85;       // counts as right, so the engine would go on by itself
        var sachen = anzahl([].concat.apply([], bestellungen));
        function melden() {
          fertig({
            richtig: alles, anteil: anteil, wert: sachen,
            info: { sachen: sachen, gaeste: p.kunden, ganz: alles, wechsel: !!wechsel, dazwischen: dazwischenInfo },
            text: fast ? "Fast alles richtig!" : undefined, loesung: !alles, loesungGezeigt: fast, pause: fast ? 300 : undefined,
            erklaerung: alles ? "" : bestellungen.map(function (b, i) { return gaeste[i].name + " wollte" + (wechsel && wechsel.gast === i ? " am Schluss" : "") + ": " + textBestellung(b) + "."; }).join(" ") +
              (anteil >= 0.5 ? " Vieles hattest du richtig!" : " Tipp: Sag die Bestellung leise mit, auch während du etwas anderes machst, zum Beispiel «zwei Gipfeli, ein Kakao».")
          });
        }
        /* a mistake: the solution (ordered / served) stays until the child goes on. Under 85 % the
           engine waits with its «Weiter»; nearly right the game waits itself, the same way */
        if (fast) aufWeiterWarten(melden); else melden();
      }
      var weiterWarten = null;
      function aufWeiterWarten(fn) {
        api.sag("Fast alles richtig! Schau, was anders war. Weiter: Leertaste oder tippen.");
        api.warte(600, function () {             // a short moment first: no skipping by a double tap
          api.tasten({ pfeile: false, leer: "Weiter" });
          weiterWarten = function () { weiterWarten = null; fn(); };
          if (api.auto) api.warte(600, function () { if (weiterWarten) weiterWarten(); });
        });
      }
      function autoSpielen() {
        var b = bestellungen[wer], folge = [];
        b.forEach(function (x) { for (var k = 0; k < x.n; k++) folge.push(karte.indexOf(x.ding)); });
        if (!api.trifft()) folge[0] = (folge[0] + 1) % karte.length;
        var j = 0;
        (function weiter() {
          if (phase !== "wahl") return;
          if (j < folge.length) { N.i = folge[j]; druecke(folge[j]); j++; api.warte(220, weiter); }
          else { N.i = karte.length + 1; api.warte(250, function () { druecke(karte.length + 1); }); }
        })();
      }

      api.taste(function (key, e) {
        if (weiterWarten) { if (key === " " && !e.repeat) weiterWarten(); return; }
        if (phase === "dazwischen") { if (mini && !mini.fertig) mini.taste(key, e); return; }
        if (phase !== "wahl") return;
        if (key === " ") { if (!e.repeat) druecke(N.i); return; }
        N.bewege(key);
      });

      /* layout of the menu */
      var rows = Math.ceil(karte.length / sp), fw = sp === 3 ? 150 : sp === 4 ? 140 : sp === 5 ? 128 : 118, fh = rows > 2 ? 112 : 132;
      var gx = 400 - sp * fw / 2, gy = 130;
      function feld(i) { return { x: gx + (i % sp) * fw + 5, y: gy + Math.floor(i / sp) * (fh + 10), w: fw - 10, h: fh }; }
      var ky = gy + rows * (fh + 10) + 8;
      function knopfFeld(j) { return { x: 400 - 210 + j * 220, y: Math.min(ky, 528), w: 200, h: 54 }; }

      api.tipp(function (x, y) {
        if (weiterWarten) { weiterWarten(); return; }
        if (phase === "dazwischen") { if (mini && !mini.fertig) mini.tipp(x, y); return; }
        if (phase !== "wahl") return;
        for (var i = 0; i < karte.length; i++) { var f = feld(i); if (api.drin(x, y, f.x, f.y, f.w, f.h)) { N.i = i; druecke(i); return; } }
        for (var j = 0; j < KN.length; j++) { var k = knopfFeld(j); if (api.drin(x, y, k.x, k.y, k.w, k.h)) { N.i = karte.length + j; druecke(karte.length + j); return; } }
      });

      function dingKarte(d, x, y, w, h, o) {
        o = o || {};
        api.karte(x, y, w, h, { fill: o.fill || "#FFFFFF", fokus: o.fokus, radius: 14 });
        api.bildMalen(d.src, x + 8, y + 6, w - 16, h - 40);
        api.text(d.name, x + w / 2, y + h - 17, { size: passend(api, d.name, w - 12, 18) });
        if (o.n) {
          api.form("kreis", x + w - 16, y + 16, 19, GOLD, { dicke: 3 });
          api.text(o.n + "×", x + w - 16, y + 17, { size: 18, font: "display" });
        }
      }
      /* an order on a note: the guest and the things, with how many */
      function bestellZettel(b, g, x, y, w) {
        var h = 70 + Math.ceil(b.length / 2) * 104;
        api.karte(x, y, w, h, { fill: CREME, radius: 18 });
        kopf(api, g.id, x + 44, y + 36, 62);
        api.text(g.name, x + 86, y + 36, { size: passend(api, g.name, w - 100, 22), align: "left" });
        b.forEach(function (it, i) {
          var cx = x + 14 + (i % 2) * ((w - 28) / 2), cy = y + 70 + Math.floor(i / 2) * 104, cw = (w - 28) / 2 - 8;
          dingKarte(it.ding, cx, cy, cw, 96, { n: it.n });
        });
      }
      function zettelReihe(liste) {
        var nG = liste.length, w = nG === 1 ? 340 : nG === 2 ? 340 : 246, gap = nG === 3 ? 12 : 20;
        var x0 = 400 - (nG * w + (nG - 1) * gap) / 2;
        liste.forEach(function (b, i) { bestellZettel(b, gaeste[i], x0 + i * (w + gap), 70, w); });
      }

      api.zeichne(function (ctx, now, dt) {
        api.hintergrund(CAFE, 0.62);
        if (phase === "zeigen") {
          var rest = Math.max(0, 1 - (now - ab) / zeigen);
          api.text(p.kunden > 1 ? "Neue Bestellungen!" : "Eine neue Bestellung!", 400, 38, { size: 28, font: "display" });
          zettelReihe(gezeigt);
          /* a bar that shows how long the notes stay (no numbers, no stress) */
          api.karte(250, 560, 300, 18, { fill: "#FFF6E1", schatten: false, radius: 9, dicke: 3 });
          if (rest > 0) { api.rund(252, 562, 296 * rest, 14, 7); ctx.fillStyle = GOLD; ctx.fill(); }
          return;
        }
        if (phase === "zu") {
          api.hostFigur(400, 540, 320);
          api.text("Zugedeckt!", 400, 110, { size: 34, font: "display" });
          api.text("Behalte die Bestellung im Kopf.", 400, 156, { size: 22 });
          return;
        }
        if (phase === "wechsel") {
          var g = gaeste[wechsel.gast];
          api.karte(110, 90, 580, 360, { fill: CREME, radius: 22 });
          kopf(api, g.id, 190, 160, 90);
          api.text(g.name + " ruft:", 250, 138, { size: passend(api, g.name + " ruft:", 400, 22), align: "left", farbe: BRAUN });
          api.text("«Ach, doch lieber …»", 250, 178, { size: 30, font: "display", align: "left" });
          dingKarte(wechsel.alt, 170, 230, 160, 150, { n: wechsel.n, fill: "#F3EEE6" });
          api.form("kreuz", 250, 280, 34, "#F4C7B8", { dicke: 3, drehen: Math.PI / 4 });
          api.text("statt", 400, 300, { size: 22, farbe: BRAUN });
          api.text("→", 400, 336, { size: 34, font: "display" });
          dingKarte(wechsel.neu, 470, 230, 160, 150, { n: wechsel.n, fill: "#EAF6DE" });
          api.text(wort(wechsel.neu, wechsel.n) + " statt " + wort(wechsel.alt, wechsel.n), 400, 418, { size: passend(api, wort(wechsel.neu, wechsel.n) + " statt " + wort(wechsel.alt, wechsel.n), 540, 22) });
          return;
        }
        if (phase === "dazwischen" && mini) {
          api.text(mini.von > 1 ? "Kurz dazwischen (" + (mini.nr + 1) + " von " + mini.von + ")" : "Kurz dazwischen!", 400, 34, { size: 20, farbe: BRAUN });
          api.text(mini.titel, 400, 76, { size: 32, font: "display" });
          mini.zeichne(ctx, now, dt);
          if (mini.fertig && mini.schluss) {
            api.karte(220, 250, 360, 90, { fill: "#DFF2C8", radius: 24 });
            api.form("stern", 262, 295, 18, GOLD, { dicke: 3 });
            api.text(mini.schluss, 412, 296, { size: passend(api, mini.schluss, 280, 28), font: "display" });
          }
          return;
        }
        if (phase === "luecke") {
          api.hostFigur(400, 540, 300);
          api.text(wer > 0 ? "Und jetzt der nächste Gast …" : "Jetzt servierst du!", 400, 110, { size: 30, font: "display" });
          if (wer === 0) api.text("Was wurde bestellt?", 400, 156, { size: 22 });
          return;
        }
        if (phase === "wahl") {
          var gg = gaeste[wer], frage = "Was hat " + gg.name + " bestellt?";
          api.karte(40, 18, 720, 92, { fill: CREME, radius: 18 });
          kopf(api, gg.id, 98, 64, 70);
          api.bildMalen(TABLETT, 640, 26, 108, 76);   // the serving tray
          if (gewaehlt.length) api.text(String(gewaehlt.length), 694, 64, { size: 30, font: "display" });
          api.text(frage, 150, 50, { size: passend(api, frage, 480, 26), align: "left" });
          var unten = (gaeste.length > 1 ? "Gast " + (wer + 1) + " von " + gaeste.length + " · " : "") +
            (gewaehlt.length ? "Auf dem Tablett: " + gewaehlt.length + (gewaehlt.length === 1 ? " Sache" : " Sachen") : "Das Tablett ist noch leer.");
          api.text(unten, 150, 86, { size: 18, align: "left", farbe: BRAUN, fett: false });
          for (var i = 0; i < karte.length; i++) { var f = feld(i); dingKarte(karte[i], f.x, f.y, f.w, f.h, { fokus: N.i === i, n: zahlVon(karte[i]) }); }
          KN.forEach(function (s, j) { var k = knopfFeld(j); api.knopf(k.x, k.y, k.w, k.h, s, { fokus: N.i === karte.length + j, fill: j === 1 ? GOLD : undefined }); });
          return;
        }
        /* the solution: what was ordered and what was served (also things that were not ordered) */
        var nG = bestellungen.length, cw = nG === 1 ? 520 : nG === 2 ? 370 : 250, gap = nG === 3 ? 10 : 20;
        var x0 = 400 - (nG * cw + (nG - 1) * gap) / 2, mitNamen = nG < 3;
        bestellungen.forEach(function (b, bi) {
          var x = x0 + bi * (cw + gap), y = 24, gew = antworten[bi] || [];
          var zeilen = b.map(function (it) { return { ding: it.ding, n: it.n, neu: it.neu }; });
          gew.forEach(function (d) { if (!zeilen.some(function (z) { return z.ding === d; })) zeilen.push({ ding: d, n: 0 }); });
          var mehr = Math.max(0, zeilen.length - 5); zeilen = zeilen.slice(0, 5);
          api.karte(x, y, cw, 108 + zeilen.length * 54 + (mehr ? 30 : 0), { fill: CREME, radius: 18 });
          kopf(api, gaeste[bi].id, x + 40, y + 36, 56);
          api.text(gaeste[bi].name, x + 76, y + 36, { size: passend(api, gaeste[bi].name, cw - 90, 22), align: "left" });
          var sB = mitNamen ? 0.56 : 0.5, sS = mitNamen ? 0.83 : 0.8;
          api.text("bestellt", x + cw * sB, y + 80, { size: nG === 3 ? 16 : 18, farbe: BRAUN });
          api.text("serviert", x + cw * sS, y + 80, { size: nG === 3 ? 16 : 18, farbe: BRAUN });
          zeilen.forEach(function (it, j) {
            var yy = y + 104 + j * 54, serviert = gew.filter(function (d) { return d === it.ding; }).length, ok = serviert === it.n;
            api.bildMalen(it.ding.src, x + 12, yy - 4, 54, 44);
            if (it.neu) { api.karte(x + 6, yy + 26, 40, 20, { fill: "#EAF6DE", radius: 10, dicke: 2, schatten: false }); api.text("neu", x + 26, yy + 36, { size: 13 }); }
            if (mitNamen) api.text(it.ding.name, x + 72, yy + 19, { size: passend(api, it.ding.name, cw * sB - 100, 18), align: "left" });
            api.text(it.n + "×", x + cw * sB, yy + 19, { size: 22, font: "display" });
            api.form(ok ? "stern" : "kreis", x + cw * sS - 34, yy + 19, 13, ok ? GOLD : "#FBE6AE", { dicke: 3 });
            api.text(serviert + "×", x + cw * sS + 8, yy + 19, { size: 22, font: "display" });
          });
          if (mehr) api.text("und noch " + mehr + " andere Sachen", x + cw / 2, y + 108 + zeilen.length * 54 + 10, { size: 15, farbe: BRAUN });
        });
        /* the same «Weiter» as the engine's, while the game itself waits */
        if (weiterWarten) api.knopf(596, 534, 188, 54, "Weiter ▶", { fokus: true, size: 24, fill: GOLD });
      });

      api.sag(api.hilfe ? "Schau dir die Bestellung gut an: Was ist es, und wie viele?" : "Schau gut hin …");
      /* the notes only start to count once their pictures are there */
      api.mitBildern(KARTE.concat(GAST_KOEPFE, [TABLETT, SPUELE, REGAL]), function () { ab = api.jetzt(); api.warte(zeigen, verdecken); });
    },

    auswertung: function (stats) {
      var ganz = stats.versuche.filter(function (r) { return r.richtig; });
      var groesste = ganz.reduce(function (m, r) { return Math.max(m, r.info.sachen); }, 0);
      var z = { herzen: 0, gipfeli: 0, teller: 0 };
      stats.versuche.forEach(function (r) { var d = r.info && r.info.dazwischen; if (d) { z.herzen += d.herzen; z.gipfeli += d.gipfeli; z.teller += d.teller; } });
      var nebenbei = [];
      if (z.herzen) nebenbei.push(z.herzen + (z.herzen === 1 ? " Milchschaum-Herz" : " Milchschaum-Herzen"));
      if (z.gipfeli) nebenbei.push(z.gipfeli + " Gipfeli gefangen");
      if (z.teller) nebenbei.push(z.teller + " Teller versorgt");
      var zeilen = [ganz.length + " von " + stats.n + " Bestellungen ganz richtig serviert.",
                    "Zusammen " + stats.versuche.reduce(function (s, r) { return s + r.info.sachen; }, 0) + " Sachen bestellt."];
      if (nebenbei.length) zeilen.push("Nebenbei: " + nebenbei.join(", ").replace(/, ([^,]*)$/, " und $1") + ".");
      return {
        zeilen: zeilen,
        bestes: groesste ? { wert: groesste, text: "Grösste Bestellung ganz richtig: " + groesste + " Sachen", hoeher: true } : null
      };
    }
  });
})();
