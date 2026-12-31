import type { LucideIcon } from "lucide-react";
import {
  Bell,
  CheckCircle2,
  ClipboardCheck,
  Clock3,
  FileStack,
  FolderOpen,
  Map,
  MinusCircle,
  RotateCcw,
} from "lucide-react";
import type { Notice } from "@/lib/types";

export type NoticeAccent = {
  icon: LucideIcon;
  iconBg: string;
  iconBorder: string;
  iconColor: string;
  stripe: string;
  rowBg: string;
  tag: string;
  tagClass: string;
};

function noticeKind(notice: Notice): keyof typeof KIND {
  const text = `${notice.title} ${notice.body}`.toLowerCase();
  const href = notice.href;

  if (text.includes("returned") || text.includes("correction")) return "returned";
  if (text.includes("nil")) return "nil";
  if (text.includes("approved") || text.includes("verified") || text.includes("clearance"))
    return "cleared";
  if (href.includes("/documents") || text.includes("kml") || text.includes("uploaded"))
    return "document";
  if (href.includes("/reports") || text.includes("pack") || text.includes("compilation"))
    return "report";
  if (href.includes("/approvals") || text.includes("awaiting") || text.includes("pending"))
    return "action";
  if (href.includes("/formats")) return "format";
  return "general";
}

const KIND = {
  action: {
    icon: Clock3,
    iconBg: "bg-sky-100",
    iconBorder: "border-sky-200",
    iconColor: "text-sky-700",
    stripe: "border-l-sky-500",
    rowBg: "bg-sky-50/50",
    tag: "Action needed",
    tagClass: "border-sky-200 bg-sky-50 text-sky-800",
  },
  returned: {
    icon: RotateCcw,
    iconBg: "bg-rose-100",
    iconBorder: "border-rose-200",
    iconColor: "text-rose-700",
    stripe: "border-l-rose-500",
    rowBg: "bg-rose-50/40",
    tag: "Returned",
    tagClass: "border-rose-200 bg-rose-50 text-rose-800",
  },
  cleared: {
    icon: CheckCircle2,
    iconBg: "bg-emerald-100",
    iconBorder: "border-emerald-200",
    iconColor: "text-emerald-700",
    stripe: "border-l-emerald-500",
    rowBg: "bg-emerald-50/35",
    tag: "Cleared",
    tagClass: "border-emerald-200 bg-emerald-50 text-emerald-800",
  },
  nil: {
    icon: MinusCircle,
    iconBg: "bg-violet-100",
    iconBorder: "border-violet-200",
    iconColor: "text-violet-700",
    stripe: "border-l-violet-500",
    rowBg: "bg-violet-50/35",
    tag: "Nil return",
    tagClass: "border-violet-200 bg-violet-50 text-violet-800",
  },
  report: {
    icon: FileStack,
    iconBg: "bg-indigo-100",
    iconBorder: "border-indigo-200",
    iconColor: "text-indigo-700",
    stripe: "border-l-indigo-500",
    rowBg: "bg-indigo-50/35",
    tag: "Report pack",
    tagClass: "border-indigo-200 bg-indigo-50 text-indigo-800",
  },
  document: {
    icon: FolderOpen,
    iconBg: "bg-amber-100",
    iconBorder: "border-amber-200",
    iconColor: "text-amber-800",
    stripe: "border-l-amber-500",
    rowBg: "bg-amber-50/35",
    tag: "Attachment",
    tagClass: "border-amber-200 bg-amber-50 text-amber-900",
  },
  format: {
    icon: ClipboardCheck,
    iconBg: "bg-teal-100",
    iconBorder: "border-teal-200",
    iconColor: "text-teal-700",
    stripe: "border-l-teal-500",
    rowBg: "bg-teal-50/35",
    tag: "Format update",
    tagClass: "border-teal-200 bg-teal-50 text-teal-800",
  },
  general: {
    icon: Bell,
    iconBg: "bg-slate-100",
    iconBorder: "border-slate-200",
    iconColor: "text-slate-700",
    stripe: "border-l-slate-400",
    rowBg: "bg-surface/35",
    tag: "Notice",
    tagClass: "border-slate-200 bg-slate-50 text-slate-700",
  },
} satisfies Record<string, Omit<NoticeAccent, "icon"> & { icon: LucideIcon }>;

const MAP_KIND = {
  icon: Map,
  iconBg: "bg-sky-100",
  iconBorder: "border-sky-200",
  iconColor: "text-sky-700",
  stripe: "border-l-sky-500",
  rowBg: "bg-sky-50/35",
  tag: "Geo overlay",
  tagClass: "border-sky-200 bg-sky-50 text-sky-800",
};

export function getNoticeAccent(notice: Notice): NoticeAccent {
  const text = `${notice.title} ${notice.body}`.toLowerCase();
  if (text.includes("kml") || text.includes("boundary")) {
    return { ...MAP_KIND, icon: Map };
  }
  const kind = noticeKind(notice);
  return KIND[kind];
}