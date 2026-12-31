"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { FormEvent, useState } from "react";
import {
  ArrowLeft,
  Building2,
  CalendarClock,
  CheckCircle2,
  ClipboardCheck,
  FileMinus2,
  FileEdit,
  FileSpreadsheet,
  MapPin,
  Paperclip,
  Save,
  Send,
  Sparkles,
} from "lucide-react";
import { AccentIcon } from "@/components/AccentIcon";
import { SummaryStatTile } from "@/components/SummaryStatTile";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "@/lib/auth";
import { getFormat } from "@/lib/formats";
import { usePortalStore } from "@/lib/store";

export default function FormatEntryPage() {
  const { id } = useParams<{ id: string }>();
  const format = getFormat(id);
  const { user } = useAuth();
  const { saveEntryDraft, submitEntry } = usePortalStore();
  const [rowLines, setRowLines] = useState<Record<string, string>[]>([{}]);
  const [validationError, setValidationError] = useState("");
  const [remarks, setRemarks] = useState("");
  const [attachment, setAttachment] = useState("");
  const [submitted, setSubmitted] = useState<"return" | "nil" | "draft" | null>(
    null,
  );

  if (!format) {
    return (
      <div className="rounded-2xl border border-border/80 bg-card p-10 text-center shadow-2xs">
        <p className="font-medium text-foreground">Format not found.</p>
        <Button asChild variant="outline" className="mt-4 rounded-full">
          <Link href="/app/modules">Back to modules</Link>
        </Button>
      </div>
    );
  }

  const sampleRow = format.rows[0] ?? null;

  function prefillFromSample() {
    if (!sampleRow) return;
    const next: Record<string, string> = {};
    for (const col of format!.columns) {
      const val = sampleRow.values[col.key];
      if (val !== undefined && val !== null) {
        next[col.key] = String(val);
      }
    }
    setRowLines([next]);
  }

  function validateRows(): boolean {
    if (!format) return false;
    for (const row of rowLines) {
      for (const col of format.columns) {
        const raw = row[col.key]?.trim() ?? "";
        if (!raw && col.key !== "remarks") {
          setValidationError(`"${col.label}" is required on every row.`);
          return false;
        }
        if (col.numeric && raw && Number.isNaN(Number(raw))) {
          setValidationError(`"${col.label}" must be a valid number.`);
          return false;
        }
      }
    }
    setValidationError("");
    return true;
  }

  const numericTotals = format
    ? format.columns
        .filter((c) => c.numeric)
        .map((col) => ({
          key: col.key,
          label: col.label,
          total: rowLines.reduce(
            (sum, row) => sum + (Number(row[col.key]) || 0),
            0,
          ),
        }))
    : [];

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!user || !format || !validateRows()) return;
    const draftId = saveEntryDraft({
      formatId: format.id,
      office: user.office,
      district: user.district,
      period: format.period,
      rows: rowLines,
      remarks,
      attachment,
    });
    submitEntry(draftId, user);
    setSubmitted("return");
  }

  const contextStrip = [
    {
      label: "Reporting office",
      value: user?.office ?? "Field Office",
      sub: user?.title ?? "Departmental desk",
      icon: Building2,
      accent: {
        bg: "bg-emerald-100",
        border: "border-emerald-200",
        icon: "text-emerald-700",
      },
      compactValue: true,
    },
    {
      label: "Jurisdiction",
      value:
        user?.district === "State"
          ? "Statewide"
          : (user?.district ?? "District"),
      sub: user?.range ?? user?.subdivision ?? "Scoped authority",
      icon: MapPin,
      accent: {
        bg: "bg-sky-100",
        border: "border-sky-200",
        icon: "text-sky-700",
      },
    },
    {
      label: "Reporting cycle",
      value: format.period,
      sub: `Format ${format.code}`,
      icon: CalendarClock,
      accent: {
        bg: "bg-violet-100",
        border: "border-violet-200",
        icon: "text-violet-700",
      },
      compactValue: true,
    },
    {
      label: "Schema fields",
      value: `${format.columns.length} columns`,
      sub: `${format.columns.filter((c) => c.numeric).length} numeric metrics`,
      icon: FileSpreadsheet,
      accent: {
        bg: "bg-amber-100",
        border: "border-amber-200",
        icon: "text-amber-800",
      },
    },
  ];

  return (
    <div className="space-y-6">
      {/* Subtle Institutional Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-border/70 pb-6 sm:flex-row sm:items-end">
        <div>
          <Link
            href={`/app/formats/${format.id}`}
            className="mb-3 inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground transition-colors hover:text-primary"
          >
            <ArrowLeft className="size-3.5" />
            Back to Format {format.code} report
          </Link>
          <div className="flex flex-wrap items-center gap-2">
            <AccentIcon
              icon={FileEdit}
              size="sm"
              className="border-emerald-200 bg-emerald-100"
              iconClassName="text-emerald-700"
            />
            <Badge
              variant="outline"
              className="rounded-full border-primary/25 bg-emerald-50 text-xs font-semibold text-emerald-800"
            >
              Format {format.code} · Entry
            </Badge>
          </div>
          <h1 className="display mt-2 text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
            {format.title}
          </h1>
          <p className="mt-1.5 text-sm text-muted-foreground">
            Monthly return for{" "}
            <span className="font-medium text-foreground">
              {user?.office ?? "Field Office"}
            </span>
            .
          </p>
        </div>

        {sampleRow && !submitted && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={prefillFromSample}
            className="h-9 shrink-0 rounded-full border-violet-200 bg-violet-50 px-4 text-xs font-medium text-violet-800 shadow-2xs hover:bg-violet-100"
          >
            <Sparkles className="mr-1.5 size-3.5 text-violet-700" />
            Prefill sample figures
          </Button>
        )}
      </div>

      {/* Hairline Context Strip */}
      <section
        aria-label="Entry context"
        className="grid divide-y divide-border/70 overflow-hidden rounded-2xl border border-border/80 bg-card shadow-2xs sm:grid-cols-2 sm:divide-x sm:divide-y-0 xl:grid-cols-4"
      >
        {contextStrip.map((item) => (
          <SummaryStatTile
            key={item.label}
            label={item.label}
            value={item.value}
            sub={item.sub}
            icon={item.icon}
            accent={item.accent}
            compactValue={item.compactValue}
          />
        ))}
      </section>

      {submitted ? (
        <Alert className="rounded-2xl border-emerald-200 bg-emerald-50/80 p-6 text-emerald-950">
          <CheckCircle2 className="size-4 text-primary" />
          <AlertTitle className="display text-base font-semibold">
            {submitted === "nil"
              ? "Nil return recorded"
              : submitted === "draft"
                ? "Draft saved locally"
                : "Monthly return submitted for clearance"}
          </AlertTitle>
          <AlertDescription className="mt-1.5 text-sm">
            Your entry for Format {format.code} has been{" "}
            {submitted === "draft"
              ? "saved as a working draft."
              : "queued for the next clearing officer in the chain."}
          </AlertDescription>
          <div className="mt-4 flex flex-wrap gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="rounded-full bg-white"
              onClick={() => setSubmitted(null)}
            >
              Edit submission
            </Button>
            <Button asChild size="sm" className="rounded-full">
              <Link href={`/app/formats/${format.id}`}>
                View Format {format.code} table
              </Link>
            </Button>
          </div>
        </Alert>
      ) : (
        <div className="grid gap-6 lg:grid-cols-[1.45fr_0.85fr]">
          {/* Left: Primary Data Entry Form */}
          <Card className="border-border/80 bg-card shadow-2xs">
            <CardHeader className="border-b border-border/60 pb-4">
              <CardTitle className="display text-lg font-semibold">
                Monthly data entry
              </CardTitle>
              <CardDescription className="text-xs">
                Complete all applicable departmental columns or file a formal
                Nil return if zero activity occurred.
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-6">
              <form onSubmit={handleSubmit} className="space-y-6">
                {validationError ? (
                  <Alert variant="destructive" className="py-2">
                    <AlertDescription>{validationError}</AlertDescription>
                  </Alert>
                ) : null}

                <div className="space-y-4">
                  {rowLines.map((row, rowIndex) => (
                    <div
                      key={rowIndex}
                      className="rounded-xl border border-border/70 bg-surface/30 p-4"
                    >
                      <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                        Row {rowIndex + 1}
                      </p>
                      <div className="grid gap-4 sm:grid-cols-2">
                        {format.columns.map((col) => (
                          <div key={col.key} className="space-y-1.5">
                            <Label className="text-xs font-medium">{col.label}</Label>
                            <Input
                              type={col.numeric ? "number" : "text"}
                              step={col.numeric ? "any" : undefined}
                              value={row[col.key] ?? ""}
                              onChange={(e) =>
                                setRowLines((prev) =>
                                  prev.map((r, i) =>
                                    i === rowIndex
                                      ? { ...r, [col.key]: e.target.value }
                                      : r,
                                  ),
                                )
                              }
                              className="h-9 text-sm"
                            />
                          </div>
                        ))}
                      </div>
                      {rowLines.length > 1 ? (
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          className="mt-2 h-8 text-xs"
                          onClick={() =>
                            setRowLines((prev) =>
                              prev.filter((_, i) => i !== rowIndex),
                            )
                          }
                        >
                          Remove row
                        </Button>
                      ) : null}
                    </div>
                  ))}
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="rounded-full"
                    onClick={() => setRowLines((prev) => [...prev, {}])}
                  >
                    Add another row
                  </Button>
                </div>

                {numericTotals.length > 0 ? (
                  <div className="rounded-xl border border-emerald-200/80 bg-emerald-50/40 p-4 text-sm dark:border-emerald-400/35 dark:bg-emerald-500/12">
                    <p className="mb-2 font-semibold text-emerald-900 dark:text-emerald-200">
                      Auto column totals
                    </p>
                    <ul className="grid gap-1 sm:grid-cols-2">
                      {numericTotals.map((t) => (
                        <li
                          key={t.key}
                          className="tabular-nums text-emerald-800 dark:text-emerald-300"
                        >
                          {t.label}: {t.total.toLocaleString("en-IN", { maximumFractionDigits: 2 })}
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : null}

                <div className="grid gap-4 border-t border-border/60 pt-5 sm:grid-cols-2">
                  <div className="space-y-1.5 sm:col-span-2">
                    <Label
                      htmlFor="entry-remarks"
                      className="text-xs font-medium text-foreground"
                    >
                      Field remarks & variance notes
                    </Label>
                    <Textarea
                      id="entry-remarks"
                      rows={3}
                      value={remarks}
                      onChange={(e) => setRemarks(e.target.value)}
                      placeholder="Optional notes, GPS/map reference, or explanation for target variance…"
                      className="border-border/80 bg-surface/35 text-sm"
                    />
                  </div>

                  <div className="space-y-1.5 sm:col-span-2">
                    <Label
                      htmlFor="entry-attachment"
                      className="flex items-center gap-1.5 text-xs font-medium text-foreground"
                    >
                      <Paperclip className="size-3.5 text-primary" />
                      Supporting evidence reference (.pdf, .jpg, .kml)
                    </Label>
                    <Input
                      id="entry-attachment"
                      type="file"
                      accept=".pdf,.jpg,.jpeg,.png,.kml,.xlsx"
                      onChange={(e) =>
                        setAttachment(e.target.files?.[0]?.name ?? "")
                      }
                      className="h-9 border-border/80 bg-surface/35 text-xs file:mr-3 file:rounded-full file:border-0 file:bg-emerald-50 file:px-3 file:py-1 file:text-xs file:font-medium file:text-primary"
                    />
                    {attachment && (
                      <p className="text-xs text-primary">
                        Attached: {attachment}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border/60 pt-5">
                  <div className="flex flex-wrap items-center gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="h-9 rounded-full border-border/80 px-4 text-xs"
                      onClick={() => setSubmitted("nil")}
                    >
                      <FileMinus2 className="mr-1.5 size-3.5" />
                      Submit Nil return
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="h-9 rounded-full px-4 text-xs text-muted-foreground"
                      onClick={() => setSubmitted("draft")}
                    >
                      <Save className="mr-1.5 size-3.5" />
                      Save draft
                    </Button>
                  </div>
                  <Button
                    type="submit"
                    size="sm"
                    className="h-9 rounded-full px-5 text-xs font-semibold"
                  >
                    <Send className="mr-1.5 size-3.5" />
                    Submit for clearance
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>

          {/* Right: Reference Row & Submission Checklist */}
          <div className="space-y-6">
            {sampleRow && (
              <Card className="border-border/80 bg-card shadow-2xs">
                <CardHeader className="flex flex-row items-center justify-between pb-3">
                  <div>
                    <CardTitle className="display text-base font-semibold">
                      Reference entry
                    </CardTitle>
                    <CardDescription className="text-xs">
                      Sample recorded row for Format {format.code}
                    </CardDescription>
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="xs"
                    onClick={prefillFromSample}
                    className="rounded-full text-xs font-semibold text-primary"
                  >
                    Use values
                  </Button>
                </CardHeader>
                <CardContent>
                  <div className="divide-y divide-border/60 rounded-xl border border-border/70 bg-surface/40">
                    {format.columns.slice(0, 6).map((col) => (
                      <div
                        key={col.key}
                        className="flex items-center justify-between gap-4 px-3.5 py-2 text-xs"
                      >
                        <span className="truncate text-muted-foreground">
                          {col.label}
                        </span>
                        <span className="shrink-0 font-medium tabular-nums text-foreground">
                          {String(sampleRow.values[col.key] ?? "—")}
                        </span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            <Card className="border-border/80 bg-card shadow-2xs">
              <CardHeader className="pb-3">
                <CardTitle className="display flex items-center gap-2 text-base font-semibold">
                  <ClipboardCheck className="size-4 text-primary" />
                  Submission checklist
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2.5 text-xs text-muted-foreground">
                  <li className="flex items-start gap-2.5 rounded-xl border border-border/60 bg-surface/40 p-3">
                    <CheckCircle2 className="mt-0.5 size-3.5 shrink-0 text-primary" />
                    <span>
                      Verify numeric totals against Beat/Range registers before
                      submitting.
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5 rounded-xl border border-border/60 bg-surface/40 p-3">
                    <CheckCircle2 className="mt-0.5 size-3.5 shrink-0 text-primary" />
                    <span>
                      Attach supporting PDFs, geo-tagged photos, or KML polygons
                      where required.
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5 rounded-xl border border-border/60 bg-surface/40 p-3">
                    <CheckCircle2 className="mt-0.5 size-3.5 shrink-0 text-primary" />
                    <span>
                      Use <strong className="text-foreground">Submit Nil return</strong>{" "}
                      if zero activity occurred so compliance stays accurate.
                    </span>
                  </li>
                </ul>
              </CardContent>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
}
