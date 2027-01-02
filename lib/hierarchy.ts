import type { District, Role, User } from "./types";

/**
 * Mandatory sequential clearance order:
 * Beat → Range Officer → DFO → SDFO → State (PCCF)
 */
export const WORKFLOW_CHAIN: Role[] = ["beat", "range", "dfo", "sdfo", "pccf"];

export const DISTRICTS: District[] = [
  {
    id: "north",
    name: "North",
    subdivisions: [
      { id: "kanchanpur", name: "Kanchanpur", kind: "sdfo" },
      { id: "dharmanagar", name: "Dharmanagar", kind: "sdfo" },
    ],
  },
  {
    id: "unakoti",
    name: "Unakoti",
    subdivisions: [
      { id: "kumarghat", name: "Kumarghat", kind: "sdfo" },
      { id: "kailashahar", name: "Kailashahar", kind: "sdfo" },
    ],
  },
  {
    id: "dhalai",
    name: "Dhalai",
    subdivisions: [
      { id: "ambassa", name: "Ambassa", kind: "sdfo" },
      { id: "manu", name: "Manu", kind: "sdfo" },
      { id: "gumati", name: "WLW Gumati", kind: "wlw" },
    ],
  },
  {
    id: "khowai",
    name: "Khowai",
    subdivisions: [
      { id: "teliamura", name: "Teliamura", kind: "sdfo" },
      { id: "khowai", name: "Khowai", kind: "sdfo" },
    ],
  },
  {
    id: "west",
    name: "West",
    subdivisions: [
      { id: "sadar", name: "Sadar", kind: "sdfo" },
      { id: "mandai", name: "Mandai", kind: "sdfo" },
    ],
  },
  {
    id: "sepahijala",
    name: "Sepahijala",
    subdivisions: [
      { id: "sonamura", name: "Sonamura", kind: "sdfo" },
      { id: "bishalgarh", name: "Bishalgarh", kind: "sdfo" },
      { id: "sepahijala-wls", name: "Sepahijala WLS", kind: "wlw" },
    ],
  },
  {
    id: "gomati",
    name: "Gomati",
    subdivisions: [
      { id: "udaipur", name: "Udaipur", kind: "sdfo" },
      { id: "amarpur", name: "Amarpur", kind: "sdfo" },
      { id: "karbook", name: "Karbook", kind: "sdfo" },
    ],
  },
  {
    id: "south",
    name: "South",
    subdivisions: [
      { id: "bagafa", name: "Bagafa", kind: "sdfo" },
      { id: "sabroom", name: "Sabroom", kind: "sdfo" },
      { id: "trishna", name: "Trishna", kind: "wlw" },
    ],
  },
];

export const OFFICE_COUNTS = {
  districts: 8,
  subdivisions: 17,
  ranges: 59,
  beats: 283,
};

export const SCHEMES = [
  "CAMPA",
  "SCATFORM",
  "IGDC",
  "IGDC-CREFLAT",
  "ELEMENT",
  "MGNREGA",
  "MPBT",
  "NBM",
  "State Plan",
  "NCE",
  "RDF",
  "NLM",
  "RBPT",
  "FCA",
  "JICA-SCATFORM",
];

/** Ordered in exact workflow sequence for demo switching. */
export const DEMO_USERS: User[] = [
  {
    id: "u-beat",
    name: "Demo Beat Officer",
    role: "beat",
    title: "Beat Forest Officer",
    office: "Laxmipur Beat",
    district: "North",
    subdivision: "Kanchanpur",
    range: "Kanchanpur",
    beat: "Laxmipur",
    email: "beat.laxmipur@forest.example",
  },
  {
    id: "u-range",
    name: "Demo Range Officer",
    role: "range",
    title: "Range Officer",
    office: "Kanchanpur Range",
    district: "North",
    subdivision: "Kanchanpur",
    range: "Kanchanpur",
    email: "ro.kanchanpur@forest.example",
  },
  {
    id: "u-dfo",
    name: "Demo DFO",
    role: "dfo",
    title: "Divisional Forest Officer",
    office: "DFO North",
    district: "North",
    email: "dfo.north@forest.example",
  },
  {
    id: "u-sdfo",
    name: "Demo SDFO",
    role: "sdfo",
    title: "Sub-Divisional Forest Officer",
    office: "SDFO Kanchanpur",
    district: "North",
    subdivision: "Kanchanpur",
    email: "sdfo.kanchanpur@forest.example",
  },
  {
    id: "u-pccf",
    name: "Demo State Officer (PCCF)",
    role: "pccf",
    title: "PCCF / State Authority",
    office: "State Headquarters, Agartala",
    district: "State",
    email: "pccf.hq@forest.example",
  },
];

export const ROLE_LABEL: Record<Role, string> = {
  beat: "Beat",
  range: "Range Officer",
  dfo: "DFO",
  sdfo: "SDFO",
  pccf: "State (PCCF)",
};

export const ROLE_SHORT_LABEL: Record<Role, string> = {
  beat: "Beat",
  range: "Range",
  dfo: "DFO",
  sdfo: "SDFO",
  pccf: "State",
};

export const ROLE_ACTION_LABEL: Record<Role, string> = {
  beat: "Submit to Range",
  range: "Verify & send to DFO",
  dfo: "Accept & send to SDFO",
  sdfo: "Verify & send to State",
  pccf: "Approve at State level",
};

export function nextRoleInChain(role: Role): Role | "done" {
  const i = WORKFLOW_CHAIN.indexOf(role);
  if (i < 0 || i === WORKFLOW_CHAIN.length - 1) return "done";
  return WORKFLOW_CHAIN[i + 1]!;
}

export function officesForUser(user: User) {
  if (user.role === "pccf") return DISTRICTS;
  return DISTRICTS.filter((d) => d.name === user.district);
}
