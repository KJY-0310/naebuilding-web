import { useEffect, useMemo, useState } from "react";
import { adminUpdateRequestStatus } from "../api/requestApi";

const STATUS_OPTIONS = [
  { value: "RECEIVED", label: "접수" },
  { value: "IN_PROGRESS", label: "처리중" },
  { value: "COMPLETED", label: "완료" },
  { value: "REJECTED", label: "반려" },
];

export default function InlineStatusEditor({ requestId, currentStatus, onSaved }) {
  const [status, setStatus] = useState(currentStatus ?? "RECEIVED");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    setStatus(currentStatus ?? "RECEIVED");
  }, [currentStatus]);

  const isChanged = useMemo(() => status !== currentStatus, [status, currentStatus]);

  const save = async () => {
    if (!isChanged || loading) return;

    if (requestId == null) {
      setError("ID가 없습니다. (requestId undefined)");
      return;
    }

    try {
      setLoading(true);
      setError("");
      await adminUpdateRequestStatus(requestId, status);
      onSaved?.(status);
    } catch (e) {
      const serverMsg =
        e?.response?.data?.message ||
        e?.response?.data?.data?.message ||
        e?.response?.data?.data?.code;

      if (serverMsg) setError(String(serverMsg));
      else if (e?.response?.status === 401) setError("로그인이 필요합니다.");
      else if (e?.response?.status === 403) setError("관리자만 변경할 수 있습니다.");
      else if (e?.response?.status === 404) setError("대상 없음");
      else setError("변경 실패");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
      <select
        className="input"
        value={status}
        disabled={loading}
        onChange={(e) => setStatus(e.target.value)}
        style={{ minWidth: 120 }}
      >
        {STATUS_OPTIONS.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>

      <button
        className="btn"
        disabled={!isChanged || loading}
        onClick={(e) => {
          e.stopPropagation();
          save();
        }}
      >
        {loading ? "저장..." : "저장"}
      </button>

      {error ? <span style={{ color: "var(--danger)", fontSize: 12 }}>{error}</span> : null}
    </div>
  );
}
