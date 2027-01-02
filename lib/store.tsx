"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { DOCUMENTS } from "./docs";
import { FORMATS, INITIAL_MODULES, slugifyKey } from "./formats";
import {
  DEMO_USERS,
  ROLE_LABEL,
  WORKFLOW_CHAIN,
  nextRoleInChain,
} from "./hierarchy";
import { SCHEME_PROJECTS, type SchemeProject } from "./schemes-data";
import { NOTICES, SUBMISSIONS } from "./submissions";
import type {
  AuditLogEntry,
  DocItem,
  FormatEntryDraft,
  ModuleDefinition,
  Notice,
  NotificationPrefs,
  ReportFormat,
  Role,
  SchemeModuleAttachment,
  SchemeTargetScope,
  Submission,
  SubmissionStatus,
  TrailStep,
  User,
} from "./types";

const STORAGE_KEY = "tfd-portal-store-v2";

/** Exported alias in exact required order: Beat → Range → DFO → SDFO → State (PCCF). */
export const CLEARANCE_CHAIN: Role[] = WORKFLOW_CHAIN;

type PortalState = {
  modules: ModuleDefinition[];
  formats: ReportFormat[];
  schemes: SchemeProject[];
  submissions: Submission[];
  documents: DocItem[];
  entries: FormatEntryDraft[];
  users: User[];
  notices: Notice[];
  auditLog: AuditLogEntry[];
  notificationPrefs: NotificationPrefs;
};

function nowStamp() {
  return new Date().toISOString().slice(0, 19).replace("T", " ");
}

const defaultState = (): PortalState => ({
  modules: INITIAL_MODULES,
  formats: FORMATS,
  schemes: SCHEME_PROJECTS,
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
  users: DEMO_USERS,
  notices: NOTICES,
  auditLog: [
    {
      id: "audit-seed-1",
      at: "2026-06-01T10:00:00.000Z",
      actor: "Demo State Officer (PCCF)",
      role: ROLE_LABEL.pccf,
      action: "Scheme published & dispatched",
      target: "IGDC",
      details: "Attached Plantation (Format 1) and Nursery (Format 5) to North District",
    },
    {
      id: "audit-seed-2",
      at: "2026-06-02T09:30:00.000Z",
      actor: "Demo State Officer (PCCF)",
      role: ROLE_LABEL.pccf,
      action: "Scheme published & dispatched",
      target: "JICA-SCATFORM",
      details: "Attached Agro-forestry, DCPN Nursery, and Checkdam Fishery forms",
    },
  ],
  notificationPrefs: {
    email: true,
    sms: false,
    deadlineReminders: true,
    approvalAlerts: true,
  },
});

function loadPersistedState(): PortalState | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<PortalState>;
    const base = defaultState();
    return {
      ...base,
      ...parsed,
      modules: parsed.modules?.length ? parsed.modules : base.modules,
      formats: parsed.formats?.length ? parsed.formats : base.formats,
      schemes: parsed.schemes?.length ? parsed.schemes : base.schemes,
      submissions: parsed.submissions ?? base.submissions,
      notices: parsed.notices ?? base.notices,
      users: parsed.users?.length ? parsed.users : base.users,
    };
  } catch {
    return null;
  }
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
  ].slice(0, 300);
}

