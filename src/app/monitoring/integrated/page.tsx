"use client";

import React, { useState, type CSSProperties } from "react";
import {
  ChevronRight, ChevronDown, Folder, FolderOpen, RefreshCw, X, Settings, Info,
} from "lucide-react";
import * as XLSX from "xlsx";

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

interface OrgNode { id: string; name: string; ips?: string[]; children?: OrgNode[]; }

function displayIps(ips: string[] | undefined): string | null {
  if (!ips || ips.length === 0) return null;
  return ips.length > 1 ? `${ips[0]} 외 ${ips.length - 1}` : ips[0];
}

function downloadUserReport(user: UserRow, dateFrom: string, dateTo: string) {
  const wb = XLSX.utils.book_new();

  /* 1. 사용자 정보 시트 */
  const infoRows = [
    ["사용자 명", user.userName || "-"],
    ["IP", user.ip],
    ["소속 그룹", user.group],
    ["주 사용 AI 서비스", user.service],
    ["AI 서비스 정책", user.privacyPolicy === "정책 A" ? "정책 A" : "정책 B"],
    ["개인/민감정보 정책", user.privacyPolicy],
    ["검사 제외 시간", user.excludeTime || "미설정"],
    ["접근 제어 시간", user.accessControlTime || "미설정"],
    ["조회 기간", `${dateFrom} ~ ${dateTo}`],
    ["보고서 생성 일시", new Date().toISOString().slice(0, 19).replace("T", " ")],
  ];
  const wsInfo = XLSX.utils.aoa_to_sheet([["항목", "값"], ...infoRows]);
  wsInfo["!cols"] = [{ wch: 22 }, { wch: 36 }];
  XLSX.utils.book_append_sheet(wb, wsInfo, "사용자 정보");

  /* 2. 처리 현황 요약 시트 */
  const summary: (string | number)[][] = [
    ["구분", "건수"],
    ["총 프롬프트 처리 수", user.totalPrompt],
    ["허용", user.allowCount],
    ["개인정보 검출", user.detectCount],
    ["차단", user.blockedCount],
    ["마스킹", user.maskCount],
  ];
  const wsSummary = XLSX.utils.aoa_to_sheet(summary);
  wsSummary["!cols"] = [{ wch: 22 }, { wch: 14 }];
  XLSX.utils.book_append_sheet(wb, wsSummary, "처리 현황 요약");

  /* 3. AI 서비스별 상세 시트 */
  const details = SVC_DETAIL[user.id] || [];
  const detailRows: (string | number)[][] = [
    ["AI 서비스", "총 처리", "검출", "허용", "차단", "마스킹"],
    ...details.map((d) => [d.svc, d.total, d.detect, d.allow, d.block, d.mask]),
    ["합계", user.totalPrompt, user.detectCount, user.allowCount, user.blockedCount, user.maskCount],
  ];
  const wsDetail = XLSX.utils.aoa_to_sheet(detailRows);
  wsDetail["!cols"] = [{ wch: 14 }, { wch: 12 }, { wch: 10 }, { wch: 10 }, { wch: 10 }, { wch: 10 }];
  XLSX.utils.book_append_sheet(wb, wsDetail, "AI 서비스별 상세");

  const safeName = (user.userName && user.userName !== "-") ? user.userName : user.ip;
  const fileDate = new Date().toISOString().slice(0, 10);
  XLSX.writeFile(wb, `통합모니터링_${safeName}_${fileDate}.xlsx`);
}

interface UserRow {
  id: string;
  service: string;
  group: string;
  groupId: string;
  ip: string;
  userName: string;
  privacyPolicy: string;
  promptPolicy: string;
  excludeTime?: string;
  accessControlTime?: string;
  totalPrompt: number;
  allowCount: number;
  detectCount: number;
  blockedCount: number;
  maskCount: number;
}

/* ── 공용 스타일 ── */
const card: CSSProperties = { background: "#fff", border: "1px solid var(--g200)", borderRadius: 8, overflow: "hidden" };
const secHdr: CSSProperties = { padding: "13px 18px", borderBottom: "1px solid var(--g100)", display: "flex", alignItems: "center", justifyContent: "space-between" };
const secTitle: CSSProperties = { fontSize: 14, fontWeight: 700, color: "var(--g800)" };
const thS: CSSProperties = { padding: "9px 12px", fontWeight: 600, fontSize: 12, textAlign: "center", borderBottom: "1px solid var(--g200)", whiteSpace: "nowrap", color: "var(--g600)" };
const tdS: CSSProperties = { padding: "9px 12px", textAlign: "center", borderBottom: "1px solid var(--g100)", fontSize: 13 };
const selectS: CSSProperties = { height: 32, padding: "0 28px 0 10px", fontSize: 13, border: "1px solid var(--g300)", borderRadius: 6, background: "#fff", appearance: "none" as const };
const modalOverlay: CSSProperties = { position: "fixed", inset: 0, zIndex: 300, background: "rgba(0,0,0,.45)", display: "flex", alignItems: "center", justifyContent: "center" };
const modalBox: CSSProperties = { background: "#fff", borderRadius: 10, width: 720, maxWidth: "96vw", maxHeight: "90vh", overflowY: "auto", boxShadow: "0 20px 60px rgba(0,0,0,.22)" };

const AI_SERVICES = ["전체", "ChatGPT", "Claude", "Gemini", "Copilot"];

const SVC_ICON: Record<string, { bg: string; letter: string }> = {
  ChatGPT: { bg: "#10a37f", letter: "G" },
  Claude: { bg: "#d97706", letter: "C" },
  Gemini: { bg: "#4285f4", letter: "G" },
  Copilot: { bg: "#0078d4", letter: "Co" },
};

function SvcBadge({ name }: { name: string }) {
  const icon = SVC_ICON[name] || { bg: "var(--g400)", letter: name[0] };
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 5 }}>
      <span style={{ width: 18, height: 18, borderRadius: 4, background: icon.bg, color: "#fff", fontSize: 9, fontWeight: 700, display: "inline-flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>{icon.letter}</span>
      <span>{name}</span>
    </span>
  );
}

