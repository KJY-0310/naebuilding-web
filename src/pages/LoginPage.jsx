import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";
import { useAuth } from "../auth/AuthContext";

export default function LoginPage() {
  const [loginId, setLoginId] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();
  const { setToken, fetchMe } = useAuth();

  const handleLogin = async () => {
    try {
      const res = await api.post("/api/auth/login", { loginId, password });

      const accessToken = res.data?.data?.accessToken;
      if (!accessToken) throw new Error("NO_ACCESS_TOKEN");

      setToken(accessToken);
      await fetchMe();

      alert("로그인 성공");
      navigate("/requests");
    } catch (err) {
      console.error(err);
      alert("로그인 실패");
    }
  };

  return (
    <div style={{ display: "grid", placeItems: "center", minHeight: "70vh" }}>
      <div className="card" style={{ width: 380, padding: 18 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div
            style={{
              width: 38,
              height: 38,
              borderRadius: 12,
              border: "1px solid rgba(231,238,248,0.14)",
              background: "rgba(255,255,255,0.03)",
              display: "grid",
              placeItems: "center",
              fontWeight: 900,
              color: "var(--accent)",
            }}
          >
            ▦
          </div>
          <div>
            <div style={{ fontWeight: 900, fontSize: 18 }}>현장 출입 인증</div>
            <div style={{ fontSize: 12, color: "var(--muted)", marginTop: 2 }}>
              관리자/사용자 계정으로 로그인
            </div>
          </div>
        </div>

        <div style={{ marginTop: 14, borderTop: "1px solid var(--line)" }} />

        <div style={{ marginTop: 14, display: "grid", gap: 10 }}>
          <input
            className="input"
            placeholder="아이디"
            value={loginId}
            onChange={(e) => setLoginId(e.target.value)}
          />
          <input
            className="input"
            type="password"
            placeholder="비밀번호"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") handleLogin();
            }}
          />

          <button className="btn" onClick={handleLogin}>
            로그인
          </button>

          <button
            className="btn"
            style={{ background: "transparent", border: "1px solid var(--line)" }}
            onClick={() => navigate("/signup")}
          >
            회원가입
          </button>
        </div>
      </div>
    </div>
  );
}
