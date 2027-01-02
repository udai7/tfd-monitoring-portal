"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  ArrowRight,
  CheckCircle2,
  Clock3,
  FileMinus2,
  FileSpreadsheet,
  Plus,
  RotateCcw,
} from "lucide-react";
import { LinkSpinner } from "@/components/LinkSpinner";
import { SummaryStatTile } from "@/components/SummaryStatTile";
import { WorkflowStepper } from "@/components/WorkflowStepper";
import { Button } from "@/components/ui/button";
import { CycleComplianceCard } from "@/components/dashboard/CycleComplianceCard";
import { DistrictComparisonPanel } from "@/components/dashboard/DistrictComparisonPanel";
import { useAuth } from "@/lib/auth";
import { dashboardKpiSparkline, districtTargetAchievement } from "@/lib/analytics";
import { ROLE_LABEL } from "@/lib/hierarchy";
import { DashboardVisualAnalytics } from "@/components/dashboard/DashboardVisualAnalytics";
import { usePortalStore } from "@/lib/store";

export default function DashboardPage() {
  const { user } = useAuth();
  const { submissionsForUser, pendingForUser, users, schemes, modules } =
    usePortalStore();
  const [compMode, setCompMode] = useState<"district" | "subdivision">(
    "district",
  );
  const [compDistrict, setCompDistrict] = useState<string>("all");

  const activeUser = user
    ? (users.find((u) => u.id === user.id || u.role === user.role) ?? user)
    : null;

  const districtAchievement = useMemo(
    () =>
      districtTargetAchievement(
        undefined,
        compMode,
        compMode === "subdivision" ? compDistrict : undefined,
      ),
    [compMode, compDistrict],
  );

  if (!activeUser) return null;
  const pending = pendingForUser(activeUser);
  const all = submissionsForUser(activeUser);
  const approved = all.filter((s) => s.status === "approved").length;
  const returned = all.filter((s) => s.status === "returned").length;
  const nil = all.filter((s) => s.status === "nil").length;
  const resubmitted = all.filter((s) => s.status === "resubmitted").length;
  const notSubmitted = all.filter((s) => s.status === "not_submitted").length;
  const totalCount = Math.max(1, all.length);
  const compliancePct = Math.round(
    ((approved + nil + pending.length + resubmitted) / totalCount) * 100,
  );

  const kpis = [
    {
      label: "Pending with you",
      value: pending.length,
      sub: `Actionable as ${ROLE_LABEL[activeUser.role]}`,
      icon: Clock3,
      sparkKey: "pending" as const,
      sparkColor: "#0284c7",
      accent: {
        bg: "bg-sky-100",
        border: "border-sky-200",
        icon: "text-sky-700",
        dot: "bg-sky-500",
      },
    },
    {
      label: "Approved returns",
      value: approved,
      sub: `${Math.round((approved / totalCount) * 100)}% of cycle`,
      icon: CheckCircle2,
      sparkKey: "approved" as const,
      sparkColor: "#059669",
      accent: {
        bg: "bg-emerald-100",
        border: "border-emerald-200",
        icon: "text-emerald-700",
        dot: "bg-emerald-600",
      },
    },
    {
      label: "Returned for edits",
      value: returned,
      sub: "Needs field correction",
      icon: RotateCcw,
      sparkKey: "returned" as const,
      sparkColor: "#e11d48",
      accent: {
        bg: "bg-rose-100",
        border: "border-rose-200",
        icon: "text-rose-700",
        dot: "bg-rose-500",
      },
    },
    {
      label: "Nil returns",
      value: nil,
      sub: "Signed zero-activity",
      icon: FileMinus2,
      sparkKey: "nil" as const,
      sparkColor: "#7c3aed",
      accent: {
        bg: "bg-violet-100",
        border: "border-violet-200",
        icon: "text-violet-700",
        dot: "bg-violet-500",
      },
    },
  ];

  // Exact sequential order: Beat → Range → DFO → SDFO → State → Cleared
  const chainTiers = [
    { label: "Beat", count: all.filter((s) => s.currentLevel === "beat").length },
    { label: "Range", count: all.filter((s) => s.currentLevel === "range").length },
    { label: "DFO", count: all.filter((s) => s.currentLevel === "dfo").length },
    { label: "SDFO", count: all.filter((s) => s.currentLevel === "sdfo").length },
    { label: "State", count: all.filter((s) => s.currentLevel === "pccf").length },
    { label: "Cleared", count: all.filter((s) => s.currentLevel === "done").length },
  ];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-5 border-b border-border/70 pb-6 sm:flex-row sm:items-end">
        <div>
          <div className="mb-2 flex items-center gap-2 text-xs font-medium text-muted-foreground">
            <span className="size-1.5 rounded-full bg-primary" />
            <span>
              {ROLE_LABEL[activeUser.role]} · {activeUser.office}
            </span>
          </div>
          <h1 className="display text-3xl font-semibold tracking-tight text-foreground sm:text-[2.15rem]">
            Monitoring desk
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm text-muted-foreground">
            {schemes.filter((s) => s.status === "published").length} published schemes ·{" "}
            {modules.length} modules · Scoped to{" "}
            <span className="font-medium text-foreground">
              {activeUser.district === "State"
                ? "the whole State"
                : activeUser.district}
            </span>
            .
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {activeUser.role === "pccf" ? (
            <>
              <Button
                asChild
                variant="outline"
                size="sm"
                className="h-9 rounded-full border-emerald-200 bg-emerald-50 px-4 text-xs font-semibold text-emerald-800 hover:bg-emerald-100"
              >
                <Link href="/app/modules?create=1">
                  <LinkSpinner
                    className="mr-1.5"
                    fallback={<Plus className="mr-1.5 size-3.5" />}
                  />
                  New module
                </Link>
              </Button>
              <Button
                asChild
                size="sm"
                className="h-9 rounded-full px-4 text-xs font-semibold shadow-2xs"
              >
                <Link href="/app/schemes?create=1">
                  <LinkSpinner
                    className="mr-1.5"
                    fallback={<Plus className="mr-1.5 size-3.5" />}
                  />
                  Publish scheme
                </Link>
              </Button>
            </>
          ) : (
            <Button
              asChild
              variant="outline"
              size="sm"
              className="h-9 rounded-full border-border/80 bg-card px-4 text-xs font-medium shadow-2xs"
            >
              <Link href="/app/reports">
                <FileSpreadsheet className="mr-1.5 size-3.5 text-primary" />
                Consolidated packs
              </Link>
            </Button>
          )}
          <Button
            asChild
            variant={activeUser.role === "pccf" ? "outline" : "default"}
            size="sm"
            className="h-9 rounded-full px-4 text-xs font-semibold shadow-2xs"
          >
            <Link href="/app/approvals">
              Approvals inbox ({pending.length})
              <LinkSpinner
                className="ml-1.5"
                fallback={<ArrowRight className="ml-1.5 size-3.5" />}
              />
            </Link>
          </Button>
        </div>
      </div>

      {/* Interactive Workflow Banner */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-emerald-200/80 bg-emerald-50/40 p-5 shadow-2xs lg:flex-row lg:items-center">
        <div className="space-y-2">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-emerald-900">
            Active demo flow · Jump roles anytime from top-right dropdown
          </p>
          <WorkflowStepper
            currentLevel={activeUser.role}
            status={pending.length > 0 ? "pending" : "draft"}
          />
        </div>
        <div className="flex shrink-0 flex-wrap items-center gap-2">
          {pending.length > 0 ? (
            <Button asChild size="sm" className="rounded-full text-xs font-semibold">
              <Link
                href={
                  activeUser.role === "beat" && pending[0]
                    ? `/app/formats/${pending[0].formatId}/entry?submissionId=${pending[0].id}`
                    : "/app/approvals"
                }
              >
                {activeUser.role === "beat"
                  ? `Open ${pending.length} pending form(s)`
                  : `Review ${pending.length} waiting item(s)`}
                <LinkSpinner
                  className="ml-1.5"
                  fallback={<ArrowRight className="ml-1.5 size-3.5" />}
                />
              </Link>
            </Button>
          ) : (
            <span className="text-xs font-medium text-emerald-800">
              All clear at {ROLE_LABEL[activeUser.role]} desk
            </span>
          )}
        </div>
      </div>

      {/* Unified Hairline KPI Strip */}
      <section
        aria-label="Cycle summary"
        className="grid divide-y divide-border/70 overflow-hidden rounded-2xl border border-border/80 bg-card shadow-2xs sm:grid-cols-2 sm:divide-x sm:divide-y-0 xl:grid-cols-4"
      >
        {kpis.map((kpi) => (
          <SummaryStatTile
            key={kpi.label}
            label={kpi.label}
            value={kpi.value}
            sub={kpi.sub}
            icon={kpi.icon}
            accent={kpi.accent}
            sparkline={dashboardKpiSparkline(kpi.sparkKey)}
            sparklineColor={kpi.sparkColor}
          />
        ))}
      </section>

      <DashboardVisualAnalytics />

      <CycleComplianceCard
        submissions={all}
        compliancePct={compliancePct}
        trackedCount={all.length}
        filedCount={all.length - notSubmitted}
        chainTiers={chainTiers}
      />

      <DistrictComparisonPanel
        mode={compMode}
        onModeChange={(next) => {
          setCompMode(next);
          if (next === "district") setCompDistrict("all");
        }}
        districtFilter={compDistrict}
        onDistrictFilterChange={setCompDistrict}
        rows={districtAchievement}
      />
    </div>
  );
}
