import axios from "axios";

const instance = axios.create({
  baseURL: "http://localhost:8080", // 필요시 수정
  withCredentials: true, // ✅ refreshToken 쿠키 전송
});

let isRefreshing = false;
let refreshWaiters = [];

// 기다리던 요청들에게 "새 토큰" 또는 "실패"를 알려줌
const notifyWaiters = (newToken) => {
  refreshWaiters.forEach(({ resolve, reject }) => {
    if (newToken) resolve(newToken);
    else reject(new Error("REFRESH_FAILED"));
  });
  refreshWaiters = [];
};

instance.interceptors.request.use((config) => {
  const token = localStorage.getItem("accessToken");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

instance.interceptors.response.use(
  (res) => res,
  async (error) => {
    const original = error.config;

    // 네트워크 에러(서버 다운 등)면 그대로 던짐
    if (!error.response) return Promise.reject(error);

    // refresh 요청 자체가 401이면 무한루프 방지
    const isRefreshCall =
      original?.url?.includes("/api/auth/refresh") ||
      original?.url?.endsWith("/api/auth/refresh");

    if (error.response.status === 401 && !original._retry && !isRefreshCall) {
      original._retry = true;

      // 이미 refresh 중이면 결과를 기다렸다가 재시도
      if (isRefreshing) {
        try {
          const newToken = await new Promise((resolve, reject) => {
            refreshWaiters.push({ resolve, reject });
          });
          original.headers.Authorization = `Bearer ${newToken}`;
          return instance(original);
        } catch (e) {
          // refresh 실패 → 로그인으로
          localStorage.removeItem("accessToken");
          window.location.href = "/login";
          return Promise.reject(e);
        }
      }

      try {
        isRefreshing = true;

        const refreshRes = await instance.post("/api/auth/refresh");
        // ✅ ApiResponse<RefreshResponse>: { data: { accessToken } }
        const newAccess = refreshRes.data?.data?.accessToken;
        if (!newAccess) throw new Error("NO_ACCESS_IN_REFRESH");

        localStorage.setItem("accessToken", newAccess);
        notifyWaiters(newAccess);

        original.headers.Authorization = `Bearer ${newAccess}`;
        return instance(original);
      } catch (e) {
        localStorage.removeItem("accessToken");
        notifyWaiters(null);
        window.location.href = "/login";
        return Promise.reject(e);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error);
  }
);

export default instance;
