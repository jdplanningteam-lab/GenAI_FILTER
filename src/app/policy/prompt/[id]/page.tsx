"use client";

import { useState } from "react";
import { useRouter, useParams } from "next/navigation";
import type { CSSProperties } from "react";

const secBox: CSSProperties = { border: "1px solid var(--g200)", borderRadius: 8, marginBottom: 16, overflow: "hidden", background: "#fff" };
const secHead: CSSProperties = { padding: "14px 20px", background: "var(--g50)", borderBottom: "1px solid var(--g200)", display: "flex", alignItems: "center", justifyContent: "space-between" };
const row: CSSProperties = { display: "flex", alignItems: "center", gap: 16, padding: "14px 20px", borderBottom: "1px solid var(--g100)" };
const label: CSSProperties = { fontSize: 13, color: "var(--g600)", fontWeight: 500, width: 140, flexShrink: 0 };
const inputS: CSSProperties = { height: 36, padding: "0 12px", fontSize: 13, border: "1px solid var(--g300)", borderRadius: 6, background: "#fff", outline: "none" };
const chip: CSSProperties = { display: "inline-flex", alignItems: "center", padding: "4px 12px", borderRadius: 4, fontSize: 12.5, fontWeight: 600, background: "var(--g100)", color: "var(--g700)", border: "1px solid var(--g200)" };
const toggleOn: CSSProperties = { width: 40, height: 22, borderRadius: 11, background: "var(--or)", position: "relative" as const, cursor: "pointer", display: "inline-block", transition: "background .15s" };
const toggleOff: CSSProperties = { ...toggleOn, background: "var(--g300)" };
const thumbOn: CSSProperties = { width: 18, height: 18, borderRadius: "50%", background: "#fff", position: "absolute" as const, top: 2, left: 20, boxShadow: "0 1px 3px rgba(0,0,0,.2)", transition: "left .15s" };
const thumbOff: CSSProperties = { ...thumbOn, left: 2 };
const numInput: CSSProperties = { ...inputS, width: 80, textAlign: "center" as const };

const SVC_IMG_EXTS = [
  { name: "ChatGPT", color: "#e84c30", exts: ["PNG", "JPG", "JPEG", "WEBP", "GIF"] },
  { name: "Google Gemini", color: "#16a34a", exts: ["PNG", "JPG", "JPEG", "WEBP"] },
  { name: "Microsoft Copilot", color: "#0078d4", exts: ["PNG", "JPG", "JPEG"] },
  { name: "Claude", color: "#d97706", exts: ["PNG", "JPG", "JPEG"] },
];

const SVC_DOC_EXTS = [
  { name: "ChatGPT", color: "#e84c30", exts: ["PDF", "DOCX", "PPTX", "XLSX", "CSV", "TXT", "MD", "JSON"], etc: "HTML, XML, PY, JS 등" },
  { name: "Google Gemini", color: "#16a34a", exts: ["PDF", "DOCX", "XLSX", "CSV"], etc: "Google Docs, Sheets, Slides" },
  { name: "Microsoft Copilot", color: "#0078d4", exts: ["PDF", "DOCX", "XLSX", "PPTX"], etc: "ODT, ODS, ODP" },
  { name: "Claude", color: "#d97706", exts: ["PDF", "TXT", "MD", "CSV", "JSON"], etc: "RTF, HTML" },
];

