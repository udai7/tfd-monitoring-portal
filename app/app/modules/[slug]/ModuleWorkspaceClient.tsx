"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Activity,
  ArrowUpRight,
  BarChart3,
  ClipboardList,
  Layers,
  Plus,
  Table2,
  TableProperties,
  Target,
  Trash2,
} from "lucide-react";
import { ReportTable } from "@/components/ReportTable";
import {
  DEFAULT_STARTER_COLUMNS,
  FormSchemaBuilder,
} from "@/components/forms/FormSchemaBuilder";
import { ModuleAnalyticsPanel } from "@/components/modules/ModuleAnalyticsPanel";
import { ModuleCreatorDialog } from "@/components/modules/ModuleCreatorDialog";
import { ModuleFormatsTable } from "@/components/modules/ModuleFormatsTable";
import { ModuleWorkspaceHero } from "@/components/modules/ModuleWorkspaceHero";
import { AccentIcon } from "@/components/AccentIcon";
import { SummaryStatTile } from "@/components/SummaryStatTile";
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
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAuth } from "@/lib/auth";
import { getModuleAccent, metricDotClass } from "@/lib/module-accent";
import { moduleMetricSparkline } from "@/lib/analytics";
import { getModuleProfile } from "@/lib/module-profiles";
import { usePortalStore } from "@/lib/store";
import { useToast } from "@/lib/toast";
import type { Column, ReportFormat } from "@/lib/types";
import { cn } from "@/lib/utils";

