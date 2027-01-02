"use client";

import {
  Bar,
  CartesianGrid,
  Cell,
  ComposedChart,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  Line,
  XAxis,
  YAxis,
} from "@/components/ui/chart";
import { Badge } from "@/components/ui/badge";
import type { SchemeProject } from "@/lib/schemes-data";
import { getSchemeVisual } from "@/lib/scheme-visual";
import type { ModuleAccentKey } from "@/lib/types";
import { cn } from "@/lib/utils";

const MILESTONE_TONE = {
  completed: "bg-emerald-100 text-emerald-900 border-emerald-200",
  in_progress: "bg-sky-100 text-sky-900 border-sky-200",
  delayed: "bg-rose-100 text-rose-900 border-rose-200",
} as const;

export function SchemeComboChart({
  schemes,
}: {
  schemes: {
    id?: string;
    name: string;
    accentKey?: ModuleAccentKey;
    budget: number;
    utilised: number;
    physicalPct: number;
  }[];
}) {
  return (
    <ChartContainer
      config={{
        utilised: { label: "Fund utilised (₹ L)", color: "#0d9488" },
        physicalPct: { label: "Physical %", color: "#7c3aed" },
      }}
      className="h-[300px] w-full"
    >
      <ComposedChart data={schemes} margin={{ left: 0, right: 8, top: 12, bottom: 0 }}>
        <CartesianGrid vertical={false} strokeDasharray="3 3" strokeOpacity={0.35} />
        <XAxis
          dataKey="name"
          tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }}
          interval={0}
          angle={-18}
          textAnchor="end"
          height={48}
        />
        <YAxis yAxisId="left" tick={{ fontSize: 10 }} width={48} />
        <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 10 }} width={36} domain={[0, 100]} />
        <ChartTooltip content={<ChartTooltipContent />} />
        <Bar yAxisId="left" dataKey="utilised" radius={[6, 6, 0, 0]} barSize={22}>
          {schemes.map((s) => {
            const fill = getSchemeVisual(s.id ?? s.name, s.accentKey).chart;
            return <Cell key={s.name} fill={fill} />;
          })}
        </Bar>
        <Line
          yAxisId="right"
          type="monotone"
          dataKey="physicalPct"
          stroke="#7c3aed"
          strokeWidth={2.5}
          dot={{ r: 4, fill: "#7c3aed", strokeWidth: 0 }}
        />
      </ComposedChart>
    </ChartContainer>
  );
}

export function SchemeMilestoneStrip({ project }: { project: SchemeProject }) {
  const visual = getSchemeVisual(project.id, project.accentKey, project.iconKey);

  return (
    <ul className="space-y-2.5">
      {project.milestones.map((m) => (
        <li
          key={m.id}
          className={cn(
            "rounded-xl border border-border/80 bg-surface/30 px-3.5 py-3",
            visual?.stripe,
            "border-l-4",
          )}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-sm font-semibold text-foreground">{m.title}</span>
            <Badge variant="outline" className={cn("text-[10px] capitalize", MILESTONE_TONE[m.status])}>
              {m.status.replace("_", " ")}
            </Badge>
          </div>
          <div className="mt-2.5 h-2 overflow-hidden rounded-full bg-muted/80">
            <div
              className="h-full rounded-full transition-all"
              style={{
                width: `${m.progressPct}%`,
                backgroundColor: visual?.chart ?? "var(--color-primary)",
              }}
            />
          </div>
          <div className="mt-1.5 flex justify-between text-[11px] text-muted-foreground">
            <span>Due {m.due}</span>
            <span className="tabular-nums font-medium text-foreground">{m.progressPct}%</span>
          </div>
        </li>
      ))}
    </ul>
  );
}