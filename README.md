# DARLINGS website

To visit: https://darlings-cookies.github.io/

A static website: plain HTML, CSS and JavaScript. There is no build step and
no server code. Open `index.html` in a browser to see it, or host the folder
as it is.

## Files

| File | What it is |
| --- | --- |
| `js/katalog.js` | **The file you edit.** Shop settings and the cookie catalogue. |
| `index.html` | Page structure and the fixed German texts (headline, ordering steps, cart labels). |
| `css/styles.css` | Colours, fonts and layout. The palette is at the top. |
| `css/fonts.css` | The two fonts, embedded so the site calls no outside servers. |
| `js/app.js` | Builds the cards, cart and order text from the catalogue. |
| `images/` | Logo and character illustrations. |

## Change a text, price or availability

Open `js/katalog.js`. Each character is one block:

```js
{
  id: "golden-standard",
  name: "Gold Standard",
  image: "images/golden-standard.webp",
  description: "…",
  draft: false,          // true shows a «Textentwurf» tag in test mode
  variety: "Classic Chocolate Chip",
  price: null,           // confirmed price in CHF, e.g. 3.5
  available: true,       // false keeps the character visible, without ordering
  accent: "#F2B632",
  ingredients: null,     // shown on the card once filled in
  allergens: null
}
```

## Add a new character

1. Put the illustration into `images/` (png, jpg or webp, any shape; a white
   background blends into the card).
2. Copy one block in `js/katalog.js`, change the `id` to a new short name
   without spaces, and fill in the rest.
3. Save. The card, the cart and the order text pick it up on their own.

## Locked characters

A character with `locked: true` in `js/katalog.js` is not introduced yet: the
page shows a black silhouette called «???» and it cannot be ordered. The black
figures in the header picture and the silhouette card pictures are made by
`tools/lock-characters.py` (the list `LOCKED` at its top). To unlock one, take
it out of that list, run the script, and set `locked: false`.

## DARLINGS World

`welt.html` (`css/welt.css`, `js/welt*.js`) is the town map from
Sweetheart's game as a hub: walk with the arrow keys (or tap), open a house
with space to start that character's game. The town shows what the games
have saved in this browser (lights at the café, case files at the museum,
posters at the theatre, gears at the workshop, hearts at the fountain); it
only reads the games' saves and keeps its own small record under
`darlings-welt-v1` (chosen figure, last game, hidden treasures, quiz result).
In the Bibliothek: «Mein Abenteuerpass» (nine strengths), the quiz «Welcher
DARLING steckt in dir?» and choosing a figure. `?probe=1` adds test helpers.
The homepage shows two entry cards (shop and world) and, once a game was
played, «Weiterspielen in der DARLINGS World». The big games (stories,
chapters, the Fest, the treasures) open only from the World; the cookie cards
on the homepage open the small mini games (see «Mini games»).

### Shared save, «Das grosse Fest» and the treasures

`js/darlings-gemeinsam.js` is loaded by every game page and by `welt.html`.
It keeps one shared record, `darlings-gemeinsam-v1`, with the parts of the
festival story that are done (and what the child chose) and the treasures
found. It also draws the story scenes over any page (arrows, space or a
tap) and the small celebrations.

**Das grosse Fest – Die Konfetti-Kanone** is one story told from six sides.
Every game has one part (in its own small file `js/fest-<game>.js`, plus a
few marked lines in the game itself):

| Part | Game | Where | What it reveals |
| --- | --- | --- | --- |
| 1 Die Konfetti-Kanone | Biscoff Break | Welt 8 (opens after level 1-1) | Biscoff builds a cannon with a «Lauschohr»; it goes off on its own |
| 2 Das hohe C | Charming Churro | start menu «Das grosse Fest» | every time she sings her high C, confetti rains outside |
| 3 Der Konfettiregen | Choc Noir | Akte FEST in the office | the cannon hears the highest note: Churro set it off, nobody is to blame |
| 4 Konfetti im Café | Gold Standard | «Mehr Spiele», at the top | he sweeps up (alone or with Sweetheart and Biscoff), sorts the confetti, gives it to Dough Vinci |
| 5 Das Konfetti-Bild | Dough Vinci | atelier, «Aufträge» | he glues a picture of confetti dots onto the festival wall |
| 6 Ein Fest für alle | Sweetheart | confetti trail below the Festplatz (from chapter 1) | Sweetheart finds Biscoff, listens, and the cannon goes into the finale on purpose |

