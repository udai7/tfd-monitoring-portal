"use client";

import { useMemo, useState } from "react";
import {
  Eye,
  FileImage,
  FileSpreadsheet,
  FileText,
  FolderOpen,
  Map,
  Search,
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
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { DISTRICTS } from "@/lib/hierarchy";
import type { DocItem } from "@/lib/types";
import { usePortalStore } from "@/lib/store";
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
  const { documents, uploadDocument } = usePortalStore();
  const [kindFilter, setKindFilter] = useState<(typeof KINDS)[number]>("all");
  const [query, setQuery] = useState("");
  const [districtFilter, setDistrictFilter] = useState("all");
  const [yearFilter, setYearFilter] = useState("all");
  const [previewDoc, setPreviewDoc] = useState<DocItem | null>(null);
  const [uploadOpen, setUploadOpen] = useState(false);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return documents.filter((d) => {
      if (kindFilter !== "all" && d.kind.toUpperCase() !== kindFilter) {
        return false;
      }
      if (districtFilter !== "all" && d.district !== districtFilter) return false;
      if (yearFilter !== "all" && d.year !== yearFilter) return false;
      if (!q) return true;
      return (
        d.name.toLowerCase().includes(q) ||
        d.office.toLowerCase().includes(q) ||
        d.kind.toLowerCase().includes(q) ||
        d.period.toLowerCase().includes(q)
      );
    });
  }, [query, kindFilter, districtFilter, yearFilter, documents]);

  const summary = [
    {
      label: "Total files",
      value: documents.length,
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
      value: documents.filter((d) => d.kind === "PDF" || d.kind === "XLSX")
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
      value: documents.filter((d) => d.kind === "JPG").length,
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
      value: documents.filter((d) => d.kind === "KML").length,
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
                  ? documents.length
                  : documents.filter((d) => d.kind.toUpperCase() === kind).length;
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

        <div className="flex flex-wrap items-center gap-2">
          <Select value={districtFilter} onValueChange={setDistrictFilter}>
            <SelectTrigger className="h-9 w-[140px]">
              <SelectValue placeholder="District" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All districts</SelectItem>
              {DISTRICTS.map((d) => (
                <SelectItem key={d.id} value={d.name}>
                  {d.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={yearFilter} onValueChange={setYearFilter}>
            <SelectTrigger className="h-9 w-[100px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All years</SelectItem>
              <SelectItem value="2026">2026</SelectItem>
            </SelectContent>
          </Select>
          <Button type="button" size="sm" onClick={() => setUploadOpen(true)}>
            Upload
          </Button>
          <span className="text-xs text-muted-foreground">
            {filtered.length} / {documents.length}
          </span>
        </div>
      </div>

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
                    onClick={() => setPreviewDoc(doc)}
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

      <Dialog open={!!previewDoc} onOpenChange={(o) => !o && setPreviewDoc(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{previewDoc?.name}</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-muted-foreground">
            {previewDoc?.kind} · {previewDoc?.office} · {previewDoc?.period}
          </p>
          <p className="rounded-lg bg-muted p-4 text-sm">
            {previewDoc?.previewText ??
              "Document preview placeholder for indexed departmental files."}
          </p>
        </DialogContent>
      </Dialog>

      <Dialog open={uploadOpen} onOpenChange={setUploadOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Upload document</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <Label htmlFor="doc-upload">Select file</Label>
            <Input
              id="doc-upload"
              type="file"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (!f) return;
                uploadDocument({
                  name: f.name,
                  kind: f.name.endsWith(".pdf")
                    ? "PDF"
                    : f.name.endsWith(".kml")
                      ? "KML"
                      : "XLSX",
                  office: "Field upload",
                  period: "June 2026",
                  size: `${Math.ceil(f.size / 1024)} KB`,
                  year: "2026",
                  month: "June",
                });
                setUploadOpen(false);
              }}
            />
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
