import { FORMATS, MODULES } from "./formats";
import { DISTRICTS } from "./hierarchy";
import { SCHEME_PROJECTS, type SchemeProject } from "./schemes-data";
import { SUBMISSIONS } from "./submissions";
import type { ModuleId, Role, Submission, SubmissionStatus } from "./types";

const FY_MONTHS = [
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
  "Jan",
  "Feb",
  "Mar",
];

const MODULE_IDS: ModuleId[] = [
  "plantation",
  "nursery",
  "smc",
  "protection",
  "wildlife",
  "revenue",
  "training",
  "parks",
];

function hash(s: string) {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
  return Math.abs(h);
}

export function districtModuleCompliance(
  submissions: Submission[] = SUBMISSIONS,
  moduleIds: ModuleId[] = MODULE_IDS,
): {
  district: string;
  module: ModuleId;
  pct: number;
  approved: number;
  pending: number;
  returned: number;
}[] {
  const cells: ReturnType<typeof districtModuleCompliance> = [];
  for (const district of DISTRICTS) {
    for (const mod of moduleIds) {
      const formatIds = new Set(
        FORMATS.filter((f) => f.module === mod && !f.missing).map((f) => f.id),
      );
      const related = submissions.filter(
        (s) =>
          s.district === district.name &&
          (s.moduleId === mod || formatIds.has(s.formatId)),
      );
      const seed = hash(`${district.name}-${mod}`);
      const demoApproved = 16 + (seed % 14);
      const demoPending = 2 + (seed % 6);
      const demoReturned = 1 + (seed % 5);
      const demoPct = 58 + (seed % 36);

      let approved = related.filter(
        (s) => s.status === "approved" || s.status === "nil",
      ).length;
      let pending = related.filter(
        (s) => s.status === "pending" || s.status === "resubmitted",
      ).length;
      let returned = related.filter(
        (s) => s.status === "returned" || s.status === "rejected",
      ).length;

      const useLive = related.length >= 4;
      if (!useLive) {
        approved = demoApproved;
        pending = demoPending;
        returned = demoReturned;
      }
      const total = Math.max(1, approved + pending + returned);
      const pct = useLive ? Math.round((approved / total) * 100) : demoPct;

      cells.push({
        district: district.name,
        module: mod,
        pct,
        approved,
        pending,
        returned,
      });
    }
  }
  return cells;
}

/** Demo physical targets (ha equivalent) — June 2026 cycle. */
const DISTRICT_PHYSICAL: Record<string, { target: number; achieved: number }> = {
  North: { target: 486, achieved: 418 },
  Unakoti: { target: 392, achieved: 341 },
  Dhalai: { target: 528, achieved: 462 },
  Khowai: { target: 364, achieved: 298 },
  West: { target: 612, achieved: 551 },
  Sepahijala: { target: 445, achieved: 389 },
  Gomati: { target: 501, achieved: 427 },
  South: { target: 438, achieved: 376 },
};

export function districtTargetAchievement(
  moduleId?: ModuleId,
  granularity: "district" | "subdivision" = "district",
  districtFilter?: string,
): { label: string; district?: string; target: number; achieved: number }[] {
  if (granularity === "subdivision") {
    const districts =
      districtFilter && districtFilter !== "all"
        ? DISTRICTS.filter((d) => d.name === districtFilter)
        : DISTRICTS;
    return districts.flatMap((d) =>
      d.subdivisions.map((sub) => {
        const base = DISTRICT_PHYSICAL[d.name] ?? { target: 400, achieved: 320 };
        const seed = hash(`${moduleId ?? "all"}-${sub.name}`);
        const share = 0.18 + (seed % 25) / 100;
        const target = Math.round(base.target * share);
        const achieved = Math.round(
          base.achieved * share * (0.92 + (seed % 12) / 100),
        );
        return { label: sub.name, district: d.name, target, achieved };
      }),
    );
  }
  return DISTRICTS.map((d) => {
    const base = DISTRICT_PHYSICAL[d.name] ?? { target: 420, achieved: 350 };
    const seed = hash(`${moduleId ?? "all"}-${d.name}`);
    const mod = 1 + ((seed % 9) - 4) / 100;
    return {
      label: d.name,
      district: d.name,
      target: base.target,
      achieved: Math.round(base.achieved * mod),
    };
  });
}

