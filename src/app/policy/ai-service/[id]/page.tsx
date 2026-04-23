"use client";

import { useState } from "react";
import { useRouter, useParams } from "next/navigation";
import type { CSSProperties } from "react";

const secBox: CSSProperties = { border: "1px solid var(--g200)", borderRadius: 8, marginBottom: 16, overflow: "hidden", background: "#fff" };
const secHead: CSSProperties = { padding: "14px 20px", background: "var(--g50)", borderBottom: "1px solid var(--g200)", display: "flex", alignItems: "center", justifyContent: "space-between" };
const row: CSSProperties = { display: "flex", alignItems: "center", gap: 16, padding: "14px 20px", borderBottom: "1px solid var(--g100)" };
const label: CSSProperties = { fontSize: 13, color: "var(--g700)", fontWeight: 600, width: 140, flexShrink: 0 };
const inputS: CSSProperties = { height: 36, padding: "0 12px", fontSize: 13, border: "1px solid var(--g300)", borderRadius: 6, background: "#fff", outline: "none" };
const toggleOn: CSSProperties = { width: 40, height: 22, borderRadius: 11, background: "var(--or)", position: "relative" as const, cursor: "pointer", display: "inline-block", transition: "background .15s" };
const toggleOff: CSSProperties = { ...toggleOn, background: "var(--g300)" };
const thumbOn: CSSProperties = { width: 18, height: 18, borderRadius: "50%", background: "#fff", position: "absolute" as const, top: 2, left: 20, boxShadow: "0 1px 3px rgba(0,0,0,.2)", transition: "left .15s" };
const thumbOff: CSSProperties = { ...thumbOn, left: 2 };
const numInput: CSSProperties = { ...inputS, width: 80, textAlign: "center" as const };

type InputAction = "허용" | "마스킹" | "차단";
type OutputAction = "허용" | "차단";

const SVC_LIST = [
  { id: "chatgpt", name: "ChatGPT", badge: "GPT", bg: "#10a37f" },
  { id: "gemini", name: "Gemini", badge: "G", bg: "#4285f4" },
  { id: "claude", name: "Claude", badge: "C", bg: "#d97706" },
  { id: "copilot", name: "Copilot", badge: "M", bg: "#0078d4" },
  { id: "perplexity", name: "Perplexity", badge: "P", bg: "#7c3aed" },
];

const SVC_SUPPORTED_FORMATS: Record<string, { document: string[]; image: string[]; data: string[] }> = {
  chatgpt:    { document: ["pdf", "docx", "pptx", "xlsx", "txt", "md", "rtf"],         image: ["png", "jpg", "jpeg", "webp", "gif"],         data: ["csv", "json", "xml", "xlsx"] },
  gemini:     { document: ["pdf", "docx", "pptx", "xlsx", "txt", "md", "rtf"],         image: ["png", "jpg", "jpeg", "webp", "gif", "heic"], data: ["csv", "json", "tsv"] },
  claude:     { document: ["pdf", "docx", "pptx", "xlsx", "txt", "md", "rtf", "html"], image: ["png", "jpg", "jpeg", "webp", "gif"],         data: ["csv", "json", "xml"] },
  copilot:    { document: ["pdf", "docx", "pptx", "xlsx", "txt", "md", "html", "rtf"], image: ["png", "jpg", "jpeg", "gif", "bmp", "tiff"],  data: ["csv", "xlsx", "tsv", "json", "xml"] },
  perplexity: { document: ["pdf", "docx", "txt"],                                      image: ["png", "jpg", "jpeg"],                        data: ["csv"] },
};


