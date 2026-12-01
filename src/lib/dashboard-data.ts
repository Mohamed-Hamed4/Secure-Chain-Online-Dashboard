export type TelemetrySeverity = "normal" | "low" | "medium" | "critical";
export type AlertSeverity = "low" | "medium" | "high" | "critical";

export type TelemetryRecord = {
  id: string;
  timestamp: string;
  deviceId: string;
  zone: string;
  sourceIp: string;
  temperatureC: number;
  pressurePsi: number;
  vibrationMmS: number;
  cpuLoadPct: number;
  severity: TelemetrySeverity;
};

export type TrendPoint = {
  time: string;
  temperature: number;
  pressure: number;
  anomaly: number;
};

export function toTrendPoint(
  event: Pick<TelemetryRecord, "timestamp" | "temperatureC" | "pressurePsi" | "severity">,
  sequence = 0,
): TrendPoint {
  const anomaly =
    event.severity === "critical"
      ? 100
      : event.severity === "medium"
        ? 34
        : event.severity === "low"
          ? 19
          : 10 + (sequence % 5) * 2;

  return {
    time: event.timestamp,
    temperature: event.temperatureC,
    pressure: event.pressurePsi,
    anomaly,
  };
}

export type SecurityAlert = {
  id: string;
  timestamp: string;
  code: string;
  severity: AlertSeverity;
  deviceId: string;
  zone: string;
  sourceIp: string;
  summary: string;
  status: "new" | "acknowledged" | "resolved";
};

export type IncomingPayload =
  | {
      type: "telemetry";
      timestamp: string;
      deviceId: string;
      zone: string;
      sourceIp: string;
      temperatureC: number;
      pressurePsi: number;
      vibrationMmS: number;
      cpuLoadPct: number;
      severity: TelemetrySeverity;
    }
  | {
      type: "alert";
      timestamp: string;
      code: string;
      severity: AlertSeverity;
      deviceId: string;
      zone: string;
      sourceIp: string;
      summary: string;
    };

export const initialTelemetry: TelemetryRecord[] = [
  {
    id: "evt-01",
    timestamp: "14:32:08",
    deviceId: "PLC-ASM-042",
    zone: "assembly_line_A",
    sourceIp: "10.0.12.42",
    temperatureC: 72.4,
    pressurePsi: 118.6,
    vibrationMmS: 1.8,
    cpuLoadPct: 42,
    severity: "normal",
  },
  {
    id: "evt-02",
    timestamp: "14:32:05",
    deviceId: "SEN-ASM-118",
    zone: "assembly_line_B",
    sourceIp: "10.0.12.118",
    temperatureC: 68.1,
    pressurePsi: 116.2,
    vibrationMmS: 2.3,
    cpuLoadPct: 37,
    severity: "normal",
  },
  {
    id: "evt-03",
    timestamp: "14:32:02",
    deviceId: "PLC-SHP-009",
    zone: "shipping_bay",
    sourceIp: "10.0.22.9",
    temperatureC: 24.8,
    pressurePsi: 101.4,
    vibrationMmS: 0.6,
    cpuLoadPct: 28,
    severity: "low",
  },
  {
    id: "evt-04",
    timestamp: "14:31:58",
    deviceId: "SEN-ASM-076",
    zone: "assembly_line_A",
    sourceIp: "10.0.12.76",
    temperatureC: 81.7,
    pressurePsi: 124.3,
    vibrationMmS: 3.9,
    cpuLoadPct: 64,
    severity: "medium",
  },
  {
    id: "evt-05",
    timestamp: "14:31:54",
    deviceId: "PLC-ASM-031",
    zone: "assembly_line_B",
    sourceIp: "10.0.12.31",
    temperatureC: 69.5,
    pressurePsi: 117.8,
    vibrationMmS: 1.6,
    cpuLoadPct: 39,
    severity: "normal",
  },
  {
    id: "evt-06",
    timestamp: "14:31:50",
    deviceId: "ROGUE-099",
    zone: "compromised_zone",
    sourceIp: "10.0.99.99",
    temperatureC: 99.2,
    pressurePsi: 182.7,
    vibrationMmS: 8.4,
    cpuLoadPct: 96,
    severity: "critical",
  },
  {
    id: "evt-07",
    timestamp: "14:31:46",
    deviceId: "SEN-SHP-014",
    zone: "shipping_bay",
    sourceIp: "10.0.22.14",
    temperatureC: 26.1,
    pressurePsi: 103.8,
    vibrationMmS: 0.9,
    cpuLoadPct: 31,
    severity: "low",
  },
  {
    id: "evt-08",
    timestamp: "14:31:42",
    deviceId: "PLC-ASM-055",
    zone: "assembly_line_A",
    sourceIp: "10.0.12.55",
    temperatureC: 74.2,
    pressurePsi: 119.1,
    vibrationMmS: 2.1,
    cpuLoadPct: 45,
    severity: "normal",
  },
];

