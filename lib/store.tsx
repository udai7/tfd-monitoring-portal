"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { DOCUMENTS } from "./docs";
import { DEMO_USERS } from "./hierarchy";
import { SCHEME_PROJECTS, type SchemeProject } from "./schemes-data";
import { SUBMISSIONS } from "./submissions";
import type {
  AuditLogEntry,
  DocItem,
  FormatEntryDraft,
  NotificationPrefs,
  Role,
  Submission,
  SubmissionStatus,
  TrailStep,
  User,
} from "./types";

const STORAGE_KEY = "tfd-portal-store-v1";

export const CLEARANCE_CHAIN: Role[] = ["beat", "range", "sdfo", "dfo", "pccf"];

type PortalState = {
  submissions: Submission[];
  documents: DocItem[];
  entries: FormatEntryDraft[];
  schemes: SchemeProject[];
  users: User[];
  auditLog: AuditLogEntry[];
  notificationPrefs: NotificationPrefs;
};

const defaultState = (): PortalState => ({
  submissions: SUBMISSIONS,
  documents: DOCUMENTS.map((d) => ({
    ...d,
    district: d.office.includes("HQ") ? "State" : d.office.split(" ")[0],
    year: "2026",
    month: "June",
    module: "plantation",
    previewText: `Preview placeholder for ${d.name}. In production this opens the indexed file.`,
  })),
  entries: [],
  schemes: SCHEME_PROJECTS,
  users: DEMO_USERS,
  auditLog: [],
  notificationPrefs: {
    email: true,
    sms: false,
    deadlineReminders: true,
    approvalAlerts: true,
  },
});

function loadState(): PortalState {
  if (typeof window === "undefined") return defaultState();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultState();
    const parsed = JSON.parse(raw) as PortalState;
    return { ...defaultState(), ...parsed, submissions: parsed.submissions ?? SUBMISSIONS };
  } catch {
    return defaultState();
  }
}

function nextLevel(role: Role): Role | "done" {
  const i = CLEARANCE_CHAIN.indexOf(role);
  if (i < 0 || i === CLEARANCE_CHAIN.length - 1) return "done";
  return CLEARANCE_CHAIN[i + 1]!;
}

