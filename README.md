# NEXA Analytics

> **Universal Intelligent, Customizable & Real-Time Data Analytics Platform**  
> *"Any Data. Any Domain. One Intelligent Analytics Platform."*

---

## 1. Executive Overview

**NEXA Analytics** is an enterprise-grade universal data platform built to ingest, profile, analyze, visualize, predict, and monitor data across any industry, organization, or domain.

Rather than enforcing rigid preconceived schemas, NEXA Analytics automatically inspects, characterizes, and adapts to the structure and semantic meaning of incoming datasets—whether from **Technology & Cloud**, **Healthcare**, **Banking & Finance**, **Retail & E-commerce**, **Manufacturing & IoT**, **Education**, **Logistics**, or custom proprietary uploads.

The system is designed with a restrained, high-density enterprise design language inspired by products like **Linear**, **Vercel**, **Datadog**, and **Grafana**, offering both **Dark** and **Light** themes.

---

## 2. Platform Architecture

```
┌────────────────────────────────────────────────────────────────────────┐
│                   NEXA ANALYTICS CLIENT (React + TS)                   │
│   Overview · Workspaces · Ingestion · Profiler · Analytics Engine      │
│   Dynamic Dashboards · AI Copilot · Real-Time · ML Lab · Reports · Alerts│
└──────────────────────────────────┬─────────────────────────────────────┘
                                   │ HTTP REST & WebSockets
┌──────────────────────────────────┴─────────────────────────────────────┐
│                 FASTAPI UNIVERSAL BACKEND (Python 3.12)                │
├──────────────────────────┬─────────────────────────┬───────────────────┤
│ Universal Analytics Engine│ Data Profiling Service  │ ML & Forecast Lab │
│ - Descriptive Statistics │ - Completeness / Nulls  │ - Linear Forecast │
│ - Diagnostic Drilldowns  │ - Uniqueness / Dups     │ - Isolation Forest│
│ - Aggregation & Top-N    │ - Outlier Detection     │ - K-Means Cluster │
│ - Time-Series Resampling │ - Pearson Correlation   │ - Random Forest   │
│ - Period Comparisons     │ - Quality Score (0-100) │ - Gini Importance │
├──────────────────────────┼─────────────────────────┼───────────────────┤
│ AI Analytics Copilot     │ Real-Time Stream Engine │ Export Pipeline   │
│ - Grounded NLP Queries   │ - WebSocket Broadcaster │ - ReportLab PDF   │
│ - Zero Hallucinations    │ - 5 Domain Simulators   │ - OpenPyXL Excel  │
│ - Dynamic Visualizations │ - Millisecond Thresholds│ - Fast CSV & JSON │
└──────────────────────────┴─────────────────────────┴───────────────────┘
                                   │
              ┌────────────────────┴────────────────────┐
              │ SQLite / PostgreSQL Relational Database │
              │ In-Memory DataFrames & Upload Storage   │
              └─────────────────────────────────────────┘
```

---

## 3. Core Modules & Capabilities

### Module A: User Onboarding & Workspace Management
- Multi-workspace architecture with seamless real-time switching.
- **12 Industry Archetypes**: Technology, Finance, Healthcare, Retail, Manufacturing, Education, Logistics, Agriculture, Government, Marketing, Energy, and Custom Organization.
- Independent scoping of datasets, dashboards, insights, and guardrail alerts per workspace.

### Module B: Universal Data Ingestion Engine
- **File Ingestion**: CSV (any delimiter), Excel workbooks (`.xlsx`, `.xls`), and structured JSON.
- **Data Profiling on Upload**: Instant schema resolution, column categorization, and quality rating.
- **Database Connectors**: Dedicated interfaces for PostgreSQL, MySQL, and SQLite (with simulated connection pool testing).
- **External Feeds**: REST API configuration and live simulated WebSocket telemetry.

### Module C: Automatic Data Profiler & Quality Score
- Comprehensive metrics: Total records, feature count, missing values, duplicates, and memory usage.
- Feature classification: `measure`, `currency`, `temporal`, `categorical`, `identifier`, and `geographic`.
- Outlier detection (1.5× IQR threshold) and Pearson correlation matrix with strong driver identification.
- **Deterministic Quality Score**: Transparent formula combining Completeness (35%), Uniqueness (25%), Consistency (20%), and Validity (20%).

### Module D: Universal Analytics Engine
- **Descriptive Statistics**: Mean, median, mode, min, max, std dev, variance, skewness, kurtosis, and quartiles.
- **Diagnostic Analytics**: Group-by aggregations (SUM, MEAN, COUNT, MIN, MAX), time-series resampling (Daily, Weekly, Monthly) with period-over-period growth rates.
- **Comparative Analytics**: Automated prior period vs current period delta and percentage shift calculations.
- **Distributions**: Continuous histogram binning and categorical frequency analysis.

### Module E: Dynamic Dashboard Builder
- Add, configure, and remove interactive dashboard widgets.
- Visualizations: Bar charts, Line charts, Area charts, Donut charts, KPI cards, and Data tables.
- Custom metric mapping, aggregation functions, and grid sizing.
- Real-time layout persistence saved to database and localStorage.

### Module F: AI Analytics Copilot
- Natural language query assistant grounded directly in computed statistics from active datasets.
- Answering engine for trends, top performers, declines, anomalies, forecasts, and statistical summaries.
- Generates dynamic Recharts visualizations inline with conversational answers.
- Clear indicators for deterministic local execution versus external LLM APIs.

