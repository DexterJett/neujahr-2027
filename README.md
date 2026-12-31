# Neujahr 2027

Interaktive Neujahrsgruss-Seite von Michael: «Es guets Neus! / Alles Gute im neuen Jahr 2027». Die Texte sprechen eine einzelne Person mit du an. Mit `?name=Anna` erscheint zusätzlich «Hallo Anna!».

Die Seite ist eine statische Website aus HTML, CSS und JavaScript. Es gibt kein Backend, keine Tracker und keine gespeicherten Wünsche.

## Funktionen

- Animierter Nachthimmel mit Feuerwerk (Partikel, Spuren, Glühen)
- Tippen oder Klicken startet ein Feuerwerk an dieser Stelle
- Knopf «Grosses Finale»
- Countdown bis 1. Januar 2027, 00:00 Uhr in Liechtenstein (Europe/Vaduz)
- Nach Mitternacht oder wenn die Seite später geöffnet wird: Feier mit grosser «2027», Konfetti und mehr Feuerwerk
- Persönliche Links mit `?name=Anna` (zum Beispiel «Hallo Anna!»)
- «Wunsch für 2027»: der Text steigt als Laterne in den Himmel und bleibt nur im Browser
- Optionaler Klang, im Code erzeugt und standardmässig aus
- Für Smartphones gebaut, berücksichtigt `prefers-reduced-motion`

## Persönliche Links

Hänge den Namen an die Adresse:

```text
?name=Anna
```

Der Name wird bereinigt und nur angezeigt. Es werden keine persönlichen Daten gespeichert.

## Lokal öffnen (Windows)

Im Ordner der Seite eine Eingabeaufforderung öffnen und zum Beispiel:

```bat
py -m http.server 8000
```

Danach im Browser `http://127.0.0.1:8000` öffnen. Die Datei `index.html` lässt sich auch direkt öffnen; ein lokaler Server ist zuverlässiger.

## Veröffentlichung

- GitHub Pages: Workflow `.github/workflows/pages.yml` veröffentlicht von `main`. In den Repository-Einstellungen unter Pages als Quelle «GitHub Actions» wählen. Danach liegt die Seite unter `https://dexterjett.github.io/neujahr-2027/`.
- Alle Pfade sind relativ, damit die Seite auch in diesem Unterordner funktioniert.

## Schriften

Cinzel, Cormorant Garamond und Outfit stehen unter der SIL Open Font License. Die Lizenztexte liegen in `fonts/`.
