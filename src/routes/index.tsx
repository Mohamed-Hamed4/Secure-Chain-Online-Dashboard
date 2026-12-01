import { useEffect, useMemo, useRef, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import {
  Activity,
  AlertOctagon,
  ArrowDownRight,
  ArrowUpRight,
  Check,
  Circle,
  Clock3,
  Factory,
  Link2,
  Radio,
  ShieldAlert,
  Waves,
  Zap,
} from "lucide-react";
import {
  Area,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  initialAlerts,
  initialTelemetry,
  initialTrend,
  type AlertSeverity,
  type SecurityAlert,
  type TelemetryRecord,
  type TelemetrySeverity,
} from "@/lib/dashboard-data";

type SeverityFilter = "all" | TelemetrySeverity;
type StreamMode = "simulated" | "live";

const severityFilters: SeverityFilter[] = ["all", "normal", "low", "medium", "critical"];
const webhookStorageKey = "securechain-ai-webhook-url";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Securechain AI — Factory Security Operations" },
      {
        name: "description",
        content:
          "Monitor industrial telemetry, factory nodes, and security incidents from one command center.",
      },
      { property: "og:title", content: "Securechain AI — Factory Security Operations" },
      {
        property: "og:description",
        content:
          "Monitor industrial telemetry, factory nodes, and security incidents from one command center.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Dashboard,
});

