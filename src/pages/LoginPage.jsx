import { useState } from "react";
import { api } from "../api/axios";

export default function LoginPage() {
  const [loginId, setLoginId] = useState("");
  const [password, setPassword] = useState("");

  const handleLogin = async () => {
  try {
    const res = await api.post("/api/auth/login", {
      loginId,
      password,
    });

    const accessToken = res.data.data.accessToken;

    localStorage.setItem("accessToken", accessToken);

    alert("로그인 성공");
  } catch (err) {
    alert("로그인 실패");
  }
};

  return (
    <div style={{ padding: 40 }}>
      <h2>로그인</h2>
      <input
        placeholder="아이디"
        value={loginId}
        onChange={(e) => setLoginId(e.target.value)}
      />
      <br />
      <input
        type="password"
        placeholder="비밀번호"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
      />
      <br />
      <button onClick={handleLogin}>로그인</button>
    </div>
  );
}
