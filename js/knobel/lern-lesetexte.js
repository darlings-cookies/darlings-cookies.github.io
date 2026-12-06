/* =====================================================================
   Schulzimmer · Deutsch · Texte für «Lesen» (selbst geschrieben, 3. Klasse)
   n: Niveau 1 (kurz), 2 (mittel), 3 (länger, mit Fragen zum Mitdenken)
   Fragen (f):
     { t: "mc", f: Frage, a: [richtige Antwort, …], b: Beleg im Text, s: true = mitdenken }
     { t: "sn", f: Aussage, r: true|false, b: Beleg }       «stimmt / stimmt nicht»
     { t: "ord", f: Auftrag, s: [Sätze in der richtigen Reihenfolge] }
     { t: "tipp", f: Auftrag, w: Wort im Text, b: Beleg (enthält das Wort) }
   Der Beleg ist ein Stück Text, das genau so im Text steht: «Lösung prüfen»
   zeigt, wo die Antwort steht.
   ===================================================================== */
window.KnobelLesetexte = [
  /* ---------- Niveau 1 ---------- */
  { id: "hund", n: 1, titel: "Der neue Hund",
    text: "Lina hat einen neuen Hund. Er heisst Bello. Bello ist klein und hat braune Ohren. Jeden Morgen geht Lina mit Bello in den Park. Dort rennt er über die Wiese und holt den Ball. Manchmal bringt er auch einen Stock mit. Am liebsten frisst Bello Karotten. Am Abend schläft er in seinem Körbchen neben Linas Bett. Lina streichelt ihn, bis er einschläft.",
    f: [
      { t: "mc", f: "Wie heisst Linas Hund?", a: ["Bello", "Bruno", "Max"], b: "Er heisst Bello." },
      { t: "sn", f: "Bello hat braune Ohren.", r: true, b: "Bello ist klein und hat braune Ohren." },
      { t: "tipp", f: "Tipp auf das Wort, das sagt, was Bello am liebsten frisst.", w: "Karotten", b: "Am liebsten frisst Bello Karotten." },
      { t: "sn", f: "Bello schläft in der Küche.", r: false, b: "Am Abend schläft er in seinem Körbchen neben Linas Bett." }
    ] },
  { id: "znueni", n: 1, titel: "Znüni tauschen",
    text: "In der Pause packt Noah sein Znüni aus. Heute hat er einen Apfel und ein Stück Brot dabei. Seine Freundin Mia hat Rüebli und Käse. Die beiden tauschen. Das machen sie fast jeden Tag. Noah bekommt ein Rüebli, und Mia bekommt die Hälfte vom Apfel. Dann rennen sie auf den Pausenplatz und spielen Fangen. Nach der Pause haben beide rote Backen.",
    f: [
      { t: "mc", f: "Was hat Noah heute dabei?", a: ["Einen Apfel und Brot", "Rüebli und Käse", "Eine Birne"], b: "Heute hat er einen Apfel und ein Stück Brot dabei." },
      { t: "sn", f: "Mia hat Käse dabei.", r: true, b: "Seine Freundin Mia hat Rüebli und Käse." },
      { t: "mc", f: "Was bekommt Mia von Noah?", a: ["Die Hälfte vom Apfel", "Das ganze Brot", "Ein Rüebli"], b: "Mia bekommt die Hälfte vom Apfel." },
      { t: "tipp", f: "Tipp auf das Wort, das sagt, was die beiden auf dem Pausenplatz spielen.", w: "Fangen", b: "spielen Fangen." }
    ] },
  { id: "guetzli", n: 1, titel: "Gold Standard backt",
    text: "Gold Standard steht früh in seiner Backstube. Er backt Guetzli für das Café. Zuerst mischt er Mehl, Butter und Zucker. Dann formt er kleine Sterne. Die Sterne kommen für zehn Minuten in den Ofen. Danach verziert er jeden Stern mit weissem Zuckerguss. Bald riecht das ganze Café nach Guetzli. Die ersten Gäste freuen sich schon. Gold Standard lächelt zufrieden.",
    f: [
      { t: "mc", f: "Welche Form haben die Guetzli?", a: ["Sterne", "Herzen", "Monde"], b: "Dann formt er kleine Sterne." },
      { t: "sn", f: "Die Sterne bleiben eine Stunde im Ofen.", r: false, b: "Die Sterne kommen für zehn Minuten in den Ofen." },
      { t: "tipp", f: "Tipp auf das Wort, das sagt, wo Gold Standard am Morgen steht.", w: "Backstube", b: "Gold Standard steht früh in seiner Backstube." },
      { t: "mc", f: "Was mischt Gold Standard zuerst?", a: ["Mehl, Butter und Zucker", "Milch und Eier", "Schokolade und Honig"], b: "Zuerst mischt er Mehl, Butter und Zucker." }
    ] },
  { id: "schneemann", n: 1, titel: "Der Schneemann",
    text: "Über Nacht hat es geschneit. Elias und seine Schwester Lea ziehen warme Jacken an. Im Garten rollen sie drei Kugeln. Die grösste Kugel kommt nach unten. Als Nase bekommt der Schneemann ein Rüebli. Für die Augen suchen sie zwei dunkle Steine. Lea holt noch einen roten Schal. Jetzt friert der Schneemann bestimmt nicht mehr. Die Kinder klatschen in die Hände.",
    f: [
      { t: "sn", f: "Elias hat einen Bruder.", r: false, b: "Elias und seine Schwester Lea" },
      { t: "mc", f: "Wie viele Kugeln rollen die Kinder?", a: ["Drei", "Zwei", "Vier"], b: "Im Garten rollen sie drei Kugeln." },
      { t: "tipp", f: "Tipp auf das Wort, das sagt, was der Schneemann als Nase bekommt.", w: "Rüebli", b: "Als Nase bekommt der Schneemann ein Rüebli." },
      { t: "sn", f: "Lea holt einen roten Schal.", r: true, b: "Lea holt noch einen roten Schal." }
    ] },
  { id: "schnecke", n: 1, titel: "Die Schnecke Susi",
    text: "Susi ist eine Schnecke. Ihr Haus trägt sie immer auf dem Rücken. Sie wohnt unter einem grossen Salatblatt im Garten. Susi ist sehr langsam. Für den Weg bis zum Gartentor braucht sie einen ganzen Tag. Wenn es regnet, ist Susi glücklich. Dann kriecht sie aus ihrem Haus und schaut sich die Welt an. Am liebsten frisst sie frische Salatblätter.",
    f: [
      { t: "mc", f: "Wo wohnt Susi?", a: ["Unter einem Salatblatt", "Auf einem Baum", "Im Haus der Familie"], b: "Sie wohnt unter einem grossen Salatblatt im Garten." },
      { t: "sn", f: "Susi ist schnell.", r: false, b: "Susi ist sehr langsam." },
      { t: "tipp", f: "Tipp auf das Wort, das sagt, wie sich Susi fühlt, wenn es regnet.", w: "glücklich", b: "Wenn es regnet, ist Susi glücklich." },
      { t: "mc", f: "Wie lange braucht Susi bis zum Gartentor?", a: ["Einen ganzen Tag", "Eine Minute", "Eine Woche"], b: "Für den Weg bis zum Gartentor braucht sie einen ganzen Tag." }
    ] },
  { id: "markt", n: 1, titel: "Am Wochenmarkt",
    text: "Am Samstag geht Sofia mit ihrem Papa auf den Markt. Es gibt viele Stände mit Gemüse, Früchten und Blumen. Überall riecht es nach frischem Brot. Papa kauft Tomaten und einen grossen Kürbis. Sofia darf einen Strauss Sonnenblumen aussuchen. Am Käsestand bekommt sie ein Stück Käse zum Probieren. Es schmeckt sehr fein. Zufrieden tragen sie die vollen Taschen nach Hause.",
    f: [
      { t: "mc", f: "An welchem Tag gehen sie auf den Markt?", a: ["Am Samstag", "Am Montag", "Am Freitag"], b: "Am Samstag geht Sofia mit ihrem Papa auf den Markt." },
      { t: "sn", f: "Papa kauft einen Kürbis.", r: true, b: "Papa kauft Tomaten und einen grossen Kürbis." },
      { t: "tipp", f: "Tipp auf das Wort, das sagt, welche Blumen Sofia aussucht.", w: "Sonnenblumen", b: "Sofia darf einen Strauss Sonnenblumen aussuchen." },
      { t: "sn", f: "Der Käse schmeckt Sofia nicht.", r: false, b: "Es schmeckt sehr fein." }
    ] },
  { id: "meer", n: 1, titel: "Dough Vinci malt das Meer",
    text: "Dough Vinci steht vor einer grossen, weissen Leinwand. Heute will er das Meer malen. Er nimmt viel Blau und ein bisschen Grün. Mit dem dicken Pinsel malt er Wellen. Zwischen die Wellen tupft er weisse Schaumkronen. Oben malt er eine gelbe Sonne. Zum Schluss setzt er ein kleines rotes Boot auf das Wasser. Er ist zufrieden. Dann wäscht er die Pinsel aus.",
    f: [
      { t: "mc", f: "Was will Dough Vinci heute malen?", a: ["Das Meer", "Einen Berg", "Einen Wald"], b: "Heute will er das Meer malen." },
      { t: "tipp", f: "Tipp auf das Wort, das sagt, welche Farbe das Boot hat.", w: "rotes", b: "Zum Schluss setzt er ein kleines rotes Boot auf das Wasser." },
      { t: "sn", f: "Dough Vinci malt die Wellen mit einem dünnen Pinsel.", r: false, b: "Mit dem dicken Pinsel malt er Wellen." },
      { t: "sn", f: "Am Ende ist Dough Vinci zufrieden.", r: true, b: "Er ist zufrieden." }
    ] },
  { id: "ballon", n: 1, titel: "Der blaue Ballon",
    text: "Jonas bekommt an der Chilbi einen blauen Ballon. Er hält die Schnur ganz fest. Plötzlich kommt ein starker Wind. Der Ballon reisst sich los und fliegt hoch in den Himmel. Jonas schaut ihm nach, bis er nur noch ein kleiner Punkt ist. Jonas ist zuerst ein bisschen traurig. Dann kauft ihm seine Mutter ein Lebkuchenherz. Das Lebkuchenherz hängt er sich um den Hals.",
    f: [
      { t: "mc", f: "Welche Farbe hat der Ballon?", a: ["Blau", "Rot", "Gelb"], b: "einen blauen Ballon." },
      { t: "sn", f: "Der Ballon fliegt weg.", r: true, b: "Der Ballon reisst sich los und fliegt hoch in den Himmel." },
      { t: "tipp", f: "Tipp auf das Wort, das sagt, wo Jonas den Ballon bekommt.", w: "Chilbi", b: "Jonas bekommt an der Chilbi einen blauen Ballon." },
      { t: "mc", f: "Was kauft die Mutter am Schluss?", a: ["Ein Lebkuchenherz", "Einen neuen Ballon", "Zuckerwatte"], b: "Dann kauft ihm seine Mutter ein Lebkuchenherz." }
    ] },

  /* ---------- Niveau 2 ---------- */
  { id: "schulreise", n: 2, titel: "Die Schulreise",
    text: "Endlich ist der Tag der Schulreise da! Die Klasse 3b trifft sich um acht Uhr am Bahnhof. Alle haben einen Rucksack mit Znüni und Trinkflasche dabei. Mit dem Zug fahren sie bis Brunnen und dann mit dem Schiff über den See. Auf dem Schiff gibt es ein lautes Horn, und alle halten sich die Ohren zu. Danach wandern sie zu einer Feuerstelle. Dort braten sie Würste und spielen Verstecken. Am Abend sind alle müde, aber glücklich. Im Zug zurück schläft Leon sogar ein.",
    f: [
      { t: "mc", f: "Wo trifft sich die Klasse?", a: ["Am Bahnhof", "Beim Schulhaus", "Am See"], b: "Die Klasse 3b trifft sich um acht Uhr am Bahnhof." },
      { t: "ord", f: "In welcher Reihenfolge passiert es?", s: ["Die Klasse fährt mit dem Zug.", "Sie fahren mit dem Schiff über den See.", "Sie braten Würste an der Feuerstelle.", "Leon schläft im Zug ein."] },
      { t: "sn", f: "Auf dem Schiff ist es ganz still.", r: false, b: "Auf dem Schiff gibt es ein lautes Horn" },
      { t: "tipp", f: "Tipp auf das Wort, das sagt, was die Kinder an der Feuerstelle spielen.", w: "Verstecken", b: "spielen Verstecken." },
      { t: "mc", f: "Wie fühlen sich die Kinder am Abend?", a: ["Müde, aber glücklich", "Traurig", "Wütend"], b: "Am Abend sind alle müde, aber glücklich." }
    ] },
  { id: "schluessel", n: 2, titel: "Choc Noir und der Schlüssel",
    text: "Gold Standard sucht den Schlüssel für das Café. Er war gestern noch am Haken neben der Tür. Choc Noir, der Detektiv, schaut sich genau um. Auf dem Boden sieht er Mehlspuren. Die Spuren führen in die Backstube. Dort liegt der Schlüssel in einer Schüssel mit Mehl! Gold Standard lacht. Er hat am Morgen Teig gemacht und den Schlüssel aus Versehen in die Schüssel gelegt. Choc Noir bekommt zum Dank ein frisches Gipfeli.",
    f: [
      { t: "mc", f: "Was sucht Gold Standard?", a: ["Den Schlüssel", "Seine Brille", "Ein Rezept"], b: "Gold Standard sucht den Schlüssel für das Café." },
      { t: "tipp", f: "Tipp auf das Wort, das sagt, welche Spuren Choc Noir auf dem Boden sieht.", w: "Mehlspuren", b: "Auf dem Boden sieht er Mehlspuren." },
      { t: "ord", f: "Bring die Sätze in die richtige Reihenfolge.", s: ["Gold Standard sucht den Schlüssel.", "Choc Noir findet Spuren auf dem Boden.", "Der Schlüssel liegt in der Schüssel mit Mehl.", "Choc Noir bekommt ein Gipfeli."] },
      { t: "sn", f: "Jemand hat den Schlüssel gestohlen.", r: false, b: "den Schlüssel aus Versehen in die Schüssel gelegt." },
      { t: "mc", f: "Was bekommt Choc Noir zum Dank?", a: ["Ein frisches Gipfeli", "Einen Kuchen", "Einen Schlüssel"], b: "Choc Noir bekommt zum Dank ein frisches Gipfeli." }
    ] },
  { id: "igel", n: 2, titel: "Der Igel im Herbst",
    text: "Im Herbst wird es kühler, und die Tage werden kürzer. Der Igel frisst jetzt besonders viel: Käfer, Würmer und Schnecken. So bekommt er eine dicke Fettschicht. Dann sucht er sich ein Versteck unter einem Laubhaufen oder in einer Hecke. Dort baut er ein Nest aus Blättern. Den ganzen Winter lang schläft der Igel. Er braucht in dieser Zeit fast keine Energie. Erst im Frühling, wenn es wieder warm ist, wacht er auf. Dann hat er grossen Hunger.",
    f: [
      { t: "mc", f: "Was frisst der Igel im Herbst?", a: ["Käfer, Würmer und Schnecken", "Äpfel und Birnen", "Gras und Blumen"], b: "Käfer, Würmer und Schnecken." },
      { t: "sn", f: "Der Igel schläft im Winter.", r: true, b: "Den ganzen Winter lang schläft der Igel." },
      { t: "tipp", f: "Tipp auf das Wort, das sagt, woraus der Igel sein Nest baut.", w: "Blättern", b: "Dort baut er ein Nest aus Blättern." },
      { t: "ord", f: "Was macht der Igel nacheinander?", s: ["Er frisst besonders viel.", "Er sucht ein Versteck.", "Er schläft den ganzen Winter.", "Er wacht im Frühling auf."] },
      { t: "mc", f: "Warum frisst der Igel im Herbst so viel?", a: ["Damit er eine dicke Fettschicht bekommt", "Weil er im Herbst wächst", "Weil es im Herbst warm ist"], b: "So bekommt er eine dicke Fettschicht." }
    ] },
  { id: "sporttag", n: 2, titel: "Sporttag",
    text: "Heute ist Sporttag. Auf dem Sportplatz gibt es viele Posten: Weitsprung, Ballwurf, Sackhüpfen und einen Hindernislauf. Ava ist beim Weitsprung besonders gut. Beim Sackhüpfen fällt sie aber hin und muss lachen. Ihr Freund Luca wirft den Ball am weitesten von allen. Am Mittag gibt es Teigwaren mit Tomatensauce für alle. Am Nachmittag findet die Stafette statt. Die Klasse von Ava und Luca wird Zweite. Alle bekommen eine Urkunde.",
    f: [
      { t: "mc", f: "Wobei ist Ava besonders gut?", a: ["Beim Weitsprung", "Beim Ballwurf", "Beim Hindernislauf"], b: "Ava ist beim Weitsprung besonders gut." },
      { t: "sn", f: "Luca wirft den Ball am weitesten.", r: true, b: "Ihr Freund Luca wirft den Ball am weitesten von allen." },
      { t: "tipp", f: "Tipp auf das Wort, das sagt, was es am Mittag zu essen gibt.", w: "Teigwaren", b: "Am Mittag gibt es Teigwaren mit Tomatensauce für alle." },
      { t: "sn", f: "Die Klasse gewinnt die Stafette.", r: false, b: "Die Klasse von Ava und Luca wird Zweite." },
      { t: "mc", f: "Was passiert Ava beim Sackhüpfen?", a: ["Sie fällt hin und lacht", "Sie gewinnt", "Sie verliert ihren Schuh"], b: "Beim Sackhüpfen fällt sie aber hin und muss lachen." }
    ] },
  { id: "socken", n: 2, titel: "Biscoff Break erfindet",
    text: "Biscoff Break hat eine Idee. Er will eine Maschine bauen, die Socken sortiert. In seiner Werkstatt sammelt er Zahnräder, Schrauben und ein altes Förderband. Drei Tage lang tüftelt er. Endlich ist die Maschine fertig. Biscoff wirft einen Haufen Socken hinein. Die Maschine rattert und brummt. Dann spuckt sie die Socken aus: immer zwei gleiche zusammen! Nur eine einzelne grüne Socke bleibt übrig. «Die andere suche ich morgen», sagt Biscoff und lacht.",
    f: [
      { t: "mc", f: "Was soll die Maschine machen?", a: ["Socken sortieren", "Guetzli backen", "Bilder malen"], b: "Er will eine Maschine bauen, die Socken sortiert." },
      { t: "sn", f: "Biscoff braucht einen Tag für die Maschine.", r: false, b: "Drei Tage lang tüftelt er." },
      { t: "ord", f: "Bring die Sätze in die richtige Reihenfolge.", s: ["Biscoff hat eine Idee.", "Er sammelt Zahnräder und Schrauben.", "Er wirft Socken in die Maschine.", "Eine grüne Socke bleibt übrig."] },
      { t: "tipp", f: "Tipp auf das Wort, das sagt, welche Farbe die einzelne Socke hat.", w: "grüne", b: "Nur eine einzelne grüne Socke bleibt übrig." },
      { t: "mc", f: "Was macht Biscoff am Schluss?", a: ["Er lacht", "Er weint", "Er wirft die Maschine weg"], b: "sagt Biscoff und lacht." }
    ] },
  { id: "raebe", n: 2, titel: "Der Räbeliechtli-Umzug",
    text: "Im November schnitzen die Kinder Räbeliechtli. Eine Räbe ist eine weisse Rübe. Zuerst höhlen sie die Räbe mit einem Löffel aus. Dann schnitzen sie Muster in die Schale: Sterne, Monde und Herzen. In die Räbe kommt eine kleine Kerze. Am Abend, wenn es dunkel ist, laufen alle zusammen durch das Dorf. Die Räbeliechtli leuchten wie kleine Laternen. Die Kinder singen dabei Lieder. Danach gibt es warmen Punsch.",
    f: [
      { t: "mc", f: "Was ist eine Räbe?", a: ["Eine weisse Rübe", "Ein Kürbis", "Eine Laterne aus Papier"], b: "Eine Räbe ist eine weisse Rübe." },
      { t: "ord", f: "Wie macht man ein Räbeliechtli?", s: ["Die Räbe aushöhlen.", "Muster in die Schale schnitzen.", "Eine Kerze hineinstellen.", "Am Abend durch das Dorf laufen."] },
      { t: "tipp", f: "Tipp auf das Wort, das sagt, womit die Kinder die Räbe aushöhlen.", w: "Löffel", b: "Zuerst höhlen sie die Räbe mit einem Löffel aus." },
      { t: "sn", f: "Der Umzug ist am Morgen.", r: false, b: "Am Abend, wenn es dunkel ist, laufen alle zusammen durch das Dorf." },
      { t: "mc", f: "Was gibt es nach dem Umzug?", a: ["Warmen Punsch", "Kalten Sirup", "Heisse Schokolade"], b: "Danach gibt es warmen Punsch." }
    ] },
  { id: "zoo", n: 2, titel: "Im Zoo",
    text: "Die Familie Meier besucht den Zoo. Zuerst gehen sie zu den Elefanten. Ein Elefant spritzt mit dem Rüssel Wasser auf seinen Rücken. Dann schauen sie den Pinguinen zu. Die Pinguine watscheln lustig und springen ins Wasser. Bei den Löwen ist es ruhig, denn die Löwen schlafen in der Sonne. Zum Schluss gehen sie ins Haus mit den Schmetterlingen. Ein blauer Schmetterling setzt sich auf Papas Hut. Alle müssen lachen.",
    f: [
      { t: "mc", f: "Welche Tiere besucht die Familie zuerst?", a: ["Die Elefanten", "Die Löwen", "Die Pinguine"], b: "Zuerst gehen sie zu den Elefanten." },
      { t: "sn", f: "Die Löwen schlafen.", r: true, b: "denn die Löwen schlafen in der Sonne." },
      { t: "tipp", f: "Tipp auf das Wort, das sagt, womit der Elefant Wasser spritzt.", w: "Rüssel", b: "Ein Elefant spritzt mit dem Rüssel Wasser auf seinen Rücken." },
      { t: "ord", f: "In welcher Reihenfolge besucht die Familie die Tiere?", s: ["Elefanten", "Pinguine", "Löwen", "Schmetterlinge"] },
      { t: "mc", f: "Wo landet der blaue Schmetterling?", a: ["Auf Papas Hut", "Auf Mamas Hand", "Auf einer Blume"], b: "Ein blauer Schmetterling setzt sich auf Papas Hut." }
    ] },
  { id: "buehne", n: 2, titel: "Charming Churros Auftritt",
    text: "Heute Abend tanzt Charming Churro auf der grossen Bühne. Vor dem Auftritt ist sie ein bisschen nervös. Sie übt ihre Schritte noch einmal hinter dem Vorhang. Sweetheart bringt ihr eine Tasse Tee und sagt: «Du schaffst das!» Dann geht der Vorhang auf. Die Musik beginnt, und Charming Churro dreht sich im Scheinwerferlicht. Am Ende klatschen alle laut. Charming Churro verbeugt sich und lächelt. Die Nervosität ist weg.",
    f: [
      { t: "mc", f: "Wo tanzt Charming Churro heute?", a: ["Auf der grossen Bühne", "Im Café", "Im Park"], b: "Heute Abend tanzt Charming Churro auf der grossen Bühne." },
      { t: "sn", f: "Vor dem Auftritt ist Charming Churro nervös.", r: true, b: "Vor dem Auftritt ist sie ein bisschen nervös." },
      { t: "tipp", f: "Tipp auf das Wort, das sagt, was Sweetheart ihr bringt.", w: "Tee", b: "Sweetheart bringt ihr eine Tasse Tee" },
      { t: "ord", f: "Bring die Sätze in die richtige Reihenfolge.", s: ["Charming Churro übt hinter dem Vorhang.", "Sweetheart bringt ihr Tee.", "Der Vorhang geht auf.", "Alle klatschen."] },
      { t: "mc", f: "Was sagt Sweetheart zu Charming Churro?", a: ["«Du schaffst das!»", "«Pass auf!»", "«Viel Spass!»"], b: "«Du schaffst das!»" }
    ] },

  /* ---------- Niveau 3 ---------- */
  { id: "muetze", n: 3, titel: "Die verlorene Mütze",
    text: "Es ist ein kalter Morgen im Januar. Elias läuft wie immer zur Schule. Unterwegs trifft er seinen Freund Jonas, und die beiden machen eine Schneeballschlacht. Als Elias im Schulzimmer ankommt, merkt er, dass seine rote Mütze fehlt. Er ist traurig, denn seine Grossmutter hat sie selbst gestrickt. In der Pause sucht er überall: auf dem Pausenplatz, bei den Velos und im Gang. Nichts! Nach der Schule geht er denselben Weg zurück. Neben einem Gartenzaun sieht er etwas Rotes im Schnee leuchten. Es ist seine Mütze! Sie ist nass, aber nicht kaputt. Zu Hause legt er sie auf die Heizung zum Trocknen.",
    f: [
      { t: "mc", f: "Was machen Elias und Jonas auf dem Schulweg?", a: ["Eine Schneeballschlacht", "Ein Wettrennen", "Einen Schneemann"], b: "die beiden machen eine Schneeballschlacht." },
      { t: "mc", s: true, f: "Wo hat Elias die Mütze wohl verloren?", a: ["Auf dem Schulweg, bei der Schneeballschlacht", "Im Schulzimmer", "Bei den Velos"], b: "Neben einem Gartenzaun sieht er etwas Rotes im Schnee leuchten." },
      { t: "sn", f: "Die Grossmutter hat die Mütze gestrickt.", r: true, b: "denn seine Grossmutter hat sie selbst gestrickt." },
      { t: "ord", f: "Bring die Sätze in die richtige Reihenfolge.", s: ["Elias macht eine Schneeballschlacht.", "Er merkt, dass die Mütze fehlt.", "Er sucht in der Pause überall.", "Er findet die Mütze neben einem Zaun."] },
      { t: "tipp", f: "Tipp auf das Wort, das sagt, wo Elias die Mütze zum Trocknen hinlegt.", w: "Heizung", b: "Zu Hause legt er sie auf die Heizung zum Trocknen." }
    ] },
  { id: "baumhaus", n: 3, titel: "Das Baumhaus",
    text: "Lea und ihr Bruder Noah wollen ein Baumhaus bauen. Ihr Onkel ist Schreiner und hilft ihnen. Zuerst zeichnen die Kinder einen Plan. Das Baumhaus soll ein Fenster, ein Dach und eine Strickleiter haben. Der Onkel bringt Bretter, Nägel und eine Säge mit. Zwei Wochenenden lang sägen, hämmern und streichen sie. Noah haut sich einmal auf den Daumen und ruft laut: «Aua!» Lea holt sofort ein Pflaster. Endlich ist das Baumhaus fertig. Es ist grün angestrichen und hat sogar eine kleine Glocke. Am ersten Abend dürfen die beiden darin übernachten. Sie hören die Eulen rufen und flüstern bis spät in die Nacht.",
    f: [
      { t: "mc", f: "Wer hilft den Kindern beim Bauen?", a: ["Ihr Onkel", "Ihre Mutter", "Ein Nachbar"], b: "Ihr Onkel ist Schreiner und hilft ihnen." },
      { t: "sn", f: "Das Baumhaus soll eine Strickleiter haben.", r: true, b: "Das Baumhaus soll ein Fenster, ein Dach und eine Strickleiter haben." },
      { t: "mc", s: true, f: "Warum kann der Onkel gut helfen?", a: ["Er ist Schreiner und kennt sich mit Holz aus", "Er wohnt in einem Baum", "Er ist der Lehrer der Kinder"], b: "Ihr Onkel ist Schreiner" },
      { t: "tipp", f: "Tipp auf das Wort, das sagt, welche Farbe das Baumhaus hat.", w: "grün", b: "Es ist grün angestrichen" },
      { t: "mc", s: true, f: "Wie geht es den beiden in der ersten Nacht wohl?", a: ["Sie sind aufgeregt und fröhlich", "Sie langweilen sich", "Sie haben Streit"], b: "flüstern bis spät in die Nacht." }
    ] },
  { id: "drache", n: 3, titel: "Sweetheart hilft",
    text: "Auf dem Weg zum Café sieht Sweetheart ein kleines Mädchen am Brunnen. Es weint und hält einen kaputten Drachen in der Hand. Der Wind hat den Drachen gegen einen Baum geblasen, und jetzt hat er ein Loch. Sweetheart setzt sich neben das Mädchen. Er fragt, wie es heisst. «Mila», sagt das Mädchen leise. Sweetheart hat eine Idee. Im Café hat Gold Standard Klebeband und buntes Papier. Zusammen flicken sie das Loch mit einem Herz aus rotem Papier. Mila lacht wieder. Am Nachmittag fliegt der Drache höher als je zuvor, mit einem roten Herz in der Mitte.",
    f: [
      { t: "mc", f: "Warum weint das Mädchen?", a: ["Ihr Drache ist kaputt", "Sie hat sich verlaufen", "Sie hat Hunger"], b: "Es weint und hält einen kaputten Drachen in der Hand." },
      { t: "tipp", f: "Tipp auf das Wort, das sagt, wie das Mädchen heisst.", w: "Mila", b: "«Mila», sagt das Mädchen leise." },
      { t: "sn", f: "Der Drache hat ein Loch, weil ein Hund hineingebissen hat.", r: false, b: "Der Wind hat den Drachen gegen einen Baum geblasen, und jetzt hat er ein Loch." },
      { t: "ord", f: "Bring die Sätze in die richtige Reihenfolge.", s: ["Sweetheart sieht ein weinendes Mädchen.", "Er setzt sich neben sie.", "Sie flicken den Drachen im Café.", "Der Drache fliegt wieder."] },
      { t: "mc", s: true, f: "Wie ist Sweetheart in dieser Geschichte?", a: ["Hilfsbereit", "Ungeduldig", "Ängstlich"], b: "Sweetheart setzt sich neben das Mädchen." }
    ] },
  { id: "wasser", n: 3, titel: "Woher kommt der Regen?",
    text: "Woher kommt eigentlich der Regen? Wenn die Sonne scheint, wird das Wasser in Seen, Flüssen und im Meer warm. Ein Teil davon steigt als unsichtbarer Wasserdampf in die Luft. Weit oben ist es kalt. Dort wird der Dampf wieder zu winzigen Tröpfchen. Viele Tröpfchen zusammen bilden eine Wolke. Wenn die Tröpfchen grösser und schwerer werden, fallen sie als Regen auf die Erde. Im Winter, wenn es sehr kalt ist, fallen sie als Schnee. Das Wasser fliesst in Bäche und Flüsse und zurück ins Meer. Dann beginnt alles von vorne. Das nennt man den Wasserkreislauf.",
    f: [
      { t: "mc", f: "Was macht die Sonne mit dem Wasser?", a: ["Sie macht es warm", "Sie macht es salzig", "Sie macht es kalt"], b: "wird das Wasser in Seen, Flüssen und im Meer warm." },
      { t: "ord", f: "Wie entsteht Regen?", s: ["Das Wasser wird warm.", "Wasserdampf steigt in die Luft.", "Tröpfchen bilden eine Wolke.", "Es regnet."] },
      { t: "tipp", f: "Tipp auf das Wort, das sagt, was viele Tröpfchen zusammen bilden.", w: "Wolke", b: "Viele Tröpfchen zusammen bilden eine Wolke." },
      { t: "sn", f: "Im Winter fällt manchmal Schnee statt Regen.", r: true, b: "Im Winter, wenn es sehr kalt ist, fallen sie als Schnee." },
      { t: "mc", s: true, f: "Warum heisst es «Kreislauf»?", a: ["Weil alles immer wieder von vorne beginnt", "Weil die Wolken rund sind", "Weil das Wasser im Kreis um den See fliesst"], b: "Dann beginnt alles von vorne." }
    ] },
  { id: "alp", n: 3, titel: "Ein Tag auf der Alp",
    text: "In den Sommerferien besucht Sofia ihre Tante auf der Alp. Die Alp liegt hoch oben in den Bergen, weit weg vom Dorf. Morgens um fünf Uhr werden die Kühe gemolken. Sofia darf helfen und trägt den Milchkessel. Aus der Milch macht die Tante in einem grossen Kupferkessel Käse. Am Mittag essen sie Brot mit Alpkäse auf der Bank vor der Hütte. Am Nachmittag sucht Sofia mit dem Hund Bläss die Ziegen, die zu weit gelaufen sind. Am Abend ist der Himmel voller Sterne, viel mehr als in der Stadt. Sofia ist sehr müde, aber sie will gar nicht mehr nach Hause.",
    f: [
      { t: "mc", f: "Wann werden die Kühe gemolken?", a: ["Um fünf Uhr am Morgen", "Am Mittag", "Am Abend"], b: "Morgens um fünf Uhr werden die Kühe gemolken." },
      { t: "tipp", f: "Tipp auf das Wort, das sagt, worin die Tante Käse macht.", w: "Kupferkessel", b: "in einem grossen Kupferkessel Käse." },
      { t: "sn", f: "Sofia sucht die Ziegen mit dem Hund.", r: true, b: "sucht Sofia mit dem Hund Bläss die Ziegen" },
      { t: "mc", s: true, f: "Warum sieht man auf der Alp mehr Sterne als in der Stadt?", a: ["Weil es dort dunkler ist, ohne Lichter der Stadt", "Weil es dort mehr Sterne gibt", "Weil man dort länger aufbleiben darf"], b: "viel mehr als in der Stadt." },
      { t: "mc", s: true, f: "Wie gefällt Sofia die Zeit auf der Alp?", a: ["Sehr gut, sie möchte bleiben", "Gar nicht", "Sie hat Heimweh"], b: "aber sie will gar nicht mehr nach Hause." }
    ] },
  { id: "katze", n: 3, titel: "Die Bibliotheks-Katze",
    text: "In der Bibliothek von Wil wohnt eine Katze. Sie heisst Fräulein Seite. Niemand weiss genau, woher sie gekommen ist. Eines Morgens sass sie einfach auf dem Rückgabekasten. Die Bibliothekarin gab ihr eine Schale Wasser, und seitdem bleibt sie. Fräulein Seite schläft am liebsten im Regal mit den Tierbüchern. Wenn Kinder vorlesen, setzt sie sich dazu und schnurrt. Manche Kinder lesen extra laut, damit die Katze gut zuhört. Nur einmal gab es Ärger: Fräulein Seite warf einen Stapel Bücher um, weil sie eine Fliege jagte. Seitdem steht neben dem Regal ein Schild: «Achtung, Katze bei der Arbeit!»",
    f: [
      { t: "mc", f: "Wo schläft Fräulein Seite am liebsten?", a: ["Im Regal mit den Tierbüchern", "Auf dem Rückgabekasten", "Unter dem Tisch"], b: "Fräulein Seite schläft am liebsten im Regal mit den Tierbüchern." },
      { t: "sn", f: "Man weiss genau, woher die Katze kommt.", r: false, b: "Niemand weiss genau, woher sie gekommen ist." },
      { t: "tipp", f: "Tipp auf das Wort, das sagt, was die Katze tut, wenn Kinder vorlesen.", w: "schnurrt", b: "setzt sie sich dazu und schnurrt." },
      { t: "mc", f: "Warum lesen manche Kinder extra laut?", a: ["Damit die Katze gut zuhört", "Weil sie schlecht hören", "Weil es in der Bibliothek laut ist"], b: "damit die Katze gut zuhört." },
      { t: "mc", s: true, f: "Warum steht das Schild wohl neben dem Regal?", a: ["Damit alle wissen, dass die Katze dort herumspringen kann", "Weil die Katze verkauft wird", "Weil man dort nicht lesen darf"], b: "Seitdem steht neben dem Regal ein Schild" }
    ] },
  { id: "bienen", n: 3, titel: "Die fleissigen Bienen",
    text: "Eine Honigbiene lebt mit vielen tausend anderen Bienen in einem Bienenstock. Jede Biene hat eine Aufgabe. Die Königin legt Eier, manchmal über tausend an einem Tag. Junge Arbeiterinnen putzen die Waben und füttern die Larven. Ältere Arbeiterinnen fliegen hinaus und sammeln Nektar und Blütenstaub. Wenn eine Biene eine Wiese voller Blumen gefunden hat, fliegt sie zurück und tanzt. Mit diesem Tanz zeigt sie den anderen, in welche Richtung sie fliegen müssen. Aus dem Nektar machen die Bienen Honig. Ohne Bienen gäbe es viel weniger Äpfel, Kirschen und Erdbeeren, denn die Bienen bestäuben die Blüten.",
    f: [
      { t: "mc", f: "Was macht die Königin?", a: ["Sie legt Eier", "Sie sammelt Nektar", "Sie putzt die Waben"], b: "Die Königin legt Eier" },
      { t: "tipp", f: "Tipp auf das Wort, das sagt, was die Bienen aus dem Nektar machen.", w: "Honig", b: "Aus dem Nektar machen die Bienen Honig." },
      { t: "sn", f: "Junge Arbeiterinnen fliegen hinaus und sammeln Nektar.", r: false, b: "Junge Arbeiterinnen putzen die Waben und füttern die Larven." },
      { t: "mc", f: "Warum tanzt eine Biene?", a: ["Sie zeigt den anderen den Weg zu den Blumen", "Sie freut sich über den Honig", "Sie will die Königin wecken"], b: "Mit diesem Tanz zeigt sie den anderen, in welche Richtung sie fliegen müssen." },
      { t: "mc", s: true, f: "Was würde passieren, wenn es keine Bienen gäbe?", a: ["Es gäbe weniger Früchte", "Es gäbe mehr Blumen", "Es gäbe mehr Honig"], b: "Ohne Bienen gäbe es viel weniger Äpfel, Kirschen und Erdbeeren" }
    ] },
  { id: "estrich", n: 3, titel: "Das Geheimnis im Estrich",
    text: "Bei Regenwetter spielen Luca und seine Cousine Ava im Estrich von Grossvaters Haus. Dort ist es staubig und ein bisschen unheimlich. In einer Ecke steht eine alte Holzkiste mit einem rostigen Schloss. Luca rüttelt daran, aber sie geht nicht auf. Ava entdeckt an einem Nagel einen kleinen Schlüssel. Er passt! Langsam heben sie den Deckel. In der Kiste liegen Fotos, ein Taschenmesser und ein Heft voller Zeichnungen von Vögeln. Auf dem Heft steht: «Mein Vogelbuch, 1962». Da kommt Grossvater die Treppe herauf und lächelt. «Das habe ich gemalt, als ich so alt war wie ihr», sagt er. Den Rest des Nachmittags erzählt er Geschichten von früher.",
    f: [
      { t: "mc", f: "Wo spielen die Kinder?", a: ["Im Estrich", "Im Keller", "Im Garten"], b: "im Estrich von Grossvaters Haus." },
      { t: "tipp", f: "Tipp auf das Wort, das sagt, wo Ava den Schlüssel entdeckt.", w: "Nagel", b: "Ava entdeckt an einem Nagel einen kleinen Schlüssel." },
      { t: "ord", f: "Bring die Sätze in die richtige Reihenfolge.", s: ["Luca rüttelt an der Kiste.", "Ava findet einen Schlüssel.", "Sie öffnen die Kiste.", "Grossvater erzählt Geschichten."] },
      { t: "mc", s: true, f: "Wem gehört das Vogelbuch?", a: ["Dem Grossvater", "Luca", "Ava"], b: "«Das habe ich gemalt, als ich so alt war wie ihr»" },
      { t: "sn", s: true, f: "Die Kinder spielen im Estrich, weil es draussen regnet.", r: true, b: "Bei Regenwetter spielen Luca und seine Cousine Ava im Estrich" }
    ] }
];
