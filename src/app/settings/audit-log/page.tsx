"use client";

import { useState, type CSSProperties } from "react";
import { Search, Download } from "lucide-react";

const card: CSSProperties = { background: "#fff", border: "1px solid var(--g200)", borderRadius: 8, overflow: "hidden" };
const thS: CSSProperties = { padding: "10px 16px", fontWeight: 600, fontSize: 12.5, textAlign: "center", borderBottom: "1px solid var(--g200)", whiteSpace: "nowrap", color: "var(--g600)" };
const tdS: CSSProperties = { padding: "10px 16px", textAlign: "center", borderBottom: "1px solid var(--g100)", fontSize: 13 };

interface AuditLog {
  id: string;
  timestamp: string;
  userId: string;
  userName: string;
  action: string;
  target: string;
  ip: string;
  result: "성공" | "실패";
}

const LOGS: AuditLog[] = [
  { id: "a1", timestamp: "2026-04-15 14:32:10", userId: "admin", userName: "관리자", action: "로그인", target: "시스템", ip: "192.168.1.10", result: "성공" },
  { id: "a2", timestamp: "2026-04-15 14:30:05", userId: "minsu.kim", userName: "김민수", action: "정책 수정", target: "AI 서비스 정책 A", ip: "192.168.1.101", result: "성공" },
  { id: "a3", timestamp: "2026-04-15 14:25:44", userId: "admin", userName: "관리자", action: "사용자 등록", target: "정하늘 (sky.jung)", ip: "192.168.1.10", result: "성공" },
  { id: "a4", timestamp: "2026-04-15 13:50:22", userId: "jieun.lee", userName: "이지은", action: "로그인", target: "시스템", ip: "192.168.1.102", result: "성공" },
  { id: "a5", timestamp: "2026-04-15 13:48:15", userId: "unknown", userName: "-", action: "로그인 시도", target: "시스템", ip: "10.0.0.55", result: "실패" },
  { id: "a6", timestamp: "2026-04-15 13:20:33", userId: "admin", userName: "관리자", action: "알림 설정 변경", target: "차단 알림", ip: "192.168.1.10", result: "성공" },
  { id: "a7", timestamp: "2026-04-15 12:45:10", userId: "sjpark", userName: "박서준", action: "엔진 재시작", target: "프롬프트 분석 엔진", ip: "192.168.1.110", result: "성공" },
  { id: "a8", timestamp: "2026-04-15 11:30:55", userId: "admin", userName: "관리자", action: "관리자 등록", target: "최유라 (yura.choi)", ip: "192.168.1.10", result: "성공" },
  { id: "a9", timestamp: "2026-04-15 10:15:42", userId: "minsu.kim", userName: "김민수", action: "필터 서버 등록", target: "GenAI-Filter-03", ip: "192.168.1.101", result: "성공" },
  { id: "a10", timestamp: "2026-04-15 09:05:18", userId: "admin", userName: "관리자", action: "SMTP 설정 변경", target: "SMTP 서버", ip: "192.168.1.10", result: "성공" },
  { id: "a11", timestamp: "2026-04-14 17:20:30", userId: "jieun.lee", userName: "이지은", action: "로그아웃", target: "시스템", ip: "192.168.1.102", result: "성공" },
  { id: "a12", timestamp: "2026-04-14 16:45:12", userId: "admin", userName: "관리자", action: "보안 설정 변경", target: "비밀번호 정책", ip: "192.168.1.10", result: "성공" },
  { id: "a13", timestamp: "2026-04-14 15:30:08", userId: "unknown", userName: "-", action: "로그인 시도", target: "시스템", ip: "10.0.0.88", result: "실패" },
  { id: "a14", timestamp: "2026-04-14 14:10:55", userId: "sjpark", userName: "박서준", action: "정책 등록", target: "개인/민감정보 정책 C", ip: "192.168.1.110", result: "성공" },
  { id: "a15", timestamp: "2026-04-14 09:00:22", userId: "admin", userName: "관리자", action: "로그인", target: "시스템", ip: "192.168.1.10", result: "성공" },
];

