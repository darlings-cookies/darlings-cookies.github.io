/* =====================================================================
   DARLINGS – «The Charming Churro – Born to Perform»: the songs

   Every song is a little composition. The browser plays it (drums, bass,
   chords, melody) and the notes to hit come from the same melody, so the
   notes always fit the music (see js/spiel-charming-churro.js).

   How a song is written down:
     bpm      speed (beats per minute); a section may have its own bpm
     swing    pushes every second eighth note back (0 = straight)
     root     the key note as a MIDI number (60 = middle C)
     scale    major | minor | dorian | mixo | harm (harmonic minor)
     feel     how the band plays (swing, jazz, blues, boogie, waltz,
              ballroom, funk, hiphop, breakbeat, samba, noir, manouche,
              groove, tango, march, electro, disco, pop, festival,
              anthem, ballad, bossa, chacha)
     meter    4 (default) or 3 (waltz)
     stage    where it is played in free play
     form     the order of the sections
   In a melody bar (8 places = eighth notes; 6 in a waltz) a number is a
   step of the scale (1 = key note, 8 = one octave up, "7#" raised,
   "3b" lowered), "-" holds the note on and "." is a rest.
   A section may also have: mark (mechanics that belong to the song itself,
   "b" = a break where the band stops), say (a line shown while it plays),
   bpm, feel, swing, root, scale (changes for that section only).
   The levels of the career add their own marks on top (see -karriere.js).
   ===================================================================== */