export function districtVariance(
  moduleId?: ModuleId,
  granularity: "district" | "subdivision" = "district",
  districtFilter?: string,
): { label: string; variance: number }[] {
  return districtTargetAchievement(moduleId, granularity, districtFilter).map(
    (r) => ({
      label: r.label,
      variance: Math.round((r.achieved - r.target) * 10) / 10,
    }),
  );
}

export function monthlyTrend(
  moduleId?: ModuleId,
): { month: string; current: number; previous: number }[] {
  return FY_MONTHS.slice(0, 6).map((month, i) => {
    const seed = hash(`${moduleId ?? "state"}-${month}`);
    const current = 12 + (seed % 28) + i * 2;
    const previous = current - 4 + (seed % 8);
    return { month, current, previous };
  });
}

export type DrillLevel = "state" | "district" | "subdivision" | "range";

export function drilldownBarData(
  level: DrillLevel,
  selection: { district?: string; subdivision?: string; range?: string },
  moduleId?: ModuleId,
): { name: string; target: number; achieved: number }[] {
  if (level === "state") {
    return districtTargetAchievement(moduleId, "district").map((d) => ({
      name: d.label,
      target: d.target,
      achieved: d.achieved,
    }));
  }
  if (level === "district" && selection.district) {
    const d = DISTRICTS.find((x) => x.name === selection.district);
    if (!d) return [];
    return d.subdivisions.map((sub) => {
      const seed = hash(`${moduleId}-${sub.name}`);
      const target = 30 + (seed % 80);
      const achieved = Math.round(target * (0.5 + (seed % 45) / 100));
      return { name: sub.name, target, achieved };
    });
  }
  if (level === "subdivision" && selection.subdivision) {
    const count = 5;
    return Array.from({ length: count }, (_, i) => {
      const seed = hash(`${selection.subdivision}-rng-${i}`);
      const target = 8 + (seed % 20);
      const achieved = Math.round(target * (0.45 + (seed % 50) / 100));
      return {
        name: `${selection.subdivision} Range ${i + 1}`,
        target,
        achieved,
      };
    });
  }
  if (level === "range" && selection.range) {
    return Array.from({ length: 5 }, (_, i) => {
      const seed = hash(`${selection.range}-beat-${i}`);
      const target = 2 + (seed % 6);
      const achieved = Math.round(target * (0.4 + (seed % 60) / 100));
      return { name: `Beat ${i + 1}`, target, achieved };
    });
  }
  return [];
}

/** Sequential tiers after Beat: Range → DFO → SDFO → State (PCCF). */
export function approvalBottleneck(
  submissions: Submission[] = SUBMISSIONS,
): { district: string; tier: Role; days: number; count: number }[] {
  const tiers: Role[] = ["range", "dfo", "sdfo", "pccf"];
  const out: ReturnType<typeof approvalBottleneck> = [];
  for (const district of DISTRICTS) {
    for (const tier of tiers) {
      const stuck = submissions.filter(
        (s) => s.district === district.name && s.currentLevel === tier,
      );
      const seed = hash(`${district.name}-${tier}`);
      out.push({
        district: district.name,
        tier,
        days: stuck.length ? 3 + (seed % 12) : 1 + (seed % 4),
        count: stuck.length || seed % 3,
      });
    }
  }
  return out;
}

