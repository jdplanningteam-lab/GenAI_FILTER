"use client";

import { useState, type CSSProperties } from "react";
import { Search } from "lucide-react";

const card: CSSProperties = { background: "#fff", border: "1px solid var(--g200)", borderRadius: 8, overflow: "hidden" };
const thS: CSSProperties = { padding: "10px 16px", fontWeight: 600, fontSize: 12.5, textAlign: "center", borderBottom: "1px solid var(--g200)", whiteSpace: "nowrap", color: "var(--g600)" };
const tdS: CSSProperties = { padding: "10px 16px", textAlign: "center", borderBottom: "1px solid var(--g100)", fontSize: 13.5 };

interface Engine {
  id: string;
  name: string;
  type: string;
  status: "연결완료" | "연결실패";
  ip: string;
  port: number;
}

export default function EnginesPage() {
  const [engines, setEngines] = useState<Engine[]>([
    { id: "2", name: "개인정보 검출 엔진", type: "PII Detection", status: "연결완료", ip: "10.54.102.51", port: 9002 },
    { id: "3", name: "AI NER 엔진", type: "NER", status: "연결실패", ip: "10.54.102.52", port: 9003 },
  ]);

  const [search, setSearch] = useState("");

  const filtered = engines.filter((e) => e.name.toLowerCase().includes(search.toLowerCase()));

  const handleRestart = (id: string) => {
    setEngines((prev) =>
      prev.map((e) => (e.id === id ? { ...e, status: "연결완료" } : e))
    );
  };

  return (
    <div className="ml-[210px]">
      <div className="p-6">
        {/* Header */}
        <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 20 }}>
          <div style={{ display: "flex", alignItems: "baseline", gap: 12 }}>
            <h1 style={{ fontSize: 19, fontWeight: 700, color: "var(--g800)" }}>엔진 관리</h1>
            <p style={{ fontSize: 13, color: "var(--g500)", margin: 0 }}>등록된 엔진의 상태를 확인하고 관리합니다.</p>
          </div>
          <nav style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 12, color: "var(--g400)", flexShrink: 0, marginTop: 4 }}>
            홈 <span style={{ color: "var(--g300)" }}>›</span> 환경 설정 <span style={{ color: "var(--g300)" }}>›</span>
            <span style={{ color: "var(--g700)", fontWeight: 600 }}>엔진 관리</span>
          </nav>
        </div>

        {/* Card */}
        <div style={card}>
          {/* Card header */}
          <div style={{ padding: "14px 20px", borderBottom: "1px solid var(--g100)", fontSize: 14, fontWeight: 700, color: "var(--g800)" }}>
            엔진 목록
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
            <div />
          </div>

          {/* Table */}
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ background: "var(--g50)" }}>
                <th style={thS}>엔진명</th>
                <th style={thS}>유형</th>
                <th style={thS}>IP</th>
                <th style={thS}>포트</th>
                <th style={thS}>엔진 상태</th>
                <th style={thS}>관리</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((engine) => (
                <tr key={engine.id}
                  onMouseEnter={(e) => (e.currentTarget.style.background = "var(--g50)")}
                  onMouseLeave={(e) => (e.currentTarget.style.background = "")}
                >
                  <td style={{ ...tdS, fontWeight: 600, color: "var(--g800)" }}>{engine.name}</td>
                  <td style={{ ...tdS, color: "var(--g600)" }}>{engine.type}</td>
                  <td style={{ ...tdS, fontFamily: "monospace", fontSize: 12.5, color: "var(--g600)" }}>{engine.ip}</td>
                  <td style={{ ...tdS, fontFamily: "monospace", fontSize: 12.5, color: "var(--g600)" }}>{engine.port}</td>
                  <td style={tdS}>
                    <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
                      <span style={{ width: 8, height: 8, borderRadius: "50%", background: engine.status === "연결완료" ? "#10b981" : "#ef4444" }} />
                      <span style={{ fontSize: 12, fontWeight: 500, color: engine.status === "연결완료" ? "#059669" : "#dc2626" }}>{engine.status}</span>
                    </span>
                  </td>
                  <td style={tdS}>
                    <button
                      onClick={() => handleRestart(engine.id)}
                      style={{ padding: "3px 10px", fontSize: 11.5, fontWeight: 500, borderRadius: 4, border: "1px solid var(--g300)", background: "#fff", color: "var(--g600)", cursor: "pointer" }}
                    >
                      재시작
                    </button>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr><td colSpan={6} style={{ ...tdS, padding: "48px 16px", color: "var(--g400)" }}>엔진이 없습니다.</td></tr>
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
