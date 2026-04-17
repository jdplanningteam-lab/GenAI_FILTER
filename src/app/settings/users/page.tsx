"use client";

import { useState, type CSSProperties } from "react";
import {
  ChevronRight, ChevronDown, Folder, FolderOpen, RefreshCw,
  Search, Plus, Edit3, Trash2, Eye, X, ShieldCheck, Link,
} from "lucide-react";

/* ── 공용 스타일 ── */
const card: CSSProperties = { background: "#fff", border: "1px solid var(--g200)", borderRadius: 8, overflow: "hidden" };
const thS: CSSProperties = { padding: "9px 12px", fontWeight: 600, fontSize: 12, textAlign: "center", borderBottom: "1px solid var(--g200)", whiteSpace: "nowrap", color: "var(--g600)" };
const tdS: CSSProperties = { padding: "9px 12px", textAlign: "center", borderBottom: "1px solid var(--g100)", fontSize: 13 };
const modalOverlay: CSSProperties = { position: "fixed", inset: 0, zIndex: 300, background: "rgba(0,0,0,.45)", display: "flex", alignItems: "center", justifyContent: "center" };
const modalBox: CSSProperties = { background: "#fff", borderRadius: 10, width: 520, maxWidth: "96vw", maxHeight: "90vh", overflowY: "auto", boxShadow: "0 20px 60px rgba(0,0,0,.22)" };
const inputS: CSSProperties = { width: "100%", height: 36, border: "1px solid var(--g300)", borderRadius: 6, padding: "0 12px", fontSize: 13, outline: "none", color: "var(--g800)", background: "#fff", boxSizing: "border-box" };
const labelS: CSSProperties = { display: "block", fontSize: 13, fontWeight: 600, color: "var(--g700)", marginBottom: 6 };

/* ── 조직도 데이터 ── */
interface OrgNode { id: string; name: string; children?: OrgNode[]; }

const ORG_TREE: OrgNode[] = [
  { id: "root", name: "지란지교소프트", children: [
    { id: "biz", name: "사업본부", children: [
      { id: "biz-exec", name: "사업수행팀" },
      { id: "biz-qc", name: "QC팀" },
      { id: "biz-sales", name: "영업팀" },
    ]},
    { id: "rnd", name: "연구소", children: [
      { id: "rnd-dev1", name: "개발1팀" },
      { id: "rnd-dev2", name: "개발2팀" },
    ]},
    { id: "mgmt", name: "경영관리실", children: [
      { id: "mgmt-hr", name: "인사팀" },
      { id: "mgmt-fin", name: "재무팀" },
    ]},
    { id: "mkt", name: "전략마케팅실" },
  ]},
];

/* ── 사용자 데이터 ── */
interface UserRow {
  id: string;
  loginId: string;
  userName: string;
  group: string;
  groupId: string;
  email: string;
  certInstalled: boolean;
}

