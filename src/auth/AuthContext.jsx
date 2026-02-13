import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import api from "../api/axios";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [accessToken, setAccessToken] = useState(() => localStorage.getItem("accessToken"));
  const [me, setMe] = useState(null);
  const [booting, setBooting] = useState(true);

  const setToken = (token) => {
    setAccessToken(token);
    if (token) localStorage.setItem("accessToken", token);
    else localStorage.removeItem("accessToken");
  };

  const fetchMe = async () => {
    const res = await api.get("/api/users/me");
    const body = res.data?.data ?? res.data;   // ✅ ApiResponse/순수응답 둘 다 대응
    setMe(body);
    return body;
  };

  const bootstrap = async () => {
    try {
      const res = await api.post("/api/auth/refresh");
      const token = res.data?.data?.accessToken ?? res.data?.accessToken;

      if (token) setToken(token);

      await fetchMe();
    } catch (e) {
      setToken(null);
      setMe(null);
    } finally {
      setBooting(false);
    }
  };

  const logout = async () => {
    try {
      await api.post("/api/auth/logout");
    } finally {
      setToken(null);
      setMe(null);
    }
  };

  useEffect(() => {
    bootstrap();
  }, []);

  const value = useMemo(
    () => ({
      accessToken,
      me,
      booting,
      isAuthed: !!accessToken && !!me,
      setToken,
      setMe,
      fetchMe,
      bootstrap,
      logout,
    }),
    [accessToken, me, booting]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