const DEMO_STATUS_MIX: { status: SubmissionStatus; value: number }[] = [
  { status: "approved", value: 186 },
  { status: "pending", value: 42 },
  { status: "resubmitted", value: 28 },
  { status: "nil", value: 34 },
  { status: "returned", value: 22 },
  { status: "not_submitted", value: 18 },
  { status: "rejected", value: 6 },
];

const DEMO_FUNNEL = [
  { key: "beat" as const, label: "Beat entry", value: 248 },
  { key: "range" as const, label: "Range verified", value: 214 },
  { key: "dfo" as const, label: "DFO accepted", value: 178 },
  { key: "sdfo" as const, label: "SDFO verified", value: 142 },
  { key: "pccf" as const, label: "State approved", value: 118 },
];

export function statusBreakdownForChart(submissions: Submission[] = SUBMISSIONS) {
  const statuses: SubmissionStatus[] = [
    "approved",
    "pending",
    "resubmitted",
    "returned",
    "rejected",
    "nil",
    "not_submitted",
  ];
  const raw = statuses.map((status) => ({
    status,
    value: submissions.filter((s) => s.status === status).length,
  }));
  if (submissions.length >= 28) {
    return raw.filter((x) => x.value > 0);
  }
  return DEMO_STATUS_MIX.map((demo) => {
    const live = raw.find((r) => r.status === demo.status)?.value ?? 0;
    return { status: demo.status, value: demo.value + live };
  }).filter((x) => x.value > 0);
}

export function clearanceFunnel(submissions: Submission[] = SUBMISSIONS) {
  const tiers = [
    { key: "beat", label: "Beat entry" },
    { key: "range", label: "Range verified" },
    { key: "dfo", label: "DFO accepted" },
    { key: "sdfo", label: "SDFO verified" },
    { key: "pccf", label: "State approved" },
  ] as const;
  const total = Math.max(1, submissions.length);
  return tiers.map((t, i) => ({
    ...t,
    value: Math.round(total * (1 - i * 0.14)),
  }));
}

export function clearanceFunnelForChart(submissions: Submission[] = SUBMISSIONS) {
  const live = clearanceFunnel(submissions);
  if (submissions.length >= 28) return live;
  return DEMO_FUNNEL.map((demo, i) => ({
    ...demo,
    value: demo.value + (live[i]?.value ?? 0),
  }));
}

export function statusDonut(submissions: Submission[] = SUBMISSIONS) {
  return statusBreakdownForChart(submissions);
}

export function moduleMonthHeatmap(
  moduleId: ModuleId,
): { row: string; month: string; value: number }[] {
  const rows = DISTRICTS.map((d) => d.name);
  const cells: ReturnType<typeof moduleMonthHeatmap> = [];
  for (const row of rows) {
    for (const month of FY_MONTHS.slice(0, 6)) {
      const seed = hash(`${moduleId}-${row}-${month}`);
      cells.push({ row, month, value: 35 + (seed % 65) });
    }
  }
  return cells;
}

export function schemeComparison(schemes: SchemeProject[] = SCHEME_PROJECTS) {
  return schemes.map((s) => ({
    id: s.id,
    name: s.shortCode,
    accentKey: s.accentKey,
    target: Math.max(1, s.physicalTarget),
    achieved: s.physicalAchieved,
    physicalPct: s.physicalTarget
      ? Math.round((s.physicalAchieved / s.physicalTarget) * 100)
      : 0,
    budget: s.financialBudgetLakh,
    utilised: s.financialUtilisedLakh,
    fundPct: s.financialBudgetLakh
      ? Math.round((s.financialUtilisedLakh / s.financialBudgetLakh) * 100)
      : 0,
  }));
}

