"use client";

import { useMemo, useState } from "react";
import {
  Activity,
  BarChart3,
  GitBranch,
  Layers,
  MapPinned,
  Wallet,
} from "lucide-react";
import { ClearanceFunnelChart } from "@/components/charts/ClearanceFunnelChart";
import { ChartLegend, ChartPanel, PerformanceLegend } from "@/components/charts/ChartPanel";
import { ComparisonBarChart } from "@/components/charts/ComparisonBarChart";
import { DrilldownChart } from "@/components/charts/DrilldownChart";
import { MatrixHeatmap } from "@/components/charts/MatrixHeatmap";
import { PeriodComparisonChart } from "@/components/charts/PeriodComparisonChart";
import { StackedCompositionChart } from "@/components/charts/StackedCompositionChart";
import { TrendComparisonChart } from "@/components/charts/TrendComparisonChart";
import { VarianceBarChart } from "@/components/charts/VarianceBarChart";
import { AccentIcon } from "@/components/AccentIcon";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  MODULE_LABELS,
  dashboardAnalyticsSnapshot,
  districtModuleCompliance,
  districtTargetAchievement,
  districtVariance,
  monthlyTrend,
  periodComparisonSeries,
  stackedCompositionByDistrict,
  type PeriodCompareMode,
} from "@/lib/analytics";
import { BAND_BG, BAND_LABEL, performanceBand } from "@/lib/chart-theme";
import { DISTRICTS } from "@/lib/hierarchy";
import { usePortalStore } from "@/lib/store";
import type { ModuleId } from "@/lib/types";
import { cn } from "@/lib/utils";

const MODULE_KEYS = Object.keys(MODULE_LABELS) as ModuleId[];

function InsightChip({
  label,
  value,
  sub,
  icon: Icon,
  accent,
}: {
  label: string;
  value: string;
  sub: string;
  icon: typeof Activity;
  accent: { bg: string; border: string; icon: string };
}) {
  return (
    <div className="flex min-w-[10rem] flex-1 items-center gap-3 rounded-xl border border-border/70 bg-surface/40 px-3 py-2.5">
      <AccentIcon
        icon={Icon}
        size="sm"
        className={cn(accent.bg, accent.border)}
        iconClassName={accent.icon}
      />
      <div className="min-w-0">
        <p className="text-[10px] font-medium uppercase tracking-wide text-muted-foreground">
          {label}
        </p>
        <p className="display text-lg font-semibold tabular-nums text-foreground">{value}</p>
        <p className="truncate text-[11px] text-muted-foreground">{sub}</p>
      </div>
    </div>
  );
}

