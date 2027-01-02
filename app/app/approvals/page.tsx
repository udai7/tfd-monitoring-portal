"use client";

import Link from "next/link";
import { Suspense, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock3,
  ExternalLink,
  FileEdit,
  FileStack,
  Layers,
  List,
  RotateCcw,
  Search,
  Trees,
} from "lucide-react";
import { LinkSpinner } from "@/components/LinkSpinner";
import { SummaryStatTile } from "@/components/SummaryStatTile";
import { WorkflowStepper } from "@/components/WorkflowStepper";
import {
  RoleStatusBadge,
  SchemeModuleEntriesView,
} from "@/components/schemes/SchemeModuleEntriesView";
import { Badge } from "@/components/ui/badge";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { MatrixHeatmap } from "@/components/charts/MatrixHeatmap";
import { ClearanceFunnelChart } from "@/components/charts/ClearanceFunnelChart";
import { approvalBottleneck } from "@/lib/analytics";
import { useAuth } from "@/lib/auth";
import {
  ROLE_ACTION_LABEL,
  ROLE_LABEL,
  nextRoleInChain,
} from "@/lib/hierarchy";
import { statusLabel } from "@/lib/submissions";
import { usePortalStore } from "@/lib/store";
import { useToast } from "@/lib/toast";
import { getStatusAccent } from "@/lib/status-accent";
import type { Submission, SubmissionStatus } from "@/lib/types";
import { cn } from "@/lib/utils";

const REVIEWER_FILTERS: Array<"mine" | SubmissionStatus | "all"> = [
  "mine",
  "all",
  "pending",
  "resubmitted",
  "nil",
  "returned",
  "not_submitted",
  "approved",
  "rejected",
];

const BEAT_FILTERS: Array<"mine" | SubmissionStatus | "all"> = [
  "all",
  "mine",
  "not_submitted",
  "draft",
  "pending",
  "returned",
  "resubmitted",
  "nil",
  "approved",
  "rejected",
];

