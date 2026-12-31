"use client";

import {
  Area,
  AreaChart,
  CartesianGrid,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  Legend,
  XAxis,
  YAxis,
} from "@/components/ui/chart";

export function TrendComparisonChart({
  data,
  className,
}: {
  data: { month: string; current: number; previous: number }[];
  className?: string;
}) {
  return (
    <ChartContainer
      config={{
        current: { label: "FY 2026-27", color: "#059669" },
        previous: { label: "FY 2025-26", color: "#6366f1" },
      }}
      className={className ?? "h-[270px] w-full"}
    >
      <AreaChart data={data} margin={{ left: 4, right: 12, top: 12, bottom: 0 }}>
        <defs>
          <linearGradient id="trendCurrent" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#059669" stopOpacity={0.35} />
            <stop offset="95%" stopColor="#059669" stopOpacity={0.03} />
          </linearGradient>
          <linearGradient id="trendPrevious" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#6366f1" stopOpacity={0.28} />
            <stop offset="95%" stopColor="#6366f1" stopOpacity={0.02} />
          </linearGradient>
        </defs>
        <CartesianGrid vertical={false} strokeDasharray="3 3" strokeOpacity={0.45} />
        <XAxis dataKey="month" tickLine={false} axisLine={false} tick={{ fontSize: 11 }} />
        <YAxis tickLine={false} axisLine={false} width={38} tick={{ fontSize: 10 }} />
        <ChartTooltip content={<ChartTooltipContent />} />
        <Legend wrapperStyle={{ fontSize: 11, paddingTop: 6 }} />
        <Area
          type="monotone"
          dataKey="previous"
          name="FY 2025-26"
          stroke="#6366f1"
          fill="url(#trendPrevious)"
          strokeWidth={2.25}
          dot={{ r: 3, fill: "#6366f1", strokeWidth: 0 }}
          activeDot={{ r: 5 }}
        />
        <Area
          type="monotone"
          dataKey="current"
          name="FY 2026-27"
          stroke="#059669"
          fill="url(#trendCurrent)"
          strokeWidth={2.5}
          dot={{ r: 3.5, fill: "#059669", strokeWidth: 0 }}
          activeDot={{ r: 5.5 }}
        />
      </AreaChart>
    </ChartContainer>
  );
}