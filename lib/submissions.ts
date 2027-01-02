import { FORMATS } from "./formats";
import type { Notice, Role, Submission, SubmissionStatus, User } from "./types";

const STATUSES: SubmissionStatus[] = [
  "pending",
  "returned",
  "resubmitted",
  "nil",
  "approved",
  "not_submitted",
  "draft",
];

/** Sequential review tiers after Beat submission: Range → DFO → SDFO → State (PCCF). */
const PENDING_LEVELS: Role[] = ["range", "dfo", "sdfo", "pccf"];

function currentLevelFor(status: SubmissionStatus, index: number): Role | "done" {
  if (status === "not_submitted" || status === "draft" || status === "returned") {
    return "beat";
  }
  if (status === "approved") return "done";
  if (status === "nil") return PENDING_LEVELS[index % PENDING_LEVELS.length]!;
  if (status === "resubmitted") return index % 2 === 0 ? "dfo" : "sdfo";
  return PENDING_LEVELS[index % PENDING_LEVELS.length]!;
}

const FORMAT_SCHEME_MAP: Record<
  string,
  { schemeId: string; schemeCode: string; schemeName: string }
> = {
  "1": {
    schemeId: "igdc",
    schemeCode: "IGDC",
    schemeName: "IGDC Plantation & Restoration",
  },
  "2": {
    schemeId: "jica-scatform",
    schemeCode: "JICA-SCATFORM",
    schemeName: "JICA-SCATFORM",
  },
  "4": {
    schemeId: "igdc-creflat",
    schemeCode: "IGDC-CREFLAT",
    schemeName: "IGDC-CREFLAT",
  },
  "5": {
    schemeId: "igdc",
    schemeCode: "IGDC",
    schemeName: "IGDC Plantation & Restoration",
  },
  "7": {
    schemeId: "jica-scatform",
    schemeCode: "JICA-SCATFORM",
    schemeName: "JICA-SCATFORM",
  },
  "8a": {
    schemeId: "jica-scatform",
    schemeCode: "JICA-SCATFORM",
    schemeName: "JICA-SCATFORM",
  },
  "22": {
    schemeId: "tfr",
    schemeCode: "TFR",
    schemeName: "Tripura Forest Research",
  },
  "tr-1": {
    schemeId: "tsfa",
    schemeCode: "TSFA",
    schemeName: "Tripura State Forest Academy",
  },
};

export const SUBMISSIONS: Submission[] = FORMATS.filter((f) => !f.missing)
  .slice(0, 20)
  .map((format, i) => {
    const status = STATUSES[i % STATUSES.length]!;
    const office = i % 2 === 0 ? "Laxmipur Beat" : "Kanchanpur";
    const scheme = FORMAT_SCHEME_MAP[format.id];
    const sampleRow = format.rows[0];
    const sampleRecord: Record<string, string> | undefined = sampleRow
      ? Object.fromEntries(
          format.columns.map((c) => [c.key, String(sampleRow.values[c.key] ?? "")]),
        )
      : undefined;

    return {
      id: `sub-${format.id}`,
      formatId: format.id,
      moduleId: format.module,
      schemeId: scheme?.schemeId,
      schemeCode: scheme?.schemeCode,
      schemeName: scheme?.schemeName,
      rowsData:
        status === "not_submitted" || !sampleRecord ? undefined : [sampleRecord],
      office,
      district: "North",
      period: "June 2026",
      status,
      currentLevel: currentLevelFor(status, i),
      updatedAt: `2026-06-${String((i % 27) + 1).padStart(2, "0")} 16:40`,
      trail: [
        ...(scheme
          ? [
              {
                role: "State (PCCF)",
                officer: "Demo State Officer (PCCF)",
                action: "Scheme published & assigned",
                remarks: `Dispatched under ${scheme.schemeCode} to ${office}`,
                at: "2026-06-01 10:00",
              },
            ]
          : []),
        ...(status === "not_submitted"
          ? []
          : [
              {
                role: "Beat",
                officer: "Demo Beat Officer",
                action:
                  status === "nil" ? "Submitted nil return" : "Submitted return",
                remarks:
                  status === "nil"
                    ? "No activity this month"
                    : "Figures entered from field registers",
                at: "2026-06-04 11:12",
              },
            ]),
        ...(status === "returned"
          ? [
              {
                role: "Range Officer",
                officer: "Demo Range Officer",
                action: "Returned for correction",
                remarks:
                  "Seedling utilisation does not match nursery issue register",
                at: "2026-06-06 09:40",
              },
            ]
          : []),
        ...(status === "approved" || status === "resubmitted"
          ? [
              {
                role: "Range Officer",
                officer: "Demo Range Officer",
                action: "Verified & forwarded to DFO",
                remarks: "Checked against beat registers",
                at: "2026-06-07 15:05",
              },
            ]
          : []),
        ...(status === "approved"
          ? [
              {
                role: "DFO",
                officer: "Demo DFO",
                action: "Accepted & forwarded to SDFO",
                remarks: "District compilation accepted",
                at: "2026-06-09 12:18",
              },
              {
                role: "SDFO",
                officer: "Demo SDFO",
                action: "Verified & forwarded to State",
                remarks: "Subdivision totals verified",
                at: "2026-06-11 17:02",
              },
              {
                role: "State (PCCF)",
                officer: "Demo State Officer (PCCF)",
                action: "Finally approved at State level",
                remarks: "State return locked",
                at: "2026-06-14 10:22",
              },
            ]
          : []),
      ],
    };
  });

