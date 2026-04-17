"use client";

import { useState, type CSSProperties } from "react";

const card: CSSProperties = { background: "#fff", border: "1px solid var(--g200)", borderRadius: 8, overflow: "hidden" };
const secHead: CSSProperties = { padding: "14px 20px", borderBottom: "1px solid var(--g100)", fontSize: 14, fontWeight: 700, color: "var(--g800)" };
const rowS: CSSProperties = { display: "flex", alignItems: "center", padding: "14px 20px", gap: 16 };
const labelS: CSSProperties = { width: 140, fontSize: 13, fontWeight: 600, color: "var(--g700)", flexShrink: 0 };
const inputS: CSSProperties = { height: 36, border: "1px solid var(--g300)", borderRadius: 6, padding: "0 12px", fontSize: 13, color: "var(--g800)", outline: "none", flex: 1, maxWidth: 360 };

export default function SmtpPage() {
  const [form, setForm] = useState({ host: "smtp.company.com", port: "587", encryption: "TLS", username: "noreply@company.com", password: "", senderName: "GenAI 필터", senderEmail: "noreply@company.com" });

  return (
    <div className="ml-[210px]">
      <div className="p-6">
        <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 20 }}>
          <div style={{ display: "flex", alignItems: "baseline", gap: 12 }}>
            <h1 style={{ fontSize: 19, fontWeight: 700, color: "var(--g800)" }}>SMTP 설정</h1>
            <p style={{ fontSize: 13, color: "var(--g500)", margin: 0 }}>이메일 알림 발송을 위한 SMTP 서버를 설정합니다.</p>
          </div>
          <nav style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 12, color: "var(--g400)", flexShrink: 0, marginTop: 4 }}>
            홈 <span style={{ color: "var(--g300)" }}>›</span> 환경 설정 <span style={{ color: "var(--g300)" }}>›</span>
            <span style={{ color: "var(--g700)", fontWeight: 600 }}>SMTP 설정</span>
          </nav>
        </div>

        <div style={card}>
          <div style={secHead}>SMTP 서버 설정</div>
          <div style={{ ...rowS, borderBottom: "1px solid var(--g100)" }}>
            <span style={labelS}>SMTP 호스트 <span style={{ color: "var(--or)" }}>*</span></span>
            <input value={form.host} onChange={(e) => setForm({ ...form, host: e.target.value })} placeholder="smtp.example.com" style={inputS} />
          </div>
          <div style={{ ...rowS, borderBottom: "1px solid var(--g100)" }}>
            <span style={labelS}>포트 <span style={{ color: "var(--or)" }}>*</span></span>
            <input value={form.port} onChange={(e) => setForm({ ...form, port: e.target.value })} placeholder="587" style={{ ...inputS, maxWidth: 120 }} />
          </div>
          <div style={{ ...rowS, borderBottom: "1px solid var(--g100)" }}>
            <span style={labelS}>암호화 방식</span>
            <select value={form.encryption} onChange={(e) => setForm({ ...form, encryption: e.target.value })}
              style={{ ...inputS, maxWidth: 160, background: "#fff" }}>
              <option value="없음">없음</option><option value="TLS">TLS</option><option value="SSL">SSL</option>
            </select>
          </div>
          <div style={{ ...rowS, borderBottom: "1px solid var(--g100)" }}>
            <span style={labelS}>사용자 이름</span>
            <input value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} style={inputS} />
          </div>
          <div style={{ ...rowS, borderBottom: "1px solid var(--g100)" }}>
            <span style={labelS}>비밀번호</span>
            <input type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} placeholder="********" style={inputS} />
          </div>
          <div style={{ ...rowS, borderBottom: "1px solid var(--g100)" }}>
            <span style={labelS}>발신자 이름</span>
            <input value={form.senderName} onChange={(e) => setForm({ ...form, senderName: e.target.value })} style={inputS} />
          </div>
          <div style={rowS}>
            <span style={labelS}>발신자 이메일</span>
            <input value={form.senderEmail} onChange={(e) => setForm({ ...form, senderEmail: e.target.value })} style={inputS} />
          </div>
        </div>

        <div style={{ display: "flex", justifyContent: "flex-end", gap: 8, marginTop: 16 }}>
          <button onClick={() => alert("테스트 메일 발송")} style={{ padding: "9px 20px", borderRadius: 6, border: "1px solid var(--g300)", background: "#fff", color: "var(--g600)", fontSize: 13, fontWeight: 500, cursor: "pointer" }}>테스트 발송</button>
          <button onClick={() => alert("SMTP 설정 저장")} style={{ padding: "9px 20px", borderRadius: 6, border: "none", background: "var(--or)", color: "#fff", fontSize: 13, fontWeight: 600, cursor: "pointer" }}>저장</button>
        </div>
      </div>
    </div>
  );
}
