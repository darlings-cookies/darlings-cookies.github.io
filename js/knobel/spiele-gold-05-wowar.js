/* =====================================================================
   Knobelfabrik · Raum 1 (Gold Standard) · Spiel 5: «Wo war das nochmal?»
   Im Vorratsregal stehen ein paar Sachen. Kurz anschauen, dann räumt
   Biscoff alles in den Korb. Das Kind stellt jede Sache wieder an ihren
   Platz (Plätze merken, angelehnt an den Corsi-Block-Test, kein Test).
   Fehler lassen sich korrigieren: Eine Sache im Regal antippen nimmt sie
   zurück in den Korb, eine Sache im Korb antippen nimmt sie in die Hand.
   Geprüft wird erst mit «Fertig!».
   Schwierigkeit (eine Änderung pro Stufe): Anzahl Sachen, Grösse des
   Regals, Zeigezeit, ähnliche Gläser statt sehr verschiedener Sachen.
   ===================================================================== */
(function () {
  "use strict";
  var BC = window.Knobelfabrik;
  var D = "images/spiel/gs/dinge/";
  var VERSCHIEDEN = [
    { id: "ei", name: "Ei", src: D + "ei.webp" }, { id: "erdbeere", name: "Erdbeere", src: D + "erdbeere.webp" },
    { id: "tomate", name: "Tomate", src: D + "tomate.webp" }, { id: "karotten", name: "Karotten", src: D + "karotten.webp" },
    { id: "kaese", name: "Käse", src: D + "kaese.webp" }, { id: "pilze", name: "Pilze", src: D + "pilze.webp" },
    { id: "milch", name: "Milch", src: D + "d-milch.webp" }, { id: "blaubeeren", name: "Heidelbeeren", src: D + "blaubeeren.webp" },
    { id: "becher", name: "Becher", src: D + "d-togo.webp" }, { id: "zwiebel", name: "Zwiebel", src: D + "zwiebel.webp" },
    { id: "kaffee", name: "Kaffee", src: D + "kaffee.webp" }, { id: "saft", name: "Saft", src: D + "saft.webp" }
  ];
  var GLAESER = [
    { id: "g-mehl", name: "Mehl", src: D + "glas-mehl.webp" }, { id: "g-zucker", name: "Zucker", src: D + "glas-zucker.webp" },
    { id: "g-butter", name: "Puderzucker", src: D + "glas-butter.webp" }, { id: "g-kekse", name: "Kekse", src: D + "glas-kekse.webp" },
    { id: "g-schoko", name: "Schokolade", src: D + "glas-schoko.webp" }, { id: "g-zimt", name: "Zimt", src: D + "glas-zimt.webp" },
    { id: "g-kakao", name: "Kakao", src: D + "glas-kakao.webp" }, { id: "g-karamell", name: "Sirup", src: D + "glas-karamell.webp" },
    { id: "g-oreo", name: "Dose", src: D + "glas-oreo.webp" }
  ];
  var RAUM = "images/spiel/gs/ort-vorrat.webp";
  var BILDER = VERSCHIEDEN.concat(GLAESER, [RAUM, "images/knobel/dinge/regal.webp"]);   // loaded when the game is opened

  function passend(api, s, maxW, size) {
    var c = api.ctx, f = api.gross ? 1.12 : 1, sz = size;
    c.save();
    for (; sz > 10; sz--) { c.font = "700 " + (sz * f) + "px Andika, Verdana, sans-serif"; if (c.measureText(s).width <= maxW) break; }
    c.restore(); return sz;
  }

  BC.spiel({
    id: "wowar",
    bilder: BILDER,
    fokus: "Sich merken, wo etwas war",
    intro: ["«Mein Vorratsregal hat eine Ordnung. Eine perfekte Ordnung!»",
            "«Leider hat Biscoff alles in den Korb geräumt. Stellst du jede Sache wieder an ihren Platz?»"],
    anleitung: ["Schau dir gut an, wo die Sachen im Regal stehen.", "Dann stellst du jede Sache zurück: Pfeiltasten wählen das Fach, Leertaste stellt hin. Oder tippen.", "Falsch hingestellt? Wähl die Sache im Regal, dann kommt sie zurück in den Korb. Zum Schluss «Fertig!»."],
    stufen: BC.leiter({ z: 2, s: 3, dinge: 2, zeigen: 2600, aehnlich: 0 }, [
      { dinge: 3 }, { z: 3 }, { zeigen: 2300 }, { dinge: 4 }, { aehnlich: 1 }, { s: 4 }, { dinge: 5 },
      { zeigen: 2000 }, { dinge: 6 }, { z: 4 }, { dinge: 7 }, { aehnlich: 2 }, { zeigen: 1700 }, { dinge: 8 }
    ]),
    runde: { versuche: 6 },
    ueben: { versuche: 2 },
    tasten: { pfeile: "alle", leer: "Wählen" },

    versuch: function (api, p, fertig) {
      var faecher = p.z * p.s, n = Math.min(p.dinge, faecher - 1);
      var vorrat = p.aehnlich === 2 ? api.mischen(GLAESER) :
        p.aehnlich === 1 ? api.mischen(api.mischen(GLAESER).slice(0, Math.ceil(n / 2)).concat(api.mischen(VERSCHIEDEN).slice(0, n))) : api.mischen(VERSCHIEDEN);
      var dinge = vorrat.slice(0, n);
      var plaetze = api.mischen(Array.apply(null, { length: faecher }).map(function (_, i) { return i; })).slice(0, n);
      var korb = api.mischen(dinge.map(function (_, i) { return i; }));    // the basket; korb[0] is the thing in the hand
      var gestellt = {};             // fach → index in dinge
      var wo = {};                   // index in dinge → fach chosen
      var phase = "zeigen", cursor = Math.floor(faecher / 2), ab = api.jetzt();
      var unten = false, kj = 0;     // keyboard: in the basket row (a thing or «Fertig!»)
      var zeigen = (p.zeigen + 380 * n) * (api.hilfe ? 1.5 : 1) * (api.ohneZeit ? 1.4 : 1);

      /* the shelf */
      var RX = 150, RY = 40, RW = 500, RH = 390;
      function fach(i) { var c = i % p.s, r = Math.floor(i / p.s), w = RW / p.s, h = RH / p.z; return { x: RX + c * w, y: RY + r * h, w: w, h: h }; }

      function verstecken() {
        phase = "weg"; ab = api.jetzt(); api.ton("pop");
        api.sag("Biscoff räumt alles in den Korb …");
        api.warte(api.ruhig ? 500 : 1100, function () { phase = "wahl"; frage(); });
      }
      function frage(vorne) {
        if (!korb.length) {
          unten = true; kj = 0;
          api.sag("Alles im Regal. Stimmt alles? Dann «Fertig!». Sonst wähl eine Sache im Regal, sie kommt zurück in den Korb.");
          if (api.auto) api.warte(450, fertigDruecken);
          return;
        }
        var d = dinge[korb[0]];
        api.sag((vorne || "") + "Wo stand " + d.name + "?" + (api.hilfe ? " Wähl das Fach und drück die Leertaste." : ""));
        if (api.auto) api.warte(450, function () {
          var soll = plaetze[korb[0]];
          if (!api.trifft()) soll = (soll + 1) % faecher;
          while (gestellt[soll] !== undefined) soll = (soll + 1) % faecher;
          cursor = soll; stelle(soll);
        });
      }
      function stelle(f) {
        if (phase !== "wahl") return;
        unten = false;
        if (gestellt[f] !== undefined) {            // a thing already there: back into the basket, into the hand
          var weg = gestellt[f]; delete gestellt[f]; delete wo[weg];
          korb.unshift(weg); api.ton("pop");
          frage(dinge[weg].name + " ist wieder im Korb. ");
          return;
        }
        if (!korb.length) { api.ton("tick"); return; }
        var i = korb.shift(); gestellt[f] = i; wo[i] = f; api.ton("pop");
        frage();
      }
      function nimm(j) {                            // a thing from the basket into the hand
        if (phase !== "wahl" || j < 0 || j >= korb.length) return;
        korb.unshift(korb.splice(j, 1)[0]); api.ton("tick");
        unten = false; frage();
      }
      function fertigDruecken() {
        if (phase !== "wahl" || korb.length) return;
        phase = "aufloesung"; api.ton("pop"); api.warte(300, pruefe);
      }
      /* the basket: where each thing (and «Fertig!») sits */
      function korbFelder() {
        if (!korb.length) return [{ x: 290, y: 482, w: 220, h: 86, fertig: true }];
        var bw = Math.min(96, 460 / korb.length);
        return korb.map(function (di, j) { var g = j === 0; return { x: 170 + j * bw, y: g ? 476 : 492, w: bw - 8, h: g ? 98 : 80, di: di }; });
      }
      function pruefe() {
        var ok = 0; dinge.forEach(function (_, i) { if (wo[i] === plaetze[i]) ok++; });
        var fast = ok < n && ok / n >= 0.85;       // counts as right, so the engine would go on by itself
        function melden() {
          fertig({
            richtig: ok === n, anteil: ok / n, wert: n, info: { dinge: n, gut: ok },
            text: fast ? "Fast alles richtig!" : undefined, loesungGezeigt: fast, pause: fast ? 300 : 900,
            erklaerung: ok === n ? "" : ok + " von " + n + " Sachen stehen am richtigen Platz. Die Pfeile zeigen, wo die anderen hingehören." +
              (ok < n / 2 ? " Tipp: Merk dir ein Bild, zum Beispiel «das Ei oben links, neben dem Käse»." : "")
          });
        }
        /* a mistake: the arrows to the right places stay until the child goes on. Under 85 % the
           engine waits with its «Weiter»; nearly right the game waits itself, the same way */
        if (fast) aufWeiterWarten(melden); else melden();
      }
      var weiterWarten = null;
      function aufWeiterWarten(fn) {
        api.sag("Fast alles richtig! Die Pfeile zeigen, wo es hingehört. Weiter: Leertaste oder tippen.");
        api.warte(600, function () {             // a short moment first: no skipping by a double tap
          api.tasten({ pfeile: false, leer: "Weiter" });
          weiterWarten = function () { weiterWarten = null; fn(); };
          if (api.auto) api.warte(600, function () { if (weiterWarten) weiterWarten(); });
        });
      }

      api.taste(function (key, e) {
        if (weiterWarten) { if (key === " " && !e.repeat) weiterWarten(); return; }
        if (phase !== "wahl") return;
        if (unten) {                                 // in the basket row
          var max = Math.max(0, korb.length - 1);
          if (key === " ") { if (!e.repeat) { if (korb.length) nimm(kj); else fertigDruecken(); } return; }
          if (key === "ArrowUp") { unten = false; api.ton("tick"); }
          else if (key === "ArrowLeft" && kj > 0) { kj--; api.ton("tick"); }
          else if (key === "ArrowRight" && kj < max) { kj++; api.ton("tick"); }
          return;
        }
        if (key === " ") { if (!e.repeat) stelle(cursor); return; }
        var c = cursor % p.s, r = Math.floor(cursor / p.s), alt = cursor;
        if (key === "ArrowLeft" && c > 0) cursor--; else if (key === "ArrowRight" && c < p.s - 1) cursor++;
        else if (key === "ArrowUp" && r > 0) cursor -= p.s; else if (key === "ArrowDown" && r < p.z - 1) cursor += p.s;
        else if (key === "ArrowDown") { unten = true; kj = 0; api.ton("tick"); return; }
        if (cursor !== alt) api.ton("tick");
      });
      api.tipp(function (x, y) {
        if (weiterWarten) { weiterWarten(); return; }
        if (phase !== "wahl") return;
        for (var i = 0; i < faecher; i++) { var f = fach(i); if (api.drin(x, y, f.x, f.y, f.w, f.h)) { cursor = i; stelle(i); return; } }
        korbFelder().forEach(function (k, j) {
          if (!api.drin(x, y, k.x, k.y, k.w, k.h)) return;
          if (k.fertig) fertigDruecken(); else nimm(j);
        });
      });

      function dingMalen(d, f, o) {
        o = o || {};
        var pad = Math.min(f.w, f.h) * 0.12;
        api.bildMalen(d.src, f.x + pad, f.y + pad, f.w - 2 * pad, f.h - 2 * pad - 16, { alpha: o.alpha });
        api.text(d.name, f.x + f.w / 2, f.y + f.h - 14, { size: passend(api, d.name, f.w - 10, 15), farbe: "#3A1D12" });
      }

      api.zeichne(function (ctx, now) {
        api.hintergrund(RAUM, 0.5);
        /* the wooden shelf: boards and walls */
        api.karte(RX - 16, RY - 16, RW + 32, RH + 32, { fill: "#9A6638", radius: 16 });
        /* the painted café shelf as the wooden frame (stretched over the grid) */
        var rg = api.bild("images/knobel/dinge/regal.webp");
        if (api.bereit(rg)) ctx.drawImage(rg, 0, rg.naturalHeight * 0.27, rg.naturalWidth, rg.naturalHeight * 0.73, RX - 34, RY - 24, RW + 68, RH + 52);   // without the awning
        for (var i = 0; i < faecher; i++) {
          var f = fach(i);
          api.rund(f.x + 5, f.y + 5, f.w - 10, f.h - 10, 8); ctx.fillStyle = "rgba(250,236,210,0.82)"; ctx.fill();
          ctx.fillStyle = "#7A4A26"; ctx.fillRect(f.x + 3, f.y + f.h - 9, f.w - 6, 7);
        }
        if (phase === "zeigen") {
          plaetze.forEach(function (fi, di) { dingMalen(dinge[di], fach(fi)); });
          var rest = Math.max(0, 1 - (now - ab) / zeigen);
          api.karte(250, 470, 300, 18, { fill: "#FFF6E1", schatten: false, radius: 9, dicke: 3 });
          if (rest > 0) { api.rund(252, 472, 296 * rest, 14, 7); ctx.fillStyle = "#F2B632"; ctx.fill(); }
          api.figur("golden-standard", 70, 595, 150, { pose: "auto" });
          return;
        }
        if (phase === "weg") {
          var t = api.ruhig ? 1 : Math.min(1, (now - ab) / 900);
          plaetze.forEach(function (fi, di) {
            var f = fach(fi), zx = 400 - f.w / 2, zy = 470;
            dingMalen(dinge[di], { x: f.x + (zx - f.x) * t, y: f.y + (zy - f.y) * t, w: f.w, h: f.h }, { alpha: 1 - t * 0.7 });
          });
          api.figur("biscoff-break", 730, 595, 160);
          return;
        }
        /* things already put back */
        Object.keys(gestellt).forEach(function (fi) { dingMalen(dinge[gestellt[fi]], fach(Number(fi))); });
        if (phase === "wahl") {
          if (!unten) {
            var fc = fach(cursor);
            ctx.save(); ctx.lineWidth = 6; ctx.strokeStyle = "#FFE14A"; api.rund(fc.x + 3, fc.y + 3, fc.w - 6, fc.h - 6, 10); ctx.stroke(); ctx.restore();
          }
          /* the basket with what is left; the thing in the hand is lifted out */
          api.karte(150, 470, 500, 110, { fill: "#C98A4B", radius: 18 });
          korbFelder().forEach(function (k, j) {
            var an = unten && kj === j;
            if (k.fertig) { api.knopf(k.x, k.y, k.w, k.h, "Fertig!", { fokus: an, size: 30, fill: an ? "#FFE14A" : "#F2B632" }); return; }
            var gross = j === 0;
            api.karte(k.x, k.y, k.w, k.h, { fill: gross ? "#FFFFFF" : "#FFF6E1", radius: 12, fokus: gross || an, schatten: !gross ? false : undefined });
            api.bildMalen(dinge[k.di].src, k.x + 8, k.y + 6, k.w - 16, gross ? 62 : 52);
            if (gross) api.text(dinge[k.di].name, k.x + k.w / 2, 558, { size: passend(api, dinge[k.di].name, k.w - 6, 15) });
            if (an) { ctx.save(); ctx.lineWidth = 6; ctx.strokeStyle = "#FFE14A"; api.rund(k.x - 2, k.y - 2, k.w + 4, k.h + 4, 13); ctx.stroke(); ctx.restore(); }
          });
          return;
        }
        /* solution: arrows from wrong places to the right ones */
        dinge.forEach(function (d, di) {
          var soll = fach(plaetze[di]), ist = fach(wo[di]);
          if (wo[di] === plaetze[di]) { api.form("stern", soll.x + soll.w - 16, soll.y + 16, 12, "#F2B632", { dicke: 3 }); return; }
          dingMalen(d, soll, { alpha: 0.35 });
          ctx.save(); ctx.strokeStyle = "#3A1D12"; ctx.lineWidth = 4; ctx.setLineDash([10, 8]);
          ctx.beginPath(); ctx.moveTo(ist.x + ist.w / 2, ist.y + ist.h / 2); ctx.lineTo(soll.x + soll.w / 2, soll.y + soll.h / 2); ctx.stroke(); ctx.restore();
          api.form("kreis", soll.x + soll.w / 2, soll.y + soll.h / 2, 9, "#FBE6AE", { dicke: 3 });
        });
        api.figur("golden-standard", 70, 595, 150, { pose: "auto" });
        if (weiterWarten) api.knopf(596, 534, 188, 54, "Weiter ▶", { fokus: true, size: 24, fill: "#F2B632" });
      });

      api.sag(api.hilfe ? "Schau dir genau an, wo jede Sache steht." : "Merk dir die Plätze …");
      api.mitBildern(dinge.concat(["images/knobel/dinge/regal.webp"]), function () { ab = api.jetzt(); api.warte(zeigen, verstecken); });
    },

    auswertung: function (stats) {
      var gut = 0, alle = 0, meiste = 0;
      stats.versuche.forEach(function (r) { gut += r.info.gut; alle += r.info.dinge; if (r.richtig) meiste = Math.max(meiste, r.info.dinge); });
      return {
        zeilen: [gut + " von " + alle + " Sachen an den richtigen Platz gestellt."],
        bestes: meiste ? { wert: meiste, text: "Am meisten Sachen ganz richtig: " + meiste, hoeher: true } : null
      };
    }
  });
})();
