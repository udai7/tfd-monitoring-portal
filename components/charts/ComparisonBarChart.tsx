"use client";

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
import { LabelList } from "recharts";
import {
  BAND_FILL,
  CHART_TARGET,
  DISTRICT_BAR_COLORS,
  performanceBand,
} from "@/lib/chart-theme";

export function ComparisonBarChart({
  data,
  className,
  colorByPerformance = true,
  showPctLabels = true,
}: {
  data: { label: string; target: number; achieved: number }[];
  className?: string;
  /** When false, cycles district palette instead of performance bands. */
  colorByPerformance?: boolean;
  showPctLabels?: boolean;
}) {
  const chartData = data.map((d, i) => ({
    name: d.label,
    target: d.target,
    achieved: d.achieved,
    pct: d.target ? Math.round((d.achieved / d.target) * 100) : 0,
    fill: colorByPerformance
      ? BAND_FILL[performanceBand(d.target ? (d.achieved / d.target) * 100 : 0)]
      : DISTRICT_BAR_COLORS[i % DISTRICT_BAR_COLORS.length],
  }));

  return (
    <ChartContainer
      config={{
        target: { label: "Target", color: CHART_TARGET },
        achieved: { label: "Achieved", color: "var(--color-chart-1)" },
      }}
      className={className ?? "h-[300px] w-full"}
    >
      <BarChart data={chartData} margin={{ left: 4, right: 8, top: 20, bottom: 0 }}>
        <CartesianGrid vertical={false} strokeDasharray="3 3" strokeOpacity={0.4} />
        <XAxis
          dataKey="name"
          tickLine={false}
          axisLine={false}
          tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }}
          interval={0}
          angle={data.length > 6 ? -28 : 0}
          textAnchor={data.length > 6 ? "end" : "middle"}
          height={data.length > 6 ? 52 : 32}
        />
        <YAxis
          tickLine={false}
          axisLine={false}
          width={44}
          tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }}
        />
        <ChartTooltip content={<ChartTooltipContent />} />
        <Bar
          dataKey="target"
          fill={CHART_TARGET}
          radius={[6, 6, 0, 0]}
          opacity={0.35}
          barSize={data.length > 8 ? 14 : 18}
        />
        <Bar
          dataKey="achieved"
          radius={[6, 6, 0, 0]}
          barSize={data.length > 8 ? 14 : 18}
        >
          {chartData.map((entry) => (
            <Cell key={entry.name} fill={entry.fill} />
          ))}
          {showPctLabels ? (
            <LabelList
              dataKey="pct"
              position="top"
              formatter={(label) => `${label}%`}
              className="fill-foreground text-[10px] font-semibold"
            />
          ) : null}
        </Bar>
      </BarChart>
    </ChartContainer>
  );
}