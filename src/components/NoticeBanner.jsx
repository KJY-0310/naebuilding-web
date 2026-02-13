import { useEffect, useState } from "react";
import { fetchNotices } from "../api/noticeApi";

export default function NoticeBanner() {
  const [top, setTop] = useState(null);
  const [loading, setLoading] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const list = await fetchNotices();
      // 최신 1개만 배너로
      setTop(list?.[0] ?? null);
    } catch {
      setTop(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  if (loading) return null;
  if (!top) return null;

  return (
    <div
      className="card"
      style={{
        padding: 12,
        marginBottom: 12,
        display: "flex",
        gap: 10,
        alignItems: "center",
        justifyContent: "space-between",
        borderColor: "rgba(246,196,69,0.35)",
        background: "rgba(246,196,69,0.06)",
      }}
    >
      <div style={{ display: "flex", gap: 10, alignItems: "center", minWidth: 0 }}>
        <span
          className="badge"
          style={{
            padding: "6px 10px",
            borderRadius: 999,
            fontWeight: 900,
            color: "var(--text)",
            borderColor: "rgba(246,196,69,0.45)",
            background: "rgba(246,196,69,0.10)",
            flexShrink: 0,
          }}
        >
          공지
        </span>

        <div style={{ minWidth: 0 }}>
          <div
            style={{
              fontWeight: 900,
              color: "var(--text)",
              whiteSpace: "nowrap",
              overflow: "hidden",
              textOverflow: "ellipsis",
              maxWidth: 760,
            }}
            title={top.title}
          >
            {top.title}
          </div>

          {top.preview && (
            <div
              style={{
                marginTop: 4,
                fontSize: 12,
                color: "var(--muted)",
                whiteSpace: "nowrap",
                overflow: "hidden",
                textOverflow: "ellipsis",
                maxWidth: 760,
              }}
              title={top.preview}
            >
              {top.preview}
            </div>
          )}
        </div>
      </div>

      <button className="btn" style={{ padding: "8px 10px", fontSize: 12 }} onClick={load}>
        새로고침
      </button>
    </div>
  );
}
