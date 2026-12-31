"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  CalendarClock,
  IndianRupee,
  Layers,
  Pencil,
  Target,
  TrendingUp,
} from "lucide-react";
import { ComparisonBarChart } from "@/components/charts/ComparisonBarChart";
import { SchemeRadarChart } from "@/components/charts/SchemeRadarChart";
import { ChartLegend, ChartPanel } from "@/components/charts/ChartPanel";
import {
  SchemeComboChart,
  SchemeMilestoneStrip,
} from "@/components/charts/SchemeProgressChart";
import { AccentIcon } from "@/components/AccentIcon";
import { SummaryStatTile } from "@/components/SummaryStatTile";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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
import type { SchemeProject } from "@/lib/schemes-data";
import {
  SCHEME_VISUAL,
  schemeFundPct,
  schemeHealthBand,
  schemePhysicalPct,
} from "@/lib/scheme-visual";
import { usePortalStore } from "@/lib/store";
import { cn } from "@/lib/utils";
import { BAND_BG, BAND_LABEL } from "@/lib/chart-theme";

function healthBadge(pct: number) {
  const band = schemeHealthBand(pct);
  const label =
    band === "high" ? "On track" : band === "medium" ? "Watch" : "At risk";
  return (
    <Badge variant="outline" className={cn("text-[10px] font-semibold", BAND_BG[band])}>
      {label} · {pct}%
    </Badge>
  );
}

