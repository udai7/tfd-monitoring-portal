"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  Legend,
  XAxis,
  YAxis,
} from "@/components/ui/chart";
import type { PeriodCompareMode } from "@/lib/analytics";

export function PeriodComparisonChart({
  data,
  mode,
  className,
}: {
  data: { period: string; current: number; previous: number }[];
  mode: PeriodCompareMode;
  className?: string;
}) {
  const currentLabel =
    mode === "mom"
      ? "Current month (FY 26-27)"
      : mode === "qoq"
        ? "Current quarter"
        : "Current FY";
  const previousLabel =
    mode === "mom"
      ? "Same month (FY 25-26)"
      : mode === "qoq"
        ? "Previous quarter"
        : "Previous FY";

  return (
    <ChartContainer
      config={{
        current: { label: currentLabel, color: "#059669" },
        previous: { label: previousLabel, color: "#818cf8" },
      }}
      className={className ?? "h-[300px] w-full"}
    >
      <BarChart data={data} margin={{ left: 4, right: 8, top: 8, bottom: 0 }}>
        <CartesianGrid vertical={false} strokeDasharray="3 3" strokeOpacity={0.35} />
        <XAxis
          dataKey="period"
          tickLine={false}
          axisLine={false}
          tick={{ fontSize: mode === "yoy" ? 9 : 10 }}
          interval={0}
          angle={mode === "mom" ? -35 : 0}
          textAnchor={mode === "mom" ? "end" : "middle"}
          height={mode === "mom" ? 52 : 36}
        />
        <YAxis tickLine={false} axisLine={false} width={40} tick={{ fontSize: 10 }} />
        <ChartTooltip content={<ChartTooltipContent />} />
        <Legend wrapperStyle={{ fontSize: 10 }} />
        <Bar dataKey="previous" fill="#818cf8" radius={[4, 4, 0, 0]} opacity={0.85} />
        <Bar dataKey="current" radius={[4, 4, 0, 0]}>
          {data.map((_, i) => (
            <Cell key={i} fill="#059669" />
          ))}
        </Bar>
      </BarChart>
    </ChartContainer>
  );
}