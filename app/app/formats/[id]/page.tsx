"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useMemo, useState } from "react";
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
import { ReportTable } from "@/components/ReportTable";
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
import { getFormat, MODULES } from "@/lib/formats";
import { exportFormat } from "@/lib/report-export";
import { DISTRICTS } from "@/lib/hierarchy";
import { getModuleAccent } from "@/lib/module-accent";
import { getModuleIcon } from "@/lib/module-icons";
import { cn } from "@/lib/utils";

export default function FormatViewPage() {
  const { id } = useParams<{ id: string }>();
  const format = getFormat(id);
  const { user } = useAuth();
  const [district, setDistrict] = useState(
    user?.role === "pccf" ? "all" : (user?.district ?? "all"),
  );
  const [exportNote, setExportNote] = useState("");

  const options = useMemo(() => DISTRICTS.map((d) => d.name), []);

  if (!format) {
    return (
      <div className="rounded-2xl border border-border bg-card p-8 text-center">
        <p className="font-medium">Format not found.</p>
        <Button asChild variant="outline" className="mt-4 rounded-full">
          <Link href="/app/modules">Back to modules</Link>
        </Button>
      </div>
    );
  }

  const mod = MODULES.find((m) => m.id === format.module);
  const accent = getModuleAccent(format.module);
  const ModIcon = getModuleIcon(format.module);

  return (
    <div className="space-y-6">
      <div>
        <Link
          href={`/app/modules/${format.module}`}
          className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-border/80 bg-card px-3 py-1 text-xs font-medium text-muted-foreground shadow-2xs transition-colors hover:text-primary"
        >
          <ArrowLeft className="size-3.5" />
          Back to module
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
                <ModuleAccentBadge
                  moduleName={mod?.name ?? format.module}
                  icon={ModIcon}
                  accent={accent}
                />
                <Badge
                  variant="outline"
                  className="rounded-full border-border/80 text-xs font-medium"
                >
                  {format.period}
                </Badge>
                {format.missing && (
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
                  Format {format.code}
                </p>
                <CardTitle className="display mt-1 text-2xl font-semibold tracking-tight sm:text-3xl">
                  {format.title}
                </CardTitle>
                <CardDescription className="mt-1.5 text-sm">
                  Consolidated departmental table · {format.columns.length}{" "}
                  columns · {format.rows.length} rows
                </CardDescription>
              </div>
            </div>

            <div className="flex shrink-0 flex-wrap items-center gap-2">
              <Select
                value={district}
                onValueChange={setDistrict}
                disabled={user?.role !== "pccf"}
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

              {!format.missing && (
                <>
                  <Button
                    type="button"
                    variant="outline"
                    className="h-9 rounded-full px-3 text-xs font-semibold"
                    onClick={() => {
                      try {
                        exportFormat(format, "excel", {
                          district:
                            district === "all" ? undefined : district,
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
                        exportFormat(format, "pdf", {
                          district:
                            district === "all" ? undefined : district,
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
                  <Button asChild className="h-9 rounded-full px-4 text-xs font-semibold">
                    <Link href={`/app/formats/${format.id}/entry`}>
                      <FileEdit className="mr-1.5 size-4" />
                      New entry
                    </Link>
                  </Button>
                </>
              )}
            </div>
          </CardHeader>
        </Card>
      </div>

      {exportNote ? (
        <p className="text-xs text-muted-foreground">{exportNote}</p>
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
                District filter applies to demonstration rows
              </CardDescription>
            </div>
          </div>
          <Badge variant="secondary" className="rounded-full text-[10px] tabular-nums">
            <Layers className="mr-1 size-3" />
            {format.rows.length} rows
          </Badge>
        </CardHeader>
        <CardContent className="p-0">
          <ReportTable
            format={format}
            district={district === "all" ? undefined : district}
          />
        </CardContent>
      </Card>
    </div>
  );
}

function ModuleAccentBadge({
  moduleName,
  icon: Icon,
  accent,
}: {
  moduleName: string;
  icon: ReturnType<typeof getModuleIcon>;
  accent: ReturnType<typeof getModuleAccent>;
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
      <Icon className="size-3.5 shrink-0" />
      {moduleName}
    </span>
  );
}