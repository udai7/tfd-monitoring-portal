export const JURISDICTION_TIER_ACCENT: Record<
  string,
  { dot: string; iconBg: string; iconBorder: string; icon: string }
> = {
  State: {
    dot: "bg-emerald-500",
    iconBg: "bg-emerald-100",
    iconBorder: "border-emerald-200",
    icon: "text-emerald-700",
  },
  District: {
    dot: "bg-sky-500",
    iconBg: "bg-sky-100",
    iconBorder: "border-sky-200",
    icon: "text-sky-700",
  },
  Subdivision: {
    dot: "bg-violet-500",
    iconBg: "bg-violet-100",
    iconBorder: "border-violet-200",
    icon: "text-violet-700",
  },
  Range: {
    dot: "bg-amber-500",
    iconBg: "bg-amber-100",
    iconBorder: "border-amber-200",
    icon: "text-amber-800",
  },
  Beat: {
    dot: "bg-lime-500",
    iconBg: "bg-lime-100",
    iconBorder: "border-lime-200",
    icon: "text-lime-800",
  },
};

export function getJurisdictionTierAccent(tier: string) {
  return (
    JURISDICTION_TIER_ACCENT[tier] ?? {
      dot: "bg-slate-400",
      iconBg: "bg-slate-100",
      iconBorder: "border-slate-200",
      icon: "text-slate-600",
    }
  );
}