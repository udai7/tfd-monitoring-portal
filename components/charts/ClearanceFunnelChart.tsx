"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  Pie,
  PieChart,
  XAxis,
  YAxis,
} from "@/components/ui/chart";
import { LabelList } from "recharts";
import { clearanceFunnel, statusDonut } from "@/lib/analytics";
import { FUNNEL_COLORS } from "@/lib/chart-theme";
import type { Submission } from "@/lib/types";

const STATUS_COLORS: Record<string, string> = {
  approved: "#059669",
  pending: "#0284c7",
  resubmitted: "#7c3aed",
  returned: "#d97706",
  rejected: "#e11d48",
  nil: "#14b8a6",
  not_submitted: "#94a3b8",
};

const STATUS_LABELS: Record<string, string> = {
  approved: "Approved",
  pending: "Pending",
  resubmitted: "Resubmitted",
  returned: "Returned",
  rejected: "Rejected",
  nil: "Nil return",
  not_submitted: "Not submitted",
};

export function ClearanceFunnelChart({
  submissions,
  chartHeightClass = "h-[230px]",
}: {
  submissions?: Submission[];
  chartHeightClass?: string;
}) {
  const funnel = clearanceFunnel(submissions);
  const donut = statusDonut(submissions);

  return (
    <div className="space-y-4">
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="space-y-2">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
            Clearance stage volume
          </p>
          <ChartContainer
            config={{ value: { label: "Submissions", color: "#059669" } }}
            className={`${chartHeightClass} w-full`}
          >
            <BarChart data={funnel} layout="vertical" margin={{ left: 4, right: 28 }}>
              <CartesianGrid horizontal={false} strokeDasharray="3 3" strokeOpacity={0.45} />
              <XAxis type="number" hide />
              <YAxis
                type="category"
                dataKey="label"
                width={96}
                tick={{ fontSize: 10 }}
                tickLine={false}
                axisLine={false}
              />
              <ChartTooltip content={<ChartTooltipContent />} />
              <Bar dataKey="value" radius={[0, 6, 6, 0]} barSize={18}>
                {funnel.map((_, i) => (
                  <Cell key={i} fill={FUNNEL_COLORS[i % FUNNEL_COLORS.length]} />
                ))}
                <LabelList
                  dataKey="value"
                  position="right"
                  className="fill-foreground text-[10px] font-semibold tabular-nums"
                />
              </Bar>
            </BarChart>
          </ChartContainer>
        </div>

        <div className="space-y-2">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
            Submission status mix
          </p>
          <ChartContainer
            config={Object.fromEntries(
              donut.map((d) => [
                d.status,
                {
                  label: STATUS_LABELS[d.status] ?? d.status,
                  color: STATUS_COLORS[d.status] ?? "#94a3b8",
                },
              ]),
            )}
            className={`${chartHeightClass} w-full`}
          >
            <PieChart>
              <ChartTooltip content={<ChartTooltipContent />} />
              <Pie
                data={donut}
                dataKey="value"
                nameKey="status"
                innerRadius={48}
                outerRadius={76}
                paddingAngle={3}
                strokeWidth={2}
                stroke="hsl(var(--card))"
              >
                {donut.map((d) => (
                  <Cell
                    key={d.status}
                    fill={STATUS_COLORS[d.status] ?? "#94a3b8"}
                  />
                ))}
              </Pie>
            </PieChart>
          </ChartContainer>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 border-t border-border/60 pt-3 text-[11px] text-muted-foreground">
        {donut.map((d) => (
          <span key={d.status} className="inline-flex items-center gap-1.5">
            <span
              className="size-2.5 rounded-sm"
              style={{ backgroundColor: STATUS_COLORS[d.status] ?? "#94a3b8" }}
            />
            <span>{STATUS_LABELS[d.status] ?? d.status}</span>
            <span className="font-semibold tabular-nums text-foreground">
              ({d.value})
            </span>
          </span>
        ))}
      </div>
    </div>
  );
}