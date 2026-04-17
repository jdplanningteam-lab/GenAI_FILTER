"use client";

import { useState, type CSSProperties } from "react";
import {
  ChevronRight, ChevronDown, Folder, FolderOpen, Search, Plus, Trash2, X,
} from "lucide-react";

/* ── 공용 스타일 ── */
const card: CSSProperties = { background: "#fff", border: "1px solid var(--g200)", borderRadius: 8, overflow: "hidden" };
const secBox: CSSProperties = { background: "#fff", border: "1px solid var(--g200)", borderRadius: 8, overflow: "hidden", marginBottom: 16 };
const secHead: CSSProperties = { padding: "14px 20px", borderBottom: "1px solid var(--g100)", fontSize: 14, fontWeight: 700, color: "var(--g800)" };
const rowS: CSSProperties = { display: "flex", alignItems: "center", padding: "14px 20px", gap: 16 };
const labelS: CSSProperties = { width: 100, fontSize: 13, fontWeight: 600, color: "var(--g700)", flexShrink: 0 };
const inputS: CSSProperties = { height: 34, border: "1px solid var(--g300)", borderRadius: 6, padding: "0 12px", fontSize: 13, color: "var(--g800)", outline: "none", boxSizing: "border-box" as const };
const selectS: CSSProperties = { ...inputS, background: "#fff", width: 160 };
const toggleOn: CSSProperties = { position: "relative", width: 42, height: 22, borderRadius: 999, background: "var(--or, #e8513d)", cursor: "pointer", border: "none", padding: 0, transition: "background .2s" };
const toggleOff: CSSProperties = { ...toggleOn, background: "var(--g300)" };
const knobOn: CSSProperties = { position: "absolute", top: 2, left: 22, width: 18, height: 18, borderRadius: "50%", background: "#fff", boxShadow: "0 1px 3px rgba(0,0,0,.18)", transition: "left .2s" };
const knobOff: CSSProperties = { ...knobOn, left: 2 };
const thS: CSSProperties = { padding: "9px 12px", fontWeight: 600, fontSize: 12, textAlign: "center", borderBottom: "1px solid var(--g200)", whiteSpace: "nowrap", color: "var(--g600)" };
const tdS: CSSProperties = { padding: "9px 12px", textAlign: "center", borderBottom: "1px solid var(--g100)", fontSize: 13 };

/* ── 조직도 ── */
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

function findNodeName(nodes: OrgNode[], id: string): string {
  for (const n of nodes) {
    if (n.id === id) return n.name;
    if (n.children) { const f = findNodeName(n.children, id); if (f) return f; }
  }
  return "";
}

/* ── 알림 설정 데이터 ── */
interface AlertSection {
  enabled: boolean;
  threshold: number;
  interval: string;
}

interface OrgAlertAdmin {
  id: string;
  name: string;
  email: string;
}

interface AlertSectionWithAdmins extends AlertSection {
  admins: OrgAlertAdmin[];
}

interface OrgAlertConfig {
  pii: AlertSectionWithAdmins;
  block: AlertSectionWithAdmins;
}

const DEFAULT_CONFIG: OrgAlertConfig = {
  pii: { enabled: true, threshold: 50, interval: "실시간", admins: [{ id: "a1", name: "관리자", email: "admin@company.com" }] },
  block: { enabled: true, threshold: 10, interval: "실시간", admins: [{ id: "a1", name: "관리자", email: "admin@company.com" }] },
};

const INIT_CONFIGS: Record<string, OrgAlertConfig> = {
  root: { ...DEFAULT_CONFIG },
  biz: {
    pii: { enabled: true, threshold: 50, interval: "실시간", admins: [{ id: "a2", name: "김민수", email: "minsu@company.com" }] },
    block: { enabled: true, threshold: 5, interval: "실시간", admins: [{ id: "a2", name: "김민수", email: "minsu@company.com" }] },
  },
  rnd: {
    pii: { enabled: true, threshold: 30, interval: "실시간", admins: [{ id: "a3", name: "박서준", email: "sjpark@company.com" }] },
    block: { enabled: true, threshold: 10, interval: "실시간", admins: [{ id: "a3", name: "박서준", email: "sjpark@company.com" }] },
  },
  mgmt: {
    pii: { enabled: true, threshold: 50, interval: "실시간", admins: [{ id: "a4", name: "이지은", email: "jieun@company.com" }] },
    block: { enabled: true, threshold: 10, interval: "실시간", admins: [{ id: "a4", name: "이지은", email: "jieun@company.com" }] },
  },
};

