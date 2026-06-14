import { getToken } from "@/lib/auth/token";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

type ApiOptions = RequestInit & {
  token?: string;
};

export async function apiRequest<T>(path: string, options: ApiOptions = {}): Promise<T> {
  const headers = new Headers(options.headers);

  if (!headers.has("Content-Type") && options.body) {
    headers.set("Content-Type", "application/json");
  }

  const token = options.token ?? getToken();
  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers,
  });

  const payload = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(payload?.message || "Erreur API");
  }

  return payload as T;
}

export const api = {
  dashboard: () => apiRequest<DashboardResponse>("/dashboard"),
  machines: (query = "") => apiRequest<ListResponse<Machine>>(`/machines${query}`),
  createMachine: (body: Partial<Machine>) =>
    apiRequest<ItemResponse<Machine>>("/machines", jsonPost(body)),
  patches: (query = "") => apiRequest<ListResponse<Patch>>(`/patches${query}`),
  patchStats: () =>
    apiRequest<{ success: boolean; bySeverity: Array<{ _id: string; value: number }>; byStatus: Array<{ _id: string; value: number }> }>("/patches/stats"),
  createPatch: (body: Partial<Patch>) =>
    apiRequest<ItemResponse<Patch>>("/patches", jsonPost(body)),
  updatePatch: (id: string, body: Partial<Patch>) =>
    apiRequest<ItemResponse<Patch>>(`/patches/${id}`, jsonPatch(body)),
  deletePatch: (id: string) =>
    apiRequest<ItemResponse<Patch>>(`/patches/${id}`, { method: "DELETE" }),
  executions: (query = "") => apiRequest<ListResponse<Execution>>(`/executions${query}`),
  createExecution: (body: Partial<Execution>) =>
    apiRequest<ItemResponse<Execution>>("/executions", jsonPost(body)),
  launchScan: (body: { target?: string; playbook?: string; actor?: string } = {}) =>
    apiRequest<ItemResponse<Execution> & { scanned: number }>("/executions/scan", jsonPost(body)),
  approvals: (query = "") => apiRequest<ListResponse<Approval>>(`/approvals${query}`),
  decideApproval: (
    id: string,
    body: { status: string; reviewedBy?: string; scheduledFor?: string },
  ) => apiRequest<ItemResponse<Approval>>(`/approvals/${id}/decision`, jsonPatch(body)),
  blacklists: (query = "") => apiRequest<ListResponse<Blacklist>>(`/blacklists${query}`),
  createBlacklist: (body: Partial<Blacklist>) =>
    apiRequest<ItemResponse<Blacklist>>("/blacklists", jsonPost(body)),
  deleteBlacklist: (id: string) =>
    apiRequest<ItemResponse<Blacklist>>(`/blacklists/${id}`, { method: "DELETE" }),
  users: (query = "") => apiRequest<ListResponse<User>>(`/users${query}`),
  createUser: (body: Partial<User> & { password: string }) =>
    apiRequest<ItemResponse<User>>("/users", jsonPost(body)),
  updateUser: (id: string, body: Partial<User>) =>
    apiRequest<ItemResponse<User>>(`/users/${id}`, jsonPatch(body)),
  auditLogs: (query = "") => apiRequest<ListResponse<AuditLog>>(`/audit-logs${query}`),
  notifications: (query = "") => apiRequest<ListResponse<Notification>>(`/notifications${query}`),
  createNotification: (body: Partial<Notification>) =>
    apiRequest<ItemResponse<Notification>>("/notifications", jsonPost(body)),
  updateNotification: (id: string, body: Partial<Notification>) =>
    apiRequest<ItemResponse<Notification>>(`/notifications/${id}`, jsonPatch(body)),
  deleteNotification: (id: string) =>
    apiRequest<ItemResponse<Notification>>(`/notifications/${id}`, { method: "DELETE" }),
  settings: (query = "") => apiRequest<ListResponse<Setting>>(`/settings${query}`),
  createSetting: (body: Partial<Setting>) =>
    apiRequest<ItemResponse<Setting>>("/settings", jsonPost(body)),
  updateSetting: (id: string, body: Partial<Setting>) =>
    apiRequest<ItemResponse<Setting>>(`/settings/${id}`, jsonPatch(body)),
  ad: () => apiRequest<{ success: boolean; item: AdConnection | null }>("/ad"),
  updateAd: (body: Partial<AdConnection>) =>
    apiRequest<{ success: boolean; item: AdConnection }>("/ad", jsonPatch(body)),
  syncAd: () =>
    apiRequest<{ success: boolean; item: AdConnection }>("/ad/sync", { method: "POST" }),
  reportCompliance: () => apiRequest<ReportResponse>("/reports/compliance"),
  reportPatches: () => apiRequest<ReportResponse>("/reports/patches"),
  reportExecutions: () => apiRequest<ReportResponse>("/reports/executions"),
  reportAudit: () => apiRequest<ReportResponse>("/reports/audit"),
  approvalMachines: (id: string) =>
    apiRequest<{ success: boolean; items: Machine[]; total: number }>(`/approvals/${id}/machines`),
  blacklistMachines: (id: string) =>
    apiRequest<{ success: boolean; items: Machine[]; total: number }>(`/blacklists/${id}/machines`),
  me: () => apiRequest<{ success: boolean; user: User }>("/auth/me"),
  login: (body: { login?: string; email?: string; password: string }) =>
    apiRequest<AuthResponse>("/auth/login", {
      method: "POST",
      body: JSON.stringify(body),
    }),
  register: (body: { login: string; email: string; password: string; role?: string }) =>
    apiRequest<AuthResponse>("/auth/register", jsonPost(body)),
};

