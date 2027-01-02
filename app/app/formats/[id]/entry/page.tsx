"use client";

import Link from "next/link";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { FormEvent, Suspense, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  CalendarClock,
  CheckCircle2,
  ClipboardCheck,
  FileEdit,
  FileMinus2,
  FileSpreadsheet,
  MapPin,
  Paperclip,
  RotateCcw,
  Save,
  Send,
  Sparkles,
  Trees,
} from "lucide-react";
import { AccentIcon } from "@/components/AccentIcon";
import { LinkSpinner } from "@/components/LinkSpinner";
import { SummaryStatTile } from "@/components/SummaryStatTile";
import { WorkflowStepper } from "@/components/WorkflowStepper";
import {
  DynamicEntryFields,
  isFieldRequired,
} from "@/components/forms/DynamicEntryFields";
import { StatusChip } from "@/components/StatusChip";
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
import { ROLE_LABEL } from "@/lib/hierarchy";
import { usePortalStore } from "@/lib/store";
import { useToast } from "@/lib/toast";

function FormatEntryContent() {
  const { id } = useParams<{ id: string }>();
  const searchParams = useSearchParams();
  const submissionId = searchParams.get("submissionId") ?? undefined;
  const querySchemeId = searchParams.get("schemeId") ?? undefined;
  const { submissions, hydrated } = usePortalStore();
  const linkedSub = submissionId
    ? submissions.find((s) => s.id === submissionId)
    : undefined;

  return (
    <FormatEntryFormInner
      key={`${id}-${submissionId ?? "new"}-${hydrated ? "h" : "s"}`}
      id={id}
      submissionId={submissionId}
      querySchemeId={querySchemeId}
      initialLinkedSub={linkedSub}
    />
  );
}

