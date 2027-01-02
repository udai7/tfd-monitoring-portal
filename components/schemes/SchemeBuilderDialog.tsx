"use client";

import { useMemo, useState } from "react";
import {
  CheckCircle2,
  FilePlus2,
  Layers,
  Send,
  Trash2,
} from "lucide-react";
import {
  DEFAULT_STARTER_COLUMNS,
  FormSchemaBuilder,
} from "@/components/forms/FormSchemaBuilder";
import { WorkflowStepper } from "@/components/WorkflowStepper";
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { DISTRICTS } from "@/lib/hierarchy";
import { getModuleAccent, MODULE_ACCENT_OPTIONS } from "@/lib/module-accent";
import { getModuleIcon } from "@/lib/module-icons";
import type { SchemeProject } from "@/lib/schemes-data";
import { usePortalStore } from "@/lib/store";
import { useToast } from "@/lib/toast";
import type {
  Column,
  ModuleAccentKey,
  SchemeTargetScope,
  User,
} from "@/lib/types";
import { cn } from "@/lib/utils";

interface DraftAttachment {
  id: string;
  moduleId: string;
  formatId?: string; // if reusing existing format without editing
  formCode: string;
  formTitle: string;
  instructions: string;
  columns: Column[];
  mode: "new" | "existing";
}

export function SchemeBuilderDialog({
  open,
  onOpenChange,
  actor,
  editingScheme,
  defaultTab = "details",
  onPublished,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  actor: User;
  editingScheme?: SchemeProject | null;
  defaultTab?: "details" | "modules" | "publish";
  onPublished?: (schemeId: string) => void;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {open ? (
        <SchemeBuilderForm
          key={`${editingScheme?.id ?? "new-scheme"}-${defaultTab}`}
          actor={actor}
          editingScheme={editingScheme}
          defaultTab={defaultTab}
          onClose={() => onOpenChange(false)}
          onPublished={onPublished}
        />
      ) : null}
    </Dialog>
  );
}