export function ModuleWorkspaceClient({ slug }: { slug: string }) {
  const router = useRouter();
  const { user } = useAuth();
  const { notify } = useToast();
  const {
    hydrated,
    modules,
    formats,
    schemes,
    submissions,
    users,
    createFormat,
    updateFormat,
    deleteFormat,
    deleteModule,
  } = usePortalStore();

  const mod = modules.find((m) => m.id === slug);
  const modFormats = useMemo(
    () => formats.filter((f) => f.module === slug),
    [formats, slug],
  );
  const linkedSchemes = useMemo(
    () =>
      schemes.filter((s) =>
        s.attachedModules.some((att) => att.moduleId === slug),
      ),
    [schemes, slug],
  );

  const schemeCodeByFormat = useMemo(() => {
    const map: Record<string, string[]> = {};
    for (const s of schemes) {
      for (const att of s.attachedModules) {
        const list = map[att.formatId] ?? [];
        if (!list.includes(s.shortCode)) list.push(s.shortCode);
        map[att.formatId] = list;
      }
    }
    return map;
  }, [schemes]);

  const activeUser = user
    ? (users.find((u) => u.id === user.id || u.role === user.role) ?? user)
    : null;
  const canManage = activeUser?.role === "pccf";
  const canEnterData = activeUser?.role === "beat";

  const defaultPreview = modFormats.find((f) => !f.missing) ?? modFormats[0];
  const [previewId, setPreviewId] = useState(defaultPreview?.id ?? "");
  const previewFormat =
    modFormats.find((f) => f.id === previewId) ?? defaultPreview;
  const firstLive = modFormats.find((f) => !f.missing);

  // Module Edit dialog
  const [editModuleOpen, setEditModuleOpen] = useState(false);

  // Add / Edit Format dialog
  const [formDialogOpen, setFormDialogOpen] = useState(false);
  const [editingFormat, setEditingFormat] = useState<ReportFormat | null>(null);
  const [formCode, setFormCode] = useState("");
  const [formTitle, setFormTitle] = useState("");
  const [formPeriod, setFormPeriod] = useState("FY 2026-27 · June 2026");
  const [formColumns, setFormColumns] = useState<Column[]>(
    DEFAULT_STARTER_COLUMNS,
  );
  const [formError, setFormError] = useState("");

  function openCreateForm() {
    setEditingFormat(null);
    setFormCode(
      `${slug.slice(0, 4).toUpperCase()}-${modFormats.length + 1}`,
    );
    setFormTitle("");
    setFormPeriod("FY 2026-27 · June 2026");
    setFormColumns(DEFAULT_STARTER_COLUMNS.map((c) => ({ ...c })));
    setFormError("");
    setFormDialogOpen(true);
  }

  function openEditForm(fmt: ReportFormat) {
    setEditingFormat(fmt);
    setFormCode(fmt.code);
    setFormTitle(fmt.title);
    setFormPeriod(fmt.period);
    setFormColumns(
      fmt.columns.map((c) => ({
        ...c,
        type: c.type ?? (c.numeric ? "number" : "text"),
        required: c.required ?? c.key !== "remarks",
      })),
    );
    setFormError("");
    setFormDialogOpen(true);
  }

  function saveForm() {
    if (!activeUser || !mod) return;
    if (!formTitle.trim() || !formCode.trim()) {
      setFormError("Form code and title are required.");
      return;
    }
    if (formColumns.length === 0) {
      setFormError("Add at least one input field for Beat officers.");
      return;
    }
    if (editingFormat) {
      updateFormat(
        editingFormat.id,
        {
          code: formCode.trim(),
          title: formTitle.trim(),
          period: formPeriod.trim() || editingFormat.period,
          columns: formColumns,
        },
        activeUser,
      );
      notify({
        title: "Input form updated",
        description: `${formCode.trim()} · ${formTitle.trim()} schema saved.`,
      });
    } else {
      const created = createFormat(
        {
          code: formCode.trim(),
          title: formTitle.trim(),
          module: mod.id,
          period: formPeriod.trim() || "FY 2026-27",
          columns: formColumns,
          rows: [],
        },
        activeUser,
      );
      setPreviewId(created.id);
      notify({
        title: "Input form created",
        description: `${created.code} · ${created.title} added to ${mod.name}.`,
      });
    }
    setFormDialogOpen(false);
  }

  function handleDeleteFormat(fmt: ReportFormat) {
    if (!activeUser) return;
    const res = deleteFormat(fmt.id, activeUser);
    if (!res.ok) {
      notify({
        title: "Cannot delete form",
        description: res.reason,
        tone: "warning",
      });
      return;
    }
    notify({
      title: "Form deleted",
      description: `${fmt.code} removed from module.`,
    });
  }

  function handleDeleteModule() {
    if (!activeUser || !mod) return;
    const res = deleteModule(mod.id, activeUser);
    if (!res.ok) {
      notify({
        title: "Cannot delete module",
        description: res.reason,
        tone: "warning",
      });
      return;
    }
    notify({
      title: "Module deleted",
      description: `${mod.name} removed from catalog.`,
    });
    router.push("/app/modules");
  }

  if (!mod) {
    return (
      <div className="rounded-2xl border border-border/80 bg-card p-12 text-center shadow-2xs">
        <p className="display text-lg font-semibold text-foreground">
          {hydrated ? "Module not found" : "Loading module workspace…"}
        </p>
        <p className="mt-1 text-sm text-muted-foreground">
          {hydrated
            ? `No module exists with ID "${slug}".`
            : "Checking configured modules."}
        </p>
        <Button asChild variant="outline" className="mt-5 rounded-full">
          <Link href="/app/modules">Back to modules</Link>
        </Button>
      </div>
    );
  }

  const profile = getModuleProfile(mod, modFormats, submissions);
  const accent = getModuleAccent(mod.id, mod.accentKey);

  const metricIcons = [Layers, Target, BarChart3, Activity];
  const metricAccents = [
    {
      bg: accent.bg,
      border: accent.border,
      icon: accent.icon,
      dot: metricDotClass(0),
    },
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
        formatCount={modFormats.length}
        accent={accent}
        firstFormatId={firstLive?.id}
        canManage={canManage}
        canEnterData={canEnterData}
        onAddForm={openCreateForm}
        onEditModule={() => setEditModuleOpen(true)}
      />

      {linkedSchemes.length > 0 ? (
        <section className="flex flex-wrap items-center gap-2 rounded-2xl border border-border/80 bg-card px-5 py-3.5 shadow-2xs">
          <span className="mr-1 text-xs font-semibold text-muted-foreground">
            Attached to schemes:
          </span>
          {linkedSchemes.map((s) => (
            <Link
              key={s.id}
              href={`/app/schemes?selected=${s.id}`}
              className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-900 transition-colors hover:bg-emerald-100"
            >
              <span>{s.shortCode}</span>
              <span className="text-[10px] font-normal capitalize opacity-75">
                ({s.status})
              </span>
              <ArrowUpRight className="size-3" />
            </Link>
          ))}
        </section>
      ) : null}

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
              Forms & formats ({modFormats.length})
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

          {canManage ? (
            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="h-8 rounded-full text-xs"
                onClick={openCreateForm}
              >
                <Plus className="mr-1 size-3.5" />
                New input form
              </Button>
              {mod.isCustom ? (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="h-8 rounded-full text-xs text-rose-600 hover:bg-rose-50 hover:text-rose-700"
                  onClick={handleDeleteModule}
                >
                  <Trash2 className="mr-1 size-3.5" />
                  Delete module
                </Button>
              ) : null}
            </div>
          ) : (
            <p className="text-xs text-muted-foreground">
              June 2026 · {mod.name} workspace
            </p>
          )}
        </div>

        <TabsContent value="formats" className="mt-0">
          <ModuleFormatsTable
            formats={modFormats}
            accent={accent}
            schemeCodeByFormat={schemeCodeByFormat}
            canManage={canManage}
            canEnterData={canEnterData}
            onEditFormat={openEditForm}
            onDeleteFormat={handleDeleteFormat}
          />
        </TabsContent>

        <TabsContent value="preview" className="mt-0 space-y-4">
          {modFormats.length > 1 && (
            <div className="flex flex-wrap items-center gap-1.5 rounded-2xl border border-border/80 bg-card p-2 shadow-2xs">
              {modFormats.map((f) => (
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
              <CardHeader className={cn("border-b border-border/70", accent.soft)}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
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
                      {previewFormat.rows.length} row(s) ·{" "}
                      {previewFormat.columns.length} field(s)
                    </CardDescription>
                  </div>
                  <Badge variant="outline" className="rounded-full text-[10px]">
                    {previewFormat.isCustom ? "Custom schema" : "Standard format"}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="p-4">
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
                    key={`${item}-${i}`}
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

      {activeUser ? (
        <>
          <ModuleCreatorDialog
            open={editModuleOpen}
            onOpenChange={setEditModuleOpen}
            actor={activeUser}
            editingModule={mod}
          />

          <Dialog open={formDialogOpen} onOpenChange={setFormDialogOpen}>
            <DialogContent className="flex max-h-[90vh] flex-col overflow-hidden p-0 sm:max-w-3xl">
              <DialogHeader className="border-b border-border/70 px-6 pb-4 pt-5">
                <DialogTitle className="display text-xl">
                  {editingFormat
                    ? `Edit form · ${editingFormat.code}`
                    : `New input form in ${mod.name}`}
                </DialogTitle>
                <DialogDescription>
                  Define the fields Beat officers will fill out whenever this form is submitted or attached to a scheme.
                </DialogDescription>
              </DialogHeader>

              <div className="min-h-0 flex-1 space-y-4 overflow-y-auto px-6 py-4">
                {formError ? (
                  <p className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-800">
                    {formError}
                  </p>
                ) : null}

                <div className="grid gap-3 sm:grid-cols-[0.6fr_1.4fr_0.9fr]">
                  <div className="space-y-1.5">
                    <Label htmlFor="fmt-code">Form code *</Label>
                    <Input
                      id="fmt-code"
                      value={formCode}
                      onChange={(e) => setFormCode(e.target.value)}
                      placeholder="e.g. BVC-1"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="fmt-title">Form title *</Label>
                    <Input
                      id="fmt-title"
                      value={formTitle}
                      onChange={(e) => setFormTitle(e.target.value)}
                      placeholder="e.g. Bamboo cluster output return"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="fmt-period">Reporting period</Label>
                    <Input
                      id="fmt-period"
                      value={formPeriod}
                      onChange={(e) => setFormPeriod(e.target.value)}
                    />
                  </div>
                </div>

                <FormSchemaBuilder
                  columns={formColumns}
                  templateFormats={formats.filter((f) => !f.missing)}
                  onChange={setFormColumns}
                />
              </div>

              <DialogFooter className="mx-0 mb-0 shrink-0 rounded-none border-t border-border/70 bg-surface/40 px-6 py-4">
                <Button
                  type="button"
                  variant="outline"
                  className="rounded-full"
                  onClick={() => setFormDialogOpen(false)}
                >
                  Cancel
                </Button>
                <Button type="button" className="rounded-full" onClick={saveForm}>
                  {editingFormat ? "Save changes" : "Create form"}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </>
      ) : null}
    </div>
  );
}
