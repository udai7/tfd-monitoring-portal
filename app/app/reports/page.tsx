"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  ArrowUpRight,
  Clock3,
  FileSpreadsheet,
  FileText,
  Info,
  Layers,
  Search,
  Trees,
  X,
} from "lucide-react";
import { SummaryStatTile } from "@/components/SummaryStatTile";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ChartPanel } from "@/components/charts/ChartPanel";
import { PeriodComparisonChart } from "@/components/charts/PeriodComparisonChart";
import { StackedCompositionChart } from "@/components/charts/StackedCompositionChart";
import { VarianceBarChart } from "@/components/charts/VarianceBarChart";
import {
  compositionSegments,
  districtVariance,
  periodComparisonSeries,
  stackedCompositionByDistrict,
} from "@/lib/analytics";
import type { ModuleId } from "@/lib/types";
import { DISTRICTS } from "@/lib/hierarchy";
import { usePortalStore } from "@/lib/store";
import {
  exportFormat,
  type ExportPack,
} from "@/lib/report-export";
import { getModuleAccent } from "@/lib/module-accent";
import { getModuleIcon } from "@/lib/module-icons";
import { cn } from "@/lib/utils";

export default function ReportsPage() {
  const { modules: MODULES, formats: FORMATS } = usePortalStore();
  const MODULE_NAME = useMemo(
    () => Object.fromEntries(MODULES.map((m) => [m.id, m.name])),
    [MODULES],
  );
  const [period, setPeriod] = useState("monthly");
  const [query, setQuery] = useState("");
  const [note, setNote] = useState("");
  const [districtFilter, setDistrictFilter] = useState("all");
  const [monthFilter, setMonthFilter] = useState("June");
  const [moduleFilter, setModuleFilter] = useState("all");
  const compareMode = useMemo(() => {
    if (period === "monthly") return "mom" as const;
    if (period === "quarterly") return "qoq" as const;
    return "yoy" as const;
  }, [period]);

  const chartModule =
    moduleFilter !== "all" ? (moduleFilter as ModuleId) : undefined;
  const stackModule: ModuleId =
    chartModule && compositionSegments(chartModule)
      ? chartModule
      : "plantation";

  const variance = useMemo(() => districtVariance(chartModule), [chartModule]);
  const periodData = useMemo(
    () => periodComparisonSeries(compareMode, chartModule),
    [compareMode, chartModule],
  );
  const stacked = useMemo(
    () => stackedCompositionByDistrict(stackModule, "district"),
    [stackModule],
  );

  function runExport(
    format: (typeof FORMATS)[number],
    kind: "excel" | "pdf",
  ) {
    try {
      exportFormat(format, kind, { pack: period as ExportPack });
      setNote(
        `Downloaded ${kind === "excel" ? "Excel" : "PDF"} for Format ${format.code} (${format.title}).`,
      );
    } catch (err) {
      setNote(
        err instanceof Error ? err.message : "Export could not be completed.",
      );
    }
  }

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return FORMATS.filter((f) => {
      if (moduleFilter !== "all" && f.module !== moduleFilter) return false;
      if (!q) return true;
      return (
        f.code.toLowerCase().includes(q) ||
        f.title.toLowerCase().includes(q) ||
        f.module.toLowerCase().includes(q) ||
        (MODULE_NAME[f.module]?.toLowerCase().includes(q) ?? false)
      );
    });
  }, [query, moduleFilter, FORMATS, MODULE_NAME]);

  const monthlyCount = FORMATS.filter((f) =>
    f.period.toLowerCase().includes("monthly"),
  ).length;
  const summary = [
    {
      label: "Total formats",
      value: FORMATS.length,
      sub: "Standardised returns",
      icon: FileSpreadsheet,
      accent: {
        bg: "bg-emerald-100",
        border: "border-emerald-200",
        icon: "text-emerald-700",
      },
    },
    {
      label: "Monthly cycle",
      value: monthlyCount,
      sub: "Regular monthly packs",
      icon: Clock3,
      accent: {
        bg: "bg-sky-100",
        border: "border-sky-200",
        icon: "text-sky-700",
      },
    },
    {
      label: "Periodic / other",
      value: FORMATS.length - monthlyCount,
      sub: "Quarterly & annual",
      icon: Layers,
      accent: {
        bg: "bg-amber-100",
        border: "border-amber-200",
        icon: "text-amber-800",
      },
    },
    {
      label: "Modules covered",
      value: MODULES.length,
      sub: "Reporting divisions",
      icon: Trees,
      accent: {
        bg: "bg-violet-100",
        border: "border-violet-200",
        icon: "text-violet-700",
      },
    },
  ];

  const periodTabActive: Record<string, string> = {
    monthly: "data-[state=active]:bg-sky-600 data-[state=active]:text-white",
    quarterly:
      "data-[state=active]:bg-amber-600 data-[state=active]:text-white",
    annual: "data-[state=active]:bg-violet-600 data-[state=active]:text-white",
  };

  return (
    <div className="space-y-6">
      {/* Subtle Institutional Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-border/70 pb-6 sm:flex-row sm:items-end">
        <div>
          <h1 className="display text-3xl font-semibold tracking-tight text-foreground sm:text-[2.15rem]">
            Consolidated reports
          </h1>
          <p className="mt-1.5 text-sm text-muted-foreground">
            Monthly, quarterly, and annual departmental packs.
          </p>
        </div>
        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground/70" />
          <Input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search format, module, or title…"
            className="h-9 rounded-full border-border/80 bg-card pl-9 text-sm shadow-2xs"
          />
        </div>
      </div>

      {/* Hairline Summary Strip */}
      <section
        aria-label="Reports summary"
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

      {/* Period Selector & Summary */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Tabs value={period} onValueChange={setPeriod}>
          <TabsList className="h-9 rounded-full border border-border/80 bg-surface/70 p-1">
            <TabsTrigger
              value="monthly"
              className={cn(
                "rounded-full px-4 text-xs data-[state=active]:shadow-sm",
                periodTabActive.monthly,
              )}
            >
              Monthly
            </TabsTrigger>
            <TabsTrigger
              value="quarterly"
              className={cn(
                "rounded-full px-4 text-xs data-[state=active]:shadow-sm",
                periodTabActive.quarterly,
              )}
            >
              Quarterly
            </TabsTrigger>
            <TabsTrigger
              value="annual"
              className={cn(
                "rounded-full px-4 text-xs data-[state=active]:shadow-sm",
                periodTabActive.annual,
              )}
            >
              Annual
            </TabsTrigger>
          </TabsList>
        </Tabs>

        <p className="text-xs font-medium tabular-nums text-muted-foreground">
          {filtered.length} {filtered.length === 1 ? "format" : "formats"} ·{" "}
          <span className="capitalize">{period}</span> pack
        </p>
      </div>

      <Card className="border-border/80 shadow-2xs">
        <CardHeader className="pb-2">
          <CardTitle className="text-base">Comparison & variance</CardTitle>
          <CardDescription className="text-xs">
            Filters apply to the export catalogue; charts use statewide demo aggregates for{" "}
            {monthFilter} {districtFilter === "all" ? "" : `· ${districtFilter}`}.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-wrap gap-2">
            <Select value={districtFilter} onValueChange={setDistrictFilter}>
              <SelectTrigger className="h-9 w-[160px]">
                <SelectValue placeholder="District" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All districts</SelectItem>
                {DISTRICTS.map((d) => (
                  <SelectItem key={d.id} value={d.name}>
                    {d.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={monthFilter} onValueChange={setMonthFilter}>
              <SelectTrigger className="h-9 w-[120px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {["Apr", "May", "June", "Jul", "Aug", "Sep"].map((m) => (
                  <SelectItem key={m} value={m}>
                    {m}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={moduleFilter} onValueChange={setModuleFilter}>
              <SelectTrigger className="h-9 w-[160px]">
                <SelectValue placeholder="Module" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All modules</SelectItem>
                {MODULES.map((m) => (
                  <SelectItem key={m.id} value={m.id}>
                    {m.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <VarianceBarChart data={variance} />
        </CardContent>
      </Card>

      <div className="grid gap-4 xl:grid-cols-2">
        <ChartPanel
          title={
            compareMode === "mom"
              ? "Month-on-month comparison"
              : compareMode === "qoq"
                ? "Quarter-on-quarter comparison"
                : "Year-on-year comparison"
          }
          description={`Synced with ${period} pack selection · module: ${
            moduleFilter === "all" ? "Plantation (default)" : MODULE_NAME[moduleFilter as ModuleId]
          }`}
        >
          <PeriodComparisonChart data={periodData} mode={compareMode} />
        </ChartPanel>

        {stacked ? (
          <ChartPanel
            title="District composition (stacked)"
            description="Sub-category breakdown of achieved physicals for the selected module."
          >
            <StackedCompositionChart data={stacked} className="h-[300px]" />
          </ChartPanel>
        ) : null}
      </div>

      {/* Subtle Export Feedback */}
      {note && (
        <div className="flex items-center justify-between gap-3 rounded-xl border border-emerald-200/80 bg-emerald-50/60 px-4 py-3 text-xs text-foreground">
          <div className="flex items-center gap-2.5">
            <Info className="size-4 shrink-0 text-primary" />
            <span>{note}</span>
          </div>
          <button
            type="button"
            onClick={() => setNote("")}
            aria-label="Dismiss notice"
            className="rounded-md p-1 text-muted-foreground hover:bg-emerald-100/70 hover:text-foreground"
          >
            <X className="size-3.5" />
          </button>
        </div>
      )}

      {/* Refined Table */}
      <div
        tabIndex={0}
        role="region"
        aria-label="Consolidated report formats"
        className="table-scroller border-border/80 shadow-2xs"
      >
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <TableHead className="sticky-col px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                Format
              </TableHead>
              <TableHead className="px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                Report title
              </TableHead>
              <TableHead className="px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                Module
              </TableHead>
              <TableHead className="px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                Cycle
              </TableHead>
              <TableHead className="px-4 py-3 text-right text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                Export
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.map((format) => {
              const ModIcon = getModuleIcon(format.module);
              const moduleLabel = MODULE_NAME[format.module] ?? format.module;
              const modAccent = getModuleAccent(format.module);

              return (
                <TableRow
                  key={format.id}
                  className={cn(
                    "border-border/60 border-l-4 transition-colors hover:bg-surface/55",
                    modAccent.stripe,
                  )}
                >
                  <TableCell className="sticky-col whitespace-nowrap px-4 py-3.5 text-sm font-semibold tabular-nums text-primary">
                    <Link
                      href={`/app/formats/${format.id}`}
                      className="hover:underline"
                    >
                      Format {format.code}
                    </Link>
                  </TableCell>
                  <TableCell className="max-w-[360px] px-4 py-3.5 text-sm font-medium text-foreground">
                    <Link
                      href={`/app/formats/${format.id}`}
                      className="block truncate transition-colors hover:text-primary"
                    >
                      {format.title}
                    </Link>
                  </TableCell>
                  <TableCell className="whitespace-nowrap px-4 py-3.5 text-xs">
                    <span
                      className={cn(
                        "inline-flex items-center gap-2 rounded-full border px-2.5 py-1 font-medium",
                        modAccent.bg,
                        modAccent.border,
                        modAccent.icon,
                      )}
                    >
                      <ModIcon className="size-3.5 shrink-0" />
                      {moduleLabel}
                    </span>
                  </TableCell>
                  <TableCell className="whitespace-nowrap px-4 py-3.5 text-xs text-muted-foreground">
                    {format.period}
                  </TableCell>
                  <TableCell className="whitespace-nowrap px-4 py-3.5 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <Button
                        variant="outline"
                        size="xs"
                        className="h-7 rounded-full border-border/80 bg-background px-2.5 text-xs font-medium"
                        disabled={format.missing}
                        onClick={() => runExport(format, "pdf")}
                      >
                        <FileText className="mr-1 size-3 text-rose-600" />
                        PDF
                      </Button>
                      <Button
                        variant="outline"
                        size="xs"
                        className="h-7 rounded-full border-border/80 bg-background px-2.5 text-xs font-medium"
                        disabled={format.missing}
                        onClick={() => runExport(format, "excel")}
                      >
                        <FileSpreadsheet className="mr-1 size-3 text-emerald-700" />
                        Excel
                      </Button>
                      <Button
                        asChild
                        variant="ghost"
                        size="xs"
                        className="h-7 rounded-full px-2.5 text-xs font-semibold text-primary hover:bg-emerald-50/70"
                      >
                        <Link href={`/app/formats/${format.id}`}>
                          Open
                          <ArrowUpRight className="ml-0.5 size-3" />
                        </Link>
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              );
            })}
            {filtered.length === 0 && (
              <TableRow>
                <TableCell
                  colSpan={5}
                  className="py-12 text-center text-sm text-muted-foreground"
                >
                  No report formats match your search.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
