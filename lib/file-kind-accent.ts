export type FileKindAccent = {
  icon: string;
  badge: string;
  soft: string;
};

export function getFileKindAccent(kind: string): FileKindAccent {
  const upper = kind.toUpperCase();
  if (upper === "PDF") {
    return {
      icon: "text-rose-600",
      badge: "border-rose-200 bg-rose-50 text-rose-800",
      soft: "bg-rose-100",
    };
  }
  if (upper === "XLSX" || upper === "XLS") {
    return {
      icon: "text-emerald-700",
      badge: "border-emerald-200 bg-emerald-50 text-emerald-800",
      soft: "bg-emerald-100",
    };
  }
  if (upper === "JPG" || upper.includes("PHOTO") || upper.includes("IMAGE")) {
    return {
      icon: "text-amber-700",
      badge: "border-amber-200 bg-amber-50 text-amber-900",
      soft: "bg-amber-100",
    };
  }
  if (upper === "KML" || upper.includes("MAP")) {
    return {
      icon: "text-sky-700",
      badge: "border-sky-200 bg-sky-50 text-sky-800",
      soft: "bg-sky-100",
    };
  }
  return {
    icon: "text-slate-600",
    badge: "border-slate-200 bg-slate-50 text-slate-800",
    soft: "bg-slate-100",
  };
}

export const KIND_FILTER_ACTIVE: Record<string, string> = {
  all: "data-[state=active]:bg-slate-700 data-[state=active]:text-white",
  PDF: "data-[state=active]:bg-rose-600 data-[state=active]:text-white",
  XLSX: "data-[state=active]:bg-emerald-600 data-[state=active]:text-white",
  JPG: "data-[state=active]:bg-amber-600 data-[state=active]:text-white",
  KML: "data-[state=active]:bg-sky-600 data-[state=active]:text-white",
};