/* =====================================================================
   DARLINGS – «Dough Vinci – The Art of Chaos»: the museum at night

   DV.Nacht(p, done): sneak through the museum, room by room. Choc Noir
   makes his rounds with a torch. Hide (↓) behind a statue, a bench or a
   curtain when he comes. Paint the marked pictures (space bar: the
   classic museum game starts on that painting), then leave through the
   exit on the far left. If he catches you, talk your way out once, or
   clean up.

   DV.Flucht(p, done): the chase. Dough Vinci runs, Choc Noir behind him.
   ↑ or space jumps over benches and buckets, ↓ ducks under ropes.
   ===================================================================== */
(function () {
  "use strict";
  var DV = window.DV, C = DV.C;

  /* The rooms, one screen each, from the entrance (left) onwards.
     verstecke: hiding places (x, width, what), bild: where a painting hangs (x).
     deko: things standing on the floor that are drawn in front (picture, x, height);
     a hiding place there is behind them. */
  var RAEUME = [
    { name: "Eingangshalle", bg: "ort-gang", verstecke: [{ x: 150, w: 110, was: "Bank" }, { x: 640, w: 120, was: "Pflanze" }], bild: 400, ausgang: true },
    { name: "Klassische Kunst", bg: "ort-klassik", verstecke: [{ x: 120, w: 120, was: "Bank" }, { x: 690, w: 100, was: "Pflanze" }], bild: 470 },
    { name: "Skulpturensaal", bg: "ort-skulptur", verstecke: [{ x: 110, w: 130, was: "Statue" }, { x: 560, w: 140, was: "Bank" }], bild: 340 },
    { name: "Langer Gang", bg: "ort-gang2", verstecke: [{ x: 230, w: 110, was: "Büste" }, { x: 690, w: 110, was: "Pflanze" }], bild: 480 },
    { name: "Moderne Kunst", bg: "ort-modern", verstecke: [{ x: 120, w: 140, was: "Skulptur" }, { x: 640, w: 150, was: "Polsterbank" }], bild: 420 },
    { name: "Sonderausstellung", bg: "ort-sonder", verstecke: [{ x: 110, w: 120, was: "Vitrine" }, { x: 680, w: 120, was: "Vitrine" }], bild: 400 },
    // the great gallery: red walls, a chandelier, nothing to hide behind but what the museum left standing there
    { name: "Grosse Galerie", bg: "ort-galerie", verstecke: [{ x: 160, w: 130, was: "Skulptur" }, { x: 650, w: 130, was: "Staffelei" }], bild: 400,
      deko: [{ img: "verhuellt", x: 160, h: 200 }, { img: "staffelei", x: 650, h: 240 }] }
  ];
  DV.RAEUME = RAEUME;
  var BODEN = 560;

  /* A floor thing in the same night light as the painted room (a darker copy, made once). */
  var nachtCache = {};
  function nachtBild(name) {
    if (nachtCache[name]) return nachtCache[name];
    var img = DV.img(name); if (!DV.ready(img)) return img;
    var k = document.createElement("canvas"); k.width = img.naturalWidth; k.height = img.naturalHeight;
    var x = k.getContext("2d"); x.drawImage(img, 0, 0);
    x.globalCompositeOperation = "source-atop"; x.fillStyle = "rgba(14,16,48,0.55)"; x.fillRect(0, 0, k.width, k.height);
    k.naturalWidth = k.width; k.naturalHeight = k.height; k.complete = true;
    nachtCache[name] = k; return k;
  }

  /* The funny ways to talk your way out. richtig = the answer that works. */
  var BEGEGNUNGEN = [
    { q: "«Dough Vinci! Du hast der Mona Lisa einen Schnurrbart gemalt.»", a: ["«Ich habe ihr Charakter verliehen.»", "«Das war schon so.»", "«Welcher Schnurrbart?»"], r: 0,
      gut: [["cn", "arme", "Sie hatte bereits Charakter."], ["dv", "palette", "Jetzt hat sie mehr."], ["cn", "stirn", "… Ich zähle bis zehn. Dann bist du weg."]] },
    { q: "«Was machst du mitten in der Nacht im Museum?»", a: ["«Ich schaue, ob die Bilder gut schlafen.»", "«Dasselbe wie du: Ich passe auf die Kunst auf. Auf meine Art.»", "«Ich suche das WC.»"], r: 1,
      gut: [["cn", "denkt", "Auf deine Art …"], ["cn", "zwinkert", "Na gut. Zehn Sekunden Vorsprung. Weil ich heute gute Laune habe."]] },
    { q: "«An deinen Schuhen ist Farbe. Erklär mir das.»", a: ["«Das ist Ketchup.»", "«Welche Schuhe?»", "«Farbe an Schuhen ist kein Beweis, Herr Detektiv.»"], r: 2,
      gut: [["cn", "stirn", "… Da hat er leider recht."], ["cn", "grummel", "Verschwinde, bevor ich einen Beweis finde."]] },
    { q: "«Stehen bleiben! Hände hoch!»", a: ["«Die sind voller Farbe. Willst du das wirklich?»", "«Nur wenn du zuerst!»", "«Ich bin gar nicht hier.»"], r: 0,
      gut: [["cn", "alarm", "Äh. Nein. Lass sie unten."], ["cn", "zeigt", "Und raus hier. Sofort."]] }
  ];

  DV.Nacht = function (p, done) {
    var bilder = p.bilder || [0], tempo = p.tempo || 1;
    // which room shows which painting: spread over the rooms, never the entrance
    var ziele = bilder.map(function (b, i) { return { bild: b, raum: 1 + (i * 2 + (p.start || 0)) % (RAEUME.length - 1), fertig: false }; });
    var raum = 0, dv = { x: 80, dir: 1, versteckt: false, geht: false }, noir, gesprochen = false, vorbei = false, warn = null, alarm = 0, t = 0;
    var schritt = 0, lastStep = 0;
    function neuerNoir() {
      // he starts far away and walks the rooms back and forth
      var r0 = p.begegnung ? 1 : RAEUME.length - 1;
      noir = { raum: r0, x: p.begegnung ? 700 : 400, dir: -1, weg: [], warte: p.begegnung ? 0 : 3, zielRaum: null, inspektion: 0 };
    }
    neuerNoir();
    if (DV.PROBE && /[?&]noirhier=1/.test(window.location.search)) { noir.raum = 0; noir.x = 760; noir.dir = -1; noir.warte = 2.5; }   // test pictures only
    if (DV.PROBE) {                                                    // test pictures only: start in room n, hidden
      var mR = /[?&]raum=(\d)/.exec(window.location.search);
      if (mR && RAEUME[+mR[1]]) { raum = +mR[1]; dv.x = 300; noir.raum = raum; noir.x = 700; noir.warte = 99; }
      if (/[?&]versteckt=1/.test(window.location.search)) { dv.x = RAEUME[raum].verstecke[0].x; dv.versteckt = true; }
    }
    function zielIn(r) { for (var i = 0; i < ziele.length; i++) if (ziele[i].raum === r && !ziele[i].fertig) return ziele[i]; return null; }
    function offen() { return ziele.filter(function (z) { return !z.fertig; }).length; }
    function inSeinemLicht() {
      if (noir.raum !== raum || dv.versteckt || noir.warte > 0.6) return false;
      var dx = dv.x - noir.x;
      return Math.abs(dx) < 300 && dx * noir.dir > -30;
    }
    function versteckHier() {
      var v = RAEUME[raum].verstecke;
      for (var i = 0; i < v.length; i++) if (Math.abs(dv.x - v[i].x) < v[i].w / 2 + 20) return v[i];
      return null;
    }
    /* Choc Noir: walks to the other side of the room, then on to a neighbour room. */
    function noirTick(dt) {
      if (noir.warte > 0) { noir.warte -= dt; return; }
      var speed = 70 * tempo * (noir.inspektion > 0 ? 1.5 : 1);
      noir.x += noir.dir * speed * dt;
      if (noir.x < -40 || noir.x > 840) {
        // into the next room
        var next = noir.raum + (noir.x > 400 ? 1 : -1);
        if (noir.zielRaum !== null && noir.zielRaum !== noir.raum) next = noir.raum + (noir.zielRaum > noir.raum ? 1 : -1);
        if (next < 0 || next >= RAEUME.length) { noir.dir = -noir.dir; noir.x = noir.x < 0 ? -30 : 830; noir.warte = 1.5; return; }
        noir.raum = next;
        noir.x = noir.dir > 0 ? -30 : 830;
        noir.warte = 0.6 + Math.random() * 0.8;
        if (noir.zielRaum === noir.raum) noir.zielRaum = null;
        // sometimes he turns round in a room
        if (Math.random() < 0.25 && !noir.inspektion) noir.dir = -noir.dir, noir.x = noir.dir > 0 ? -30 : 830;
      }
      // in the middle of a room he stops and looks around
      if (Math.abs(noir.x - 400) < speed * dt && Math.random() < 0.4) { noir.warte = 1.2; if (Math.random() < 0.5) noir.dir = -noir.dir; }
      if (noir.inspektion > 0) noir.inspektion -= dt;
    }
    function nachbarWarnung() {
      if (noir.raum === raum) return null;
      if (Math.abs(noir.raum - raum) === 1) {
        var kommt = (noir.raum < raum && noir.dir > 0) || (noir.raum > raum && noir.dir < 0);
        if (kommt) return noir.raum < raum ? "links" : "rechts";
      }
      return null;
    }
    function erwischt() {
      if (vorbei) return;
      if (!gesprochen) {
        gesprochen = true; DV.sfx("alarm");
        var b = BEGEGNUNGEN[Math.floor(Math.random() * BEGEGNUNGEN.length)];
        var opts = b.a.slice(); opts.richtig = b.r;
        DV.choose("Choc Noir: " + b.q + " Was sagst du?", opts, function (i) {
          if (i === b.r) {
            DV.talk(b.gut, function () {
              raum = 0; dv.x = 80; dv.versteckt = false; noir.raum = Math.min(RAEUME.length - 1, 3); noir.x = 400; noir.warte = 4;
              DV.say("Puh! Zurück am Eingang. Choc Noir zählt bis zehn …");
            });
          } else DV.talk([["cn", "grummel", "Netter Versuch."], ["cn", "zeigt", "Und jetzt: putzen."]], putzen);
        }, "dv");
      } else putzen();
    }
    function putzen() {
      vorbei = true;
      DV.zeigeKlassik(true);
      window.DVKlassik.putzen({ zeilen: ["Erwischt im Saal «" + RAEUME[raum].name + "»", (bilder.length - offen()) + " von " + bilder.length + " Bildern geschafft"], onEnde: function () { DV.zeigeKlassik(false); done(0); } });
    }
    function malen(z) {
      DV.zeigeKlassik(true);
      window.DVKlassik.malen({
        bild: z.bild, saal: p.saal || 1, sekunden: Math.round(65 / tempo), noir: false, kanone: DV.hat("farbkanone"),
        laut: p.laut ? function () { return 4; } : null,
        onEnde: function (r) {
          DV.zeigeKlassik(false);
          if (r.gewonnen) {
            z.fertig = true; DV.sfx("pling");
            if (p.laut || p.inspektion) { noir.zielRaum = raum; noir.inspektion = 6; }
            DV.say(offen() ? "Geschafft! Noch " + offen() + (offen() === 1 ? " Bild." : " Bilder.") + (p.inspektion ? " Achtung, Choc Noir hat etwas gehört!" : "") : "Alle Bilder fertig! Jetzt nichts wie raus: zum Ausgang ganz links.");
          } else { vorbei = true; done(0); }
        }
      });
    }
    var self = {
      name: "nacht", title: "Museum bei Nacht",
      tasten: function () { return { pfeile: "alle", leer: zielIn(raum) && Math.abs(dv.x - RAEUME[raum].bild) < 90 ? "Malen" : "Leertaste" }; },
      enter: function () { DV.say("Mal " + (bilder.length === 1 ? "das Bild mit dem Pinsel-Zeichen" : "die " + bilder.length + " Bilder mit dem Pinsel-Zeichen") + " an. ← → gehen, ↓ verstecken, Leertaste malen. Dann zurück zum Ausgang ganz links."); },
      tick: function (dt, now) {
        if (vorbei) return;
        t += dt;
        if (!dv.versteckt) {
          var go = (DV.held.r ? 1 : 0) - (DV.held.l ? 1 : 0);
          dv.geht = go !== 0;
          if (go) {
            dv.dir = go; dv.x += go * 190 * dt;
            if (dv.x > 790) { if (raum < RAEUME.length - 1) { raum++; dv.x = 20; DV.say("Saal: " + RAEUME[raum].name + "."); } else dv.x = 790; }
            if (dv.x < 10) {
              if (raum > 0) { raum--; dv.x = 780; DV.say("Saal: " + RAEUME[raum].name + "."); }
              else if (!offen()) { vorbei = true; DV.sfx("fertig"); var stars = gesprochen ? 2 : 3; DV.say("Entwischt!"); window.setTimeout(function () { done(stars); }, 400); return; }
              else { dv.x = 10; DV.say("Der Ausgang! Aber zuerst noch " + offen() + (offen() === 1 ? " Bild." : " Bilder.")); }
            }
            if (now - lastStep > 380) { lastStep = now; }
          }
        }
        // the inspection: every so often Choc Noir comes straight for you
        if (p.inspektion && !noir.inspektion && t > 20 && Math.random() < dt / 18) {
          noir.zielRaum = raum; noir.inspektion = 9;
          warn = { t: now, text: "!! Choc Noir kommt zur Inspektion !!" }; DV.sfx("alarm");
        }
        noirTick(dt);
        var w = nachbarWarnung();
        if (w && now - schritt > 520) { schritt = now; DV.sfx("schritt"); }
        if (inSeinemLicht()) { alarm += dt; if (alarm > 0.45) { alarm = 0; erwischt(); } } else alarm = Math.max(0, alarm - dt);
      },
      key: function (k, down, rep) {
        if (!down || vorbei) return;
        if (k === "d") {
          var v = versteckHier();
          if (v) { dv.versteckt = true; dv.x = v.x; DV.sfx("klick"); DV.say("Versteckt hinter der " + v.was + ". ↑ oder ← → zum Hervorkommen."); }
          else DV.say("Hier kann man sich nicht verstecken. Such eine Bank, eine Pflanze oder eine Statue.");
        } else if (dv.versteckt && (k === "u" || k === "l" || k === "r")) { dv.versteckt = false; }
        else if (k === "s" && !rep) {
          var z = zielIn(raum);
          if (z && Math.abs(dv.x - RAEUME[raum].bild) < 90) malen(z);
          else if (z) DV.say("Geh näher zum Bild mit dem Pinsel-Zeichen.");
        }
      },
      pointer: function (type, pt) {
        if (vorbei) return;
        if (type === "down") {
          var z = zielIn(raum);
          if (z && Math.abs(pt.x - RAEUME[raum].bild) < 110 && pt.y < 360 && Math.abs(dv.x - RAEUME[raum].bild) < 90) { malen(z); return; }
          var v = RAEUME[raum].verstecke.filter(function (q) { return Math.abs(pt.x - q.x) < q.w / 2 + 10 && pt.y > 380; })[0];
          if (v && Math.abs(dv.x - v.x) < v.w / 2 + 30) { self.key("d", true); return; }
          if (dv.versteckt) { dv.versteckt = false; return; }
          DV.held.l = pt.x < dv.x; DV.held.r = !DV.held.l;
        }
        if (type === "up") { DV.held.l = DV.held.r = false; }
      },
      draw: function (c, now) {
        var R = RAEUME[raum];
        DV.room(c, R.bg, "nacht");
        // lamps in the ceiling glow a little
        DV.glow(c, 200, 40, 120, "rgba(255,214,140,0.18)"); DV.glow(c, 600, 40, 120, "rgba(255,214,140,0.18)");
        // the painting to improve
        var z = zielIn(raum);
        if (z) {
          var img = DV.bild(window.DVKlassik.bilder[z.bild].file);
          c.fillStyle = C.choc; DV.rr(c, R.bild - 86, 150, 172, 124, 6); c.fill(); c.fillStyle = "#C9A23A"; DV.rr(c, R.bild - 80, 156, 160, 112, 4); c.fill();
          DV.fit(c, img, R.bild - 72, 164, 144, 96, true);
          DV.glow(c, R.bild, 210, 140, "rgba(255,240,180,0.25)");
          var bob = Math.sin(now / 250) * 4;
          DV.fit(c, DV.img("pinsel-fein"), R.bild + 70, 116 + bob, 30, 60);
          if (Math.abs(dv.x - R.bild) < 90 && !dv.versteckt) DV.outline(c, DV.touch ? "Bild antippen: malen" : "Leertaste: malen", R.bild, 300, 18, "#FFE14A");
        }
        // things standing on the floor (the gallery): in the same night light as the room;
        // like the painted benches elsewhere, he crouches in their shadow when hiding
        (R.deko || []).forEach(function (d) {
          c.fillStyle = "rgba(0,0,0,0.3)"; c.beginPath(); c.ellipse(d.x, BODEN + 6, d.h * 0.32, 9, 0, 0, Math.PI * 2); c.fill();
          DV.figure(c, nachtBild(d.img), d.x, BODEN + 10, d.h, 1);
        });
        // hiding places
        R.verstecke.forEach(function (v) {
          var near = Math.abs(dv.x - v.x) < v.w / 2 + 20;
          c.fillStyle = near ? "rgba(69,214,220,0.28)" : "rgba(255,255,255,0.08)"; c.beginPath(); c.ellipse(v.x, BODEN + 8, v.w / 2, 12, 0, 0, Math.PI * 2); c.fill();
          if (near && !dv.versteckt) DV.outline(c, "↓ Verstecken", v.x, BODEN - 200, 15, "#9FF3F6");
        });
        if (R.ausgang) { c.fillStyle = "#3FA64B"; DV.rr(c, 8, 330, 70, 34, 10); c.fill(); DV.text(c, "◀ Ausgang", 43, 347, 12, "#FFFFFF", true); }
        // Choc Noir with his torch
        if (noir.raum === raum) {
          var nx = noir.x, lit = noir.warte <= 0.6 || true;
          if (lit) {
            var g = c.createLinearGradient(nx, 0, nx + noir.dir * 320, 0);
            g.addColorStop(0, "rgba(255,240,170,0.55)"); g.addColorStop(1, "rgba(255,240,170,0)");
            c.fillStyle = g; c.beginPath(); c.moveTo(nx + noir.dir * 30, BODEN - 110); c.lineTo(nx + noir.dir * 330, BODEN - 230); c.lineTo(nx + noir.dir * 330, BODEN + 30); c.closePath(); c.fill();
          }
          var pose = alarm > 0.1 ? "cn-alarm" : noir.warte > 0 ? "cn-lampe" : "cn-lampe";
          c.fillStyle = "rgba(0,0,0,0.3)"; c.beginPath(); c.ellipse(nx, BODEN + 4, 44, 9, 0, 0, Math.PI * 2); c.fill();
          var step = noir.warte > 0 ? 0 : Math.abs(Math.sin(now / 260)) * 4;
          DV.figure(c, DV.img(pose), nx, BODEN + 6 - step, 190, noir.dir < 0 ? -1 : 1);
        }
        // footsteps from next door: a shadow at the door
        var w = nachbarWarnung();
        if (w) {
          var sx = w === "links" ? 0 : 800, grad = c.createLinearGradient(sx, 0, w === "links" ? 160 : 640, 0);
          grad.addColorStop(0, "rgba(10,6,20,0.65)"); grad.addColorStop(1, "rgba(10,6,20,0)"); c.fillStyle = grad; c.fillRect(w === "links" ? 0 : 640, 0, 160, 600);
          DV.outline(c, w === "links" ? "◀ Schritte!" : "Schritte! ▶", w === "links" ? 90 : 710, 90 + Math.sin(now / 120) * 3, 20, "#FFB0A0");
        }
        // Dough Vinci
        c.fillStyle = "rgba(0,0,0,0.3)"; c.beginPath(); c.ellipse(dv.x, BODEN + 4, 38, 8, 0, 0, Math.PI * 2); c.fill();
        if (dv.versteckt) {
          // crouching behind his palette, quite see-through: Choc Noir does not notice him
          DV.figure(c, DV.img("dv-versteckt"), dv.x, BODEN + 4, 130, dv.dir, 0.6);
          DV.text(c, "versteckt", dv.x, BODEN - 140, 14, "#9FF3F6", true);
        } else DV.figure(c, DV.img(dv.geht ? (Math.floor(now / 300) % 2 ? "dv-schleicht" : "dv-geht") : "dv-steht"), dv.x, BODEN + 6 - (dv.geht ? Math.abs(Math.sin(now / 160)) * 3 : 0), 170, dv.dir);
        // the little map
        var mw = 16 + RAEUME.length * 50, mx = 786 - mw, my = 14;
        c.fillStyle = "rgba(20,8,10,0.7)"; DV.rr(c, mx, my, mw, 44, 12); c.fill();
        RAEUME.forEach(function (r2, i) {
          var x = mx + 12 + i * 50;
          c.fillStyle = i === raum ? "#FFE14A" : "rgba(255,246,225,0.3)"; DV.rr(c, x, my + 10, 42, 24, 6); c.fill();
          if (zielIn(i)) DV.text(c, "🖌", x + 21, my + 22, 13, C.choc);
          if (i === noir.raum && (Math.abs(noir.raum - raum) <= 1 || DV.hat("projektor"))) DV.text(c, "👣", x + 32, my + 30, 11, "#FFFFFF");
        });
        c.fillStyle = "rgba(20,8,10,0.7)"; DV.rr(c, 14, 14, 176, 44, 12); c.fill();
        DV.text(c, "Bilder: " + (bilder.length - offen()) + " / " + bilder.length, 102, 36, 16, "#FFF6E1", true);
        if (warn && now - warn.t < 2500) DV.outline(c, warn.text, 400, 130, 22, "#FF8070");
        if (alarm > 0.05) DV.outline(c, "!!", noir.x, BODEN - 210, 44, "#FF5040");
      },
      /* test runs: walk to every painting, then out */
      auto: function () {
        if (vorbei) return;
        if (dv.versteckt) dv.versteckt = false;
        noir.raum = RAEUME.length - 1; noir.warte = 5;           // the test helper is never seen
        var z = ziele.filter(function (q) { return !q.fertig; })[0];
        if (z) {
          if (raum !== z.raum) { raum = z.raum; dv.x = RAEUME[raum].bild; }
          else if (!document.body.classList.contains("dv-klassik")) malen(z);
          return;
        }
        if (raum !== 0) { raum = 0; dv.x = 40; return; }
        DV.held.l = true; dv.x = 5; self.tick(0.016, performance.now()); DV.held.l = false;
      },
      probe: function () { return { raum: raum, offen: offen(), noir: noir.raum, gesprochen: gesprochen }; }
    };
    return self;
  };

  /* ===================================================================
     The chase: Dough Vinci runs to the right, Choc Noir is behind him.
     =================================================================== */
  DV.Flucht = function (p, done) {
    var laenge = p.laenge || 2600, x = 0, speed = 300 * (p.tempo || 1), vy = 0, y = 0, duck = 0, abstand = 300, hits = 0, vorbei = false, stolper = 0;
    var dinge = [], pos = 520;
    while (pos < laenge - 200) {
      var art = DV.rnd(pos * 0.37) < 0.35 ? "seil" : DV.rnd(pos * 0.71) < 0.5 ? "bank" : "eimer";
      dinge.push({ x: pos, art: art, hit: false });
      pos += 330 + DV.rnd(pos) * 260;
    }
    function springen() { if (y === 0 && !vorbei) { vy = 640; DV.sfx("klick"); } }
    function ducken() { if (!vorbei) { duck = 0.55; } }
    var self = {
      name: "flucht", title: "Die grosse Verfolgung",
      tasten: { pfeile: "ud", leer: "Springen" },
      enter: function () { DV.say("Lauf! ↑ oder Leertaste: springen (über Bänke und Eimer). ↓: ducken (unter Seilen durch)."); },
      tick: function (dt) {
        if (vorbei) return;
        var v = stolper > 0 ? speed * 0.35 : speed;
        x += v * dt; stolper = Math.max(0, stolper - dt);
        abstand += (v - speed * 0.88) * dt;
        if (y > 0 || vy > 0) { y += vy * dt; vy -= 1900 * dt; if (y <= 0) { y = 0; vy = 0; } }
        duck = Math.max(0, duck - dt);
        dinge.forEach(function (d) {
          if (d.hit || d.passed) return;
          var dx = d.x - x;
          if (dx < 30 && dx > -30) {
            var ok = d.art === "seil" ? duck > 0 : y > 52;
            if (!ok) { d.hit = true; hits++; stolper = 0.7; DV.sfx("falsch"); DV.say(d.art === "seil" ? "Autsch, das Seil! Ducken mit ↓." : "Stolper! Springen mit ↑ oder Leertaste."); }
            else if (dx < -20) d.passed = true;
          }
          if (dx < -40) d.passed = true;
        });
        if (abstand <= 40) { vorbei = true; DV.talk([["cn", "alarm", "Hab ich dich!"], ["dv", "steht", "Nur fast!"]], function () { putzen(); }); }
        else if (x >= laenge) { vorbei = true; DV.sfx("fertig"); DV.say("Durch die Tür und weg!"); window.setTimeout(function () { done(hits === 0 ? 3 : hits <= 2 ? 2 : 1); }, 700); }
      },
      key: function (k, down, rep) { if (!down || rep) return; if (k === "u" || k === "s") springen(); if (k === "d") ducken(); },
      pointer: function (type, pt) { if (type === "down") { if (pt.y > 380) ducken(); else springen(); } },
      draw: function (c, now) {
        // two corridor pictures scroll by
        var bgW = 1067, off = -(x * 0.6) % bgW, bg = DV.img(Math.floor(x * 0.6 / bgW) % 2 ? "ort-gang2" : "ort-gang");
        for (var i = -1; i < 2; i++) { var bx = off + i * bgW; if (DV.ready(bg)) c.drawImage(bg, bx, 0, bgW, 600); }
        c.fillStyle = "rgba(14,16,48,0.5)"; c.fillRect(0, 0, 800, 600);
        var cam = x - 220;
        dinge.forEach(function (d) {
          var sx = d.x - cam; if (sx < -100 || sx > 900) return;
          if (d.art === "bank") { c.fillStyle = "#9A2B3A"; DV.rr(c, sx - 50, BODEN - 40, 100, 26, 8); c.fill(); c.fillStyle = "#C9A23A"; c.fillRect(sx - 44, BODEN - 14, 8, 20); c.fillRect(sx + 36, BODEN - 14, 8, 20); }
          else if (d.art === "eimer") DV.figure(c, DV.img("topf-gelb"), sx, BODEN + 6, 60, 1);
          else { c.fillStyle = "#C9A23A"; c.fillRect(sx - 54, BODEN - 150, 10, 156); c.fillRect(sx + 44, BODEN - 150, 10, 156); c.strokeStyle = "#B0202E"; c.lineWidth = 10; c.beginPath(); c.moveTo(sx - 50, BODEN - 130); c.quadraticCurveTo(sx, BODEN - 92, sx + 50, BODEN - 130); c.stroke(); }
        });
        // the door at the end
        var ex = laenge - cam; if (ex < 900) { c.fillStyle = "#3FA64B"; DV.rr(c, ex, BODEN - 230, 90, 236, 10); c.fill(); DV.text(c, "AUSGANG", ex + 45, BODEN - 200, 14, "#FFFFFF", true); }
        var vx = 220, h = duck > 0 ? 110 : 160;
        c.fillStyle = "rgba(0,0,0,0.3)"; c.beginPath(); c.ellipse(vx, BODEN + 4, 34, 8, 0, 0, Math.PI * 2); c.fill();
        DV.figure(c, DV.img(duck > 0 ? "dv-versteckt" : "dv-geht"), vx, BODEN + 6 - y - Math.abs(Math.sin(now / 90)) * (y ? 0 : 6), h, 1);
        var nx = vx - abstand;
        if (nx > -120) DV.figure(c, DV.img("cn-geht"), nx, BODEN + 6 - Math.abs(Math.sin(now / 110)) * 5, 170, 1);
        else DV.outline(c, "◀ Choc Noir", 70, 300, 18, "#FFB0A0");
        c.fillStyle = "rgba(20,8,10,0.7)"; DV.rr(c, 200, 14, 400, 24, 12); c.fill();
        c.fillStyle = "#FFE14A"; DV.rr(c, 203, 17, 394 * Math.min(1, x / laenge), 18, 9); c.fill();
        DV.text(c, "bis zum Ausgang", 400, 50, 13, "#FFF6E1");
      },
      auto: function () {
        if (vorbei) return;
        dinge.forEach(function (d) { var dx = d.x - x; if (dx > 0 && dx < 90) { if (d.art === "seil") ducken(); else if (y === 0) springen(); } });
      },
      probe: function () { return { x: Math.round(x), hits: hits, abstand: Math.round(abstand) }; }
    };
    function putzen() {
      DV.zeigeKlassik(true);
      window.DVKlassik.putzen({ zeilen: ["Erwischt auf der Flucht", "So knapp!"], onEnde: function () { DV.zeigeKlassik(false); done(0); } });
    }
    return self;
  };
})();
