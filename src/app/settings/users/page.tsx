"use client";

import { useState, type CSSProperties } from "react";
import {
  ChevronRight, ChevronDown, Folder, FolderOpen, RefreshCw,
  Search, Plus, Edit3, Trash2, Eye, X, ShieldCheck, Info,
} from "lucide-react";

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

/* ── 공용 스타일 ── */
const card: CSSProperties = { background: "#fff", border: "1px solid var(--g200)", borderRadius: 8, overflow: "hidden" };
const thS: CSSProperties = { padding: "9px 12px", fontWeight: 600, fontSize: 12, textAlign: "center", borderBottom: "1px solid var(--g200)", whiteSpace: "nowrap", color: "var(--g600)" };
const tdS: CSSProperties = { padding: "9px 12px", textAlign: "center", borderBottom: "1px solid var(--g100)", fontSize: 13 };
const modalOverlay: CSSProperties = { position: "fixed", inset: 0, zIndex: 300, background: "rgba(0,0,0,.45)", display: "flex", alignItems: "center", justifyContent: "center" };
const modalBox: CSSProperties = { background: "#fff", borderRadius: 10, width: 520, maxWidth: "96vw", maxHeight: "90vh", overflowY: "auto", boxShadow: "0 20px 60px rgba(0,0,0,.22)" };
const inputS: CSSProperties = { width: "100%", height: 36, border: "1px solid var(--g300)", borderRadius: 6, padding: "0 12px", fontSize: 13, outline: "none", color: "var(--g800)", background: "#fff", boxSizing: "border-box" };
const labelS: CSSProperties = { display: "block", fontSize: 13, fontWeight: 600, color: "var(--g700)", marginBottom: 6 };

/* ── 조직도 데이터 ── */
interface OrgNode { id: string; name: string; ips?: string[]; children?: OrgNode[]; }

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

function displayIps(ips: string[] | undefined): string | null {
  if (!ips || ips.length === 0) return null;
  return ips.length > 1 ? `${ips[0]} 외 ${ips.length - 1}` : ips[0];
}

/* ── 사용자 데이터 ── */
interface UserRow {
  id: string;
  loginId: string;
  userName: string;
  group: string;
  groupId: string;
  email: string;
  ip: string;
  certInstalled: boolean;
}

const DEMO_USERS: UserRow[] = [
  { id: "u1", loginId: "minsu.kim", userName: "김민수", group: "사업수행팀", groupId: "biz-exec", email: "minsu.kim@company.com", ip: "192.168.1.101", certInstalled: true },
  { id: "u2", loginId: "jieun.lee", userName: "이지은", group: "QC팀", groupId: "biz-qc", email: "jieun.lee@company.com", ip: "192.168.1.102", certInstalled: true },
  { id: "u3", loginId: "sjpark", userName: "박서준", group: "개발1팀", groupId: "rnd-dev1", email: "sjpark@company.com", ip: "192.168.1.110", certInstalled: false },
  { id: "u4", loginId: "yura.choi", userName: "최유라", group: "개발2팀", groupId: "rnd-dev2", email: "yura.choi@company.com", ip: "192.168.1.115", certInstalled: true },
  { id: "u5", loginId: "sky.jung", userName: "정하늘", group: "영업팀", groupId: "biz-sales", email: "sky.jung@company.com", ip: "192.168.1.120", certInstalled: true },
  { id: "u6", loginId: "mkt.park", userName: "박지성", group: "전략마케팅실", groupId: "mkt", email: "mkt.park@company.com", ip: "192.168.1.130", certInstalled: false },
  { id: "u7", loginId: "hr.lee", userName: "이민정", group: "인사팀", groupId: "mgmt-hr", email: "hr.lee@company.com", ip: "192.168.1.140", certInstalled: true },
  { id: "u8", loginId: "unassigned01", userName: "-", group: "그룹 미지정", groupId: "unassigned", email: "", ip: "192.168.1.200", certInstalled: false },
];

/* ── 조직도 헬퍼 ── */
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