function SchemeBuilderForm({
  actor,
  editingScheme,
  defaultTab = "details",
  onClose,
  onPublished,
}: {
  actor: User;
  editingScheme?: SchemeProject | null;
  defaultTab?: "details" | "modules" | "publish";
  onClose: () => void;
  onPublished?: (schemeId: string) => void;
}) {
  const {
    modules,
    formats,
    updateScheme,
    createFormat,
    updateFormat,
    publishScheme,
    createAndPublishScheme,
  } = usePortalStore();
  const { notify } = useToast();

  const initialAttachments: DraftAttachment[] = editingScheme
    ? editingScheme.attachedModules.map((att) => {
        const fmt = formats.find((f) => f.id === att.formatId);
        return {
          id: att.id,
          moduleId: att.moduleId,
          formatId: att.formatId,
          formCode: fmt?.code ?? "NEW",
          formTitle: fmt?.title ?? "Module input return",
          instructions: att.instructions ?? "",
          columns: fmt
            ? fmt.columns.map((c) => ({
                ...c,
                type: c.type ?? (c.numeric ? "number" : "text"),
                required: c.required ?? c.key !== "remarks",
              }))
            : DEFAULT_STARTER_COLUMNS.map((c) => ({ ...c })),
          mode: fmt?.isCustom ? "new" : "existing",
        };
      })
    : [];

  const [tab, setTab] = useState<"details" | "modules" | "publish">(defaultTab);
  const [name, setName] = useState(() => editingScheme?.name ?? "");
  const [shortCode, setShortCode] = useState(
    () => editingScheme?.shortCode ?? "",
  );
  const [objective, setObjective] = useState(
    () => editingScheme?.objective ?? "",
  );
  const [reportingPeriod, setReportingPeriod] = useState(
    () => editingScheme?.reportingPeriod ?? "FY 2026-27 · June 2026",
  );
  const [leadOffice, setLeadOffice] = useState(
    () => editingScheme?.leadOffice ?? actor.office ?? "PCCF HQ",
  );
  const [physicalTarget, setPhysicalTarget] = useState(() =>
    editingScheme ? String(editingScheme.physicalTarget) : "500",
  );
  const [physicalUnit, setPhysicalUnit] = useState(
    () => editingScheme?.physicalUnit ?? "ha",
  );
  const [budgetLakh, setBudgetLakh] = useState(() =>
    editingScheme ? String(editingScheme.financialBudgetLakh) : "1500",
  );
  const [componentsText, setComponentsText] = useState(() =>
    editingScheme
      ? editingScheme.components.join(", ")
      : "Plantation blocks, Nursery supply, Geo-tagging",
  );
  const [accentKey, setAccentKey] = useState<ModuleAccentKey>(
    () => editingScheme?.accentKey ?? "emerald",
  );
  const [attachments, setAttachments] = useState<DraftAttachment[]>(
    () => initialAttachments,
  );
  const [activeAttId, setActiveAttId] = useState<string | null>(
    () => initialAttachments[0]?.id ?? null,
  );
  const [modulePickerValue, setModulePickerValue] = useState("");

  // Target scope
  const [scopeMode, setScopeMode] = useState<SchemeTargetScope["mode"]>(
    () => editingScheme?.targetScope?.mode ?? "beat",
  );
  const [selectedDistricts, setSelectedDistricts] = useState<string[]>(
    () => editingScheme?.targetScope?.districts ?? ["North"],
  );
  const [selectedBeats, setSelectedBeats] = useState<string[]>(
    () => editingScheme?.targetScope?.beats ?? ["Laxmipur Beat"],
  );
  const [error, setError] = useState("");

  const activeAttachment = useMemo(
    () => attachments.find((a) => a.id === activeAttId) ?? null,
    [attachments, activeAttId],
  );

  function addModuleAttachment(moduleId: string, modName?: string) {
    const mod = modules.find((m) => m.id === moduleId);
    const label = modName ?? mod?.name ?? moduleId;
    const codePrefix = (shortCode || "SCH").toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 6);
    const newAtt: DraftAttachment = {
      id: `att-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      moduleId,
      formCode: `${codePrefix}-${attachments.length + 1}`,
      formTitle: `${label} return`,
      instructions: "",
      columns: DEFAULT_STARTER_COLUMNS.map((c) => ({ ...c })),
      mode: "new",
    };
    setAttachments((prev) => [...prev, newAtt]);
    setActiveAttId(newAtt.id);
    setModulePickerValue("");
  }

  function updateAttachment(id: string, patch: Partial<DraftAttachment>) {
    setAttachments((prev) =>
      prev.map((a) => (a.id === id ? { ...a, ...patch } : a)),
    );
  }

  function removeAttachment(id: string) {
    setAttachments((prev) => {
      const next = prev.filter((a) => a.id !== id);
      if (activeAttId === id) setActiveAttId(next[0]?.id ?? null);
      return next;
    });
  }

  function persist(shouldPublish: boolean) {
    if (!name.trim() || !shortCode.trim()) {
      setTab("details");
      setError("Scheme name and short code (e.g. IGDC-2027) are required.");
      return;
    }
    if (shouldPublish && attachments.length === 0) {
      setTab("modules");
      setError("Attach at least one module and input form before publishing.");
      return;
    }
    for (const att of attachments) {
      if (att.mode === "new" && att.columns.length === 0) {
        setTab("modules");
        setActiveAttId(att.id);
        setError(`Add at least one input field to "${att.formTitle}".`);
        return;
      }
    }
    setError("");

    const scope: SchemeTargetScope =
      scopeMode === "all"
        ? { mode: "all" }
        : scopeMode === "district"
          ? {
              mode: "district",
              districts: selectedDistricts.length ? selectedDistricts : ["North"],
            }
          : {
              mode: "beat",
              beats: selectedBeats.length ? selectedBeats : ["Laxmipur Beat"],
            };

    const resolvedSchemeId = editingScheme?.id;

    // For a brand-new scheme, create formats + scheme + dispatch atomically
    if (!editingScheme) {
      const pendingNewFormats: import("@/lib/types").ReportFormat[] = [];
      const finalAttachments = attachments.map((att, idx) => {
        if (att.mode === "existing" && att.formatId) {
          return {
            id: att.id,
            moduleId: att.moduleId,
            formatId: att.formatId,
            instructions: att.instructions || undefined,
            required: true,
          };
        }
        const fmtId = `fmt-${shortCode.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${idx + 1}-${Date.now().toString(36).slice(-4)}`;
        pendingNewFormats.push({
          id: fmtId,
          code: att.formCode.trim() || `F${idx + 1}`,
          title: att.formTitle.trim() || "Scheme input form",
          module: att.moduleId,
          period: reportingPeriod.trim() || "FY 2026-27",
          columns: att.columns,
          rows: [],
          isCustom: true,
        });
        return {
          id: att.id,
          moduleId: att.moduleId,
          formatId: fmtId,
          instructions: att.instructions || undefined,
          required: true,
        };
      });

      const { schemeId, dispatchedCount } = createAndPublishScheme(
        {
          name: name.trim(),
          shortCode: shortCode.trim().toUpperCase(),
          module: finalAttachments[0]?.moduleId ?? "schemes",
          objective:
            objective.trim() ||
            "Monitoring and reporting scheme with configurable module input forms.",
          reportingPeriod: reportingPeriod.trim() || "FY 2026-27",
          leadOffice: leadOffice.trim() || actor.office,
          status: shouldPublish ? "published" : "draft",
          accentKey,
          physicalTarget: Math.max(1, Number(physicalTarget) || 100),
          physicalUnit: physicalUnit.trim() || "ha",
          physicalAchieved: 0,
          financialBudgetLakh: Math.max(1, Number(budgetLakh) || 100),
          financialUtilisedLakh: 0,
          components: componentsText
            .split(",")
            .map((c) => c.trim())
            .filter(Boolean),
          milestones: [
            {
              id: `m-${Date.now()}`,
              title: "Beat field data collection",
              due: reportingPeriod.trim() || "June 2026",
              status: "in_progress",
              progressPct: 15,
            },
          ],
          monthlyPhysical: [
            { month: "Apr", target: 40, achieved: 0 },
            { month: "May", target: 60, achieved: 0 },
            { month: "Jun", target: 80, achieved: 0 },
          ],
          attachedModules: finalAttachments,
          targetScope: scope,
        },
        pendingNewFormats,
        actor,
        shouldPublish,
      );

      if (shouldPublish) {
        notify({
          title: `${shortCode.trim().toUpperCase()} published & dispatched`,
          description: `${dispatchedCount} Beat task(s) created. Switch to Beat profile in the top-right dropdown to enter data.`,
        });
        onPublished?.(schemeId);
      } else {
        notify({
          title: "Scheme saved as draft",
          description: `${shortCode.trim().toUpperCase()} saved with ${finalAttachments.length} attached module form(s).`,
        });
      }
      onClose();
      return;
    }

    // Editing an existing scheme
    const finalAttachments = attachments.map((att, idx) => {
      const formatId = att.formatId;
      if (att.mode === "existing" && formatId) {
        return {
          id: att.id,
          moduleId: att.moduleId,
          formatId,
          instructions: att.instructions || undefined,
          required: true,
        };
      }

      if (formatId) {
        const existingFmt = formats.find((f) => f.id === formatId);
        if (existingFmt?.isCustom) {
          updateFormat(
            formatId,
            {
              code: att.formCode.trim() || existingFmt.code,
              title: att.formTitle.trim() || existingFmt.title,
              columns: att.columns,
              period: reportingPeriod.trim() || existingFmt.period,
            },
            actor,
          );
          return {
            id: att.id,
            moduleId: att.moduleId,
            formatId,
            instructions: att.instructions || undefined,
            required: true,
          };
        }
      }

      const createdFmt = createFormat(
        {
          code: att.formCode.trim() || `F${idx + 1}`,
          title: att.formTitle.trim() || "Scheme input form",
          module: att.moduleId,
          period: reportingPeriod.trim() || "FY 2026-27",
          schemeId: resolvedSchemeId,
          columns: att.columns,
          rows: [],
        },
        actor,
      );
      return {
        id: att.id,
        moduleId: att.moduleId,
        formatId: createdFmt.id,
        instructions: att.instructions || undefined,
        required: true,
      };
    });

    const common = {
      name: name.trim(),
      shortCode: shortCode.trim().toUpperCase(),
      module: finalAttachments[0]?.moduleId ?? "schemes",
      objective:
        objective.trim() ||
        "Monitoring and reporting scheme with configurable module input forms.",
      reportingPeriod: reportingPeriod.trim() || "FY 2026-27",
      leadOffice: leadOffice.trim() || actor.office,
      accentKey,
      physicalTarget: Math.max(1, Number(physicalTarget) || 100),
      physicalUnit: physicalUnit.trim() || "ha",
      financialBudgetLakh: Math.max(1, Number(budgetLakh) || 100),
      components: componentsText
        .split(",")
        .map((c) => c.trim())
        .filter(Boolean),
      attachedModules: finalAttachments,
      targetScope: scope,
    };

    updateScheme(editingScheme.id, common, actor);

    if (shouldPublish) {
      const { dispatchedCount } = publishScheme(editingScheme.id, actor, scope);
      notify({
        title: `${common.shortCode} published`,
        description: `Dispatched ${dispatchedCount} form task(s) to Beat officer(s). Switch to Beat profile to enter data.`,
      });
      onPublished?.(editingScheme.id);
    } else {
      notify({
        title: "Scheme updated",
        description: `${common.shortCode} saved with ${finalAttachments.length} attached module form(s).`,
      });
    }

    onClose();
  }

  return (
        <DialogContent className="flex max-h-[92vh] flex-col overflow-hidden p-0 sm:max-w-4xl">
          <DialogHeader className="border-b border-border/70 px-6 pb-4 pt-5">
            <DialogTitle className="display text-xl">
              {editingScheme
                ? `Manage scheme · ${editingScheme.shortCode}`
                : "Create & publish new scheme"}
            </DialogTitle>
            <DialogDescription>
              Configure scheme details, attach modules from the existing catalog with their Beat input forms, and publish to start the workflow.
            </DialogDescription>
          </DialogHeader>

          <div className="min-h-0 flex-1 overflow-y-auto px-6 py-4">
            {error ? (
              <p className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-800">
                {error}
              </p>
            ) : null}

            <Tabs
              value={tab}
              onValueChange={(v) => setTab(v as typeof tab)}
              className="space-y-5"
            >
              <TabsList className="grid h-10 w-full grid-cols-3 rounded-full border border-border/80 bg-surface/70 p-1">
                <TabsTrigger value="details" className="rounded-full text-xs">
                  1. Scheme details
                </TabsTrigger>
                <TabsTrigger value="modules" className="rounded-full text-xs">
                  2. Modules & forms ({attachments.length})
                </TabsTrigger>
                <TabsTrigger value="publish" className="rounded-full text-xs">
                  3. Target & publish
                </TabsTrigger>
              </TabsList>

              {/* Step 1: Details */}
              <TabsContent value="details" className="mt-0 space-y-4">
                <div className="grid gap-3 sm:grid-cols-[1.5fr_0.8fr]">
                  <div className="space-y-1.5">
                    <Label htmlFor="scheme-name">Scheme name *</Label>
                    <Input
                      id="scheme-name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g. IGDC Phase-II Plantation"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="scheme-code">Short code *</Label>
                    <Input
                      id="scheme-code"
                      value={shortCode}
                      onChange={(e) => setShortCode(e.target.value.toUpperCase())}
                      placeholder="e.g. IGDC-II"
                      className="uppercase"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="scheme-objective">Objective</Label>
                  <Textarea
                    id="scheme-objective"
                    rows={2}
                    value={objective}
                    onChange={(e) => setObjective(e.target.value)}
                    placeholder="What should field units achieve and report under this scheme?"
                  />
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label htmlFor="scheme-period">Reporting period</Label>
                    <Input
                      id="scheme-period"
                      value={reportingPeriod}
                      onChange={(e) => setReportingPeriod(e.target.value)}
                      placeholder="FY 2026-27 · June 2026"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="scheme-lead">Lead office</Label>
                    <Input
                      id="scheme-lead"
                      value={leadOffice}
                      onChange={(e) => setLeadOffice(e.target.value)}
                    />
                  </div>
                </div>

                <div className="grid gap-3 sm:grid-cols-3">
                  <div className="space-y-1.5">
                    <Label htmlFor="scheme-target">Physical target</Label>
                    <Input
                      id="scheme-target"
                      type="number"
                      value={physicalTarget}
                      onChange={(e) => setPhysicalTarget(e.target.value)}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="scheme-unit">Target unit</Label>
                    <Input
                      id="scheme-unit"
                      value={physicalUnit}
                      onChange={(e) => setPhysicalUnit(e.target.value)}
                      placeholder="ha / km / plots"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="scheme-budget">Budget (₹ Lakh)</Label>
                    <Input
                      id="scheme-budget"
                      type="number"
                      value={budgetLakh}
                      onChange={(e) => setBudgetLakh(e.target.value)}
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="scheme-components">
                    Components (comma-separated)
                  </Label>
                  <Input
                    id="scheme-components"
                    value={componentsText}
                    onChange={(e) => setComponentsText(e.target.value)}
                    placeholder="AR blocks, Nursery raising, Resurvey mapping"
                  />
                </div>

                <div className="space-y-2">
                  <Label>Scheme color accent</Label>
                  <div className="flex flex-wrap gap-2">
                    {MODULE_ACCENT_OPTIONS.map((opt) => (
                      <button
                        key={opt.key}
                        type="button"
                        onClick={() => setAccentKey(opt.key)}
                        className={cn(
                          "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium",
                          accentKey === opt.key
                            ? cn(opt.bg, opt.border, opt.icon, "ring-2 ring-primary/30")
                            : "border-border/70 bg-card text-muted-foreground hover:bg-surface",
                        )}
                      >
                        <span className={cn("size-2.5 rounded-full", opt.swatch)} />
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>
              </TabsContent>

              {/* Step 2: Modules & Forms */}
              <TabsContent value="modules" className="mt-0 space-y-4">
                <div className="flex flex-col gap-3 rounded-xl border border-border/70 bg-surface/40 p-4 sm:flex-row sm:items-end sm:justify-between">
                  <div className="w-full space-y-1.5 sm:max-w-sm">
                    <Label
                      htmlFor="attach-existing-module"
                      className="text-xs font-medium text-foreground"
                    >
                      Attach from existing modules
                    </Label>
                    <Select
                      value={modulePickerValue}
                      onValueChange={(modId) => addModuleAttachment(modId)}
                    >
                      <SelectTrigger
                        id="attach-existing-module"
                        className="h-9 w-full rounded-lg border-border/80 bg-card text-xs"
                      >
                        <Layers className="mr-1.5 size-3.5 text-primary" />
                        <SelectValue placeholder="Select a module to attach…" />
                      </SelectTrigger>
                      <SelectContent>
                        {modules.map((m) => {
                          const attachedCount = attachments.filter(
                            (a) => a.moduleId === m.id,
                          ).length;
                          return (
                            <SelectItem key={m.id} value={m.id}>
                              {m.name}
                              {m.isCustom ? " (Custom)" : ""}
                              {attachedCount > 0
                                ? ` · ${attachedCount} attached`
                                : ""}
                            </SelectItem>
                          );
                        })}
                      </SelectContent>
                    </Select>
                  </div>
                  <span className="text-[11px] text-muted-foreground">
                    Each attached module defines the Beat officer’s input format. Create standalone modules on the Modules page.
                  </span>
                </div>

                {attachments.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-border bg-surface/30 py-10 text-center">
                    <FilePlus2 className="mx-auto size-7 text-muted-foreground/60" />
                    <p className="mt-2 text-sm font-medium text-foreground">
                      No modules attached yet
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      Pick a module from the dropdown above (such as Plantation or Nursery) to attach it and configure its Beat input form.
                    </p>
                  </div>
                ) : (
                  <div className="grid gap-4 lg:grid-cols-[230px_1fr]">
                    <div className="space-y-2">
                      {attachments.map((att) => {
                        const mod = modules.find((m) => m.id === att.moduleId);
                        const accent = getModuleAccent(
                          att.moduleId,
                          mod?.accentKey,
                        );
                        const ModIcon = getModuleIcon(att.moduleId, mod?.iconKey);
                        const isSelected = activeAttachment?.id === att.id;
                        return (
                          <div
                            key={att.id}
                            onClick={() => setActiveAttId(att.id)}
                            className={cn(
                              "flex cursor-pointer items-start justify-between gap-2 rounded-xl border border-l-4 p-3 transition-all",
                              accent.stripe,
                              isSelected
                                ? "border-primary/40 bg-card shadow-sm ring-1 ring-primary/20"
                                : "border-border/70 bg-surface/40 hover:bg-card",
                            )}
                          >
                            <div className="min-w-0">
                              <div className="flex items-center gap-1.5">
                                <ModIcon className={cn("size-3.5 shrink-0", accent.icon)} />
                                <p className="truncate text-xs font-semibold text-foreground">
                                  {mod?.name ?? att.moduleId}
                                </p>
                              </div>
                              <p className="mt-0.5 truncate text-[11px] text-muted-foreground">
                                {att.formTitle}
                              </p>
                              <Badge
                                variant="secondary"
                                className="mt-1.5 h-4 rounded-full px-1.5 text-[9px]"
                              >
                                {att.mode === "existing"
                                  ? "Linked format"
                                  : `${att.columns.length} custom fields`}
                              </Badge>
                            </div>
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon-sm"
                              className="size-6 shrink-0 text-muted-foreground hover:text-rose-600"
                              onClick={(e) => {
                                e.stopPropagation();
                                removeAttachment(att.id);
                              }}
                            >
                              <Trash2 className="size-3" />
                            </Button>
                          </div>
                        );
                      })}
                    </div>

                    {activeAttachment ? (
                      <div className="space-y-4 rounded-2xl border border-border/80 bg-surface/20 p-4">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <p className="text-sm font-semibold text-foreground">
                              Input format for{" "}
                              {modules.find((m) => m.id === activeAttachment.moduleId)?.name ??
                                activeAttachment.moduleId}
                            </p>
                            <p className="text-[11px] text-muted-foreground">
                              Choose an existing format or design a custom input schema.
                            </p>
                          </div>

                          <div className="flex items-center gap-1 rounded-full border border-border/80 bg-card p-0.5">
                            <button
                              type="button"
                              onClick={() =>
                                updateAttachment(activeAttachment.id, { mode: "new" })
                              }
                              className={cn(
                                "rounded-full px-3 py-1 text-[11px] font-medium",
                                activeAttachment.mode === "new"
                                  ? "bg-primary text-primary-foreground"
                                  : "text-muted-foreground",
                              )}
                            >
                              Custom form
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                const firstMatch = formats.find(
                                  (f) => f.module === activeAttachment.moduleId && !f.missing,
                                );
                                updateAttachment(activeAttachment.id, {
                                  mode: "existing",
                                  formatId: firstMatch?.id ?? activeAttachment.formatId,
                                  formCode: firstMatch?.code ?? activeAttachment.formCode,
                                  formTitle: firstMatch?.title ?? activeAttachment.formTitle,
                                });
                              }}
                              className={cn(
                                "rounded-full px-3 py-1 text-[11px] font-medium",
                                activeAttachment.mode === "existing"
                                  ? "bg-primary text-primary-foreground"
                                  : "text-muted-foreground",
                              )}
                            >
                              Reuse existing
                            </button>
                          </div>
                        </div>

                        {activeAttachment.mode === "existing" ? (
                          <div className="space-y-3">
                            <div className="space-y-1.5">
                              <Label className="text-xs">Select existing format</Label>
                              <Select
                                value={activeAttachment.formatId ?? ""}
                                onValueChange={(fmtId) => {
                                  const f = formats.find((x) => x.id === fmtId);
                                  if (!f) return;
                                  updateAttachment(activeAttachment.id, {
                                    formatId: f.id,
                                    formCode: f.code,
                                    formTitle: f.title,
                                    columns: f.columns.map((c) => ({ ...c })),
                                  });
                                }}
                              >
                                <SelectTrigger className="h-9 bg-card text-xs">
                                  <SelectValue placeholder="Choose format…" />
                                </SelectTrigger>
                                <SelectContent>
                                  {formats
                                    .filter((f) => !f.missing)
                                    .map((f) => (
                                      <SelectItem key={f.id} value={f.id}>
                                        [{f.module}] {f.code} · {f.title}
                                      </SelectItem>
                                    ))}
                                </SelectContent>
                              </Select>
                            </div>
                            <div className="flex flex-wrap gap-1.5">
                              {activeAttachment.columns.map((c) => (
                                <Badge key={c.key} variant="outline" className="text-[10px]">
                                  {c.label}
                                </Badge>
                              ))}
                            </div>
                          </div>
                        ) : (
                          <div className="space-y-3">
                            <div className="grid gap-3 sm:grid-cols-[0.6fr_1.4fr]">
                              <div className="space-y-1">
                                <Label className="text-xs">Form code</Label>
                                <Input
                                  value={activeAttachment.formCode}
                                  onChange={(e) =>
                                    updateAttachment(activeAttachment.id, {
                                      formCode: e.target.value,
                                    })
                                  }
                                  className="h-8 bg-card text-xs"
                                />
                              </div>
                              <div className="space-y-1">
                                <Label className="text-xs">Form title</Label>
                                <Input
                                  value={activeAttachment.formTitle}
                                  onChange={(e) =>
                                    updateAttachment(activeAttachment.id, {
                                      formTitle: e.target.value,
                                    })
                                  }
                                  className="h-8 bg-card text-xs"
                                />
                              </div>
                            </div>

                            <FormSchemaBuilder
                              compact
                              columns={activeAttachment.columns}
                              templateFormats={formats.filter((f) => !f.missing)}
                              onChange={(columns) =>
                                updateAttachment(activeAttachment.id, { columns })
                              }
                            />
                          </div>
                        )}

                        <div className="space-y-1 border-t border-border/60 pt-3">
                          <Label className="text-xs">
                            Instructions for Beat officer (optional)
                          </Label>
                          <Input
                            value={activeAttachment.instructions}
                            onChange={(e) =>
                              updateAttachment(activeAttachment.id, {
                                instructions: e.target.value,
                              })
                            }
                            placeholder="e.g. Attach geo-tagged photo and report exact seedling count"
                            className="h-8 bg-card text-xs"
                          />
                        </div>
                      </div>
                    ) : null}
                  </div>
                )}
              </TabsContent>

              {/* Step 3: Target Scope & Publish */}
              <TabsContent value="publish" className="mt-0 space-y-5">
                <div className="rounded-2xl border border-emerald-200/80 bg-emerald-50/35 p-4">
                  <p className="text-xs font-semibold uppercase tracking-wider text-emerald-900">
                    Workflow sequence after publishing
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Once published, Beat officers receive the attached module input forms immediately. Each submission moves through:
                  </p>
                  <WorkflowStepper
                    currentLevel="beat"
                    status="not_submitted"
                    className="mt-3"
                  />
                </div>

                <div className="space-y-3">
                  <Label>Dispatch target scope</Label>
                  <div className="grid gap-2.5 sm:grid-cols-3">
                    {(
                      [
                        {
                          mode: "beat",
                          title: "Specific Beat(s)",
                          sub: "Best for demo (Laxmipur Beat)",
                        },
                        {
                          mode: "district",
                          title: "Selected District(s)",
                          sub: "Dispatches to district Beats",
                        },
                        {
                          mode: "all",
                          title: "All State Offices",
                          sub: "Broad statewide rollout",
                        },
                      ] as const
                    ).map((opt) => (
                      <button
                        key={opt.mode}
                        type="button"
                        onClick={() => setScopeMode(opt.mode)}
                        className={cn(
                          "rounded-xl border p-3 text-left transition-all",
                          scopeMode === opt.mode
                            ? "border-primary bg-primary/5 ring-1 ring-primary/30"
                            : "border-border/70 bg-card hover:bg-surface/60",
                        )}
                      >
                        <p className="text-xs font-semibold text-foreground">
                          {opt.title}
                        </p>
                        <p className="mt-0.5 text-[11px] text-muted-foreground">
                          {opt.sub}
                        </p>
                      </button>
                    ))}
                  </div>

                  {scopeMode === "beat" ? (
                    <div className="flex flex-wrap gap-2 pt-1">
                      {["Laxmipur Beat", "Kanchanpur Beat", "Damcherra Beat"].map(
                        (beat) => {
                          const active = selectedBeats.includes(beat);
                          return (
                            <button
                              key={beat}
                              type="button"
                              onClick={() =>
                                setSelectedBeats((prev) =>
                                  active
                                    ? prev.filter((b) => b !== beat)
                                    : [...prev, beat],
                                )
                              }
                              className={cn(
                                "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium",
                                active
                                  ? "border-emerald-300 bg-emerald-50 text-emerald-900"
                                  : "border-border/70 bg-card text-muted-foreground",
                              )}
                            >
                              {active ? <CheckCircle2 className="size-3" /> : null}
                              {beat}
                            </button>
                          );
                        },
                      )}
                    </div>
                  ) : scopeMode === "district" ? (
                    <div className="flex flex-wrap gap-2 pt-1">
                      {DISTRICTS.map((d) => {
                        const active = selectedDistricts.includes(d.name);
                        return (
                          <button
                            key={d.id}
                            type="button"
                            onClick={() =>
                              setSelectedDistricts((prev) =>
                                active
                                  ? prev.filter((x) => x !== d.name)
                                  : [...prev, d.name],
                              )
                            }
                            className={cn(
                              "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium",
                              active
                                ? "border-emerald-300 bg-emerald-50 text-emerald-900"
                                : "border-border/70 bg-card text-muted-foreground",
                            )}
                          >
                            {active ? <CheckCircle2 className="size-3" /> : null}
                            {d.name}
                          </button>
                        );
                      })}
                    </div>
                  ) : null}
                </div>

                <div className="rounded-xl border border-border/80 bg-surface/35 p-4 text-xs">
                  <p className="font-semibold text-foreground">
                    Publish summary
                  </p>
                  <ul className="mt-2 space-y-1 text-muted-foreground">
                    <li>
                      Scheme: <strong className="text-foreground">{shortCode || "—"}</strong>{" "}
                      {name ? `— ${name}` : ""}
                    </li>
                    <li>
                      Attached modules & forms:{" "}
                      <strong className="text-foreground">{attachments.length}</strong>
                    </li>
                    <li>
                      Fields configured:{" "}
                      <strong className="text-foreground">
                        {attachments.reduce((s, a) => s + a.columns.length, 0)}
                      </strong>
                    </li>
                  </ul>
                </div>
              </TabsContent>
            </Tabs>
          </div>

          <DialogFooter className="mx-0 mb-0 shrink-0 rounded-none border-t border-border/70 bg-surface/40 px-6 py-4">
            <div className="flex w-full flex-wrap items-center justify-between gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="rounded-full"
                onClick={() => persist(false)}
              >
                Save draft
              </Button>
              <div className="flex items-center gap-2">
                {tab !== "publish" ? (
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    className="rounded-full"
                    onClick={() =>
                      setTab(tab === "details" ? "modules" : "publish")
                    }
                  >
                    Next step
                  </Button>
                ) : null}
                <Button
                  type="button"
                  size="sm"
                  className="rounded-full px-5 font-semibold"
                  onClick={() => persist(true)}
                >
                  <Send className="mr-1.5 size-3.5" />
                  {editingScheme?.status === "published"
                    ? "Save & dispatch forms"
                    : "Publish & send to Beat"}
                </Button>
              </div>
            </div>
          </DialogFooter>
        </DialogContent>
  );
}
