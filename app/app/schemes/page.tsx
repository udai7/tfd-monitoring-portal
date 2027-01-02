"use client";

import { Suspense, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Archive,
  ArrowUpRight,
  CalendarClock,
  CheckCircle2,
  FileEdit,
  IndianRupee,
  Layers,
  Pencil,
  Plus,
  Send,
  Target,
  Trash2,
  TrendingUp,
} from "lucide-react";
import { ComparisonBarChart } from "@/components/charts/ComparisonBarChart";
import { SchemeRadarChart } from "@/components/charts/SchemeRadarChart";
import { ChartLegend, ChartPanel } from "@/components/charts/ChartPanel";
import {
  SchemeComboChart,
  SchemeMilestoneStrip,
} from "@/components/charts/SchemeProgressChart";
import { SchemeBuilderDialog } from "@/components/schemes/SchemeBuilderDialog";
import {
  RoleStatusBadge,
  SchemeModuleEntriesView,
} from "@/components/schemes/SchemeModuleEntriesView";
import { AccentIcon } from "@/components/AccentIcon";
import { LinkSpinner } from "@/components/LinkSpinner";
import { SummaryStatTile } from "@/components/SummaryStatTile";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { schemeComparison, schemeRadarProfiles } from "@/lib/analytics";
import { useAuth } from "@/lib/auth";
import { getModuleAccent } from "@/lib/module-accent";
import { getModuleIcon } from "@/lib/module-icons";
import type { SchemeProject } from "@/lib/schemes-data";
import {
  getSchemeVisual,
  schemeFundPct,
  schemeHealthBand,
  schemePhysicalPct,
} from "@/lib/scheme-visual";
import { usePortalStore } from "@/lib/store";
import { useToast } from "@/lib/toast";
import { cn } from "@/lib/utils";
import { BAND_BG, BAND_LABEL } from "@/lib/chart-theme";
import type { SchemeStatus } from "@/lib/types";

function healthBadge(pct: number) {
  const band = schemeHealthBand(pct);
  const label =
    band === "high" ? "On track" : band === "medium" ? "Watch" : "At risk";
  return (
    <Badge
      variant="outline"
      className={cn("text-[10px] font-semibold", BAND_BG[band])}
    >
      {label} · {pct}%
    </Badge>
  );
}

function statusPill(status: SchemeStatus) {
  if (status === "published") {
    return (
      <Badge
        variant="outline"
        className="rounded-full border-emerald-200 bg-emerald-50 text-[10px] font-semibold text-emerald-800"
      >
        <CheckCircle2 className="mr-1 size-3" />
        Published
      </Badge>
    );
  }
  if (status === "archived") {
    return (
      <Badge
        variant="outline"
        className="rounded-full border-slate-200 bg-slate-100 text-[10px] font-semibold text-slate-700"
      >
        Archived
      </Badge>
    );
  }
  return (
    <Badge
      variant="outline"
      className="rounded-full border-amber-200 bg-amber-50 text-[10px] font-semibold text-amber-900"
    >
      Draft
    </Badge>
  );
}

function AppSchemesContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user } = useAuth();
  const { notify } = useToast();
  const {
    schemes,
    modules,
    formats,
    users,
    submissionsForUser,
    publishScheme,
    archiveScheme,
    deleteScheme,
  } = usePortalStore();

  const activeUser = user
    ? (users.find((u) => u.id === user.id || u.role === user.role) ?? user)
    : null;
  const canManage = activeUser?.role === "pccf";
  const isBeat = activeUser?.role === "beat";
  const scopedSubmissions = useMemo(
    () => (activeUser ? submissionsForUser(activeUser) : []),
    [activeUser, submissionsForUser],
  );

  const [statusFilter, setStatusFilter] = useState<"all" | SchemeStatus>("all");
  const qSel = searchParams.get("selected");
  const qCreate = searchParams.get("create") === "1";
  const [manualSelected, setSelected] = useState<string>("");
  const selected = manualSelected || qSel || schemes[0]?.id || "";
  const [builderOpen, setBuilderOpen] = useState(false);
  const [editingScheme, setEditingScheme] = useState<SchemeProject | null>(null);
  const [builderTab, setBuilderTab] = useState<"details" | "modules" | "publish">(
    "details",
  );
  const [detailTab, setDetailTab] = useState("modules");

  const effectiveBuilderOpen = builderOpen || (qCreate && canManage);
  function handleBuilderOpenChange(next: boolean) {
    setBuilderOpen(next);
    if (!next && qCreate) {
      router.replace("/app/schemes");
    }
  }

  const filteredSchemes = useMemo(
    () =>
      statusFilter === "all"
        ? schemes
        : schemes.filter((s) => s.status === statusFilter),
    [schemes, statusFilter],
  );

  const project =
    filteredSchemes.find((s) => s.id === selected) ??
    schemes.find((s) => s.id === selected) ??
    filteredSchemes[0] ??
    schemes[0];

  const comparison = useMemo(() => schemeComparison(schemes), [schemes]);
  const radarRows = useMemo(() => schemeRadarProfiles(schemes), [schemes]);
  const visual = project
    ? getSchemeVisual(project.id, project.accentKey, project.iconKey)
    : null;

  const totals = useMemo(() => {
    const budget = schemes.reduce((a, s) => a + s.financialBudgetLakh, 0);
    const utilised = schemes.reduce((a, s) => a + s.financialUtilisedLakh, 0);
    const published = schemes.filter((s) => s.status === "published").length;
    const avgPhysical = Math.round(
      schemes.reduce(
        (a, s) => a + schemePhysicalPct(s.physicalTarget, s.physicalAchieved),
        0,
      ) / Math.max(1, schemes.length),
    );
    return { budget, utilised, published, avgPhysical };
  }, [schemes]);

  const barData = comparison.map((c) => ({
    label: c.name,
    target: c.target,
    achieved: c.achieved,
  }));

  function openNewScheme() {
    setEditingScheme(null);
    setBuilderTab("details");
    setBuilderOpen(true);
  }

  function openEditScheme(
    scheme: SchemeProject,
    tab: "details" | "modules" | "publish" = "details",
  ) {
    setEditingScheme(scheme);
    setBuilderTab(tab);
    setBuilderOpen(true);
  }

  function handleQuickPublish(scheme: SchemeProject) {
    if (!activeUser) return;
    if (scheme.attachedModules.length === 0) {
      openEditScheme(scheme, "modules");
      notify({
        title: "Attach a module first",
        description: "Add at least one module and input form before publishing.",
        tone: "warning",
      });
      return;
    }
    const { dispatchedCount } = publishScheme(scheme.id, activeUser);
    notify({
      title: `${scheme.shortCode} published`,
      description: `${dispatchedCount} form task(s) dispatched to Beat. Switch to Beat profile to enter data.`,
    });
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-border/70 pb-6 sm:flex-row sm:items-end">
        <div>
          <h1 className="display text-3xl font-semibold tracking-tight text-foreground sm:text-[2.15rem]">
            Projects & schemes
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm text-muted-foreground">
            Publish schemes like IGDC & JICA, attach existing or custom modules with custom Beat input forms, and track progress across Beat → Range → DFO → SDFO → State.
          </p>
        </div>
        {canManage ? (
          <div className="flex flex-wrap items-center gap-2">
            {project ? (
              <Button
                variant="outline"
                size="sm"
                className="h-9 rounded-full px-4 text-xs font-medium"
                onClick={() => openEditScheme(project, "modules")}
              >
                <Pencil className="mr-1.5 size-3.5" />
                Edit {project.shortCode}
              </Button>
            ) : null}
            <Button
              size="sm"
              className="h-9 rounded-full px-4 text-xs font-semibold shadow-2xs"
              onClick={openNewScheme}
            >
              <Plus className="mr-1.5 size-3.5" />
              New / publish scheme
            </Button>
          </div>
        ) : (
          <p className="max-w-[260px] rounded-xl border border-border/80 bg-card px-3.5 py-2 text-[11px] text-muted-foreground">
            Switch to <strong className="text-foreground">State (PCCF)</strong> in the profile dropdown to create or publish schemes.
          </p>
        )}
      </div>

      <section className="grid divide-y divide-border/70 overflow-hidden rounded-2xl border border-border/80 bg-card shadow-2xs sm:grid-cols-2 sm:divide-x sm:divide-y-0 xl:grid-cols-4">
        <SummaryStatTile
          label="Total schemes"
          value={schemes.length}
          sub={`${totals.published} published to field`}
          icon={Layers}
          accent={{
            bg: "bg-violet-100",
            border: "border-violet-200",
            icon: "text-violet-700",
          }}
        />
        <SummaryStatTile
          label="Avg physical"
          value={`${totals.avgPhysical}%`}
          sub="Weighted across programmes"
          icon={Target}
          accent={{
            bg: "bg-emerald-100",
            border: "border-emerald-200",
            icon: "text-emerald-700",
          }}
        />
        <SummaryStatTile
          label="Fund utilised"
          value={`₹${totals.utilised.toLocaleString("en-IN")}L`}
          sub={`of ₹${totals.budget.toLocaleString("en-IN")}L budget`}
          icon={IndianRupee}
          accent={{
            bg: "bg-amber-100",
            border: "border-amber-200",
            icon: "text-amber-800",
          }}
        />
        <SummaryStatTile
          label="Draft schemes"
          value={schemes.filter((s) => s.status === "draft").length}
          sub="Ready to configure & publish"
          icon={CalendarClock}
          accent={{
            bg: "bg-sky-100",
            border: "border-sky-200",
            icon: "text-sky-700",
          }}
        />
      </section>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <Tabs
          value={statusFilter}
          onValueChange={(v) => setStatusFilter(v as typeof statusFilter)}
        >
          <TabsList className="h-9 rounded-full border border-border/80 bg-surface/70 p-1">
            <TabsTrigger value="all" className="rounded-full px-3.5 text-xs">
              All ({schemes.length})
            </TabsTrigger>
            <TabsTrigger value="published" className="rounded-full px-3.5 text-xs">
              Published ({schemes.filter((s) => s.status === "published").length})
            </TabsTrigger>
            <TabsTrigger value="draft" className="rounded-full px-3.5 text-xs">
              Drafts ({schemes.filter((s) => s.status === "draft").length})
            </TabsTrigger>
            <TabsTrigger value="archived" className="rounded-full px-3.5 text-xs">
              Archived ({schemes.filter((s) => s.status === "archived").length})
            </TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.02fr_0.98fr]">
        <div className="overflow-hidden rounded-2xl border border-border/80 bg-card shadow-2xs">
          <div className="border-b border-border/60 px-6 py-4">
            <h2 className="display text-base font-semibold text-foreground">
              Scheme portfolio
            </h2>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Select a scheme to inspect its attached modules, Beat input forms, and clearance progress.
            </p>
          </div>
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead className="px-6 py-3 text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                  Scheme
                </TableHead>
                <TableHead className="py-3 text-right text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                  Modules
                </TableHead>
                <TableHead className="py-3 text-right text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                  Physical
                </TableHead>
                <TableHead className="px-6 py-3 text-right text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                  Status
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredSchemes.map((s) => {
                const physical = schemePhysicalPct(
                  s.physicalTarget,
                  s.physicalAchieved,
                );
                const active = project?.id === s.id;
                return (
                  <TableRow
                    key={s.id}
                    onClick={() => setSelected(s.id)}
                    className={cn(
                      "cursor-pointer border-border/50 transition-colors",
                      active
                        ? "bg-surface/80 hover:bg-surface/80"
                        : "hover:bg-surface/40",
                    )}
                  >
                    <TableCell className="px-6 py-3.5">
                      <div className="flex items-center gap-3">
                        <span
                          className={cn(
                            "h-8 w-0.5 shrink-0 rounded-full transition-opacity",
                            active ? "bg-primary opacity-100" : "opacity-0",
                          )}
                        />
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <p className="truncate text-sm font-semibold text-foreground">
                              {s.shortCode}
                            </p>
                            {s.isCustom ? (
                              <Badge className="h-4 rounded-full bg-emerald-600 px-1.5 text-[9px] text-white hover:bg-emerald-600">
                                New
                              </Badge>
                            ) : null}
                          </div>
                          <p className="truncate text-xs text-muted-foreground">
                            {s.name}
                          </p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="py-3.5 text-right text-xs font-medium tabular-nums text-muted-foreground">
                      {s.attachedModules.length} form{s.attachedModules.length === 1 ? "" : "s"}
                    </TableCell>
                    <TableCell className="py-3.5 text-right">
                      <div className="inline-flex flex-col items-end gap-1">
                        <span className="text-sm font-semibold tabular-nums text-foreground">
                          {physical}%
                        </span>
                        <Progress
                          value={physical}
                          className="h-1 w-14"
                          indicatorClassName="bg-emerald-600"
                        />
                      </div>
                    </TableCell>
                    <TableCell className="px-6 py-3.5 text-right">
                      {statusPill(s.status)}
                    </TableCell>
                  </TableRow>
                );
              })}
              {filteredSchemes.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={4}
                    className="py-10 text-center text-xs text-muted-foreground"
                  >
                    No schemes in this status.
                  </TableCell>
                </TableRow>
              ) : null}
            </TableBody>
          </Table>
        </div>

        {project && visual ? (
          <div className="flex flex-col justify-between overflow-hidden rounded-2xl border border-border/80 bg-card shadow-2xs">
            <div>
              <div className="p-6 pb-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                        {project.shortCode}
                      </p>
                      {statusPill(project.status)}
                    </div>
                    <h2 className="display text-xl font-semibold tracking-tight text-foreground">
                      {project.name}
                    </h2>
                  </div>
                  {healthBadge(
                    schemePhysicalPct(
                      project.physicalTarget,
                      project.physicalAchieved,
                    ),
                  )}
                </div>
                <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground">
                  {project.objective}
                </p>

                {canManage ? (
                  <div className="mt-4 flex flex-wrap items-center gap-2">
                    {project.status === "draft" ? (
                      <Button
                        size="sm"
                        className="h-8 rounded-full px-4 text-xs font-semibold"
                        onClick={() => handleQuickPublish(project)}
                      >
                        <Send className="mr-1.5 size-3.5" />
                        Publish & send to Beat
                      </Button>
                    ) : null}
                    <Button
                      variant="outline"
                      size="sm"
                      className="h-8 rounded-full text-xs"
                      onClick={() => openEditScheme(project, "modules")}
                    >
                      <Plus className="mr-1 size-3.5" />
                      Attach module / edit forms
                    </Button>
                    {project.status === "published" ? (
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-8 rounded-full text-xs text-muted-foreground"
                        onClick={() => {
                          if (!activeUser) return;
                          archiveScheme(project.id, activeUser);
                          notify({
                            title: "Scheme archived",
                            description: `${project.shortCode} moved to archive.`,
                          });
                        }}
                      >
                        <Archive className="mr-1 size-3.5" />
                        Archive
                      </Button>
                    ) : project.isCustom ? (
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-8 rounded-full text-xs text-rose-600 hover:bg-rose-50 hover:text-rose-700"
                        onClick={() => {
                          if (!activeUser) return;
                          deleteScheme(project.id, activeUser);
                          notify({
                            title: "Draft deleted",
                            description: `${project.shortCode} removed.`,
                          });
                        }}
                      >
                        <Trash2 className="mr-1 size-3.5" />
                        Delete
                      </Button>
                    ) : null}
                  </div>
                ) : null}
              </div>

              <div className="grid grid-cols-2 divide-x divide-border/70 border-y border-border/70 bg-surface/25">
                <div className="px-6 py-3.5">
                  <div className="flex items-baseline justify-between">
                    <span className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                      Physical ({project.physicalUnit ?? "ha"})
                    </span>
                    <span className="display text-lg font-semibold tabular-nums text-foreground">
                      {schemePhysicalPct(
                        project.physicalTarget,
                        project.physicalAchieved,
                      )}
                      %
                    </span>
                  </div>
                  <Progress
                    value={schemePhysicalPct(
                      project.physicalTarget,
                      project.physicalAchieved,
                    )}
                    className="mt-2 h-1.5"
                    indicatorClassName="bg-emerald-600"
                  />
                  <p className="mt-1.5 text-[11px] tabular-nums text-muted-foreground">
                    {project.physicalAchieved.toLocaleString("en-IN")} /{" "}
                    {project.physicalTarget.toLocaleString("en-IN")}{" "}
                    {project.physicalUnit ?? "ha"}
                  </p>
                </div>

                <div className="px-6 py-3.5">
                  <div className="flex items-baseline justify-between">
                    <span className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                      Financial
                    </span>
                    <span className="display text-lg font-semibold tabular-nums text-foreground">
                      {schemeFundPct(
                        project.financialBudgetLakh,
                        project.financialUtilisedLakh,
                      )}
                      %
                    </span>
                  </div>
                  <Progress
                    value={schemeFundPct(
                      project.financialBudgetLakh,
                      project.financialUtilisedLakh,
                    )}
                    className="mt-2 h-1.5"
                    indicatorClassName="bg-amber-600"
                  />
                  <p className="mt-1.5 text-[11px] tabular-nums text-muted-foreground">
                    ₹{project.financialUtilisedLakh.toLocaleString("en-IN")}L / ₹
                    {project.financialBudgetLakh.toLocaleString("en-IN")}L
                  </p>
                </div>
              </div>

              <div className="p-6 pt-5">
                <Tabs value={detailTab} onValueChange={setDetailTab}>
                  <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                    <TabsList className="h-8 rounded-full bg-surface/80 p-0.5">
                      <TabsTrigger
                        value="modules"
                        className="rounded-full px-3 text-xs"
                      >
                        Modules & forms ({project.attachedModules.length})
                      </TabsTrigger>
                      <TabsTrigger
                        value="entries"
                        className="rounded-full px-3 text-xs"
                      >
                        {isBeat ? "My entries" : "Beat entries"}
                      </TabsTrigger>
                      <TabsTrigger
                        value="overview"
                        className="rounded-full px-3 text-xs"
                      >
                        Overview
                      </TabsTrigger>
                      <TabsTrigger
                        value="milestones"
                        className="rounded-full px-3 text-xs"
                      >
                        Milestones ({project.milestones.length})
                      </TabsTrigger>
                    </TabsList>

                    <Link
                      href={`/app/approvals?scheme=${project.id}`}
                      className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
                    >
                      View submissions
                      <ArrowUpRight className="size-3.5" />
                    </Link>
                  </div>

                  <TabsContent value="modules" className="mt-0 space-y-3">
                    {project.attachedModules.length === 0 ? (
                      <div className="rounded-xl border border-dashed border-border bg-surface/30 p-6 text-center text-xs text-muted-foreground">
                        No modules attached yet. Click “Attach module / edit forms” above.
                      </div>
                    ) : (
                      project.attachedModules.map((att) => {
                        const mod = modules.find((m) => m.id === att.moduleId);
                        const fmt = formats.find((f) => f.id === att.formatId);
                        const accent = getModuleAccent(
                          att.moduleId,
                          mod?.accentKey,
                        );
                        const ModIcon = getModuleIcon(
                          att.moduleId,
                          mod?.iconKey,
                        );
                        const relatedSubs = scopedSubmissions.filter(
                          (sub) =>
                            sub.schemeId === project.id &&
                            sub.formatId === att.formatId,
                        );
                        const beatTask = relatedSubs.find(
                          (sub) =>
                            sub.currentLevel === "beat" &&
                            (sub.status === "not_submitted" ||
                              sub.status === "returned" ||
                              sub.status === "draft"),
                        );
                        const latestSub = relatedSubs[0];

                        return (
                          <div
                            key={att.id}
                            className={cn(
                              "rounded-xl border border-l-4 border-border/80 bg-surface/25 p-3.5",
                              accent.stripe,
                            )}
                          >
                            <div className="flex flex-wrap items-start justify-between gap-2">
                              <div className="min-w-0 space-y-1">
                                <div className="flex flex-wrap items-center gap-1.5">
                                  <ModIcon className={cn("size-3.5", accent.icon)} />
                                  <Link
                                    href={`/app/modules/${att.moduleId}`}
                                    className="text-xs font-semibold text-foreground hover:text-primary hover:underline"
                                  >
                                    {mod?.name ?? att.moduleId}
                                  </Link>
                                  <Badge
                                    variant="secondary"
                                    className="h-4 rounded-full px-1.5 text-[9px]"
                                  >
                                    {fmt?.code ?? att.formatId}
                                  </Badge>
                                </div>
                                <p className="text-xs font-medium text-foreground/90">
                                  {fmt?.title ?? "Custom input form"}
                                </p>
                                {att.instructions ? (
                                  <p className="text-[11px] text-muted-foreground">
                                    {att.instructions}
                                  </p>
                                ) : null}
                              </div>

                              <div className="flex shrink-0 items-center gap-1.5">
                                {latestSub && activeUser ? (
                                  <RoleStatusBadge
                                    sub={latestSub}
                                    viewerRole={activeUser.role}
                                  />
                                ) : null}
                                {fmt &&
                                !fmt.missing &&
                                project.status === "published" ? (
                                  isBeat ? (
                                    beatTask || !latestSub ? (
                                      <Button
                                        asChild
                                        size="xs"
                                        className="h-7 rounded-full px-2.5 text-[11px]"
                                      >
                                        <Link
                                          href={
                                            beatTask
                                              ? `/app/formats/${fmt.id}/entry?submissionId=${beatTask.id}`
                                              : `/app/formats/${fmt.id}/entry?schemeId=${project.id}`
                                          }
                                        >
                                          <LinkSpinner
                                            className="mr-1 size-3"
                                            fallback={
                                              <FileEdit className="mr-1 size-3" />
                                            }
                                          />
                                          {beatTask?.status === "returned"
                                            ? "Fix & resubmit"
                                            : "Enter data"}
                                        </Link>
                                      </Button>
                                    ) : (
                                      <Button
                                        asChild
                                        size="xs"
                                        variant="outline"
                                        className="h-7 rounded-full px-2.5 text-[11px]"
                                      >
                                        <Link href="/app/approvals">
                                          Track status
                                        </Link>
                                      </Button>
                                    )
                                  ) : (
                                    <Button
                                      asChild
                                      size="xs"
                                      variant="outline"
                                      className="h-7 rounded-full px-2.5 text-[11px]"
                                    >
                                      <Link
                                        href={`/app/approvals?scheme=${project.id}`}
                                      >
                                        Review
                                      </Link>
                                    </Button>
                                  )
                                ) : null}
                              </div>
                            </div>

                            {fmt ? (
                              <div className="mt-2.5 flex flex-wrap gap-1">
                                {fmt.columns.map((c) => (
                                  <span
                                    key={c.key}
                                    className="rounded-md border border-border/70 bg-card px-2 py-0.5 text-[10px] text-muted-foreground"
                                  >
                                    {c.label}
                                    {c.type && c.type !== "text"
                                      ? ` (${c.type})`
                                      : c.numeric
                                        ? " (number)"
                                        : ""}
                                  </span>
                                ))}
                              </div>
                            ) : null}
                          </div>
                        );
                      })
                    )}
                  </TabsContent>

                  <TabsContent value="entries" className="mt-0">
                    {activeUser ? (
                      <SchemeModuleEntriesView
                        scheme={project}
                        modules={modules}
                        formats={formats}
                        submissions={scopedSubmissions}
                        viewer={activeUser}
                      />
                    ) : null}
                  </TabsContent>

                  <TabsContent value="overview" className="mt-0 space-y-5">
                    <dl className="grid grid-cols-2 gap-4 rounded-xl border border-border/70 bg-surface/25 p-4 text-xs">
                      <div>
                        <dt className="text-muted-foreground">Lead office</dt>
                        <dd className="mt-1 font-medium text-foreground">
                          {project.leadOffice}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-muted-foreground">Reporting period</dt>
                        <dd className="mt-1 font-medium text-foreground">
                          {project.reportingPeriod}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-muted-foreground">Published</dt>
                        <dd className="mt-1 font-medium text-foreground">
                          {project.publishedAt
                            ? `${project.publishedAt}`
                            : "Not published yet"}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-muted-foreground">Dispatch scope</dt>
                        <dd className="mt-1 font-medium capitalize text-foreground">
                          {project.targetScope?.mode === "all"
                            ? "All State Offices"
                            : project.targetScope?.mode === "district"
                              ? `District: ${project.targetScope.districts?.join(", ")}`
                              : `Beat: ${project.targetScope?.beats?.join(", ") || "Laxmipur Beat"}`}
                        </dd>
                      </div>
                    </dl>

                    <div>
                      <p className="mb-2 text-xs text-muted-foreground">
                        Components ({project.components.length})
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {project.components.map((c) => (
                          <span
                            key={c}
                            className="rounded-full border border-border/80 bg-surface/50 px-2.5 py-0.5 text-[11px] font-medium text-foreground/90"
                          >
                            {c}
                          </span>
                        ))}
                      </div>
                    </div>
                  </TabsContent>

                  <TabsContent value="milestones" className="mt-0">
                    <SchemeMilestoneStrip project={project} />
                  </TabsContent>
                </Tabs>
              </div>
            </div>
          </div>
        ) : null}
      </div>

      <ChartPanel
        title="Multi-axis scheme profile"
        description="Physical, fund, milestone, and reporting completion compared across all programmes (0–100 scale)."
        className="mb-4"
      >
        <SchemeRadarChart rows={radarRows} />
      </ChartPanel>

      <div className="grid gap-4 lg:grid-cols-2">
        <ChartPanel
          title="Scheme-wise target vs. achievement"
          description="Physical targets compared with progress; bar colour reflects performance band."
          legend={
            <ChartLegend
              items={[
                { label: "Target", color: "#94a3b8", dashed: true },
                { label: "Achieved", color: "#059669" },
              ]}
            />
          }
        >
          <ComparisonBarChart data={barData} colorByPerformance />
        </ChartPanel>

        <ChartPanel
          title="Funds vs. physical pace"
          description="Bars: utilisation (₹ lakh). Line: physical completion %."
          legend={
            <ChartLegend
              items={[
                { label: "Utilised", color: "#0d9488" },
                { label: "Physical %", color: "#7c3aed" },
              ]}
            />
          }
        >
          <SchemeComboChart schemes={comparison} />
        </ChartPanel>
      </div>

      <ChartPanel
        title="Portfolio signal"
        description="Quick read on whether delivery and spending are aligned for the selected scheme."
      >
        {project && visual ? (
          <div className="flex flex-wrap items-center gap-3 text-sm">
            <AccentIcon
              icon={TrendingUp}
              size="sm"
              className={cn(visual.bg, visual.border)}
              iconClassName={visual.icon}
            />
            <p className="text-muted-foreground">
              <span className="font-semibold text-foreground">
                {project.shortCode}
              </span>{" "}
              is{" "}
              {BAND_LABEL[
                schemeHealthBand(
                  schemePhysicalPct(
                    project.physicalTarget,
                    project.physicalAchieved,
                  ),
                )
              ].toLowerCase()}{" "}
              on physicals (
              {schemePhysicalPct(
                project.physicalTarget,
                project.physicalAchieved,
              )}
              %) with{" "}
              {schemeFundPct(
                project.financialBudgetLakh,
                project.financialUtilisedLakh,
              )}
              % of funds deployed.
            </p>
          </div>
        ) : null}
      </ChartPanel>

      {activeUser ? (
        <SchemeBuilderDialog
          open={effectiveBuilderOpen}
          onOpenChange={handleBuilderOpenChange}
          actor={activeUser}
          editingScheme={qCreate && !builderOpen ? null : editingScheme}
          defaultTab={qCreate && !builderOpen ? "details" : builderTab}
          onPublished={(schemeId) => setSelected(schemeId)}
        />
      ) : null}
    </div>
  );
}

export default function AppSchemesPage() {
  return (
    <Suspense
      fallback={
        <div className="rounded-2xl border border-border/80 bg-card p-10 text-center text-sm text-muted-foreground">
          Loading schemes…
        </div>
      }
    >
      <AppSchemesContent />
    </Suspense>
  );
}
