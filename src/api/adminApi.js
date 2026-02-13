import api from "./axios";

// ✅ ApiResponse<T>에서 data만 꺼내기
const unwrap = (res) => res.data?.data;

// ===== Users =====
export const adminFetchUsers = async () => {
  const res = await api.get("/api/admin/users");
  return unwrap(res) || [];
};

export const adminUpdateUserRole = async (userId, role) => {
  const res = await api.patch(`/api/admin/users/${userId}/role`, { role });
  return unwrap(res);
};

export const adminUpdateUserActive = async (userId, active) => {
  const res = await api.patch(`/api/admin/users/${userId}/active`, { active });
  return unwrap(res);
};

// ===== Stats =====
export const adminFetchStats = async () => {
  const res = await api.get("/api/admin/stats");
  return unwrap(res) || null;
};

// ===== System =====
export const adminFetchSystemHealth = async () => {
  const res = await api.get("/api/admin/system/health");
  return unwrap(res);
};

// ===== Categories (Admin) =====
export const adminFetchCategories = async () => {
  const res = await api.get("/api/admin/categories");
  return unwrap(res) || [];
};

export const adminCreateCategory = async (name) => {
  const res = await api.post("/api/admin/categories", { name });
  return unwrap(res);
};

export const adminDeactivateCategory = async (categoryId) => {
  const res = await api.patch(`/api/admin/categories/${categoryId}/deactivate`);
  return unwrap(res);
};

export const adminActivateCategory = async (categoryId) => {
  const res = await api.patch(`/api/admin/categories/${categoryId}/activate`);
  return unwrap(res);
};

export const adminDeleteCategoryHard = async (categoryId) => {
  const res = await api.delete(`/api/admin/categories/${categoryId}`);
  return unwrap(res);
};

// ===== Admin Logs (기존 시스템 로그 - 필요하면 유지) =====
export const adminFetchLogs = async (params = {}) => {
  const res = await api.get("/api/admin/logs", { params });
  return unwrap(res);
};

// ===== Request Status History (Admin) =====
export const adminFetchRequestStatusHistory = async (params = {}) => {
  // params 예: { page:0, size:20, requestId: 3, actorLoginId:"admin", from:"2026-02-01T00:00:00", to:"2026-02-13T23:59:59" }
  const res = await api.get("/api/admin/request-status-history", { params });
  return unwrap(res); // PageResponse<RequestStatusHistoryResponse>
};

// ===== Notices (Admin) =====
export const adminFetchNotices = async () => {
  const res = await api.get("/api/admin/notices");
  return unwrap(res) || [];
};

export const adminCreateNotice = async (title, body) => {
  const res = await api.post("/api/admin/notices", { title, body });
  return unwrap(res); // NoticeResponse
};