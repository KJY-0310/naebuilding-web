export default function RequestCardSkeleton() {
  return (
    <div className="request-card">
      <div
        className="skeleton-line w-30"
        style={{ marginLeft: "auto", height: 22, borderRadius: 999 }}
      />
      <div className="skeleton-line w-80" style={{ marginTop: 14, height: 18 }} />
      <div className="skeleton-line w-60" style={{ marginTop: 10, height: 14 }} />
      <div className="skeleton-line w-50" style={{ marginTop: 10, height: 14 }} />
      <div className="skeleton-line w-70" style={{ marginTop: 18, height: 12 }} />
    </div>
  );
}
