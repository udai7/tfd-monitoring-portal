"use client";

import { useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  Copy,
  Eye,
  Plus,
  Settings2,
  Trash2,
} from "lucide-react";
import { DynamicEntryFields } from "@/components/forms/DynamicEntryFields";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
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
import { slugifyKey } from "@/lib/formats";
import type { Column, FieldType, ReportFormat } from "@/lib/types";

const FIELD_TYPES: { value: FieldType; label: string }[] = [
  { value: "text", label: "Text" },
  { value: "number", label: "Number" },
  { value: "textarea", label: "Long text" },
  { value: "select", label: "Dropdown" },
  { value: "date", label: "Date" },
  { value: "checkbox", label: "Yes / No" },
  { value: "gps", label: "GPS Coordinates" },
];

export const DEFAULT_STARTER_COLUMNS: Column[] = [
  {
    key: "target",
    label: "Target",
    type: "number",
    numeric: true,
    required: true,
    unit: "ha",
  },
  {
    key: "achievement",
    label: "Achievement",
    type: "number",
    numeric: true,
    required: true,
    unit: "ha",
  },
  {
    key: "remarks",
    label: "Remarks",
    type: "textarea",
    numeric: false,
    required: false,
    placeholder: "Field notes or variance reason",
  },
];

function makeKey(label: string, idx: number) {
  const base = slugifyKey(label, `field-${idx + 1}`).replace(/-/g, "_");
  return base || `field_${idx + 1}`;
}