function pushNotice(
  notices: Notice[],
  notice: Omit<Notice, "id" | "at" | "unread">,
): Notice[] {
  return [
    {
      id: `notice-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      at: `Just now · ${nowStamp().slice(11)}`,
      unread: true,
      ...notice,
    },
    ...notices,
  ].slice(0, 60);
}

export interface SubmitEntryOptions {
  submissionId?: string;
  schemeId?: string;
}

type PortalContextValue = PortalState & {
  hydrated: boolean;
  // Lookups
  getModule: (id: string) => ModuleDefinition | undefined;
  getFormat: (id: string) => ReportFormat | undefined;
  formatsForModule: (moduleId: string) => ReportFormat[];
  getScheme: (id: string) => SchemeProject | undefined;
  submissionsForUser: (user: User) => Submission[];
  pendingForUser: (user: User) => Submission[];
  pendingCountForUser: (user: User) => number;
  submissionsForScheme: (schemeId: string) => Submission[];
  // Module CRUD
  createModule: (
    mod: Omit<ModuleDefinition, "id" | "isCustom" | "createdAt" | "createdBy"> & {
      id?: string;
    },
    actor: User,
  ) => ModuleDefinition;
  updateModule: (id: string, patch: Partial<ModuleDefinition>, actor?: User) => void;
  deleteModule: (id: string, actor: User) => { ok: boolean; reason?: string };
  // Format (Input Form Schema) CRUD
  createFormat: (
    fmt: Omit<ReportFormat, "id" | "isCustom" | "createdAt" | "createdBy"> & {
      id?: string;
    },
    actor: User,
  ) => ReportFormat;
  updateFormat: (id: string, patch: Partial<ReportFormat>, actor?: User) => void;
  deleteFormat: (id: string, actor: User) => { ok: boolean; reason?: string };
  // Scheme CRUD & Publish/Dispatch
  createScheme: (
    scheme: Omit<SchemeProject, "id" | "isCustom"> & { id?: string },
    actor: User,
  ) => SchemeProject;
  updateScheme: (id: string, patch: Partial<SchemeProject>, actor?: User) => void;
  deleteScheme: (id: string, actor: User) => { ok: boolean; reason?: string };
  attachModuleToScheme: (
    schemeId: string,
    attachment: Omit<SchemeModuleAttachment, "id"> & { id?: string },
    actor: User,
  ) => SchemeModuleAttachment;
  detachModuleFromScheme: (schemeId: string, attachmentId: string, actor: User) => void;
  publishScheme: (
    schemeId: string,
    actor: User,
    targetScope?: SchemeTargetScope,
  ) => { dispatchedCount: number };
  createAndPublishScheme: (
    scheme: Omit<SchemeProject, "id" | "isCustom"> & { id?: string },
    newFormats: ReportFormat[],
    actor: User,
    shouldPublish: boolean,
  ) => { schemeId: string; dispatchedCount: number };
  archiveScheme: (schemeId: string, actor: User) => void;
  // Data Entry & Approval Workflow
  saveEntryDraft: (
    draft: Omit<FormatEntryDraft, "id" | "updatedAt" | "status">,
    existingDraftId?: string,
  ) => string;
  submitEntry: (draftId: string, actor: User, options?: SubmitEntryOptions) => Submission | null;
  submitNilReturn: (
    formatId: string,
    actor: User,
    remarks: string,
    options?: SubmitEntryOptions,
  ) => Submission | null;
  clearSubmission: (id: string, actor: User, remarks: string) => void;
  returnSubmission: (id: string, actor: User, remarks: string) => void;
  rejectSubmission: (id: string, actor: User, remarks: string) => void;
  refileSubmission: (id: string, actor: User, remarks: string) => void;
  // Notices, Docs, Users, Admin
  markNoticeRead: (id: string) => void;
  markAllNoticesRead: () => void;
  uploadDocument: (doc: Omit<DocItem, "id">) => void;
  updateUser: (id: string, patch: Partial<User>) => void;
  setNotificationPrefs: (prefs: Partial<NotificationPrefs>) => void;
  appendAudit: (entry: Omit<AuditLogEntry, "id" | "at">) => void;
  resetDemoData: () => void;
};

const PortalContext = createContext<PortalContextValue | null>(null);

const SERVER_DEFAULT_STATE: PortalState = defaultState();
let cachedRaw: string | null | undefined;
let cachedState: PortalState = SERVER_DEFAULT_STATE;
const storeListeners = new Set<() => void>();

function emitStore() {
  storeListeners.forEach((listener) => listener());
}

function subscribeStore(listener: () => void) {
  storeListeners.add(listener);
  window.addEventListener("storage", listener);
  return () => {
    storeListeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

function getStoreSnapshot(): PortalState {
  if (typeof window === "undefined") return SERVER_DEFAULT_STATE;
  const raw = localStorage.getItem(STORAGE_KEY);
  if (raw === cachedRaw) return cachedState;
  cachedRaw = raw;
  if (!raw) {
    cachedState = SERVER_DEFAULT_STATE;
    return cachedState;
  }
  cachedState = loadPersistedState() ?? SERVER_DEFAULT_STATE;
  return cachedState;
}

function getServerStoreSnapshot(): PortalState {
  return SERVER_DEFAULT_STATE;
}

function subscribeHydrated() {
  return () => {};
}

function setState(updater: (prev: PortalState) => PortalState) {
  const prev = getStoreSnapshot();
  const next = updater(prev);
  if (next === prev) return;
  cachedState = next;
  try {
    const serialized = JSON.stringify(next);
    cachedRaw = serialized;
    localStorage.setItem(STORAGE_KEY, serialized);
  } catch {
    // Ignore quota errors in demo storage
  }
  emitStore();
}

export function PortalStoreProvider({ children }: { children: ReactNode }) {
  const state = useSyncExternalStore(
    subscribeStore,
    getStoreSnapshot,
    getServerStoreSnapshot,
  );
  const hydrated = useSyncExternalStore(
    subscribeHydrated,
    () => true,
    () => false,
  );

  const getModule = useCallback(
    (id: string) => state.modules.find((m) => m.id === id),
    [state.modules],
  );

  const getFormat = useCallback(
    (id: string) => state.formats.find((f) => f.id === id),
    [state.formats],
  );

  const formatsForModule = useCallback(
    (moduleId: string) => state.formats.filter((f) => f.module === moduleId),
    [state.formats],
  );

  const getScheme = useCallback(
    (id: string) => state.schemes.find((s) => s.id === id),
    [state.schemes],
  );

  const submissionsForUser = useCallback(
    (user: User) => {
      if (user.role === "pccf") return state.submissions;
      if (user.role === "beat") {
        const beatName = (user.beat ?? "").toLowerCase();
        return state.submissions.filter(
          (s) =>
            s.office === user.office ||
            (beatName &&
              s.district === user.district &&
              s.office.toLowerCase().includes(beatName)),
        );
      }
      return state.submissions.filter(
        (s) => s.district === user.district || s.district === "All",
      );
    },
    [state.submissions],
  );

  const pendingForUser = useCallback(
    (user: User) => {
      const list = submissionsForUser(user);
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
    },
    [submissionsForUser],
  );

  const pendingCountForUser = useCallback(
    (user: User) => pendingForUser(user).length,
    [pendingForUser],
  );

  const submissionsForScheme = useCallback(
    (schemeId: string) => state.submissions.filter((s) => s.schemeId === schemeId),
    [state.submissions],
  );

  // ----- Module CRUD -----
  const createModule = useCallback(
    (
      mod: Omit<ModuleDefinition, "id" | "isCustom" | "createdAt" | "createdBy"> & {
        id?: string;
      },
      actor: User,
    ): ModuleDefinition => {
      const baseSlug = slugifyKey(mod.id || mod.name, "module");
      let finalId = baseSlug;
      let suffix = 2;
      while (state.modules.some((m) => m.id === finalId)) {
        finalId = `${baseSlug}-${suffix++}`;
      }
      const created: ModuleDefinition = {
        ...mod,
        id: finalId,
        isCustom: true,
        createdAt: nowStamp(),
        createdBy: actor.name,
      };
      setState((prev) => ({
        ...prev,
        modules: prev.modules.some((m) => m.id === created.id)
          ? prev.modules
          : [...prev.modules, created],
        auditLog: pushAudit(prev.auditLog, {
          actor: actor.name,
          role: ROLE_LABEL[actor.role],
          action: "Module created",
          target: created.name,
          details: `Slug: ${created.id}`,
        }),
      }));
      return created;
    },
    [state.modules],
  );

  const updateModule = useCallback(
    (id: string, patch: Partial<ModuleDefinition>, actor?: User) => {
      setState((prev) => ({
        ...prev,
        modules: prev.modules.map((m) => (m.id === id ? { ...m, ...patch } : m)),
        auditLog: actor
          ? pushAudit(prev.auditLog, {
              actor: actor.name,
              role: ROLE_LABEL[actor.role],
              action: "Module updated",
              target: patch.name ?? id,
            })
          : prev.auditLog,
      }));
    },
    [],
  );

  const deleteModule = useCallback(
    (id: string, actor: User): { ok: boolean; reason?: string } => {
      const mod = state.modules.find((m) => m.id === id);
      if (!mod) return { ok: false, reason: "Module not found." };
      const usedInPublished = state.schemes.some(
        (s) =>
          s.status === "published" &&
          s.attachedModules.some((a) => a.moduleId === id),
      );
      if (usedInPublished) {
        return {
          ok: false,
          reason: "This module is attached to a published scheme. Archive the scheme first.",
        };
      }
      setState((prev) => ({
        ...prev,
        modules: prev.modules.filter((m) => m.id !== id),
        formats: prev.formats.filter((f) => !(f.module === id && f.isCustom)),
        schemes: prev.schemes.map((s) => ({
          ...s,
          attachedModules: s.attachedModules.filter((a) => a.moduleId !== id),
        })),
        auditLog: pushAudit(prev.auditLog, {
          actor: actor.name,
          role: ROLE_LABEL[actor.role],
          action: "Module deleted",
          target: mod.name,
        }),
      }));
      return { ok: true };
    },
    [state.modules, state.schemes],
  );

  // ----- Format CRUD -----
  const createFormat = useCallback(
    (
      fmt: Omit<ReportFormat, "id" | "isCustom" | "createdAt" | "createdBy"> & {
        id?: string;
      },
      actor: User,
    ): ReportFormat => {
      const id = fmt.id || `fmt-${slugifyKey(fmt.code || fmt.title, "form")}-${Date.now().toString(36).slice(-4)}`;
      const created: ReportFormat = {
        ...fmt,
        id,
        isCustom: true,
        createdAt: nowStamp(),
        createdBy: actor.name,
      };
      setState((prev) => ({
        ...prev,
        formats: [created, ...prev.formats],
        auditLog: pushAudit(prev.auditLog, {
          actor: actor.name,
          role: ROLE_LABEL[actor.role],
          action: "Input form created",
          target: `${created.code} · ${created.title}`,
          details: `${created.columns.length} field(s) in module ${created.module}`,
        }),
      }));
      return created;
    },
    [],
  );

  const updateFormat = useCallback(
    (id: string, patch: Partial<ReportFormat>, actor?: User) => {
      setState((prev) => ({
        ...prev,
        formats: prev.formats.map((f) => (f.id === id ? { ...f, ...patch } : f)),
        auditLog: actor
          ? pushAudit(prev.auditLog, {
              actor: actor.name,
              role: ROLE_LABEL[actor.role],
              action: "Input form updated",
              target: patch.title ?? id,
            })
          : prev.auditLog,
      }));
    },
    [],
  );

  const deleteFormat = useCallback(
    (id: string, actor: User): { ok: boolean; reason?: string } => {
      const fmt = state.formats.find((f) => f.id === id);
      if (!fmt) return { ok: false, reason: "Form not found." };
      const inUse = state.submissions.some(
        (s) => s.formatId === id && s.status !== "not_submitted" && s.status !== "draft",
      );
      if (inUse) {
        return {
          ok: false,
          reason: "This form already has active or approved submissions.",
        };
      }
      setState((prev) => ({
        ...prev,
        formats: prev.formats.filter((f) => f.id !== id),
        schemes: prev.schemes.map((s) => ({
          ...s,
          attachedModules: s.attachedModules.filter((a) => a.formatId !== id),
        })),
        auditLog: pushAudit(prev.auditLog, {
          actor: actor.name,
          role: ROLE_LABEL[actor.role],
          action: "Input form deleted",
          target: fmt.title,
        }),
      }));
      return { ok: true };
    },
    [state.formats, state.submissions],
  );

  // ----- Scheme CRUD & Publish -----
  const createScheme = useCallback(
    (
      scheme: Omit<SchemeProject, "id" | "isCustom"> & { id?: string },
      actor: User,
    ): SchemeProject => {
      const baseId = slugifyKey(scheme.id || scheme.shortCode || scheme.name, "scheme");
      let finalId = baseId;
      if (state.schemes.some((s) => s.id === finalId)) {
        finalId = `${baseId}-${Date.now().toString(36).slice(-4)}`;
      }
      const created: SchemeProject = {
        ...scheme,
        id: finalId,
        isCustom: true,
      };
      setState((prev) => ({
        ...prev,
        schemes: [created, ...prev.schemes],
        auditLog: pushAudit(prev.auditLog, {
          actor: actor.name,
          role: ROLE_LABEL[actor.role],
          action: "Scheme created",
          target: `${created.shortCode} · ${created.name}`,
          details: `${created.attachedModules.length} module form(s) attached (${created.status})`,
        }),
      }));
      return created;
    },
    [state.schemes],
  );

  const updateScheme = useCallback(
    (id: string, patch: Partial<SchemeProject>, actor?: User) => {
      setState((prev) => ({
        ...prev,
        schemes: prev.schemes.map((s) => (s.id === id ? { ...s, ...patch } : s)),
        auditLog: actor
          ? pushAudit(prev.auditLog, {
              actor: actor.name,
              role: ROLE_LABEL[actor.role],
              action: "Scheme updated",
              target: patch.shortCode ?? patch.name ?? id,
            })
          : prev.auditLog,
      }));
    },
    [],
  );

  const deleteScheme = useCallback(
    (id: string, actor: User): { ok: boolean; reason?: string } => {
      const scheme = state.schemes.find((s) => s.id === id);
      if (!scheme) return { ok: false, reason: "Scheme not found." };
      setState((prev) => ({
        ...prev,
        schemes: prev.schemes.filter((s) => s.id !== id),
        submissions: prev.submissions.filter(
          (sub) => !(sub.schemeId === id && sub.status === "not_submitted"),
        ),
        auditLog: pushAudit(prev.auditLog, {
          actor: actor.name,
          role: ROLE_LABEL[actor.role],
          action: "Scheme deleted",
          target: scheme.shortCode,
        }),
      }));
      return { ok: true };
    },
    [state.schemes],
  );

  const attachModuleToScheme = useCallback(
    (
      schemeId: string,
      attachment: Omit<SchemeModuleAttachment, "id"> & { id?: string },
      actor: User,
    ): SchemeModuleAttachment => {
      const created: SchemeModuleAttachment = {
        ...attachment,
        id: attachment.id || `att-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      };
      setState((prev) => ({
        ...prev,
        schemes: prev.schemes.map((s) =>
          s.id === schemeId
            ? { ...s, attachedModules: [...s.attachedModules, created] }
            : s,
        ),
        auditLog: pushAudit(prev.auditLog, {
          actor: actor.name,
          role: ROLE_LABEL[actor.role],
          action: "Module attached to scheme",
          target: schemeId,
          details: `Module: ${attachment.moduleId}, Form: ${attachment.formatId}`,
        }),
      }));
      return created;
    },
    [],
  );

  const detachModuleFromScheme = useCallback(
    (schemeId: string, attachmentId: string, actor: User) => {
      setState((prev) => ({
        ...prev,
        schemes: prev.schemes.map((s) =>
          s.id === schemeId
            ? {
                ...s,
                attachedModules: s.attachedModules.filter(
                  (a) => a.id !== attachmentId,
                ),
              }
            : s,
        ),
        auditLog: pushAudit(prev.auditLog, {
          actor: actor.name,
          role: ROLE_LABEL[actor.role],
          action: "Module detached from scheme",
          target: schemeId,
          details: attachmentId,
        }),
      }));
    },
    [],
  );

  const publishScheme = useCallback(
    (
      schemeId: string,
      actor: User,
      targetScope?: SchemeTargetScope,
    ): { dispatchedCount: number } => {
      const stamp = nowStamp();
      const targetScheme = state.schemes.find((s) => s.id === schemeId);
      if (!targetScheme) return { dispatchedCount: 0 };

      const effectiveScope: SchemeTargetScope = targetScope ??
        targetScheme.targetScope ?? { mode: "beat", beats: ["Laxmipur Beat"] };

      const beatTargets: { office: string; district: string }[] =
        effectiveScope.mode === "all"
          ? [
              { office: "Laxmipur Beat", district: "North" },
              { office: "Kanchanpur Beat", district: "North" },
              { office: "Ambassa Beat", district: "Dhalai" },
            ]
          : effectiveScope.mode === "district" && effectiveScope.districts?.length
            ? effectiveScope.districts.map((dist) =>
                dist === "North"
                  ? { office: "Laxmipur Beat", district: "North" }
                  : { office: `${dist} Beat 1`, district: dist },
              )
            : (effectiveScope.beats?.length
                ? effectiveScope.beats
                : ["Laxmipur Beat"]
              ).map((beat) => ({
                office: beat,
                district: "North",
              }));

      const newSubmissions: Submission[] = [];
      for (const att of targetScheme.attachedModules) {
        for (const target of beatTargets) {
          const alreadyExists = state.submissions.some(
            (sub) =>
              sub.schemeId === schemeId &&
              sub.formatId === att.formatId &&
              sub.office === target.office &&
              sub.period === targetScheme.reportingPeriod,
          );
          if (alreadyExists) continue;
          newSubmissions.push({
            id: `sub-${schemeId}-${att.formatId}-${slugifyKey(target.office)}-${Date.now().toString(36).slice(-4)}-${Math.random().toString(36).slice(2, 5)}`,
            formatId: att.formatId,
            moduleId: att.moduleId,
            schemeId: targetScheme.id,
            schemeCode: targetScheme.shortCode,
            schemeName: targetScheme.name,
            office: target.office,
            district: target.district,
            period: targetScheme.reportingPeriod,
            status: "not_submitted",
            currentLevel: "beat",
            updatedAt: stamp,
            trail: [
              {
                role: ROLE_LABEL[actor.role],
                officer: actor.name,
                action: "Scheme published & dispatched to Beat",
                remarks:
                  att.instructions ||
                  `Assigned under ${targetScheme.shortCode}. Please submit field data for Range verification.`,
                at: stamp,
              },
            ],
          });
        }
      }

      setState((prev) => ({
        ...prev,
        schemes: prev.schemes.map((s) =>
          s.id === schemeId
            ? {
                ...s,
                status: "published" as const,
                targetScope: effectiveScope,
                publishedAt: stamp,
                publishedBy: actor.name,
              }
            : s,
        ),
        submissions: [...newSubmissions, ...prev.submissions],
        notices: pushNotice(prev.notices, {
          title: `${targetScheme.shortCode} published — ${newSubmissions.length} form(s) assigned to Beat`,
          body: `${actor.name} published ${targetScheme.name} with ${targetScheme.attachedModules.length} attached module form(s). Beat officers can now enter field data.`,
          href: newSubmissions[0]
            ? `/app/formats/${newSubmissions[0].formatId}/entry?submissionId=${newSubmissions[0].id}`
            : `/app/approvals`,
          targetRole: "beat",
          schemeId: targetScheme.id,
        }),
        auditLog: pushAudit(prev.auditLog, {
          actor: actor.name,
          role: ROLE_LABEL[actor.role],
          action: "Scheme published & dispatched",
          target: targetScheme.shortCode,
          details: `${newSubmissions.length} Beat task(s) created across ${targetScheme.attachedModules.length} module form(s)`,
        }),
      }));

      return { dispatchedCount: newSubmissions.length };
    },
    [state.schemes, state.submissions],
  );

  const createAndPublishScheme = useCallback(
    (
      scheme: Omit<SchemeProject, "id" | "isCustom"> & { id?: string },
      newFormats: ReportFormat[],
      actor: User,
      shouldPublish: boolean,
    ): { schemeId: string; dispatchedCount: number } => {
      const stamp = nowStamp();
      const baseId = slugifyKey(
        scheme.id || scheme.shortCode || scheme.name,
        "scheme",
      );
      let finalId = baseId;
      let suffix = 2;
      while (state.schemes.some((s) => s.id === finalId)) {
        finalId = `${baseId}-${suffix++}`;
      }

      const scope: SchemeTargetScope = scheme.targetScope ?? {
        mode: "beat",
        beats: ["Laxmipur Beat"],
      };

      const beatTargets: { office: string; district: string }[] =
        scope.mode === "all"
          ? [
              { office: "Laxmipur Beat", district: "North" },
              { office: "Kanchanpur Beat", district: "North" },
              { office: "Ambassa Beat", district: "Dhalai" },
            ]
          : scope.mode === "district" && scope.districts?.length
            ? scope.districts.map((dist) =>
                dist === "North"
                  ? { office: "Laxmipur Beat", district: "North" }
                  : { office: `${dist} Beat 1`, district: dist },
              )
            : (scope.beats?.length ? scope.beats : ["Laxmipur Beat"]).map(
                (beat) => ({
                  office: beat,
                  district: "North",
                }),
              );

      const linkedFormats = newFormats.map((f) => ({
        ...f,
        schemeId: finalId,
        isCustom: true,
        createdAt: f.createdAt ?? stamp,
        createdBy: f.createdBy ?? actor.name,
      }));

      const createdScheme: SchemeProject = {
        ...scheme,
        id: finalId,
        isCustom: true,
        status: shouldPublish ? "published" : "draft",
        targetScope: scope,
        publishedAt: shouldPublish ? stamp : undefined,
        publishedBy: shouldPublish ? actor.name : undefined,
      };

      const newSubmissions: Submission[] = shouldPublish
        ? createdScheme.attachedModules.flatMap((att) =>
            beatTargets.map((target) => ({
              id: `sub-${finalId}-${att.formatId}-${slugifyKey(target.office)}-${Math.random().toString(36).slice(2, 6)}`,
              formatId: att.formatId,
              moduleId: att.moduleId,
              schemeId: createdScheme.id,
              schemeCode: createdScheme.shortCode,
              schemeName: createdScheme.name,
              office: target.office,
              district: target.district,
              period: createdScheme.reportingPeriod,
              status: "not_submitted" as const,
              currentLevel: "beat" as const,
              updatedAt: stamp,
              trail: [
                {
                  role: ROLE_LABEL[actor.role],
                  officer: actor.name,
                  action: "Scheme published & dispatched to Beat",
                  remarks:
                    att.instructions ||
                    `Assigned under ${createdScheme.shortCode}. Please submit field data for Range verification.`,
                  at: stamp,
                },
              ],
            })),
          )
        : [];

      setState((prev) => ({
        ...prev,
        formats: [...linkedFormats, ...prev.formats],
        schemes: [createdScheme, ...prev.schemes],
        submissions: [...newSubmissions, ...prev.submissions],
        notices: shouldPublish
          ? pushNotice(prev.notices, {
              title: `${createdScheme.shortCode} published — ${newSubmissions.length} form(s) assigned to Beat`,
              body: `${actor.name} published ${createdScheme.name} with ${createdScheme.attachedModules.length} attached module form(s). Beat officers can now enter field data.`,
              href: newSubmissions[0]
                ? `/app/formats/${newSubmissions[0].formatId}/entry?submissionId=${newSubmissions[0].id}`
                : `/app/approvals`,
              targetRole: "beat",
              schemeId: createdScheme.id,
            })
          : prev.notices,
        auditLog: pushAudit(prev.auditLog, {
          actor: actor.name,
          role: ROLE_LABEL[actor.role],
          action: shouldPublish
            ? "Scheme published & dispatched"
            : "Scheme saved as draft",
          target: createdScheme.shortCode,
          details: shouldPublish
            ? `${newSubmissions.length} Beat task(s) across ${createdScheme.attachedModules.length} module form(s)`
            : `${createdScheme.attachedModules.length} module form(s) attached`,
        }),
      }));

      return { schemeId: finalId, dispatchedCount: newSubmissions.length };
    },
    [state.schemes],
  );

  const archiveScheme = useCallback((schemeId: string, actor: User) => {
    setState((prev) => {
      const target = prev.schemes.find((s) => s.id === schemeId);
      return {
        ...prev,
        schemes: prev.schemes.map((s) =>
          s.id === schemeId ? { ...s, status: "archived" as const } : s,
        ),
        auditLog: pushAudit(prev.auditLog, {
          actor: actor.name,
          role: ROLE_LABEL[actor.role],
          action: "Scheme archived",
          target: target?.shortCode ?? schemeId,
        }),
      };
    });
  }, []);

  // ----- Data Entry & Approval Workflow -----
  const saveEntryDraft = useCallback(
    (
      draft: Omit<FormatEntryDraft, "id" | "updatedAt" | "status">,
      existingDraftId?: string,
    ) => {
      const id = existingDraftId || `entry-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`;
      const stamp = new Date().toISOString();
      setState((prev) => {
        const exists = prev.entries.some((e) => e.id === id);
        const entry: FormatEntryDraft = {
          ...draft,
          id,
          status: "draft",
          updatedAt: stamp,
        };
        const entries = exists
          ? prev.entries.map((e) => (e.id === id ? entry : e))
          : [entry, ...prev.entries];

        // If editing an assigned submission, update its status to draft while keeping it at beat
        const submissions = draft.submissionId
          ? prev.submissions.map((s) =>
              s.id === draft.submissionId && s.status !== "returned"
                ? {
                    ...s,
                    status: "draft" as const,
                    rowsData: draft.rows,
                    remarks: draft.remarks,
                    attachment: draft.attachment,
                    entryId: id,
                    updatedAt: nowStamp(),
                  }
                : s.id === draft.submissionId
                  ? {
                      ...s,
                      rowsData: draft.rows,
                      remarks: draft.remarks,
                      attachment: draft.attachment,
                      entryId: id,
                      updatedAt: nowStamp(),
                    }
                  : s,
            )
          : prev.submissions;

        return { ...prev, entries, submissions };
      });
      return id;
    },
    [],
  );

  const submitEntry = useCallback(
    (
      draftId: string,
      actor: User,
      options?: SubmitEntryOptions,
    ): Submission | null => {
      // Only Beat Officers can submit field data
      if (actor.role !== "beat") return null;
      const stamp = nowStamp();
      let result: Submission | null = null;
      setState((prev) => {
        const entry = prev.entries.find((e) => e.id === draftId);
        if (!entry) return prev;
        const fmt = prev.formats.find((f) => f.id === entry.formatId);
        const linkedSubId = options?.submissionId ?? entry.submissionId;
        const existingSub = linkedSubId
          ? prev.submissions.find((s) => s.id === linkedSubId)
          : undefined;
        const schemeId = options?.schemeId ?? entry.schemeId ?? existingSub?.schemeId ?? fmt?.schemeId;
        const scheme = schemeId ? prev.schemes.find((s) => s.id === schemeId) : undefined;

        const isResubmission = existingSub?.status === "returned" || existingSub?.status === "rejected";
        const step: TrailStep = {
          role: ROLE_LABEL[actor.role],
          officer: actor.name,
          action: isResubmission
            ? "Resubmitted corrected data to Range Officer"
            : "Submitted field data to Range Officer",
          remarks:
            entry.remarks?.trim() ||
            `${entry.rows.length} row(s) entered${entry.attachment ? ` · attached ${entry.attachment}` : ""}`,
          at: stamp,
        };

        let submissions: Submission[];
        if (existingSub) {
          const updated: Submission = {
            ...existingSub,
            entryId: entry.id,
            rowsData: entry.rows,
            remarks: entry.remarks,
            attachment: entry.attachment,
            status: isResubmission ? "resubmitted" : "pending",
            currentLevel: "range",
            updatedAt: stamp,
            trail: [...existingSub.trail, step],
          };
          result = updated;
          submissions = [
            updated,
            ...prev.submissions.filter((s) => s.id !== existingSub.id),
          ];
        } else {
          const created: Submission = {
            id: `sub-${entry.formatId}-${Date.now()}`,
            formatId: entry.formatId,
            moduleId: fmt?.module,
            schemeId: scheme?.id,
            schemeCode: scheme?.shortCode,
            schemeName: scheme?.name,
            entryId: entry.id,
            rowsData: entry.rows,
            remarks: entry.remarks,
            attachment: entry.attachment,
            office: entry.office,
            district: entry.district,
            period: entry.period,
            status: "pending",
            currentLevel: "range",
            updatedAt: stamp,
            trail: [step],
          };
          result = created;
          submissions = [created, ...prev.submissions];
        }

        // Record uploaded attachment in documents if provided
        const documents = entry.attachment
          ? [
              {
                id: `doc-${Date.now()}`,
                name: entry.attachment,
                kind: entry.attachment.split(".").pop()?.toUpperCase() || "PDF",
                office: entry.office,
                period: entry.period,
                size: "Field attachment",
                district: entry.district,
                module: fmt?.module,
                scheme: scheme?.shortCode,
                year: "2026",
                month: "June",
                previewText: `Attached with ${fmt?.title ?? entry.formatId} submission by ${actor.name}.`,
              },
              ...prev.documents,
            ]
          : prev.documents;

        return {
          ...prev,
          entries: prev.entries.map((e) =>
            e.id === draftId ? { ...e, status: "submitted" as const } : e,
          ),
          submissions,
          documents,
          notices: pushNotice(prev.notices, {
            title: `${scheme ? `${scheme.shortCode} · ` : ""}Format ${fmt?.code ?? entry.formatId} awaiting Range verification`,
            body: `${entry.office} ${isResubmission ? "resubmitted" : "submitted"} ${entry.rows.length} row(s). Ready for Range Officer to verify and forward to DFO.`,
            href: "/app/approvals",
            targetRole: "range",
            schemeId: scheme?.id,
          }),
          auditLog: pushAudit(prev.auditLog, {
            actor: actor.name,
            role: ROLE_LABEL[actor.role],
            action: isResubmission ? "Resubmitted to Range" : "Submitted to Range",
            target: `${scheme ? `${scheme.shortCode} / ` : ""}${fmt?.code ?? entry.formatId}`,
            details: `${entry.rows.length} row(s) captured`,
          }),
        };
      });
      return result;
    },
    [],
  );

  const submitNilReturn = useCallback(
    (
      formatId: string,
      actor: User,
      remarks: string,
      options?: SubmitEntryOptions,
    ): Submission | null => {
      // Only Beat Officers can submit field data / nil returns
      if (actor.role !== "beat") return null;
      const stamp = nowStamp();
      let result: Submission | null = null;
      setState((prev) => {
        const fmt = prev.formats.find((f) => f.id === formatId);
        const existingSub = options?.submissionId
          ? prev.submissions.find((s) => s.id === options.submissionId)
          : undefined;
        const schemeId = options?.schemeId ?? existingSub?.schemeId ?? fmt?.schemeId;
        const scheme = schemeId ? prev.schemes.find((s) => s.id === schemeId) : undefined;
        const step: TrailStep = {
          role: ROLE_LABEL[actor.role],
          officer: actor.name,
          action: "Submitted nil return to Range Officer",
          remarks: remarks.trim() || "No field activity during this cycle",
          at: stamp,
        };
        let submissions: Submission[];
        if (existingSub) {
          const updated: Submission = {
            ...existingSub,
            status: "nil",
            currentLevel: "range",
            rowsData: [],
            remarks: step.remarks,
            updatedAt: stamp,
            trail: [...existingSub.trail, step],
          };
          result = updated;
          submissions = [
            updated,
            ...prev.submissions.filter((s) => s.id !== existingSub.id),
          ];
        } else {
          const created: Submission = {
            id: `sub-nil-${formatId}-${Date.now()}`,
            formatId,
            moduleId: fmt?.module,
            schemeId: scheme?.id,
            schemeCode: scheme?.shortCode,
            schemeName: scheme?.name,
            rowsData: [],
            remarks: step.remarks,
            office: actor.office,
            district: actor.district,
            period: fmt?.period ?? "FY 2026-27",
            status: "nil",
            currentLevel: "range",
            updatedAt: stamp,
            trail: [step],
          };
          result = created;
          submissions = [created, ...prev.submissions];
        }
        return {
          ...prev,
          submissions,
          notices: pushNotice(prev.notices, {
            title: `Nil return filed for Format ${fmt?.code ?? formatId}`,
            body: `${actor.office} filed a nil return. Pending Range verification.`,
            href: "/app/approvals",
            targetRole: "range",
            schemeId: scheme?.id,
          }),
          auditLog: pushAudit(prev.auditLog, {
            actor: actor.name,
            role: ROLE_LABEL[actor.role],
            action: "Nil return submitted",
            target: fmt?.code ?? formatId,
            details: step.remarks,
          }),
        };
      });
      return result;
    },
    [],
  );

  const clearSubmission = useCallback((id: string, actor: User, remarks: string) => {
    if (actor.role === "beat") return;
    const stamp = nowStamp();
    setState((prev) => {
      const target = prev.submissions.find((s) => s.id === id);
      if (!target) return prev;
      if (target.currentLevel !== actor.role) return prev;
      const advanced = nextRoleInChain(actor.role);
      const actionLabel =
        advanced === "done"
          ? "Finally approved at State level"
          : actor.role === "dfo"
            ? `Accepted & forwarded to ${ROLE_LABEL[advanced]}`
            : `Verified & forwarded to ${ROLE_LABEL[advanced]}`;
      const step: TrailStep = {
        role: ROLE_LABEL[actor.role],
        officer: actor.name,
        action: actionLabel,
        remarks: remarks.trim() || actionLabel,
        at: stamp,
      };
      const updated: Submission = {
        ...target,
        status: (advanced === "done" ? "approved" : "pending") as SubmissionStatus,
        currentLevel: advanced,
        updatedAt: stamp,
        trail: [...target.trail, step],
      };
      const fmt = prev.formats.find((f) => f.id === target.formatId);
      return {
        ...prev,
        submissions: [
          updated,
          ...prev.submissions.filter((s) => s.id !== id),
        ],
        notices: pushNotice(prev.notices, {
          title:
            advanced === "done"
              ? `${target.schemeCode ? `${target.schemeCode} · ` : ""}Format ${fmt?.code ?? target.formatId} finally approved`
              : `${target.schemeCode ? `${target.schemeCode} · ` : ""}Format ${fmt?.code ?? target.formatId} forwarded to ${ROLE_LABEL[advanced]}`,
          body: `${actor.name} (${ROLE_LABEL[actor.role]}): ${step.remarks}`,
          href: "/app/approvals",
          targetRole: advanced === "done" ? "all" : advanced,
          schemeId: target.schemeId,
        }),
        auditLog: pushAudit(prev.auditLog, {
          actor: actor.name,
          role: ROLE_LABEL[actor.role],
          action: actionLabel,
          target: `${target.schemeCode ? `${target.schemeCode} / ` : ""}${fmt?.code ?? target.formatId}`,
          details: step.remarks,
        }),
      };
    });
  }, []);

  const returnSubmission = useCallback((id: string, actor: User, remarks: string) => {
    if (actor.role === "beat") return;
    const stamp = nowStamp();
    setState((prev) => {
      const target = prev.submissions.find((s) => s.id === id);
      if (!target || target.currentLevel !== actor.role) return prev;
      const fmt = prev.formats.find((f) => f.id === target.formatId);
      const step: TrailStep = {
        role: ROLE_LABEL[actor.role],
        officer: actor.name,
        action: "Returned to Beat for correction",
        remarks: remarks.trim() || "Please verify figures and resubmit.",
        at: stamp,
      };
      const updated: Submission = {
        ...target,
        status: "returned",
        currentLevel: "beat",
        updatedAt: stamp,
        trail: [...target.trail, step],
      };
      return {
        ...prev,
        submissions: [
          updated,
          ...prev.submissions.filter((s) => s.id !== id),
        ],
        notices: pushNotice(prev.notices, {
          title: `${target.schemeCode ? `${target.schemeCode} · ` : ""}Format ${fmt?.code ?? target.formatId} returned to Beat`,
          body: `Returned by ${ROLE_LABEL[actor.role]}: ${step.remarks}`,
          href: `/app/formats/${target.formatId}/entry?submissionId=${target.id}`,
          targetRole: "beat",
          schemeId: target.schemeId,
        }),
        auditLog: pushAudit(prev.auditLog, {
          actor: actor.name,
          role: ROLE_LABEL[actor.role],
          action: "Returned to Beat",
          target: fmt?.code ?? target.formatId,
          details: step.remarks,
        }),
      };
    });
  }, []);

  const rejectSubmission = useCallback((id: string, actor: User, remarks: string) => {
    if (actor.role === "beat") return;
    const stamp = nowStamp();
    setState((prev) => {
      const target = prev.submissions.find((s) => s.id === id);
      if (!target || target.currentLevel !== actor.role) return prev;
      const fmt = prev.formats.find((f) => f.id === target.formatId);
      const step: TrailStep = {
        role: ROLE_LABEL[actor.role],
        officer: actor.name,
        action: `Rejected by ${ROLE_LABEL[actor.role]}`,
        remarks: remarks.trim() || "Submission rejected.",
        at: stamp,
      };
      const updated: Submission = {
        ...target,
        status: "rejected",
        currentLevel: "done",
        updatedAt: stamp,
        trail: [...target.trail, step],
      };
      return {
        ...prev,
        submissions: [
          updated,
          ...prev.submissions.filter((s) => s.id !== id),
        ],
        notices: pushNotice(prev.notices, {
          title: `${target.schemeCode ? `${target.schemeCode} · ` : ""}Format ${fmt?.code ?? target.formatId} rejected`,
          body: `Rejected by ${ROLE_LABEL[actor.role]}: ${step.remarks}`,
          href: "/app/approvals",
          targetRole: "beat",
          schemeId: target.schemeId,
        }),
        auditLog: pushAudit(prev.auditLog, {
          actor: actor.name,
          role: ROLE_LABEL[actor.role],
          action: "Submission rejected",
          target: fmt?.code ?? target.formatId,
          details: step.remarks,
        }),
      };
    });
  }, []);

  const refileSubmission = useCallback((id: string, actor: User, remarks: string) => {
    if (actor.role !== "pccf") return;
    const stamp = nowStamp();
    setState((prev) => {
      const target = prev.submissions.find((s) => s.id === id);
      if (!target) return prev;
      const fmt = prev.formats.find((f) => f.id === target.formatId);
      const step: TrailStep = {
        role: ROLE_LABEL[actor.role],
        officer: actor.name,
        action: "Reopened for revised entry",
        remarks: remarks.trim() || "Re-opened after rejection for revised Beat submission.",
        at: stamp,
      };
      const updated: Submission = {
        ...target,
        status: "returned",
        currentLevel: "beat",
        updatedAt: stamp,
        trail: [...target.trail, step],
      };
      return {
        ...prev,
        submissions: [
          updated,
          ...prev.submissions.filter((s) => s.id !== id),
        ],
        auditLog: pushAudit(prev.auditLog, {
          actor: actor.name,
          role: ROLE_LABEL[actor.role],
          action: "Reopened rejected submission",
          target: fmt?.code ?? target.formatId,
          details: step.remarks,
        }),
      };
    });
  }, []);

  // ----- Notices, Docs, Users, Admin -----
  const markNoticeRead = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      notices: prev.notices.map((n) => (n.id === id ? { ...n, unread: false } : n)),
    }));
  }, []);

  const markAllNoticesRead = useCallback(() => {
    setState((prev) => ({
      ...prev,
      notices: prev.notices.map((n) => ({ ...n, unread: false })),
    }));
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

  const resetDemoData = useCallback(() => {
    const fresh = defaultState();
    cachedState = fresh;
    try {
      const serialized = JSON.stringify(fresh);
      cachedRaw = serialized;
      localStorage.setItem(STORAGE_KEY, serialized);
    } catch {
      // ignore
    }
    emitStore();
  }, []);

  const value = useMemo(
    () => ({
      ...state,
      hydrated,
      getModule,
      getFormat,
      formatsForModule,
      getScheme,
      submissionsForUser,
      pendingForUser,
      pendingCountForUser,
      submissionsForScheme,
      createModule,
      updateModule,
      deleteModule,
      createFormat,
      updateFormat,
      deleteFormat,
      createScheme,
      updateScheme,
      deleteScheme,
      attachModuleToScheme,
      detachModuleFromScheme,
      publishScheme,
      createAndPublishScheme,
      archiveScheme,
      saveEntryDraft,
      submitEntry,
      submitNilReturn,
      clearSubmission,
      returnSubmission,
      rejectSubmission,
      refileSubmission,
      markNoticeRead,
      markAllNoticesRead,
      uploadDocument,
      updateUser,
      setNotificationPrefs,
      appendAudit,
      resetDemoData,
    }),
    [
      state,
      hydrated,
      getModule,
      getFormat,
      formatsForModule,
      getScheme,
      submissionsForUser,
      pendingForUser,
      pendingCountForUser,
      submissionsForScheme,
      createModule,
      updateModule,
      deleteModule,
      createFormat,
      updateFormat,
      deleteFormat,
      createScheme,
      updateScheme,
      deleteScheme,
      attachModuleToScheme,
      detachModuleFromScheme,
      publishScheme,
      createAndPublishScheme,
      archiveScheme,
      saveEntryDraft,
      submitEntry,
      submitNilReturn,
      clearSubmission,
      returnSubmission,
      rejectSubmission,
      refileSubmission,
      markNoticeRead,
      markAllNoticesRead,
      uploadDocument,
      updateUser,
      setNotificationPrefs,
      appendAudit,
      resetDemoData,
    ],
  );

  return (
    <PortalContext.Provider value={value}>{children}</PortalContext.Provider>
  );
}

export function usePortalStore() {
  const ctx = useContext(PortalContext);
  if (!ctx) throw new Error("usePortalStore requires PortalStoreProvider");
  return ctx;
}
