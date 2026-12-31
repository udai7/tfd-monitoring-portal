/** Shared visual language for charts (performance bands + district palette). */

export type PerformanceBand = "high" | "medium" | "low";

export function performanceBand(pct: number): PerformanceBand {
  if (pct >= 75) return "high";
  if (pct >= 50) return "medium";
  return "low";
}

export const BAND_FILL: Record<PerformanceBand, string> = {
  high: "#059669",
  medium: "#d97706",
  low: "#e11d48",
};

export const BAND_BG: Record<PerformanceBand, string> = {
  high: "bg-emerald-100 text-emerald-900 border-emerald-200",
  medium: "bg-amber-100 text-amber-950 border-amber-200",
  low: "bg-rose-100 text-rose-900 border-rose-200",
};

export const BAND_LABEL: Record<PerformanceBand, string> = {
  high: "On track",
  medium: "Needs attention",
  low: "At risk",
};

export const DISTRICT_BAR_COLORS = [
  "#0d9488",
  "#0284c7",
  "#7c3aed",
  "#c026d3",
  "#ea580c",
  "#ca8a04",
  "#16a34a",
  "#dc2626",
] as const;

export const CHART_TARGET = "#94a3b8";
export const CHART_TARGET_FILL = "oklch(0.72 0.02 250 / 0.35)";

export const MODULE_HEAT_COLORS: Record<string, string> = {
  Plantation: "#059669",
  Nursery: "#65a30d",
  SMC: "#0284c7",
  Protection: "#7c3aed",
  Wildlife: "#c026d3",
  Revenue: "#ca8a04",
  Training: "#ea580c",
  Parks: "#0d9488",
};

export const FUNNEL_COLORS = [
  "#0369a1",
  "#0d9488",
  "#7c3aed",
  "#d97706",
  "#059669",
] as const;