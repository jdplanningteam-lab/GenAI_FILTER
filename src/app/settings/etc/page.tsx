"use client";

import { useState, type CSSProperties } from "react";

const card: CSSProperties = { background: "#fff", border: "1px solid var(--g200)", borderRadius: 8, overflow: "hidden", marginBottom: 16 };
const secHead: CSSProperties = { padding: "14px 20px", borderBottom: "1px solid var(--g100)", fontSize: 14, fontWeight: 700, color: "var(--g800)" };
const rowS: CSSProperties = { display: "flex", alignItems: "center", padding: "14px 20px", gap: 16 };
const labelS: CSSProperties = { width: 160, fontSize: 13, fontWeight: 600, color: "var(--g700)", flexShrink: 0 };
const inputS: CSSProperties = { height: 36, border: "1px solid var(--g300)", borderRadius: 6, padding: "0 12px", fontSize: 14, color: "var(--g800)", outline: "none", textAlign: "center", width: 80 };

export default function EtcSettingsPage() {
  const [saveTurn, setSaveTurn] = useState(3);

  return (
    <div className="ml-[210px]">
      <div className="p-6">
        <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 20 }}>
          <div style={{ display: "flex", alignItems: "baseline", gap: 12 }}>
            <h1 style={{ fontSize: 19, fontWeight: 700, color: "var(--g800)" }}>기타 설정</h1>
            <p style={{ fontSize: 13, color: "var(--g500)", margin: 0 }}>시스템 기타 설정을 관리합니다.</p>
          </div>
          <nav style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 12, color: "var(--g400)", flexShrink: 0, marginTop: 4 }}>
            홈 <span style={{ color: "var(--g300)" }}>›</span> 시스템 Tools <span style={{ color: "var(--g300)" }}>›</span>
            <span style={{ color: "var(--g700)", fontWeight: 600 }}>기타 설정</span>
          </nav>
        </div>

        <div style={card}>
          <div style={secHead}>저장 턴 설정</div>
          <div style={rowS}>
            <span style={labelS}>프롬프트 저장 턴 수</span>
            <input type="number" value={saveTurn} min={1} max={99}
              onChange={(e) => setSaveTurn(Math.max(1, Math.min(99, Number(e.target.value))))}
              style={inputS} />
            <span style={{ fontSize: 13, color: "var(--g500)" }}>회</span>
          </div>
          <div style={{ padding: "0 20px 16px", fontSize: 12.5, color: "var(--g400)", lineHeight: 1.6 }}>
            사용자와 AI 서비스 간 대화에서 최근 {saveTurn}회 턴까지의 프롬프트를 저장합니다.
          </div>
        </div>

        <div style={{ display: "flex", justifyContent: "flex-end" }}>
          <button onClick={() => alert("기타 설정 저장")}
            style={{ padding: "9px 28px", borderRadius: 6, border: "none", background: "var(--or)", color: "#fff", fontSize: 14, fontWeight: 600, cursor: "pointer" }}>
            저장
          </button>
        </div>
      </div>
    </div>
  );
}
