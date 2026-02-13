import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { createRequestMultipart, fetchCategories } from "../api/requestApi";

export default function RequestCreatePage() {
  const navigate = useNavigate();

  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("");
  const [location, setLocation] = useState("");
  const [content, setContent] = useState("");

  const [images, setImages] = useState([]); // File[]
  const [previews, setPreviews] = useState([]); // { id, url, name, size }

  const [categories, setCategories] = useState([]);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  // ✅ 카테고리 서버에서 가져오기
  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const list = await fetchCategories();
        if (alive) setCategories(list || []);
      } catch {
        if (alive) setCategories([]);
      }
    })();
    return () => {
      alive = false;
    };
  }, []);

  const buildPreviews = (files) => {
    const list = files.map((f) => ({
      id: `${f.name}-${f.size}-${f.lastModified}`,
      url: URL.createObjectURL(f),
      name: f.name,
      size: f.size,
    }));
    setPreviews(list);
  };

  const onPickFiles = (e) => {
    const picked = Array.from(e.target.files || []);
    if (picked.length === 0) return;

    const merged = [...images, ...picked].slice(0, 6);
    setImages(merged);

    previews.forEach((p) => URL.revokeObjectURL(p.url));
    buildPreviews(merged);

    e.target.value = "";
  };

  const removeImage = (id) => {
    const nextFiles = images.filter((f) => `${f.name}-${f.size}-${f.lastModified}` !== id);

    previews.forEach((p) => URL.revokeObjectURL(p.url));
    setImages(nextFiles);
    buildPreviews(nextFiles);
  };

  const validate = () => {
    if (!title.trim()) return "제목은 필수입니다.";
    if (!location.trim()) return "위치는 필수입니다.";
    if (!category.trim()) return "카테고리는 필수입니다.";
    return null;
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    const msg = validate();
    if (msg) return setError(msg);

    try {
      setSubmitting(true);

      const createdId = await createRequestMultipart({
        title: title.trim(),
        category: category.trim(),
        location: location.trim(),
        content: content.trim(),
        images,
      });

      if (createdId) navigate(`/requests/${createdId}`);
      else navigate("/requests");
    } catch (err) {
      setError(
        "등록 실패: multipart 키 확인 필요\n- data(JSON 문자열)\n- images(파일)\n또는 CORS/인증 문제일 수 있어요."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="page-container">
      <div className="page-head">
        <div>
          <div className="page-title">민원 등록</div>
          <div className="page-subtitle">사진을 함께 첨부할 수 있어요 (최대 6장).</div>
        </div>
        <div className="page-actions">
          <button className="btn" type="button" onClick={() => navigate(-1)}>
            ← 돌아가기
          </button>
        </div>
      </div>

      <form className="card" style={{ padding: 16 }} onSubmit={onSubmit}>
        {error && (
          <div className="card" style={{ padding: 12, borderColor: "rgba(255,107,107,0.35)", marginBottom: 12 }}>
            <div style={{ color: "var(--danger)", fontWeight: 900 }}>에러</div>
            <div style={{ color: "var(--muted)", marginTop: 6, whiteSpace: "pre-wrap" }}>{error}</div>
          </div>
        )}

        <div className="form-grid">
          <div className="form-full">
            <div className="filter-label">제목 *</div>
            <input
              className="input"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="예) 101호 전등 고장"
              maxLength={80}
            />
          </div>

          <div>
            <div className="filter-label">카테고리 *</div>

            <select
              className="input"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              disabled={categories.length === 0}
            >
              <option value="">
                {categories.length === 0 ? "카테고리 불러오는 중..." : "선택하세요"}
              </option>

              {categories.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>

            {categories.length === 0 && (
              <div style={{ marginTop: 6, fontSize: 12, color: "var(--muted)" }}>
                관리자 페이지에서 카테고리를 등록해 주세요.
              </div>
            )}
          </div>

          <div>
            <div className="filter-label">위치 *</div>
            <input
              className="input"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="예) 101호 / 1층 복도"
              maxLength={40}
            />
          </div>

          <div className="form-full">
            <div className="filter-label">내용</div>
            <textarea
              className="input"
              rows={6}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="상세 내용을 적어주세요."
              maxLength={2000}
            />
            <div style={{ marginTop: 8, color: "var(--muted)", fontSize: 12 }}>
              {content.length} / 2000
            </div>
          </div>

          <div className="form-full">
            <div className="filter-label">이미지 (선택)</div>
            <div className="upload-row">
              <input className="input" type="file" accept="image/*" multiple onChange={onPickFiles} />
              <span className="badge">첨부: {images.length} / 6</span>
            </div>

            {previews.length > 0 && (
              <div className="preview-grid">
                {previews.map((p) => (
                  <div key={p.id} className="preview-item">
                    <img src={p.url} alt={p.name} />
                    <button type="button" className="preview-remove" onClick={() => removeImage(p.id)}>
                      ✕
                    </button>
                    <div className="preview-name" title={p.name}>
                      {p.name}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div style={{ marginTop: 14, display: "flex", gap: 10, justifyContent: "flex-end" }}>
          <button className="btn" type="button" onClick={() => navigate("/requests")} disabled={submitting}>
            취소
          </button>
          <button className="btn" type="submit" disabled={submitting}>
            {submitting ? "등록 중..." : "등록하기"}
          </button>
        </div>
      </form>
    </div>
  );
}