const DEMO_USERS: UserRow[] = [
  { id: "u1", loginId: "minsu.kim", userName: "김민수", group: "사업수행팀", groupId: "biz-exec", email: "minsu.kim@company.com", certInstalled: true },
  { id: "u2", loginId: "jieun.lee", userName: "이지은", group: "QC팀", groupId: "biz-qc", email: "jieun.lee@company.com", certInstalled: true },
  { id: "u3", loginId: "sjpark", userName: "박서준", group: "개발1팀", groupId: "rnd-dev1", email: "sjpark@company.com", certInstalled: false },
  { id: "u4", loginId: "yura.choi", userName: "최유라", group: "개발2팀", groupId: "rnd-dev2", email: "yura.choi@company.com", certInstalled: true },
  { id: "u5", loginId: "sky.jung", userName: "정하늘", group: "영업팀", groupId: "biz-sales", email: "sky.jung@company.com", certInstalled: true },
  { id: "u6", loginId: "mkt.park", userName: "박지성", group: "전략마케팅실", groupId: "mkt", email: "mkt.park@company.com", certInstalled: false },
  { id: "u7", loginId: "hr.lee", userName: "이민정", group: "인사팀", groupId: "mgmt-hr", email: "hr.lee@company.com", certInstalled: true },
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
  const hasChildren = node.children && node.children.length > 0;
  const isSelected = selectedId === node.id;

  return (
    <div>
      <div
        style={{
          display: "flex", alignItems: "center", gap: 6, padding: "5px 6px", paddingLeft: depth * 16 + 6,
          cursor: "pointer", borderRadius: 4, fontSize: 13, transition: "background .15s",
          background: isSelected ? "var(--g100)" : undefined,
          color: isSelected ? "var(--g800)" : "var(--g700)",
          fontWeight: isSelected ? 600 : 400,
        }}
        onMouseEnter={(e) => { if (!isSelected) e.currentTarget.style.background = "var(--g50)"; }}
        onMouseLeave={(e) => { if (!isSelected) e.currentTarget.style.background = ""; }}
        onClick={() => { onSelect(node.id); if (hasChildren) setExpanded(!expanded); }}
      >
        {hasChildren ? (
          expanded ? <ChevronDown style={{ width: 12, height: 12, color: "var(--g400)", flexShrink: 0 }} /> : <ChevronRight style={{ width: 12, height: 12, color: "var(--g400)", flexShrink: 0 }} />
        ) : <span style={{ width: 12, flexShrink: 0 }} />}
        {expanded && hasChildren ? (
          <FolderOpen style={{ width: 16, height: 16, flexShrink: 0, color: "#f59e0b" }} />
        ) : (
          <Folder style={{ width: 16, height: 16, flexShrink: 0, color: "#f59e0b" }} />
        )}
        <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{node.name}</span>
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
  const [orgForm, setOrgForm] = useState({ code: "", name: "", parentGroup: "", ipStart: "", ipEnd: "", groupAdmin: "" });

  /* 사용자 등록 모달 */
  const [showUserRegister, setShowUserRegister] = useState(false);
  const [userForm, setUserForm] = useState({ loginId: "", userName: "", email: "", password: "", passwordConfirm: "", groupCode: "", position: "", title: "", ip: "" });

  /* 필터링 */
  const orgIds = selectedOrg ? collectIds(findNode(ORG_TREE, selectedOrg)!) : null;
  const filtered = DEMO_USERS.filter((u) => {
    if (orgIds && !orgIds.includes(u.groupId)) return false;
    if (search && !u.userName.includes(search) && !u.loginId.toLowerCase().includes(search.toLowerCase()) && !u.email.toLowerCase().includes(search.toLowerCase())) return false;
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
              <span style={{ fontSize: 13.5, fontWeight: 700, color: "var(--g800)" }}>그룹도</span>
              <div style={{ display: "flex", gap: 4 }}>
                <div style={{ position: "relative" }}>
                  <button onClick={() => { setOrgDropdown(!orgDropdown); setUserDropdown(false); }}
                    style={{ display: "flex", alignItems: "center", gap: 3, padding: "3px 8px", fontSize: 11, fontWeight: 500, borderRadius: 4, border: "1px solid var(--g300)", background: "#fff", color: "var(--g600)", cursor: "pointer" }}>
                    <Plus style={{ width: 11, height: 11 }} /> 등록 <ChevronDown style={{ width: 10, height: 10, marginLeft: 1 }} />
                  </button>
                  {orgDropdown && (
                    <div style={{ position: "absolute", top: "100%", left: 0, marginTop: 4, background: "#fff", border: "1px solid var(--g200)", borderRadius: 6, boxShadow: "0 6px 20px rgba(0,0,0,.12)", zIndex: 50, minWidth: 120, overflow: "hidden" }}>
                      <button onClick={() => { setOrgDropdown(false); setShowOrgRegister(true); }}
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
                <button style={{ display: "flex", alignItems: "center", gap: 3, padding: "3px 8px", fontSize: 11, fontWeight: 500, borderRadius: 4, border: "1px solid var(--g300)", background: "#fff", color: "var(--g600)", cursor: "pointer" }}>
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
              <span style={{ fontSize: 13.5, fontWeight: 700, color: "var(--g800)" }}>사용자 목록</span>
              <div style={{ display: "flex", gap: 6 }}>
                <button onClick={() => alert("인사 연동 설정")}
                  style={{ display: "flex", alignItems: "center", gap: 4, padding: "0 12px", height: 30, borderRadius: 5, border: "1px solid var(--g300)", background: "#fff", fontSize: 12, fontWeight: 500, color: "var(--g600)", cursor: "pointer", whiteSpace: "nowrap" }}>
                  <Link style={{ width: 13, height: 13 }} /> 인사 연동 설정
                </button>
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
                    <th style={thS}>ID</th>
                    <th style={thS}>사용자 명</th>
                    <th style={thS}>소속</th>
                    <th style={thS}>이메일</th>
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
                      <td style={{ ...tdS, fontFamily: "monospace", fontSize: 12.5, color: "var(--g600)" }}>{u.loginId}</td>
                      <td style={{ ...tdS, fontWeight: 600, color: "var(--g800)" }}>{u.userName}</td>
                      <td style={{ ...tdS, color: "var(--g600)" }}>{u.group}</td>
                      <td style={{ ...tdS, color: "var(--g500)", fontSize: 12.5 }}>{u.email}</td>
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
                    <tr><td colSpan={7} style={{ ...tdS, padding: "48px 16px", color: "var(--g400)" }}>사용자가 없습니다.</td></tr>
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
                <span style={{ fontSize: 15, fontWeight: 700, color: "var(--g800)" }}>그룹 등록</span>
                <button onClick={() => setShowOrgRegister(false)} style={{ background: "none", border: "none", fontSize: 18, color: "var(--g400)", cursor: "pointer", padding: "2px 6px", lineHeight: 1 }}>
                  <X style={{ width: 18, height: 18 }} />
                </button>
              </div>
              <div style={{ padding: "20px 22px", display: "flex", flexDirection: "column", gap: 16 }}>
                <div>
                  <label style={labelS}>그룹 코드 <span style={{ color: "var(--or)" }}>*</span></label>
                  <input value={orgForm.code} onChange={(e) => setOrgForm((p) => ({ ...p, code: e.target.value }))} placeholder="그룹 코드를 입력하세요." style={inputS} />
                </div>
                <div>
                  <label style={labelS}>그룹 명 <span style={{ color: "var(--or)" }}>*</span></label>
                  <input value={orgForm.name} onChange={(e) => setOrgForm((p) => ({ ...p, name: e.target.value }))} placeholder="그룹 명을 입력하세요." style={inputS} />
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
                <div style={{ display: "flex", gap: 12 }}>
                  <div style={{ flex: 1 }}>
                    <label style={labelS}>IP 시작 주소</label>
                    <input value={orgForm.ipStart} onChange={(e) => setOrgForm((p) => ({ ...p, ipStart: e.target.value }))} placeholder="예: 10.54.102.1" style={inputS} />
                  </div>
                  <div style={{ flex: 1 }}>
                    <label style={labelS}>IP 끝 주소</label>
                    <input value={orgForm.ipEnd} onChange={(e) => setOrgForm((p) => ({ ...p, ipEnd: e.target.value }))} placeholder="예: 10.54.102.255" style={inputS} />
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
                <button onClick={() => { alert("그룹 등록 완료"); setShowOrgRegister(false); }}
                  style={{ padding: "7px 20px", fontSize: 13, fontWeight: 600, borderRadius: 6, border: "none", background: "var(--or)", color: "#fff", cursor: "pointer" }}>등록</button>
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
                  <label style={labelS}>사용자 ID <span style={{ color: "var(--or)" }}>*</span></label>
                  <input value={userForm.loginId} onChange={(e) => setUserForm((p) => ({ ...p, loginId: e.target.value }))} placeholder="사용자 ID를 입력하세요." style={inputS} />
                </div>
                <div>
                  <label style={labelS}>사용자 명 <span style={{ color: "var(--or)" }}>*</span></label>
                  <input value={userForm.userName} onChange={(e) => setUserForm((p) => ({ ...p, userName: e.target.value }))} placeholder="사용자 명을 입력하세요." style={inputS} />
                </div>
                <div>
                  <label style={labelS}>이메일 <span style={{ color: "var(--or)" }}>*</span></label>
                  <input type="email" value={userForm.email} onChange={(e) => setUserForm((p) => ({ ...p, email: e.target.value }))} placeholder="이메일을 입력하세요." style={inputS} />
                </div>
                <div style={{ display: "flex", gap: 12 }}>
                  <div style={{ flex: 1 }}>
                    <label style={labelS}>비밀번호 <span style={{ color: "var(--or)" }}>*</span></label>
                    <input type="password" value={userForm.password} onChange={(e) => setUserForm((p) => ({ ...p, password: e.target.value }))} placeholder="비밀번호" style={inputS} />
                  </div>
                  <div style={{ flex: 1 }}>
                    <label style={labelS}>비밀번호 확인 <span style={{ color: "var(--or)" }}>*</span></label>
                    <input type="password" value={userForm.passwordConfirm} onChange={(e) => setUserForm((p) => ({ ...p, passwordConfirm: e.target.value }))} placeholder="비밀번호 확인" style={inputS} />
                  </div>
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
                  </select>
                </div>
                <div style={{ display: "flex", gap: 12 }}>
                  <div style={{ flex: 1 }}>
                    <label style={labelS}>직위</label>
                    <input value={userForm.position} onChange={(e) => setUserForm((p) => ({ ...p, position: e.target.value }))} placeholder="직위를 입력하세요." style={inputS} />
                  </div>
                  <div style={{ flex: 1 }}>
                    <label style={labelS}>직책</label>
                    <input value={userForm.title} onChange={(e) => setUserForm((p) => ({ ...p, title: e.target.value }))} placeholder="직책을 입력하세요." style={inputS} />
                  </div>
                </div>
                <div>
                  <label style={labelS}>IP 주소</label>
                  <input value={userForm.ip} onChange={(e) => setUserForm((p) => ({ ...p, ip: e.target.value }))} placeholder="예: 192.168.1.100" style={inputS} />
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