function Dashboard() {
  const [telemetry, setTelemetry] = useState(initialTelemetry);
  const [trend, setTrend] = useState(initialTrend);
  const [alerts, setAlerts] = useState(initialAlerts);
  const [filter, setFilter] = useState<SeverityFilter>("all");
  const [streamMode, setStreamMode] = useState<StreamMode>("simulated");
  const [blockedSources, setBlockedSources] = useState(3);
  const [webhookUrl, setWebhookUrl] = useState("");
  const [webhookDraft, setWebhookDraft] = useState("");
  const [webhookOpen, setWebhookOpen] = useState(false);
  const [webhookError, setWebhookError] = useState("");
  const [savedMessage, setSavedMessage] = useState("");
  const sequence = useRef(0);

  useEffect(() => {
    try {
      const savedUrl = window.localStorage.getItem(webhookStorageKey) ?? "";
      setWebhookUrl(savedUrl);
      setWebhookDraft(savedUrl);
    } catch {
      setSavedMessage("Local storage is unavailable in this browser.");
    }
  }, []);

  useEffect(() => {
    if (streamMode !== "simulated") return;

    const intervalId = window.setInterval(() => {
      sequence.current += 1;
      const eventNumber = sequence.current;
      const time = new Date().toLocaleTimeString("en-GB", {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
      });
      const severity: TelemetrySeverity =
        eventNumber % 7 === 0 ? "medium" : eventNumber % 4 === 0 ? "low" : "normal";
      const temperatureC = Number((69 + (eventNumber % 9) * 1.3).toFixed(1));
      const pressurePsi = Number((113 + (eventNumber % 8) * 1.7).toFixed(1));
      const event: TelemetryRecord = {
        id: `evt-demo-${Date.now()}`,
        timestamp: time,
        deviceId: eventNumber % 2 === 0 ? "PLC-ASM-042" : "SEN-ASM-118",
        zone: eventNumber % 2 === 0 ? "assembly_line_A" : "assembly_line_B",
        sourceIp: eventNumber % 2 === 0 ? "10.0.12.42" : "10.0.12.118",
        temperatureC,
        pressurePsi,
        vibrationMmS: Number((1.4 + (eventNumber % 6) * 0.3).toFixed(1)),
        cpuLoadPct: 34 + (eventNumber % 5) * 4,
        severity,
      };

      setTelemetry((current) => [event, ...current].slice(0, 8));
      setTrend((current) => [
        ...current.slice(1),
        {
          time: time.slice(0, 5),
          temperature: temperatureC,
          pressure: pressurePsi,
          anomaly:
            severity === "medium" ? 34 : severity === "low" ? 19 : 10 + (eventNumber % 5) * 2,
        },
      ]);
    }, 4200);

    return () => window.clearInterval(intervalId);
  }, [streamMode]);

  const filteredTelemetry = useMemo(
    () => (filter === "all" ? telemetry : telemetry.filter((event) => event.severity === filter)),
    [filter, telemetry],
  );
  const activeAlertCount = alerts.filter((alert) => alert.status !== "resolved").length;
  const activeAlerts = alerts.filter((alert) => alert.status !== "resolved");
  const criticalAlertCount = activeAlerts.filter((alert) => alert.severity === "critical").length;
  const highAlertCount = activeAlerts.filter((alert) => alert.severity === "high").length;
  const mediumAlertCount = activeAlerts.filter((alert) => alert.severity === "medium").length;

  function openWebhookSettings() {
    let savedUrl = webhookUrl;
    try {
      savedUrl = window.localStorage.getItem(webhookStorageKey) ?? "";
      setWebhookUrl(savedUrl);
      setWebhookError("");
    } catch {
      setWebhookError("Local storage is unavailable in this browser.");
    }
    setWebhookDraft(savedUrl);
    setSavedMessage("");
    setWebhookOpen(true);
  }

  function saveWebhook(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const value = webhookDraft.trim();
    if (value) {
      try {
        const parsed = new URL(value);
        if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
          setWebhookError("Use an http or https address.");
          return;
        }
      } catch {
        setWebhookError("Enter a valid webhook address.");
        return;
      }
    }

    try {
      if (value) window.localStorage.setItem(webhookStorageKey, value);
      else window.localStorage.removeItem(webhookStorageKey);
      setWebhookUrl(value);
      setWebhookError("");
      setSavedMessage(value ? "Endpoint saved on this device." : "Webhook endpoint cleared.");
      setWebhookOpen(false);
    } catch {
      setWebhookError("Could not save in this browser. Check local storage permissions.");
    }
  }

  function simulateRogueAlert() {
    const timestamp = new Date().toLocaleTimeString("en-GB", {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });
    const alertId = `alert-demo-${Date.now()}`;
    const event: TelemetryRecord = {
      id: `evt-demo-${Date.now()}`,
      timestamp,
      deviceId: "ROGUE-099",
      zone: "compromised_zone",
      sourceIp: "10.0.99.99",
      temperatureC: 98.7,
      pressurePsi: 179.4,
      vibrationMmS: 8.1,
      cpuLoadPct: 94,
      severity: "critical",
    };
    const alert: SecurityAlert = {
      id: alertId,
      timestamp,
      code: "DATA_SPOOFING_INJECTION",
      severity: "critical",
      deviceId: "ROGUE-099",
      zone: "compromised_zone",
      sourceIp: "10.0.99.99",
      summary: "Rogue sensor injected out-of-range operating values.",
      status: "new",
    };

    setTelemetry((current) => [event, ...current].slice(0, 8));
    setAlerts((current) => [alert, ...current]);
    setBlockedSources((current) => current + 1);
    setFilter("all");
  }

  function advanceAlert(alertId: string) {
    setAlerts((current) =>
      current.map((alert) => {
        if (alert.id !== alertId) return alert;
        return { ...alert, status: alert.status === "new" ? "acknowledged" : "resolved" };
      }),
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="soc-panel border-b border-panel-border">
        <div className="mx-auto flex max-w-[1600px] flex-col gap-4 px-4 py-4 sm:px-6 xl:flex-row xl:items-center xl:justify-between">
          <div className="flex items-center gap-3">
            <div className="grid size-10 shrink-0 place-items-center rounded-sm border border-positive/30 bg-positive/10 text-positive">
              <ShieldAlert className="size-5" aria-hidden="true" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                <h1 className="text-lg font-semibold leading-tight">Securechain AI</h1>
                <span className="rounded-sm border border-panel-border px-1.5 py-0.5 font-mono text-[10px] uppercase text-muted-foreground">
                  SOC / 01
                </span>
              </div>
              <p className="mt-1 text-xs text-muted-foreground">Industrial security operations</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div
              className="flex items-center gap-1 rounded-sm border border-panel-border bg-background p-1"
              role="group"
              aria-label="Telemetry stream mode"
            >
              <Button
                variant={streamMode === "live" ? "secondary" : "ghost"}
                size="sm"
                aria-pressed={streamMode === "live"}
                onClick={() => setStreamMode("live")}
              >
                <Radio className="size-3.5" aria-hidden="true" /> Live
              </Button>
              <Button
                variant={streamMode === "simulated" ? "secondary" : "ghost"}
                size="sm"
                aria-pressed={streamMode === "simulated"}
                onClick={() => setStreamMode("simulated")}
              >
                <Activity className="size-3.5" aria-hidden="true" /> Simulated
              </Button>
            </div>
            <Button
              variant="outline"
              size="sm"
              className="rogue-trigger border-warning/45 bg-warning/5 hover:bg-warning/10"
              onClick={simulateRogueAlert}
            >
              <Zap className="size-3.5 text-warning" aria-hidden="true" />
              <span>Simulate rogue alert</span>
            </Button>
            <Button variant="outline" size="sm" onClick={openWebhookSettings}>
              <Link2 className="size-3.5" aria-hidden="true" />
              <span>Webhook / n8n config</span>
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1600px] px-4 pb-10 pt-6 sm:px-6">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="font-mono text-[11px] uppercase text-positive">
              Facility overview <span className="text-muted-foreground">/ Plant 04</span>
            </p>
            <h2 className="mt-1 text-xl font-semibold">Operations snapshot</h2>
          </div>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 font-mono text-[11px] text-muted-foreground">
            <span className="inline-flex items-center gap-2">
              <Circle
                className={`status-beacon size-2 fill-current ${streamMode === "simulated" ? "text-positive" : "text-warning"}`}
                aria-hidden="true"
              />
              {streamMode === "simulated" ? "DEMO STREAM ACTIVE" : "AWAITING LIVE RECEIVER"}
            </span>
            <span>FACILITY 04</span>
          </div>
        </div>

        {streamMode === "live" && (
          <div
            className="mb-5 flex items-start gap-2 border-l-2 border-warning bg-panel-muted px-3 py-2.5 text-sm text-muted-foreground"
            role="status"
          >
            <Radio className="mt-0.5 size-4 shrink-0 text-warning" aria-hidden="true" />
            <p>Live receiver not connected. Showing the latest available snapshot.</p>
          </div>
        )}

        <section
          className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4"
          aria-label="Key performance indicators"
        >
          <MetricCard
            title="Active factory nodes"
            value="128"
            detail="126 healthy · 2 degraded"
            icon={<Factory className="size-4" aria-hidden="true" />}
            tone="positive"
            change="+4.2%"
            trend="up"
          />
          <MetricCard
            title="Telemetry events / min"
            value="2,481"
            detail={streamMode === "simulated" ? "Rolling simulated stream" : "Latest snapshot"}
            icon={<Activity className="size-4" aria-hidden="true" />}
            tone="info"
            change="+12.8%"
            trend="up"
          />
          <MetricCard
            title="Active security alerts"
            value={String(activeAlertCount).padStart(2, "0")}
            detail={`${criticalAlertCount} critical · ${highAlertCount} high · ${mediumAlertCount} medium`}
            icon={<AlertOctagon className="size-4" aria-hidden="true" />}
            tone="warning"
            change="+1 new"
            trend="down"
          />
          <MetricCard
            title="Blocked / rogue sources"
            value={String(blockedSources).padStart(2, "0")}
            detail="10.0.99.99 · quarantined"
            icon={<ShieldAlert className="size-4" aria-hidden="true" />}
            tone="critical"
            change="+1 blocked"
            trend="up"
          />
        </section>

        <div className="mt-4 grid grid-cols-1 items-start gap-4 xl:grid-cols-[minmax(0,1fr)_360px]">
          <div className="grid min-w-0 gap-4">
            <section
              className="soc-panel overflow-hidden rounded-sm border border-panel-border"
              aria-labelledby="trend-heading"
            >
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-panel-border px-4 py-4 sm:px-5">
                <div>
                  <div className="flex items-center gap-2">
                    <Activity className="size-4 text-positive" aria-hidden="true" />
                    <h3 id="trend-heading" className="text-sm font-semibold">
                      Telemetry & anomaly trend
                    </h3>
                  </div>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Factory network · last 12 minutes
                  </p>
                </div>
                <span
                  className={`inline-flex items-center gap-1.5 rounded-sm border border-positive/25 bg-positive/10 px-2 py-1 font-mono text-[10px] uppercase text-positive ${streamMode === "simulated" ? "status-pulse-positive" : ""}`}
                >
                  <span
                    className={`size-1.5 rounded-full bg-positive ${streamMode === "simulated" ? "status-beacon" : ""}`}
                  />{" "}
                  {streamMode === "simulated" ? "Updating" : "Snapshot"}
                </span>
              </div>

              <div className="flex flex-wrap gap-x-4 gap-y-2 px-4 pt-4 text-[11px] text-muted-foreground sm:px-5">
                <LegendMark color="positive" label="Temperature °C" />
                <LegendMark color="warning" label="Pressure PSI" />
                <LegendMark color="critical" label="Anomaly index" />
              </div>
              <div className="h-[230px] w-full px-2 pb-3 pt-2 sm:h-[250px] sm:px-4">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={trend} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
                    <CartesianGrid
                      stroke="var(--chart-grid)"
                      strokeDasharray="3 5"
                      vertical={false}
                    />
                    <defs>
                      <linearGradient id="temperature-fill" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="var(--positive)" stopOpacity={0.16} />
                        <stop offset="100%" stopColor="var(--positive)" stopOpacity={0.01} />
                      </linearGradient>
                      <linearGradient id="pressure-fill" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="var(--warning)" stopOpacity={0.13} />
                        <stop offset="100%" stopColor="var(--warning)" stopOpacity={0.01} />
                      </linearGradient>
                      <linearGradient id="anomaly-fill" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="var(--critical)" stopOpacity={0.14} />
                        <stop offset="100%" stopColor="var(--critical)" stopOpacity={0.01} />
                      </linearGradient>
                    </defs>
                    <XAxis
                      dataKey="time"
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: "var(--muted-foreground)", fontSize: 10 }}
                      minTickGap={20}
                    />
                    <YAxis
                      yAxisId="metric"
                      domain={[0, 110]}
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: "var(--muted-foreground)", fontSize: 10 }}
                      width={34}
                    />
                    <YAxis
                      yAxisId="pressure"
                      orientation="right"
                      domain={[80, 200]}
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: "var(--muted-foreground)", fontSize: 10 }}
                      width={34}
                    />
                    <Tooltip
                      cursor={{ stroke: "var(--panel-border)", strokeDasharray: "3 4" }}
                      content={({ active, payload, label }) =>
                        active && payload?.length ? (
                          <div className="soc-tooltip">
                            <p className="mb-2 font-mono text-muted-foreground">{label}</p>
                            {payload.map((entry) => {
                              const unit =
                                entry.dataKey === "pressure"
                                  ? " PSI"
                                  : entry.dataKey === "anomaly"
                                    ? " index"
                                    : " °C";
                              return (
                                <div
                                  className="flex justify-between gap-4 py-0.5"
                                  key={String(entry.dataKey)}
                                >
                                  <span className="text-muted-foreground">{entry.name}</span>
                                  <span className="font-mono tabular-nums">
                                    {entry.value}
                                    {unit}
                                  </span>
                                </div>
                              );
                            })}
                          </div>
                        ) : null
                      }
                    />
                    <Area
                      yAxisId="metric"
                      type="monotone"
                      dataKey="temperature"
                      fill="url(#temperature-fill)"
                      stroke="none"
                      isAnimationActive={false}
                    />
                    <Area
                      yAxisId="pressure"
                      type="monotone"
                      dataKey="pressure"
                      fill="url(#pressure-fill)"
                      stroke="none"
                      isAnimationActive={false}
                    />
                    <Area
                      yAxisId="metric"
                      type="monotone"
                      dataKey="anomaly"
                      fill="url(#anomaly-fill)"
                      stroke="none"
                      isAnimationActive={false}
                    />
                    <Line
                      yAxisId="metric"
                      type="monotone"
                      dataKey="temperature"
                      name="Temperature °C"
                      stroke="var(--positive)"
                      strokeWidth={2}
                      dot={false}
                      activeDot={{ r: 3 }}
                      isAnimationActive={false}
                    />
                    <Line
                      yAxisId="pressure"
                      type="monotone"
                      dataKey="pressure"
                      name="Pressure PSI"
                      stroke="var(--warning)"
                      strokeWidth={1.7}
                      dot={false}
                      activeDot={{ r: 3 }}
                      isAnimationActive={false}
                    />
                    <Line
                      yAxisId="metric"
                      type="monotone"
                      dataKey="anomaly"
                      name="Anomaly index"
                      stroke="var(--critical)"
                      strokeWidth={1.7}
                      strokeDasharray="4 4"
                      dot={false}
                      activeDot={{ r: 3 }}
                      isAnimationActive={false}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </section>

            <section
              className="soc-panel overflow-hidden rounded-sm border border-panel-border"
              aria-labelledby="telemetry-heading"
            >
              <div className="border-b border-panel-border px-4 py-4 sm:px-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <Waves className="size-4 text-info" aria-hidden="true" />
                      <h3 id="telemetry-heading" className="text-sm font-semibold">
                        Live telemetry stream
                      </h3>
                    </div>
                    <p className="mt-1 text-xs text-muted-foreground">
                      Latest device events from monitored zones
                    </p>
                  </div>
                  <span className="font-mono text-[11px] text-muted-foreground">
                    {filteredTelemetry.length} EVENTS
                  </span>
                </div>
                <div
                  className="mt-4 flex flex-wrap gap-1.5"
                  role="group"
                  aria-label="Filter telemetry by severity"
                >
                  {severityFilters.map((severity) => (
                    <Button
                      key={severity}
                      variant={filter === severity ? "secondary" : "ghost"}
                      size="sm"
                      aria-pressed={filter === severity}
                      onClick={() => setFilter(severity)}
                      className="h-7 px-2.5 text-[11px] capitalize"
                    >
                      {severity === "all" ? "All" : severity}
                    </Button>
                  ))}
                </div>
              </div>
              <div className="overflow-x-auto">
                <table className="telemetry-table w-full text-xs">
                  <thead>
                    <tr>
                      <th scope="col">Timestamp</th>
                      <th scope="col">Device / zone</th>
                      <th scope="col">Source IP</th>
                      <th scope="col">Temp °C</th>
                      <th scope="col">Pressure PSI</th>
                      <th scope="col">Vibration mm/s</th>
                      <th scope="col">CPU load</th>
                      <th scope="col">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredTelemetry.map((event) => (
                      <tr
                        key={event.id}
                        className={event.severity === "critical" ? "bg-critical/5" : undefined}
                      >
                        <td className="font-mono tabular-nums text-muted-foreground">
                          {event.timestamp}
                        </td>
                        <td>
                          <div className="font-mono text-foreground">{event.deviceId}</div>
                          <div className="mt-0.5 text-[10px] text-muted-foreground">
                            {event.zone}
                          </div>
                        </td>
                        <td className="font-mono text-muted-foreground">{event.sourceIp}</td>
                        <td
                          className={`font-mono tabular-nums ${event.temperatureC > 85 ? "text-critical" : "text-foreground"}`}
                        >
                          {event.temperatureC.toFixed(1)}
                        </td>
                        <td
                          className={`font-mono tabular-nums ${event.pressurePsi > 150 ? "text-critical" : "text-foreground"}`}
                        >
                          {event.pressurePsi.toFixed(1)}
                        </td>
                        <td className="font-mono tabular-nums text-foreground">
                          {event.vibrationMmS.toFixed(1)}
                        </td>
                        <td className="font-mono tabular-nums text-foreground">
                          {event.cpuLoadPct}%
                        </td>
                        <td>
                          <SeverityPill severity={event.severity} />
                        </td>
                      </tr>
                    ))}
                    {filteredTelemetry.length === 0 && (
                      <tr>
                        <td colSpan={8} className="py-10 text-center text-muted-foreground">
                          No telemetry events match this severity.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-panel-border px-4 py-3 text-[10px] text-muted-foreground sm:px-5">
                <span className="inline-flex items-center gap-1.5">
                  <span className="size-1.5 rounded-full bg-positive" />{" "}
                  {streamMode === "simulated" ? "Simulated feed active" : "Snapshot mode"}
                </span>
                <span className="font-mono">ZONE COVERAGE: 04</span>
              </div>
            </section>
          </div>

          <aside
            className="soc-panel overflow-hidden rounded-sm border border-panel-border"
            aria-labelledby="alerts-heading"
          >
            <div className="flex items-start justify-between gap-3 border-b border-panel-border px-4 py-4">
              <div>
                <div className="flex items-center gap-2">
                  <ShieldAlert className="size-4 text-critical" aria-hidden="true" />
                  <h3 id="alerts-heading" className="text-sm font-semibold">
                    SOC alerts
                  </h3>
                </div>
                <p className="mt-1 text-xs text-muted-foreground">
                  Security events & response queue
                </p>
              </div>
              <span className="inline-flex min-w-8 items-center justify-center rounded-sm border border-critical/25 bg-critical/10 px-2 py-1 font-mono text-xs text-critical">
                {String(activeAlertCount).padStart(2, "0")}
              </span>
            </div>

            <div className="divide-y divide-panel-border">
              {alerts.map((alert) => (
                <AlertRow key={alert.id} alert={alert} onAdvance={() => advanceAlert(alert.id)} />
              ))}
              {alerts.length === 0 && (
                <p className="px-4 py-10 text-center text-sm text-muted-foreground">
                  No security alerts in the queue.
                </p>
              )}
            </div>

            <div className="border-t border-panel-border bg-panel-muted/50 px-4 py-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex items-start gap-2.5">
                  <div className="mt-0.5 grid size-7 shrink-0 place-items-center rounded-sm border border-info/20 bg-info/10 text-info">
                    <Zap className="size-3.5" aria-hidden="true" />
                  </div>
                  <div>
                    <p className="text-xs font-medium">n8n automation</p>
                    <p className="mt-1 max-w-[210px] text-[11px] leading-relaxed text-muted-foreground">
                      {webhookUrl
                        ? "Endpoint saved · delivery awaits a connected receiver."
                        : "Alerts remain queued locally until an endpoint is connected."}
                    </p>
                  </div>
                </div>
                <span
                  className={`inline-flex items-center gap-1 rounded-sm border px-1.5 py-1 font-mono text-[9px] uppercase ${webhookUrl ? "border-warning/30 bg-warning/10 text-warning" : "border-panel-border bg-background text-muted-foreground"}`}
                >
                  <Clock3 className="size-3" aria-hidden="true" />{" "}
                  {webhookUrl ? "Queued" : "Not connected"}
                </span>
              </div>
              <Button
                variant="outline"
                size="sm"
                className="mt-3 w-full"
                onClick={openWebhookSettings}
              >
                <Link2 className="size-3.5" aria-hidden="true" /> Configure webhook
              </Button>
            </div>
          </aside>
        </div>

        <footer className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-panel-border pt-3 font-mono text-[10px] uppercase text-muted-foreground">
          <span>
            Securechain AI <span className="text-panel-border">/</span> Industrial telemetry console
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Circle className="size-1.5 fill-current text-positive" aria-hidden="true" />{" "}
            {streamMode === "simulated" ? "Simulation environment" : "Backend not connected"}
          </span>
        </footer>
      </main>

      <Dialog open={webhookOpen} onOpenChange={setWebhookOpen}>
        <DialogContent className="border-panel-border bg-panel text-foreground sm:max-w-[480px]">
          <DialogHeader>
            <div className="mb-1 grid size-9 place-items-center rounded-sm border border-info/25 bg-info/10 text-info">
              <Link2 className="size-4" aria-hidden="true" />
            </div>
            <DialogTitle>Webhook / n8n configuration</DialogTitle>
            <DialogDescription>
              Set the receiver address for future alert delivery.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={saveWebhook} className="space-y-3">
            <label htmlFor="webhook-url" className="block text-xs font-medium text-foreground">
              n8n / Backend Webhook URL
            </label>
            <Input
              id="webhook-url"
              type="url"
              inputMode="url"
              placeholder="https://automation.example.com/webhook/..."
              value={webhookDraft}
              onChange={(event) => setWebhookDraft(event.target.value)}
              className="border-panel-border bg-background font-mono text-xs placeholder:font-sans"
            />
            <p className="text-[11px] leading-relaxed text-muted-foreground">
              Stored on this device only. Alert delivery stays queued until a backend receiver is
              connected.
            </p>
            {webhookError && (
              <p className="text-xs text-critical" role="alert">
                {webhookError}
              </p>
            )}
            <DialogFooter className="gap-2 pt-2 sm:space-x-0">
              {webhookUrl && (
                <Button type="button" variant="ghost" size="sm" onClick={() => setWebhookDraft("")}>
                  Clear URL
                </Button>
              )}
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setWebhookOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit" size="sm">
                <Check className="size-3.5" aria-hidden="true" /> Save endpoint
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
      <p className="sr-only" aria-live="polite">
        {savedMessage}
      </p>
    </div>
  );
}

