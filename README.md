# ESCAPE – Rätselräume im Browser

Ein Escape-Room-Spiel mit 3D-Räumen, das komplett im Browser läuft – ohne Server-Logik, ohne Internet, ohne Build-Schritt.

* **3 Kapitel, 15 Räume**, jedes Kapitel mit eigenem Thema, Prolog und Epilog
  * Kapitel I – *Das Vermächtnis des Uhrmachers* (viktorianische Villa)
  * Kapitel II – *Station Nordlicht* (verlassene Polarstation)
  * Kapitel III – *Das Grab der Sonnenkönigin* (ägyptisches Grab)
* Echte Escape-Room-Mechaniken: Zahlenschlösser, Tastenfelder, Symbolräder, Inventar, kombinierbare Gegenstände, Lupe und UV-Licht, Klaviermelodien, Waagen, Lichtstrahl-Spiegel …
* Gestufte Tipps (Denkanstoß → deutlicher Hinweis → Lösung) für jeden Rätselschritt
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