function RadioGroup({ value, onChange, options, disabled }: { value: string; onChange: (v: string) => void; options: string[]; disabled?: boolean }) {
  return (
    <div style={{ display: "flex", gap: 4 }}>
      {options.map(o => (
        <label key={o} style={{
          display: "inline-flex", alignItems: "center", gap: 4, padding: "4px 12px", borderRadius: 4, fontSize: 13,
          cursor: disabled ? "not-allowed" : "pointer",
          border: value === o ? "1px solid var(--or)" : "1px solid var(--g200)",
          background: value === o ? "var(--or-lt)" : disabled ? "var(--g50)" : "#fff",
          color: value === o ? "var(--or)" : disabled ? "var(--g300)" : "var(--g500)",
          fontWeight: value === o ? 600 : 400, transition: "all .12s", opacity: disabled ? 0.5 : 1,
        }}>
          <input type="radio" checked={value === o} onChange={() => !disabled && onChange(o)} style={{ display: "none" }} />
          <span style={{ width: 12, height: 12, borderRadius: "50%", border: value === o ? "4px solid var(--or)" : "2px solid var(--g300)", display: "inline-block", flexShrink: 0, boxSizing: "border-box" }} />
          {o}
        </label>
      ))}
    </div>
  );
}

export default function AIServicePolicyDetail() {
  const router = useRouter();
  const params = useParams();
  const isNew = params.id === "new";

  /* ── AI 서비스 정책 state ── */
  const [name, setName] = useState(isNew ? "" : "정책 A");
  const [globalEnabled, setGlobalEnabled] = useState(true);
  const [globalInput, setGlobalInput] = useState<InputAction>("허용");
  const [globalFileEnabled, setGlobalFileEnabled] = useState(true);
  const [globalFile, setGlobalFile] = useState<OutputAction>("허용");
  const [globalOutput, setGlobalOutput] = useState<OutputAction>("허용");
  const [svcStates, setSvcStates] = useState<Record<string, { enabled: boolean; input: InputAction; fileEnabled: boolean; file: OutputAction; output: OutputAction }>>(
    Object.fromEntries(SVC_LIST.map(s => [s.id, { enabled: true, input: "허용", fileEnabled: true, file: "허용", output: "허용" }]))
  );
  const [blockInput, setBlockInput] = useState("요청하신 내용은 개인정보보호 정책에 따라 처리가 제한됩니다. 관리자에게 문의하세요.");
  const [blockOutput, setBlockOutput] = useState("AI 응답에 민감한 정보가 포함되어 출력이 제한되었습니다. 다른 방식으로 질문해 주세요.");

  /* 공통 제어 변경 → 모든 서비스에 일괄 적용 */
  const applyGlobalInput = (val: InputAction) => {
    setGlobalInput(val);
    setSvcStates(p => Object.fromEntries(Object.entries(p).map(([k, v]) => [k, { ...v, input: val }])));
  };
  const applyGlobalFile = (val: OutputAction) => {
    setGlobalFile(val);
    setSvcStates(p => Object.fromEntries(Object.entries(p).map(([k, v]) => [k, { ...v, file: val }])));
  };
  const applyGlobalFileToggle = () => {
    const next = !globalFileEnabled;
    setGlobalFileEnabled(next);
    setSvcStates(p => Object.fromEntries(Object.entries(p).map(([k, v]) => [k, { ...v, fileEnabled: next }])));
  };
  const applyGlobalOutput = (val: OutputAction) => {
    setGlobalOutput(val);
    setSvcStates(p => Object.fromEntries(Object.entries(p).map(([k, v]) => [k, { ...v, output: val }])));
  };

  /* 서비스별 변경 → 공통과 다르면 공통 OFF */
  const checkGlobalSync = (next: typeof svcStates) => {
    const vals = Object.values(next);
    const allSame = vals.every(v => v.input === vals[0].input && v.output === vals[0].output && v.fileEnabled === vals[0].fileEnabled && v.file === vals[0].file);
    if (allSame && globalEnabled) {
      setGlobalInput(vals[0].input); setGlobalOutput(vals[0].output); setGlobalFileEnabled(vals[0].fileEnabled); setGlobalFile(vals[0].file);
    } else if (!allSame) {
      setGlobalEnabled(false);
    }
  };
  const toggleSvc = (id: string) => setSvcStates(p => { const n = { ...p, [id]: { ...p[id], enabled: !p[id].enabled } }; return n; });
  const setSvcInput = (id: string, val: InputAction) => setSvcStates(p => { const n = { ...p, [id]: { ...p[id], input: val } }; checkGlobalSync(n); return n; });
  const toggleSvcFile = (id: string) => setSvcStates(p => { const n = { ...p, [id]: { ...p[id], fileEnabled: !p[id].fileEnabled } }; checkGlobalSync(n); return n; });
  const setSvcFile = (id: string, val: OutputAction) => setSvcStates(p => { const n = { ...p, [id]: { ...p[id], file: val } }; checkGlobalSync(n); return n; });
  const setSvcOutput = (id: string, val: OutputAction) => setSvcStates(p => { const n = { ...p, [id]: { ...p[id], output: val } }; checkGlobalSync(n); return n; });

  /* ── 첨부파일 처리 설정 state ── */
  const [docFileSize, setDocFileSize] = useState("50");
  const [docImageSize, setDocImageSize] = useState("100");
  const [docMaxPages, setDocMaxPages] = useState("100");
  const [formatsOpen, setFormatsOpen] = useState(false);

  return (
    <div className="ml-[210px]">
      <div className="p-6">
        {/* Header */}
        <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 20 }}>
          <div style={{ display: "flex", alignItems: "baseline", gap: 10 }}>
            <h1 style={{ fontSize: 19, fontWeight: 700, color: "var(--g800)" }}>{isNew ? "생성형 AI 정책 등록" : "생성형 AI 정책 수정"}</h1>
            <p style={{ fontSize: 13, color: "var(--g500)", margin: 0 }}>{isNew ? "새로운 생성형 AI 정책을 등록합니다." : "생성형 AI 정책을 수정합니다."}</p>
          </div>
          <nav style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 12, color: "var(--g400)", flexShrink: 0, marginTop: 4 }}>
            홈 <span style={{ color: "var(--g300)" }}>›</span> 정책 관리 <span style={{ color: "var(--g300)" }}>›</span>
            <span style={{ cursor: "pointer", color: "var(--g500)" }} onClick={() => router.push("/policy/ai-service")}>생성형 AI 정책</span>
            <span style={{ color: "var(--g300)" }}>›</span>
            <span style={{ color: "var(--g700)", fontWeight: 600 }}>{isNew ? "정책 등록" : "정책 수정"}</span>
          </nav>
        </div>

        {/* ① 정책 기본 정보 */}
        <div style={secBox}>
          <div style={secHead}><span style={{ fontSize: 14, fontWeight: 700, color: "var(--g800)" }}>정책 기본 정보</span></div>
          <div style={{ ...row, borderBottom: "none" }}>
            <span style={{ ...label, fontWeight: 700 }}>정책 명 <span style={{ color: "var(--or)" }}>*</span></span>
            <input value={name} onChange={e => setName(e.target.value)} placeholder="정책 명을 입력하세요." style={{ ...inputS, width: 360 }} />
            <button style={{ height: 36, padding: "0 16px", borderRadius: 6, border: "1px solid var(--g300)", background: "#fff", fontSize: 13, fontWeight: 500, color: "var(--g600)", cursor: "pointer" }}>중복 확인</button>
          </div>
        </div>

        {/* ② 공통 제어 설정 */}
        <div style={secBox}>
          <div style={secHead}>
            <span style={{ fontSize: 14, fontWeight: 700, color: "var(--g800)" }}>공통 제어 설정</span>
            <span style={{ fontSize: 12, color: "var(--g400)" }}>전체 서비스에 일괄 적용됩니다. {!globalEnabled && "( 서비스별 설정이 다릅니다 )"}</span>
          </div>
          <div style={row}>
            <span style={label}>활성화</span>
            <span style={globalEnabled ? toggleOn : toggleOff} onClick={() => {
              const next = !globalEnabled;
              setGlobalEnabled(next);
              if (next) {
                setSvcStates(p => Object.fromEntries(Object.entries(p).map(([k, v]) => [k, { ...v, input: globalInput, fileEnabled: globalFileEnabled, file: globalFile, output: globalOutput }])));
              }
            }}><span style={globalEnabled ? thumbOn : thumbOff} /></span>
            <span style={{ fontSize: 12.5, color: "var(--g500)" }}>{globalEnabled ? "ON 시 모든 서비스에 일괄 적용" : "서비스별 개별 설정 모드"}</span>
          </div>
          <div style={{ opacity: globalEnabled ? 1 : 0.4, pointerEvents: globalEnabled ? "auto" : "none" }}>
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <tbody>
                <tr>
                  <td style={{ padding: "14px 20px", fontSize: 13, fontWeight: 600, color: "var(--g700)", width: 140, borderBottom: "1px solid var(--g100)", verticalAlign: "middle" }}>프롬프트 입력</td>
                  <td style={{ padding: "14px 20px", borderBottom: "1px solid var(--g100)", verticalAlign: "middle" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
                      <RadioGroup value={globalInput} onChange={v => applyGlobalInput(v as InputAction)} options={["허용", "마스킹", "차단"]} />
                      <div style={{ width: 1, height: 24, background: "var(--g200)" }} />
                      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                        <span style={{ fontSize: 12.5, color: "var(--g500)", fontWeight: 500, flexShrink: 0 }}>첨부파일 검사</span>
                        <span style={globalFileEnabled ? toggleOn : toggleOff} onClick={() => applyGlobalFileToggle()}><span style={globalFileEnabled ? thumbOn : thumbOff} /></span>
                        <div style={{ opacity: globalFileEnabled ? 1 : 0.4, pointerEvents: globalFileEnabled ? "auto" : "none" }}>
                          <RadioGroup value={globalFile} onChange={v => applyGlobalFile(v as OutputAction)} options={["허용", "차단"]} />
                        </div>
                      </div>
                    </div>
                  </td>
                </tr>
                <tr>
                  <td style={{ padding: "14px 20px", fontSize: 13, fontWeight: 600, color: "var(--g700)", verticalAlign: "middle" }}>프롬프트 출력</td>
                  <td style={{ padding: "14px 20px", verticalAlign: "middle" }}>
                    <RadioGroup value={globalOutput} onChange={v => applyGlobalOutput(v as OutputAction)} options={["허용", "차단"]} />
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* ③ 서비스별 제어 설정 */}
        <div style={secBox}>
          <div style={secHead}>
            <span style={{ fontSize: 14, fontWeight: 700, color: "var(--g800)" }}>서비스별 제어 설정</span>
            <span style={{ fontSize: 12, color: "var(--g400)" }}>서비스별 개별 동작 방식을 설정합니다.</span>
          </div>
          {SVC_LIST.map(svc => {
            const st = svcStates[svc.id];
            return (
              <div key={svc.id} style={{ display: "flex", alignItems: "center", gap: 14, padding: "14px 20px", borderBottom: "1px solid var(--g100)", opacity: st.enabled ? 1 : 0.5, transition: "opacity .15s" }}>
                {/* 서비스 + 토글 */}
                <div style={{ display: "flex", alignItems: "center", gap: 10, width: 170, flexShrink: 0 }}>
                  <span style={{ width: 22, height: 22, borderRadius: 5, background: svc.bg, color: "#fff", fontSize: 9, fontWeight: 700, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>{svc.badge}</span>
                  <span style={{ fontSize: 13, fontWeight: 600, color: "var(--g700)", width: 76 }}>{svc.name}</span>
                  <span style={st.enabled ? toggleOn : toggleOff} onClick={() => toggleSvc(svc.id)}><span style={st.enabled ? thumbOn : thumbOff} /></span>
                </div>
                {/* 프롬프트 입력 + 첨부파일 검사 + 프롬프트 출력 */}
                <div style={{ display: "flex", alignItems: "center", gap: 10, flex: 1 }}>
                  <span style={{ fontSize: 12, color: "var(--g600)", fontWeight: 600, flexShrink: 0 }}>프롬프트 입력</span>
                  <RadioGroup value={st.input} onChange={v => setSvcInput(svc.id, v as InputAction)} options={["허용", "마스킹", "차단"]} disabled={!st.enabled} />
                  <div style={{ width: 1, height: 20, background: "var(--g200)", flexShrink: 0 }} />
                  <span style={{ fontSize: 12, color: "var(--g500)", fontWeight: 500, flexShrink: 0 }}>첨부파일 검사</span>
                  <span style={st.fileEnabled && st.enabled ? toggleOn : toggleOff} onClick={() => st.enabled && toggleSvcFile(svc.id)}><span style={st.fileEnabled && st.enabled ? thumbOn : thumbOff} /></span>
                  <div style={{ opacity: st.fileEnabled ? 1 : 0.4, pointerEvents: st.fileEnabled ? "auto" : "none" }}>
                    <RadioGroup value={st.file} onChange={v => setSvcFile(svc.id, v as OutputAction)} options={["허용", "차단"]} disabled={!st.enabled} />
                  </div>
                  <div style={{ width: 1, height: 20, background: "var(--g200)", flexShrink: 0 }} />
                  <span style={{ fontSize: 12, color: "var(--g600)", fontWeight: 600, flexShrink: 0 }}>프롬프트 출력</span>
                  <RadioGroup value={st.output} onChange={v => setSvcOutput(svc.id, v as OutputAction)} options={["허용", "차단"]} disabled={!st.enabled} />
                </div>
              </div>
            );
          })}
        </div>

        {/* ④ 차단 설정 */}
        <div style={secBox}>
          <div style={secHead}>
            <span style={{ fontSize: 14, fontWeight: 700, color: "var(--g800)" }}>차단 설정</span>
            <span style={{ fontSize: 12, color: "var(--g400)" }}>차단 동작 시 사용자에게 표시할 방식과 메시지를 설정합니다.</span>
          </div>
          <div style={{ padding: "16px 20px", display: "flex", flexDirection: "column", gap: 16 }}>
            <div>
              <span style={{ fontSize: 13, fontWeight: 600, color: "var(--g700)", marginBottom: 6, display: "block" }}>입력 차단 문구</span>
              <textarea value={blockInput} onChange={e => setBlockInput(e.target.value)}
                style={{ width: "100%", minHeight: 72, padding: 12, fontSize: 13, border: "1px solid var(--g300)", borderRadius: 6, resize: "vertical", outline: "none", fontFamily: "inherit", color: "var(--g700)" }} />
            </div>
            <div>
              <span style={{ fontSize: 13, fontWeight: 600, color: "var(--g700)", marginBottom: 6, display: "block" }}>출력 차단 문구</span>
              <textarea value={blockOutput} onChange={e => setBlockOutput(e.target.value)}
                style={{ width: "100%", minHeight: 72, padding: 12, fontSize: 13, border: "1px solid var(--g300)", borderRadius: 6, resize: "vertical", outline: "none", fontFamily: "inherit", color: "var(--g700)" }} />
            </div>
          </div>
        </div>

        {/* ⑤ 첨부파일 처리 설정 — 첨부파일 검사 ON일 때만 표시 */}
        {globalFileEnabled && (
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
        )}

        {/* ⑥ AI 서비스별 지원 확장자 포맷 (조회 전용) */}
        <div style={secBox}>
          <div
            style={{ ...secHead, cursor: "pointer", borderBottom: formatsOpen ? "1px solid var(--g200)" : "none", userSelect: "none" }}
            onClick={() => setFormatsOpen(!formatsOpen)}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--g500)" strokeWidth="2.5" style={{ transition: "transform .2s", transform: formatsOpen ? "rotate(90deg)" : "rotate(0deg)" }}>
                <polyline points="9 18 15 12 9 6" />
              </svg>
              <span style={{ fontSize: 14, fontWeight: 700, color: "var(--g800)" }}>AI 서비스별 지원 확장자 포맷</span>
            </div>
            <span style={{ fontSize: 12, color: "var(--g400)" }}>{formatsOpen ? "접기" : "펼쳐서 조회"}</span>
          </div>
          {formatsOpen && <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ background: "var(--g50)" }}>
                <th style={{ padding: "10px 16px", fontSize: 12, fontWeight: 600, color: "var(--g600)", textAlign: "left", borderBottom: "1px solid var(--g200)", width: 180, whiteSpace: "nowrap" }}>AI 서비스</th>
                <th style={{ padding: "10px 16px", fontSize: 12, fontWeight: 600, color: "var(--g600)", textAlign: "left", borderBottom: "1px solid var(--g200)", width: 100, whiteSpace: "nowrap" }}>문서</th>
                <th style={{ padding: "10px 16px", fontSize: 12, fontWeight: 600, color: "var(--g600)", textAlign: "left", borderBottom: "1px solid var(--g200)" }}>지원 확장자</th>
              </tr>
            </thead>
            <tbody>
              {SVC_LIST.flatMap((svc, svcIdx) => {
                const fmt = SVC_SUPPORTED_FORMATS[svc.id];
                if (!fmt) return [];
                const groups: { key: "document" | "image" | "data"; label: string; color: string; bg: string }[] = [
                  { key: "document", label: "문서", color: "#4338ca", bg: "#eef2ff" },
                  { key: "image",    label: "이미지", color: "#047857", bg: "#ecfdf5" },
                  { key: "data",     label: "데이터", color: "#b45309", bg: "#fffbeb" },
                ];
                return groups.map((g, gIdx) => (
                  <tr key={`${svc.id}-${g.key}`} style={{ borderBottom: gIdx === groups.length - 1 && svcIdx < SVC_LIST.length - 1 ? "1px solid var(--g200)" : "1px solid var(--g100)" }}>
                    {gIdx === 0 && (
                      <td rowSpan={groups.length} style={{ padding: "10px 16px", borderRight: "1px solid var(--g100)", verticalAlign: "middle" }}>
                        <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
                          <span style={{ width: 22, height: 22, borderRadius: 5, background: svc.bg, color: "#fff", fontSize: 9, fontWeight: 700, display: "inline-flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>{svc.badge}</span>
                          <span style={{ fontSize: 13, fontWeight: 600, color: "var(--g700)" }}>{svc.name}</span>
                        </span>
                      </td>
                    )}
                    <td style={{ padding: "10px 16px", fontSize: 12.5, color: "var(--g600)", fontWeight: 500, whiteSpace: "nowrap" }}>{g.label}</td>
                    <td style={{ padding: "10px 16px" }}>
                      <div style={{ display: "flex", flexWrap: "wrap", gap: 5 }}>
                        {fmt[g.key].length === 0 ? (
                          <span style={{ fontSize: 12, color: "var(--g400)" }}>—</span>
                        ) : fmt[g.key].map(ext => (
                          <span key={ext} style={{ display: "inline-block", padding: "2px 8px", fontSize: 11.5, fontWeight: 600, borderRadius: 4, background: g.bg, color: g.color, fontFamily: "monospace" }}>.{ext}</span>
                        ))}
                      </div>
                    </td>
                  </tr>
                ));
              })}
            </tbody>
          </table>}
        </div>

        {/* 하단 버튼 */}
        <div style={{ display: "flex", justifyContent: "flex-end", gap: 8, paddingTop: 8 }}>
          <button onClick={() => router.push("/policy/ai-service")}
            style={{ display: "flex", alignItems: "center", gap: 4, padding: "9px 20px", borderRadius: 6, fontSize: 13.5, fontWeight: 500, border: "1px solid var(--g300)", color: "var(--g600)", background: "#fff", cursor: "pointer" }}>
            <span style={{ fontSize: 14 }}>×</span> 취소
          </button>
          <button onClick={() => router.push("/policy/ai-service")}
            style={{ display: "flex", alignItems: "center", gap: 5, padding: "9px 20px", borderRadius: 6, fontSize: 13.5, fontWeight: 600, border: "none", color: "#fff", background: "var(--or)", cursor: "pointer" }}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M20 6L9 17l-5-5"/></svg>
            {isNew ? "등록" : "저장"}
          </button>
        </div>
      </div>
    </div>
  );
}