/* ── 등록된 관리자 목록 (관리자 설정에서 등록된 관리자) ── */
interface RegisteredAdmin extends OrgAlertAdmin { grade: "슈퍼관리자" | "일반관리자"; }
const REGISTERED_ADMINS: RegisteredAdmin[] = [
  { id: "r1", name: "관리자", email: "admin@company.com", grade: "슈퍼관리자" },
  { id: "r2", name: "김민수", email: "minsu@company.com", grade: "일반관리자" },
  { id: "r3", name: "이지은", email: "jieun@company.com", grade: "일반관리자" },
  { id: "r4", name: "박서준", email: "sjpark@company.com", grade: "일반관리자" },
  { id: "r5", name: "최유라", email: "yura.choi@company.com", grade: "일반관리자" },
  { id: "r6", name: "정하늘", email: "sky.jung@company.com", grade: "일반관리자" },
];
const gradeBadgeS = (g: string): CSSProperties => ({
  display: "inline-block", padding: "2px 8px", fontSize: 11, fontWeight: 600, borderRadius: 999,
  background: g === "슈퍼관리자" ? "#fef2f2" : "#eff6ff",
  color: g === "슈퍼관리자" ? "#dc2626" : "#2563eb",
});

const modalOverlay: CSSProperties = { position: "fixed", inset: 0, zIndex: 300, background: "rgba(0,0,0,.45)", display: "flex", alignItems: "center", justifyContent: "center" };