function MetricCard({
  title,
  value,
  detail,
  icon,
  tone,
  change,
  trend,
}: {
  title: string;
  value: string;
  detail: string;
  icon: React.ReactNode;
  tone: "positive" | "info" | "warning" | "critical";
  change: string;
  trend: "up" | "down";
}) {
  const toneClass = {
    positive: "border-positive/25 bg-positive/10 text-positive",
    info: "border-info/25 bg-info/10 text-info",
    warning: "border-warning/25 bg-warning/10 text-warning",
    critical: "border-critical/25 bg-critical/10 text-critical",
  }[tone];

  return (
    <article className="soc-panel min-w-0 rounded-sm border border-panel-border px-4 py-4">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs text-muted-foreground">{title}</p>
          <p className="mt-2 font-mono text-[27px] font-medium leading-none tabular-nums">
            {value}
          </p>
        </div>
        <div className={`grid size-8 shrink-0 place-items-center rounded-sm border ${toneClass}`}>
          {icon}
        </div>
      </div>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-x-2 gap-y-1 border-t border-panel-border pt-3 text-[10px]">
        <span className="text-muted-foreground">{detail}</span>
        <span
          className={`inline-flex items-center gap-0.5 font-mono ${tone === "critical" || tone === "warning" ? "text-warning" : "text-positive"}`}
        >
          {trend === "down" ? (
            <ArrowDownRight className="size-3" aria-hidden="true" />
          ) : (
            <ArrowUpRight className="size-3" aria-hidden="true" />
          )}
          {change}
        </span>
      </div>
    </article>
  );
}