function ApprovalsContent() {
  const searchParams = useSearchParams();
  const { user } = useAuth();
  const { notify } = useToast();
  const {
    modules,
    formats,
    schemes,
    users,
    submissions,
    submissionsForUser,
    pendingForUser,
    clearSubmission,
    returnSubmission,
    rejectSubmission,
    refileSubmission,
  } = usePortalStore();

  const activeUser = user
    ? (users.find((u) => u.id === user.id || u.role === user.role) ?? user)
    : null;
  const isBeat = activeUser?.role === "beat";

  const [filter, setFilter] = useState<(typeof REVIEWER_FILTERS)[number]>("all");
  const [viewMode, setViewMode] = useState<"list" | "by_scheme">("list");
  const [schemeFilter, setSchemeFilter] = useState<string>(
    () => searchParams.get("scheme") ?? "all",
  );
  const [moduleFilter, setModuleFilter] = useState<string>("all");
  const [query, setQuery] = useState("");
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [dialogTarget, setDialogTarget] = useState<{
    item: Submission;
    mode: "clear" | "return" | "reject";
  } | null>(null);
  const [remarks, setRemarks] = useState("");

  const rows = useMemo(() => {
    if (!activeUser) return [];
    return submissionsForUser(activeUser);
  }, [activeUser, submissionsForUser]);

  const myQueue = useMemo(() => {
    if (!activeUser) return [];
    return pendingForUser(activeUser);
  }, [activeUser, pendingForUser]);

  const visible = useMemo(() => {
    const base =
      filter === "mine"
        ? myQueue
        : filter === "all"
          ? rows
          : rows.filter((r) => r.status === filter);
    const byScheme =
      schemeFilter === "all"
        ? base
        : base.filter((r) => r.schemeId === schemeFilter);
    const byModule =
      moduleFilter === "all"
        ? byScheme
        : byScheme.filter((r) => {
            const fmt = formats.find((f) => f.id === r.formatId);
            return (r.moduleId ?? fmt?.module) === moduleFilter;
          });
    const q = query.trim().toLowerCase();
    const matched = !q
      ? byModule
      : byModule.filter((r) => {
          const format = formats.find((f) => f.id === r.formatId);
          return (
            r.office.toLowerCase().includes(q) ||
            r.formatId.toLowerCase().includes(q) ||
            (r.schemeCode?.toLowerCase().includes(q) ?? false) ||
            (r.schemeName?.toLowerCase().includes(q) ?? false) ||
            (format?.title.toLowerCase().includes(q) ?? false)
          );
        });

    // Always pin items waiting at the current officer's desk to the top,
    // then sort most recently updated first.
    return [...matched].sort((a, b) => {
      const aActionable =
        activeUser &&
        a.currentLevel === activeUser.role &&
        (isBeat
          ? a.status === "not_submitted" ||
            a.status === "draft" ||
            a.status === "returned"
          : a.status === "pending" ||
            a.status === "resubmitted" ||
            a.status === "nil")
          ? 1
          : 0;
      const bActionable =
        activeUser &&
        b.currentLevel === activeUser.role &&
        (isBeat
          ? b.status === "not_submitted" ||
            b.status === "draft" ||
            b.status === "returned"
          : b.status === "pending" ||
            b.status === "resubmitted" ||
            b.status === "nil")
          ? 1
          : 0;
      if (aActionable !== bActionable) return bActionable - aActionable;
      return b.updatedAt.localeCompare(a.updatedAt);
    });
  }, [rows, myQueue, filter, schemeFilter, moduleFilter, query, formats, activeUser, isBeat]);

  const schemesInView = useMemo(() => {
    const base =
      schemeFilter === "all"
        ? schemes
        : schemes.filter((s) => s.id === schemeFilter);
    return base.filter(
      (s) =>
        s.attachedModules.length > 0 &&
        rows.some((r) => r.schemeId === s.id),
    );
  }, [schemes, schemeFilter, rows]);

  function confirmAction() {
    if (!dialogTarget || !activeUser || isBeat) return;
    const { item, mode } = dialogTarget;
    const fmt = formats.find((f) => f.id === item.formatId);
    const nextTier = nextRoleInChain(activeUser.role);
    if (mode === "clear") {
      clearSubmission(item.id, activeUser, remarks);
      notify({
        title:
          nextTier === "done"
            ? "Finally approved at State level"
            : `Forwarded to ${ROLE_LABEL[nextTier]}`,
        description: `${item.schemeCode ? `${item.schemeCode} · ` : ""}Format ${fmt?.code ?? item.formatId} cleared.`,
      });
    } else if (mode === "return") {
      returnSubmission(item.id, activeUser, remarks);
      notify({
        title: "Returned to Beat for correction",
        description: "Beat Officer can now revise and resubmit this entry.",
        tone: "warning",
      });
    } else {
      rejectSubmission(item.id, activeUser, remarks);
      notify({
        title: "Submission rejected",
        description: `${fmt?.code ?? item.formatId} marked rejected and logged in audit trail.`,
        tone: "error",
      });
    }
    setDialogTarget(null);
    setRemarks("");
  }

  const bottleneck = useMemo(() => approvalBottleneck(submissions), [submissions]);
  const districts = [...new Set(bottleneck.map((b) => b.district))];
  const tiers = ["range", "dfo", "sdfo", "pccf"] as const;

  const filters = isBeat ? BEAT_FILTERS : REVIEWER_FILTERS;

  const summary = isBeat
    ? [
        {
          label: "Needs your input",
          value: myQueue.length,
          sub: "Assigned, draft, or returned",
          icon: FileEdit,
          accent: {
            bg: "bg-sky-100",
            border: "border-sky-200",
            icon: "text-sky-700",
            dot: "bg-sky-500",
          },
        },
        {
          label: "My total submissions",
          value: rows.length,
          sub: activeUser?.office ?? "Beat office",
          icon: FileStack,
          accent: {
            bg: "bg-slate-100",
            border: "border-slate-200",
            icon: "text-slate-700",
          },
        },
        {
          label: "Pending review",
          value: rows.filter(
            (r) =>
              r.status === "pending" ||
              r.status === "resubmitted" ||
              r.status === "nil",
          ).length,
          sub: "With Range / DFO / SDFO / State",
          icon: Clock3,
          accent: {
            bg: "bg-indigo-100",
            border: "border-indigo-200",
            icon: "text-indigo-700",
          },
        },
        {
          label: "Approved / rejected",
          value: rows.filter(
            (r) => r.status === "approved" || r.status === "rejected",
          ).length,
          sub: "Finalised decisions",
          icon: CheckCircle2,
          accent: {
            bg: "bg-emerald-100",
            border: "border-emerald-200",
            icon: "text-emerald-700",
            dot: "bg-emerald-600",
          },
        },
      ]
    : [
        {
          label: "Pending your review",
          value: myQueue.length,
          sub: activeUser ? `Actionable as ${ROLE_LABEL[activeUser.role]}` : "",
          icon: Clock3,
          accent: {
            bg: "bg-sky-100",
            border: "border-sky-200",
            icon: "text-sky-700",
            dot: "bg-sky-500",
          },
        },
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
          label: "Approved & nil",
          value: rows.filter((r) => r.status === "approved" || r.status === "nil")
            .length,
          sub: "Cleared through chain",
          icon: CheckCircle2,
          accent: {
            bg: "bg-emerald-100",
            border: "border-emerald-200",
            icon: "text-emerald-700",
            dot: "bg-emerald-600",
          },
        },
        {
          label: "Returned / rejected",
          value: rows.filter(
            (r) => r.status === "returned" || r.status === "rejected",
          ).length,
          sub: "Needs rework or closed",
          icon: RotateCcw,
          accent: {
            bg: "bg-rose-100",
            border: "border-rose-200",
            icon: "text-rose-700",
            dot: "bg-rose-500",
          },
        },
      ];

  const dialogNextRole =
    activeUser && dialogTarget?.mode === "clear"
      ? nextRoleInChain(activeUser.role)
      : null;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-border/70 pb-6 sm:flex-row sm:items-end">
        <div>
          <h1 className="display text-3xl font-semibold tracking-tight text-foreground sm:text-[2.15rem]">
            {isBeat ? "My submissions" : "Approvals inbox"}
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm text-muted-foreground">
            {isBeat
              ? `Showing only submissions for ${activeUser?.office ?? "your Beat"} and their live status across Range → DFO → SDFO → State. Only senior officers can approve or reject entries.`
              : "Sequential review: Beat → Range → DFO → SDFO → State (PCCF). Switch between individual submissions or consolidated module-wise entries across Beats."}
          </p>
        </div>
        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground/70" />
          <Input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search scheme, Beat, or format…"
            className="h-9 rounded-full border-border/80 bg-card pl-9 text-sm shadow-2xs"
          />
        </div>
      </div>

      {/* Summary Strip */}
      <section
        aria-label={isBeat ? "My submissions summary" : "Approvals summary"}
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

      {/* Analytics Row (Reviewers only, kept above filters & ledger) */}
      {!isBeat ? (
        <div className="grid gap-4 lg:grid-cols-2">
          <div className="rounded-2xl border border-border/80 bg-card p-5 shadow-2xs">
            <p className="mb-1 text-sm font-semibold">
              Approval bottleneck heatmap
            </p>
            <p className="mb-4 text-xs text-muted-foreground">
              Average days pending across Range → DFO → SDFO → State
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
                Five-tier sequential clearance volume (Beat → Range → DFO → SDFO → State)
              </p>
              <ClearanceFunnelChart
                submissions={submissions}
                chartHeightClass="h-[260px]"
              />
            </div>
          </div>
        </div>
      ) : null}

      {/* Filter & View Controls */}
      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          {!isBeat ? (
            <div className="inline-flex rounded-full border border-border/80 bg-surface/70 p-1">
              <button
                type="button"
                onClick={() => setViewMode("list")}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors",
                  viewMode === "list"
                    ? "bg-card text-foreground shadow-2xs"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                <List className="size-3.5" />
                By submission
              </button>
              <button
                type="button"
                onClick={() => setViewMode("by_scheme")}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors",
                  viewMode === "by_scheme"
                    ? "bg-card text-foreground shadow-2xs"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                <Layers className="size-3.5" />
                By scheme & module
              </button>
            </div>
          ) : (
            <p className="text-xs font-medium text-muted-foreground">
              Showing {visible.length} of {rows.length} submission(s) for{" "}
              <span className="font-semibold text-foreground">
                {activeUser?.office}
              </span>
            </p>
          )}

          <div className="flex flex-wrap items-center gap-2">
            <Select value={schemeFilter} onValueChange={setSchemeFilter}>
              <SelectTrigger className="h-9 w-44 rounded-full border-border/80 bg-card text-xs">
                <Trees className="mr-1 size-3.5 text-emerald-700" />
                <SelectValue placeholder="All schemes" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All schemes</SelectItem>
                {schemes.map((s) => (
                  <SelectItem key={s.id} value={s.id}>
                    {s.shortCode}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            {viewMode === "list" || isBeat ? (
              <Select value={moduleFilter} onValueChange={setModuleFilter}>
                <SelectTrigger className="h-9 w-48 rounded-full border-border/80 bg-card text-xs">
                  <SelectValue placeholder="All modules" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All modules</SelectItem>
                  {modules.map((m) => (
                    <SelectItem key={m.id} value={m.id}>
                      {m.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            ) : null}
          </div>
        </div>

        {viewMode === "list" || isBeat ? (
          <Tabs
            value={filter}
            onValueChange={(v) => setFilter(v as (typeof filters)[number])}
          >
            <TabsList className="flex h-auto flex-wrap justify-start gap-1.5 bg-transparent p-0">
              {filters.map((item) => {
                const count =
                  item === "mine"
                    ? myQueue.length
                    : item === "all"
                      ? rows.length
                      : rows.filter((r) => r.status === item).length;
                return (
                  <TabsTrigger
                    key={item}
                    value={item}
                    className={cn(
                      "gap-1.5 rounded-full border border-border/80 bg-card px-3 py-1.5 text-xs font-medium text-muted-foreground shadow-2xs transition-colors hover:text-foreground data-[state=active]:border-transparent data-[state=active]:shadow-sm",
                      item === "mine"
                        ? "data-[state=active]:bg-sky-600 data-[state=active]:text-white"
                        : item === "all"
                          ? "data-[state=active]:bg-primary data-[state=active]:text-primary-foreground"
                          : getStatusAccent(item).tabActive,
                    )}
                  >
                    <span>
                      {item === "mine"
                        ? isBeat
                          ? "Needs input"
                          : "At my desk"
                        : item === "all"
                          ? "All"
                          : statusLabel(item)}
                    </span>
                    <span className="tabular-nums opacity-75">{count}</span>
                  </TabsTrigger>
                );
              })}
            </TabsList>
          </Tabs>
        ) : null}
      </div>

      {/* Grouped By Scheme & Module View (Reviewers — all Beat entries at once!) */}
      {!isBeat && viewMode === "by_scheme" && activeUser ? (
        schemesInView.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border bg-card py-14 text-center text-sm text-muted-foreground">
            No scheme-linked submissions match your filter.
          </div>
        ) : (
          <div className="space-y-6">
            {schemesInView.map((scheme) => (
              <section key={scheme.id} className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/70 pb-2">
                  <div className="flex items-center gap-2">
                    <Badge
                      variant="outline"
                      className="rounded-full border-emerald-200 bg-emerald-50 text-xs font-semibold text-emerald-800"
                    >
                      {scheme.shortCode}
                    </Badge>
                    <h2 className="display text-lg font-semibold text-foreground">
                      {scheme.name}
                    </h2>
                  </div>
                  <Link
                    href={`/app/schemes?selected=${scheme.id}`}
                    className="text-xs font-semibold text-primary hover:underline"
                  >
                    Open scheme details →
                  </Link>
                </div>

                <SchemeModuleEntriesView
                  scheme={scheme}
                  modules={modules}
                  formats={formats}
                  submissions={rows}
                  viewer={activeUser}
                  onAction={(item, mode) => setDialogTarget({ item, mode })}
                />
              </section>
            ))}
          </div>
        )
      ) : visible.length > 0 && activeUser ? (
        /* Individual Submission Ledger */
        <div className="divide-y divide-border/70 overflow-hidden rounded-2xl border border-border/80 bg-card shadow-2xs">
          {visible.map((item) => {
            const format = formats.find((f) => f.id === item.formatId);
            const mod = modules.find(
              (m) => m.id === (item.moduleId ?? format?.module),
            );
            const isExpanded = expandedId === item.id;
            const latest = item.trail[item.trail.length - 1];
            const isAtMyDesk = item.currentLevel === activeUser.role;
            const canBeatAct =
              isBeat &&
              isAtMyDesk &&
              (item.status === "not_submitted" ||
                item.status === "draft" ||
                item.status === "returned");
            const canReviewerAct =
              !isBeat &&
              isAtMyDesk &&
              (item.status === "pending" ||
                item.status === "resubmitted" ||
                item.status === "nil");

            return (
              <div
                key={item.id}
                className={cn(
                  "border-l-4 transition-colors hover:bg-surface/35",
                  getStatusAccent(item.status).stripe,
                  (canBeatAct || canReviewerAct) && "bg-sky-50/20",
                )}
              >
                <div className="flex flex-col gap-4 p-4 sm:p-5">
                  <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                    <div className="min-w-0 flex-1 space-y-2">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                        <span className="font-semibold text-foreground/90">
                          {item.office}
                        </span>
                        <span>·</span>
                        <span>{item.period}</span>
                        {item.schemeCode ? (
                          <Badge
                            variant="outline"
                            className="rounded-full border-emerald-200 bg-emerald-50 text-[10px] font-semibold text-emerald-800"
                          >
                            {item.schemeCode}
                          </Badge>
                        ) : null}
                        {mod ? (
                          <Badge
                            variant="secondary"
                            className="rounded-full text-[10px] font-medium"
                          >
                            {mod.name}
                          </Badge>
                        ) : null}
                        {format?.code ? (
                          <span className="font-medium text-primary">
                            Format {format.code}
                          </span>
                        ) : null}
                      </div>

                      <h2 className="display text-base font-semibold text-foreground sm:text-lg">
                        {format?.title ?? item.formatId}
                      </h2>

                      <WorkflowStepper
                        currentLevel={item.currentLevel}
                        status={item.status}
                        compact
                      />

                      {latest && (
                        <p className="text-xs text-muted-foreground">
                          Latest:{" "}
                          <strong className="text-foreground/85">
                            {latest.role}
                          </strong>{" "}
                          — {latest.action}
                          {latest.remarks ? ` · ${latest.remarks}` : ""}
                        </p>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2 lg:shrink-0 lg:justify-end">
                      <RoleStatusBadge sub={item} viewerRole={activeUser.role} />

                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() =>
                          setExpandedId(isExpanded ? null : item.id)
                        }
                        className="h-8 rounded-full px-3 text-xs text-muted-foreground hover:text-foreground"
                      >
                        {isExpanded ? "Hide" : "Data & trail"} (
                        {item.trail.length})
                        {isExpanded ? (
                          <ChevronUp className="ml-1 size-3.5" />
                        ) : (
                          <ChevronDown className="ml-1 size-3.5" />
                        )}
                      </Button>

                      <Button
                        asChild
                        variant="outline"
                        size="sm"
                        className="h-8 rounded-full border-border/80 bg-background px-3 text-xs"
                      >
                        <Link href={`/app/formats/${item.formatId}`}>
                          Table
                          <LinkSpinner
                            className="ml-1.5"
                            fallback={
                              <ExternalLink className="ml-1.5 size-3" />
                            }
                          />
                        </Link>
                      </Button>
                    </div>
                  </div>

                  {/* Role-Gated Action Bar */}
                  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border/50 pt-3">
                    {canBeatAct ? (
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge className="rounded-full bg-sky-600 text-[10px] font-semibold text-white hover:bg-sky-600">
                          Your turn to submit
                        </Badge>
                        <Button
                          asChild
                          size="sm"
                          className="h-8 rounded-full px-4 text-xs font-semibold"
                        >
                          <Link
                            href={`/app/formats/${item.formatId}/entry?submissionId=${item.id}`}
                          >
                            <LinkSpinner
                              className="mr-1.5"
                              fallback={
                                <FileEdit className="mr-1.5 size-3.5" />
                              }
                            />
                            {item.status === "returned"
                              ? "Edit & resubmit to Range"
                              : item.status === "draft"
                                ? "Resume draft & submit"
                                : "Enter data & submit"}
                          </Link>
                        </Button>
                      </div>
                    ) : canReviewerAct ? (
                      <div className="flex flex-wrap items-center gap-2">
                        <Button
                          size="sm"
                          className="h-8 rounded-full px-4 text-xs font-semibold"
                          onClick={() =>
                            setDialogTarget({ item, mode: "clear" })
                          }
                        >
                          <Check className="mr-1.5 size-3.5" />
                          {ROLE_ACTION_LABEL[activeUser.role]}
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
                          Return to Beat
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
                      </div>
                    ) : item.status === "rejected" &&
                      activeUser.role === "pccf" ? (
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-medium text-red-700">
                          Closed as rejected
                        </span>
                        <Button
                          variant="outline"
                          size="sm"
                          className="h-8 rounded-full px-3 text-xs"
                          onClick={() => {
                            refileSubmission(
                              item.id,
                              activeUser,
                              "Reopened for corrected Beat entry",
                            );
                            notify({
                              title: "Reopened to Beat",
                              description:
                                "Beat Officer can now revise and resubmit.",
                              tone: "info",
                            });
                          }}
                        >
                          Reopen for Beat revision
                        </Button>
                      </div>
                    ) : isBeat ? (
                      <span className="text-xs text-muted-foreground">
                        {item.status === "approved"
                          ? "Finally approved at State level."
                          : item.status === "rejected"
                            ? "Rejected — view trail for remarks."
                            : item.currentLevel !== "done"
                              ? `Submitted · currently with ${ROLE_LABEL[item.currentLevel]} (view only)`
                              : "Status updated"}
                      </span>
                    ) : (
                      <span className="text-xs text-muted-foreground">
                        {item.status === "approved"
                          ? "Completed full chain · Finally approved at State level"
                          : item.status === "rejected"
                            ? "Closed as rejected"
                            : item.currentLevel !== "done"
                              ? `Waiting with ${ROLE_LABEL[item.currentLevel]}`
                              : "Workflow closed"}
                      </span>
                    )}

                    <span className="text-[11px] tabular-nums text-muted-foreground">
                      Updated {item.updatedAt}
                    </span>
                  </div>
                </div>

                {isExpanded && (
                  <div className="space-y-4 border-t border-border/60 bg-surface/50 px-4 py-4 sm:px-5">
                    {item.rowsData && item.rowsData.length > 0 && format ? (
                      <div>
                        <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                          Submitted input data ({item.rowsData.length} row
                          {item.rowsData.length === 1 ? "" : "s"})
                        </p>
                        <div className="overflow-x-auto rounded-xl border border-border/70 bg-card">
                          <table className="w-full text-left text-xs">
                            <thead className="border-b border-border/70 bg-surface/60">
                              <tr>
                                {format.columns.map((c) => (
                                  <th
                                    key={c.key}
                                    className="whitespace-nowrap px-3 py-2 font-semibold text-muted-foreground"
                                  >
                                    {c.label}
                                  </th>
                                ))}
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-border/50">
                              {item.rowsData.map((row, ri) => (
                                <tr key={ri}>
                                  {format.columns.map((c) => (
                                    <td
                                      key={c.key}
                                      className="whitespace-nowrap px-3 py-2 tabular-nums text-foreground"
                                    >
                                      {row[c.key] || "—"}
                                    </td>
                                  ))}
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    ) : null}

                    <div>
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
                  </div>
                )}
              </div>
            );
          })}
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-border bg-card py-14 text-center text-sm text-muted-foreground">
          {isBeat
            ? "No submissions for your Beat match the selected filter."
            : "No submissions match the selected filter."}
        </div>
      )}

      {/* Confirmation Dialog (Reviewers only) */}
      {!isBeat ? (
        <Dialog
          open={!!dialogTarget}
          onOpenChange={(open) => !open && setDialogTarget(null)}
        >
          <DialogContent>
            <DialogHeader>
              <DialogTitle className="display text-xl">
                {dialogTarget?.mode === "clear"
                  ? dialogNextRole === "done"
                    ? "Grant final State approval"
                    : dialogNextRole
                      ? `Verify & forward to ${ROLE_LABEL[dialogNextRole]}`
                      : "Clear submission forward"
                  : dialogTarget?.mode === "return"
                    ? "Return to Beat for correction"
                    : "Reject submission"}
              </DialogTitle>
              <DialogDescription>
                {dialogTarget?.item.schemeCode
                  ? `${dialogTarget.item.schemeCode} · `
                  : ""}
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
                    ? "Verified against field records."
                    : dialogTarget?.mode === "return"
                      ? "Specify which row or figure Beat needs to correct…"
                      : "Provide reason for rejection…"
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
                  ? "Confirm & forward"
                  : dialogTarget?.mode === "return"
                    ? "Send back to Beat"
                    : "Confirm reject"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      ) : null}
    </div>
  );
}

export default function ApprovalsPage() {
  return (
    <Suspense
      fallback={
        <div className="rounded-2xl border border-border/80 bg-card p-10 text-center text-sm text-muted-foreground">
          Loading approvals inbox…
        </div>
      }
    >
      <ApprovalsContent />
    </Suspense>
  );
}
