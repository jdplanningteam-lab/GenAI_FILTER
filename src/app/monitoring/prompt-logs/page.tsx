"use client";

import { useEffect, useState, type CSSProperties } from "react";
import { Search, Eye, X, FileText, ChevronDown, ChevronRight, Folder, FolderOpen, Info } from "lucide-react";

function InfoTip({ text }: { text: string }) {
  const [pos, setPos] = useState<{ x: number; y: number } | null>(null);
  return (
    <span
      style={{ display: "inline-flex", alignItems: "center", marginLeft: 5, cursor: "help" }}
      onMouseEnter={(e) => { const r = e.currentTarget.getBoundingClientRect(); setPos({ x: r.left + r.width / 2, y: r.top }); }}
      onMouseLeave={() => setPos(null)}
    >
      <Info style={{ width: 13, height: 13, color: "var(--g400)" }} />
      {pos && (
        <span style={{ position: "fixed", top: pos.y - 8, left: pos.x, transform: "translate(-50%, -100%)", background: "#1f2937", color: "#fff", fontSize: 11.5, fontWeight: 500, padding: "6px 10px", borderRadius: 6, whiteSpace: "nowrap", zIndex: 9999, boxShadow: "0 4px 14px rgba(0,0,0,.25)", pointerEvents: "none" }}>
          {text}
          <span style={{ position: "absolute", left: "50%", bottom: -4, transform: "translateX(-50%)", borderLeft: "5px solid transparent", borderRight: "5px solid transparent", borderTop: "5px solid #1f2937" }} />
        </span>
      )}
    </span>
  );
}