export default function AppSchemesPage() {
  const { user } = useAuth();
  const { schemes, updateScheme } = usePortalStore();
  const [selected, setSelected] = useState(schemes[0]?.id ?? "");
  const [editOpen, setEditOpen] = useState(false);
  const [draft, setDraft] = useState<Partial<SchemeProject>>({});
  const [detailTab, setDetailTab] = useState("overview");

  const project = schemes.find((s) => s.id === selected) ?? schemes[0];
  const comparison = useMemo(() => schemeComparison(), []);
  const radarRows = useMemo(() => schemeRadarProfiles(), []);
  const visual = project ? SCHEME_VISUAL[project.id] : null;

  const totals = useMemo(() => {
    const budget = schemes.reduce((a, s) => a + s.financialBudgetLakh, 0);
    const utilised = schemes.reduce((a, s) => a + s.financialUtilisedLakh, 0);
    const delayed = schemes.reduce(
      (a, s) => a + s.milestones.filter((m) => m.status === "delayed").length,
      0,
    );
    const avgPhysical = Math.round(
      schemes.reduce((a, s) => a + schemePhysicalPct(s.physicalTarget, s.physicalAchieved), 0) /
        Math.max(1, schemes.length),
    );
    return { budget, utilised, delayed, avgPhysical };
  }, [schemes]);

  const barData = comparison.map((c) => ({
    label: c.name,
    target: c.target,
    achieved: c.achieved,
  }));

  function openEdit() {
    if (!project) return;
    setDraft({ ...project });
    setEditOpen(true);
  }

  function saveEdit() {
    if (project && draft.name) {
      updateScheme(project.id, draft);
      setEditOpen(false);
    }
  }

  return (
    <div className="space-y-6">
      {/* Subtle Institutional Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-border/70 pb-6 sm:flex-row sm:items-end">
        <div>
          <h1 className="display text-3xl font-semibold tracking-tight text-foreground sm:text-[2.15rem]">
            Projects & schemes
          </h1>
          <p className="mt-1.5 text-sm text-muted-foreground">
            Physical targets, fund utilisation, and milestones across IGDC,
            JICA-SCATFORM, academy, and research programmes.
          </p>
        </div>
        {user?.role === "pccf" ? (
          <Button
            size="sm"
            className="h-9 w-fit rounded-full px-4 text-xs font-semibold shadow-2xs"
            onClick={openEdit}
          >
            <Pencil className="mr-1.5 size-3.5" />
            Configure scheme
          </Button>
        ) : null}
      </div>

      <section className="grid divide-y divide-border/70 overflow-hidden rounded-2xl border border-border/80 bg-card shadow-2xs sm:grid-cols-2 sm:divide-x sm:divide-y-0 xl:grid-cols-4">
        <SummaryStatTile
          label="Active schemes"
          value={schemes.length}
          sub="Funded projects in MIS"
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
          label="Delayed milestones"
          value={totals.delayed}
          sub="Need intervention this quarter"
          icon={CalendarClock}
          accent={{
            bg: "bg-rose-100",
            border: "border-rose-200",
            icon: "text-rose-700",
          }}
        />
      </section>

      <div className="grid gap-6 xl:grid-cols-[1.05fr_0.95fr]">
        <div className="overflow-hidden rounded-2xl border border-border/80 bg-card shadow-2xs">
          <div className="border-b border-border/60 px-6 py-4">
            <h2 className="display text-base font-semibold text-foreground">
              Scheme portfolio
            </h2>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Select a programme to inspect targets, components, and milestones.
            </p>
          </div>
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead className="px-6 py-3 text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                  Scheme
                </TableHead>
                <TableHead className="py-3 text-right text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                  Physical
                </TableHead>
                <TableHead className="py-3 text-right text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                  Funds
                </TableHead>
                <TableHead className="px-6 py-3 text-right text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                  Health
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {schemes.map((s) => {
                const physical = schemePhysicalPct(s.physicalTarget, s.physicalAchieved);
                const fund = schemeFundPct(s.financialBudgetLakh, s.financialUtilisedLakh);
                const health = Math.min(physical, fund);
                const band = schemeHealthBand(health);
                const doneMilestones = s.milestones.filter((m) => m.status === "completed").length;
                const dotColor =
                  band === "high"
                    ? "bg-emerald-500"
                    : band === "medium"
                      ? "bg-amber-500"
                      : "bg-rose-500";
                const active = selected === s.id;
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
                          <p className="truncate text-sm font-medium text-foreground">
                            {s.shortCode}
                          </p>
                          <p className="truncate text-xs text-muted-foreground">
                            {s.name}
                          </p>
                          <p className="mt-0.5 truncate text-[11px] text-muted-foreground/80">
                            {s.leadOffice} · {doneMilestones}/{s.milestones.length} milestones
                          </p>
                        </div>
                      </div>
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
                        <span className="text-[10px] tabular-nums text-muted-foreground">
                          {s.physicalAchieved.toLocaleString("en-IN")}/
                          {s.physicalTarget.toLocaleString("en-IN")}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell className="py-3.5 text-right">
                      <div className="inline-flex flex-col items-end gap-1">
                        <span className="text-sm font-semibold tabular-nums text-foreground">
                          {fund}%
                        </span>
                        <Progress
                          value={fund}
                          className="h-1 w-14"
                          indicatorClassName="bg-amber-600"
                        />
                        <span className="text-[10px] tabular-nums text-muted-foreground">
                          ₹{s.financialUtilisedLakh.toLocaleString("en-IN")}L/₹
                          {s.financialBudgetLakh.toLocaleString("en-IN")}L
                        </span>
                      </div>
                    </TableCell>
                    <TableCell className="px-6 py-3.5 text-right">
                      <span className="inline-flex items-center justify-end gap-1.5 text-xs text-muted-foreground">
                        <span className={cn("size-2 rounded-full", dotColor)} />
                        {band === "high" ? "On track" : band === "medium" ? "Watch" : "At risk"}
                      </span>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>

        {project && visual ? (
          <div className="flex flex-col justify-between overflow-hidden rounded-2xl border border-border/80 bg-card shadow-2xs">
            <div>
              <div className="p-6 pb-5">
                <div className="flex items-start justify-between gap-4">
                  <div className="space-y-1">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                      {project.shortCode}
                    </p>
                    <h2 className="display text-xl font-semibold tracking-tight text-foreground">
                      {project.name}
                    </h2>
                  </div>
                  {healthBadge(
                    schemePhysicalPct(project.physicalTarget, project.physicalAchieved),
                  )}
                </div>
                <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground">
                  {project.objective}
                </p>
              </div>

              <div className="grid grid-cols-2 divide-x divide-border/70 border-y border-border/70 bg-surface/25">
                <div className="px-6 py-4">
                  <div className="flex items-baseline justify-between">
                    <span className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                      Physical
                    </span>
                    <span className="display text-xl font-semibold tabular-nums text-foreground">
                      {schemePhysicalPct(project.physicalTarget, project.physicalAchieved)}%
                    </span>
                  </div>
                  <Progress
                    value={schemePhysicalPct(project.physicalTarget, project.physicalAchieved)}
                    className="mt-2.5 h-1.5"
                    indicatorClassName="bg-emerald-600"
                  />
                  <div className="mt-2 flex items-center justify-between text-[11px] tabular-nums text-muted-foreground">
                    <span>
                      {project.physicalAchieved.toLocaleString("en-IN")} /{" "}
                      {project.physicalTarget.toLocaleString("en-IN")} units
                    </span>
                    <span>
                      {(project.physicalTarget - project.physicalAchieved).toLocaleString("en-IN")} left
                    </span>
                  </div>
                </div>

                <div className="px-6 py-4">
                  <div className="flex items-baseline justify-between">
                    <span className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                      Financial
                    </span>
                    <span className="display text-xl font-semibold tabular-nums text-foreground">
                      {schemeFundPct(project.financialBudgetLakh, project.financialUtilisedLakh)}%
                    </span>
                  </div>
                  <Progress
                    value={schemeFundPct(
                      project.financialBudgetLakh,
                      project.financialUtilisedLakh,
                    )}
                    className="mt-2.5 h-1.5"
                    indicatorClassName="bg-amber-600"
                  />
                  <div className="mt-2 flex items-center justify-between text-[11px] tabular-nums text-muted-foreground">
                    <span>
                      ₹{project.financialUtilisedLakh.toLocaleString("en-IN")}L / ₹
                      {project.financialBudgetLakh.toLocaleString("en-IN")}L
                    </span>
                    <span>
                      ₹{(project.financialBudgetLakh - project.financialUtilisedLakh).toLocaleString("en-IN")}L bal
                    </span>
                  </div>
                </div>
              </div>

              <div className="p-6 pt-5">
                <Tabs value={detailTab} onValueChange={setDetailTab}>
                  <div className="mb-4 flex items-center justify-between gap-3">
                    <TabsList className="h-8 rounded-full bg-surface/80 p-0.5">
                      <TabsTrigger value="overview" className="rounded-full px-3.5 text-xs">
                        Overview
                      </TabsTrigger>
                      <TabsTrigger value="milestones" className="rounded-full px-3.5 text-xs">
                        Milestones ({project.milestones.length})
                      </TabsTrigger>
                    </TabsList>

                    <Link
                      href={`/app/modules/${project.module}`}
                      className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
                    >
                      Open workspace
                      <ArrowUpRight className="size-3.5" />
                    </Link>
                  </div>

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
                        <dt className="text-muted-foreground">Milestones</dt>
                        <dd className="mt-1 font-medium tabular-nums text-foreground">
                          {project.milestones.filter((m) => m.status === "completed").length} of{" "}
                          {project.milestones.length} completed
                          {project.milestones.some((m) => m.status === "delayed")
                            ? ` · ${project.milestones.filter((m) => m.status === "delayed").length} delayed`
                            : ""}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-muted-foreground">Linked module</dt>
                        <dd className="mt-1 font-medium capitalize text-foreground">
                          {project.module}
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
        {project ? (
          <div className="flex flex-wrap items-center gap-3 text-sm">
            <AccentIcon
              icon={TrendingUp}
              size="sm"
              className={cn(visual?.bg, visual?.border)}
              iconClassName={visual?.icon}
            />
            <p className="text-muted-foreground">
              <span className="font-semibold text-foreground">{project.shortCode}</span> is{" "}
              {BAND_LABEL[schemeHealthBand(schemePhysicalPct(project.physicalTarget, project.physicalAchieved))].toLowerCase()}{" "}
              on physicals ({schemePhysicalPct(project.physicalTarget, project.physicalAchieved)}%)
              with{" "}
              {schemeFundPct(project.financialBudgetLakh, project.financialUtilisedLakh)}% of funds
              deployed.
            </p>
          </div>
        ) : null}
      </ChartPanel>

      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Configure scheme (admin)</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <div>
              <Label>Display name</Label>
              <Input
                value={draft.name ?? ""}
                onChange={(e) => setDraft({ ...draft, name: e.target.value })}
              />
            </div>
            <div>
              <Label>Objective</Label>
              <Input
                value={draft.objective ?? ""}
                onChange={(e) => setDraft({ ...draft, objective: e.target.value })}
              />
            </div>
          </div>
          <DialogFooter>
            <Button onClick={saveEdit}>Save</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}