import type { ModuleId } from "./types";

export type ModuleAccent = {
  icon: string;
  bg: string;
  border: string;
  soft: string;
  stripe: string;
  barSolid: string;
  tabActive: string;
};

export const MODULE_ACCENT: Record<ModuleId, ModuleAccent> = {
  plantation: {
    icon: "text-emerald-700",
    bg: "bg-emerald-100",
    border: "border-emerald-200",
    soft: "bg-emerald-50/80",
    stripe: "border-l-emerald-500",
    barSolid: "bg-emerald-500",
    tabActive:
      "data-[state=active]:bg-emerald-600 data-[state=active]:text-white",
  },
  nursery: {
    icon: "text-lime-800",
    bg: "bg-lime-100",
    border: "border-lime-200",
    soft: "bg-lime-50/80",
    stripe: "border-l-lime-500",
    barSolid: "bg-lime-600",
    tabActive: "data-[state=active]:bg-lime-700 data-[state=active]:text-white",
  },
  smc: {
    icon: "text-sky-700",
    bg: "bg-sky-100",
    border: "border-sky-200",
    soft: "bg-sky-50/80",
    stripe: "border-l-sky-500",
    barSolid: "bg-sky-500",
    tabActive: "data-[state=active]:bg-sky-600 data-[state=active]:text-white",
  },
  protection: {
    icon: "text-amber-800",
    bg: "bg-amber-100",
    border: "border-amber-200",
    soft: "bg-amber-50/80",
    stripe: "border-l-amber-500",
    barSolid: "bg-amber-500",
    tabActive:
      "data-[state=active]:bg-amber-600 data-[state=active]:text-white",
  },
  wildlife: {
    icon: "text-violet-700",
    bg: "bg-violet-100",
    border: "border-violet-200",
    soft: "bg-violet-50/80",
    stripe: "border-l-violet-500",
    barSolid: "bg-violet-500",
    tabActive:
      "data-[state=active]:bg-violet-600 data-[state=active]:text-white",
  },
  revenue: {
    icon: "text-yellow-800",
    bg: "bg-yellow-100",
    border: "border-yellow-200",
    soft: "bg-yellow-50/80",
    stripe: "border-l-yellow-500",
    barSolid: "bg-yellow-600",
    tabActive:
      "data-[state=active]:bg-yellow-700 data-[state=active]:text-white",
  },
  training: {
    icon: "text-indigo-700",
    bg: "bg-indigo-100",
    border: "border-indigo-200",
    soft: "bg-indigo-50/80",
    stripe: "border-l-indigo-500",
    barSolid: "bg-indigo-500",
    tabActive:
      "data-[state=active]:bg-indigo-600 data-[state=active]:text-white",
  },
  parks: {
    icon: "text-teal-700",
    bg: "bg-teal-100",
    border: "border-teal-200",
    soft: "bg-teal-50/80",
    stripe: "border-l-teal-500",
    barSolid: "bg-teal-500",
    tabActive: "data-[state=active]:bg-teal-600 data-[state=active]:text-white",
  },
  schemes: {
    icon: "text-blue-700",
    bg: "bg-blue-100",
    border: "border-blue-200",
    soft: "bg-blue-50/80",
    stripe: "border-l-blue-500",
    barSolid: "bg-blue-500",
    tabActive: "data-[state=active]:bg-blue-600 data-[state=active]:text-white",
  },
  admin: {
    icon: "text-slate-700",
    bg: "bg-slate-100",
    border: "border-slate-200",
    soft: "bg-slate-50/80",
    stripe: "border-l-slate-500",
    barSolid: "bg-slate-500",
    tabActive:
      "data-[state=active]:bg-slate-600 data-[state=active]:text-white",
  },
};

const METRIC_DOTS = [
  "bg-emerald-500",
  "bg-sky-500",
  "bg-violet-500",
  "bg-amber-500",
] as const;

export function getModuleAccent(id: string): ModuleAccent {
  return MODULE_ACCENT[id as ModuleId] ?? MODULE_ACCENT.plantation;
}

export function metricDotClass(index: number) {
  return METRIC_DOTS[index % METRIC_DOTS.length];
}