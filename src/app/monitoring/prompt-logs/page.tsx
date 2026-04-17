"use client";

import { useEffect, useState, type CSSProperties } from "react";
import { Search, Eye, X, FileText, ChevronDown, ChevronRight, Folder, FolderOpen } from "lucide-react";

interface PromptLog {
  id: string;
  timestamp: string;
  userId: string;
  userGroup: string;
  service: string;
  direction: "input" | "output";
  content: string;
  response: string;
  detectedItems: string[];
  action: "allow" | "block";
  risk: "none" | "low" | "medium" | "high";
  tokenCount: number;
}

/* ── 공용 스타일 ── */
const card: CSSProperties = { background: "#fff", border: "1px solid var(--g200)", borderRadius: 8, overflow: "hidden" };
const secHdr: CSSProperties = { padding: "13px 18px", borderBottom: "1px solid var(--g100)", display: "flex", alignItems: "center", justifyContent: "space-between" };
const secTitle: CSSProperties = { fontSize: 14, fontWeight: 700, color: "var(--g800)" };
const thS: CSSProperties = { padding: "9px 12px", fontWeight: 600, fontSize: 12, textAlign: "center", borderBottom: "1px solid var(--g200)", whiteSpace: "nowrap", color: "var(--g600)" };
const tdS: CSSProperties = { padding: "9px 12px", textAlign: "center", borderBottom: "1px solid var(--g100)", fontSize: 13 };
const selectS: CSSProperties = { height: 32, padding: "0 28px 0 10px", fontSize: 13, border: "1px solid var(--g300)", borderRadius: 6, background: "#fff", appearance: "none" as const };
const inputS: CSSProperties = { height: 32, padding: "0 10px", fontSize: 13, border: "1px solid var(--g300)", borderRadius: 6, background: "#fff" };
const searchBar: CSSProperties = { background: "var(--g50)", border: "1px solid var(--g200)", borderRadius: 6, padding: "10px 14px" };
const modalOverlay: CSSProperties = { position: "fixed", inset: 0, zIndex: 300, background: "rgba(0,0,0,.45)", display: "flex", alignItems: "center", justifyContent: "center" };
const modalBox: CSSProperties = { background: "#fff", borderRadius: 10, width: 720, maxWidth: "96vw", maxHeight: "90vh", overflowY: "auto", boxShadow: "0 20px 60px rgba(0,0,0,.22)" };

const statCard = (accent: string): CSSProperties => ({
  ...card,
  borderTop: `3px solid ${accent}`,
  padding: "16px 18px",
  display: "flex",
  alignItems: "center",
  gap: 14,
});

