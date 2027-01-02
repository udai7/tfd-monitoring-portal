"use client";

import Link from "next/link";
import { Check, FileEdit, RotateCcw } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  ROLE_ACTION_LABEL,
  ROLE_LABEL,
  ROLE_SHORT_LABEL,
  WORKFLOW_CHAIN,
} from "@/lib/hierarchy";
import { getModuleAccent } from "@/lib/module-accent";
import { getModuleIcon } from "@/lib/module-icons";
import type { SchemeProject } from "@/lib/schemes-data";
import type {
  ModuleDefinition,
  ReportFormat,
  Role,
  Submission,
  User,
} from "@/lib/types";
import { cn } from "@/lib/utils";

export function roleAwareStatus(
  sub: Submission,
  viewerRole: Role,
): { label: string; className: string } {
  const viewerIdx = WORKFLOW_CHAIN.indexOf(viewerRole);
  const currentIdx =
    sub.currentLevel === "done"
      ? WORKFLOW_CHAIN.length
      : WORKFLOW_CHAIN.indexOf(sub.currentLevel);

  if (sub.status === "approved") {
    return {
      label: "Approved (State)",
      className: "border-emerald-200 bg-emerald-50 text-emerald-800",
    };
  }
  if (sub.status === "rejected") {
    const rejectStep = [...sub.trail]
      .reverse()
      .find((t) => t.action.toLowerCase().includes("reject"));
    return {
      label: rejectStep ? `Rejected by ${rejectStep.role}` : "Rejected",
      className: "border-red-200 bg-red-50 text-red-800",
    };
  }
  if (sub.status === "returned") {
    return {
      label:
        viewerRole === "beat"
          ? "Returned — fix & resubmit"
          : "Returned to Beat",
      className: "border-rose-200 bg-rose-50 text-rose-800",
    };
  }
  if (sub.status === "not_submitted") {
    return {
      label: viewerRole === "beat" ? "Awaiting your entry" : "Awaiting Beat entry",
      className: "border-slate-200 bg-slate-50 text-slate-700",
    };
  }
  if (sub.status === "draft") {
    return {
      label: viewerRole === "beat" ? "Draft (unsubmitted)" : "Draft at Beat",
      className: "border-slate-200 bg-slate-100 text-slate-700",
    };
  }

  // Active review statuses: pending, resubmitted, nil
  if (sub.currentLevel === viewerRole) {
    if (sub.status === "resubmitted") {
      return {
        label: "Resubmitted — review",
        className: "border-amber-300 bg-amber-50 text-amber-900",
      };
    }
    if (sub.status === "nil") {
      return {
        label: "Nil return — review",
        className: "border-teal-200 bg-teal-50 text-teal-800",
      };
    }
    return {
      label: "Pending your review",
      className: "border-sky-300 bg-sky-100 text-sky-900",
    };
  }

  if (viewerRole === "beat") {
    const holder =
      sub.currentLevel !== "done" ? ROLE_LABEL[sub.currentLevel] : "State";
    if (sub.status === "nil") {
      return {
        label: `Nil return · at ${holder}`,
        className: "border-teal-200 bg-teal-50 text-teal-800",
      };
    }
    if (sub.status === "resubmitted") {
      return {
        label: `Resubmitted · at ${holder}`,
        className: "border-amber-200 bg-amber-50 text-amber-900",
      };
    }
    return {
      label: `Pending at ${holder}`,
      className: "border-sky-200 bg-sky-50 text-sky-800",
    };
  }

  // Reviewer looking at an item that already moved ahead to a senior officer
  if (currentIdx > viewerIdx && sub.currentLevel !== "done") {
    return {
      label: `Forwarded to ${ROLE_SHORT_LABEL[sub.currentLevel]}`,
      className: "border-indigo-200 bg-indigo-50 text-indigo-800",
    };
  }

  // Reviewer looking at an item still below them
  const holder =
    sub.currentLevel !== "done" ? ROLE_LABEL[sub.currentLevel] : "State";
  return {
    label: `At ${holder}`,
    className: "border-slate-200 bg-slate-50 text-slate-700",
  };
}

export function RoleStatusBadge({
  sub,
  viewerRole,
}: {
  sub: Submission;
  viewerRole: Role;
}) {
  const { label, className } = roleAwareStatus(sub, viewerRole);
  return (
    <Badge
      variant="outline"
      className={cn(
        "whitespace-nowrap rounded-full px-2.5 py-0.5 text-[11px] font-semibold",
        className,
      )}
    >
      {label}
    </Badge>
  );
}

