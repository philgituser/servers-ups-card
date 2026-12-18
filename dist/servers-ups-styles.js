export const styles = `
  :host {
    display: block;
    max-inline-size: 500px;
    margin-inline: auto;
    color: var(--primary-text-color, #182638);
    font-family: var(--paper-font-body1_-_font-family, system-ui, sans-serif);
    --hardware-white: #ebf5ff;
    --hardware-muted: #b0c1d9;
    --normal: #84e5e6;
    --amber: #ffd07f;
    --hot: #ff9e95;
    --solar: #ffd17a;
    --grid: #c5adff;
    --charging: #85edbf;
    --discharging: #fcca7c;
    --divider: var(--divider-color, #d4dce8);
    --accent: var(--primary-color, #12769e);
  }
  *, *::before, *::after { box-sizing: border-box; }
  ha-card {
    display: block;
    container-type: inline-size;
    overflow: hidden;
    color: inherit;
  }
  button, input { color: inherit; font: inherit; }
  button { background: none; border: 0; padding: 0; }
  button:not(:disabled, [aria-disabled="true"]) { cursor: pointer; }
  button:focus-visible, input:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
  ha-icon { flex: none; }
  header {
    min-height: 53px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 8px 12px;
    column-gap: 7px;
  }
  h2 { margin: 0; font-weight: 680; font-size: clamp(1rem, 4.4cqi, 1.24rem); letter-spacing: -.025em; }
  header h2 { display: flex; align-items: center; gap: 7px; white-space: nowrap; }
  header h2 ha-icon { --mdc-icon-size: 19px; color: var(--accent); }
  .cupboard {
    display: flex;
    align-items: center;
    gap: 4px;
    padding: 4px 7px;
    min-height: 35px;
    border: 1px solid var(--divider);
    border-radius: 8px;
    color: var(--secondary-text-color, #415673);
    font-size: clamp(.65rem, 2.7cqi, .79rem);
  }
  .cupboard ha-icon { --mdc-icon-size: 14px; }
  .cupboard strong { color: var(--thermal, var(--primary-text-color, #182638)); font-size: 1.14em; }
  .cupboard[data-level="warm"] { --thermal: var(--warning-color, #b36300); }
  .cupboard[data-level="hot"] { --thermal: var(--error-color, #c4162c); }
  .scene {
    position: relative;
    isolation: isolate;
    aspect-ratio: 1122 / 1402;
    margin-inline: 9px;
    overflow: hidden;
    border-radius: 9px;
    color: var(--hardware-white);
    background: #0d1929;
  }
  .artwork, .flows { display: block; position: absolute; inset: 0; width: 100%; height: 100%; }
  .flows { pointer-events: none; }
  .wire {
    fill: none;
    stroke: #51617c;
    opacity: .37;
    stroke-linecap: round;
    stroke-linejoin: round;
    stroke-width: 3;
    vector-effect: non-scaling-stroke;
  }
  .wire.solar { --wire: var(--solar); }
  .wire.grid { --wire: var(--grid); }
  .wire.output { --wire: var(--charging); stroke-width: 2.5; }
  .wire.active { stroke: var(--wire); opacity: 1; filter: drop-shadow(0 0 7px var(--wire)); }
  .source {
    position: absolute;
    left: 4.4%;
    width: 23%;
    display: grid;
    grid-template-columns: auto minmax(0, 1fr);
    justify-content: start;
    align-items: center;
    gap: 2px 4px;
    padding: 5px 3px 5px 6px;
    text-align: start;
    border-inline-start: 2px solid var(--source);
    border-radius: 4px;
    background: linear-gradient(90deg, #080f1be8, #0b1626df 80%, #101c2a00);
  }
  .source ha-icon { --mdc-icon-size: clamp(10px, 3.4cqi, 17px); color: var(--source); }
  .source span { font-size: clamp(.56rem, 2.45cqi, .74rem); font-weight: 650; color: var(--hardware-muted); white-space: nowrap; }
  .source strong { grid-column: 1 / -1; color: var(--source); font-size: clamp(.78rem, 4.35cqi, 1.35rem); line-height: 1.1; white-space: nowrap; }
  .source[data-level="missing"] strong { color: var(--hardware-muted); }
  .solar_power { top: 17.6%; --source: var(--solar); }
  .grid_power { top: 37.1%; --source: var(--grid); }
  .server { position: absolute; inset: 0; pointer-events: none; }
  .server_1 { --screen-left: 34.8%; --screen-center: 45.1%; }
  .server_2 { --screen-left: 70.1%; --screen-center: 80.4%; }
  .power-light {
    position: absolute;
    left: var(--screen-center);
    top: 23.75%;
    translate: -50% -50%;
    display: grid;
    place-items: center;
    inline-size: clamp(17px, 5.5cqi, 27px);
    aspect-ratio: 1;
    border: 1px solid #78889a88;
    border-radius: 50%;
    color: #728096;
    background: #07101ce8;
    box-shadow: 0 0 0 1px #111c2a, inset 0 0 5px #000;
  }
  .power-light ha-icon { --mdc-icon-size: clamp(12px, 3.65cqi, 18px); }
  .power-light[data-state="on"] { color: var(--normal); box-shadow: 0 0 9px #6debed6b, inset 0 0 6px #54bdcd4d; }
  .power-light[data-state="unknown"] { color: var(--amber); }
  .screen {
    position: absolute;
    left: calc(var(--screen-left) + 1%);
    top: 27.4%;
    width: 18.65%;
    height: 18.45%;
    display: grid;
    grid-template-rows: auto 1fr 1fr;
    align-items: center;
    padding-block: clamp(2px, 1cqi, 6px);
    text-align: center;
  }
  .screen h3 {
    margin: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    font-size: clamp(.58rem, 3cqi, .92rem);
    font-weight: 680;
    color: var(--hardware-white);
  }
  .reading { min-width: 0; font-variant-numeric: tabular-nums; }
  .screen .reading {
    display: grid;
    justify-items: center;
    align-content: center;
    align-self: stretch;
    gap: 1px;
    pointer-events: auto;
    line-height: 1.04;
    border-top: 1px solid #3c53675c;
    border-radius: 3px;
  }
  .screen .reading span, .ups .reading span {
    color: var(--hardware-muted);
    font-weight: 580;
    font-size: clamp(.51rem, 2.2cqi, .71rem);
    white-space: nowrap;
  }
  .screen .reading strong { font-size: clamp(.81rem, 4.05cqi, 1.33rem); letter-spacing: -.035em; }
  .scene [data-level="normal"] strong { color: var(--normal); }
  .scene [data-level="warm"] strong { color: var(--amber); }
  .scene [data-level="hot"] strong { color: var(--hot); }
  .scene .reading[data-level="missing"] strong { color: var(--hardware-muted); }
  .ups {
    position: absolute;
    left: 41.1%;
    top: 77.1%;
    width: 36.3%;
    height: 14.3%;
    display: grid;
    gap: 2px;
    grid-template-rows: 1fr 1fr;
    padding-block: 1%;
  }
  .battery-charge { display: grid; grid-template-rows: 1fr auto; gap: 2px; }
  .ups .reading {
    display: flex;
    gap: 3px;
    justify-content: space-between;
    align-items: baseline;
    align-self: center;
    text-align: start;
    line-height: 1.1;
    border-radius: 3px;
  }
  .ups .reading strong { font-size: clamp(.7rem, 3.3cqi, 1.12rem); letter-spacing: -.034em; white-space: nowrap; }
  .ups [data-reading="battery_soc"] strong { color: var(--charging); font-size: clamp(.9rem, 4.8cqi, 1.5rem); }
  .ups .battery-power[data-level="charging"] strong { color: var(--charging); }
  .ups .battery-power[data-level="discharging"] strong { color: var(--discharging); }
  .meter { height: clamp(4px, 1.15cqi, 7px); border-radius: 3px; background: #263448; overflow: hidden; }
  .meter span { display: block; width: 0; height: 100%; border-radius: 3px; background: var(--charging); }
  .scene button:focus-visible { outline-color: var(--normal); outline-offset: 0; }
  .controls {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 6px;
    padding: 9px;
  }
  .control {
    display: grid;
    grid-template-columns: auto minmax(0, 1fr);
    grid-template-rows: auto auto;
    align-items: center;
    column-gap: 7px;
    min-height: 47px;
    padding: 5px 8px;
    border: 1px solid var(--divider);
    border-radius: 8px;
    text-align: start;
    font-size: clamp(.72rem, 3.05cqi, .91rem);
    line-height: 1.18;
  }
  .control ha-icon { grid-row: 1 / 3; color: var(--accent); --mdc-icon-size: 17px; }
  .control span { font-weight: 630; }
  .control strong { color: var(--secondary-text-color, #415673); font-size: .87em; font-weight: 570; }
  .control[data-control="grid_switch"] {
    grid-column: 1 / -1;
    grid-template-columns: auto 1fr auto;
    grid-template-rows: auto;
    min-height: 44px;
    background: color-mix(in srgb, var(--warning-color, #b36300) 7%, transparent);
    border-color: color-mix(in srgb, var(--warning-color, #b36300) 36%, var(--divider));
  }
  .control[data-control="grid_switch"].disconnected { background: transparent; }
  .control[data-control="grid_switch"] ha-icon { color: var(--warning-color, #b36300); grid-row: auto; }
  .control[aria-checked="true"] strong { color: var(--success-color, #287547); font-weight: 680; }
  .control[aria-disabled="true"] { opacity: .65; }
  .control-error, .dialog-error { margin: 0; color: var(--error-color, #be2833); font-size: .83rem; }
  .control-error:not(:empty) { margin: 0 12px 10px; }
  @media (hover: hover) {
    .scene button:not(:disabled):hover { background-color: #4d7b9b24; }
    .control:not([aria-disabled="true"]):hover, .cupboard:not(:disabled):hover {
      background-color: color-mix(in srgb, var(--accent) 10%, transparent);
    }
  }
  @container (min-width: 430px) {
    .controls { grid-template-columns: repeat(3, minmax(0, 1fr)); }
    .control[data-control="grid_switch"] { grid-column: auto; grid-template-columns: auto minmax(0, 1fr); grid-template-rows: auto auto; }
    .control[data-control="grid_switch"] ha-icon { grid-row: 1 / 3; }
  }
  @container (max-width: 305px) {
    header { padding-inline: 8px; }
    header h2 ha-icon { display: none; }
    .cupboard { padding-inline: 4px; }
    .cupboard ha-icon { display: none; }
    .scene { margin-inline: 6px; }
    .source { column-gap: 2px; padding-inline-start: 3px; }
  }
  dialog {
    inline-size: min(350px, calc(100vw - 34px));
    box-sizing: border-box;
    padding: 0;
    color: var(--primary-text-color, #182638);
    background: var(--ha-card-background, var(--card-background-color, #fff));
    border: 1px solid var(--divider);
    border-radius: 16px;
    box-shadow: 0 12px 42px #0006;
  }
  dialog::backdrop { background: #07101bb8; }
  dialog form { padding: 17px; }
  dialog h2 { font-size: 1.24rem; }
  dialog p:not(.dialog-error) { margin: 4px 0 12px; color: var(--secondary-text-color, #415673); font-size: .88rem; }
  .stepper, .dialog-actions { display: grid; gap: 8px; }
  .stepper { grid-template-columns: 44px minmax(0, 1fr) 44px; }
  .stepper label {
    display: grid;
    grid-template-columns: 1fr auto;
    align-items: center;
    min-inline-size: 0;
    padding-inline: 9px;
    border: 1px solid var(--divider);
    border-radius: 8px;
  }
  .stepper input { background: transparent; text-align: center; border: 0; min-inline-size: 0; font-size: 1.25rem; font-weight: 680; appearance: textfield; }
  .stepper input::-webkit-inner-spin-button { -webkit-appearance: none; }
  .stepper button, .dialog-actions button { min-height: 44px; border: 1px solid var(--divider); border-radius: 8px; }
  .stepper button { font-size: 1.4rem; }
  .dialog-actions { grid-template-columns: repeat(2, minmax(0, 1fr)); margin-top: 10px; }
  .dialog-actions .apply { background: var(--accent); color: var(--text-primary-color, #fff); border-color: transparent; font-weight: 650; }
  dialog button:disabled { opacity: .5; }
  dialog .range { margin-top: 7px; text-align: center; }
`;

