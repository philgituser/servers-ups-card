const entity = (name, label, domain = "sensor", helper) => ({
  name, label, helper, selector: { entity: { filter: [{ domain }] } },
});
const temperatureEntity = (name, label) => entity(name, label, ["sensor", "input_number", "number"],
  "Select a temperature sensor or a number helper. A blank unit is treated as °C.");
const text = (name, label) => ({ name, label, selector: { text: {} } });
const checkbox = (name, label) => ({ name, label, selector: { boolean: {} } });
const defaults = {
  cpu_warm: 70, cpu_hot: 90,
  temperature_warm: 70, temperature_hot: 85,
  cupboard_warm: 32, cupboard_hot: 40,
};
const threshold = (name, label, unit) => ({
  name, label, helper: `Default ${defaults[name]}${unit}`,
  selector: { number: { mode: "box", min: 0, max: unit === "%" ? 100 : 150, step: 1, unit_of_measurement: unit } },
});
const section = (name, title, schema) => ({ type: "expandable", name, title, flatten: true, schema });

export const serverIds = ["server_1", "server_2"];
export const upsFields = [
  entity("solar_power", "Solar input power"),
  entity("grid_power", "Grid input power"),
  entity("battery_soc", "Battery charge percentage"),
  entity("battery_power", "Battery power", "sensor", "Use a signed power sensor that reports both charging and discharging."),
  checkbox("battery_negative_charges", "Negative battery power means charging"),
];

export const schema = [
  ...serverIds.map((id, index) => section(id, `Server ${index + 1}`, [
    text(`${id}_name`, "Display name"),
    entity(`${id}_cpu`, "CPU usage"),
    temperatureEntity(`${id}_temperature`, "CPU temperature"),
    entity(`${id}_on`, "Power state (optional)", ["binary_sensor", "switch", "input_boolean"], "Leave blank to show this server as on."),
  ])),
  section("ups", "Cupboard and UPS", [
    temperatureEntity("cupboard_temperature", "Cupboard temperature"),
    ...upsFields,
  ]),
  section("controls", "UPS controls", [
    entity("grid_switch", "Grid connection switch", ["switch", "input_boolean"], "Choose the switch or helper that controls AC input."),
    checkbox("grid_switch_inverted", "Grid switch on means disconnected"),
    entity("grid_current", "AC input current limit", ["number", "input_number"], "Choose the adjustable current limit in amps."),
    entity("offpeak_switch", "Off-peak charging automation or switch", ["automation", "switch", "input_boolean"],
      "Select an automation to enable or disable its schedule."),
  ]),
  section("colours", "Reading colours", [
    threshold("cpu_warm", "CPU usage amber from", "%"),
    threshold("cpu_hot", "CPU usage red from", "%"),
    threshold("temperature_warm", "CPU temperature amber from", "°C"),
    threshold("temperature_hot", "CPU temperature red from", "°C"),
    threshold("cupboard_warm", "Cupboard temperature amber from", "°C"),
    threshold("cupboard_hot", "Cupboard temperature red from", "°C"),
  ]),
];

const fields = schema.flatMap((group) => group.schema);
export const fieldByName = new Map(fields.map((field) => [field.name, field]));
const entityFields = fields.filter((field) => field.selector.entity);
export const entityKeys = entityFields.map((field) => field.name);
export function configWithDefaults(config) {
  const next = { ...config };
  for (const { name, label, selector } of entityFields) {
    if (next[name] == null || next[name] === "") continue;
    const domains = [selector.entity.filter[0].domain].flat();
    const id = next[name];
    if (typeof id !== "string" || !/^[a-z_]+\.[a-z0-9_]+$/.test(id) || !domains.includes(id.split(".")[0])) {
      throw new Error(`Select a valid entity for ${label}.`);
    }
  }
  for (const [key, value] of Object.entries(defaults)) next[key] ??= value;
  for (const pair of ["cpu", "temperature", "cupboard"]) {
    const max = pair === "cpu" ? 100 : 150;
    const warm = next[`${pair}_warm`];
    const hot = next[`${pair}_hot`];
    if (!Number.isFinite(warm) || !Number.isFinite(hot) || warm < 0 || hot > max || warm >= hot) {
      throw new Error(`Set ${pair} colour thresholds in increasing order, between 0 and ${max}.`);
    }
  }
  return next;
}

export function numeric(state) {
  if (typeof state !== "string" && typeof state !== "number") return null;
  if (typeof state === "string" && !state.trim()) return null;
  const number = Number(state);
  return Number.isFinite(number) ? number : null;
}

export function numberFormat(locale) {
  return {
    integer: new Intl.NumberFormat(locale, { maximumFractionDigits: 0 }),
    fine: new Intl.NumberFormat(locale, { maximumFractionDigits: 2 }),
  };
}

export function percentage(entity) {
  const value = numeric(entity?.state);
  return value !== null && value >= 0 && value <= 100 ? value : null;
}

export function temperature(entity) {
  const value = numeric(entity?.state);
  const reportedUnit = entity?.attributes?.unit_of_measurement;
  const normalizedUnit = typeof reportedUnit === "string" ? reportedUnit.trim().toUpperCase() : "";
  const unit = normalizedUnit === "C" || !normalizedUnit ? "°C" : normalizedUnit === "F" ? "°F" : normalizedUnit;
  if (value === null) return { value: null, celsius: null, unit };
  if (unit === "°C") return { value, celsius: value, unit };
  if (unit === "°F") return { value, celsius: (value - 32) * 5 / 9, unit };
  if (unit === "K") return { value, celsius: value - 273.15, unit };
  return { value: null, celsius: null, unit };
}

const wattsPerUnit = new Map([["W", 1], ["kW", 1000], ["MW", 1000000]]);

export function watts(entity) {
  const value = numeric(entity?.state);
  const multiplier = wattsPerUnit.get(entity?.attributes?.unit_of_measurement || "W");
  return value === null || !multiplier ? null : value * multiplier;
}

export function powerReading(value, format) {
  if (value === null) return "—";
  if (value >= 1000000) return `${format.fine.format(value / 1000000)} MW`;
  if (value >= 1000) return `${format.fine.format(value / 1000)} kW`;
  return `${format.integer.format(value)} W`;
}

export function level(value, warm, hot) {
  if (value === null) return "missing";
  if (value >= hot) return "hot";
  return value >= warm ? "warm" : "normal";
}

export function switchState(entity) {
  if (entity?.state === "on") return true;
  if (entity?.state === "off") return false;
  return null;
}

export function currentSettings(entity) {
  const value = numeric(entity?.state);
  const attrs = entity?.attributes ?? {};
  const min = numeric(attrs.min);
  const max = numeric(attrs.max);
  const step = numeric(attrs.step);
  if (value === null || min === null || max === null || step === null || min > max || step <= 0 || value < min || value > max) return null;
  if (attrs.unit_of_measurement && attrs.unit_of_measurement !== "A") return null;
  return { value, min, max, step };
}

export function stepCurrent(input, settings, direction) {
  const { value, min, max, step } = settings;
  const offset = ((numeric(input) ?? value) - min) / step;
  const index = direction > 0 ? Math.floor(offset + 1e-8) + 1 : Math.ceil(offset - 1e-8) - 1;
  const last = Math.floor((max - min) / step + 1e-8);
  return Number((min + step * Math.min(last, Math.max(0, index))).toPrecision(12));
}

export function equalNumbers(a, b) {
  return Number.isFinite(a) && Number.isFinite(b) && Math.abs(a - b) <= 1e-8 * Math.max(1, Math.abs(a), Math.abs(b));
}
