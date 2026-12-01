# Securechain AI

An industrial IoT and supply chain security simulation and monitoring platform built as a multi-team graduation project. The project models factory and supply chain telemetry alongside rogue/malicious traffic streams, routes traffic through a GNS3 network and SOC detection layer, automates alert workflows with **n8n**, and visualizes live telemetry and security alerts in a web dashboard.

---

## Architecture Overview

```text
[ Python Traffic Simulator ]
         │
         ▼  (HTTP POST / JSON telemetry)
[ GNS3 Network & SOC Layer ]
         ├── Routing, Subnets & Firewall / ACLs (Network Team)
         └── SIEM / Detection Rules & Webhooks (SOC Team)
         │
         ▼  (Alerts & Telemetry)
[ n8n Automation & Cloud/Backend APIs (AWS / MERN) ]
         │
         ▼
[ Web SOC Dashboard ]
