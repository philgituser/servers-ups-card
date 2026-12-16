import { styles } from "./servers-ups-styles.js";
import {
  configWithDefaults, currentSettings, entityKeys, equalNumbers, fieldByName, level, numberFormat,
  numeric, percentage, powerReading, schema, serverIds, stepCurrent, switchState, temperature, watts,
} from "./servers-ups-model.js?v=1.0.2";

const tag = "servers-ups-card";
const artwork = new URL("./server-cupboard.webp", import.meta.url).href;
const controlKeys = ["grid_switch", "grid_current", "offpeak_switch"];
const controls = {
  grid_switch: { title: "Disconnect Grid", icon: "mdi:transmission-tower-off", label: "grid connection" },
  grid_current: { title: "Grid Current", icon: "mdi:current-ac", label: "grid current" },
  offpeak_switch: { title: "Charge Offpeak", icon: "mdi:clock-outline", label: "off-peak charging" },
};

const reading = (key, label) => `<button type="button" class="reading" data-reading="${key}" disabled>
  <span>${label}</span><strong data-value>—</strong></button>`;

const server = (id, index) => `<section class="server ${id}" aria-label="Server ${index + 1}">
  <span class="power-light" role="img" aria-label="Power on" data-state="on"><ha-icon icon="mdi:power" aria-hidden="true"></ha-icon></span>
  <div class="screen">
    <h3>Server ${index + 1}</h3>
    ${reading(`${id}_cpu`, "CPU load")}
    ${reading(`${id}_temperature`, "CPU temp")}
  </div>
</section>`;

const sources = [["solar_power", "Solar input", "mdi:solar-power"], ["grid_power", "Grid input", "mdi:transmission-tower"]];

const template = document.createElement("template");
template.innerHTML = `
  <style>${styles}</style>
  <ha-card>
    <header>
      <h2><ha-icon icon="mdi:server" aria-hidden="true"></ha-icon>Servers &amp; UPS</h2>
      <button type="button" class="cupboard reading" data-reading="cupboard_temperature" disabled>
        <ha-icon icon="mdi:thermometer" aria-hidden="true"></ha-icon><span>Cupboard</span><strong data-value>—</strong>
      </button>
    </header>
    <div class="scene">
      <img class="artwork" src="${artwork}" width="1122" height="1402" alt="" decoding="async">
      <svg class="flows" viewBox="0 0 1000 1250" preserveAspectRatio="none" aria-hidden="true">
        <path class="wire solar" data-flow="solar" d="M96 335v11q0 21-23 21H46q-24 0-24 24v537q0 30 32 30h151m-11-8 11 8-11 8"/>
        <path class="wire grid" data-flow="grid" d="M151 566v324q0 29 27 29h27m-11-8 11 8-11 8"/>
        <path class="wire output" data-flow="output" d="M600 870v-16"/>
        <path class="wire output" data-flow="server_1" d="M600 854q0-16-18-16H468q-17 0-17-17m-7 5 7-8 7 8"/>
        <path class="wire output" data-flow="server_2" d="M600 854q0-16 18-16h169q17 0 17-17m-7 5 7-8 7 8"/>
      </svg>
      ${sources.map(([key, label, icon]) => `<button type="button" class="source ${key}" data-reading="${key}" disabled>
        <ha-icon icon="${icon}" aria-hidden="true"></ha-icon><span>${label}</span><strong data-value>—</strong>
      </button>`).join("")}
      ${serverIds.map(server).join("")}
      <section class="ups" aria-label="UPS battery">
        <div class="battery-charge">
          ${reading("battery_soc", "Battery")}
          <div class="meter" aria-hidden="true"><span></span></div>
        </div>
        <button type="button" class="battery-power reading" data-reading="battery_power" disabled>
          <span data-direction>Battery power</span><strong data-value>—</strong>
        </button>
      </section>
    </div>
    <section class="controls" aria-label="UPS controls">
      ${controlKeys.map((key) => `<button type="button" class="control" data-control="${key}"
          ${key === "offpeak_switch" ? 'role="switch" aria-checked="false" aria-label="Charge Offpeak"' : ""}
          ${key === "grid_current" ? 'aria-haspopup="dialog"' : ""} aria-disabled="true">
        <ha-icon icon="${controls[key].icon}" aria-hidden="true"></ha-icon>
        <span data-title>${controls[key].title}</span><strong data-state>Set up</strong>
      </button>`).join("")}
    </section>
    <p class="control-error" role="status"></p>
  </ha-card>
  <dialog aria-labelledby="grid-current-title">
    <form>
      <h2 id="grid-current-title">Grid Current</h2>
      <p>AC input current limit</p>
      <div class="stepper">
        <button type="button" class="adjust lower" aria-label="Decrease current">−</button>
        <label><input type="number" inputmode="decimal" aria-label="Current limit in amps" required><span aria-hidden="true">A</span></label>
        <button type="button" class="adjust higher" aria-label="Increase current">+</button>
      </div>
      <p class="range"></p>
      <p class="dialog-error" role="status"></p>
      <div class="dialog-actions">
        <button type="button" class="cancel">Cancel</button><button type="submit" class="apply">Apply</button>
      </div>
    </form>
  </dialog>`;

