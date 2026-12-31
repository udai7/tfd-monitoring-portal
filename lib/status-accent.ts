import type { SubmissionStatus } from "./types";

export type StatusAccent = {
  stripe: string;
  tabActive: string;
  icon: string;
  iconBg: string;
  iconBorder: string;
};

export const STATUS_ACCENT: Record<SubmissionStatus, StatusAccent> = {
  not_submitted: {
    stripe: "border-l-slate-400",
    tabActive: "data-[state=active]:bg-slate-600 data-[state=active]:text-white",
    icon: "text-slate-600",
    iconBg: "bg-slate-100",
    iconBorder: "border-slate-200",
  },
  draft: {
    stripe: "border-l-slate-500",
    tabActive: "data-[state=active]:bg-slate-600 data-[state=active]:text-white",
    icon: "text-slate-700",
    iconBg: "bg-slate-100",
    iconBorder: "border-slate-200",
  },
  pending: {
    stripe: "border-l-sky-500",
    tabActive: "data-[state=active]:bg-sky-600 data-[state=active]:text-white",
    icon: "text-sky-700",
    iconBg: "bg-sky-100",
    iconBorder: "border-sky-200",
  },
  returned: {
    stripe: "border-l-rose-500",
    tabActive: "data-[state=active]:bg-rose-600 data-[state=active]:text-white",
    icon: "text-rose-700",
    iconBg: "bg-rose-100",
    iconBorder: "border-rose-200",
  },
  resubmitted: {
    stripe: "border-l-amber-500",
    tabActive: "data-[state=active]:bg-amber-600 data-[state=active]:text-white",
    icon: "text-amber-800",
    iconBg: "bg-amber-100",
    iconBorder: "border-amber-200",
  },
  rejected: {
    stripe: "border-l-red-600",
    tabActive: "data-[state=active]:bg-red-600 data-[state=active]:text-white",
    icon: "text-red-700",
    iconBg: "bg-red-100",
    iconBorder: "border-red-200",
  },
  nil: {
    stripe: "border-l-zinc-400",
    tabActive: "data-[state=active]:bg-zinc-600 data-[state=active]:text-white",
    icon: "text-zinc-600",
    iconBg: "bg-zinc-100",
    iconBorder: "border-zinc-200",
  },
  approved: {
    stripe: "border-l-emerald-500",
    tabActive: "data-[state=active]:bg-emerald-600 data-[state=active]:text-white",
    icon: "text-emerald-700",
    iconBg: "bg-emerald-100",
    iconBorder: "border-emerald-200",
  },
};

export function getStatusAccent(status: SubmissionStatus) {
  return STATUS_ACCENT[status];
}