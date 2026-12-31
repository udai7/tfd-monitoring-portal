"use client";

import { Area, AreaChart, ChartContainer } from "@/components/ui/chart";
import { cn } from "@/lib/utils";

export function Sparkline({
  data,
  color = "#059669",
  className,
  height = 36,
}: {
  data: number[];
  color?: string;
  className?: string;
  height?: number;
}) {
  if (!data.length) return null;
  const chartData = data.map((value, i) => ({ i, value }));
  const id = `spark-${color.replace("#", "")}`;

  return (
    <div className={cn("w-full", className)} style={{ height }}>
    <ChartContainer
      config={{ value: { label: "Trend", color } }}
      className="h-full w-full"
    >
      <AreaChart data={chartData} margin={{ top: 2, right: 0, left: 0, bottom: 0 }}>
        <defs>
          <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity={0.35} />
            <stop offset="100%" stopColor={color} stopOpacity={0} />
          </linearGradient>
        </defs>
        <Area
          type="monotone"
          dataKey="value"
          stroke={color}
          strokeWidth={1.5}
          fill={`url(#${id})`}
          dot={false}
          isAnimationActive={false}
        />
      </AreaChart>
    </ChartContainer>
    </div>
  );
}