### Module G: Automated Insights Engine
- Generates deterministic observations: rising/declining trends, category concentration, outlier alerts, and correlation linkages.
- Structured output: Title, Explanation, Supporting Metric, Severity Badge (Info, Warning, Critical), and Prescriptive Recommended Action.

### Module H: Real-Time Streaming & Sensor Telemetry
- WebSocket server (`/ws/stream/{type}`) continuously streaming realistic periodic data.
- **5 Live Domain Streams**: Manufacturing machines, E-commerce orders, IoT environmental sensors, Financial risk streams, and Website operations.
- Configurable violation guardrails with immediate alerts upon threshold breaches.
- Controls to start, pause, resume, and stop active streams.

### Module I: Forecasting & Machine Learning Lab
- **Time-Series Forecasting**: Configurable prediction horizons (7, 14, 30, 60 days) with $R^2$, RMSE, and MAE fit metrics.
- **Anomaly Detection**: Scikit-learn Isolation Forest with customizable contamination rates and abnormal record inspection.
- **Entity Segmentation**: K-Means clustering with Silhouette Score evaluation and 2D spatial projection scatter plots.
- **Supervised Learning**: Random Forest Classifier (Accuracy, Precision, Recall, F1) and Random Forest Regressor ($R^2$, RMSE, MAE) with Gini feature importance rankings.

### Module J: Report Generation & Exports
- **Executive PDF Dossier**: Server-side ReportLab document generation including workspace metadata, KPI summaries, statistical tables, and strategic insights.
- Multi-format data exports: CSV, Excel (`.xlsx`), and JSON stream endpoints.

### Module K: Alerts & Notification Center
- Severity-tagged notifications: Critical threshold breaches, data quality warnings, and anomaly triggers.
- Mark-as-read tracking and custom threshold rule creation.

---

## 4. Preconfigured Enterprise Demos

The platform includes **8 fully seeded, realistic enterprise demo environments**:

| Demo Workspace | Industry | Seeded Datasets | Focus Capabilities |
| :--- | :--- | :--- | :--- |
| **NovaTech Solutions** | Technology & Software | Website Traffic, Cloud Services, Revenue | Traffic channels, latency ms, MRR, retention & API error rates |
| **Nexus Enterprise** | Enterprise Software | Subscriptions, Support Tickets | License adoption, ticket resolution hours, CSAT & renewals |
| **SwiftCart Global** | Retail & E-commerce | Orders, Inventory | Order values, fulfillment delays, warehouse stock & returns |
| **MedCare Central Hospital**| Healthcare | Patient Admissions, Bed Resources | Department bed occupancy, length of stay & treatment costs |
| **Atlas Financial Group** | Banking & Finance | Transactions, Loan Applications | Credit scores, default risk, and transaction anomaly detection |
| **Precision Manufacturing** | Manufacturing & IoT | Sensor Readings, Maintenance | Machine vibration mm/s, temperature °C, hydraulic psi & maintenance |
| **Global Institute of Tech**| Education | Students, Courses | Student GPAs, attendance %, course enrollments & placement salaries |
| **RapidMove Logistics** | Logistics & Freight | Shipments | Fuel consumption, delivery delays, route distance & vehicle fleets |

---

## 5. Technology Stack

### Frontend
- **Framework**: React 19 + TypeScript + Vite
- **Styling**: Tailwind CSS v4 (Custom enterprise dark/light palette)
- **Charts**: Recharts
- **Icons**: Lucide React
- **HTTP & Sockets**: Axios & Native WebSockets

### Backend & Analytics
- **Server**: FastAPI + Uvicorn (ASGI)
- **Data Manipulation**: Pandas & NumPy
- **Scientific & Statistical Computing**: SciPy
- **Machine Learning**: Scikit-learn (Linear Regression, Isolation Forest, K-Means, Random Forest)
- **Database & ORM**: SQLite & SQLAlchemy (PostgreSQL-compatible)
- **Document & Spreadsheet Generation**: ReportLab & XlsxWriter

---

## 6. Installation & Execution Guide

### Prerequisites
- **Python 3.10+** (Tested on Python 3.12)
- **Node.js 18+** (Tested on Node.js 24)
- **npm 9+**

### Quick Start (One-Click Launch on Windows)
Double-click:
```bash
run_all.bat
```
This automatically launches the backend API on port 8000 and the frontend on port 5173.

---

### Manual Launch Instructions

#### 1. Setup Backend
```bash
cd nexa-analytics/backend

# Install Python dependencies
pip install -r requirements.txt

# Start backend server
python -m uvicorn main:app --host 0.0.0.0 --port 8000 --reload
```
*Backend API and Swagger Documentation will be available at: `http://localhost:8000/docs`*

#### 2. Setup Frontend
```bash
cd nexa-analytics/frontend

# Install dependencies (if not already installed)
npm install

# Start Vite development server
npm run dev
```
*Frontend application will be accessible at: `http://localhost:5173`*

---

## 7. Running the Automated Test Suite

A comprehensive end-to-end verification suite is included in the backend:
```bash
cd nexa-analytics/backend
python test_suite.py
```
This automatically verifies:
1. Demo workspaces and seeded dataset initialization.
2. Dataset retrieval and schema metadata.
3. Automatic data profiler and transparent quality scoring.
4. Descriptive, aggregation, trend, and KPI analytics.
5. Machine learning forecasting, Isolation Forest anomalies, and K-Means segmentation.
6. AI Analytics Copilot question answering grounded in calculated data.
7. Real-time WebSocket stream simulation across all 5 domain streams.
8. CSV, JSON, and ReportLab PDF document export generation.

---

## 8. License
Prototype developed for enterprise demonstration. All synthetic datasets are generated dynamically.
