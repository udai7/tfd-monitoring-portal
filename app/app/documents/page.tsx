"use client";

import { useMemo, useState } from "react";
import {
  Eye,
  FileImage,
  FileSpreadsheet,
  FileText,
  FolderOpen,
  Info,
  Map,
  Search,
  X,
} from "lucide-react";
import { AccentIcon } from "@/components/AccentIcon";
import { KindBadge } from "@/components/KindBadge";
import { SummaryStatTile } from "@/components/SummaryStatTile";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { DOCUMENTS } from "@/lib/docs";
import { getFileKindAccent, KIND_FILTER_ACTIVE } from "@/lib/file-kind-accent";
import { cn } from "@/lib/utils";

const KINDS = ["all", "PDF", "XLSX", "JPG", "KML"] as const;

function KindIcon({ kind }: { kind: string }) {
  const upper = kind.toUpperCase();
  const tone = getFileKindAccent(kind);
  let Icon = FileText;
  if (upper === "JPG" || upper.includes("PHOTO") || upper.includes("IMAGE")) {
    Icon = FileImage;
  } else if (upper === "KML" || upper.includes("MAP")) {
    Icon = Map;
  } else if (upper === "XLSX") {
    Icon = FileSpreadsheet;
  }
  return (
    <AccentIcon
      icon={Icon}
      size="sm"
      className={cn(tone.soft, "border-transparent")}
      iconClassName={tone.icon}
    />
  );
}

