"use client";

import { useMemo, useState } from "react";
import { AlertCircle, Search } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { ReportFormat } from "@/lib/types";
import { cn } from "@/lib/utils";

export function ReportTable({
  format,
  district,
}: {
  format: ReportFormat;
  district?: string;
}) {
  const [query, setQuery] = useState("");

  const rows = useMemo(() => {
    const base = district
      ? format.rows.filter((r) => r.district === district || r.grand)
      : format.rows;

    const q = query.trim().toLowerCase();
    if (!q) return base;
    return base.filter(
      (r) =>
        r.district.toLowerCase().includes(q) ||
        r.office.toLowerCase().includes(q),
    );
  }, [format.rows, district, query]);

  if (format.missing) {
    return (
      <Alert className="rounded-2xl border-emerald-200 bg-emerald-50/50 text-foreground">
        <AlertCircle className="size-4 text-primary" />
        <AlertTitle>Format {format.code} scan pending</AlertTitle>
        <AlertDescription className="text-muted-foreground">
          Format 17 was not in the scanned pack. The portal keeps this
          placeholder so the monthly series stays complete once the Department
          supplies the sheet.
        </AlertDescription>
      </Alert>
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative max-w-xs flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter by district or office…"
            aria-label="Filter table rows"
            className="h-9 rounded-lg bg-card pl-9 text-sm"
          />
        </div>
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <Badge variant="secondary" className="rounded-full font-medium">
            {rows.length} {rows.length === 1 ? "row" : "rows"}
          </Badge>
          <span>Scroll horizontally or vertically for all columns</span>
        </div>
      </div>

      <div
        tabIndex={0}
        role="region"
        aria-label={`Format ${format.code}: ${format.title}`}
        className="table-scroller"
      >
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <TableHead className="sticky-col min-w-[140px] px-4 py-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                District
              </TableHead>
              <TableHead className="min-w-[180px] px-4 py-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Office
              </TableHead>
              {format.columns.map((col) => (
                <TableHead
                  key={col.key}
                  className={cn(
                    "min-w-[110px] whitespace-nowrap px-4 py-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground",
                    col.numeric && "text-right",
                  )}
                >
                  {col.label}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((row, i) => (
              <TableRow
                key={`${row.district}-${row.office}-${i}`}
                className={cn(
                  "transition-colors hover:bg-emerald-50/40 dark:hover:bg-emerald-500/10",
                  row.total &&
                    "bg-emerald-50/70 font-semibold hover:bg-emerald-50 dark:bg-emerald-500/15 dark:hover:bg-emerald-500/20",
                  row.grand &&
                    "bg-emerald-100/70 font-bold hover:bg-emerald-100/80 dark:bg-emerald-500/25 dark:hover:bg-emerald-500/30",
                )}
              >
                <TableCell
                  className={cn(
                    "sticky-col whitespace-nowrap px-4 py-3 font-medium text-foreground",
                    row.total && "bg-emerald-50 dark:bg-[#0d221c]",
                    row.grand && "bg-emerald-100/90 dark:bg-[#0f2c23]",
                  )}
                >
                  {row.district}
                </TableCell>
                <TableCell className="whitespace-nowrap px-4 py-3 text-muted-foreground">
                  {row.office}
                </TableCell>
                {format.columns.map((col) => (
                  <TableCell
                    key={col.key}
                    className={cn(
                      "whitespace-nowrap px-4 py-3 tabular-nums",
                      col.numeric ? "text-right font-medium" : "text-left",
                    )}
                  >
                    {row.values[col.key] ?? "—"}
                  </TableCell>
                ))}
              </TableRow>
            ))}
            {rows.length === 0 && (
              <TableRow>
                <TableCell
                  colSpan={format.columns.length + 2}
                  className="py-10 text-center text-sm text-muted-foreground"
                >
                  No matching offices or districts found.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
