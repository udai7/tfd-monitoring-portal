"use client";

import * as React from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ComposedChart,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { cn } from "@/lib/utils";

export type ChartConfig = Record<
  string,
  {
    label?: React.ReactNode;
    color?: string;
  }
>;

const ChartContext = React.createContext<{ config: ChartConfig } | null>(null);

function useChart() {
  const ctx = React.useContext(ChartContext);
  if (!ctx) throw new Error("useChart must be used within ChartContainer");
  return ctx;
}

export function ChartContainer({
  id,
  className,
  children,
  config,
}: {
  id?: string;
  className?: string;
  config: ChartConfig;
  children: React.ReactNode;
}) {
  const uid = React.useId();
  const chartId = id ?? `chart-${uid.replace(/:/g, "")}`;

  return (
    <ChartContext.Provider value={{ config }}>
      <div
        data-chart={chartId}
        className={cn(
          "flex w-full justify-center text-xs [&_.recharts-cartesian-axis-tick_text]:fill-muted-foreground",
          className,
        )}
      >
        <ResponsiveContainer width="100%" height="100%">
          {children}
        </ResponsiveContainer>
      </div>
    </ChartContext.Provider>
  );
}

export function ChartTooltip(
  props: React.ComponentProps<typeof Tooltip>,
) {
  return (
    <Tooltip
      cursor={{ stroke: "var(--border)", strokeWidth: 1 }}
      {...props}
    />
  );
}

export function ChartTooltipContent({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: Array<{ name?: string; value?: number; color?: string; dataKey?: string }>;
  label?: string;
}) {
  const { config } = useChart();
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg border border-border bg-card px-3 py-2 shadow-md">
      {label ? <p className="mb-1.5 font-medium text-foreground">{label}</p> : null}
      <ul className="space-y-1">
        {payload.map((item) => {
          const key = String(item.dataKey ?? item.name);
          const entry = config[key];
          return (
            <li key={key} className="flex items-center gap-2 text-muted-foreground">
              <span
                className="size-2 rounded-full"
                style={{ background: item.color ?? entry?.color }}
              />
              <span>{entry?.label ?? item.name}:</span>
              <span className="font-medium tabular-nums text-foreground">
                {typeof item.value === "number"
                  ? item.value.toLocaleString("en-IN", { maximumFractionDigits: 2 })
                  : item.value}
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ComposedChart,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  XAxis,
  YAxis,
};