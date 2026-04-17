"use client";

import { useState, type CSSProperties } from "react";
import { Search, Trash2, Plus } from "lucide-react";

const card: CSSProperties = { background: "#fff", border: "1px solid var(--g200)", borderRadius: 8, overflow: "hidden" };
const thS: CSSProperties = { padding: "10px 16px", fontWeight: 600, fontSize: 12.5, textAlign: "center", borderBottom: "1px solid var(--g200)", whiteSpace: "nowrap", color: "var(--g600)" };
const tdS: CSSProperties = { padding: "10px 16px", textAlign: "center", borderBottom: "1px solid var(--g100)", fontSize: 13.5 };

interface FilterServer {
  id: string;
  name: string;
  ip: string;
  port: number;
  description: string;
  traffic: number;
  loadPercent: number;
  status: "정상" | "중지" | "점검";
}

export default function FilterServersPage() {
  const [servers] = useState<FilterServer[]>([
    { id: "1", name: "GenAI-Filter-01", ip: "10.54.102.100", port: 8443, description: "운영 필터 서버 #1", traffic: 12450, loadPercent: 45, status: "정상" },
    { id: "2", name: "GenAI-Filter-02", ip: "10.54.102.101", port: 8443, description: "운영 필터 서버 #2", traffic: 8320, loadPercent: 62, status: "정상" },
  ]);

  const [search, setSearch] = useState("");
  const [checked, setChecked] = useState<Set<string>>(new Set());
  const [showRegister, setShowRegister] = useState(false);

  const filtered = servers.filter((s) => s.name.toLowerCase().includes(search.toLowerCase()));
  const allChecked = filtered.length > 0 && filtered.every((s) => checked.has(s.id));

  const toggleAll = () => {
    if (allChecked) setChecked(new Set());
    else setChecked(new Set(filtered.map((s) => s.id)));
  };

  const toggleOne = (id: string) => {
    setChecked((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const loadBarColor = (pct: number) => {
    if (pct >= 80) return "var(--or, #e8513d)";
    if (pct >= 50) return "#f59e0b";
    return "#10b981";
  };

  return (
    <div className="ml-[210px]">
      <div className="p-6">
        {/* Header */}
        <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 20 }}>
          <div style={{ display: "flex", alignItems: "baseline", gap: 12 }}>
            <h1 style={{ fontSize: 19, fontWeight: 700, color: "var(--g800)" }}>필터 서버 관리</h1>
            <p style={{ fontSize: 13, color: "var(--g500)", margin: 0 }}>인라인 프록시 기반 GenAI 필터 서버를 관리합니다.</p>
          </div>
          <nav style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 12, color: "var(--g400)", flexShrink: 0, marginTop: 4 }}>
            홈 <span style={{ color: "var(--g300)" }}>›</span> 환경 설정 <span style={{ color: "var(--g300)" }}>›</span>
            <span style={{ color: "var(--g700)", fontWeight: 600 }}>필터 서버 관리</span>
          </nav>
        </div>

        {/* Card */}
        <div style={card}>
          {/* Card header */}
          <div style={{ padding: "14px 20px", borderBottom: "1px solid var(--g100)", fontSize: 14, fontWeight: 700, color: "var(--g800)" }}>
            필터 서버 목록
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
              <button onClick={() => { if (checked.size === 0) return alert("삭제할 서버를 선택하세요."); alert(`${checked.size}개 서버 삭제`); }}
                style={{ display: "flex", alignItems: "center", gap: 5, padding: "0 14px", height: 34, borderRadius: 6, border: "1px solid var(--g300)", background: "#fff", fontSize: 13, fontWeight: 500, color: "var(--g600)", cursor: "pointer" }}>
                <Trash2 style={{ width: 14, height: 14 }} /> 삭제
              </button>
              <button onClick={() => setShowRegister(true)}
                style={{ display: "flex", alignItems: "center", gap: 5, padding: "0 14px", height: 34, borderRadius: 6, border: "none", background: "var(--or)", fontSize: 13, fontWeight: 600, color: "#fff", cursor: "pointer" }}>
                <Plus style={{ width: 14, height: 14 }} /> 등록
              </button>
            </div>
          </div>

          {/* Table */}
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ background: "var(--g50)" }}>
                <th style={{ ...thS, width: 40 }}>
                  <input type="checkbox" checked={allChecked} onChange={toggleAll} style={{ accentColor: "var(--or)", cursor: "pointer" }} />
                </th>
                <th style={thS}>필터 서버 명</th>
                <th style={thS}>필터 서버 IP</th>
                <th style={thS}>포트</th>
                <th style={thS}>설명</th>
                <th style={thS}>트래픽 (건/일)</th>
                <th style={{ ...thS, width: 140 }}>부하율 (%)</th>
                <th style={thS}>연결 상태</th>
                <th style={thS}>재시작</th>
                <th style={thS}>상세 조회</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((s) => (
                <tr key={s.id}
                  onMouseEnter={(e) => (e.currentTarget.style.background = "var(--g50)")}
                  onMouseLeave={(e) => (e.currentTarget.style.background = "")}
                >
                  <td style={{ ...tdS, width: 40 }} onClick={(e) => e.stopPropagation()}>
                    <input type="checkbox" checked={checked.has(s.id)} onChange={() => toggleOne(s.id)} style={{ accentColor: "var(--or)", cursor: "pointer" }} />
                  </td>
                  <td style={{ ...tdS, fontWeight: 600, color: "var(--g800)" }}>{s.name}</td>
                  <td style={{ ...tdS, fontFamily: "monospace", fontSize: 12.5, color: "var(--g600)" }}>{s.ip}</td>
                  <td style={{ ...tdS, fontFamily: "monospace", fontSize: 12.5, color: "var(--g600)" }}>{s.port}</td>
                  <td style={{ ...tdS, color: "var(--g500)" }}>{s.description}</td>
                  <td style={{ ...tdS, color: "var(--g700)" }}>{s.traffic.toLocaleString()}</td>
                  <td style={tdS}>
                    <div style={{ display: "flex", alignItems: "center", gap: 8, justifyContent: "center" }}>
                      <div style={{ flex: 1, height: 7, background: "var(--g100)", borderRadius: 4, overflow: "hidden", maxWidth: 80 }}>
                        <div style={{ width: `${s.loadPercent}%`, height: "100%", borderRadius: 4, background: loadBarColor(s.loadPercent) }} />
                      </div>
                      <span style={{ fontSize: 12, color: "var(--g600)", minWidth: 32, textAlign: "right" }}>{s.loadPercent}%</span>
                    </div>
                  </td>
                  <td style={tdS}>
                    <span style={{ display: "inline-block", padding: "2px 10px", fontSize: 11.5, fontWeight: 600, borderRadius: 999, background: "#ecfdf5", color: "#059669" }}>{s.status}</span>
                  </td>
                  <td style={tdS}>
                    <button style={{ padding: "3px 10px", fontSize: 11.5, fontWeight: 500, borderRadius: 4, border: "1px solid var(--g300)", background: "#fff", color: "var(--g600)", cursor: "pointer" }} onClick={() => alert(`${s.name} 재시작`)}>재시작</button>
                  </td>
                  <td style={tdS}>
                    <button style={{ padding: "3px 10px", fontSize: 11.5, fontWeight: 500, borderRadius: 4, border: "1px solid var(--g300)", background: "#fff", color: "var(--g600)", cursor: "pointer" }} onClick={() => alert(`${s.name} 상세 조회`)}>상세 조회</button>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr><td colSpan={10} style={{ ...tdS, padding: "48px 16px", color: "var(--g400)" }}>필터 서버가 없습니다.</td></tr>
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

        {/* Register Modal */}
        {showRegister && (
          <div
            style={{ position: "fixed", inset: 0, zIndex: 300, background: "rgba(0,0,0,.45)", display: "flex", alignItems: "center", justifyContent: "center" }}
            onClick={() => setShowRegister(false)}
          >
            <div
              style={{ background: "#fff", borderRadius: 10, width: 520, maxWidth: "96vw", boxShadow: "0 20px 60px rgba(0,0,0,.22)" }}
              onClick={(e) => e.stopPropagation()}
            >
              {/* Modal header */}
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "16px 22px", borderBottom: "1px solid var(--g200)" }}>
                <span style={{ fontSize: 15, fontWeight: 700, color: "var(--g800)" }}>필터 서버 등록</span>
                <button
                  onClick={() => setShowRegister(false)}
                  style={{ background: "none", border: "none", fontSize: 18, color: "var(--g400)", cursor: "pointer", padding: "2px 6px", lineHeight: 1 }}
                >
                  ✕
                </button>
              </div>

              {/* Modal body */}
              <div style={{ padding: "20px 22px", display: "flex", flexDirection: "column", gap: 16 }}>
                <div>
                  <label style={{ display: "block", fontSize: 13, fontWeight: 600, color: "var(--g700)", marginBottom: 6 }}>필터 서버 IP</label>
                  <input
                    type="text"
                    placeholder="예: 10.54.102.100"
                    style={{ width: "100%", height: 36, border: "1px solid var(--g300)", borderRadius: 6, padding: "0 12px", fontSize: 13, color: "var(--g800)", outline: "none", boxSizing: "border-box" }}
                  />
                </div>
                <div>
                  <label style={{ display: "block", fontSize: 13, fontWeight: 600, color: "var(--g700)", marginBottom: 6 }}>포트</label>
                  <input
                    type="text"
                    placeholder="예: 8443"
                    style={{ width: "100%", height: 36, border: "1px solid var(--g300)", borderRadius: 6, padding: "0 12px", fontSize: 13, color: "var(--g800)", outline: "none", boxSizing: "border-box" }}
                  />
                </div>
                <div>
                  <label style={{ display: "block", fontSize: 13, fontWeight: 600, color: "var(--g700)", marginBottom: 6 }}>설명</label>
                  <textarea
                    placeholder="서버 설명을 입력하세요."
                    style={{ width: "100%", height: 80, border: "1px solid var(--g300)", borderRadius: 6, padding: "8px 12px", fontSize: 13, color: "var(--g800)", outline: "none", resize: "vertical", boxSizing: "border-box" }}
                  />
                </div>
              </div>

              {/* Modal footer */}
              <div style={{ display: "flex", justifyContent: "flex-end", gap: 8, padding: "14px 22px", borderTop: "1px solid var(--g100)" }}>
                <button
                  onClick={() => setShowRegister(false)}
                  style={{ padding: "7px 20px", fontSize: 13, fontWeight: 500, borderRadius: 6, border: "1px solid var(--g300)", background: "#fff", color: "var(--g600)", cursor: "pointer" }}
                >
                  취소
                </button>
                <button
                  style={{ padding: "7px 20px", fontSize: 13, fontWeight: 600, borderRadius: 6, border: "none", background: "var(--or, #e8513d)", color: "#fff", cursor: "pointer" }}
                >
                  등록
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
