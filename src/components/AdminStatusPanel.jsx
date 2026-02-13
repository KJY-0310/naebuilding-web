import { useEffect, useMemo, useState } from "react";
import { adminUpdateAdminNote, adminUpdateRequestStatus } from "../api/requestApi";
import Toast from "./Toast";

const STATUS_OPTIONS = [
  { value: "RECEIVED", label: "접수됨" },
  { value: "IN_PROGRESS", label: "처리중" },
  { value: "COMPLETED", label: "처리완료" },
  { value: "REJECTED", label: "반려" },
];

export default function AdminStatusPanel({
  requestId,
  currentStatus,
  currentAdminNote,
  onUpdated,
}) {
  const [status, setStatus] = useState(currentStatus);
  const [note, setNote] = useState(currentAdminNote ?? "");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // ✅ 토스트
  const [toast, setToast] = useState({ message: "", type: "info" });

  // ✅ props 변경 시 동기화 (토스트/에러는 건드리지 않음)
  useEffect(() => setStatus(currentStatus), [currentStatus]);
  useEffect(() => setNote(currentAdminNote ?? ""), [currentAdminNote]);

  const statusChanged = useMemo(() => status !== currentStatus, [status, currentStatus]);
  const noteChanged = useMemo(
    () => (note ?? "") !== (currentAdminNote ?? ""),
    [note, currentAdminNote]
  );

  const rejectNeedsNote = useMemo(() => {
    if (status !== "REJECTED") return false;
    return (note ?? "").trim().length === 0;
  }, [status, note]);

  const canSave = useMemo(() => {
    if (loading) return false;
    if (!statusChanged && !noteChanged) return false;
    if (rejectNeedsNote) return false;
    return true;
  }, [loading, statusChanged, noteChanged, rejectNeedsNote]);

  const panelTone = useMemo(() => {
    if (status === "REJECTED") return "danger";
    if (status === "COMPLETED") return "success";
    if (status === "IN_PROGRESS") return "warn";
    return "info";
  }, [status]);

  const handleSave = async () => {
    if (!canSave) return;

    try {
      setLoading(true);
      setError("");

      if (noteChanged) {
        await adminUpdateAdminNote(requestId, note);
      }
      if (statusChanged) {
        await adminUpdateRequestStatus(requestId, status);
      }

      // ✅ 성공 토스트는 "재조회 전에" 먼저 띄워서 보장
      setToast({ message: "저장되었습니다.", type: "success" });

      // ✅ 재조회는 살짝 늦게 (토스트가 화면에 붙을 틈 확보)
      if (typeof onUpdated === "function") {
        setTimeout(() => {
          onUpdated();
        }, 180);
      }
    } catch (e) {
      const code = e?.response?.status;

      let msg = "저장에 실패했습니다.";
      if (code === 401) msg = "인증이 만료되었습니다. 다시 로그인해주세요.";
      else if (code === 403) msg = "관리자 권한이 없습니다.";
      else if (code === 404) msg = "대상 민원을 찾을 수 없습니다.";

      setError(msg);
      setToast({ message: msg, type: "danger" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <section className={`admin-panel admin-panel-${panelTone}`} style={{ marginTop: 8 }}>
        <div className="admin-panel__header">
          <h3 className="admin-panel__title">관리자 상태 변경</h3>
          <span className="admin-panel__hint">ADMIN 전용</span>
        </div>

        <div className="admin-panel__row" style={{ marginTop: 8 }}>
          <select
            className="input"
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            disabled={loading}
          >
            {STATUS_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>

          <button className="btn btn-save" onClick={handleSave} disabled={!canSave}>
            {loading ? "저장중..." : "저장"}
          </button>
        </div>

        <div style={{ marginTop: 12 }}>
          <div style={{ color: "var(--muted)", fontSize: 12, marginBottom: 6 }}>
            관리자 메모 {status === "REJECTED" ? "(반려 시 필수)" : "(선택)"}
          </div>

          <textarea
            className={`input ${rejectNeedsNote ? "input-danger" : ""}`}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            disabled={loading}
            rows={4}
            placeholder={
              status === "REJECTED"
                ? "반려 사유를 입력해주세요."
                : "처리 내용/추가 안내 사항을 기록할 수 있습니다."
            }
            style={{ width: "100%", resize: "vertical", padding: 12, lineHeight: 1.5 }}
          />

          {rejectNeedsNote && (
            <div style={{ marginTop: 6, color: "var(--danger)", fontSize: 12 }}>
              반려 상태는 관리자 메모(반려 사유)가 필수입니다.
            </div>
          )}
        </div>

        {error && <p className="admin-panel__error">{error}</p>}
      </section>

      <Toast
        message={toast.message}
        type={toast.type}
        onClose={() => setToast({ message: "", type: "info" })}
      />
    </>
  );
}