(function () {
  "use strict";

  var SONGS = [
    /* ---------- the four songs from the first version ---------- */
    { id: "swing", title: "Cinnamon Swing", album: "classics", style: "Fröhlicher Swing", level: "leicht", bpm: 100, swing: 0.16, root: 60, scale: "major", feel: "swing", stage: "probe",
      form: ["A", "B", "A2"],
      sections: {
        A: { chords: ["C", "C", "F", "C", "Dm", "G7", "C", "G7"],
             mel: ["5 . 6 . 5 . 3 .", "1 . 3 . 5 - - .", "6 . 8 . 6 . 4 .", "5 - - . 3 - . .", "4 . 4 5 6 . 4 .", "5 . 5 6 7 . 5 .", "8 - - . 5 . 3 .", "2 - - . . . 5 ."] },
        B: { chords: ["F", "F", "C", "C", "D7", "D7", "G7", "G7"],
             mel: ["6 . 6 . 8 . 6 .", "4 - - . . 4 5 6", "5 . 5 . 8 . 5 .", "3 - - . . 3 4 5", "6 . 6 . 9 . 6 .", "9 - . 8 6 - . .", "7 . 7 . 9 . 7 .", "5 - - - . 5 6 7"] },
        A2: { chords: ["C", "C", "F", "C", "Dm", "G7", "C", "C"],
              mel: ["5 . 6 . 5 . 3 .", "1 . 3 . 5 - - .", "6 . 8 . 6 . 4 .", "5 - - . 3 - . .", "4 . 4 5 6 . 4 .", "5 . 5 6 7 . 5 .", "8 . 5 . 3 . 5 .", "8 - - - - . . ."] }
      } },
    { id: "chacha", title: "Churro Cha-Cha", album: "classics", style: "Verspielter Cha-Cha-Cha", level: "mittel", bpm: 120, swing: 0, root: 57, scale: "minor", feel: "chacha", stage: "see",
      form: ["A", "A", "B", "A", "O"],
      sections: {
        A: { chords: ["Am", "Dm", "G7", "C", "Am", "Dm", "E7", "Am"],
             mel: ["1 . 3 . 5 . 5 5", "4 . . 4 6 . 6 6", "5 . . 5 7 . 7 7", "10 . 7 . 5 - . .", "1 . 3 . 5 . 5 5", "6 . . 6 4 . 4 4", "5 . 7# . 9 . 7# .", "8 - - - . . . ."] },
        B: { chords: ["F", "G", "C", "Am", "F", "G", "E7", "E7"],
             mel: ["6 . 8 . 10 . 8 .", "7 . 9 . 11 . 9 .", "10 - . 7 5 . 7 .", "8 - - . 5 . 3 .", "6 . 6 8 10 . 8 .", "7 . 7 9 11 . 9 .", "12 - - . 11 . 9 .", "7# - - - . 5 5 5"] },
        O: { chords: ["Am", "E7", "Am"], mel: ["8 . . . 5 . . .", "7# . 7# 7# 9 . . .", "8 - - - - - - ."] }
      } },
    { id: "serenade", title: "Sweetheart Serenade", album: "herz", style: "Romantische Serenade", level: "mittel", bpm: 110, swing: 0, root: 65, scale: "major", feel: "ballad", stage: "see",
      form: ["A", "A", "B", "A", "O"],
      sections: {
        A: { chords: ["F", "Dm", "Bb", "C7", "F", "Dm", "Gm", "C7"],
             mel: ["3 - - - 5 - 8 -", "6 - - - 8 - 6 -", "4 - - - 6 - 8 -", "7 - - - - . 5 -", "3 - - - 5 - 8 -", "10 - - - 8 - 6 -", "9 - 8 - 6 - 4 -", "5 - - - - - . ."] },
        B: { chords: ["Bb", "C", "Am", "Dm", "Bb", "C", "F", "C7"],
             mel: ["8 - 6 - 4 - 6 -", "9 - 7 - 5 - 7 -", "10 - 7 - 5 - 3 -", "6 - - - 3 - 6 -", "8 - 6 - 4 - 6 -", "9 - 7 - 9 - 11 -", "10 - - - 8 - - -", "9 - - - - - . ."] },
        O: { chords: ["F"], mel: ["8 - - - - - - ."] }
      } },
    { id: "queen", title: "Queen of the Stage", album: "fest", style: "Elektro-Swing mit Schwung", level: "schwer", bpm: 145, swing: 0.14, root: 62, scale: "minor", feel: "electro", stage: "festplatz",
      form: ["A", "A", "B", "A", "C", "A", "O"],
      sections: {
        A: { chords: ["Dm", "Dm", "Gm", "A7", "Dm", "Bb", "A7", "Dm"],
             mel: ["1 . 3 5 . 5 3 .", "8 . 7 5 . 3 1 .", "4 . 6 8 . 8 6 .", "5 . 7# 9 . 7# 5 .", "1 3 5 8 . 8 5 .", "6 . 8 10 . 8 6 .", "9 . 7# 5 . 7# 9 .", "8 - - . 5 . 8 ."] },
        B: { chords: ["F", "C", "Dm", "A7", "F", "C", "A7", "A7"],
             mel: ["3 . 5 . 7 5 . 10", "7 . 9 . 11 9 . 7", "8 . 10 . 12 10 . 8", "9 - . 7# 5 - . .", "3 5 7 10 . 10 7 .", "7 9 11 9 . 7 5 .", "5 . 7# . 9 . 12 .", "12 - - - 11 . 9 ."] },
        C: { chords: ["Gm", "Dm", "A7", "Dm", "Gm", "Dm", "A7", "Dm"],
             mel: ["4 . . 4 6 . . 6", "8 . . 8 5 . . 5", "7# . 9 . 11 . 9 .", "8 - - - . . . .", "4 4 . 6 6 . 8 8", "5 5 . 8 8 . 10 10", "9 . 7# . 5 . 7# 9", "8 - - - . 5 8 ."] },
        O: { chords: ["Dm"], mel: ["8 . 8 . 8 - - ."] }
      } },

    /* ---------- Chapter 1: the rehearsal room ---------- */
    { id: "erste", title: "Erste Schritte", album: "classics", style: "Fröhlicher Pop zum Einstieg", level: "ganz leicht", bpm: 92, swing: 0, root: 60, scale: "major", feel: "pop", stage: "probe",
      form: ["A", "B", "A2", "O"],
      sections: {
        A: { chords: ["C", "G", "Am", "F", "C", "G", "F", "G"],
             mel: ["1 . 3 . 5 . 3 .", "2 . 5 . 7 - - .", "6 . 5 . 3 . 1 .", "4 . 6 . 8 - - .", "8 . 7 . 5 . 3 .", "5 . 7 . 9 - - .", "8 . 6 . 4 . 6 .", "5 - - - . . . ."] },
        B: { chords: ["F", "G", "Em", "Am", "F", "G", "C", "G"],
             mel: ["4 - 6 - 8 - 6 -", "5 - 7 - 9 - 7 -", "7 - 5 - 3 - 5 -", "6 - - - 8 - - -", "4 . 4 . 6 . 8 .", "9 . 9 . 7 . 5 .", "8 - - - 10 - - -", "9 - - - 7 - . ."] },
        A2: { chords: ["C", "G", "Am", "F", "C", "G", "F", "C"],
              mel: ["1 . 3 . 5 . 3 .", "2 . 5 . 7 - - .", "6 . 5 . 3 . 1 .", "4 . 6 . 8 - - .", "8 . 7 . 5 . 3 .", "5 . 7 . 9 - - .", "8 . 6 . 4 . 6 .", "8 - - - . . . ."] },
        O: { chords: ["C"], mel: ["8 - - - - - . ."] }
      } },
    { id: "spiegel", title: "Im Spiegel", album: "kunst", style: "Disco mit Spiegelkugel", level: "leicht", bpm: 112, swing: 0, root: 62, scale: "major", feel: "disco", stage: "probe",
      form: ["A", "E", "A", "E2", "O"],
      sections: {
        A: { chords: ["Bm", "G", "D", "A", "Bm", "G", "A", "A"],
             mel: ["6 . 6 . 8 . 6 .", "4 . 6 . 8 - - .", "3 . 5 . 8 . 5 .", "7 - - . 5 . 7 .", "6 . 8 . 10 . 8 .", "8 . 6 . 4 - - .", "5 . 7 . 9 . 7 .", "5 - - - . . . ."] },
        E: { chords: ["D", "A", "D", "A", "G", "A", "G", "A"],
             mel: ["1 . 3 . 5 . 3 .", "5 . 7 . 5 - . .", "1 . 3 . 5 . 3 .", "5 . 7 . 5 - . .", "4 . 6 . 8 . 6 .", "5 . 7 . 9 - - .", "4 . 6 . 8 . 6 .", "5 . 7 . 9 - - ."] },
        E2: { chords: ["D", "A", "D", "A", "G", "A", "G", "A"],
              mel: ["8 . 8 . 10 . 8 .", "9 . 7 . 5 - - .", "8 . 8 . 10 . 8 .", "9 . 7 . 5 - - .", "8 . 6 . 4 . 6 .", "5 . 7 . 5 . 2 .", "8 . 6 . 4 . 6 .", "5 . 7 . 5 . 2 ."] },
        O: { chords: ["D"], mel: ["8 - - - - - . ."] }
      } },
    { id: "stopp", title: "Stopp und Los", album: "rhythm", style: "Funk mit Pausen", level: "leicht", bpm: 100, swing: 0, root: 52, scale: "dorian", feel: "funk", stage: "probe",
      form: ["A", "S", "B", "S", "A2", "O"],
      sections: {
        A: { chords: ["Em7", "Em7", "A7", "A7", "Em7", "Em7", "B7", "B7"],
             mel: ["8 . . 8 . 7 5 .", ". 3 . 5 . 7 8 .", "4 . . 4 . 6 7 .", ". 6 . 5 . 3 4 .", "8 . . 8 . 10 11 .", ". 10 . 8 . 7 5 .", "5 . . 5 . 7# 9 .", ". 9 . 7# . 5 . ."] },
        S: { chords: ["Em7", "Em7"], mel: [". . . . . . . .", ". . . . . . . ."], mark: "b", say: "Stopp! Jetzt nichts drücken …" },
        B: { chords: ["Cmaj7", "D", "Em7", "Em7", "Cmaj7", "D", "B7", "B7"],
             mel: ["3 - . 5 . 3 1 .", "2 - . 4 . 6 7 .", "8 - - - . . 7 8", "10 . 8 . 7 . 5 .", "3 - . 5 . 3 1 .", "2 - . 4 . 6 7 .", "5 . 7# . 9 . 7# .", "5 - - - . . . ."] },
        A2: { chords: ["Em7", "Em7", "A7", "A7", "Em7", "Em7", "B7", "Em7"],
              mel: ["8 . . 8 . 7 5 .", ". 3 . 5 . 7 8 .", "4 . . 4 . 6 7 .", ". 6 . 5 . 3 4 .", "8 . . 8 . 10 11 .", ". 10 . 8 . 7 5 .", "5 . . 5 . 7# 9 .", "8 - - - . . . ."] },
        O: { chords: ["Em7"], mel: ["8 . 8 . 8 - - ."] }
      } },

    /* ---------- Chapter 2: the Cinnamon Jazz Club ---------- */
    { id: "cafe", title: "Café au Swing", album: "vorhang", style: "Jazzclub-Swing", level: "mittel", bpm: 132, swing: 0.16, root: 53, scale: "major", feel: "jazz", stage: "jazzclub",
      form: ["A", "A", "B", "A", "O"],
      sections: {
        A: { chords: ["F", "Dm7", "Gm7", "C7", "F", "Dm7", "Gm7", "C7"],
             mel: ["3 . 5 . 6 5 3 .", "1 - - . 3 . 4 .", "4 . 6 . 8 6 4 .", "5 - - . 7b . 6 .", "3 . 5 . 8 . 10 .", "10 - - . 8 . 6 .", "8 . 7 . 6 . 4 .", "5 - - - . . . ."] },
        B: { chords: ["Am7", "D7", "Gm7", "C7", "Am7", "D7", "G7", "C7"],
             mel: ["10 . 10 . 12 . 10 .", "10 - - . 8# . 6 .", "9 . 11 . 13 . 11 .", "12 - - . 10 . 8 .", "10 . 12 . 14 . 12 .", "13 - - . 8# . 10 .", "9 - - . 6 . 9 .", "12 - - - 7b . 5 ."] },
        O: { chords: ["F"], mel: ["8 - - - - - . ."] }
      } },
    { id: "blues", title: "Zimt-Blues", album: "vorhang", style: "Blues mit Shuffle", level: "mittel", bpm: 100, swing: 0.2, root: 58, scale: "mixo", feel: "blues", stage: "jazzclub",
      form: ["A", "B", "A2"],
      sections: {
        A: { chords: ["Bb7", "Eb7", "Bb7", "Bb7", "Eb7", "Eb7", "Bb7", "Bb7", "F7", "Eb7", "Bb7", "F7"],
             mel: ["1 . 3b 3 5 . 7 .", "8 - - . 7 . 5 .", "1 . 3b 3 5 . 8 .", "7 - - . 5 . 3 .", "4 . 6 . 8 . 7 .", "6 - - . 4 . 3b .", "1 . 3 . 5 . 6 .", "5 - - . 3 . 1 .", "5 . 7 . 9 . 7 .", "8 - - . 6 . 4 .", "3 . 5 . 8 . 5 .", "5 - - - 2 . 5 ."] },
        B: { chords: ["Bb7", "Eb7", "Bb7", "Bb7", "Eb7", "Eb7", "Bb7", "Bb7", "F7", "Eb7", "Bb7", "F7"],
             mel: ["8 . 10b 10 12 . 8 .", "11 - - . 10b . 8 .", "8 . 10b 10 12 . 14 .", "12 - - . 10 . 8 .", "11 . 13 . 11 . 8 .", "13 - - . 11 . 10b .", "8 . 10 . 12 . 13 .", "12 - - . 10 . 8 .", "12 . 14 . 12 . 9 .", "11 - - . 8 . 6 .", "10 . 12 . 13 . 12 .", "12 - - - 9 . 12 ."] },
        A2: { chords: ["Bb7", "Eb7", "Bb7", "Bb7", "Eb7", "Eb7", "Bb7", "Bb7", "F7", "Eb7", "Bb7", "Bb7"],
              mel: ["1 . 3b 3 5 . 7 .", "8 - - . 7 . 5 .", "1 . 3b 3 5 . 8 .", "7 - - . 5 . 3 .", "4 . 6 . 8 . 7 .", "6 - - . 4 . 3b .", "1 . 3 . 5 . 6 .", "5 - - . 3 . 1 .", "5 . 7 . 9 . 7 .", "8 - - . 6 . 4 .", "3 . 5 . 8 . 5 .", "8 - - - - . . ."] }
      } },
    { id: "walzer", title: "Sugar Waltz", album: "classics", style: "Walzer im Dreivierteltakt", level: "leicht", bpm: 126, meter: 3, swing: 0, root: 62, scale: "major", feel: "waltz", stage: "jazzclub",
      form: ["A", "A2", "B", "A2", "O"],
      sections: {
        A: { chords: ["D", "D", "A7", "A7", "A7", "A7", "D", "D"],
             mel: ["3 - - - 5 -", "8 - - - - -", "7 - 6 - 5 -", "4 - - - . .", "2 - 4 - 7 -", "9 - - - 8 -", "8 - 5 - 3 -", "1 - - - . ."] },
        A2: { chords: ["D", "D", "G", "G", "A7", "A7", "D", "D"],
              mel: ["3 - - - 5 -", "8 - - - 10 -", "11 - 10 - 8 -", "6 - - - . .", "5 - 7 - 9 -", "11 - - - 9 -", "8 - - - 10 -", "8 - - - . ."] },
        B: { chords: ["G", "G", "D", "D", "E7", "E7", "A7", "A7"],
             mel: ["4 - 6 - 8 -", "10 - - - 8 -", "5 - 8 - 10 -", "8 - - - . .", "9 - 8 - 6 -", "4# - - - 2 -", "5 - 7 - 9 -", "11 - - - 9 -"] },
        O: { chords: ["D"], mel: ["8 - - - - -"] }
      } },
    { id: "boogie", title: "Biscoff Boogie", album: "rhythm", style: "Boogie-Woogie zum Lachen", level: "mittel", bpm: 140, swing: 0.16, root: 60, scale: "mixo", feel: "boogie", stage: "jazzclub",
      form: ["A", "B", "A2"],
      sections: {
        A: { chords: ["C7", "C7", "C7", "C7", "F7", "F7", "C7", "C7", "G7", "F7", "C7", "G7"],
             mel: ["1 . 3 . 5 . 6 .", "7 . 6 . 5 . 3 .", "1 . 3 . 5 . 6 .", "8 - - . 7 . 5 .", "4 . 6 . 8 . 9 .", "10b . 9 . 8 . 6 .", "1 . 3 . 5 . 6 .", "7 . 6 . 5 . 3 .", "5 . 7# . 9 . 7# .", "8 . 6 . 4 . 6 .", "5 . 3 . 1 . 3 .", "5 - - - 7# . 5 ."] },
        B: { chords: ["C7", "C7", "C7", "C7", "F7", "F7", "C7", "C7", "G7", "F7", "C7", "G7"],
             mel: ["8 . . 8 . 8 . .", "10 . 9 . 8 . 7 .", "8 . . 8 . 8 . .", "10 - - . 8 . 5 .", "11 . . 11 . 11 . .", "13 . 12 . 11 . 10b .", "8 . . 8 . 10 . .", "12 - - . 10 . 8 .", "9 . 11 . 12 . 11 .", "11 . 8 . 6 . 4 .", "3 . 5 . 8 . 5 .", "5 - - - . . . ."] },
        A2: { chords: ["C7", "C7", "C7", "C7", "F7", "F7", "C7", "C7", "G7", "F7", "C7", "C7"],
              mel: ["1 . 3 . 5 . 6 .", "7 . 6 . 5 . 3 .", "1 . 3 . 5 . 6 .", "8 - - . 7 . 5 .", "4 . 6 . 8 . 9 .", "10b . 9 . 8 . 6 .", "1 . 3 . 5 . 6 .", "7 . 6 . 5 . 3 .", "5 . 7# . 9 . 7# .", "8 . 6 . 4 . 6 .", "3 . 5 . 8 . 10 .", "8 - - - - . . ."] }
      } },
    { id: "ballroom", title: "Golden Ballroom", album: "classics", style: "Eleganter Foxtrott", level: "mittel", bpm: 112, swing: 0.1, root: 63, scale: "major", feel: "ballroom", stage: "jazzclub",
      form: ["A", "B", "A2", "O"],
      sections: {
        A: { chords: ["Eb", "Cm7", "Fm7", "Bb7", "Eb", "Cm7", "Fm7", "Bb7"],
             mel: ["5 - - - 3 - 5 -", "6 - - - 5 - 3 -", "4 - - - 6 - 8 -", "7 - - - - - 5 -", "5 - - - 8 - 7 -", "6 - - - 3 - 1 -", "2 - 4 - 6 - 8 -", "5 - - - - - . ."] },
        B: { chords: ["Ab", "Ab", "Eb", "Eb", "F7", "F7", "Bb7", "Bb7"],
             mel: ["8 - - - 6 - 4 -", "3 - 4 - 6 - 8 -", "5 - - - 3 - 5 -", "8 - - - - - . .", "9 - - - 6 - 9 -", "8 - 6 - 4# - 6 -", "5 - - - 7 - 9 -", "11 - - - 9 - 7 -"] },
        A2: { chords: ["Eb", "Cm7", "Fm7", "Bb7", "Eb", "Cm7", "Bb7", "Eb"],
              mel: ["5 - - - 3 - 5 -", "6 - - - 5 - 3 -", "4 - - - 6 - 8 -", "7 - - - - - 5 -", "5 - - - 8 - 7 -", "6 - - - 3 - 1 -", "7 - 5 - 4 - 2 -", "1 - - - - - . ."] },
        O: { chords: ["Eb"], mel: ["8 - - - - - . ."] }
      } },

    /* ---------- Chapter 3: street dance at the graffiti wall ---------- */
    { id: "funk", title: "Cookie Funk", album: "rhythm", style: "Funk mit Biss", level: "mittel", bpm: 104, swing: 0, root: 57, scale: "dorian", feel: "funk", stage: "promenade",
      form: ["A", "A", "B", "A", "O"],
      sections: {
        A: { chords: ["Am7", "Am7", "D7", "D7", "Am7", "Am7", "D7", "E7"],
             mel: ["1 . . 3 . 1 . 5", ". 4 5 . 7 . 5 .", "4 . . 6 . 4 . 8", ". 8 7 . 6 . 4 .", "8 . . 10 . 8 . 12", ". 11 12 . 10 . 8 .", "11 . 13 . 11 . 8 .", "5 . 7# . 9 . 11 ."] },
        B: { chords: ["Fmaj7", "G", "Am7", "Am7", "Fmaj7", "G", "E7", "E7"],
             mel: ["6b - . 8 . 10 . 12", "11 - . 9 . 7 . 5", "8 . 8 . 10 . 12 .", "10 - - - . . 8 .", "6b - . 8 . 10 . 12", "11 - . 9 . 7 . 9", "7# . 9 . 12 . 9 .", "7# - - - . . . ."] },
        O: { chords: ["Am7"], mel: ["8 . 8 . 8 - - ."] }
      } },
    { id: "beat", title: "Paint the Beat", album: "kunst", style: "Hip-Hop mit Farbe", level: "mittel", bpm: 96, swing: 0.1, root: 62, scale: "minor", feel: "hiphop", stage: "promenade",
      form: ["A", "B", "A", "B", "O"],
      sections: {
        A: { chords: ["Dm7", "Dm7", "Bbmaj7", "Bbmaj7", "Gm7", "Gm7", "A7", "A7"],
             mel: ["1 . 1 3 . 1 . .", "5 . 4 3 . 1 . .", "6 . 6 8 . 6 . .", "5 . 6 5 . 3 . .", "4 . 4 6 . 4 . .", "8 . 6 4 . 3 . .", "5 . 5 7# . 5 . .", "9 . 7# 5 . 2 . ."] },
        B: { chords: ["Dm7", "C", "Bbmaj7", "A7", "Dm7", "C", "Bbmaj7", "A7"],
             mel: ["8 - - . 10 - 8 .", "7 - - . 9 . 7 .", "6 - - . 8 . 10 .", "9 - - . 7# . 5 .", "8 - - . 10 - 8 .", "7 - - . 9 . 7 .", "6 . 8 . 10 . 12 .", "9 - - - 7# - - ."] },
        O: { chords: ["Dm7"], mel: ["8 - - - . . . ."] }
      } },
    { id: "crew", title: "Crumble Crew", album: "rhythm", style: "Breakbeat, wird immer schneller", level: "schwer", bpm: 108, swing: 0, root: 55, scale: "minor", feel: "breakbeat", stage: "promenade",
      form: ["A", "A", "B", "C", "O"],
      sections: {
        A: { chords: ["Gm", "Gm", "Eb", "F", "Gm", "Gm", "Eb", "D7"],
             mel: ["1 . 3 . 5 . 3 .", "1 . . 1 3 . 5 .", "6 . 5 . 3 . 5 .", "7 . 6 . 5 . 2 .", "8 . 10 . 12 . 10 .", "8 . . 8 10 . 12 .", "13 . 12 . 10 . 8 .", "7# - - . 9 . 12 ."] },
        B: { bpm: 120, say: "Schneller!",
             chords: ["Gm", "Gm", "Eb", "F", "Gm", "Gm", "Eb", "D7"],
             mel: ["8 10 12 10 8 . 5 .", "8 10 12 10 8 . 12 .", "13 12 10 12 13 . 10 .", "14 13 12 . 9 . 7 .", "8 10 12 10 8 . 5 .", "8 10 12 10 8 . 12 .", "13 12 10 12 13 . 10 .", "12 - - . 7# . 5 ."] },
        C: { bpm: 132, say: "Noch schneller!",
             chords: ["Cm", "D7", "Gm", "Gm", "Cm", "D7", "Gm", "Gm"],
             mel: ["4 . 6 . 8 . 6 .", "7# . 9 . 12 . 9 .", "8 - - . 10 . 12 .", "10 - - . 8 . 5 .", "11 . 13 . 15 . 13 .", "14# . 12 . 9 . 7# .", "8 - - . 12 . 15 .", "15 - - - . . . ."] },
        O: { bpm: 132, chords: ["Gm"], mel: ["8 . 8 . 8 - - ."] }
      } },
    { id: "farbe", title: "Farbexplosion", album: "kunst", style: "Samba in allen Farben", level: "mittel", bpm: 108, swing: 0, root: 65, scale: "major", feel: "samba", stage: "promenade",
      form: ["A", "B", "A", "B", "O"],
      sections: {
        A: { chords: ["F", "Dm7", "Gm7", "C7", "F", "Dm7", "Gm7", "C7"],
             mel: ["1 . 3 5 . 3 5 .", "6 . 5 3 . 1 . .", "4 . 6 8 . 6 8 .", "7 - - . 5 . . .", "8 . 10 . 8 6 . 5", "6 . . 8 . 6 . 3", "4 . 6 8 . 9 8 6", "5 - - - . . . ."] },
        B: { chords: ["Bb", "C7", "Am7", "Dm7", "Gm7", "C7", "F", "F"],
             mel: ["4 - . 6 . 8 . 4", "5 - . 7 . 9 . 7", "3 - . 5 . 7 . 5", "6 - . 8 . 10 . 8", "4 . 6 . 8 . 9 .", "7 . 9 . 10 . 9 .", "8 - - - 10 - - -", "8 - - - . . . ."] },
        O: { chords: ["F"], mel: ["8 . 8 . 8 - - ."] }
      } },

    /* ---------- Chapter 4: midnight in the museum ---------- */
    { id: "noirjazz", title: "Noir Jazz", album: "nacht", style: "Leiser Jazz im Dunkeln", level: "leicht", bpm: 84, swing: 0.16, root: 60, scale: "minor", feel: "noir", stage: "museum",
      form: ["A", "B", "A", "O"],
      sections: {
        A: { chords: ["Cm7", "Ab", "Fm7", "G7", "Cm7", "Ab", "Dm7", "G7"],
             mel: ["5 - - . 3 - 1 .", "3 - - - . . . .", "4 - - . 6 - 8 .", "7# - - - 5 . . .", "5 - - . 8 - 10 .", "10 - - . 8 . 6 .", "9 - - . 11 . 9 .", "7# - - - - - . ."] },
        B: { chords: ["Ab", "Ab", "Cm7", "Cm7", "Ab", "G7", "Cm7", "Cm7"],
             mel: ["8 - - . 6 - 3 .", "4 - - - 3 . 1 .", "5 - - . 7 - 8 .", "10 - - - . . . .", "8 - - . 10 - 13 .", "12 - - . 11 . 7# .", "8 - - - 5 - 3 -", "1 - - - . . . ."] },
        O: { chords: ["Cm7"], mel: ["8 - - - - - . ."] }
      } },
    { id: "undercover", title: "Undercover Swing", album: "nacht", style: "Schneller Gipsy-Swing", level: "schwer", bpm: 160, swing: 0.12, root: 64, scale: "minor", feel: "manouche", stage: "museum",
      form: ["A", "S", "A", "B", "S", "A", "O"],
      sections: {
        A: { chords: ["Em", "Em", "Am", "Am", "B7", "B7", "Em", "Em"],
             mel: ["1 . 3 . 5 . 8 .", "7 . 5 . 3 . 1 .", "4 . 6 . 8 . 11 .", "10 . 8 . 6 . 4 .", "5 . 7# . 9 . 7# .", "6 . 5 . 4 . 2 .", "1 . 3 . 5 . 3 .", "1 - - - . . . ."] },
        S: { chords: ["Em", "Em"], mel: [". . . . . . . .", ". . . . . . . ."], mark: "b", say: "Psst! Undercover: ganz still …" },
        B: { chords: ["C", "C", "B7", "B7", "Am", "Am", "B7", "B7"],
             mel: ["3 - . 5 . 6 . 8", "10 - - . 8 . 6 .", "9 - . 7# . 5 . 4", "5 - - - . . . .", "4 - . 6 . 8 . 11", "10 - - . 8 . 6 .", "7# . 9 . 7# . 5 .", "5 - - - 7# - - -"] },
        O: { chords: ["Em"], mel: ["8 . . . 8 - - ."] }
      } },
    { id: "mond", title: "Moonlight Groove", album: "nacht", style: "Gemütlicher Mondschein-Groove", level: "mittel", bpm: 86, swing: 0.1, root: 65, scale: "minor", feel: "groove", stage: "museum",
      form: ["A", "B", "A", "O"],
      sections: {
        A: { chords: ["Fm7", "Fm7", "Dbmaj7", "Dbmaj7", "Bbm7", "Bbm7", "C7", "C7"],
             mel: ["5 - - . 3 . 1 .", "3 - . 4 . 3 . 1", "6 - - . 8 . 10 .", "8 - - - . . 6 .", "4 - - . 6 . 8 .", "10 - . 8 . 6 . 4", "5 - - . 7# . 9 .", "12 - - - . . . ."] },
        B: { chords: ["Dbmaj7", "C7", "Fm7", "Fm7", "Dbmaj7", "C7", "Fm7", "Fm7"],
             mel: ["8 - - . 6 . 3 .", "7# - - . 5 . 2 .", "3 - . 5 . 8 . 10", "8 - - - - - . .", "10 - - . 8 . 6 .", "9 - - . 7# . 5 .", "8 . 10 . 12 . 10 .", "8 - - - . . . ."] },
        O: { chords: ["Fm7"], mel: ["1 - - - - - . ."] }
      } },
    { id: "tango", title: "Midnight Tango", album: "nacht", style: "Tango mit grossen Pausen", level: "schwer", bpm: 116, swing: 0, root: 62, scale: "harm", feel: "tango", stage: "museum",
      form: ["A", "P", "B", "P", "A", "O"],
      sections: {
        A: { chords: ["Dm", "Dm", "A7", "A7", "A7", "A7", "Dm", "Dm"],
             mel: ["8 . 8 . 8 - 7 8", "10 - - - 8 . . .", "9 . 9 . 9 - 8 9", "12 - - - 9 . . .", "12 . 11 . 10 . 9 .", "7 - - - 5 . 7 .", "8 . 10 . 12 . 10 .", "8 - - - . . . ."] },
        P: { chords: ["Dm"], mel: [". . . . . . . ."], mark: "b", say: "Dramatische Pause …" },
        B: { chords: ["Gm", "Gm", "Dm", "Dm", "Bb", "A7", "Dm", "Dm"],
             mel: ["11 - - . 10 . 8 .", "6 - - - 4 . . .", "5 - - . 6 . 8 .", "10 - - - 8 . . .", "6 . 8 . 10 . 11 .", "12 - - . 9 . 7 .", "8 . 10 . 12 . 10 .", "8 - - - . . . ."] },
        O: { chords: ["Dm"], mel: ["8 . . . 8 . . ."] }
      } },

    /* ---------- Chapter 5: behind the curtain ---------- */
    { id: "vorhang", title: "Vorhang auf!", album: "vorhang", style: "Fanfare und Marsch", level: "leicht", bpm: 116, swing: 0, root: 58, scale: "major", feel: "march", stage: "theater",
      form: ["A", "B", "A2", "O"],
      sections: {
        A: { chords: ["Bb", "Bb", "F7", "Bb", "Bb", "Eb", "F7", "Bb"],
             mel: ["5 . . 5 8 . 10 .", "12 - - . 10 . 8 .", "9 . . 9 11 . 9 .", "8 - - - . . 5 .", "5 . . 5 8 . 10 .", "11 - - . 10 . 11 .", "12 . 11 . 10 . 9 .", "8 - - - . . . ."] },
        B: { chords: ["Eb", "Eb", "Bb", "Bb", "C7", "C7", "F7", "F7"],
             mel: ["11 . 10 . 11 . 12 .", "13 - - - 11 . . .", "10 . 9 . 10 . 12 .", "12 - - - 10 . . .", "9 . 11# . 13 . 11# .", "13 - - - 11# . 9 .", "12 . 12 . 14 . 12 .", "11 - - - 9 . 7 ."] },
        A2: { chords: ["Bb", "Bb", "F7", "Bb", "Bb", "Eb", "F7", "Bb"],
              mel: ["5 . . 5 8 . 10 .", "12 - - . 10 . 8 .", "9 . . 9 11 . 9 .", "8 - - - . . 5 .", "5 . . 5 8 . 10 .", "11 - - . 10 . 11 .", "12 . 11 . 10 . 9 .", "8 - - - 8 - - -"] },
        O: { chords: ["Bb"], mel: ["8 . . . . . . ."] }
      } },
    { id: "chaos", title: "Creative Chaos", album: "kunst", style: "Elektro-Swing, ein bisschen verrückt", level: "schwer", bpm: 136, swing: 0.14, root: 64, scale: "minor", feel: "electro", stage: "backstage",
      form: ["A", "A", "B", "A", "O"],
      sections: {
        A: { chords: ["Em", "C", "D", "B7", "Em", "C", "D", "B7"],
             mel: ["1 . 3 5 . 5 3 .", "6 . 5 3 . 1 . .", "7 . 5 4 . 2 . .", "7# . 9 . 7# 5 . .", "8 . 10 12 . 12 10 .", "13 . 12 10 . 8 . .", "14 . 12 11 . 9 . .", "7# - - . 9 . 12 ."] },
        B: { chords: ["Am", "Em", "B7", "Em", "Am", "Em", "B7", "B7"],
             mel: ["4 4 . 6 6 . 8 8", "5 5 . 8 8 . 10 10", "7# . 9 . 12 . 9 .", "8 - - - . . . .", "4 4 . 6 6 . 8 11", "10 . 8 . 5 . 3 .", "7# . 9 . 7# . 5 .", "5 - - - 7# - 9 -"] },
        O: { chords: ["Em"], mel: ["8 . 8 . 8 - - ."] }
      } },
    { id: "sternen", title: "Sternenregen", album: "vorhang", style: "Glitzer-Disco mit Solo", level: "mittel", bpm: 118, swing: 0, root: 57, scale: "major", feel: "disco", stage: "theater",
      form: ["A", "A", "C", "A", "O"],
      sections: {
        A: { chords: ["A", "E", "F#m", "D", "A", "E", "D", "E"],
             mel: ["3 - . 5 . 8 . 5", "7 - . 5 . 2 . 5", "6 - . 8 . 10 . 8", "11 - - . 10 . 8 .", "10 - . 12 . 10 . 8", "9 - . 7 . 5 . 7", "6 - - . 8 . 11 .", "9 - - - . . . ."] },
        C: { say: "Solo! Jetzt gehört die Bühne dir.",
             chords: ["D", "E", "C#m", "F#m", "D", "E", "A", "A"],
             mel: ["4 6 8 6 4 6 8 11", "5 7 9 7 5 7 9 12", "3 5 7 10 7 5 3 5", "6 8 10 8 6 . 3 .", "4 6 8 11 8 6 4 6", "5 7 9 12 9 7 5 7", "8 - - . 10 . 12 .", "8 - - - - - . ."] },
        O: { chords: ["A"], mel: ["8 - - - - - . ."] }
      } },

    /* ---------- Chapter 6: Shall we dance? ---------- */
    { id: "mut", title: "Ein bisschen Mut", album: "herz", style: "Zarte Ballade", level: "leicht", bpm: 80, swing: 0, root: 55, scale: "major", feel: "ballad", stage: "zimmer",
      form: ["A", "B", "A", "O"],
      sections: {
        A: { chords: ["G", "D", "Em", "C", "G", "D", "C", "D"],
             mel: ["8 - - - 7 - 5 -", "5 - - - 2 - - -", "6 - - - 5 - 3 -", "4 - - - - - . .", "8 - - - 10 - 12 -", "12 - - - 9 - - -", "11 - 10 - 8 - 10 -", "9 - - - - - . ."] },
        B: { chords: ["C", "D", "Bm", "Em", "C", "D", "G", "G"],
             mel: ["11 - - - 10 - 8 -", "9 - - - 7 - 5 -", "10 - - - 12 - 14 -", "13 - - - - - . .", "11 - 12 - 13 - 11 -", "12 - - - 9 - 7 -", "8 - - - - - - -", "8 - - - - - . ."] },
        O: { chords: ["G"], mel: ["8 - - - - - . ."] }
      } },
    { id: "herz", title: "Herz an Herz", album: "herz", style: "Sanfte Bossa nova", level: "mittel", bpm: 108, swing: 0, root: 62, scale: "major", feel: "bossa", stage: "zimmer",
      form: ["A", "B", "A", "B", "O"],
      sections: {
        A: { chords: ["Dmaj7", "Dmaj7", "Em7", "A7", "Dmaj7", "Dmaj7", "Em7", "A7"],
             mel: ["3 - . 5 . 3 . 2", "1 - - - . . . .", "2 - . 4 . 6 . 4", "5 - - - . . 7 .", "3 - . 5 . 8 . 7", "6 - - - 5 . . .", "4 - . 6 . 8 . 9", "7 - - - . . . ."] },
        B: { chords: ["Gmaj7", "Gmaj7", "F#m7", "Bm7", "Em7", "A7", "Dmaj7", "Dmaj7"],
             mel: ["6 - . 8 . 10 . 8", "11 - - - . . 10 .", "10 - . 12 . 14 . 12", "13 - - - . . . .", "9 - . 11 . 13 . 11", "12 - - - 14 . 12 .", "10 - - - 8 . . .", "8 - - - - - . ."] },
        O: { chords: ["Dmaj7"], mel: ["8 - - - - - . ."] }
      } },
    { id: "nochmal", title: "Noch ein Tanz", album: "herz", style: "Warmer Pop zum Mitschwingen", level: "mittel", bpm: 100, swing: 0, root: 65, scale: "major", feel: "pop", stage: "see",
      form: ["A", "B", "A", "B", "O"],
      sections: {
        A: { chords: ["F", "C", "Dm", "Bb", "F", "C", "Bb", "C"],
             mel: ["5 - 6 - 5 . 3 .", "5 - - - 2 . . .", "3 - 4 - 3 . 1 .", "4 - - - . . 5 .", "5 - 6 - 8 . 10 .", "9 - - - 7 . . .", "8 - 6 - 4 . 6 .", "5 - - - - - . ."] },
        B: { chords: ["Bb", "C", "Am", "Dm", "Bb", "C", "F", "F"],
             mel: ["4 - . 6 . 8 . 11", "9 - - - 7 . 5 .", "10 - . 12 . 10 . 7", "13 - - - 10 . . .", "11 - - . 10 . 8 .", "9 - - - 12 . 10 .", "8 - - - - - - -", "8 - - - . . . ."] },
        O: { chords: ["F"], mel: ["8 - - - - - . ."] }
      } },

    /* ---------- Chapter 7: the DARLINGS festival ---------- */
    { id: "everybody", title: "Everybody Dance", album: "fest", style: "Festival-House zum Mitklatschen", level: "mittel", bpm: 124, swing: 0, root: 60, scale: "major", feel: "festival", stage: "festplatz",
      form: ["A", "E", "B", "A", "B", "O"],
      sections: {
        A: { chords: ["Am", "F", "C", "G", "Am", "F", "C", "G"],
             mel: [". 6 . 8 . 6 . 5", ". 4 . 6 . 4 . 3", ". 3 . 5 . 8 . 5", ". 7 . 5 . 2 . .", ". 13 . 12 . 10 . 8", ". 11 . 10 . 8 . 6", ". 10 . 12 . 10 . 8", "9 - - - 7 - - -"] },
        E: { chords: ["Am", "F", "Am", "F", "C", "G", "C", "G"],
             mel: ["6 . 8 . 6 . 5 .", "4 . 6 . 8 - - .", "6 . 8 . 6 . 5 .", "4 . 6 . 8 - - .", "8 . 10 . 8 . 5 .", "7 . 9 . 7 - - .", "8 . 10 . 8 . 5 .", "7 . 9 . 7 - - ."] },
        B: { chords: ["F", "G", "Em", "Am", "F", "G", "C", "C"],
             mel: ["8 8 . 8 8 . 6 .", "7 7 . 7 7 . 5 .", "7 7 . 7 7 . 5 3", "6 - - - . . . .", "8 8 . 8 8 . 10 .", "9 9 . 9 9 . 7 .", "8 - - . 10 - - .", "8 - - - . . . ."] },
        O: { chords: ["C"], mel: ["8 . 8 . 8 - - ."] }
      } },
    { id: "together", title: "DARLINGS Together", album: "fest", style: "Festhymne für alle", level: "mittel", bpm: 112, swing: 0, root: 55, scale: "major", feel: "anthem", stage: "festplatz",
      form: ["A", "B", "A", "B", "O"],
      sections: {
        A: { chords: ["G", "Em", "C", "D", "G", "Em", "C", "D"],
             mel: ["8 - - . 8 . 10 .", "9 - - . 8 . 6 .", "4 - - . 6 . 8 .", "9 - - - . . . .", "8 - - . 8 . 10 .", "12 - - . 10 . 8 .", "11 - 10 - 8 - 6 -", "5 - - - . . . ."] },
        B: { chords: ["C", "D", "Bm", "Em", "C", "D", "G", "G"],
             mel: ["11 - - - 13 - - -", "12 - - - 9 - - -", "10 - - - 12 - 14 -", "13 - - - . . . .", "11 - - - 13 - 15 -", "14 - - - 12 - - -", "15 - - - - - - -", "15 - - - . . . ."] },
        O: { chords: ["G"], mel: ["8 - - - - - . ."] }
      } },
    { id: "finale", title: "Das grosse Finale", album: "fest", style: "Alle Stile in einem Song", level: "schwer", bpm: 148, swing: 0, root: 62, scale: "major", feel: "electro", stage: "festplatz",
      form: ["A", "T", "S", "P", "A2", "O"],
      sections: {
        A: { swing: 0.12,
             chords: ["D", "Bm", "G", "A", "D", "Bm", "G", "A"],
             mel: ["1 . 3 5 . 5 3 .", "6 . 5 3 . 1 . .", "4 . 6 8 . 8 6 .", "5 . 7 9 . 7 5 .", "8 . 10 12 . 12 10 .", "13 . 12 10 . 8 . .", "11 . 13 . 11 . 8 .", "9 - - - . . . ."] },
        T: { feel: "tango", bpm: 116, scale: "harm", say: "Tango!",
             chords: ["Dm", "A7", "Dm", "A7"],
             mel: ["8 . 8 . 8 - 7 8", "9 - - - 7 . . .", "10 . 10 . 10 - 9 10", "12 - - - . . . ."] },
        S: { feel: "swing", bpm: 140, swing: 0.16, say: "Swing!",
             chords: ["D", "B7", "Em7", "A7", "D", "B7", "Em7", "A7"],
             mel: ["3 . 5 . 8 . 5 .", "6 . 8# . 10 . 8# .", "9 . 11 . 13 . 11 .", "12 - - . 9 . 7 .", "3 . 5 . 8 . 10 .", "13 - - . 8# . 6 .", "9 . 11 . 9 . 7 .", "5 - - - 7 - 9 -"] },
        P: { feel: "festival", bpm: 124, say: "Alle zusammen!",
             chords: ["G", "A", "F#m", "Bm", "G", "A", "D", "D"],
             mel: ["11 - - . 10 . 8 .", "9 - - . 12 . 14 .", "10 - - . 12 . 14 .", "13 - - - . . . .", "11 - - . 13 . 11 .", "12 - - . 14 . 12 .", "8 - - - 10 - 12 -", "8 - - - - - . ."] },
        A2: { swing: 0.12,
              chords: ["D", "Bm", "G", "A", "D", "Bm", "G", "D"],
              mel: ["1 . 3 5 . 5 3 .", "6 . 5 3 . 1 . .", "4 . 6 8 . 8 6 .", "5 . 7 9 . 7 5 .", "8 . 10 12 . 12 10 .", "13 . 12 10 . 8 . .", "11 . 13 . 11 . 9 .", "8 - - - . . . ."] },
        O: { swing: 0.12, chords: ["D"], mel: ["8 . 8 . 8 - - ."] }
      } }
  ];

  /* The practice round: one new thing every four bars, with a line of help. */
  var PROBE = { id: "probe", probe: true, title: "Die Probe", style: "Zum Üben", level: "ganz leicht", bpm: 92, swing: 0, root: 60, scale: "major", feel: "ballad", stage: "probe", spotFill: 1,
    form: ["T1", "T2", "T3", "T4"],
    sections: {
      T1: { chords: ["C", "F", "C", "G7"], mel: ["1 . . . 3 . . .", "4 . . . 6 . . .", "5 . . . 3 . . .", "2 . . . 5 . . ."],
            say: "Drück die Zahl der Bahn, wenn die Note auf der Linie ankommt." },
      T2: { chords: ["C", "F", "C", "G7"], mel: ["5 - - - - - . .", "6 - - - - - . .", "3 - - - - - . .", "2 - - - - - . ."],
            say: "Lange Note: Taste GEDRÜCKT HALTEN, bis der Schweif vorbei ist." },
      T3: { chords: ["C", "Am", "F", "G7"], mel: ["1 . . . 5 . . .", "3 . . . 6 . . .", "4 . . . 8 . . .", "5 . . . 2 . . ."], mark: "c",
            say: "Zwei Noten gleichzeitig: beide Tasten zusammen drücken." },
      T4: { chords: ["C", "F", "G7", "C"], mel: ["3 . 5 . 8 . 5 .", "4 . 6 . 8 . 6 .", "5 . . . 7 . . .", "8 - - - - - . ."], mark: "s",
            say: "Stern-Noten füllen das Rampenlicht. Ist es voll: LEERTASTE!" }
    } };

  /* The albums, in the order of the song list. */
  var ALBEN = [
    { id: "classics", name: "Cinnamon Classics" },
    { id: "rhythm", name: "Cookies Got Rhythm" },
    { id: "nacht", name: "Midnight Sessions" },
    { id: "kunst", name: "Art in Motion" },
    { id: "vorhang", name: "Hinter dem Vorhang" },
    { id: "herz", name: "Songs from the Heart" },
    { id: "fest", name: "Festival Edition" }
  ];

  window.ChurroLieder = { SONGS: SONGS, PROBE: PROBE, ALBEN: ALBEN };
})();
