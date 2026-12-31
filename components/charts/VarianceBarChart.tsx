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
import { LabelList, ReferenceLine } from "recharts";

export function VarianceBarChart({
  data,
  className,
}: {
  data: { label: string; variance: number }[];
  className?: string;
}) {
  return (
    <ChartContainer
      config={{ variance: { label: "Variance (Achieved − Target)", color: "#059669" } }}
      className={className ?? "h-[300px] w-full"}
    >
      <BarChart data={data} layout="vertical" margin={{ left: 8, right: 32, top: 8, bottom: 0 }}>
        <CartesianGrid horizontal={false} strokeDasharray="3 3" strokeOpacity={0.45} />
        <XAxis type="number" tickLine={false} axisLine={false} tick={{ fontSize: 10 }} />
        <YAxis
          type="category"
          dataKey="label"
          width={80}
          tickLine={false}
          axisLine={false}
          tick={{ fontSize: 10 }}
        />
        <ReferenceLine x={0} stroke="#64748b" strokeDasharray="3 3" />
        <ChartTooltip content={<ChartTooltipContent />} />
        <Bar dataKey="variance" radius={[4, 4, 4, 4]} barSize={data.length > 10 ? 12 : 18}>
          {data.map((entry) => (
            <Cell
              key={entry.label}
              fill={entry.variance >= 0 ? "#059669" : "#e11d48"}
            />
          ))}
          <LabelList
            dataKey="variance"
            position="right"
            formatter={(val) => {
              const num = Number(val ?? 0);
              return num > 0 ? `+${num}` : `${num}`;
            }}
            className="fill-foreground text-[10px] font-semibold tabular-nums"
          />
        </Bar>
      </BarChart>
    </ChartContainer>
  );
}