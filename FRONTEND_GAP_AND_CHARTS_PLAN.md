# Frontend Gap Analysis & Visualisation Development Plan

> **Scope:** Frontend-only (UI, client-side state, interactive workflows, and data visualisation). Backend APIs, database persistence, and server-side auth are out of scope for this phase.

---

## Part 1: What Is Missing in the Frontend (vs. Scope of Work)

### 3.1 Centralised MIS – Eight Functional Modules
* **Exists:** All 8 functional modules (`plantation`, `nursery`, `smc`, `protection`, `wildlife`, `revenue`, `training`, `parks`) plus `schemes` and `admin` are defined in `lib/formats.ts`, with workspaces at `app/app/modules/[slug]/ModuleWorkspaceClient.tsx` and entry forms at `app/app/formats/[id]/entry/page.tsx`.
* **Missing:**
  * **Format 17** is still a placeholder (`missing: true` in `lib/formats.ts`).
  * **Multi-row tabular entry:** `entry/page.tsx` only captures one flat row of `format.columns` instead of supporting multiple rows (e.g., multiple beats, species, or works) in a single submission.

### 3.2 Project & Scheme Monitoring
* **Exists:** Static showcase cards for `IGDC`, `JICA-SCATFORM`, `IGDC-CREFLAT`, `Tripura State Forest Academy`, `Panchakarma`, and `Tripura Forest Research` on `app/(public)/schemes/page.tsx`, plus Formats `22` and `26` under `/app/modules/schemes`.
* **Missing:**
  * Dedicated authenticated **Projects & Schemes** pages (`/app/schemes` or `/app/projects/[id]`) to maintain objectives, components, reporting periods, and responsible offices.
  * UI to record **activities, targets, achievements, milestones, and progress updates** (especially for `Tripura State Forest Academy`, `Panchakarma`, and `Tripura Forest Research`).
  * **Project-wise and scheme-wise dashboards** and consolidated cross-project reports.
  * **Admin configuration UI** to add, edit, or archive projects/schemes without code changes.

### 3.3 Administrative Hierarchy & Approval Management
* **Exists:** 5-tier role switcher (`beat`, `range`, `sdfo`, `dfo`, `pccf`) in `lib/auth.tsx` and `/app/approvals` (`app/app/approvals/page.tsx`) with Clear/Return dialogs, remarks, and per-submission audit trails.
* **Missing:**
  * **True sequential forwarding:** Clicking **Clear** in `app/app/approvals/page.tsx` sets status directly to `"approved"` instead of advancing `currentLevel` step-by-step (`beat → range → sdfo → dfo → pccf`).
  * **Explicit Reject action:** Only `clear` and `return` actions exist; no separate reject flow.
  * **Resubmission flow:** Returned items lack an interactive edit-and-resubmit flow that appends to the audit trail.
  * **Shared client-side store:** Submissions in `entry/page.tsx` and status overrides in `/app/approvals` live in local component state and reset on navigation/refresh.

### 3.4 Dashboards & Consolidated Reporting
* **Exists:** Role-aware KPI tiles (`app/app/page.tsx`), district-filtered format tables (`app/app/formats/[id]/page.tsx`), and `/app/reports` (`app/app/reports/page.tsx`) with Monthly/Quarterly/Annual tabs and PDF/Excel export.
* **Missing:**
  * **Charts and graphs:** No chart library or rendered data visualisations (only `Progress` bars and stat tiles).
  * **Target vs. Achievement & Variance views** on dashboards.
  * **Interactive hierarchical drill-down** (State → District → Subdivision/Block → Range → Beat).
  * **District-wise, block/subdivision-wise, scheme-wise, and project-wise** visual comparisons.
  * **Historical & period-wise comparison UI** (month-on-month, quarter-on-quarter, year-on-year).

### 3.5 Digital Documentation & Data Management
* **Exists:** Searchable document table with kind tabs (`PDF`, `XLSX`, `JPG`, `KML`) in `app/app/documents/page.tsx` and a file input in `entry/page.tsx`.
* **Missing:**
  * **Upload modal & live previewer** in `/app/documents` (clicking Preview currently only displays a text banner).
  * **Multi-criteria filters** on `/app/documents` and `/app/reports` for **year, month, district, subdivision, module, scheme, and project**.
  * **Form validation & auto-calculations:** `entry/page.tsx` lacks mandatory-field checks, numeric validation, and automatic row/column totals.

### 3.6 User Management, Security & Notifications
* **Exists:** `/app/notifications` (`app/app/notifications/page.tsx`) and read-only `/app/profile` (`app/app/profile/page.tsx`).
* **Missing:**
  * **User Management UI** (`/app/admin/users`) to create, edit, deactivate, and assign roles/jurisdictions.
  * **Global Activity / Audit Log page** (`/app/audit-log`) across all submissions and users.
  * **Deadline reminders & notification preferences UI** (including email/SMS toggle placeholders).

