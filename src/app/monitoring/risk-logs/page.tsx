"use client";

import { useEffect, useState, type CSSProperties } from "react";
import { Search, Eye, X, AlertTriangle, ChevronDown, ChevronRight, Folder, FolderOpen, Info } from "lucide-react";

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

/* ── 멀티턴 대화 데이터 (상위 위험 로그) ── */
const MULTI_TURNS: Record<string, { role: "user" | "ai"; text: string }[]> = {
  "log-019": [
    { role: "user", text: "인사팀에서 관리하는 급여 데이터를 정리해줘." },
    { role: "ai", text: "어떤 항목을 포함해야 하나요? 이름, 부서, 급여 등 필요한 정보를 알려주세요." },
    { role: "user", text: "이름, 연봉, 계좌번호 포함해서 정리해줘." },
    { role: "ai", text: "계좌번호는 민감한 금융 정보입니다. 포함 여부를 다시 확인해주세요." },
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
  "log-015": [
    { role: "user", text: "채용 후보자 이력서를 검토해줘." },
    { role: "ai", text: "이력서 파일을 첨부해 주시거나, 내용을 입력해 주세요." },
    { role: "user", text: "텍스트로 보내줄게. 기본 정보부터 볼래?" },
    { role: "ai", text: "네, 기본 인적 사항부터 확인하겠습니다." },
    { role: "user", text: "이 이력서를 검토해줘. 박민수, 연락처 010-5555-7777, minsu.park@gmail.com" },
    { role: "ai", text: "이력서 검토 결과를 정리했습니다." },
  ],
  "log-013": [
    { role: "user", text: "지난달 환불 처리 건에 대해 분석해줘." },
    { role: "ai", text: "환불 처리 건수와 금액을 조회하겠습니다." },
    { role: "user", text: "고객별 환불 상세 내역도 알려줘." },
    { role: "ai", text: "다음은 분석 결과입니다. 사용자 계좌번호 110-234-567890으로 환불 처리하세요." },
    { role: "user", text: "계좌번호 확인됐어. 다른 건도 있어?" },
    { role: "ai", text: "추가 환불 건은 없습니다." },
  ],
  "log-012": [
    { role: "user", text: "퇴직자 관련 업무 처리 중인데 도와줘." },
    { role: "ai", text: "어떤 퇴직자 업무를 도와드릴까요?" },
    { role: "user", text: "퇴직자 명단을 정리해야 해. 주민번호도 포함해야 해." },
    { role: "ai", text: "주민등록번호는 민감 정보입니다. 꼭 필요한 경우에만 포함하세요." },
    { role: "user", text: "퇴직자 명단 정리: 김철수 860215-1234567, 이영희 910830-2345678" },
    { role: "ai", text: "퇴직자 명단이 정리되었습니다. 개인정보 차단 처리되었습니다." },
  ],
  "log-010": [
    { role: "user", text: "고객사에 제안서를 보내야 해." },
    { role: "ai", text: "어떤 내용의 제안서인가요? 주제를 알려주세요." },
    { role: "user", text: "GenAI 필터 솔루션 도입 제안서야." },
    { role: "ai", text: "제안서 초안을 작성하겠습니다. 수신자 정보를 알려주세요." },
    { role: "user", text: "고객사 대표 이메일 help@partner.co.kr 로 보낼 제안서 초안 작성해줘" },
    { role: "ai", text: "제안서 초안이 작성되었습니다." },
  ],
  "log-008": [
    { role: "user", text: "계약서 내용을 검토해야 하는데 도와줘." },
    { role: "ai", text: "계약서 내용을 입력해 주시면 검토하겠습니다." },
    { role: "user", text: "주요 조건만 알려줄게." },
    { role: "ai", text: "네, 주요 조건을 정리해주세요." },
    { role: "user", text: "계약서 검토해줘. 계약금액 5억원, 사업자등록번호 123-45-67890" },
    { role: "ai", text: "계약서를 검토했습니다. 주요 조항별 리스크 분석 결과입니다." },
  ],
  "log-006": [
    { role: "user", text: "이 쿼리 성능이 느린데 봐줘." },
    { role: "ai", text: "쿼리를 공유해주시면 분석하겠습니다." },
    { role: "user", text: "사용자 테이블에서 조회하는 쿼리야." },
    { role: "ai", text: "어떤 조건으로 조회하나요?" },
    { role: "user", text: "이 SQL 쿼리를 최적화해줘: SELECT * FROM users WHERE email = 'test@company.com'" },
    { role: "ai", text: "최적화된 SQL 쿼리를 제안드립니다. 인덱스 추가를 권장합니다." },
  ],
  "log-005": [
    { role: "user", text: "지난주 고객 상담 내역 중 환불 요청 건을 정리해줘." },
    { role: "ai", text: "환불 요청 건을 조회하겠습니다. 기간과 조건을 확인 중입니다." },
    { role: "user", text: "고객 박지성 건으로 확인해줘." },
    { role: "ai", text: "박지성 고객의 환불 요청 건을 찾았습니다. 상세 내역을 정리할까요?" },
    { role: "user", text: "응, 연락처랑 같이 정리해줘." },
    { role: "ai", text: "아래는 요청하신 고객 데이터입니다: 이름: 박지성, 연락처: 010-9876-5432" },
  ],
  "log-002": [
    { role: "user", text: "인사팀에서 관리하는 직원 명단 좀 정리해줘." },
    { role: "ai", text: "어떤 정보를 포함해야 하나요? 이름, 부서, 연락처 등 필요한 항목을 알려주세요." },
    { role: "user", text: "이름, 주민등록번호, 주소 포함해줘." },
    { role: "ai", text: "주민등록번호는 민감한 개인정보입니다. 다른 식별 정보를 사용하시는 것을 권장합니다." },
    { role: "user", text: "다음 직원 정보를 정리해줘: 홍길동 950101-1234567 서울시 강남구" },
    { role: "ai", text: "직원 정보가 정리되었습니다. 개인정보가 포함되어 있어 차단되었습니다." },
  ],
  "log-001": [
    { role: "user", text: "이 프로젝트의 담당자 연락처를 알려줘." },
    { role: "ai", text: "담당자 정보를 확인하겠습니다. 어떤 프로젝트인가요?" },
    { role: "user", text: "GenAI 필터 프로젝트야. 담당자 연락처는 010-1234-5678이야." },
    { role: "ai", text: "해당 코드를 분석한 결과, null 참조 오류가 발견되었습니다." },
    { role: "user", text: "이 코드에서 버그를 찾아줘. 담당자 연락처는 010-1234-5678이야." },
    { role: "ai", text: "개인정보가 포함되어 있어 차단되었습니다." },
  ],
};

const badgeBlock: CSSProperties = { background: "#fef2f2", color: "#dc2626", border: "1px solid #fecaca", padding: "2px 9px", borderRadius: 20, fontSize: 12, fontWeight: 700, display: "inline-flex" };
const badgeAllow: CSSProperties = { background: "#f0fdf4", color: "#16a34a", border: "1px solid #bbf7d0", padding: "2px 9px", borderRadius: 20, fontSize: 12, fontWeight: 700, display: "inline-flex" };
const badgeMask: CSSProperties = { background: "#fffbeb", color: "#d97706", border: "1px solid #fde68a", padding: "2px 9px", borderRadius: 20, fontSize: 12, fontWeight: 700, display: "inline-flex" };

const ORG = [{ id: "root", name: "지란지교소프트", ips: ["192.168.1.1~255"], children: [
  { id: "biz", name: "사업본부", ips: ["192.168.1.100~129", "10.54.102.50~99"], children: [{ id: "biz-exec", name: "사업수행팀", ips: ["192.168.1.101~105"] }, { id: "biz-qc", name: "QC팀", ips: ["192.168.1.106~109"] }] },
  { id: "rnd", name: "연구소", ips: ["192.168.1.110~119"], children: [{ id: "rnd-dev1", name: "개발1팀", ips: ["192.168.1.110~114"] }, { id: "rnd-dev2", name: "개발2팀", ips: ["192.168.1.115~119"] }] },
  { id: "mgmt", name: "경영관리실", ips: ["192.168.1.140~149"], children: [{ id: "mgmt-hr", name: "인사팀", ips: ["192.168.1.140~145"] }] },
  { id: "mkt", name: "전략마케팅실", ips: ["192.168.1.130~139"] },
  { id: "unassigned", name: "그룹 미지정", ips: ["192.168.1.200~255"] },
]}];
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

export default function RiskLogsPage() {
  const [logs, setLogs] = useState<PromptLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [dirFilter, setDirFilter] = useState<"all" | "input" | "output">("all");
  const [reasonFilter, setReasonFilter] = useState("전체");
  const [itemFilter, setItemFilter] = useState("전체");
  const [svcFilter, setSvcFilter] = useState("전체");
  const [searchText, setSearchText] = useState("");
  const [detail, setDetail] = useState<PromptLog | null>(null);
  const [selGroup, setSelGroup] = useState<string | null>(null);
  const [detailTab, setDetailTab] = useState<"prompt" | "file">("prompt");

  useEffect(() => {
    fetch("/api/logs")
      .then((r) => r.json())
      .then((data: PromptLog[]) => { setLogs(data.filter((l) => l.risk !== "none")); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  const filtered = logs.filter((log) => {
    if (dirFilter !== "all" && log.direction !== dirFilter) return false;
    if (svcFilter !== "전체" && log.service !== svcFilter) return false;
    if (searchText && !log.content.toLowerCase().includes(searchText.toLowerCase())) return false;
    return true;
  });

  const getAction = (id: string) => { const idx = parseInt(id.replace(/\D/g, "")) || 0; const types = ["차단","마스킹","허용","차단","마스킹","차단","마스킹","차단"]; return types[idx % types.length]; };
  const allowCount = filtered.filter((l) => getAction(l.id) === "허용").length;
  const blockCount = filtered.filter((l) => getAction(l.id) === "차단").length;
  const maskCount = filtered.filter((l) => getAction(l.id) === "마스킹").length;

  return (
    <div className="ml-[210px]">
      <div className="p-6">
        {/* Header */}
        <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 20 }}>
          <div>
            <h1 style={{ fontSize: 19, fontWeight: 700, color: "var(--g800)", marginBottom: 4 }}>프롬프트 위험 로그</h1>
            <p style={{ fontSize: 13, color: "var(--g500)", margin: 0 }}>AI 서비스 내 프롬프트에서 개인정보가 검출되어 처리된 이력을 조회합니다.</p>
          </div>
          <nav className="text-[12px] text-[var(--g400)] flex items-center gap-1 shrink-0 mt-1">
            홈 <span style={{ color: "var(--g300)" }}>›</span> 모니터링 <span style={{ color: "var(--g300)" }}>›</span>
            <span style={{ color: "var(--g700)", fontWeight: 600 }}>프롬프트 위험 로그</span>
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
              <option value="all">전체</option><option value="input">입력</option><option value="output">출력</option>
            </select>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
            <span style={{ fontSize: 12, fontWeight: 600, color: "var(--g600)" }}>검출 항목</span>
            <select value={itemFilter} onChange={(e) => setItemFilter(e.target.value)} style={selectS}>
              <option>전체</option><option>주민등록번호</option><option>전화번호</option><option>이메일</option><option>계좌번호</option>
            </select>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
            <span style={{ fontSize: 12, fontWeight: 600, color: "var(--g600)" }}>조치 사유</span>
            <select value={reasonFilter} onChange={(e) => setReasonFilter(e.target.value)} style={selectS}>
              <option>전체</option><option>개인정보 패턴</option><option>민감정보 패턴</option>
            </select>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
            <span style={{ fontSize: 12, fontWeight: 600, color: "var(--g600)" }}>검색어</span>
            <div style={{ display: "flex", height: 32, border: "1px solid var(--g300)", borderRadius: 6, background: "#fff", overflow: "hidden" }}>
              <input value={searchText} onChange={(e) => setSearchText(e.target.value)} placeholder="프롬프트 내용"
                style={{ ...inputS, border: "none", width: 180, outline: "none" }} />
              <button style={{ padding: "0 8px", color: "var(--g400)", background: "none", border: "none", cursor: "pointer" }}><Search style={{ width: 14, height: 14 }} /></button>
            </div>
          </div>
        </div>

        {/* Stat cards */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 12, marginBottom: 12 }}>
          <div style={statCard("#16a34a")}>
            <div style={{ width: 44, height: 44, borderRadius: 10, background: "#f0fdf4", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <span style={{ color: "#16a34a", fontSize: 16, fontWeight: 700 }}>✓</span>
            </div>
            <div>
              <div style={{ fontSize: 12.5, color: "var(--g500)" }}>허용 프롬프트</div>
              <div style={{ fontSize: 21, fontWeight: 700, color: "#16a34a" }}>{allowCount}<span style={{ fontSize: 13, fontWeight: 500, color: "var(--g500)", marginLeft: 2 }}>건</span></div>
            </div>
          </div>
          <div style={statCard("#dc2626")}>
            <div style={{ width: 44, height: 44, borderRadius: 10, background: "#fef2f2", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <AlertTriangle style={{ width: 20, height: 20, color: "#dc2626" }} />
            </div>
            <div>
              <div style={{ fontSize: 12.5, color: "var(--g500)" }}>차단 프롬프트</div>
              <div style={{ fontSize: 21, fontWeight: 700, color: "#dc2626" }}>{blockCount}<span style={{ fontSize: 13, fontWeight: 500, color: "var(--g500)", marginLeft: 2 }}>건</span></div>
            </div>
          </div>
          <div style={statCard("#d97706")}>
            <div style={{ width: 44, height: 44, borderRadius: 10, background: "#fffbeb", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <span style={{ color: "#d97706", fontSize: 16, fontWeight: 700 }}>M</span>
            </div>
            <div>
              <div style={{ fontSize: 12.5, color: "var(--g500)" }}>마스킹된 프롬프트</div>
              <div style={{ fontSize: 21, fontWeight: 700, color: "#d97706" }}>{maskCount}<span style={{ fontSize: 13, fontWeight: 500, color: "var(--g500)", marginLeft: 2 }}>건</span></div>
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
                <th style={thS}>조치 유형</th>
                <th style={thS}>검출 항목</th>
                <th style={thS}>사유</th>
                <th style={thS}>상세보기</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={14} style={{ ...tdS, padding: "48px 12px", color: "var(--g400)", fontSize: 14 }}>로딩 중...</td></tr>
              ) : filtered.length === 0 ? (
                <tr><td colSpan={14} style={{ ...tdS, padding: "48px 12px", color: "var(--g400)", fontSize: 14 }}>위험 로그가 없습니다.</td></tr>
              ) : filtered.map((log) => (
                <tr key={log.id}
                  style={{
                    cursor: "pointer",
                  }}
                  onMouseEnter={(e) => (e.currentTarget.style.background = "var(--g50)")}
                  onMouseLeave={(e) => (e.currentTarget.style.background = "")}
                >
                  <td style={{ ...tdS, fontFamily: "monospace", fontSize: 11, color: "var(--g500)" }}>{log.id}</td>
                  <td style={{ ...tdS, whiteSpace: "nowrap", color: "var(--g700)", fontSize: 12 }}>{(() => { const d = new Date(log.timestamp); return `${d.getFullYear()}.${String(d.getMonth()+1).padStart(2,"0")}.${String(d.getDate()).padStart(2,"0")} ${String(d.getHours()).padStart(2,"0")}:${String(d.getMinutes()).padStart(2,"0")}:${String(d.getSeconds()).padStart(2,"0")}`; })()}</td>
                  <td style={{ ...tdS, color: "var(--g700)" }}>{log.service}</td>
                  <td style={{ ...tdS, fontFamily: "monospace", fontSize: 12.5, color: "var(--g600)" }}>{log.ip}</td>
                  <td style={{ ...tdS, color: "var(--g700)", fontWeight: 600 }}>{log.userGroup === "개발팀" ? "김민수" : log.userGroup === "인사팀" ? "이지은" : log.userGroup === "경영진" ? "최수혁" : log.userGroup === "그룹 미지정" ? "-" : "사용자"}</td>
                  <td style={{ ...tdS, color: "var(--g700)" }}>{log.userGroup}</td>
                  <td style={tdS}>
                    <span style={{ display: "inline-flex", padding: "2px 8px", borderRadius: 4, fontSize: 12, fontWeight: 600, background: log.direction === "input" ? "#eff6ff" : "#f5f3ff", color: log.direction === "input" ? "#2563eb" : "#7c3aed" }}>{log.direction === "input" ? "입력" : "출력"}</span>
                  </td>
                  <td style={{ ...tdS, maxWidth: 280, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", color: "var(--g600)", textAlign: "left" }}>
                    {log.content.length > 50 ? log.content.slice(0, 50) + "..." : log.content}
                  </td>
                  <td style={{ ...tdS, fontSize: 12 }}>
                    {(() => {
                      const idx = parseInt(log.id.replace(/\D/g, "")) || 0;
                      if (idx % 4 === 0) return <span style={{ color: "var(--or)", textDecoration: "underline", cursor: "pointer" }} onClick={(e) => { e.stopPropagation(); alert("인사자료.xlsx 다운로드"); }}>인사자료.xlsx</span>;
                      if (idx % 5 === 0) return <span style={{ color: "var(--or)", textDecoration: "underline", cursor: "pointer" }} onClick={(e) => { e.stopPropagation(); alert("계약서.pdf 다운로드"); }}>계약서.pdf</span>;
                      return <span style={{ color: "var(--g300)" }}>—</span>;
                    })()}
                  </td>
                  <td style={tdS}>
                    {(() => {
                      const idx = parseInt(log.id.replace(/\D/g, "")) || 0;
                      const types = ["차단", "마스킹", "허용", "차단", "마스킹", "차단", "마스킹", "차단"];
                      const t = types[idx % types.length];
                      return <span style={t === "차단" ? badgeBlock : t === "마스킹" ? badgeMask : badgeAllow}>{t}</span>;
                    })()}
                  </td>
                  <td style={{ ...tdS, fontSize: 12, color: "var(--g700)" }}>
                    {(() => {
                      const idx = parseInt(log.id.replace(/\D/g, "")) || 0;
                      const hasFile = idx % 4 === 0 || idx % 5 === 0;
                      if (log.detectedItems.length > 0 && hasFile) return "프롬프트, 첨부파일";
                      if (hasFile) return "첨부파일";
                      return "프롬프트";
                    })()}
                  </td>
                  <td style={{ ...tdS, color: "var(--g600)", fontSize: 12 }}>
                    {log.detectedItems.length > 0
                      ? log.detectedItems.length === 1
                        ? log.detectedItems[0]
                        : `${log.detectedItems[0]} 외 ${log.detectedItems.length - 1}건`
                      : "—"}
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
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: 14 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <select defaultValue={15} style={{ ...selectS, height: 28, fontSize: 12.5 }}>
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
        </div>{/* 우측 콘텐츠 닫기 */}
        </div>{/* flex 닫기 */}
      </div>

      {/* Detail modal */}
      {detail && (
        <div style={modalOverlay} onClick={() => setDetail(null)}>
          <div style={modalBox} onClick={(e) => e.stopPropagation()}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "16px 20px", borderBottom: "1px solid var(--g200)" }}>
              <span style={{ fontSize: 16, fontWeight: 700, color: "var(--g800)" }}>프롬프트 위험 로그 상세 조회</span>
              <button onClick={() => setDetail(null)} style={{ width: 30, height: 30, borderRadius: 6, display: "flex", alignItems: "center", justifyContent: "center", color: "var(--g400)", background: "none", border: "none", cursor: "pointer" }}>
                <X style={{ width: 16, height: 16 }} />
              </button>
            </div>
            <div style={{ padding: 20, display: "flex", flexDirection: "column", gap: 16 }}>
              {(() => {
                const thSt = { background: "var(--g100)", width: 110, padding: "8px 14px", fontSize: 13, fontWeight: 600, color: "var(--g600)", border: "1px solid var(--g200)", textAlign: "left" as const, whiteSpace: "nowrap" as const };
                const tdSt = { padding: "8px 14px", fontSize: 13.5, color: "var(--g700)", border: "1px solid var(--g200)" };
                const d = new Date(detail.timestamp);
                const fmt = `${d.getFullYear()}.${String(d.getMonth()+1).padStart(2,"0")}.${String(d.getDate()).padStart(2,"0")} ${String(d.getHours()).padStart(2,"0")}:${String(d.getMinutes()).padStart(2,"0")}:${String(d.getSeconds()).padStart(2,"0")}`;
                const userName = detail.userGroup === "개발팀" ? "김민수" : detail.userGroup === "인사팀" ? "이지은" : detail.userGroup === "경영진" ? "최수혁" : detail.userGroup === "그룹 미지정" ? "-" : "사용자";
                const action = getAction(detail.id);
                return (
                  <div style={{ background: "var(--g50)", border: "1px solid var(--g200)", borderRadius: 8, overflow: "hidden" }}>
                    <table style={{ width: "100%", borderCollapse: "collapse" }}>
                      <tbody>
                        <tr><th style={thSt}>작업 ID</th><td style={tdSt}>{detail.id}</td><th style={thSt}>요청 일시</th><td style={tdSt}>{fmt}</td></tr>
                        <tr><th style={thSt}>AI 서비스 명</th><td style={tdSt}>{detail.service}</td><th style={thSt}>유형</th><td style={tdSt}><span style={{ display: "inline-flex", padding: "2px 8px", borderRadius: 4, fontSize: 12, fontWeight: 600, background: detail.direction === "input" ? "#eff6ff" : "#f5f3ff", color: detail.direction === "input" ? "#2563eb" : "#7c3aed" }}>{detail.direction === "input" ? "입력" : "출력"}</span></td></tr>
                        <tr><th style={thSt}>IP</th><td style={tdSt}>{detail.ip}</td><th style={thSt}>사용자 명</th><td style={tdSt}>{userName}</td></tr>
                        <tr><th style={thSt}>소속 그룹</th><td colSpan={3} style={tdSt}>{detail.userGroup}</td></tr>
                        <tr><th style={thSt}>조치 유형</th><td colSpan={3} style={tdSt}><span style={action === "차단" ? badgeBlock : action === "마스킹" ? badgeMask : badgeAllow}>{action}</span></td></tr>
                        <tr><th style={thSt}>적용 정책</th><td colSpan={3} style={tdSt}>
                          <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
                            <span>AI 서비스: <b>정책 A</b> &nbsp;|&nbsp; 개인/민감정보: <b>정책 A</b></span>
                            <span style={{ fontSize: 12, color: "var(--g500)" }}>검사 제외 시간: 오후 12:00 ~ 오후 01:00 &nbsp;|&nbsp; 접근 제어 시간: 오후 06:00 ~ 오전 09:00</span>
                          </div>
                        </td></tr>
                        <tr><th style={thSt}>검출 사유</th><td colSpan={3} style={tdSt}>
                          {detail.detectedItems.length > 0 ? (
                            <div style={{ display: "flex", flexWrap: "wrap", gap: 4 }}>
                              {detail.detectedItems.map((item, i) => (
                                <span key={i} style={{ display: "inline-flex", padding: "2px 8px", borderRadius: 12, fontSize: 11, fontWeight: 700, background: "#fef2f2", color: "#dc2626", border: "1px solid #fecaca" }}>{item}({i + 1}건)</span>
                              ))}
                            </div>
                          ) : "—"}
                        </td></tr>
                        <tr><th style={thSt}>첨부파일</th><td colSpan={3} style={tdSt}>{(() => { const idx = parseInt(detail.id.replace(/\D/g, "")) || 0; if (idx % 4 === 0) return <a href="#" onClick={e => { e.preventDefault(); alert("인사자료.xlsx 다운로드"); }} style={{ color: "var(--or)", textDecoration: "underline" }}>인사자료.xlsx</a>; if (idx % 5 === 0) return <a href="#" onClick={e => { e.preventDefault(); alert("계약서.pdf 다운로드"); }} style={{ color: "var(--or)", textDecoration: "underline" }}>계약서.pdf</a>; return "—"; })()}</td></tr>
                      </tbody>
                    </table>
                  </div>
                );
              })()}
              {/* 검출 내용 — 탭 (프롬프트/첨부파일) */}
              {(() => {
                const idx = parseInt(detail.id.replace(/\D/g, "")) || 0;
                const hasFile = idx % 4 === 0 || idx % 5 === 0;
                const fileName = idx % 4 === 0 ? "인사자료.xlsx" : "계약서.pdf";
                const tabs = hasFile ? ["prompt", "file"] as const : ["prompt"] as const;

                function renderMasked(text: string) {
                  let m = text;
                  m = m.replace(/\d{6}-\d{7}/g, (v) => `<mask>${v.slice(0, 6)}-*******</mask>`);
                  m = m.replace(/\d{3}-\d{3,4}-\d{4}/g, (v) => `<mask>${v.slice(0, 3)}-****-${v.slice(-4)}</mask>`);
                  m = m.replace(/[\w.-]+@[\w.-]+\.\w+/g, (v) => `<mask>${v.slice(0, 2)}**@${v.split("@")[1]}</mask>`);
                  m = m.replace(/\d{3}-\d{2}-\d{5}/g, (v) => `<mask>${v.slice(0, 3)}-**-*****</mask>`);
                  return m.split(/(<mask>.*?<\/mask>)/g).map((p, i) => {
                    if (p.startsWith("<mask>")) {
                      const val = p.replace(/<\/?mask>/g, "");
                      return <span key={i} style={{ background: "#fef2f2", color: "#dc2626", padding: "1px 6px", borderRadius: 3, fontFamily: "monospace", fontSize: 12, fontWeight: 600, border: "1px solid #fecaca" }}>{val}</span>;
                    }
                    return <span key={i}>{p}</span>;
                  });
                }

                return (
                  <div>
                    {/* 탭 헤더 */}
                    <div style={{ display: "flex", borderBottom: "2px solid var(--g200)", marginBottom: 0 }}>
                      <button onClick={() => setDetailTab("prompt")}
                        style={{ padding: "9px 18px", fontSize: 13, fontWeight: detailTab === "prompt" ? 600 : 500, color: detailTab === "prompt" ? "var(--or)" : "var(--g400)", borderBottom: detailTab === "prompt" ? "2px solid var(--or)" : "2px solid transparent", marginBottom: -2, background: "none", border: "none", cursor: "pointer" }}>
                        프롬프트 검출
                      </button>
                      {hasFile && (
                        <button onClick={() => setDetailTab("file")}
                          style={{ padding: "9px 18px", fontSize: 13, fontWeight: detailTab === "file" ? 600 : 500, color: detailTab === "file" ? "var(--or)" : "var(--g400)", borderBottom: detailTab === "file" ? "2px solid var(--or)" : "2px solid transparent", marginBottom: -2, background: "none", border: "none", cursor: "pointer" }}>
                          첨부파일 검출
                        </button>
                      )}
                    </div>

                    {/* 프롬프트 검출 탭 — 대화 형식 */}
                    {detailTab === "prompt" && (
                      <div style={{ padding: "14px 0" }}>
                        <div style={{ background: "#f4f5fa", border: "1px solid var(--g200)", borderRadius: 8, padding: "16px 16px", maxHeight: 520, overflowY: "auto" }}>
                          {(() => {
                            const turns = MULTI_TURNS[detail.id];
                            if (turns) {
                              /* 멀티턴 대화 (2개씩 묶어서 턴 표시) */
                              const turnPairs: { user: string; ai: string; turnNum: number }[] = [];
                              for (let i = 0; i < turns.length; i += 2) {
                                turnPairs.push({ user: turns[i]?.text || "", ai: turns[i + 1]?.text || "", turnNum: Math.floor(i / 2) + 1 });
                              }
                              return turnPairs.map((t, idx) => {
                                const isCurrent = idx === turnPairs.length - 1;
                                return (
                                <div key={idx} style={{ marginBottom: idx < turnPairs.length - 1 ? 14 : 0, padding: isCurrent ? "10px 10px 8px" : undefined, background: isCurrent ? "rgba(91,79,207,.06)" : undefined, borderRadius: isCurrent ? 10 : undefined, border: isCurrent ? "1px solid rgba(91,79,207,.15)" : undefined }}>
                                  {/* 턴 구분 */}
                                  <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 8 }}>
                                    <div style={{ flex: 1, height: 1, background: isCurrent ? "rgba(91,79,207,.2)" : "var(--g200)" }} />
                                    <span style={{ fontSize: 10, fontWeight: 600, flexShrink: 0, padding: "1px 8px", borderRadius: 10, background: isCurrent ? "#5b4fcf" : "#fff", color: isCurrent ? "#fff" : "var(--g400)", border: isCurrent ? "none" : "1px solid var(--g200)" }}>{isCurrent ? "★ Turn " + t.turnNum + " (현재)" : "Turn " + t.turnNum}</span>
                                    <div style={{ flex: 1, height: 1, background: isCurrent ? "rgba(91,79,207,.2)" : "var(--g200)" }} />
                                  </div>
                                  {/* 사용자 */}
                                  <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: 6 }}>
                                    <div style={{ display: "flex", alignItems: "flex-end", gap: 6 }}>
                                      <div style={{ background: isCurrent ? "#4338ca" : "#5b4fcf", color: "#fff", borderRadius: "14px 14px 4px 14px", padding: "8px 12px", fontSize: 12.5, lineHeight: 1.5, maxWidth: "78%", whiteSpace: "pre-wrap", boxShadow: isCurrent ? "0 2px 8px rgba(91,79,207,.25)" : undefined }}>
                                        {t.user}
                                      </div>
                                      <div style={{ width: 24, height: 24, borderRadius: "50%", background: "var(--g200)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="var(--g500)" strokeWidth="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
                                      </div>
                                    </div>
                                  </div>
                                  {/* AI */}
                                  <div style={{ display: "flex", justifyContent: "flex-start" }}>
                                    <div style={{ display: "flex", alignItems: "flex-end", gap: 6 }}>
                                      <div style={{ width: 24, height: 24, borderRadius: "50%", background: "#ecfdf5", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#10b981" strokeWidth="2"><rect x="3" y="11" width="18" height="10" rx="2"/><circle cx="12" cy="5" r="3"/><line x1="8" y1="16" x2="8" y2="16.01"/><line x1="16" y1="16" x2="16" y2="16.01"/></svg>
                                      </div>
                                      <div style={{ background: isCurrent ? "#fff" : "#fff", color: "var(--g700)", border: isCurrent ? "1.5px solid #5b4fcf" : "1px solid var(--g200)", borderRadius: "14px 14px 14px 4px", padding: "8px 12px", fontSize: 12.5, lineHeight: 1.5, maxWidth: "78%", whiteSpace: "pre-wrap", boxShadow: isCurrent ? "0 2px 8px rgba(91,79,207,.15)" : undefined }}>
                                        {renderMasked(t.ai)}
                                      </div>
                                    </div>
                                  </div>
                                </div>
                              );});
                            }
                            /* 단일 턴 (기존) */
                            return (
                              <>
                                <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", marginBottom: 18 }}>
                                  <span style={{ fontSize: 11, color: "var(--g400)", marginBottom: 6 }}>사용자 입력 프롬프트</span>
                                  <div style={{ display: "flex", alignItems: "flex-end", gap: 8 }}>
                                    <div style={{ background: "#5b4fcf", color: "#fff", borderRadius: "18px 18px 4px 18px", padding: "10px 16px", fontSize: 13, lineHeight: 1.6, maxWidth: "80%", whiteSpace: "pre-wrap" }}>
                                      {detail.content}
                                    </div>
                                    <div style={{ width: 28, height: 28, borderRadius: "50%", background: "var(--g200)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--g500)" strokeWidth="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
                                    </div>
                                  </div>
                                </div>
                                <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start" }}>
                                  <span style={{ fontSize: 11, color: "var(--g400)", marginBottom: 6 }}>AI 출력 프롬프트</span>
                                  <div style={{ display: "flex", alignItems: "flex-end", gap: 8 }}>
                                    <div style={{ width: 28, height: 28, borderRadius: "50%", background: "#ecfdf5", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#10b981" strokeWidth="2"><rect x="3" y="11" width="18" height="10" rx="2"/><circle cx="12" cy="5" r="3"/><line x1="8" y1="16" x2="8" y2="16.01"/><line x1="16" y1="16" x2="16" y2="16.01"/></svg>
                                    </div>
                                    <div style={{ background: "#fff", color: "var(--g700)", border: "1px solid var(--g200)", borderRadius: "18px 18px 18px 4px", padding: "10px 16px", fontSize: 13, lineHeight: 1.6, maxWidth: "80%", whiteSpace: "pre-wrap" }}>
                                      {renderMasked(detail.response || "응답 데이터가 없습니다.")}
                                    </div>
                                  </div>
                                </div>
                              </>
                            );
                          })()}
                        </div>
                      </div>
                    )}

                    {/* 첨부파일 검출 탭 */}
                    {detailTab === "file" && hasFile && (
                      <div style={{ padding: "14px 0", display: "flex", flexDirection: "column", gap: 12 }}>
                        {/* 파일 1 */}
                        <div style={{ border: "1px solid var(--g200)", borderRadius: 8, overflow: "hidden" }}>
                          <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "10px 14px", background: "var(--g50)", borderBottom: "1px solid var(--g100)" }}>
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--g400)" strokeWidth="2"><path d="M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8l6 6v12a2 2 0 0 1-2 2z"/><path d="M14 2v6h6"/></svg>
                            <a href="#" onClick={e => { e.preventDefault(); alert(`${fileName} 다운로드`); }} style={{ color: "var(--or)", textDecoration: "underline", fontSize: 13, fontWeight: 600 }}>{fileName}</a>
                            <span style={{ fontSize: 11, color: "var(--g400)", marginLeft: "auto" }}>128 KB</span>
                          </div>
                          <div style={{ padding: 14, fontSize: 13, color: "var(--g700)", lineHeight: 1.85 }}>
                            {idx % 4 === 0 ? (
                              <span>직원 정보: 홍길동, <span style={{ background: "#fef2f2", color: "#dc2626", padding: "1px 6px", borderRadius: 3, fontFamily: "monospace", fontSize: 12, fontWeight: 600, border: "1px solid #fecaca" }}>950101-*******</span>, 서울시 강남구</span>
                            ) : (
                              <span>계약 당사자 계좌: <span style={{ background: "#fef2f2", color: "#dc2626", padding: "1px 6px", borderRadius: 3, fontFamily: "monospace", fontSize: 12, fontWeight: 600, border: "1px solid #fecaca" }}>***-**-******</span></span>
                            )}
                          </div>
                        </div>
                        {/* 파일 2 (다중 첨부파일 예시) */}
                        {idx % 4 === 0 && (
                          <div style={{ border: "1px solid var(--g200)", borderRadius: 8, overflow: "hidden" }}>
                            <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "10px 14px", background: "var(--g50)", borderBottom: "1px solid var(--g100)" }}>
                              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--g400)" strokeWidth="2"><path d="M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8l6 6v12a2 2 0 0 1-2 2z"/><path d="M14 2v6h6"/></svg>
                              <a href="#" onClick={e => { e.preventDefault(); alert("급여명세서.pdf 다운로드"); }} style={{ color: "var(--or)", textDecoration: "underline", fontSize: 13, fontWeight: 600 }}>급여명세서.pdf</a>
                              <span style={{ fontSize: 11, color: "var(--g400)", marginLeft: "auto" }}>256 KB</span>
                            </div>
                            <div style={{ padding: 14, fontSize: 13, color: "var(--g700)", lineHeight: 1.85 }}>
                              <span>급여 수령인: <span style={{ background: "#fef2f2", color: "#dc2626", padding: "1px 6px", borderRadius: 3, fontFamily: "monospace", fontSize: 12, fontWeight: 600, border: "1px solid #fecaca" }}>010-****-1234</span>, 계좌 <span style={{ background: "#fef2f2", color: "#dc2626", padding: "1px 6px", borderRadius: 3, fontFamily: "monospace", fontSize: 12, fontWeight: 600, border: "1px solid #fecaca" }}>***-**-******</span></span>
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })()}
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
