"use client";

import { useState, type CSSProperties, type ReactNode } from "react";
import { RefreshCw } from "lucide-react";

const cardS: CSSProperties = { background: "#fff", border: "1px solid var(--g200)", borderRadius: 8, overflow: "hidden", padding: "30px 28px 24px", display: "flex", flexDirection: "column", alignItems: "center" };
const thS: CSSProperties = { padding: "10px 0", fontWeight: 600, fontSize: 12.5, textAlign: "center", color: "var(--g500)", borderBottom: "1px solid var(--g200)", background: "var(--g50)" };
const tdS: CSSProperties = { padding: "12px 0", textAlign: "center", fontSize: 15, fontWeight: 700, color: "var(--g800)", borderBottom: "1px solid var(--g100)" };
const rowS: CSSProperties = { display: "flex", alignItems: "center", gap: 10, padding: "12px 0" };
const labelS: CSSProperties = { fontSize: 13, color: "var(--g600)", fontWeight: 500, display: "flex", alignItems: "center", gap: 4 };
const helpDot: CSSProperties = { width: 14, height: 14, borderRadius: "50%", border: "1px solid var(--g300)", display: "inline-flex", alignItems: "center", justifyContent: "center", fontSize: 10, color: "var(--g400)", cursor: "help" };
const saveBtn: CSSProperties = { display: "flex", alignItems: "center", gap: 5, padding: "8px 20px", borderRadius: 6, border: "none", background: "var(--or)", color: "#fff", fontSize: 13, fontWeight: 600, cursor: "pointer" };

function UsageRing({ percent, size = 130 }: { percent: number; size?: number }) {
  const stroke = 6;
  const r = (size - stroke) / 2;
  const cx = size / 2;
  const c = 2 * Math.PI * r;
  const offset = c - (percent / 100) * c;
  return (
    <svg width={size} height={size} style={{ transform: "rotate(-90deg)" }}>
      <circle cx={cx} cy={cx} r={r} fill="none" stroke="var(--g200)" strokeWidth={stroke} />
      {percent > 0 && <circle cx={cx} cy={cx} r={r} fill="none" stroke="var(--or, #e8513d)" strokeWidth={stroke} strokeDasharray={c} strokeDashoffset={offset} strokeLinecap="round" />}
    </svg>
  );
}

const CheckIcon = () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M20 6L9 17l-5-5"/></svg>;

/* 카드 컴포넌트 */
function LogCard({ icon, title, usagePct, usedSize, maxSize, days, setDays, showReset, onSave }: {
  icon: ReactNode; title: string; usagePct: number; usedSize: string; maxSize: string;
  days: number; setDays: (v: number) => void; showReset?: boolean; onSave: () => void;
}) {
  return (
    <div style={cardS}>
      <div style={{ position: "relative", width: 130, height: 130, marginBottom: 8 }}>
        <UsageRing percent={usagePct} />
        <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>{icon}</div>
      </div>
      <span style={{ fontSize: 14, fontWeight: 700, color: "var(--g800)", marginBottom: 20 }}>{title}</span>

      <table style={{ width: "100%", borderCollapse: "collapse", marginBottom: 20 }}>
        <thead><tr><th style={{ ...thS, width: "50%" }}>사용률</th><th style={{ ...thS, width: "50%" }}>사용량</th></tr></thead>
        <tbody><tr><td style={tdS}>{usagePct}%</td><td style={tdS}>{usedSize} / {maxSize}</td></tr></tbody>
      </table>

      <div style={{ width: "100%", ...rowS }}>
        <span style={labelS}>로그 보관일 설정 <span style={helpDot} title="로그를 보관할 기간을 설정합니다.">?</span></span>
        <input type="number" value={days} onChange={(e) => setDays(Math.max(1, Number(e.target.value)))}
          style={{ width: 70, height: 34, border: "1px solid var(--g300)", borderRadius: 6, padding: "0 10px", fontSize: 13, textAlign: "center", outline: "none", color: "var(--g800)" }} />
        <span style={{ fontSize: 13, color: "var(--g600)" }}>일</span>
      </div>

      {showReset && (
        <div style={{ width: "100%", ...rowS }}>
          <span style={labelS}>로그 초기화</span>
          <button onClick={() => { if (confirm(`${title}를 초기화하시겠습니까?`)) alert("로그 초기화 완료"); }}
            style={{ display: "flex", alignItems: "center", gap: 5, padding: "6px 14px", borderRadius: 6, border: "1px solid var(--g300)", background: "#fff", color: "var(--g600)", fontSize: 12.5, fontWeight: 500, cursor: "pointer" }}>
            <RefreshCw style={{ width: 13, height: 13 }} /> 로그 초기화하기
          </button>
        </div>
      )}

      <div style={{ width: "100%", display: "flex", justifyContent: "flex-end", marginTop: 12 }}>
        <button onClick={onSave} style={saveBtn}><CheckIcon /> 저장</button>
      </div>
    </div>
  );
}