export default function PromptPolicyDetail() {
  const router = useRouter();
  const params = useParams();
  const isNew = params.id === "new";

  const [name, setName] = useState(isNew ? "" : "정책 A");
  const [imgInspect, setImgInspect] = useState(true);
  const [docInspect, setDocInspect] = useState(true);
  const [rotation, setRotation] = useState(true);
  const [imgFileSize, setImgFileSize] = useState("10");
  const [docFileSize, setDocFileSize] = useState("50");
  const [docImageSize, setDocImageSize] = useState("100");
  const [docMaxPages, setDocMaxPages] = useState("100");

  // 확장자 토글 state
  const [imgExts, setImgExts] = useState<Record<string, Set<string>>>(
    Object.fromEntries(SVC_IMG_EXTS.map(s => [s.name, new Set(s.exts)]))
  );
  const [docExts, setDocExts] = useState<Record<string, Set<string>>>(
    Object.fromEntries(SVC_DOC_EXTS.map(s => [s.name, new Set(s.exts)]))
  );
  const toggleExt = (type: "img" | "doc", svc: string, ext: string) => {
    const setter = type === "img" ? setImgExts : setDocExts;
    setter(prev => {
      const next = { ...prev };
      const s = new Set(next[svc]);
      s.has(ext) ? s.delete(ext) : s.add(ext);
      next[svc] = s;
      return next;
    });
  };

  return (
    <div className="ml-[210px]">
      <div className="p-6">
        {/* Header */}
        <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 20 }}>
          <div style={{ display: "flex", alignItems: "baseline", gap: 10 }}>
            <h1 style={{ fontSize: 19, fontWeight: 700, color: "var(--g800)" }}>{isNew ? "프롬프트 처리 정책 등록" : "프롬프트 처리 정책 수정"}</h1>
            <p style={{ fontSize: 13, color: "var(--g500)", margin: 0 }}>프롬프트 처리에 대한 이미지/첨부파일 정책을 설정합니다.</p>
          </div>
          <nav style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 12, color: "var(--g400)", flexShrink: 0, marginTop: 4 }}>
            홈 <span style={{ color: "var(--g300)" }}>›</span> 정책 관리 <span style={{ color: "var(--g300)" }}>›</span>
            <span style={{ cursor: "pointer", color: "var(--g500)" }} onClick={() => router.push("/policy/prompt")}>프롬프트 처리 정책</span>
            <span style={{ color: "var(--g300)" }}>›</span>
            <span style={{ color: "var(--g700)", fontWeight: 600 }}>{isNew ? "정책 등록" : "정책 수정"}</span>
          </nav>
        </div>

        {/* ① 정책 명 */}
        <div style={secBox}>
          <div style={{ ...row, borderBottom: "none" }}>
            <span style={{ ...label, fontWeight: 700 }}>정책 명 <span style={{ color: "var(--or)", marginLeft: 2 }}>*</span></span>
            <input value={name} onChange={(e) => setName(e.target.value)} placeholder="정책 명을 입력하세요."
              style={{ ...inputS, flex: 1, maxWidth: 360 }} />
            <button style={{ height: 36, padding: "0 16px", borderRadius: 6, border: "1px solid var(--g300)", background: "#fff", fontSize: 13, fontWeight: 500, color: "var(--g600)", cursor: "pointer" }}>중복 확인</button>
          </div>
        </div>

        {/* ② 검사 활성화 설정 */}
        <div style={secBox}>
          <div style={secHead}><span style={{ fontSize: 14, fontWeight: 700, color: "var(--g800)" }}>검사 활성화 설정</span></div>
          <div style={row}>
            <span style={{ ...label, fontWeight: 600 }}>이미지 검사</span>
            <span style={imgInspect ? toggleOn : toggleOff} onClick={() => setImgInspect(!imgInspect)}><span style={imgInspect ? thumbOn : thumbOff} /></span>
            <span style={{ fontSize: 12.5, color: "var(--g500)" }}>ON 시 이미지 파일에 대해 개인/민감정보를 검사합니다.</span>
          </div>
          <div style={{ ...row, borderBottom: "none" }}>
            <span style={{ ...label, fontWeight: 600 }}>첨부파일 검사</span>
            <span style={docInspect ? toggleOn : toggleOff} onClick={() => setDocInspect(!docInspect)}><span style={docInspect ? thumbOn : thumbOff} /></span>
            <span style={{ fontSize: 12.5, color: "var(--g500)" }}>ON 시 문서 첨부파일에 대해 개인/민감정보를 검사합니다.</span>
          </div>
        </div>

        {/* ③ 서비스별 지원 확장자 (이미지) */}
        <div style={{ ...secBox, opacity: imgInspect ? 1 : 0.5, pointerEvents: imgInspect ? "auto" : "none", transition: "opacity .15s" }}>
          <div style={secHead}><span style={{ fontSize: 14, fontWeight: 700, color: "var(--g800)" }}>서비스별 지원 확장자 (이미지)</span></div>
          <div style={{ padding: "14px 20px" }}>
            <div style={{ background: "#eff6ff", border: "1px solid #bfdbfe", borderRadius: 6, padding: "10px 14px", marginBottom: 16, display: "flex", alignItems: "center", gap: 8 }}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#3b82f6" strokeWidth="2"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/></svg>
              <span style={{ fontSize: 12.5, color: "#1e40af", fontWeight: 500 }}>각 AI 서비스가 지원하는 이미지 확장자 목록입니다. 클릭하여 활성화/비활성화할 수 있습니다.</span>
            </div>
            <div style={{ border: "1px solid var(--g200)", borderRadius: 6, overflow: "hidden" }}>
              {SVC_IMG_EXTS.map((svc, i) => (
                <div key={svc.name} style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 16px", borderBottom: i < SVC_IMG_EXTS.length - 1 ? "1px solid var(--g100)" : "none" }}>
                  <span style={{ fontSize: 13, fontWeight: 700, color: svc.color, width: 130, flexShrink: 0 }}>{svc.name}</span>
                  <div style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
                    {svc.exts.map((ext) => {
                      const active = imgExts[svc.name]?.has(ext);
                      return <span key={ext} onClick={() => toggleExt("img", svc.name, ext)} style={{ ...chip, cursor: "pointer", background: active ? "var(--or-lt)" : "var(--g100)", color: active ? "var(--or)" : "var(--g400)", borderColor: active ? "var(--or)" : "var(--g200)", fontWeight: active ? 600 : 500, transition: "all .12s" }}>{active && "✓ "}{ext}</span>;
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* ③ 이미지 처리 설정 */}
        <div style={secBox}>
          <div style={secHead}><span style={{ fontSize: 14, fontWeight: 700, color: "var(--g800)" }}>이미지 처리 설정</span></div>
          <div style={row}>
            <span style={label}>회전 이미지 보정 <span style={{ fontSize: 11, color: "var(--g400)" }}>ⓘ</span></span>
            <span style={rotation ? toggleOn : toggleOff} onClick={() => setRotation(!rotation)}>
              <span style={rotation ? thumbOn : thumbOff} />
            </span>
          </div>
          <div style={row}>
            <span style={label}>처리 조건 설정 <span style={{ fontSize: 11, color: "var(--g400)" }}>ⓘ</span></span>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <span style={{ fontSize: 13, color: "var(--g600)" }}>파일 용량</span>
              <input value={imgFileSize} onChange={(e) => setImgFileSize(e.target.value)} style={numInput} />
              <span style={{ fontSize: 13, color: "var(--g500)" }}>MB 이하로 처리</span>
            </div>
          </div>
        </div>

        {/* ④ 서비스별 지원 문서 확장자 */}
        <div style={{ ...secBox, opacity: docInspect ? 1 : 0.5, pointerEvents: docInspect ? "auto" : "none", transition: "opacity .15s" }}>
          <div style={secHead}><span style={{ fontSize: 14, fontWeight: 700, color: "var(--g800)" }}>서비스별 지원 확장자 (첨부파일)</span></div>
          <div style={{ padding: "14px 20px" }}>
            <div style={{ background: "#eff6ff", border: "1px solid #bfdbfe", borderRadius: 6, padding: "10px 14px", marginBottom: 16, display: "flex", alignItems: "center", gap: 8 }}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#3b82f6" strokeWidth="2"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/></svg>
              <span style={{ fontSize: 12.5, color: "#1e40af", fontWeight: 500 }}>각 AI 서비스가 지원하는 문서 확장자 목록입니다. 클릭하여 활성화/비활성화할 수 있습니다.</span>
            </div>
            <div style={{ border: "1px solid var(--g200)", borderRadius: 6, overflow: "hidden" }}>
              {SVC_DOC_EXTS.map((svc, i) => (
                <div key={svc.name} style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 16px", borderBottom: i < SVC_DOC_EXTS.length - 1 ? "1px solid var(--g100)" : "none" }}>
                  <span style={{ fontSize: 13, fontWeight: 700, color: svc.color, width: 130, flexShrink: 0 }}>{svc.name}</span>
                  <div style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
                    {svc.exts.map((ext) => {
                      const active = docExts[svc.name]?.has(ext);
                      return <span key={ext} onClick={() => toggleExt("doc", svc.name, ext)} style={{ ...chip, cursor: "pointer", background: active ? "var(--or-lt)" : "var(--g100)", color: active ? "var(--or)" : "var(--g400)", borderColor: active ? "var(--or)" : "var(--g200)", fontWeight: active ? 600 : 500, transition: "all .12s" }}>{active && "✓ "}{ext}</span>;
                    })}
                    {svc.etc && <span style={{ fontSize: 12, color: "var(--g400)", marginLeft: 4 }}>기타: {svc.etc}</span>}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>


        {/* ⑥ 첨부파일 처리 설정 */}
        <div style={secBox}>
          <div style={secHead}><span style={{ fontSize: 14, fontWeight: 700, color: "var(--g800)" }}>첨부파일 처리 설정</span></div>
          <div style={{ ...row, borderBottom: "none" }}>
            <span style={label}>처리 조건 설정 <span style={{ fontSize: 11, color: "var(--g400)" }}>ⓘ</span></span>
            <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
              <span style={{ fontSize: 13, color: "var(--g600)" }}>파일 용량</span>
              <input value={docFileSize} onChange={(e) => setDocFileSize(e.target.value)} style={numInput} />
              <span style={{ fontSize: 13, color: "var(--g500)" }}>MB,</span>
              <span style={{ fontSize: 13, color: "var(--g600)" }}>이미지 크기</span>
              <input value={docImageSize} onChange={(e) => setDocImageSize(e.target.value)} style={numInput} />
              <span style={{ fontSize: 13, color: "var(--g500)" }}>px 이상,</span>
              <span style={{ fontSize: 13, color: "var(--g600)" }}>파일 별 최대</span>
              <input value={docMaxPages} onChange={(e) => setDocMaxPages(e.target.value)} style={numInput} />
              <span style={{ fontSize: 13, color: "var(--g500)" }}>장</span>
            </div>
          </div>
        </div>

        {/* 하단 버튼 */}
        <div style={{ display: "flex", justifyContent: "flex-end", gap: 8, paddingTop: 8 }}>
          <button onClick={() => router.push("/policy/prompt")}
            style={{ display: "flex", alignItems: "center", gap: 4, padding: "9px 20px", borderRadius: 6, fontSize: 13.5, fontWeight: 500, border: "1px solid var(--g300)", color: "var(--g600)", background: "#fff", cursor: "pointer" }}>
            <span style={{ fontSize: 14 }}>×</span> 취소
          </button>
          <button onClick={() => router.push("/policy/prompt")}
            style={{ display: "flex", alignItems: "center", gap: 5, padding: "9px 20px", borderRadius: 6, fontSize: 13.5, fontWeight: 600, border: "none", color: "#fff", background: "var(--or)", cursor: "pointer" }}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M20 6L9 17l-5-5"/></svg>
            {isNew ? "등록" : "저장"}
          </button>
        </div>
      </div>
    </div>
  );
}
