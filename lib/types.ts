export type Role = "beat" | "range" | "sdfo" | "dfo" | "pccf";

export type SubmissionStatus =
  | "not_submitted"
  | "draft"
  | "pending"
  | "returned"
  | "resubmitted"
  | "rejected"
  | "nil"
  | "approved";

export type ModuleId =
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
}

export interface FormatRow {
  district: string;
  office: string;
  total?: boolean;
  grand?: boolean;
  values: Record<string, string | number>;
}

export interface ReportFormat {
  id: string;
  code: string;
  title: string;
  module: ModuleId;
  period: string;
  missing?: boolean;
  columns: Column[];
  rows: FormatRow[];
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
  module?: ModuleId;
  scheme?: string;
  year?: string;
  month?: string;
  previewText?: string;
}

export interface FormatEntryDraft {
  id: string;
  formatId: string;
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
