"use client";

import { type CSSProperties } from "react";

const card: CSSProperties = { background: "#fff", border: "1px solid var(--g200)", borderRadius: 8, overflow: "hidden", marginBottom: 16 };
const secHead: CSSProperties = { padding: "14px 20px", borderBottom: "1px solid var(--g100)", fontSize: 14, fontWeight: 700, color: "var(--g800)" };
const rowS: CSSProperties = { display: "flex", alignItems: "center", padding: "12px 20px", borderBottom: "1px solid var(--g100)" };
const labelS: CSSProperties = { width: 160, fontSize: 13, fontWeight: 600, color: "var(--g600)", flexShrink: 0 };
const valueS: CSSProperties = { fontSize: 13, color: "var(--g800)", fontWeight: 500 };

export default function LicenseInfoPage() {
  return (
    <div className="ml-[210px]">
      <div className="p-6">
        <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 20 }}>
          <div style={{ display: "flex", alignItems: "baseline", gap: 12 }}>
            <h1 style={{ fontSize: 19, fontWeight: 700, color: "var(--g800)" }}>라이선스 정보</h1>
            <p style={{ fontSize: 13, color: "var(--g500)", margin: 0 }}>현재 적용된 라이선스 정보를 확인합니다.</p>
          </div>
          <nav style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 12, color: "var(--g400)", flexShrink: 0, marginTop: 4 }}>
            홈 <span style={{ color: "var(--g300)" }}>›</span> 환경 설정 <span style={{ color: "var(--g300)" }}>›</span>
            <span style={{ color: "var(--g700)", fontWeight: 600 }}>라이선스 정보</span>
          </nav>
        </div>

        {/* 라이선스 기본 정보 */}
        <div style={card}>
          <div style={secHead}>라이선스 기본 정보</div>
          <div style={rowS}><span style={labelS}>제품명</span><span style={valueS}>GenAI 필터</span></div>
          <div style={rowS}><span style={labelS}>버전</span><span style={valueS}>V1.0</span></div>
          <div style={rowS}><span style={labelS}>라이선스 유형</span><span style={{ ...valueS, color: "#2563eb" }}>Enterprise</span></div>
          <div style={rowS}><span style={labelS}>라이선스 키</span><span style={{ ...valueS, fontFamily: "monospace", fontSize: 12 }}>AF-ENT-2026-XXXX-XXXX-XXXX-ABCD</span></div>
          <div style={rowS}><span style={labelS}>발급일</span><span style={valueS}>2026-04-01</span></div>
          <div style={{ ...rowS, borderBottom: "none" }}><span style={labelS}>만료일</span>
            <span style={valueS}>2027-04-01</span>
            <span style={{ marginLeft: 12, display: "inline-block", padding: "2px 10px", fontSize: 11, fontWeight: 600, borderRadius: 999, background: "#ecfdf5", color: "#059669" }}>유효</span>
          </div>
        </div>

        {/* 라이선스 사용 현황 */}
        <div style={card}>
          <div style={secHead}>사용 현황</div>
          <div style={rowS}><span style={labelS}>등록 사용자 수</span><span style={valueS}>150 / 500 명</span></div>
          <div style={rowS}><span style={labelS}>등록 AI 서비스</span><span style={valueS}>5 / 10 개</span></div>
          <div style={rowS}><span style={labelS}>필터 서버 수</span><span style={valueS}>2 / 5 대</span></div>
          <div style={{ ...rowS, borderBottom: "none" }}><span style={labelS}>일일 처리 한도</span><span style={valueS}>20,432 / 100,000 건</span></div>
        </div>

        {/* 활성화된 기능 */}
        <div style={card}>
          <div style={secHead}>활성화된 기능</div>
          <div style={{ padding: "16px 20px", display: "flex", flexWrap: "wrap", gap: 8 }}>
            {["프롬프트 필터링", "이미지 마스킹", "문서 마스킹", "AI NER", "실시간 모니터링", "알림 시스템"].map((f) => (
              <span key={f} style={{ display: "inline-block", padding: "5px 14px", fontSize: 12.5, fontWeight: 500, borderRadius: 20, background: "#eff6ff", color: "#2563eb", border: "1px solid #bfdbfe" }}>{f}</span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
