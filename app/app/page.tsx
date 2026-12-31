"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  AlertCircle,
  ArrowRight,
  ArrowUpRight,
  Bell,
  CheckCircle2,
  Clock3,
  FileEdit,
  FileMinus2,
  FileSpreadsheet,
  GitBranch,
  RotateCcw,
} from "lucide-react";
import { ModuleAccentIcon } from "@/components/ModuleAccentIcon";
import { StatusChip } from "@/components/StatusChip";
import { SummaryStatTile } from "@/components/SummaryStatTile";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAuth } from "@/lib/auth";
import { FORMATS, formatsFor, MODULES } from "@/lib/formats";
import { DISTRICTS, ROLE_LABEL } from "@/lib/hierarchy";
import { getModuleIcon } from "@/lib/module-icons";
import { NOTICES, pendingFor, submissionsFor } from "@/lib/submissions";
import { getStatusAccent } from "@/lib/status-accent";
import { cn } from "@/lib/utils";

export default function DashboardPage() {
  const { user } = useAuth();
  const router = useRouter();
  const [quickFormat, setQuickFormat] = useState(FORMATS[0]?.id ?? "");

  if (!user) return null;

  const pending = pendingFor(user);
  const all = submissionsFor(user);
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
      sub: "Awaiting review",
      icon: Clock3,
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
      accent: {
        bg: "bg-violet-100",
        border: "border-violet-200",
        icon: "text-violet-700",
        dot: "bg-violet-500",
      },
    },
  ];

  const chainTierAccent = [
    "text-sky-700",
    "text-indigo-700",
    "text-violet-700",
    "text-amber-800",
    "text-rose-700",
    "text-emerald-700",
  ];

  const districtBarColors = [
    "bg-emerald-500",
    "bg-sky-500",
    "bg-teal-500",
    "bg-lime-600",
    "bg-amber-500",
    "bg-violet-500",
    "bg-rose-500",
    "bg-indigo-500",
  ];

  const noticeAccent = [
    { bell: "text-sky-600", bg: "bg-sky-100", border: "border-sky-200" },
    { bell: "text-rose-600", bg: "bg-rose-100", border: "border-rose-200" },
    { bell: "text-amber-700", bg: "bg-amber-100", border: "border-amber-200" },
  ];

  const chainTiers = [
    { label: "Beat", count: all.filter((s) => s.currentLevel === "beat").length },
    { label: "Range", count: all.filter((s) => s.currentLevel === "range").length },
    { label: "SDFO", count: all.filter((s) => s.currentLevel === "sdfo").length },
    { label: "DFO", count: all.filter((s) => s.currentLevel === "dfo").length },
    { label: "PCCF", count: all.filter((s) => s.currentLevel === "pccf").length },
    { label: "Cleared", count: all.filter((s) => s.currentLevel === "done").length },
  ];

  return (
    <div className="space-y-8">
      {/* Subtle Institutional Header */}
      <div className="flex flex-col justify-between gap-5 border-b border-border/70 pb-6 sm:flex-row sm:items-end">
        <div>
          <div className="mb-2 flex items-center gap-2 text-xs font-medium text-muted-foreground">
            <span className="size-1.5 rounded-full bg-primary" />
            <span>
              {ROLE_LABEL[user.role]} · {user.office}
            </span>
          </div>
          <h1 className="display text-3xl font-semibold tracking-tight text-foreground sm:text-[2.15rem]">
            June cycle desk
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm text-muted-foreground">
            FY 2026–27 up to June 2026 · Jurisdiction scoped to{" "}
            <span className="font-medium text-foreground">
              {user.district === "State" ? "the whole State" : user.district}
            </span>
            .
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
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
          <Button
            asChild
            size="sm"
            className="h-9 rounded-full px-4 text-xs font-semibold shadow-2xs"
          >
            <Link href="/app/approvals">
              Approvals inbox
              <ArrowRight className="ml-1.5 size-3.5" />
            </Link>
          </Button>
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
          />
        ))}
      </section>

      {/* Compliance Velocity + Quick Format Launcher */}
      <section className="grid gap-6 lg:grid-cols-2">
        <Card className="border-border/80 bg-card shadow-2xs">
          <CardHeader className="pb-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <CardTitle className="display text-lg font-semibold">
                  Cycle compliance & clearance
                </CardTitle>
                <CardDescription className="mt-0.5 text-xs">
                  Distribution across {all.length} tracked returns
                </CardDescription>
              </div>
              <span className="rounded-full border border-emerald-200/80 bg-emerald-50/70 px-2.5 py-0.5 text-xs font-semibold tabular-nums text-emerald-800">
                {compliancePct}% active
              </span>
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>Submission coverage</span>
                <span className="font-medium tabular-nums text-foreground">
                  {all.length - notSubmitted} / {all.length} filed
                </span>
              </div>
              <Progress value={compliancePct} className="h-2" />
            </div>

            <div>
              <p className="mb-3 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground/80">
                <GitBranch className="size-3.5 text-primary" />
                Queue by clearance tier
              </p>
              <div className="grid grid-cols-3 divide-x divide-y divide-border/70 overflow-hidden rounded-xl border border-border/80 bg-surface/40 sm:grid-cols-6 sm:divide-y-0">
                {chainTiers.map((tier, i) => (
                  <div key={tier.label} className="px-2 py-2.5 text-center">
                    <p
                      className={cn(
                        "display text-base font-semibold tabular-nums",
                        chainTierAccent[i],
                      )}
                    >
                      {tier.count}
                    </p>
                    <p className="mt-0.5 text-[11px] text-muted-foreground">
                      {tier.label}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-border/80 bg-card shadow-2xs">
          <CardHeader className="pb-4">
            <CardTitle className="display text-lg font-semibold">
              Quick format launcher
            </CardTitle>
            <CardDescription className="mt-0.5 text-xs">
              Open any departmental report table or data entry form directly
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="rounded-xl border border-border/70 bg-surface/50 p-3.5 space-y-3">
              <Select value={quickFormat} onValueChange={setQuickFormat}>
                <SelectTrigger className="w-full border-border/80 bg-card">
                  <SelectValue placeholder="Choose a format…" />
                </SelectTrigger>
                <SelectContent>
                  {FORMATS.map((f) => (
                    <SelectItem key={f.id} value={f.id}>
                      Format {f.code} · {f.title}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <div className="flex flex-wrap gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  className="h-9 flex-1 rounded-full border-border/80 bg-card text-xs font-medium"
                  onClick={() => router.push(`/app/formats/${quickFormat}`)}
                >
                  <FileSpreadsheet className="mr-1.5 size-3.5 text-primary" />
                  Report table
                </Button>
                <Button
                  size="sm"
                  className="h-9 flex-1 rounded-full text-xs font-semibold"
                  onClick={() =>
                    router.push(`/app/formats/${quickFormat}/entry`)
                  }
                >
                  <FileEdit className="mr-1.5 size-3.5" />
                  Entry form
                </Button>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
              <span>Frequent:</span>
              {FORMATS.slice(0, 3).map((f) => (
                <Link
                  key={f.id}
                  href={`/app/formats/${f.id}`}
                  className="rounded-full border border-border/80 bg-surface/50 px-2.5 py-0.5 font-medium text-foreground transition-colors hover:border-primary/40 hover:text-primary"
                >
                  Format {f.code}
                </Link>
              ))}
            </div>
          </CardContent>
        </Card>
      </section>

      {/* Action Queue + District Comparison & Notices */}
      <section className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
        <Card className="border-border/80 bg-card shadow-2xs">
          <CardHeader className="flex flex-row items-center justify-between pb-4">
            <div>
              <CardTitle className="display text-lg font-semibold">
                Action queue
              </CardTitle>
              <CardDescription className="mt-0.5 text-xs">
                Returns awaiting review or tracking in your jurisdiction
              </CardDescription>
            </div>
            <Link
              href="/app/approvals"
              className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
            >
              View all
              <ArrowUpRight className="size-3.5" />
            </Link>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue="pending" className="w-full">
              <TabsList className="mb-4 grid w-full grid-cols-2 bg-surface/80 p-1">
                <TabsTrigger value="pending" className="text-xs">
                  Pending ({pending.length})
                </TabsTrigger>
                <TabsTrigger value="all" className="text-xs">
                  All returns ({all.length})
                </TabsTrigger>
              </TabsList>

              <TabsContent value="pending" className="space-y-2">
                {pending.slice(0, 6).map((item) => (
                  <Link
                    key={item.id}
                    href={`/app/formats/${item.formatId}`}
                    className={cn(
                      "flex items-center justify-between gap-3 rounded-xl border border-l-4 border-border/70 bg-surface/35 px-4 py-3 transition-colors hover:border-border hover:bg-surface/80",
                      getStatusAccent(item.status).stripe,
                    )}
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-foreground">
                        Format {item.formatId.toUpperCase()}
                      </p>
                      <p className="truncate text-xs text-muted-foreground">
                        {item.office} · {item.period}
                      </p>
                    </div>
                    <StatusChip status={item.status} />
                  </Link>
                ))}
                {pending.length === 0 && (
                  <div className="rounded-xl border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
                    No returns are waiting at this desk.
                  </div>
                )}
              </TabsContent>

              <TabsContent value="all" className="space-y-2">
                {all.slice(0, 6).map((item) => (
                  <Link
                    key={item.id}
                    href={`/app/formats/${item.formatId}`}
                    className={cn(
                      "flex items-center justify-between gap-3 rounded-xl border border-l-4 border-border/70 bg-surface/35 px-4 py-3 transition-colors hover:border-border hover:bg-surface/80",
                      getStatusAccent(item.status).stripe,
                    )}
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-foreground">
                        Format {item.formatId.toUpperCase()}
                      </p>
                      <p className="truncate text-xs text-muted-foreground">
                        {item.office} · {item.period}
                      </p>
                    </div>
                    <StatusChip status={item.status} />
                  </Link>
                ))}
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>

        <div className="space-y-6">
          <Card className="border-border/80 bg-card shadow-2xs">
            <CardHeader className="pb-4">
              <CardTitle className="display text-lg font-semibold">
                District comparison
              </CardTitle>
              <CardDescription className="mt-0.5 text-xs">
                Plantation target achievement across districts
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3.5">
              {DISTRICTS.map((d, i) => {
                const pct = 42 + ((i * 11) % 50);
                return (
                  <div key={d.id} className="space-y-1.5">
                    <div className="flex justify-between text-xs">
                      <span className="font-medium text-foreground">
                        {d.name}
                      </span>
                      <span className="tabular-nums font-semibold text-muted-foreground">
                        {pct}%
                      </span>
                    </div>
                    <Progress
                      value={pct}
                      className="h-1.5"
                      indicatorClassName={districtBarColors[i % districtBarColors.length]}
                    />
                  </div>
                );
              })}
            </CardContent>
          </Card>

          <Card className="border-border/80 bg-card shadow-2xs">
            <CardHeader className="flex flex-row items-center justify-between pb-3">
              <CardTitle className="display text-lg font-semibold">
                Recent notices
              </CardTitle>
              <Link
                href="/app/notifications"
                className="text-xs font-semibold text-primary hover:underline"
              >
                All notices
              </Link>
            </CardHeader>
            <CardContent className="space-y-2">
              {NOTICES.slice(0, 3).map((n, i) => {
                const tone = noticeAccent[i % noticeAccent.length];
                return (
                  <Link
                    key={n.id}
                    href={n.href}
                    className={cn(
                      "flex items-start gap-3 rounded-xl border p-3 transition-colors hover:bg-surface/80",
                      tone.border,
                      n.unread ? tone.bg : "border-border/70 bg-surface/35",
                    )}
                  >
                    <span
                      className={cn(
                        "mt-0.5 grid size-8 shrink-0 place-items-center rounded-lg border",
                        tone.border,
                        n.unread ? tone.bg : "bg-surface",
                      )}
                    >
                      {n.unread ? (
                        <Bell className={cn("size-3.5", tone.bell)} />
                      ) : (
                        <AlertCircle className="size-3.5 text-muted-foreground" />
                      )}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-foreground">
                        {n.title}
                      </p>
                      <p className="truncate text-xs text-muted-foreground">
                        {n.at}
                      </p>
                    </div>
                    {n.unread && (
                      <span className="mt-2 size-2 shrink-0 rounded-full bg-rose-500" />
                    )}
                  </Link>
                );
              })}
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Modules Quick Access */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="display text-xl font-semibold tracking-tight">
            Monitoring modules
          </h2>
          <Link
            href="/app/modules"
            className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
          >
            All modules
            <ArrowUpRight className="size-3.5" />
          </Link>
        </div>
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {MODULES.map((mod) => {
            const formatCount = formatsFor(mod.id).length;
            const ModIcon = getModuleIcon(mod.id);
            return (
              <Link
                key={mod.id}
                href={`/app/modules/${mod.id}`}
                className="group block h-full"
              >
                <Card className="lift h-full border-border/80 bg-card shadow-2xs transition-colors group-hover:border-primary/25">
                  <CardHeader className="space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <ModuleAccentIcon
                        moduleId={mod.id}
                        icon={ModIcon}
                        size="sm"
                      />
                      <span className="text-[11px] font-medium text-muted-foreground">
                        {formatCount} {formatCount === 1 ? "format" : "formats"}
                      </span>
                    </div>
                    <div>
                      <CardTitle className="text-sm font-semibold text-foreground">
                        {mod.name}
                      </CardTitle>
                      <CardDescription className="mt-1 text-xs leading-relaxed text-muted-foreground">
                        {mod.blurb}
                      </CardDescription>
                    </div>
                  </CardHeader>
                </Card>
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}
