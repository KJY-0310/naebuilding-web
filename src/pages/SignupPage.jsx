import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";

export default function SignupPage() {
  const navigate = useNavigate();

  // form
  const [loginId, setLoginId] = useState("");
  const [password, setPassword] = useState("");
  const [password2, setPassword2] = useState("");
  const [nickname, setNickname] = useState("");
  const [email, setEmail] = useState("");

  // id check
  const [idChecked, setIdChecked] = useState(false);
  const [idCheckMsg, setIdCheckMsg] = useState("");

  // email verification
  const [emailCode, setEmailCode] = useState("");
  const [emailSent, setEmailSent] = useState(false);
  const [emailVerified, setEmailVerified] = useState(false);

  // cooldown
  const [cooldown, setCooldown] = useState(0);

  // ui
  const [saving, setSaving] = useState(false);
  const [sending, setSending] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [errMsg, setErrMsg] = useState("");

  // ✅ 아이디: 3~15자, 영문(대/소) + 숫자만 허용, 숫자만 불가(= 최소 1개 영문 포함)
  const idRegex = /^(?=.*[A-Za-z])[A-Za-z0-9]{3,15}$/;
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  const parseServerMessage = (e) =>
    e?.response?.data?.message ||
    e?.response?.data?.error?.message ||
    e?.message ||
    "요청 실패";

  // ✅ 쿨타임 타이머
  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setInterval(() => setCooldown((s) => Math.max(0, s - 1)), 1000);
    return () => clearInterval(t);
  }, [cooldown]);

  // ✅ loginId 바뀌면 중복체크 다시 하도록 리셋
  useEffect(() => {
    setIdChecked(false);
    setIdCheckMsg("");
  }, [loginId]);

  // ✅ email 바뀌면 인증 상태 리셋
  useEffect(() => {
    setEmailSent(false);
    setEmailVerified(false);
    setEmailCode("");
    setCooldown(0);
  }, [email]);

  // ✅ 입력 검증(가입 버튼 조건)
  const validate = useMemo(() => {
    if (!loginId) return { ok: false, msg: "" };
    if (!idRegex.test(loginId)) {
      return {
        ok: false,
        msg: "아이디는 3~15자, 영문(대/소문자)과 숫자만 가능하며 숫자만은 불가입니다.",
      };
    }
    if (!idChecked) return { ok: false, msg: "아이디 중복체크를 해주세요." };

    if (!password) return { ok: false, msg: "" };
    if (password.length < 8) return { ok: false, msg: "비밀번호는 최소 8자 이상이어야 합니다." };
    if (!password2) return { ok: false, msg: "" };
    if (password !== password2) return { ok: false, msg: "비밀번호가 일치하지 않습니다." };

    if (!nickname) return { ok: false, msg: "" };
    if (nickname.trim().length < 2) return { ok: false, msg: "닉네임은 2자 이상이어야 합니다." };

    if (!email) return { ok: false, msg: "" };
    if (!emailRegex.test(email)) return { ok: false, msg: "이메일 형식이 올바르지 않습니다." };
    if (!emailVerified) return { ok: false, msg: "이메일 인증을 완료해주세요." };

    return { ok: true, msg: "" };
  }, [loginId, idChecked, password, password2, nickname, email, emailVerified]);

  const canSubmit = validate.ok;

  // ✅ 아이디 중복 체크
  const handleCheckLoginId = async () => {
    setErrMsg("");
    setIdCheckMsg("");
    setIdChecked(false);

    if (!loginId) return;
    if (!idRegex.test(loginId)) {
      setIdCheckMsg("아이디 규칙을 먼저 맞춰주세요.");
      return;
    }

    try {
      await api.get("/api/auth/check-loginId", { params: { loginId } });
      setIdChecked(true);
      setIdCheckMsg("✅ 사용 가능한 아이디입니다.");
    } catch (e) {
      setIdChecked(false);
      setIdCheckMsg(parseServerMessage(e));
    }
  };

  // ✅ 이메일 인증코드 발송
  const handleSendCode = async () => {
    if (sending) return;
    setErrMsg("");

    if (!email) {
      setErrMsg("이메일을 입력해주세요.");
      return;
    }
    if (!emailRegex.test(email)) {
      setErrMsg("이메일 형식이 올바르지 않습니다.");
      return;
    }
    if (cooldown > 0) return;

    setSending(true);
    try {
      await api.post("/api/auth/email/send", { email });
      setEmailSent(true);
      setEmailVerified(false);
      setCooldown(30);
    } catch (e) {
      setErrMsg(parseServerMessage(e));
    } finally {
      setSending(false);
    }
  };

  // ✅ 이메일 인증 확인
  const handleVerifyCode = async () => {
    if (verifying) return;
    setErrMsg("");

    if (!email) {
      setErrMsg("이메일을 입력해주세요.");
      return;
    }
    if (!emailCode || emailCode.trim().length !== 6) {
      setErrMsg("인증코드 6자리를 입력해주세요.");
      return;
    }

    setVerifying(true);
    try {
      await api.post("/api/auth/email/verify", { email, code: emailCode.trim() });
      setEmailVerified(true);
    } catch (e) {
      setEmailVerified(false);
      setErrMsg(parseServerMessage(e));
    } finally {
      setVerifying(false);
    }
  };

  // ✅ 회원가입
  const handleSignup = async () => {
    if (!canSubmit || saving) return;
    setErrMsg("");
    setSaving(true);

    try {
      await api.post("/api/auth/signup", { loginId, password, nickname, email });
      alert("회원가입 완료! 로그인 해주세요.");
      navigate("/login", { replace: true });
    } catch (e) {
      setErrMsg(parseServerMessage(e));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div style={{ display: "grid", placeItems: "center", minHeight: "70vh" }}>
      <div className="card" style={{ width: 460, padding: 18 }}>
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
            ✚
          </div>
          <div>
            <div style={{ fontWeight: 900, fontSize: 18 }}>회원가입</div>
            <div style={{ fontSize: 12, color: "var(--muted)", marginTop: 2 }}>
              이메일 인증 후 가입할 수 있습니다
            </div>
          </div>
        </div>

        <div style={{ marginTop: 14, borderTop: "1px solid var(--line)" }} />

        <div style={{ marginTop: 14, display: "grid", gap: 10 }}>
          {/* 아이디 + 중복체크 */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr auto", gap: 10 }}>
            <input
              className="input"
              placeholder="아이디 (3~15자, 영문/숫자 가능, 숫자만 불가)"
              value={loginId}
              onChange={(e) => setLoginId(e.target.value)}
              autoComplete="username"
            />
            <button
              className="btn"
              onClick={handleCheckLoginId}
              disabled={!loginId || !idRegex.test(loginId)}
              style={{ whiteSpace: "nowrap" }}
            >
              중복체크
            </button>
          </div>

          {idCheckMsg && (
            <div className="badge" style={{ borderColor: idChecked ? "var(--line)" : "rgba(255,0,0,0.25)" }}>
              {idCheckMsg}
            </div>
          )}

          {/* 비번 */}
          <input
            className="input"
            type="password"
            placeholder="비밀번호 (최소 8자)"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="new-password"
          />
          <input
            className="input"
            type="password"
            placeholder="비밀번호 확인 (동일하게 입력)"
            value={password2}
            onChange={(e) => setPassword2(e.target.value)}
            autoComplete="new-password"
          />

          {/* 닉네임 */}
          <input
            className="input"
            placeholder="닉네임 (2자 이상)"
            value={nickname}
            onChange={(e) => setNickname(e.target.value)}
          />

          {/* 이메일 + 발송 */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr auto", gap: 10 }}>
            <input
              className="input"
              placeholder="이메일 (예: user@example.com)"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <button
              className="btn"
              onClick={handleSendCode}
              disabled={sending || !emailRegex.test(email) || cooldown > 0}
              style={{ whiteSpace: "nowrap" }}
            >
              {sending ? "발송중..." : cooldown > 0 ? `재발송(${cooldown}s)` : "인증코드 발송"}
            </button>
          </div>

          {/* 인증코드 + 확인 */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr auto", gap: 10 }}>
            <input
              className="input"
              placeholder="인증코드 6자리"
              value={emailCode}
              onChange={(e) => setEmailCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
            />
            <button
              className="btn"
              onClick={handleVerifyCode}
              disabled={verifying || !emailSent || emailCode.trim().length !== 6 || emailVerified}
              style={{ whiteSpace: "nowrap" }}
            >
              {emailVerified ? "인증완료" : verifying ? "확인중..." : "인증확인"}
            </button>
          </div>

          {emailVerified && <div className="badge">✅ 이메일 인증 완료</div>}

          {/* 에러/가이드 */}
          {(errMsg || validate.msg) && (
            <div className="badge" style={{ borderColor: "rgba(255,0,0,0.25)" }}>
              {errMsg || validate.msg}
            </div>
          )}

          {/* 가입 */}
          <button className="btn" disabled={!canSubmit || saving} onClick={handleSignup}>
            {saving ? "가입중..." : "가입하기"}
          </button>

          <button
            className="btn"
            style={{ background: "transparent", border: "1px solid var(--line)" }}
            onClick={() => navigate("/login")}
          >
            로그인으로 돌아가기
          </button>
        </div>
      </div>
    </div>
  );
}
