import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";
import * as XLSX from "xlsx";
import type { Column, FormatRow, ReportFormat } from "./types";

const DEPT = "Government of Tripura — Forest Department";

const COLUMN_EXPORT_LABEL: Record<string, string> = {
  scheme: "Name of the Scheme",
  target: "Target (ha)",
  achievement: "Achievement (ha)",
  seedlings: "Seedling utilised (in lakhs)",
  resurvey: "Resurvey map submitted for (ha)",
  roadTarget: "Roadside target (km)",
  roadAch: "Roadside achievement (km)",
  roadSeed: "Roadside seedlings (lakhs)",
  riverTarget: "Riverbank target (km)",
  riverAch: "Riverbank achievement (km)",
  riverSeed: "Riverbank seedlings (lakhs)",
};

export type ExportPack = "monthly" | "quarterly" | "annual";

export interface ExportOptions {
  district?: string;
  pack?: ExportPack;
}

type RowKind =
  | "data"
  | "subtotal"
  | "district_total"
  | "scheme_summary"
  | "scheme_grand";

interface SheetRow {
  kind: RowKind;
  cells: (string | number)[];
}

function periodForTitle(period: string): string {
  return period
    .replace(/^FY\s+/i, "")
    .replace(/\b(January|February|March|April|May|June|July|August|September|October|November|December)\s+(\d{4})$/i, "$1, $2")
    .replace(/\bupto\b/i, "upto");
}

function formatTitleLine(format: ReportFormat, pack?: ExportPack): string {
  const base = `${format.code}. ${format.title} during ${periodForTitle(format.period)}`;
  if (!pack || pack === "monthly") return base;
  return `${base} (${pack} consolidated pack)`;
}

function exportColumnLabel(col: Column): string {
  return COLUMN_EXPORT_LABEL[col.key] ?? col.label;
}

function numericKeys(columns: Column[]): string[] {
  return columns.filter((c) => c.numeric).map((c) => c.key);
}

function sumValues(rows: FormatRow[], keys: string[]): Record<string, number> {
  const out: Record<string, number> = {};
  for (const key of keys) {
    out[key] = Math.round(
      rows.reduce((s, r) => s + Number(r.values[key] || 0), 0) * 10000,
    ) / 10000;
  }
  return out;
}

function schemeColumn(format: ReportFormat): Column | undefined {
  return (
    format.columns.find((c) => c.key === "scheme") ??
    format.columns.find((c) => !c.numeric)
  );
}

function dataRows(format: ReportFormat, district?: string): FormatRow[] {
  return format.rows.filter((r) => {
    if (r.total || r.grand) return false;
    if (district && r.district !== district) return false;
    return true;
  });
}

function buildBodyRows(format: ReportFormat, opts: ExportOptions): SheetRow[] {
  const keys = numericKeys(format.columns);
  const schemeCol = schemeColumn(format);
  const schemeIdx = schemeCol
    ? format.columns.findIndex((c) => c.key === schemeCol.key)
    : -1;

  const rows = dataRows(format, opts.district);
  const districts = [...new Set(rows.map((r) => r.district))];
  const sheet: SheetRow[] = [];

  for (const district of districts) {
    const inDistrict = rows.filter((r) => r.district === district);
    const offices = [...new Set(inDistrict.map((r) => r.office))];

    for (const office of offices) {
      const group = inDistrict.filter((r) => r.office === office);
      for (const row of group) {
        sheet.push({
          kind: "data",
          cells: rowToCells(format, row),
        });
      }
      if (group.length > 1) {
        const sub = sumValues(group, keys);
        const values: Record<string, string | number> = { ...sub };
        if (schemeIdx >= 0) {
          values[format.columns[schemeIdx]!.key] = "Sub-Total";
        }
        sheet.push({
          kind: "subtotal",
          cells: syntheticToCells(format, district, "", values),
        });
      }
    }

    const districtData = inDistrict;
    const districtSum = sumValues(districtData, keys);
    const dvalues: Record<string, string | number> = { ...districtSum };
    if (schemeIdx >= 0) {
      dvalues[format.columns[schemeIdx]!.key] = "District total";
    }
    sheet.push({
      kind: "district_total",
      cells: syntheticToCells(format, district, "District total", dvalues),
    });
  }

  if (!opts.district && schemeCol) {
    sheet.push({ kind: "data", cells: emptyCells(format) });
    const byScheme = new Map<string, FormatRow[]>();
    for (const row of rows) {
      const name = String(row.values[schemeCol.key] ?? "—");
      const list = byScheme.get(name) ?? [];
      list.push(row);
      byScheme.set(name, list);
    }
    const schemes = [...byScheme.keys()].sort((a, b) => a.localeCompare(b));
    for (const name of schemes) {
      const group = byScheme.get(name)!;
      const sub = sumValues(group, keys);
      const values: Record<string, string | number> = {
        ...sub,
        [schemeCol.key]: name,
      };
      sheet.push({
        kind: "scheme_summary",
        cells: syntheticToCells(format, "", "", values),
      });
    }
    const grand = sumValues(rows, keys);
    const gvalues: Record<string, string | number> = {
      ...grand,
      [schemeCol.key]: "Scheme-wise Grand Total",
    };
    sheet.push({
      kind: "scheme_grand",
      cells: syntheticToCells(format, "", "", gvalues),
    });
  }

  return sheet;
}