### 3.7 Initial Configuration & Master Data
* **Exists:** 8 Districts and 17 Subdivisions in `lib/hierarchy.ts`; `OFFICE_COUNTS` lists `59` ranges and `283` beats as numbers only.
* **Missing:**
  * **Full Range (59) & Beat (283) master data** in `lib/hierarchy.ts` for dropdowns and drill-downs.
  * **Master Data & Historical Import UI** (`/app/admin/master-data`) to configure offices, modules, indicators, reporting periods, and preview CSV/Excel migrations.

---

## Part 2: Charts & Graphs Development Plan (Main Attraction)

The portal's primary visual differentiator will be rich, field-literate, interactive charts built on the existing design tokens in `app/globals.css` (`--chart-1` through `--chart-5`, plus semantic emerald/sky/amber/rose/violet accents).

### 1. Recommended Tooling
* **Install `recharts` (v2.15+ or v3) + shadcn/ui `chart` primitive:**
  ```bash
  npm install recharts
  npx shadcn@latest add chart
  ```
  * Gives responsive containers (`ChartContainer`), consistent institutional tooltips (`ChartTooltipContent`), and legends (`ChartLegendContent`).
* **Custom CSS Grid / SVG Matrix for Heatmaps:**
  * Recharts does not ship a native matrix/calendar heatmap. Build a dedicated, accessible `<MatrixHeatmap />` component using Tailwind CSS Grid + SVG/interactive cells with hover tooltips, click-to-drill-down, and colour-ramp legends.

---

### 2. Core Chart & Graph Suite to Build

#### A. Heatmaps (District, Block/Subdivision & Module Matrices)
1. **District × Module Compliance Heatmap** (`/app` State & DFO Dashboard)
   * **Axes:** Rows = 8 Districts (expandable to 17 Subdivisions/Blocks); Columns = 8 Functional Modules + Schemes.
   * **Metric:** Submission & approval completion % (`0%` rose/slate → `100%` deep canopy emerald) or Pending Return count.
   * **Interaction:** Hover shows exact approved/pending/returned/nil counts; clicking a cell filters or navigates to that District + Module.
2. **District / Block × Month Activity Intensity Heatmap** (`/app/modules/[slug]` & `/app/schemes`)
   * **Axes:** Rows = Districts or Subdivisions/Blocks; Columns = Months (Apr–Mar FY 2026–27).
   * **Metric:** Physical achievement % (e.g., Plantation Ha achieved vs. target) or Protection/Wildlife incident density.
3. **Approval Bottleneck Heatmap** (`/app/approvals`)
   * **Axes:** Rows = Districts; Columns = Clearance Tiers (`Beat`, `Range`, `SDFO`, `DFO`, `PCCF`).
   * **Metric:** Average days pending / count of stuck returns, highlighting bottlenecks in amber/rose.

#### B. District-wise & Block/Subdivision-wise Comparison Charts
1. **Grouped Target vs. Achievement Bar Chart** (`/app` & `/app/modules/[slug]`)
   * **X-axis:** 8 Districts (with a toggle to switch granularity to **17 Subdivisions/Blocks** or **Ranges**).
   * **Series:** `Target` (muted slate/outline bar) vs. `Achieved` (emerald/module-accent bar), with a `% Achieved` label on top.
2. **Diverging Variance Bar Chart** (`/app` & `/app/reports`)
   * Shows positive/negative variance (`Achieved − Target`) per District or Block—positive variances extend right in emerald, shortfalls extend left in rose/amber for immediate officer attention.
3. **Stacked Composition Bar Chart** (`/app/modules/plantation`, `/app/modules/revenue`, `/app/modules/protection`)
   * Breaks down each District/Block's total by sub-category (e.g., Plantation by `AR`, `ANR`, `Agroforestry`, `Bamboo`; Revenue by `Timber`, `Bamboo`, `NTFP`, `Compounding`).

#### C. Period-wise & Historical Comparison Graphs
1. **Multi-Period Trend Area / Line Chart** (`/app` & `/app/reports`)
   * Compares **Current FY (2026–27)** vs. **Previous FY (2025–26)** across months, or **Q1 vs. Q2 vs. Q3 vs. Q4**.
   * Supports toggling between Physical (Ha / Seedlings / Structures) and Financial (₹ Lakh) metrics.
2. **Month-over-Month Delta Sparklines**
   * Compact inline sparklines inside `SummaryStatTile` or district comparison tables showing 6-month trajectory at a glance.

#### D. Interactive Hierarchical Drill-Down Charts
* **Breadcrumb-Driven Drill-Down Bar/Treemap:**
  * Level 1: **State** (8 Districts) → click a District bar →
  * Level 2: **District** (Subdivisions / Blocks) → click a Subdivision →
  * Level 3: **Subdivision** (Ranges) → click a Range →
  * Level 4: **Range** (Beats).
  * A breadcrumb bar (`State > North > Kanchanpur`) lets officers jump back up at any time, and the data table below stays synced with the selected chart level.