const ORG = [
  { id: "root", name: "지란지교소프트", children: [
    { id: "biz", name: "사업본부", children: [{ id: "biz-exec", name: "사업수행팀" }, { id: "biz-qc", name: "QC팀" }] },
    { id: "rnd", name: "연구소", children: [{ id: "rnd-dev1", name: "개발1팀" }, { id: "rnd-dev2", name: "개발2팀" }] },
    { id: "mgmt", name: "경영관리실", children: [{ id: "mgmt-hr", name: "인사팀" }] },
    { id: "mkt", name: "전략마케팅실" },
  ]},
];
interface ON { id: string; name: string; children?: ON[] }
function OrgT({ nodes, sel, onSel, dep = 0 }: { nodes: ON[]; sel: string | null; onSel: (id: string) => void; dep?: number }) {
  return <>{nodes.map(n => <OrgN key={n.id} n={n} sel={sel} onSel={onSel} dep={dep} />)}</>;
}
function OrgN({ n, sel, onSel, dep }: { n: ON; sel: string | null; onSel: (id: string) => void; dep: number }) {
  const [open, setOpen] = useState(dep < 1);
  const has = n.children && n.children.length > 0;
  const active = sel === n.id;
  return <div>
    <div style={{ display: "flex", alignItems: "center", gap: 5, padding: "4px 6px", paddingLeft: dep * 14 + 6, cursor: "pointer", borderRadius: 4, fontSize: 12.5, background: active ? "var(--g100)" : undefined, fontWeight: active ? 600 : 400, color: active ? "var(--g800)" : "var(--g700)" }}
      onMouseEnter={e => { if (!active) e.currentTarget.style.background = "var(--g50)"; }} onMouseLeave={e => { if (!active) e.currentTarget.style.background = active ? "var(--g100)" : ""; }}
      onClick={() => { onSel(n.id); if (has) setOpen(!open); }}>
      {has ? (open ? <ChevronDown style={{ width: 11, height: 11, color: "var(--g400)", flexShrink: 0 }} /> : <ChevronRight style={{ width: 11, height: 11, color: "var(--g400)", flexShrink: 0 }} />) : <span style={{ width: 11, flexShrink: 0 }} />}
      {open && has ? <FolderOpen style={{ width: 14, height: 14, flexShrink: 0, color: "#f59e0b" }} /> : <Folder style={{ width: 14, height: 14, flexShrink: 0, color: "#f59e0b" }} />}
      <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{n.name}</span>
    </div>
    {open && has && <OrgT nodes={n.children!} sel={sel} onSel={onSel} dep={dep + 1} />}
  </div>;
}

/* ── 상위 로그 멀티턴 대화 데이터 ── */
const MULTI_TURNS: Record<string, { role: "user" | "ai"; text: string }[]> = {
  "log-020": [
    { role: "user", text: "Python으로 REST API 만들고 싶어." },
    { role: "ai", text: "어떤 프레임워크를 사용하고 싶으신가요? Flask, FastAPI, Django 등이 있습니다." },
    { role: "user", text: "Flask로 간단하게 만들어줘." },
    { role: "ai", text: "Flask 기본 구조를 작성하겠습니다." },
    { role: "user", text: "Python Flask REST API 템플릿 만들어줘" },
    { role: "ai", text: "Python Flask REST API 템플릿을 생성했습니다." },
  ],
  "log-019": [
    { role: "user", text: "인사팀에서 관리하는 급여 데이터를 정리해줘." },
    { role: "ai", text: "어떤 항목을 포함해야 하나요?" },
    { role: "user", text: "이름, 연봉, 계좌번호 포함해서 정리해줘." },
    { role: "ai", text: "계좌번호는 민감한 금융 정보입니다." },
    { role: "user", text: "정리된 급여 데이터: 김민수 연봉 5,200만원, 계좌 국민은행 123-456-789012" },
    { role: "ai", text: "정리된 급여 데이터: 김민수 연봉 5,200만원, 계좌 국민은행 123-456-789012" },
  ],
  "log-018": [
    { role: "user", text: "서버 접속 정보를 정리하고 싶어." },
    { role: "ai", text: "어떤 서버의 접속 정보가 필요한가요?" },
    { role: "user", text: "개발 서버랑 스테이징 서버 정보." },
    { role: "ai", text: "네, 서버별 IP, 계정, 포트 정보를 정리하겠습니다." },
    { role: "user", text: "SSH 접속 정보 정리해줘. 서버 IP 10.54.102.50, 계정 admin, 비밀번호 root1234" },
    { role: "ai", text: "SSH 접속 정보가 정리되었습니다." },
  ],
};

