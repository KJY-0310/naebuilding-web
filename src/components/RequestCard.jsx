import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { STATUS_META } from "../constants/requestStatus";
import InlineStatusEditor from "./InlineStatusEditor";

export default function RequestCard({ request, isAdmin = false }) {
  const navigate = useNavigate();

  // ✅ 방어: request 없으면 스킵
  if (!request) return null;

  const requestId = request.requestId;
  if (requestId == null) return null;

  const [localStatus, setLocalStatus] = useState(request.status ?? "RECEIVED");

  useEffect(() => {
    setLocalStatus(request.status ?? "RECEIVED");
  }, [request.status]);

  const meta = useMemo(() => {
    return STATUS_META[localStatus] || { label: localStatus, tone: "info" };
  }, [localStatus]);

  return (
    <div className="card" style={{ padding: 14, cursor: "pointer" }} onClick={() => navigate(`/requests/${requestId}`)}>
      <div style={{ display: "flex", justifyContent: "space-between", gap: 10, alignItems: "center" }}>
        <div style={{ fontWeight: 900, fontSize: 16 }}>{request.title ?? "(제목 없음)"}</div>
        <span className={`status-badge badge-${meta.tone}`}>{meta.label}</span>
      </div>

      <div style={{ marginTop: 8, color: "var(--muted)", fontSize: 13 }}>
        📍 {request.location ?? "-"} · 🏷 {request.category ?? "-"} · 작성자 {request.writerNickname ?? "-"}
      </div>

      <div style={{ marginTop: 6, color: "var(--muted)", fontSize: 12 }}>
        {request.createdAt ? new Date(request.createdAt).toLocaleString() : ""}
      </div>

      {isAdmin && (
        <div style={{ marginTop: 12 }} onClick={(e) => e.stopPropagation()}>
          <InlineStatusEditor
            requestId={requestId}
            currentStatus={localStatus}
            onSaved={(newStatus) => setLocalStatus(newStatus)}
          />
        </div>
      )}
    </div>
  );
}
