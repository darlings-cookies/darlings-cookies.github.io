/* =====================================================================
   DARLINGS – shop settings and cookie catalogue
   ---------------------------------------------------------------------
   This is the only file you need to edit for day-to-day changes.
   The cards, the sticker pile at the top, the cart and the order text
   are all built from what is written here.
   ===================================================================== */

/* ---------------------------------------------------------------------
   1. SHOP SETTINGS
   --------------------------------------------------------------------- */
window.DARLINGS_SHOP = {

  // true  = test mode. Cookies without a confirmed price use "samplePrice",
  //         the site shows a test banner, and every order e-mail is marked
  //         as «TESTBESTELLUNG».
  // false = live. Only cookies with a confirmed price can be ordered.
  testMode: false,

  // While this text is set, the sale is closed: it is shown in a banner at
  // the top of the homepage, above «So bestellst du» and in the cart in
  // place of the order button. The cart still works, but nobody can fill in
  // or send an order. Set to null once the sale starts.
  saleNotice: "Der Cookie-Verkauf hat noch nicht begonnen. Wir bereiten gerade alles vor. Bald geht es los!",

  // Sample price in CHF, used ONLY in test mode for cookies whose own
  // "price" is still null. It is labelled «Beispielpreis» everywhere.
  samplePrice: 3.5,

  currency: "CHF",

  // Extra charge in CHF for delivery within Lufingen. Pick-up is free.
  deliveryFee: 1,

  // Discount: with a number here (e.g. 5) every 5th cookie in an order is
  // free (pay 4, get 5) and the site says so. null = no discount.
  freeEvery: null,

  // Highest quantity of one cookie in a single order.
  maxPerCookie: 99,

  // Where orders go. When a customer taps «Bestellung senden», the order
  // is e-mailed to this address by the form service FormSubmit
  // (formsubmit.co). Leave "email" null to switch sending off.
  order: {
    email: "darlings.cookies.ch@gmail.com",
    note: null        // optional extra line at the end of every order,
                      // e.g. "Bitte gewünschtes Abholdatum dazuschreiben."
  },

  // Shown under «So bestellst du» and in the order pop-up.
  fulfilment: {
    pickup: "Abholung: Im Schulhaus Gsteig auf dem oberen Pausenplatz.",
    delivery: "Lieferung: An deinen gewünschten Ort in Lufingen. Sie erfolgt am Nachmittag und wird persönlich übergeben.",
    timing: "Das genaue Zeitfenster teilen wir dir mit der Bestellbestätigung mit."
  },
  payment: "Zahlung: Bargeld."
};

/* ---------------------------------------------------------------------
   2. COOKIE CATALOGUE
   ---------------------------------------------------------------------
   One block per character. To add a new character, copy a block, give it
   a new "id", and put its picture into the "images" folder.

   id           short unique name without spaces (used by the cart)
   name         character name, shown exactly as written
   image        path to the illustration (png, jpg or webp, any shape)
   imageAlt     one sentence describing the picture, for screen readers
   description  the personality text on the card
   locked       true = the character is not introduced yet. The page shows
                only a black silhouette called «???», it cannot be ordered,
                and its name, text and picture stay hidden. Set to false
                to unlock it (see tools/lock-characters.py for the
                silhouette in the header picture).
   lockedImage  the black silhouette picture used while locked
   game         the character's mini game: { url, label }. Shown as a button
                under the description. Leave out for no game.
   draft        true = text still waiting for approval (a small
                «Textentwurf» tag is shown in test mode only)
   variety      the cookie variety in a few words (used in the cart and the order)
   flavor       the flavour in a few words, shown in small type under the name
   price        confirmed price in CHF as a number (e.g. 3.5), or null
   available    false = the character stays visible, but cannot be ordered
   accent       the character's sticker colour
   ingredients  shown on the card as «Zutaten»; null hides the line
   allergens    shown on the card as «Allergene»; null hides the line
   turnFrames   number of turn-around pictures and
   runFrames    number of running pictures for the "run into the cart"
                animation. They live in images/run/ and are called
                <id>-turn-1.svg, <id>-turn-2.svg ... (turning away) and
                <id>-1.svg, <id>-2.svg ... (running, seen from behind).
                Leave both out (or null) for a character without these
                pictures: its normal picture then runs instead.
   --------------------------------------------------------------------- */
