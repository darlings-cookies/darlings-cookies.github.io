/* =====================================================================
   Schulzimmer · English Reading: kurze englische Texte (selbst geschrieben,
   mit den Wörtern der Units 1–6 und sehr einfachem Englisch), je 4–5 Fragen.
   lv: 1 kurz (30–40 Wörter), 2 mittel (50–60), 3 länger (55–75).
   Fragen (q Englisch, qde Deutsch als Hilfe):
     mc     a: Antworten, r: Index der richtigen
     rw     r: true = «right», false = «wrong»
     tap    wort: das Wort, das im Text angetippt werden soll
     order  s: drei Sätze aus dem Text, in der richtigen Reihenfolge
   beleg: die Stelle im Text, die gezeigt wird (genau so im Text).
   ===================================================================== */
window.KnobelEnglischLesen = [
  { id: "u1a", unit: 1, lv: 1, titel: "Hello, I am Mia!",
    text: "Hello, my name is Mia. I am from Switzerland. I live in Zurich with my mother, my father and my brother Leo. We have a dog. His name is Bello. I speak German and English. My best friend is Lily.",
    fragen: [
      { t: "mc", q: "Where is Mia from?", qde: "Woher kommt Mia?", a: ["Switzerland", "Italy", "England"], r: 0, beleg: "I am from Switzerland." },
      { t: "rw", q: "Mia has a cat.", qde: "Mia hat eine Katze.", r: false, beleg: "We have a dog." },
      { t: "tap", q: "Tap the word for «Bruder».", qde: "Tippe das Wort für «Bruder» an.", wort: "brother" },
      { t: "mc", q: "Which languages does Mia speak?", qde: "Welche Sprachen spricht Mia?", a: ["German and English", "French and Italian", "German and French"], r: 0, beleg: "I speak German and English." },
      { t: "rw", q: "Lily is Mia’s best friend.", qde: "Lily ist Mias beste Freundin.", r: true, beleg: "My best friend is Lily." }
    ] },
  { id: "u1b", unit: 1, lv: 2, titel: "Charming Churro’s family",
    text: "This is Charming Churro. She lives with her family in a big house. Her grandmother and her grandfather live there too. Charming Churro has a sister and two cousins. Her aunt is from Italy. She speaks Italian and German. Her uncle speaks French. At dinner the family speaks three languages!",
    fragen: [
      { t: "mc", q: "Who lives with Charming Churro?", qde: "Wer wohnt bei Charming Churro?", a: ["her grandmother and her grandfather", "her teacher", "her best friend"], r: 0, beleg: "Her grandmother and her grandfather live there too." },
      { t: "rw", q: "Charming Churro has a brother.", qde: "Charming Churro hat einen Bruder.", r: false, beleg: "Charming Churro has a sister and two cousins." },
      { t: "mc", q: "Where is her aunt from?", qde: "Woher kommt ihre Tante?", a: ["Italy", "France", "Switzerland"], r: 0, beleg: "Her aunt is from Italy." },
      { t: "tap", q: "Tap the word for «Onkel».", qde: "Tippe das Wort für «Onkel» an.", wort: "uncle" },
      { t: "order", q: "Put the sentences in the right order.", qde: "Bring die Sätze in die richtige Reihenfolge.", s: ["This is Charming Churro.", "Her aunt is from Italy.", "At dinner the family speaks three languages!"] }
    ] },
  { id: "u1c", unit: 1, lv: 3, titel: "Leo’s map",
    text: "Leo has a new map. On the map he finds Switzerland, England, France and Italy. “Where are you from?” asks his teacher. “I am from Switzerland,” says Leo. “My grandmother is from England. She speaks English with me.” Leo has a flag on his bedroom wall. It is red and white. His cat Mimi sleeps under the flag every day.",
    fragen: [
      { t: "mc", q: "What does Leo find on the map?", qde: "Was findet Leo auf der Karte?", a: ["Switzerland, England, France and Italy", "only Switzerland", "Cairo and London"], r: 0, beleg: "On the map he finds Switzerland, England, France and Italy." },
      { t: "mc", q: "Who speaks English with Leo?", qde: "Wer spricht Englisch mit Leo?", a: ["his grandmother", "his teacher", "his cat"], r: 0, beleg: "She speaks English with me." },
      { t: "rw", q: "The flag is red and white.", qde: "Die Flagge ist rot und weiss.", r: true, beleg: "It is red and white." },
      { t: "tap", q: "Tap the word for «Katze».", qde: "Tippe das Wort für «Katze» an.", wort: "cat" },
      { t: "rw", q: "Mimi sleeps on the bed.", qde: "Mimi schläft auf dem Bett.", r: false, beleg: "His cat Mimi sleeps under the flag every day." }
    ] },

  { id: "u2a", unit: 2, lv: 1, titel: "Let’s move!",
    text: "Let’s move! Jump on one leg. Turn your head. Shut your eyes. Put your arms up. Clap your hands! Now bend your knees and touch your toes. Great! Your body is happy.",
    fragen: [
      { t: "mc", q: "What do you jump on?", qde: "Worauf springst du?", a: ["one leg", "one hand", "one finger"], r: 0, beleg: "Jump on one leg." },
      { t: "tap", q: "Tap the word for «Kopf».", qde: "Tippe das Wort für «Kopf» an.", wort: "head" },
      { t: "rw", q: "You shut your mouth.", qde: "Du schliesst den Mund.", r: false, beleg: "Shut your eyes." },
      { t: "order", q: "Put the sentences in the right order.", qde: "Bring die Sätze in die richtige Reihenfolge.", s: ["Jump on one leg.", "Clap your hands!", "Now bend your knees and touch your toes."] }
    ] },
  { id: "u2b", unit: 2, lv: 2, titel: "Biscoff’s monster",
    text: "Biscoff draws a funny monster. The monster has a big face with three eyes and one ear. It has a long nose and two teeth. Its neck is very long. The monster has four hands with six fingers on each hand. It has big feet and green toes. Biscoff laughs. “Hello, monster!”",
    fragen: [
      { t: "mc", q: "How many eyes does the monster have?", qde: "Wie viele Augen hat das Monster?", a: ["three", "two", "four"], r: 0, beleg: "three eyes" },
      { t: "rw", q: "The monster has a short neck.", qde: "Das Monster hat einen kurzen Hals.", r: false, beleg: "Its neck is very long." },
      { t: "tap", q: "Tap the word for «Nase».", qde: "Tippe das Wort für «Nase» an.", wort: "nose" },
      { t: "mc", q: "What colour are the toes?", qde: "Welche Farbe haben die Zehen?", a: ["green", "red", "blue"], r: 0, beleg: "green toes" },
      { t: "rw", q: "Each hand has six fingers.", qde: "Jede Hand hat sechs Finger.", r: true, beleg: "six fingers on each hand" }
    ] },
  { id: "u2c", unit: 2, lv: 3, titel: "Tom moves",
    text: "Tom is tall. He has long hair and big feet. Every morning Tom moves his body. He runs in the park. Then he shakes his arms and his hands. “Bones and muscles like to move,” says Tom. One day he kicks his foot too high. Ouch! Now his elbow hurts. His mother puts ice on it. Tomorrow he can run again.",
    fragen: [
      { t: "mc", q: "What does Tom do in the park?", qde: "Was macht Tom im Park?", a: ["He runs.", "He sleeps.", "He eats."], r: 0, beleg: "He runs in the park." },
      { t: "rw", q: "Tom has short hair.", qde: "Tom hat kurze Haare.", r: false, beleg: "He has long hair" },
      { t: "mc", q: "What hurts?", qde: "Was tut weh?", a: ["his elbow", "his nose", "his ear"], r: 0, beleg: "Now his elbow hurts." },
      { t: "tap", q: "Tap the word for «Muskeln».", qde: "Tippe das Wort für «Muskeln» an.", wort: "muscles" },
      { t: "order", q: "Put the sentences in the right order.", qde: "Bring die Sätze in die richtige Reihenfolge.", s: ["Every morning Tom moves his body.", "One day he kicks his foot too high.", "Tomorrow he can run again."] }
    ] },

  { id: "u3a", unit: 3, lv: 1, titel: "I like fruit",
    text: "I like fruit. I like apples and bananas. I don’t like cheese. Do you like fish fingers? My brother likes fish fingers. His favourite food is bread with egg. I eat a carrot every day.",
    fragen: [
      { t: "mc", q: "What does the child like?", qde: "Was mag das Kind?", a: ["apples and bananas", "cheese", "sweets"], r: 0, beleg: "I like apples and bananas." },
      { t: "rw", q: "The child likes cheese.", qde: "Das Kind mag Käse.", r: false, beleg: "I don’t like cheese." },
      { t: "tap", q: "Tap the word for «Ei».", qde: "Tippe das Wort für «Ei» an.", wort: "egg" },
      { t: "mc", q: "What is the brother’s favourite food?", qde: "Was ist das Lieblingsessen des Bruders?", a: ["bread with egg", "cheese", "carrots"], r: 0, beleg: "His favourite food is bread with egg." }
    ] },
  { id: "u3b", unit: 3, lv: 2, titel: "Gold Standard goes shopping",
    text: "Gold Standard has a shopping list: bread, cheese, six eggs and a tomato. In the supermarket he asks, “Can you help me, please? Where are the eggs?” The man says, “The eggs are next to the cheese.” Gold Standard buys all the food. At home he puts the cheese in the fridge and the bread on the table.",
    fragen: [
      { t: "mc", q: "What is on the shopping list?", qde: "Was steht auf der Einkaufsliste?", a: ["bread, cheese, eggs and a tomato", "sweets and crisps", "apples and bananas"], r: 0, beleg: "bread, cheese, six eggs and a tomato" },
      { t: "mc", q: "Where are the eggs?", qde: "Wo sind die Eier?", a: ["next to the cheese", "in the fridge", "under the table"], r: 0, beleg: "The eggs are next to the cheese." },
      { t: "rw", q: "Gold Standard puts the bread in the fridge.", qde: "Gold Standard legt das Brot in den Kühlschrank.", r: false, beleg: "the bread on the table" },
      { t: "tap", q: "Tap the word for «Supermarkt».", qde: "Tippe das Wort für «Supermarkt» an.", wort: "supermarket" }
    ] },
  { id: "u3c", unit: 3, lv: 3, titel: "A party for Choc Noir",
    text: "Choc Noir has a party. He wants sweets, crisps and orange juice. In the supermarket he finds the crisps and the orange juice, but where are the sweets? “Do you have sweets?” he asks. “Yes, they are next to the bread,” says the woman. “Thanks a lot!” At home Choc Noir puts the ice-cream in the freezer and the crisps in the cupboard. Then his friends come. They eat and laugh.",
    fragen: [
      { t: "mc", q: "What does Choc Noir want for the party?", qde: "Was möchte Choc Noir für das Fest?", a: ["sweets, crisps and orange juice", "bread and cheese", "fish fingers"], r: 0, beleg: "He wants sweets, crisps and orange juice." },
      { t: "mc", q: "Where are the sweets?", qde: "Wo sind die Süssigkeiten?", a: ["next to the bread", "in the fridge", "on the table"], r: 0, beleg: "they are next to the bread" },
      { t: "rw", q: "Choc Noir puts the crisps in the freezer.", qde: "Choc Noir legt die Chips in den Tiefkühler.", r: false, beleg: "the crisps in the cupboard" },
      { t: "tap", q: "Tap the word for «Tiefkühler».", qde: "Tippe das Wort für «Tiefkühler» an.", wort: "freezer" },
      { t: "order", q: "Put the sentences in the right order.", qde: "Bring die Sätze in die richtige Reihenfolge.", s: ["Choc Noir has a party.", "Then his friends come.", "They eat and laugh."] }
    ] },

  { id: "u4a", unit: 4, lv: 1, titel: "A snowy day",
    text: "It’s winter. It’s cold and snowy. We put on a pullover, a coat and warm socks. Let’s build a snowman! The snowman is wearing a red hat. In spring it’s warm. The sun is back.",
    fragen: [
      { t: "mc", q: "Which season is it?", qde: "Welche Jahreszeit ist es?", a: ["winter", "summer", "autumn"], r: 0, beleg: "It’s winter." },
      { t: "rw", q: "It’s hot.", qde: "Es ist heiss.", r: false, beleg: "It’s cold and snowy." },
      { t: "tap", q: "Tap the word for «Socken».", qde: "Tippe das Wort für «Socken» an.", wort: "socks" },
      { t: "mc", q: "What is the snowman wearing?", qde: "Was trägt der Schneemann?", a: ["a red hat", "a swimsuit", "a T-shirt"], r: 0, beleg: "The snowman is wearing a red hat." }
    ] },
  { id: "u4b", unit: 4, lv: 2, titel: "Lily at the lake",
    text: "In summer it’s hot and sunny. Lily is wearing a T-shirt and her new swimsuit. She goes to the lake with her father. But then the wind comes. It’s windy and rainy. Lily is wet! “Let’s go home,” says her father. At home she puts on her pullover. Now she is warm again.",
    fragen: [
      { t: "mc", q: "What is Lily wearing at the lake?", qde: "Was trägt Lily am See?", a: ["a T-shirt and a swimsuit", "a coat", "a pullover and socks"], r: 0, beleg: "Lily is wearing a T-shirt and her new swimsuit." },
      { t: "rw", q: "Lily goes to the lake with her mother.", qde: "Lily geht mit ihrer Mutter an den See.", r: false, beleg: "with her father" },
      { t: "mc", q: "What’s the weather like later?", qde: "Wie ist das Wetter später?", a: ["windy and rainy", "hot and sunny", "snowy"], r: 0, beleg: "It’s windy and rainy." },
      { t: "tap", q: "Tap the word for «nass».", qde: "Tippe das Wort für «nass» an.", wort: "wet" },
      { t: "order", q: "Put the sentences in the right order.", qde: "Bring die Sätze in die richtige Reihenfolge.", s: ["In summer it’s hot and sunny.", "But then the wind comes.", "Now she is warm again."] }
    ] },
  { id: "u4c", unit: 4, lv: 3, titel: "The weather today",
    text: "What’s the weather like today? In Zurich it’s cold and rainy. It’s 8 degrees. In Cairo it’s hot and sunny. It’s 30 degrees. In London it’s windy. People put on a coat. In the mountains it’s snowy. Children build a snowman. Dough Vinci is in Cairo. He takes off his pullover and paints the sun.",
    fragen: [
      { t: "mc", q: "What’s the weather like in Zurich?", qde: "Wie ist das Wetter in Zürich?", a: ["cold and rainy", "hot and sunny", "snowy"], r: 0, beleg: "In Zurich it’s cold and rainy." },
      { t: "mc", q: "How many degrees is it in Cairo?", qde: "Wie viel Grad ist es in Kairo?", a: ["30", "8", "25"], r: 0, beleg: "It’s 30 degrees." },
      { t: "rw", q: "In London it’s windy.", qde: "In London ist es windig.", r: true, beleg: "In London it’s windy." },
      { t: "tap", q: "Tap the word for «Sonne».", qde: "Tippe das Wort für «Sonne» an.", wort: "sun" },
      { t: "rw", q: "Dough Vinci puts on his pullover.", qde: "Dough Vinci zieht seinen Pullover an.", r: false, beleg: "He takes off his pullover" }
    ] },

  { id: "u5a", unit: 5, lv: 1, titel: "My morning",
    text: "It’s seven o’clock in the morning. I am getting up. Now I am getting dressed. I am eating breakfast. At noon I am eating lunch at school. In the evening I am reading. At night I am sleeping.",
    fragen: [
      { t: "mc", q: "What time is it?", qde: "Wie spät ist es?", a: ["seven o’clock", "five o’clock", "half past one"], r: 0, beleg: "It’s seven o’clock in the morning." },
      { t: "tap", q: "Tap the word for «Frühstück».", qde: "Tippe das Wort für «Frühstück» an.", wort: "breakfast" },
      { t: "rw", q: "At noon the child is eating dinner.", qde: "Am Mittag isst das Kind das Abendessen.", r: false, beleg: "At noon I am eating lunch at school." },
      { t: "order", q: "Put the sentences in the right order.", qde: "Bring die Sätze in die richtige Reihenfolge.", s: ["I am getting up.", "I am eating breakfast.", "At night I am sleeping."] }
    ] },
  { id: "u5b", unit: 5, lv: 2, titel: "Biscoff’s busy day",
    text: "Biscoff has a busy day. At seven o’clock he is waking up. At half past seven he is eating breakfast. In the morning he is learning at school. In the afternoon he is doing his homework. Then he is playing games with Choc Noir. In the evening he is watching TV. At ten o’clock his cat is sleeping, and Biscoff too.",
    fragen: [
      { t: "mc", q: "When is Biscoff eating breakfast?", qde: "Wann frühstückt Biscoff?", a: ["at half past seven", "at noon", "at ten o’clock"], r: 0, beleg: "At half past seven he is eating breakfast." },
      { t: "mc", q: "Who is playing games with Biscoff?", qde: "Wer spielt mit Biscoff Spiele?", a: ["Choc Noir", "his cat", "his teacher"], r: 0, beleg: "playing games with Choc Noir" },
      { t: "rw", q: "In the evening Biscoff is reading.", qde: "Am Abend liest Biscoff.", r: false, beleg: "In the evening he is watching TV." },
      { t: "tap", q: "Tap the word for «Hausaufgaben».", qde: "Tippe das Wort für «Hausaufgaben» an.", wort: "homework" },
      { t: "order", q: "Put the sentences in the right order.", qde: "Bring die Sätze in die richtige Reihenfolge.", s: ["At seven o’clock he is waking up.", "In the afternoon he is doing his homework.", "In the evening he is watching TV."] }
    ] },
  { id: "u5c", unit: 5, lv: 3, titel: "What time is it?",
    text: "A day has 24 hours. An hour has 60 minutes. A week has seven days, and a year has twelve months. What time is it in Zurich? It’s a quarter past five in the afternoon. And in New York? There it’s a quarter past eleven in the morning. Children in New York are learning at school. Children in Zurich are eating dinner soon.",
    fragen: [
      { t: "mc", q: "How many minutes does an hour have?", qde: "Wie viele Minuten hat eine Stunde?", a: ["60", "24", "12"], r: 0, beleg: "An hour has 60 minutes." },
      { t: "mc", q: "What time is it in Zurich?", qde: "Wie spät ist es in Zürich?", a: ["a quarter past five", "a quarter to five", "half past one"], r: 0, beleg: "It’s a quarter past five in the afternoon." },
      { t: "rw", q: "In New York it’s evening.", qde: "In New York ist es Abend.", r: false, beleg: "a quarter past eleven in the morning" },
      { t: "tap", q: "Tap the word for «Woche».", qde: "Tippe das Wort für «Woche» an.", wort: "week" },
      { t: "rw", q: "A year has twelve months.", qde: "Ein Jahr hat zwölf Monate.", r: true, beleg: "a year has twelve months" }
    ] },

  { id: "u6a", unit: 6, lv: 1, titel: "My house",
    text: "This is my house. The kitchen is downstairs. The fridge is in the kitchen. My bedroom is upstairs. There is a bed, a table and a chair. The cat is on the bed. The dog is under the table.",
    fragen: [
      { t: "mc", q: "Where is the fridge?", qde: "Wo ist der Kühlschrank?", a: ["in the kitchen", "in the bedroom", "in the bathroom"], r: 0, beleg: "The fridge is in the kitchen." },
      { t: "rw", q: "The cat is under the table.", qde: "Die Katze ist unter dem Tisch.", r: false, beleg: "The cat is on the bed." },
      { t: "tap", q: "Tap the word for «Stuhl».", qde: "Tippe das Wort für «Stuhl» an.", wort: "chair" },
      { t: "mc", q: "Where is the dog?", qde: "Wo ist der Hund?", a: ["under the table", "on the bed", "in the kitchen"], r: 0, beleg: "The dog is under the table." }
    ] },
  { id: "u6b", unit: 6, lv: 2, titel: "Three houses",
    text: "Three friends build houses. The first house is made of straw. The second house is made of wood. The third house is made of bricks. Then the wind comes. The straw house and the wood house fall down. The brick house is strong. The friends go inside. It’s warm inside, and they are happy.",
    fragen: [
      { t: "mc", q: "What is the first house made of?", qde: "Woraus ist das erste Haus gemacht?", a: ["straw", "wood", "bricks"], r: 0, beleg: "The first house is made of straw." },
      { t: "rw", q: "The wood house is strong.", qde: "Das Holzhaus ist stark.", r: false, beleg: "The straw house and the wood house fall down." },
      { t: "tap", q: "Tap the word for «Holz».", qde: "Tippe das Wort für «Holz» an.", wort: "wood" },
      { t: "order", q: "Put the sentences in the right order.", qde: "Bring die Sätze in die richtige Reihenfolge.", s: ["Three friends build houses.", "Then the wind comes.", "The friends go inside."] }
    ] },
  { id: "u6c", unit: 6, lv: 3, titel: "Where is the book?",
    text: "Sweetheart looks for his book. Is it in the living room? No. The book is not on the armchair, and it is not behind the lamp. Is it in the bathroom, next to the bathtub? No. He goes up to the attic. There is an old wardrobe, a bookcase and a tent. The book is in front of the tent! “Here you are!” says Sweetheart.",
    fragen: [
      { t: "mc", q: "What is Sweetheart looking for?", qde: "Was sucht Sweetheart?", a: ["his book", "his cat", "his lamp"], r: 0, beleg: "Sweetheart looks for his book." },
      { t: "rw", q: "The book is behind the lamp.", qde: "Das Buch ist hinter der Lampe.", r: false, beleg: "it is not behind the lamp" },
      { t: "mc", q: "Where is the book?", qde: "Wo ist das Buch?", a: ["in front of the tent", "in the bathtub", "on the armchair"], r: 0, beleg: "The book is in front of the tent!" },
      { t: "tap", q: "Tap the word for «Estrich».", qde: "Tippe das Wort für «Estrich» an.", wort: "attic" },
      { t: "rw", q: "There is a bookcase in the attic.", qde: "Im Estrich hat es ein Bücherregal.", r: true, beleg: "a bookcase" }
    ] }
];
