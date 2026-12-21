
const CARD_VERSION = "1.0.0";

class RoomThermostatCard extends HTMLElement {
  static getConfigElement() {
    return document.createElement("room-thermostat-card-editor");
  }

  static getStubConfig() {
    return {
      type: "custom:room-thermostat-card",
      name: "Arbeitszimmer",
      climate: "climate.zb_hv_02",
      temperature: "sensor.zb_ps_4_temperature",
      humidity: "sensor.zb_ps_4_humidity",
      window: "binary_sensor.arbeitszimmer_zb_fk_3_fenster"
    };
  }

  setConfig(config) {
    if (!config.climate || !config.temperature || !config.humidity || !config.window) {
      throw new Error("Bitte Thermostat, Temperatur, Luftfeuchtigkeit und Fensterkontakt auswählen.");
    }
    this._config = { name: "Raumthermostat", ...config };
    if (!this.shadowRoot) this.attachShadow({ mode: "open" });
    this._render();
  }

  set hass(hass) {
    this._hass = hass;
    if (this.shadowRoot && this._config) this._render();
  }

  getCardSize() { return 4; }

  _esc(value) {
    return String(value ?? "").replace(/[&<>"']/g, c => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    }[c]));
  }

  _render() {
    const h = this._hass;
    if (!h || !this._config) return;
    const c = this._config;
    const climate = h.states[c.climate];
    const temp = h.states[c.temperature];
    const humidity = h.states[c.humidity];
    const win = h.states[c.window];

    const actual = temp ? Number(temp.state) : NaN;
    const target = climate?.attributes?.temperature;
    const hum = humidity ? Number(humidity.state) : NaN;
    const windowOpen = win?.state === "on";
    const heating = climate?.attributes?.hvac_action === "heating";
    const ring = windowOpen ? "#ff7043" : (heating ? "#ff8a45" : "#4da3ff");
    const actualText = Number.isFinite(actual) ? actual.toFixed(1) : "—";
    const targetText = Number.isFinite(Number(target)) ? Number(target).toFixed(1) : "—";
    const humText = Number.isFinite(hum) ? `${Math.round(hum)} %` : "—";
    const status = windowOpen ? "Fenster geöffnet" : (win ? "Fenster geschlossen" : "Fenster nicht verfügbar");
    const hvac = climate?.attributes?.hvac_action || climate?.state || "unbekannt";

    this.shadowRoot.innerHTML = `
      <style>
        :host { display:block; }
        ha-card {
          box-sizing:border-box; padding:22px 18px 18px; border-radius:24px;
          color:var(--primary-text-color); background:var(--ha-card-background, var(--card-background-color));
          text-align:center; overflow:hidden;
        }
        .name { font-size:17px; font-weight:600; margin-bottom:12px; }
        .window { font-size:13px; margin-bottom:14px; color:${ring}; }
        .dial {
          width:220px; height:220px; max-width:72vw; max-height:72vw;
          box-sizing:border-box; margin:0 auto 15px; border-radius:50%;
          border:9px solid ${ring}; display:flex; flex-direction:column;
          justify-content:center; align-items:center;
          box-shadow:0 0 20px ${ring}35, inset 0 0 18px ${ring}15;
        }
        .actual { font-size:54px; line-height:1.05; font-weight:300; letter-spacing:-2px; }
        .unit { font-size:20px; vertical-align:top; }
        .caption { font-size:11px; opacity:.65; letter-spacing:1.4px; margin-top:5px; }
        .target { font-size:17px; margin-top:13px; }
        .controls { display:flex; align-items:center; justify-content:center; gap:26px; margin:0 auto 16px; }
        button {
          border:0; border-radius:50%; width:44px; height:44px; font-size:27px;
          color:var(--primary-text-color); background:var(--secondary-background-color);
          cursor:pointer;
        }
        button:active { transform:scale(.94); }
        .step { font-size:12px; opacity:.65; min-width:70px; }
        .footer { display:flex; justify-content:center; gap:28px; border-top:1px solid var(--divider-color);
          padding-top:14px; font-size:14px; }
        .footer strong { display:block; font-size:17px; margin-top:3px; }
        .state { font-size:11px; opacity:.65; margin-top:10px; text-transform:capitalize; }
        @media (max-width:360px) {
          ha-card { padding:18px 10px 14px; }
          .dial { width:195px; height:195px; }
          .actual { font-size:47px; }
        }
      </style>
      <ha-card>
        <div class="name">${this._esc(c.name)}</div>
        <div class="window">${windowOpen ? "⚠" : "●"} ${this._esc(status)}</div>
        <div class="dial">
          <div class="actual">${actualText}<span class="unit">°</span></div>
          <div class="caption">IST-TEMPERATUR</div>
          <div class="target">Soll ${targetText} °C</div>
        </div>
        <div class="controls">
          <button id="minus" aria-label="Solltemperatur senken">−</button>
          <div class="step">Solltemperatur</div>
          <button id="plus" aria-label="Solltemperatur erhöhen">+</button>
        </div>
        <div class="footer">
          <div>💧 Luftfeuchtigkeit<strong>${humText}</strong></div>
          <div>♨ Heizung<strong>${this._esc(hvac)}</strong></div>
        </div>
      </ha-card>`;

    this.shadowRoot.getElementById("minus").addEventListener("click", () => this._adjust(-1));
    this.shadowRoot.getElementById("plus").addEventListener("click", () => this._adjust(1));
  }

  _adjust(direction) {
    const climate = this._hass?.states?.[this._config.climate];
    const current = Number(climate?.attributes?.temperature);
    if (!Number.isFinite(current)) return;
    const step = Number(climate.attributes.target_temp_step) || 0.5;
    const min = Number(climate.attributes.min_temp ?? 5);
    const max = Number(climate.attributes.max_temp ?? 35);
    const next = Math.min(max, Math.max(min, Math.round((current + direction * step) * 10) / 10));
    this._hass.callService("climate", "set_temperature", {
      entity_id: this._config.climate,
      temperature: next
    });
  }
}

class RoomThermostatCardEditor extends HTMLElement {
  setConfig(config) {
    this._config = { name: "Raumthermostat", ...config };
    this._build();
  }

  set hass(hass) {
    this._hass = hass;
    if (this.shadowRoot) {
      this.shadowRoot.querySelectorAll("ha-entity-picker").forEach(p => { p.hass = hass; });
    }
  }

  _build() {
    if (!this.shadowRoot) this.attachShadow({ mode: "open" });
    const fields = [
      ["name", "Raumname", null],
      ["climate", "Thermostat", ["climate"]],
      ["temperature", "Isttemperatur", ["sensor"]],
      ["humidity", "Luftfeuchtigkeit", ["sensor"]],
      ["window", "Fensterkontakt", ["binary_sensor"]]
    ];
    this.shadowRoot.innerHTML = `
      <style>
        :host { display:block; }
        .field { margin: 0 0 18px; }
        label { display:block; font-weight:500; margin:0 0 7px; }
        ha-textfield, ha-entity-picker { display:block; width:100%; }
        .hint { color:var(--secondary-text-color); font-size:12px; margin-top:4px; }
      </style>
      ${fields.map(([key,label,domains]) => `
        <div class="field">
          <label>${label}</label>
          ${key === "name"
            ? `<ha-textfield id="${key}" .value="${this._attr(this._config[key] || "")}"></ha-textfield>`
            : `<ha-entity-picker id="${key}" .value="${this._attr(this._config[key] || "")}"
                 ${domains ? `include-domains='${JSON.stringify(domains)}'` : ""}></ha-entity-picker>`}
        </div>`).join("")}
      <div class="hint">Wähle die passenden Entities für diesen Raum aus.</div>`;
    fields.forEach(([key]) => {
      const el = this.shadowRoot.getElementById(key);
      if (key === "name") {
        el.addEventListener("input", () => this._changed(key, el.value));
      } else {
        el.addEventListener("value-changed", ev => this._changed(key, ev.detail.value));
      }
      if (this._hass && key !== "name") el.hass = this._hass;
    });
  }

  _attr(value) {
    return String(value).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
  }

  _changed(key, value) {
    this._config = { ...this._config, [key]: value };
    this.dispatchEvent(new CustomEvent("config-changed", {
      detail: { config: this._config }, bubbles: true, composed: true
    }));
  }
}

if (!customElements.get("room-thermostat-card")) {
  customElements.define("room-thermostat-card", RoomThermostatCard);
}
if (!customElements.get("room-thermostat-card-editor")) {
  customElements.define("room-thermostat-card-editor", RoomThermostatCardEditor);
}

window.customCards = window.customCards || [];
window.customCards.push({
  type: "room-thermostat-card",
  name: "Room Thermostat Card",
  description: "Runde Thermostatkarte mit Temperatur, Luftfeuchtigkeit und Fensterstatus.",
  preview: true
});
console.info(`%c ROOM-THERMOSTAT-CARD %c ${CARD_VERSION} `, "color:white;background:#2673b8;font-weight:bold", "color:#2673b8");