Each part ends with a choice. In DARLINGS World the Festplatz around the
fountain fills up part by part (cannon, notes, case file, cookie table,
confetti picture, hearts); the Festplatz house and the Bibliothek show
«Das grosse Fest». With all six the finale plays, and its ending
(«Das Fest der Gemeinschaft», «Das spektakuläre Fest», «Das ungewöhnliche
Fest» or «Das kleine, feine Fest») depends on the choices.

**The six treasures** hide inside the games, each in another friend's game:
Golds Rosette next to the machine in Biscoff's «Welten», Biscoffs Tasse on
the filing cabinet in Choc Noir's office, Noirs Lupe on the commissions board
in Dough Vinci's atelier, Vincis Pinsel on the floor of Gold Standard's café
(classic café shifts), Sweethearts Herz at Charming Churro's feet in her
start menu, Churros Musiknote in the bushes behind the theatre in
Sweetheart's town. Arrows and space reach them, a tap works too. The pass
says in which game the missing ones are; all six unlock the thank-you comic
in the Bibliothek. Treasures found earlier on the homepage or in the town
still count.

## Knobelfabrik

`knobelfabrik.html` (`css/knobelfabrik.css`, `js/knobel/`) is a house of short
thinking games, reached from DARLINGS World (the signpost on the left of the
map, or the «Knobelfabrik» button under the map). Inside, the child
walks through an entrance hall with six doors into six rooms, one per
DARLING, each with six game stations:

| Room | Host | Games |
| --- | --- | --- |
| 1 Gedächtnis & Zahlen | Gold Standard | 1–6 |
| 2 Aufmerksamkeit & Konzentration | Choc Noir | 7–12 (7 «Spurensuche» removed, its «Was lag hier?» is now a question in 12; 11 «Aktenwechsel» hidden) |
| 3 Logik & räumliches Denken | Dough Vinci | 13–18 (13 «Kunst auf dem Kopf» removed: its mirror/rotation ideas went into 9 «Der falsche Fingerabdruck») |
| 4 Flexibles Denken & Planung | Biscoff Break | 19–24 |
| 5 Tempo & Rhythmus | Charming Churro | 25–30 (25 «Tanzschritte» and 28 «Bühnenwechsel» removed) |
| 6 Sprache & soziales Denken | Sweetheart | 31–37 (37 = Lernwörter-Kartei, die 300 Lernwörter) |

Games are always chosen freely: walk to a station, or open «Alle Spiele»
(the board with all 37 games, grouped by room; games not built yet say
«bald»). There are no set training programmes. Every game runs the same way
in a full-screen window: the host's intro, a short tutorial, a practice
round that does not count, the main round (about 1–3 minutes) with kind
feedback after each task, and a results card («Nochmal», «Leichter» /
«Schwerer», «Anderes Spiel», «Zum Raum», «Zur DARLINGS World»). Each game
keeps its own level and changes it slowly: every step of a game's ladder
changes one thing, and it moves only after several answers (above 85 % up,
below 65 % down). The child sees only the level, the rounds played and a
personal best per game, never a score about themselves. «Einstellungen»:
sound and volume, «Weniger Bewegung», «Grosse Schrift», «Üben ohne
Zeitdruck».

Files:

- `js/knobel/katalog.js`: the rooms, all 37 games (id, room, number, title,
  icon), the save key and the 17 Knobelfabrik stickers. Also loaded by
  `welt.html`: the stickers appear in «Mein Abenteuerpass» in the
  Bibliothek. There is no separate Knobelfabrik pass.
- `js/knobel/kern.js`: the engine (game window, flow, difficulty, sound,
  drawing helpers). Its header documents the game-file format and the `api`.
