"use client";

import { useState, type CSSProperties } from "react";
import { Search, Eye, X, Plus, Trash2 } from "lucide-react";

const card: CSSProperties = { background: "#fff", border: "1px solid var(--g200)", borderRadius: 8, overflow: "hidden" };
const thS: CSSProperties = { padding: "10px 16px", fontWeight: 600, fontSize: 12.5, textAlign: "center", borderBottom: "1px solid var(--g200)", whiteSpace: "nowrap", color: "var(--g600)" };
const tdS: CSSProperties = { padding: "10px 16px", textAlign: "center", borderBottom: "1px solid var(--g100)", fontSize: 13.5 };
const modalOverlay: CSSProperties = { position: "fixed", inset: 0, zIndex: 300, background: "rgba(0,0,0,.45)", display: "flex", alignItems: "center", justifyContent: "center" };
const modalBox: CSSProperties = { background: "#fff", borderRadius: 10, width: 640, maxWidth: "96vw", maxHeight: "90vh", overflowY: "auto", boxShadow: "0 20px 60px rgba(0,0,0,.22)" };

interface AiService {
  id: string;
  type: string;
  name: string;
  url: string;
  urls: string[];
  status: "연결 완료" | "연결 실패";
  enabled: boolean;
  icon: string;
  iconBg: string;
}

const DEMO: AiService[] = [
  { id: "1", type: "OpenAI", name: "ChatGPT", url: "chat.openai.com", urls: ["chat.openai.com", "api.openai.com"], status: "연결 완료", enabled: true, icon: "G", iconBg: "#10a37f" },
  { id: "2", type: "Anthropic", name: "Claude", url: "claude.ai", urls: ["claude.ai", "api.anthropic.com"], status: "연결 완료", enabled: true, icon: "C", iconBg: "#d97706" },
  { id: "3", type: "Google", name: "Gemini", url: "gemini.google.com", urls: ["gemini.google.com"], status: "연결 완료", enabled: true, icon: "G", iconBg: "#4285f4" },
  { id: "4", type: "Microsoft", name: "Copilot", url: "copilot.microsoft.com", urls: ["copilot.microsoft.com"], status: "연결 실패", enabled: false, icon: "M", iconBg: "#0078d4" },
  { id: "5", type: "Perplexity", name: "Perplexity", url: "perplexity.ai", urls: ["perplexity.ai"], status: "연결 완료", enabled: false, icon: "P", iconBg: "#7c3aed" },
];

