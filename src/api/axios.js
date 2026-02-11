import axios from "axios";

export const api = axios.create({
  baseURL: "http://localhost:8080",
  withCredentials: true,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("accessToken");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  } else {
    delete config.headers.Authorization;
  }
  return config;
});

let isRefreshing = false;
let queue = [];

const processQueue = (error, newToken = null) => {
  queue.forEach(({ resolve, reject }) => {
    if (error) reject(error);
    else resolve(newToken);
  });
  queue = [];
};

api.interceptors.response.use(
  (res) => res,
  async (err) => {
    const original = err.config;

    if (!err.response) return Promise.reject(err);

    if (original?.url?.includes("/api/auth/refresh")) {
      localStorage.removeItem("accessToken");
      return Promise.reject(err);
    }

    if (err.response.status !== 401 || original._retry) {
      return Promise.reject(err);
    }
    original._retry = true;

    if (isRefreshing) {
      return new Promise((resolve, reject) => {
        queue.push({ resolve, reject });
      }).then((newToken) => {
        original.headers.Authorization = `Bearer ${newToken}`;
        return api(original);
      });
    }

    isRefreshing = true;

    try {
      const refreshRes = await api.post("/api/auth/refresh");
      const newToken = refreshRes.data?.data?.accessToken ?? refreshRes.data?.accessToken;

      if (!newToken) throw new Error("No accessToken from refresh");

      localStorage.setItem("accessToken", newToken);

      processQueue(null, newToken);

      original.headers.Authorization = `Bearer ${newToken}`;
      return api(original);
    } catch (refreshErr) {
      processQueue(refreshErr, null);
      localStorage.removeItem("accessToken");
      return Promise.reject(refreshErr);
    } finally {
      isRefreshing = false;
    }
  }
);
