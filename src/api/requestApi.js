import api from "./axios";

// ✅ ApiResponse<T>에서 data만 꺼내기
const unwrap = (res) => res.data?.data;

export const fetchRequests = async ({ page = 0, size = 12, category, status, keyword }) => {
  const params = { page, size };
  if (category && category !== "ALL") params.category = category;
  if (status && status !== "ALL") params.status = status;
  if (keyword) params.keyword = keyword;

  const res = await api.get("/api/requests", { params });
  return unwrap(res);
};

export const fetchRequestDetail = async (requestId) => {
  const res = await api.get(`/api/requests/${requestId}`);
  return unwrap(res);
};

export const fetchCategories = async () => {
  const res = await api.get("/api/requests/categories");
  return unwrap(res) || [];
};

export const createRequestMultipart = async ({ title, category, location, content, images }) => {
  const form = new FormData();
  form.append("data", JSON.stringify({ title, category, location, content }));

  if (images?.length) {
    images.forEach((file) => form.append("images", file));
  }

  const res = await api.post("/api/requests", form, {
    headers: { "Content-Type": "multipart/form-data" },
  });

  return unwrap(res);
};

export const fetchMe = async () => {
  const res = await api.get("/api/users/me");
  return unwrap(res);
};

// ✅ 관리자: 민원 상태 변경
export const adminUpdateRequestStatus = async (requestId, status) => {
  const res = await api.patch(`/api/admin/requests/${requestId}/status`, { status });
  return unwrap(res);
};

// ✅ 관리자: 메모 수정
export const adminUpdateAdminNote = async (requestId, adminNote) => {
  const res = await api.patch(`/api/admin/requests/${requestId}/admin-note`, { adminNote });
  return unwrap(res);
};

// ✅ 회원가입
export const signup = async ({ loginId, password, nickname, email }) => {
  const res = await api.post("/api/auth/signup", { loginId, password, nickname, email });
  return unwrap(res);
};

// ✅ 상태별 카운트
export const fetchStatusCounts = async () => {
  const res = await api.get("/api/requests/status-counts");
  return unwrap(res) || {};
};
