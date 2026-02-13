// src/api/noticeApi.js
import api from "./axios";

const unwrap = (res) => res.data?.data;

// 공지 목록 (배너는 보통 여기서 1개만 사용)
export const fetchNotices = async () => {
  const res = await api.get("/api/notices");
  return unwrap(res) || [];
};

// 공지 상세 (배너 클릭 시 상세로 이동하거나 모달 띄울 때 사용 가능)
export const fetchNoticeDetail = async (id) => {
  const res = await api.get(`/api/notices/${id}`);
  return unwrap(res) || null;
};