const ORG_TREE: OrgNode[] = [
  { id: "root", name: "지란지교소프트", ips: ["192.168.1.1~255"], children: [
    { id: "biz", name: "사업본부", ips: ["192.168.1.100~129", "10.54.102.50~99"], children: [
      { id: "biz-exec", name: "사업수행팀", ips: ["192.168.1.101~105"] },
      { id: "biz-qc", name: "QC팀", ips: ["192.168.1.106~109"] },
      { id: "biz-sales", name: "영업팀", ips: ["192.168.1.120~125", "192.168.1.126~129", "10.54.102.80~89"] },
    ]},
    { id: "rnd", name: "연구소", ips: ["192.168.1.110~119"], children: [
      { id: "rnd-dev1", name: "개발1팀", ips: ["192.168.1.110~114"] },
      { id: "rnd-dev2", name: "개발2팀", ips: ["192.168.1.115~119"] },
    ]},
    { id: "mgmt", name: "경영관리실", ips: ["192.168.1.140~149"], children: [
      { id: "mgmt-hr", name: "인사팀", ips: ["192.168.1.140~145"] },
      { id: "mgmt-fin", name: "재무팀", ips: ["192.168.1.146~149"] },
    ]},
    { id: "mkt", name: "전략마케팅실", ips: ["192.168.1.130~139"] },
    { id: "unassigned", name: "그룹 미지정", ips: ["192.168.1.200~255"] },
  ]},
];

const DEMO_USERS: UserRow[] = [
  { id: "u1", service: "ChatGPT", group: "사업수행팀", groupId: "biz-exec", ip: "192.168.1.101", userName: "김민수", privacyPolicy: "정책 A", promptPolicy: "정책 A", excludeTime: "오후 12:00 ~ 오후 01:00", accessControlTime: "오후 06:00 ~ 오전 09:00", totalPrompt: 243, allowCount: 228, detectCount: 12, blockedCount: 3, maskCount: 8 },
  { id: "u2", service: "Claude", group: "QC팀", groupId: "biz-qc", ip: "192.168.1.102", userName: "이지은", privacyPolicy: "정책 B", promptPolicy: "정책 B", totalPrompt: 169, allowCount: 145, detectCount: 24, blockedCount: 12, maskCount: 16 },
  { id: "u3", service: "ChatGPT", group: "개발1팀", groupId: "rnd-dev1", ip: "192.168.1.110", userName: "박서준", privacyPolicy: "정책 A", promptPolicy: "정책 A", excludeTime: "오후 12:00 ~ 오후 01:00", totalPrompt: 496, allowCount: 488, detectCount: 7, blockedCount: 1, maskCount: 4 },
  { id: "u4", service: "Gemini", group: "개발2팀", groupId: "rnd-dev2", ip: "192.168.1.115", userName: "최유라", privacyPolicy: "정책 B", promptPolicy: "정책 B", totalPrompt: 124, allowCount: 104, detectCount: 20, blockedCount: 8, maskCount: 12 },
  { id: "u5", service: "ChatGPT", group: "영업팀", groupId: "biz-sales", ip: "192.168.1.120", userName: "정하늘", privacyPolicy: "정책 A", promptPolicy: "정책 A", accessControlTime: "오후 10:00 ~ 오전 08:00", totalPrompt: 80, allowCount: 78, detectCount: 2, blockedCount: 0, maskCount: 1 },
  { id: "u6", service: "Copilot", group: "전략마케팅실", groupId: "mkt", ip: "192.168.1.130", userName: "박지성", privacyPolicy: "정책 A", promptPolicy: "정책 A", totalPrompt: 65, allowCount: 58, detectCount: 5, blockedCount: 2, maskCount: 3 },
  { id: "u7", service: "Claude", group: "인사팀", groupId: "mgmt-hr", ip: "192.168.1.140", userName: "이민정", privacyPolicy: "정책 B", promptPolicy: "정책 B", totalPrompt: 38, allowCount: 28, detectCount: 10, blockedCount: 5, maskCount: 7 },
  { id: "u8", service: "ChatGPT", group: "그룹 미지정", groupId: "unassigned", ip: "192.168.1.201", userName: "-", privacyPolicy: "정책 A", promptPolicy: "정책 A", totalPrompt: 52, allowCount: 46, detectCount: 5, blockedCount: 3, maskCount: 2 },
  { id: "u9", service: "Gemini", group: "그룹 미지정", groupId: "unassigned", ip: "192.168.1.215", userName: "-", privacyPolicy: "정책 B", promptPolicy: "정책 B", totalPrompt: 28, allowCount: 22, detectCount: 4, blockedCount: 2, maskCount: 3 },
];

function collectIds(node: OrgNode): string[] {
  const ids = [node.id];
  if (node.children) node.children.forEach((c) => ids.push(...collectIds(c)));
  return ids;
}

function findNode(nodes: OrgNode[], id: string): OrgNode | null {
  for (const n of nodes) {
    if (n.id === id) return n;
    if (n.children) { const f = findNode(n.children, id); if (f) return f; }
  }
  return null;
}

function OrgTree({ nodes, selectedId, onSelect, depth = 0 }: {
  nodes: OrgNode[]; selectedId: string | null; onSelect: (id: string) => void; depth?: number;
}) {
  return <>{nodes.map((n) => <OrgTreeNode key={n.id} node={n} selectedId={selectedId} onSelect={onSelect} depth={depth} />)}</>;
}