export const NOTICES: Notice[] = [
  {
    id: "n1",
    title: "IGDC Format 1 awaiting Range verification",
    body: "Laxmipur Beat submitted plantation return under IGDC. Range Officer action is pending before forwarding to DFO.",
    at: "Today, 09:14",
    unread: true,
    href: "/app/approvals",
    targetRole: "range",
    schemeId: "igdc",
  },
  {
    id: "n2",
    title: "JICA-SCATFORM Format 2 returned to Beat",
    body: "Agro-forestry entry was sent back to Laxmipur Beat for seedling reconciliation.",
    at: "Yesterday, 17:42",
    unread: true,
    href: "/app/formats/2/entry?submissionId=sub-2",
    targetRole: "beat",
    schemeId: "jica-scatform",
  },
  {
    id: "n3",
    title: "Nil return recorded for wildlife awareness",
    body: "Khowai subdivision filed a nil return for Format 12C.",
    at: "12 Jun 2026",
    unread: false,
    href: "/app/formats/12c",
  },
  {
    id: "n4",
    title: "Monthly sitting pack is ready",
    body: "District compilation for North is available in Reports.",
    at: "10 Jun 2026",
    unread: false,
    href: "/app/reports",
  },
  {
    id: "n5",
    title: "IGDC nursery figures verified by DFO",
    body: "DFO North accepted Format 5 and forwarded it to SDFO desk.",
    at: "09 Jun 2026",
    unread: true,
    href: "/app/approvals",
    targetRole: "sdfo",
    schemeId: "igdc",
  },
  {
    id: "n6",
    title: "KML boundary overlay uploaded",
    body: "Kanchanpur Beat attached resurvey polygon for AR Misc plantation.",
    at: "08 Jun 2026",
    unread: false,
    href: "/app/documents",
  },
];

export function submissionsFor(user: User) {
  if (user.role === "pccf") return SUBMISSIONS;
  return SUBMISSIONS.filter((s) => s.district === user.district);
}

export function pendingFor(user: User) {
  const list = submissionsFor(user);
  if (user.role === "beat") {
    return list.filter(
      (s) =>
        s.currentLevel === "beat" &&
        (s.status === "returned" ||
          s.status === "draft" ||
          s.status === "not_submitted"),
    );
  }
  return list.filter(
    (s) =>
      s.currentLevel === user.role &&
      (s.status === "pending" ||
        s.status === "resubmitted" ||
        s.status === "nil"),
  );
}

export function statusLabel(status: SubmissionStatus) {
  switch (status) {
    case "not_submitted":
      return "Awaiting entry";
    case "draft":
      return "Draft";
    case "pending":
      return "Pending";
    case "returned":
      return "Returned";
    case "resubmitted":
      return "Resubmitted";
    case "nil":
      return "Nil return";
    case "approved":
      return "Approved";
    case "rejected":
      return "Rejected";
  }
}
