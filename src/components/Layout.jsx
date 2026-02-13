import { Link, NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { useEffect, useMemo, useState } from "react";
import { useAuth } from "../auth/AuthContext";
import { fetchStatusCounts } from "../api/requestApi";
import { STATUS_META } from "../constants/requestStatus";

export default function Layout() {
  const { me, isAuthed, logout, booting } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [counts, setCounts] = useState({});

  const loadCounts = async () => {
    try {
      const c = await fetchStatusCounts();
      setCounts(c || {});
    } catch {
      setCounts({});
    }
  };

  // ✅ 훅은 항상 실행되게!
  useEffect(() => {
    if (!booting) loadCounts(); // booting 끝난 뒤에만 불러오기
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [booting]);

  // ✅ 현재 /requests?status=... 읽어서 active 표시
  const selectedStatus = useMemo(() => {
    if (!location.pathname.startsWith("/requests")) return null;
    const sp = new URLSearchParams(location.search);
    return sp.get("status"); // 없으면 null
  }, [location.pathname, location.search]);

  const onLogout = async () => {
    await logout();
    navigate("/login");
  };

  const goRequestsWithStatus = (status) => {
    if (!status) navigate("/requests");
    else navigate(`/requests?status=${status}`);
  };

  const STATUS_ORDER = ["RECEIVED", "IN_PROGRESS", "COMPLETED", "REJECTED"];

  useEffect(() => {
    if (!booting) loadCounts();
  }, [booting, location.pathname]);

  // ✅ 로딩은 여기서 return으로 끊지 말고, 아래 JSX에서 조건부로 보여줌
  return (
    <div className="blueprint" style={{ minHeight: "100vh" }}>
      {booting ? (
        <div style={{ padding: 24 }}>로딩중...</div>
      ) : (
        <>
          {/* Top Bar */}
          <header
            className="card"
            style={{
              margin: 16,
              padding: "14px 16px",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              borderRadius: 18,
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <div
                style={{
                  width: 38,
                  height: 38,
                  borderRadius: 12,
                  border: "1px solid rgba(231,238,248,0.14)",
                  background: "rgba(255,255,255,0.03)",
                  display: "grid",
                  placeItems: "center",
                  fontWeight: 900,
                  color: "var(--accent)",
                }}
                title="Facility"
              >
                ▦
              </div>

              <div>
                <Link style={{ textDecoration: "none", fontWeight: 800 }} to="/">
                  내빌딩어때
                </Link>
                <div style={{ fontSize: 12, color: "var(--muted)", marginTop: 2 }}>
                  시설 유지보수 · 민원 관리
                </div>
              </div>
            </div>

            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              {isAuthed ? (
                <>
                  <span className="badge">
                    <span
                      style={{
                        width: 8,
                        height: 8,
                        borderRadius: 99,
                        background: "var(--success)",
                        display: "inline-block",
                      }}
                    />
                    {me?.nickname ?? me?.loginId} · {me?.role}
                  </span>
                  <button className="btn" onClick={onLogout}>
                    로그아웃
                  </button>
                </>
              ) : (
                <Link className="btn" to="/login" style={{ textDecoration: "none" }}>
                  로그인
                </Link>
              )}
            </div>
          </header>

          {/* Grid */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "260px 1fr",
              gap: 16,
              padding: "0 16px 16px",
            }}
          >
            {/* Sidebar */}
            <aside className="card" style={{ padding: 14, height: "calc(100vh - 120px)" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
                <div style={{ fontWeight: 800 }}>작업 메뉴</div>
                <span style={{ fontSize: 12, color: "var(--muted)" }}>v0.1</span>
              </div>

              <div style={{ marginTop: 12, borderTop: "1px solid var(--line)" }} />

              <nav style={{ display: "flex", flexDirection: "column", gap: 6, marginTop: 12 }}>
                <NavLink to="/" className={({ isActive }) => "navlink" + (isActive ? " active" : "")}>
                  🏢 대시보드
                </NavLink>

                <NavLink to="/requests" className={({ isActive }) => "navlink" + (isActive ? " active" : "")}>
                  🧰 민원/작업 요청
                </NavLink>

                {isAuthed && me?.role === "ADMIN" && (
                  <NavLink to="/admin" className={({ isActive }) => "navlink" + (isActive ? " active" : "")}>
                    🛡️ 관리자
                  </NavLink>
                )}
              </nav>

              <div style={{ marginTop: 14, borderTop: "1px solid var(--line)" }} />

              {/* Status panel */}
              <div style={{ marginTop: 12 }}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                  <div style={{ fontSize: 12, color: "var(--muted)" }}>현장 상태</div>
                  <button
                    className="btn"
                    onClick={loadCounts}
                    style={{ padding: "6px 10px", fontSize: 12, opacity: 0.9 }}
                    title="상태 카운트 새로고침"
                  >
                    ↻
                  </button>
                </div>

                <div style={{ marginTop: 8, display: "grid", gap: 8 }}>
                  {STATUS_ORDER.map((key) => {
                    const meta = STATUS_META[key];
                    const active = selectedStatus === key;
                    const cnt = counts?.[key] ?? 0;

                    return (
                      <button
                        key={key}
                        className="badge"
                        onClick={() => goRequestsWithStatus(active ? null : key)}
                        style={{
                          justifyContent: "space-between",
                          cursor: "pointer",
                          borderColor: active ? "rgba(255,255,255,0.28)" : "var(--line)",
                          background: active ? "rgba(255,255,255,0.06)" : undefined,
                        }}
                      >
                        <span>{meta?.label ?? key}</span>
                        <strong style={{ color: "var(--accent)" }}>{cnt}</strong>
                      </button>
                    );
                  })}

                  <div className="badge" style={{ justifyContent: "space-between", opacity: 0.9 }}>
                    <span>총 민원</span>
                    <strong style={{ color: "var(--text)" }}>{counts?.TOTAL ?? 0}</strong>
                  </div>
                </div>
              </div>
            </aside>

            {/* Main */}
            <main className="card" style={{ padding: 16, minHeight: "calc(100vh - 120px)" }}>
              <Outlet />
            </main>
          </div>
        </>
      )}
    </div>
  );
}