- `js/knobel/club.js`: the walkable hall and rooms, the board, URL options.
- `js/knobel/spiele-<raum>-<nr>-<name>.js`: one file per game. Built so far:
  `spiele-gold-04-rezeptur.js` («Die geheime Rezeptur», remembering
  sequences) and `spiele-noir-08-nichtsoschnell.js` («Nicht so schnell!»,
  stopping in time, with an untimed variant).

**Add a game:** write `js/knobel/spiele-<raum>-<nr>-<name>.js` with
`Knobelfabrik.spiel({ id, fokus, intro, anleitung, stufen, runde, versuch,
auswertung })` (the `id` must be one from `SPIELE` in `katalog.js`), and
add one `<script>` line in `knobelfabrik.html` between `kern.js` and
`club.js`. The board and the room station then open it instead of «bald».
Follow the rules in the header of `kern.js`: arrows and space only (glass
buttons on touch), Swiss Standard German, kind feedback, shapes as well as
colours, no claims that a game makes anyone smarter.

The save is `darlings-knobelfabrik-v1` (per game and variant: level, rounds,
personal best; rooms visited, days played, stickers, settings). Nothing
leaves the browser.

Test links: `knobelfabrik.html?spiel=rezeptur` (start a game), `&variante=ruhig`,
`&stufe=5`, `&phase=tutorial|ueben|haupt`, `&auto=1` (plays by itself,
`&treffer=0.9`), `&tempo=4` (faster clock), `&seed=7`, `&versuche=3` (short
main round); `?raum=gold|noir|vinci|biscoff|churro|sweet` (start in a
room), `?zeige=brett|einst`, `?probe=1` (`window.__club`, `window.__knobel`).

## DARLINGS Kino

`kino.html` (`css/kino.css`, `js/kino-musik.js`, `js/kino-filme.js`,
`js/kino.js`) is a small cinema: a poster wall in the foyer and a hall that
plays short films (about 1 to 1½ minutes) drawn on one canvas from the painted
rooms and poses already in `images/spiel/`, with speech bubbles, curtains and
quiet Web Audio music (switch «Ton»). Four films are interactive comics: at
one point the child chooses how the story goes on (2 or 3 endings each). The
films are plain data in `js/kino-filme.js` (scenes with room, figures, things,
lines and effects). Keys: arrows choose, space starts and pauses, ← and →
go back and skip a scene. Watched films and endings are kept under
`darlings-kino-v1`. Test links: `kino.html?film=<id>&szene=2&t=3`, `&wahl=1`
(the choice), `&zweig=a` (an ending), `&tempo=4` (faster), `&probe=1`
(`window.__kino`). Hidden for now: nothing links to it (the menu link on the homepage and the
button in DARLINGS World were removed on 2026-12-04); the page still works at
its address. To show it again, add `<a href="kino.html">Kino</a>` to the
homepage menu and a button to the bar under the map in `welt.html`.

## Mini games

A character can have a mini game: `game: { url, label }` in `js/katalog.js`
puts a button under its description. The cards link to `spiele/<id>.html?mini=1`:
with `?mini=1` each game page plays only its simple classic mini game (no
story, chapters, Fest or treasures, and the full game's save stays
untouched); without it, the page is the full game that DARLINGS World opens. The games live in `spiele/`, with
`css/spiel.css` and one script per game in `js/`. Dough Vinci's game
(`js/spiel-dough-vinci.js`) keeps its time limit, colours and paintings (with
the circles to hit) at the top of the file. Each finished painting leads to the
next hall (`HALLS`) with bigger paintings and more, smaller circles. Adding
`?zeit=20` to the game's address plays with 20 seconds and `?saal=3` starts in
hall 3, for trying things out. If Choc Noir catches him, the buttons for
another round are covered in paint: Dough Vinci has to scrub it all off first
(arrow keys move the sponge, space scrubs; on touch screens the finger rubs).