window.DARLINGS_CATALOGUE = [
  {
    id: "golden-standard",
    name: "Gold Standard",
    image: "images/golden-standard.webp",
    imageAlt: "Gold Standard: ein lächelnder Chocolate-Chip-Cookie mit einer blauen Rosette, auf der eine 1 steht.",
    description: "Mit einer Extraportion Ehrgeiz und mindestens genauso viel guter Laune gebacken. Er liebt Herausforderungen, freut sich über jedes kleine Erfolgserlebnis und jubelt bei den Erfolgen seiner Freunde genauso laut wie bei seinen eigenen. Wenn es etwas zu tun gibt, ist er meistens schon mittendrin.",
    game: { url: "spiele/golden-standard.html?mini=1", label: "Minispiel: Ein perfekter Morgen" },
    draft: false,
    variety: "Classic Chocolate Chip",
    flavor: "Klassischer Chocolate Chip Cookie",
    price: 2,
    available: true,
    accent: "#F2B632",
    turnFrames: 3,
    runFrames: 6,
    ingredients: "Weizenmehl, Butter, Milchschokolade, Rohzucker, Zucker, Eier, Backpulver, Vanilleextrakt, Salz",
    allergens: "Weizen (Gluten), Eier, Milch"
  },
  {
    id: "biscoff-break",
    name: "Biscoff Break",
    image: "images/biscoff-break.webp",
    imageAlt: "Biscoff Break: ein fröhlicher Cookie, der sich am Kopf kratzt und eine übervolle blaue Tasse in der Hand hält.",
    description: "Ein kleines Chaos auf zwei Beinen, aber eines mit ganz viel Herz. Seine besten Geschichten beginnen meistens mit einem «Ups!». Er findet Freude in den unerwartetsten Momenten und macht selbst aus einem Missgeschick eine lustige Erinnerung. Mit ihm wird es garantiert nie langweilig.",
    game: { url: "spiele/biscoff-break.html?mini=1", label: "Minispiel: Die Keksmaschine" },
    draft: false,
    variety: "Biscoff",
    flavor: "Biscoff Cookie mit weissen Schokoladenstücken",
    price: 2,
    available: true,
    accent: "#7FB3D3",
    turnFrames: 3,
    runFrames: 6,
    ingredients: "Weizenmehl, Butter, weisse Schokolade, Rohzucker, Biscoff-Creme, Eier, Zucker, Biscoff-Kekse, Zimt, Maisstärke, Natron, Vanilleextrakt, Salz",
    allergens: "Weizen (Gluten), Eier, Milch, Soja"
  },
  {
    id: "dough-vinci",
    name: "Dough Vinci",
    image: "images/dough-vinci.webp",
    imageAlt: "Dough Vinci: ein Cookie mit farbverschmierter Mütze, Jeansjacke, Pinsel und Farbpalette.",
    description: "Ein bisschen Farbe hier, ein bisschen Chaos da – und schon ist ein Meisterwerk entstanden. Zumindest, wenn man ihn fragt. Dough Vinci denkt gerne ausserhalb der Linien, malt gelegentlich auch darüber hinaus und hält sich für das grösste künstlerische Talent. Kreativität kennt schliesslich keine Regeln. Sehr zu Choc Noirs Leidwesen.",
    game: { url: "spiele/dough-vinci.html?mini=1", label: "Minispiel: Nacht im Museum" },
    draft: false,
    variety: "Oreo",
    flavor: "Bunter Oreo-Cookie",
    price: 2,
    available: true,
    accent: "#EE5C8F",
    turnFrames: 3,
    runFrames: 6,
    ingredients: "Weizenmehl, Butter, Rohzucker, Oreo-Kekse, Zucker, weisse Schokolade, Eier, Maisstärke, Natron, Vanilleextrakt, Lebensmittelfarbe, Salz",
    allergens: "Weizen (Gluten), Eier, Milch, Soja"
  },
  {
    id: "choc-noir",
    name: "Choc Noir",
    image: "images/choc-noir.webp",
    imageAlt: "Choc Noir: ein dunkler Schokoladen-Cookie mit Maske, Handschuhen und roten Turnschuhen.",
    description: "Während andere noch überlegen, was da gerade schiefgelaufen ist, hat Choc Noir bereits einen Plan. Einen Plan B übrigens auch. Er behält den Überblick, kümmert sich um seine Freunde, beweist Mut und rettet regelmässig den Tag. Besonders dann, wenn ein gewisser Künstler wieder einmal eine brillante Idee hatte.",
    game: { url: "spiele/choc-noir.html?mini=1", label: "Minispiel: Auf frischer Tat" },
    draft: false,
    variety: "Triple Chocolate Chip",
    flavor: "Triple Chocolate Chip Cookie",
    price: 2,
    available: true,
    accent: "#C8392D",
    turnFrames: 3,
    runFrames: 6,
    ingredients: "Weizenmehl, Butter, weisse Schokolade und Milchschokolade, Rohzucker, Zucker, Eier, Kakaopulver, Backpulver, Vanilleextrakt, Salz",
    allergens: "Weizen (Gluten), Eier, Milch"
  },
  {
    id: "the-sweetheart",
    name: "Sweetheart",
    image: "images/the-sweetheart.webp",
    imageAlt: "Sweetheart: ein goldener Cookie mit grossen, glänzenden Augen, Karamell und Salzflocken, der ein Herz fest an sich drückt.",
    description: "Ein Cookie, dessen Herz beinahe grösser ist als er selbst. Er sieht das Besondere in anderen, freut sich über die kleinsten Gesten im Alltag und würde am liebsten die ganze Welt einmal fest umarmen. Nur wenn Charming Churro auftaucht, wird aus dem kleinen Herzenshelden ein ziemlich verlegener Cookie.",
    game: { url: "spiele/the-sweetheart.html?mini=1", label: "Minispiel: Ein Herz voller Mut" },
    draft: false,
    variety: "Salted Caramel",
    flavor: "Salted Caramel Cookie",
    price: 2,
    available: true,
    accent: "#F29CA3",
    turnFrames: 3,
    runFrames: 6,
    ingredients: "Weizenmehl, Zucker (zum Teil als Karamell), dunkle Schokolade, Butter, Muscovadozucker, Eier, brauner Zucker, Vanilleextrakt, Backpulver, Natron, Salz, Meersalzflocken",
    allergens: "Weizen (Gluten), Eier, Milch"
  },
  {
    id: "charming-churro",
    name: "Charming Churro",
    image: "images/charming-churro.webp",
    imageAlt: "Charming Churro: ein Cookie im Zimtzucker-Mantel mit roter Schleife und Stöckelschuhen, der eine Kusshand wirft und eine Zimtstange im Arm hält.",
    description: "Ein bisschen Zimt, ein bisschen Glitzer und ganz viel Persönlichkeit. Charming Churro tanzt durchs Leben, als würde irgendwo immer Musik spielen. Sie liebt es, andere zum Lächeln zu bringen, und macht selbst aus einem gewöhnlichen Dienstag einen kleinen Auftritt.",
    game: { url: "spiele/charming-churro.html?mini=1", label: "Minispiel: Bühne frei!" },
    draft: false,
    variety: "Cinnamon Toast Crunch",
    flavor: "Cinnamon Toast Crunch Cookie",
    price: 2,
    available: true,
    accent: "#C97B3A",
    turnFrames: 3,
    runFrames: 6,
    ingredients: "Weizenmehl, Butter, brauner Zucker, Eier, Zucker, Cini Minis Churros (Zimt-Cerealien), Zimt, Vanilleextrakt, Natron, Backpulver, Salz",
    allergens: "Weizen (Gluten), Eier, Milch"
  },
  {
    id: "sunday-in-sicily",
    locked: true,                 // not introduced yet: shown as a black «???» silhouette
    lockedImage: "images/sunday-in-sicily-geheim.webp",
    name: "Sunday in Sicily",
    image: "images/sunday-in-sicily.webp",
    imageAlt: "Sunday in Sicily: ein grüner Pistazien-Cookie im weissen Hemd, die Sonnenbrille auf dem Kopf und eine Espressotasse in der Hand.",
    description: "Eine Extraportion Dolce Vita, gebacken mit einer beneidenswerten Gelassenheit. Sunday in Sicily nimmt das Leben, wie es kommt, und lässt sich auch vom grössten Chaos nicht aus der Ruhe bringen. Er hat ein offenes Ohr, Zeit für seine Freunde und ein Talent dafür, die schönen Dinge im Alltag zu entdecken. Bei ihm fühlt sich sogar ein Montag ein bisschen wie Sonntag an.",
    draft: false,
    variety: "Pistazie",
    flavor: "Pistazien-Cookie mit Pistaziencreme und weissen Schokoladenstücken",
    price: 2,
    available: true,
    accent: "#9DBB5B",
    turnFrames: 3,
    runFrames: 6,
    ingredients: "folgt",
    allergens: "folgt"
  },
  {
    id: "chunky-monkey",
    locked: true,                 // not introduced yet: shown as a black «???» silhouette
    lockedImage: "images/chunky-monkey-geheim.webp",
    name: "Chunky Monkey",
    image: "images/chunky-monkey.webp",
    imageAlt: "Chunky Monkey: ein muskulöser Erdnussbutter-Cookie mit Schokoladenstücken, gestreiftem Stirnband und Schweissbändern, der lachend den Daumen hochhält.",
    description: "Immer mit Schwung durchs Leben! Für Chunky Monkey gibt es kaum etwas Schöneres, als etwas Neues auszuprobieren. Hinfallen, aufstehen, nochmals versuchen – und dabei möglichst viel Spass haben. Seine Begeisterung ist mindestens so ansteckend wie sein breites Grinsen und sein Durchhaltevermögen genauso gross wie seine Muskeln.",
    draft: false,
    variety: "Erdnussbutter",
    flavor: "Erdnussbutter-Cookie mit Schokoladenstücken",
    price: 2,
    available: true,
    accent: "#E2643C",
    turnFrames: 3,
    runFrames: 6,
    ingredients: "folgt",
    allergens: "folgt"
  }
];