export function FormSchemaBuilder({
  columns,
  onChange,
  templateFormats = [],
  compact = false,
}: {
  columns: Column[];
  onChange: (next: Column[]) => void;
  templateFormats?: ReportFormat[];
  compact?: boolean;
}) {
  const [previewValues, setPreviewValues] = useState<Record<string, string>>({});
  const [selectedTemplate, setSelectedTemplate] = useState<string>("");

  function updateColumn(index: number, patch: Partial<Column>) {
    const next = columns.map((col, i) => {
      if (i !== index) return col;
      const merged: Column = { ...col, ...patch };
      if (patch.type) {
        merged.numeric = patch.type === "number";
        if (patch.type === "select" && !merged.options?.length) {
          merged.options = ["Option A", "Option B"];
        }
      }
      return merged;
    });
    onChange(next);
  }

  function addColumn(type: FieldType = "text") {
    const idx = columns.length + 1;
    const label = type === "number" ? `Metric ${idx}` : `Field ${idx}`;
    onChange([
      ...columns,
      {
        key: makeKey(label, idx),
        label,
        type,
        numeric: type === "number",
        required: type !== "textarea",
        options: type === "select" ? ["Low", "Medium", "High"] : undefined,
      },
    ]);
  }

  function removeColumn(index: number) {
    onChange(columns.filter((_, i) => i !== index));
  }

  function moveColumn(index: number, dir: -1 | 1) {
    const target = index + dir;
    if (target < 0 || target >= columns.length) return;
    const next = [...columns];
    const [moved] = next.splice(index, 1);
    next.splice(target, 0, moved!);
    onChange(next);
  }

  function cloneTemplate(formatId: string) {
    const tpl = templateFormats.find((f) => f.id === formatId);
    if (!tpl) return;
    onChange(
      tpl.columns.map((c) => ({
        ...c,
        type: c.type ?? (c.numeric ? "number" : "text"),
        required: c.required ?? c.key !== "remarks",
      })),
    );
    setSelectedTemplate("");
  }

  return (
    <Tabs defaultValue="design" className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <TabsList className="h-9 rounded-full border border-border/80 bg-surface/70 p-1">
          <TabsTrigger value="design" className="gap-1.5 rounded-full px-3.5 text-xs">
            <Settings2 className="size-3.5" />
            Fields ({columns.length})
          </TabsTrigger>
          <TabsTrigger value="preview" className="gap-1.5 rounded-full px-3.5 text-xs">
            <Eye className="size-3.5" />
            Beat Form Preview
          </TabsTrigger>
        </TabsList>

        {templateFormats.length > 0 ? (
          <div className="flex items-center gap-2">
            <Select
              value={selectedTemplate}
              onValueChange={(val) => {
                setSelectedTemplate(val);
                cloneTemplate(val);
              }}
            >
              <SelectTrigger className="h-8 w-52 rounded-full border-border/80 bg-card text-xs">
                <Copy className="mr-1 size-3 text-muted-foreground" />
                <SelectValue placeholder="Copy fields from existing…" />
              </SelectTrigger>
              <SelectContent>
                {templateFormats.slice(0, 20).map((tpl) => (
                  <SelectItem key={tpl.id} value={tpl.id}>
                    {tpl.code} · {tpl.title.slice(0, 32)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        ) : null}
      </div>

      <TabsContent value="design" className="mt-0 space-y-3">
        {columns.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border bg-surface/40 p-6 text-center text-xs text-muted-foreground">
            No input fields defined yet. Add fields below so Beat officers know what data to submit.
          </div>
        ) : (
          <div className="space-y-2.5">
            {columns.map((col, idx) => {
              const type = col.type ?? (col.numeric ? "number" : "text");
              return (
                <div
                  key={`${col.key}-${idx}`}
                  className="rounded-xl border border-border/80 bg-card p-3.5 shadow-2xs"
                >
                  <div className="grid gap-3 sm:grid-cols-[1.4fr_0.9fr_0.65fr_auto] sm:items-end">
                    <div className="space-y-1">
                      <Label className="text-[11px] font-medium text-muted-foreground">
                        Field label
                      </Label>
                      <Input
                        value={col.label}
                        onChange={(e) => {
                          const label = e.target.value;
                          updateColumn(idx, {
                            label,
                            key: makeKey(label, idx),
                          });
                        }}
                        placeholder="e.g. Seedlings planted"
                        className="h-8 text-xs"
                      />
                    </div>

                    <div className="space-y-1">
                      <Label className="text-[11px] font-medium text-muted-foreground">
                        Input type
                      </Label>
                      <Select
                        value={type}
                        onValueChange={(val) =>
                          updateColumn(idx, { type: val as FieldType })
                        }
                      >
                        <SelectTrigger className="h-8 text-xs">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {FIELD_TYPES.map((ft) => (
                            <SelectItem key={ft.value} value={ft.value}>
                              {ft.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-1">
                      <Label className="text-[11px] font-medium text-muted-foreground">
                        Unit (opt.)
                      </Label>
                      <Input
                        value={col.unit ?? ""}
                        onChange={(e) =>
                          updateColumn(idx, { unit: e.target.value || undefined })
                        }
                        placeholder="ha / km / ₹"
                        disabled={type !== "number" && type !== "text"}
                        className="h-8 text-xs"
                      />
                    </div>

                    <div className="flex items-center gap-1">
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-sm"
                        title="Move up"
                        disabled={idx === 0}
                        onClick={() => moveColumn(idx, -1)}
                      >
                        <ArrowUp className="size-3.5" />
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-sm"
                        title="Move down"
                        disabled={idx === columns.length - 1}
                        onClick={() => moveColumn(idx, 1)}
                      >
                        <ArrowDown className="size-3.5" />
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-sm"
                        title="Remove field"
                        className="text-rose-600 hover:bg-rose-50 hover:text-rose-700"
                        onClick={() => removeColumn(idx)}
                      >
                        <Trash2 className="size-3.5" />
                      </Button>
                    </div>
                  </div>

                  <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-border/50 pt-2.5">
                    <label className="inline-flex cursor-pointer items-center gap-1.5 text-[11px] font-medium text-muted-foreground">
                      <input
                        type="checkbox"
                        checked={col.required ?? col.key !== "remarks"}
                        onChange={(e) =>
                          updateColumn(idx, { required: e.target.checked })
                        }
                        className="size-3.5 accent-emerald-600"
                      />
                      Required
                    </label>

                    <span className="font-mono text-[10px] text-muted-foreground/75">
                      key: {col.key}
                    </span>

                    {!compact ? (
                      <Input
                        value={col.placeholder ?? ""}
                        onChange={(e) =>
                          updateColumn(idx, {
                            placeholder: e.target.value || undefined,
                          })
                        }
                        placeholder="Placeholder hint (optional)"
                        className="h-7 max-w-[200px] text-[11px]"
                      />
                    ) : null}

                    {type === "select" ? (
                      <Input
                        value={(col.options ?? []).join(", ")}
                        onChange={(e) =>
                          updateColumn(idx, {
                            options: e.target.value
                              .split(",")
                              .map((s) => s.trim())
                              .filter(Boolean),
                          })
                        }
                        placeholder="Dropdown options, comma-separated"
                        className="h-7 min-w-[220px] flex-1 text-[11px]"
                      />
                    ) : null}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        <div className="flex flex-wrap items-center gap-2 pt-1">
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="h-8 rounded-full text-xs"
            onClick={() => addColumn("text")}
          >
            <Plus className="mr-1 size-3.5" />
            Text
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="h-8 rounded-full text-xs"
            onClick={() => addColumn("number")}
          >
            <Plus className="mr-1 size-3.5" />
            Number
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="h-8 rounded-full text-xs"
            onClick={() => addColumn("select")}
          >
            <Plus className="mr-1 size-3.5" />
            Dropdown
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="h-8 rounded-full text-xs"
            onClick={() => addColumn("date")}
          >
            <Plus className="mr-1 size-3.5" />
            Date
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="h-8 rounded-full text-xs"
            onClick={() => addColumn("gps")}
          >
            <Plus className="mr-1 size-3.5" />
            GPS
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="h-8 rounded-full text-xs"
            onClick={() => addColumn("checkbox")}
          >
            <Plus className="mr-1 size-3.5" />
            Yes/No
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="h-8 rounded-full text-xs"
            onClick={() => addColumn("textarea")}
          >
            <Plus className="mr-1 size-3.5" />
            Long text
          </Button>
        </div>
      </TabsContent>

      <TabsContent value="preview" className="mt-0">
        <div className="rounded-2xl border border-emerald-200/70 bg-emerald-50/20 p-5">
          <div className="mb-4 flex items-center justify-between gap-2">
            <div>
              <p className="text-xs font-semibold text-foreground">
                Live preview — Beat officer input form
              </p>
              <p className="text-[11px] text-muted-foreground">
                This is the exact input layout Beat officers will complete.
              </p>
            </div>
            <Badge
              variant="outline"
              className="rounded-full border-emerald-200 bg-emerald-50 text-[10px] font-semibold text-emerald-800"
            >
              {columns.length} field{columns.length === 1 ? "" : "s"}
            </Badge>
          </div>
          {columns.length > 0 ? (
            <DynamicEntryFields
              columns={columns}
              values={previewValues}
              onChange={(key, val) =>
                setPreviewValues((prev) => ({ ...prev, [key]: val }))
              }
            />
          ) : (
            <p className="text-xs text-muted-foreground">
              Add at least one field to preview the form.
            </p>
          )}
        </div>
      </TabsContent>
    </Tabs>
  );
}