export function dashboardAnalyticsSnapshot(
  submissions: Submission[] = SUBMISSIONS,
  schemesList: SchemeProject[] = SCHEME_PROJECTS,
) {
  const physical = districtTargetAchievement();
  const totalTarget = physical.reduce((a, d) => a + d.target, 0);
  const totalAchieved = physical.reduce((a, d) => a + d.achieved, 0);
  const physicalPct = Math.round((totalAchieved / Math.max(1, totalTarget)) * 100);

  const heat = districtModuleCompliance(submissions);
  const avgCompliance = Math.round(
    heat.reduce((a, h) => a + h.pct, 0) / Math.max(1, heat.length),
  );

  const funnel = clearanceFunnel(submissions);
  const atDesk =
    funnel.find((f) => f.key === "dfo")?.value ??
    Math.round(submissions.filter((s) => s.status === "pending").length * 1.4 + 86);
  const schemes = schemeComparison(schemesList);
  const totalBudget = schemes.reduce((a, s) => a + s.budget, 0);
  const fundUtil = totalBudget
    ? Math.round((schemes.reduce((a, s) => a + s.utilised, 0) / totalBudget) * 100)
    : 0;

  return {
    totalTarget,
    totalAchieved,
    physicalPct,
    avgCompliance,
    atDesk,
    fundUtil,
    districtsOnTrack: physical.filter(
      (d) => d.target && d.achieved / d.target >= 0.75,
    ).length,
  };
}

export type CompositionSegment = { key: string; label: string; color: string };

const PLANTATION_SEGMENTS: CompositionSegment[] = [
  { key: "misc", label: "Misc. plantation", color: "#00c896" },
  { key: "arAnr", label: "AR / ANR", color: "#0ea5e9" },
  { key: "agro", label: "Agroforestry", color: "#a855f7" },
  { key: "bamboo", label: "Bamboo", color: "#f59e0b" },
];

const REVENUE_SEGMENTS: CompositionSegment[] = [
  { key: "timber", label: "Timber", color: "#0ea5e9" },
  { key: "bamboo", label: "Bamboo", color: "#00c896" },
  { key: "ntfp", label: "NTFP", color: "#a855f7" },
  { key: "compound", label: "Compounding", color: "#f43f5e" },
];

const PROTECTION_SEGMENTS: CompositionSegment[] = [
  { key: "timber", label: "Seized timber", color: "#00c896" },
  { key: "vehicles", label: "Vehicles", color: "#0ea5e9" },
  { key: "sawmills", label: "Sawmills", color: "#f43f5e" },
  { key: "offences", label: "Offences", color: "#f59e0b" },
];

const SMC_SEGMENTS: CompositionSegment[] = [
  { key: "checkDams", label: "Check dams", color: "#0ea5e9" },
  { key: "gully", label: "Gully plugs", color: "#00c896" },
  { key: "terraces", label: "Terraces", color: "#a855f7" },
  { key: "other", label: "Other SMC", color: "#f59e0b" },
];

export function compositionSegments(moduleId: ModuleId): CompositionSegment[] | null {
  switch (moduleId) {
    case "plantation":
      return PLANTATION_SEGMENTS;
    case "revenue":
      return REVENUE_SEGMENTS;
    case "protection":
      return PROTECTION_SEGMENTS;
    case "smc":
      return SMC_SEGMENTS;
    default:
      return null;
  }
}

export function stackedCompositionByDistrict(
  moduleId: ModuleId,
  granularity: "district" | "subdivision" = "district",
):
  | { label: string; segments: CompositionSegment[]; values: Record<string, number> }[]
  | null {
  const segments = compositionSegments(moduleId);
  if (!segments) return null;

  const base = districtTargetAchievement(moduleId, granularity);
  return base.map((row) => {
    const seed = hash(`${moduleId}-${row.label}-stack`);
    const total = row.achieved;
    const weights = segments.map((_, i) => 12 + ((seed + i * 17) % 28));
    const wSum = weights.reduce((a, b) => a + b, 0);
    const values: Record<string, number> = {};
    let allocated = 0;
    segments.forEach((seg, i) => {
      const v =
        i === segments.length - 1
          ? total - allocated
          : Math.round((total * weights[i]!) / wSum);
      values[seg.key] = v;
      allocated += v;
    });
    return { label: row.label, segments, values };
  });
}

