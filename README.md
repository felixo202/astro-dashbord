# Planeten-Dashboard

Ein Instrument für die Beobachtungsnacht: zeigt für den eigenen Standort, welche Planeten heute
Nacht wie gut zu beobachten sind – kombiniert mit aktuellen Distanzen, Sichtbarkeitsfenstern und
den Wetter-/Seeing-Bedingungen für die Nacht.

Reine Client-Side-App (Vite + React + TypeScript), keine Server-Komponente, keine API-Keys nötig.

## Features

- **Distanzen**: alle Planeten Merkur–Neptun mit geozentrischer Distanz (AU/km), scheinbarem
  Durchmesser, Helligkeit, Elongation und aktuellem Sternbild. Signature-Element: die Planeten als
  gerenderte SVG-Scheiben auf einer logarithmischen Distanzachse.
- **Sichtbarkeit**: Aufgang/Kulmination/Untergang und ein abgeleitetes Beobachtungsfenster
  (Höhe ≥ 20° bei nautischer Dämmerung oder dunkler) pro Planet, als Timeline über die kommende
  Nacht mit Dämmerungsphasen als Hintergrundverlauf.
- **Wetter & Seeing**: stündliche Wolkenbedeckung/Temperatur/Taupunkt/Feuchte/Wind (Open-Meteo)
  sowie Seeing/Transparenz (7Timer! ASTRO), synchron zur Nacht-Zeitachse.
- **Nachtsicht-Modus**: taucht die Oberfläche in gedämpftes Rot, um die Dunkeladaption der Augen
  am Teleskop zu erhalten.
- Standort per Geolocation, Ortssuche oder manuellen Koordinaten, im Browser gespeichert.

Alle Ephemeriden-Berechnungen laufen über [astronomy-engine](https://github.com/cosinekitty/astronomy)
(keine eigene Himmelsmechanik).

## Start

```bash
npm install
npm run dev       # Entwicklungsserver, http://localhost:5173
npm run build     # Produktions-Build nach dist/
npm run preview   # Produktions-Build lokal testen
```

## Deployment

Die App ist eine statische Site (Output in `dist/`) – kein Backend, keine Umgebungsvariablen nötig.

**Vercel:** Repository importieren, Framework-Preset „Vite" wählen (Build Command
`npm run build`, Output `dist`) – keine weitere Konfiguration nötig.

**GitHub Pages:** Wird die App unter `https://<user>.github.io/<repo>/` (also nicht auf einer
eigenen Domain oder als User-Root-Page) ausgeliefert, muss in `vite.config.ts` zusätzlich
`base: '/<repo>/'` gesetzt werden, bevor `npm run build` läuft. Anschließend den Inhalt von
`dist/` auf den `gh-pages`-Branch veröffentlichen (z. B. mit dem Paket `gh-pages` oder einer
GitHub-Actions-Workflow-Datei).

## Bekannte Einschränkungen

- **7Timer! ASTRO liefert keine CORS-Header.** Der Browser-Fetch auf
  `https://www.7timer.info/bin/astro.php` wird dadurch von den meisten Origins aus blockiert
  (verifiziert). Die App fängt das ab und zeigt statt eines Absturzes einen Hinweis „nicht
  verfügbar" – Wolkenbedeckung & Co. von Open-Meteo funktionieren unabhängig davon weiter. Für
  verlässliche Seeing-Daten in Produktion müsste ein kleiner serverseitiger Proxy (z. B. eine
  Vercel-Edge-Function) vorgeschaltet werden – das würde die reine Client-Side-Architektur
  aufweichen und wurde hier bewusst nicht gemacht.
- **Zeitzone:** Alle Uhrzeiten werden in der lokalen Zeitzone des Browsers angezeigt. Das passt
  für den Normalfall (Beobachter und Gerät am selben Ort), weicht aber ab, wenn ein Standort weit
  entfernt vom eigenen Gerätestandort manuell eingegeben wird.
- **Polartag/Polarnacht:** In extremen Breiten, in denen kein Sonnenauf-/-untergang stattfindet,
  zeigt die Sichtbarkeits-Timeline einen entsprechenden Hinweis statt eines Zeitfensters.

## Tech-Stack

- Vite + React + TypeScript
- Tailwind CSS v4 (Utility-Layer) + eigene CSS-Variablen für Farbsystem/Typografie
- [astronomy-engine](https://www.npmjs.com/package/astronomy-engine) für alle Ephemeriden
- [Open-Meteo](https://open-meteo.com/) für Wettervorhersage und Ortssuche (Geocoding-API)
- [7Timer!](https://www.7timer.info/) ASTRO-Produkt für Seeing/Transparenz