export default function AuditLogPage() {
  const [search, setSearch] = useState("");
  const filtered = LOGS.filter((l) => {
    const q = search.toLowerCase();
    return l.userName.toLowerCase().includes(q) || l.action.toLowerCase().includes(q) || l.userId.toLowerCase().includes(q) || l.target.toLowerCase().includes(q);
  });

  return (
    <div className="ml-[210px]">
      <div className="p-6">
        <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 20 }}>
          <div style={{ display: "flex", alignItems: "baseline", gap: 12 }}>
            <h1 style={{ fontSize: 19, fontWeight: 700, color: "var(--g800)" }}>감사 로그</h1>
            <p style={{ fontSize: 13, color: "var(--g500)", margin: 0 }}>관리자 활동 이력을 조회합니다.</p>
          </div>
          <nav style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 12, color: "var(--g400)", flexShrink: 0, marginTop: 4 }}>
            홈 <span style={{ color: "var(--g300)" }}>›</span> 환경 설정 <span style={{ color: "var(--g300)" }}>›</span>
            <span style={{ color: "var(--g700)", fontWeight: 600 }}>감사 로그</span>
          </nav>
        </div>

        <div style={card}>
          <div style={{ padding: "14px 20px", borderBottom: "1px solid var(--g100)", fontSize: 14, fontWeight: 700, color: "var(--g800)" }}>감사 로그 목록</div>
          <div style={{ padding: "12px 20px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <div style={{ display: "flex", alignItems: "center", border: "1px solid var(--g300)", borderRadius: 6, overflow: "hidden", height: 34, width: 280 }}>
              <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="검색어를 입력하세요."
                style={{ flex: 1, border: "none", outline: "none", padding: "0 12px", fontSize: 13, color: "var(--g700)" }} />
              <button style={{ padding: "0 10px", height: "100%", background: "none", border: "none", color: "var(--g400)", cursor: "pointer" }}>
                <Search style={{ width: 15, height: 15 }} />
              </button>
            </div>
            <button onClick={() => alert("엑셀 다운로드")}
              style={{ display: "flex", alignItems: "center", gap: 5, padding: "0 14px", height: 34, borderRadius: 6, border: "1px solid var(--g300)", background: "#fff", fontSize: 13, fontWeight: 500, color: "var(--g600)", cursor: "pointer" }}>
              <Download style={{ width: 14, height: 14 }} /> 엑셀 다운로드
            </button>
          </div>

          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ background: "var(--g50)" }}>
                <th style={thS}>일시</th>
                <th style={thS}>사용자 ID</th>
                <th style={thS}>사용자 명</th>
                <th style={thS}>활동</th>
                <th style={thS}>대상</th>
                <th style={thS}>IP</th>
                <th style={thS}>결과</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((l) => (
                <tr key={l.id} onMouseEnter={(e) => (e.currentTarget.style.background = "var(--g50)")} onMouseLeave={(e) => (e.currentTarget.style.background = "")}>
                  <td style={{ ...tdS, fontSize: 12, color: "var(--g500)", fontFamily: "monospace" }}>{l.timestamp}</td>
                  <td style={{ ...tdS, fontFamily: "monospace", fontSize: 12, color: "var(--g600)" }}>{l.userId}</td>
                  <td style={{ ...tdS, fontWeight: 600, color: "var(--g800)" }}>{l.userName}</td>
                  <td style={{ ...tdS, color: "var(--g700)" }}>{l.action}</td>
                  <td style={{ ...tdS, color: "var(--g600)" }}>{l.target}</td>
                  <td style={{ ...tdS, fontFamily: "monospace", fontSize: 12, color: "var(--g500)" }}>{l.ip}</td>
                  <td style={tdS}>
                    <span style={{ display: "inline-block", padding: "2px 10px", fontSize: 11.5, fontWeight: 600, borderRadius: 999, background: l.result === "성공" ? "#ecfdf5" : "#fef2f2", color: l.result === "성공" ? "#059669" : "#dc2626" }}>{l.result}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "12px 20px", borderTop: "1px solid var(--g100)" }}>
            <span style={{ fontSize: 12.5, color: "var(--g500)" }}>1 - {filtered.length} / {filtered.length}</span>
            <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
              <button disabled style={{ minWidth: 28, height: 28, padding: "0 8px", borderRadius: 4, border: "1px solid var(--g200)", background: "#fff", fontSize: 13, color: "var(--g600)", opacity: 0.35 }}>이전</button>
              <button style={{ minWidth: 28, height: 28, padding: "0 8px", borderRadius: 4, border: "1px solid var(--or)", background: "var(--or)", fontSize: 13, color: "#fff", fontWeight: 600 }}>1</button>
              <button disabled style={{ minWidth: 28, height: 28, padding: "0 8px", borderRadius: 4, border: "1px solid var(--g200)", background: "#fff", fontSize: 13, color: "var(--g600)", opacity: 0.35 }}>다음</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
