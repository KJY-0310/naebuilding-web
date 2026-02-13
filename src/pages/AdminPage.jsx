// src/pages/AdminPage.jsx
import { useEffect, useMemo, useState } from "react";
import { useAuth } from "../auth/AuthContext";
import {
  adminFetchStats,
  adminFetchSystemHealth,
  adminFetchUsers,
  adminUpdateUserActive,
  adminUpdateUserRole,
  adminFetchCategories,
  adminCreateCategory,
  adminDeactivateCategory,
  adminActivateCategory,
  adminDeleteCategoryHard,
  adminFetchRequestStatusHistory,
  adminCreateNotice,
} from "../api/adminApi";

const TABS = [
  { key: "users", label: "👥 사용자 관리" },
  { key: "stats", label: "📈 통계" },
  { key: "system", label: "🛠️ 시스템" },
];

export default function AdminPage() {
  const { me } = useAuth();

  const isAdmin = me?.role === "ADMIN";
  if (!isAdmin) {
    return (
      <div className="page-container">
        <div className="card" style={{ padding: 18, borderColor: "rgba(255,107,107,0.35)" }}>
          <div style={{ fontWeight: 900, color: "var(--danger)" }}>접근 불가</div>
          <div style={{ marginTop: 8, color: "var(--muted)", fontSize: 13 }}>
            관리자(ADMIN)만 접근할 수 있습니다.
          </div>
        </div>
      </div>
    );
  }

  const [tab, setTab] = useState("users");

  return (
    <div className="page-container">
      <div className="page-head">
        <div>
          <div className="page-title">관리자 패널</div>
          <div className="page-subtitle">사용자/통계/운영 설정을 관리합니다.</div>
        </div>
      </div>

      <div className="card" style={{ padding: 12, marginBottom: 12 }}>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          {TABS.map((t) => (
            <button
              key={t.key}
              className="btn"
              onClick={() => setTab(t.key)}
              style={{
                background: tab === t.key ? "rgba(246,196,69,0.14)" : "rgba(255,255,255,0.04)",
                borderColor: tab === t.key ? "rgba(246,196,69,0.45)" : "var(--line)",
                fontWeight: tab === t.key ? 900 : 700,
              }}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {tab === "users" && <UsersTab />}
      {tab === "stats" && <StatsTab />}
      {tab === "system" && <SystemTab />}
    </div>
  );
}

/* ===========================
   Users Tab
=========================== */
function UsersTab() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");

  const [q, setQ] = useState("");
  const [roleFilter, setRoleFilter] = useState("ALL");
  const [activeFilter, setActiveFilter] = useState("ALL");

  const load = async () => {
    setLoading(true);
    setErr("");
    try {
      const list = await adminFetchUsers();
      setUsers(list);
    } catch {
      setErr("사용자 목록을 불러오지 못했습니다.");
      setUsers([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const filtered = useMemo(() => {
    const keyword = q.trim().toLowerCase();
    return users
      .filter((u) => {
        if (roleFilter !== "ALL" && u.role !== roleFilter) return false;
        if (activeFilter !== "ALL") {
          const want = activeFilter === "ACTIVE";
          if (!!u.active !== want) return false;
        }
        if (!keyword) return true;
        return (
          String(u.loginId || "").toLowerCase().includes(keyword) ||
          String(u.nickname || "").toLowerCase().includes(keyword) ||
          String(u.email || "").toLowerCase().includes(keyword) ||
          String(u.role || "").toLowerCase().includes(keyword)
        );
      })
      .sort((a, b) => (b.userId ?? 0) - (a.userId ?? 0));
  }, [users, q, roleFilter, activeFilter]);

  const onToggleRole = async (u) => {
    const next = u.role === "ADMIN" ? "USER" : "ADMIN";
    const ok = window.confirm(`"${u.loginId}"의 역할을 ${u.role} → ${next} 로 변경할까요?`);
    if (!ok) return;

    try {
      await adminUpdateUserRole(u.userId, next);
      await load();
    } catch {
      alert("역할 변경 실패 (권한/서버 확인)");
    }
  };

  const onToggleActive = async (u) => {
    const next = !u.active;
    const ok = window.confirm(`"${u.loginId}" 계정을 ${next ? "활성" : "정지"} 처리할까요?`);
    if (!ok) return;

    try {
      await adminUpdateUserActive(u.userId, next);
      await load();
    } catch {
      alert("활성/정지 변경 실패 (권한/서버 확인)");
    }
  };

  return (
    <div className="card" style={{ padding: 16 }}>
      <div style={{ display: "flex", justifyContent: "space-between", gap: 10, flexWrap: "wrap" }}>
        <div>
          <div style={{ fontWeight: 900, fontSize: 16 }}>사용자 목록</div>
          <div style={{ fontSize: 12, color: "var(--muted)", marginTop: 4 }}>
            역할 변경, 계정 활성/정지, 가입일 확인
          </div>
        </div>

        <button className="btn" onClick={load} disabled={loading}>
          {loading ? "불러오는중..." : "새로고침"}
        </button>
      </div>

      <div style={{ marginTop: 12, display: "grid", gridTemplateColumns: "1.2fr 0.8fr 0.8fr", gap: 10 }}>
        <input
          className="input"
          placeholder="검색 (아이디/닉네임/이메일/역할)"
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />

        <select className="input" value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)}>
          <option value="ALL">전체 역할</option>
          <option value="USER">USER</option>
          <option value="ADMIN">ADMIN</option>
        </select>

        <select className="input" value={activeFilter} onChange={(e) => setActiveFilter(e.target.value)}>
          <option value="ALL">전체 상태</option>
          <option value="ACTIVE">활성</option>
          <option value="INACTIVE">정지</option>
        </select>
      </div>

      {err && (
        <div className="badge" style={{ marginTop: 12, borderColor: "rgba(255,107,107,0.35)", color: "var(--danger)" }}>
          {err}
        </div>
      )}

      <div style={{ marginTop: 12, overflowX: "auto" }}>
        <table style={{ width: "100%", borderCollapse: "separate", borderSpacing: 0 }}>
          <thead>
            <tr style={{ textAlign: "left", fontSize: 12, color: "var(--muted)" }}>
              <th style={thStyle}>ID</th>
              <th style={thStyle}>로그인ID</th>
              <th style={thStyle}>닉네임</th>
              <th style={thStyle}>이메일</th>
              <th style={thStyle}>역할</th>
              <th style={thStyle}>상태</th>
              <th style={thStyle}>가입일</th>
              <th style={thStyle}>작업</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td style={tdStyle} colSpan={8}>불러오는 중...</td>
              </tr>
            ) : filtered.length === 0 ? (
              <tr>
                <td style={tdStyle} colSpan={8}>표시할 사용자가 없습니다.</td>
              </tr>
            ) : (
              filtered.map((u) => (
                <tr key={u.userId}>
                  <td style={tdStyle}>{u.userId}</td>
                  <td style={tdStyle}><span style={{ fontWeight: 900, color: "var(--text)" }}>{u.loginId}</span></td>
                  <td style={tdStyle}>{u.nickname}</td>
                  <td style={tdStyle}>{u.email}</td>
                  <td style={tdStyle}><span className="badge" style={{ color: "var(--text)" }}>{u.role}</span></td>
                  <td style={tdStyle}>
                    <span
                      className="badge"
                      style={{
                        color: "var(--text)",
                        borderColor: u.active ? "rgba(46,213,115,0.35)" : "rgba(255,107,107,0.35)",
                        background: u.active ? "rgba(46,213,115,0.10)" : "rgba(255,107,107,0.10)",
                      }}
                    >
                      {u.active ? "활성" : "정지"}
                    </span>
                  </td>
                  <td style={tdStyle}>{formatDate(u.createdAt)}</td>
                  <td style={tdStyle}>
                    <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                      <button className="btn" style={{ padding: "8px 10px" }} onClick={() => onToggleRole(u)}>역할변경</button>
                      <button
                        className="btn"
                        style={{ padding: "8px 10px", borderColor: u.active ? "rgba(255,107,107,0.35)" : "rgba(46,213,115,0.35)" }}
                        onClick={() => onToggleActive(u)}
                      >
                        {u.active ? "정지" : "활성"}
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

const thStyle = {
  padding: "10px 10px",
  borderBottom: "1px solid var(--line)",
  position: "sticky",
  top: 0,
  background: "rgba(15, 26, 45, 0.92)",
};

const tdStyle = {
  padding: "12px 10px",
  borderBottom: "1px solid rgba(231,238,248,0.08)",
  fontSize: 13,
  color: "var(--muted)",
  verticalAlign: "middle",
};

/* ===========================
   Stats Tab
=========================== */
function StatsTab() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");

  const load = async () => {
    setLoading(true);
    setErr("");
    try {
      const s = await adminFetchStats();
      setStats(s);
    } catch {
      setErr("통계를 불러오지 못했습니다.");
      setStats(null);
    } finally {
      setLoading(false);
    }
  };

  const STATUS_LABEL = {
    RECEIVED: "접수",
    IN_PROGRESS: "처리중",
    COMPLETED: "완료",
    REJECTED: "반려",
  };

  useEffect(() => {
    load();
  }, []);

  const status = stats?.status || {};
  const total = Object.values(status).reduce((a, b) => a + (Number(b) || 0), 0);

  const completionRate = stats?.completionRate ?? 0;
  const rejectRate = stats?.rejectRate ?? 0;

  const monthly = stats?.monthly || [];
  const maxMonthly = Math.max(1, ...monthly.map((m) => Number(m.count) || 0));

  return (
    <div className="card" style={{ padding: 16 }}>
      <div style={{ display: "flex", justifyContent: "space-between", gap: 10, flexWrap: "wrap" }}>
        <div>
          <div style={{ fontWeight: 900, fontSize: 16 }}>통계</div>
          <div style={{ fontSize: 12, color: "var(--muted)", marginTop: 4 }}>
            월별 민원 수 · 상태별 분포 · 처리율/반려율
          </div>
        </div>
        <button className="btn" onClick={load} disabled={loading}>
          {loading ? "불러오는중..." : "새로고침"}
        </button>
      </div>

      {err && (
        <div className="badge" style={{ marginTop: 12, borderColor: "rgba(255,107,107,0.35)", color: "var(--danger)" }}>
          {err}
        </div>
      )}

      <div style={{ marginTop: 12, display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 12 }}>
        <Kpi title="총 민원" value={total} />
        <Kpi title="처리율" value={`${completionRate}%`} />
        <Kpi title="반려율" value={`${rejectRate}%`} />
        <Kpi title="월 데이터" value={monthly.length} />
      </div>

      <div style={{ marginTop: 12, display: "grid", gridTemplateColumns: "1.2fr 1fr", gap: 12 }}>
        <div className="card" style={{ padding: 16 }}>
          <div style={{ fontWeight: 900 }}>월별 민원 수</div>

          <div style={{ marginTop: 12, display: "grid", gap: 8 }}>
            {loading ? (
              <div style={{ color: "var(--muted)" }}>로딩중...</div>
            ) : monthly.length === 0 ? (
              <div style={{ color: "var(--muted)" }}>표시할 데이터가 없습니다.</div>
            ) : (
              monthly.map((m) => {
                const v = Number(m.count) || 0;
                const pct = Math.round((v / maxMonthly) * 100);
                return (
                  <div key={m.month} style={{ display: "grid", gridTemplateColumns: "80px 1fr 46px", gap: 10, alignItems: "center" }}>
                    <div style={{ fontSize: 12, color: "var(--muted)" }}>{m.month}</div>
                    <div style={{ height: 10, borderRadius: 999, border: "1px solid var(--line)", overflow: "hidden" }}>
                      <div style={{ width: `${pct}%`, height: "100%", background: "rgba(255,255,255,0.20)" }} />
                    </div>
                    <div style={{ textAlign: "right", fontSize: 12, color: "var(--text)", fontWeight: 900 }}>{v}</div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        <div className="card" style={{ padding: 16 }}>
          <div style={{ fontWeight: 900 }}>상태별 분포</div>

          <div style={{ marginTop: 12, display: "grid", gap: 10 }}>
            {["RECEIVED", "IN_PROGRESS", "COMPLETED", "REJECTED"].map((k) => {
              const v = Number(status[k] ?? 0);
              const pct = total ? Math.round((v / total) * 100) : 0;
              return (
                <div key={k} className="badge" style={{ justifyContent: "space-between", padding: "10px 12px", borderRadius: 12 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <span style={{ fontWeight: 900, color: "var(--text)" }}>{STATUS_LABEL[k] ?? k}</span>
                    <span style={{ color: "var(--muted)" }}>{pct}%</span>
                  </div>
                  <strong style={{ color: "var(--accent)" }}>{v}</strong>
                </div>
              );
            })}

            <div style={{ marginTop: 6 }}>
              <div style={{ fontSize: 12, color: "var(--muted)" }}>완료율</div>
              <div style={{ marginTop: 6, height: 10, borderRadius: 999, border: "1px solid var(--line)", overflow: "hidden" }}>
                <div style={{ width: `${completionRate}%`, height: "100%", background: "rgba(46,213,115,0.20)" }} />
              </div>

              <div style={{ fontSize: 12, color: "var(--muted)", marginTop: 10 }}>반려율</div>
              <div style={{ marginTop: 6, height: 10, borderRadius: 999, border: "1px solid var(--line)", overflow: "hidden" }}>
                <div style={{ width: `${rejectRate}%`, height: "100%", background: "rgba(255,107,107,0.20)" }} />
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="card" style={{ marginTop: 12, padding: 16 }}>
        <div style={{ fontWeight: 900 }}>요약</div>
        <ul style={{ marginTop: 10, color: "var(--muted)", fontSize: 13, lineHeight: 1.6 }}>
          <li>월별 민원 수는 DB의 createdAt을 기준으로 집계됩니다.</li>
          <li>처리율 = COMPLETED / TOTAL, 반려율 = REJECTED / TOTAL 입니다.</li>
          <li>추후 평균 처리시간은 “상태 변경 이력 테이블”이 있으면 정확하게 계산 가능합니다.</li>
        </ul>
      </div>
    </div>
  );
}

/* ===========================
   System Tab
=========================== */
function SystemTab() {
  const [health, setHealth] = useState(null);
  const [healthCheckedAt, setHealthCheckedAt] = useState(null);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");

  // 공지(목업)
  const [noticeTitle, setNoticeTitle] = useState("");
  const [noticeBody, setNoticeBody] = useState("");

  // 카테고리(진짜)
  const [cats, setCats] = useState([]);
  const [catLoading, setCatLoading] = useState(false);
  const [catErr, setCatErr] = useState("");
  const [newCat, setNewCat] = useState("");

  // ✅ Request Status History
  const [histPage, setHistPage] = useState(null);
  const [histLoading, setHistLoading] = useState(false);
  const [histErr, setHistErr] = useState("");

  const [histRequestId, setHistRequestId] = useState("");
  const [histActor, setHistActor] = useState("");
  const [histFrom, setHistFrom] = useState("");
  const [histTo, setHistTo] = useState("");

  const histPageSize = 20;

  const loadHealth = async () => {
    setLoading(true);
    setErr("");
    try {
      const v = await adminFetchSystemHealth();
      setHealth(v);
    } catch {
      setErr("서버 상태를 불러오지 못했습니다.");
      setHealth(null);
    } finally {
      setLoading(false);
      setHealthCheckedAt(new Date());
    }
  };

  const loadCats = async () => {
    setCatLoading(true);
    setCatErr("");
    try {
      const list = await adminFetchCategories();
      setCats(list || []);
    } catch {
      setCatErr("카테고리를 불러오지 못했습니다.");
      setCats([]);
    } finally {
      setCatLoading(false);
    }
  };

  const loadHistory = async (page = 0) => {
    setHistLoading(true);
    setHistErr("");
    try {
      const params = { page, size: histPageSize };

      const rid = histRequestId.trim();
      if (rid) params.requestId = Number(rid);

      const actor = histActor.trim();
      if (actor) params.actorLoginId = actor;

      if (histFrom) params.from = `${histFrom}:00`;
      if (histTo) params.to = `${histTo}:59`;

      const data = await adminFetchRequestStatusHistory(params);
      setHistPage(data || null);
    } catch {
      setHistErr("상태 변경 이력을 불러오지 못했습니다.");
      setHistPage(null);
    } finally {
      setHistLoading(false);
    }
  };

  const refreshAll = async () => {
    await Promise.allSettled([loadHealth(), loadCats(), loadHistory(0)]);
  };

  useEffect(() => {
    refreshAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const onSaveNotice = async () => {
    const title = noticeTitle.trim();
    const body = noticeBody.trim();
    if (!title) return alert("공지 제목을 입력하세요.");
    if (!body) return alert("공지 내용을 입력하세요.");

    try {
      await adminCreateNotice(title, body);
      alert("공지 등록 완료!");
      setNoticeTitle("");
      setNoticeBody("");
    } catch (e) {
      const msg =
        e?.response?.data?.message ||
        e?.response?.data?.data?.message ||
        "공지 등록 실패 (권한/서버 확인)";
      alert(msg);
    }
  };

  const onCreateCategory = async () => {
    const name = newCat.trim();
    if (!name) return alert("카테고리 이름을 입력하세요.");

    try {
      await adminCreateCategory(name);
      setNewCat("");
      await loadCats();
      alert("카테고리 추가 완료!");
    } catch (e) {
      const msg = e?.response?.data?.message || "카테고리 추가 실패 (중복/권한/서버 확인)";
      alert(msg);
    }
  };

  const onActivateCategory = async (c) => {
    if (!c?.categoryId) return;

    const ok = window.confirm(`"${c.name}" 카테고리를 다시 활성화할까요?`);
    if (!ok) return;

    try {
      await adminActivateCategory(c.categoryId);
      await loadCats();
      alert("활성 처리 완료!");
    } catch {
      alert("활성 처리 실패 (권한/서버 확인)");
    }
  };

  const onDeleteCategoryHard = async (c) => {
    if (!c?.categoryId) return;

    const ok = window.confirm(`⚠ "${c.name}" 카테고리를 '완전 삭제'할까요?\n(사용 중이면 삭제가 거절됩니다.)`);
    if (!ok) return;

    try {
      await adminDeleteCategoryHard(c.categoryId);
      await loadCats();
      alert("완전 삭제 완료!");
    } catch (e) {
      const msg =
        e?.response?.data?.message ||
        e?.response?.data?.data?.message ||
        "완전 삭제 실패 (사용 중/권한/서버 확인)";
      alert(msg);
    }
  };

  const onDeactivateCategory = async (c) => {
    if (!c?.categoryId) return;

    const ok = window.confirm(`"${c.name}" 카테고리를 비활성(삭제) 처리할까요?`);
    if (!ok) return;

    try {
      await adminDeactivateCategory(c.categoryId);
      await loadCats();
      alert("비활성 처리 완료!");
    } catch {
      alert("비활성 처리 실패 (권한/서버 확인)");
    }
  };

  return (
    <div className="card" style={{ padding: 16 }}>
      <div style={{ display: "flex", justifyContent: "space-between", gap: 10, flexWrap: "wrap" }}>
        <div>
          <div style={{ fontWeight: 900, fontSize: 16 }}>시스템</div>
          <div style={{ fontSize: 12, color: "var(--muted)", marginTop: 4 }}>
            공지/카테고리/상태 모니터링
          </div>
        </div>
        <button className="btn" onClick={refreshAll} disabled={loading || catLoading || histLoading}>
          {loading || catLoading || histLoading ? "확인중..." : "상태 새로고침"}
        </button>
      </div>

      {(err || catErr) && (
        <div className="badge" style={{ marginTop: 12, borderColor: "rgba(255,107,107,0.35)", color: "var(--danger)" }}>
          {err || catErr}
        </div>
      )}

      <div style={{ marginTop: 12, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
        {/* Server Health */}
        <div className="card" style={{ padding: 16, position: "relative", overflow: "hidden" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 10 }}>
            <div>
              <div style={{ fontWeight: 900 }}>서버 상태</div>
              <div style={{ fontSize: 12, color: "var(--muted)", marginTop: 6 }}>
                운영 서버의 헬스 체크 결과
              </div>
            </div>

            <span
              className="badge"
              style={{
                padding: "6px 10px",
                borderRadius: 999,
                color: "var(--text)",
                borderColor: health === "UP" ? "rgba(46,213,115,0.35)" : "rgba(255,107,107,0.35)",
                background: health === "UP" ? "rgba(46,213,115,0.10)" : "rgba(255,107,107,0.10)",
                fontWeight: 900,
                fontSize: 12,
              }}
            >
              {loading ? "CHECKING..." : health ?? "UNKNOWN"}
            </span>
          </div>

          <div style={{ marginTop: 14, display: "flex", alignItems: "center", gap: 14 }}>
            <div
              style={{
                width: 64,
                height: 64,
                borderRadius: 18,
                display: "grid",
                placeItems: "center",
                border: "1px solid var(--line)",
                background:
                  health === "UP"
                    ? "rgba(46,213,115,0.12)"
                    : health === "DOWN"
                    ? "rgba(255,107,107,0.12)"
                    : "rgba(255,255,255,0.06)",
              }}
              title="Health"
            >
              <div
                style={{
                  width: 20,
                  height: 20,
                  borderRadius: "50%",
                  background:
                    health === "UP"
                      ? "rgba(46,213,115,0.95)"
                      : health === "DOWN"
                      ? "rgba(255,107,107,0.95)"
                      : "rgba(255,255,255,0.45)",
                  boxShadow:
                    health === "UP"
                      ? "0 0 0 6px rgba(46,213,115,0.15)"
                      : health === "DOWN"
                      ? "0 0 0 6px rgba(255,107,107,0.15)"
                      : "0 0 0 6px rgba(255,255,255,0.08)",
                }}
              />
            </div>

            <div style={{ display: "grid", gap: 4 }}>
              <div style={{ fontSize: 18, fontWeight: 900, color: "var(--text)" }}>
                {loading ? "상태 확인 중..." : health === "UP" ? "정상 운영 중" : health === "DOWN" ? "장애 감지" : "상태 불명"}
              </div>

              <div style={{ fontSize: 12, color: "var(--muted)" }}>
                마지막 체크:{" "}
                {healthCheckedAt
                  ? `${String(healthCheckedAt.toLocaleDateString())} ${String(healthCheckedAt.toLocaleTimeString()).slice(0, 8)}`
                  : "-"}
              </div>
            </div>
          </div>
        </div>

        {/* Notice Mock */}
        <div className="card" style={{ padding: 16 }}>
          <div style={{ fontWeight: 900 }}>공지 등록</div>
          <div style={{ fontSize: 12, color: "var(--muted)", marginTop: 4 }}>지금은 화면만(추후 저장 API 연결)</div>

          <div style={{ marginTop: 12, display: "grid", gap: 10 }}>
            <input className="input" placeholder="공지 제목" value={noticeTitle} onChange={(e) => setNoticeTitle(e.target.value)} />
            <textarea className="input" rows={4} placeholder="공지 내용" value={noticeBody} onChange={(e) => setNoticeBody(e.target.value)} />
            <button className="btn" onClick={onSaveNotice}>공지 등록</button>
          </div>
        </div>
      </div>

      <div style={{ marginTop: 12, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
        {/* Categories */}
        <div className="card" style={{ padding: 16 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 10 }}>
            <div>
              <div style={{ fontWeight: 900 }}>카테고리 관리</div>
              <div style={{ fontSize: 12, color: "var(--muted)", marginTop: 6 }}>
                추가/비활성/활성/삭제
              </div>
            </div>
            <button className="btn" onClick={loadCats} disabled={catLoading} style={{ padding: "8px 10px", fontSize: 12 }}>
              {catLoading ? "불러오는중..." : "새로고침"}
            </button>
          </div>

          <div style={{ marginTop: 12, display: "flex", gap: 10 }}>
            <input className="input" placeholder="새 카테고리 이름" value={newCat} onChange={(e) => setNewCat(e.target.value)} />
            <button className="btn" onClick={onCreateCategory} disabled={catLoading}>추가</button>
          </div>

          <div style={{ marginTop: 12, display: "grid", gap: 8 }}>
            {catLoading ? (
              <div style={{ color: "var(--muted)", fontSize: 13 }}>로딩중...</div>
            ) : cats.length === 0 ? (
              <div style={{ color: "var(--muted)", fontSize: 13 }}>카테고리가 없습니다.</div>
            ) : (
              cats.map((c) => (
                <div
                  key={c.categoryId}
                  className="badge"
                  style={{ justifyContent: "space-between", padding: "10px 12px", borderRadius: 12, opacity: c.active ? 1 : 0.55, gap: 10 }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
                    <span style={{ fontWeight: 900, color: "var(--text)" }}>{c.name}</span>
                    <span style={{ color: "var(--muted)", fontSize: 12 }}>#{c.categoryId}</span>
                    <span
                      className="badge"
                      style={{
                        padding: "4px 8px",
                        borderColor: c.active ? "rgba(46,213,115,0.35)" : "rgba(255,107,107,0.35)",
                        background: c.active ? "rgba(46,213,115,0.10)" : "rgba(255,107,107,0.10)",
                        color: "var(--text)",
                      }}
                    >
                      {c.active ? "활성" : "비활성"}
                    </span>
                  </div>

                  <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                    <button
                      className="btn"
                      style={{ padding: "8px 10px", borderColor: "rgba(255,107,107,0.35)" }}
                      onClick={() => onDeactivateCategory(c)}
                      disabled={!c.active}
                      title={!c.active ? "이미 비활성입니다." : "비활성 처리"}
                    >
                      비활성
                    </button>

                    <button
                      className="btn"
                      style={{ padding: "8px 10px", borderColor: "rgba(46,213,115,0.35)" }}
                      onClick={() => onActivateCategory(c)}
                      disabled={c.active}
                      title={c.active ? "이미 활성입니다." : "활성 처리"}
                    >
                      활성
                    </button>

                    <button
                      className="btn"
                      style={{ padding: "8px 10px", borderColor: "rgba(255,107,107,0.55)" }}
                      onClick={() => onDeleteCategoryHard(c)}
                      title="완전 삭제"
                    >
                      삭제
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* ✅ Request Status History */}
        <div className="card" style={{ padding: 16 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 10, flexWrap: "wrap" }}>
            <div>
              <div style={{ fontWeight: 900 }}>민원 상태 변경 이력</div>
              <div style={{ fontSize: 12, color: "var(--muted)", marginTop: 6 }}>
                관리자 상태 변경 기록 (requestId/actor/기간/페이징)
              </div>
            </div>

            <button className="btn" onClick={() => loadHistory(0)} disabled={histLoading} style={{ padding: "8px 10px", fontSize: 12 }}>
              {histLoading ? "불러오는중..." : "검색"}
            </button>
          </div>

          {histErr && (
            <div className="badge" style={{ marginTop: 12, borderColor: "rgba(255,107,107,0.35)", color: "var(--danger)" }}>
              {histErr}
            </div>
          )}

          <div style={{ marginTop: 12, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
            <input
              className="input"
              placeholder="requestId (예: 12)"
              value={histRequestId}
              onChange={(e) => setHistRequestId(e.target.value)}
            />
            <input
              className="input"
              placeholder="actorLoginId (부분검색)"
              value={histActor}
              onChange={(e) => setHistActor(e.target.value)}
            />

            <input
              className="input"
              type="datetime-local"
              value={histFrom}
              onChange={(e) => setHistFrom(e.target.value)}
              title="from"
            />
            <input
              className="input"
              type="datetime-local"
              value={histTo}
              onChange={(e) => setHistTo(e.target.value)}
              title="to"
            />
          </div>

          <div style={{ marginTop: 12, overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "separate", borderSpacing: 0 }}>
              <thead>
                <tr style={{ textAlign: "left", fontSize: 12, color: "var(--muted)" }}>
                  <th style={thStyle}>시간</th>
                  <th style={thStyle}>actor</th>
                  <th style={thStyle}>request</th>
                  <th style={thStyle}>before</th>
                  <th style={thStyle}>after</th>
                  <th style={thStyle}>ip</th>
                </tr>
              </thead>
              <tbody>
                {histLoading ? (
                  <tr>
                    <td style={tdStyle} colSpan={6}>불러오는 중...</td>
                  </tr>
                ) : (histPage?.items?.length ?? 0) === 0 ? (
                  <tr>
                    <td style={tdStyle} colSpan={6}>표시할 이력이 없습니다.</td>
                  </tr>
                ) : (
                  histPage.items.map((row) => (
                    <tr key={row.historyId}>
                      <td style={tdStyle}>{formatDate(row.createdAt)}</td>
                      <td style={tdStyle}>
                        <span style={{ fontWeight: 900, color: "var(--text)" }}>{row.actorLoginId ?? "-"}</span>
                        <div style={{ fontSize: 11, color: "var(--muted)", marginTop: 2 }}>#{row.actorUserId}</div>
                      </td>
                      <td style={tdStyle}>#{row.requestId}</td>
                      <td style={tdStyle}><span className="badge" style={{ color: "var(--text)" }}>{row.beforeStatus}</span></td>
                      <td style={tdStyle}><span className="badge" style={{ color: "var(--text)" }}>{row.afterStatus}</span></td>
                      <td style={tdStyle}>{row.ip ?? "-"}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          <div style={{ marginTop: 12, display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
            <div style={{ fontSize: 12, color: "var(--muted)" }}>
              {histPage ? `총 ${histPage.totalItems}건 · ${histPage.page + 1}/${histPage.totalPages} 페이지` : "-"}
            </div>

            <div style={{ display: "flex", gap: 8 }}>
              <button
                className="btn"
                style={{ padding: "8px 10px" }}
                disabled={!histPage || !histPage.hasPrev || histLoading}
                onClick={() => loadHistory(Math.max(0, (histPage?.page ?? 0) - 1))}
              >
                이전
              </button>
              <button
                className="btn"
                style={{ padding: "8px 10px" }}
                disabled={!histPage || !histPage.hasNext || histLoading}
                onClick={() => loadHistory((histPage?.page ?? 0) + 1)}
              >
                다음
              </button>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}

/* ===========================
   Small components
=========================== */
function Kpi({ title, value }) {
  return (
    <div className="card" style={{ padding: 14 }}>
      <div style={{ fontSize: 12, color: "var(--muted)" }}>{title}</div>
      <div style={{ fontSize: 24, fontWeight: 900, marginTop: 6 }}>{value}</div>
    </div>
  );
}

function formatDate(iso) {
  if (!iso) return "-";
  try {
    return String(iso).replace("T", " ").slice(0, 16);
  } catch {
    return "-";
  }
}
