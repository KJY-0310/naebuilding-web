// src/constants/requestStatus.js
export const STATUS = {
  RECEIVED: "RECEIVED",
  IN_PROGRESS: "IN_PROGRESS",
  COMPLETED: "COMPLETED",
  REJECTED: "REJECTED",
};

export const STATUS_META = {
  RECEIVED: { label: "접수", tone: "info" },
  IN_PROGRESS: { label: "처리중", tone: "warn" },
  COMPLETED: { label: "완료", tone: "success" },
  REJECTED: { label: "반려", tone: "danger" },
};