#### E. Project & Scheme Monitoring Graphs (`/app/schemes`)
1. **Scheme-wise Target vs. Achievement Radar / Horizontal Bar Chart**
   * Compares `IGDC`, `JICA-SCATFORM`, `IGDC-CREFLAT`, `Tripura State Forest Academy`, `Panchakarma`, and `Tripura Forest Research` side-by-side.
2. **Physical Progress vs. Financial Utilisation Combo Chart**
   * Bars for Fund Disbursed/Utilised (₹ Lakh) + Line overlay for Physical Milestone Completion (%).
3. **Milestone Timeline / Gantt Progress Strips**
   * Visualises project components, start/end reporting periods, and milestone status (`Completed`, `In Progress`, `Delayed`) per scheme.

#### F. Workflow & Compliance Visuals
1. **5-Tier Sequential Clearance Funnel** (`/app` & `/app/approvals`)
   * Horizontal stacked/funnel chart showing volume at `Beat Submitted → Range Cleared → SDFO Cleared → DFO Cleared → PCCF Approved`, alongside `Returned` and `Nil` branches.
2. **Submission Status Donut Chart**
   * Clean ring chart showing `Approved`, `Pending`, `Resubmitted`, `Returned`, `Nil`, and `Not Submitted` proportions.

---

### 3. Proposed Frontend File Architecture

```text
lib/
  analytics.ts              # Pure functions aggregating FORMATS, SUBMISSIONS, DISTRICTS, SCHEMES
  schemes-data.ts           # Rich mock data for the 6 schemes (objectives, components, milestones, monthly series)
  store.tsx                 # Client-side Context + localStorage persistence for entries, approvals, schemes, users

components/charts/
  MatrixHeatmap.tsx         # Reusable District/Block × Module/Month heatmap with tooltip & click-through
  ComparisonBarChart.tsx    # District & Block-wise Target vs. Achievement grouped/stacked bar chart
  VarianceBarChart.tsx      # Diverging +/- variance chart by District/Block
  TrendComparisonChart.tsx  # Historical / period-wise multi-line & area comparison chart
  DrilldownChart.tsx        # State → District → Subdivision/Block → Range interactive chart
  SchemeProgressChart.tsx   # Physical vs. Financial combo chart & milestone progress bars
  ClearanceFunnelChart.tsx  # 5-tier approval pipeline & status donut
```

### 4. Where Charts Integrate Into Existing Pages
* **`/app` (`app/app/page.tsx`):**
  * Add a **"Visual Analytics"** section above/alongside the compliance tabs:
    1. District × Module Compliance Heatmap.
    2. District/Block Target vs. Achievement Bar Chart with a `District | Block/Subdivision` granularity toggle.
    3. 6-month Trend Comparison Line Chart + 5-Tier Clearance Funnel.
* **`/app/modules/[slug]` (`ModuleWorkspaceClient.tsx`):**
  * Add an **"Analytics"** tab next to `Formats`, `Live preview`, and `Checklist` showing module-specific District/Block comparisons, variance chart, and monthly heatmap.
* **`/app/schemes` (new authenticated route):**
  * Project & Scheme Monitoring hub with scheme-wise comparison graphs, physical vs. financial combo charts, milestone timelines, and an **"Add / Configure Scheme"** modal for admins.
* **`/app/reports` (`app/app/reports/page.tsx`):**
  * Add a visual **Comparison & Variance** summary header before the export table, plus year/month/district/block/scheme filters.

---

## Part 3: Recommended Implementation Order

1. **Phase 1 — Analytics Engine & Core Graphs (Highest Impact):**
   * Install `recharts` + shadcn `chart`.
   * Build `lib/analytics.ts` to aggregate existing `FORMATS`, `DISTRICTS`, and `SUBMISSIONS` by District, Subdivision/Block, Month, and Scheme.
   * Build `MatrixHeatmap`, `ComparisonBarChart`, `VarianceBarChart`, `TrendComparisonChart`, and `DrilldownChart`, and mount them on `/app` and `/app/modules/[slug]`.
2. **Phase 2 — Project & Scheme Monitoring Hub:**
   * Create `lib/schemes-data.ts` and `/app/schemes` with project metadata, milestone tracking, scheme-wise graphs, and an admin "Configure Project/Scheme" drawer.
3. **Phase 3 — Interactive Client State & Sequential Workflow:**
   * Create `lib/store.tsx` (backed by `localStorage`) so new format entries, multi-row submissions, sequential tier clearances (`beat → range → sdfo → dfo → pccf`), rejections, and document uploads persist across navigation.
4. **Phase 4 — Master Data, Validation & Admin Screens:**
   * Populate all 59 Ranges & 283 Beats in `lib/hierarchy.ts`, add form validation & auto-totals in `entry/page.tsx`, add document preview modals in `/app/documents`, and add `/app/admin/users` + `/app/audit-log`.
