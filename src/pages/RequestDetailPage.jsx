import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { fetchMe, fetchRequestDetail } from "../api/requestApi";
import { STATUS_META } from "../constants/requestStatus";
import AdminStatusPanel from "../components/AdminStatusPanel";

const API_ORIGIN = import.meta.env.VITE_API_ORIGIN || "http://localhost:8080";

function toAbsoluteUrl(url) {
  if (!url) return "";
  if (url.startsWith("http://") || url.startsWith("https://")) return url;
  if (url.startsWith("/")) return `${API_ORIGIN}${url}`;
  return `${API_ORIGIN}/${url}`;
}

export default function RequestDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [data, setData] = useState(null);
  const [me, setMe] = useState(null);

  const [loading, setLoading] = useState(true);     // ✅ 최초 진입용
  const [refreshing, setRefreshing] = useState(false); // ✅ 조용한 재조회 표시용(원하면 UI에 사용)
  const [error, setError] = useState(null);

  // ✅ silent=true면 페이지 전체 로딩 안 켬(깜빡임 방지)
  const load = async ({ silent = false } = {}) => {
    try {
      if (!silent) setLoading(true);
      else setRefreshing(true);

      setError(null);

      // me는 실패할 수 있으니 별도 처리
      try {
        const my = await fetchMe();
        setMe(my);
      } catch {
        setMe(null);
      }

      const res = await fetchRequestDetail(id);
      setData(res);
    } catch (e) {
      setError("상세 정보를 불러오지 못했습니다.");
      setData(null);
    } finally {
      if (!silent) setLoading(false);
      else setRefreshing(false);
    }
  };

  useEffect(() => {
    load({ silent: false });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const meta = useMemo(() => {
    if (!data) return { label: "-", tone: "info" };
    return STATUS_META[data.status] || { label: data.status, tone: "info" };
  }, [data]);

  const images = useMemo(() => {
    const list = Array.isArray(data?.images) ? data.images : [];
    return list
      .slice()
      .sort((a, b) => (a?.sortOrder ?? 0) - (b?.sortOrder ?? 0))
      .map((img) => ({
        id: img.imageId,
        url: toAbsoluteUrl(img.imageUrl),
      }))
      .filter((x) => !!x.url);
  }, [data]);

  const isAdmin = me?.role === "ADMIN";

  if (loading) return <div className="card" style={{ padding: 16 }}>로딩중...</div>;
  if (error) return <div className="card" style={{ padding: 16 }}>{error}</div>;
  if (!data) return null;

  return (
    <div className="page-container">
      <div className="page-head">
        <div>
          <div className="page-title">민원 상세</div>
          <div className="page-subtitle">
            요청 내용을 확인하고 처리 상태를 관리합니다.
          </div>
          {refreshing ? <div className="refresh-bar" /> : null}
        </div>
        <div className="page-actions">
          <button className="btn" onClick={() => navigate("/requests")}>
            ← 목록
          </button>
        </div>
      </div>

      <div className="card" style={{ padding: 16 }}>
        <div style={{ display: "flex", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
          <div>
            <div style={{ fontSize: 18, fontWeight: 900 }}>{data.title}</div>
            <div style={{ marginTop: 8, color: "var(--muted)", fontSize: 13 }}>
              📍 {data.location} · 🏷 {data.category} · 작성자 {data.writerNickname}
            </div>
            <div style={{ marginTop: 6, color: "var(--muted)", fontSize: 12 }}>
              {data.createdAt ? new Date(data.createdAt).toLocaleString() : ""}
            </div>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <span className={`status-badge badge-${meta.tone} ${refreshing ? "badge-pulse" : ""}`}>
              {meta.label}
            </span>
          </div>
        </div>

        <div style={{ marginTop: 16, borderTop: "1px solid var(--line)", paddingTop: 16 }}>
          <div style={{ color: "var(--muted)", fontSize: 12, marginBottom: 8 }}>내용</div>
          <div style={{ whiteSpace: "pre-wrap", lineHeight: 1.6 }}>{data.content ?? "-"}</div>
        </div>

        {data.adminNote && (
          <div style={{ marginTop: 16, borderTop: "1px solid var(--line)", paddingTop: 16 }}>
            <div style={{ color: "var(--muted)", fontSize: 12, marginBottom: 8 }}>관리자 메모</div>
            <div style={{ whiteSpace: "pre-wrap", lineHeight: 1.6 }}>{data.adminNote}</div>
          </div>
        )}

        {isAdmin && (
          <div style={{ marginTop: 16, borderTop: "1px solid var(--line)", paddingTop: 16 }}>
            <AdminStatusPanel
              requestId={id}
              currentStatus={data.status}
              currentAdminNote={data.adminNote}
              // ✅ 저장 후 재조회는 조용히!
              onUpdated={() => load({ silent: true })}
            />
          </div>
        )}

        <div style={{ marginTop: 16, borderTop: "1px solid var(--line)", paddingTop: 16 }}>
          <div style={{ color: "var(--muted)", fontSize: 12, marginBottom: 8 }}>
            첨부 이미지 {images.length ? `(${images.length})` : ""}
          </div>

          {images.length === 0 ? (
            <div style={{ color: "var(--muted)", fontSize: 13 }}>첨부된 이미지가 없습니다.</div>
          ) : (
            <div className="detail-image-grid">
              {images.map((img, idx) => (
                <a
                  key={img.id ?? idx}
                  href={img.url}
                  target="_blank"
                  rel="noreferrer"
                  className="detail-image-item"
                  title="클릭하면 원본 보기"
                >
                  <img src={img.url} alt={`img-${idx}`} loading="lazy" />
                </a>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
