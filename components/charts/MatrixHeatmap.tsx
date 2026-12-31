"use client";

import { Fragment, useState } from "react";
import { PerformanceLegend } from "@/components/charts/ChartPanel";
import { cn } from "@/lib/utils";

export function MatrixHeatmap({
  rows,
  cols,
  values,
  max = 100,
  onCellClick,
  className,
  rowLabel = "Row",
  showLegend = true,
}: {
  rows: string[];
  cols: string[];
  values: { row: string; col: string; value: number; hint?: string }[];
  max?: number;
  onCellClick?: (row: string, col: string) => void;
  className?: string;
  rowLabel?: string;
  showLegend?: boolean;
}) {
  const [activeCell, setActiveCell] = useState<{
    row: string;
    col: string;
    value: number;
    hint?: string;
  } | null>(null);

  const lookup = new Map(
    values.map((v) => [`${v.row}::${v.col}`, v] as const),
  );

  function color(v: number) {
    const t = Math.min(1, v / max);
    if (t < 0.4) return "bg-rose-500/20 text-rose-900 border-rose-300";
    if (t < 0.65) return "bg-amber-400/25 text-amber-950 border-amber-300";
    if (t < 0.8) return "bg-sky-500/20 text-sky-950 border-sky-300";
    return "bg-emerald-500/25 text-emerald-950 border-emerald-400";
  }

  return (
    <div className={cn("space-y-3", className)}>
      <div className="overflow-x-auto">
        <div
          className="inline-grid min-w-full gap-1.5 rounded-2xl border border-border/80 bg-muted/35 p-2 shadow-inner"
          style={{
            gridTemplateColumns: `minmax(7.5rem,1fr) repeat(${cols.length}, minmax(4.75rem, 1fr))`,
          }}
        >
          <div className="rounded-lg bg-card px-2.5 py-2 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
            {rowLabel}
          </div>
          {cols.map((c) => (
            <div
              key={c}
              className="rounded-lg bg-card px-1.5 py-2 text-center text-[10px] font-semibold uppercase tracking-wider text-muted-foreground"
            >
              {c}
            </div>
          ))}
          {rows.map((row) => (
            <Fragment key={row}>
              <div className="flex items-center rounded-lg bg-card px-2.5 py-2 text-xs font-semibold text-foreground">
                {row}
              </div>
              {cols.map((col) => {
                const cell = lookup.get(`${row}::${col}`);
                const val = cell?.value ?? 0;
                const isSelected =
                  activeCell?.row === row && activeCell?.col === col;
                return (
                  <button
                    key={`${row}-${col}`}
                    type="button"
                    title={cell?.hint ?? `${row} · ${col}: ${val}%`}
                    onMouseEnter={() =>
                      setActiveCell({ row, col, value: val, hint: cell?.hint })
                    }
                    onClick={() => {
                      setActiveCell({ row, col, value: val, hint: cell?.hint });
                      onCellClick?.(row, col);
                    }}
                    className={cn(
                      "rounded-lg border px-1.5 py-2.5 text-center text-[11px] font-bold tabular-nums shadow-2xs transition hover:scale-[1.03] hover:shadow-md",
                      color(val),
                      isSelected && "ring-2 ring-primary ring-offset-1",
                      onCellClick && "cursor-pointer",
                    )}
                  >
                    {val}%
                  </button>
                );
              })}
            </Fragment>
          ))}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        {activeCell ? (
          <div className="rounded-full border border-border/80 bg-surface/60 px-3 py-1 text-[11px] text-foreground">
            <span className="font-semibold">
              {activeCell.row} · {activeCell.col}: {activeCell.value}%
            </span>
            {activeCell.hint ? (
              <span className="ml-2 text-muted-foreground">
                ({activeCell.hint})
              </span>
            ) : null}
          </div>
        ) : (
          <span className="text-[11px] text-muted-foreground">
            Hover or click any cell to inspect approved, pending, and returned counts.
          </span>
        )}
        {showLegend ? <PerformanceLegend /> : null}
      </div>
    </div>
  );
}