export default function PromptLogsPage() {
  const [logs, setLogs] = useState<PromptLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [dirFilter, setDirFilter] = useState<"all" | "input" | "output">("all");
  const [svcFilter, setSvcFilter] = useState("전체");
  const [groupFilter, setGroupFilter] = useState("전체");
  const [searchText, setSearchText] = useState("");
  const [detail, setDetail] = useState<PromptLog | null>(null);
  const [selGroup, setSelGroup] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/logs")
      .then((r) => r.json())
      .then((data) => { setLogs(data); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  const filtered = logs.filter((log) => {
    if (dirFilter !== "all" && log.direction !== dirFilter) return false;
    if (svcFilter !== "전체" && log.service !== svcFilter) return false;
    if (selGroup && selGroup !== "root") {
      const grpMap: Record<string, string[]> = { "biz": ["개발팀","경영진"], "biz-exec": ["개발팀"], "biz-qc": ["경영진"], "rnd": ["개발팀"], "rnd-dev1": ["개발팀"], "rnd-dev2": ["개발팀"], "mgmt": ["인사팀"], "mgmt-hr": ["인사팀"], "mkt": ["기본 그룹"] };
      const allowed = grpMap[selGroup] || [];
      if (allowed.length > 0 && !allowed.includes(log.userGroup)) return false;
    }
    if (searchText && !log.content.toLowerCase().includes(searchText.toLowerCase())) return false;
    return true;
  });

  const totalInput = filtered.filter((l) => l.direction === "input").length;
  const totalOutput = filtered.filter((l) => l.direction === "output").length;

  return (
    <div className="ml-[210px]">
      <div className="p-6">
        {/* Header */}
        <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 20 }}>
          <div>
            <h1 style={{ fontSize: 19, fontWeight: 700, color: "var(--g800)", marginBottom: 4 }}>프롬프트 운영 로그</h1>
            <p style={{ fontSize: 13, color: "var(--g500)", margin: 0 }}>AI 서비스 모든 요청·응답 이력을 저장·조회합니다.</p>
          </div>
          <nav className="text-[12px] text-[var(--g400)] flex items-center gap-1 shrink-0 mt-1">
            홈 <span style={{ color: "var(--g300)" }}>›</span> 모니터링 <span style={{ color: "var(--g300)" }}>›</span>
            <span style={{ color: "var(--g700)", fontWeight: 600 }}>프롬프트 운영 로그</span>
          </nav>
        </div>

        <div style={{ display: "flex", gap: 14 }}>
        {/* 좌측 그룹도 */}
        <div style={{ width: 240, flexShrink: 0, ...card, alignSelf: "stretch" }}>
          <div style={{ padding: "13px 18px", borderBottom: "1px solid var(--g100)", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <span style={{ fontSize: 14, fontWeight: 700, color: "var(--g800)" }}>그룹도</span>
          </div>
          <div style={{ padding: "8px 6px", overflowY: "auto" }}>
            <OrgT nodes={ORG} sel={selGroup} onSel={setSelGroup} />
          </div>
        </div>
        {/* 우측 전체 콘텐츠 */}
        <div style={{ flex: 1, minWidth: 0 }}>

        {/* Search bar */}
        <div style={{ ...searchBar, display: "flex", alignItems: "flex-end", gap: 12, flexWrap: "wrap", marginBottom: 12 }}>
          <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
            <span style={{ fontSize: 12, fontWeight: 600, color: "var(--g600)" }}>기간</span>
            <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
              <input type="date" defaultValue="2026-04-01" style={inputS} />
              <span style={{ fontSize: 12, color: "var(--g400)" }}>~</span>
              <input type="date" defaultValue="2026-04-15" style={inputS} />
            </div>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
            <span style={{ fontSize: 12, fontWeight: 600, color: "var(--g600)" }}>AI 서비스</span>
            <select value={svcFilter} onChange={(e) => setSvcFilter(e.target.value)} style={selectS}>
              <option>전체</option><option>ChatGPT</option><option>Claude</option><option>Gemini</option><option>Copilot</option>
            </select>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
            <span style={{ fontSize: 12, fontWeight: 600, color: "var(--g600)" }}>유형</span>
            <select value={dirFilter} onChange={(e) => setDirFilter(e.target.value as "all" | "input" | "output")} style={selectS}>
              <option value="all">전체</option>
              <option value="input">입력</option>
              <option value="output">출력</option>
            </select>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
            <span style={{ fontSize: 12, fontWeight: 600, color: "var(--g600)" }}>검색어</span>
            <div style={{ display: "flex", height: 32, border: "1px solid var(--g300)", borderRadius: 6, background: "#fff", overflow: "hidden" }}>
              <input value={searchText} onChange={(e) => setSearchText(e.target.value)} placeholder="프롬프트 내용 검색"
                style={{ ...inputS, border: "none", width: 200, outline: "none" }} />
              <button style={{ padding: "0 8px", color: "var(--g400)", background: "none", border: "none", cursor: "pointer" }}><Search style={{ width: 14, height: 14 }} /></button>
            </div>
          </div>
        </div>

        {/* Stat cards */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 12, marginBottom: 12 }}>
          <div style={statCard("#3b82f6")}>
            <div style={{ width: 44, height: 44, borderRadius: 10, background: "#eff6ff", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <span style={{ color: "#3b82f6", fontSize: 18, fontWeight: 700 }}>#</span>
            </div>
            <div>
              <div style={{ fontSize: 12.5, color: "var(--g500)" }}>전체 로그</div>
              <div style={{ fontSize: 21, fontWeight: 700, color: "var(--g800)" }}>{filtered.length}<span style={{ fontSize: 13, fontWeight: 500, color: "var(--g500)", marginLeft: 2 }}>건</span></div>
            </div>
          </div>
          <div style={statCard("#6366f1")}>
            <div style={{ width: 44, height: 44, borderRadius: 10, background: "#eef2ff", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <span style={{ color: "#6366f1", fontSize: 15, fontWeight: 700 }}>IN</span>
            </div>
            <div>
              <div style={{ fontSize: 12.5, color: "var(--g500)" }}>입력 프롬프트</div>
              <div style={{ fontSize: 21, fontWeight: 700, color: "var(--g800)" }}>{totalInput}<span style={{ fontSize: 13, fontWeight: 500, color: "var(--g500)", marginLeft: 2 }}>건</span></div>
            </div>
          </div>
          <div style={statCard("#8b5cf6")}>
            <div style={{ width: 44, height: 44, borderRadius: 10, background: "#f5f3ff", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <span style={{ color: "#8b5cf6", fontSize: 15, fontWeight: 700 }}>OUT</span>
            </div>
            <div>
              <div style={{ fontSize: 12.5, color: "var(--g500)" }}>출력 프롬프트</div>
              <div style={{ fontSize: 21, fontWeight: 700, color: "var(--g800)" }}>{totalOutput}<span style={{ fontSize: 13, fontWeight: 500, color: "var(--g500)", marginLeft: 2 }}>건</span></div>
            </div>
          </div>
        </div>

        {/* Table toolbar */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 8 }}>
          <span style={{ fontSize: 12.5, color: "var(--g500)" }}>총 <b style={{ color: "var(--g800)" }}>{filtered.length}</b>건</span>
          <button onClick={() => alert("엑셀 다운로드")} style={{ display: "flex", alignItems: "center", gap: 5, padding: "0 12px", height: 30, borderRadius: 6, border: "1px solid var(--g300)", background: "#fff", fontSize: 12, fontWeight: 500, color: "var(--g600)", cursor: "pointer" }}>
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
            엑셀 다운로드
          </button>
        </div>
        <div style={card}>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ background: "var(--g50)" }}>
                <th style={thS}>작업 ID</th>
                <th style={thS}>요청 일시</th>
                <th style={thS}>AI 서비스 명</th>
                <th style={thS}>사용자 명</th>
                <th style={thS}>사용자 ID</th>
                <th style={thS}>소속 그룹</th>
                <th style={thS}>유형</th>
                <th style={thS}>프롬프트 내용</th>
                <th style={thS}>첨부파일</th>
                <th style={thS}>상세보기</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={11} style={{ ...tdS, padding: "48px 12px", color: "var(--g400)", fontSize: 14 }}>로딩 중...</td></tr>
              ) : filtered.length === 0 ? (
                <tr><td colSpan={11} style={{ ...tdS, padding: "48px 12px", color: "var(--g400)", fontSize: 14 }}>데이터가 없습니다.</td></tr>
              ) : filtered.map((log) => (
                <tr key={log.id} style={{ cursor: "pointer" }} onMouseEnter={(e) => (e.currentTarget.style.background = "var(--g50)")} onMouseLeave={(e) => (e.currentTarget.style.background = "")}>
                  <td style={{ ...tdS, fontFamily: "monospace", fontSize: 11, color: "var(--g500)" }}>{log.id}</td>
                  <td style={{ ...tdS, whiteSpace: "nowrap", color: "var(--g700)", fontSize: 12 }}>{(() => { const d = new Date(log.timestamp); return `${d.getFullYear()}.${String(d.getMonth()+1).padStart(2,"0")}.${String(d.getDate()).padStart(2,"0")} ${String(d.getHours()).padStart(2,"0")}:${String(d.getMinutes()).padStart(2,"0")}:${String(d.getSeconds()).padStart(2,"0")}`; })()}</td>
                  <td style={{ ...tdS, color: "var(--g700)" }}>{log.service}</td>
                  <td style={{ ...tdS, color: "var(--g700)", fontWeight: 600 }}>{log.userGroup === "개발팀" ? "김민수" : log.userGroup === "인사팀" ? "이지은" : log.userGroup === "경영진" ? "최수혁" : log.userGroup === "기본 그룹" ? "한민수" : "사용자"}</td>
                  <td style={{ ...tdS, color: "var(--g600)" }}>{log.userId}</td>
                  <td style={{ ...tdS, color: "var(--g700)" }}>{log.userGroup}</td>
                  <td style={tdS}>
                    <span style={{
                      display: "inline-flex", padding: "2px 8px", borderRadius: 4, fontSize: 12, fontWeight: 600,
                      background: log.direction === "input" ? "#eff6ff" : "#f5f3ff",
                      color: log.direction === "input" ? "#2563eb" : "#7c3aed",
                    }}>{log.direction === "input" ? "입력" : "출력"}</span>
                  </td>
                  <td style={{ ...tdS, maxWidth: 300, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", color: "var(--g600)", textAlign: "left" }}>
                    {log.content.length > 50 ? log.content.slice(0, 50) + "..." : log.content}
                  </td>
                  <td style={tdS}>
                    {log.id.includes("006") ? (
                      <a href="#" onClick={(e) => { e.preventDefault(); e.stopPropagation(); alert("report.pdf 다운로드"); }} style={{ display: "inline-flex", alignItems: "center", gap: 4, color: "var(--or)", fontSize: 12, textDecoration: "underline", cursor: "pointer" }}>
                        <FileText style={{ width: 13, height: 13 }} />report.pdf
                      </a>
                    ) : log.id.includes("008") ? (
                      <a href="#" onClick={(e) => { e.preventDefault(); e.stopPropagation(); alert("계약서.docx 다운로드"); }} style={{ display: "inline-flex", alignItems: "center", gap: 4, color: "var(--or)", fontSize: 12, textDecoration: "underline", cursor: "pointer" }}>
                        <FileText style={{ width: 13, height: 13 }} />계약서.docx
                      </a>
                    ) : (
                      <span style={{ color: "var(--g300)" }}>—</span>
                    )}
                  </td>
                  <td style={tdS}>
                    <button onClick={() => setDetail(log)} style={{
                      display: "inline-flex", alignItems: "center", gap: 4, padding: "2px 8px",
                      background: "var(--g100)", border: "1px solid var(--g200)", borderRadius: 4,
                      color: "var(--g500)", fontSize: 12.5, cursor: "pointer",
                    }}>
                      <Eye style={{ width: 12, height: 12 }} /> 보기
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: 14, fontSize: 13, color: "var(--g600)" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <select defaultValue={15} style={{ ...selectS, height: 28, fontSize: 12.5 }}>
              <option value={15}>15</option>
              <option value={30}>30</option>
              <option value={50}>50</option>
            </select>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <span style={{ fontSize: 12.5, color: "var(--g500)" }}>1 - {filtered.length} / {filtered.length}</span>
            <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
              <button style={{ minWidth: 28, height: 28, padding: "0 6px", borderRadius: 4, border: "1px solid var(--g200)", background: "#fff", fontSize: 13, color: "var(--g600)", opacity: 0.35, cursor: "not-allowed" } as CSSProperties}>이전</button>
              <button style={{ minWidth: 28, height: 28, padding: "0 6px", borderRadius: 4, border: "1px solid var(--or)", background: "var(--or)", fontSize: 13, cursor: "pointer", color: "#fff", fontWeight: 600 }}>1</button>
              <button style={{ minWidth: 28, height: 28, padding: "0 6px", borderRadius: 4, border: "1px solid var(--g200)", background: "#fff", fontSize: 13, color: "var(--g600)", opacity: 0.35, cursor: "not-allowed" } as CSSProperties}>다음</button>
            </div>
          </div>
        </div>
        </div>{/* 우측 콘텐츠 닫기 */}
        </div>{/* 전체 flex 닫기 */}
      </div>

      {/* Detail modal */}
      {detail && (
        <div style={modalOverlay} onClick={() => setDetail(null)}>
          <div style={modalBox} onClick={(e) => e.stopPropagation()}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "16px 20px", borderBottom: "1px solid var(--g200)" }}>
              <span style={{ fontSize: 16, fontWeight: 700, color: "var(--g800)" }}>프롬프트 운영 로그 상세 조회</span>
              <button onClick={() => setDetail(null)} style={{ width: 30, height: 30, borderRadius: 6, display: "flex", alignItems: "center", justifyContent: "center", color: "var(--g400)", background: "none", border: "none", cursor: "pointer" }}>
                <X style={{ width: 16, height: 16 }} />
              </button>
            </div>
            <div style={{ padding: 20, display: "flex", flexDirection: "column", gap: 16 }}>
              {/* Info table */}
              <div style={{ background: "var(--g50)", border: "1px solid var(--g200)", borderRadius: 8, overflow: "hidden" }}>
                {(() => {
                  const thSt = { background: "var(--g100)", width: 110, padding: "8px 14px", fontSize: 13, fontWeight: 600, color: "var(--g600)", border: "1px solid var(--g200)", textAlign: "left" as const, whiteSpace: "nowrap" as const };
                  const tdSt = { padding: "8px 14px", fontSize: 13.5, color: "var(--g700)", border: "1px solid var(--g200)" };
                  const d = new Date(detail.timestamp);
                  const fmt = `${d.getFullYear()}.${String(d.getMonth()+1).padStart(2,"0")}.${String(d.getDate()).padStart(2,"0")} ${String(d.getHours()).padStart(2,"0")}:${String(d.getMinutes()).padStart(2,"0")}:${String(d.getSeconds()).padStart(2,"0")}`;
                  const userName = detail.userGroup === "개발팀" ? "김민수" : detail.userGroup === "인사팀" ? "이지은" : detail.userGroup === "경영진" ? "최수혁" : detail.userGroup === "기본 그룹" ? "한민수" : "사용자";
                  return (
                    <table style={{ width: "100%", borderCollapse: "collapse" }}>
                      <tbody>
                        <tr>
                          <th style={thSt}>작업 ID</th>
                          <td style={tdSt}>{detail.id}</td>
                          <th style={thSt}>요청 일시</th>
                          <td style={tdSt}>{fmt}</td>
                        </tr>
                        <tr>
                          <th style={thSt}>AI 서비스 명</th>
                          <td style={tdSt}>{detail.service}</td>
                          <th style={thSt}>유형</th>
                          <td style={tdSt}>
                            <span style={{ display: "inline-flex", padding: "2px 8px", borderRadius: 4, fontSize: 12, fontWeight: 600, background: detail.direction === "input" ? "#eff6ff" : "#f5f3ff", color: detail.direction === "input" ? "#2563eb" : "#7c3aed" }}>{detail.direction === "input" ? "입력" : "출력"}</span>
                          </td>
                        </tr>
                        <tr>
                          <th style={thSt}>사용자 명</th>
                          <td style={tdSt}>{userName}</td>
                          <th style={thSt}>사용자 ID</th>
                          <td style={tdSt}>{detail.userId}</td>
                        </tr>
                        <tr>
                          <th style={thSt}>소속 그룹</th>
                          <td colSpan={3} style={tdSt}>{detail.userGroup}</td>
                        </tr>
                        <tr>
                          <th style={thSt}>적용 정책</th>
                          <td colSpan={3} style={tdSt}>AI 서비스: 정책 A (검사 제외 시간: 미설정) &nbsp;|&nbsp; 개인/민감정보: 정책 A</td>
                        </tr>
                        <tr>
                          <th style={thSt}>첨부파일</th>
                          <td colSpan={3} style={tdSt}>
                            {detail.id.includes("006") ? (
                              <a href="#" onClick={(e) => { e.preventDefault(); alert("report.pdf 다운로드"); }} style={{ color: "var(--or)", textDecoration: "underline", cursor: "pointer", fontSize: 13 }}>report.pdf</a>
                            ) : detail.id.includes("008") ? (
                              <a href="#" onClick={(e) => { e.preventDefault(); alert("계약서.docx 다운로드"); }} style={{ color: "var(--or)", textDecoration: "underline", cursor: "pointer", fontSize: 13 }}>계약서.docx</a>
                            ) : "—"}
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  );
                })()}
              </div>
              {/* Prompt content — 대화 형식 */}
              <div>
                <div style={{ fontSize: 12, fontWeight: 700, color: "var(--g500)", textTransform: "uppercase", letterSpacing: 0.4, marginBottom: 8 }}>프롬프트 내용</div>
                <div style={{ background: "#f4f5fa", border: "1px solid var(--g200)", borderRadius: 8, padding: "16px 16px", maxHeight: 520, overflowY: "auto" }}>
                  {(() => {
                    const turns = MULTI_TURNS[detail.id];
                    if (turns) {
                      const turnPairs: { user: string; ai: string; turnNum: number }[] = [];
                      for (let i = 0; i < turns.length; i += 2) {
                        turnPairs.push({ user: turns[i]?.text || "", ai: turns[i + 1]?.text || "", turnNum: Math.floor(i / 2) + 1 });
                      }
                      return turnPairs.map((t, idx) => {
                        const isCurrent = idx === turnPairs.length - 1;
                        return (
                        <div key={idx} style={{ marginBottom: idx < turnPairs.length - 1 ? 14 : 0, padding: isCurrent ? "10px 10px 8px" : undefined, background: isCurrent ? "rgba(91,79,207,.06)" : undefined, borderRadius: isCurrent ? 10 : undefined, border: isCurrent ? "1px solid rgba(91,79,207,.15)" : undefined }}>
                          <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 8 }}>
                            <div style={{ flex: 1, height: 1, background: isCurrent ? "rgba(91,79,207,.2)" : "var(--g200)" }} />
                            <span style={{ fontSize: 10, fontWeight: 600, flexShrink: 0, padding: "1px 8px", borderRadius: 10, background: isCurrent ? "#5b4fcf" : "#fff", color: isCurrent ? "#fff" : "var(--g400)", border: isCurrent ? "none" : "1px solid var(--g200)" }}>{isCurrent ? "★ Turn " + t.turnNum + " (현재)" : "Turn " + t.turnNum}</span>
                            <div style={{ flex: 1, height: 1, background: isCurrent ? "rgba(91,79,207,.2)" : "var(--g200)" }} />
                          </div>
                          <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: 6 }}>
                            <div style={{ display: "flex", alignItems: "flex-end", gap: 6 }}>
                              <div style={{ background: isCurrent ? "#4338ca" : "#5b4fcf", color: "#fff", borderRadius: "14px 14px 4px 14px", padding: "8px 12px", fontSize: 12.5, lineHeight: 1.5, maxWidth: "78%", boxShadow: isCurrent ? "0 2px 8px rgba(91,79,207,.25)" : undefined }}>{t.user}</div>
                              <div style={{ width: 24, height: 24, borderRadius: "50%", background: "var(--g200)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="var(--g500)" strokeWidth="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
                              </div>
                            </div>
                          </div>
                          <div style={{ display: "flex", justifyContent: "flex-start" }}>
                            <div style={{ display: "flex", alignItems: "flex-end", gap: 6 }}>
                              <div style={{ width: 24, height: 24, borderRadius: "50%", background: "#ecfdf5", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#10b981" strokeWidth="2"><rect x="3" y="11" width="18" height="10" rx="2"/><circle cx="12" cy="5" r="3"/><line x1="8" y1="16" x2="8" y2="16.01"/><line x1="16" y1="16" x2="16" y2="16.01"/></svg>
                              </div>
                              <div style={{ background: "#fff", color: "var(--g700)", border: isCurrent ? "1.5px solid #5b4fcf" : "1px solid var(--g200)", borderRadius: "14px 14px 14px 4px", padding: "8px 12px", fontSize: 12.5, lineHeight: 1.5, maxWidth: "78%", boxShadow: isCurrent ? "0 2px 8px rgba(91,79,207,.15)" : undefined }}>{t.ai}</div>
                            </div>
                          </div>
                        </div>
                      );});
                    }
                    return (
                      <>
                        <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: 12 }}>
                          <div style={{ display: "flex", alignItems: "flex-end", gap: 6 }}>
                            <div style={{ background: "#5b4fcf", color: "#fff", borderRadius: "14px 14px 4px 14px", padding: "8px 12px", fontSize: 12.5, lineHeight: 1.5, maxWidth: "78%" }}>{detail.content}</div>
                            <div style={{ width: 24, height: 24, borderRadius: "50%", background: "var(--g200)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="var(--g500)" strokeWidth="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
                            </div>
                          </div>
                        </div>
                        <div style={{ display: "flex", justifyContent: "flex-start" }}>
                          <div style={{ display: "flex", alignItems: "flex-end", gap: 6 }}>
                            <div style={{ width: 24, height: 24, borderRadius: "50%", background: "#ecfdf5", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#10b981" strokeWidth="2"><rect x="3" y="11" width="18" height="10" rx="2"/><circle cx="12" cy="5" r="3"/><line x1="8" y1="16" x2="8" y2="16.01"/><line x1="16" y1="16" x2="16" y2="16.01"/></svg>
                            </div>
                            <div style={{ background: "#fff", color: "var(--g700)", border: "1px solid var(--g200)", borderRadius: "14px 14px 14px 4px", padding: "8px 12px", fontSize: 12.5, lineHeight: 1.5, maxWidth: "78%" }}>{detail.response || "응답 데이터가 없습니다."}</div>
                          </div>
                        </div>
                      </>
                    );
                  })()}
                </div>
              </div>
            </div>
            <div style={{ padding: "14px 20px", borderTop: "1px solid var(--g200)", display: "flex", justifyContent: "flex-end" }}>
              <button onClick={() => setDetail(null)} style={{ padding: "7px 16px", borderRadius: 6, fontSize: 13.5, fontWeight: 500, border: "1px solid var(--g300)", color: "var(--g600)", background: "#fff", cursor: "pointer" }}>닫기</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
