import type { ModuleId } from "./types";

export type SchemeId =
  | "igdc"
  | "jica-scatform"
  | "igdc-creflat"
  | "tsfa"
  | "panchakarma"
  | "tfr";

export interface SchemeMilestone {
  id: string;
  title: string;
  due: string;
  status: "completed" | "in_progress" | "delayed";
  progressPct: number;
}

export interface SchemeProject {
  id: SchemeId;
  name: string;
  shortCode: string;
  module: ModuleId;
  objective: string;
  reportingPeriod: string;
  leadOffice: string;
  physicalTarget: number;
  physicalAchieved: number;
  financialBudgetLakh: number;
  financialUtilisedLakh: number;
  components: string[];
  milestones: SchemeMilestone[];
  monthlyPhysical: { month: string; target: number; achieved: number }[];
}

export const SCHEME_PROJECTS: SchemeProject[] = [
  {
    id: "igdc",
    name: "IGDC Plantation & Restoration",
    shortCode: "IGDC",
    module: "schemes",
    objective: "Compensatory afforestation and degraded forest restoration across divisions.",
    reportingPeriod: "FY 2026-27",
    leadOffice: "PCCF HQ",
    physicalTarget: 1250,
    physicalAchieved: 842,
    financialBudgetLakh: 4200,
    financialUtilisedLakh: 2680,
    components: ["AR blocks", "ANR patches", "Seedling production"],
    milestones: [
      { id: "m1", title: "Nursery stock mobilisation", due: "Apr 2026", status: "completed", progressPct: 100 },
      { id: "m2", title: "Monsoon plantation window", due: "Jul 2026", status: "in_progress", progressPct: 62 },
      { id: "m3", title: "Resurvey & geo-tagging", due: "Sep 2026", status: "delayed", progressPct: 38 },
    ],
    monthlyPhysical: [
      { month: "Apr", target: 80, achieved: 72 },
      { month: "May", target: 120, achieved: 98 },
      { month: "Jun", target: 160, achieved: 142 },
    ],
  },
  {
    id: "jica-scatform",
    name: "JICA-SCATFORM",
    shortCode: "JICA-SCATFORM",
    module: "schemes",
    objective: "Community plantation, soil moisture, and livelihood structures.",
    reportingPeriod: "FY 2026-27",
    leadOffice: "DFO Sepahijala",
    physicalTarget: 980,
    physicalAchieved: 610,
    financialBudgetLakh: 3100,
    financialUtilisedLakh: 1940,
    components: ["TPM blocks", "NTFP units", "SHG structures"],
    milestones: [
      { id: "m1", title: "JFMC mobilisation", due: "May 2026", status: "completed", progressPct: 100 },
      { id: "m2", title: "Structure completion tranche-1", due: "Aug 2026", status: "in_progress", progressPct: 55 },
    ],
    monthlyPhysical: [
      { month: "Apr", target: 60, achieved: 58 },
      { month: "May", target: 90, achieved: 81 },
      { month: "Jun", target: 110, achieved: 94 },
    ],
  },
  {
    id: "igdc-creflat",
    name: "IGDC-CREFLAT",
    shortCode: "IGDC-CREFLAT",
    module: "schemes",
    objective: "Agro-forestry and block plantation on private/community lands.",
    reportingPeriod: "FY 2026-27",
    leadOffice: "DFO West",
    physicalTarget: 640,
    physicalAchieved: 402,
    financialBudgetLakh: 1850,
    financialUtilisedLakh: 1120,
    components: ["Agroforestry", "Boundary plantation"],
    milestones: [
      { id: "m1", title: "Beneficiary onboarding", due: "Jun 2026", status: "in_progress", progressPct: 70 },
    ],
    monthlyPhysical: [
      { month: "Apr", target: 40, achieved: 35 },
      { month: "May", target: 55, achieved: 48 },
      { month: "Jun", target: 70, achieved: 62 },
    ],
  },
  {
    id: "tsfa",
    name: "Tripura State Forest Academy",
    shortCode: "TSFA",
    module: "training",
    objective: "Capacity building for frontline staff and courses for officers.",
    reportingPeriod: "FY 2026-27",
    leadOffice: "Forest Academy, Gandhigram",
    physicalTarget: 48,
    physicalAchieved: 31,
    financialBudgetLakh: 420,
    financialUtilisedLakh: 268,
    components: ["Induction", "Refresher", "Specialised modules"],
    milestones: [
      { id: "m1", title: "Q1 training calendar", due: "Jun 2026", status: "completed", progressPct: 100 },
      { id: "m2", title: "Mid-career capsule", due: "Dec 2026", status: "in_progress", progressPct: 40 },
    ],
    monthlyPhysical: [
      { month: "Apr", target: 4, achieved: 4 },
      { month: "May", target: 6, achieved: 5 },
      { month: "Jun", target: 8, achieved: 7 },
    ],
  },
  {
    id: "panchakarma",
    name: "Panchakarma & Medicinal Plants",
    shortCode: "Panchakarma",
    module: "schemes",
    objective: "Medicinal plant cultivation and value-chain linkages.",
    reportingPeriod: "FY 2026-27",
    leadOffice: "DFO Gomati",
    physicalTarget: 220,
    physicalAchieved: 118,
    financialBudgetLakh: 680,
    financialUtilisedLakh: 390,
    components: ["Nursery", "Grower clusters", "Market linkage"],
    milestones: [
      { id: "m1", title: "Germplasm banks", due: "Jul 2026", status: "in_progress", progressPct: 52 },
    ],
    monthlyPhysical: [
      { month: "Apr", target: 15, achieved: 12 },
      { month: "May", target: 20, achieved: 16 },
      { month: "Jun", target: 25, achieved: 18 },
    ],
  },
  {
    id: "tfr",
    name: "Tripura Forest Research",
    shortCode: "TFR",
    module: "schemes",
    objective: "Research trials, species documentation, and extension notes.",
    reportingPeriod: "FY 2026-27",
    leadOffice: "Forest Research Wing",
    physicalTarget: 36,
    physicalAchieved: 22,
    financialBudgetLakh: 290,
    financialUtilisedLakh: 168,
    components: ["Trial plots", "Publications", "Germplasm"],
    milestones: [
      { id: "m1", title: "Monsoon trial readout", due: "Oct 2026", status: "in_progress", progressPct: 45 },
    ],
    monthlyPhysical: [
      { month: "Apr", target: 3, achieved: 2 },
      { month: "May", target: 4, achieved: 3 },
      { month: "Jun", target: 5, achieved: 4 },
    ],
  },
];

export function getSchemeProject(id: string) {
  return SCHEME_PROJECTS.find((s) => s.id === id);
}