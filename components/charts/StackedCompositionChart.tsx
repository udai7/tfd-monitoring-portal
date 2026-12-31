"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  Legend,
  XAxis,
  YAxis,
} from "@/components/ui/chart";
import type { CompositionSegment } from "@/lib/analytics";

export function StackedCompositionChart({
  data,
  className,
}: {
  data: {
    label: string;
    segments: CompositionSegment[];
    values: Record<string, number>;
  }[];
  className?: string;
}) {
  const segments = data[0]?.segments ?? [];
  const chartData = data.map((row) => {
    const entry: Record<string, string | number> = { name: row.label };
    for (const seg of segments) {
      entry[seg.key] = row.values[seg.key] ?? 0;
    }
    return entry;
  });

  const config = Object.fromEntries(
    segments.map((s) => [s.key, { label: s.label, color: s.color }]),
  );

  return (
    <ChartContainer
      config={config}
      className={className ?? "h-[320px] w-full"}
    >
      <BarChart data={chartData} margin={{ left: 4, right: 8, top: 8, bottom: 0 }}>
        <CartesianGrid vertical={false} strokeDasharray="3 3" strokeOpacity={0.35} />
        <XAxis
          dataKey="name"
          tickLine={false}
          axisLine={false}
          tick={{ fontSize: 9 }}
          interval={0}
          angle={data.length > 6 ? -28 : 0}
          textAnchor={data.length > 6 ? "end" : "middle"}
          height={data.length > 6 ? 56 : 32}
        />
        <YAxis tickLine={false} axisLine={false} width={44} tick={{ fontSize: 10 }} />
        <ChartTooltip content={<ChartTooltipContent />} />
        <Legend wrapperStyle={{ fontSize: 10 }} />
        {segments.map((seg) => (
          <Bar
            key={seg.key}
            dataKey={seg.key}
            stackId="achieved"
            fill={seg.color}
            radius={seg.key === segments[segments.length - 1]?.key ? [4, 4, 0, 0] : [0, 0, 0, 0]}
          />
        ))}
      </BarChart>
    </ChartContainer>
  );
}