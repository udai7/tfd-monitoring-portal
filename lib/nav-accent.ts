export type NavAccent = {
  iconBg: string;
  iconBorder: string;
  icon: string;
  stripe: string;
  activeBg: string;
  activeRing: string;
};

export const WORKSPACE_NAV_ACCENT: Record<string, NavAccent> = {
  "/app": {
    iconBg: "bg-emerald-100",
    iconBorder: "border-emerald-200",
    icon: "text-emerald-700",
    stripe: "border-l-emerald-500",
    activeBg: "bg-emerald-50/90",
    activeRing: "ring-emerald-200/80",
  },
  "/app/approvals": {
    iconBg: "bg-sky-100",
    iconBorder: "border-sky-200",
    icon: "text-sky-700",
    stripe: "border-l-sky-500",
    activeBg: "bg-sky-50/90",
    activeRing: "ring-sky-200/80",
  },
  "/app/schemes": {
    iconBg: "bg-lime-100",
    iconBorder: "border-lime-200",
    icon: "text-lime-800",
    stripe: "border-l-lime-500",
    activeBg: "bg-lime-50/90",
    activeRing: "ring-lime-200/80",
  },
  "/app/modules": {
    iconBg: "bg-teal-100",
    iconBorder: "border-teal-200",
    icon: "text-teal-700",
    stripe: "border-l-teal-500",
    activeBg: "bg-teal-50/90",
    activeRing: "ring-teal-200/80",
  },
  "/app/reports": {
    iconBg: "bg-violet-100",
    iconBorder: "border-violet-200",
    icon: "text-violet-700",
    stripe: "border-l-violet-500",
    activeBg: "bg-violet-50/90",
    activeRing: "ring-violet-200/80",
  },
  "/app/documents": {
    iconBg: "bg-amber-100",
    iconBorder: "border-amber-200",
    icon: "text-amber-800",
    stripe: "border-l-amber-500",
    activeBg: "bg-amber-50/90",
    activeRing: "ring-amber-200/80",
  },
  "/app/notifications": {
    iconBg: "bg-rose-100",
    iconBorder: "border-rose-200",
    icon: "text-rose-700",
    stripe: "border-l-rose-500",
    activeBg: "bg-rose-50/90",
    activeRing: "ring-rose-200/80",
  },
  "/app/audit-log": {
    iconBg: "bg-indigo-100",
    iconBorder: "border-indigo-200",
    icon: "text-indigo-700",
    stripe: "border-l-indigo-500",
    activeBg: "bg-indigo-50/90",
    activeRing: "ring-indigo-200/80",
  },
};

export function getNavAccent(href: string): NavAccent {
  return WORKSPACE_NAV_ACCENT[href] ?? WORKSPACE_NAV_ACCENT["/app"]!;
}
