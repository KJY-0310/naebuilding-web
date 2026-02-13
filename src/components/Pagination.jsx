export default function Pagination({ page, totalPages, onChange }) {
  if (!totalPages || totalPages <= 1) return null;

  const max = 7;
  const start = Math.max(0, page - Math.floor(max / 2));
  const end = Math.min(totalPages - 1, start + max - 1);
  const realStart = Math.max(0, end - max + 1);

  const pages = [];
  for (let p = realStart; p <= end; p++) pages.push(p);

  return (
    <div className="pagination">
      <button onClick={() => onChange(Math.max(0, page - 1))} disabled={page === 0}>
        이전
      </button>

      {realStart > 0 && (
        <>
          <button onClick={() => onChange(0)}>1</button>
          <span className="pager-ellipsis">…</span>
        </>
      )}

      {pages.map((p) => (
        <button key={p} className={page === p ? "active" : ""} onClick={() => onChange(p)}>
          {p + 1}
        </button>
      ))}

      {end < totalPages - 1 && (
        <>
          <span className="pager-ellipsis">…</span>
          <button onClick={() => onChange(totalPages - 1)}>{totalPages}</button>
        </>
      )}

      <button onClick={() => onChange(Math.min(totalPages - 1, page + 1))} disabled={page >= totalPages - 1}>
        다음
      </button>
    </div>
  );
}
