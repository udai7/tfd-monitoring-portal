"use client";

import Link from "next/link";
import {
  Bar,
  BarChart,
  Cell,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  Pie,
  PieChart,
  XAxis,
  YAxis,
} from "@/components/ui/chart";
import { ChartLegend } from "@/components/charts/ChartPanel";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { clearanceFunnelForChart, statusBreakdownForChart } from "@/lib/analytics";
import { FUNNEL_COLORS } from "@/lib/chart-theme";
import { statusLabel } from "@/lib/submissions";
import type { Submission, SubmissionStatus } from "@/lib/types";
import { cn } from "@/lib/utils";
import { GitBranch } from "lucide-react";

const STATUS_COLORS: Record<string, string> = {
  approved: "#059669",
  pending: "#0284c7",
  resubmitted: "#7c3aed",
  returned: "#ea580c",
  rejected: "#e11d48",
  nil: "#0d9488",
  not_submitted: "#94a3b8",
};

export function CycleComplianceCard({
  submissions,
  compliancePct,
  trackedCount,
  filedCount,
  chainTiers,
}: {
  submissions: Submission[];
  compliancePct: number;
  trackedCount: number;
  filedCount: number;
  chainTiers: { label: string; count: number }[];
}) {
  const donut = statusBreakdownForChart(submissions);
  const funnel = clearanceFunnelForChart(submissions);
  const donutTotal = donut.reduce((a, d) => a + d.value, 0);

  const tierTopBorder = [
    "border-t-sky-500",
    "border-t-indigo-500",
    "border-t-violet-500",
    "border-t-amber-500",
    "border-t-rose-500",
    "border-t-emerald-600",
  ];

  return (
    <Card className="overflow-hidden border-border/80 bg-card shadow-[0_20px_50px_-32px_rgba(15,23,42,0.28)]">
      <CardHeader className="border-b border-border/60 bg-[linear-gradient(180deg,oklch(0.99_0.008_152),transparent)] pb-4 dark:bg-surface/35 dark:bg-none">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <CardTitle className="display text-lg font-semibold">
              Cycle compliance & clearance
            </CardTitle>
            <CardDescription className="mt-0.5 text-xs">
              Status mix and 5-tier pipeline for {trackedCount} tracked returns ({filedCount}{" "}
              filed this cycle)
            </CardDescription>
          </div>
          <div className="flex items-center gap-2">
            <span className="rounded-full border border-emerald-200/80 bg-emerald-50/70 px-3 py-1 text-xs font-semibold tabular-nums text-emerald-800">
              {compliancePct}% active coverage
            </span>
            <Link
              href="/app/approvals"
              className="text-xs font-semibold text-primary hover:underline"
            >
              Open queue →
            </Link>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-6 pt-5">
        <div className="grid gap-5 lg:grid-cols-2">
          <div className="rounded-2xl border border-border/70 bg-surface/25 p-4">
            <p className="text-xs font-semibold text-foreground">Submission status mix</p>
            <p className="mt-0.5 text-[11px] text-muted-foreground">
              Share of returns by clearance outcome
            </p>
            <div className="mt-3 grid gap-3 sm:grid-cols-[1fr_1.1fr] sm:items-center">
              <div className="relative mx-auto w-full max-w-[220px]">
              <ChartContainer
                config={Object.fromEntries(
                  donut.map((d) => [
                    d.status,
                    {
                      label: statusLabel(d.status as SubmissionStatus),
                      color: STATUS_COLORS[d.status] ?? "#64748b",
                    },
                  ]),
                )}
                className="h-[200px] w-full"
              >
                <PieChart>
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Pie
                    data={donut}
                    dataKey="value"
                    nameKey="status"
                    innerRadius={52}
                    outerRadius={78}
                    paddingAngle={2}
                    strokeWidth={2}
                    stroke="hsl(var(--card))"
                  >
                    {donut.map((d) => (
                      <Cell key={d.status} fill={STATUS_COLORS[d.status] ?? "#64748b"} />
                    ))}
                  </Pie>
                </PieChart>
              </ChartContainer>
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                <span className="display text-xl font-semibold tabular-nums text-foreground">
                  {donutTotal}
                </span>
                <span className="text-[10px] text-muted-foreground">returns</span>
              </div>
              </div>
              <ul className="grid grid-cols-2 gap-2 text-[11px] sm:grid-cols-1">
                {donut.map((d) => {
                  const pct = Math.round((d.value / donutTotal) * 100);
                  return (
                    <li
                      key={d.status}
                      className="flex items-center justify-between gap-2 rounded-lg border border-border/60 bg-card/80 px-2.5 py-1.5"
                    >
                      <span className="inline-flex min-w-0 items-center gap-1.5">
                        <span
                          className="size-2 shrink-0 rounded-full"
                          style={{ backgroundColor: STATUS_COLORS[d.status] }}
                        />
                        <span className="truncate capitalize">
                          {statusLabel(d.status as SubmissionStatus)}
                        </span>
                      </span>
                      <span className="shrink-0 tabular-nums font-semibold text-foreground">
                        {d.value}{" "}
                        <span className="font-normal text-muted-foreground">({pct}%)</span>
                      </span>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>

          <div className="rounded-2xl border border-border/70 bg-surface/25 p-4">
            <p className="text-xs font-semibold text-foreground">Clearance funnel</p>
            <p className="mt-0.5 text-[11px] text-muted-foreground">
              Volume at each sequential tier (June cycle)
            </p>
            <ChartContainer
              config={{ value: { label: "Returns", color: "#0d9488" } }}
              className="mt-3 h-[220px] w-full"
            >
              <BarChart data={funnel} layout="vertical" margin={{ left: 4, right: 16, top: 4 }}>
                <XAxis type="number" hide />
                <YAxis
                  type="category"
                  dataKey="label"
                  width={108}
                  tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }}
                  tickLine={false}
                  axisLine={false}
                />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Bar dataKey="value" radius={[0, 8, 8, 0]} barSize={22}>
                  {funnel.map((_, i) => (
                    <Cell key={i} fill={FUNNEL_COLORS[i % FUNNEL_COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ChartContainer>
            <ChartLegend
              className="mt-1 justify-center"
              items={funnel.map((f, i) => ({
                label: f.label.replace(" cleared", "").replace(" submitted", "").replace(" approved", ""),
                color: FUNNEL_COLORS[i % FUNNEL_COLORS.length]!,
              }))}
            />
          </div>
        </div>

        <div>
          <p className="mb-3 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground/80">
            <GitBranch className="size-3.5 text-primary" />
            Your jurisdiction — queue by tier
          </p>
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
            {chainTiers.map((tier, i) => {
              const share = trackedCount
                ? Math.round((tier.count / trackedCount) * 100)
                : 0;
              return (
                <div
                  key={tier.label}
                  className={cn(
                    "rounded-xl border border-border/80 border-t-4 bg-gradient-to-b from-surface/60 to-card px-3 py-3 text-center shadow-2xs",
                    tierTopBorder[i % tierTopBorder.length],
                  )}
                >
                  <p className="display text-xl font-semibold tabular-nums text-foreground">
                    {tier.count}
                  </p>
                  <p className="mt-0.5 text-xs font-medium text-foreground">{tier.label}</p>
                  <p className="mt-0.5 text-[10px] tabular-nums text-muted-foreground">
                    {share}% in scope
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}