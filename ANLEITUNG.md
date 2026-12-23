# Bass Leadsheet – Kurzanleitung

Leadsheet-App für Bass: oben stehen die Akkorde, darunter der Rhythmus pro Takt. Auf Wunsch zeigt die App über den Rhythmuszeichen die Töne an.
Die App funktioniert offline am iPad. Alle Daten liegen nur auf dem Gerät.

## Auf dem iPad installieren
1. In Safari die Adresse `https://slowfox089.github.io/BassLeadsheetApp/` öffnen.
2. Auf „Teilen“ tippen, dann „Zum Home-Bildschirm“ wählen.
3. Die App danach immer über das Icon starten. Die Songs werden in der App gespeichert, nicht in Safari.

## Bibliothek (Startseite)
- **Playlists** stehen oben: Antippen öffnet die Playlist, ▶ startet sie direkt im Play-Modus.
- **Alle Songs** stehen darunter:
  - **＋ Neuer Song**: Titel, Tonart, Taktart und BPM eingeben.
  - **Importieren**:
    - Bisherige Leadsheet-HTML-Dateien: Die App übernimmt Akkorde, Ablauf und Spielmuster und wandelt sie in Rhythmus um.
    - Sicherungen (.json), auch mit Playlists.
    - Bass-Tabs von Ultimate Guitar (.pdf, PDF-Export eines Tabs):
      - Übernommen werden Tab-Töne, Rhythmus (auch Triolen, punktierte Noten und Halbe), Pausen, Mehrtaktpausen, Dead Notes (X), Haltebögen, Slides, Abschnitte, Tempo und Taktart. Eine Swing-Angabe erscheint im Untertitel („Swing-Achtel“).
      - Gleiche aufeinanderfolgende Blöcke werden zu „2x“, „3x“ usw. mit Wiederholungszeichen zusammengefasst. Das lässt sich im Dialog abschalten.
      - Die Akkorde werden aus dem Grundton jedes Takts abgeleitet. Die Tonart (vorgeschlagen, änderbar) bestimmt Dur oder Moll, in G-Dur also z. B. A → Am, E → Em. Auch eine Moll-Tonart (z. B. „Fm“) wird vorgeschlagen.
      - Songtexte werden nicht übernommen. Takte mit unsicherem Rhythmus nennt die Fußzeile.
      - Beim ersten PDF-Import braucht die App einmal Internet für den PDF-Leser, danach geht es auch offline.
  - **Alles sichern**: Alle Songs und Playlists als .json speichern. Mach das regelmäßig!
  - Pro Song gibt es diese Knöpfe:
    - **＋☰** ordnet den Song einer oder mehreren Playlists zu oder legt dabei direkt eine neue an.
    - ⧉ dupliziert den Song, ⇪ exportiert ihn, 🗑 löscht ihn.

## Playlists
- In einer Playlist bestimmst du die Reihenfolge wie bei einer Setlist: Griff ≡ links festhalten und den Song an die gewünschte Stelle ziehen. ✕ entfernt einen Song aus der Playlist. Der Song selbst bleibt dabei erhalten.
- **＋ Songs auswählen**: Songs per Haken hinzufügen oder entfernen.
- **▶ Play** startet am Anfang der Playlist, ▶ neben einem Song startet ab diesem Song.
- Öffnest du einen Song aus einer Playlist, führt der Zurück-Knopf wieder dorthin.

