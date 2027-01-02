import type { ModuleAccentKey } from "./types";

export type ModuleAccent = {
  key: ModuleAccentKey;
  label: string;
  swatch: string;
  icon: string;
  bg: string;
  border: string;
  soft: string;
  stripe: string;
  barSolid: string;
  tabActive: string;
  chart: string;
  gradient: string;
};

export const ACCENT_BY_KEY: Record<ModuleAccentKey, ModuleAccent> = {
  emerald: {
    key: "emerald",
    label: "Emerald",
    swatch: "bg-emerald-500",
    icon: "text-emerald-700",
    bg: "bg-emerald-100",
    border: "border-emerald-200",
    soft: "bg-emerald-50/80",
    stripe: "border-l-emerald-500",
    barSolid: "bg-emerald-500",
    tabActive: "data-[state=active]:bg-emerald-600 data-[state=active]:text-white",
    chart: "#059669",
    gradient: "from-emerald-500/15 via-teal-500/5 to-transparent",
  },
  lime: {
    key: "lime",
    label: "Lime",
    swatch: "bg-lime-500",
    icon: "text-lime-800",
    bg: "bg-lime-100",
    border: "border-lime-200",
    soft: "bg-lime-50/80",
    stripe: "border-l-lime-500",
    barSolid: "bg-lime-600",
    tabActive: "data-[state=active]:bg-lime-700 data-[state=active]:text-white",
    chart: "#65a30d",
    gradient: "from-lime-500/15 via-emerald-500/5 to-transparent",
  },
  sky: {
    key: "sky",
    label: "Sky",
    swatch: "bg-sky-500",
    icon: "text-sky-700",
    bg: "bg-sky-100",
    border: "border-sky-200",
    soft: "bg-sky-50/80",
    stripe: "border-l-sky-500",
    barSolid: "bg-sky-500",
    tabActive: "data-[state=active]:bg-sky-600 data-[state=active]:text-white",
    chart: "#0284c7",
    gradient: "from-sky-500/15 via-indigo-500/5 to-transparent",
  },
  amber: {
    key: "amber",
    label: "Amber",
    swatch: "bg-amber-500",
    icon: "text-amber-800",
    bg: "bg-amber-100",
    border: "border-amber-200",
    soft: "bg-amber-50/80",
    stripe: "border-l-amber-500",
    barSolid: "bg-amber-500",
    tabActive: "data-[state=active]:bg-amber-600 data-[state=active]:text-white",
    chart: "#d97706",
    gradient: "from-amber-500/15 via-orange-500/5 to-transparent",
  },
  violet: {
    key: "violet",
    label: "Violet",
    swatch: "bg-violet-500",
    icon: "text-violet-700",
    bg: "bg-violet-100",
    border: "border-violet-200",
    soft: "bg-violet-50/80",
    stripe: "border-l-violet-500",
    barSolid: "bg-violet-500",
    tabActive: "data-[state=active]:bg-violet-600 data-[state=active]:text-white",
    chart: "#7c3aed",
    gradient: "from-violet-500/15 via-fuchsia-500/5 to-transparent",
  },
  yellow: {
    key: "yellow",
    label: "Ochre",
    swatch: "bg-yellow-500",
    icon: "text-yellow-800",
    bg: "bg-yellow-100",
    border: "border-yellow-200",
    soft: "bg-yellow-50/80",
    stripe: "border-l-yellow-500",
    barSolid: "bg-yellow-600",
    tabActive: "data-[state=active]:bg-yellow-700 data-[state=active]:text-white",
    chart: "#ca8a04",
    gradient: "from-yellow-500/15 via-amber-500/5 to-transparent",
  },
  indigo: {
    key: "indigo",
    label: "Indigo",
    swatch: "bg-indigo-500",
    icon: "text-indigo-700",
    bg: "bg-indigo-100",
    border: "border-indigo-200",
    soft: "bg-indigo-50/80",
    stripe: "border-l-indigo-500",
    barSolid: "bg-indigo-500",
    tabActive: "data-[state=active]:bg-indigo-600 data-[state=active]:text-white",
    chart: "#4f46e5",
    gradient: "from-indigo-500/15 via-blue-500/5 to-transparent",
  },
  teal: {
    key: "teal",
    label: "Teal",
    swatch: "bg-teal-500",
    icon: "text-teal-700",
    bg: "bg-teal-100",
    border: "border-teal-200",
    soft: "bg-teal-50/80",
    stripe: "border-l-teal-500",
    barSolid: "bg-teal-500",
    tabActive: "data-[state=active]:bg-teal-600 data-[state=active]:text-white",
    chart: "#0d9488",
    gradient: "from-teal-500/15 via-emerald-500/5 to-transparent",
  },
  blue: {
    key: "blue",
    label: "Blue",
    swatch: "bg-blue-500",
    icon: "text-blue-700",
    bg: "bg-blue-100",
    border: "border-blue-200",
    soft: "bg-blue-50/80",
    stripe: "border-l-blue-500",
    barSolid: "bg-blue-500",
    tabActive: "data-[state=active]:bg-blue-600 data-[state=active]:text-white",
    chart: "#2563eb",
    gradient: "from-blue-500/15 via-sky-500/5 to-transparent",
  },
  rose: {
    key: "rose",
    label: "Rose",
    swatch: "bg-rose-500",
    icon: "text-rose-700",
    bg: "bg-rose-100",
    border: "border-rose-200",
    soft: "bg-rose-50/80",
    stripe: "border-l-rose-500",
    barSolid: "bg-rose-500",
    tabActive: "data-[state=active]:bg-rose-600 data-[state=active]:text-white",
    chart: "#e11d48",
    gradient: "from-rose-500/15 via-pink-500/5 to-transparent",
  },
  slate: {
    key: "slate",
    label: "Slate",
    swatch: "bg-slate-500",
    icon: "text-slate-700",
    bg: "bg-slate-100",
    border: "border-slate-200",
    soft: "bg-slate-50/80",
    stripe: "border-l-slate-500",
    barSolid: "bg-slate-500",
    tabActive: "data-[state=active]:bg-slate-600 data-[state=active]:text-white",
    chart: "#475569",
    gradient: "from-slate-500/15 via-slate-400/5 to-transparent",
  },
};

