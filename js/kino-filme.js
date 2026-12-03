/* =====================================================================
   DARLINGS Kino – the films

   Each film is a list of scenes. A scene has a painted room (bg), the
   figures (fig) and things (dinge) in it, what is said (sag) and little
   effects (fx). Positions: x from 0 (left) to 1 (right) across the
   screen, y = where the feet stand, 0 (top) to 1 (bottom); h = how tall,
   as a share of the screen height.

   A line: ["bb", "Text", { pose, hop, fx, ton, dreh, zu, art }]; "*" is
   the narrator. Lines follow each other; their length decides how long
   they stay. Times can also point to a line: { bei: 2, nach: 1 } means
   one second after line 2 starts.
   Films with a choice end their start scenes with wahl: the child picks
   a, b or c, and the scenes of that branch follow.
   ===================================================================== */
(function () {
  "use strict";

  window.KinoWer = {
    bb: { name: "Biscoff Break", farbe: "#A85A1E" },
    dv: { name: "Dough Vinci", farbe: "#C42A74" },
    cn: { name: "Choc Noir", farbe: "#3A1D12" },
    gs: { name: "Gold Standard", farbe: "#2B4C9B" },
    sh: { name: "Sweetheart", farbe: "#D23B4B" },
    cc: { name: "Charming Churro", farbe: "#D86A12" }
  };

  /* a figure: who, picture, x, more */
  function F(w, b, x, o) { o = o || {}; o.w = w; o.b = b; o.x = x; return o; }
  /* a thing: picture, x, y (bottom), h, more */
  function D(b, x, y, h, o) { o = o || {}; o.b = b; o.x = x; o.y = y; o.h = h; o.ding = true; return o; }
  function bei(n, nach) { return { bei: n, nach: nach || 0 }; }

  var BB = "sh/biscoff-break-figur#", GS = "sh/golden-standard-figur#", CC = "sh/charming-churro-figur#";
  var BBGEH = "gs/geht-biscoff-break", GSGEH = "gs/gs-gehen-seite";

  /* ================= 1 · Nur fünf Minuten ================= */
  var MONA = function (o) { return D("mona-lisa", 0.72, 0.6, 0.3, Object.assign({ rahmen: true, z: -1 }, o || {})); };

  var kaffee = {
    id: "nur-fuenf-minuten", wer: "bb", musik: "gemuetlich",
    titel: "Nur fünf Minuten",
    kurz: "Biscoff Break will nur schnell einen Kaffee machen. Mit seiner selbst gebauten Maschine.",
    poster: { bg: "cn/ort-werkstatt", fig: ["gs/geht-biscoff-break", "bb/maschine"] },
    enden: { a: "Volle Kraft voraus", b: "Die längste Pause", c: "Pause zu zweit" },
    szenen: {
      start: [
        { bg: "cn/ort-werkstatt", bgx: 0.45,
          fig: [F("bb", BB + "0", 0.3, { von: -0.2, geh: BBGEH, gehD: 2.2 })],
          dinge: [D("bb/maschine", 0.74, 0.95, 0.42)],
          sag: [["*", "Biscoffs Werkstatt. Viertel nach drei."],
                ["bb", "So. Genug gearbeitet. Jetzt mache ich fünf Minuten Pause.", { pose: BB + "1" }],
                ["bb", "Nur ein Kaffee. Was soll da schon schiefgehen?", { pose: BB + "0" }]] },
        { bg: "cn/ort-werkstatt", bgx: 0.45, kamera: { z: [1, 1.12], x: 0.62, y: 0.62 },
          fig: [F("bb", BB + "1", 0.3)],
          dinge: [D("bb/maschine", 0.74, 0.95, 0.42, { wackel: [[0.6, 0.8, 0.4]] })],
          fx: [{ art: "dampf", t: 0.4, d: 7, x: 0.8, y: 0.62, n: 10, r: 0.07 }],
          ton: [[0.6, "zisch"]],
          sag: [["bb", "Meine Kaffeemaschine 3000. Selbst gebaut. Mit 47 Knöpfen."],
                ["bb", "Hmm. Welcher war nochmal der Kaffee-Knopf?", { pose: BB + "0" }]],
          wahl: { frage: "Was soll Biscoff tun?", opt: [["a", "Auf den grossen roten Knopf drücken"], ["b", "Zuerst die Anleitung lesen"], ["c", "Gold Standard um Hilfe bitten"]] } }
      ],
      a: [
        { bg: "cn/ort-werkstatt", bgx: 0.45,
          fig: [F("bb", BB + "1", 0.28)],
          dinge: [D("bb/maschine", 0.74, 0.95, 0.42, { wackel: [[bei(0, 2.2), 6, 1.6]] }),
                  D("gs/dinge/kaffee", 0.76, 0.7, 0.09, { ein: bei(1, 0.2), flug: [bei(1, 0.2), 1.1, 0.12, 0.97, 0.3, 1.5] }),
                  D("gs/dinge/kaffee", 0.78, 0.7, 0.09, { ein: bei(1, 0.9), flug: [bei(1, 0.9), 1.1, 0.5, 0.98, 0.35, -1.25] }),
                  D("gs/dinge/d-togo", 0.76, 0.7, 0.08, { ein: bei(1, 1.6), flug: [bei(1, 1.6), 1.2, 0.95, 0.97, 0.3, 2] })],
          fx: [{ art: "dampf", t: bei(0, 2.2), d: 6, x: 0.76, y: 0.55, n: 18, r: 0.13 },
               { art: "kaffee", t: bei(1, 0), d: 4, x: 0.74, y: 0.52, n: 16, r: 0.12 }],
          mal: [{ art: "pfuetze", x: 0.55, y: 0.96, t: bei(1, 0.6), d: 2.5, hinten: true }],
          sag: [["bb", "Der Grosse sieht wichtig aus. Los geht's!", { hop: 2.2, ton: "rums" }],
                ["bb", "Oh. Oh nein. Das ist der Turbo-Knopf!", { pose: BB + "3", art: "ruf", ton: "zisch" }]] },
        { bg: "cn/ort-werkstatt", bgx: 0.2,
          fig: [F("bb", BB + "0", 0.3), F("gs", GS + "1", 0.74, { von: 1.2, geh: GSGEH, gehD: 1.8 })],
          mal: [{ art: "pfuetze", x: 0.52, y: 0.96, t: 0, d: 0.01, hinten: true }],
          sag: [["gs", "Biscoff? Warum riecht die ganze Strasse nach Kaffee?", { t: 1.9 }],
                ["bb", "Ich wollte doch nur fünf Minuten Pause machen."],
                ["gs", "Dann putzen wir jetzt fünf Minuten. Oder fünfzig.", { pose: GS + "3" }]] },
        { bg: "cn/ort-werkstatt", bgx: 0.2,
          fig: [F("bb", BB + "2", 0.3), F("gs", GS + "0", 0.72)],
          fx: [{ art: "sterne", t: 0.5, d: 1, x: 0.3, y: 0.62, n: 8, r: 0.1 }],
          sag: [["bb", "Aber schau: Der Kaffee ist perfekt geworden!"],
                ["gs", "Hm. Er ist wirklich gut.", { pose: GS + "1" }],
                ["gs", "Aber nächstes Mal: der kleine Knopf!", { pose: GS + "2", hop: 0.2 }]] }
      ],
      b: [
        { bg: "cn/ort-werkstatt", bgx: 0.45,
          fig: [F("bb", BB + "1", 0.36)],
          mal: [{ art: "buch", x: 0.62, y: 0.95, g: 0.15 }],
          sag: [["bb", "Erst lesen, dann drücken. Das sagt Gold Standard immer."],
                ["*", "Die Anleitung hat 300 Seiten."],
                ["bb", "Seite 1: Wie man eine Anleitung liest. Aha …", { pose: BB + "0" }]] },
        { bg: "cn/ort-werkstatt", bgx: 0.45, licht: "abend", d: 5.5,
          fig: [F("bb", BB + "2", 0.36)],
          mal: [{ art: "buch", x: 0.62, y: 0.95, g: 0.15 }],
          fx: [{ art: "zzz", t: 0.6, d: 6, x: 0.44, y: 0.42, n: 7, r: 0.16 }],
          sag: [["*", "Zwei Stunden später …"]] },
        { bg: "cn/ort-werkstatt", bgx: 0.45, licht: "abend",
          fig: [F("bb", BB + "2", 0.3), F("gs", "gs/gs-tablett", 0.72, { von: 1.2, geh: GSGEH, gehD: 1.8 })],
          mal: [{ art: "buch", x: 0.52, y: 0.95, g: 0.15 }],
          sag: [["gs", "Biscoff? Du schläfst ja. Ich habe dir einen Kaffee mitgebracht.", { t: 1.9 }],
                ["bb", "Oh! Sind die fünf Minuten schon um?", { pose: BB + "3", hop: 0 }],
                ["gs", "Seit zwei Stunden."],
                ["bb", "Dann war das die beste Pause meines Lebens!", { pose: BB + "1" }]] }
      ],
      c: [
        { bg: "gs/ort-cafe", bgx: 0.5,
          dinge: [D("gs/dinge/st-kaffeestand", 0.86, 0.9, 0.26, { z: -1 })],
          fig: [F("gs", GS + "0", 0.62), F("bb", BB + "1", 0.24, { von: -0.2, geh: BBGEH, gehD: 1.8 })],
          sag: [["bb", "Gold Standard! Weisst du, welcher Knopf den Kaffee macht?", { t: 1.6 }],
                ["gs", "Ein guter Kaffee braucht keinen Knopf. Er braucht Liebe. Und genau 18 Gramm Bohnen.", { pose: GS + "1" }]] },
        { bg: "gs/ort-cafe", bgx: 0.5,
          dinge: [D("gs/dinge/st-kaffeestand", 0.86, 0.9, 0.26, { z: -1 }),
                  D("gs/dinge/st-tisch-klein", 0.43, 0.96, 0.26, { z: -0.5 }),
                  D("gs/dinge/d-cappuccino", 0.43, 0.96, 0.09, { hb: 0.245, ein: bei(0, 0.3) })],
          fig: [F("gs", GS + "1", 0.68), F("bb", BB + "0", 0.18)],
          fx: [{ art: "dampf", t: bei(0, 0.5), d: 6, x: 0.43, y: 0.96, hb: 0.33, n: 9, r: 0.05 }],
          sag: [["gs", "Bitte schön. Ein Cappuccino mit Herz."],
                ["bb", "Wow. Und du hast keinen einzigen Knopf gedrückt!", { pose: BB + "1" }]] },
        { bg: "gs/ort-cafe", bgx: 0.5,
          dinge: [D("gs/dinge/st-kaffeestand", 0.86, 0.9, 0.26, { z: -1 })],
          fig: [F("bb", BB + "2", 0.3), F("gs", GS + "0", 0.68)],
          sag: [["bb", "Machst du fünf Minuten Pause mit mir?", { pose: BB + "0" }],
                ["gs", "Fünf Minuten. Aber keine Sekunde länger.", { pose: GS + "1" }],
                ["*", "Es wurden zwanzig. Die schönsten zwanzig Minuten der Woche.", { fx: [{ art: "herzen", t: 0.3, d: 3, x: 0.5, y: 0.55, n: 8, r: 0.2 }] }]] }
      ]
    }
  };

  /* ================= 2 · Das ist Kunst! ================= */
  var NACHT_CN = [{ an: "cn", dx: 0.5, dy: 0.5, r: 0.36 }, { an: "cn", dy: 0.55, r: 0.2, stark: 0.55 }];
  var kunst = {
    id: "das-ist-kunst", wer: "cn", musik: "detektiv",
    titel: "Das ist Kunst!",
    kurz: "Nachts im Museum entdeckt Choc Noir das neueste Meisterwerk von Dough Vinci.",
    poster: { bg: "dv/ort-galerie", fig: ["dv/cn-lampe", "dv/dv-versteckt"] },
    enden: { a: "Die Putz-Kunst", b: "Zwei Künstler", c: "Eine Wand für Vinci" },
    szenen: {
      start: [
        { bg: "dv/ort-galerie", licht: "nacht",
          dinge: [MONA({ extra: [{ art: "bart" }] })],
          fig: [F("cn", "dv/cn-lampe", 0.3, { von: -0.2, geh: "dv/cn-geht", gehD: 2.4 })],
          lichter: NACHT_CN.concat([{ x: 0.72, y: 0.48, r: 0.2, ab: 2.6, stark: 0.7 }]),
          sag: [["*", "Das Museum. Mitternacht."], ["cn", "Alles ruhig. Zu ruhig."]] },
        { bg: "dv/ort-galerie", licht: "nacht", kamera: { z: [1, 1.22], x: 0.7, y: 0.45, d: 2.5 },
          dinge: [MONA({ extra: [{ art: "bart" }] })],
          fig: [F("cn", "dv/cn-stirn", 0.3), F("dv", "dv/dv-versteckt", 0.93, { h: 0.36, ein: bei(1, -0.4), sanft: true })],
          lichter: [{ x: 0.72, y: 0.45, r: 0.3 }, { an: "cn", dy: 0.55, r: 0.22, stark: 0.6 }, { an: "dv", dy: 0.5, r: 0.16, stark: 0.45 }],
          sag: [["cn", "Moment mal. Seit wann hat die Mona Lisa einen Schnurrbart?"],
                ["dv", "Psst! Nicht so laut. Die Farbe ist noch nass.", { art: "fluester" }]] },
        { bg: "dv/ort-galerie", licht: "nacht",
          dinge: [MONA({ extra: [{ art: "bart" }] })],
          fig: [F("cn", "dv/cn-zeigt", 0.3), F("dv", "dv/dv-versteckt", 0.93, { h: 0.36, wackel: [[0.8, 0.5, 0.6]] })],
          lichter: [{ an: "dv", dy: 0.5, r: 0.3 }, { an: "cn", dy: 0.55, r: 0.22, stark: 0.6 }, { x: 0.72, y: 0.45, r: 0.2, stark: 0.6 }],
          sag: [["cn", "Dough Vinci! Ich wusste es!", { art: "ruf", ton: "rums" }]],
          wahl: { frage: "Was soll Dough Vinci jetzt tun?", opt: [["a", "Sich ganz klein machen"], ["b", "Sein Kunstwerk erklären"], ["c", "Choc Noir genau hinschauen lassen"]] } }
      ],
      a: [
        { bg: "dv/ort-galerie", licht: "nacht",
          dinge: [MONA({ extra: [{ art: "bart" }] })],
          fig: [F("cn", "dv/cn-lampe", 0.3, { posen: [[bei(3, 0), "dv/cn-alarm"]] }),
                F("dv", "dv/dv-versteckt", 0.93, { h: 0.36, gross: [[1, 1.5, 0.3]] })],
          lichter: [{ an: "cn", dx: 0.5, dy: 0.5, r: 0.34, weg: 1.4 }, { an: "cn", dy: 0.55, r: 0.2, stark: 0.55 }, { an: "dv", dy: 0.5, r: 0.3, ab: bei(2, 0) }],
          sag: [["*", "Dough Vinci macht sich ganz, ganz klein."],
                ["dv", "Ich bin eine Statue. Ich bin eine Statue …", { art: "fluester" }],
                ["dv", "Hatschi!", { art: "ruf", ton: "hatschi", wackel: 0.6, fx: [{ art: "sterne", bunt: true, t: 0.2, d: 1, x: 0.9, y: 0.75, n: 18, r: 0.16 }] }],
                ["cn", "Gesundheit. Und jetzt: Schwamm holen!"]] },
        { bg: "dv/ort-galerie", licht: "morgen",
          dinge: [MONA({ extra: [{ art: "glanz", t: bei(0, 0) }] })],
          fig: [F("cn", "dv/cn-arme", 0.2), F("dv", "dv/dv-putzt", 0.55)],
          fx: [{ art: "sterne", t: 0.8, d: 2, x: 0.72, y: 0.45, n: 10, r: 0.14 }],
          sag: [["*", "Am nächsten Morgen …"],
                ["dv", "Weisst du was? Putzen ist eigentlich auch eine Kunst."],
                ["cn", "Dann bist du heute ein ganz grosser Künstler.", { pose: "dv/cn-zwinkert" }]] }
      ],
      b: [
        { bg: "dv/ort-galerie", licht: "nacht", dunkel: 0.55,
          dinge: [MONA({ extra: [{ art: "bart" }] })],
          fig: [F("cn", "dv/cn-stirn", 0.24), F("dv", "dv/dv-versteckt", 0.88, { h: 0.36 })],
          lichter: [{ x: 0.55, y: 0.5, r: 0.7, stark: 0.9 }],
          sag: [["dv", "Warte! Das ist kein Schnurrbart. Das ist Kunst!", { pose: "dv/dv-palette", hop: 0 }],
                ["dv", "Ich nenne es: Mona mit Bart."],
                ["cn", "Sie hat 500 Jahre lang ohne Bart gelächelt."],
                ["dv", "Eben! Sie hat sich bestimmt schrecklich gelangweilt.", { pose: "dv/dv-idee" }]] },
        { bg: "dv/ort-galerie", licht: "nacht", dunkel: 0.55,
          dinge: [MONA({ extra: [{ art: "bart" }, { art: "hut", t: bei(2, 1.6), d: 0.8 }] })],
          fig: [F("cn", "dv/cn-denkt", 0.24), F("dv", "dv/dv-steht", 0.9)],
          lichter: [{ x: 0.55, y: 0.5, r: 0.7, stark: 0.9 }],
          fx: [{ art: "sterne", t: bei(2, 2), d: 1, x: 0.72, y: 0.3, n: 10, r: 0.1, bunt: true }],
          sag: [["cn", "Hm. Sie lächelt wirklich ein bisschen mehr."],
                ["dv", "Siehst du? Kunst macht glücklich!", { pose: "dv/dv-jubelt", hop: 0 }],
                ["cn", "Aber wenn schon, dann richtig. Zu einem Bart gehört ein Hut.", { pose: "dv/cn-pinsel" }],
                ["dv", "Choc Noir! Du bist ja ein echter Künstler!", { pose: "dv/dv-jubelt", hop: 0 }],
                ["cn", "Kein Wort. Zu niemandem. Und morgen wischen wir beides wieder weg.", { pose: "dv/cn-zwinkert" }]] }
      ],
      c: [
        { bg: "dv/ort-galerie", licht: "nacht", kamera: { z: [1, 1.15], x: 0.62, y: 0.5 },
          dinge: [MONA({ extra: [{ art: "bart" }] })],
          fig: [F("cn", "dv/cn-lupe", 0.42), F("dv", "dv/dv-versteckt", 0.93, { h: 0.36 })],
          lichter: [{ x: 0.7, y: 0.45, r: 0.3 }, { an: "cn", dy: 0.55, r: 0.25, stark: 0.7 }, { an: "dv", dy: 0.5, r: 0.22, stark: 0.6 }],
          sag: [["cn", "Interessant. Die Farbe ist … Kreide?"],
                ["dv", "Abwaschbare Kreide! Ich bin doch kein Vandale. Ich bin Künstler.", { pose: "dv/dv-steht", hop: 0 }],
                ["cn", "Trotzdem. Dieses Bild gehört allen. Nicht nur dir.", { pose: "dv/cn-denkt" }],
                ["dv", "Aber wo soll ich denn sonst malen?", { pose: "cn/dough-vinci-empoert" }]] },
        { bg: "dv/ort-festmauer", bgx: 0.45,
          fig: [F("cn", "dv/cn-zeigt", 0.18), F("dv", "dv/dv-steht", 0.66)],
          fx: [{ art: "spritzer", bleibt: true, t: bei(3, 0.2), d: 3, x: 0.5, y: 0.38, n: 22, r: 0.2 }],
          sag: [["*", "Am nächsten Tag …"],
                ["cn", "Diese Wand darfst du bemalen. Ganz offiziell."],
                ["dv", "Eine ganze Wand? Nur für mich?", { pose: "dv/dv-jubelt", hop: 0 }],
                ["dv", "Dann los!", { pose: "dv/dv-sprueht", ton: "spray" }],
                ["cn", "Und die Mona Lisa bleibt, wie sie ist.", { pose: "dv/cn-zwinkert", t: bei(3, 3.4) }],
                ["dv", "Abgemacht. Wahrscheinlich.", { pose: "dv/dv-palette" }]] }
      ]
    }
  };

  /* ================= 3 · Ein ganz normaler Dienstag ================= */
  var dienstag = {
    id: "ein-ganz-normaler-dienstag", wer: "cc", musik: "swing",
    titel: "Ein ganz normaler Dienstag",
    kurz: "Charming Churro will nur schnell ein Brot kaufen. Ganz normal. Ohne Show. Oder?",
    poster: { bg: "sh/ort-promenade", bgx: 0.7, fig: ["cc/churro-wirbel"] },
    szenen: {
      start: [
        { bg: "sh/ort-promenade", bgx: 0.65,
          fig: [F("cc", "churro-stehen", 0.42, { von: -0.2, geh: "churro-gehen", gehD: 2.2 })],
          sag: [["*", "Ein ganz normaler Dienstag. Charming Churro will nur schnell ein Brot kaufen."],
                ["cc", "Nur ein Brot. Ganz normal. Heute keine Show.", { pose: CC + "1" }]] },
        { bg: "sh/ort-promenade", bgx: 0.8,
          fig: [F("cc", "cc/churro-schritt-a", 0.15, { wege: [[0.4, 8.5, 0.85, null, 1]], takt: { bilder: ["cc/churro-schritt-a", "cc/churro-schritt-b"], p: 0.42 } })],
          fx: [{ art: "noten", an: "cc", dy: 0.9, t: 0.5, d: 9, n: 14, r: 0.14 }],
          sag: [["cc", "Aber dieser Rhythmus … die Füsse machen das ganz von allein!"],
                ["*", "Tipp, tapp, tipp. Charming Churro steppt die Promenade entlang."]] },
        { bg: "gs/ort-terrasse", bgx: 0.4,
          fig: [F("bb", BB + "2", 0.76), F("cc", "cc/churro-wirbel", 0.34, { von: -0.25, gehD: 1.6, posen: [[1.7, "cc/churro-dip"]] })],
          fx: [{ art: "sterne", t: 1.6, d: 1, x: 0.34, y: 0.6, n: 10, r: 0.14 }],
          sag: [["bb", "Hallo, Churro! Gehst du einkaufen?", { t: 2.2, pose: BB + "0" }],
                ["cc", "Darling, ich gehe nicht. Ich schwebe!", { pose: "cc/churro-offen" }]] },
        { bg: "gs/ort-terrasse", bgx: 0.4,
          fig: [F("bb", BB + "0", 0.76), F("cc", "cc/churro-offen", 0.34)],
          sag: [["bb", "Pass auf, da ist eine Stufe!", { pose: BB + "3", art: "ruf" }],
                ["cc", "Hoppla!", { pose: "cc/churro-stolpern", wackel: 0.7, art: "ruf", ton: "rums" }],
                ["cc", "Und … hopp!", { pose: "cc/churro-sprung", hop: 0, fx: [{ art: "sterne", t: 0.2, d: 1, x: 0.34, y: 0.5, n: 12, r: 0.15 }] }],
                ["cc", "Ein Sprung mit Stolperer. Ganz neu. Natürlich mit Absicht.", { pose: "cc/churro-knicks" }],
                ["bb", "Natürlich!", { pose: BB + "1" }]] },
        { bg: "gs/ort-cafe", bgx: 0.5,
          fig: [F("gs", "gs/theke", 0.7, { h: 0.5, ky: 0.95 }), F("cc", "churro-stehen", 0.24, { von: -0.2, geh: "churro-gehen", gehD: 1.6, posen: [[bei(2, 0), "cc/churro-wirbel"]], hops: [bei(2, 0.5), bei(2, 1.5)] })],
          fx: [{ art: "noten", an: "cc", dy: 0.9, t: bei(2, 0), d: 4, n: 8, r: 0.14 }],
          sag: [["cc", "Ein Brot, bitte. Aber mit ganz viel Gefühl!", { t: 1.8, pose: CC + "1" }],
                ["gs", "Ein Brot mit Gefühl. Kommt sofort."],
                ["*", "Und weil ein Brot allein so traurig ist, tanzt Churro gleich noch eine Runde."]] },
        { bg: "sh/ort-promenade", bgx: 0.6,
          fig: [F("sh", "sh/jubelt", 0.1, { h: 0.4 }), F("bb", BB + "0", 0.3, { h: 0.44 }), F("cc", "cc/churro-kusshand", 0.53, { h: 0.55 }),
                F("cn", "dv/cn-stolz", 0.74, { h: 0.44 }), F("dv", "dv/dv-jubelt", 0.93, { h: 0.44 })],
          fx: [{ art: "konfetti", t: 0.3, d: 4, n: 14 }, { art: "herzen", t: bei(2, 0), d: 3, x: 0.53, y: 0.55, n: 10, r: 0.18 }],
          ton: [[0.3, "klatsch"]],
          sag: [["*", "Und so wurde aus einem Brotkauf die beste Show der Woche."],
                ["sh", "Bravo!", { art: "ruf", hop: 0 }],
                ["cc", "Danke, danke! Morgen kaufe ich Milch. Ihr seid alle eingeladen!"]] }
      ]
    }
  };

  /* ================= 4 · Alles unter Kontrolle ================= */
  function plan(kreuze, haken, mehr) {
    var z = ["7 Uhr: Croissants", "8 Uhr: Tische polieren", "9 Uhr: Speisekarte", "10 Uhr: Alles perfekt!"];
    return Object.assign({ art: "plan", titel: "Mein perfekter Tag", zeilen: z.map(function (t, i) { return [t, kreuze[i], haken[i]]; }) }, mehr || {});
  }
  var kontrolle = {
    id: "alles-unter-kontrolle", wer: "gs", musik: "marsch",
    titel: "Alles unter Kontrolle",
    kurz: "Gold Standard plant den perfekten Tag. Seine Freunde haben andere Pläne.",
    poster: { bg: "gs/ort-cafe", fig: ["gs/gs-notiz"] },
    enden: { a: "Der Plan der Freunde", b: "Ganz ohne Plan" },
    szenen: {
      start: [
        { bg: "gs/ort-cafe", licht: "morgen",
          fig: [F("gs", "gs/gs-notiz", 0.36, { h: 0.52 })],
          mal: [plan([], [bei(1, 1.5)], { ein: bei(1, 0) })],
          sag: [["*", "Sechs Uhr morgens. Gold Standard hat einen Plan."],
                ["gs", "Croissants um sieben. Tische um acht. Um zehn ist alles perfekt."],
                ["gs", "Heute geht nichts schief. Gar nichts!", { pose: GS + "2", hop: 0 }]] },
        { bg: "gs/ort-cafe", licht: "morgen",
          fig: [F("gs", "gs/gs-notiz", 0.22, { h: 0.52 }), F("bb", BB + "0", 0.58, { von: -0.25, geh: BBGEH, gehD: 2.2 })],
          dinge: [D("gs/dinge/st-tisch-klein", 0.82, 0.96, 0.26, { z: -1 })],
          mal: [plan([null, bei(1, 1.2)], [-1]), { art: "pfuetze", x: 0.72, y: 0.97, t: bei(1, 0.3), d: 1.2, hinten: true }],
          sag: [["bb", "Guten Morgen! Ich helfe dir heute!", { t: 2.2 }],
                ["bb", "Ups. Der Tisch war schon poliert, oder?", { pose: BB + "3", fx: [{ art: "kaffee", t: 0, d: 0.8, x: 0.66, y: 0.7, n: 8, r: 0.08 }] }],
                ["gs", "Er war poliert.", { pose: GS + "3" }]] },
        { bg: "gs/ort-cafe", licht: "morgen", bgx: 0.3,
          fig: [F("gs", GS + "0", 0.15, { h: 0.46 }), F("dv", "dv/dv-sprueht", 0.48, { h: 0.42 })],
          dinge: [D("gs/dinge/deko-tafel", 0.8, 0.96, 0.4, { extra: [{ art: "kritzel", t: bei(0, 0.2), d: 3 }] })],
          mal: [plan([null, -1, bei(1, 0.8)], [-1])],
          sag: [["dv", "Deine Speisekarte war so grau. Jetzt ist sie ein Regenbogen!", { ton: "spray" }],
                ["gs", "Die Speisekarte … stand nicht im Plan.", { pose: GS + "3" }]] },
        { bg: "gs/ort-cafe", licht: "morgen", bgx: 0.6,
          fig: [F("gs", GS + "3", 0.42, { h: 0.5 }),
                F("cc", "cc/churro-wirbel", -0.25, { wege: [[0.3, 3.2, 1.3, null, 1]], h: 0.5 }),
                F("cn", "dv/cn-lupe", 0.82, { ein: bei(1, -0.6), sanft: true, h: 0.48, f: true })],
          fx: [{ art: "noten", an: "cc", dy: 0.9, t: 0.3, d: 3.2, n: 8, r: 0.14 }],
          mal: [plan([null, -1, -1, bei(1, 2)], [-1])],
          sag: [["cc", "Musik am Morgen ist gut für den Teig, Darling!", { t: 0.6, art: "ruf" }],
                ["cn", "Hier fehlt ein Croissant. Niemand verlässt das Café!"]] },
        { bg: "gs/ort-cafe", licht: "morgen", kamera: { z: [1, 1.25], x: 0.5, y: 0.6, d: 3 },
          fig: [F("gs", GS + "3", 0.5, { h: 0.52, wackel: [[0.4, 0.6, 0.4]] })],
          mal: [plan([null, -1, -1, -1], [-1])],
          sag: [["gs", "Das ist alles nicht in meinem Plan."]],
          wahl: { frage: "Was soll Gold Standard tun?", opt: [["a", "Den Plan retten, egal wie"], ["b", "Den Plan loslassen und mitmachen"]] } }
      ],
      a: [
        { bg: "gs/ort-cafe", licht: "morgen", d: 8,
          fig: [F("gs", GSGEH, 0.15, { h: 0.48, wege: [[0.6, 1, 0.85, null, 1], [1.8, 1, 0.15, null, 1], [3, 1, 0.85, null, 1], [4.2, 1, 0.15, null, 1], [5.4, 1, 0.5, null, 1]],
                                         dreh: [[1.8, true], [3, false], [4.2, true], [5.4, false]], takt: { bilder: [GSGEH, "gs/gs-gehen-vorn"], p: 0.3, von: 0.6, bis: 6.4 }, posen: [[6.4, GS + "3"]] })],
          fx: [{ art: "sterne", t: 0.6, d: 5.5, an: "gs", dy: 0.6, n: 18, r: 0.12 }],
          sag: [["*", "Gold Standard poliert, sortiert, putzt und rennt."],
                ["gs", "Tisch! Tafel! Croissant! Tisch!", { art: "ruf" }]] },
        { bg: "gs/ort-cafe", licht: "morgen",
          fig: [F("gs", GS + "3", 0.5, { h: 0.48 }), F("sh", "sh/traegt", 0.17, { von: -0.2, geh: "sh/geht-seite", gehD: 1.8, h: 0.44 }), F("bb", BB + "1", 0.84, { h: 0.46 })],
          dinge: [D("gs/dinge/kuchen", 0.68, 0.97, 0.12, { ein: bei(2, 0.4) })],
          mal: [{ art: "plan", titel: "Plan für Gold Standard", ecke: "links", ein: bei(1, 0), zeilen: [["1. Hinsetzen", null, bei(2, 0.3)], ["2. Kuchen essen", null, bei(2, 2.5)], ["3. Lachen", null, bei(3, 0.5)]] }],
          sag: [["*", "Um zehn Uhr …"],
                ["sh", "Gold Standard? Wir haben auch einen Plan gemacht. Für dich."],
                ["bb", "Punkt eins: Du setzt dich hin. Punkt zwei: Du isst ein Stück Kuchen."],
                ["gs", "Das … ist der beste Plan, den ich je gesehen habe.", { pose: GS + "2", hop: 0, fx: [{ art: "herzen", t: 0.4, d: 3, x: 0.5, y: 0.55, n: 8, r: 0.18 }] }]] }
      ],
      b: [
        { bg: "gs/ort-cafe", licht: "morgen",
          fig: [F("gs", GS + "1", 0.4, { h: 0.5 }), F("cc", "cc/churro-offen", 0.8, { von: 1.25, geh: "churro-gehen", vonT: 3.5, gehD: 1.5, h: 0.5 })],
          mal: [plan([null, -1, -1, -1], [-1], { weg: bei(0, 0.6) })],
          fx: [{ art: "konfetti", t: bei(1, 0), d: 4, n: 14 }],
          sag: [["gs", "Ach, was soll's! Heute machen wir es ohne Plan!", { pose: GS + "2", hop: 0.2, ton: "tusch" }],
                ["cc", "Darling! Endlich!", { art: "ruf", hop: 0 }]] },
        { bg: "gs/ort-cafe", licht: "morgen",
          fig: [F("cc", "cc/churro-wirbel", 0.12, { h: 0.46, takt: { bilder: ["cc/churro-wirbel", "cc/churro-dip", "cc/churro-sprung"], p: 0.8 } }),
                F("gs", GS + "2", 0.37, { h: 0.48, hops: [0.6, 1.6, 2.6] }),
                F("bb", "cc/biscoff-tanzt", 0.62, { h: 0.46 }),
                F("cn", "dv/cn-zwinkert", 0.87, { h: 0.46 })],
          fx: [{ art: "noten", t: 0.3, d: 12, x: 0.5, y: 0.45, n: 18, r: 0.3 }, { art: "konfetti", t: 0, d: 6, n: 10 }],
          sag: [["cn", "Übrigens: Das Croissant hat Biscoff gegessen."],
                ["bb", "Ich habe es nur getestet. Für den Plan!"],
                ["gs", "Heute ist das egal. Das ist der beste Tag, den ich nie geplant habe!", { pose: GS + "1" }]] }
      ]
    }
  };

  /* ================= 5 · Die richtigen Worte ================= */
  var worte = {
    id: "die-richtigen-worte", wer: "sh", musik: "romantisch",
    titel: "Die richtigen Worte",
    kurz: "Sweetheart möchte Charming Churro etwas Schönes sagen. Wenn er nur wüsste, was.",
    poster: { bg: "sh/ort-zimmer", bgx: 0.5, fig: ["sh/herz"] },
    enden: { a: "Zwölf Strophen", b: "Ein Bild voller Herz", c: "Ehrliche Worte" },
    szenen: {
      start: [
        { bg: "sh/ort-zimmer",
          fig: [F("sh", "sh/steht", 0.45, { h: 0.48 })],
          sag: [["*", "Sweetheart möchte Charming Churro heute etwas Schönes sagen. Er übt."],
                ["sh", "Charming Churro, du bist … du bist …", { pose: "sh/spricht" }],
                ["sh", "… sehr rund.", { pose: "sh/erroetet" }],
                ["sh", "Nein! So geht das nicht.", { pose: "sh/besorgt" }]] },
        { bg: "sh/ort-zimmer",
          fig: [F("sh", "sh/denkt", 0.46, { h: 0.48 }),
                F("dv", "dv/dv-idee", 0.84, { von: 1.2, geh: "dv/dv-geht", gehD: 1.6, h: 0.48 }),
                F("bb", BB + "1", 0.13, { von: -0.25, geh: BBGEH, vonT: bei(0, 2), gehD: 1.6, h: 0.44 })],
          sag: [["dv", "Sag es mit Farbe! Ein Bild sagt mehr als tausend Worte.", { t: 1.7 }],
                ["bb", "Oder schreib ein Gedicht. Gedichte gehen immer. Glaube ich."],
                ["sh", "Ein Bild? Ein Gedicht? Oder einfach sagen, was ich fühle?", { art: "denk" }]],
          wahl: { frage: "Was soll Sweetheart tun?", opt: [["a", "Ein langes Gedicht schreiben"], ["b", "Ein Bild für Churro malen"], ["c", "Einfach sagen, was er fühlt"]] } }
      ],
      a: [
        { bg: "cc/ort-backstage", bgx: 0.4,
          fig: [F("sh", "sh/spricht", 0.28, { h: 0.46 }), F("cc", "churro-stehen", 0.74, { h: 0.55 })],
          mal: [{ art: "rolle", x: 0.4, y: 0.7, ein: bei(0, 0.2), d: 9 }],
          sag: [["sh", "Liebe Charming Churro. Ein Gedicht. Strophe eins von zwölf …"],
                ["*", "Zwölf Strophen später …"],
                ["cc", "Darling, das war … sehr lang.", { pose: "cc/churro-puh" }],
                ["cc", "Und sehr süss.", { pose: "cc/churro-offen" }],
                ["sh", "Ich wollte nichts vergessen.", { pose: "sh/erroetet" }],
                ["cc", "Die schönste Zeile war die letzte.", { pose: "cc/churro-kusshand", fx: [{ art: "herzen", t: 0.3, d: 3, x: 0.7, y: 0.5, n: 8, r: 0.16 }] }],
                ["sh", "Die letzte Zeile war: Du bist mein Lieblingskeks.", { pose: "sh/herz" }]] }
      ],
      b: [
        { bg: "sh/ort-zimmer",
          fig: [F("sh", "dv/sh-pinsel", 0.33, { h: 0.5 }), F("dv", "dv/dv-palette", 0.88, { h: 0.48 })],
          dinge: [D("dv/staffelei", 0.62, 0.96, 0.44, { extra: [{ art: "herzbild", t: bei(1, 0.4), d: 2.5 }] })],
          fx: [{ art: "sterne", t: bei(1, 0.6), d: 1.2, x: 0.62, y: 0.6, n: 10, r: 0.12, bunt: true }],
          sag: [["dv", "Mehr Rot! Liebe braucht ganz viel Rot!"],
                ["sh", "Und ein bisschen Gold. Für ihre Schleife."],
                ["dv", "Das wird dein schönstes Bild!", { pose: "dv/dv-jubelt" }]] },
        { bg: "cc/ort-backstage", bgx: 0.4,
          fig: [F("sh", "sh/steht", 0.2, { h: 0.46 }), F("cc", CC + "0", 0.8, { h: 0.55 })],
          dinge: [D("dv/staffelei-herz", 0.5, 0.96, 0.44)],
          sag: [["cc", "Darling! Hast du das gemalt?", { pose: CC + "2" }],
                ["sh", "Mit ein bisschen Hilfe. Und ganz viel Herz.", { pose: "sh/erroetet" }],
                ["cc", "Das hängen wir in meine Garderobe. Gleich neben den Spiegel!", { pose: "churro-kuss", fx: [{ art: "herzen", t: 0.3, d: 3, x: 0.75, y: 0.5, n: 9, r: 0.16 }] }]] }
      ],
      c: [
        { bg: "cc/ort-backstage", bgx: 0.4, kamera: { z: [1, 1.12], x: 0.5, y: 0.6, t: 2, d: 6 },
          fig: [F("sh", "sh/mutig", 0.3, { h: 0.46 }), F("cc", "churro-stehen", 0.74, { h: 0.55 })],
          sag: [["*", "Sweetheart atmet ganz tief ein."],
                ["sh", "Churro … wenn du tanzt, vergesse ich, dass ich schüchtern bin.", { pose: "sh/herz" }],
                ["cc", "Oh, Darling. Das ist das Schönste, was mir je jemand gesagt hat.", { pose: CC + "3", fx: [{ art: "herzen", t: 0.3, d: 4, x: 0.6, y: 0.5, n: 12, r: 0.2 }] }],
                ["sh", "Wirklich? Ganz ohne Gedicht?", { pose: "sh/jubelt", hop: 0 }],
                ["cc", "Die schönsten Worte sind die ehrlichen.", { pose: "cc/churro-kusshand" }]] }
      ]
    }
  };

  /* ================= 6 · Das grosse Fest – Vorschau ================= */
  function einzeln(w, b, text, bgx, mehr) {
    return Object.assign({ bg: "dv/ort-festmauer", bgx: bgx, fig: [F(w, b, 0.5, { h: 0.56 })], sag: [[w, text, { t: 0.5 }]] }, mehr || {});
  }
  var fest = {
    id: "das-grosse-fest-vorschau", wer: "dv", musik: "fest",
    titel: "Das grosse Fest – Vorschau",
    kurz: "Die ganze Stadt bereitet ein riesiges Fest vor. Ein kleiner Vorgeschmack.",
    poster: { bg: "dv/ort-festmauer", bgx: 0.4, fig: ["dv/gs-pinsel", "dv/cc-pinsel"] },
    szenen: {
      start: [
        { bg: "dv/ort-festmauer", bgx: 0.45, d: 4.6,
          mal: [{ art: "titel", text: "Bald …", t: 0.6, y: 0.35 }],
          sag: [["*", "Bald in der Stadt der DARLINGS …"]] },
        einzeln("gs", "dv/gs-pinsel", "Ich habe alles organisiert: 40 Farbtöpfe. Alphabetisch sortiert.", 0.2),
        einzeln("dv", "dv/dv-sprueht", "Und ich male die grösste Wand der Stadt!", 0.5, { fx: [{ art: "spritzer", bleibt: true, t: 0.6, d: 2.5, x: 0.72, y: 0.4, n: 14, r: 0.16 }], ton: [[0.6, "spray"]] }),
        einzeln("cn", "dv/cn-pinsel", "Ich passe nur auf. Und male vielleicht ein ganz kleines bisschen mit.", 0.8),
        { bg: "cn/ort-werkstatt", bgx: 0.45,                  // Biscoff's surprise: the confetti cannon goes off a bit too early
          fig: [F("bb", "bb/biscoff-kurbelt", 0.68, { h: 0.5 })],
          dinge: [D("fest/konfetti-kanone", 0.27, 0.93, 0.44, { wackel: [[bei(1, 0), 0.7, 1]] })],
          sag: [["bb", "Und ich baue eine Überraschung für das Finale. Psst! Noch ein bisschen kurbeln …", { t: 0.5 }],
                ["bb", "PENG! … Ups. Das war nur die Probe.", { ton: "rums", fx: [{ art: "knall", t: 0, d: 2.6, x: 0.31, y: 0.6, n: 20, r: 0.1 }] }]] },
        einzeln("sh", "dv/sh-pinsel", "Ich male Herzen. Ganz viele Herzen.", 0.6, { fx: [{ art: "herzen", t: 0.8, d: 3, x: 0.55, y: 0.5, n: 8, r: 0.18 }] }),
        einzeln("cc", "dv/cc-pinsel", "Und ich tanze dazu, Darlings!", 0.7, { fx: [{ art: "noten", t: 0.6, d: 3, x: 0.5, y: 0.5, n: 8, r: 0.2 }] }),
        { bg: "dv/ort-festmauer", bgx: 0.45, d: 10,
          mal: [{ art: "wandbild", x0: 0.08, x1: 0.92, y0: 0.3, y1: 0.68, t: 0.3, d: 3, hinten: true },
                { art: "titel", text: "Das grosse Fest", unter: "Bald in der DARLINGS World", t: 4, y: 0.11 }],
          fig: [F("gs", "dv/gs-pinsel", 0.08, { h: 0.4 }), F("dv", "dv/dv-jubelt", 0.25, { h: 0.42 }), F("cn", "dv/cn-pinsel", 0.42, { h: 0.44 }),
                F("bb", "dv/bb-pinsel", 0.59, { h: 0.4 }), F("sh", "dv/sh-pinsel", 0.76, { h: 0.4 }), F("cc", "dv/cc-pinsel", 0.93, { h: 0.42 })],
          fx: [{ art: "konfetti", t: 3.5, d: 5, n: 16 }],
          ton: [[4, "tusch"]] }
      ]
    }
  };

  window.KinoFilme = [kaffee, kunst, dienstag, kontrolle, worte, fest];
})();