/* SVG 아이콘들 */
const AuditIcon = () => (
  <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="var(--g500)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><polyline points="14 2 14 8 20 8" />
    <line x1="16" y1="13" x2="8" y2="13" /><line x1="16" y1="17" x2="8" y2="17" /><polyline points="10 9 9 9 8 9" />
  </svg>
);
const MonitorIcon = () => (
  <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="var(--g500)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <rect x="2" y="3" width="20" height="14" rx="2" /><line x1="8" y1="21" x2="16" y2="21" /><line x1="12" y1="17" x2="12" y2="21" />
    <polyline points="7 8 10 11 13 8 17 12" />
  </svg>
);
const PromptIcon = () => (
  <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="var(--g500)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
    <line x1="8" y1="9" x2="16" y2="9" /><line x1="8" y1="13" x2="12" y2="13" />
  </svg>
);
const BlockIcon = () => (
  <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="var(--g500)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="10" /><line x1="4.93" y1="4.93" x2="19.07" y2="19.07" />
  </svg>
);

export default function ResourcesPage() {
  const [auditDays, setAuditDays] = useState(365);
  const [monitorDays, setMonitorDays] = useState(365);
  const [promptDays, setPromptDays] = useState(365);
  const [fileDays, setFileDays] = useState(365);

  return (
    <div className="ml-[210px]">
      <div className="p-6">
        {/* Header */}
        <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 20 }}>
          <div style={{ display: "flex", alignItems: "baseline", gap: 12 }}>
            <h1 style={{ fontSize: 19, fontWeight: 700, color: "var(--g800)" }}>자원 관리</h1>
            <p style={{ fontSize: 13, color: "var(--g500)", margin: 0 }}>GenAI 필터 자원 관리를 설정합니다.</p>
          </div>
          <nav style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 12, color: "var(--g400)", flexShrink: 0, marginTop: 4 }}>
            홈 <span style={{ color: "var(--g300)" }}>›</span> 시스템 현황 <span style={{ color: "var(--g300)" }}>›</span>
            <span style={{ color: "var(--g700)", fontWeight: 600 }}>자원 관리</span>
          </nav>
        </div>

        {/* 카드 4개 - 2x2 */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
          <LogCard icon={<AuditIcon />} title="감사 로그" usagePct={0} usedSize="1MB" maxSize="10GB"
            days={auditDays} setDays={setAuditDays} onSave={() => alert("감사 로그 설정 저장")} />

          <LogCard icon={<MonitorIcon />} title="통합 모니터링 로그" usagePct={0} usedSize="0B" maxSize="10GB"
            days={monitorDays} setDays={setMonitorDays} showReset onSave={() => alert("통합 모니터링 로그 설정 저장")} />

          <LogCard icon={<PromptIcon />} title="프롬프트 로그" usagePct={3} usedSize="312MB" maxSize="10GB"
            days={promptDays} setDays={setPromptDays} showReset onSave={() => alert("프롬프트 로그 설정 저장")} />

          <LogCard icon={<BlockIcon />} title="첨부파일 로그" usagePct={1} usedSize="98MB" maxSize="10GB"
            days={fileDays} setDays={setFileDays} showReset onSave={() => alert("첨부파일 로그 설정 저장")} />
        </div>
      </div>
    </div>
  );
}
