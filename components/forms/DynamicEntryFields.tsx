"use client";

import { MapPin } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import type { Column, FieldType } from "@/lib/types";
import { cn } from "@/lib/utils";

export function effectiveFieldType(col: Column): FieldType {
  if (col.type) return col.type;
  return col.numeric ? "number" : "text";
}

export function isFieldRequired(col: Column): boolean {
  if (typeof col.required === "boolean") return col.required;
  return col.key !== "remarks";
}

export function DynamicEntryFields({
  columns,
  values,
  onChange,
  disabled = false,
}: {
  columns: Column[];
  values: Record<string, string>;
  onChange: (key: string, value: string) => void;
  disabled?: boolean;
}) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {columns.map((col) => {
        const type = effectiveFieldType(col);
        const required = isFieldRequired(col);
        const val = values[col.key] ?? "";
        const fullWidth = type === "textarea";

        return (
          <div
            key={col.key}
            className={cn("space-y-1.5", fullWidth && "sm:col-span-2")}
          >
            <Label className="flex items-center gap-1.5 text-xs font-medium text-foreground">
              <span>{col.label}</span>
              {col.unit ? (
                <span className="rounded bg-surface px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground">
                  {col.unit}
                </span>
              ) : null}
              {required ? (
                <span className="text-rose-600" aria-hidden="true">
                  *
                </span>
              ) : (
                <span className="text-[10px] font-normal text-muted-foreground">
                  optional
                </span>
              )}
            </Label>

            {type === "textarea" ? (
              <Textarea
                rows={3}
                disabled={disabled}
                value={val}
                placeholder={col.placeholder ?? `Enter ${col.label.toLowerCase()}…`}
                onChange={(e) => onChange(col.key, e.target.value)}
                className="border-border/80 bg-background text-sm"
              />
            ) : type === "select" ? (
              <Select
                disabled={disabled}
                value={val || undefined}
                onValueChange={(next) => onChange(col.key, next)}
              >
                <SelectTrigger className="h-9 w-full border-border/80 bg-background text-sm">
                  <SelectValue
                    placeholder={col.placeholder ?? `Select ${col.label.toLowerCase()}`}
                  />
                </SelectTrigger>
                <SelectContent>
                  {(col.options?.length ? col.options : ["Option 1", "Option 2"]).map(
                    (opt) => (
                      <SelectItem key={opt} value={opt}>
                        {opt}
                      </SelectItem>
                    ),
                  )}
                </SelectContent>
              </Select>
            ) : type === "checkbox" ? (
              <label className="flex h-9 cursor-pointer items-center gap-2.5 rounded-md border border-border/80 bg-background px-3 text-sm">
                <input
                  type="checkbox"
                  disabled={disabled}
                  checked={val === "Yes" || val === "true"}
                  onChange={(e) => onChange(col.key, e.target.checked ? "Yes" : "No")}
                  className="size-4 accent-emerald-600"
                />
                <span className="text-xs text-foreground">
                  {val === "Yes" || val === "true" ? "Yes" : "No"}
                </span>
              </label>
            ) : type === "gps" ? (
              <div className="relative">
                <MapPin className="pointer-events-none absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-primary" />
                <Input
                  type="text"
                  disabled={disabled}
                  value={val}
                  placeholder={col.placeholder ?? "e.g. 23.8315° N, 91.2868° E"}
                  onChange={(e) => onChange(col.key, e.target.value)}
                  className="h-9 border-border/80 bg-background pl-8 text-sm font-mono"
                />
              </div>
            ) : type === "date" ? (
              <Input
                type="date"
                disabled={disabled}
                value={val}
                onChange={(e) => onChange(col.key, e.target.value)}
                className="h-9 border-border/80 bg-background text-sm"
              />
            ) : type === "number" ? (
              <Input
                type="number"
                step="any"
                disabled={disabled}
                value={val}
                placeholder={col.placeholder ?? "0"}
                onChange={(e) => onChange(col.key, e.target.value)}
                className="h-9 border-border/80 bg-background text-sm tabular-nums"
              />
            ) : (
              <Input
                type="text"
                disabled={disabled}
                value={val}
                placeholder={col.placeholder ?? `Enter ${col.label.toLowerCase()}…`}
                onChange={(e) => onChange(col.key, e.target.value)}
                className="h-9 border-border/80 bg-background text-sm"
              />
            )}

            {col.helpText ? (
              <p className="text-[11px] text-muted-foreground">{col.helpText}</p>
            ) : null}
          </div>
        );
      })}
    </div>
  );
}
