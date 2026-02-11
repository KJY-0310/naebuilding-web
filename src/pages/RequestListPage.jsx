import { useEffect } from "react";
import { api } from "../api/axios";

export default function RequestListPage() {
  useEffect(() => {
    api.get("/api/requests")
      .then((res) => console.log("GET /api/requests:", res.data))
      .catch((err) => console.error("GET error:", err));

    api.post("/api/requests", {
      title: "테스트",
      content: "테스트",
      category: "기타",
      location: "서울"
    })
      .then((res) => console.log("POST /api/requests:", res.data))
      .catch((err) => console.error("POST error status:", err.response?.status, err.response?.data));
  }, []);

  return <div>요청 목록 테스트</div>;
}
