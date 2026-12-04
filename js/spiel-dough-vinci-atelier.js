/* =====================================================================
   DARLINGS – «Dough Vinci – The Art of Chaos»: the atelier and its menus

   The atelier is the hub: from here the story, the night in the museum,
   the colour lab, free painting, the art book, the art case, the
   commissions, the secret masterpieces and the gallery of your own
   paintings. The newest painting stands on the big easel.

   Test options: ?kapitel=4 opens chapter 4 (with &alle=1 every chapter is
   open), ?szene=farblabor|freimalen|kunstbuch|koffer|auftraege|
   meisterwerke|galerie|nacht|flucht, ?auto=1 plays by itself.
   ===================================================================== */
(function () {
  "use strict";
  var DV = window.DV, C = DV.C;
  var ATELIER = "../images/spiel/cn/ort-atelier.webp";

  /* ---------- Kunstbuch: the paintings of the museum (all in the public domain) ---------- */
  var BUCH = [
    { file: "mona-lisa.webp", titel: "Mona Lisa", wer: "Leonardo da Vinci", jahr: "um 1503–1519",
      fakten: ["Sie hängt im Louvre in Paris, hinter dickem Schutzglas.", "Augenbrauen sieht man bei ihr keine.", "Leonardo hat viele Jahre daran gearbeitet."],
      dv: "Mein Lieblingskollege. Sogar sein Name klingt fast wie meiner." },
    { file: "sternennacht.webp", titel: "Sternennacht", wer: "Vincent van Gogh", jahr: "1889",
      fakten: ["Er malte den Blick aus seinem Fenster in Südfrankreich.", "Das Dorf im Bild hat er dazuerfunden.", "Heute hängt es in New York."],
      dv: "Endlich jemand, der versteht, dass ein Himmel nicht einfach blau sein muss!" },
    { file: "der-schrei.webp", titel: "Der Schrei", wer: "Edvard Munch", jahr: "1893",
      fakten: ["Munch hat den Schrei mehrmals gemacht: gemalt, gezeichnet und gedruckt.", "Der rote Himmel zeigt ein Gefühl, kein Wetter.", "Eine Fassung hängt in Oslo."],
      dv: "So schaut Choc Noir, wenn er meine neuesten Werke entdeckt." },
    { file: "die-welle.webp", titel: "Die grosse Welle", wer: "Katsushika Hokusai", jahr: "um 1831",
      fakten: ["Es ist ein Holzschnitt: in Holz geschnitzt und dann gedruckt.", "Darum gibt es viele Exemplare davon.", "Ganz klein im Hintergrund: der Berg Fuji."],
      dv: "Diese Welle braucht eindeutig noch mehr Drama." },
    { file: "perle.webp", titel: "Mädchen mit dem Perlenohrring", wer: "Jan Vermeer", jahr: "um 1665",
      fakten: ["Niemand weiss sicher, wer das Mädchen war.", "Das Blau im Turban machte Vermeer aus einem teuren blauen Stein.", "Das Bild hängt in Den Haag."],
      dv: "Sie schaut, als hätte sie mich gerade beim Malen erwischt." },
    { file: "sonnenblumen.webp", titel: "Sonnenblumen", wer: "Vincent van Gogh", jahr: "1888",
      fakten: ["Van Gogh malte die Blumen, um ein Zimmer für seinen Freund Gauguin zu schmücken.", "Er hat mehrere Sonnenblumen-Bilder gemalt."],
      dv: "Gelb auf Gelb auf Gelb. Mutig. Gefällt mir." },
    { file: "gothic.webp", titel: "American Gothic", wer: "Grant Wood", jahr: "1930",
      fakten: ["Modell standen seine Schwester und sein Zahnarzt.", "Das spitze Fenster am Haus gab dem Bild seinen Namen.", "Es hängt in Chicago."],
      dv: "Die zwei brauchen dringend ein Lächeln. Und Farbe." },
    { file: "zimmer.webp", titel: "Das Schlafzimmer", wer: "Vincent van Gogh", jahr: "1888",
      fakten: ["Das ist sein eigenes Zimmer in Arles.", "Wände und Möbel sehen absichtlich ein bisschen schief aus.", "Er hat drei Fassungen gemalt."],
      dv: "Ein aufgeräumtes Zimmer. Bei mir sieht's anders aus." },
    { file: "adam.webp", titel: "Die Erschaffung Adams", wer: "Michelangelo", jahr: "um 1508–1512",
      fakten: ["Das Bild ist an die Decke der Sixtinischen Kapelle in Rom gemalt.", "Michelangelo malte stehend auf einem Gerüst, nicht liegend, wie viele denken."],
      dv: "Vier Jahre an einer Decke? Ich hätte einen Farbroller genommen." },
    { file: "kuss.webp", titel: "Der Kuss", wer: "Gustav Klimt", jahr: "1908",
      fakten: ["Klimt hat echtes Blattgold ins Bild gemalt.", "Das Bild hängt in Wien."],
      dv: "Gold! Warum male ich eigentlich nicht mit Gold?" },
    { file: "jatte.webp", titel: "Ein Sonntagnachmittag auf der Insel La Grande Jatte", wer: "Georges Seurat", jahr: "1884–1886",
      fakten: ["Das ganze Bild besteht aus winzigen Farbpunkten.", "Seurat hat über zwei Jahre daran gearbeitet.", "Es hängt in Chicago."],
      dv: "Lauter Punkte! Das probiere ich im Tupfbild." },
    { file: "babel.webp", titel: "Der Turmbau zu Babel", wer: "Pieter Bruegel der Ältere", jahr: "1563",
      fakten: ["Auf dem Turm arbeiten hunderte winzige Menschen.", "Das Bild hängt in Wien."],
      dv: "So viele kleine Leute. Und keiner malt die Wände an." },
    { file: "nachtwache.webp", titel: "Die Nachtwache", wer: "Rembrandt", jahr: "1642",
      fakten: ["Das Bild ist riesig: über vier Meter breit.", "Eigentlich spielt es am Tag. Der alte Firnis wurde dunkel, daher der Name.", "Es hängt in Amsterdam."],
      dv: "Nachtwache! Wie Choc Noir. Nur mit mehr Hüten." },
    { file: "wanderer.webp", titel: "Der Wanderer über dem Nebelmeer", wer: "Caspar David Friedrich", jahr: "um 1818",
      fakten: ["Den Wanderer sehen wir nur von hinten.", "Das Bild hängt in Hamburg."],
      dv: "Er dreht uns den Rücken zu. Typisch Künstler." },
    { file: "seerosen.webp", titel: "Seerosen", wer: "Claude Monet", jahr: "1897–1926",
      fakten: ["Monet hat seinen eigenen Seerosenteich in Giverny angelegt.", "Er malte ihn rund 250 Mal."],
      dv: "Immer den gleichen Teich? Ich male lieber jedes Mal eine andere Wand." }
  ];
  DV.BUCH = BUCH;

  /* ---------- a generic list/menu scene ---------- */
  function back() { DV.zuAtelier(); }
  function zurueckBtn(list) { list.push({ x: 14, y: 14, w: 130, h: 44, text: "◀ Atelier", size: 17, act: back }); return list; }

  /* ---------- the atelier (hub) ---------- */
  DV.Atelier = function () {
    var self = { name: "atelier", title: "Dough Vincis Atelier", sel: 0, buttons: [] };
    var ITEMS = [
      ["Geschichte", function () { DV.go(DV.Karte()); }, "dv-palette"],
      ["Museumsnacht", function () { DV.go(DV.MuseumMenu()); }, "cn-lampe"],
      ["Farblabor", function () { DV.go(farblabor()); }, "topf-violett"],
      ["Freies Malen", function () { DV.go(DV.Freimalen({})); }, "staffelei"],
      ["Kunstbuch", function () { DV.go(DV.Kunstbuch()); }, "rahmen-zier"],
      ["Künstlerkoffer", function () { DV.go(DV.Koffer()); }, "koffer"],
      ["Aufträge", function () { DV.go(DV.Auftraege()); }, "pinselglas"],
      ["Meisterwerke", function () { DV.go(DV.Meisterwerke()); }, "rahmen-0"],
      ["Galerie", function () { DV.go(DV.Galerie()); }, "leinwand-quer"],
      ["Farbbuch", function () { DV.go(DV.Farbbuch(back)); }, "palette"]
    ];
    self.enter = function () {
      self.buttons = ITEMS.map(function (it, i) {
        return { x: 16 + (i % 2) * 172, y: 108 + Math.floor(i / 2) * 82, w: 164, h: 70, text: it[0], size: 17, icon: DV.img(it[2]), act: it[1] };
      });
      var stars = DV.sterneGesamt();
      DV.say(stars ? "Willkommen zurück im Atelier! Was malen wir heute?" : "Willkommen in Dough Vincis Atelier! Fang mit der Geschichte an. Pfeile wählen, Leertaste startet.");
    };
    self.tasten = { pfeile: "alle", leer: "Wählen" };
    self.key = function (k, down) { DV.menuKeys(self, k, down); };
    self.pointer = function (type, p) { DV.menuPointer(self, type, p); };
    self.draw = function (c, now) {
      DV.room(c, ATELIER);
      // the newest painting on the big easel
      var w = DV.save.werke[DV.save.werke.length - 1];
      if (w) {
        var img = DV.pic(w.bild);
        c.save(); c.translate(694, 186); c.rotate(0.11);
        c.fillStyle = "#FFFDF7"; c.fillRect(-92, -108, 184, 212);
        DV.fit(c, img, -86, -102, 172, 200); c.restore();
      }
      // older paintings as small frames on the left wall
      DV.save.werke.slice(-4, -1).forEach(function (wk, i) {
        var x = 380 + i * 84, y = 120;
        c.fillStyle = "#B88A3A"; c.fillRect(x - 4, y - 4, 74, 62); c.fillStyle = "#FFFDF7"; c.fillRect(x, y, 66, 54);
        DV.fit(c, DV.pic(wk.bild), x, y, 66, 54);
      });
      // Dough Vinci on the rug
      var bob = Math.sin(now / 500) * 2;
      DV.figure(c, DV.img("dv-palette"), 520, 520 + bob, 230, -1);
      c.fillStyle = "rgba(20,8,10,0.55)"; DV.rr(c, 6, 8, 356, 520, 22); c.fill();
      DV.outline(c, "The Art of Chaos", 180, 42, 30, "#FFE14A");
      DV.text(c, "★ " + DV.sterneGesamt() + " · Farben " + DV.entdeckt().length + " · Werkzeuge " + DV.save.tools.length + "/12", 180, 80, 14, "#FFF6E1");
      DV.drawButtons(c, self.buttons, self.sel, now);
      // the idea of the day on a note
      c.save(); c.translate(530, 52); c.rotate(-0.04);
      c.fillStyle = "#FFF3A8"; c.fillRect(-130, -36, 260, 72); c.fillStyle = "rgba(0,0,0,0.12)"; c.fillRect(-130, 30, 260, 6);
      DV.text(c, "Tagesidee", 0, -22, 13, "#8A6A55", true); DV.wrap(c, DV.tagesIdee(), 0, -10, 240, 14, C.choc, "center", 17);
      c.restore();
    };
    self.auto = function () { };
    return self;
  };
  DV.zuAtelier = function () { DV.zeigeKlassik(false); DV.go(DV.Atelier()); };

  function farblabor() { var s = DV.Farblabor({}); s.buttons = []; var k = s.key; s.key = function (key, down, rep) { k(key, down, rep); }; s.pointer = (function (old) { return function (type, p) { if (type === "down" && p.x < 150 && p.y < 60) { back(); return; } old(type, p); }; })(s.pointer); s.draw = (function (old) { return function (c, now) { old(c, now); drawBack(c); }; })(s.draw); return s; }
  function drawBack(c) { c.fillStyle = C.choc; DV.rr(c, 14, 14, 130, 44, 14); c.fill(); c.fillStyle = "#FFF6E1"; DV.rr(c, 17, 17, 124, 38, 12); c.fill(); DV.text(c, "◀ Atelier", 79, 36, 16, C.choc, true); }
  DV.drawBack = drawBack;

  /* ---------- the story: chapters ---------- */
  DV.Karte = function () {
    var self = { name: "karte", title: "Die Geschichte", sel: 0, buttons: [] };
    self.enter = function () {
      self.buttons = DV.KAPITEL.map(function (k, i) {
        var offen = DV.kapitelOffen(k.nr);
        return { x: 30 + (i % 4) * 188, y: 84 + Math.floor(i / 4) * 222, w: 176, h: 206, k: k, off: !offen, text: "", act: function () { if (offen) DV.go(DV.Kapitel(k)); else DV.say("Noch zu! Schaffe zuerst 7 Aufgaben im Kapitel davor."); } };
      });
      zurueckBtn(self.buttons);
      var first = 0; DV.KAPITEL.forEach(function (k, i) { if (DV.kapitelOffen(k.nr)) first = i; }); self.sel = first;
      DV.say("Acht Kapitel. Pfeile wählen, Leertaste öffnet.");
    };
    self.tasten = { pfeile: "alle", leer: "Öffnen" };
    self.key = function (k, down) { DV.menuKeys(self, k, down); };
    self.pointer = function (type, p) { DV.menuPointer(self, type, p); };
    self.draw = function (c, now) {
      DV.room(c, "ort-bibliothek"); c.fillStyle = "rgba(20,8,10,0.6)"; c.fillRect(0, 0, 800, 600);
      DV.outline(c, "Die Geschichte", 420, 38, 30, "#FFE14A");
      self.buttons.forEach(function (b, i) {
        if (!b.k) return;
        var on = i === self.sel, k = b.k;
        if (on) { c.strokeStyle = "#FFE14A"; c.lineWidth = 6; DV.rr(c, b.x - 6, b.y - 6, b.w + 12, b.h + 12, 20); c.stroke(); }
        c.fillStyle = C.choc; DV.rr(c, b.x - 3, b.y - 3, b.w + 6, b.h + 6, 18); c.fill();
        c.save(); DV.rr(c, b.x, b.y, b.w, 110, 15); c.clip();
        var img = k.bild.indexOf("/") === -1 ? DV.img(k.bild) : DV.pic(k.bild); DV.fit(c, img, b.x, b.y, b.w, 110, true);
        if (b.off) { c.fillStyle = "rgba(20,8,10,0.7)"; c.fillRect(b.x, b.y, b.w, 110); DV.text(c, "🔒", b.x + b.w / 2, b.y + 55, 34, "#FFF6E1"); }
        c.restore();
        c.fillStyle = on ? "#FFF3C4" : "#FFF6E1"; DV.rr(c, b.x, b.y + 106, b.w, 100, 15); c.fill();
        DV.text(c, "Kapitel " + k.nr, b.x + b.w / 2, b.y + 124, 13, "#8A6A55", true);
        DV.wrap(c, k.titel, b.x + b.w / 2, b.y + 136, b.w - 16, 15, C.choc, "center", 17);
        var st = DV.sterneKapitel(k), max = k.liste.length * 3;
        DV.text(c, "★ " + st + " / " + max, b.x + b.w / 2, b.y + 190, 14, st ? "#B8860B" : "#8A6A55", true);
      });
      DV.drawButtons(c, self.buttons.slice(-1), self.sel === self.buttons.length - 1 ? 0 : -1, now);
    };
    return self;
  };

  var TECH = { aktion: ["Museum", "topf-rot"], nacht: ["Schleichen", "cn-lampe"], flucht: ["Flucht", "cn-geht"], farbe: ["Farben mischen", "topf-tuerkis"], punkte: ["Tupfbild", "pinsel-rund"],
    symmetrie: ["Spiegelbild", "schablone-schmetterling"], spray: ["Spraydose", "dose-0"], schablone: ["Schablonen", "schablone-stern"], collage: ["Collage", "schere"],
    mosaik: ["Mosaik", "pastell"], frei: ["Freies Malen", "staffelei-herz"], skulptur: ["Skulptur", "kapitell"], perspektive: ["Perspektive", "staffelei"],
    restaurierung: ["Restaurieren", "auge"], ausstellung: ["Ausstellung", "rahmen-zier"] };
  DV.TECH = TECH;

  DV.Kapitel = function (k) {
    var self = { name: "kapitel", title: "Kapitel " + k.nr + ": " + k.titel, sel: 0, buttons: [] };
    self.enter = function () {
      var n = k.liste.length;
      self.buttons = k.liste.map(function (c, i) {
        return { x: 24 + (i % 5) * 152, y: 150 + Math.floor(i / 5) * 190, w: 140, h: 176, c: c, text: "", act: function () { DV.spiele(c, function () { DV.go(DV.Kapitel(k)); }); } };
      });
      var next = 0; for (var i = 0; i < n; i++) if (!DV.sterneVon(k.liste[i].id)) { next = i; break; }
      self.sel = next;
      self.buttons.push({ x: 14, y: 14, w: 130, h: 44, text: "◀ Kapitel", size: 17, act: function () { DV.go(DV.Karte()); } });
      DV.say(k.text);
    };
    self.tasten = { pfeile: "alle", leer: "Spielen" };
    self.key = function (key, down) { DV.menuKeys(self, key, down); var b = self.buttons[self.sel]; if (down && b && b.c && key !== "s") DV.say(b.c.nr + ". " + b.c.titel + " · " + TECH[b.c.t][0]); };
    self.pointer = function (type, p) { DV.menuPointer(self, type, p); };
    self.draw = function (c, now) {
      var img = k.bild.indexOf("/") === -1 ? k.bild : k.bild;
      DV.room(c, img, k.licht); c.fillStyle = "rgba(20,8,10,0.55)"; c.fillRect(0, 0, 800, 600);
      DV.outline(c, "Kapitel " + k.nr + ": " + k.titel, 470, 40, 26, "#FFE14A");
      c.fillStyle = "rgba(255,246,225,0.92)"; DV.rr(c, 160, 72, 620, 62, 14); c.fill(); DV.wrap(c, k.text, 176, 80, 590, 15, C.choc, "left", 19);
      self.buttons.forEach(function (b, i) {
        if (!b.c) return;
        var on = i === self.sel, ch = b.c, st = DV.sterneVon(ch.id), t = TECH[ch.t];
        if (on) { c.strokeStyle = "#FFE14A"; c.lineWidth = 6; DV.rr(c, b.x - 6, b.y - 6, b.w + 12, b.h + 12, 18); c.stroke(); }
        c.fillStyle = C.choc; DV.rr(c, b.x - 3, b.y - 3, b.w + 6, b.h + 6, 16); c.fill();
        c.fillStyle = st ? "#FFF3C4" : "#FFF6E1"; DV.rr(c, b.x, b.y, b.w, b.h, 14); c.fill();
        DV.text(c, String(ch.nr), b.x + 20, b.y + 20, 18, "#E85D9A", true);
        if (ch.auftrag) { var pic = DV.WHO[ch.auftrag].pic(); DV.fit(c, pic, b.x + b.w - 44, b.y + 4, 40, 40); }
        DV.fit(c, DV.img(t[1]), b.x + 30, b.y + 26, b.w - 60, 62);
        DV.wrap(c, ch.titel, b.x + b.w / 2, b.y + 94, b.w - 12, 13.5, C.choc, "center", 16);
        DV.text(c, t[0], b.x + b.w / 2, b.y + 140, 11.5, "#8A6A55");
        for (var s = 0; s < 3; s++) { c.save(); c.translate(b.x + 42 + s * 28, b.y + 160); c.scale(0.4, 0.4); DV.star(c, 0, 0, 26, s < st); c.restore(); }
      });
      DV.drawButtons(c, self.buttons.slice(-1), self.sel === self.buttons.length - 1 ? 0 : -1, now);
    };
    /* test runs: play every challenge of this chapter one after the other */
    self.auto = function () {
      if (!DV.AUTO) return;
      var todo = k.liste.filter(function (c) { return !DV.sterneVon(c.id) && !(DV.autoSkip || {})[c.id]; })[0];
      if (todo) { (DV.autoSkip = DV.autoSkip || {})[todo.id] = 1; DV.autoLog = (DV.autoLog || []).concat([todo.id]); DV.spiele(todo, function () { DV.go(DV.Kapitel(k)); }); }
      else if (k.nr < 8 && !DV.autoNur) DV.go(DV.Kapitel(DV.KAPITEL[k.nr]));
      else DV.autoFertig = true;
    };
    return self;
  };

  /* ---------- the night in the museum (free play) ---------- */
  DV.MuseumMenu = function () {
    var self = { name: "museummenu", title: "Museumsnacht", sel: 0, buttons: [] };
    self.enter = function () {
      self.buttons = [
        { x: 230, y: 170, w: 340, h: 80, text: "Saal für Saal", sub: "Das klassische Spiel: immer schwieriger", act: function () { DV.zeigeKlassik(true); window.DVKlassik.endlos({ onEnde: function () { DV.zuAtelier(); } }); } },
        { x: 230, y: 280, w: 340, h: 80, text: "Schleichen", sub: "Choc Noir macht seine Runde", act: function () {
          var n = 2 + Math.floor(Math.random() * 2), list = []; while (list.length < n) { var b = Math.floor(Math.random() * 15); if (list.indexOf(b) === -1) list.push(b); }
          DV.go(DV.Nacht({ bilder: list, saal: 2, tempo: 1.05, laut: true, inspektion: Math.random() < 0.5 }, function (s) { DV.save.nacht = Math.max(DV.save.nacht || 0, s); DV.store(); DV.result({ stars: s, title: s ? "Entwischt!" : "Erwischt!", text: s ? "Eine perfekte Nacht im Museum." : "Morgen Nacht klappt's!" }, function () { DV.go(DV.MuseumMenu()); }); }));
        } },
        { x: 230, y: 390, w: 340, h: 80, text: "Verfolgung", sub: "Renn Choc Noir davon", act: function () { DV.go(DV.Flucht({ laenge: 3200, tempo: 1.1 }, function (s) { DV.result({ stars: s, text: s ? "Weg war er!" : "Fast!" }, function () { DV.go(DV.MuseumMenu()); }); })); } }
      ];
      zurueckBtn(self.buttons);
      DV.say("Nachts im Museum. Kreatives Chaos: Triffst du fünfmal hintereinander, werden die Kleckse 10 Sekunden lang riesig!");
    };
    self.tasten = { pfeile: "alle", leer: "Los" };
    self.key = function (k, down) { DV.menuKeys(self, k, down); };
    self.pointer = function (type, p) { DV.menuPointer(self, type, p); };
    self.draw = function (c, now) {
      DV.room(c, "ort-klassik", "nacht");
      DV.outline(c, "Museumsnacht", 400, 100, 40, "#FFE14A");
      DV.figure(c, DV.img("cn-lampe"), 690, 560, 220, -1); DV.figure(c, DV.img("dv-schleicht"), 110, 560, 200, 1);
      DV.drawButtons(c, self.buttons, self.sel, now);
    };
    return self;
  };

  /* ---------- the art case ---------- */
  DV.Koffer = function () {
    var self = { name: "koffer", title: "Dough Vincis Künstlerkoffer", sel: 0, buttons: [] };
    self.enter = function () {
      self.buttons = DV.WERKZEUGE.map(function (w, i) { return { x: 40 + (i % 4) * 184, y: 90 + Math.floor(i / 4) * 150, w: 170, h: 136, w2: w, text: "", act: function () { DV.say(DV.hat(w.id) ? w.name + ": " + w.text : "Noch gesperrt. Du findest es in der Geschichte."); } }; });
      zurueckBtn(self.buttons);
      DV.say(DV.save.tools.length + " von 12 Werkzeugen entdeckt. Wähl eines aus, um zu lesen, was es kann.");
    };
    self.tasten = { pfeile: "alle", leer: "Lesen" };
    self.key = function (k, down) { DV.menuKeys(self, k, down); var b = self.buttons[self.sel]; if (down && k !== "s" && b && b.act) b.act(); };
    self.pointer = function (type, p) { DV.menuPointer(self, type, p); };
    self.draw = function (c, now) {
      DV.room(c, ATELIER); c.fillStyle = "rgba(20,8,10,0.62)"; c.fillRect(0, 0, 800, 600);
      DV.outline(c, "Künstlerkoffer · " + DV.save.tools.length + " / 12", 440, 40, 28, "#FFE14A");
      self.buttons.forEach(function (b, i) {
        if (!b.w2) return;
        var on = i === self.sel, have = DV.hat(b.w2.id);
        if (on) { c.strokeStyle = "#FFE14A"; c.lineWidth = 6; DV.rr(c, b.x - 5, b.y - 5, b.w + 10, b.h + 10, 18); c.stroke(); }
        c.fillStyle = have ? "#FFF6E1" : "rgba(255,246,225,0.25)"; DV.rr(c, b.x, b.y, b.w, b.h, 14); c.fill();
        c.globalAlpha = have ? 1 : 0.3; DV.fit(c, DV.img(b.w2.bild), b.x + 40, b.y + 8, b.w - 80, 82); c.globalAlpha = 1;
        if (!have) DV.text(c, "🔒", b.x + b.w / 2, b.y + 50, 30, "#FFF6E1");
        DV.text(c, b.w2.name, b.x + b.w / 2, b.y + 104, 16, have ? C.choc : "#FFF6E1", true);
        DV.text(c, have ? "Entdeckt" : "Gesperrt", b.x + b.w / 2, b.y + 124, 12, have ? "#3FA64B" : "#CDBFAE");
      });
      DV.drawButtons(c, self.buttons.slice(-1), self.sel === self.buttons.length - 1 ? 0 : -1, now);
    };
    return self;
  };

  /* ---------- the art book ---------- */
  DV.Kunstbuch = function () {
    var self = { name: "kunstbuch", title: "Dough Vincis Kunstbuch", sel: 0, buttons: [] };
    function show() { var e = BUCH[self.sel]; DV.say(e.titel + " · " + e.wer + " · " + e.jahr); }
    self.enter = function () { show(); };
    self.tasten = { pfeile: "lr", leer: "Zurück" };
    self.key = function (k, down) {
      if (!down) return;
      if (k === "l" || k === "u") self.sel = (self.sel + BUCH.length - 1) % BUCH.length;
      if (k === "r" || k === "d") self.sel = (self.sel + 1) % BUCH.length;
      if (k === "s") { back(); return; }
      DV.sfx("klick"); show();
    };
    self.pointer = function (type, p) {
      if (type !== "down") return;
      if (p.x < 150 && p.y < 60) { back(); return; }
      if (p.x < 400) self.key("l", true); else self.key("r", true);
    };
    self.draw = function (c, now) {
      DV.room(c, "ort-bibliothek"); c.fillStyle = "rgba(20,8,10,0.35)"; c.fillRect(0, 0, 800, 600);
      var e = BUCH[self.sel], mine = DV.save.buch[e.file];
      // the open book
      c.fillStyle = "#6B3A1E"; DV.rr(c, 30, 70, 740, 470, 20); c.fill();
      c.fillStyle = "#FBF4E2"; DV.rr(c, 44, 82, 352, 446, 12); c.fill(); DV.rr(c, 404, 82, 352, 446, 12); c.fill();
      c.fillStyle = "rgba(0,0,0,0.12)"; c.fillRect(396, 82, 8, 446);
      DV.text(c, (self.sel + 1) + " / " + BUCH.length, 400, 54, 15, "#FFF6E1", true);
      // left page: the original and the child's own version
      c.fillStyle = "#C9A23A"; c.fillRect(66, 100, 308, 206); DV.fit(c, DV.bild(e.file), 72, 106, 296, 194);
      DV.text(c, "Das Original", 220, 318, 13, "#8A6A55");
      if (mine) { c.fillStyle = "#E85D9A"; c.fillRect(124, 340, 192, 132); DV.fit(c, DV.pic(mine), 128, 344, 184, 124); DV.text(c, "Deine Version", 220, 488, 13, "#E85D9A", true); }
      else { c.strokeStyle = "#CDBFAE"; c.setLineDash([8, 6]); c.lineWidth = 3; c.strokeRect(124, 340, 192, 132); c.setLineDash([]); DV.wrap(c, "Mal dieses Bild im Museum an, dann klebt deine Version hier.", 136, 380, 168, 13, "#8A6A55", "center", 16); }
      // right page: facts
      var y = 100;
      y += DV.wrap(c, e.titel, 424, y, 312, 22, C.choc, "left", 26) + 4;
      DV.text(c, e.wer + " · " + e.jahr, 424, y + 8, 14, "#8A6A55", false, "left"); y += 32;
      e.fakten.forEach(function (f) { DV.text(c, "•", 428, y + 9, 16, "#E85D9A", true, "left"); y += DV.wrap(c, f, 446, y, 290, 15, C.choc, "left", 19) + 8; });
      y += 6; c.fillStyle = "#FFE8F2"; var h = 30 + Math.ceil(e.dv.length / 34) * 19; DV.rr(c, 420, y, 320, h, 12); c.fill();
      DV.wrap(c, "Dough Vinci: «" + e.dv + "»", 432, y + 10, 296, 14.5, "#9B2D5E", "left", 19);
      DV.figure(c, DV.img("dv-idee"), 736, 600, 110, -1);
      drawBack(c);
      DV.text(c, "◀  ▶", 400, 560, 20, "#FFF6E1", true);
    };
    self.auto = function () { back(); };
    return self;
  };

  /* ---------- the commissions board ----------
     The five commissions, plus the «Fest-Auftrag» of «Das grosse Fest» and
     a hidden treasure (both from js/fest-dough-vinci.js). */
  DV.Auftraege = function () {
    var LIST = DV.CHALLENGES.filter(function (c) { return c.auftrag; }).concat(DV.FEST ? [DV.FEST] : []);
    var self = { name: "auftraege", title: "Aufträge", sel: 0, buttons: [] };
    self.enter = function () {
      self.buttons = LIST.map(function (c, i) {
        var offen = !!c.fest || DV.kapitelOffen(c.kap);
        return { x: 40 + (i % 3) * 248, y: 96 + Math.floor(i / 3) * 214, w: 228, h: 198, c: c, off: !offen, text: "", act: function () { if (c.fest) c.los(); else if (offen) DV.spiele(c, function () { DV.go(DV.Auftraege()); }); else DV.say("Diesen Auftrag gibt es ab Kapitel " + c.kap + "."); } };
      });
      var schatz = DV.schatzKnopf ? DV.schatzKnopf() : null;
      if (schatz) self.buttons.push(schatz);
      zurueckBtn(self.buttons);
      DV.say("Die anderen DARLINGS wünschen sich ein Bild von Dough Vinci. Natürlich malt er es auf seine Art.");
    };
    self.tasten = { pfeile: "alle", leer: "Annehmen" };
    self.key = function (k, down) { DV.menuKeys(self, k, down); };
    self.pointer = function (type, p) { DV.menuPointer(self, type, p); };
    self.draw = function (c, now) {
      DV.room(c, ATELIER); c.fillStyle = "rgba(20,8,10,0.55)"; c.fillRect(0, 0, 800, 600);
      // a cork board
      c.fillStyle = "#B98A55"; DV.rr(c, 24, 72, 752, 456, 16); c.fill(); c.strokeStyle = "#6B4426"; c.lineWidth = 8; c.stroke();
      DV.outline(c, "Aufträge", 440, 40, 30, "#FFE14A");
      self.buttons.forEach(function (b, i) {
        if (!b.c) return;
        var on = i === self.sel, done = DV.sterneVon(b.c.id);
        c.save(); c.translate(b.x + b.w / 2, b.y + b.h / 2); c.rotate((i % 2 ? 1 : -1) * 0.025);
        c.fillStyle = done ? "#E4F6D6" : b.off ? "#E2D8C8" : "#FFFDF4"; c.fillRect(-b.w / 2, -b.h / 2, b.w, b.h);
        if (on) { c.strokeStyle = "#FFE14A"; c.lineWidth = 6; c.strokeRect(-b.w / 2 - 4, -b.h / 2 - 4, b.w + 8, b.h + 8); }
        c.fillStyle = "#E5262B"; c.beginPath(); c.arc(0, -b.h / 2 + 8, 7, 0, Math.PI * 2); c.fill();
        var wer = DV.WHO[b.c.auftrag || b.c.von];
        if (b.c.fest) { c.fillStyle = "#FFE14A"; DV.rr(c, -b.w / 2 + 6, b.h / 2 - 62, b.w - 12, 24, 8); c.fill(); DV.text(c, "Das grosse Fest", 0, b.h / 2 - 50, 13, C.choc, true); }
        DV.fit(c, wer.pic(), -b.w / 2 + 8, -b.h / 2 + 18, 80, 110);
        DV.text(c, wer.name, 40, -b.h / 2 + 34, 14, "#8A6A55", true);
        DV.wrap(c, b.c.titel.replace("Fest-Auftrag: ", "").replace("Auftrag: ", ""), 40, -b.h / 2 + 52, 130, 15, C.choc, "center", 18);
        DV.text(c, b.off ? "ab Kapitel " + b.c.kap : done ? "✓ erledigt" : "offen", 0, b.h / 2 - 22, 14, done ? "#3FA64B" : "#8A6A55", true);
        c.restore();
      });
      self.buttons.forEach(function (b, i) { if (b.zeichne) b.zeichne(c, i === self.sel, now); });
      DV.drawButtons(c, self.buttons.slice(-1), self.sel === self.buttons.length - 1 ? 0 : -1, now);
    };
    return self;
  };

  /* ---------- the secret masterpieces ---------- */
  var muralCache = null;
  function mural() {
    if (muralCache) return muralCache;
    var bg = DV.img("ort-festmauer"); if (!DV.ready(bg)) return null;
    // everyone who painted the festival wall, each with a brush
    var who = ["gs-pinsel", "bb-pinsel", "cn-pinsel", "dv-jubelt", "cc-pinsel", "sh-pinsel"].map(function (n) { return DV.img(n); });
    if (who.some(function (i) { return !DV.ready(i); })) return null;
    var c = document.createElement("canvas"); c.width = 640; c.height = 640; var x = c.getContext("2d");
    var k = Math.max(640 / bg.naturalWidth, 640 / bg.naturalHeight); x.drawImage(bg, (640 - bg.naturalWidth * k) / 2, 0, bg.naturalWidth * k, bg.naturalHeight * k);
    x.fillStyle = "rgba(255,240,220,0.35)"; x.fillRect(0, 0, 640, 640);
    var cols = ["#EE5C8F", "#F7C52B", "#45D6DC", "#8A4BC9", "#3FA64B", "#F28A1E"];
    for (var i = 0; i < 26; i++) DV.splat(x, DV.rnd(i * 3.1) * 640, DV.rnd(i * 7.7) * 640, 18 + DV.rnd(i) * 30, cols[i % 6], i * 5);
    who.forEach(function (img, i) { var h = 230, w = h * img.naturalWidth / img.naturalHeight, px = 60 + (i % 3) * 200, py = i < 3 ? 70 : 330; x.drawImage(img, px - w / 2 + 50, py, w, h); });
    x.font = "400 64px 'Bagel Fat One', sans-serif"; x.textAlign = "center"; x.lineJoin = "round"; x.strokeStyle = "#3A1D12"; x.lineWidth = 14; x.strokeText("DARLINGS", 320, 600); x.fillStyle = "#FFE14A"; x.fillText("DARLINGS", 320, 600);
    muralCache = c; return c;
  }
  DV.Meisterwerke = function () {
    var self = { name: "meisterwerke", title: "Geheime Meisterwerke", sel: 0 };
    function info() { var m = DV.MEISTERWERKE[self.sel], o = DV.kachelnOffen(m), all = m.n * m.n; DV.say(m.titel + ": " + o + " von " + all + " Teilen entdeckt." + (o >= all ? " Es ist: " + m.name + "!" : " Jeder Stern in Kapitel " + m.kap.join(" und ") + " deckt ein Teil auf.")); }
    self.enter = info;
    self.tasten = { pfeile: "lr", leer: "Zurück" };
    self.key = function (k, down) { if (!down) return; if (k === "s") { back(); return; } if (k === "l") self.sel = (self.sel + 3) % 4; if (k === "r") self.sel = (self.sel + 1) % 4; info(); };
    self.pointer = function (type, p) { if (type !== "down") return; if (p.x < 150 && p.y < 60) { back(); return; } self.key(p.x < 400 ? "l" : "r", true); };
    self.draw = function (c, now) {
      DV.room(c, "ort-sonder"); c.fillStyle = "rgba(20,8,10,0.6)"; c.fillRect(0, 0, 800, 600);
      var m = DV.MEISTERWERKE[self.sel], o = DV.kachelnOffen(m), order = DV.kachelReihe(m), S = 440, x0 = 180, y0 = 70, t = S / m.n;
      DV.outline(c, m.titel, 400, 40, 26, "#FFE14A");
      c.fillStyle = "#C9A23A"; DV.rr(c, x0 - 14, y0 - 14, S + 28, S + 28, 10); c.fill();
      var img = m.file ? DV.bild(m.file) : mural();
      var open = {}; order.slice(0, o).forEach(function (q) { open[q] = 1; });
      for (var i = 0; i < m.n * m.n; i++) {
        var cx = i % m.n, cy = Math.floor(i / m.n), x = x0 + cx * t, y = y0 + cy * t;
        if (open[i] && img && (img.naturalWidth || img.width)) {
          var iw = img.naturalWidth || img.width, ih = img.naturalHeight || img.height, sq = Math.min(iw, ih), sx = (iw - sq) / 2, sy = (ih - sq) / 2;
          c.drawImage(img, sx + cx * sq / m.n, sy + cy * sq / m.n, sq / m.n, sq / m.n, x, y, t, t);
        } else { c.fillStyle = "#DCCBB0"; c.fillRect(x, y, t, t); DV.text(c, "?", x + t / 2, y + t / 2, t * 0.5, "#B09772", true); }
        c.strokeStyle = "rgba(90,60,30,0.6)"; c.lineWidth = 1.5; c.strokeRect(x, y, t, t);
      }
      c.fillStyle = "rgba(20,8,10,0.7)"; DV.rr(c, 180, 530, 440, 22, 11); c.fill();
      c.fillStyle = "#7BD66B"; DV.rr(c, 183, 533, 434 * o / (m.n * m.n), 16, 8); c.fill();
      DV.text(c, "◀", 90, 300, 40, "#FFF6E1", true); DV.text(c, "▶", 710, 300, 40, "#FFF6E1", true);
      drawBack(c);
    };
    self.auto = function () { back(); };
    return self;
  };

  /* ---------- the gallery of your own paintings ---------- */
  DV.Galerie = function () {
    var self = { name: "galerie", title: "Meine Galerie", sel: 0, buttons: [] };
    function liste() { return DV.save.werke; }
    self.enter = function () { DV.say(liste().length ? "Deine Bilder. ← → blättern. Leertaste: Bild herunterladen oder löschen." : "Noch keine eigenen Bilder. Mal eins im freien Malen!"); };
    self.tasten = { pfeile: "lr", leer: "Wählen" };
    self.key = function (k, down) {
      if (!down) return;
      var n = liste().length;
      if (!n) { if (k === "s") back(); return; }
      if (k === "l") self.sel = (self.sel + n - 1) % n; if (k === "r") self.sel = (self.sel + 1) % n;
      if (k === "s") aktion();
    };
    function aktion() {
      var w = liste()[self.sel];
      DV.choose("«" + (w.titel || "Bild") + "» vom " + w.datum, ["Herunterladen", "Löschen", "Zurück ins Atelier", "Weiter anschauen"], function (i) {
        if (i === 0) { try { var a = document.createElement("a"); a.href = w.bild; a.download = "dough-vinci-" + w.id + ".png"; document.body.appendChild(a); a.click(); a.remove(); } catch (err) {} }
        if (i === 1) DV.choose("Wirklich löschen?", ["Nein", "Ja, löschen"], function (j) { if (j === 1) { liste().splice(self.sel, 1); self.sel = 0; DV.store(); DV.say("Gelöscht."); } });
        if (i === 2) back();
      });
    }
    self.pointer = function (type, p) { if (type !== "down") return; if (p.x < 150 && p.y < 60) { back(); return; } if (!liste().length) return; if (p.x < 160) self.key("l", true); else if (p.x > 640) self.key("r", true); else aktion(); };
    self.draw = function (c, now) {
      DV.room(c, "ort-modern"); c.fillStyle = "rgba(20,8,10,0.45)"; c.fillRect(0, 0, 800, 600);
      var list = liste();
      DV.outline(c, "Meine Galerie · " + list.length, 400, 40, 28, "#FFE14A");
      if (!list.length) { DV.figure(c, DV.img("dv-idee"), 400, 520, 280, 1); drawBack(c); return; }
      var w = list[self.sel];
      c.fillStyle = "#C9A23A"; DV.rr(c, 180, 80, 440, 340, 8); c.fill(); c.fillStyle = "#FFFDF7"; c.fillRect(196, 96, 408, 308);
      DV.fit(c, DV.pic(w.bild), 196, 96, 408, 308);
      c.fillStyle = "#FFF6E1"; DV.rr(c, 230, 434, 340, 56, 10); c.fill();
      DV.text(c, w.titel || "Freies Bild", 400, 452, 16, C.choc, true); DV.text(c, w.datum + (w.thema ? " · " + w.thema.slice(0, 40) : ""), 400, 474, 12, "#8A6A55");
      DV.text(c, "◀", 90, 260, 40, "#FFF6E1", true); DV.text(c, "▶", 710, 260, 40, "#FFF6E1", true);
      DV.text(c, (self.sel + 1) + " / " + list.length, 400, 510, 15, "#FFF6E1", true);
      drawBack(c);
    };
    self.auto = function () { back(); };
    return self;
  };

  /* ---------- start ---------- */
  /* dough-vinci.html?mini=1 (the cookie card): only the classic night in the museum.
     The title screen is the #start panel; the atelier, story and Fest stay closed. */
  function startMini() {
    var titel = "Nacht im Museum";
    document.title = "Dough Vinci – " + titel + " – DARLINGS Cookies";
    var h1 = document.querySelector(".spiel__title"); if (h1) h1.textContent = "Dough Vinci – " + titel;
    var back = document.querySelector(".spiel__back");
    if (back) { back.href = "../index.html#cookies"; back.textContent = "Zurück zu den Cookies"; }
    var welt = document.getElementById("mini-welt"); if (welt) welt.hidden = false;
    var rekord = document.getElementById("mini-rekord"), best = 0;
    try { best = Number(window.localStorage.getItem("darlings-mini-dough-vinci-v1")) || 0; } catch (err) { /* private window */ }
    if (rekord && best) { rekord.textContent = "Dein Rekord: " + (best === 1 ? "1 Meisterwerk" : best + " Meisterwerke") + " in einer Nacht."; rekord.hidden = false; }
    DV.zeigeKlassik(true);
    document.getElementById("meldung").textContent = "Nachts im Museum. Drück die Leertaste oder «Spielen».";
    document.getElementById("start").hidden = false;
    var los = document.getElementById("los"); if (los) los.focus({ preventScroll: true });
  }

  function start() {
    var q = window.location.search, m;
    if (window.DV_MINI) { startMini(); return; }
    if ((m = /[?&]kapitel=(\d)/.exec(q))) { var k = DV.KAPITEL[Number(m[1]) - 1]; if (k) { if (/[?&]nur=1/.test(q)) DV.autoNur = true; DV.go(DV.Kapitel(k)); return; } }
    if ((m = /[?&]aufgabe=([0-9]-[0-9]+)/.exec(q))) { var ch = DV.challenge(m[1]); if (ch) { DV.go(DV.Atelier()); DV.spiele(ch, function () { DV.go(DV.Kapitel(DV.KAPITEL[ch.kap - 1])); }); return; } }
    if ((m = /[?&]szene=(\w+)/.exec(q))) {
      var map = { farblabor: farblabor, freimalen: function () { return DV.Freimalen({}); }, kunstbuch: DV.Kunstbuch, koffer: DV.Koffer, auftraege: DV.Auftraege, meisterwerke: DV.Meisterwerke, galerie: DV.Galerie, farbbuch: function () { return DV.Farbbuch(back); }, karte: DV.Karte, museum: DV.MuseumMenu,
        nacht: function () { return DV.Nacht({ bilder: [0, 5], saal: 1, laut: true }, function () { back(); }); }, flucht: function () { return DV.Flucht({}, function () { back(); }); } };
      if (map[m[1]]) { DV.go(map[m[1]]()); return; }
    }
    DV.go(DV.Atelier());
  }
  /* The «Ins Atelier» button beside the picture (for mouse and keyboard players). */
  document.addEventListener("click", function (e) { if (e.target.closest && e.target.closest("#ins-atelier")) { if (document.body.classList.contains("dv-klassik")) return; DV.zuAtelier(); } });
  if (DV.ALLE && DV.PROBE) DV.WERKZEUGE.forEach(function (w) { if (/[?&]werkzeuge=1/.test(window.location.search)) DV.gibWerkzeug(w.id); });
  start();
})();
