# Inhaltsplan (Ziel: ~100 Räume)

Stand und Plan der Kapitel. Jedes Kapitel: eigene Datei `js/content/chapterN.js`, Prolog + Epilog,
Räume mit 3–5 Rätseln, möglichst **nicht linear** (2–3 parallele Rätselstränge, die am Ende zusammenlaufen).
Nach jedem Kapitel: `npm run verify`, `node tools/e2e.mjs <ids>`, Commit.

| # | Titel | Thema (`theme`) | Räume | Status |
|---|---|---|---|---|
| 1 | Das Vermächtnis des Uhrmachers | villa | 5 | fertig |
| 2 | Station Nordlicht | station | 6 | fertig |
| 3 | Das Grab der Sonnenkönigin | tomb | 4 | fertig |
| 4 | Die Schwarze Möwe (Piratenschiff) | ship | 7 | fertig |
| 5 | Der Turm des Alchemisten | tower | 6 | fertig |
| 6 | Tiefseestation Abyssos | deep | 5 | fertig |
| 7 | Der Dschungeltempel | jungle | 7 | fertig |
| 8 | Zirkus Fantastico | circus | 5 | fertig |
| 9 | Der Nachtexpress | train | 6 | fertig |
| 10 | Das Gewächshaus der Botanikerin | garden | 4 | fertig |
| 11 | Raumfrachter Kassiopeia | space | 7 | fertig |
| 12 | Die Hexe vom Moorwald | forest | 5 | fertig |
| 13 | Das Kloster im Nebel | temple | 5 | fertig |
| 14 | Die Runenhalle | norse | 5 | fertig |
| 15 | Museum bei Nacht | museum | 8 | fertig |
| 16 | Die Goldgräberstadt | west | 6 | fertig |
| 17 | Die Kristallhöhle | cave | 4 | fertig |
| 18 | Das Luftschiff | airship | 5 | fertig |

Summe: 15 + 85 = 100 Räume.

## Bausteine
* Schlosstypen: dial, clock, keypad, sequence (Farben/Pfeile/Klavier), text, subset (Waage), beam (Spiegel), switches (Felder), connect (Steckbrett)
* Hilfen in `js/content/kit.js` (Objekt-Muster, Papier, Notizen)
* Organische Requisiten in `js/engine/organic.js`, themenspezifische in `js/engine/props2.js`
* Raumhülle: `env.rough` (unebene Wände), `env.trim` (Zierleisten)