/**
 * Displays all Beat entries for a given scheme grouped module-wise so
 * Range / DFO / SDFO / State officers can review every Beat's rows at once.
 */
export function SchemeModuleEntriesView({
  scheme,
  modules,
  formats,
  submissions,
  viewer,
  onAction,
}: {
  scheme: SchemeProject;
  modules: ModuleDefinition[];
  formats: ReportFormat[];
  submissions: Submission[];
  viewer: User;
  onAction?: (item: Submission, mode: "clear" | "return" | "reject") => void;
}) {
  const isBeat = viewer.role === "beat";

  if (scheme.attachedModules.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-border bg-surface/30 p-6 text-center text-xs text-muted-foreground">
        No modules attached to {scheme.shortCode} yet.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {scheme.attachedModules.map((att) => {
        const mod = modules.find((m) => m.id === att.moduleId);
        const fmt = formats.find((f) => f.id === att.formatId);
        const accent = getModuleAccent(att.moduleId, mod?.accentKey);
        const ModIcon = getModuleIcon(att.moduleId, mod?.iconKey);

        const modSubs = submissions
          .filter(
            (s) =>
              s.schemeId === scheme.id &&
              (s.formatId === att.formatId || s.moduleId === att.moduleId),
          )
          .sort((a, b) => {
            const aMine = a.currentLevel === viewer.role ? 1 : 0;
            const bMine = b.currentLevel === viewer.role ? 1 : 0;
            if (aMine !== bMine) return bMine - aMine;
            return b.updatedAt.localeCompare(a.updatedAt);
          });

        const beatCount = new Set(modSubs.map((s) => s.office)).size;
        type EntryRow = {
          key: string;
          sub: Submission;
          row: Record<string, string> | null;
          rowNumber: number;
        };
        const rowEntries: EntryRow[] = modSubs.flatMap((sub): EntryRow[] => {
          if (sub.rowsData?.length) {
            return sub.rowsData.map((row, idx) => ({
              key: `${sub.id}-${idx}`,
              sub,
              row,
              rowNumber: idx + 1,
            }));
          }
          return [{ key: `${sub.id}-empty`, sub, row: null, rowNumber: 0 }];
        });

        const numericCols = (fmt?.columns ?? []).filter((c) => c.numeric);
        const totals: Record<string, number> = Object.fromEntries(
          numericCols.map((c) => [
            c.key,
            rowEntries.reduce(
              (sum, e) => sum + (e.row ? Number(e.row[c.key]) || 0 : 0),
              0,
            ),
          ]),
        );

        return (
          <div
            key={att.id}
            className={cn(
              "overflow-hidden rounded-2xl border border-l-4 border-border/80 bg-card shadow-2xs",
              accent.stripe,
            )}
          >
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/60 bg-surface/35 px-4 py-3">
              <div className="flex min-w-0 items-center gap-2">
                <ModIcon className={cn("size-4 shrink-0", accent.icon)} />
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="truncate text-sm font-semibold text-foreground">
                      {mod?.name ?? att.moduleId}
                    </span>
                    <Badge
                      variant="secondary"
                      className="h-4 rounded-full px-1.5 text-[10px]"
                    >
                      {fmt?.code ?? att.formatId}
                    </Badge>
                  </div>
                  <p className="truncate text-[11px] text-muted-foreground">
                    {fmt?.title ?? "Module return"}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 text-[11px] text-muted-foreground">
                <Badge variant="outline" className="rounded-full text-[10px]">
                  {beatCount} {beatCount === 1 ? "Beat" : "Beats"} ·{" "}
                  {modSubs.length} {modSubs.length === 1 ? "entry" : "entries"}
                </Badge>
              </div>
            </div>

            {rowEntries.length === 0 ? (
              <div className="px-4 py-6 text-center text-xs text-muted-foreground">
                {isBeat
                  ? "No submissions recorded for your Beat under this module yet."
                  : "No Beat offices have submitted data for this module yet."}
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[680px] text-left text-xs">
                  <thead className="border-b border-border/60 bg-surface/50 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                    <tr>
                      <th className="whitespace-nowrap px-3.5 py-2.5">
                        Beat office
                      </th>
                      <th className="whitespace-nowrap px-3.5 py-2.5">
                        Status
                      </th>
                      {(fmt?.columns ?? []).map((col) => (
                        <th
                          key={col.key}
                          className={cn(
                            "whitespace-nowrap px-3.5 py-2.5",
                            col.numeric && "text-right",
                          )}
                        >
                          {col.label}
                          {col.unit ? ` (${col.unit})` : ""}
                        </th>
                      ))}
                      <th className="whitespace-nowrap px-3.5 py-2.5 text-right">
                        Action
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/50">
                    {rowEntries.map(({ key, sub, row, rowNumber }) => {
                      const canBeatEdit =
                        isBeat &&
                        sub.currentLevel === "beat" &&
                        (sub.status === "not_submitted" ||
                          sub.status === "draft" ||
                          sub.status === "returned");
                      const canReview =
                        !isBeat &&
                        sub.currentLevel === viewer.role &&
                        (sub.status === "pending" ||
                          sub.status === "resubmitted" ||
                          sub.status === "nil");

                      return (
                        <tr
                          key={key}
                          className={cn(
                            "transition-colors hover:bg-surface/40",
                            canReview && "bg-sky-50/30",
                          )}
                        >
                          <td className="whitespace-nowrap px-3.5 py-2.5">
                            <p className="font-semibold text-foreground">
                              {sub.office}
                            </p>
                            <p className="text-[10px] text-muted-foreground">
                              {sub.district}
                              {rowNumber > 1 ? ` · Row ${rowNumber}` : ""}
                            </p>
                          </td>
                          <td className="whitespace-nowrap px-3.5 py-2.5">
                            <RoleStatusBadge sub={sub} viewerRole={viewer.role} />
                          </td>
                          {(fmt?.columns ?? []).map((col) => (
                            <td
                              key={col.key}
                              className={cn(
                                "whitespace-nowrap px-3.5 py-2.5 tabular-nums",
                                col.numeric
                                  ? "text-right font-medium text-foreground"
                                  : "text-foreground/90",
                              )}
                            >
                              {row
                                ? row[col.key] || "—"
                                : sub.status === "nil"
                                  ? "Nil"
                                  : "—"}
                            </td>
                          ))}
                          <td className="whitespace-nowrap px-3.5 py-2.5 text-right">
                            {rowNumber <= 1 ? (
                              canBeatEdit ? (
                                <Button
                                  asChild
                                  size="xs"
                                  className="h-7 rounded-full px-2.5 text-[11px]"
                                >
                                  <Link
                                    href={`/app/formats/${sub.formatId}/entry?submissionId=${sub.id}`}
                                  >
                                    <FileEdit className="mr-1 size-3" />
                                    {sub.status === "returned"
                                      ? "Fix"
                                      : "Enter"}
                                  </Link>
                                </Button>
                              ) : canReview && onAction ? (
                                <div className="inline-flex items-center gap-1">
                                  <Button
                                    size="xs"
                                    className="h-7 rounded-full px-2.5 text-[11px]"
                                    title={ROLE_ACTION_LABEL[viewer.role]}
                                    onClick={() => onAction(sub, "clear")}
                                  >
                                    <Check className="mr-1 size-3" />
                                    Approve
                                  </Button>
                                  <Button
                                    size="xs"
                                    variant="outline"
                                    className="h-7 rounded-full px-2 text-[11px] text-rose-700 hover:bg-rose-50"
                                    title="Return to Beat"
                                    onClick={() => onAction(sub, "return")}
                                  >
                                    <RotateCcw className="size-3" />
                                  </Button>
                                </div>
                              ) : (
                                <span className="text-[10px] text-muted-foreground">
                                  {sub.status === "approved"
                                    ? "Done"
                                    : sub.status === "rejected"
                                      ? "Closed"
                                      : "View only"}
                                </span>
                              )
                            ) : null}
                          </td>
                        </tr>
                      );
                    })}

                    {/* Consolidated numeric totals row across all Beats */}
                    {numericCols.length > 0 &&
                    rowEntries.some((e) => e.row !== null) ? (
                      <tr className="border-t-2 border-emerald-200/80 bg-emerald-50/50 font-semibold">
                        <td
                          colSpan={2}
                          className="whitespace-nowrap px-3.5 py-2 text-[11px] text-emerald-900"
                        >
                          Consolidated total ({beatCount}{" "}
                          {beatCount === 1 ? "Beat" : "Beats"})
                        </td>
                        {(fmt?.columns ?? []).map((col) => (
                          <td
                            key={col.key}
                            className={cn(
                              "whitespace-nowrap px-3.5 py-2 tabular-nums text-emerald-900",
                              col.numeric && "text-right",
                            )}
                          >
                            {col.numeric
                              ? totals[col.key]!.toLocaleString("en-IN", {
                                  maximumFractionDigits: 2,
                                })
                              : ""}
                          </td>
                        ))}
                        <td />
                      </tr>
                    ) : null}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
