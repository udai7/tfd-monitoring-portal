import { DISTRICTS } from "./hierarchy";
import type {
  Column,
  FormatRow,
  ModuleAccentKey,
  ModuleDefinition,
  ModuleIconKey,
  ModuleId,
  ReportFormat,
} from "./types";

const PERIOD = "FY 2026-27 upto June 2026";

function n(seed: number, min: number, max: number) {
  const x = Math.abs(Math.sin(seed * 12.9898) * 43758.5453);
  return Math.round((min + (x % 1) * (max - min)) * 100) / 100;
}

function offices() {
  return DISTRICTS.flatMap((d) =>
    d.subdivisions.map((s) => ({ district: d.name, office: s.name })),
  );
}

function withTotals(
  rows: FormatRow[],
  numericKeys: string[],
): FormatRow[] {
  const out: FormatRow[] = [];
  const districts = [...new Set(rows.map((r) => r.district))];
  for (const district of districts) {
    const group = rows.filter((r) => r.district === district);
    out.push(...group);
    const values: Record<string, number> = {};
    for (const key of numericKeys) {
      values[key] = Math.round(
        group.reduce((sum, r) => sum + Number(r.values[key] || 0), 0) * 100,
      ) / 100;
    }
    out.push({
      district,
      office: "District total",
      total: true,
      values,
    });
  }
  const grand: Record<string, number> = {};
  for (const key of numericKeys) {
    grand[key] = Math.round(
      rows.reduce((sum, r) => sum + Number(r.values[key] || 0), 0) * 100,
    ) / 100;
  }
  out.push({ district: "State", office: "Grand total", grand: true, total: true, values: grand });
  return out;
}

function plantationRows(kind: "misc" | "agro" | "bamboo"): FormatRow[] {
  const schemes =
    kind === "agro"
      ? ["SCATFORM", "IGDC-CREFLAT"]
      : kind === "bamboo"
        ? ["ELEMENT", "SCATFORM", "IGDC-CREFLAT"]
        : ["CAMPA", "SCATFORM", "IGDC", "MPBT"];
  const rows: FormatRow[] = [];
  offices().forEach((o, i) => {
    schemes.forEach((scheme, j) => {
      const seed = i * 17 + j * 3 + kind.length;
      const target = n(seed, 4, 80);
      const achievement = Math.min(target, n(seed + 1, 0, target));
      rows.push({
        district: o.district,
        office: o.office,
        values: {
          scheme,
          target,
          achievement,
          seedlings: n(seed + 2, 0, 0.4),
          resurvey: n(seed + 3, 0, achievement || 1),
          remarks: achievement === 0 ? "Work to start after monsoon recess" : "—",
        },
      });
    });
  });
  return withTotals(rows, ["target", "achievement", "seedlings", "resurvey"]);
}

function roadsideRows(): FormatRow[] {
  const rows = offices().map((o, i) => ({
    district: o.district,
    office: o.office,
    values: {
      scheme: i % 2 === 0 ? "MGNREGA" : "SCATFORM",
      roadTarget: n(i + 2, 0, 22),
      roadAch: n(i + 4, 0, 8),
      roadSeed: n(i + 5, 0, 0.2),
      riverTarget: n(i + 6, 0, 10),
      riverAch: n(i + 7, 0, 5),
      riverSeed: n(i + 8, 0, 0.05),
      remarks: "—",
    },
  }));
  return withTotals(rows, [
    "roadTarget",
    "roadAch",
    "roadSeed",
    "riverTarget",
    "riverAch",
    "riverSeed",
  ]);
}

function nurseryRows(kind: "misc" | "bamboo" | "dcpn"): FormatRow[] {
  if (kind === "dcpn") {
    const rows: FormatRow[] = offices().map((o, i) => ({
      district: o.district,
      office: o.office,
      values: {
        scheme: "SCATFORM",
        target: n(i + 1, 0, 20),
        achievement: n(i + 2, 0, 2),
        families: n(i + 3, 0, 6),
        benefits: n(i + 4, 0, 0.2),
        remarks: "—",
      },
    }));
    return withTotals(rows, ["target", "achievement", "families", "benefits"]);
  }

  const rows: FormatRow[] = offices().map((o, i) => {
    const stock = n(i + 2, 0.2, 9);
    return {
      district: o.district,
      office: o.office,
      values: {
        scheme: kind === "bamboo" ? "NBM" : "CAMPA",
        target: n(i + 1, 0.2, 2.5),
        achievement: n(i + 3, 0, 1.8),
        previous: stock,
        total: stock,
        plantable: n(i + 4, 0, stock),
        remarks: stock > 6 ? "Over-mature stock marked" : "—",
      },
    };
  });
  return withTotals(rows, ["target", "achievement", "previous", "total", "plantable"]);
}

function simpleOfficeRows(
  keys: { key: string; min: number; max: number }[],
  extra?: Record<string, string>,
): FormatRow[] {
  const rows = offices().map((o, i) => {
    const values: Record<string, string | number> = { ...extra };
    keys.forEach((k, j) => {
      values[k.key] = n(i * 9 + j + 1, k.min, k.max);
    });
    return { district: o.district, office: o.office, values };
  });
  return withTotals(
    rows,
    keys.map((k) => k.key),
  );
}

const plantationCols: Column[] = [
  { key: "scheme", label: "Name of the Scheme" },
  { key: "target", label: "Target (ha)", numeric: true },
  { key: "achievement", label: "Achievement (ha)", numeric: true },
  { key: "seedlings", label: "Seedling utilised (in lakhs)", numeric: true },
  { key: "resurvey", label: "Resurvey map submitted for (ha)", numeric: true },
  { key: "remarks", label: "Remarks" },
];

function fmt(
  id: string,
  code: string,
  title: string,
  module: ModuleId,
  columns: Column[],
  rows: FormatRow[],
  missing = false,
): ReportFormat {
  return { id, code, title, module, period: PERIOD, columns, rows, missing };
}

