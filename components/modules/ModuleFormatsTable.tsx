import Link from "next/link";
import {
  AlertTriangle,
  FileEdit,
  Pencil,
  Table2,
  Trash2,
} from "lucide-react";
import { LinkSpinner } from "@/components/LinkSpinner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { ModuleAccent } from "@/lib/module-accent";
import type { ReportFormat } from "@/lib/types";
import { cn } from "@/lib/utils";

export function ModuleFormatsTable({
  formats,
  accent,
  schemeCodeByFormat,
  canManage = false,
  canEnterData = false,
  onEditFormat,
  onDeleteFormat,
}: {
  formats: ReportFormat[];
  accent: ModuleAccent;
  schemeCodeByFormat?: Record<string, string[]>;
  canManage?: boolean;
  canEnterData?: boolean;
  onEditFormat?: (format: ReportFormat) => void;
  onDeleteFormat?: (format: ReportFormat) => void;
}) {
  if (formats.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-border bg-card py-14 text-center">
        <p className="text-sm font-medium text-foreground">
          No input forms in this module yet.
        </p>
        <p className="mt-1 text-xs text-muted-foreground">
          {canManage
            ? "Click “Add input form” above to define custom fields for Beat officers."
            : "Switch to State (PCCF) profile to attach or build an input form for this module."}
        </p>
      </div>
    );
  }

  return (
    <div
      tabIndex={0}
      role="region"
      aria-label="Module report formats"
      className="table-scroller rounded-2xl border border-border/80 bg-card shadow-2xs"
    >
      <Table>
        <TableHeader>
          <TableRow className="hover:bg-transparent">
            <TableHead className="w-[110px] px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
              Format
            </TableHead>
            <TableHead className="min-w-[220px] px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
              Form / report title
            </TableHead>
            <TableHead className="px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
              Linked schemes
            </TableHead>
            <TableHead className="px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
              Schema
            </TableHead>
            <TableHead className="px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
              Status
            </TableHead>
            <TableHead className="px-4 py-3 text-right text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
              Actions
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {formats.map((format) => {
            const linkedSchemes = schemeCodeByFormat?.[format.id] ?? [];
            return (
              <TableRow
                key={format.id}
                className={cn(
                  "border-border/60 border-l-[3px] transition-colors hover:bg-surface/50",
                  format.missing ? "border-l-amber-500" : accent.stripe,
                )}
              >
                <TableCell className="whitespace-nowrap px-4 py-3.5 text-sm font-semibold tabular-nums text-primary">
                  <Link
                    href={`/app/formats/${format.id}`}
                    className="hover:underline"
                  >
                    {format.code}
                  </Link>
                </TableCell>
                <TableCell className="px-4 py-3.5 text-sm font-medium text-foreground">
                  <Link
                    href={`/app/formats/${format.id}`}
                    className="line-clamp-2 transition-colors hover:text-primary"
                  >
                    {format.title}
                  </Link>
                  <p className="mt-0.5 text-[11px] text-muted-foreground">
                    {format.period}
                  </p>
                </TableCell>
                <TableCell className="px-4 py-3.5">
                  <div className="flex flex-wrap gap-1">
                    {linkedSchemes.length > 0 ? (
                      linkedSchemes.map((code) => (
                        <Badge
                          key={code}
                          variant="outline"
                          className="rounded-full border-emerald-200 bg-emerald-50 text-[10px] font-semibold text-emerald-800"
                        >
                          {code}
                        </Badge>
                      ))
                    ) : (
                      <span className="text-[11px] text-muted-foreground">—</span>
                    )}
                  </div>
                </TableCell>
                <TableCell className="whitespace-nowrap px-4 py-3.5 text-xs tabular-nums text-muted-foreground">
                  {format.columns.length} fields · {format.rows.length} rows
                </TableCell>
                <TableCell className="whitespace-nowrap px-4 py-3.5">
                  {format.missing ? (
                    <Badge
                      variant="outline"
                      className="rounded-full border-amber-200 bg-amber-50 text-amber-900"
                    >
                      <AlertTriangle className="mr-1 size-3" />
                      Scan pending
                    </Badge>
                  ) : format.isCustom ? (
                    <Badge className="rounded-full bg-emerald-600 text-[10px] font-semibold text-white hover:bg-emerald-600">
                      Custom form
                    </Badge>
                  ) : (
                    <Badge
                      variant="outline"
                      className={cn(
                        "rounded-full text-[10px] font-semibold",
                        accent.border,
                        accent.soft,
                        accent.icon,
                      )}
                    >
                      Live table
                    </Badge>
                  )}
                </TableCell>
                <TableCell className="whitespace-nowrap px-4 py-3.5 text-right">
                  <div className="inline-flex items-center justify-end gap-1.5">
                    {canManage && onEditFormat && !format.missing ? (
                      <Button
                        type="button"
                        variant="ghost"
                        size="xs"
                        className="h-7 rounded-full px-2 text-xs text-muted-foreground hover:text-foreground"
                        title="Edit form fields"
                        onClick={() => onEditFormat(format)}
                      >
                        <Pencil className="size-3" />
                      </Button>
                    ) : null}
                    {canManage && onDeleteFormat && format.isCustom ? (
                      <Button
                        type="button"
                        variant="ghost"
                        size="xs"
                        className="h-7 rounded-full px-2 text-xs text-rose-600 hover:bg-rose-50 hover:text-rose-700"
                        title="Delete custom form"
                        onClick={() => onDeleteFormat(format)}
                      >
                        <Trash2 className="size-3" />
                      </Button>
                    ) : null}
                    <Button
                      asChild
                      variant="outline"
                      size="xs"
                      className="h-7 rounded-full border-border/80 px-2.5 text-xs"
                    >
                      <Link href={`/app/formats/${format.id}`}>
                        <LinkSpinner
                          className="mr-1 size-3 text-primary"
                          fallback={<Table2 className="mr-1 size-3 text-primary" />}
                        />
                        Table
                      </Link>
                    </Button>
                    {canEnterData && !format.missing && (
                      <Button
                        asChild
                        size="xs"
                        className="h-7 rounded-full px-2.5 text-xs font-semibold"
                      >
                        <Link href={`/app/formats/${format.id}/entry`}>
                          <LinkSpinner
                            className="mr-1 size-3"
                            fallback={<FileEdit className="mr-1 size-3" />}
                          />
                          Entry
                        </Link>
                      </Button>
                    )}
                  </div>
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
}
