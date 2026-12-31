"use client";

import { useMemo } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  XAxis,
  YAxis,
} from "@/components/ui/chart";
import { ChartLegend, PerformanceLegend } from "@/components/charts/ChartPanel";
import { ComparisonBarChart } from "@/components/charts/ComparisonBarChart";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { BAND_FILL, performanceBand } from "@/lib/chart-theme";
import { DISTRICTS } from "@/lib/hierarchy";
import { cn } from "@/lib/utils";
import { TrendingDown, TrendingUp } from "lucide-react";

type Row = {
  label: string;
  district?: string;
  target: number;
  achieved: number;
};

function attainmentPct(row: Row) {
  return row.target ? Math.round((row.achieved / row.target) * 100) : 0;
}

export function DistrictComparisonPanel({
  mode,
  onModeChange,
  districtFilter,
  onDistrictFilterChange,
  rows,
}: {
  mode: "district" | "subdivision";
  onModeChange: (mode: "district" | "subdivision") => void;
  districtFilter: string;
  onDistrictFilterChange: (value: string) => void;
  rows: Row[];
}) {
  const sorted = useMemo(
    () => [...rows].sort((a, b) => attainmentPct(b) - attainmentPct(a)),
    [rows],
  );

  const summary = useMemo(() => {
    const totalTarget = rows.reduce((a, r) => a + r.target, 0);
    const totalAchieved = rows.reduce((a, r) => a + r.achieved, 0);
    const avgPct = totalTarget
      ? Math.round((totalAchieved / totalTarget) * 100)
      : 0;
    const best = sorted[0];
    const worst = sorted[sorted.length - 1];
    return { totalTarget, totalAchieved, avgPct, best, worst };
  }, [rows, sorted]);

  const rankingData = sorted.map((r) => ({
    name: r.label,
    pct: attainmentPct(r),
    fill: BAND_FILL[performanceBand(attainmentPct(r))],
  }));

  const comparisonData = sorted.map((r) => ({
    label: r.label,
    target: r.target,
    achieved: r.achieved,
  }));

  const chartHeight = Math.min(420, Math.max(280, rankingData.length * 36));

  return (
    <Card className="overflow-hidden border-border/80 bg-card shadow-[0_20px_50px_-32px_rgba(15,23,42,0.28)]">
      <CardHeader className="border-b border-border/60 bg-[linear-gradient(180deg,oklch(0.99_0.006_220),transparent)] pb-4 dark:bg-surface/35 dark:bg-none">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <CardTitle className="display text-lg font-semibold">
              {mode === "district"
                ? "District comparison"
                : "Block / subdivision comparison"}
            </CardTitle>
            <CardDescription className="mt-0.5 text-xs">
              Physical target vs. achievement — colour bands show on-track, attention, and at-risk
            </CardDescription>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Tabs
              value={mode}
              onValueChange={(v) => onModeChange(v as typeof mode)}
            >
              <TabsList className="h-8 rounded-full">
                <TabsTrigger value="district" className="text-xs">
                  Districts
                </TabsTrigger>
                <TabsTrigger value="subdivision" className="text-xs">
                  Blocks
                </TabsTrigger>
              </TabsList>
            </Tabs>

            {mode === "subdivision" ? (
              <Select value={districtFilter} onValueChange={onDistrictFilterChange}>
                <SelectTrigger className="h-8 w-40 rounded-full border-border/80 bg-card text-xs">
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
            ) : null}
          </div>
        </div>

        <div className="mt-4 grid gap-2 sm:grid-cols-3">
          <SummaryPill
            label="State attainment"
            value={`${summary.avgPct}%`}
            sub={`${summary.totalAchieved.toLocaleString("en-IN")} / ${summary.totalTarget.toLocaleString("en-IN")} ha`}
            tone="neutral"
          />
          {summary.best ? (
            <SummaryPill
              label="Leading"
              value={summary.best.label}
              sub={`${attainmentPct(summary.best)}% achieved`}
              tone="up"
            />
          ) : null}
          {summary.worst ? (
            <SummaryPill
              label="Needs push"
              value={summary.worst.label}
              sub={`${attainmentPct(summary.worst)}% achieved`}
              tone="down"
            />
          ) : null}
        </div>
      </CardHeader>
      <CardContent className="grid gap-5 pt-5 xl:grid-cols-2">
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-semibold text-foreground">Attainment ranking</p>
            <PerformanceLegend />
          </div>
          <div className="w-full" style={{ height: chartHeight }}>
          <ChartContainer
            config={{ pct: { label: "Attainment %", color: "#059669" } }}
            className="h-full w-full"
          >
            <BarChart
              data={rankingData}
              layout="vertical"
              margin={{ left: 4, right: 28, top: 4, bottom: 4 }}
            >
              <CartesianGrid horizontal={false} strokeDasharray="3 3" strokeOpacity={0.35} />
              <XAxis
                type="number"
                domain={[0, 100]}
                tickLine={false}
                axisLine={false}
                tick={{ fontSize: 10 }}
                tickFormatter={(v) => `${v}%`}
              />
              <YAxis
                type="category"
                dataKey="name"
                width={mode === "district" ? 72 : 88}
                tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }}
                tickLine={false}
                axisLine={false}
              />
              <ChartTooltip content={<ChartTooltipContent />} />
              <Bar dataKey="pct" radius={[0, 6, 6, 0]} barSize={mode === "district" ? 20 : 14}>
                {rankingData.map((entry) => (
                  <Cell key={entry.name} fill={entry.fill} />
                ))}
              </Bar>
            </BarChart>
          </ChartContainer>
          </div>
        </div>

        <div className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-semibold text-foreground">Target vs. achieved</p>
            <ChartLegend
              items={[
                { label: "Target", color: "#94a3b8", dashed: true },
                { label: "Achieved", color: "#059669" },
              ]}
            />
          </div>
          <ComparisonBarChart
            data={comparisonData}
            className={cn(
              "w-full",
              mode === "subdivision" && rows.length > 10 ? "h-[360px]" : "h-[300px]",
            )}
            colorByPerformance
          />
        </div>
      </CardContent>
    </Card>
  );
}

function SummaryPill({
  label,
  value,
  sub,
  tone,
}: {
  label: string;
  value: string;
  sub: string;
  tone: "up" | "down" | "neutral";
}) {
  const Icon = tone === "up" ? TrendingUp : tone === "down" ? TrendingDown : null;
  const border =
    tone === "up"
      ? "border-emerald-200/80 bg-emerald-50/50 dark:border-emerald-400/35 dark:bg-emerald-500/12"
      : tone === "down"
        ? "border-amber-200/80 bg-amber-50/50 dark:border-amber-400/35 dark:bg-amber-500/12"
        : "border-sky-200/80 bg-sky-50/40 dark:border-sky-400/35 dark:bg-sky-500/12";

  return (
    <div className={cn("rounded-xl border px-3 py-2.5", border)}>
      <p className="text-[10px] font-medium uppercase tracking-wide text-muted-foreground">
        {label}
      </p>
      <p className="mt-0.5 flex items-center gap-1 text-sm font-semibold text-foreground">
        {Icon ? <Icon className="size-3.5 shrink-0 opacity-80" /> : null}
        <span className="truncate">{value}</span>
      </p>
      <p className="mt-0.5 text-[11px] tabular-nums text-muted-foreground">{sub}</p>
    </div>
  );
}