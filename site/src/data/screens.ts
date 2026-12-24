export type ScreenKind = "console" | "kiosk" | "chart";

export interface ScreenItem {
  id: string;
  /** File base name under /screenshots/ (WebP + PNG). */
  shot: string;
  kind: ScreenKind;
  title: string;
  caption: string;
  alt: string;
  w: number;
  h: number;
  /** Report ID shown on chart cards, e.g. "R06". */
  report?: string;
}

export const KIND_LABEL: Record<ScreenKind, string> = {
  console: "Command Console",
  kiosk: "Floor Kiosk",
  chart: "Report Charts",
};

export const KIND_PILL: Record<ScreenKind, string> = {
  console: "Command Console · 1280×800",
  kiosk: "Floor Kiosk · 800×480",
  chart: "Report Chart · Sample dataset",
};

const c = (id: string, shot: string, title: string, caption: string, alt: string): ScreenItem => ({ id, shot, kind: "console", title, caption, alt, w: 1280, h: 800 });
const k = (id: string, shot: string, title: string, caption: string, alt: string): ScreenItem => ({ id, shot, kind: "kiosk", title, caption, alt, w: 800, h: 480 });
const r = (id: string, shot: string, report: string, title: string, caption: string, alt: string): ScreenItem => ({ id, shot, kind: "chart", report, title, caption, alt, w: 1200, h: 640 });

