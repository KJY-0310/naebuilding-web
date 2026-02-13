import { useEffect } from "react";

export default function Toast({ message, type = "info", onClose, duration = 2200 }) {
  useEffect(() => {
    if (!message) return;
    const t = setTimeout(() => onClose?.(), duration);
    return () => clearTimeout(t);
  }, [message, duration, onClose]);

  if (!message) return null;

  return (
    <div className={`toast toast-${type}`} role="status" aria-live="polite">
      <div className="toast__dot" />
      <div className="toast__msg">{message}</div>
      <button className="toast__close" onClick={() => onClose?.()} aria-label="close">
        ✕
      </button>
    </div>
  );
}
