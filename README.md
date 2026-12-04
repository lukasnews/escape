# ESCAPE – Rätselräume im Browser

Ein Escape-Room-Spiel mit 3D-Räumen, das komplett im Browser läuft – ohne Server-Logik, ohne Internet, ohne Build-Schritt.

* **18 Kapitel, 100 Räume** – jedes Kapitel mit eigenem Thema, Prolog und Epilog, jeder Raum ein eigenständiges Level

  | # | Kapitel | Räume |
  |---|---|---|
  | I | Das Vermächtnis des Uhrmachers (viktorianische Villa) | 5 |
  | II | Station Nordlicht (Polarstation) | 6 |
  | III | Das Grab der Sonnenkönigin (Ägypten) | 4 |
  | IV | Die Schwarze Möwe (Piratenschiff) | 7 |
  | V | Der Turm des Alchemisten | 6 |
  | VI | Tiefseestation Abyssos | 5 |
  | VII | Der Dschungeltempel | 7 |
  | VIII | Zirkus Fantastico | 5 |
  | IX | Der Nachtexpress | 6 |
  | X | Das Gewächshaus der Botanikerin | 4 |
  | XI | Raumfrachter Kassiopeia | 7 |
  | XII | Die Hexe vom Moorwald | 5 |
  | XIII | Das Kloster im Nebel | 5 |
  | XIV | Die Runenhalle | 5 |
  | XV | Museum bei Nacht | 8 |
  | XVI | Die Goldgräberstadt | 6 |
  | XVII | Die Kristallhöhle | 4 |
  | XVIII | Das Luftschiff | 5 |

* Lebendige 3D-Szenen: organische Formen (Pflanzen, Tiere, Felsen, Tropfsteine, Pilze), Partikel, flackerndes Licht, Wasser, Dampf und Landschaften hinter den Wänden
* Echte Escape-Room-Mechaniken: Zahlenschlösser, Tastenfelder, Symbolräder, Inventar, kombinierbare Gegenstände, Lupe, UV-Licht und Gegenlicht, Hebel- und Schalterfelder, Uhren-, Verbindungs- und Gewichtsschlösser, Melodien, Lichtstrahl-Spiegel …
* Für jedes Rätsel mindestens zwei Tipps (Tipp 1 → Tipp 2) und danach die Lösung – mit „Bist du sicher?“-Abfrage. Hängt man an einem anderen Rätsel fest, wechselt „Anderes Rätsel“ dorthin.
* Fortschritt und Bestzeiten werden lokal im Browser gespeichert

> Die Lösungen stehen nur im Code (`js/content/`) – wer selbst rätseln will, schaut da besser nicht hinein. 😉

## Spielen

Das Spiel nutzt JavaScript-Module und muss deshalb über einen (beliebigen) Webserver geladen werden – ein Doppelklick auf `index.html` reicht nicht.

### Lokal / auf dem Raspberry Pi

```bash
cd escape
python3 -m http.server 8080
```

Dann im Browser `http://localhost:8080` öffnen (bzw. `http://<IP-des-Pi>:8080` von einem anderen Gerät im Netz).
Auf schwacher Hardware in den **Einstellungen** die Grafikqualität auf „Niedrig“ stellen.

Dauerhaft auf dem Pi z. B. mit nginx: den Ordner nach `/var/www/html/escape` kopieren – fertig.

### GitHub Pages

1. Repository auf GitHub → **Settings → Pages**
2. *Source*: „Deploy from a branch“, Branch wählen, Ordner `/ (root)`
3. Nach kurzer Zeit ist das Spiel unter `https://<name>.github.io/<repo>/` erreichbar.

### Auf dem Handy

- Beim Tippen auf „Los geht's“ wechselt das Spiel automatisch in den Vollbildmodus (Adressleiste weg, Querformat). Abschaltbar in den Einstellungen; der Knopf oben rechts (oder Taste F) schaltet jederzeit um.
- Noch besser: im Browser-Menü **„Zum Startbildschirm hinzufügen“ / „App installieren“** – dann startet das Spiel wie eine App, immer im Vollbild. Auf dem iPhone (Safari kennt keinen Vollbildmodus für Webseiten) ist das der einzige Weg, die Leiste loszuwerden.

## Steuerung

| Aktion | Maus / Touch | Tastatur |
|---|---|---|
| Umsehen | Pfeile am Rand, Wischen | ← → (oder A/D) |
| Untersuchen | Klick auf ein Objekt | |
| Gegenstand benutzen | Gegenstand im Inventar wählen, dann Objekt anklicken | 1–9 wählt Inventarplatz |
| Kombinieren | Gegenstand wählen, zweiten Gegenstand anklicken | |
| Interaktive Stellen zeigen | Augen-Symbol | Leertaste |
| Tipp | Glühbirne | H |
| Menü / Schließen | | Esc |

## Für Entwickler

* `js/content/` – Kapitel und Räume (rein datengetrieben: Objekte, Regeln, Schlösser, Ansichten, Tipps, Musterlösung)
* `js/engine/` – 3D-Szene (Three.js), Requisiten, prozedurale Texturen, Schlösser, Klang (Web Audio)
* `vendor/` – Three.js und Schriften (lokal, damit alles offline läuft)

### Selbstprüfung

```bash
npm run verify     # prüft jeden Raum logisch: Musterlösung, Erreichbarkeit, keine Sackgassen
npm run serve &    # Server starten
node tools/e2e.mjs # spielt alle Räume per Mausklick im echten Browser durch (Playwright)
```

`verify` durchsucht für jeden Raum den kompletten Zustandsraum: Von jedem erreichbaren Zustand aus muss der Ausgang noch erreichbar sein, jedes Schloss muss lösbar sein, und alle Hinweise müssen vorher auffindbar sein.