function rowToCells(format: ReportFormat, row: FormatRow): (string | number)[] {
  return [
    row.district,
    row.office,
    ...format.columns.map((c) => cellValue(row.values[c.key])),
  ];
}

function syntheticToCells(
  format: ReportFormat,
  district: string,
  office: string,
  values: Record<string, string | number>,
): (string | number)[] {
  return [
    district,
    office,
    ...format.columns.map((c) => cellValue(values[c.key])),
  ];
}

function emptyCells(format: ReportFormat): (string | number)[] {
  return [
    "",
    "",
    ...format.columns.map(() => ""),
  ];
}

function cellValue(v: string | number | undefined): string | number {
  if (v === undefined || v === null || v === "") return "";
  return v;
}

function headerLabels(format: ReportFormat): string[] {
  return [
    "Name of District",
    "Name of the Forest Sub-Division",
    ...format.columns.map(exportColumnLabel),
  ];
}

function buildSheetAoA(format: ReportFormat, opts: ExportOptions): SheetRow[] {
  const labels = headerLabels(format);
  const colCount = labels.length;
  const title = formatTitleLine(format, opts.pack);

  const aoa: SheetRow[] = [];
  aoa.push({
    kind: "data",
    cells: [title, ...Array(colCount - 1).fill("")],
  });
  aoa.push({
    kind: "data",
    cells: labels.map((_, i) => i + 1),
  });
  aoa.push({
    kind: "data",
    cells: labels,
  });
  aoa.push(...buildBodyRows(format, opts));
  return aoa;
}

function safeFilename(format: ReportFormat, ext: string, opts: ExportOptions): string {
  const slug = format.title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 40);
  const dist = opts.district
    ? `-${opts.district.toLowerCase().replace(/\s+/g, "-")}`
    : "";
  const pack = opts.pack && opts.pack !== "monthly" ? `-${opts.pack}` : "";
  return `TFD-Format-${format.code}${dist}${pack}-${slug}.${ext}`;
}

function downloadBlob(data: BlobPart, mime: string, filename: string) {
  const blob = new Blob([data], { type: mime });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.rel = "noopener";
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
}

export function exportFormatToExcel(
  format: ReportFormat,
  opts: ExportOptions = {},
): void {
  if (format.missing) {
    throw new Error(`Format ${format.code} is not available for export yet.`);
  }

  const sheetRows = buildSheetAoA(format, opts);
  const labels = headerLabels(format);
  const wsData = sheetRows.map((r) => r.cells);
  const ws = XLSX.utils.aoa_to_sheet(wsData);

  ws["!merges"] = [
    {
      s: { r: 0, c: 0 },
      e: { r: 0, c: labels.length - 1 },
    },
  ];
  ws["!cols"] = [
    { wch: 18 },
    { wch: 22 },
    ...format.columns.map((c) => ({
      wch: Math.max(14, exportColumnLabel(c).length + 2),
    })),
  ];

  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, `Format ${format.code}`.slice(0, 31));
  const out = XLSX.write(wb, { bookType: "xlsx", type: "array" });
  downloadBlob(
    out,
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    safeFilename(format, "xlsx", opts),
  );
}

export function exportFormatToPdf(
  format: ReportFormat,
  opts: ExportOptions = {},
): void {
  if (format.missing) {
    throw new Error(`Format ${format.code} is not available for export yet.`);
  }

  const sheetRows = buildSheetAoA(format, opts);
  const title = formatTitleLine(format, opts.pack);
  const labels = headerLabels(format);
  const body = sheetRows.slice(3);

  const doc = new jsPDF({
    orientation: labels.length > 7 ? "landscape" : "portrait",
    unit: "pt",
    format: "a4",
  });

  doc.setFontSize(10);
  doc.text(DEPT, 40, 36);
  doc.setFontSize(11);
  const titleLines = doc.splitTextToSize(title, doc.internal.pageSize.getWidth() - 80);
  doc.text(titleLines, 40, 52);

  autoTable(doc, {
    startY: 56 + titleLines.length * 12,
    head: [
      labels.map((_, i) => String(i + 1)),
      labels,
    ],
    body: body.map((r) => r.cells.map((c) => (c === "" ? "" : String(c)))),
    styles: {
      fontSize: 7,
      cellPadding: 3,
      lineColor: [60, 60, 60],
      lineWidth: 0.4,
    },
    headStyles: {
      fillColor: [200, 200, 200],
      textColor: [20, 20, 20],
      fontStyle: "bold",
    },
    didParseCell(data) {
      const row = body[data.row.index];
      if (!row) return;
      if (row.kind === "subtotal" || row.kind === "district_total") {
        data.cell.styles.fillColor = [235, 235, 235];
        data.cell.styles.fontStyle = "bold";
      }
      if (row.kind === "scheme_summary") {
        data.cell.styles.fillColor = [220, 230, 220];
      }
      if (row.kind === "scheme_grand") {
        data.cell.styles.fillColor = [200, 215, 200];
        data.cell.styles.fontStyle = "bold";
      }
    },
    margin: { left: 40, right: 40 },
  });

  doc.save(safeFilename(format, "pdf", opts));
}

export function exportFormat(
  format: ReportFormat,
  kind: "excel" | "pdf",
  opts: ExportOptions = {},
): void {
  if (kind === "excel") exportFormatToExcel(format, opts);
  else exportFormatToPdf(format, opts);
}