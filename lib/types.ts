export type Role = "beat" | "range" | "dfo" | "sdfo" | "pccf";

export type SubmissionStatus =
  | "not_submitted"
  | "draft"
  | "pending"
  | "returned"
  | "resubmitted"
  | "rejected"
  | "nil"
  | "approved";

export type CoreModuleId =
  | "plantation"
  | "nursery"
  | "smc"
  | "protection"
  | "wildlife"
  | "revenue"
  | "training"
  | "parks"
  | "schemes"
  | "admin";

/** Dynamic module identifier (seeded core slugs or user-created slugs). */
export type ModuleId = string;

export type FieldType =
  | "text"
  | "number"
  | "textarea"
  | "select"
  | "date"
  | "checkbox"
  | "gps";

export type ModuleAccentKey =
  | "emerald"
  | "lime"
  | "sky"
  | "amber"
  | "violet"
  | "yellow"
  | "indigo"
  | "teal"
  | "blue"
  | "rose"
  | "slate";

export type ModuleIconKey =
  | "sprout"
  | "tree-pine"
  | "droplets"
  | "shield-alert"
  | "paw-print"
  | "indian-rupee"
  | "graduation-cap"
  | "compass"
  | "layers"
  | "building-2"
  | "leaf"
  | "flame"
  | "map"
  | "clipboard-list"
  | "microscope"
  | "heart-pulse";

export interface ModuleDefinition {
  id: string;
  name: string;
  blurb: string;
  focus: string;
  tagline: string;
  image: string;
  accentKey: ModuleAccentKey;
  iconKey: ModuleIconKey;
  checklist: string[];
  isCustom?: boolean;
  createdAt?: string;
  createdBy?: string;
}

export type SchemeStatus = "draft" | "published" | "archived";

export interface SchemeModuleAttachment {
  id: string;
  moduleId: string;
  formatId: string;
  instructions?: string;
  required?: boolean;
}

export interface SchemeTargetScope {
  mode: "all" | "district" | "beat";
  districts?: string[];
  beats?: string[];
}

export interface User {
  id: string;
  name: string;
  role: Role;
  title: string;
  office: string;
  district: string;
  subdivision?: string;
  range?: string;
  beat?: string;
  email: string;
}

export interface Subdivision {
  id: string;
  name: string;
  kind: "sdfo" | "wlw" | "zoo";
}

export interface District {
  id: string;
  name: string;
  subdivisions: Subdivision[];
}

export interface ForestRange {
  id: string;
  name: string;
  districtId: string;
  districtName: string;
  subdivisionId: string;
  subdivisionName: string;
}

export interface BeatOffice {
  id: string;
  name: string;
  rangeId: string;
  rangeName: string;
  districtName: string;
  subdivisionName: string;
}

export interface Column {
  key: string;
  label: string;
  numeric?: boolean;
  type?: FieldType;
  required?: boolean;
  unit?: string;
  placeholder?: string;
  options?: string[];
  helpText?: string;
}

export interface FormatRow {
  district: string;
  office: string;
  total?: boolean;
  grand?: boolean;
  schemeCode?: string;
  submissionId?: string;
  values: Record<string, string | number>;
}

export interface ReportFormat {
  id: string;
  code: string;
  title: string;
  module: string;
  period: string;
  schemeId?: string;
  isCustom?: boolean;
  missing?: boolean;
  columns: Column[];
  rows: FormatRow[];
  createdAt?: string;
  createdBy?: string;
}

export interface TrailStep {
  role: string;
  officer: string;
  action: string;
  remarks: string;
  at: string;
}

export interface Submission {
  id: string;
  formatId: string;
  moduleId?: string;
  schemeId?: string;
  schemeName?: string;
  schemeCode?: string;
  entryId?: string;
  rowsData?: Record<string, string>[];
  remarks?: string;
  attachment?: string;
  office: string;
  district: string;
  period: string;
  status: SubmissionStatus;
  currentLevel: Role | "done";
  updatedAt: string;
  trail: TrailStep[];
}

export interface Notice {
  id: string;
  title: string;
  body: string;
  at: string;
  unread: boolean;
  href: string;
  targetRole?: Role | "all";
  schemeId?: string;
}

export interface DocItem {
  id: string;
  name: string;
  kind: string;
  office: string;
  period: string;
  size: string;
  district?: string;
  subdivision?: string;
  module?: string;
  scheme?: string;
  year?: string;
  month?: string;
  previewText?: string;
}

export interface FormatEntryDraft {
  id: string;
  formatId: string;
  submissionId?: string;
  schemeId?: string;
  office: string;
  district: string;
  period: string;
  rows: Record<string, string>[];
  remarks?: string;
  attachment?: string;
  status: "draft" | "submitted";
  updatedAt: string;
}

export interface AuditLogEntry {
  id: string;
  at: string;
  actor: string;
  role: string;
  action: string;
  target: string;
  details?: string;
}

export interface NotificationPrefs {
  email: boolean;
  sms: boolean;
  deadlineReminders: boolean;
  approvalAlerts: boolean;
}
