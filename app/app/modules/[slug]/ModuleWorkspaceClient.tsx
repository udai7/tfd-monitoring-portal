"use client";

import { useState } from "react";
import {
  Activity,
  BarChart3,
  ClipboardList,
  Layers,
  Table2,
  TableProperties,
  Target,
} from "lucide-react";
import { ReportTable } from "@/components/ReportTable";
import { ModuleAnalyticsPanel } from "@/components/modules/ModuleAnalyticsPanel";
import { ModuleFormatsTable } from "@/components/modules/ModuleFormatsTable";
import { ModuleWorkspaceHero } from "@/components/modules/ModuleWorkspaceHero";
import { AccentIcon } from "@/components/AccentIcon";
import { SummaryStatTile } from "@/components/SummaryStatTile";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { getModuleAccent, metricDotClass } from "@/lib/module-accent";
import { moduleMetricSparkline } from "@/lib/analytics";
import { getModuleProfile } from "@/lib/module-profiles";
import type { ModuleId, ReportFormat } from "@/lib/types";
import { cn } from "@/lib/utils";

export function ModuleWorkspaceClient({
  mod,
  formats,
}: {
  mod: { id: ModuleId; name: string; blurb: string; image: string };
  formats: ReportFormat[];
}) {
  const profile = getModuleProfile(mod.id);
  const accent = getModuleAccent(mod.id);
  const defaultPreview = formats.find((f) => !f.missing) ?? formats[0];
  const [previewId, setPreviewId] = useState(defaultPreview?.id ?? "");
  const previewFormat = formats.find((f) => f.id === previewId) ?? defaultPreview;
  const firstLive = formats.find((f) => !f.missing);

  const metricIcons = [Layers, Target, BarChart3, Activity];
  const metricAccents = [
    { bg: accent.bg, border: accent.border, icon: accent.icon, dot: metricDotClass(0) },
    {
      bg: "bg-sky-100",
      border: "border-sky-200",
      icon: "text-sky-700",
      dot: metricDotClass(1),
    },
    {
      bg: "bg-violet-100",
      border: "border-violet-200",
      icon: "text-violet-700",
      dot: metricDotClass(2),
    },
    {
      bg: "bg-amber-100",
      border: "border-amber-200",
      icon: "text-amber-800",
      dot: metricDotClass(3),
    },
  ];

  const tabActive = "data-[state=active]:shadow-sm";

  return (
    <div className="space-y-8">
      <ModuleWorkspaceHero
        mod={mod}
        profile={profile}
        formatCount={formats.length}
        accent={accent}
        firstFormatId={firstLive?.id}
      />

      <section
        aria-label="Module metrics"
        className="grid divide-y divide-border/70 overflow-hidden rounded-2xl border border-border/80 bg-card shadow-2xs sm:grid-cols-2 sm:divide-x sm:divide-y-0 xl:grid-cols-4"
      >
        {profile.metrics.map((m, i) => {
          const MetricIcon = metricIcons[i % metricIcons.length];
          return (
            <SummaryStatTile
              key={m.label}
              label={m.label}
              value={m.value}
              sub={m.hint}
              icon={MetricIcon}
              accent={metricAccents[i % metricAccents.length]}
              compactValue={m.value.length > 8}
              sparkline={moduleMetricSparkline(mod.id, i)}
              sparklineColor={
                ["#059669", "#0284c7", "#7c3aed", "#d97706"][i % 4]
              }
            />
          );
        })}
      </section>

      <Tabs defaultValue="formats" className="space-y-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <TabsList className="h-10 rounded-full border border-border/80 bg-surface/70 p-1">
            <TabsTrigger
              value="formats"
              className={cn(
                "gap-1.5 rounded-full px-4 text-xs",
                tabActive,
                accent.tabActive,
              )}
            >
              <Table2 className="size-3.5" />
              Formats ({formats.length})
            </TabsTrigger>
            <TabsTrigger
              value="preview"
              className={cn(
                "gap-1.5 rounded-full px-4 text-xs",
                tabActive,
                "data-[state=active]:bg-sky-600",
              )}
            >
              <TableProperties className="size-3.5" />
              Live preview
            </TabsTrigger>
            <TabsTrigger
              value="analytics"
              className={cn(
                "gap-1.5 rounded-full px-4 text-xs",
                tabActive,
                "data-[state=active]:bg-emerald-600",
              )}
            >
              <BarChart3 className="size-3.5" />
              Analytics
            </TabsTrigger>
            <TabsTrigger
              value="checklist"
              className={cn(
                "gap-1.5 rounded-full px-4 text-xs",
                tabActive,
                "data-[state=active]:bg-violet-600",
              )}
            >
              <ClipboardList className="size-3.5" />
              Checklist
            </TabsTrigger>
          </TabsList>
          <p className="text-xs text-muted-foreground">
            June 2026 · {mod.name} workspace
          </p>
        </div>

        <TabsContent value="formats" className="mt-0">
          <ModuleFormatsTable formats={formats} accent={accent} />
        </TabsContent>

        <TabsContent value="preview" className="mt-0 space-y-4">
          {formats.length > 1 && (
            <div className="flex flex-wrap items-center gap-1.5 rounded-2xl border border-border/80 bg-card p-2 shadow-2xs">
              {formats.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setPreviewId(f.id)}
                  className={cn(
                    "rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors",
                    previewFormat?.id === f.id
                      ? cn(accent.bg, accent.icon, "ring-1", accent.border)
                      : "text-muted-foreground hover:bg-surface",
                  )}
                >
                  Format {f.code}
                </button>
              ))}
            </div>
          )}
          {previewFormat ? (
            <Card className="overflow-hidden border-border/80 shadow-2xs">
              <CardHeader
                className={cn(
                  "border-b border-border/70",
                  accent.soft,
                )}
              >
                <CardTitle className="display flex items-center gap-2 text-lg font-semibold">
                  <AccentIcon
                    icon={TableProperties}
                    size="sm"
                    className={cn(accent.bg, accent.border)}
                    iconClassName={accent.icon}
                  />
                  {previewFormat.title}
                </CardTitle>
                <CardDescription className="text-xs">
                  Format {previewFormat.code} · {previewFormat.period} ·{" "}
                  {previewFormat.rows.length} demonstration rows
                </CardDescription>
              </CardHeader>
              <CardContent className="p-0">
                <ReportTable format={previewFormat} />
              </CardContent>
            </Card>
          ) : (
            <div className="rounded-2xl border border-dashed border-border bg-card py-16 text-center text-sm text-muted-foreground">
              No tabular formats configured for this module yet.
            </div>
          )}
        </TabsContent>

        <TabsContent value="analytics" className="mt-0">
          <Card className="border-border/80 p-4 shadow-2xs">
            <ModuleAnalyticsPanel moduleId={mod.id} />
          </Card>
        </TabsContent>

        <TabsContent value="checklist" className="mt-0">
          <Card
            className={cn(
              "border-border/80 border-l-4 bg-card shadow-2xs",
              accent.stripe,
            )}
          >
            <CardHeader className="pb-4">
              <CardTitle className="display flex items-center gap-2 text-lg font-semibold">
                <AccentIcon
                  icon={ClipboardList}
                  size="sm"
                  className="border-violet-200 bg-violet-100"
                  iconClassName="text-violet-700"
                />
                {mod.name} · submission guidelines
              </CardTitle>
              <CardDescription className="text-xs">
                Verification checks required before forwarding returns in this
                module.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="grid gap-3 sm:grid-cols-1">
                {profile.checklist.map((item, i) => (
                  <li
                    key={item}
                    className="flex items-start gap-3 rounded-2xl border border-border/60 bg-surface/40 p-4 text-sm text-foreground/90"
                  >
                    <span
                      className={cn(
                        "flex size-8 shrink-0 items-center justify-center rounded-xl text-xs font-bold text-white",
                        i % 3 === 0
                          ? "bg-emerald-600"
                          : i % 3 === 1
                            ? "bg-sky-600"
                            : "bg-amber-600",
                      )}
                    >
                      {i + 1}
                    </span>
                    <span className="leading-relaxed">{item}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}