That museum game is now part of «The Art of Chaos» (`spiele/dough-vinci.html`,
`css/spiel-dough-vinci.css`), which starts in his atelier: an 8-chapter story
with 77 challenges (the museum night with Choc Noir on patrol, a chase, colour
mixing, dot painting, mirror pictures, spraying, stencils, collage, mosaic,
sculpture, perspective, restoring, an exhibition), a colour lab with 57 colours
to discover, free painting with download, an art book, 12 tools, commissions
and four secret masterpieces. The museum game also has «Kreatives Chaos». The
rest is in `js/spiel-dough-vinci-kern.js` (engine), `-farben.js`,
`-techniken.js`, `-werkstatt.js`, `-freimalen.js`, `-museum.js`,
`-kampagne.js` (story) and `-atelier.js`; pictures in `images/spiel/dv/`. For
trying things out: `?kapitel=4&alle=1`, `?aufgabe=3-4&alle=1`,
`?szene=farblabor|freimalen|kunstbuch|koffer|meisterwerke|nacht|flucht`,
`?auto=1` plays by itself.

Choc Noir's game «Detektiv-Akademie» (`spiele/choc-noir.html`) starts in his
office with eight case files, a puzzle academy, a «Fall des Tages» and the
timed museum chase «Auf frischer Tat» (case 001, `js/spiel-choc-noir.js`,
where `?zeit=60` and `?saal=4` still work). The cases are in
`js/spiel-choc-noir-akten.js`, the puzzles in `js/spiel-choc-noir-raetsel.js`,
the rooms in `js/spiel-choc-noir-raeume.js` and the shared parts in
`js/spiel-choc-noir-kern.js`. The office and the rooms (museum, library,
atelier, workshop, Festplatz) are painted pictures in `images/spiel/cn/`
(`ort-*.webp`); evening and night darken them with colour layers, and the old
code drawing is only a fallback while a picture loads. For trying things out: `?akte=3&alle=1` opens a
case, `?akademie=1` the academy, `?tag=1` the case of the day.

Charming Churro's game «Born to Perform» (`spiele/charming-churro.html`,
`css/spiel-churro.css`) is a rhythm game and a stage career: 7 chapters with 5
levels each, 29 songs the browser plays itself (the notes to hit come from the
same data), 39 dance moves to collect in the «Tanzbuch», a dance studio for
your own choreographies (saved in this browser or shared as a link), and free
play alone, against your record ghost, as a duel or as a duet for two. Lanes
are the keys 1 2 3 4, the Spotlight is the space bar. The code is split into
`js/spiel-charming-churro-lieder.js` (songs), `-karriere.js` (chapters,
levels, dialogue, dance moves), `-musik.js` (notes and band), `-tanz.js` (her
dancing, the others, the stages), `-bild.js` (drawing), `-menue.js` (screens),
`-studio.js` (studio and Tanzbuch) and `js/spiel-charming-churro.js` (playing
and scoring). For trying things out: `?alle=1` opens everything, `?kapitel=4`
opens the career at a chapter, `?level=4-3&szene=0` starts a level,
`?studio=1`, `?tanzbuch=1`, `?auto=1` plays by itself. Her dance poses,
Biscoff's dance picture and the painted jazz club, backstage and festival
stage are in `images/spiel/cc/`.

Gold Standard's game «The Golden Café» (`spiele/golden-standard.html`,
`css/spiel-golden.css`) is a café adventure: 8 chapters with 6 shifts each in
a café that grows room by room, baking the DARLINGS cookies, a preparation
phase before opening, a team of DARLINGS helpers, the Café-Werkstatt with
upgrades, «Mein Traumcafé» and modes for two (player 2 taps or clicks). The
data is in `js/spiel-golden-standard-daten.js`, rooms and drawing in
`-bild.js`, menus in `-menue.js`, the game in `js/spiel-golden-standard.js`;
rooms, poses, animation strips (one row of equal frames per file) and cut
items are in `images/spiel/gs/`. For trying things out: `?level=4-3`,
`?alle=1`, `?team=biscoff-break,choc-noir`, `?auto=1`. His walking and working
pictures with apron and headband (`gs-gehen-*`, `gs-schneiden`, `gs-kochen`,
`gs-spuelen`, `gs-putzen`), the helpers' walking pictures (`geht-*`), the
cooling rack and the café tables (`dinge/st-kuehlgitter`, `dinge/st-tisch-*`)
are in `images/spiel/gs/`.

