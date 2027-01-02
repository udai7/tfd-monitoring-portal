"use client";

import { Check, ChevronRight, RotateCcw, X } from "lucide-react";
import { ROLE_SHORT_LABEL, WORKFLOW_CHAIN } from "@/lib/hierarchy";
import type { Role, SubmissionStatus } from "@/lib/types";
import { cn } from "@/lib/utils";

export function WorkflowStepper({
  currentLevel,
  status,
  compact = false,
  className,
}: {
  currentLevel: Role | "done";
  status: SubmissionStatus;
  compact?: boolean;
  className?: string;
}) {
  const currentIdx =
    currentLevel === "done"
      ? WORKFLOW_CHAIN.length
      : WORKFLOW_CHAIN.indexOf(currentLevel);

  return (
    <div
      className={cn(
        "flex flex-wrap items-center gap-1",
        compact ? "text-[10px]" : "text-xs",
        className,
      )}
      aria-label="Approval workflow progress"
    >
      {WORKFLOW_CHAIN.map((role, idx) => {
        const isApprovedAll = status === "approved" && currentLevel === "done";
        const isRejectedStop = status === "rejected" && currentLevel === "done";
        const isReturnedToBeat = status === "returned" && role === "beat";
        const isActive = !isApprovedAll && !isRejectedStop && idx === currentIdx;
        const isDone = isApprovedAll || idx < currentIdx;

        return (
          <div key={role} className="flex items-center gap-1">
            <span
              className={cn(
                "inline-flex items-center gap-1 rounded-full border font-semibold transition-colors",
                compact ? "px-2 py-0.5" : "px-2.5 py-1",
                isDone &&
                  "border-emerald-200 bg-emerald-50 text-emerald-800",
                isActive &&
                  !isReturnedToBeat &&
                  "border-sky-300 bg-sky-100 text-sky-900 ring-1 ring-sky-200",
                isReturnedToBeat &&
                  "border-rose-300 bg-rose-100 text-rose-900 ring-1 ring-rose-200",
                !isDone &&
                  !isActive &&
                  !isReturnedToBeat &&
                  !isRejectedStop &&
                  "border-border/70 bg-surface/50 text-muted-foreground",
                isRejectedStop &&
                  "border-red-200 bg-red-50/70 text-red-700",
              )}
            >
              {isDone ? (
                <Check className={compact ? "size-2.5" : "size-3"} />
              ) : isReturnedToBeat ? (
                <RotateCcw className={compact ? "size-2.5" : "size-3"} />
              ) : isRejectedStop && idx === WORKFLOW_CHAIN.length - 1 ? (
                <X className={compact ? "size-2.5" : "size-3"} />
              ) : null}
              <span>{ROLE_SHORT_LABEL[role]}</span>
            </span>
            {idx < WORKFLOW_CHAIN.length - 1 ? (
              <ChevronRight
                className={cn(
                  "shrink-0 text-muted-foreground/50",
                  compact ? "size-2.5" : "size-3.5",
                )}
              />
            ) : null}
          </div>
        );
      })}
    </div>
  );
}
