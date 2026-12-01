import { describe, expect, it } from "vitest";

import { parseIncomingPayload, toTrendPoint } from "./dashboard-data";

describe("toTrendPoint", () => {
  it("puts critical rogue readings and a matching anomaly spike on the chart", () => {
    expect(
      toTrendPoint({
        timestamp: "14:32:17",
        temperatureC: 98.7,
        pressurePsi: 179.4,
        severity: "critical",
      }),
    ).toEqual({
      time: "14:32:17",
      temperature: 98.7,
      pressure: 179.4,
      anomaly: 100,
    });
  });
});

describe("parseIncomingPayload", () => {
  it("normalizes a telemetry envelope using the factory metric field names", () => {
    expect(
      parseIncomingPayload({
        type: "telemetry",
        payload: {
          device_id: "PLC-ASM-042",
          zone: "assembly_line_A",
          source_ip: "10.0.12.42",
          temperature_c: 72.4,
          pressure_psi: 118.6,
          vibration_mm_s: 1.8,
          cpu_load_pct: 42,
        },
      }),
    ).toEqual({
      type: "telemetry",
      timestamp: "just now",
      deviceId: "PLC-ASM-042",
      zone: "assembly_line_A",
      sourceIp: "10.0.12.42",
      temperatureC: 72.4,
      pressurePsi: 118.6,
      vibrationMmS: 1.8,
      cpuLoadPct: 42,
      severity: "normal",
    });
  });

  it("accepts a security alert envelope with an explicit event time", () => {
    expect(
      parseIncomingPayload({
        type: "alert",
        payload: {
          timestamp: "14:31:50",
          device_id: "ROGUE-099",
          zone: "compromised_zone",
          source_ip: "10.0.99.99",
          code: "DATA_SPOOFING_INJECTION",
          summary: "Sensor values exceed operating limits.",
          severity: "critical",
        },
      }),
    ).toMatchObject({
      type: "alert",
      timestamp: "14:31:50",
      code: "DATA_SPOOFING_INJECTION",
      severity: "critical",
    });
  });

  it("rejects unknown event types and telemetry missing a required metric", () => {
    expect(parseIncomingPayload({ type: "other", payload: {} })).toBeNull();
    expect(
      parseIncomingPayload({
        type: "telemetry",
        payload: { device_id: "PLC-1", zone: "assembly_line_A", source_ip: "10.0.0.1" },
      }),
    ).toBeNull();
  });
});