Sweetheart's game «Ein Herz voller Mut» (`spiele/the-sweetheart.html`,
`js/spiel-the-sweetheart.js`, `css/spiel-sweetheart.css`) is a story adventure
in ten chapters about the DARLINGS festival: he walks through the painted
town, talks to the others and makes choices that they remember and that come
back in later chapters. There are no points and no clock, and the festival at
the end looks different depending on what happened. The story text is in
`js/spiel-the-sweetheart-geschichte.js` and `js/spiel-the-sweetheart-kapitel-a/b/c.js`.
His poses, the others' portraits, the town map and the painted scenes are in
`images/spiel/sh/`. `?kapitel=4` starts at a chapter, for trying things out.
The cookie card (`?mini=1`) opens only this festival story (its ten parts are
called «Teil 1–10»); at its end it invites to DARLINGS World.

From DARLINGS World the page opens «Sweethearts Abenteuer – Was für ein Mensch
möchte ich sein?» (`js/spiel-the-sweetheart-abenteuer.js`): a book of chapter
cards played in any order. Kapitel 1 is the festival story above; Kapitel 2 and
up are moral adventures about everyday school conflicts, one file each
(`js/spiel-the-sweetheart-a02-draussen.js` «Einer bleibt draussen»,
`-a03-nichtich.js` «Das war ich nicht!», `-a04-gerecht.js` «Gleich ist nicht
immer gerecht»). Each has exploration, an inner-voice moment («Was geht in
Sweetheart vor?»), a decision with several honest options, a playable
challenge, a chance to repair, «Mit anderen Augen» and a Tagebuch entry. What
Sweetheart experiences fills the Herzenskompass (16 values); there is no score.
Decisions are remembered across adventures (in any order, always with a
fallback). How to add an adventure is written at the top of
`js/spiel-the-sweetheart-abenteuer.js`: one new file plus one `<script>` line.
Saved under `darlings-sweetheart-abenteuer-v1`. Test links:
`?abenteuer=draussen&abauto=1&pfad=0..4` (plays itself), `&halt=wahl|zeile|inneres|spiel|…`,
`?zeige=kompass`.

Long chapters come in ten parts like Kapitel 1 (`teile` in the adventure file):
each part opens with a card «Teil 3 von 10 · Titel», a snapshot is saved so the
start card can replay every part reached, and the hub card shows «Teil x von 10».
Between and inside parts Sweetheart walks the painted town map of Kapitel 1
(`{ stadt: … }`: doors, friends and things on the map, a heart marking where the
story goes on, an arrow at the edge when it is out of view, signposts to the
Bootshaus, the Zirkus and the Flohmarkt); friends can walk along behind him
(`{ folgen: […] }`). Test: `&teil=4`. Kapitel 2 «Einer bleibt draussen» is the
first chapter in this form (about 45 minutes): poster in town, Gold Standard's
list, Biscoff's sketch (page-order puzzle), the decision at ten o'clock, the
team walking through town, three stations (Schatten-Rätsel in the library,
Murmelbahn in the workshop, Tempo-Staffel on the Festplatz), the award, a search
for Biscoff at the boathouse when he was left out, and building his marble run.

While the dialogue box is open, the scene slides up (and if needed gets a
little smaller, with a dim copy of the room at the sides) so the box never
hides anyone; long choice lists show in two columns. The adventures have
their own quiet music, made on the spot with Web Audio: six moods (froh,
ruhig, spannend, traurig, nacht, fest), set per scene with `{ musik: "…" }`,
crossfaded, softer under the words; the inner voice, «Mit anderen Augen»,
compass and diary play «ruhig», the end «fest». «♪ Ton: an/aus» sits on the
picture (and in the pause window and the book), remembered in the save. The
festival story (Kapitel 1) keeps its own tune.