export const initialAlerts: SecurityAlert[] = [
  {
    id: "alert-01",
    timestamp: "14:31:50",
    code: "DATA_SPOOFING_INJECTION",
    severity: "critical",
    deviceId: "ROGUE-099",
    zone: "compromised_zone",
    sourceIp: "10.0.99.99",
    summary: "Sensor values exceed physical operating limits.",
    status: "new",
  },
  {
    id: "alert-02",
    timestamp: "14:29:17",
    code: "RECON_PORT_SCAN",
    severity: "high",
    deviceId: "EDGE-GW-08",
    zone: "shipping_bay",
    sourceIp: "10.0.99.99",
    summary: "Repeated connection attempts across 14 ports.",
    status: "new",
  },
  {
    id: "alert-03",
    timestamp: "14:26:03",
    code: "STEALTH_DRIFT",
    severity: "medium",
    deviceId: "SEN-ASM-076",
    zone: "assembly_line_A",
    sourceIp: "10.0.12.76",
    summary: "Gradual vibration deviation detected over 8 minutes.",
    status: "acknowledged",
  },
];

export const initialTrend = [
  { time: "14:21", temperature: 67, pressure: 112, anomaly: 8 },
  { time: "14:22", temperature: 69, pressure: 114, anomaly: 10 },
  { time: "14:23", temperature: 68, pressure: 113, anomaly: 8 },
  { time: "14:24", temperature: 71, pressure: 116, anomaly: 12 },
  { time: "14:25", temperature: 73, pressure: 117, anomaly: 14 },
  { time: "14:26", temperature: 70, pressure: 115, anomaly: 11 },
  { time: "14:27", temperature: 72, pressure: 118, anomaly: 9 },
  { time: "14:28", temperature: 75, pressure: 119, anomaly: 16 },
  { time: "14:29", temperature: 74, pressure: 118, anomaly: 12 },
  { time: "14:30", temperature: 79, pressure: 123, anomaly: 26 },
  { time: "14:31", temperature: 84, pressure: 129, anomaly: 42 },
  { time: "14:32", temperature: 72, pressure: 119, anomaly: 13 },
];

function record(value: unknown): Record<string, unknown> | null {
  return typeof value === "object" && value !== null && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null;
}

function stringField(value: Record<string, unknown>, key: string): string | null {
  const field = value[key];
  return typeof field === "string" && field.trim().length > 0 ? field.trim() : null;
}

function numberField(value: Record<string, unknown>, key: string): number | null {
  const field = value[key];
  return typeof field === "number" && Number.isFinite(field) ? field : null;
}

function isTelemetrySeverity(value: unknown): value is TelemetrySeverity {
  return value === "normal" || value === "low" || value === "medium" || value === "critical";
}

function isAlertSeverity(value: unknown): value is AlertSeverity {
  return value === "low" || value === "medium" || value === "high" || value === "critical";
}

/** Normalize a JSON-ready telemetry or alert envelope before a future receiver consumes it. */
export function parseIncomingPayload(value: unknown): IncomingPayload | null {
  const envelope = record(value);
  const payload = envelope ? record(envelope["payload"]) : null;
  if (!envelope || !payload) return null;

  const timestamp = stringField(payload, "timestamp") ?? "just now";
  const deviceId = stringField(payload, "device_id");
  const zone = stringField(payload, "zone");
  const sourceIp = stringField(payload, "source_ip");
  if (!deviceId || !zone || !sourceIp) return null;

  if (envelope["type"] === "telemetry") {
    const temperatureC = numberField(payload, "temperature_c");
    const pressurePsi = numberField(payload, "pressure_psi");
    const vibrationMmS = numberField(payload, "vibration_mm_s");
    const cpuLoadPct = numberField(payload, "cpu_load_pct");
    const severity = payload["severity"] === undefined ? "normal" : payload["severity"];
    if (
      temperatureC === null ||
      pressurePsi === null ||
      vibrationMmS === null ||
      cpuLoadPct === null ||
      !isTelemetrySeverity(severity)
    )
      return null;
    return {
      type: "telemetry",
      timestamp,
      deviceId,
      zone,
      sourceIp,
      temperatureC,
      pressurePsi,
      vibrationMmS,
      cpuLoadPct,
      severity,
    };
  }

  if (envelope["type"] === "alert") {
    const code = stringField(payload, "code");
    const summary = stringField(payload, "summary");
    const severity = payload["severity"];
    if (!code || !summary || !isAlertSeverity(severity)) return null;
    return { type: "alert", timestamp, deviceId, zone, sourceIp, code, summary, severity };
  }

  return null;
}
