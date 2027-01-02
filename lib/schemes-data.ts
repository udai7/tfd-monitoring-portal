import type {
  ModuleAccentKey,
  ModuleIconKey,
  SchemeModuleAttachment,
  SchemeStatus,
  SchemeTargetScope,
} from "./types";

/** Dynamic scheme identifier (seeded IDs or user-created slugs). */
export type SchemeId = string;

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
  module: string;
  objective: string;
  reportingPeriod: string;
  leadOffice: string;
  status: SchemeStatus;
  accentKey?: ModuleAccentKey;
  iconKey?: ModuleIconKey;
  physicalTarget: number;
  physicalUnit?: string;
  physicalAchieved: number;
  financialBudgetLakh: number;
  financialUtilisedLakh: number;
  components: string[];
  milestones: SchemeMilestone[];
  monthlyPhysical: { month: string; target: number; achieved: number }[];
  attachedModules: SchemeModuleAttachment[];
  targetScope?: SchemeTargetScope;
  publishedAt?: string;
  publishedBy?: string;
  isCustom?: boolean;
}

export const SCHEME_PROJECTS: SchemeProject[] = [
  {
    id: "igdc",
    name: "IGDC Plantation & Restoration",
    shortCode: "IGDC",
    module: "plantation",
    objective:
      "Compensatory afforestation and degraded forest restoration across divisions.",
    reportingPeriod: "FY 2026-27",
    leadOffice: "PCCF HQ",
    status: "published",
    accentKey: "emerald",
    iconKey: "tree-pine",
    physicalTarget: 1250,
    physicalUnit: "ha",
    physicalAchieved: 842,
    financialBudgetLakh: 4200,
    financialUtilisedLakh: 2680,
    components: ["AR blocks", "ANR patches", "Seedling production"],
    milestones: [
      {
        id: "m1",
        title: "Nursery stock mobilisation",
        due: "Apr 2026",
        status: "completed",
        progressPct: 100,
      },
      {
        id: "m2",
        title: "Monsoon plantation window",
        due: "Jul 2026",
        status: "in_progress",
        progressPct: 62,
      },
      {
        id: "m3",
        title: "Resurvey & geo-tagging",
        due: "Sep 2026",
        status: "delayed",
        progressPct: 38,
      },
    ],
    monthlyPhysical: [
      { month: "Apr", target: 80, achieved: 72 },
      { month: "May", target: 120, achieved: 98 },
      { month: "Jun", target: 160, achieved: 142 },
    ],
    attachedModules: [
      {
        id: "att-igdc-plant",
        moduleId: "plantation",
        formatId: "1",
        instructions:
          "Record AR/ANR misc plantation targets, actual area achieved, seedlings utilised, and resurvey map coverage.",
        required: true,
      },
      {
        id: "att-igdc-nursery",
        moduleId: "nursery",
        formatId: "5",
        instructions:
          "Reconcile closing polybag nursery stock against Beat plantation indents.",
        required: true,
      },
    ],
    targetScope: { mode: "district", districts: ["North"] },
    publishedAt: "2026-06-01 10:00",
    publishedBy: "Demo State Officer (PCCF)",
  },
  {
    id: "jica-scatform",
    name: "JICA-SCATFORM",
    shortCode: "JICA-SCATFORM",
    module: "plantation",
    objective: "Community plantation, soil moisture, and livelihood structures.",
    reportingPeriod: "FY 2026-27",
    leadOffice: "DFO Sepahijala",
    status: "published",
    accentKey: "sky",
    iconKey: "droplets",
    physicalTarget: 980,
    physicalUnit: "ha",
    physicalAchieved: 610,
    financialBudgetLakh: 3100,
    financialUtilisedLakh: 1940,
    components: ["TPM blocks", "NTFP units", "SHG structures"],
    milestones: [
      {
        id: "m1",
        title: "JFMC mobilisation",
        due: "May 2026",
        status: "completed",
        progressPct: 100,
      },
      {
        id: "m2",
        title: "Structure completion tranche-1",
        due: "Aug 2026",
        status: "in_progress",
        progressPct: 55,
      },
    ],
    monthlyPhysical: [
      { month: "Apr", target: 60, achieved: 58 },
      { month: "May", target: 90, achieved: 81 },
      { month: "Jun", target: 110, achieved: 94 },
    ],
    attachedModules: [
      {
        id: "att-jica-agro",
        moduleId: "plantation",
        formatId: "2",
        instructions:
          "Enter agro-forestry plantation plots raised under JICA-SCATFORM.",
        required: true,
      },
      {
        id: "att-jica-dcpn",
        moduleId: "nursery",
        formatId: "7",
        instructions:
          "Capture DCPN families involved and economic benefits realised.",
        required: true,
      },
      {
        id: "att-jica-smc",
        moduleId: "smc",
        formatId: "8a",
        instructions:
          "Report checkdam fishery linkage quantities and JFMC revenue.",
        required: false,
      },
    ],
    targetScope: { mode: "district", districts: ["North"] },
    publishedAt: "2026-06-02 09:30",
    publishedBy: "Demo State Officer (PCCF)",
  },
  {
    id: "igdc-creflat",
    name: "IGDC-CREFLAT",
    shortCode: "IGDC-CREFLAT",
    module: "plantation",
    objective: "Agro-forestry and block plantation on private/community lands.",
    reportingPeriod: "FY 2026-27",
    leadOffice: "DFO West",
    status: "published",
    accentKey: "lime",
    iconKey: "sprout",
    physicalTarget: 640,
    physicalUnit: "ha",
    physicalAchieved: 402,
    financialBudgetLakh: 1850,
    financialUtilisedLakh: 1120,
    components: ["Agroforestry", "Boundary plantation"],
    milestones: [
      {
        id: "m1",
        title: "Beneficiary onboarding",
        due: "Jun 2026",
        status: "in_progress",
        progressPct: 70,
      },
    ],
    monthlyPhysical: [
      { month: "Apr", target: 40, achieved: 35 },
      { month: "May", target: 55, achieved: 48 },
      { month: "Jun", target: 70, achieved: 62 },
    ],
    attachedModules: [
      {
        id: "att-creflat-bamboo",
        moduleId: "plantation",
        formatId: "4",
        instructions:
          "Capture high-density bamboo plantation blocks separately from general IGDC.",
        required: true,
      },
    ],
    targetScope: { mode: "district", districts: ["North"] },
    publishedAt: "2026-06-03 11:00",
    publishedBy: "Demo State Officer (PCCF)",
  },
  {
    id: "tsfa",
    name: "Tripura State Forest Academy",
    shortCode: "TSFA",
    module: "training",
    objective: "Capacity building for frontline staff and courses for officers.",
    reportingPeriod: "FY 2026-27",
    leadOffice: "Forest Academy, Gandhigram",
    status: "published",
    accentKey: "violet",
    iconKey: "graduation-cap",
    physicalTarget: 48,
    physicalUnit: "batches",
    physicalAchieved: 31,
    financialBudgetLakh: 420,
    financialUtilisedLakh: 268,
    components: ["Induction", "Refresher", "Specialised modules"],
    milestones: [
      {
        id: "m1",
        title: "Q1 training calendar",
        due: "Jun 2026",
        status: "completed",
        progressPct: 100,
      },
      {
        id: "m2",
        title: "Mid-career capsule",
        due: "Dec 2026",
        status: "in_progress",
        progressPct: 40,
      },
    ],
    monthlyPhysical: [
      { month: "Apr", target: 4, achieved: 4 },
      { month: "May", target: 6, achieved: 5 },
      { month: "Jun", target: 8, achieved: 7 },
    ],
    attachedModules: [
      {
        id: "att-tsfa-tr",
        moduleId: "training",
        formatId: "tr-1",
        instructions:
          "Log male and female participants separately for each training batch.",
        required: true,
      },
    ],
    targetScope: { mode: "district", districts: ["North"] },
    publishedAt: "2026-06-01 12:15",
    publishedBy: "Demo State Officer (PCCF)",
  },
  {
    id: "panchakarma",
    name: "Panchakarma & Medicinal Plants",
    shortCode: "Panchakarma",
    module: "nursery",
    objective: "Medicinal plant cultivation and value-chain linkages.",
    reportingPeriod: "FY 2026-27",
    leadOffice: "DFO Gomati",
    status: "draft",
    accentKey: "amber",
    iconKey: "leaf",
    physicalTarget: 220,
    physicalUnit: "ha",
    physicalAchieved: 118,
    financialBudgetLakh: 680,
    financialUtilisedLakh: 390,
    components: ["Nursery", "Grower clusters", "Market linkage"],
    milestones: [
      {
        id: "m1",
        title: "Germplasm banks",
        due: "Jul 2026",
        status: "in_progress",
        progressPct: 52,
      },
    ],
    monthlyPhysical: [
      { month: "Apr", target: 15, achieved: 12 },
      { month: "May", target: 20, achieved: 16 },
      { month: "Jun", target: 25, achieved: 18 },
    ],
    attachedModules: [
      {
        id: "att-panch-nursery",
        moduleId: "nursery",
        formatId: "5",
        instructions: "Configure medicinal species input form before publishing.",
        required: true,
      },
    ],
    targetScope: { mode: "beat", beats: ["Laxmipur Beat"] },
  },
  {
    id: "tfr",
    name: "Tripura Forest Research",
    shortCode: "TFR",
    module: "schemes",
    objective: "Research trials, species documentation, and extension notes.",
    reportingPeriod: "FY 2026-27",
    leadOffice: "Forest Research Wing",
    status: "published",
    accentKey: "rose",
    iconKey: "microscope",
    physicalTarget: 36,
    physicalUnit: "plots",
    physicalAchieved: 22,
    financialBudgetLakh: 290,
    financialUtilisedLakh: 168,
    components: ["Trial plots", "Publications", "Germplasm"],
    milestones: [
      {
        id: "m1",
        title: "Monsoon trial readout",
        due: "Oct 2026",
        status: "in_progress",
        progressPct: 45,
      },
    ],
    monthlyPhysical: [
      { month: "Apr", target: 3, achieved: 2 },
      { month: "May", target: 4, achieved: 3 },
      { month: "Jun", target: 5, achieved: 4 },
    ],
    attachedModules: [
      {
        id: "att-tfr-jfmc",
        moduleId: "schemes",
        formatId: "22",
        instructions: "Enter JFMC/EDC trial plot feedback and revolving fund status.",
        required: false,
      },
    ],
    targetScope: { mode: "district", districts: ["North"] },
    publishedAt: "2026-06-04 14:20",
    publishedBy: "Demo State Officer (PCCF)",
  },
];

export function getSchemeProject(id: string) {
  return SCHEME_PROJECTS.find((s) => s.id === id);
}
