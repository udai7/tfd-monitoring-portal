import type { Role } from "@/lib/types";

export type RoleAccent = {
  badge: string;
  stripe: string;
  avatar: string;
  iconBg: string;
  iconBorder: string;
  icon: string;
};

export const ROLE_ACCENT: Record<Role, RoleAccent> = {
  beat: {
    badge: "border-lime-200 bg-lime-50 text-lime-900",
    stripe: "border-l-lime-500",
    avatar: "border-lime-300 bg-gradient-to-br from-lime-100 to-emerald-50 text-lime-800",
    iconBg: "bg-lime-100",
    iconBorder: "border-lime-200",
    icon: "text-lime-800",
  },
  range: {
    badge: "border-sky-200 bg-sky-50 text-sky-800",
    stripe: "border-l-sky-500",
    avatar: "border-sky-300 bg-gradient-to-br from-sky-100 to-emerald-50 text-sky-800",
    iconBg: "bg-sky-100",
    iconBorder: "border-sky-200",
    icon: "text-sky-700",
  },
  sdfo: {
    badge: "border-violet-200 bg-violet-50 text-violet-800",
    stripe: "border-l-violet-500",
    avatar: "border-violet-300 bg-gradient-to-br from-violet-100 to-emerald-50 text-violet-800",
    iconBg: "bg-violet-100",
    iconBorder: "border-violet-200",
    icon: "text-violet-700",
  },
  dfo: {
    badge: "border-amber-200 bg-amber-50 text-amber-900",
    stripe: "border-l-amber-500",
    avatar: "border-amber-300 bg-gradient-to-br from-amber-100 to-emerald-50 text-amber-900",
    iconBg: "bg-amber-100",
    iconBorder: "border-amber-200",
    icon: "text-amber-800",
  },
  pccf: {
    badge: "border-emerald-200 bg-emerald-50 text-emerald-800",
    stripe: "border-l-emerald-500",
    avatar: "border-emerald-300 bg-gradient-to-br from-emerald-100 to-teal-50 text-emerald-800",
    iconBg: "bg-emerald-100",
    iconBorder: "border-emerald-200",
    icon: "text-emerald-700",
  },
};

export function getRoleAccent(role: Role) {
  return ROLE_ACCENT[role];
}