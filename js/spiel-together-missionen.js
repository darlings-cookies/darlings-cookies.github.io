/* =====================================================================
   DARLINGS Together – the story: «Nach dem Sturm»

   A storm has blown through the town in the night. Tonight is the
   Lichterabend on the Festplatz, and by then everything has to be good
   again. Five places need help, and every DARLING can solve every
   problem: each in their own way. The last mission needs all six.

   Every mission: id, titel, ort, raum (painted room), karte (spot on the
   town map, 1254 × 1254), problem, and wege: one way per DARLING with
   start (what they say first), kurz (one line for the book of ways) and
   cfg (the settings of their ability, see spiel-together-faehigkeiten.js).
   ===================================================================== */
(function () {
  "use strict";

  var TG = window.TG;

  TG.MISSIONEN = [
    /* ---------------------------------------------------------------- 1 */
    {
      id: "steg", titel: "Der kaputte Steg", ort: "An der Limmat", raum: "spiel/sh/ort-steg-fluss.webp", karte: [141, 337],
      problem: "Der Sturm hat Bretter aus dem kleinen Holzsteg über die Limmat gerissen. Ohne Steg kommt heute niemand vom Markt zum Festplatz.",
      wege: {
        gs: {
          start: "«Keine Panik. Ich mache eine Liste. Jeder bekommt die Aufgabe, die er am besten kann.»",
          kurz: "verteilt die Arbeit an die Richtigen, und alle reparieren den Steg zusammen.",
          cfg: {
            intro: "Wer kann was am besten? Wähl mit ← → einen Freund und gib ihm mit der Leertaste die Aufgabe.",
            helfer: ["dv", "bb", "cc"],
            aufgaben: [
              { t: "Die neuen Bretter wetterfest anmalen", ding: "pinsel", zu: "dv" },
              { t: "Hammer und Nägel aus der Werkstatt holen", ding: "hammer", zu: "bb" },
              { t: "Die Wartenden mit einem Lied aufmuntern", ding: "note", zu: "cc" },
              { t: "Ein Seil als Geländer spannen", ding: "seil", zu: "bb" },
              { t: "Ein Schild malen: «Frisch repariert!»", ding: "tafel", zu: "dv" },
              { t: "Den Takt angeben, damit alle gleichzeitig tragen: hau ruck!", ding: "brett", zu: "cc" }
            ],
            ende: "Gold Standard hat jedem die passende Aufgabe gegeben. Zusammen ist der Steg im Nu repariert, und er sieht sogar schöner aus als vorher."
          }
        },
        dv: {
          start: "«Bretter? Ich sehe hier alte Kulissenwände. Die verwandle ich in eine Brücke!»",
          kurz: "verwandelt alte Kulissenwände in eine kunterbunte Brücke.",
          cfg: {
            intro: "Mal die Brücke aus! Bewege den Pinsel mit den Pfeiltasten und halte die Leertaste gedrückt. Wenn alles bunt ist, wird die Brücke echt.",
            form: "bruecke",
            ende: "Aus alten Kulissenwänden ist eine kunterbunte Brücke geworden. Stabil. Und wunderschön. Die Leute bleiben stehen und machen Fotos."
          }
        },
        cn: {
          start: "«Es gibt immer einen zweiten Weg. Man muss ihn nur finden.»",
          kurz: "findet einen vergessenen Uferweg mit Trittsteinen.",
          cfg: {
            intro: "Leuchte mit der Lampe herum (Pfeiltasten). Wo es glitzert, liegt eine Spur. Drück dort die Leertaste.",
            bild: true,     // the spots sit on the painting: bench, path, bridge pier, stepping stones
            spuren: [
              { x: 0.23, y: 0.84, ding: "fuss", t: "Nasse Fussspuren. Jemand ist hier über Steine gegangen. Aber wo?" },
              { x: 0.17, y: 0.63, ding: "zettel", t: "Ein alter Stadtplan auf der Bank: «Uferweg mit Trittsteinen, gleich neben dem Steg.»" },
              { x: 0.48, y: 0.64, ding: "feder", t: "Eine weisse Schwanenfeder am Brückenpfeiler. Die Schwäne wissen, wo das Wasser seicht ist." }
            ],
            zielHinweis: "Das war die letzte Spur! Sie führt zum Wasser, zu dem goldenen Leuchten. Geh hin und drück die Leertaste.",
            ziel: { x: 0.655, y: 0.765, ding: null, t: "Da sind sie: alte Trittsteine im Bach! Das ist der vergessene Uferweg." },
            ende: "Choc Noir hat den vergessenen Uferweg entdeckt. Über die Trittsteine kommen alle trockenen Fusses ans andere Ufer."
          }
        },
        bb: {
          start: "«Ich hab eine Idee! Eine etwas verrückte Idee. Die beste Sorte!»",
          kurz: "baut eine Seilbahn aus Seil, Rad und Hocker.",
          cfg: {
            intro: "Biscoff braucht drei Teile: etwas zum Ziehen, etwas, das rollt, und etwas zum Draufsitzen. Wähl mit den Pfeiltasten, bau mit der Leertaste ein.",
            maschine: "Seilbahn-o-Mat",
            teile: [
              { n: "Seil", ding: "seil", ok: true },
              { n: "Croissant", ding: "croissant", ok: false, quatsch: "Pffft! Die Maschine niest Krümel. Das Croissant rollt leider nicht weit." },
              { n: "Rad", ding: "rad", ok: true },
              { n: "Lichterkette", ding: "lichterkette", ok: false, quatsch: "Bling! Jetzt leuchtet die Maschine. Aber fahren tut sie nicht." },
              { n: "Hocker", ding: "hocker", ok: true },
              { n: "Schwamm", ding: "schwamm", ok: false, quatsch: "Quietsch! Der Schwamm saugt Limmatwasser auf und wird schwer wie ein Stein." }
            ],
            ende: "Mit dem Seilbahn-o-Mat schweben alle über die Limmat. Biscoff ist selbst ein bisschen überrascht, dass er funktioniert."
          }
        },
        sh: {
          start: "«Da sitzt Biscoff ganz allein am Ufer. Ich glaube, er ist traurig.»",
          kurz: "hört dem traurigen Biscoff zu, bis er sich an sein altes Floss erinnert.",
          cfg: {
            intro: "Biscoff ist traurig. Hör ihm zu und wähl mit ↑ ↓, was Sweetheart sagt. Leertaste: sagen.",
            partner: "bb",
            runden: [
              { sagt: "Das ist alles meine Schuld. Ich hab gestern meinen Drachen am Steg festgebunden …", mood: "traurig",
                optionen: [
                  { t: "Ja, das war wirklich nicht schlau.", gut: false, antwort: "… (Biscoff schaut noch trauriger in seine Tasse.)", mood: "traurig" },
                  { t: "Oh nein. Magst du mir erzählen, was passiert ist?", gut: true, antwort: "Der Sturm hat am Drachen gezogen und … krrrk. Und jetzt sind alle sauer auf mich.", mood: "denkt" },
                  { t: "Komm, wir holen uns erst mal einen Kakao!", gut: false, antwort: "Ich hab gerade keinen Hunger. Nicht mal auf Kakao.", mood: "traurig" }
                ] },
              { sagt: "Gold Standard hat schon drei Listen geschrieben. Und ich steh nur im Weg.", mood: "traurig",
                optionen: [
                  { t: "Das fühlt sich bestimmt doof an. Was würdest du denn gern tun?", gut: true, antwort: "Ich … ich würde gern helfen. Ich hab da so ein altes Floss in der Werkstatt …", mood: "denkt" },
                  { t: "Dann geh doch einfach nach Hause.", gut: false, antwort: "Siehst du. Mich braucht keiner.", mood: "traurig" },
                  { t: "Listen sind langweilig. Schau mal, ein Vogel!", gut: false, antwort: "Hm. Ein Vogel. Toll.", mood: "traurig" }
                ] },
              { sagt: "Aber was, wenn das Floss auch kaputtgeht? Dann bin ich wieder schuld.", mood: "denkt",
                optionen: [
                  { t: "Ach, das geht schon nicht kaputt.", gut: false, antwort: "Das hab ich über den Steg auch gedacht.", mood: "traurig" },
                  { t: "Vielleicht sollte das lieber jemand anderes machen.", gut: false, antwort: "Ja. Wahrscheinlich hast du recht.", mood: "traurig" },
                  { t: "Wenn etwas schiefgeht, finden wir zusammen eine Lösung.", gut: true, antwort: "Zusammen? … Okay. Zusammen!", mood: "lacht" }
                ] }
            ],
            einsicht: "«Mein altes Floss! Wir ziehen es mit einem Seil von Ufer zu Ufer. Dann kommt jeder über die Limmat!»",
            ende: "Weil Sweetheart zugehört hat, hat Biscoff wieder Mut. Sein altes Floss bringt alle sicher über die Limmat, und Biscoff strahlt."
          }
        },
        cc: {
          start: "«Trittsteine im Wasser? Darling, das ist eine Choreografie!»",
          kurz: "führt alle im Takt über die Trittsteine, ohne dass jemand nass wird.",
          cfg: {
            intro: "Hüpf im Takt! Wenn ein Pfeil die Linie unten erreicht, drück die gleiche Pfeiltaste. Beim Stern: Leertaste für die Pose.",
            bpm: 96, muster: "L.R.L.R.U.U.D.D.L...R...LRLR....U.D.U.D...P",
            ende: "Im Takt hüpfen alle über die Trittsteine: links, rechts, links. Niemand fällt ins Wasser, und alle lachen."
          }
        }
      }
    },

    /* ---------------------------------------------------------------- 2 */
    {
      id: "cafe", titel: "Das Café ohne Strom", ort: "Gold Standards Café", raum: "spiel/gs/ort-cafe.webp", karte: [846, 188],
      problem: "Im Café ist der Strom weg. Der Ofen bleibt kalt, und draussen warten schon die ersten hungrigen Gäste.",
      wege: {
        gs: {
          start: "«Erst die Gäste, dann der Ofen. Schritt für Schritt.»",
          kurz: "teilt Suche, Reparatur und Gäste-Betreuung klug auf.",
          cfg: {
            intro: "Gold Standard verteilt die Aufgaben. Wähl mit ← → einen Freund und gib ihm mit der Leertaste die Aufgabe.",
            helfer: ["cn", "bb", "sh"],
            aufgaben: [
              { t: "Herausfinden, warum der Strom weg ist", ding: "lupe", zu: "cn" },
              { t: "Den wartenden Gästen zuhören und sie trösten", ding: "herz", zu: "sh" },
              { t: "Den alten Sicherungskasten reparieren", ding: "schalter", zu: "bb" },
              { t: "Nachschauen, wer heute Nacht im Keller war", ding: "fuss", zu: "cn" },
              { t: "Einen Ersatz-Ofen zusammenschrauben", ding: "zahnrad", zu: "bb" },
              { t: "Für jeden Gast ein liebes Wort finden", ding: "tasse", zu: "sh" }
            ],
            ende: "Choc Noir findet den Fehler, Biscoff repariert ihn, und Sweetheart sorgt dafür, dass sich jeder Gast willkommen fühlt. Der Ofen läuft wieder."
          }
        },
        dv: {
          start: "«Kein Strom? Dann gibt es eben ein Picknick auf der Terrasse! Ich male das Schild.»",
          kurz: "verwandelt das Café in ein Sonnen-Picknick mit einem knallbunten Schild.",
          cfg: {
            intro: "Mal das Schild aus! Pfeiltasten bewegen den Pinsel, die Leertaste halten zum Malen.",
            form: "schild", schrift: "Picknick!",
            ende: "Aus dem Café wird ein Picknick auf der Terrasse: kalte Köstlichkeiten, warme Sonne. Die Gäste sind begeistert und wollen das jetzt jede Woche."
          }
        },
        cn: {
          start: "«Strom verschwindet nicht einfach. Jemand oder etwas war hier.»",
          kurz: "folgt den Spuren zum versteckten Sicherungskasten.",
          cfg: {
            intro: "Leuchte mit der Lampe herum (Pfeiltasten). Wo es glitzert, liegt eine Spur. Drück dort die Leertaste.",
            spuren: [
              { x: 0.22, y: 0.7, ding: "kabel", t: "Ein angeknabbertes Kabel. War hier etwa eine Maus?" },
              { x: 0.7, y: 0.82, ding: "fuss", t: "Winzige Pfotenspuren im Mehl. Sie führen nach hinten." },
              { x: 0.83, y: 0.36, ding: "zettel", t: "Ein Zettel an der Tür: «Keller. Sicherungskasten.»" }
            ],
            // the last step happens down in the cellar, in the dark
            zielRaum: "spiel/gs/ort-keller.webp",
            zielHinweis: "Das war die letzte Spur! Ab in den dunklen Keller. Leuchte zum Sicherungskasten und drück die Leertaste.",
            ziel: { bild: true, x: 0.737, y: 0.373, ding: null, t: "Der Sicherungskasten! Ein Schalter ist heruntergesprungen. Klick, und das Licht geht an." },
            ende: "Choc Noir hat den Sicherungskasten gefunden. Ein Klick, und der Ofen heizt wieder. Die kleine Maus bekommt ein Stück Käse und ein neues Zuhause."
          }
        },
        bb: {
          start: "«Kein Strom? Dann machen wir eben welchen!»",
          kurz: "baut einen Strampel-Ofen, der mit Fahrrad-Strom heizt.",
          cfg: {
            intro: "Biscoff braucht: etwas zum Treten, etwas, das Strom macht, und etwas, das heiss wird. Wähl mit den Pfeiltasten, bau mit der Leertaste ein.",
            maschine: "Strampel-Ofen",
            teile: [
              { n: "Regenschirm", ding: "schirm", ok: false, quatsch: "Plopp! Der Schirm geht auf. Schön, aber nicht warm." },
              { n: "Fahrrad", ding: "fahrrad", ok: true },
              { n: "Limonade", ding: "limonade", ok: false, quatsch: "Blubb! Die Maschine trinkt die Limonade aus und rülpst." },
              { n: "Dynamo", ding: "blitz", ok: true },
              { n: "Lichterkette", ding: "lichterkette", ok: false, quatsch: "Blinki-blinki! Hübsch, aber der Ofen bleibt kalt." },
              { n: "Kochplatte", ding: "platte", ok: true }
            ],
            ende: "Biscoff strampelt, der Dynamo surrt, und die Kochplatte wird heiss. Die ersten Pancakes brutzeln, und die Gäste klatschen."
          }
        },
        sh: {
          start: "«Gold Standard läuft im Kreis. So habe ich ihn noch nie gesehen.»",
          kurz: "beruhigt Gold Standard, bis er selbst die Idee mit dem kalten Buffet hat.",
          cfg: {
            intro: "Gold Standard ist ganz aufgeregt. Hör ihm zu und wähl mit ↑ ↓, was Sweetheart sagt. Leertaste: sagen.",
            partner: "gs",
            runden: [
              { sagt: "Kein Strom! Kein Ofen! Und die Gäste warten! Das ist eine Katastrophe!", mood: "traurig",
                optionen: [
                  { t: "Das klingt nach ganz viel auf einmal. Atme erst mal tief durch.", gut: true, antwort: "Tief … durchatmen. Okay. … Okay. Danke.", mood: "froh" },
                  { t: "Ist doch nicht so schlimm.", gut: false, antwort: "Nicht so schlimm?! Mein Café ist DUNKEL!", mood: "traurig" },
                  { t: "Mach doch einfach morgen auf.", gut: false, antwort: "Morgen? Die Gäste sind HEUTE hier!", mood: "traurig" }
                ] },
              { sagt: "Ich wollte doch, dass heute alles perfekt ist.", mood: "denkt",
                optionen: [
                  { t: "Perfekt gibt es nicht.", gut: false, antwort: "Hmpf. Das sagt Biscoff auch immer.", mood: "denkt" },
                  { t: "Soll ich die Gäste wegschicken?", gut: false, antwort: "Nein! Bloss nicht!", mood: "traurig" },
                  { t: "Was ist dir am wichtigsten, wenn die Gäste kommen?", gut: true, antwort: "Am wichtigsten? Dass sie sich wohlfühlen. Und dass niemand hungrig geht.", mood: "froh" }
                ] },
              { sagt: "Aber ohne Ofen kann ich nichts backen …", mood: "denkt",
                optionen: [
                  { t: "Gibt es etwas, das du ohne Ofen machen kannst?", gut: true, antwort: "Ohne Ofen … Croissants von gestern, Früchte, Limonade … ein kaltes Frühstück!", mood: "lacht" },
                  { t: "Dann gibt es halt nichts.", gut: false, antwort: "Das geht nicht! Nicht in MEINEM Café!", mood: "traurig" },
                  { t: "Dann backen wir eben in der Sonne!", gut: false, antwort: "Kekse in der Sonne? Das dauert bis Weihnachten.", mood: "denkt" }
                ] }
            ],
            einsicht: "«Ein kaltes Frühstücks-Buffet! Die Gäste werden satt, und ich habe Zeit, bis der Strom zurück ist. Danke, Sweetheart.»",
            ende: "Gold Standard hat sich beruhigt und ein kaltes Frühstücks-Buffet aufgebaut. Alle Gäste sind glücklich, und Gold Standard ist es auch."
          }
        },
        cc: {
          start: "«Die Gäste warten? Dann bekommen sie eine Show, bis der Ofen wieder läuft!»",
          kurz: "unterhält die wartenden Gäste mit einer Tanz-Show.",
          cfg: {
            intro: "Tanz zwischen den Tischen! Drück die Pfeiltaste, wenn der Pfeil die Linie unten erreicht. Beim Stern: Leertaste.",
            bpm: 100, muster: "U.U.D.D.L.R.L.R...LL..RR..U.D.LRUD....P",
            ende: "Charming Churro tanzt zwischen den Tischen, und die Gäste klatschen im Takt. Bis der Strom zurück ist, hat niemand mehr Lust zu meckern."
          }
        }
      }
    },

    /* ---------------------------------------------------------------- 3 */
    {
      id: "theater", titel: "Der Vorhang klemmt", ort: "Im Theater", raum: "spiel/sh/ort-theater.webp", karte: [792, 533],
      problem: "Heute Nachmittag gibt es im Theater eine Vorstellung für die Kleinen. Aber der Sturm hat den Vorhang verklemmt. Er geht nicht mehr auf.",
      wege: {
        gs: {
          start: "«Eine Vorstellung ohne Vorhang? Nicht mit mir. Wir brauchen einen Plan.»",
          kurz: "stellt eine Reparatur-Mannschaft mit genauem Plan zusammen.",
          cfg: {
            intro: "Wer kann was am besten? Wähl mit ← → einen Freund und gib ihm mit der Leertaste die Aufgabe.",
            helfer: ["cn", "bb", "dv"],
            aufgaben: [
              { t: "Herausfinden, wo der Vorhang klemmt", ding: "lupe", zu: "cn" },
              { t: "Eine Kurbel für den Vorhang bauen", ding: "zahnrad", zu: "bb" },
              { t: "Die nasse Kulisse neu bemalen", ding: "pinsel", zu: "dv" },
              { t: "Den Dachboden nach losen Seilen absuchen", ding: "seil", zu: "cn" },
              { t: "Die Seilrolle ölen und festschrauben", ding: "hammer", zu: "bb" },
              { t: "Bunte Plakate für die Vorstellung malen", ding: "palette", zu: "dv" }
            ],
            ende: "Choc Noir findet die Stelle, Biscoff baut eine Kurbel, Dough Vinci macht die Kulisse wieder schön. Vorhang auf, genau nach Plan!"
          }
        },
        dv: {
          start: "«Ohne Vorhang? Dann wird die Bühne selbst zum Bild! Ich male eine Kulisse, so schön, dass niemand einen Vorhang vermisst.»",
          kurz: "malt eine Kulisse, so schön, dass niemand den Vorhang vermisst.",
          cfg: {
            intro: "Mal die Kulisse aus: Himmel, Sonne, Hügel und ein kleines Haus. Pfeiltasten bewegen den Pinsel, Leertaste halten zum Malen.",
            form: "kulisse",
            ende: "Die Bühne strahlt mit Hügeln und Sonne. Ganz ohne Vorhang sieht sie aus wie ein Bilderbuch, und die Kinder rufen «Ooooh!»"
          }
        },
        cn: {
          start: "«Ein Vorhang klemmt nicht ohne Grund.»",
          kurz: "findet die geheime Treppe zum verhedderten Seil.",
          cfg: {
            intro: "Leuchte mit der Lampe herum (Pfeiltasten). Wo es glitzert, liegt eine Spur. Drück dort die Leertaste.",
            spuren: [
              { x: 0.2, y: 0.4, ding: "brett", t: "Ein abgebrochener Ast. Der Sturm hat ihn durchs Fenster geweht." },
              { x: 0.62, y: 0.25, ding: "seil", t: "Da oben: Das Vorhangseil hat sich um den Ast gewickelt." },
              { x: 0.84, y: 0.75, ding: "schluessel", t: "Ein Schlüssel mit dem Schild «Schnürboden». Da muss eine Tür sein." }
            ],
            ziel: { x: 0.08, y: 0.72, ding: "tor", t: "Eine schmale Tür! Dahinter führt eine geheime Treppe hinauf zum Seil." },
            ende: "Über die geheime Treppe kommt Choc Noir zum Seil und wickelt es los. Der Vorhang gleitet auf, und niemand hat ihn dabei gesehen. Natürlich."
          }
        },
        bb: {
          start: "«Ein klemmender Vorhang? Das ist doch nur ein Rätsel aus Seil und Zahnrädern!»",
          kurz: "baut einen ratternden Vorhang-Hochzieh-Turm.",
          cfg: {
            intro: "Biscoff braucht: etwas zum Drehen, etwas zum Ziehen und etwas, auf dem man hoch hinauf kommt. Wähl mit den Pfeiltasten, bau mit der Leertaste ein.",
            maschine: "Vorhang-Hochzieher",
            teile: [
              { n: "Zahnrad", ding: "zahnrad", ok: true },
              { n: "Schwamm", ding: "schwamm", ok: false, quatsch: "Quietsch! Der Schwamm dreht sich nicht. Er saugt nur." },
              { n: "Leiter", ding: "leiter", ok: true },
              { n: "Kuchen", ding: "kuchen", ok: false, quatsch: "Mjam. Die Maschine hat den Kuchen gegessen. Der Vorhang klemmt immer noch." },
              { n: "Seil", ding: "seil", ok: true },
              { n: "Farbpalette", ding: "palette", ok: false, quatsch: "Platsch! Jetzt ist der Vorhang bunt. Aber immer noch zu." }
            ],
            ende: "Der Vorhang-Hochzieher rattert, das Zahnrad dreht, und hoch geht der Vorhang! Die Kinder halten das für einen Teil der Show."
          }
        },
        sh: {
          start: "«Charming Churro sitzt hinter der Bühne. Sie sieht gar nicht glücklich aus.»",
          kurz: "macht Churro Mut, bis sie die Idee hat, ohne Vorhang zu spielen.",
          cfg: {
            intro: "Charming Churro hat Lampenfieber. Hör ihr zu und wähl mit ↑ ↓, was Sweetheart sagt. Leertaste: sagen.",
            partner: "cc",
            runden: [
              { sagt: "Darling … ich glaube, der klemmende Vorhang ist ein Zeichen. Vielleicht sollte die Vorstellung heute ausfallen.", mood: "traurig",
                optionen: [
                  { t: "Super, dann haben wir alle frei!", gut: false, antwort: "Frei? Aber die Kinder freuen sich doch so …", mood: "traurig" },
                  { t: "Du klingst nervös. Ist noch etwas anderes los?", gut: true, antwort: "Nervös? Ich? … Ein bisschen. Heute kommen so viele Kinder.", mood: "denkt" },
                  { t: "Ein Zeichen? So ein Quatsch.", gut: false, antwort: "Hm. Danke für dein Verständnis.", mood: "traurig" }
                ] },
              { sagt: "Was, wenn ich einen Fehler mache und alle lachen?", mood: "traurig",
                optionen: [
                  { t: "Dann lachen sie halt.", gut: false, antwort: "Siehst du! Genau davor habe ich Angst.", mood: "traurig" },
                  { t: "Du machst bestimmt keine Fehler.", gut: false, antwort: "Doch. Ich bin auch nur ein Churro.", mood: "denkt" },
                  { t: "Darf ich dir sagen, was ich an deinen Auftritten mag?", gut: true, antwort: "… Ja. Bitte.", mood: "denkt" }
                ] },
              { sagt: "Und? Was magst du daran?", mood: "denkt",
                optionen: [
                  { t: "Dass man sieht, wie viel Freude du hast. Mit oder ohne Vorhang.", gut: true, antwort: "Mit oder ohne Vorhang … Moment mal!", mood: "lacht" },
                  { t: "Dein Kostüm.", gut: false, antwort: "Nur das Kostüm?", mood: "traurig" },
                  { t: "Dass es immer schnell vorbei ist.", gut: false, antwort: "Wie bitte?!", mood: "denkt" }
                ] }
            ],
            einsicht: "«Wir spielen einfach ohne Vorhang! Die Kinder dürfen sehen, wie wir uns vorbereiten. Das wird die lustigste Vorstellung überhaupt!»",
            ende: "Charming Churro hat ihren Mut wiedergefunden. Die Vorstellung findet statt, ganz ohne Vorhang, und die Kinder lieben es."
          }
        },
        cc: {
          start: "«Der Vorhang klemmt? Dann tanze ich eben davor. Vorhang hin oder her!»",
          kurz: "tanzt so mitreissend, dass das Klatschen den Vorhang losrüttelt.",
          cfg: {
            intro: "Tanz vor dem Vorhang! Drück die Pfeiltaste, wenn der Pfeil die Linie unten erreicht. Beim Stern: Leertaste.",
            bpm: 92, muster: "L.D.U.R...R.U.D.L...LRLR..UDUD....L.R.P",
            ende: "Charming Churro tanzt vor dem geschlossenen Vorhang, und die Kinder klatschen im Takt. Beim letzten Schlag rüttelt das Klatschen den Vorhang los!"
          }
        }
      }
    },

    /* ---------------------------------------------------------------- 4 */
    {
      id: "museum", titel: "Chaos im Museum", ort: "Im Kunstmuseum", raum: "spiel/dv/ort-galerie.webp", karte: [353, 235],
      problem: "Der Sturm hat ein Fenster im Museum aufgedrückt. Bilder sind heruntergefallen, und das Lieblingsbild der Stadt ist verschwunden. Morgen kommen die Schulklassen.",
      wege: {
        gs: {
          start: "«Ruhe bewahren. Bild für Bild. Ich habe da schon eine Liste.»",
          kurz: "plant, wer sucht, wer malt und wer trägt.",
          cfg: {
            intro: "Wer kann was am besten? Wähl mit ← → einen Freund und gib ihm mit der Leertaste die Aufgabe.",
            helfer: ["cn", "dv", "cc"],
            aufgaben: [
              { t: "Das verschwundene Bild suchen", ding: "lupe", zu: "cn" },
              { t: "Den Kratzer im Goldrahmen übermalen", ding: "pinsel", zu: "dv" },
              { t: "Schwere Bilder im Takt hochheben: eins, zwei, hoch!", ding: "note", zu: "cc" },
              { t: "Die Fussspuren am Fenster untersuchen", ding: "fuss", zu: "cn" },
              { t: "Ein Bild mit Wasserflecken retten", ding: "schwamm", zu: "dv" },
              { t: "Die Schulklassen morgen mit einem Lied begrüssen", ding: "stern", zu: "cc" }
            ],
            ende: "Mit Gold Standards Plan hängt bald jedes Bild wieder an seinem Platz. Sogar schöner sortiert als vorher, findet Gold Standard."
          }
        },
        dv: {
          start: "«Ein Bild fehlt? Dann malt Dough Vinci eben ein neues. Ein Meisterwerk!»",
          kurz: "malt ein neues Meisterwerk für die leere Wand.",
          cfg: {
            intro: "Mal ein Bild für die leere Wand! Pfeiltasten bewegen den Pinsel, Leertaste halten zum Malen.",
            form: "bild",
            ende: "Dough Vincis neues Bild hängt an der Wand. Die Leute bleiben stehen und staunen. (Das alte Bild taucht später auch wieder auf.)"
          }
        },
        cn: {
          start: "«Ein Bild verschwindet nicht einfach. Das ist ein Fall für mich.»",
          kurz: "findet heraus, dass das Bild nur zum Trocknen weggebracht wurde.",
          cfg: {
            intro: "Leuchte mit der Lampe herum (Pfeiltasten). Wo es glitzert, liegt eine Spur. Drück dort die Leertaste.",
            spuren: [
              { x: 0.3, y: 0.85, ding: "rahmen", t: "Ein nasser Abdruck eines Rahmens auf dem Boden." },
              { x: 0.78, y: 0.55, ding: "zettel", t: "Ein Zettel: «Zum Trocknen gebracht. Der Hauswart.»" },
              { x: 0.12, y: 0.38, ding: "fuss", t: "Fussspuren mit grossen Gummistiefeln. Die trägt nur der Hauswart." }
            ],
            ziel: { x: 0.5, y: 0.42, ding: "tor", t: "Die Tür zum Trockenraum! Und da ist das Lieblingsbild, sicher und trocken." },
            ende: "Fall gelöst: Das Bild war nie gestohlen. Der Hauswart hat es nur vor dem Regen in Sicherheit gebracht."
          }
        },
        bb: {
          start: "«Nasse Bilder? Die brauchen einen Föhn. Einen sehr grossen Föhn.»",
          kurz: "baut einen Bilder-Föhn, der die nassen Bilder sanft trocknet.",
          cfg: {
            intro: "Biscoff braucht: etwas, das Wind macht, etwas, das warm ist, und etwas zum Aufhängen. Wähl mit den Pfeiltasten, bau mit der Leertaste ein.",
            maschine: "Bilder-Föhn 2000",
            teile: [
              { n: "Schere", ding: "schere", ok: false, quatsch: "Schnipp! Fast hätte die Maschine ein Bild zerschnitten. Bloss weg damit!" },
              { n: "Ventilator", ding: "ventilator", ok: true },
              { n: "Spachtel", ding: "spachtel", ok: false, quatsch: "Klonk. Der Spachtel tut gar nichts. Er liegt einfach da." },
              { n: "Wäscheleine", ding: "seil", ok: true },
              { n: "Milch", ding: "milch", ok: false, quatsch: "Schwapp! Jetzt riechen die Bilder nach Milch." },
              { n: "Scheinwerfer", ding: "lampe", ok: true }
            ],
            ende: "Der Bilder-Föhn trocknet alle nassen Bilder, sanft und warm. Am Abend hängen sie wieder an der Wand."
          }
        },
        sh: {
          start: "«Choc Noir steht ganz still vor der leeren Wand. Er macht sich bestimmt Sorgen.»",
          kurz: "zeigt Choc Noir, dass er nicht alles allein lösen muss.",
          cfg: {
            intro: "Choc Noir macht sich Vorwürfe. Hör ihm zu und wähl mit ↑ ↓, was Sweetheart sagt. Leertaste: sagen.",
            partner: "cn",
            runden: [
              { sagt: "Ich bin der Wächter hier. Ich hätte das Fenster prüfen müssen.", mood: "traurig",
                optionen: [
                  { t: "Stimmt, das wäre deine Aufgabe gewesen.", gut: false, antwort: "… (Choc Noir zieht die Maske tiefer ins Gesicht.)", mood: "traurig" },
                  { t: "Wächter sein ist doch langweilig.", gut: false, antwort: "Langweilig? Das ist eine ernste Aufgabe.", mood: "denkt" },
                  { t: "Du machst dir grosse Vorwürfe, oder?", gut: true, antwort: "… Ja. Ich passe auf alle auf. Und diesmal habe ich es nicht geschafft.", mood: "traurig" }
                ] },
              { sagt: "Wenn das Bild weg ist, ist es meine Schuld.", mood: "traurig",
                optionen: [
                  { t: "Ein Sturm ist niemandes Schuld. Wer passt eigentlich auf dich auf?", gut: true, antwort: "Auf mich? … Darüber habe ich nie nachgedacht.", mood: "denkt" },
                  { t: "Dann such halt schneller.", gut: false, antwort: "Ich suche schon die ganze Nacht.", mood: "traurig" },
                  { t: "Vielleicht ist das Bild ja gar nicht so wichtig.", gut: false, antwort: "Es ist das Lieblingsbild der ganzen Stadt!", mood: "denkt" }
                ] },
              { sagt: "Ich habe die ganze Nacht nicht geschlafen.", mood: "denkt",
                optionen: [
                  { t: "Dann trink einen Kaffee.", gut: false, antwort: "Hatte ich schon. Drei.", mood: "denkt" },
                  { t: "Du musst das nicht allein schaffen. Wen könntest du fragen?", gut: true, antwort: "Fragen? Der Hauswart war heute früh als Erster hier … Moment.", mood: "froh" },
                  { t: "Ich muss jetzt leider weiter.", gut: false, antwort: "Natürlich. Alle haben zu tun.", mood: "traurig" }
                ] }
            ],
            einsicht: "«Der Hauswart! Ich frage ihn einfach, statt alles allein zu lösen. … Er hat das Bild zum Trocknen in den Keller gebracht!»",
            ende: "Choc Noir hat um Hilfe gebeten, und schon war das Rätsel gelöst. Danach hat er endlich eine Pause gemacht. Eine kurze."
          }
        },
        cc: {
          start: "«Schwere Bilder hebt man am besten im Takt. Alle zusammen: und eins, und zwei …»",
          kurz: "lässt alle im Takt die schweren Bilder wieder aufhängen.",
          cfg: {
            intro: "Alle heben im Takt! Drück die Pfeiltaste, wenn der Pfeil die Linie unten erreicht. Beim Stern: Leertaste.",
            bpm: 90, muster: "D...D...U.U.U...D...D...U.U.U...LR..LR..P",
            ende: "Im Takt heben alle die schweren Bilder zurück an die Wand. Keines fällt herunter, und es macht sogar Spass."
          }
        }
      }
    },

    /* ---------------------------------------------------------------- 5 */
    {
      id: "bibliothek", titel: "Die nasse Bibliothek", ort: "In der Bibliothek", raum: "spiel/cn/ort-bibliothek.webp", karte: [172, 1003],
      problem: "In der Bibliothek ist Regen durchs Dach getropft. Bücher sind nass und durcheinander, und das Märchenbuch für die Vorlese-Stunde ist verschwunden.",
      wege: {
        gs: {
          start: "«Nasse Bücher, ein Loch im Dach und eine Vorlese-Stunde. Drei Probleme, drei Helfer.»",
          kurz: "verteilt Flicken, Trösten und Singen an die Richtigen.",
          cfg: {
            intro: "Wer kann was am besten? Wähl mit ← → einen Freund und gib ihm mit der Leertaste die Aufgabe.",
            helfer: ["bb", "sh", "cc"],
            aufgaben: [
              { t: "Eine Bücher-Trockenmaschine bauen", ding: "ventilator", zu: "bb" },
              { t: "Den traurigen Kleinen zuhören", ding: "herz", zu: "sh" },
              { t: "Die Wartezeit mit einem Singspiel füllen", ding: "note", zu: "cc" },
              { t: "Das Loch im Dach flicken", ding: "hammer", zu: "bb" },
              { t: "Den Kindern erklären, warum es etwas später losgeht", ding: "buch", zu: "sh" },
              { t: "Beim Einräumen den Takt vorgeben", ding: "stern", zu: "cc" }
            ],
            ende: "Biscoff flickt und trocknet, Sweetheart tröstet, Charming Churro singt. Und Gold Standard behält alles im Blick."
          }
        },
        dv: {
          start: "«Das Märchenbuch ist weg? Dann gestalten wir eben ein neues! Mit dem schönsten Umschlag der Welt.»",
          kurz: "gestaltet ein neues Märchenbuch mit leuchtendem Umschlag.",
          cfg: {
            intro: "Mal den Umschlag des neuen Märchenbuchs! Pfeiltasten bewegen den Pinsel, Leertaste halten zum Malen.",
            form: "buch",
            ende: "Dough Vinci hat ein neues Märchenbuch gestaltet, und die Kinder dürfen sogar mitmalen. Es wird ihr Lieblingsbuch."
          }
        },
        cn: {
          start: "«Ein Buch hat Seiten. Und Seiten hinterlassen Spuren.»",
          kurz: "folgt dem Lesezeichen und findet das gerettete Märchenbuch.",
          cfg: {
            intro: "Leuchte mit der Lampe herum (Pfeiltasten). Wo es glitzert, liegt eine Spur. Drück dort die Leertaste.",
            spuren: [
              { x: 0.45, y: 0.62, ding: "buch", t: "Ein trockener Fleck in Buchform auf dem nassen Tisch. Hier lag es." },
              { x: 0.8, y: 0.85, ding: "zettel", t: "Ein Lesezeichen mit Sternen. Es gehört zum Märchenbuch!" },
              { x: 0.14, y: 0.5, ding: "rad", t: "Die Spur eines quietschenden Bücherwagens. Sie führt zum Lesesessel." }
            ],
            ziel: { x: 0.08, y: 0.82, ding: "buch", t: "Hinter dem Lesesessel! Jemand hat das Märchenbuch vor dem Regen gerettet und dort versteckt." },
            ende: "Choc Noir hat das Märchenbuch gefunden, trocken und sicher. Die Vorlese-Stunde kann beginnen."
          }
        },
        bb: {
          start: "«Nasse Bücher? Die bringe ich zum Fliegen. Ich meine: zum Trocknen.»",
          kurz: "baut ein Bücher-Karussell, das alle Seiten trocken pustet.",
          cfg: {
            intro: "Biscoff braucht: etwas, das Wind macht, etwas, das sich dreht, und etwas zum Auflegen. Wähl mit den Pfeiltasten, bau mit der Leertaste ein.",
            maschine: "Bücher-Karussell",
            teile: [
              { n: "Ventilator", ding: "ventilator", ok: true },
              { n: "Milch", ding: "milch", ok: false, quatsch: "Schwapp! Jetzt sind die Bücher nass UND riechen nach Milch." },
              { n: "Feder", ding: "feder", ok: false, quatsch: "Boing! Die Feder schleudert ein Buch bis an die Decke." },
              { n: "Zahnrad", ding: "zahnrad", ok: true },
              { n: "Kuchengitter", ding: "gitter", ok: true },
              { n: "Lichterkette", ding: "lichterkette", ok: false, quatsch: "Hübsch. Aber vom Blinken trocknen Bücher nicht." }
            ],
            ende: "Das Bücher-Karussell dreht sich, der Ventilator pustet, und Seite für Seite wird wieder trocken."
          }
        },
        sh: {
          start: "«Dough Vinci sitzt zwischen den nassen Büchern. Er hält etwas fest an sich gedrückt.»",
          kurz: "hilft Dough Vinci, in seinen verlaufenen Skizzen ein neues Märchenbuch zu sehen.",
          cfg: {
            intro: "Dough Vinci ist traurig. Hör ihm zu und wähl mit ↑ ↓, was Sweetheart sagt. Leertaste: sagen.",
            partner: "dv",
            runden: [
              { sagt: "Mein Skizzenbuch! Alles verlaufen! Hundert Ideen, einfach weg.", mood: "traurig",
                optionen: [
                  { t: "Mal doch einfach neue.", gut: false, antwort: "Einfach?! Das waren MEISTERWERKE!", mood: "traurig" },
                  { t: "Oh nein. Das tut mir leid. Die waren dir wichtig, oder?", gut: true, antwort: "Sehr wichtig. Da war mein allerbester Drache drin.", mood: "denkt" },
                  { t: "Bücher gehören halt nicht in den Regen.", gut: false, antwort: "Ich weiss! Ich hab es ja nicht absichtlich gemacht.", mood: "traurig" }
                ] },
              { sagt: "Schau mal, jetzt sind alle Farben ineinandergelaufen.", mood: "traurig",
                optionen: [
                  { t: "Das sieht wirklich schlimm aus.", gut: false, antwort: "Danke. Sehr tröstlich.", mood: "traurig" },
                  { t: "Lass uns lieber das Märchenbuch suchen.", gut: false, antwort: "Ja, ja. Immer geht es um andere Bücher.", mood: "traurig" },
                  { t: "Zeig mal. Was siehst du jetzt darin?", gut: true, antwort: "Was ich sehe? … Hm. Das hier sieht aus wie ein Wolkenschloss.", mood: "denkt" }
                ] },
              { sagt: "Und das hier wie ein Drache im Nebel …", mood: "denkt",
                optionen: [
                  { t: "Vielleicht ist der Regen gar nicht nur ein Fehler?", gut: true, antwort: "Ein Klecks ist kein Fehler. Ein Klecks ist ein Anfang! Das sage ich doch immer!", mood: "lacht" },
                  { t: "Hauptsache, es ist bald trocken.", gut: false, antwort: "Hm. Ja.", mood: "denkt" },
                  { t: "Ich sehe da nur Matsch.", gut: false, antwort: "Matsch?! Das ist Kunst … glaube ich.", mood: "traurig" }
                ] }
            ],
            einsicht: "«Weisst du was? Die verlaufenen Bilder werden unser neues Märchenbuch! Das Wolkenschloss, der Drache im Nebel … Die Kinder werden es lieben!»",
            ende: "Aus Dough Vincis verlaufenen Skizzen wird ein ganz neues Märchenbuch. Die Vorlese-Stunde wird die schönste seit langem."
          }
        },
        cc: {
          start: "«Kein Buch? Dann erzählen wir das Märchen eben mit Musik und Tanz!»",
          kurz: "tanzt das Märchen, statt es vorzulesen.",
          cfg: {
            intro: "Tanz das Märchen! Drück die Pfeiltaste, wenn der Pfeil die Linie unten erreicht. Beim Stern: Leertaste.",
            bpm: 96, muster: "L.L.R.R.U...U...D.L.D.R...LURD....U.D.P",
            ende: "Charming Churro tanzt das Märchen, und die Kinder machen die Geräusche dazu: Wind, Drache, Prinzessin. So eine Vorlese-Stunde gab es noch nie."
          }
        }
      }
    }
  ];

  /* ---------------------------------------------------------------- the finale */
  TG.FINALE = {
    id: "lichterabend", titel: "Der Lichterabend", ort: "Auf dem Festplatz", raum: "spiel/cn/ort-festplatz-nacht.webp", licht: "fest", karte: [517, 815],
    problem: "Es wird dunkel. Gleich beginnt der Lichterabend. Aber der Sturm hat die Lichterketten heruntergerissen, und niemand weiss, wo die Laternen sind. Diesmal braucht es alle sechs.",
    schritte: [
      { wer: "cn", ruf: "Zuerst: Wo sind die Laternen? Das ist ein Fall für Choc Noir.",
        cfg: {
          intro: "Such die Laternen! Leuchte mit den Pfeiltasten herum und drück die Leertaste, wo es glitzert.",
          spuren: [
            { x: 0.3, y: 0.8, ding: "laterne", t: "Eine einzelne Laterne. Die anderen können nicht weit sein." },
            { x: 0.72, y: 0.6, ding: "fuss", t: "Spuren zur Bühne. Jemand hat etwas Schweres getragen." }
          ],
          ziel: { x: 0.5, y: 0.7, ding: "kiste", t: "Die Laternen-Kiste, unter der Bühne in Sicherheit gebracht!" },
          ende: "Choc Noir hat die Laternen gefunden. Jetzt brauchen sie nur noch Strom."
        } },
      { wer: "bb", ruf: "Die Lichterketten brauchen Strom. Biscoff hat da so eine Idee …",
        cfg: {
          intro: "Biscoff braucht: etwas, das Strom macht, etwas, das leuchtet, und etwas zum Verbinden. Wähl mit den Pfeiltasten, bau mit der Leertaste ein.",
          maschine: "Licht-o-Mat",
          teile: [
            { n: "Croissant", ding: "croissant", ok: false, quatsch: "Mjam. Leuchtet nicht. Schmeckt aber." },
            { n: "Dynamo", ding: "blitz", ok: true },
            { n: "Regenschirm", ding: "schirm", ok: false, quatsch: "Plopp! Jetzt ist die Maschine vor Regen geschützt. Aber dunkel." },
            { n: "Lichterkette", ding: "lichterkette", ok: true },
            { n: "Schwamm", ding: "schwamm", ok: false, quatsch: "Quietsch. Der Schwamm leitet keinen Strom. Zum Glück." },
            { n: "Kabel", ding: "kabel", ok: true }
          ],
          ende: "Der Licht-o-Mat surrt. Die Lichterketten haben Strom. Aber die Laternen sehen noch ganz blass aus."
        } },
      { wer: "dv", ruf: "Blasse Laternen? Nicht, solange Dough Vinci einen Pinsel hat.",
        cfg: {
          intro: "Mal die Laterne bunt! Pfeiltasten bewegen den Pinsel, Leertaste halten zum Malen.",
          form: "laterne",
          ende: "Dough Vinci hat die Laternen bunt bemalt. Jetzt müssen sie nur noch alle an ihren Platz."
        } },
      { wer: "gs", ruf: "Viele Laternen, viele Aufgaben. Gold Standard übernimmt.",
        cfg: {
          intro: "Wer macht was? Wähl mit ← → einen Freund und gib ihm mit der Leertaste die Aufgabe.",
          helfer: ["bb", "cc", "sh"],
          aufgaben: [
            { t: "Auf die Leiter steigen und die Lichterketten aufhängen", ding: "leiter", zu: "bb" },
            { t: "Die Gäste mit Musik empfangen", ding: "note", zu: "cc" },
            { t: "Jedem Gast eine Laterne geben", ding: "laterne", zu: "sh" },
            { t: "Die Kabel sicher festmachen", ding: "kabel", zu: "bb" }
          ],
          ende: "Alles hängt, alles ist bereit. Nur einer fehlt noch: Choc Noir steht ganz allein am Rand."
        } },
      { wer: "sh", ruf: "Sweetheart hat gesehen, dass jemand fehlt.",
        cfg: {
          intro: "Choc Noir steht am Rand und schaut nur zu. Wähl mit ↑ ↓, was Sweetheart sagt. Leertaste: sagen.",
          partner: "cn",
          runden: [
            { sagt: "Ich bleibe hier hinten. Jemand muss ja aufpassen.", mood: "froh",
              optionen: [
                { t: "Okay, dann pass gut auf.", gut: false, antwort: "Mach ich. Wie immer.", mood: "traurig" },
                { t: "Du hast heute so viel aufgepasst. Magst du auch mal mitfeiern?", gut: true, antwort: "Mitfeiern? Ich … weiss gar nicht, wie das geht.", mood: "denkt" },
                { t: "Aufpassen ist doch langweilig.", gut: false, antwort: "Hmpf.", mood: "traurig" }
              ] },
            { sagt: "Und wenn etwas passiert?", mood: "denkt",
              optionen: [
                { t: "Dann passen wir alle zusammen auf. Heute auch auf dich.", gut: true, antwort: "… Auf mich. Na gut.", mood: "froh" },
                { t: "Es passiert schon nichts.", gut: false, antwort: "Das hat man gestern vor dem Sturm auch gesagt.", mood: "denkt" },
                { t: "Dann bleib halt hier.", gut: false, antwort: "… Okay.", mood: "traurig" }
              ] }
          ],
          einsicht: "«Na gut. Ich komme mit. Aber ich stehe ganz vorne. Wegen der Übersicht.»",
          ende: "Choc Noir kommt mit. Jetzt sind alle da. Fehlt nur noch der grosse Moment."
        } },
      { wer: "cc", ruf: "Der Countdown! Charming Churro gibt den Takt an. Beim letzten Schlag gehen die Lichter an.",
        cfg: {
          intro: "Der grosse Countdown! Drück die Pfeiltaste, wenn der Pfeil die Linie unten erreicht. Beim Stern: Leertaste, und alle Lichter gehen an!",
          bpm: 104, muster: "U.U.U.U.L.R.L.R.D.D.U.U.LRLRUDUD....P",
          ende: "Fünf, vier, drei, zwei, eins … LICHT! Der ganze Festplatz leuchtet."
        } }
    ]
  };

  TG.mission = function (id) {
    if (id === TG.FINALE.id) return TG.FINALE;
    for (var i = 0; i < TG.MISSIONEN.length; i++) if (TG.MISSIONEN[i].id === id) return TG.MISSIONEN[i];
    return null;
  };
})();
