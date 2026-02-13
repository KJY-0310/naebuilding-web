import { useEffect, useMemo, useState } from "react";
import { fetchStatusCounts } from "../api/requestApi";
import { STATUS_META } from "../constants/requestStatus";

export default function DashboardPage() {
  const [counts, setCounts] = useState({});

  useEffect(() => {
    (async () => {
      const c = await fetchStatusCounts();
      setCounts(c);
    })();
  }, []);

  const total = counts.TOTAL ?? 0;
  const received = counts.RECEIVED ?? 0;
  const inProgress = counts.IN_PROGRESS ?? 0;
  const completed = counts.COMPLETED ?? 0;
  const rejected = counts.REJECTED ?? 0;

  const rate = useMemo(() => {
    if (!total) return 0;
    return Math.round((completed / total) * 100);
  }, [total, completed]);

  const bars = [
    { key: "RECEIVED", value: received, label: STATUS_META.RECEIVED.label },
    { key: "IN_PROGRESS", value: inProgress, label: STATUS_META.IN_PROGRESS.label },
    { key: "COMPLETED", value: completed, label: STATUS_META.COMPLETED.label },
    { key: "REJECTED", value: rejected, label: STATUS_META.REJECTED.label },
  ];

  const maxBar = Math.max(1, ...bars.map((b) => b.value));

  return (
    <div className="card" style={{ padding: 18, minHeight: "72vh" }}>
      <div style={{ fontWeight: 900, fontSize: 18 }}>홈 대시보드</div>
      <div style={{ fontSize: 12, color: "var(--muted)", marginTop: 4 }}>
        민원 현황을 한눈에 확인하세요.
      </div>

      <div style={{ marginTop: 14, borderTop: "1px solid var(--line)" }} />

      {/* KPI 카드 */}
      <div style={{ marginTop: 14, display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 12 }}>
        <Kpi title="총 민원" value={total} />
        <Kpi title="접수" value={received} />
        <Kpi title="처리중" value={inProgress} />
        <Kpi title="완료" value={completed} />
      </div>

      <div style={{ marginTop: 12, display: "grid", gridTemplateColumns: "1.2fr 1fr", gap: 12 }}>
        {/* 처리율 */}
        <div className="card" style={{ padding: 16 }}>
          <div style={{ fontWeight: 900 }}>처리율</div>
          <div style={{ fontSize: 12, color: "var(--muted)", marginTop: 4 }}>
            완료 / 전체 기준
          </div>

          <div style={{ marginTop: 10, fontSize: 28, fontWeight: 900 }}>{rate}%</div>

          <div style={{ marginTop: 10, height: 10, borderRadius: 999, border: "1px solid var(--line)", overflow: "hidden" }}>
            <div style={{ width: `${rate}%`, height: "100%", background: "rgba(255,255,255,0.25)" }} />
          </div>

          <div style={{ marginTop: 10, fontSize: 12, color: "var(--muted)" }}>
            반려: {rejected}건
          </div>
        </div>

        {/* 상태 분포 간단 막대 그래프 */}
        <div className="card" style={{ padding: 16 }}>
          <div style={{ fontWeight: 900 }}>상태 분포</div>
          <div style={{ fontSize: 12, color: "var(--muted)", marginTop: 4 }}>
            상태별 민원 건수
          </div>

          <div style={{ marginTop: 12, display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 10, alignItems: "end", height: 140 }}>
            {bars.map((b) => (
              <div key={b.key} style={{ display: "grid", gap: 6, justifyItems: "center" }}>
                <div style={{ fontSize: 12, color: "var(--muted)" }}>{b.value}</div>
                <div
                  style={{
                    width: "100%",
                    height: `${Math.round((b.value / maxBar) * 110)}px`,
                    borderRadius: 10,
                    border: "1px solid var(--line)",
                    background: "rgba(255,255,255,0.06)",
                  }}
                />
                <div style={{ fontSize: 12 }}>{b.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 안내 영역 */}
      <div className="card" style={{ marginTop: 12, padding: 16 }}>
        <div style={{ fontWeight: 900 }}>오늘 할 일</div>
        <ul style={{ marginTop: 10, color: "var(--muted)", fontSize: 13, lineHeight: 1.6 }}>
          <li>접수된 민원을 확인하고 우선순위를 지정하세요.</li>
          <li>처리중 항목은 처리자/완료 예정 시간을 기록하면 운영이 편해집니다.</li>
          <li>반려 항목은 사유를 메모로 남기면 사용자 문의가 줄어듭니다.</li>
        </ul>
      </div>
    </div>
  );
}

function Kpi({ title, value }) {
  return (
    <div className="card" style={{ padding: 14 }}>
      <div style={{ fontSize: 12, color: "var(--muted)" }}>{title}</div>
      <div style={{ fontSize: 24, fontWeight: 900, marginTop: 6 }}>{value}</div>
    </div>
  );
}
