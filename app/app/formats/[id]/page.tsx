"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { createElement, useMemo, useState } from "react";
import {
  ArrowLeft,
  FileEdit,
  FileSpreadsheet,
  FileText,
  Layers,
  MapPinned,
  Table2,
} from "lucide-react";
import { AccentIcon } from "@/components/AccentIcon";
import { LinkSpinner } from "@/components/LinkSpinner";
import { ReportTable } from "@/components/ReportTable";
import { StatusChip } from "@/components/StatusChip";
import { WorkflowStepper } from "@/components/WorkflowStepper";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useAuth } from "@/lib/auth";
import { exportFormat } from "@/lib/report-export";
import { DISTRICTS, ROLE_LABEL } from "@/lib/hierarchy";
import { getModuleAccent, type ModuleAccent } from "@/lib/module-accent";
import { getModuleIcon } from "@/lib/module-icons";
import { usePortalStore } from "@/lib/store";
import type { FormatRow, ModuleIconKey, ReportFormat } from "@/lib/types";
import { cn } from "@/lib/utils";

function ModuleBadgeIcon({
  moduleId,
  iconKey,
  accent,
  label,
}: {
  moduleId: string;
  iconKey?: ModuleIconKey;
  accent: ModuleAccent;
  label: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold",
        accent.border,
        accent.soft,
        accent.icon,
      )}
    >
      {createElement(getModuleIcon(moduleId, iconKey), {
        className: "size-3.5 shrink-0",
      })}
      {label}
    </span>
  );
}