export default function ServicesPage() {
  const [services, setServices] = useState(DEMO);
  const [search, setSearch] = useState("");
  const [detail, setDetail] = useState<AiService | null>(null);
  const [modalUrls, setModalUrls] = useState<string[]>([]);
  const [newUrl, setNewUrl] = useState("");
  const [testing, setTesting] = useState<string | null>(null);

  const openDetail = (s: AiService) => {
    setDetail(s);
    setModalUrls([...s.urls]);
    setNewUrl("");
  };
  const addUrl = () => {
    const v = newUrl.trim();
    if (!v) return;
    setModalUrls((p) => [...p, v]);
    setNewUrl("");
  };
  const removeUrl = (idx: number) => setModalUrls((p) => p.filter((_, i) => i !== idx));

  const filtered = services.filter((s) => s.name.toLowerCase().includes(search.toLowerCase()) || s.type.toLowerCase().includes(search.toLowerCase()));

  const toggleEnabled = (id: string) => setServices((p) => p.map((s) => s.id === id ? { ...s, enabled: !s.enabled } : s));

  const handleTest = (id: string) => {
    setTesting(id);
    setTimeout(() => {
      setServices((p) => p.map((s) => s.id === id ? { ...s, status: "연결 완료" } : s));
      setTesting(null);
    }, 1500);
  };

  return (
    <div className="ml-[210px]">
      <div className="p-6">
        {/* Header */}
        <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 20 }}>
          <div style={{ display: "flex", alignItems: "baseline", gap: 12 }}>
            <h1 style={{ fontSize: 19, fontWeight: 700, color: "var(--g800)" }}>생성형 AI 관리</h1>
            <p style={{ fontSize: 13, color: "var(--g500)", margin: 0 }}>생성형 AI 서비스를 관리합니다.</p>
          </div>
          <nav style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 12, color: "var(--g400)", flexShrink: 0, marginTop: 4 }}>
            홈 <span style={{ color: "var(--g300)" }}>›</span> 환경 설정 <span style={{ color: "var(--g300)" }}>›</span>
            <span style={{ color: "var(--g700)", fontWeight: 600 }}>생성형 AI 관리</span>
          </nav>
        </div>

        {/* Card */}
        <div style={card}>
          <div style={{ padding: "14px 20px", borderBottom: "1px solid var(--g100)", fontSize: 14, fontWeight: 700, color: "var(--g800)" }}>
            생성형 AI 서비스 목록
          </div>

          {/* Toolbar */}
          <div style={{ padding: "12px 20px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <div style={{ display: "flex", alignItems: "center", border: "1px solid var(--g300)", borderRadius: 6, overflow: "hidden", height: 34, width: 280 }}>
              <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="검색어를 입력하세요."
                style={{ flex: 1, border: "none", outline: "none", padding: "0 12px", fontSize: 13, color: "var(--g700)" }} />
              <button style={{ padding: "0 10px", height: "100%", background: "none", border: "none", color: "var(--g400)", cursor: "pointer" }}>
                <Search style={{ width: 15, height: 15 }} />
              </button>
            </div>
          </div>

          {/* Table */}
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ background: "var(--g50)" }}>
                <th style={thS}>서비스 유형</th>
                <th style={thS}>서비스 명</th>
                <th style={thS}>URL</th>
                <th style={thS}>연결 상태</th>
                <th style={thS}>연결 테스트</th>
                <th style={thS}>상세 조회</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((s) => (
                <tr key={s.id}
                  onMouseEnter={(e) => (e.currentTarget.style.background = "var(--g50)")}
                  onMouseLeave={(e) => (e.currentTarget.style.background = "")}>
                  <td style={{ ...tdS, color: "var(--g600)" }}>{s.type}</td>
                  <td style={tdS}>
                    <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
                      <span style={{ width: 22, height: 22, borderRadius: 5, background: s.iconBg, color: "#fff", fontSize: 10, fontWeight: 700, display: "inline-flex", alignItems: "center", justifyContent: "center" }}>{s.icon}</span>
                      <span style={{ fontWeight: 600, color: "var(--g800)" }}>{s.name}</span>
                    </span>
                  </td>
                  <td style={{ ...tdS, fontFamily: "monospace", fontSize: 12, color: "var(--g500)" }}>{s.url}</td>
                  <td style={tdS}>
                    <span style={{ display: "inline-flex", alignItems: "center", gap: 5 }}>
                      <span style={{ width: 7, height: 7, borderRadius: "50%", background: s.status === "연결 완료" ? "#10b981" : "#ef4444" }} />
                      <span style={{ fontSize: 12, fontWeight: 500, color: s.status === "연결 완료" ? "#059669" : "#dc2626" }}>{s.status}</span>
                    </span>
                  </td>
                  <td style={tdS}>
                    <button onClick={() => handleTest(s.id)} disabled={testing === s.id}
                      style={{ padding: "3px 10px", fontSize: 11.5, fontWeight: 500, borderRadius: 4, border: "1px solid var(--g300)", background: "#fff", color: "var(--g600)", cursor: testing === s.id ? "not-allowed" : "pointer", opacity: testing === s.id ? 0.5 : 1 }}>
                      {testing === s.id ? "테스트 중..." : "연결 테스트"}
                    </button>
                  </td>
                  <td style={tdS}>
                    <button onClick={() => openDetail(s)}
                      style={{ padding: "3px 8px", fontSize: 11.5, borderRadius: 4, border: "1px solid var(--g200)", background: "var(--g100)", color: "var(--g500)", cursor: "pointer", display: "inline-flex", alignItems: "center", gap: 3 }}>
                      <Eye style={{ width: 12, height: 12 }} /> 조회
                    </button>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr><td colSpan={7} style={{ ...tdS, padding: "48px 16px", color: "var(--g400)" }}>서비스가 없습니다.</td></tr>
              )}
            </tbody>
          </table>

          {/* Pagination */}
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "12px 20px", borderTop: "1px solid var(--g100)" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <select defaultValue={15} style={{ height: 28, padding: "0 24px 0 8px", fontSize: 12.5, border: "1px solid var(--g300)", borderRadius: 4, background: "#fff", appearance: "none" as const }}>
                <option value={15}>15</option><option value={30}>30</option><option value={50}>50</option>
              </select>
              <span style={{ fontSize: 12.5, color: "var(--g500)" }}>1 - {filtered.length} / {filtered.length}</span>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
              <button disabled style={{ minWidth: 28, height: 28, padding: "0 8px", borderRadius: 4, border: "1px solid var(--g200)", background: "#fff", fontSize: 13, color: "var(--g600)", opacity: 0.35, cursor: "not-allowed" }}>이전</button>
              <button style={{ minWidth: 28, height: 28, padding: "0 8px", borderRadius: 4, border: "1px solid var(--or)", background: "var(--or)", fontSize: 13, color: "#fff", fontWeight: 600, cursor: "pointer" }}>1</button>
              <button disabled style={{ minWidth: 28, height: 28, padding: "0 8px", borderRadius: 4, border: "1px solid var(--g200)", background: "#fff", fontSize: 13, color: "var(--g600)", opacity: 0.35, cursor: "not-allowed" }}>다음</button>
            </div>
          </div>
        </div>

        {/* 상세 조회 모달 */}
        {detail && (
          <div style={modalOverlay} onClick={() => setDetail(null)}>
            <div style={modalBox} onClick={(e) => e.stopPropagation()}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "16px 22px", borderBottom: "1px solid var(--g200)" }}>
                <span style={{ fontSize: 16, fontWeight: 700, color: "var(--g800)" }}>{detail.name} 서비스 상세 조회</span>
                <button onClick={() => setDetail(null)} style={{ background: "none", border: "none", color: "var(--g400)", cursor: "pointer" }}>
                  <X style={{ width: 18, height: 18 }} />
                </button>
              </div>
              <div style={{ padding: 22, display: "flex", flexDirection: "column", gap: 14 }}>
                {(() => {
                  const th = { background: "var(--g100)", width: 120, padding: "9px 14px", fontSize: 13, fontWeight: 600, color: "var(--g600)", border: "1px solid var(--g200)", textAlign: "left" as const, whiteSpace: "nowrap" as const };
                  const td = { padding: "9px 14px", fontSize: 13.5, color: "var(--g700)", border: "1px solid var(--g200)" };
                  return (
                    <div style={{ background: "var(--g50)", border: "1px solid var(--g200)", borderRadius: 8, overflow: "hidden" }}>
                      <table style={{ width: "100%", borderCollapse: "collapse" }}>
                        <tbody>
                          <tr><th style={th}>서비스 유형</th><td style={td}>{detail.type}</td><th style={th}>서비스 명</th><td style={td}>{detail.name}</td></tr>
                          <tr><th style={th}>연결 상태</th><td style={td}>
                            <span style={{ display: "inline-flex", alignItems: "center", gap: 5 }}>
                              <span style={{ width: 7, height: 7, borderRadius: "50%", background: detail.status === "연결 완료" ? "#10b981" : "#ef4444" }} />
                              {detail.status}
                            </span>
                          </td><th style={th}>활성화</th><td style={td}>{detail.enabled ? "활성화" : "비활성화"}</td></tr>
                          <tr><th style={th}>자동 업데이트</th><td colSpan={3} style={td}>지원</td></tr>
                        </tbody>
                      </table>

                      {/* URL 영역 */}
                      <div style={{ borderTop: "1px solid var(--g200)", padding: "14px 14px 10px" }}>
                        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 10 }}>
                          <span style={{ fontSize: 13, fontWeight: 600, color: "var(--g600)" }}>URL 목록</span>
                        </div>
                        {/* 등록된 URL 리스트 */}
                        <div style={{ display: "flex", flexDirection: "column", gap: 6, marginBottom: 10 }}>
                          {modalUrls.map((u, i) => (
                            <div key={i} style={{ display: "flex", alignItems: "center", gap: 8 }}>
                              <input type="text" value={u} onChange={(e) => { const v = e.target.value; setModalUrls((p) => p.map((x, j) => j === i ? v : x)); }}
                                style={{ flex: 1, height: 34, border: "1px solid var(--g300)", borderRadius: 4, padding: "0 10px", fontSize: 13, outline: "none", color: "var(--g700)", background: "#fff" }} />
                              <button onClick={() => removeUrl(i)}
                                style={{ width: 30, height: 34, display: "flex", alignItems: "center", justifyContent: "center", border: "1px solid var(--g300)", borderRadius: 4, background: "#fff", color: "var(--g400)", cursor: "pointer", flexShrink: 0 }}>
                                <Trash2 style={{ width: 13, height: 13 }} />
                              </button>
                            </div>
                          ))}
                        </div>
                        {/* 새 URL 입력 */}
                        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                          <input type="text" value={newUrl} onChange={(e) => setNewUrl(e.target.value)} placeholder="URL을 입력하세요."
                            onKeyDown={(e) => { if (e.key === "Enter") addUrl(); }}
                            style={{ flex: 1, height: 34, border: "1px solid var(--g300)", borderRadius: 4, padding: "0 10px", fontSize: 13, outline: "none", color: "var(--g700)", background: "#fff" }} />
                          <button onClick={addUrl}
                            style={{ width: 30, height: 34, display: "flex", alignItems: "center", justifyContent: "center", border: "none", borderRadius: 4, background: "var(--or)", color: "#fff", cursor: "pointer", flexShrink: 0 }}>
                            <Plus style={{ width: 15, height: 15 }} />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })()}
              </div>
              <div style={{ display: "flex", justifyContent: "flex-end", gap: 8, padding: "14px 22px", borderTop: "1px solid var(--g100)" }}>
                <button onClick={() => setDetail(null)} style={{ padding: "7px 18px", borderRadius: 6, fontSize: 13, fontWeight: 500, border: "1px solid var(--g300)", color: "var(--g600)", background: "#fff", cursor: "pointer" }}>취소</button>
                <button onClick={() => { alert("저장 완료"); setDetail(null); }} style={{ padding: "7px 18px", borderRadius: 6, fontSize: 13, fontWeight: 600, border: "none", color: "#fff", background: "var(--or)", cursor: "pointer" }}>저장</button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