More adventures (one line each; their shared memory flags are listed at the top of each file):
- Kapitel 5 «Alle haben gelacht» (`-a05-gelacht.js`): a caricature of Choc Noir on the festival wall gets more and more personal; challenge: for each joke, guess when it tipped and see how Choc Noir felt.
- Kapitel 6 «Das bleibt unter uns» (`-a06-geheimnis.js`): four secrets in one day (a surprise party, something private, a broken magnifying glass, mean notes that need a grown-up); challenge: sneak the party things past Gold Standard.
- Kapitel 7 «Warum immer er?» (`-a07-neid.js`): Gold Standard wins the lantern contest again; jealousy and friendship at once; challenge: fit four heart pieces into the lantern's windows.
- Kapitel 8 «Nur dieses eine Mal» (`-a08-schummeln.js`): Dough Vinci finds the solution sheet at the library riddle night; challenge: three real riddles (colours, numbers, logic).
A scene may also contain `{ id, x, male: fn(api, now) }` to draw something of its own (used for the chalk drawing in Kapitel 5 and the lanterns in Kapitel 7).
More adventures in the same format: Kapitel 13 «Das war nicht so gemeint»
(`-a13-gemeint.js`: a surprise banner tells Choc Noir's secret; hide-and-seek
challenge in the café), Kapitel 14 «Das ist peinlich!» (`-a14-peinlich.js`:
Churro falls on stage; clap-the-beat challenge, Biscoff's film), Kapitel 15
«Ich habe es versprochen» (`-a15-versprochen.js`: a promise to bake against the
circus; cookie-sorting challenge), Kapitel 16 «Selber schuld?»
(`-a16-selberschuld.js`: Dough Vinci was unfair all week and needs help in a
thunderstorm; tie-the-tarp challenge). Their shared flags are listed at the top
of each file.
- Kapitel 17 «Ich traue mich nicht» (`-a17-trauen.js`, id `trauen`): flea market, two big strangers mock Churro's bows; civil courage and getting help; witness-card puzzle. Flags `g.mut`, `g.mut_repariert`.
- Kapitel 18 «Entschuldigung reicht nicht immer» (`-a18-entschuldigung.js`, id `entschuldigung`): Dough Vinci keeps breaking Grosi's pencils and saying sorry; boundaries and real repair; catch the four parts of a real apology. Flags `g.entschuldigung`, `g.entschuldigung_ende`, `g.entschuldigung_grenze`.
- Kapitel 19 «Auch ich bin wichtig» (`-a19-wichtig.js`, id `wichtig`): Sweetheart says yes to everybody until his own poem has no place at the open stage; self-respect; programme puzzle. Flags `g.ichwichtig`, `g.ichwichtig_buehne`.
- Kapitel 20 «Was wirklich zählt» (`-a20-zaehlt.js`, id `zaehlt`): the finale, playable any time; everyone wants the old boathouse; looks back on finished adventures and earlier decisions; week-plan puzzle. Flags `g.zaehlt`, `g.zaehlt_wahrheit`.
- Kapitel 9 «Du bist doch mein Freund!» (`-a09-freund.js`, id `partei`): Dough Vinci and Choc Noir argue at the festival wall; timeline puzzle «Was ist wirklich passiert?».
- Kapitel 10 «Das habe ich gehört …» (`-a10-geruecht.js`, id `geruecht`): a rumour about Charming Churro; puzzle «Die Flüsterkette» (what changed at each link).
- Kapitel 11 «Meine Idee!» (`-a11-idee.js`, id `idee`): the «Herzklopfer» cookie; catching game «Der Ideen-Topf», then who gets the credit.
- Kapitel 12 «Darf ich Nein sagen?» (`-a12-nein.js`, id `nein`): everyone needs Sweetheart on lantern day; planner «Mein Tag» (6 hours, too many wishes), then how to say no.

Biscoff Break's game «Alles verdreht!» (`spiele/biscoff-break.html`,
`js/spiel-biscoff-break.js`, `css/spiel-biscoff.css`) is a puzzle game with a
cookie machine of turning wheels and slides: 45 levels in 7 worlds, plus duels
against the computer or a friend. The levels, the rules and a solver that
checks every level is solvable are in `js/spiel-biscoff-break-level.js`.
`?level=12&alle=1` jumps to a level, for trying things out. On an upright
phone the machine fills the width, and there are no glass buttons in this
game: tap a wheel (right half ↻, left half ↺) or tap the right or left side of
the screen to turn the glowing wheel. Before a duel each player picks one of
the six DARLINGS, and each has its own piece shape (player 1 solid blue rim,
player 2 dashed red rim).

