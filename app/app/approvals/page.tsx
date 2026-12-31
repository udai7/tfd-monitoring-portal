"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock3,
  ExternalLink,
  FileStack,
  RotateCcw,
  Search,
} from "lucide-react";
import { StatusChip } from "@/components/StatusChip";
import { SummaryStatTile } from "@/components/SummaryStatTile";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "@/lib/auth";
import { getFormat } from "@/lib/formats";
import { MatrixHeatmap } from "@/components/charts/MatrixHeatmap";
import { ClearanceFunnelChart } from "@/components/charts/ClearanceFunnelChart";
import { approvalBottleneck } from "@/lib/analytics";
import { statusLabel } from "@/lib/submissions";
import { usePortalStore } from "@/lib/store";
import { ROLE_LABEL } from "@/lib/hierarchy";
import { getStatusAccent } from "@/lib/status-accent";
import type { Submission, SubmissionStatus } from "@/lib/types";
import { cn } from "@/lib/utils";

const FILTERS: Array<SubmissionStatus | "all"> = [
  "all",
  "pending",
  "returned",
  "resubmitted",
  "nil",
  "approved",
  "not_submitted",
  "rejected",
];

export default function ApprovalsPage() {
  const { user } = useAuth();
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>("all");
  const [query, setQuery] = useState("");
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const {
    submissionsForUser,
    clearSubmission,
    returnSubmission,
    rejectSubmission,
    resubmitSubmission,
    submissions,
  } = usePortalStore();
  const [dialogTarget, setDialogTarget] = useState<{
    item: Submission;
    mode: "clear" | "return" | "reject";
  } | null>(null);
  const [remarks, setRemarks] = useState("");

  const rows = useMemo(() => {
    if (!user) return [];
    return submissionsForUser(user);
  }, [user, submissionsForUser]);

  const visible = useMemo(() => {
    const byStatus =
      filter === "all" ? rows : rows.filter((r) => r.status === filter);
    const q = query.trim().toLowerCase();
    if (!q) return byStatus;
    return byStatus.filter((r) => {
      const format = getFormat(r.formatId);
      return (
        r.office.toLowerCase().includes(q) ||
        r.formatId.toLowerCase().includes(q) ||
        (format?.title.toLowerCase().includes(q) ?? false)
      );
    });
  }, [rows, filter, query]);

  function confirmAction() {
    if (!dialogTarget || !user) return;
    const { item, mode } = dialogTarget;
    if (mode === "clear") clearSubmission(item.id, user, remarks);
    else if (mode === "return") returnSubmission(item.id, user, remarks);
    else rejectSubmission(item.id, user, remarks);
    setDialogTarget(null);
    setRemarks("");
  }

  const bottleneck = useMemo(() => approvalBottleneck(submissions), [submissions]);
  const districts = [...new Set(bottleneck.map((b) => b.district))];
  const tiers = ["range", "sdfo", "dfo", "pccf"] as const;

  const summary = [
    {
      label: "Total in scope",
      value: rows.length,
      sub: "Tracked submissions",
      icon: FileStack,
      accent: {
        bg: "bg-slate-100",
        border: "border-slate-200",
        icon: "text-slate-700",
      },
    },
    {
      label: "Awaiting review",
      value: rows.filter(
        (r) => r.status === "pending" || r.status === "resubmitted",
      ).length,
      sub: "Pending or resubmitted",
      icon: Clock3,
      accent: {
        bg: "bg-sky-100",
        border: "border-sky-200",
        icon: "text-sky-700",
        dot: "bg-sky-500",
      },
    },
    {
      label: "Cleared & nil",
      value: rows.filter((r) => r.status === "approved" || r.status === "nil")
        .length,
      sub: "Signed & verified",
      icon: CheckCircle2,
      accent: {
        bg: "bg-emerald-100",
        border: "border-emerald-200",
        icon: "text-emerald-700",
        dot: "bg-emerald-600",
      },
    },
    {
      label: "Returned",
      value: rows.filter((r) => r.status === "returned").length,
      sub: "Sent back for edits",
      icon: RotateCcw,
      accent: {
        bg: "bg-rose-100",
        border: "border-rose-200",
        icon: "text-rose-700",
        dot: "bg-rose-500",
      },
    },
  ];

  return (
    <div className="space-y-6">
      {/* Subtle Institutional Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-border/70 pb-6 sm:flex-row sm:items-end">
        <div>
          <h1 className="display text-3xl font-semibold tracking-tight text-foreground sm:text-[2.15rem]">
            Approvals inbox
          </h1>
          <p className="mt-1.5 text-sm text-muted-foreground">
            Review, clear, or return monthly submissions across your
            jurisdiction.
          </p>
        </div>
        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground/70" />
          <Input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search office or format…"
            className="h-9 rounded-full border-border/80 bg-card pl-9 text-sm shadow-2xs"
          />
        </div>
      </div>

      {/* Minimal Filter Strip */}
      <section
        aria-label="Approvals summary"
        className="grid divide-y divide-border/70 overflow-hidden rounded-2xl border border-border/80 bg-card shadow-2xs sm:grid-cols-2 sm:divide-x sm:divide-y-0 xl:grid-cols-4"
      >
        {summary.map((item) => (
          <SummaryStatTile
            key={item.label}
            label={item.label}
            value={item.value}
            sub={item.sub}
            icon={item.icon}
            accent={item.accent}
          />
        ))}
      </section>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-2xl border border-border/80 bg-card p-5 shadow-2xs">
          <p className="mb-1 text-sm font-semibold">Approval bottleneck heatmap</p>
          <p className="mb-4 text-xs text-muted-foreground">
            Average days pending by district and clearance tier
          </p>
          <MatrixHeatmap
            rows={districts}
            cols={tiers.map((t) => ROLE_LABEL[t])}
            max={14}
            values={bottleneck.map((b) => ({
              row: b.district,
              col: ROLE_LABEL[b.tier],
              value: b.days,
              hint: `${b.count} items at tier`,
            }))}
          />
        </div>
        <div className="flex flex-col justify-between rounded-2xl border border-border/80 bg-card p-5 shadow-2xs">
          <div>
            <p className="mb-1 text-sm font-semibold">Clearance pipeline</p>
            <p className="mb-4 text-xs text-muted-foreground">
              Five-tier sequential clearance volume and status distribution
            </p>
            <ClearanceFunnelChart
              submissions={submissions}
              chartHeightClass="h-[290px]"
            />
          </div>

          <div className="mt-5 grid grid-cols-3 divide-x divide-border/70 overflow-hidden rounded-xl border border-border/70 bg-surface/40">
            <div className="px-3 py-2.5 text-center">
              <p className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
                Beat → PCCF rate
              </p>
              <p className="display mt-0.5 text-base font-semibold tabular-nums text-emerald-700">
                {Math.round(
                  (rows.filter((r) => r.status === "approved").length /
                    Math.max(1, rows.length)) *
                    100,
                )}
                %
              </p>
            </div>
            <div className="px-3 py-2.5 text-center">
              <p className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
                In-flight queue
              </p>
              <p className="display mt-0.5 text-base font-semibold tabular-nums text-sky-700">
                {
                  rows.filter(
                    (r) => r.status === "pending" || r.status === "resubmitted",
                  ).length
                }
              </p>
            </div>
            <div className="px-3 py-2.5 text-center">
              <p className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
                Needs correction
              </p>
              <p className="display mt-0.5 text-base font-semibold tabular-nums text-rose-700">
                {rows.filter((r) => r.status === "returned").length}
              </p>
            </div>
          </div>
        </div>
      </div>

      <Tabs
        value={filter}
        onValueChange={(v) => setFilter(v as (typeof FILTERS)[number])}
      >
        <TabsList className="flex h-auto flex-wrap justify-start gap-1.5 bg-transparent p-0">
          {FILTERS.map((item) => {
            const count =
              item === "all"
                ? rows.length
                : rows.filter((r) => r.status === item).length;
            return (
              <TabsTrigger
                key={item}
                value={item}
                className={cn(
                  "gap-1.5 rounded-full border border-border/80 bg-card px-3.5 py-1.5 text-xs font-medium text-muted-foreground shadow-2xs transition-colors hover:text-foreground data-[state=active]:border-transparent data-[state=active]:shadow-sm",
                  item === "all"
                    ? "data-[state=active]:bg-primary data-[state=active]:text-primary-foreground"
                    : getStatusAccent(item).tabActive,
                )}
              >
                <span>{item === "all" ? "All" : statusLabel(item)}</span>
                <span className="tabular-nums opacity-75">{count}</span>
              </TabsTrigger>
            );
          })}
        </TabsList>
      </Tabs>

      {/* Compact Hairline Submission Ledger */}
      {visible.length > 0 ? (
        <div className="divide-y divide-border/70 overflow-hidden rounded-2xl border border-border/80 bg-card shadow-2xs">
          {visible.map((item) => {
            const format = getFormat(item.formatId);
            const isExpanded = expandedId === item.id;
            const latest = item.trail[item.trail.length - 1];

            return (
              <div
                key={item.id}
                className={cn(
                  "border-l-4 transition-colors hover:bg-surface/35",
                  getStatusAccent(item.status).stripe,
                )}
              >
                <div className="flex flex-col gap-4 p-4 sm:p-5 lg:flex-row lg:items-center lg:justify-between">
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                      <span className="font-medium text-foreground/85">
                        {item.office}
                      </span>
                      <span>·</span>
                      <span>{item.period}</span>
                      {format?.code && (
                        <>
                          <span>·</span>
                          <span className="font-medium text-primary">
                            Format {format.code}
                          </span>
                        </>
                      )}
                    </div>

                    <h2 className="display truncate text-base font-semibold text-foreground sm:text-lg">
                      {format?.title ?? item.formatId}
                    </h2>

                    {latest && (
                      <p className="truncate text-xs text-muted-foreground">
                        Latest: {latest.role} — {latest.action}
                        {latest.remarks ? ` · ${latest.remarks}` : ""}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2 lg:shrink-0">
                    <StatusChip status={item.status} />

                    <div className="ml-auto flex flex-wrap items-center gap-1.5 sm:ml-2">
                      {item.trail.length > 0 && (
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() =>
                            setExpandedId(isExpanded ? null : item.id)
                          }
                          className="h-8 rounded-full px-3 text-xs text-muted-foreground hover:text-foreground"
                        >
                          Trail ({item.trail.length})
                          {isExpanded ? (
                            <ChevronUp className="ml-1 size-3.5" />
                          ) : (
                            <ChevronDown className="ml-1 size-3.5" />
                          )}
                        </Button>
                      )}

                      <Button
                        asChild
                        variant="outline"
                        size="sm"
                        className="h-8 rounded-full border-border/80 bg-background px-3 text-xs"
                      >
                        <Link href={`/app/formats/${item.formatId}`}>
                          Open
                          <ExternalLink className="ml-1.5 size-3" />
                        </Link>
                      </Button>

                      <Button
                        size="sm"
                        className="h-8 rounded-full px-3.5 text-xs font-medium"
                        onClick={() => setDialogTarget({ item, mode: "clear" })}
                      >
                        <Check className="mr-1 size-3.5" />
                        Clear
                      </Button>

                      <Button
                        variant="outline"
                        size="sm"
                        className="h-8 rounded-full border-border/80 bg-background px-3 text-xs text-rose-700 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-800"
                        onClick={() =>
                          setDialogTarget({ item, mode: "return" })
                        }
                      >
                        <RotateCcw className="mr-1 size-3" />
                        Return
                      </Button>

                      <Button
                        variant="outline"
                        size="sm"
                        className="h-8 rounded-full border-red-200 px-3 text-xs text-red-700 hover:bg-red-50"
                        onClick={() =>
                          setDialogTarget({ item, mode: "reject" })
                        }
                      >
                        Reject
                      </Button>

                      {user?.role === "beat" && item.status === "returned" ? (
                        <Button
                          size="sm"
                          variant="secondary"
                          className="h-8 rounded-full px-3 text-xs"
                          onClick={() => {
                            if (user)
                              resubmitSubmission(
                                item.id,
                                user,
                                "Corrected per Range remarks",
                              );
                          }}
                        >
                          Resubmit
                        </Button>
                      ) : null}
                    </div>
                  </div>
                </div>

                {isExpanded && (
                  <div className="border-t border-border/60 bg-surface/50 px-4 py-3.5 sm:px-5">
                    <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                      Clearance trail
                    </p>
                    <ol className="space-y-1.5 text-xs text-muted-foreground">
                      {item.trail.map((step, i) => (
                        <li
                          key={i}
                          className={cn(
                            "flex flex-wrap items-baseline gap-x-2",
                            i === item.trail.length - 1 &&
                              "font-medium text-foreground",
                          )}
                        >
                          <span className="tabular-nums text-muted-foreground">
                            {step.at}
                          </span>
                          <span>·</span>
                          <span className="font-medium text-primary">
                            {step.role}
                          </span>
                          <span>·</span>
                          <span>
                            {step.action}: {step.remarks}
                          </span>
                        </li>
                      ))}
                    </ol>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-border bg-card py-14 text-center text-sm text-muted-foreground">
          No submissions match the selected filter.
        </div>
      )}

      <Dialog
        open={!!dialogTarget}
        onOpenChange={(open) => !open && setDialogTarget(null)}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="display text-xl">
              {dialogTarget?.mode === "clear"
                ? "Clear submission forward"
                : dialogTarget?.mode === "return"
                  ? "Return for correction"
                  : "Reject submission"}
            </DialogTitle>
            <DialogDescription>
              {dialogTarget?.item.office} · {dialogTarget?.item.period}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-2 py-2">
            <Label htmlFor="approval-remarks">Officer remarks</Label>
            <Textarea
              id="approval-remarks"
              value={remarks}
              onChange={(e) => setRemarks(e.target.value)}
              placeholder={
                dialogTarget?.mode === "clear"
                  ? "Verified against range records."
                  : "Specify which row or figure needs correction…"
              }
              rows={3}
            />
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setDialogTarget(null)}
              className="rounded-full"
            >
              Cancel
            </Button>
            <Button
              onClick={confirmAction}
              variant={
                dialogTarget?.mode === "clear" ? "default" : "destructive"
              }
              className="rounded-full"
            >
              {dialogTarget?.mode === "clear"
                ? "Confirm clearance"
                : dialogTarget?.mode === "return"
                  ? "Send back"
                  : "Confirm reject"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