function setText(element, text) {
  if (element.textContent !== text) element.textContent = text;
}

class ServersUpsCard extends HTMLElement {
  #hass;
  #config = configWithDefaults({});
  #state = {};
  #readings;
  #flow;
  #servers;
  #controls;
  #chargeFill;
  #direction;
  #error;
  #dialog;
  #pending = new Map();
  #format;
  #locale;

  static getConfigForm() {
    return {
      schema,
      computeLabel: ({ name }) => fieldByName.get(name)?.label,
      computeHelper: ({ name }) => fieldByName.get(name)?.helper,
    };
  }

  constructor() {
    super();
    const root = this.attachShadow({ mode: "open" });
    root.append(template.content.cloneNode(true));
    this.#readings = Object.fromEntries(Array.from(root.querySelectorAll("[data-reading]"), (button) => {
      const key = button.dataset.reading;
      button.addEventListener("click", () => this.#moreInfo(key));
      return [key, { button, value: button.querySelector("[data-value]") }];
    }));
    this.#flow = Object.fromEntries(Array.from(root.querySelectorAll("[data-flow]"), (wire) => [wire.dataset.flow, wire]));
    this.#servers = serverIds.map((id) => {
      const tower = root.querySelector(`.${id}`);
      return { id, tower, name: tower.querySelector("h3"), light: tower.querySelector(".power-light") };
    });
    this.#controls = Object.fromEntries(controlKeys.map((key) => {
      const button = root.querySelector(`[data-control="${key}"]`);
      button.addEventListener("click", () => this.#activateControl(key));
      return [key, { button, title: button.querySelector("[data-title]"), icon: button.querySelector("ha-icon"), state: button.querySelector("[data-state]") }];
    }));
    this.#chargeFill = root.querySelector(".meter span");
    this.#direction = root.querySelector("[data-direction]");
    this.#error = root.querySelector(".control-error");
    const element = root.querySelector("dialog");
    const form = element.querySelector("form");
    this.#dialog = {
      element, input: form.querySelector("input"), lower: form.querySelector(".lower"), higher: form.querySelector(".higher"),
      apply: form.querySelector(".apply"), range: form.querySelector(".range"), error: form.querySelector(".dialog-error"),
    };
    this.#dialog.input.addEventListener("input", () => this.#syncDialog());
    this.#dialog.lower.addEventListener("click", () => this.#adjustCurrent(-1));
    this.#dialog.higher.addEventListener("click", () => this.#adjustCurrent(1));
    form.querySelector(".cancel").addEventListener("click", () => element.close());
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      if (this.#dialog.apply.disabled || !this.#dialog.input.reportValidity()) return;
      const value = this.#dialog.input.valueAsNumber;
      this.#perform("grid_current", "set_value", { value }, value);
    });
  }

  setConfig(config) {
    const next = configWithDefaults(config);
    for (const key of controlKeys) {
      if (next[key] === this.#config[key]) continue;
      this.#clearPending(key);
      if (key === "grid_current" && this.#dialog.element.open) this.#dialog.element.close();
    }
    setText(this.#error, "");
    this.#config = next;
    this.#update(true);
  }

  set hass(hass) {
    this.#hass = hass;
    this.#update();
  }

  getGridOptions() { return { columns: 12, min_columns: 8, max_columns: 12 }; }

  getCardSize() { return 12; }

  disconnectedCallback() {
    for (const key of this.#pending.keys()) this.#clearPending(key);
    if (this.#dialog.element.open) this.#dialog.element.close();
    if (this.#format) this.#renderControls();
  }

  #update(force = false) {
    const locale = this.#hass?.locale?.language ?? this.#hass?.language;
    if (!this.#format || this.#locale !== locale) {
      this.#locale = locale;
      this.#format = numberFormat(locale);
      force = true;
    }
    const states = this.#hass?.states;
    const changed = new Set();
    for (const key of entityKeys) {
      const state = states?.[this.#config[key]];
      if (force || this.#state[key] !== state) changed.add(key);
      this.#state[key] = state;
    }
    if (!changed.size) return;
    if (force || [...changed].some((key) => !controlKeys.includes(key))) this.#renderReadings();
    if (force || controlKeys.some((key) => changed.has(key))) {
      for (const key of controlKeys) {
        if (changed.has(key)) this.#completeIfConfirmed(key);
      }
      this.#renderControls();
    }
  }

  #showReading(key, text, status = "plain") {
    const { button, value } = this.#readings[key];
    button.disabled = !this.#state[key];
    if (button.dataset.level !== status) button.dataset.level = status;
    setText(value, text);
  }

  #showTemperature(key, warm, hot) {
    const { value, celsius, unit } = temperature(this.#state[key]);
    this.#showReading(key, value === null ? "—" : `${this.#format.integer.format(value)}${unit}`, level(celsius, warm, hot));
  }

  #serverPower(id) {
    const key = `${id}_on`;
    return this.#config[key] ? switchState(this.#state[key]) : true;
  }

  #renderReadings() {
    const config = this.#config;
    const format = this.#format;
    this.#showTemperature("cupboard_temperature", config.cupboard_warm, config.cupboard_hot);
    for (const [index, { id, tower, name, light }] of this.#servers.entries()) {
      const serverName = typeof config[`${id}_name`] === "string" ? config[`${id}_name`].trim() : "";
      const title = serverName || `Server ${index + 1}`;
      setText(name, title);
      if (tower.getAttribute("aria-label") !== title) tower.setAttribute("aria-label", title);
      const on = this.#serverPower(id);
      const state = on === null ? "unknown" : on ? "on" : "off";
      if (light.dataset.state !== state) {
        light.dataset.state = state;
        light.setAttribute("aria-label", `Power ${state}`);
      }
      this.#flow[id].classList.toggle("active", on === true);
      const cpu = percentage(this.#state[`${id}_cpu`]);
      this.#showReading(`${id}_cpu`, cpu === null ? "—" : `${format.integer.format(cpu)}%`, level(cpu, config.cpu_warm, config.cpu_hot));
      this.#showTemperature(`${id}_temperature`, config.temperature_warm, config.temperature_hot);
    }
    this.#flow.output.classList.toggle("active", serverIds.some((id) => this.#serverPower(id) === true));

    for (const [source, key] of [["solar", "solar_power"], ["grid", "grid_power"]]) {
      const value = watts(this.#state[key]);
      const input = value === null ? null : Math.max(0, value);
      this.#showReading(key, powerReading(input, format), input === null ? "missing" : source);
      this.#flow[source].classList.toggle("active", input > 0);
    }
    const charge = percentage(this.#state.battery_soc);
    this.#showReading("battery_soc", charge === null ? "—" : `${format.integer.format(charge)}%`, charge === null ? "missing" : "charge");
    const fill = `${charge ?? 0}%`;
    if (this.#chargeFill.style.width !== fill) this.#chargeFill.style.width = fill;

    const power = watts(this.#state.battery_power);
    let direction = "unknown";
    if (power !== null) {
      const chargingPower = config.battery_negative_charges ? -power : power;
      direction = chargingPower === 0 ? "idle" : chargingPower > 0 ? "charging" : "discharging";
    }
    const directionLabel = { unknown: "Battery power", idle: "Idle", charging: "Charging", discharging: "Discharging" };
    setText(this.#direction, directionLabel[direction]);
    this.#showReading("battery_power", powerReading(power === null ? null : Math.abs(power), format), direction);
  }

  #renderControls() {
    const grid = switchState(this.#state.grid_switch);
    const connected = grid === null ? null : grid !== !!this.#config.grid_switch_inverted;
    const offpeak = switchState(this.#state.offpeak_switch);
    const scheduled = this.#config.offpeak_switch?.startsWith("automation.");
    const [offpeakOff, offpeakOn] = scheduled ? ["Disabled", "Enabled"] : ["Off", "On"];
    const current = currentSettings(this.#state.grid_current);
    const connectedState = connected === null ? "Unavailable" : connected ? "Connected" : "Disconnected";

    this.#renderControl("grid_switch", connected === false ? "Reconnect Grid" : "Disconnect Grid", connectedState, connected !== null);
    this.#controls.grid_switch.button.classList.toggle("disconnected", connected === false);
    this.#controls.grid_switch.icon.setAttribute("icon", connected === false ? "mdi:transmission-tower" : controls.grid_switch.icon);
    this.#renderControl("grid_current", controls.grid_current.title, current ? `${this.#format.fine.format(current.value)} A` : "Unavailable", !!current);
    this.#renderControl("offpeak_switch", controls.offpeak_switch.title, offpeak === null ? "Unavailable" : offpeak ? offpeakOn : offpeakOff, offpeak !== null);
    this.#controls.offpeak_switch.button.setAttribute("aria-checked", String(offpeak === true));
    this.#syncDialog();
  }

  #renderControl(key, title, status, available) {
    const control = this.#controls[key];
    const pending = this.#pending.has(key);
    setText(control.title, title);
    setText(control.state, pending ? "Applying…" : this.#config[key] ? status : "Set up");
    control.button.setAttribute("aria-disabled", String(!available || pending || !!this.preview));
  }

  #moreInfo(key) {
    if (!this.#state[key] || this.preview) return;
    this.dispatchEvent(new CustomEvent("hass-more-info", {
      detail: { entityId: this.#config[key] }, bubbles: true, composed: true,
    }));
  }

  #activateControl(key) {
    if (this.preview || this.#pending.has(key)) return;
    if (key === "grid_current") {
      const settings = currentSettings(this.#state[key]);
      if (!settings || this.#dialog.element.open) return;
      this.#dialog.input.value = String(settings.value);
      setText(this.#dialog.error, "");
      this.#dialog.element.showModal();
      this.#syncDialog();
      this.#dialog.input.focus();
      return;
    }
    const on = switchState(this.#state[key]);
    if (on === null) return;
    const data = on && this.#config[key]?.startsWith("automation.") ? { stop_actions: false } : {};
    this.#perform(key, on ? "turn_off" : "turn_on", data, on ? "off" : "on");
  }

  #syncDialog() {
    const { element, input, apply, lower, higher, range } = this.#dialog;
    if (!element.open) return;
    const settings = currentSettings(this.#state.grid_current);
    const enabled = !!settings && !this.#pending.has("grid_current") && !this.preview;
    input.disabled = !enabled;
    if (settings) {
      const { value, min, max, step } = settings;
      input.min = String(min);
      input.max = String(max);
      input.step = String(step);
      setText(range, `${this.#format.fine.format(min)}–${this.#format.fine.format(max)} A`);
      lower.disabled = !enabled || equalNumbers(stepCurrent(input.value, settings, -1), input.valueAsNumber);
      higher.disabled = !enabled || equalNumbers(stepCurrent(input.value, settings, 1), input.valueAsNumber);
      apply.disabled = !enabled || !input.validity.valid || equalNumbers(input.valueAsNumber, value);
    } else {
      lower.disabled = higher.disabled = apply.disabled = true;
      setText(range, "Current limit unavailable");
    }
  }

  #adjustCurrent(direction) {
    const settings = currentSettings(this.#state.grid_current);
    if (!settings || this.#pending.has("grid_current")) return;
    this.#dialog.input.value = String(stepCurrent(this.#dialog.input.value, settings, direction));
    this.#syncDialog();
  }

  #clearPending(key) {
    const operation = this.#pending.get(key);
    if (!operation) return;
    clearTimeout(operation.timer);
    this.#pending.delete(key);
  }

  #completeIfConfirmed(key) {
    const operation = this.#pending.get(key);
    if (!operation?.accepted) return;
    const state = this.#state[key]?.state;
    const confirmed = key === "grid_current" ? equalNumbers(numeric(state), operation.target) : state === operation.target;
    if (!confirmed) return;
    this.#clearPending(key);
    if (key === "grid_current" && this.#dialog.element.open) this.#dialog.element.close();
  }

  #showControlError(key, message) {
    const target = key === "grid_current" && this.#dialog.element.open ? this.#dialog.error : this.#error;
    setText(target, message);
  }

  async #perform(key, action, data, target) {
    const id = this.#config[key];
    if (!id || this.preview || this.#pending.has(key)) return;
    const operation = { target, accepted: false };
    this.#pending.set(key, operation);
    setText(this.#error, "");
    this.#showControlError(key, "");
    operation.timer = setTimeout(() => {
      this.#clearPending(key);
      this.#showControlError(key, `Home Assistant did not confirm the ${controls[key].label} change.`);
      this.#renderControls();
    }, 10000);
    this.#renderControls();
    try {
      const domain = id.split(".")[0];
      await this.#hass.callService(domain, action, data, { entity_id: id });
      if (this.#pending.get(key) !== operation) return;
      operation.accepted = true;
      this.#completeIfConfirmed(key);
    } catch {
      if (this.#pending.get(key) !== operation) return;
      this.#clearPending(key);
      this.#showControlError(key, `Could not change ${controls[key].label}.`);
    }
    this.#renderControls();
  }
}

if (!customElements.get(tag)) {
  customElements.define(tag, ServersUpsCard);
  window.customCards ??= [];
  window.customCards.push({
    type: tag, name: "Servers & UPS", description: "Two servers, cupboard temperature, live UPS power flow, and configurable controls.", preview: true,
  });
}
