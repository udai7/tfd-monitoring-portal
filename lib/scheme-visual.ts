import type { LucideIcon } from "lucide-react";
import {
  FlaskConical,
  GraduationCap,
  Leaf,
  Mountain,
  Sprout,
  TreePine,
} from "lucide-react";
import { getModuleAccent } from "./module-accent";
import { getModuleIcon } from "./module-icons";
import type { ModuleAccentKey, ModuleIconKey } from "./types";

export type SchemeVisual = {
  stripe: string;
  bg: string;
  border: string;
  icon: string;
  chart: string;
  gradient: string;
  Icon: LucideIcon;
};

export const SCHEME_VISUAL: Record<string, SchemeVisual> = {
  igdc: {
    stripe: "border-l-emerald-500",
    bg: "bg-emerald-100",
    border: "border-emerald-200",
    icon: "text-emerald-800",
    chart: "#059669",
    gradient: "from-emerald-500/15 via-teal-500/5 to-transparent",
    Icon: TreePine,
  },
  "jica-scatform": {
    stripe: "border-l-sky-500",
    bg: "bg-sky-100",
    border: "border-sky-200",
    icon: "text-sky-800",
    chart: "#0284c7",
    gradient: "from-sky-500/15 via-indigo-500/5 to-transparent",
    Icon: Mountain,
  },
  "igdc-creflat": {
    stripe: "border-l-lime-500",
    bg: "bg-lime-100",
    border: "border-lime-200",
    icon: "text-lime-900",
    chart: "#65a30d",
    gradient: "from-lime-500/15 via-emerald-500/5 to-transparent",
    Icon: Sprout,
  },
  tsfa: {
    stripe: "border-l-violet-500",
    bg: "bg-violet-100",
    border: "border-violet-200",
    icon: "text-violet-800",
    chart: "#7c3aed",
    gradient: "from-violet-500/15 via-fuchsia-500/5 to-transparent",
    Icon: GraduationCap,
  },
  panchakarma: {
    stripe: "border-l-amber-500",
    bg: "bg-amber-100",
    border: "border-amber-200",
    icon: "text-amber-900",
    chart: "#d97706",
    gradient: "from-amber-500/15 via-orange-500/5 to-transparent",
    Icon: Leaf,
  },
  tfr: {
    stripe: "border-l-rose-500",
    bg: "bg-rose-100",
    border: "border-rose-200",
    icon: "text-rose-800",
    chart: "#e11d48",
    gradient: "from-rose-500/15 via-pink-500/5 to-transparent",
    Icon: FlaskConical,
  },
};

export function getSchemeVisual(
  id: string,
  accentKey?: ModuleAccentKey,
  iconKey?: ModuleIconKey,
): SchemeVisual {
  const preset = SCHEME_VISUAL[id];
  if (preset && !accentKey && !iconKey) return preset;
  const accent = getModuleAccent(id, accentKey);
  const Icon = iconKey ? getModuleIcon(id, iconKey) : (preset?.Icon ?? getModuleIcon(id));
  return {
    stripe: accent.stripe,
    bg: accent.bg,
    border: accent.border,
    icon: accent.icon,
    chart: accent.chart,
    gradient: accent.gradient,
    Icon,
  };
}

export function schemePhysicalPct(target: number, achieved: number) {
  return target ? Math.round((achieved / target) * 100) : 0;
}

export function schemeFundPct(budget: number, utilised: number) {
  return budget ? Math.round((utilised / budget) * 100) : 0;
}

export function schemeHealthBand(pct: number): "high" | "medium" | "low" {
  if (pct >= 72) return "high";
  if (pct >= 48) return "medium";
  return "low";
}
