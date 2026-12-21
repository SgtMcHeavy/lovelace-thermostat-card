# Room Thermostat Card

Eigenständige Lovelace-Karte für Home Assistant mit grafischem Entity-Editor.

## Funktionen
- Runde Temperaturanzeige mit Ist- und Solltemperatur
- Solltemperatur über Plus/Minus steuerbar
- Luftfeuchtigkeit und Fensterstatus
- Ring orange bei geöffnetem Fenster, orange beim Heizen und blau im sonstigen Betrieb
- Grafischer Editor mit Entity-Auswahlfeldern

## Installation über HACS (als eigenes Repository)
1. Dieses Projekt in ein eigenes GitHub-Repository hochladen.
2. In HACS unter **Integrationen / ⋮ / Benutzerdefinierte Repositories** die GitHub-Repository-URL eintragen.
3. Kategorie **Dashboard** auswählen.
4. Repository installieren und Home Assistant bzw. den Browser neu laden.
5. Die Karte über **Dashboard bearbeiten → Karte hinzufügen** suchen.

## Manuelle Installation zum Testen
`dist/room-thermostat-card.js` in `config/www/` ablegen und als JavaScript-Modul-Ressource eintragen:
`/local/room-thermostat-card.js`

## Standardwerte
- Thermostat: `climate.zb_hv_02`
- Isttemperatur: `sensor.zb_ps_4_temperature`
- Luftfeuchtigkeit: `sensor.zb_ps_4_humidity`
- Fenster: `binary_sensor.arbeitszimmer_zb_fk_3_fenster`

## YAML
Nach der Installation reicht:
```yaml
type: custom:room-thermostat-card
```

Die Entity-IDs lassen sich anschließend im visuellen Karteneditor auswählen.