export default function DocumentsPage() {
  const [kindFilter, setKindFilter] = useState<(typeof KINDS)[number]>("all");
  const [query, setQuery] = useState("");
  const [previewNote, setPreviewNote] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return DOCUMENTS.filter((d) => {
      if (kindFilter !== "all" && d.kind.toUpperCase() !== kindFilter) {
        return false;
      }
      if (!q) return true;
      return (
        d.name.toLowerCase().includes(q) ||
        d.office.toLowerCase().includes(q) ||
        d.kind.toLowerCase().includes(q) ||
        d.period.toLowerCase().includes(q)
      );
    });
  }, [query, kindFilter]);

  const summary = [
    {
      label: "Total files",
      value: DOCUMENTS.length,
      sub: "Indexed attachments",
      icon: FolderOpen,
      accent: {
        bg: "bg-slate-100",
        border: "border-slate-200",
        icon: "text-slate-700",
      },
    },
    {
      label: "PDF & sheets",
      value: DOCUMENTS.filter((d) => d.kind === "PDF" || d.kind === "XLSX")
        .length,
      sub: "Returns & registers",
      icon: FileText,
      accent: {
        bg: "bg-rose-100",
        border: "border-rose-200",
        icon: "text-rose-700",
      },
    },
    {
      label: "Field photos",
      value: DOCUMENTS.filter((d) => d.kind === "JPG").length,
      sub: "Geo-tagged evidence",
      icon: FileImage,
      accent: {
        bg: "bg-amber-100",
        border: "border-amber-200",
        icon: "text-amber-800",
      },
    },
    {
      label: "Maps & KML",
      value: DOCUMENTS.filter((d) => d.kind === "KML").length,
      sub: "Boundary overlays",
      icon: Map,
      accent: {
        bg: "bg-sky-100",
        border: "border-sky-200",
        icon: "text-sky-700",
      },
    },
  ];

  return (
    <div className="space-y-6">
      {/* Subtle Institutional Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-border/70 pb-6 sm:flex-row sm:items-end">
        <div>
          <h1 className="display text-3xl font-semibold tracking-tight text-foreground sm:text-[2.15rem]">
            Document repository
          </h1>
          <p className="mt-1.5 text-sm text-muted-foreground">
            Supporting field photographs, boundary KMLs, registers, and
            compilation packs.
          </p>
        </div>
        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground/70" />
          <Input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search file, office, or period…"
            className="h-9 rounded-full border-border/80 bg-card pl-9 text-sm shadow-2xs"
          />
        </div>
      </div>

      {/* Hairline Summary Strip */}
      <section
        aria-label="Repository summary"
        className="grid divide-y divide-border/70 overflow-hidden rounded-2xl border border-border/80 bg-card shadow-2xs sm:grid-cols-2 sm:divide-x sm:divide-y-0 xl:grid-cols-4"
      >
        {summary.map((item) => (
          <SummaryStatTile
            key={item.label}
            label={item.label}
            value={item.value}
            sub={item.sub}
            icon={item.icon}
            accent={item.accent}
          />
        ))}
      </section>

      {/* Kind Filter & Count */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Tabs
          value={kindFilter}
          onValueChange={(v) => setKindFilter(v as (typeof KINDS)[number])}
        >
          <TabsList className="h-9 rounded-full border border-border/80 bg-surface/70 p-1">
            {KINDS.map((kind) => {
              const count =
                kind === "all"
                  ? DOCUMENTS.length
                  : DOCUMENTS.filter((d) => d.kind.toUpperCase() === kind).length;
              return (
                <TabsTrigger
                  key={kind}
                  value={kind}
                  className={cn(
                    "gap-1.5 rounded-full px-3.5 text-xs data-[state=active]:shadow-sm",
                    KIND_FILTER_ACTIVE[kind] ??
                      "data-[state=active]:bg-card data-[state=active]:text-foreground",
                  )}
                >
                  <span>{kind === "all" ? "All files" : kind}</span>
                  <span className="tabular-nums opacity-65">{count}</span>
                </TabsTrigger>
              );
            })}
          </TabsList>
        </Tabs>

        <p className="text-xs font-medium tabular-nums text-muted-foreground">
          Showing {filtered.length} of {DOCUMENTS.length} files
        </p>
      </div>

      {/* Subtle Preview Feedback */}
      {previewNote && (
        <div className="flex items-center justify-between gap-3 rounded-xl border border-emerald-200/80 bg-emerald-50/60 px-4 py-3 text-xs text-foreground">
          <div className="flex items-center gap-2.5">
            <Info className="size-4 shrink-0 text-primary" />
            <span>{previewNote}</span>
          </div>
          <button
            type="button"
            onClick={() => setPreviewNote("")}
            aria-label="Dismiss notice"
            className="rounded-md p-1 text-muted-foreground hover:bg-emerald-100/70 hover:text-foreground"
          >
            <X className="size-3.5" />
          </button>
        </div>
      )}

      {/* Refined Repository Table */}
      <div
        tabIndex={0}
        role="region"
        aria-label="Document repository table"
        className="table-scroller border-border/80 shadow-2xs"
      >
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <TableHead className="sticky-col min-w-[260px] px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                Document name
              </TableHead>
              <TableHead className="px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                Type
              </TableHead>
              <TableHead className="px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                Office
              </TableHead>
              <TableHead className="px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                Period
              </TableHead>
              <TableHead className="px-4 py-3 text-right text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                Size
              </TableHead>
              <TableHead className="px-4 py-3 text-right text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                Action
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.map((doc) => (
              <TableRow
                key={doc.id}
                className="border-border/60 transition-colors hover:bg-surface/55"
              >
                <TableCell className="sticky-col px-4 py-3.5 text-sm font-medium text-foreground">
                  <div className="flex items-center gap-2.5">
                    <KindIcon kind={doc.kind} />
                    <span>{doc.name}</span>
                  </div>
                </TableCell>
                <TableCell className="whitespace-nowrap px-4 py-3.5">
                  <KindBadge kind={doc.kind} />
                </TableCell>
                <TableCell className="whitespace-nowrap px-4 py-3.5 text-xs font-medium text-foreground/85">
                  {doc.office}
                </TableCell>
                <TableCell className="whitespace-nowrap px-4 py-3.5 text-xs text-muted-foreground">
                  {doc.period}
                </TableCell>
                <TableCell className="whitespace-nowrap px-4 py-3.5 text-right text-xs tabular-nums text-muted-foreground">
                  {doc.size}
                </TableCell>
                <TableCell className="whitespace-nowrap px-4 py-3.5 text-right">
                  <Button
                    variant="outline"
                    size="xs"
                    className="h-7 rounded-full border-border/80 bg-background px-2.5 text-xs font-medium"
                    onClick={() =>
                      setPreviewNote(
                        `Previewing "${doc.name}" (${doc.kind}, ${doc.size}) from ${doc.office} — file download is disabled in this preview.`,
                      )
                    }
                  >
                    <Eye className="mr-1 size-3 text-primary" />
                    Inspect
                  </Button>
                </TableCell>
              </TableRow>
            ))}
            {filtered.length === 0 && (
              <TableRow>
                <TableCell
                  colSpan={6}
                  className="py-12 text-center text-sm text-muted-foreground"
                >
                  No documents match your filter.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
