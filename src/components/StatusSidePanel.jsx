import { STATUS_META, STATUS } from "../constants/requestStatus";

const STATUS_ORDER = [STATUS.RECEIVED, STATUS.IN_PROGRESS, STATUS.COMPLETED, STATUS.REJECTED];

export default function StatusSidePanel({ selectedStatus, onSelectStatus, counts = {} }) {
  return (
    <div style={{ marginTop: 14 }}>
      <div style={{ fontSize: 12, color: "var(--muted)", marginBottom: 8 }}>현장 상태</div>

      <div style={{ display: "grid", gap: 8 }}>
        {STATUS_ORDER.map((s) => {
          const meta = STATUS_META[s];
          const active = selectedStatus === s;
          const cnt = counts?.[s] ?? 0;

          return (
            <button
              key={s}
              onClick={() => onSelectStatus(active ? "ALL" : s)}
              className="btn"
              style={{
                justifyContent: "space-between",
                background: active ? "rgba(255,255,255,0.06)" : "transparent",
                border: "1px solid var(--line)",
                padding: "10px 12px",
              }}
            >
              <span style={{ display: "flex", gap: 8, alignItems: "center" }}>
                <span style={{ fontWeight: 800 }}>{meta.label}</span>
              </span>

              <span
                className="badge"
                style={{
                  minWidth: 38,
                  textAlign: "center",
                  padding: "4px 8px",
                }}
              >
                {cnt}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