const jsonPost = (body: unknown): RequestInit => ({
  method: "POST",
  body: JSON.stringify(body),
});

const jsonPatch = (body: unknown): RequestInit => ({
  method: "PATCH",
  body: JSON.stringify(body),
});

export function downloadJson(filename: string, data: unknown) {
  downloadBlob(filename, JSON.stringify(data, null, 2), "application/json");
}

export function downloadCsv(filename: string, rows: Array<Record<string, unknown>>) {
  if (!rows.length) {
    downloadBlob(filename, "", "text/csv;charset=utf-8");
    return;
  }

  const headers = Object.keys(rows[0]);
  const csv = [
    headers.join(","),
    ...rows.map((row) =>
      headers.map((header) => `"${String(row[header] ?? "").replaceAll('"', '""')}"`).join(","),
    ),
  ].join("\n");

  downloadBlob(filename, csv, "text/csv;charset=utf-8");
}

function downloadBlob(filename: string, content: string, type: string) {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

export type ListResponse<T> = {
  success: boolean;
  items: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
};

export type ItemResponse<T> = {
  success: boolean;
  item: T;
};

export type Machine = {
  _id: string;
  name: string;
  os: string;
  osFamily: string;
  ip: string;
  adGroup?: string;
  department?: string;
  type?: string;
  complianceStatus: string;
  complianceScore: number;
  lastScanAt?: string;
};

export type Patch = {
  _id: string;
  patchId: string;
  title: string;
  description?: string;
  product: string;
  osFamily: string;
  severity: string;
  status: string;
  releaseDate?: string;
  cves?: string[];
  requiresReboot?: boolean;
  affectedMachines?: number;
};

export type Execution = {
  _id: string;
  executionId: string;
  playbook: string;
  target: string;
  type: string;
  status: string;
  launchedBy: string;
  startedAt?: string;
  duration?: string;
  log?: string;
};

export type Approval = {
  _id: string;
  patchId: string;
  title: string;
  product?: string;
  severity: string;
  status: string;
  description?: string;
  affectedMachines?: number;
  releaseDate?: string;
  createdAt?: string;
};

export type Blacklist = {
  _id: string;
  patchId: string;
  title: string;
  reason: string;
  description?: string;
  addedBy: string;
  impactedMachines?: number;
  createdAt?: string;
};

export type User = {
  _id: string;
  login: string;
  email: string;
  role: string;
  active: boolean;
  lastLoginAt?: string;
};

export type AuditLog = {
  _id: string;
  user: string;
  action: string;
  object: string;
  detail?: string;
  ip?: string;
  createdAt: string;
};

export type Notification = {
  _id: string;
  title: string;
  message: string;
  level: "info" | "success" | "warning" | "error";
  read: boolean;
  targetRole?: "Tous" | "Administrateur" | "Operateur" | "Auditeur";
  createdAt: string;
};

export type Setting = {
  _id: string;
  key: string;
  value: unknown;
  description?: string;
};

export type AdConnection = {
  _id: string;
  status: string;
  domainController?: string;
  protocol?: string;
  port?: number;
  lastSyncAt?: string;
  users: number;
  groups: number;
  computers: number;
  syncedOus: number;
  ous: Array<{ name: string; machines: number; _id?: string }>;
};

export type ReportResponse = {
  success: boolean;
  type?: string;
  generatedAt?: string;
  total: number;
  statuses?: Array<{ _id: string; value: number; avgScore?: number }>;
  byOs?: Array<{ _id: string; value: number; avgScore?: number }>;
  byStatus?: Array<{ _id: string; value: number }>;
  bySeverity?: Array<{ _id: string; value: number }>;
  byType?: Array<{ _id: string; value: number }>;
  byAction?: Array<{ _id: string; value: number }>;
  recent?: AuditLog[];
};

export type DashboardResponse = {
  success: boolean;
  kpis: {
    totalMachines: number;
    globalScore: number;
    pendingApprovals: number;
  };
  machineStatus: Array<{ _id: string; value: number }>;
  machinesByOs: Array<{ _id: string; value: number }>;
  patchesBySeverity: Array<{ _id: string; value: number }>;
  patchStatus: Array<{ _id: string; value: number }>;
  recentExecutions: Execution[];
  recentActivity: Array<{
    _id: string;
    user: string;
    action: string;
    object: string;
    detail?: string;
    createdAt: string;
  }>;
};

export type AuthResponse = {
  success: boolean;
  token: string;
  user: {
    id: string;
    login: string;
    email: string;
    role: string;
    active: boolean;
  };
};