export const FORMATS: ReportFormat[] = [
  fmt("1", "1", "Status of plantation (misc) raised", "plantation", plantationCols, plantationRows("misc")),
  fmt("2", "2", "Status of agro-forestry plantation raised", "plantation", plantationCols, plantationRows("agro")),
  fmt(
    "3",
    "3",
    "Status of roadside and riverbank plantations",
    "plantation",
    [
      { key: "scheme", label: "Scheme" },
      { key: "roadTarget", label: "Roadside target (km)", numeric: true },
      { key: "roadAch", label: "Roadside achievement (km)", numeric: true },
      { key: "roadSeed", label: "Roadside seedlings (lakhs)", numeric: true },
      { key: "riverTarget", label: "Riverbank target (km)", numeric: true },
      { key: "riverAch", label: "Riverbank achievement (km)", numeric: true },
      { key: "riverSeed", label: "Riverbank seedlings (lakhs)", numeric: true },
      { key: "remarks", label: "Remarks" },
    ],
    roadsideRows(),
  ),
  fmt(
    "3a",
    "3A",
    "Status of implementation of RBPT",
    "plantation",
    [
      { key: "stretch", label: "Road stretch" },
      { key: "km", label: "Length (km)", numeric: true },
      { key: "beneficiaries", label: "Beneficiaries", numeric: true },
      { key: "amount", label: "Amount disbursed", numeric: true },
      { key: "fyAmount", label: "FY disbursal", numeric: true },
      { key: "remarks", label: "Remarks" },
    ],
    simpleOfficeRows(
      [
        { key: "km", min: 0, max: 12 },
        { key: "beneficiaries", min: 0, max: 8 },
        { key: "amount", min: 0, max: 2 },
        { key: "fyAmount", min: 0, max: 1 },
      ],
      { stretch: "Beat road / land bank stretch", remarks: "—" },
    ),
  ),
  fmt("4", "4", "Status of raising of bamboo plantations", "plantation", plantationCols, plantationRows("bamboo")),
  fmt(
    "5",
    "5",
    "Status of polybag nursery for misc species",
    "nursery",
    [
      { key: "scheme", label: "Scheme" },
      { key: "target", label: "Target (lakhs)", numeric: true },
      { key: "achievement", label: "Achievement (lakhs)", numeric: true },
      { key: "previous", label: "Stock of previous year", numeric: true },
      { key: "total", label: "Total stock", numeric: true },
      { key: "plantable", label: "Plantable stock", numeric: true },
      { key: "remarks", label: "Remarks" },
    ],
    nurseryRows("misc"),
  ),
  fmt(
    "6",
    "6",
    "Status of polybag nursery for bamboo species",
    "nursery",
    [
      { key: "scheme", label: "Scheme" },
      { key: "target", label: "Target (lakhs)", numeric: true },
      { key: "achievement", label: "Achievement (lakhs)", numeric: true },
      { key: "previous", label: "Stock of previous year", numeric: true },
      { key: "total", label: "Total stock", numeric: true },
      { key: "plantable", label: "Plantable stock", numeric: true },
      { key: "remarks", label: "Remarks" },
    ],
    nurseryRows("bamboo"),
  ),
  fmt(
    "7",
    "7",
    "Status of raising of DCPN nursery",
    "nursery",
    [
      { key: "scheme", label: "Scheme" },
      { key: "target", label: "Target (lakhs)", numeric: true },
      { key: "achievement", label: "Achievement (lakhs)", numeric: true },
      { key: "families", label: "Families involved", numeric: true },
      { key: "benefits", label: "Economic benefits", numeric: true },
      { key: "remarks", label: "Remarks" },
    ],
    nurseryRows("dcpn"),
  ),
  fmt(
    "8a",
    "8A",
    "Linkage with fishery activities in checkdams",
    "smc",
    [
      { key: "area", label: "Water area (ha)", numeric: true },
      { key: "activity", label: "Fishery activity (ha)", numeric: true },
      { key: "families", label: "Families involved", numeric: true },
      { key: "fish", label: "Fish used by JFMC (kg)", numeric: true },
      { key: "sold", label: "Fish sold by JFMC (kg)", numeric: true },
      { key: "amount", label: "Total amount (Rs)", numeric: true },
      { key: "remarks", label: "Remarks" },
    ],
    simpleOfficeRows(
      [
        { key: "area", min: 0, max: 80 },
        { key: "activity", min: 0, max: 50 },
        { key: "families", min: 0, max: 400 },
        { key: "fish", min: 0, max: 1200 },
        { key: "sold", min: 0, max: 1100 },
        { key: "amount", min: 0, max: 330000 },
      ],
      { remarks: "—" },
    ),
  ),
  fmt(
    "9a",
    "9A",
    "Status of departmentally operated timber",
    "protection",
    [
      { key: "stockRound", label: "Stock round (cum)", numeric: true },
      { key: "stockFw", label: "Stock firewood (cum)", numeric: true },
      { key: "opRound", label: "Operated round", numeric: true },
      { key: "opFw", label: "Operated firewood", numeric: true },
      { key: "monthRound", label: "This month round", numeric: true },
      { key: "monthFw", label: "This month firewood", numeric: true },
    ],
    simpleOfficeRows([
      { key: "stockRound", min: 0, max: 2400 },
      { key: "stockFw", min: 0, max: 180 },
      { key: "opRound", min: 0, max: 220 },
      { key: "opFw", min: 0, max: 120 },
      { key: "monthRound", min: 0, max: 40 },
      { key: "monthFw", min: 0, max: 20 },
    ]),
  ),
  fmt(
    "9b",
    "9B",
    "Status of disposal / sale of departmental timber",
    "protection",
    [
      { key: "soldRound", label: "Sold round permit", numeric: true },
      { key: "soldFw", label: "Sold firewood permit", numeric: true },
      { key: "monthRound", label: "This month round", numeric: true },
      { key: "monthFw", label: "This month firewood", numeric: true },
      { key: "totalRound", label: "Total round", numeric: true },
      { key: "totalFw", label: "Total firewood", numeric: true },
    ],
    simpleOfficeRows([
      { key: "soldRound", min: 0, max: 1800 },
      { key: "soldFw", min: 0, max: 260 },
      { key: "monthRound", min: 0, max: 40 },
      { key: "monthFw", min: 0, max: 20 },
      { key: "totalRound", min: 0, max: 1800 },
      { key: "totalFw", min: 0, max: 260 },
    ]),
  ),
  fmt(
    "10",
    "10",
    "Status of seized timber",
    "protection",
    [
      { key: "stockRound", label: "Opening round", numeric: true },
      { key: "stockSawn", label: "Opening sawn", numeric: true },
      { key: "prevRound", label: "Seized till last month round", numeric: true },
      { key: "prevSawn", label: "Seized till last month sawn", numeric: true },
      { key: "monthRound", label: "This month round", numeric: true },
      { key: "monthSawn", label: "This month sawn", numeric: true },
      { key: "totalRound", label: "Closing round", numeric: true },
      { key: "totalSawn", label: "Closing sawn", numeric: true },
    ],
    simpleOfficeRows([
      { key: "stockRound", min: 0, max: 120 },
      { key: "stockSawn", min: 0, max: 110 },
      { key: "prevRound", min: 0, max: 130 },
      { key: "prevSawn", min: 0, max: 120 },
      { key: "monthRound", min: 0, max: 8 },
      { key: "monthSawn", min: 0, max: 10 },
      { key: "totalRound", min: 0, max: 250 },
      { key: "totalSawn", min: 0, max: 230 },
    ]),
  ),
  fmt(
    "10b",
    "10B",
    "Status of disposal / sale of seized timber",
    "protection",
    [
      { key: "soldRound", label: "Sold round", numeric: true },
      { key: "soldSawn", label: "Sold sawn", numeric: true },
      { key: "monthRound", label: "This month round", numeric: true },
      { key: "monthSawn", label: "This month sawn", numeric: true },
      { key: "totalRound", label: "Total round", numeric: true },
      { key: "totalSawn", label: "Total sawn", numeric: true },
    ],
    simpleOfficeRows([
      { key: "soldRound", min: 0, max: 110 },
      { key: "soldSawn", min: 0, max: 50 },
      { key: "monthRound", min: 0, max: 20 },
      { key: "monthSawn", min: 0, max: 12 },
      { key: "totalRound", min: 0, max: 120 },
      { key: "totalSawn", min: 0, max: 50 },
    ]),
  ),
  fmt(
    "11",
    "11",
    "Status of vehicles seized",
    "protection",
    [
      { key: "prev", label: "Seized upto 31 Mar 2026", numeric: true },
      { key: "current", label: "Seized this year", numeric: true },
      { key: "total", label: "Total", numeric: true },
      { key: "adjudicated", label: "Adjudication completed", numeric: true },
      { key: "pending", label: "Pending adjudication", numeric: true },
      { key: "repeat", label: "Caught more than once", numeric: true },
    ],
    simpleOfficeRows([
      { key: "prev", min: 0, max: 110 },
      { key: "current", min: 0, max: 16 },
      { key: "total", min: 0, max: 120 },
      { key: "adjudicated", min: 0, max: 50 },
      { key: "pending", min: 0, max: 70 },
      { key: "repeat", min: 0, max: 2 },
    ]),
  ),
  fmt(
    "11a",
    "11A",
    "Status of seized sawmill",
    "protection",
    [
      { key: "sawmill", label: "Sawmill", numeric: true },
      { key: "generator", label: "Generator", numeric: true },
      { key: "chainsaw", label: "Power chain saw", numeric: true },
      { key: "sand", label: "Sand lifting machine", numeric: true },
      { key: "total", label: "Total", numeric: true },
      { key: "or", label: "OR drawn", numeric: true },
      { key: "pending", label: "OR pending", numeric: true },
    ],
    simpleOfficeRows([
      { key: "sawmill", min: 0, max: 5 },
      { key: "generator", min: 0, max: 5 },
      { key: "chainsaw", min: 0, max: 7 },
      { key: "sand", min: 0, max: 5 },
      { key: "total", min: 0, max: 18 },
      { key: "or", min: 0, max: 6 },
      { key: "pending", min: 0, max: 1 },
    ]),
  ),
  fmt(
    "12",
    "12",
    "Status of offence report drawn",
    "protection",
    [
      { key: "prev", label: "OR upto 31 Mar 2026", numeric: true },
      { key: "current", label: "OR this year", numeric: true },
      { key: "total", label: "Total", numeric: true },
      { key: "dept", label: "Adjudicated departmentally", numeric: true },
      { key: "court", label: "Sent to court", numeric: true },
      { key: "pending", label: "Pending adjudication", numeric: true },
    ],
    simpleOfficeRows([
      { key: "prev", min: 3, max: 220 },
      { key: "current", min: 0, max: 40 },
      { key: "total", min: 4, max: 250 },
      { key: "dept", min: 0, max: 130 },
      { key: "court", min: 0, max: 30 },
      { key: "pending", min: 0, max: 150 },
    ]),
  ),
  fmt(
    "12a",
    "12A",
    "Number of wildlife cases in the district",
    "wildlife",
    [
      { key: "offence", label: "Offence reported", numeric: true },
      { key: "cases", label: "Wildlife cases", numeric: true },
    ],
    simpleOfficeRows([
      { key: "offence", min: 0, max: 23 },
      { key: "cases", min: 0, max: 2 },
    ]),
  ),
  fmt(
    "12b",
    "12B",
    "Details of wildlife cases",
    "wildlife",
    [
      { key: "date", label: "Date of incident" },
      { key: "location", label: "Location / range / beat" },
      { key: "species", label: "Species involved" },
      { key: "brief", label: "Brief of the case" },
      { key: "status", label: "Court / case status" },
    ],
    [
      {
        district: "South",
        office: "Trishna",
        values: {
          date: "17.05.2026",
          location: "Kasari, Trishna under Abhoya WLS",
          species: "Monitor lizard",
          brief: "Monitor lizard seized from Kasari T Junction",
          status: "POR submitted; judicial magistrate",
        },
      },
      {
        district: "South",
        office: "Trishna",
        values: {
          date: "17.05.2026",
          location: "Kasari, Trishna under Abhoya WLS",
          species: "Monitor lizard",
          brief: "Second seizure from the same person",
          status: "POR submitted; judicial magistrate",
        },
      },
      {
        district: "Sepahijala",
        office: "Bishalgarh",
        values: {
          date: "June 2026",
          location: "Bishalgarh",
          species: "Indian flap-shell turtles (5 nos)",
          brief: "Illegal collection",
          status: "NA",
        },
      },
      ...offices()
        .filter((o) => o.office !== "Trishna" && o.office !== "Bishalgarh")
        .map((o) => ({
          district: o.district,
          office: o.office,
          values: {
            date: "—",
            location: "—",
            species: "Nil",
            brief: "Nil",
            status: "Nil",
          },
        })),
    ],
  ),
  fmt(
    "12c",
    "12C",
    "Wildlife awareness campaign in markets and important places",
    "wildlife",
    [
      { key: "range", label: "Range" },
      { key: "date", label: "Date" },
      { key: "location", label: "Location" },
      { key: "activity", label: "Activity" },
      { key: "remarks", label: "Remarks" },
    ],
    [
      {
        district: "North",
        office: "Dharmanagar",
        values: {
          range: "Dharmanagar",
          date: "10.04.2026",
          location: "Elephant Health Camp",
          activity: "Awareness",
          remarks: "—",
        },
      },
      {
        district: "Sepahijala",
        office: "Sonamura",
        values: {
          range: "Melaghar",
          date: "02.02.2026",
          location: "Melaghar range, Rudrasagar Ramsar site",
          activity: "Awareness",
          remarks: "—",
        },
      },
      ...offices()
        .filter((o) => o.office !== "Dharmanagar" && o.office !== "Sonamura")
        .map((o) => ({
          district: o.district,
          office: o.office,
          values: {
            range: o.office,
            date: "Nil",
            location: "Nil",
            activity: "Nil",
            remarks: "Nil return",
          },
        })),
    ],
  ),
  fmt(
    "12d",
    "12D",
    "Expenditure on wildlife related schemes",
    "wildlife",
    [
      { key: "scheme", label: "Scheme / fund source" },
      { key: "available", label: "Fund available (Rs)", numeric: true },
      { key: "spent", label: "Expenditure till month (Rs)", numeric: true },
      { key: "progress", label: "Physical progress" },
      { key: "remarks", label: "Remarks" },
    ],
    offices().map((o, i) => ({
      district: o.district,
      office: o.office,
      values: {
        scheme: i % 2 === 0 ? "State Plan" : "CAMPA (Rev)",
        available: n(i + 4, 0, 170000),
        spent: n(i + 8, 0, 30000),
        progress: i % 3 === 0 ? "Wildlife Week" : "—",
        remarks: "—",
      },
    })),
  ),
  fmt(
    "12e",
    "12E",
    "Action plan on wildlife related issues",
    "wildlife",
    [
      { key: "item", label: "Item" },
      { key: "fund", label: "Fund available", numeric: true },
      { key: "done", label: "Works completed", numeric: true },
      { key: "wip", label: "Works in progress", numeric: true },
      { key: "todo", label: "Works to be undertaken", numeric: true },
    ],
    [
      "Creation of salt licks",
      "Water holes",
      "Combat kits",
      "Awareness programme",
      "Rescue and release",
    ].flatMap((item, i) =>
      offices()
        .map((o, j) => ({
          district: o.district,
          office: o.office,
          values: {
            item,
            fund: n(i + j, 0, 4),
            done: n(i + j + 1, 0, 2),
            wip: n(i + j + 2, 0, 2),
            todo: n(i + j + 3, 0, 3),
          },
        })),
    ),
  ),
  fmt(
    "13",
    "13",
    "Status of outstanding audit para",
    "admin",
    [
      { key: "opening", label: "Outstanding upto 31 Mar 2026", numeric: true },
      { key: "action", label: "Action taken this year", numeric: true },
      { key: "dropped", label: "Para dropped", numeric: true },
      { key: "closing", label: "Outstanding para", numeric: true },
      { key: "remarks", label: "Remarks" },
    ],
    simpleOfficeRows(
      [
        { key: "opening", min: 0, max: 34 },
        { key: "action", min: 0, max: 16 },
        { key: "dropped", min: 0, max: 4 },
        { key: "closing", min: 0, max: 33 },
      ],
      { remarks: "—" },
    ),
  ),
  fmt(
    "14",
    "14",
    "Revenue collection",
    "revenue",
    [
      { key: "produce", label: "Forest produce" },
      { key: "target", label: "Revenue target", numeric: true },
      { key: "upto", label: "Collection upto last month", numeric: true },
      { key: "prev", label: "Corresponding previous year", numeric: true },
    ],
    offices().flatMap((o, i) =>
      ["Timber", "Firewood", "Bamboo", "Sand", "Others"].map((produce, j) => ({
        district: o.district,
        office: o.office,
        values: {
          produce,
          target: n(i + j, 0, 150),
          upto: n(i + j + 2, 0, 40),
          prev: n(i + j + 4, 0, 70),
        },
      })),
    ),
  ),
  fmt(
    "14a",
    "14A",
    "Status of sand mining proposal / plan",
    "revenue",
    [
      { key: "sent", label: "Mining plans sent to FHQ", numeric: true },
      { key: "approved", label: "Approved mining plan / INC", numeric: true },
      { key: "lease", label: "Mining lease agreement signed", numeric: true },
      { key: "cto", label: "CTO received", numeric: true },
      { key: "operated", label: "Quarries operated", numeric: true },
    ],
    simpleOfficeRows([
      { key: "sent", min: 0, max: 46 },
      { key: "approved", min: 0, max: 35 },
      { key: "lease", min: 0, max: 42 },
      { key: "cto", min: 0, max: 36 },
      { key: "operated", min: 0, max: 36 },
    ]),
  ),
  fmt(
    "15",
    "15",
    "Status of inspection of sub-ordinate offices",
    "admin",
    [
      { key: "offices", label: "Offices including SDFO / Range / Beat", numeric: true },
      { key: "done", label: "Offices inspection done", numeric: true },
      { key: "due", label: "Inspection due / pending", numeric: true },
      { key: "names", label: "Offices due" },
    ],
    simpleOfficeRows(
      [
        { key: "offices", min: 6, max: 20 },
        { key: "done", min: 0, max: 14 },
        { key: "due", min: 0, max: 8 },
      ],
      { names: "Pending beats listed in remarks" },
    ),
  ),
  fmt(
    "16",
    "16",
    "Status of submission of personal diaries",
    "admin",
    [
      { key: "incumbent", label: "Incumbent" },
      { key: "upto", label: "Period upto which submitted" },
      { key: "reason", label: "Reason for delayed submission" },
    ],
    offices().map((o, i) => ({
      district: o.district,
      office: o.office,
      values: {
        incumbent: `Demo officer, ${o.office}`,
        upto: i % 4 === 0 ? "31.03.2026" : "15.06.2026",
        reason: i % 4 === 0 ? "Under ADC" : "—",
      },
    })),
  ),
  fmt(
    "17",
    "17",
    "Status of monthly sitting of forest establishment",
    "admin",
    [
      { key: "held", label: "Sitting held (Y/N)" },
      { key: "date", label: "Date of sitting" },
      { key: "attendance", label: "Officers present", numeric: true },
      { key: "pending", label: "Agenda items pending", numeric: true },
      { key: "remarks", label: "Remarks" },
    ],
    simpleOfficeRows(
      [
        { key: "attendance", min: 4, max: 18 },
        { key: "pending", min: 0, max: 6 },
      ],
      { held: "Y", date: "15.06.2026", remarks: "—" },
    ),
  ),
  fmt(
    "18",
    "18",
    "Statement of ledger balance",
    "revenue",
    [
      { key: "amount", label: "Amount (Rs in lakhs)", numeric: true },
      { key: "scheme", label: "Scheme" },
      { key: "reason", label: "Reason" },
      { key: "action", label: "Details of action, if any" },
    ],
    offices().map((o, i) => ({
      district: o.district,
      office: o.office,
      values: {
        amount: n(i + 1, 0, 175),
        scheme: i % 2 === 0 ? "SCATFORM" : "IGDC",
        reason: "Unspent scheme balance",
        action: i % 3 === 0 ? "Refund already sent" : "—",
      },
    })),
  ),
  fmt(
    "19",
    "19",
    "Status of TRC issued for jote land timbers",
    "revenue",
    [
      { key: "issued", label: "TRCs issued 2025-26", numeric: true },
      { key: "prev", label: "Issued upto previous month", numeric: true },
      { key: "month", label: "Issued during the month", numeric: true },
      { key: "total", label: "Total", numeric: true },
      { key: "inspSdfo", label: "Inspections SDFO", numeric: true },
      { key: "inspDfo", label: "Inspections DFO", numeric: true },
    ],
    simpleOfficeRows([
      { key: "issued", min: 0, max: 170 },
      { key: "prev", min: 0, max: 20 },
      { key: "month", min: 0, max: 18 },
      { key: "total", min: 0, max: 38 },
      { key: "inspSdfo", min: 0, max: 21 },
      { key: "inspDfo", min: 0, max: 2 },
    ]),
  ),
  fmt(
    "20",
    "20",
    "Status of jote land tree extraction",
    "revenue",
    [
      { key: "permits", label: "Permits during 2025-26", numeric: true },
      { key: "volume", label: "Volume 2025-26 (cum)", numeric: true },
      { key: "prevPermits", label: "Permits upto previous month", numeric: true },
      { key: "monthPermits", label: "Permits this month", numeric: true },
      { key: "totalVol", label: "Total volume (cum)", numeric: true },
    ],
    simpleOfficeRows([
      { key: "permits", min: 0, max: 250 },
      { key: "volume", min: 0, max: 5000 },
      { key: "prevPermits", min: 0, max: 50 },
      { key: "monthPermits", min: 0, max: 20 },
      { key: "totalVol", min: 0, max: 2000 },
    ]),
  ),
  fmt(
    "21",
    "21",
    "Jote land tree extraction up to five trees",
    "revenue",
    [
      { key: "prevYear", label: "Permits issued 2025-26", numeric: true },
      { key: "prevMonth", label: "Issued upto previous month", numeric: true },
      { key: "month", label: "Issued this month", numeric: true },
      { key: "total", label: "Total permits", numeric: true },
      { key: "trees", label: "No. of trees", numeric: true },
      { key: "volume", label: "Volume (cum)", numeric: true },
    ],
    simpleOfficeRows([
      { key: "prevYear", min: 0, max: 140 },
      { key: "prevMonth", min: 0, max: 16 },
      { key: "month", min: 0, max: 8 },
      { key: "total", min: 0, max: 24 },
      { key: "trees", min: 0, max: 70 },
      { key: "volume", min: 0, max: 240 },
    ]),
  ),
  fmt(
    "22",
    "22",
    "FDA wise JFMCs / EDCs information",
    "schemes",
    [
      { key: "jfmcPrev", label: "JFMCs / EDCs upto previous month", numeric: true },
      { key: "area", label: "Project area (ha)", numeric: true },
      { key: "fundPrev", label: "Revolving fund previous (Rs lakh)", numeric: true },
      { key: "fundMonth", label: "Fund during the month", numeric: true },
      { key: "gbm", label: "GBM", numeric: true },
      { key: "ebm", label: "EBM", numeric: true },
      { key: "formed", label: "New JFMCs / EDCs", numeric: true },
    ],
    simpleOfficeRows([
      { key: "jfmcPrev", min: 2, max: 130 },
      { key: "area", min: 1000, max: 25000 },
      { key: "fundPrev", min: 0, max: 160 },
      { key: "fundMonth", min: 0, max: 80 },
      { key: "gbm", min: 0, max: 80 },
      { key: "ebm", min: 0, max: 220 },
      { key: "formed", min: 0, max: 3 },
    ]),
  ),
  fmt(
    "23",
    "23",
    "Status of fodder cultivation",
    "nursery",
    [
      { key: "area", label: "Area (ha)", numeric: true },
      { key: "spent", label: "Amount spent (lakh)", numeric: true },
      { key: "fodder", label: "Kg of fodder used locally", numeric: true },
      { key: "sold", label: "Kg of fodder sold", numeric: true },
      { key: "income", label: "Amount realised (Rs)", numeric: true },
    ],
    simpleOfficeRows([
      { key: "area", min: 0, max: 5 },
      { key: "spent", min: 0, max: 2.8 },
      { key: "fodder", min: 0, max: 2600 },
      { key: "sold", min: 0, max: 2600 },
      { key: "income", min: 0, max: 4200 },
    ]),
  ),
  fmt(
    "24a",
    "24A",
    "Status of distribution of PBR",
    "admin",
    [
      { key: "block", label: "Block" },
      { key: "pbrDate", label: "Date of submission to BMC" },
      { key: "gp", label: "GPs / VCs" },
      { key: "villageDate", label: "Village level BMC date" },
    ],
    [
      {
        district: "North",
        office: "Kanchanpur / Dharmanagar",
        values: {
          block: "Laljuri RD",
          pbrDate: "04/01/2020",
          gp: "13",
          villageDate: "29.09.2020",
        },
      },
      {
        district: "North",
        office: "Kanchanpur / Dharmanagar",
        values: {
          block: "Dasda RD",
          pbrDate: "04/01/2020",
          gp: "20",
          villageDate: "29.09.2020",
        },
      },
      {
        district: "Unakoti",
        office: "Kumarghat",
        values: {
          block: "Kumarghat MC",
          pbrDate: "09.01.2020",
          gp: "BMC / VC listed",
          villageDate: "29/12/2020",
        },
      },
    ],
  ),
  fmt(
    "24b",
    "24B",
    "Status of ABS fund collected",
    "revenue",
    [
      { key: "range", label: "Range & Beat" },
      { key: "resource", label: "Bio resource" },
      { key: "bmc", label: "BMC" },
      { key: "bmcAmt", label: "2% for BMCs (Rs)", numeric: true },
      { key: "tbbAmt", label: "1% for TBB (Rs)", numeric: true },
    ],
    [
      {
        district: "North",
        office: "Dharmanagar",
        values: {
          range: "Damcherra Beat, Damcherra Range",
          resource: "Broom Grass",
          bmc: "Khedacherra",
          bmcAmt: 0,
          tbbAmt: 0,
        },
      },
      {
        district: "North",
        office: "Kanchanpur",
        values: {
          range: "Laxmipur Range, Anandabazar Beat",
          resource: "Giloy",
          bmc: "—",
          bmcAmt: 0,
          tbbAmt: 0,
        },
      },
    ],
  ),
  fmt(
    "25",
    "25",
    "Status of illegal sand mining",
    "protection",
    [
      { key: "pendingOr", label: "OR pending against illegal sand", numeric: true },
      { key: "cases", label: "Illegal sand mining cases", numeric: true },
      { key: "drawn", label: "OR drawn", numeric: true },
      { key: "dept", label: "Adjudicated departmentally", numeric: true },
      { key: "court", label: "OR sent to court", numeric: true },
      { key: "pending", label: "OR pending", numeric: true },
    ],
    simpleOfficeRows([
      { key: "pendingOr", min: 0, max: 17 },
      { key: "cases", min: 0, max: 16 },
      { key: "drawn", min: 0, max: 16 },
      { key: "dept", min: 0, max: 10 },
      { key: "court", min: 0, max: 1 },
      { key: "pending", min: 0, max: 6 },
    ]),
  ),
  fmt(
    "26",
    "26",
    "Progress of work under MGNREGA scheme",
    "schemes",
    [
      { key: "work", label: "Type of work" },
      { key: "phyTarget", label: "Physical target", numeric: true },
      { key: "phyAch", label: "Physical achievement", numeric: true },
      { key: "finTarget", label: "Financial target (lakh)", numeric: true },
      { key: "finAch", label: "Financial achievement (lakh)", numeric: true },
    ],
    offices().flatMap((o, i) =>
      ["Nursery (lakh)", "Roadside (km)", "Agro-forest (ha)", "Check dam", "Plantation (ha)"].map(
        (work, j) => ({
          district: o.district,
          office: o.office,
          values: {
            work,
            phyTarget: n(i + j, 0, 50),
            phyAch: n(i + j + 2, 0, 10),
            finTarget: n(i + j + 3, 0, 20),
            finAch: n(i + j + 4, 0, 6),
          },
        }),
      ),
    ),
  ),
  fmt(
    "27",
    "27",
    "Asset account on physical flows of mineral (sand mining)",
    "revenue",
    [
      { key: "mineral", label: "Minor mineral" },
      { key: "govt", label: "Govt. sector extraction", numeric: true },
      { key: "private", label: "Private sector extraction", numeric: true },
      { key: "total", label: "Total extraction", numeric: true },
      { key: "revenue", label: "Revenue collected (Rs)", numeric: true },
    ],
    offices().map((o, i) => ({
      district: o.district,
      office: o.office,
      values: {
        mineral: "Sand",
        govt: 0,
        private: n(i + 2, 0, 560000),
        total: n(i + 2, 0, 560000),
        revenue: n(i + 5, 0, 4000000),
      },
    })),
  ),
  fmt(
    "28",
    "28",
    "Forest fire incident",
    "protection",
    [
      { key: "range", label: "Range" },
      { key: "beat", label: "Beat" },
      { key: "gps", label: "Location / GPS" },
      { key: "cause", label: "Probable cause" },
      { key: "type", label: "Type of fire" },
      { key: "area", label: "Area affected (ha)", numeric: true },
      { key: "loss", label: "Estimated loss (Rs)", numeric: true },
    ],
    [
      {
        district: "Unakoti",
        office: "Kumarghat",
        values: {
          range: "Pechardhar",
          beat: "Andercherra",
          gps: "N 24.35 / E 92.11",
          cause: "Jhum cultivation",
          type: "Man made",
          area: 0.8,
          loss: 0,
        },
      },
      ...offices()
        .filter((o) => o.office !== "Kumarghat")
        .map((o) => ({
          district: o.district,
          office: o.office,
          values: {
            range: o.office,
            beat: "Nil",
            gps: "Nil",
            cause: "Nil",
            type: "Nil",
            area: 0,
            loss: 0,
          },
        })),
    ],
  ),
  fmt(
    "29",
    "29",
    "Status of cannabis / ganja cultivation and recovered forest land",
    "protection",
    [
      { key: "spots", label: "Spots detected", numeric: true },
      { key: "saplings", label: "Nursery saplings destroyed", numeric: true },
      { key: "plants", label: "Plants destroyed", numeric: true },
      { key: "dry", label: "Dry cannabis seized (kg)", numeric: true },
      { key: "area", label: "Area recovered (ha)", numeric: true },
    ],
    simpleOfficeRows([
      { key: "spots", min: 0, max: 4 },
      { key: "saplings", min: 0, max: 100000 },
      { key: "plants", min: 0, max: 4500 },
      { key: "dry", min: 0, max: 3 },
      { key: "area", min: 0, max: 3 },
    ]),
  ),
  fmt(
    "29a",
    "29A",
    "Joint operation to prevent timber smuggling and ganja smuggling",
    "protection",
    [
      { key: "agency", label: "Agency" },
      { key: "ops", label: "Joint operations", numeric: true },
      { key: "timber", label: "Timber seized (cum)", numeric: true },
      { key: "vehicle", label: "Vehicle seized", numeric: true },
      { key: "ganja", label: "Ganja seized (kg)", numeric: true },
    ],
    [
      {
        district: "Sepahijala",
        office: "Bishalgarh",
        values: {
          agency: "CRPF, BSF, TSR, Police, Forest",
          ops: 1,
          timber: 1.186,
          vehicle: 0,
          ganja: 0,
        },
      },
      {
        district: "Sepahijala",
        office: "Sonamura",
        values: {
          agency: "Assam Rifles",
          ops: 1,
          timber: 0,
          vehicle: 1,
          ganja: 0,
        },
      },
      ...offices()
        .filter((o) => o.office !== "Bishalgarh" && o.office !== "Sonamura")
        .map((o) => ({
          district: o.district,
          office: o.office,
          values: {
            agency: "Nil",
            ops: 0,
            timber: 0,
            vehicle: 0,
            ganja: 0,
          },
        })),
    ],
  ),
  fmt(
    "29b",
    "29B",
    "GPS coordination / location of illegal ganja cultivation",
    "protection",
    [
      { key: "range", label: "Range" },
      { key: "beat", label: "Beat" },
      { key: "spot", label: "Spot / location" },
      { key: "gps", label: "GPS coordinates" },
    ],
    [
      {
        district: "Sepahijala",
        office: "Bishalgarh",
        values: {
          range: "Bishalgarh",
          beat: "Kamthana",
          spot: "Kamalasagar near Urangpara",
          gps: "N 23.72 / E 91.16",
        },
      },
      {
        district: "Sepahijala",
        office: "Bishalgarh",
        values: {
          range: "Charilam",
          beat: "Charilam",
          spot: "Bangsibari",
          gps: "23.593565 / 91.232464",
        },
      },
      ...DISTRICTS.filter((d) => d.name !== "Sepahijala").map((d) => ({
        district: d.name,
        office: d.subdivisions[0].name,
        values: { range: "Nil", beat: "Nil", spot: "Nil", gps: "N/A" },
      })),
    ],
  ),
  fmt(
    "tr-1",
    "T1",
    "Training programmes and participation",
    "training",
    [
      { key: "programme", label: "Programme" },
      { key: "days", label: "Days", numeric: true },
      { key: "male", label: "Male participants", numeric: true },
      { key: "female", label: "Female participants", numeric: true },
      { key: "status", label: "Progress" },
    ],
    offices().map((o, i) => ({
      district: o.district,
      office: o.office,
      values: {
        programme: i % 2 === 0 ? "Beat officer refresher" : "Nursery technique workshop",
        days: 2 + (i % 3),
        male: 8 + i,
        female: 3 + (i % 5),
        status: i % 3 === 0 ? "Completed" : "Scheduled",
      },
    })),
  ),
  fmt(
    "pk-1",
    "P1",
    "Park-wise visitor statistics and entry fee",
    "parks",
    [
      { key: "park", label: "Park / garden" },
      { key: "visitors", label: "Visitors", numeric: true },
      { key: "students", label: "Student visitors", numeric: true },
      { key: "fee", label: "Entry fee collected (Rs)", numeric: true },
    ],
    [
      { district: "North", office: "Dharmanagar", values: { park: "Rowa Wildlife Sanctuary gate", visitors: 2460, students: 310, fee: 24600 } },
      { district: "Unakoti", office: "Kailashahar", values: { park: "Unakoti heritage garden", visitors: 5120, students: 640, fee: 51200 } },
      { district: "Dhalai", office: "Ambassa", values: { park: "Ambassa eco-park", visitors: 1640, students: 210, fee: 16400 } },
      { district: "Khowai", office: "Teliamura", values: { park: "Teliamura town park", visitors: 980, students: 140, fee: 9800 } },
      { district: "West", office: "Sadar", values: { park: "Heritage Park, Agartala", visitors: 18420, students: 1260, fee: 276300 } },
      { district: "Sepahijala", office: "Bishalgarh", values: { park: "Sepahijala Zoological Park", visitors: 22110, students: 2040, fee: 442200 } },
      { district: "Gomati", office: "Udaipur", values: { park: "Udaipur lake garden", visitors: 7340, students: 890, fee: 73400 } },
      { district: "South", office: "Trishna", values: { park: "Trishna WLS interpretation centre", visitors: 3180, students: 420, fee: 31800 } },
    ],
  ),
];

