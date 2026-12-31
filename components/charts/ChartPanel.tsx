"use client";

import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function ChartLegend({
  items,
  className,
}: {
  items: { label: string; color: string; dashed?: boolean }[];
  className?: string;
}) {
  return (
    <ul
      className={cn(
        "flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-muted-foreground",
        className,
      )}
    >
      {items.map((item) => (
        <li key={item.label} className="inline-flex items-center gap-1.5">
          <span
            className={cn(
              "size-2.5 shrink-0 rounded-sm",
              item.dashed && "border border-dashed bg-transparent",
            )}
            style={
              item.dashed
                ? { borderColor: item.color }
                : { backgroundColor: item.color }
            }
          />
          {item.label}
        </li>
      ))}
    </ul>
  );
}

export function PerformanceLegend({ className }: { className?: string }) {
  return (
    <ChartLegend
      className={className}
      items={[
        { label: "On track (≥75%)", color: "#059669" },
        { label: "Needs attention (50–74%)", color: "#d97706" },
        { label: "At risk (<50%)", color: "#e11d48" },
      ]}
    />
  );
}

export function ChartPanel({
  title,
  description,
  action,
  legend,
  children,
  className,
  contentClassName,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
  legend?: ReactNode;
  children: ReactNode;
  className?: string;
  contentClassName?: string;
}) {
  return (
    <div
      className={cn(
        "overflow-hidden rounded-2xl border border-border/80 bg-card shadow-[0_20px_50px_-32px_rgba(15,23,42,0.35)]",
        className,
      )}
    >
      <div className="flex flex-col gap-3 border-b border-border/60 bg-[linear-gradient(180deg,oklch(0.99_0.005_250),transparent)] px-5 py-4 dark:bg-surface/35 dark:bg-none sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0 space-y-1">
          <h3 className="display text-base font-semibold text-foreground">{title}</h3>
          {description ? (
            <p className="text-xs leading-relaxed text-muted-foreground">{description}</p>
          ) : null}
          {legend ? <div className="pt-1">{legend}</div> : null}
        </div>
        {action ? <div className="shrink-0">{action}</div> : null}
      </div>
      <div className={cn("p-4 sm:p-5", contentClassName)}>{children}</div>
    </div>
  );
}