export type SchemeRadarRow = {
  scheme: string;
  physicalPct: number;
  fundPct: number;
  milestonePct: number;
  compliancePct: number;
};

export function schemeRadarProfiles(
  schemes: SchemeProject[] = SCHEME_PROJECTS,
): SchemeRadarRow[] {
  return schemes.map((s) => {
    const physicalPct = s.physicalTarget
      ? Math.round((s.physicalAchieved / s.physicalTarget) * 100)
      : 0;
    const fundPct = s.financialBudgetLakh
      ? Math.round((s.financialUtilisedLakh / s.financialBudgetLakh) * 100)
      : 0;
    const milestonePct = s.milestones.length
      ? Math.round(
          s.milestones.reduce((a, m) => a + m.progressPct, 0) /
            s.milestones.length,
        )
      : s.status === "published"
        ? 50
        : 20;
    const seed = hash(s.id);
    const compliancePct = s.status === "published" ? 62 + (seed % 32) : 25;
    return {
      scheme: s.shortCode,
      physicalPct,
      fundPct,
      milestonePct,
      compliancePct,
    };
  });
}

const RADAR_AXES = [
  { key: "physicalPct", label: "Physical %" },
  { key: "fundPct", label: "Fund %" },
  { key: "milestonePct", label: "Milestones %" },
  { key: "compliancePct", label: "Reporting %" },
] as const;

export function schemeRadarAxes() {
  return RADAR_AXES;
}

export type DashboardKpiSparkKey = "pending" | "approved" | "returned" | "nil";

export function dashboardKpiSparkline(key: DashboardKpiSparkKey): number[] {
  const bases: Record<DashboardKpiSparkKey, number[]> = {
    pending: [8, 11, 9, 14, 12, 10],
    approved: [22, 28, 31, 35, 38, 42],
    returned: [6, 5, 7, 4, 6, 5],
    nil: [3, 4, 4, 5, 6, 7],
  };
  return bases[key];
}

export function moduleMetricSparkline(moduleId: ModuleId, index: number): number[] {
  return FY_MONTHS.slice(0, 6).map((month, i) => {
    const seed = hash(`${moduleId}-metric-${index}-${month}`);
    return 40 + (seed % 45) + i * (2 + (index % 3));
  });
}

export type PeriodCompareMode = "mom" | "qoq" | "yoy";

export function periodComparisonSeries(
  mode: PeriodCompareMode,
  moduleId?: ModuleId,
): { period: string; current: number; previous: number }[] {
  const tag = moduleId ?? "state";
  if (mode === "mom") {
    return FY_MONTHS.map((month, i) => {
      const seed = hash(`${tag}-mom-${month}`);
      const current = 18 + (seed % 22) + Math.floor(i / 2);
      return {
        period: month,
        current,
        previous: current - 3 + (seed % 7),
      };
    });
  }
  if (mode === "qoq") {
    const quarters = [
      "Q1 (Apr–Jun)",
      "Q2 (Jul–Sep)",
      "Q3 (Oct–Dec)",
      "Q4 (Jan–Mar)",
    ];
    return quarters.map((period, i) => {
      const seed = hash(`${tag}-qoq-${i}`);
      const current = 52 + (seed % 38) + i * 8;
      return { period, current, previous: current - 6 + (seed % 12) };
    });
  }
  const years = ["FY 2023-24", "FY 2024-25", "FY 2025-26", "FY 2026-27"];
  return years.map((period, i) => {
    const seed = hash(`${tag}-yoy-${period}`);
    const current = 210 + (seed % 80) + i * 24;
    const previous = i === 0 ? current - 20 : current - 18 + (seed % 15);
    return { period, current, previous: Math.max(120, previous) };
  });
}

export const MODULE_LABELS = Object.fromEntries(
  MODULES.map((m) => [m.id, m.name]),
) as Record<ModuleId, string>;