export default function FormatViewPage() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const { hydrated, modules, formats, users, submissionsForUser } = usePortalStore();

  const activeUser = user
    ? (users.find((u) => u.id === user.id || u.role === user.role) ?? user)
    : null;
  const isBeat = activeUser?.role === "beat";

  const format = formats.find((f) => f.id === id);
  const [districtChoice, setDistrict] = useState("all");
  const district =
    activeUser?.role === "pccf"
      ? districtChoice
      : (activeUser?.district ?? "all");
  const [exportNote, setExportNote] = useState("");

  const options = useMemo(() => DISTRICTS.map((d) => d.name), []);

  const relatedSubmissions = useMemo(() => {
    const scoped = activeUser ? submissionsForUser(activeUser) : [];
    return scoped.filter((s) => s.formatId === id);
  }, [activeUser, submissionsForUser, id]);

  // Merge newly submitted live rows from submissions into displayed table
  const mergedFormat: ReportFormat | undefined = useMemo(() => {
    if (!format) return undefined;
    const liveRows: FormatRow[] = [];
    for (const sub of relatedSubmissions) {
      if (!sub.rowsData?.length) continue;
      // Avoid duplicating seeded sample rows already matching format rows
      if (!sub.entryId && format.rows.length > 0) continue;
      for (const rec of sub.rowsData) {
        const values: Record<string, string | number> = {};
        for (const col of format.columns) {
          const raw = rec[col.key] ?? "";
          values[col.key] =
            col.numeric && raw !== "" && !Number.isNaN(Number(raw))
              ? Number(raw)
              : raw;
        }
        liveRows.push({
          district: sub.district,
          office: `${sub.office}${sub.schemeCode ? ` (${sub.schemeCode})` : ""}`,
          schemeCode: sub.schemeCode,
          submissionId: sub.id,
          values,
        });
      }
    }
    return {
      ...format,
      rows: [...liveRows, ...format.rows],
    };
  }, [format, relatedSubmissions]);

  if (!mergedFormat) {
    return (
      <div className="rounded-2xl border border-border bg-card p-10 text-center">
        <p className="font-medium">
          {hydrated ? "Format not found." : "Loading format…"}
        </p>
        <Button asChild variant="outline" className="mt-4 rounded-full">
          <Link href="/app/modules">Back to modules</Link>
        </Button>
      </div>
    );
  }

  const mod = modules.find((m) => m.id === mergedFormat.module);
  const accent = getModuleAccent(mergedFormat.module, mod?.accentKey);

  return (
    <div className="space-y-6">
      <div>
        <Link
          href={`/app/modules/${mergedFormat.module}`}
          className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-border/80 bg-card px-3 py-1 text-xs font-medium text-muted-foreground shadow-2xs transition-colors hover:text-primary"
        >
          <ArrowLeft className="size-3.5" />
          Back to {mod?.name ?? "module"}
        </Link>

        <Card
          className={cn(
            "overflow-hidden border-border/80 border-l-4 bg-card shadow-2xs",
            accent.stripe,
          )}
        >
          <CardHeader className="gap-4 pb-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="min-w-0 space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                <ModuleBadgeIcon
                  moduleId={mergedFormat.module}
                  iconKey={mod?.iconKey}
                  accent={accent}
                  label={mod?.name ?? mergedFormat.module}
                />
                <Badge
                  variant="outline"
                  className="rounded-full border-border/80 text-xs font-medium"
                >
                  {mergedFormat.period}
                </Badge>
                {mergedFormat.isCustom ? (
                  <Badge className="rounded-full bg-emerald-600 text-[10px] font-semibold text-white hover:bg-emerald-600">
                    Custom form
                  </Badge>
                ) : null}
                {mergedFormat.missing && (
                  <Badge
                    variant="outline"
                    className="rounded-full border-amber-200 bg-amber-50 text-amber-900"
                  >
                    Scan pending
                  </Badge>
                )}
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-primary">
                  Format {mergedFormat.code}
                </p>
                <CardTitle className="display mt-1 text-2xl font-semibold tracking-tight sm:text-3xl">
                  {mergedFormat.title}
                </CardTitle>
                <CardDescription className="mt-1.5 text-sm">
                  {mergedFormat.columns.length} field(s) ·{" "}
                  {mergedFormat.rows.length} recorded row(s)
                </CardDescription>
              </div>
            </div>

            <div className="flex shrink-0 flex-wrap items-center gap-2">
              <Select
                value={district}
                onValueChange={setDistrict}
                disabled={activeUser?.role !== "pccf"}
              >
                <SelectTrigger className="h-9 w-full min-w-[180px] rounded-full border-border/80 bg-surface/50 sm:w-[200px]">
                  <span className="flex items-center gap-1.5">
                    <MapPinned className="size-3.5 shrink-0 text-sky-600" />
                    <SelectValue placeholder="All districts" />
                  </span>
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All districts</SelectItem>
                  {options.map((name) => (
                    <SelectItem key={name} value={name}>
                      {name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              {!mergedFormat.missing && (
                <>
                  <Button
                    type="button"
                    variant="outline"
                    className="h-9 rounded-full px-3 text-xs font-semibold"
                    onClick={() => {
                      try {
                        exportFormat(mergedFormat, "excel", {
                          district: district === "all" ? undefined : district,
                        });
                        setExportNote("Excel file downloaded.");
                      } catch (e) {
                        setExportNote(
                          e instanceof Error ? e.message : "Export failed.",
                        );
                      }
                    }}
                  >
                    <FileSpreadsheet className="mr-1.5 size-4 text-emerald-700" />
                    Excel
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    className="h-9 rounded-full px-3 text-xs font-semibold"
                    onClick={() => {
                      try {
                        exportFormat(mergedFormat, "pdf", {
                          district: district === "all" ? undefined : district,
                        });
                        setExportNote("PDF file downloaded.");
                      } catch (e) {
                        setExportNote(
                          e instanceof Error ? e.message : "Export failed.",
                        );
                      }
                    }}
                  >
                    <FileText className="mr-1.5 size-4 text-rose-600" />
                    PDF
                  </Button>
                  {isBeat ? (
                    <Button
                      asChild
                      className="h-9 rounded-full px-4 text-xs font-semibold"
                    >
                      <Link href={`/app/formats/${mergedFormat.id}/entry`}>
                        <LinkSpinner
                          className="mr-1.5 size-4"
                          fallback={<FileEdit className="mr-1.5 size-4" />}
                        />
                        New entry
                      </Link>
                    </Button>
                  ) : null}
                </>
              )}
            </div>
          </CardHeader>
        </Card>
      </div>

      {exportNote ? (
        <p className="text-xs text-muted-foreground">{exportNote}</p>
      ) : null}

      {relatedSubmissions.length > 0 ? (
        <Card className="border-border/80 shadow-2xs">
          <CardHeader className="pb-3">
            <CardTitle className="display text-base font-semibold">
              Tracked submissions ({relatedSubmissions.length})
            </CardTitle>
            <CardDescription className="text-xs">
              Live status across Beat → Range → DFO → SDFO → State (PCCF)
            </CardDescription>
          </CardHeader>
          <CardContent className="divide-y divide-border/60">
            {relatedSubmissions.slice(0, 6).map((sub) => (
              <div
                key={sub.id}
                className="flex flex-col gap-3 py-3 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="font-semibold text-foreground">
                      {sub.office}
                    </span>
                    {sub.schemeCode ? (
                      <Badge
                        variant="outline"
                        className="rounded-full border-emerald-200 bg-emerald-50 text-[10px] font-semibold text-emerald-800"
                      >
                        {sub.schemeCode}
                      </Badge>
                    ) : null}
                    <StatusChip status={sub.status} />
                    {sub.currentLevel !== "done" ? (
                      <span className="text-muted-foreground">
                        at {ROLE_LABEL[sub.currentLevel]}
                      </span>
                    ) : null}
                  </div>
                  <WorkflowStepper
                    currentLevel={sub.currentLevel}
                    status={sub.status}
                    compact
                  />
                </div>
                <div className="flex items-center gap-2">
                  {isBeat &&
                  sub.currentLevel === "beat" &&
                  (sub.status === "not_submitted" ||
                    sub.status === "draft" ||
                    sub.status === "returned") ? (
                    <Button
                      asChild
                      size="xs"
                      className="h-7 rounded-full text-[11px]"
                    >
                      <Link
                        href={`/app/formats/${sub.formatId}/entry?submissionId=${sub.id}`}
                      >
                        {sub.status === "returned"
                          ? "Fix & resubmit"
                          : "Enter data"}
                      </Link>
                    </Button>
                  ) : null}
                  <Button
                    asChild
                    variant="outline"
                    size="xs"
                    className="h-7 rounded-full text-[11px]"
                  >
                    <Link href="/app/approvals">
                      {isBeat ? "My submissions" : "Approvals"}
                    </Link>
                  </Button>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      ) : null}

      <Card className="overflow-hidden border-border/80 shadow-2xs">
        <CardHeader
          className={cn(
            "flex flex-row items-center justify-between border-b border-border/70 py-4",
            accent.soft,
          )}
        >
          <div className="flex items-center gap-2">
            <AccentIcon
              icon={Table2}
              size="sm"
              className={cn(accent.bg, accent.border)}
              iconClassName={accent.icon}
            />
            <div>
              <CardTitle className="text-sm font-semibold">Report table</CardTitle>
              <CardDescription className="text-xs">
                Includes live submitted rows and reference table entries
              </CardDescription>
            </div>
          </div>
          <Badge variant="secondary" className="rounded-full text-[10px] tabular-nums">
            <Layers className="mr-1 size-3" />
            {mergedFormat.rows.length} rows
          </Badge>
        </CardHeader>
        <CardContent className="p-4">
          <ReportTable
            format={mergedFormat}
            district={district === "all" ? undefined : district}
          />
        </CardContent>
      </Card>
    </div>
  );
}