/* ── OrgTree 컴포넌트 ── */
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
  const hasMultipleIps = !!(node.ips && node.ips.length > 0);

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
          if (hasMultipleIps) { const r = e.currentTarget.getBoundingClientRect(); setTipPos({ x: r.right + 8, y: r.top + r.height / 2 }); }
        }}
        onMouseLeave={(e) => { if (!isSelected) e.currentTarget.style.background = ""; setTipPos(null); }}
        onClick={() => { onSelect(node.id); if (hasChildren) setExpanded(!expanded); }}
      >
        {tipPos && hasMultipleIps && (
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
          {displayIps(node.ips) && (
            <span style={{ fontSize: 10, color: "var(--g400)", fontFamily: "monospace", marginTop: 2, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{displayIps(node.ips)}</span>
          )}
        </div>
      </div>
      {expanded && hasChildren && (
        <OrgTree nodes={node.children!} selectedId={selectedId} onSelect={onSelect} depth={depth + 1} />
      )}
    </div>
  );
}

/* ── Main Page ── */
export default function UsersPage() {
  const [selectedOrg, setSelectedOrg] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [checked, setChecked] = useState<Set<string>>(new Set());

  /* 드롭다운 */
  const [orgDropdown, setOrgDropdown] = useState(false);
  const [userDropdown, setUserDropdown] = useState(false);

  /* 그룹 등록 모달 */
  const [showOrgRegister, setShowOrgRegister] = useState(false);
  const [orgEditMode, setOrgEditMode] = useState(false);

  const openOrgEdit = () => {
    if (!selectedOrg) { alert("수정할 그룹을 선택하세요."); return; }
    const node = findNode(ORG_TREE, selectedOrg);
    if (!node) return;
    setOrgForm({
      code: node.id,
      name: node.name,
      parentGroup: "",
      ipRanges: (node.ips || []).length > 0
        ? (node.ips || []).map((r) => { const [s, e] = r.split("~"); return { start: s ?? "", end: e ?? "" }; })
        : [{ start: "", end: "" }],
      groupAdmin: "",
    });
    setCodeCheck("none");
    setNameCheck("none");
    setOrgEditMode(true);
    setShowOrgRegister(true);
  };
  const openOrgRegister = () => {
    setOrgForm({ code: "", name: "", parentGroup: "", ipRanges: [{ start: "", end: "" }], groupAdmin: "" });
    setCodeCheck("none");
    setNameCheck("none");
    setOrgEditMode(false);
    setShowOrgRegister(true);
  };
  const [orgForm, setOrgForm] = useState<{ code: string; name: string; parentGroup: string; ipRanges: { start: string; end: string }[]; groupAdmin: string }>({
    code: "",
    name: "",
    parentGroup: "",
    ipRanges: [{ start: "", end: "" }],
    groupAdmin: "",
  });
  const [codeCheck, setCodeCheck] = useState<"none" | "valid" | "duplicate">("none");
  const [nameCheck, setNameCheck] = useState<"none" | "valid" | "duplicate">("none");
  const [ipCheck, setIpCheck] = useState<"none" | "valid" | "duplicate">("none");

  const checkIpDuplicate = () => {
    const value = userForm.ip.trim();
    if (!value) { alert("IP 주소를 입력하세요."); return; }
    const dup = DEMO_USERS.some((u) => u.ip === value);
    setIpCheck(dup ? "duplicate" : "valid");
  };

  const flattenOrg = (nodes: OrgNode[]): OrgNode[] => nodes.flatMap((n) => [n, ...flattenOrg(n.children || [])]);
  const checkDuplicate = (field: "code" | "name") => {
    const value = orgForm[field].trim();
    if (!value) { alert(`${field === "code" ? "그룹 코드" : "그룹 명"}을 입력하세요.`); return; }
    const all = flattenOrg(ORG_TREE);
    const key: "id" | "name" = field === "code" ? "id" : "name";
    const dup = all.some((o) => (o[key] as string).toLowerCase() === value.toLowerCase());
    if (field === "code") setCodeCheck(dup ? "duplicate" : "valid");
    else setNameCheck(dup ? "duplicate" : "valid");
  };

  /* 사용자 등록 모달 */
  const [showUserRegister, setShowUserRegister] = useState(false);
  const [userForm, setUserForm] = useState({ userName: "", groupCode: "", ip: "" });

  /* 필터링 */
  const orgIds = selectedOrg ? collectIds(findNode(ORG_TREE, selectedOrg)!) : null;
  const filtered = DEMO_USERS.filter((u) => {
    if (orgIds && !orgIds.includes(u.groupId)) return false;
    if (search) {
      const q = search.toLowerCase();
      if (!u.userName.toLowerCase().includes(q) && !u.loginId.toLowerCase().includes(q) && !u.email.toLowerCase().includes(q) && !u.ip.toLowerCase().includes(q) && !u.group.toLowerCase().includes(q)) return false;
    }
    return true;
  });

  const allChecked = filtered.length > 0 && filtered.every((u) => checked.has(u.id));
  const toggleAll = () => {
    if (allChecked) setChecked(new Set());
    else setChecked(new Set(filtered.map((u) => u.id)));
  };
  const toggleOne = (id: string) => {
    setChecked((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  };

  return (
    <div className="ml-[210px]">
      <div className="p-6">
        {/* Header */}
        <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 20 }}>
          <div style={{ display: "flex", alignItems: "baseline", gap: 12 }}>
            <h1 style={{ fontSize: 19, fontWeight: 700, color: "var(--g800)" }}>사용자 관리</h1>
            <p style={{ fontSize: 13, color: "var(--g500)", margin: 0 }}>사용자 및 조직을 등록하고 관리합니다.</p>
          </div>
          <nav style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 12, color: "var(--g400)", flexShrink: 0, marginTop: 4 }}>
            홈 <span style={{ color: "var(--g300)" }}>›</span> 환경 설정 <span style={{ color: "var(--g300)" }}>›</span>
            <span style={{ color: "var(--g700)", fontWeight: 600 }}>사용자 관리</span>
          </nav>
        </div>

        <div style={{ display: "flex", gap: 16, height: "calc(100vh - 160px)" }}>
          {/* ===== Left: 그룹도 ===== */}
          <div style={{ ...card, width: 280, flexShrink: 0, display: "flex", flexDirection: "column" }}>
            {/* 그룹도 헤더 */}
            <div style={{ padding: "12px 16px", borderBottom: "1px solid var(--g200)", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <span style={{ fontSize: 13.5, fontWeight: 700, color: "var(--g800)", display: "inline-flex", alignItems: "center" }}>그룹도<InfoTip text="IP 대역 등 범위 기반으로 정책 적용 그룹을 설정합니다." /></span>
              <div style={{ display: "flex", gap: 4 }}>
                <div style={{ position: "relative" }}>
                  <button onClick={() => { setOrgDropdown(!orgDropdown); setUserDropdown(false); }}
                    style={{ display: "flex", alignItems: "center", gap: 3, padding: "3px 8px", fontSize: 11, fontWeight: 500, borderRadius: 4, border: "1px solid var(--g300)", background: "#fff", color: "var(--g600)", cursor: "pointer" }}>
                    <Plus style={{ width: 11, height: 11 }} /> 등록 <ChevronDown style={{ width: 10, height: 10, marginLeft: 1 }} />
                  </button>
                  {orgDropdown && (
                    <div style={{ position: "absolute", top: "100%", left: 0, marginTop: 4, background: "#fff", border: "1px solid var(--g200)", borderRadius: 6, boxShadow: "0 6px 20px rgba(0,0,0,.12)", zIndex: 50, minWidth: 120, overflow: "hidden" }}>
                      <button onClick={() => { setOrgDropdown(false); openOrgRegister(); }}
                        style={{ display: "flex", alignItems: "center", gap: 6, width: "100%", padding: "9px 14px", fontSize: 12.5, color: "var(--g700)", background: "none", border: "none", cursor: "pointer", whiteSpace: "nowrap", textAlign: "left" }}
                        onMouseEnter={(e) => (e.currentTarget.style.background = "var(--g50)")}
                        onMouseLeave={(e) => (e.currentTarget.style.background = "")}>
                        단일 등록
                      </button>
                      <div style={{ height: 1, background: "var(--g100)" }} />
                      <button onClick={() => { setOrgDropdown(false); alert("일괄 등록 기능"); }}
                        style={{ display: "flex", alignItems: "center", gap: 6, width: "100%", padding: "9px 14px", fontSize: 12.5, color: "var(--g700)", background: "none", border: "none", cursor: "pointer", whiteSpace: "nowrap", textAlign: "left" }}
                        onMouseEnter={(e) => (e.currentTarget.style.background = "var(--g50)")}
                        onMouseLeave={(e) => (e.currentTarget.style.background = "")}>
                        일괄 등록
                      </button>
                    </div>
                  )}
                </div>
                <button onClick={openOrgEdit} style={{ display: "flex", alignItems: "center", gap: 3, padding: "3px 8px", fontSize: 11, fontWeight: 500, borderRadius: 4, border: "1px solid var(--g300)", background: "#fff", color: "var(--g600)", cursor: "pointer" }}>
                  <Edit3 style={{ width: 11, height: 11 }} /> 수정
                </button>
                <button style={{ display: "flex", alignItems: "center", gap: 3, padding: "3px 8px", fontSize: 11, fontWeight: 500, borderRadius: 4, border: "1px solid var(--g300)", background: "#fff", color: "var(--g600)", cursor: "pointer" }}>
                  <Trash2 style={{ width: 11, height: 11 }} /> 삭제
                </button>
              </div>
            </div>
            {/* 검색 */}
            <div style={{ padding: "8px 12px", borderBottom: "1px solid var(--g100)" }}>
              <div style={{ display: "flex", alignItems: "center", border: "1px solid var(--g300)", borderRadius: 4, overflow: "hidden", height: 30 }}>
                <input placeholder="그룹 검색" style={{ flex: 1, border: "none", outline: "none", padding: "0 8px", fontSize: 12, color: "var(--g700)" }} />
                <button style={{ padding: "0 6px", height: "100%", background: "none", border: "none", color: "var(--g400)", cursor: "pointer" }}>
                  <Search style={{ width: 13, height: 13 }} />
                </button>
              </div>
            </div>
            {/* 트리 */}
            <div style={{ flex: 1, overflowY: "auto", padding: "8px 6px" }}>
              <OrgTree nodes={ORG_TREE} selectedId={selectedOrg} onSelect={setSelectedOrg} />
            </div>
          </div>

          {/* ===== Right: 사용자 목록 ===== */}
          <div style={{ ...card, flex: 1, display: "flex", flexDirection: "column", minWidth: 0 }}>
            {/* 사용자 목록 헤더 */}
            <div style={{ padding: "12px 16px", borderBottom: "1px solid var(--g200)", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <span style={{ fontSize: 13.5, fontWeight: 700, color: "var(--g800)", display: "inline-flex", alignItems: "center" }}>사용자 목록<InfoTip text="특정 사용자, 단말 또는 IP등 개별 대상에 대해 정책을 설정합니다." /></span>
              <div style={{ display: "flex", gap: 6 }}>
                <button onClick={() => { if (checked.size === 0) return alert("검사할 사용자를 선택하세요."); alert(`${checked.size}명 인증서 설치 여부 검사 중...`); }}
                  style={{ display: "flex", alignItems: "center", gap: 4, padding: "0 12px", height: 30, borderRadius: 5, border: "1px solid var(--g300)", background: "#fff", fontSize: 12, fontWeight: 500, color: "var(--g600)", cursor: "pointer", whiteSpace: "nowrap" }}>
                  <ShieldCheck style={{ width: 13, height: 13 }} /> 인증서 검사
                </button>
              </div>
            </div>

            {/* 툴바 */}
            <div style={{ padding: "10px 16px", display: "flex", alignItems: "center", justifyContent: "space-between", borderBottom: "1px solid var(--g100)" }}>
              <div style={{ display: "flex", gap: 6 }}>
                <div style={{ position: "relative" }}>
                  <button onClick={() => { setUserDropdown(!userDropdown); setOrgDropdown(false); }}
                    style={{ display: "flex", alignItems: "center", gap: 4, padding: "0 12px", height: 32, borderRadius: 6, border: "none", background: "var(--or)", fontSize: 12.5, fontWeight: 600, color: "#fff", cursor: "pointer" }}>
                    <Plus style={{ width: 13, height: 13 }} /> 등록 <ChevronDown style={{ width: 11, height: 11, marginLeft: 2 }} />
                  </button>
                  {userDropdown && (
                    <div style={{ position: "absolute", top: "100%", left: 0, marginTop: 4, background: "#fff", border: "1px solid var(--g200)", borderRadius: 6, boxShadow: "0 6px 20px rgba(0,0,0,.12)", zIndex: 50, minWidth: 120, overflow: "hidden" }}>
                      <button onClick={() => { setUserDropdown(false); setShowUserRegister(true); }}
                        style={{ display: "flex", alignItems: "center", gap: 6, width: "100%", padding: "9px 14px", fontSize: 12.5, color: "var(--g700)", background: "none", border: "none", cursor: "pointer", whiteSpace: "nowrap", textAlign: "left" }}
                        onMouseEnter={(e) => (e.currentTarget.style.background = "var(--g50)")}
                        onMouseLeave={(e) => (e.currentTarget.style.background = "")}>
                        단일 등록
                      </button>
                      <div style={{ height: 1, background: "var(--g100)" }} />
                      <button onClick={() => { setUserDropdown(false); alert("일괄 등록 기능"); }}
                        style={{ display: "flex", alignItems: "center", gap: 6, width: "100%", padding: "9px 14px", fontSize: 12.5, color: "var(--g700)", background: "none", border: "none", cursor: "pointer", whiteSpace: "nowrap", textAlign: "left" }}
                        onMouseEnter={(e) => (e.currentTarget.style.background = "var(--g50)")}
                        onMouseLeave={(e) => (e.currentTarget.style.background = "")}>
                        일괄 등록
                      </button>
                    </div>
                  )}
                </div>
                <button style={{ display: "flex", alignItems: "center", gap: 4, padding: "0 12px", height: 32, borderRadius: 6, border: "1px solid var(--g300)", background: "#fff", fontSize: 12.5, fontWeight: 500, color: "var(--g600)", cursor: "pointer" }}>
                  <Edit3 style={{ width: 13, height: 13 }} /> 수정
                </button>
                <button onClick={() => { if (checked.size === 0) return alert("삭제할 사용자를 선택하세요."); alert(`${checked.size}명 삭제`); }}
                  style={{ display: "flex", alignItems: "center", gap: 4, padding: "0 12px", height: 32, borderRadius: 6, border: "1px solid var(--g300)", background: "#fff", fontSize: 12.5, fontWeight: 500, color: "var(--g600)", cursor: "pointer" }}>
                  <Trash2 style={{ width: 13, height: 13 }} /> 삭제
                </button>
              </div>
              <div style={{ display: "flex", alignItems: "center", border: "1px solid var(--g300)", borderRadius: 6, overflow: "hidden", height: 32, width: 220 }}>
                <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="검색어를 입력하세요."
                  style={{ flex: 1, border: "none", outline: "none", padding: "0 10px", fontSize: 12.5, color: "var(--g700)" }} />
                <button style={{ padding: "0 8px", height: "100%", background: "none", border: "none", color: "var(--g400)", cursor: "pointer" }}>
                  <Search style={{ width: 14, height: 14 }} />
                </button>
              </div>
            </div>

            {/* 테이블 */}
            <div style={{ flex: 1, overflowY: "auto" }}>
              <table style={{ width: "100%", borderCollapse: "collapse" }}>
                <thead>
                  <tr style={{ background: "var(--g50)" }}>
                    <th style={{ ...thS, width: 40 }}>
                      <input type="checkbox" checked={allChecked} onChange={toggleAll} style={{ accentColor: "var(--or)", cursor: "pointer" }} />
                    </th>
                    <th style={thS}>IP</th>
                    <th style={thS}>사용자 명</th>
                    <th style={thS}>소속 그룹</th>
                    <th style={thS}>인증서 설치 여부</th>
                    <th style={thS}>상세 조회</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((u) => (
                    <tr key={u.id}
                      onMouseEnter={(e) => (e.currentTarget.style.background = "var(--g50)")}
                      onMouseLeave={(e) => (e.currentTarget.style.background = "")}
                    >
                      <td style={{ ...tdS, width: 40 }} onClick={(e) => e.stopPropagation()}>
                        <input type="checkbox" checked={checked.has(u.id)} onChange={() => toggleOne(u.id)} style={{ accentColor: "var(--or)", cursor: "pointer" }} />
                      </td>
                      <td style={{ ...tdS, fontFamily: "monospace", fontSize: 12.5, color: "var(--g600)" }}>{u.ip}</td>
                      <td style={{ ...tdS, fontWeight: 600, color: "var(--g800)" }}>{u.userName}</td>
                      <td style={{ ...tdS, color: "var(--g600)" }}>{u.group}</td>
                      <td style={tdS}>
                        <span style={{
                          display: "inline-block", padding: "2px 10px", fontSize: 11.5, fontWeight: 600, borderRadius: 999,
                          background: u.certInstalled ? "#ecfdf5" : "#fef2f2",
                          color: u.certInstalled ? "#059669" : "#dc2626",
                        }}>
                          {u.certInstalled ? "설치 완료" : "미설치"}
                        </span>
                      </td>
                      <td style={tdS}>
                        <button onClick={() => alert(`${u.userName} 상세 조회`)}
                          style={{ padding: "3px 8px", fontSize: 11.5, borderRadius: 4, border: "1px solid var(--g200)", background: "var(--g100)", color: "var(--g500)", cursor: "pointer", display: "inline-flex", alignItems: "center", gap: 3 }}>
                          <Eye style={{ width: 12, height: 12 }} /> 조회
                        </button>
                      </td>
                    </tr>
                  ))}
                  {filtered.length === 0 && (
                    <tr><td colSpan={6} style={{ ...tdS, padding: "48px 16px", color: "var(--g400)" }}>사용자가 없습니다.</td></tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "10px 16px", borderTop: "1px solid var(--g100)" }}>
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
        </div>

        {/* ===== 그룹 등록 모달 ===== */}
        {showOrgRegister && (
          <div style={modalOverlay} onClick={() => setShowOrgRegister(false)}>
            <div style={modalBox} onClick={(e) => e.stopPropagation()}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "16px 22px", borderBottom: "1px solid var(--g200)" }}>
                <span style={{ fontSize: 15, fontWeight: 700, color: "var(--g800)" }}>{orgEditMode ? "그룹 수정" : "그룹 등록"}</span>
                <button onClick={() => setShowOrgRegister(false)} style={{ background: "none", border: "none", fontSize: 18, color: "var(--g400)", cursor: "pointer", padding: "2px 6px", lineHeight: 1 }}>
                  <X style={{ width: 18, height: 18 }} />
                </button>
              </div>
              <div style={{ padding: "20px 22px", display: "flex", flexDirection: "column", gap: 16 }}>
                <div>
                  <label style={labelS}>그룹 코드 <span style={{ color: "var(--or)" }}>*</span></label>
                  <div style={{ display: "flex", gap: 8 }}>
                    <input
                      value={orgForm.code}
                      onChange={(e) => { setOrgForm((p) => ({ ...p, code: e.target.value })); setCodeCheck("none"); }}
                      placeholder="그룹 코드를 입력하세요."
                      style={{ ...inputS, flex: 1 }}
                    />
                    <button type="button" onClick={() => checkDuplicate("code")}
                      style={{ height: 36, padding: "0 14px", fontSize: 12.5, fontWeight: 500, borderRadius: 6, border: "1px solid var(--g300)", background: "#fff", color: "var(--g600)", cursor: "pointer", whiteSpace: "nowrap" }}>
                      중복 확인
                    </button>
                  </div>
                  {codeCheck === "valid" && <p style={{ fontSize: 11.5, color: "#059669", marginTop: 4 }}>사용 가능한 그룹 코드입니다.</p>}
                  {codeCheck === "duplicate" && <p style={{ fontSize: 11.5, color: "#dc2626", marginTop: 4 }}>이미 사용 중인 그룹 코드입니다.</p>}
                </div>
                <div>
                  <label style={labelS}>그룹 명 <span style={{ color: "var(--or)" }}>*</span></label>
                  <div style={{ display: "flex", gap: 8 }}>
                    <input
                      value={orgForm.name}
                      onChange={(e) => { setOrgForm((p) => ({ ...p, name: e.target.value })); setNameCheck("none"); }}
                      placeholder="그룹 명을 입력하세요."
                      style={{ ...inputS, flex: 1 }}
                    />
                    <button type="button" onClick={() => checkDuplicate("name")}
                      style={{ height: 36, padding: "0 14px", fontSize: 12.5, fontWeight: 500, borderRadius: 6, border: "1px solid var(--g300)", background: "#fff", color: "var(--g600)", cursor: "pointer", whiteSpace: "nowrap" }}>
                      중복 확인
                    </button>
                  </div>
                  {nameCheck === "valid" && <p style={{ fontSize: 11.5, color: "#059669", marginTop: 4 }}>사용 가능한 그룹 명입니다.</p>}
                  {nameCheck === "duplicate" && <p style={{ fontSize: 11.5, color: "#dc2626", marginTop: 4 }}>이미 사용 중인 그룹 명입니다.</p>}
                </div>
                <div>
                  <label style={labelS}>상위 그룹 선택</label>
                  <select value={orgForm.parentGroup} onChange={(e) => setOrgForm((p) => ({ ...p, parentGroup: e.target.value }))}
                    style={{ ...inputS, appearance: "none" as const, padding: "0 28px 0 12px" }}>
                    <option value="">상위 그룹을 선택하세요.</option>
                    <option value="root">지란지교소프트</option>
                    <option value="biz">사업본부</option>
                    <option value="rnd">연구소</option>
                    <option value="mgmt">경영관리실</option>
                    <option value="mkt">전략마케팅실</option>
                  </select>
                </div>
                <div>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 6 }}>
                    <label style={{ ...labelS, marginBottom: 0, display: "inline-flex", alignItems: "center" }}>
                      IP 대역<InfoTip text="종료 IP를 입력하지 않을 경우, 단일 IP로 등록됩니다." />
                    </label>
                    <button
                      type="button"
                      onClick={() => setOrgForm((p) => ({ ...p, ipRanges: [...p.ipRanges, { start: "", end: "" }] }))}
                      style={{ display: "inline-flex", alignItems: "center", gap: 4, padding: "3px 10px", fontSize: 12, fontWeight: 500, borderRadius: 4, border: "1px solid var(--g300)", background: "#fff", color: "var(--g600)", cursor: "pointer" }}>
                      <Plus style={{ width: 12, height: 12 }} /> 대역 추가
                    </button>
                  </div>
                  <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                    {orgForm.ipRanges.map((r, idx) => (
                      <div key={idx} style={{ display: "flex", alignItems: "center", gap: 8 }}>
                        <input
                          value={r.start}
                          onChange={(e) => setOrgForm((p) => ({ ...p, ipRanges: p.ipRanges.map((it, i) => i === idx ? { ...it, start: e.target.value } : it) }))}
                          placeholder="시작 IP (예: 10.54.102.1)" style={{ ...inputS, flex: 1 }} />
                        <span style={{ fontSize: 13, color: "var(--g400)" }}>~</span>
                        <input
                          value={r.end}
                          onChange={(e) => setOrgForm((p) => ({ ...p, ipRanges: p.ipRanges.map((it, i) => i === idx ? { ...it, end: e.target.value } : it) }))}
                          placeholder="종료 IP (예: 10.54.102.255)" style={{ ...inputS, flex: 1 }} />
                        <button
                          type="button"
                          disabled={orgForm.ipRanges.length <= 1}
                          onClick={() => setOrgForm((p) => ({ ...p, ipRanges: p.ipRanges.filter((_, i) => i !== idx) }))}
                          style={{ width: 32, height: 36, display: "flex", alignItems: "center", justifyContent: "center", borderRadius: 6, border: "1px solid var(--g300)", background: "#fff", color: "var(--g500)", cursor: orgForm.ipRanges.length <= 1 ? "not-allowed" : "pointer", opacity: orgForm.ipRanges.length <= 1 ? 0.4 : 1, flexShrink: 0 }}
                          title="이 대역 삭제">
                          <Trash2 style={{ width: 13, height: 13 }} />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
                <div>
                  <label style={labelS}>그룹 관리자 지정</label>
                  <select value={orgForm.groupAdmin} onChange={(e) => setOrgForm((p) => ({ ...p, groupAdmin: e.target.value }))}
                    style={{ ...inputS, appearance: "none" as const, padding: "0 28px 0 12px" }}>
                    <option value="">그룹 관리자를 선택하세요.</option>
                    <option value="admin">관리자 (admin@company.com)</option>
                    <option value="minsu.kim">김민수 (minsu@company.com)</option>
                    <option value="jieun.lee">이지은 (jieun@company.com)</option>
                    <option value="sjpark">박서준 (sjpark@company.com)</option>
                    <option value="yura.choi">최유라 (yura.choi@company.com)</option>
                  </select>
                  <p style={{ fontSize: 11.5, color: "var(--g400)", marginTop: 4 }}>해당 그룹의 사용자 및 정책을 관리할 관리자를 지정합니다.</p>
                </div>
              </div>
              <div style={{ display: "flex", justifyContent: "flex-end", gap: 8, padding: "14px 22px", borderTop: "1px solid var(--g100)" }}>
                <button onClick={() => setShowOrgRegister(false)}
                  style={{ padding: "7px 20px", fontSize: 13, fontWeight: 500, borderRadius: 6, border: "1px solid var(--g300)", background: "#fff", color: "var(--g600)", cursor: "pointer" }}>취소</button>
                <button onClick={() => { alert(orgEditMode ? "그룹 수정 완료" : "그룹 등록 완료"); setShowOrgRegister(false); }}
                  style={{ padding: "7px 20px", fontSize: 13, fontWeight: 600, borderRadius: 6, border: "none", background: "var(--or)", color: "#fff", cursor: "pointer" }}>{orgEditMode ? "수정" : "등록"}</button>
              </div>
            </div>
          </div>
        )}

        {/* ===== 사용자 등록 모달 ===== */}
        {showUserRegister && (
          <div style={modalOverlay} onClick={() => setShowUserRegister(false)}>
            <div style={modalBox} onClick={(e) => e.stopPropagation()}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "16px 22px", borderBottom: "1px solid var(--g200)" }}>
                <span style={{ fontSize: 15, fontWeight: 700, color: "var(--g800)" }}>사용자 등록</span>
                <button onClick={() => setShowUserRegister(false)} style={{ background: "none", border: "none", fontSize: 18, color: "var(--g400)", cursor: "pointer", padding: "2px 6px", lineHeight: 1 }}>
                  <X style={{ width: 18, height: 18 }} />
                </button>
              </div>
              <div style={{ padding: "20px 22px", display: "flex", flexDirection: "column", gap: 16 }}>
                <div>
                  <label style={labelS}>IP 주소 <span style={{ color: "var(--or)" }}>*</span></label>
                  <div style={{ display: "flex", gap: 8 }}>
                    <input
                      value={userForm.ip}
                      onChange={(e) => { setUserForm((p) => ({ ...p, ip: e.target.value })); setIpCheck("none"); }}
                      placeholder="예: 192.168.1.100"
                      style={{ ...inputS, flex: 1 }}
                    />
                    <button type="button" onClick={checkIpDuplicate}
                      style={{ height: 36, padding: "0 14px", fontSize: 12.5, fontWeight: 500, borderRadius: 6, border: "1px solid var(--g300)", background: "#fff", color: "var(--g600)", cursor: "pointer", whiteSpace: "nowrap" }}>
                      중복 확인
                    </button>
                  </div>
                  {ipCheck === "valid" && <p style={{ fontSize: 11.5, color: "#059669", marginTop: 4 }}>사용 가능한 IP입니다.</p>}
                  {ipCheck === "duplicate" && <p style={{ fontSize: 11.5, color: "#dc2626", marginTop: 4 }}>이미 등록된 IP입니다.</p>}
                </div>
                <div>
                  <label style={labelS}>사용자 명</label>
                  <input value={userForm.userName} onChange={(e) => setUserForm((p) => ({ ...p, userName: e.target.value }))} placeholder="사용자 명을 입력하세요." style={inputS} />
                </div>
                <div>
                  <label style={labelS}>그룹 코드</label>
                  <select value={userForm.groupCode} onChange={(e) => setUserForm((p) => ({ ...p, groupCode: e.target.value }))}
                    style={{ ...inputS, appearance: "none" as const, padding: "0 28px 0 12px" }}>
                    <option value="">그룹을 선택하세요.</option>
                    <option value="biz-exec">사업수행팀</option>
                    <option value="biz-qc">QC팀</option>
                    <option value="biz-sales">영업팀</option>
                    <option value="rnd-dev1">개발1팀</option>
                    <option value="rnd-dev2">개발2팀</option>
                    <option value="mgmt-hr">인사팀</option>
                    <option value="mgmt-fin">재무팀</option>
                    <option value="mkt">전략마케팅실</option>
                    <option value="unassigned">그룹 미지정</option>
                  </select>
                </div>
              </div>
              <div style={{ display: "flex", justifyContent: "flex-end", gap: 8, padding: "14px 22px", borderTop: "1px solid var(--g100)" }}>
                <button onClick={() => setShowUserRegister(false)}
                  style={{ padding: "7px 20px", fontSize: 13, fontWeight: 500, borderRadius: 6, border: "1px solid var(--g300)", background: "#fff", color: "var(--g600)", cursor: "pointer" }}>취소</button>
                <button onClick={() => { alert("사용자 등록 완료"); setShowUserRegister(false); }}
                  style={{ padding: "7px 20px", fontSize: 13, fontWeight: 600, borderRadius: 6, border: "none", background: "var(--or)", color: "#fff", cursor: "pointer" }}>등록</button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