export const MODULE_ACCENT_OPTIONS = Object.values(ACCENT_BY_KEY);

const DEFAULT_MODULE_ACCENT_KEY: Record<string, ModuleAccentKey> = {
  plantation: "emerald",
  nursery: "lime",
  smc: "sky",
  protection: "amber",
  wildlife: "violet",
  revenue: "yellow",
  training: "indigo",
  parks: "teal",
  schemes: "blue",
  admin: "slate",
};

const FALLBACK_KEYS: ModuleAccentKey[] = [
  "teal",
  "emerald",
  "sky",
  "violet",
  "amber",
  "indigo",
  "rose",
  "lime",
  "blue",
];

function hashKey(id: string): ModuleAccentKey {
  let h = 0;
  for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) | 0;
  return FALLBACK_KEYS[Math.abs(h) % FALLBACK_KEYS.length]!;
}

export const MODULE_ACCENT: Record<string, ModuleAccent> = Object.fromEntries(
  Object.entries(DEFAULT_MODULE_ACCENT_KEY).map(([id, key]) => [
    id,
    ACCENT_BY_KEY[key],
  ]),
);

const METRIC_DOTS = [
  "bg-emerald-500",
  "bg-sky-500",
  "bg-violet-500",
  "bg-amber-500",
] as const;

export function getModuleAccent(
  idOrKey: string,
  accentKey?: ModuleAccentKey,
): ModuleAccent {
  if (accentKey && ACCENT_BY_KEY[accentKey]) return ACCENT_BY_KEY[accentKey];
  if (ACCENT_BY_KEY[idOrKey as ModuleAccentKey]) {
    return ACCENT_BY_KEY[idOrKey as ModuleAccentKey];
  }
  const mapped = DEFAULT_MODULE_ACCENT_KEY[idOrKey];
  if (mapped) return ACCENT_BY_KEY[mapped];
  return ACCENT_BY_KEY[hashKey(idOrKey || "emerald")];
}

export function metricDotClass(index: number) {
  return METRIC_DOTS[index % METRIC_DOTS.length];
}