## Play-Modus (▶)
- Der Song wird im Vollbild immer auf die volle Bildschirmbreite skaliert: im Hochformat einspaltig, im Querformat zweispaltig.
- Im Play-Modus sind die Takte etwas kompakter (gleiche Notengröße, weniger Leerraum), damit mehr auf eine Seite passt.
- Ist ein Song länger als eine Seite, verteilt die App ihn zeilenweise auf mehrere Seiten. Ein langer Teil geht dabei in der nächsten Spalte bzw. auf der nächsten Seite weiter und heißt dort z. B. „VERSE 1 (Forts.)“. Unten rechts steht dann „Seite 1/2 · weiter ▸“.
- **Halbseiten-Blättern**: Der erste Druck auf „weiter“ zeigt oben schon den Anfang der nächsten Seite, unten bleibt der Rest der aktuellen Seite stehen (gestrichelte Linie „▲ geht oben weiter“). Der zweite Druck zeigt die nächste Seite komplett. „Zurück“ macht das halbe Blättern rückgängig.
- **Kurzansicht pro Song**: Für jeden Song lässt sich wählen, ob der Play-Modus „Voll“ (Rhythmus in jedem Takt) oder „Kurz“ zeigt. Umschalten geht in der Play-Leiste (Knopf „Voll“/„Kurz“, wird beim Song gespeichert) oder unter „Song-Daten“ → „Play-Ansicht“.
  - Die Kurzansicht nutzt immer die volle Bildschirmbreite. Ist ein Song zu lang für eine Seite, werden zuerst die Zeilen flacher; erst wenn das nicht reicht, wird die ganze Seite etwas verkleinert.
  - In der Kurzansicht zeigt jeder Takt nur den Akkord, groß. Links unter dem Teilnamen steht der Grundrhythmus als Muster **A** (bei Bedarf auch **B** und **C**).
  - Takte ohne Markierung werden nach Muster A gespielt, ein blaues **B**/**C** verweist auf das jeweilige Muster, ein rotes **♪** markiert einen Takt mit eigenem Rhythmus, der nur einmal vorkommt.
  - Die App bestimmt die Muster je Abschnitt (Teil samt Fortsetzungen) aus den eingetragenen Notenwerten (Viertel, Achtel, Pausen, Punkte, Triolen, Dead Notes); die Tonhöhen spielen keine Rolle. Wer weniger Muster möchte, gleicht im Editor die Rhythmen ähnlicher Takte an.
  - Passt der Song trotzdem nicht ganz auf eine Seite, wird er automatisch etwas verkleinert.
- **Weiter**: Tipp auf das Leadsheet, Pedal (Pfeil rechts/unten, Bild ab, Leertaste) oder Wischen nach links bzw. oben. Erst kommen die weiteren Seiten, danach der nächste Song der Playlist. Auf der letzten Seite zeigt der Hinweis den nächsten Song an.
- **Zurück**: Tipp ins linke Viertel des Bildschirms, Pedal (Pfeil links/oben, Bild auf) oder Wischen nach rechts bzw. unten.
- **Blätterer/Pedale**: Die App versteht Tasten (Pfeile, Bild auf/ab, Leertaste, Enter), simulierte Wischgesten und Klicks sowie das Mausrad. Mit **„Pedal testen“** in der Bibliothek siehst du, was dein Gerät in welchem Modus sendet. Erscheint bei einem Druck nichts, kann eine Web-App dieses Signal nicht empfangen (z. B. Lautstärke-Tasten) – dann einen anderen Modus wählen. Modi, die vom unteren Bildschirmrand nach oben wischen, schicken das iPad zum Home-Bildschirm; die sind ungeeignet.
- **Tipp an den oberen Rand** blendet für ein paar Sekunden die Leiste mit „‹ Zurück“, ◀ ▶ (Song wechseln) und „♪ Töne“ ein.
- Während des Play-Modus bleibt der Bildschirm an.

## Ansicht
- **♪ Töne**: blendet die Töne über den Rhythmuszeichen ein oder aus.
- **Drucken**: Druckansicht im A4-Format, wie die bisherigen Leadsheets.

## Bearbeiten (✎)
- **Teile**:
  - ✎ öffnet Name, Farbe, Hinweis und Wiederholung („2x“). Der Name darf leer bleiben, z. B. bei einer Fortsetzung des vorigen Teils.
  - Außerdem lassen sich die Wiederholungszeichen ein- und ausschalten.
  - ↑ und ↓ verschieben einen Teil, ⧉ dupliziert ihn, ✕ löscht ihn.
  - **×2** verdoppelt jeden Takt des Teils (der zweite Takt bekommt nur den Akkord), **½** fasst je zwei Takte zusammen. Unten gibt es dasselbe für den ganzen Song.
- **＋ Takt / ＋ 4 Takte**: Takte am Ende des Teils anhängen.
- **Auf einen Takt tippen** öffnet unten den Takt-Editor:
  - **Akkord**: eintippen oder einen Akkord antippen, der im Song schon vorkommt.
  - **Note / Pause**: Ein Tipp auf einen Notenwert fügt ihn nach der Auswahl ein.
    Ist „Auswahl ändern“ aktiv, ändert der Tipp stattdessen den ausgewählten Wert.
  - **Im Rhythmus auf ein Zeichen tippen**, um es auszuwählen.
  - **Punkt, Triole, Haltebogen, Note ↔ Pause** gelten für die Auswahl.
    Nach einer Triolen-Note werden automatisch weitere Triolen eingefügt, bis die Gruppe voll ist.
  - **Technik** (für die ausgewählte Note):
    - **⌒ H/P**: Hammer-on oder Pull-off zur nächsten Note im Takt (Bogen mit H bzw. P). Ist die nächste Note höher, wird es automatisch H, ist sie tiefer, P. Ohne Töne wechselt jeder Tipp H → P → aus.
    - **╱ Slide**: Rutschen zur nächsten Note (schräge Linie mit „sl.“).
    - **✕ Dead Note**: abgedämpfte Note, x statt Notenkopf.
    - **· Staccato**: kurz gespielt, Punkt unter dem Notenkopf.
  - **Ton**: Notenname über dem Zeichen. ♯ und ♭ ändern das Vorzeichen, `'` steht für eine Oktave höher, `''` für zwei.
    „Grundton“ übernimmt den Grundton des Akkords.
  - **Grundton-Achtel/-Viertel**: füllt den Takt in einem Schritt.
  - **Kopieren / Einfügen**: kopiert einen Takt mit Akkord und Rhythmus.
  - **＋ Takt davor / danach**: fügt neben dem gewählten Takt einen neuen Takt mit demselben Akkord ein.
  - **Platzhalter**: macht den Takt zu einem leeren Kästchen, z. B. für ein Intro „nach Gehör“.
  - Die Statuszeile zeigt, ob der Takt voll ist, noch Platz hat oder zu lang ist. Ein zu langer Takt ist im Blatt rot umrandet.
  - Mit ◀ und ▶ wechselst du zum vorigen oder nächsten Takt, ↶ macht den letzten Schritt rückgängig.

## Updates
Neue Versionen holt die App beim Start, wenn das iPad online ist. Die aktuelle Versionsnummer steht unten in der Bibliothek.
