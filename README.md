# Servers & UPS

One Home Assistant dashboard resource provides two cards. **Servers & UPS** shows two servers, cupboard temperature, the UPS and its controls. **UPS Power Flow** is a compact, read-only view for a front page. Both show battery charge, charging or discharging watts, and independently lit solar and grid inputs.

![UPS Power Flow showing solar and grid inputs with sample battery readings](docs/ups-power-flow.png)

## Add UPS Power Flow to a front page

After installing or updating **Servers & UPS**, refresh the dashboard. Choose **Add card → By card → UPS Power Flow** and select the four UPS sensors. Tap any measurement to open its entity details.

To reuse your existing mappings, duplicate your full card and change the copy's type to `custom:ups-power-flow-card`. It reads only the four UPS sensors and the battery direction setting. If your battery reports a negative value while charging, enable **Negative battery power means charging**.

```yaml
type: custom:ups-power-flow-card
solar_power: sensor.ups_solar_power
grid_power: sensor.ups_grid_power
battery_soc: sensor.ups_battery_soc
battery_power: sensor.ups_battery_power
battery_negative_charges: false
```

## Install with HACS

1. In **HACS → ⋮ → Custom repositories**, add `https://github.com/philgituser/servers-ups-card` with type **Dashboard**. [HACS custom repositories](https://hacs.dev/docs/faq/custom_repositories/)
2. Open **Servers & UPS**, select **Download**, and refresh Home Assistant.

## Install with Home Assistant Marketplace

1. In **Settings → Marketplace → Add from link**, enter `https://github.com/philgituser/servers-ups-card`. Choose **Dashboard** if prompted. [Marketplace custom repositories](https://www.home-assistant.io/integrations/marketplace/#custom-repositories)
2. Open **Servers & UPS**, select **Install**, and refresh Home Assistant.

If you previously installed from the ZIP, remove the old `/local/servers-ups-card/servers-ups-card.js` resource after HACS or Marketplace registers the new one. Your saved card settings carry over.

## Manual installation

1. Copy the contents of `dist/` into Home Assistant's `/config/www/servers-ups-card/`. If you have `servers-ups-card.zip`, extract its `servers-ups-card` folder into `/config/www/`. Restart Home Assistant if you just created `www`. [Serving local files](https://contributors.home-assistant.io/frontend/custom-ui/resources/#serve-the-file)
2. In **Settings → Dashboards → ⋮ → Resources**, add `/local/servers-ups-card/servers-ups-card.js?v=1.1.0` as a **JavaScript module** and refresh. If Resources is hidden, enable **Advanced mode** in your profile. [Dashboard resources](https://contributors.home-assistant.io/frontend/custom-ui/resources/#register-it)

## Add the full Servers & UPS card

Edit the dashboard, choose **Add card → By card**, and search for **Servers & UPS**. Select your entities in the editor.

## Map the entities

| Editor group | Select |
| --- | --- |
| Server 1 and Server 2 | Each server's CPU percentage, CPU temperature, optional display name, and optional on/off entity. With no on/off entity selected, the power light defaults to on. A configured unavailable entity shows amber. |
| Cupboard and UPS | Cupboard temperature, solar and grid input power, battery charge percentage, and a signed battery power sensor. Enable the negative charging option if your sensor reports charging as negative. Live power accepts W, kW, or MW. |
| UPS controls | Select the existing grid connection switch, AC input current limit, and off-peak charging automation or switch. Each control is available once its entity reports a usable state. |
| Reading colours | Set the amber and red thresholds. By default CPU usage changes at 70% and 90%, CPU temperature at 70°C and 85°C, and cupboard temperature at 32°C and 40°C. Thresholds use Celsius even when the entity displays Fahrenheit. |

CPU and cupboard temperatures accept existing `sensor`, `input_number`, and `number` entities. A helper with no unit is read as Celsius. A helper containing Fahrenheit readings should have a `°F` unit. [Home Assistant number helpers](https://www.home-assistant.io/integrations/input_number/)

**Disconnect Grid** uses your grid connection entity. By default, `on` means connected. Enable **Grid switch on means disconnected** if the entity is a disconnect switch. The button changes to **Reconnect Grid** when the entity indicates disconnected.

**Grid Current** opens an amp adjustment with **Apply** and **Cancel**. Select a `number` or `input_number` that represents the Victron AC input current limit. The dialog follows the entity's minimum, maximum, and step. [Home Assistant number actions](https://www.home-assistant.io/integrations/number/#list-of-actions)

**Charge Offpeak** accepts an `automation`, `switch`, or `input_boolean`. With an automation, the control enables or disables its schedule and displays **Enabled** or **Disabled**. A run already in progress can finish when you disable the schedule. Switches and helpers continue to toggle between **On** and **Off**. [Home Assistant automation actions](https://www.home-assistant.io/docs/automation/basics/#actions-for-automations) · [Turning off an automation](https://www.home-assistant.io/actions/automation.turn_off/)

## Card YAML example

```yaml
type: custom:servers-ups-card
server_1_name: Server 1
server_1_cpu: sensor.server_1_cpu
server_1_temperature: sensor.server_1_cpu_temperature
server_1_on: binary_sensor.server_1_online
server_2_name: Server 2
server_2_cpu: sensor.server_2_cpu
server_2_temperature: sensor.server_2_cpu_temperature
cupboard_temperature: sensor.server_cupboard_temperature
solar_power: sensor.ups_solar_power
grid_power: sensor.ups_grid_power
battery_soc: sensor.ups_battery_soc
battery_power: sensor.ups_battery_power
grid_switch: switch.ups_grid_connection
grid_current: number.ups_ac_input_current_limit
offpeak_switch: automation.ups_charge_overnight
```

## Preview

![Servers & UPS dashboard card with sample readings](docs/preview.png)

The [cupboard artwork](dist/server-cupboard.webp) was rendered in ImageGen. Live values and indicators are placed on its equipment faces.