function OrgTreeNode({ node, selectedId, onSelect, depth }: {
  node: OrgNode; selectedId: string | null; onSelect: (id: string) => void; depth: number;
}) {
  const [expanded, setExpanded] = useState(depth < 2);
  const [tipPos, setTipPos] = useState<{ x: number; y: number } | null>(null);
  const hasChildren = node.children && node.children.length > 0;
  const isSelected = selectedId === node.id;
  const hasIps = !!(node.ips && node.ips.length > 0);

  return (
    <div>
      <div
        style={{
          display: "flex", alignItems: "center", gap: 6, padding: "6px 8px", paddingLeft: depth * 14 + 8,
          cursor: "pointer", borderRadius: 6, transition: "background .15s",
          background: isSelected ? "var(--or-lt, #fef3ec)" : undefined,
          borderLeft: isSelected ? "2px solid var(--or)" : "2px solid transparent",
          position: "relative",
        }}
        onMouseEnter={(e) => {
          if (!isSelected) e.currentTarget.style.background = "var(--g50)";
          if (hasIps) { const r = e.currentTarget.getBoundingClientRect(); setTipPos({ x: r.right + 8, y: r.top + r.height / 2 }); }
        }}
        onMouseLeave={(e) => { if (!isSelected) e.currentTarget.style.background = ""; setTipPos(null); }}
        onClick={() => { onSelect(node.id); if (hasChildren) setExpanded(!expanded); }}
      >
        {tipPos && hasIps && (
          <span style={{ position: "fixed", top: tipPos.y, left: tipPos.x, transform: "translateY(-50%)", background: "#1f2937", color: "#fff", fontSize: 11.5, padding: "8px 12px", borderRadius: 6, zIndex: 9999, boxShadow: "0 4px 14px rgba(0,0,0,.25)", pointerEvents: "none", minWidth: 160 }}>
            <div style={{ fontSize: 10.5, fontWeight: 700, color: "#9ca3af", marginBottom: 4, letterSpacing: 0.3 }}>{node.name} · IP 대역 {node.ips!.length}건</div>
            <div style={{ display: "flex", flexDirection: "column", gap: 2, fontFamily: "monospace" }}>
              {node.ips!.map((ip, i) => <span key={i}>· {ip}</span>)}
            </div>
          </span>
        )}
        {hasChildren ? (
          expanded ? <ChevronDown style={{ width: 12, height: 12, color: "var(--g400)", flexShrink: 0 }} /> : <ChevronRight style={{ width: 12, height: 12, color: "var(--g400)", flexShrink: 0 }} />
        ) : <span style={{ width: 12, flexShrink: 0 }} />}
        {expanded && hasChildren ? (
          <FolderOpen style={{ width: 15, height: 15, flexShrink: 0, color: "#f59e0b" }} />
        ) : (
          <Folder style={{ width: 15, height: 15, flexShrink: 0, color: "#f59e0b" }} />
        )}
        <div style={{ display: "flex", flexDirection: "column", minWidth: 0, flex: 1, lineHeight: 1.2 }}>
          <span style={{ fontSize: 12.5, fontWeight: isSelected ? 600 : 500, color: isSelected ? "var(--or)" : "var(--g800)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{node.name}</span>
          {displayIps(node.ips) && <span style={{ fontSize: 10, color: "var(--g400)", fontFamily: "monospace", marginTop: 2, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{displayIps(node.ips)}</span>}
        </div>
      </div>
      {expanded && hasChildren && (
        <OrgTree nodes={node.children!} selectedId={selectedId} onSelect={onSelect} depth={depth + 1} />
      )}
    </div>
  );
}

/* ── Policy config modal tabs ── */
const POLICY_TABS = ["AI 서비스 정책", "개인/민감정보 정책"] as const;
const POLICY_OPTIONS: Record<string, string[]> = {
  "AI 서비스 정책": ["정책 A", "정책 B", "정책 C"],
  "개인/민감정보 정책": ["정책 A", "정책 B", "정책 C"],
};

/* AI 서비스별 커튼 데모 데이터 */
const SVC_DETAIL: Record<string, { svc: string; total: number; allow: number; detect: number; block: number; mask: number }[]> = {
  u1: [{ svc: "ChatGPT", total: 198, allow: 186, detect: 10, block: 2, mask: 6 }, { svc: "Claude", total: 45, allow: 42, detect: 2, block: 1, mask: 2 }],
  u2: [{ svc: "Claude", total: 120, allow: 104, detect: 18, block: 8, mask: 12 }, { svc: "Gemini", total: 49, allow: 41, detect: 6, block: 4, mask: 4 }],
  u3: [{ svc: "ChatGPT", total: 380, allow: 374, detect: 5, block: 1, mask: 3 }, { svc: "Copilot", total: 116, allow: 114, detect: 2, block: 0, mask: 1 }],
  u4: [{ svc: "Gemini", total: 124, allow: 104, detect: 20, block: 8, mask: 12 }],
  u5: [{ svc: "ChatGPT", total: 80, allow: 78, detect: 2, block: 0, mask: 1 }],
  u6: [{ svc: "Copilot", total: 65, allow: 58, detect: 5, block: 2, mask: 3 }],
  u7: [{ svc: "Claude", total: 38, allow: 28, detect: 10, block: 5, mask: 7 }],
  u8: [{ svc: "ChatGPT", total: 52, allow: 46, detect: 5, block: 3, mask: 2 }],
  u9: [{ svc: "Gemini", total: 28, allow: 22, detect: 4, block: 2, mask: 3 }],
};

export default function IntegratedMonitoringPage() {
  const [selectedOrg, setSelectedOrg] = useState<string | null>(null);
  const [selectedService, setSelectedService] = useState("전체");
  const [selectedUser, setSelectedUser] = useState<UserRow | null>(null);
  const [expandedUser, setExpandedUser] = useState<string | null>(null);
  const [policyModal, setPolicyModal] = useState(false);
  const [policyTarget, setPolicyTarget] = useState<"group" | "user">("group");
  const [promptType, setPromptType] = useState("전체");
  const [dateFrom, setDateFrom] = useState("2026-04-01");
  const [dateTo, setDateTo] = useState("2026-04-15");
  const [excludeTimeOn, setExcludeTimeOn] = useState(false);
  const [accessTimeOn, setAccessTimeOn] = useState(false);
  const ALL_DAYS = ["월","화","수","목","금","토","일"];
  const [excludeDays, setExcludeDays] = useState<Set<string>>(new Set(ALL_DAYS));
  const [accessDays, setAccessDays] = useState<Set<string>>(new Set(ALL_DAYS));
  const toggleDay = (set: Set<string>, setter: (s: Set<string>) => void, day: string) => {
    const next = new Set(set);
    if (day === "매일") { setter(next.size === 7 ? new Set() : new Set(ALL_DAYS)); return; }
    if (next.has(day)) next.delete(day); else next.add(day);
    setter(next);
  };
  const [policyTab, setPolicyTab] = useState<string>(POLICY_TABS[0]);
  const [policyValues, setPolicyValues] = useState<Record<string, string>>({
    "개인/민감정보 정책": "정책 A",
    "AI 서비스 정책": "",
  });

  const filteredUsers = DEMO_USERS.filter((u) => {
    let match = true;
    if (selectedOrg) {
      const node = findNode(ORG_TREE, selectedOrg);
      if (node) {
        const ids = new Set(collectIds(node));
        match = ids.has(u.groupId);
      }
    }
    if (selectedService !== "전체") {
      match = match && u.service === selectedService;
    }
    return match;
  });

  const selectedOrgName = selectedOrg ? findNode(ORG_TREE, selectedOrg)?.name : null;

  return (
    <div className="ml-[210px]">
      <div className="p-6">
        {/* Header */}
        <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 20 }}>
          <div>
            <h1 style={{ fontSize: 19, fontWeight: 700, color: "var(--g800)", marginBottom: 4 }}>통합 모니터링</h1>
            <p style={{ fontSize: 13, color: "var(--g500)", margin: 0 }}>그룹/사용자별 AI 서비스 현황 및 적용 정책을 통합 모니터링합니다.</p>
          </div>
          <nav className="text-[12px] text-[var(--g400)] flex items-center gap-1 shrink-0 mt-1">
            홈 <span style={{ color: "var(--g300)" }}>›</span> 모니터링 <span style={{ color: "var(--g300)" }}>›</span>
            <span style={{ color: "var(--g700)", fontWeight: 600 }}>통합 모니터링</span>
          </nav>
        </div>

        {/* 3-column layout */}
        <div style={{ display: "flex", gap: 16, height: "calc(100vh - 220px)" }}>

          {/* Left: 그룹도 (240px) */}
          <div style={{ width: 240, flexShrink: 0, display: "flex", flexDirection: "column", ...card }}>
            <div style={secHdr}>
              <span style={{ ...secTitle, display: "inline-flex", alignItems: "center" }}>그룹도<InfoTip text="IP 대역 등 범위 기반으로 정책 적용 그룹을 설정합니다." /></span>
              {selectedOrg && (
                <button onClick={() => { setPolicyTarget("group"); setPolicyModal(true); }} title="그룹 별 처리 설정"
                  style={{ width: 28, height: 28, borderRadius: 6, display: "flex", alignItems: "center", justifyContent: "center", background: "var(--g800)", color: "#fff", border: "none", cursor: "pointer" }}>
                  <Settings style={{ width: 14, height: 14 }} />
                </button>
              )}
            </div>
            <div style={{ flex: 1, overflowY: "auto", padding: "8px 6px" }}>
              <OrgTree nodes={ORG_TREE} selectedId={selectedOrg} onSelect={(id) => { setSelectedOrg(id); setSelectedUser(null); }} />
            </div>
          </div>

          {/* Middle: 사용자 목록 (flex:1) */}
          <div style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column", ...card }}>
            <div style={secHdr}>
              <span style={{ ...secTitle, display: "inline-flex", alignItems: "center" }}>사용자 목록<InfoTip text="특정 사용자, 단말 또는 IP등 개별 대상에 대해 정책을 설정합니다." /></span>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                {/* 프롬프트 유형 필터 */}
                <div style={{ display: "flex", gap: 2, background: "#fff", border: "1px solid var(--g200)", borderRadius: 6, padding: 2 }}>
                  {["전체","입력 프롬프트","출력 프롬프트"].map((t) => (
                    <button key={t} onClick={() => setPromptType(t)} style={{ padding: "3px 10px", borderRadius: 4, fontSize: 11, fontWeight: promptType === t ? 600 : 500, background: promptType === t ? "#1f2937" : "transparent", color: promptType === t ? "#fff" : "var(--g500)", border: "none", cursor: "pointer", transition: "all .15s", whiteSpace: "nowrap" }}>{t}</button>
                  ))}
                </div>
                <input type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)}
                  style={{ height: 28, padding: "0 8px", fontSize: 12, border: "1px solid var(--g300)", borderRadius: 4, background: "#fff", color: "var(--g700)" }} />
                <span style={{ fontSize: 12, color: "var(--g400)" }}>~</span>
                <input type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)}
                  style={{ height: 28, padding: "0 8px", fontSize: 12, border: "1px solid var(--g300)", borderRadius: 4, background: "#fff", color: "var(--g700)" }} />
                <button onClick={() => setSelectedUser(null)} style={{
                  display: "flex", alignItems: "center", gap: 4, padding: "0 8px", height: 28, borderRadius: 4,
                  background: "var(--g100)", border: "1px solid var(--g200)", fontSize: 11, color: "var(--g500)", cursor: "pointer",
                }}>
                  <RefreshCw style={{ width: 12, height: 12 }} /> 새로고침
                </button>
              </div>
            </div>


            {/* Table */}
            <div style={{ flex: 1, overflowY: "auto" }}>
              <table style={{ width: "100%", borderCollapse: "collapse" }}>
                <thead>
                  <tr style={{ background: "var(--g50)", position: "sticky", top: 0, zIndex: 1 }}>
                    <th style={thS}>IP</th>
                    <th style={thS}>사용자 명</th>
                    <th style={thS}>소속 그룹</th>
                    <th style={thS}>AI 서비스 정책</th>
                    <th style={thS}>개인/민감정보 정책</th>
                    <th style={thS}>총 프롬프트 처리 수</th>
                    <th style={thS}>개인정보 검출 수</th>
                    <th style={thS}>최근 처리 일시</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredUsers.map((u) => {
                    const isActive = selectedUser?.id === u.id;
                    const isExpanded = expandedUser === u.id;
                    const details = SVC_DETAIL[u.id] || [];
                    return (
                      <React.Fragment key={u.id}>
                        <tr
                          style={{
                            cursor: "pointer",
                            background: isActive ? "var(--g100)" : undefined,
                            transition: "background .15s",
                          }}
                          onMouseEnter={(e) => { if (!isActive) e.currentTarget.style.background = "var(--g50)"; }}
                          onMouseLeave={(e) => { if (!isActive) e.currentTarget.style.background = ""; }}
                          onClick={() => {
                            setSelectedUser(u);
                            setExpandedUser(isExpanded ? null : u.id);
                          }}
                        >
                          <td style={{ ...tdS, fontFamily: "monospace", fontSize: 12.5, color: "var(--g600)" }}>
                            <span style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
                              <span style={{ fontSize: 9, color: "var(--g400)", transition: "transform .2s", transform: isExpanded ? "rotate(90deg)" : "rotate(0deg)" }}>▶</span>
                              {u.ip}
                            </span>
                          </td>
                          <td style={{ ...tdS, fontWeight: 600, color: "var(--g800)" }}>{u.userName}</td>
                          <td style={{ ...tdS, color: "var(--g700)" }}>{u.group}</td>
                          <td style={{ ...tdS, color: "var(--g500)" }}>{u.privacyPolicy === "정책 A" ? "정책 A" : "정책 B"}</td>
                          <td style={{ ...tdS, color: "var(--g500)" }}>{u.privacyPolicy}</td>
                          <td style={{ ...tdS, fontWeight: 700, color: "var(--g800)" }}>{u.totalPrompt}</td>
                          <td style={{ ...tdS, fontWeight: 600, color: "#6366f1" }}>{u.detectCount}</td>
                          <td style={{ ...tdS, color: "var(--g500)", whiteSpace: "nowrap", fontSize: 12 }}>2026-04-14 {10 + parseInt(u.id.slice(1))}:{String(parseInt(u.id.slice(1)) * 7 % 60).padStart(2, "0")}</td>
                        </tr>
                        {/* 커튼: AI 서비스별 상세 */}
                        {isExpanded && details.length > 0 && (
                          <tr>
                            <td colSpan={10} style={{ padding: 0, borderBottom: "2px solid var(--g200)" }}>
                              <table style={{ width: "100%", borderCollapse: "collapse", background: "#fafbfc" }}>
                                <thead>
                                  <tr style={{ background: "#eef2ff" }}>
                                    {["AI 서비스","총 프롬프트 처리 수","개인정보 검출 프롬프트 수","허용 프롬프트 수","차단 프롬프트 수",...(promptType !== "출력 프롬프트" ? ["마스킹 처리 수"] : [])].map(h => (
                                      <th key={h} style={{ padding: "7px 10px", fontSize: 11, fontWeight: 600, color: "#4338ca", textAlign: "center", borderBottom: "1px solid #c7d2fe", whiteSpace: "nowrap" }}>{h}</th>
                                    ))}
                                  </tr>
                                </thead>
                                <tbody>
                                  {details.map(d => (
                                    <tr key={d.svc} style={{ background: "#fff" }}>
                                      <td style={{ padding: "7px 10px", textAlign: "center", fontSize: 12, fontWeight: 600, color: "var(--g700)", borderBottom: "1px solid var(--g100)" }}><SvcBadge name={d.svc} /></td>
                                      <td style={{ padding: "7px 10px", textAlign: "center", fontSize: 12, fontWeight: 700, color: "var(--g800)", borderBottom: "1px solid var(--g100)" }}>{d.total}</td>
                                      <td style={{ padding: "7px 10px", textAlign: "center", fontSize: 12, fontWeight: 600, color: "#6366f1", borderBottom: "1px solid var(--g100)" }}>{d.detect}</td>
                                      <td style={{ padding: "7px 10px", textAlign: "center", fontSize: 12, fontWeight: 600, color: "#16a34a", borderBottom: "1px solid var(--g100)" }}>{d.allow}</td>
                                      <td style={{ padding: "7px 10px", textAlign: "center", fontSize: 12, fontWeight: 600, color: "#dc2626", borderBottom: "1px solid var(--g100)" }}>{d.block}</td>
                                      {promptType !== "출력 프롬프트" && <td style={{ padding: "7px 10px", textAlign: "center", fontSize: 12, fontWeight: 600, color: "#d97706", borderBottom: "1px solid var(--g100)" }}>{d.mask}</td>}
                                    </tr>
                                  ))}
                                </tbody>
                              </table>
                            </td>
                          </tr>
                        )}
                      </React.Fragment>
                    );
                  })}
                  {filteredUsers.length === 0 && (
                    <tr><td colSpan={10} style={{ ...tdS, padding: "40px 12px", color: "var(--g400)" }}>해당 조건에 맞는 사용자가 없습니다.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Right: 사용자 상세 (380px) */}
          <div style={{ width: 380, flexShrink: 0, display: "flex", flexDirection: "column", ...card }}>
            <div style={secHdr}>
              <span style={secTitle}>사용자 상세</span>
              {selectedUser && (
                <button onClick={() => { setPolicyTarget("user"); setPolicyModal(true); }} title="개별 처리 설정"
                  style={{ width: 28, height: 28, borderRadius: 6, display: "flex", alignItems: "center", justifyContent: "center", background: "var(--or)", color: "#fff", border: "none", cursor: "pointer" }}>
                  <Settings style={{ width: 14, height: 14 }} />
                </button>
              )}
            </div>
            {selectedUser ? (
              <div style={{ flex: 1, overflowY: "auto", padding: 18, display: "flex", flexDirection: "column", gap: 16 }}>
                {/* User info card */}
                <div style={{ background: "var(--g50)", border: "1px solid var(--g200)", borderRadius: 8, padding: 16 }}>
                  <div style={{ marginBottom: 12 }}>
                    <div style={{ fontSize: 15, fontWeight: 700, color: "var(--g800)", fontFamily: "monospace" }}>{selectedUser.ip}</div>
                    <div style={{ fontSize: 12, color: "var(--g400)" }}>{selectedUser.userName || "-"}</div>
                  </div>
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
                    <div>
                      <div style={{ fontSize: 11, color: "var(--g400)", marginBottom: 2 }}>소속 그룹</div>
                      <div style={{ fontSize: 13, color: "var(--g700)" }}>{selectedUser.group}</div>
                    </div>
                    <div>
                      <div style={{ fontSize: 11, color: "var(--g400)", marginBottom: 2 }}>AI 서비스</div>
                      <div style={{ fontSize: 13, color: "var(--g700)" }}>{selectedUser.service}</div>
                    </div>
                  </div>
                </div>

                {/* Applied policies */}
                <div>
                  <div style={{ fontSize: 12, fontWeight: 700, color: "var(--g500)", textTransform: "uppercase", letterSpacing: 0.4, marginBottom: 8 }}>적용 정책</div>
                  <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                    <div style={{ background: "var(--g50)", borderRadius: 6, border: "1px solid var(--g100)", overflow: "hidden" }}>
                      <div style={{ display: "flex", justifyContent: "space-between", padding: "8px 12px" }}>
                        <span style={{ fontSize: 12, color: "var(--g500)" }}>AI 서비스 정책</span>
                        <span style={{ fontSize: 12, fontWeight: 600, color: "var(--g700)" }}>{selectedUser.privacyPolicy === "정책 A" ? "정책 A" : "정책 B"}</span>
                      </div>
                      <div style={{ display: "flex", justifyContent: "space-between", padding: "5px 12px", borderTop: "1px dashed var(--g200)" }}>
                        <span style={{ fontSize: 11, color: "var(--g400)" }}>검사 제외 시간</span>
                        <span style={{ fontSize: 11, fontWeight: 500, color: selectedUser.excludeTime ? "var(--g700)" : "var(--g400)" }}>{selectedUser.excludeTime || "미설정"}</span>
                      </div>
                      <div style={{ display: "flex", justifyContent: "space-between", padding: "5px 12px 8px", borderTop: "1px dashed var(--g200)" }}>
                        <span style={{ fontSize: 11, color: "var(--g400)" }}>접근 제어 시간</span>
                        <span style={{ fontSize: 11, fontWeight: 500, color: selectedUser.accessControlTime ? "var(--g700)" : "var(--g400)" }}>{selectedUser.accessControlTime || "미설정"}</span>
                      </div>
                    </div>
                    <div style={{ display: "flex", justifyContent: "space-between", padding: "8px 12px", background: "var(--g50)", borderRadius: 6, border: "1px solid var(--g100)" }}>
                      <span style={{ fontSize: 12, color: "var(--g500)" }}>개인/민감정보 정책</span>
                      <span style={{ fontSize: 12, fontWeight: 600, color: "var(--g700)" }}>{selectedUser.privacyPolicy}</span>
                    </div>
                  </div>
                </div>

                {/* Stats — AI 서비스별 테이블 */}
                <div>
                  <div style={{ fontSize: 12, fontWeight: 700, color: "var(--g500)", textTransform: "uppercase", letterSpacing: 0.4, marginBottom: 8 }}>AI 서비스별 처리 현황</div>
                  <div style={{ border: "1px solid var(--g200)", borderRadius: 6, overflow: "hidden" }}>
                    <table style={{ width: "100%", borderCollapse: "collapse" }}>
                      <thead>
                        <tr style={{ background: "var(--g50)" }}>
                          {["AI 서비스 명","처리","검출","허용","차단",...(promptType !== "출력 프롬프트" ? ["마스킹"] : [])].map(h => (
                            <th key={h} style={{ padding: "8px 6px", fontWeight: 600, fontSize: 11, color: "var(--g600)", textAlign: "center", borderBottom: "1px solid var(--g200)", whiteSpace: "nowrap" }}>{h}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {(SVC_DETAIL[selectedUser.id] || []).map(d => (
                          <tr key={d.svc}>
                            <td style={{ padding: "8px 6px", textAlign: "center", fontSize: 12, fontWeight: 600, color: "var(--g700)", borderBottom: "1px solid var(--g100)" }}>{d.svc}</td>
                            <td style={{ padding: "8px 6px", textAlign: "center", fontSize: 12, fontWeight: 700, color: "var(--g800)", borderBottom: "1px solid var(--g100)" }}>{d.total}</td>
                            <td style={{ padding: "8px 6px", textAlign: "center", fontSize: 12, fontWeight: 600, color: "#6366f1", borderBottom: "1px solid var(--g100)" }}>{d.detect}</td>
                            <td style={{ padding: "8px 6px", textAlign: "center", fontSize: 12, fontWeight: 600, color: "#16a34a", borderBottom: "1px solid var(--g100)" }}>{d.allow}</td>
                            <td style={{ padding: "8px 6px", textAlign: "center", fontSize: 12, fontWeight: 600, color: "#dc2626", borderBottom: "1px solid var(--g100)" }}>{d.block}</td>
                            {promptType !== "출력 프롬프트" && <td style={{ padding: "8px 6px", textAlign: "center", fontSize: 12, fontWeight: 600, color: "#d97706", borderBottom: "1px solid var(--g100)" }}>{d.mask}</td>}
                          </tr>
                        ))}
                        <tr style={{ background: "var(--g50)" }}>
                          <td style={{ padding: "8px 6px", textAlign: "center", fontSize: 12, fontWeight: 700, color: "var(--g600)" }}>합계</td>
                          <td style={{ padding: "8px 6px", textAlign: "center", fontSize: 12, fontWeight: 700, color: "var(--g800)" }}>{selectedUser.totalPrompt}</td>
                          <td style={{ padding: "8px 6px", textAlign: "center", fontSize: 12, fontWeight: 700, color: "#6366f1" }}>{selectedUser.detectCount}</td>
                          <td style={{ padding: "8px 6px", textAlign: "center", fontSize: 12, fontWeight: 700, color: "#16a34a" }}>{selectedUser.allowCount}</td>
                          <td style={{ padding: "8px 6px", textAlign: "center", fontSize: 12, fontWeight: 700, color: "#dc2626" }}>{selectedUser.blockedCount}</td>
                          {promptType !== "출력 프롬프트" && <td style={{ padding: "8px 6px", textAlign: "center", fontSize: 12, fontWeight: 700, color: "#d97706" }}>{selectedUser.maskCount}</td>}
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* 보고서 다운로드 */}
                <div style={{ paddingTop: 4 }}>
                  <button style={{ width: "100%", height: 36, display: "flex", alignItems: "center", justifyContent: "center", gap: 6, borderRadius: 6, border: "1px solid var(--g300)", background: "#fff", fontSize: 13, fontWeight: 500, color: "var(--g600)", cursor: "pointer" }}
                    onClick={() => downloadUserReport(selectedUser, dateFrom, dateTo)}>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
                    보고서 다운로드
                  </button>
                </div>
              </div>
            ) : (
              <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", flexDirection: "column", gap: 8 }}>
                <div style={{ width: 48, height: 48, borderRadius: "50%", background: "var(--g100)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <span style={{ fontSize: 20, color: "var(--g300)" }}>?</span>
                </div>
                <span style={{ fontSize: 13, color: "var(--g400)" }}>사용자를 선택하세요</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Policy config modal */}
      {policyModal && (
        <div style={modalOverlay} onClick={() => setPolicyModal(false)}>
          <div style={{ ...modalBox, width: 820 }} onClick={(e) => e.stopPropagation()}>
            {/* 헤더 */}
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "18px 24px", borderBottom: "1px solid var(--g200)" }}>
              <span style={{ fontSize: 17, fontWeight: 700, color: "var(--g800)" }}>
                처리 설정 — {policyTarget === "group" ? selectedOrgName || "그룹" : selectedUser ? `${selectedUser.userName}(${selectedUser.ip})` : "사용자"}
              </span>
              <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
                <span style={{ fontSize: 12, color: "var(--g400)" }}>최종 저장 일시 : 2026-03-27 09:12:34</span>
                <button onClick={() => setPolicyModal(false)} style={{ width: 28, height: 28, borderRadius: 6, display: "flex", alignItems: "center", justifyContent: "center", color: "var(--g400)", background: "none", border: "none", cursor: "pointer" }}>
                  <X style={{ width: 18, height: 18 }} />
                </button>
              </div>
            </div>

            {/* 본문: 좌측 탭 + 우측 콘텐츠 */}
            <div style={{ display: "flex", minHeight: 420 }}>
              {/* 좌측 세로 탭 */}
              <div style={{ width: 180, flexShrink: 0, borderRight: "1px solid var(--g200)", background: "var(--g50)", padding: "12px 8px", display: "flex", flexDirection: "column", gap: 2 }}>
                {POLICY_TABS.map((tab) => (
                  <button key={tab} onClick={() => setPolicyTab(tab)}
                    style={{
                      padding: "10px 14px", borderRadius: 6, border: "none", cursor: "pointer", fontSize: 13,
                      fontWeight: policyTab === tab ? 700 : 500, textAlign: "left", width: "100%",
                      background: policyTab === tab ? "#fff" : "none",
                      color: policyTab === tab ? "var(--or)" : "var(--g600)",
                      boxShadow: policyTab === tab ? "0 1px 4px rgba(0,0,0,.08)" : "none",
                      transition: "all .12s",
                    }}
                  >{tab}</button>
                ))}
              </div>

              {/* 우측 콘텐츠 */}
              <div style={{ flex: 1, padding: 24, display: "flex", flexDirection: "column", gap: 20 }}>
                {/* 정책 불러오기 카드 */}
                <div style={{ border: "1px solid var(--g200)", borderRadius: 8, overflow: "hidden" }}>
                  <div style={{ padding: "14px 18px", background: "var(--g50)", fontWeight: 700, fontSize: 14, color: "var(--g800)", borderBottom: "1px solid var(--g200)" }}>
                    {policyTab} 불러오기
                  </div>
                  <div style={{ padding: "18px 18px", display: "flex", alignItems: "center", gap: 12 }}>
                    <span style={{ fontSize: 13, color: "var(--g600)", fontWeight: 500, width: 70, flexShrink: 0 }}>정책 선택</span>
                    <select
                      value={policyValues[policyTab]}
                      onChange={(e) => setPolicyValues({ ...policyValues, [policyTab]: e.target.value })}
                      style={{ ...selectS, flex: 1 }}
                    >
                      <option value="">선택하세요</option>
                      {(POLICY_OPTIONS[policyTab] || []).map((opt) => (
                        <option key={opt}>{opt}</option>
                      ))}
                    </select>
                    <button style={{ width: 36, height: 32, borderRadius: 6, border: "1px solid var(--g300)", background: "#fff", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", color: "var(--g500)" }}>
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/></svg>
                    </button>
                  </div>
                </div>

                {/* 검사 제외 시간 설정 카드 — AI 서비스 정책만 */}
                {policyTab === "AI 서비스 정책" && <div style={{ border: "1px solid var(--g200)", borderRadius: 8, overflow: "hidden" }}>
                  <div style={{ padding: "14px 18px", background: "var(--g50)", display: "flex", alignItems: "center", justifyContent: "space-between", borderBottom: "1px solid var(--g200)" }}>
                    <span style={{ fontWeight: 700, fontSize: 14, color: "var(--g800)" }}>검사 제외 시간 설정</span>
                    <span onClick={() => setExcludeTimeOn(!excludeTimeOn)} style={{ width: 36, height: 20, borderRadius: 10, background: excludeTimeOn ? "var(--or)" : "var(--g300)", position: "relative", display: "inline-block", cursor: "pointer", transition: "background .15s" }}>
                      <span style={{ width: 16, height: 16, borderRadius: "50%", background: "#fff", position: "absolute", top: 2, left: excludeTimeOn ? 18 : 2, boxShadow: "0 1px 3px rgba(0,0,0,.2)", transition: "left .15s" }} />
                    </span>
                  </div>
                  <div style={{ padding: "18px 18px", display: "flex", flexDirection: "column", gap: 16, opacity: excludeTimeOn ? 1 : 0.4, pointerEvents: excludeTimeOn ? "auto" : "none", transition: "opacity .15s" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                      <span style={{ fontSize: 13, color: "var(--g500)", width: 70, flexShrink: 0 }}>적용 요일</span>
                      <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                        {(["매일", ...ALL_DAYS]).map((d) => {
                          const active = d === "매일" ? excludeDays.size === 7 : excludeDays.has(d);
                          return (
                            <button key={d} type="button" onClick={() => toggleDay(excludeDays, setExcludeDays, d)}
                              style={{ minWidth: d === "매일" ? 44 : 30, height: 26, padding: "0 8px", fontSize: 12, fontWeight: active ? 600 : 500, borderRadius: 4, border: active ? "1px solid var(--or)" : "1px solid var(--g300)", background: active ? "var(--or)" : "#fff", color: active ? "#fff" : "var(--g600)", cursor: "pointer", transition: "all .12s" }}>
                              {d}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                      <span style={{ fontSize: 13, color: "var(--g500)", width: 70, flexShrink: 0 }}>시작 시간</span>
                      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                        <select style={{ ...selectS, width: 70 }}><option>오전</option><option>오후</option></select>
                        <input type="text" defaultValue="12:00" style={{ ...selectS, width: 80, textAlign: "center", border: "1px solid var(--g300)", borderRadius: 6 }} />
                      </div>
                      <span style={{ fontSize: 13, color: "var(--g400)" }}>부터</span>
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                      <span style={{ fontSize: 13, color: "var(--g500)", width: 70, flexShrink: 0 }}>종료 시간</span>
                      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                        <select style={{ ...selectS, width: 70 }}><option>오전</option><option>오후</option></select>
                        <input type="text" defaultValue="06:00" style={{ ...selectS, width: 80, textAlign: "center", border: "1px solid var(--g300)", borderRadius: 6 }} />
                      </div>
                      <span style={{ fontSize: 13, color: "var(--g400)" }}>까지 정책 미적용</span>
                    </div>
                    <p style={{ fontSize: 12.5, color: "var(--g400)", margin: 0 }}>{excludeTimeOn ? `설정된 ${excludeDays.size === 7 ? "매일" : Array.from(excludeDays).filter(d => ALL_DAYS.includes(d)).sort((a,b) => ALL_DAYS.indexOf(a) - ALL_DAYS.indexOf(b)).join("·") || "요일 없음"} 시간 동안 정책이 미적용됩니다.` : "미적용 시간이 설정되지 않았습니다."}</p>
                  </div>
                </div>}

                {/* 접근 제어 시간 설정 카드 — AI 서비스 정책만 */}
                {policyTab === "AI 서비스 정책" && <div style={{ border: "1px solid var(--g200)", borderRadius: 8, overflow: "hidden" }}>
                  <div style={{ padding: "14px 18px", background: "var(--g50)", display: "flex", alignItems: "center", justifyContent: "space-between", borderBottom: "1px solid var(--g200)" }}>
                    <span style={{ fontWeight: 700, fontSize: 14, color: "var(--g800)" }}>접근 제어 시간 설정</span>
                    <span onClick={() => setAccessTimeOn(!accessTimeOn)} style={{ width: 36, height: 20, borderRadius: 10, background: accessTimeOn ? "var(--or)" : "var(--g300)", position: "relative", display: "inline-block", cursor: "pointer", transition: "background .15s" }}>
                      <span style={{ width: 16, height: 16, borderRadius: "50%", background: "#fff", position: "absolute", top: 2, left: accessTimeOn ? 18 : 2, boxShadow: "0 1px 3px rgba(0,0,0,.2)", transition: "left .15s" }} />
                    </span>
                  </div>
                  <div style={{ padding: "18px 18px", display: "flex", flexDirection: "column", gap: 16, opacity: accessTimeOn ? 1 : 0.4, pointerEvents: accessTimeOn ? "auto" : "none", transition: "opacity .15s" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                      <span style={{ fontSize: 13, color: "var(--g500)", width: 70, flexShrink: 0 }}>적용 요일</span>
                      <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                        {(["매일", ...ALL_DAYS]).map((d) => {
                          const active = d === "매일" ? accessDays.size === 7 : accessDays.has(d);
                          return (
                            <button key={d} type="button" onClick={() => toggleDay(accessDays, setAccessDays, d)}
                              style={{ minWidth: d === "매일" ? 44 : 30, height: 26, padding: "0 8px", fontSize: 12, fontWeight: active ? 600 : 500, borderRadius: 4, border: active ? "1px solid var(--or)" : "1px solid var(--g300)", background: active ? "var(--or)" : "#fff", color: active ? "#fff" : "var(--g600)", cursor: "pointer", transition: "all .12s" }}>
                              {d}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                      <span style={{ fontSize: 13, color: "var(--g500)", width: 70, flexShrink: 0 }}>시작 시간</span>
                      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                        <select style={{ ...selectS, width: 70 }}><option>오전</option><option>오후</option></select>
                        <input type="text" defaultValue="09:00" style={{ ...selectS, width: 80, textAlign: "center", border: "1px solid var(--g300)", borderRadius: 6 }} />
                      </div>
                      <span style={{ fontSize: 13, color: "var(--g400)" }}>부터</span>
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                      <span style={{ fontSize: 13, color: "var(--g500)", width: 70, flexShrink: 0 }}>종료 시간</span>
                      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                        <select style={{ ...selectS, width: 70 }}><option>오전</option><option>오후</option></select>
                        <input type="text" defaultValue="06:00" style={{ ...selectS, width: 80, textAlign: "center", border: "1px solid var(--g300)", borderRadius: 6 }} />
                      </div>
                      <span style={{ fontSize: 13, color: "var(--g400)" }}>까지 접근 차단</span>
                    </div>
                    <p style={{ fontSize: 12.5, color: "var(--g400)", margin: 0 }}>{accessTimeOn ? `설정된 ${accessDays.size === 7 ? "매일" : Array.from(accessDays).filter(d => ALL_DAYS.includes(d)).sort((a,b) => ALL_DAYS.indexOf(a) - ALL_DAYS.indexOf(b)).join("·") || "요일 없음"} 시간 동안 AI 서비스 접근이 차단됩니다.` : "접근 제어 시간이 설정되지 않았습니다."}</p>
                  </div>
                </div>}
              </div>
            </div>

            {/* 하단 버튼 */}
            <div style={{ display: "flex", justifyContent: "flex-end", gap: 8, padding: "14px 24px", borderTop: "1px solid var(--g200)" }}>
              <button onClick={() => setPolicyModal(false)} style={{ padding: "8px 20px", borderRadius: 6, fontSize: 13.5, fontWeight: 500, border: "1px solid var(--g300)", color: "var(--g600)", background: "#fff", cursor: "pointer" }}>취소</button>
              <button onClick={() => setPolicyModal(false)} style={{ padding: "8px 20px", borderRadius: 6, fontSize: 13.5, fontWeight: 600, border: "none", color: "#fff", background: "var(--or)", cursor: "pointer", display: "flex", alignItems: "center", gap: 5 }}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M20 6L9 17l-5-5"/></svg>
                저장
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
