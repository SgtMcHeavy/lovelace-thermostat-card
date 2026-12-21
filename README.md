# Thermostat Card

Eigenständige Lovelace-Karte für Home Assistant mit grafischem Entity-Editor.

## Installation über HACS

**Wichtig: Das GitHub-Repository muss `lovelace-thermostat-card` heißen.**
Der JavaScript-Dateiname `thermostat-card.js` entspricht dem von HACS erwarteten Namen (ohne `lovelace-`).

Repository-Struktur:

```text
lovelace-thermostat-card/
├── hacs.json
├── README.md
└── dist/
    └── thermostat-card.js
```

1. Lade den Inhalt dieses ZIP-Archivs (nicht den übergeordneten ZIP-Ordner) in ein öffentliches GitHub-Repository namens `lovelace-thermostat-card`.
2. Stelle sicher, dass `main` der Standardbranch ist.
3. In HACS: Benutzerdefinierte Repositories hinzufügen.
4. Repository-URL eintragen und Kategorie **Dashboard** wählen.
5. Installieren und Browser neu laden.

## Manuelle Testinstallation

`dist/thermostat-card.js` nach `config/www/` kopieren und als Ressource vom Typ `JavaScript-Modul` eintragen:
`/local/thermostat-card.js`

## Karte hinzufügen

```yaml
type: custom:room-thermostat-card
```

Die Entity-Auswahl erfolgt anschließend im visuellen Karteneditor.

## Standard-Entities

- Thermostat: `climate.zb_hv_02`
- Isttemperatur: `sensor.zb_ps_4_temperature`
- Luftfeuchtigkeit: `sensor.zb_ps_4_humidity`
- Fensterkontakt: `binary_sensor.arbeitszimmer_zb_fk_3_fenster`
