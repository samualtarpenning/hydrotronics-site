export interface ReportSuite {
  id: string;
  code: string;
  name: string;
  blurb: string;
  /** Short commercial outcome shown on each suite card. */
  use: string;
  reports: { id: string; name: string }[];
}

export const REPORT_SUITES: ReportSuite[] = [
  {
    id: "environment",
    code: "01",
    name: "Environment & VPD",
    blurb: "Day and night climate, stability and vapour-pressure deficit against stage targets.",
    use: "Prove day and night climate stayed inside each stage target.",
    reports: [
      { id: "R01", name: "Daily environment summary" },
      { id: "R02", name: "Weekly environment summary" },
      { id: "R03", name: "Time-in-range scorecard" },
      { id: "R04", name: "Hour × day temperature heatmap" },
      { id: "R05", name: "DIF and 24-h average temperature" },
      { id: "R06", name: "VPD day/night report" },
    ],
  },
  {
    id: "lighting",
    code: "02",
    name: "Lighting & Air Quality",
    blurb: "Photoperiod delivery, estimated daily light integral and air-quality trends.",
    use: "Confirm photoperiod delivery and catch air-quality episodes.",
    reports: [
      { id: "R07", name: "Photoperiod compliance" },
      { id: "R08", name: "Daily light integral (DLI)" },
      { id: "R09", name: "Air-quality trend, raw vs smoothed" },
      { id: "R10", name: "Daily air-quality summary and elevated episodes" },
    ],
  },
  {
    id: "equipment",
    code: "03",
    name: "Equipment & Adherence",
    blurb: "Runtime, relay wear, irrigation events and how closely equipment followed the plan.",
    use: "Find missed cycles, relay wear, and pump anomalies.",
    reports: [
      { id: "R11", name: "Equipment runtime and duty cycle" },
      { id: "R12", name: "Relay switching cycles (wear)" },
      { id: "R13", name: "Pump / irrigation event log" },
      { id: "R14", name: "Relay timeline with source and gaps" },
      { id: "R15", name: "Schedule adherence, planned vs actual" },
      { id: "R16", name: "Relay commands, failures and mismatches" },
      { id: "R17", name: "Energy estimate per device" },
    ],
  },
  {
    id: "alarms",
    code: "04",
    name: "Alarms & Reliability",
    blurb: "Every alarm, how fast it was acknowledged, and device uptime across the facility.",
    use: "Show how fast alarms were answered and where devices dropped.",
    reports: [
      { id: "R18", name: "Alarm and event log with time to acknowledge" },
      { id: "R19", name: "Alarms by category and severity" },
      { id: "R20", name: "Time to acknowledge (trend)" },
      { id: "R21", name: "Device uptime and offline gaps" },
      { id: "R22", name: "Wi-Fi signal (RSSI) history" },
      { id: "R23", name: "Restart and recovery log" },
    ],
  },
  {
    id: "crop",
    code: "05",
    name: "Crop & Nutrients",
    blurb: "Stage history, nutrient solution logs, dosing and harvest records side by side.",
    use: "Link pH, EC, dosing, and climate to harvest results.",
    reports: [
      { id: "R24", name: "Crop-cycle and stage report" },
      { id: "R25", name: "Nutrient log: pH, feed EC and drain EC" },
      { id: "R26", name: "Root zone: solution temperature and dissolved oxygen" },
      { id: "R27", name: "Dosing log" },
      { id: "R28", name: "Harvest / yield log" },
      { id: "R29", name: "Yield vs environment correlation" },
    ],
  },
  {
    id: "risk",
    code: "06",
    name: "Disease Risk & Compliance",
    blurb: "Disease-risk indicators, sensor health, maintenance reminders and export records.",
    use: "Document disease-risk windows, calibration, and export records.",
    reports: [
      { id: "R30", name: "Botrytis wetness risk" },
      { id: "R31", name: "Powdery mildew favourable hours" },
      { id: "R32", name: "Tipburn-prevention indicator" },
      { id: "R33", name: "Sensor health and drift" },
      { id: "R34", name: "Maintenance and calibration reminders" },
      { id: "R35", name: "Camera stills timeline with conditions" },
      { id: "R36", name: "Export, retention and scheduled reports" },
    ],
  },
];