interface PromptLog {
  id: string;
  timestamp: string;
  ip: string;
  userGroup: string;
  service: string;
  direction: "input" | "output";
  content: string;
  response: string;
  detectedItems: string[];
  action: "allow" | "block";
  risk: "none" | "low" | "medium" | "high";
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
  { id: "root", name: "지란지교소프트", ips: ["192.168.1.1~255"], children: [
    { id: "biz", name: "사업본부", ips: ["192.168.1.100~129", "10.54.102.50~99"], children: [{ id: "biz-exec", name: "사업수행팀", ips: ["192.168.1.101~105"] }, { id: "biz-qc", name: "QC팀", ips: ["192.168.1.106~109"] }] },
    { id: "rnd", name: "연구소", ips: ["192.168.1.110~119"], children: [{ id: "rnd-dev1", name: "개발1팀", ips: ["192.168.1.110~114"] }, { id: "rnd-dev2", name: "개발2팀", ips: ["192.168.1.115~119"] }] },
    { id: "mgmt", name: "경영관리실", ips: ["192.168.1.140~149"], children: [{ id: "mgmt-hr", name: "인사팀", ips: ["192.168.1.140~145"] }] },
    { id: "mkt", name: "전략마케팅실", ips: ["192.168.1.130~139"] },
    { id: "unassigned", name: "그룹 미지정", ips: ["192.168.1.200~255"] },
  ]},
];
interface ON { id: string; name: string; ips?: string[]; children?: ON[] }
function displayIps(ips: string[] | undefined): string | null {
  if (!ips || ips.length === 0) return null;
  return ips.length > 1 ? `${ips[0]} 외 ${ips.length - 1}` : ips[0];
}
function OrgT({ nodes, sel, onSel, dep = 0 }: { nodes: ON[]; sel: string | null; onSel: (id: string) => void; dep?: number }) {
  return <>{nodes.map(n => <OrgN key={n.id} n={n} sel={sel} onSel={onSel} dep={dep} />)}</>;
}
function OrgN({ n, sel, onSel, dep }: { n: ON; sel: string | null; onSel: (id: string) => void; dep: number }) {
  const [open, setOpen] = useState(dep < 1);
  const [tipPos, setTipPos] = useState<{ x: number; y: number } | null>(null);
  const has = n.children && n.children.length > 0;
  const active = sel === n.id;
  const hasIps = !!(n.ips && n.ips.length > 0);
  return <div>
    <div style={{ display: "flex", alignItems: "center", gap: 6, padding: "6px 8px", paddingLeft: dep * 14 + 8, cursor: "pointer", borderRadius: 6, transition: "background .15s", background: active ? "var(--or-lt, #fef3ec)" : undefined, borderLeft: active ? "2px solid var(--or)" : "2px solid transparent", position: "relative" }}
      onMouseEnter={e => {
        if (!active) e.currentTarget.style.background = "var(--g50)";
        if (hasIps) { const r = e.currentTarget.getBoundingClientRect(); setTipPos({ x: r.right + 8, y: r.top + r.height / 2 }); }
      }}
      onMouseLeave={e => { if (!active) e.currentTarget.style.background = ""; setTipPos(null); }}
      onClick={() => { onSel(n.id); if (has) setOpen(!open); }}>
      {tipPos && hasIps && (
        <span style={{ position: "fixed", top: tipPos.y, left: tipPos.x, transform: "translateY(-50%)", background: "#1f2937", color: "#fff", fontSize: 11.5, padding: "8px 12px", borderRadius: 6, zIndex: 9999, boxShadow: "0 4px 14px rgba(0,0,0,.25)", pointerEvents: "none", minWidth: 160 }}>
          <div style={{ fontSize: 10.5, fontWeight: 700, color: "#9ca3af", marginBottom: 4, letterSpacing: 0.3 }}>{n.name} · IP 대역 {n.ips!.length}건</div>
          <div style={{ display: "flex", flexDirection: "column", gap: 2, fontFamily: "monospace" }}>
            {n.ips!.map((ip, i) => <span key={i}>· {ip}</span>)}
          </div>
        </span>
      )}
      {has ? (open ? <ChevronDown style={{ width: 12, height: 12, color: "var(--g400)", flexShrink: 0 }} /> : <ChevronRight style={{ width: 12, height: 12, color: "var(--g400)", flexShrink: 0 }} />) : <span style={{ width: 12, flexShrink: 0 }} />}
      {open && has ? <FolderOpen style={{ width: 15, height: 15, flexShrink: 0, color: "#f59e0b" }} /> : <Folder style={{ width: 15, height: 15, flexShrink: 0, color: "#f59e0b" }} />}
      <div style={{ display: "flex", flexDirection: "column", minWidth: 0, flex: 1, lineHeight: 1.2 }}>
        <span style={{ fontSize: 12.5, fontWeight: active ? 600 : 500, color: active ? "var(--or)" : "var(--g800)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{n.name}</span>
        {displayIps(n.ips) && <span style={{ fontSize: 10, color: "var(--g400)", fontFamily: "monospace", marginTop: 2, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{displayIps(n.ips)}</span>}
      </div>
    </div>
    {open && has && <OrgT nodes={n.children!} sel={sel} onSel={onSel} dep={dep + 1} />}
  </div>;
}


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
            <span style={{ fontSize: 14, fontWeight: 700, color: "var(--g800)", display: "inline-flex", alignItems: "center" }}>그룹도<InfoTip text="IP 대역 등 범위 기반으로 정책 적용 그룹을 설정합니다." /></span>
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
                <th style={thS}>IP</th>
                <th style={thS}>사용자 명</th>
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
                  <td style={{ ...tdS, fontFamily: "monospace", fontSize: 12.5, color: "var(--g600)" }}>{log.ip}</td>
                  <td style={{ ...tdS, color: "var(--g700)", fontWeight: 600 }}>{log.userGroup === "개발팀" ? "김민수" : log.userGroup === "인사팀" ? "이지은" : log.userGroup === "경영진" ? "최수혁" : log.userGroup === "그룹 미지정" ? "-" : "사용자"}</td>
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
                  const userName = detail.userGroup === "개발팀" ? "김민수" : detail.userGroup === "인사팀" ? "이지은" : detail.userGroup === "경영진" ? "최수혁" : detail.userGroup === "그룹 미지정" ? "-" : "사용자";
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
                          <th style={thSt}>IP</th>
                          <td style={tdSt}>{detail.ip}</td>
                          <th style={thSt}>사용자 명</th>
                          <td style={tdSt}>{userName}</td>
                        </tr>
                        <tr>
                          <th style={thSt}>소속 그룹</th>
                          <td colSpan={3} style={tdSt}>{detail.userGroup}</td>
                        </tr>
                        <tr>
                          <th style={thSt}>적용 정책</th>
                          <td colSpan={3} style={tdSt}>
                            <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
                              <span>AI 서비스: <b>정책 A</b> &nbsp;|&nbsp; 개인/민감정보: <b>정책 A</b></span>
                              <span style={{ fontSize: 12, color: "var(--g500)" }}>검사 제외 시간: 오후 12:00 ~ 오후 01:00 &nbsp;|&nbsp; 접근 제어 시간: 오후 06:00 ~ 오전 09:00</span>
                            </div>
                          </td>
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
