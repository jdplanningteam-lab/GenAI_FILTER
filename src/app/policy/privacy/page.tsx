"use client";

import { useState, type CSSProperties } from "react";
import { useRouter } from "next/navigation";
import { Search, Trash2, Plus } from "lucide-react";

const card: CSSProperties = { background: "#fff", border: "1px solid var(--g200)", borderRadius: 8, overflow: "hidden" };
const thS: CSSProperties = { padding: "10px 16px", fontWeight: 600, fontSize: 12.5, textAlign: "center", borderBottom: "1px solid var(--g200)", whiteSpace: "nowrap", color: "var(--g600)" };
const tdS: CSSProperties = { padding: "10px 16px", textAlign: "center", borderBottom: "1px solid var(--g100)", fontSize: 13.5 };

const DEMO = [
  { id: "1", name: "기본 정책", target: "전체", date: "2026-01-15 10:00" },
  { id: "2", name: "정책 A", target: "사업본부, QC팀", date: "2026-02-15 09:00" },
  { id: "3", name: "정책 B", target: "연구소", date: "2026-03-01 14:30" },
  { id: "4", name: "정책 C", target: "이지은", date: "2026-03-10 11:00" },
  { id: "5", name: "정책 D", target: "—", date: "2026-03-20 16:00" },
];

export default function PrivacyPolicyListPage() {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<Set<string>>(new Set());

  const filtered = DEMO.filter((p) => p.name.toLowerCase().includes(search.toLowerCase()));
  const allSelected = filtered.length > 0 && filtered.every((p) => selected.has(p.id));

  const toggle = (id: string) => {
    const next = new Set(selected);
    next.has(id) ? next.delete(id) : next.add(id);
    setSelected(next);
  };
  const toggleAll = () => {
    if (allSelected) setSelected(new Set());
    else setSelected(new Set(filtered.map((p) => p.id)));
  };

  return (
    <div className="ml-[210px]">
      <div className="p-6">
        {/* Header */}
        <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 20 }}>
          <div style={{ display: "flex", alignItems: "baseline", gap: 12 }}>
            <h1 style={{ fontSize: 19, fontWeight: 700, color: "var(--g800)" }}>개인/민감정보 정책</h1>
            <p style={{ fontSize: 13, color: "var(--g500)", margin: 0 }}>개인정보 및 민감정보 검출 패턴 정책을 관리합니다.</p>
          </div>
          <nav style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 12, color: "var(--g400)", flexShrink: 0, marginTop: 4 }}>
            홈 <span style={{ color: "var(--g300)" }}>›</span> 정책 관리 <span style={{ color: "var(--g300)" }}>›</span>
            <span style={{ color: "var(--g700)", fontWeight: 600 }}>개인/민감정보 정책</span>
          </nav>
        </div>

        {/* 안내 */}
        <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "12px 16px", background: "#eff6ff", border: "1px solid #bfdbfe", borderRadius: 8, marginBottom: 16 }}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#3b82f6" strokeWidth="2"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/></svg>
          <span style={{ fontSize: 13, color: "#1e40af", fontWeight: 500 }}>기존 AIFILTER 와 동일한 정책 구조를 사용합니다.</span>
        </div>

        {/* Card */}
        <div style={card}>
          {/* Card header */}
          <div style={{ padding: "14px 20px", borderBottom: "1px solid var(--g100)", fontSize: 14, fontWeight: 700, color: "var(--g800)" }}>
            개인/민감정보 정책 목록
          </div>

          {/* Toolbar */}
          <div style={{ padding: "12px 20px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            {/* Search */}
            <div style={{ display: "flex", alignItems: "center", border: "1px solid var(--g300)", borderRadius: 6, background: "#fff", overflow: "hidden", height: 34, width: 280 }}>
              <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="검색어를 입력하세요."
                style={{ flex: 1, border: "none", outline: "none", padding: "0 12px", fontSize: 13, color: "var(--g700)" }} />
              <button style={{ padding: "0 10px", height: "100%", background: "none", border: "none", color: "var(--g400)", cursor: "pointer" }}>
                <Search style={{ width: 15, height: 15 }} />
              </button>
            </div>
            {/* Actions */}
            <div style={{ display: "flex", gap: 8 }}>
              <button onClick={() => { if (selected.size === 0) return alert("삭제할 정책을 선택하세요."); alert(`${selected.size}개 정책 삭제`); }}
                style={{ display: "flex", alignItems: "center", gap: 5, padding: "0 14px", height: 34, borderRadius: 6, border: "1px solid var(--g300)", background: "#fff", fontSize: 13, fontWeight: 500, color: "var(--g600)", cursor: "pointer" }}>
                <Trash2 style={{ width: 14, height: 14 }} /> 삭제
              </button>
              <button onClick={() => router.push("/policy/privacy/new")}
                style={{ display: "flex", alignItems: "center", gap: 5, padding: "0 14px", height: 34, borderRadius: 6, border: "none", background: "var(--or)", fontSize: 13, fontWeight: 600, color: "#fff", cursor: "pointer" }}>
                <Plus style={{ width: 14, height: 14 }} /> 정책 등록
              </button>
            </div>
          </div>

          {/* Table */}
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ background: "var(--g50)" }}>
                <th style={{ ...thS, width: 40 }}>
                  <input type="checkbox" checked={allSelected} onChange={toggleAll} style={{ accentColor: "var(--or)", cursor: "pointer" }} />
                </th>
                <th style={thS}>정책 명 ↑</th>
                <th style={thS}>적용 대상</th>
                <th style={thS}>업데이트 일시 ↑</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((p) => (
                <tr key={p.id} style={{ cursor: "pointer" }}
                  onMouseEnter={(e) => (e.currentTarget.style.background = "var(--g50)")}
                  onMouseLeave={(e) => (e.currentTarget.style.background = "")}
                  onClick={() => router.push(`/policy/privacy/${p.id}`)}
                >
                  <td style={{ ...tdS, width: 40 }} onClick={(e) => e.stopPropagation()}>
                    {p.name === "기본 정책" ? null : <input type="checkbox" checked={selected.has(p.id)} onChange={() => toggle(p.id)} style={{ accentColor: "var(--or)", cursor: "pointer" }} />}
                  </td>
                  <td style={{ ...tdS, fontWeight: 600, color: "var(--g800)" }}>{p.name}</td>
                  <td style={{ ...tdS, color: p.target === "—" ? "var(--g300)" : "var(--g600)" }}>{p.target}</td>
                  <td style={{ ...tdS, color: "var(--g500)" }}>{p.date}</td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr><td colSpan={4} style={{ ...tdS, padding: "48px 16px", color: "var(--g400)" }}>정책이 없습니다.</td></tr>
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
      </div>
    </div>
  );
}