export const SCREENS: ScreenItem[] = [
  c("canvas", "scheduling-canvas-1280x800", "Scheduling canvas", "A 24-hour timeline for Lights, Pumps, Fans and Exhaust, with linked rules and manual overrides.", "Timers scheduling canvas with a 24-hour timeline for Lights, Pumps, Fans and Exhaust"),
  c("drag", "scheduling-drag-1280x800", "Drag to create, move and resize", "Drag empty space to create a rule and drag edges to resize, with live overlap warnings before saving.", "Timers canvas showing drag states: moving a rule, creating a new rule and resizing, with an overlap warning"),
  c("create-rule", "console-create-rule-1280x800", "Quick-create rule editor", "Set the window, days and linked exhaust for a new rule, with a 24-hour coverage bar.", "New rule editor beside the Timers canvas, showing start and end times, days of the week and linked exhaust"),
  c("presets", "scheduling-presets-1280x800", "Stage and irrigation presets", "Preview Propagation, Vegetative or Fruiting presets and NFT, ebb & flow or drip pump programs before applying.", "Presets drawer previewing an NFT continuous film pump program before applying"),
  c("relay-pending", "console-relay-pending-1280x800", "Live Controls: waiting for confirmation", "Manual commands show Turning on… or Still waiting… until the relay confirms the change.", "Controls screen with Lights turning on and Fans still waiting to confirm, and Exhaust offline"),
  c("relay-timeout", "console-relay-timeout-1280x800", "Live Controls: safe timeout", "If a relay never confirms, the card reports it plainly and offers a retry instead of assuming success.", "Controls screen with a notice that the relay did not confirm the change, with a Retry button"),
  c("climate", "reports-climate-1280x800", "Climate & VPD report", "Day and night temperature, humidity and VPD against target bands, with data coverage and Botrytis wetness risk.", "Climate and VPD report with KPI strip, temperature and humidity chart, VPD trend and Botrytis risk"),
  c("operations", "reports-operations-1280x800", "Operations & adherence report", "Schedule adherence, time in range, device uptime, pump cycles and equipment runtime.", "Operations and adherence report with schedule adherence bars, time in range and equipment runtime"),
  c("vision", "vision-live-1280x800", "Live garden vision", "Live camera view with garden readings, equipment state and the twice-daily still archive.", "Live garden camera view with readings panel, equipment state and still archive"),
  c("updates", "fleet-updates-1280x800", "Fleet updates: available", "Available updates for the server, touchscreen kiosk and relay controller, with install windows while lights are off.", "Updates center listing available updates and update settings"),
  c("updates-installing", "console-updates-installing-1280x800", "Fleet updates: installing", "Updates install in order through download, verify, install, restart and health check.", "Updates center showing an update wave in progress, with the touchscreen kiosk installing"),
  c("updates-result", "console-updates-result-1280x800", "Fleet updates: verified result", "A device that fails its health check rolls back to its previous version and can be retried.", "Updates center showing results, with the camera rolled back after a failed health check"),

  k("kiosk-home", "kiosk-home-800x480", "Home dashboard", "Air temperature, humidity, VPD and pH at a glance, with air quality, warnings and equipment state.", "Kiosk home dashboard with air temperature, humidity, VPD and pH tiles, an air quality tile and a humidity warning"),
  k("kiosk-controls", "kiosk-controls-800x480", "Touch controls", "Large touch targets for lights, pumps, fans and exhaust, with timed manual overrides that return to Auto.", "Kiosk controls screen with a fan manual override, override length options and the auto schedule"),
  k("kiosk-trends", "kiosk-trends-800x480", "Hourly trends", "Hourly averages with target bands, warning lines, night shading and pump-on markers.", "Kiosk trends screen showing humidity hourly averages with target and warning bands"),
  k("kiosk-air", "kiosk-air-trend-800x480", "Air quality trend", "Air quality against its usual baseline, with today low and high and the raw reading count.", "Kiosk trends screen showing air quality hourly averages versus usual, marked above usual"),
  k("kiosk-alarms", "kiosk-alarms-800x480", "Alarms", "Active alarms by severity, with details, notes and acknowledgement.", "Kiosk alarms screen listing critical, warning, sensor fault and maintenance alarms with an acknowledge panel"),
  k("kiosk-profiles", "kiosk-profiles-800x480", "Crop profiles", "Day and night targets, ranges and warning bounds for each metric, adjusted with large plus and minus controls.", "Kiosk crop profile editor for air temperature day targets, range, warning and critical bounds"),
  k("kiosk-calibration", "kiosk-calibration-800x480", "Sensor calibration", "Probe status and guided calibration for pH and other solution sensors.", "Kiosk calibration screen listing the pH probe and sensors that are not installed"),

  r("chart-daily", "chart-daily-environment", "R01", "Daily environment summary", "Hourly mean air temperature and humidity across a day, with night hours shaded.", "R01 daily environment summary chart of hourly mean air temperature and humidity, example data"),
  r("chart-heatmap", "chart-temp-heatmap", "R04", "Air temperature heatmap", "Air temperature by hour and day, so warm afternoons and cold nights stand out.", "R04 heatmap of air temperature by hour and day, example data"),
  r("chart-vpd", "chart-vpd", "R06", "Daily mean VPD", "Day and night mean VPD against their target bands across the crop cycle.", "R06 daily mean VPD chart for day and night with target bands, example data"),
  r("chart-relay", "chart-relay-timeline", "R14", "Pump and relay timeline", "When each relay and the pump ran, with schedule gaps and manual overrides.", "R14 pump and relay timeline chart, example data"),
  r("chart-adherence", "chart-schedule-adherence", "R15", "Schedule adherence", "Planned versus actual runtime for lights, pumps, fans and exhaust, day by day.", "R15 schedule adherence chart comparing planned and actual runtime, example data"),
  r("chart-energy", "chart-energy", "R17", "Estimated energy use", "Estimated energy per day by device.", "R17 estimated energy use per day by device chart, example data"),
  r("chart-yield", "chart-yield", "R29", "Harvest weight vs environment", "Harvest weight plotted against mean night temperature.", "R29 scatter chart of harvest weight against mean night temperature, example data"),
  r("chart-botrytis", "chart-botrytis", "R30", "Botrytis risk indicator", "Hours of near-saturation air on each night, against the wetness proxy line.", "R30 Botrytis risk indicator chart of nightly wetness hours, example data"),
];

export const screenIndex = (shot: string) => SCREENS.findIndex((s) => s.shot === shot);