export function DashboardVisualAnalytics() {
  const { submissions, schemes, modules } = usePortalStore();
  const [granularity, setGranularity] = useState<"district" | "subdivision">("district");
  const [selectedDistrict, setSelectedDistrict] = useState<string>("all");
  const [selectedBlock, setSelectedBlock] = useState<string>("all");
  const [selectedModule, setSelectedModule] = useState<ModuleId | "all">("all");
  const [periodMode, setPeriodMode] = useState<PeriodCompareMode>("qoq");

  const activeModule = selectedModule === "all" ? undefined : selectedModule;
  const availableBlocks = useMemo(() => {
    if (selectedDistrict === "all") {
      return DISTRICTS.flatMap((d) =>
        d.subdivisions.map((s) => ({ ...s, district: d.name })),
      );
    }
    const d = DISTRICTS.find((x) => x.name === selectedDistrict);
    return (d?.subdivisions ?? []).map((s) => ({
      ...s,
      district: d?.name ?? selectedDistrict,
    }));
  }, [selectedDistrict]);

  const snapshot = useMemo(
    () => dashboardAnalyticsSnapshot(submissions, schemes),
    [submissions, schemes],
  );
  const heat = useMemo(() => districtModuleCompliance(submissions), [submissions]);
  const districts = [...new Set(heat.map((h) => h.district))];
  const moduleCols = MODULE_KEYS.map((m) => MODULE_LABELS[m].split(" ")[0]!);

  const heatValues = heat.map((h) => ({
    row: h.district,
    col: MODULE_LABELS[h.module].split(" ")[0]!,
    value: h.pct,
    hint: `${h.approved} approved · ${h.pending} pending · ${h.returned} returned`,
  }));

  const comparison = useMemo(() => {
    const rows = districtTargetAchievement(
      activeModule,
      granularity,
      granularity === "subdivision" ? selectedDistrict : undefined,
    );
    if (granularity === "subdivision" && selectedBlock !== "all") {
      return rows.filter((r) => r.label === selectedBlock);
    }
    return rows;
  }, [activeModule, granularity, selectedDistrict, selectedBlock]);

  const variance = useMemo(
    () =>
      districtVariance(
        activeModule,
        granularity,
        granularity === "subdivision" ? selectedDistrict : undefined,
      ),
    [activeModule, granularity, selectedDistrict],
  );
  const trend = useMemo(() => monthlyTrend(activeModule), [activeModule]);
  const periodData = useMemo(
    () => periodComparisonSeries(periodMode, activeModule),
    [periodMode, activeModule],
  );
  const stacked = useMemo(() => {
    const mod =
      activeModule ??
      ("plantation" as ModuleId);
    return stackedCompositionByDistrict(mod, granularity);
  }, [activeModule, granularity]);

  const physicalBand = performanceBand(snapshot.physicalPct);
  const complianceBand = performanceBand(snapshot.avgCompliance);

  return (
    <section className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h2 className="display text-xl font-semibold tracking-tight">
            Visual analytics
          </h2>
          <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
            Interactive compliance heatmaps, district &amp; block comparisons,
            variance, and multi-tier clearance pipelines.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Select
            value={selectedModule}
            onValueChange={(v) => setSelectedModule(v as ModuleId | "all")}
          >
            <SelectTrigger className="h-9 w-52 rounded-full border-border/80 bg-card text-xs font-medium shadow-2xs">
              <SelectValue placeholder="Filter by module" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All functional modules</SelectItem>
              {modules.map((m) => (
                <SelectItem key={m.id} value={m.id}>
                  {m.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        <InsightChip
          label="State physical"
          value={`${snapshot.physicalPct}%`}
          sub={`${snapshot.totalAchieved.toLocaleString("en-IN")} / ${snapshot.totalTarget.toLocaleString("en-IN")} ha-eq.`}
          icon={MapPinned}
          accent={{
            bg: "bg-emerald-100",
            border: "border-emerald-200",
            icon: "text-emerald-800",
          }}
        />
        <InsightChip
          label="Avg compliance"
          value={`${snapshot.avgCompliance}%`}
          sub="Across districts × modules"
          icon={Layers}
          accent={{
            bg: "bg-violet-100",
            border: "border-violet-200",
            icon: "text-violet-800",
          }}
        />
        <InsightChip
          label="Districts on track"
          value={`${snapshot.districtsOnTrack} / ${districts.length}`}
          sub="≥75% physical achievement"
          icon={BarChart3}
          accent={{
            bg: "bg-sky-100",
            border: "border-sky-200",
            icon: "text-sky-800",
          }}
        />
        <InsightChip
          label="Fund utilisation"
          value={`${snapshot.fundUtil}%`}
          sub="All schemes — FY 2026-27"
          icon={Wallet}
          accent={{
            bg: "bg-amber-100",
            border: "border-amber-200",
            icon: "text-amber-900",
          }}
        />
        <InsightChip
          label="At DFO desk"
          value={String(snapshot.atDesk)}
          sub="Returns in clearance tier"
          icon={GitBranch}
          accent={{
            bg: "bg-rose-100",
            border: "border-rose-200",
            icon: "text-rose-800",
          }}
        />
      </div>

      <div className="flex flex-wrap gap-2 text-xs">
        <span
          className={cn(
            "rounded-full border px-2.5 py-1 font-medium",
            BAND_BG[physicalBand],
          )}
        >
          Physical: {BAND_LABEL[physicalBand]}
        </span>
        <span
          className={cn(
            "rounded-full border px-2.5 py-1 font-medium",
            BAND_BG[complianceBand],
          )}
        >
          Compliance: {BAND_LABEL[complianceBand]}
        </span>
      </div>

      <ChartPanel
        title="District × module compliance"
        description="Submission completion by functional area. Hover a cell for approved / pending / returned counts."
        legend={<PerformanceLegend />}
        className="xl:col-span-2"
      >
        <MatrixHeatmap
          rows={districts}
          cols={moduleCols}
          values={heatValues}
          rowLabel="District"
          showLegend={false}
        />
      </ChartPanel>

      <div className="grid gap-4 xl:grid-cols-2">
        <ChartPanel
          title="Target vs. achievement"
          description={
            granularity === "district"
              ? "Physical target vs. achievement across all 8 districts."
              : selectedDistrict === "all"
                ? "Block / subdivision comparison across all districts."
                : `Block / subdivision breakdown for ${selectedDistrict} District.`
          }
          action={
            <div className="flex flex-wrap items-center gap-2">
              <Tabs
                value={granularity}
                onValueChange={(v) => {
                  const next = v as typeof granularity;
                  setGranularity(next);
                  if (next === "district") {
                    setSelectedDistrict("all");
                    setSelectedBlock("all");
                  }
                }}
              >
                <TabsList className="h-8 rounded-full">
                  <TabsTrigger value="district" className="text-xs">
                    District
                  </TabsTrigger>
                  <TabsTrigger value="subdivision" className="text-xs">
                    Block
                  </TabsTrigger>
                </TabsList>
              </Tabs>

              {granularity === "subdivision" ? (
                <>
                  <Select
                    value={selectedDistrict}
                    onValueChange={(val) => {
                      setSelectedDistrict(val);
                      setSelectedBlock("all");
                    }}
                  >
                    <SelectTrigger className="h-8 w-36 rounded-full border-border/80 bg-surface/60 text-xs">
                      <SelectValue placeholder="District" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All districts</SelectItem>
                      {DISTRICTS.map((d) => (
                        <SelectItem key={d.id} value={d.name}>
                          {d.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>

                  <Select
                    value={selectedBlock}
                    onValueChange={setSelectedBlock}
                  >
                    <SelectTrigger className="h-8 w-40 rounded-full border-border/80 bg-surface/60 text-xs">
                      <SelectValue placeholder="Select block" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All blocks</SelectItem>
                      {availableBlocks.map((b) => (
                        <SelectItem key={b.id} value={b.name}>
                          {b.name}
                          {selectedDistrict === "all" ? ` (${b.district})` : ""}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </>
              ) : null}
            </div>
          }
          legend={
            <ChartLegend
              items={[
                { label: "Target", color: "#94a3b8", dashed: true },
                { label: "On track (≥75%)", color: "#059669" },
                { label: "Watch (50–74%)", color: "#d97706" },
                { label: "At risk (<50%)", color: "#e11d48" },
              ]}
            />
          }
        >
          <ComparisonBarChart data={comparison} />
        </ChartPanel>

        <ChartPanel
          title={
            granularity === "subdivision"
              ? "Variance by block / subdivision"
              : "Variance by district"
          }
          description="Achieved minus target (ha equivalent). Green = surplus, rose = shortfall."
          legend={
            <ChartLegend
              items={[
                { label: "Surplus (+)", color: "#059669" },
                { label: "Shortfall (−)", color: "#e11d48" },
              ]}
            />
          }
        >
          <VarianceBarChart data={variance} />
        </ChartPanel>
      </div>

      <div className="grid gap-4 xl:grid-cols-2">
        <ChartPanel
          title="Six-month attainment trend"
          description="Cumulative physical progress vs. the same months in the previous financial year."
          legend={
            <ChartLegend
              items={[
                { label: "FY 2026-27 (Current)", color: "#059669" },
                { label: "FY 2025-26 (Previous)", color: "#6366f1" },
              ]}
            />
          }
        >
          <TrendComparisonChart data={trend} />
        </ChartPanel>

        <ChartPanel
          title="Period comparison (MoM · QoQ · YoY)"
          description="Grouped bars: current period vs. prior period for statewide physical attainment."
          action={
            <Tabs
              value={periodMode}
              onValueChange={(v) => setPeriodMode(v as PeriodCompareMode)}
            >
              <TabsList className="h-8 rounded-full">
                <TabsTrigger value="mom" className="text-xs">
                  MoM
                </TabsTrigger>
                <TabsTrigger value="qoq" className="text-xs">
                  QoQ
                </TabsTrigger>
                <TabsTrigger value="yoy" className="text-xs">
                  YoY
                </TabsTrigger>
              </TabsList>
            </Tabs>
          }
          legend={
            <ChartLegend
              items={[
                { label: "Current", color: "#059669" },
                { label: "Previous", color: "#818cf8" },
              ]}
            />
          }
        >
          <PeriodComparisonChart data={periodData} mode={periodMode} />
        </ChartPanel>
      </div>

      {stacked ? (
        <ChartPanel
          title="District composition (stacked)"
          description="Sub-category share of achieved physicals for the selected module — plantation, revenue, protection, or SMC."
        >
          <StackedCompositionChart data={stacked} />
        </ChartPanel>
      ) : null}

      <div className="grid gap-4 xl:grid-cols-2">
        <ChartPanel
          title="Hierarchical drill-down"
          description="Use the district & block selectors to drill from State → District → Block → Range."
          legend={
            <ChartLegend
              items={[
                { label: "Target", color: "#94a3b8", dashed: true },
                { label: "Achieved (by unit palette)", color: "#0d9488" },
              ]}
            />
          }
        >
          <DrilldownChart moduleId={activeModule} />
        </ChartPanel>

        <ChartPanel
          title="Clearance funnel & status mix"
          description="Five-tier pipeline volume and submission status distribution."
          legend={
            <ChartLegend
              items={[
                { label: "Beat", color: "#0369a1" },
                { label: "Range", color: "#0d9488" },
                { label: "DFO", color: "#7c3aed" },
                { label: "SDFO", color: "#d97706" },
                { label: "State", color: "#059669" },
              ]}
            />
          }
        >
          <ClearanceFunnelChart submissions={submissions} />
        </ChartPanel>
      </div>
    </section>
  );
}