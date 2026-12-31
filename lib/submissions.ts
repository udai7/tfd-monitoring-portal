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

const PENDING_LEVELS: Role[] = ["range", "sdfo", "dfo", "pccf"];

function currentLevelFor(status: SubmissionStatus, index: number): Role | "done" {
  if (status === "not_submitted" || status === "draft" || status === "returned") return "beat";
  if (status === "approved") return "done";
  if (status === "nil") return PENDING_LEVELS[index % PENDING_LEVELS.length];
  if (status === "resubmitted") return index % 2 === 0 ? "sdfo" : "dfo";
  return PENDING_LEVELS[index % PENDING_LEVELS.length];
}

export const SUBMISSIONS: Submission[] = FORMATS.filter((f) => !f.missing)
  .slice(0, 28)
  .map((format, i) => {
    const status = STATUSES[i % STATUSES.length];
    const office = i % 2 === 0 ? "Kanchanpur" : "Dharmanagar";
    return {
      id: `sub-${format.id}`,
      formatId: format.id,
      office,
      district: "North",
      period: "June 2026",
      status,
      currentLevel: currentLevelFor(status, i),
      updatedAt: `2026-06-${String((i % 27) + 1).padStart(2, "0")} 16:40`,
      trail: [
        {
          role: "Beat",
          officer: "Demo Beat Officer",
          action: status === "nil" ? "Submitted nil return" : "Submitted return",
          remarks: status === "nil" ? "No activity this month" : "Figures entered from field registers",
          at: "2026-06-04 11:12",
        },
        ...(status === "returned"
          ? [
              {
                role: "Range Officer",
                officer: "Demo Range Officer",
                action: "Returned for correction",
                remarks: "Seedling utilisation does not match nursery issue register",
                at: "2026-06-06 09:40",
              },
            ]
          : []),
        ...(status === "approved" || status === "resubmitted"
          ? [
              {
                role: "Range Officer",
                officer: "Demo Range Officer",
                action: "Cleared",
                remarks: "Checked against beat registers",
                at: "2026-06-07 15:05",
              },
            ]
          : []),
        ...(status === "approved"
          ? [
              {
                role: "SDFO",
                officer: "Demo SDFO",
                action: "Cleared",
                remarks: "Subdivision totals verified",
                at: "2026-06-09 12:18",
              },
              {
                role: "DFO",
                officer: "Demo DFO",
                action: "Cleared",
                remarks: "District compilation accepted",
                at: "2026-06-11 17:02",
              },
              {
                role: "PCCF",
                officer: "Demo PCCF",
                action: "Finally approved",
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
    title: "June plantation return awaiting Range clearance",
    body: "Kanchanpur Beat submitted Format 1. Range Officer action is pending.",
    at: "Today, 09:14",
    unread: true,
    href: "/app/approvals",
  },
  {
    id: "n2",
    title: "Nursery return returned for correction",
    body: "Format 5 seedling utilisation was sent back to Laxmipur Beat.",
    at: "Yesterday, 17:42",
    unread: true,
    href: "/app/formats/5",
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
    title: "JICA-SCATFORM nursery figures verified",
    body: "SDFO Sepahijala cleared Format 4A forward to DFO desk.",
    at: "09 Jun 2026",
    unread: true,
    href: "/app/approvals",
  },
  {
    id: "n6",
    title: "KML boundary overlay uploaded",
    body: "Kanchanpur Beat attached resurvey polygon for AR Misc plantation.",
    at: "08 Jun 2026",
    unread: false,
    href: "/app/documents",
  },
  {
    id: "n7",
    title: "Soil & moisture conservation return approved",
    body: "Format 8A for Ambassa Range received final state clearance.",
    at: "06 Jun 2026",
    unread: false,
    href: "/app/formats/8a",
  },
  {
    id: "n8",
    title: "Protection squad offence register updated",
    body: "Udaipur Range filed supporting extract for May–June cycle.",
    at: "04 Jun 2026",
    unread: false,
    href: "/app/documents",
  },
];

export function submissionsFor(user: User) {
  if (user.role === "pccf") return SUBMISSIONS;
  if (user.role === "dfo") return SUBMISSIONS.filter((s) => s.district === user.district);
  return SUBMISSIONS.filter((s) => s.district === user.district);
}

export function pendingFor(user: User) {
  const list = submissionsFor(user);
  if (user.role === "beat") {
    return list.filter((s) => s.status === "returned" || s.status === "draft" || s.status === "not_submitted");
  }
  return list.filter((s) => s.currentLevel === user.role && (s.status === "pending" || s.status === "resubmitted" || s.status === "nil"));
}

export function statusLabel(status: SubmissionStatus) {
  switch (status) {
    case "not_submitted":
      return "Not submitted";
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
