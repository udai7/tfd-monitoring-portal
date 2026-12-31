import type { ModuleId } from "@/lib/types";

export interface ModuleDomainProfile {
  tagline: string;
  metrics: { label: string; value: string; hint: string }[];
  checklist: string[];
  focus: string;
}

export const MODULE_PROFILES: Record<ModuleId, ModuleDomainProfile> = {
  plantation: {
    focus: "Area achievement & survival",
    tagline: "Physical targets, survival resurveys & scheme-wise area tracking",
    metrics: [
      { label: "Total Formats", value: "5", hint: "Formats 1, 2, 3, 3A, 4" },
      { label: "Target Area", value: "4,820 Ha", hint: "FY 2026–27 State target" },
      { label: "Achieved (June)", value: "64.2%", hint: "Pre-monsoon & monsoon" },
      { label: "Active Schemes", value: "5", hint: "CAMPA, SCATFORM, IGDC…" },
    ],
    checklist: [
      "Attach geo-tagged plantation boundary polygons (.kml / .pdf) for new blocks.",
      "Verify seedling utilisation against Format 5/6 nursery issue registers.",
      "Record monsoon recess remarks wherever achievement is 0 Ha.",
    ],
  },
  nursery: {
    focus: "Seedling stock & dispatch",
    tagline: "Polybag seedling stock, DCPN raising & species-wise inventory",
    metrics: [
      { label: "Total Formats", value: "3", hint: "Formats 5, 6, 7" },
      { label: "Seedlings Raised", value: "28.4 L", hint: "Misc, bamboo & DCPN" },
      { label: "Dispatched", value: "58.7%", hint: "Issued to Beat offices" },
      { label: "Active Nurseries", value: "42", hint: "Across 8 districts" },
    ],
    checklist: [
      "Reconcile closing polybag balance with plantation indent receipts.",
      "Separate bamboo culm/rhizome stock (Format 6) from misc species (Format 5).",
      "Flag mortality above 10% in remarks for Range Officer inspection.",
    ],
  },
  smc: {
    focus: "Watershed structures",
    tagline: "Checkdams, contour trenches, gabion structures & fishery linkage",
    metrics: [
      { label: "Total Formats", value: "2", hint: "Formats 8, 8A" },
      { label: "Structures Built", value: "314", hint: "Checkdams & earthen bunds" },
      { label: "Treated Catchment", value: "1,940 Ha", hint: "Upto June 2026" },
      { label: "Fishery Linkages", value: "46", hint: "Checkdam SHG units" },
    ],
    checklist: [
      "Upload pre-work and post-completion photographs for every checkdam.",
      "Log SHG / JFMC beneficiary count for fishery-linked structures (Format 8A).",
      "Ensure MGNREGA convergence mandays match block registers.",
    ],
  },
  protection: {
    focus: "Offences & patrolling",
    tagline: "Forest offence cases, seizures, compounding & beat patrolling",
    metrics: [
      { label: "Total Formats", value: "3", hint: "Formats 9, 10, 11" },
      { label: "Cases Detected", value: "128", hint: "June 2026 cycle" },
      { label: "Compounded", value: "74%", hint: "Fines realised" },
      { label: "Active Patrolling", value: "24/7", hint: "Beat & mobile squads" },
    ],
    checklist: [
      "Enter exact POR / OR numbers and seizure memo dates.",
      "Cross-check timber volume seized (cum) with depot custody receipts.",
      "Submit Nil return explicitly if a Beat recorded zero offences.",
    ],
  },
  wildlife: {
    focus: "Rescue & conflict mitigation",
    tagline: "Rescue & release operations, conflict mitigation & ex-gratia",
    metrics: [
      { label: "Total Formats", value: "2", hint: "Formats 12, 13" },
      { label: "Rescues Logged", value: "63", hint: "Reptiles, primates & avians" },
      { label: "Release Rate", value: "93.6%", hint: "Returned to safe habitat" },
      { label: "Claims Settled", value: "81%", hint: "Crop & livestock ex-gratia" },
    ],
    checklist: [
      "Attach veterinary fitness certificate for rehabilitated wildlife.",
      "Verify GPS coordinates of human-wildlife conflict incidents.",
      "Include pending ex-gratia claim ageing beyond 30 days.",
    ],
  },
  revenue: {
    focus: "Royalty & transit",
    tagline: "Timber & NTFP royalty, transit passes & departmental receipts",
    metrics: [
      { label: "Total Formats", value: "2", hint: "Formats 14, 15" },
      { label: "Monthly Collection", value: "₹48.6 L", hint: "Royalty & compounding" },
      { label: "Transit Passes", value: "412", hint: "Issued in June 2026" },
      { label: "Target Realised", value: "71.4%", hint: "Q1 FY 2026–27" },
    ],
    checklist: [
      "Reconcile treasury challan numbers with Beat & Range cashbooks.",
      "Separate bamboo, fuelwood, and minor forest produce revenue heads.",
      "Attach cancelled transit pass serials in remarks.",
    ],
  },
  training: {
    focus: "Capacity building",
    tagline: "Capacity building, Beat refreshers & Forest Academy schedules",
    metrics: [
      { label: "Total Formats", value: "1", hint: "Format T1" },
      { label: "Programmes Held", value: "14", hint: "State & Division level" },
      { label: "Staff Trained", value: "386", hint: "Male & female participants" },
      { label: "Completion", value: "78%", hint: "Q1 training calendar" },
    ],
    checklist: [
      "Report male and female participant counts separately.",
      "Attach attendance sheet PDF for Academy and Division workshops.",
      "Mark postponed batches as Scheduled with revised dates.",
    ],
  },
  parks: {
    focus: "Visitors & gate revenue",
    tagline: "Eco-parks, botanical gardens, visitor footfall & gate receipts",
    metrics: [
      { label: "Total Formats", value: "1", hint: "Format P1" },
      { label: "Total Visitors", value: "61,250", hint: "Across 8 major parks" },
      { label: "Student Visits", value: "5,910", hint: "Nature education tours" },
      { label: "Gate Revenue", value: "₹9.23 L", hint: "Entry & camera fees" },
    ],
    checklist: [
      "Match ticket counter summaries with bank deposit slips.",
      "Report student group concessions separately from adult entries.",
      "Note any temporary sanctuary closures in monthly remarks.",
    ],
  },
  schemes: {
    focus: "Central & aided projects",
    tagline: "Externally aided & central schemes across physical/financial heads",
    metrics: [
      { label: "Active Schemes", value: "6", hint: "JICA, IGDC, CAMPA…" },
      { label: "Fund Utilisation", value: "62.8%", hint: "Q1 disbursement" },
      { label: "Districts Covered", value: "8 / 8", hint: "Statewide rollout" },
      { label: "Audit Status", value: "On Track", hint: "Monthly sitting ready" },
    ],
    checklist: [
      "Ensure scheme codes match State HQ sanction orders.",
      "Separate IGDC-CREFLAT four-tier works from general IGDC rows.",
      "Flag unspent balance carry-forwards before quarter close.",
    ],
  },
  admin: {
    focus: "Establishment & sitting",
    tagline: "Establishment strength, monthly sitting compliance & Format 17",
    metrics: [
      { label: "Total Formats", value: "2", hint: "Includes Format 17" },
      { label: "Offices Mapped", value: "287", hint: "Districts to Beats" },
      { label: "Sitting Compliance", value: "91.2%", hint: "June 2026 cycle" },
      { label: "Pending Scans", value: "1", hint: "Format 17 placeholder" },
    ],
    checklist: [
      "Confirm Beat & Range officer incumbency before monthly close.",
      "Format 17 remains reserved until the scanned sheet is supplied.",
      "Review returned submissions 48 hours prior to State sitting.",
    ],
  },
};

export function getModuleProfile(id: ModuleId) {
  return MODULE_PROFILES[id];
}