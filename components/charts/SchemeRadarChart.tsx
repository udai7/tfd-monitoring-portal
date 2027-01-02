"use client";

import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  Legend,
} from "@/components/ui/chart";
import { schemeRadarAxes, type SchemeRadarRow } from "@/lib/analytics";
import {
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
} from "recharts";

const SCHEME_COLORS = [
  "#00e599",
  "#0ea5e9",
  "#a855f7",
  "#f59e0b",
  "#f43f5e",
  "#06b6d4",
  "#65a30d",
  "#4f46e5",
];

/** One row per scheme for overlaid radar; recharts wants wide rows — transform per metric. */
function toRadarChartData(rows: SchemeRadarRow[]) {
  const axes = schemeRadarAxes();
  return axes.map((axis) => {
    const point: Record<string, string | number> = { metric: axis.label };
    for (const row of rows) {
      point[row.scheme] = row[axis.key as keyof SchemeRadarRow] as number;
    }
    return point;
  });
}

export function SchemeRadarChart({
  rows,
  className,
}: {
  rows: SchemeRadarRow[];
  className?: string;
}) {
  const data = toRadarChartData(rows);
  const axes = schemeRadarAxes();
  const config = Object.fromEntries(
    rows.map((r, i) => [
      r.scheme,
      { label: r.scheme, color: SCHEME_COLORS[i % SCHEME_COLORS.length] },
    ]),
  );

  return (
    <div className="grid items-center gap-6 lg:grid-cols-[1.15fr_0.85fr]">
      <ChartContainer config={config} className={className ?? "h-[380px] w-full"}>
        <RadarChart data={data} cx="50%" cy="50%" outerRadius="80%">
          <PolarGrid stroke="var(--border)" />
          <PolarAngleAxis
            dataKey="metric"
            tick={{ fontSize: 11, fill: "var(--muted-foreground)" }}
          />
          <PolarRadiusAxis
            angle={30}
            domain={[0, 100]}
            tick={{ fontSize: 9, fill: "var(--muted-foreground)" }}
            axisLine={false}
          />
          <ChartTooltip content={<ChartTooltipContent />} />
          <Legend wrapperStyle={{ fontSize: 11, paddingTop: 8 }} />
          {rows.map((row, i) => (
            <Radar
              key={row.scheme}
              name={row.scheme}
              dataKey={row.scheme}
              stroke={SCHEME_COLORS[i % SCHEME_COLORS.length]}
              fill={SCHEME_COLORS[i % SCHEME_COLORS.length]}
              fillOpacity={0.16}
              strokeWidth={2.5}
              dot={{ r: 3, fill: SCHEME_COLORS[i % SCHEME_COLORS.length] }}
            />
          ))}
        </RadarChart>
      </ChartContainer>

      <div className="space-y-2 rounded-xl border border-border/70 bg-surface/35 p-4">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
          Axis score matrix (0–100)
        </p>
        <div className="divide-y divide-border/50 text-xs">
          {rows.map((row, i) => (
            <div
              key={row.scheme}
              className="flex items-center justify-between gap-3 py-2.5"
            >
              <div className="flex min-w-0 items-center gap-2">
                <span
                  className="size-2.5 shrink-0 rounded-full"
                  style={{
                    backgroundColor: SCHEME_COLORS[i % SCHEME_COLORS.length],
                  }}
                />
                <span className="truncate font-semibold text-foreground">
                  {row.scheme}
                </span>
              </div>
              <div className="flex shrink-0 items-center gap-3 tabular-nums text-[11px] text-muted-foreground">
                {axes.map((a) => (
                  <span key={a.key} title={a.label}>
                    <span className="text-foreground/90 font-semibold">
                      {row[a.key as keyof SchemeRadarRow]}
                    </span>
                    <span className="ml-0.5 text-[10px]">
                      {a.label.slice(0, 1)}
                    </span>
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}