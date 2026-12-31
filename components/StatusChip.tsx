import {
  CheckCircle2,
  CircleDashed,
  Clock3,
  FilePen,
  MinusCircle,
  RefreshCw,
  RotateCcw,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { statusLabel } from "@/lib/submissions";
import type { SubmissionStatus } from "@/lib/types";
import { cn } from "@/lib/utils";

const TONE: Record<SubmissionStatus, string> = {
  not_submitted: "border-slate-200 bg-slate-50 text-slate-700",
  draft: "border-slate-200 bg-slate-100/80 text-slate-800",
  pending: "border-sky-200 bg-sky-50 text-sky-800",
  returned: "border-rose-200 bg-rose-50 text-rose-800",
  resubmitted: "border-amber-200 bg-amber-50 text-amber-900",
  nil: "border-zinc-200 bg-zinc-50 text-zinc-700",
  approved: "border-emerald-200 bg-emerald-50 text-emerald-800",
  rejected: "border-red-200 bg-red-50 text-red-800",
};

const ICON: Record<SubmissionStatus, typeof Clock3> = {
  not_submitted: CircleDashed,
  draft: FilePen,
  pending: Clock3,
  returned: RotateCcw,
  resubmitted: RefreshCw,
  nil: MinusCircle,
  approved: CheckCircle2,
  rejected: RotateCcw,
};

const ICON_TONE: Record<SubmissionStatus, string> = {
  not_submitted: "text-slate-500",
  draft: "text-slate-600",
  pending: "text-sky-600",
  returned: "text-rose-600",
  resubmitted: "text-amber-700",
  nil: "text-zinc-500",
  approved: "text-emerald-600",
  rejected: "text-red-600",
};

export function StatusChip({ status }: { status: SubmissionStatus }) {
  const Icon = ICON[status];
  return (
    <Badge
      variant="outline"
      className={cn(
        "gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold tracking-tight",
        TONE[status],
      )}
    >
      <Icon className={cn("size-3 shrink-0", ICON_TONE[status])} />
      {statusLabel(status)}
    </Badge>
  );
}