Controls are the same in every game: arrow keys and space bar only (plus the
number keys 1–4 in Charming Churro's game and the task letters in Gold
Standard's café). On phones and tablets the game fills the screen and glass
buttons with the same names lie on top (`js/spiel-tasten.js`,
`css/spiel-tasten.css`); `?tasten=1` shows them on a computer.

## Test mode and going live

`testMode: true` in `js/katalog.js` means:

- cookies without a confirmed price use `samplePrice`, labelled «Beispielpreis»
- a test banner is shown and every order e-mail is marked «TESTBESTELLUNG»

To go live:

1. Enter the confirmed `price` for each cookie.
2. Check `order.email`, the address that receives the orders.
3. Check `fulfilment.pickup`, `fulfilment.delivery`, `fulfilment.timing` and
   `payment`. These lines appear under «So bestellst du» and in the order
   pop-up.
4. Fill in `ingredients` and `allergens` once confirmed.
5. Set `testMode: false`.

In live mode a cookie without a confirmed price shows «Preis folgt bald» and
cannot be ordered.

## How ordering works

In the cart the customer taps «Bestellung erstellen», then enters their name,
picks pick-up (free) or delivery within Lufingen (adds `deliveryFee`, and
asks for the address) and
how to be contacted: WhatsApp (mobile number) or e-mail. A preferred date
and time and a comment are optional. «Bestellung
senden» e-mails the order to `order.email` straight away. That e-mail is the
order.

The e-mail is sent by the free form service FormSubmit (formsubmit.co),
because a static site cannot send e-mail itself. The very first order makes
FormSubmit send an activation e-mail to `order.email`; click the link in it
once. Orders only arrive after that.

Discount: switched off (`freeEvery: null` in `js/katalog.js`). With a number,
e.g. `freeEvery: 5`, every 5th cookie of an order is free (pay 4, get 5) and
the cart, the order summary and the order e-mail show it.

The cart is saved in the visitor's own browser and survives a page reload.
It is emptied after an order has been sent.

## Host on GitHub Pages

Target: repository `darlings-cookies` in the account `darmadeleine-ui`.
The site address will be https://darmadeleine-ui.github.io/darlings-cookies/

1. Sign in to GitHub as `darmadeleine-ui` and open https://github.com/new
2. Repository name: `darlings-cookies`. Visibility: Public. Do not add a
   README, .gitignore or licence. Click "Create repository".
3. On the empty repository page click "uploading an existing file".
4. Open this folder on your computer, select everything inside it
   (`index.html`, `README.md`, and the folders `css`, `js`, `images`) and
   drag it onto the upload area. `index.html` must end up at the top level,
   not inside another folder.
5. Click "Commit changes".
6. Go to Settings → Pages. Under "Build and deployment" choose Source
   "Deploy from a branch", branch `main`, folder `/ (root)`, and click Save.
7. Wait a minute or two, then open the site address above.

To change something later, edit the file on github.com (pencil icon) or
upload a new version of it the same way. The site updates by itself after
each commit.

## Credits

Fonts: Bagel Fat One and Andika, both under the SIL Open Font License 1.1.
The illustrations were trimmed of empty margins and resized for the web;
the drawings themselves are unchanged.

The paintings in the games (`images/spiel/`) are cropped reproductions from
Wikimedia Commons of works in the public domain: Mona Lisa (Leonardo da
Vinci), The Starry Night, Sunflowers and Bedroom in Arles (Vincent van Gogh),
The Scream (Edvard Munch, 1893), The Great Wave off Kanagawa (Katsushika
Hokusai), Girl with a Pearl Earring (Jan Vermeer), American Gothic (Grant
Wood, 1930), The Creation of Adam (Michelangelo), The Kiss (Gustav Klimt), A
Sunday Afternoon on the Island of La Grande Jatte (Georges Seurat), The Tower
of Babel (Pieter Bruegel the Elder), The Night Watch (Rembrandt), Wanderer
above the Sea of Fog (Caspar David Friedrich) and Water Lilies (Claude Monet).

The graffiti lettering of Dough Vinci's signature is Londrina Solid Black
(`fonts/`), SIL Open Font License 1.1.
