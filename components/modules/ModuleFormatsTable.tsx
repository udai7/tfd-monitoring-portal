import Link from "next/link";
import { AlertTriangle, FileEdit, Table2 } from "lucide-react";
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
}: {
  formats: ReportFormat[];
  accent: ModuleAccent;
}) {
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
            <TableHead className="w-[100px] px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
              Format
            </TableHead>
            <TableHead className="min-w-[220px] px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
              Report title
            </TableHead>
            <TableHead className="px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
              Cycle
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
          {formats.map((format) => (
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
              </TableCell>
              <TableCell className="whitespace-nowrap px-4 py-3.5 text-xs text-muted-foreground">
                {format.period}
              </TableCell>
              <TableCell className="whitespace-nowrap px-4 py-3.5 text-xs tabular-nums text-muted-foreground">
                {format.columns.length} cols · {format.rows.length} rows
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
                  <Button
                    asChild
                    variant="outline"
                    size="xs"
                    className="h-7 rounded-full border-border/80 px-2.5 text-xs"
                  >
                    <Link href={`/app/formats/${format.id}`}>
                      <Table2 className="mr-1 size-3 text-primary" />
                      Table
                    </Link>
                  </Button>
                  {!format.missing && (
                    <Button
                      asChild
                      size="xs"
                      className="h-7 rounded-full px-2.5 text-xs font-semibold"
                    >
                      <Link href={`/app/formats/${format.id}/entry`}>
                        <FileEdit className="mr-1 size-3" />
                        Entry
                      </Link>
                    </Button>
                  )}
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}