export const COVER_IMAGE_OPTIONS = [
  { label: "Forest Path", value: "/images/path.jpg" },
  { label: "Bamboo Grove", value: "/images/bamboo.jpg" },
  { label: "River Stream", value: "/images/river.jpg" },
  { label: "Canopy View", value: "/images/canopy.jpg" },
  { label: "Misty Hills", value: "/images/mist.jpg" },
  { label: "Aerial Reserve", value: "/images/aerial.jpg" },
] as const;

export function slugifyKey(input: string, fallback = "item"): string {
  const clean = input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48);
  return clean || `${fallback}-${Date.now().toString(36)}`;
}

export const INITIAL_MODULES: ModuleDefinition[] = [
  {
    id: "plantation",
    name: "Plantation Management",
    blurb: "Misc, AR/ANR, agroforestry, roadside, riverbank and bamboo plantations.",
    focus: "Area achievement & survival",
    tagline: "Physical targets, survival resurveys & scheme-wise area tracking",
    image: "/images/path.jpg",
    accentKey: "emerald",
    iconKey: "sprout",
    checklist: [
      "Attach geo-tagged plantation boundary polygons (.kml / .pdf) for new blocks.",
      "Verify seedling utilisation against Format 5/6 nursery issue registers.",
      "Record monsoon recess remarks wherever achievement is 0 Ha.",
    ],
  },
  {
    id: "nursery",
    name: "Nursery Management",
    blurb: "Polybag, bamboo and DCPN nurseries, stock, utilisation and fodder.",
    focus: "Seedling stock & dispatch",
    tagline: "Polybag seedling stock, DCPN raising & species-wise inventory",
    image: "/images/bamboo.jpg",
    accentKey: "lime",
    iconKey: "tree-pine",
    checklist: [
      "Reconcile closing polybag balance with plantation indent receipts.",
      "Separate bamboo culm/rhizome stock (Format 6) from misc species (Format 5).",
      "Flag mortality above 10% in remarks for Range Officer inspection.",
    ],
  },
  {
    id: "smc",
    name: "Soil & Moisture Conservation",
    blurb: "Check dams and fishery-linked economic benefits.",
    focus: "Watershed structures",
    tagline: "Checkdams, contour trenches, gabion structures & fishery linkage",
    image: "/images/river.jpg",
    accentKey: "sky",
    iconKey: "droplets",
    checklist: [
      "Upload pre-work and post-completion photographs for every checkdam.",
      "Log SHG / JFMC beneficiary count for fishery-linked structures (Format 8A).",
      "Ensure MGNREGA convergence mandays match block registers.",
    ],
  },
  {
    id: "protection",
    name: "Forest Protection",
    blurb: "Seized timber, vehicles, sawmills, offence reports, fire and border operations.",
    focus: "Offences & patrolling",
    tagline: "Forest offence cases, seizures, compounding & beat patrolling",
    image: "/images/canopy.jpg",
    accentKey: "amber",
    iconKey: "shield-alert",
    checklist: [
      "Enter exact POR / OR numbers and seizure memo dates.",
      "Cross-check timber volume seized (cum) with depot custody receipts.",
      "Submit Nil return explicitly if a Beat recorded zero offences.",
    ],
  },
  {
    id: "wildlife",
    name: "Wildlife Management",
    blurb: "Wildlife cases, awareness campaigns, scheme spend and action plans.",
    focus: "Rescue & conflict mitigation",
    tagline: "Rescue & release operations, conflict mitigation & ex-gratia",
    image: "/images/mist.jpg",
    accentKey: "violet",
    iconKey: "paw-print",
    checklist: [
      "Attach veterinary fitness certificate for rehabilitated wildlife.",
      "Verify GPS coordinates of human-wildlife conflict incidents.",
      "Include pending ex-gratia claim ageing beyond 30 days.",
    ],
  },
  {
    id: "revenue",
    name: "Revenue Management",
    blurb: "Revenue collection, ledgers, TRC, jote-land extraction and sand accounts.",
    focus: "Royalty & transit",
    tagline: "Timber & NTFP royalty, transit passes & departmental receipts",
    image: "/images/aerial.jpg",
    accentKey: "yellow",
    iconKey: "indian-rupee",
    checklist: [
      "Reconcile treasury challan numbers with Beat & Range cashbooks.",
      "Separate bamboo, fuelwood, and minor forest produce revenue heads.",
      "Attach cancelled transit pass serials in remarks.",
    ],
  },
  {
    id: "training",
    name: "Training & Capacity Building",
    blurb: "Programmes, participant details and gender-wise attendance.",
    focus: "Capacity building",
    tagline: "Capacity building, Beat refreshers & Forest Academy schedules",
    image: "/images/path.jpg",
    accentKey: "indigo",
    iconKey: "graduation-cap",
    checklist: [
      "Report male and female participant counts separately.",
      "Attach attendance sheet PDF for Academy and Division workshops.",
      "Mark postponed batches as Scheduled with revised dates.",
    ],
  },
  {
    id: "parks",
    name: "Parks & Gardens",
    blurb: "Visitor statistics, categories and entry-fee collection.",
    focus: "Visitors & gate revenue",
    tagline: "Eco-parks, botanical gardens, visitor footfall & gate receipts",
    image: "/images/aerial.jpg",
    accentKey: "teal",
    iconKey: "compass",
    checklist: [
      "Match ticket counter summaries with bank deposit slips.",
      "Report student group concessions separately from adult entries.",
      "Note any temporary sanctuary closures in monthly remarks.",
    ],
  },
  {
    id: "schemes",
    name: "Projects & Schemes",
    blurb: "IGDC, SCATFORM, CREFLAT, JFMC/EDC, MGNREGA and related initiatives.",
    focus: "Central & aided projects",
    tagline: "Externally aided & central schemes across physical/financial heads",
    image: "/images/mist.jpg",
    accentKey: "blue",
    iconKey: "layers",
    checklist: [
      "Ensure scheme codes match State HQ sanction orders.",
      "Separate IGDC-CREFLAT four-tier works from general IGDC rows.",
      "Flag unspent balance carry-forwards before quarter close.",
    ],
  },
  {
    id: "admin",
    name: "Administration",
    blurb: "Audit paras, inspections, personal diaries and biodiversity registers.",
    focus: "Establishment & sitting",
    tagline: "Establishment strength, monthly sitting compliance & Format 17",
    image: "/images/canopy.jpg",
    accentKey: "slate",
    iconKey: "building-2",
    checklist: [
      "Confirm Beat & Range officer incumbency before monthly close.",
      "Format 17 remains reserved until the scanned sheet is supplied.",
      "Review returned submissions 48 hours prior to State sitting.",
    ],
  },
];

export const MODULES: {
  id: ModuleId;
  name: string;
  blurb: string;
  image: string;
  accentKey?: ModuleAccentKey;
  iconKey?: ModuleIconKey;
}[] = INITIAL_MODULES.map(({ id, name, blurb, image, accentKey, iconKey }) => ({
  id,
  name,
  blurb,
  image,
  accentKey,
  iconKey,
}));

export function formatsFor(module: ModuleId) {
  return FORMATS.filter((f) => f.module === module);
}

export function getFormat(id: string) {
  return FORMATS.find((f) => f.id === id);
}

export function getModule(id: string) {
  return INITIAL_MODULES.find((m) => m.id === id);
}