function pushAudit(
  log: AuditLogEntry[],
  entry: Omit<AuditLogEntry, "id" | "at">,
): AuditLogEntry[] {
  return [
    {
      id: `audit-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      at: new Date().toISOString(),
      ...entry,
    },
    ...log,
  ].slice(0, 200);
}

type PortalContextValue = PortalState & {
  submissionsForUser: (user: User) => Submission[];
  pendingForUser: (user: User) => Submission[];
  clearSubmission: (id: string, actor: User, remarks: string) => void;
  returnSubmission: (id: string, actor: User, remarks: string) => void;
  rejectSubmission: (id: string, actor: User, remarks: string) => void;
  resubmitSubmission: (id: string, actor: User, remarks: string) => void;
  saveEntryDraft: (draft: Omit<FormatEntryDraft, "id" | "updatedAt" | "status">) => string;
  submitEntry: (draftId: string, actor: User) => void;
  uploadDocument: (doc: Omit<DocItem, "id">) => void;
  updateScheme: (id: string, patch: Partial<SchemeProject>) => void;
  updateUser: (id: string, patch: Partial<User>) => void;
  setNotificationPrefs: (prefs: Partial<NotificationPrefs>) => void;
  appendAudit: (entry: Omit<AuditLogEntry, "id" | "at">) => void;
};

const PortalContext = createContext<PortalContextValue | null>(null);

export function PortalStoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<PortalState>(() =>
    typeof window === "undefined" ? defaultState() : loadState(),
  );

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [state]);

  const submissionsForUser = useCallback(
    (user: User) => {
      if (user.role === "pccf") return state.submissions;
      if (user.role === "dfo")
        return state.submissions.filter((s) => s.district === user.district);
      return state.submissions.filter((s) => s.district === user.district);
    },
    [state.submissions],
  );

  const pendingForUser = useCallback(
    (user: User) => {
      const list = submissionsForUser(user);
      if (user.role === "beat") {
        return list.filter(
          (s) =>
            s.status === "returned" ||
            s.status === "draft" ||
            s.status === "not_submitted",
        );
      }
      return list.filter(
        (s) =>
          s.currentLevel === user.role &&
          (s.status === "pending" ||
            s.status === "resubmitted" ||
            s.status === "nil"),
      );
    },
    [submissionsForUser],
  );

  const mutateSubmission = useCallback(
    (
      id: string,
      actor: User,
      transform: (sub: Submission) => Submission,
      auditAction: string,
      details?: string,
    ) => {
      setState((prev) => {
        const submissions = prev.submissions.map((s) =>
          s.id === id ? transform(s) : s,
        );
        const target = prev.submissions.find((s) => s.id === id);
        return {
          ...prev,
          submissions,
          auditLog: pushAudit(prev.auditLog, {
            actor: actor.name,
            role: ROLE_LABEL(actor.role),
            action: auditAction,
            target: target?.formatId ?? id,
            details,
          }),
        };
      });
    },
    [],
  );

  const clearSubmission = useCallback(
    (id: string, actor: User, remarks: string) => {
      mutateSubmission(
        id,
        actor,
        (sub) => {
          if (sub.currentLevel !== actor.role && actor.role !== "pccf") {
            return sub;
          }
          const step: TrailStep = {
            role: ROLE_LABEL(actor.role),
            officer: actor.name,
            action: "Cleared",
            remarks,
            at: new Date().toISOString().slice(0, 16).replace("T", " "),
          };
          const advanced = nextLevel(actor.role);
          if (advanced === "done") {
            return {
              ...sub,
              status: "approved" as SubmissionStatus,
              currentLevel: "done" as const,
              updatedAt: step.at,
              trail: [...sub.trail, step],
            };
          }
          return {
            ...sub,
            status: "pending" as SubmissionStatus,
            currentLevel: advanced,
            updatedAt: step.at,
            trail: [...sub.trail, step],
          };
        },
        "Clearance forwarded",
        remarks,
      );
    },
    [mutateSubmission],
  );

  const returnSubmission = useCallback(
    (id: string, actor: User, remarks: string) => {
      mutateSubmission(
        id,
        actor,
        (sub) => ({
          ...sub,
          status: "returned",
          currentLevel: "beat",
          updatedAt: new Date().toISOString().slice(0, 16).replace("T", " "),
          trail: [
            ...sub.trail,
            {
              role: ROLE_LABEL(actor.role),
              officer: actor.name,
              action: "Returned for correction",
              remarks,
              at: new Date().toISOString().slice(0, 16).replace("T", " "),
            },
          ],
        }),
        "Return to originator",
        remarks,
      );
    },
    [mutateSubmission],
  );

  const rejectSubmission = useCallback(
    (id: string, actor: User, remarks: string) => {
      mutateSubmission(
        id,
        actor,
        (sub) => ({
          ...sub,
          status: "rejected",
          currentLevel: "done",
          trail: [
            ...sub.trail,
            {
              role: ROLE_LABEL(actor.role),
              officer: actor.name,
              action: "Rejected",
              remarks,
              at: new Date().toISOString().slice(0, 16).replace("T", " "),
            },
          ],
        }),
        "Submission rejected",
        remarks,
      );
    },
    [mutateSubmission],
  );

  const resubmitSubmission = useCallback(
    (id: string, actor: User, remarks: string) => {
      mutateSubmission(
        id,
        actor,
        (sub) => ({
          ...sub,
          status: "resubmitted",
          currentLevel: "range",
          trail: [
            ...sub.trail,
            {
              role: ROLE_LABEL(actor.role),
              officer: actor.name,
              action: "Resubmitted after correction",
              remarks,
              at: new Date().toISOString().slice(0, 16).replace("T", " "),
            },
          ],
        }),
        "Resubmission",
        remarks,
      );
    },
    [mutateSubmission],
  );

  const saveEntryDraft = useCallback(
    (draft: Omit<FormatEntryDraft, "id" | "updatedAt" | "status">) => {
      const id = `entry-${Date.now()}`;
      setState((prev) => ({
        ...prev,
        entries: [
          {
            ...draft,
            id,
            status: "draft",
            updatedAt: new Date().toISOString(),
          },
          ...prev.entries,
        ],
      }));
      return id;
    },
    [],
  );

  const submitEntry = useCallback((draftId: string, actor: User) => {
    setState((prev) => {
      const entry = prev.entries.find((e) => e.id === draftId);
      if (!entry) return prev;
      const submission: Submission = {
        id: `sub-${entry.formatId}-${Date.now()}`,
        formatId: entry.formatId,
        office: entry.office,
        district: entry.district,
        period: entry.period,
        status: "pending",
        currentLevel: "range",
        updatedAt: new Date().toISOString().slice(0, 16).replace("T", " "),
        trail: [
          {
            role: ROLE_LABEL(actor.role),
            officer: actor.name,
            action: "Submitted return",
            remarks: entry.remarks ?? `${entry.rows.length} row(s) captured`,
            at: new Date().toISOString().slice(0, 16).replace("T", " "),
          },
        ],
      };
      return {
        ...prev,
        entries: prev.entries.map((e) =>
          e.id === draftId ? { ...e, status: "submitted" as const } : e,
        ),
        submissions: [submission, ...prev.submissions],
        auditLog: pushAudit(prev.auditLog, {
          actor: actor.name,
          role: ROLE_LABEL(actor.role),
          action: "Format entry submitted",
          target: entry.formatId,
          details: `${entry.rows.length} rows`,
        }),
      };
    });
  }, []);

  const uploadDocument = useCallback((doc: Omit<DocItem, "id">) => {
    setState((prev) => ({
      ...prev,
      documents: [
        {
          ...doc,
          id: `doc-${Date.now()}`,
          previewText: doc.previewText ?? `Uploaded ${doc.name}`,
        },
        ...prev.documents,
      ],
    }));
  }, []);

  const updateScheme = useCallback((id: string, patch: Partial<SchemeProject>) => {
    setState((prev) => ({
      ...prev,
      schemes: prev.schemes.map((s) => (s.id === id ? { ...s, ...patch } : s)),
    }));
  }, []);

  const updateUser = useCallback((id: string, patch: Partial<User>) => {
    setState((prev) => ({
      ...prev,
      users: prev.users.map((u) => (u.id === id ? { ...u, ...patch } : u)),
    }));
  }, []);

  const setNotificationPrefs = useCallback((prefs: Partial<NotificationPrefs>) => {
    setState((prev) => ({
      ...prev,
      notificationPrefs: { ...prev.notificationPrefs, ...prefs },
    }));
  }, []);

  const appendAudit = useCallback((entry: Omit<AuditLogEntry, "id" | "at">) => {
    setState((prev) => ({
      ...prev,
      auditLog: pushAudit(prev.auditLog, entry),
    }));
  }, []);

  const value = useMemo(
    () => ({
      ...state,
      submissionsForUser,
      pendingForUser,
      clearSubmission,
      returnSubmission,
      rejectSubmission,
      resubmitSubmission,
      saveEntryDraft,
      submitEntry,
      uploadDocument,
      updateScheme,
      updateUser,
      setNotificationPrefs,
      appendAudit,
    }),
    [
      state,
      submissionsForUser,
      pendingForUser,
      clearSubmission,
      returnSubmission,
      rejectSubmission,
      resubmitSubmission,
      saveEntryDraft,
      submitEntry,
      uploadDocument,
      updateScheme,
      updateUser,
      setNotificationPrefs,
      appendAudit,
    ],
  );

  return (
    <PortalContext.Provider value={value}>{children}</PortalContext.Provider>
  );
}

function ROLE_LABEL(role: Role) {
  const map: Record<Role, string> = {
    beat: "Beat",
    range: "Range Officer",
    sdfo: "SDFO",
    dfo: "DFO",
    pccf: "PCCF",
  };
  return map[role];
}

export function usePortalStore() {
  const ctx = useContext(PortalContext);
  if (!ctx) throw new Error("usePortalStore requires PortalStoreProvider");
  return ctx;
}