export interface SpecGroup {
  group: string;
  rows: [string, string][];
}

export const SPECS: SpecGroup[] = [
  {
    group: "Climate & Water Telemetry",
    rows: [
      ["Air temperature & humidity", "Day / night tracking with stage target bands"],
      ["Vapour-pressure deficit", "Computed continuously, reported day vs night (kPa)"],
      ["Solution pH", "Live probe reading with calibration reminders"],
      ["Air quality", "Raw and smoothed trend with elevated-episode log"],
      ["Display units", "°F by default; °C selectable. Stored in SI units"],
      ["Sample retention", "Hourly aggregates kept for trend and audit history"],
    ],
  },
  {
    group: "Scheduling Engine",
    rows: [
      ["Devices", "Lights, pumps, fans, exhaust, plus custom valves or zones as scoped"],
      ["Editing", "Drag to create, move and resize on a 24-hour timeline"],
      ["Snap", "5-minute snap; hold Shift for 1-minute precision"],
      ["Views", "Day timeline and Week grid"],
      ["Presets", "Growth-stage presets: Propagation, Vegetative, Fruiting"],
      ["Garden systems", "NFT, Ebb & flow, Drip, plus custom pump programs as scoped"],
      ["Conflicts", "Overlapping rules are flagged before saving"],
      ["Undo", "6-second instant undo after schedule edits"],
    ],
  },
  {
    group: "Closed-Loop Safety",
    rows: [
      ["Pump run cutoff", "900 s continuous-run safety cutoff (default)"],
      ["Relay guard", "5 s anti-short-cycle guard (default)"],
      ["Manual override", "Timed overrides shown in amber, auto-expire"],
      ["Fail-safe", "Outputs return to a safe state after a relay restart"],
      ["Confirmation", "Commands tracked until the relay confirms state"],
    ],
  },
  {
    group: "Vision & Archiving",
    rows: [
      ["Live view", "Garden camera live stream on kiosk and desktop"],
      ["Still archive", "Two scheduled stills per day, morning and evening"],
      ["Time-lapse", "Built from the archived stills"],
      ["Still retention", "365-day still retention"],
    ],
  },
  {
    group: "Reports & Data Export",
    rows: [
      ["Report library", "36 commercial reports in 6 suites"],
      ["Formats", "CSV and PDF export"],
      ["Scheduling", "Scheduled report delivery"],
      ["Coverage", "Data-coverage shown on every climate report"],
    ],
  },
  {
    group: "Fleet Updates & Rollback",
    rows: [
      ["Scope", "Server, timers service, touchscreen kiosk, relay controller, camera"],
      ["Verification", "Each update verified before install"],
      ["Rollback", "Automatic return to the previous version on failure"],
      ["Windows", "Optional install window while lights are off"],
    ],
  },
  {
    group: "Network & Resilience",
    rows: [
      ["Control plane", "Local-first: schedules run on site without internet"],
      ["Local access", "Kiosk and local devices over the private facility network"],
      ["Remote access", "Encrypted remote access for the command desktop"],
      ["Status", "Single connection indicator with plain-language errors"],
    ],
  },
  {
    group: "Multi-Zone Commercial Readiness",
    rows: [
      ["Zones", "Architecture designed for multi-zone grow spaces"],
      ["Stage profiles", "Per-stage targets for propagation to fruiting"],
      ["Alarm routing", "Severity levels with acknowledgement tracking"],
      ["Deployment", "Custom scoped per facility — hardware, zones, logic, and exports"],
    ],
  },
];