function FormatEntryFormInner({
  id,
  submissionId,
  querySchemeId,
  initialLinkedSub,
}: {
  id: string;
  submissionId?: string;
  querySchemeId?: string;
  initialLinkedSub?: import("@/lib/types").Submission;
}) {
  const router = useRouter();
  const { user, switchUser } = useAuth();
  const { notify } = useToast();
  const {
    hydrated,
    formats,
    schemes,
    submissions,
    users,
    saveEntryDraft,
    submitEntry,
    submitNilReturn,
  } = usePortalStore();

  const activeUser = user
    ? (users.find((u) => u.id === user.id || u.role === user.role) ?? user)
    : null;
  const beatUser = users.find((u) => u.role === "beat");
  const rangeUser = users.find((u) => u.role === "range");

  const format = formats.find((f) => f.id === id);
  const linkedSub = submissionId
    ? submissions.find((s) => s.id === submissionId)
    : undefined;
  const schemeId = querySchemeId ?? linkedSub?.schemeId ?? format?.schemeId;
  const linkedScheme = schemeId
    ? schemes.find((s) => s.id === schemeId)
    : undefined;
  const attachmentInfo = linkedScheme?.attachedModules.find(
    (a) => a.formatId === id,
  );
  const isBeat = activeUser?.role === "beat";
  const isSubLockedForBeat = Boolean(
    linkedSub &&
      !(
        linkedSub.currentLevel === "beat" &&
        (linkedSub.status === "not_submitted" ||
          linkedSub.status === "draft" ||
          linkedSub.status === "returned")
      ),
  );

  const [rowLines, setRowLines] = useState<Record<string, string>[]>(() =>
    initialLinkedSub?.rowsData?.length
      ? initialLinkedSub.rowsData.map((r) => ({ ...r }))
      : [{}],
  );
  const [validationError, setValidationError] = useState("");
  const [remarks, setRemarks] = useState(() => initialLinkedSub?.remarks ?? "");
  const [attachment, setAttachment] = useState(
    () => initialLinkedSub?.attachment ?? "",
  );
  const [draftId, setDraftId] = useState<string | undefined>(
    () => initialLinkedSub?.entryId,
  );
  const [submitted, setSubmitted] = useState<"return" | "nil" | "draft" | null>(
    null,
  );
  const [navigatingToRange, setNavigatingToRange] = useState(false);

  if (!format) {
    return (
      <div className="rounded-2xl border border-border/80 bg-card p-10 text-center shadow-2xs">
        <p className="font-medium text-foreground">
          {hydrated ? "Format not found." : "Loading form…"}
        </p>
        <Button asChild variant="outline" className="mt-4 rounded-full">
          <Link href="/app/modules">Back to modules</Link>
        </Button>
      </div>
    );
  }

  // Only Beat level officers are allowed to enter or submit field data
  if (!isBeat) {
    return (
      <div className="space-y-6">
        <Link
          href={`/app/formats/${format.id}`}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground transition-colors hover:text-primary"
        >
          <ArrowLeft className="size-3.5" />
          Back to Format {format.code} report
        </Link>

        <Alert className="rounded-2xl border-amber-200 bg-amber-50/70 p-6 text-foreground">
          <ClipboardCheck className="size-4 text-amber-700" />
          <AlertTitle className="display text-base font-semibold">
            Data entry is restricted to Beat Officers
          </AlertTitle>
          <AlertDescription className="mt-1.5 text-sm text-muted-foreground">
            You are signed in as{" "}
            <strong className="text-foreground">
              {activeUser ? ROLE_LABEL[activeUser.role] : "Senior Officer"}
            </strong>
            . Senior officers design forms and review or approve submissions — only Beat Officers enter and submit field data.
          </AlertDescription>
          <div className="mt-4 flex flex-wrap gap-2">
            <Button asChild size="sm" className="rounded-full">
              <Link href="/app/approvals">Open Approvals inbox</Link>
            </Button>
            <Button asChild variant="outline" size="sm" className="rounded-full bg-card">
              <Link href={`/app/formats/${format.id}`}>View Format {format.code} table</Link>
            </Button>
            {beatUser ? (
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="rounded-full bg-card"
                onClick={() => {
                  switchUser(beatUser.id);
                  notify({
                    title: "Switched to Beat Officer",
                    description: `You can now enter data for Format ${format.code}.`,
                    tone: "info",
                  });
                }}
              >
                Switch to Beat Officer
                <ArrowRight className="ml-1.5 size-3.5" />
              </Button>
            ) : null}
          </div>
        </Alert>
      </div>
    );
  }

  // Prevent editing already-submitted/approved entries
  if (isSubLockedForBeat && linkedSub) {
    return (
      <div className="space-y-6">
        <Link
          href="/app/approvals"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground transition-colors hover:text-primary"
        >
          <ArrowLeft className="size-3.5" />
          Back to My submissions
        </Link>

        <Alert className="rounded-2xl border-sky-200 bg-sky-50/70 p-6 text-foreground">
          <CheckCircle2 className="size-4 text-sky-700" />
          <AlertTitle className="display text-base font-semibold">
            This submission is locked for editing
          </AlertTitle>
          <AlertDescription className="mt-1.5 text-sm text-muted-foreground">
            Format {format.code} is currently{" "}
            <strong className="text-foreground">
              {linkedSub.status === "approved"
                ? "finally approved"
                : linkedSub.status === "rejected"
                  ? "rejected"
                  : linkedSub.currentLevel !== "done"
                    ? `pending review at ${ROLE_LABEL[linkedSub.currentLevel]}`
                    : linkedSub.status}
            </strong>
            . You can only edit entries while they are awaiting entry, saved as draft, or returned to Beat for correction.
          </AlertDescription>
          <div className="mt-4">
            <WorkflowStepper
              currentLevel={linkedSub.currentLevel}
              status={linkedSub.status}
            />
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            <Button asChild size="sm" className="rounded-full">
              <Link href="/app/approvals">View My submissions</Link>
            </Button>
            <Button asChild variant="outline" size="sm" className="rounded-full bg-card">
              <Link href={`/app/formats/${format.id}`}>View table</Link>
            </Button>
          </div>
        </Alert>
      </div>
    );
  }

  const sampleRow = format.rows[0] ?? null;
  const latestReturnStep =
    linkedSub?.status === "returned"
      ? [...linkedSub.trail].reverse().find((t) => t.action.toLowerCase().includes("return"))
      : undefined;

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
    setValidationError("");
  }

  function validateRows(): boolean {
    if (!format) return false;
    for (let rIdx = 0; rIdx < rowLines.length; rIdx++) {
      const row = rowLines[rIdx]!;
      for (const col of format.columns) {
        const raw = row[col.key]?.trim() ?? "";
        const required = isFieldRequired(col);
        if (!raw && required) {
          setValidationError(
            `Row ${rIdx + 1}: "${col.label}" is required.`,
          );
          return false;
        }
        if (col.numeric && raw && Number.isNaN(Number(raw))) {
          setValidationError(
            `Row ${rIdx + 1}: "${col.label}" must be a valid number.`,
          );
          return false;
        }
      }
    }
    setValidationError("");
    return true;
  }

  const numericTotals = format.columns
    .filter((c) => c.numeric)
    .map((col) => ({
      key: col.key,
      label: col.label,
      unit: col.unit,
      total: rowLines.reduce(
        (sum, row) => sum + (Number(row[col.key]) || 0),
        0,
      ),
    }));

  function handleSaveDraft() {
    if (!activeUser || !format) return;
    const idSaved = saveEntryDraft(
      {
        formatId: format.id,
        submissionId: linkedSub?.id,
        schemeId: linkedScheme?.id,
        office: linkedSub?.office ?? activeUser.office,
        district: linkedSub?.district ?? activeUser.district,
        period: linkedScheme?.reportingPeriod ?? format.period,
        rows: rowLines,
        remarks,
        attachment,
      },
      draftId,
    );
    setDraftId(idSaved);
    setSubmitted("draft");
    notify({
      title: "Draft saved",
      description: `Format ${format.code} draft persisted locally.`,
      tone: "info",
    });
  }

  function handleNilReturn() {
    if (!activeUser || !format) return;
    submitNilReturn(format.id, activeUser, remarks, {
      submissionId: linkedSub?.id,
      schemeId: linkedScheme?.id,
    });
    setSubmitted("nil");
    notify({
      title: "Nil return submitted to Range",
      description: `Format ${format.code} queued for Range Officer verification.`,
    });
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!activeUser || !format || !validateRows()) return;
    const savedDraftId = saveEntryDraft(
      {
        formatId: format.id,
        submissionId: linkedSub?.id,
        schemeId: linkedScheme?.id,
        office: linkedSub?.office ?? activeUser.office,
        district: linkedSub?.district ?? activeUser.district,
        period: linkedScheme?.reportingPeriod ?? format.period,
        rows: rowLines,
        remarks,
        attachment,
      },
      draftId,
    );
    setDraftId(savedDraftId);
    submitEntry(savedDraftId, activeUser, {
      submissionId: linkedSub?.id,
      schemeId: linkedScheme?.id,
    });
    setSubmitted("return");
    notify({
      title:
        linkedSub?.status === "returned"
          ? "Resubmitted to Range Officer"
          : "Submitted to Range Officer",
      description: `${linkedScheme ? `${linkedScheme.shortCode} · ` : ""}Format ${format.code} is now waiting at Range desk.`,
    });
  }

  const contextStrip = [
    {
      label: "Reporting office",
      value: linkedSub?.office ?? activeUser?.office ?? "Field Office",
      sub: activeUser?.title ?? "Beat desk",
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
        (linkedSub?.district ?? activeUser?.district) === "State"
          ? "Statewide"
          : (linkedSub?.district ?? activeUser?.district ?? "District"),
      sub: activeUser?.range ?? activeUser?.subdivision ?? "Scoped authority",
      icon: MapPin,
      accent: {
        bg: "bg-sky-100",
        border: "border-sky-200",
        icon: "text-sky-700",
      },
    },
    {
      label: "Reporting cycle",
      value: linkedScheme?.reportingPeriod ?? format.period,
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
      label: "Input schema",
      value: `${format.columns.length} fields`,
      sub: `${format.columns.filter((c) => c.numeric).length} numeric metric(s)`,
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
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-border/70 pb-6 sm:flex-row sm:items-end">
        <div>
          <Link
            href={linkedSub ? "/app/approvals" : `/app/formats/${format.id}`}
            className="mb-3 inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground transition-colors hover:text-primary"
          >
            <ArrowLeft className="size-3.5" />
            {linkedSub
              ? "Back to Approvals inbox"
              : `Back to Format ${format.code} report`}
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
            {linkedScheme ? (
              <Badge
                variant="outline"
                className="rounded-full border-sky-200 bg-sky-50 text-xs font-semibold text-sky-800"
              >
                <Trees className="mr-1 size-3" />
                {linkedScheme.shortCode}
              </Badge>
            ) : null}
            {linkedSub ? <StatusChip status={linkedSub.status} /> : null}
          </div>
          <h1 className="display mt-2 text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
            {format.title}
          </h1>
          <p className="mt-1.5 text-sm text-muted-foreground">
            {attachmentInfo?.instructions ||
              `Submit field figures from ${linkedSub?.office ?? activeUser?.office ?? "Field Office"}.`}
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

      {/* Returned Remarks Alert */}
      {latestReturnStep && !submitted ? (
        <Alert className="rounded-2xl border-rose-200 bg-rose-50/70 text-rose-950">
          <RotateCcw className="size-4 text-rose-600" />
          <AlertTitle className="font-semibold">
            Returned by {latestReturnStep.role} ({latestReturnStep.officer})
          </AlertTitle>
          <AlertDescription className="text-sm">
            {latestReturnStep.remarks} — Update the fields below and click{" "}
            <strong>Resubmit to Range Officer</strong>.
          </AlertDescription>
        </Alert>
      ) : null}

      {/* Workflow Stepper */}
      <div className="rounded-2xl border border-border/80 bg-card px-5 py-4 shadow-2xs">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
            Clearance chain
          </p>
          {linkedSub && linkedSub.currentLevel !== "done" ? (
            <span className="text-xs text-muted-foreground">
              Currently with{" "}
              <strong className="text-foreground">
                {ROLE_LABEL[linkedSub.currentLevel]}
              </strong>
            </span>
          ) : null}
        </div>
        <WorkflowStepper
          currentLevel={linkedSub?.currentLevel ?? "beat"}
          status={linkedSub?.status ?? "draft"}
        />
      </div>

      {/* Context Strip */}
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
              ? "Nil return forwarded to Range Officer"
              : submitted === "draft"
                ? "Draft saved locally"
                : linkedSub?.status === "resubmitted"
                  ? "Corrections resubmitted to Range Officer"
                  : "Entry submitted to Range Officer"}
          </AlertTitle>
          <AlertDescription className="mt-1.5 text-sm">
            {submitted === "draft"
              ? "Your draft is saved and stays in your Beat inbox until submitted."
              : `Format ${format.code} has moved to Range Officer in the chain (Beat → Range → DFO → SDFO → State).`}
          </AlertDescription>
          <div className="mt-4 flex flex-wrap gap-2">
            {submitted !== "draft" && rangeUser ? (
              <Button
                type="button"
                size="sm"
                loading={navigatingToRange}
                className="rounded-full"
                onClick={() => {
                  setNavigatingToRange(true);
                  switchUser(rangeUser.id);
                  notify({
                    title: "Switched to Range Officer",
                    description: "Review and verify the submission, then forward to DFO.",
                    tone: "info",
                  });
                  router.push("/app/approvals");
                }}
              >
                {navigatingToRange ? (
                  "Opening Approvals…"
                ) : (
                  <>
                    Switch to Range Officer to verify
                    <ArrowRight className="ml-1.5 size-3.5" />
                  </>
                )}
              </Button>
            ) : null}
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="rounded-full bg-white"
              onClick={() => setSubmitted(null)}
            >
              Edit entry
            </Button>
            <Button asChild variant="outline" size="sm" className="rounded-full bg-white">
              <Link href="/app/approvals">
                <LinkSpinner className="mr-1.5" />
                Open Approvals inbox
              </Link>
            </Button>
          </div>
        </Alert>
      ) : (
        <div className="grid gap-6 lg:grid-cols-[1.45fr_0.85fr]">
          {/* Primary Data Entry Form */}
          <Card className="border-border/80 bg-card shadow-2xs">
            <CardHeader className="border-b border-border/60 pb-4">
              <CardTitle className="display text-lg font-semibold">
                Field data entry
              </CardTitle>
              <CardDescription className="text-xs">
                Form schema defined by the State Officer ({format.columns.length} field{format.columns.length === 1 ? "" : "s"}). Complete all required (*) fields or submit a Nil return.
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
                      <div className="mb-3 flex items-center justify-between">
                        <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                          Entry row {rowIndex + 1}
                        </p>
                        {rowLines.length > 1 ? (
                          <Button
                            type="button"
                            variant="ghost"
                            size="xs"
                            className="h-7 text-xs text-rose-600 hover:bg-rose-50"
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
                      <DynamicEntryFields
                        columns={format.columns}
                        values={row}
                        onChange={(key, val) =>
                          setRowLines((prev) =>
                            prev.map((r, i) =>
                              i === rowIndex ? { ...r, [key]: val } : r,
                            ),
                          )
                        }
                      />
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
                          {t.label}:{" "}
                          {t.total.toLocaleString("en-IN", {
                            maximumFractionDigits: 2,
                          })}
                          {t.unit ? ` ${t.unit}` : ""}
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
                      onClick={handleNilReturn}
                    >
                      <FileMinus2 className="mr-1.5 size-3.5" />
                      Submit Nil return
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="h-9 rounded-full px-4 text-xs text-muted-foreground"
                      onClick={handleSaveDraft}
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
                    {linkedSub?.status === "returned"
                      ? "Resubmit to Range Officer"
                      : "Submit to Range Officer"}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>

          {/* Right Column: Reference / Trail & Checklist */}
          <div className="space-y-6">
            {linkedSub && linkedSub.trail.length > 0 ? (
              <Card className="border-border/80 bg-card shadow-2xs">
                <CardHeader className="pb-3">
                  <CardTitle className="display text-base font-semibold">
                    Submission trail
                  </CardTitle>
                  <CardDescription className="text-xs">
                    History of dispatch, verification, and remarks
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <ol className="space-y-2.5 text-xs">
                    {linkedSub.trail.map((step, i) => (
                      <li
                        key={i}
                        className="rounded-xl border border-border/60 bg-surface/40 p-3"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="font-semibold text-primary">
                            {step.role}
                          </span>
                          <span className="tabular-nums text-[10px] text-muted-foreground">
                            {step.at}
                          </span>
                        </div>
                        <p className="mt-1 font-medium text-foreground">
                          {step.action}
                        </p>
                        <p className="mt-0.5 text-muted-foreground">
                          {step.remarks}
                        </p>
                      </li>
                    ))}
                  </ol>
                </CardContent>
              </Card>
            ) : null}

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
                      After submission, use the top-right profile dropdown to jump to{" "}
                      <strong className="text-foreground">Range Officer</strong>{" "}
                      and continue verification.
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5 rounded-xl border border-border/60 bg-surface/40 p-3">
                    <CheckCircle2 className="mt-0.5 size-3.5 shrink-0 text-primary" />
                    <span>
                      Use <strong className="text-foreground">Submit Nil return</strong>{" "}
                      if zero activity occurred in this cycle.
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

export default function FormatEntryPage() {
  return (
    <Suspense
      fallback={
        <div className="rounded-2xl border border-border/80 bg-card p-10 text-center text-sm text-muted-foreground">
          Loading entry form…
        </div>
      }
    >
      <FormatEntryContent />
    </Suspense>
  );
}