/* ── Main Page ── */
export default function AlertsPage() {
  const [selectedOrg, setSelectedOrg] = useState<string>("root");
  const [configs, setConfigs] = useState<Record<string, OrgAlertConfig>>(INIT_CONFIGS);
  const [adminPickerFor, setAdminPickerFor] = useState<"block" | "pii" | null>(null);
  const [pickerChecked, setPickerChecked] = useState<Set<string>>(new Set());

  const orgName = findNodeName(ORG_TREE, selectedOrg) || "전체";
  const config = configs[selectedOrg] || JSON.parse(JSON.stringify(DEFAULT_CONFIG));

  const updateSection = (key: "block" | "pii", sec: AlertSectionWithAdmins) => {
    setConfigs((prev) => ({
      ...prev,
      [selectedOrg]: { ...config, [key]: sec },
    }));
  };

  const openAdminPicker = (key: "block" | "pii") => {
    setAdminPickerFor(key);
    setPickerChecked(new Set());
  };

  const confirmAdminPicker = () => {
    if (!adminPickerFor) return;
    const sec = config[adminPickerFor];
    const existingIds = new Set(sec.admins.map((a) => a.id));
    const toAdd = REGISTERED_ADMINS.filter((a) => pickerChecked.has(a.id) && !existingIds.has(a.id));
    updateSection(adminPickerFor, { ...sec, admins: [...sec.admins, ...toAdd] });
    setAdminPickerFor(null);
  };

  const removeAdmin = (key: "block" | "pii", id: string) => {
    const sec = config[key];
    updateSection(key, { ...sec, admins: sec.admins.filter((a) => a.id !== id) });
  };

  const removeCheckedAdmins = (key: "block" | "pii", checkedIds: Set<string>) => {
    const sec = config[key];
    updateSection(key, { ...sec, admins: sec.admins.filter((a) => !checkedIds.has(a.id)) });
  };

  const renderSection = (title: string, key: "block" | "pii", thresholdLabel: string) => {
    const state = config[key];
    const setState = (v: AlertSectionWithAdmins) => updateSection(key, v);
    return <AlertSectionCard title={title} sectionKey={key} state={state} setState={setState} thresholdLabel={thresholdLabel}
      onOpenPicker={openAdminPicker} onRemoveAdmin={removeAdmin} onRemoveChecked={removeCheckedAdmins} />;
  };

  return (
    <div className="ml-[210px]">
      <div className="p-6">
        {/* Header */}
        <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 20 }}>
          <div style={{ display: "flex", alignItems: "baseline", gap: 12 }}>
            <h1 style={{ fontSize: 19, fontWeight: 700, color: "var(--g800)" }}>알림 설정</h1>
            <p style={{ fontSize: 13, color: "var(--g500)", margin: 0 }}>조직별 임계치 이상 건수 발생 시 관리자에게 이메일 알림을 제공합니다.</p>
          </div>
          <nav style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 12, color: "var(--g400)", flexShrink: 0, marginTop: 4 }}>
            홈 <span style={{ color: "var(--g300)" }}>›</span> 환경 설정 <span style={{ color: "var(--g300)" }}>›</span>
            <span style={{ color: "var(--g700)", fontWeight: 600 }}>알림 설정</span>
          </nav>
        </div>

        <div style={{ display: "flex", gap: 16, minHeight: "calc(100vh - 180px)" }}>
          {/* ===== Left: 조직도 ===== */}
          <div style={{ ...card, width: 260, flexShrink: 0, display: "flex", flexDirection: "column" }}>
            <div style={{ padding: "12px 16px", borderBottom: "1px solid var(--g200)", fontSize: 13.5, fontWeight: 700, color: "var(--g800)" }}>
              조직도
            </div>
            <div style={{ padding: "8px 12px", borderBottom: "1px solid var(--g100)" }}>
              <div style={{ display: "flex", alignItems: "center", border: "1px solid var(--g300)", borderRadius: 4, overflow: "hidden", height: 30 }}>
                <input placeholder="조직 검색" style={{ flex: 1, border: "none", outline: "none", padding: "0 8px", fontSize: 12, color: "var(--g700)" }} />
                <button style={{ padding: "0 6px", height: "100%", background: "none", border: "none", color: "var(--g400)", cursor: "pointer" }}>
                  <Search style={{ width: 13, height: 13 }} />
                </button>
              </div>
            </div>
            <div style={{ flex: 1, overflowY: "auto", padding: "8px 6px" }}>
              <OrgTree nodes={ORG_TREE} selectedId={selectedOrg} onSelect={setSelectedOrg} />
            </div>
          </div>

          {/* ===== Right: 알림 설정 ===== */}
          <div style={{ flex: 1, minWidth: 0 }}>
            {/* 선택된 조직 표시 */}
            <div style={{ marginBottom: 14, display: "flex", alignItems: "center", gap: 8 }}>
              <span style={{ fontSize: 15, fontWeight: 700, color: "var(--g800)" }}>{orgName}</span>
              <span style={{ fontSize: 12.5, color: "var(--g400)" }}>알림 설정</span>
            </div>

            {/* 알림 섹션 */}
            {renderSection("개인정보 검출 알림 설정", "pii", "건 이상 검출 시 알림")}
            {renderSection("차단 알림 설정", "block", "건 이상 차단 발생 시 알림")}

            {/* 저장 */}
            <div style={{ display: "flex", justifyContent: "flex-end", marginTop: 8 }}>
              <button onClick={() => alert("알림 설정이 저장되었습니다.")}
                style={{ padding: "9px 28px", fontSize: 14, fontWeight: 600, borderRadius: 6, border: "none", background: "var(--or)", color: "#fff", cursor: "pointer" }}>
                저장
              </button>
            </div>
          </div>
        </div>

        {/* ===== 관리자 선택 팝업 ===== */}
        {adminPickerFor && (
          <div style={modalOverlay} onClick={() => setAdminPickerFor(null)}>
            <div style={{ background: "#fff", borderRadius: 10, width: 480, maxWidth: "96vw", maxHeight: "80vh", overflowY: "auto", boxShadow: "0 20px 60px rgba(0,0,0,.22)" }} onClick={(e) => e.stopPropagation()}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "16px 22px", borderBottom: "1px solid var(--g200)" }}>
                <span style={{ fontSize: 15, fontWeight: 700, color: "var(--g800)" }}>관리자 선택</span>
                <button onClick={() => setAdminPickerFor(null)} style={{ background: "none", border: "none", color: "var(--g400)", cursor: "pointer" }}>
                  <X style={{ width: 18, height: 18 }} />
                </button>
              </div>
              <div style={{ padding: "16px 22px" }}>
                <p style={{ fontSize: 12.5, color: "var(--g500)", marginBottom: 12 }}>관리자 설정에 등록된 관리자 목록입니다. 추가할 관리자를 선택하세요.</p>
                <table style={{ width: "100%", borderCollapse: "collapse" }}>
                  <thead>
                    <tr style={{ background: "var(--g50)" }}>
                      <th style={{ ...thS, width: 40 }}>
                        <input type="checkbox"
                          checked={REGISTERED_ADMINS.length > 0 && REGISTERED_ADMINS.every((a) => pickerChecked.has(a.id))}
                          onChange={() => {
                            if (REGISTERED_ADMINS.every((a) => pickerChecked.has(a.id))) setPickerChecked(new Set());
                            else setPickerChecked(new Set(REGISTERED_ADMINS.map((a) => a.id)));
                          }}
                          style={{ accentColor: "var(--or)", cursor: "pointer" }} />
                      </th>
                      <th style={thS}>관리자 명</th>
                      <th style={thS}>권한</th>
                      <th style={thS}>이메일</th>
                    </tr>
                  </thead>
                  <tbody>
                    {REGISTERED_ADMINS.map((a) => {
                      const alreadyAdded = config[adminPickerFor].admins.some((x) => x.id === a.id);
                      return (
                        <tr key={a.id}
                          style={{ opacity: alreadyAdded ? 0.4 : 1 }}
                          onMouseEnter={(e) => { if (!alreadyAdded) e.currentTarget.style.background = "var(--g50)"; }}
                          onMouseLeave={(e) => (e.currentTarget.style.background = "")}>
                          <td style={{ ...tdS, width: 40 }}>
                            <input type="checkbox" disabled={alreadyAdded} checked={pickerChecked.has(a.id) || alreadyAdded}
                              onChange={() => setPickerChecked((prev) => {
                                const next = new Set(prev);
                                if (next.has(a.id)) next.delete(a.id); else next.add(a.id);
                                return next;
                              })}
                              style={{ accentColor: "var(--or)", cursor: alreadyAdded ? "not-allowed" : "pointer" }} />
                          </td>
                          <td style={{ ...tdS, fontWeight: 600, color: "var(--g800)" }}>{a.name}{alreadyAdded ? <span style={{ fontSize: 11, color: "var(--g400)", marginLeft: 6 }}>(등록됨)</span> : ""}</td>
                          <td style={tdS}><span style={gradeBadgeS(a.grade)}>{a.grade}</span></td>
                          <td style={{ ...tdS, color: "var(--g600)" }}>{a.email}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
              <div style={{ display: "flex", justifyContent: "flex-end", gap: 8, padding: "14px 22px", borderTop: "1px solid var(--g100)" }}>
                <button onClick={() => setAdminPickerFor(null)}
                  style={{ padding: "7px 20px", fontSize: 13, fontWeight: 500, borderRadius: 6, border: "1px solid var(--g300)", background: "#fff", color: "var(--g600)", cursor: "pointer" }}>취소</button>
                <button onClick={confirmAdminPicker}
                  style={{ padding: "7px 20px", fontSize: 13, fontWeight: 600, borderRadius: 6, border: "none", background: "var(--or)", color: "#fff", cursor: "pointer" }}>추가</button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

/* ── 알림 섹션 카드 컴포넌트 ── */
function AlertSectionCard({ title, sectionKey, state, setState, thresholdLabel, onOpenPicker, onRemoveAdmin, onRemoveChecked }: {
  title: string; sectionKey: "block" | "pii"; state: AlertSectionWithAdmins;
  setState: (v: AlertSectionWithAdmins) => void; thresholdLabel: string;
  onOpenPicker: (key: "block" | "pii") => void;
  onRemoveAdmin: (key: "block" | "pii", id: string) => void;
  onRemoveChecked: (key: "block" | "pii", ids: Set<string>) => void;
}) {
  const [checked, setChecked] = useState<Set<string>>(new Set());
  const allChecked = state.admins.length > 0 && state.admins.every((a) => checked.has(a.id));

  return (
    <div style={secBox}>
      <div style={secHead}>{title}</div>
      {/* Toggle */}
      <div style={rowS}>
        <span style={labelS}>활성화</span>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <button type="button" style={state.enabled ? toggleOn : toggleOff} onClick={() => setState({ ...state, enabled: !state.enabled })}>
            <span style={state.enabled ? knobOn : knobOff} />
          </button>
          <span style={{ fontSize: 12.5, fontWeight: 500, color: state.enabled ? "#059669" : "var(--g400)" }}>{state.enabled ? "ON" : "OFF"}</span>
        </div>
      </div>
      {/* Threshold */}
      <div style={{ ...rowS, borderTop: "1px solid var(--g100)" }}>
        <span style={labelS}>임계치</span>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <input type="number" value={state.threshold} onChange={(e) => setState({ ...state, threshold: Number(e.target.value) })}
            style={{ ...inputS, width: 90, textAlign: "center" }} />
          <span style={{ fontSize: 13, color: "var(--g600)" }}>{thresholdLabel}</span>
        </div>
      </div>
      {/* Interval */}
      <div style={{ ...rowS, borderTop: "1px solid var(--g100)" }}>
        <span style={labelS}>알림 주기</span>
        <select value={state.interval} onChange={(e) => setState({ ...state, interval: e.target.value })} style={selectS}>
          <option value="실시간">실시간</option>
          <option value="1시간">1시간</option>
          <option value="1일">1일</option>
        </select>
      </div>
      {/* 알림 대상 관리자 */}
      <div style={{ borderTop: "1px solid var(--g100)", padding: "16px 20px" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
          <span style={{ fontSize: 13, fontWeight: 700, color: "var(--g800)" }}>알림 대상 관리자</span>
          <div style={{ display: "flex", gap: 6 }}>
            <button onClick={() => {
              if (checked.size === 0) return alert("삭제할 관리자를 선택하세요.");
              onRemoveChecked(sectionKey, checked);
              setChecked(new Set());
            }}
              style={{ display: "flex", alignItems: "center", gap: 4, padding: "0 10px", height: 28, borderRadius: 5, border: "1px solid var(--g300)", background: "#fff", fontSize: 11.5, fontWeight: 500, color: "var(--g600)", cursor: "pointer" }}>
              <Trash2 style={{ width: 12, height: 12 }} /> 삭제
            </button>
            <button onClick={() => onOpenPicker(sectionKey)}
              style={{ display: "flex", alignItems: "center", gap: 4, padding: "0 10px", height: 28, borderRadius: 5, border: "none", background: "var(--or)", fontSize: 11.5, fontWeight: 600, color: "#fff", cursor: "pointer" }}>
              <Plus style={{ width: 12, height: 12 }} /> 등록
            </button>
          </div>
        </div>
        <div style={{ border: "1px solid var(--g200)", borderRadius: 6, overflow: "hidden" }}>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ background: "var(--g50)" }}>
                <th style={{ ...thS, width: 40 }}>
                  <input type="checkbox" checked={allChecked}
                    onChange={() => { if (allChecked) setChecked(new Set()); else setChecked(new Set(state.admins.map((a) => a.id))); }}
                    style={{ accentColor: "var(--or)", cursor: "pointer" }} />
                </th>
                <th style={thS}>관리자 명</th>
                <th style={thS}>이메일</th>
              </tr>
            </thead>
            <tbody>
              {state.admins.map((a) => (
                <tr key={a.id}
                  onMouseEnter={(e) => (e.currentTarget.style.background = "var(--g50)")}
                  onMouseLeave={(e) => (e.currentTarget.style.background = "")}>
                  <td style={{ ...tdS, width: 40 }}>
                    <input type="checkbox" checked={checked.has(a.id)}
                      onChange={() => setChecked((prev) => { const n = new Set(prev); if (n.has(a.id)) n.delete(a.id); else n.add(a.id); return n; })}
                      style={{ accentColor: "var(--or)", cursor: "pointer" }} />
                  </td>
                  <td style={{ ...tdS, fontWeight: 600, color: "var(--g800)" }}>{a.name}</td>
                  <td style={{ ...tdS, color: "var(--g600)" }}>{a.email}</td>
                </tr>
              ))}
              {state.admins.length === 0 && (
                <tr><td colSpan={3} style={{ ...tdS, padding: "24px 12px", color: "var(--g400)" }}>등록된 관리자가 없습니다.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