export const compactStyles = `
  ha-card {
    background: #070f20;
    border: 1px solid #29374d;
    border-radius: var(--ha-card-border-radius, 16px);
  }
  .scene {
    display: grid;
    grid-template-columns: 25% 9% 66%;
    align-items: center;
    margin: 0;
    padding: 3cqi;
    aspect-ratio: auto;
    border-radius: 0;
    background: radial-gradient(ellipse at 64% 52%, #172f4b, #070f20 72%);
  }
  .inputs {
    display: grid;
    grid-template-rows: repeat(2, minmax(44px, 1fr));
    align-self: stretch;
    gap: 2cqi;
  }
  .source {
    align-content: center;
    width: auto;
    line-height: 1.15;
    gap: 3px 4px;
    padding: 0 0 0 2cqi;
    background: none;
    border: none;
    border-radius: 3px;
    position: relative;
    inset: auto;
  }
  .source::before {
    content: "";
    position: absolute;
    left: 0;
    height: min(100%, 11cqi);
    top: 50%;
    transform: translateY(-50%);
    width: 3px;
    border-radius: 2px;
    background: var(--source);
  }
  .source span { color: var(--hardware-white); font-size: 3cqi; }
  .source strong { font-size: 4.6cqi; letter-spacing: -.035em; font-variant-numeric: tabular-nums; }
  .source ha-icon { --mdc-icon-size: 3.8cqi; }
  .flows {
    position: relative;
    inset: auto;
    z-index: 1;
    width: 112%;
    height: 100%;
    overflow: visible;
  }
  .wire { stroke-width: 1.8; }
  .wire.active { filter: drop-shadow(0 0 3px var(--wire)); }
  /* Frame the UPS fascia from the same cupboard image as the full card. */
  .unit {
    position: relative;
    isolation: isolate;
    aspect-ratio: 898 / 427;
    overflow: hidden;
    border-radius: 1.6cqi;
    background: #0a1522;
  }
  .unit .artwork {
    inset: -227.4% auto auto -24.28%;
    width: 124.94%;
    height: 328.34%;
    z-index: -1;
  }
  .unit h2 {
    position: absolute;
    inset: 7% 0 auto;
    text-align: center;
    font-size: 3.25cqi;
    line-height: 1.1;
    letter-spacing: .14em;
    color: #e2edfc;
    text-shadow: 0 1px 2px #000;
  }
  .ups {
    inset: 25% 26.6% auto;
    width: auto;
    height: 49%;
    grid-template-rows: 1.4fr 1fr;
    gap: .55cqi;
    padding: 0;
  }
  .ups .reading { align-self: stretch; align-items: center; }
  .ups .reading span { font-size: 2.7cqi; letter-spacing: -.015em; }
  .ups .reading strong { font-size: 3.4cqi; }
  .ups [data-reading="battery_soc"] strong { font-size: 5.25cqi; }
  .meter { height: 1.35cqi; }
  .battery-charge { gap: .3cqi; }
  @container (max-width: 300px) {
    .scene { grid-template-columns: 29% 8% 63%; padding: 3cqi; }
    .source span { font-size: 3.55cqi; }
    .source strong { font-size: 5cqi; }
    .source::before { width: 2px; height: 14cqi; }
    .unit { aspect-ratio: 1.55; }
    .ups { inset-inline: 18%; }
    .unit .artwork { width: 165%; left: -48%; }
    .unit h2 { font-size: 4cqi; }
    .ups .reading span { font-size: 3.45cqi; }
    .ups .reading strong { font-size: 4.3cqi; }
    .ups [data-reading="battery_soc"] strong { font-size: 6.4cqi; }
  }
`;