function LegendMark({
  color,
  label,
}: {
  color: "positive" | "warning" | "critical";
  label: string;
}) {
  const colorClass = { positive: "bg-positive", warning: "bg-warning", critical: "bg-critical" }[
    color
  ];
  return (
    <span className="inline-flex items-center gap-1.5">
      <span className={`h-0.5 w-3 rounded-full ${colorClass}`} />
      {label}
    </span>
  );
}

function SeverityPill({ severity }: { severity: TelemetrySeverity | AlertSeverity }) {
  const toneClass =
    severity === "critical"
      ? "border-critical/25 bg-critical/10 text-critical"
      : severity === "high" || severity === "medium"
        ? "border-warning/25 bg-warning/10 text-warning"
        : severity === "low"
          ? "border-info/25 bg-info/10 text-info"
          : "border-positive/25 bg-positive/10 text-positive";

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-sm border px-1.5 py-1 font-mono text-[9px] uppercase ${toneClass}`}
    >
      <span className="size-1 rounded-full bg-current" />
      {severity}
    </span>
  );
}

function AlertRow({ alert, onAdvance }: { alert: SecurityAlert; onAdvance: () => void }) {
  const statusTone =
    alert.status === "resolved"
      ? "text-positive"
      : alert.status === "acknowledged"
        ? "text-warning"
        : "text-critical";
  const threatSurface =
    alert.status === "resolved"
      ? ""
      : alert.severity === "critical"
        ? "alert-row-critical"
        : alert.severity === "high"
          ? "alert-row-high"
          : "";
  return (
    <article className={`px-4 py-4 ${threatSurface}`}>
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <SeverityPill severity={alert.severity} />
            <span
              className={`inline-flex items-center gap-1 font-mono text-[9px] uppercase ${statusTone}`}
            >
              {alert.status === "resolved" ? (
                <Check className="size-3" aria-hidden="true" />
              ) : (
                <Circle className="size-1.5 fill-current" aria-hidden="true" />
              )}
              {alert.status}
            </span>
          </div>
          <h4 className="mt-2 break-words font-mono text-[11px] font-medium leading-relaxed">
            {alert.code}
          </h4>
          <p className="mt-1 text-[11px] leading-relaxed text-muted-foreground">{alert.summary}</p>
        </div>
        <span className="shrink-0 font-mono text-[10px] tabular-nums text-muted-foreground">
          {alert.timestamp}
        </span>
      </div>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-panel-border pt-2.5">
        <div className="min-w-0 text-[10px] text-muted-foreground">
          <span className="font-mono text-foreground">{alert.deviceId}</span>
          <span className="mx-1.5 text-panel-border">/</span>
          <span>{alert.zone}</span>
          <p className="mt-1 font-mono">SRC {alert.sourceIp}</p>
        </div>
        <Button
          variant={
            alert.status === "resolved"
              ? "ghost"
              : alert.status === "acknowledged"
                ? "outline"
                : "secondary"
          }
          size="sm"
          className="h-7 px-2.5 text-[10px]"
          disabled={alert.status === "resolved"}
          onClick={onAdvance}
        >
          {alert.status === "new"
            ? "Acknowledge"
            : alert.status === "acknowledged"
              ? "Resolve"
              : "Resolved"}
        </Button>
      </div>
      <div className="mt-2 inline-flex items-center gap-1 font-mono text-[9px] uppercase text-muted-foreground">
        <Clock3 className="size-3" aria-hidden="true" /> Queued for n8n
      </div>
    </article>
  );
}
