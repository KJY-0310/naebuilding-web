// src/pages/RequestListPage.jsx
import { useEffect, useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { fetchCategories, fetchMe, fetchRequests } from "../api/requestApi";
import { fetchNotices } from "../api/noticeApi";
import RequestCard from "../components/RequestCard";
import Pagination from "../components/Pagination";
import RequestCardSkeleton from "../components/RequestCardSkeleton.jsx";

const STATUS_OPTIONS = [
  { value: "ALL", label: "전체 상태" },
  { value: "RECEIVED", label: "접수" },
  { value: "IN_PROGRESS", label: "처리중" },
  { value: "COMPLETED", label: "완료" },
  { value: "REJECTED", label: "반려" },
];

export default function RequestListPage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const [page, setPage] = useState(0);
  const [size] = useState(10);

  const [me, setMe] = useState(null);
  const isAdmin = me?.role === "ADMIN";

  const [categories, setCategories] = useState([]);
  const [category, setCategory] = useState("ALL");

  // ✅ URL에서 status 읽기 (없으면 ALL)
  const status = searchParams.get("status") || "ALL";

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const params = useMemo(() => ({ page, size, category, status }), [page, size, category, status]);

  // ✅ 공지 배너
  const [topNotice, setTopNotice] = useState(null);
  const [noticeLoading, setNoticeLoading] = useState(false);

  const loadTopNotice = async () => {
    setNoticeLoading(true);
    try {
      const list = await fetchNotices();
      // 최신 1개만 배너로 사용 (API가 desc 정렬이면 첫 번째가 최신)
      setTopNotice(list?.[0] ?? null);
    } catch {
      setTopNotice(null);
    } finally {
      setNoticeLoading(false);
    }
  };

  useEffect(() => {
    (async () => {
      try {
        const list = await fetchCategories();
        const normalized = (list ?? [])
          .map((c) => (typeof c === "string" ? c : c?.name))
          .filter(Boolean);
        setCategories(normalized);
      } catch {
        setCategories([]);
      }

      try {
        const my = await fetchMe();
        setMe(my);
      } catch {
        setMe(null);
      }

      // ✅ 공지 배너
      await loadTopNotice();
    })();
  }, []);

  const load = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await fetchRequests(params);
      setData(res);
    } catch {
      setError("민원 목록을 불러오지 못했습니다. (서버/인증 확인)");
      setData(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params]);

  const items = useMemo(() => {
    const raw = data?.items ?? [];
    return raw.filter((x) => x && x.requestId != null);
  }, [data]);

  const changeStatus = (next) => {
    setPage(0);
    if (next === "ALL") {
      searchParams.delete("status");
      setSearchParams(searchParams, { replace: true });
    } else {
      setSearchParams({ status: next }, { replace: true });
    }
  };

  return (
    <div className="page-container">
      <div className="page-head">
        <div>
          <div className="page-title">민원/작업 요청</div>
          <div className="page-subtitle">시설 유지보수 요청을 한눈에 관리하세요.</div>
        </div>
        <div className="page-actions">
          <button className="btn" onClick={() => navigate("/requests/new")}>
            + 민원 등록
          </button>
        </div>
      </div>

      {/* ✅ 메인 상단 공지 배너 */}
      <div className="card" style={{ padding: 12, marginBottom: 12 }}>
        {noticeLoading ? (
          <div style={{ color: "var(--muted)", fontSize: 13 }}>공지 불러오는 중...</div>
        ) : !topNotice ? (
          <div style={{ color: "var(--muted)", fontSize: 13 }}>등록된 공지가 없습니다.</div>
        ) : (
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10 }}>
            <div style={{ display: "grid", gap: 4 }}>
              <div style={{ fontWeight: 900, color: "var(--text)" }}>📢 {topNotice.title}</div>

              {/* ✅ preview 방어 */}
              <div style={{ fontSize: 12, color: "var(--muted)", lineHeight: 1.5 }}>
                {topNotice.preview ?? ""}
              </div>

              <div style={{ fontSize: 11, color: "var(--muted)" }}>
                {formatDate(topNotice.createdAt)} · {topNotice.createdByLoginId ?? "관리자"}
              </div>
            </div>

            <button
              className="btn"
              style={{ whiteSpace: "nowrap" }}
              onClick={() => alert("공지 상세는 다음 단계에서 연결하면 돼!")}
            >
              자세히
            </button>
          </div>
        )}
      </div>

      <div className="card filter-card">
        <div className="filter-bar">
          <div className="filter-item">
            <div className="filter-label">카테고리</div>
            <select
              className="input"
              value={category}
              onChange={(e) => {
                setCategory(e.target.value);
                setPage(0);
              }}
            >
              <option value="ALL">전체 카테고리</option>
              {categories.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div className="filter-item">
            <div className="filter-label">상태</div>
            <select className="input" value={status} onChange={(e) => changeStatus(e.target.value)}>
              {STATUS_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </div>

          <div className="filter-spacer" />
          <button className="btn" onClick={load}>
            새로고침
          </button>
        </div>
      </div>

      <div className="list-meta">
        <span className="badge">
          <span className="dot dot-accent" />
          총 <strong style={{ color: "var(--text)" }}>{data?.totalItems ?? 0}</strong> 건
        </span>

        <span className="badge">
          페이지 <strong style={{ color: "var(--text)" }}>{(data?.page ?? 0) + 1}</strong> /{" "}
          <strong style={{ color: "var(--text)" }}>{data?.totalPages ?? 0}</strong>
        </span>

        {data && (
          <span className="badge">
            <span className={`dot ${data.hasNext ? "dot-success" : "dot-danger"}`} />
            {data.hasNext ? "다음 페이지 있음" : "마지막 페이지"}
          </span>
        )}
      </div>

      {loading && (
        <div className="card-grid">
          {Array.from({ length: 8 }).map((_, i) => (
            <RequestCardSkeleton key={i} />
          ))}
        </div>
      )}

      {!loading && error && (
        <div className="center card" style={{ padding: 18, borderColor: "rgba(255,107,107,0.35)" }}>
          <div style={{ color: "var(--danger)", fontWeight: 900 }}>에러</div>
          <div style={{ color: "var(--muted)", marginTop: 6 }}>{error}</div>
        </div>
      )}

      {!loading && !error && (
        <>
          {items.length === 0 ? (
            <div className="center card" style={{ padding: 18 }}>
              등록된 민원이 없습니다.
            </div>
          ) : (
            <div className="card-grid">
              {items.map((req) => (
                <RequestCard key={req.requestId} request={req} isAdmin={isAdmin} />
              ))}
            </div>
          )}

          <Pagination page={data?.page ?? 0} totalPages={data?.totalPages ?? 0} onChange={setPage} />
        </>
      )}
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
