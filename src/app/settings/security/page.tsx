"use client";

import { useState, type CSSProperties } from "react";

const card: CSSProperties = { background: "#fff", border: "1px solid var(--g200)", borderRadius: 8, overflow: "hidden", marginBottom: 16 };
const secHead: CSSProperties = { padding: "14px 20px", borderBottom: "1px solid var(--g100)", fontSize: 14, fontWeight: 700, color: "var(--g800)" };
const rowS: CSSProperties = { display: "flex", alignItems: "center", padding: "14px 20px", gap: 16 };
const labelS: CSSProperties = { width: 180, fontSize: 13, fontWeight: 600, color: "var(--g700)", flexShrink: 0 };
const inputS: CSSProperties = { height: 34, border: "1px solid var(--g300)", borderRadius: 6, padding: "0 12px", fontSize: 13, color: "var(--g800)", outline: "none", textAlign: "center", width: 80 };
const toggleOn: CSSProperties = { position: "relative", width: 42, height: 22, borderRadius: 999, background: "var(--or)", cursor: "pointer", border: "none", padding: 0 };
const toggleOff: CSSProperties = { ...toggleOn, background: "var(--g300)" };
const knobOn: CSSProperties = { position: "absolute", top: 2, left: 22, width: 18, height: 18, borderRadius: "50%", background: "#fff", boxShadow: "0 1px 3px rgba(0,0,0,.18)", transition: "left .2s" };
const knobOff: CSSProperties = { ...knobOn, left: 2 };

export default function SecurityPage() {
  const [pwdMinLen, setPwdMinLen] = useState(9);
  const [pwdMaxLen, setPwdMaxLen] = useState(16);
  const [pwdExpiry, setPwdExpiry] = useState(90);
  const [loginAttempts, setLoginAttempts] = useState(5);
  const [lockDuration, setLockDuration] = useState(30);
  const [sessionTimeout, setSessionTimeout] = useState(30);
  const [ipWhitelist, setIpWhitelist] = useState(false);
  const [twoFactor, setTwoFactor] = useState(false);

  return (
    <div className="ml-[210px]">
      <div className="p-6">
        <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 20 }}>
          <div style={{ display: "flex", alignItems: "baseline", gap: 12 }}>
            <h1 style={{ fontSize: 19, fontWeight: 700, color: "var(--g800)" }}>보안 설정</h1>
            <p style={{ fontSize: 13, color: "var(--g500)", margin: 0 }}>시스템 보안 정책을 설정합니다.</p>
          </div>
          <nav style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 12, color: "var(--g400)", flexShrink: 0, marginTop: 4 }}>
            홈 <span style={{ color: "var(--g300)" }}>›</span> 환경 설정 <span style={{ color: "var(--g300)" }}>›</span>
            <span style={{ color: "var(--g700)", fontWeight: 600 }}>보안 설정</span>
          </nav>
        </div>

        {/* 비밀번호 정책 */}
        <div style={card}>
          <div style={secHead}>비밀번호 정책</div>
          <div style={{ ...rowS, borderBottom: "1px solid var(--g100)" }}>
            <span style={labelS}>최소 길이</span>
            <input type="number" value={pwdMinLen} onChange={(e) => setPwdMinLen(Number(e.target.value))} style={inputS} />
            <span style={{ fontSize: 13, color: "var(--g500)" }}>자</span>
          </div>
          <div style={{ ...rowS, borderBottom: "1px solid var(--g100)" }}>
            <span style={labelS}>최대 길이</span>
            <input type="number" value={pwdMaxLen} onChange={(e) => setPwdMaxLen(Number(e.target.value))} style={inputS} />
            <span style={{ fontSize: 13, color: "var(--g500)" }}>자</span>
          </div>
          <div style={rowS}>
            <span style={labelS}>비밀번호 변경 주기</span>
            <input type="number" value={pwdExpiry} onChange={(e) => setPwdExpiry(Number(e.target.value))} style={inputS} />
            <span style={{ fontSize: 13, color: "var(--g500)" }}>일</span>
          </div>
        </div>

        {/* 로그인 보안 */}
        <div style={card}>
          <div style={secHead}>로그인 보안</div>
          <div style={{ ...rowS, borderBottom: "1px solid var(--g100)" }}>
            <span style={labelS}>로그인 시도 제한</span>
            <input type="number" value={loginAttempts} onChange={(e) => setLoginAttempts(Number(e.target.value))} style={inputS} />
            <span style={{ fontSize: 13, color: "var(--g500)" }}>회 실패 시 계정 잠금</span>
          </div>
          <div style={{ ...rowS, borderBottom: "1px solid var(--g100)" }}>
            <span style={labelS}>계정 잠금 시간</span>
            <input type="number" value={lockDuration} onChange={(e) => setLockDuration(Number(e.target.value))} style={inputS} />
            <span style={{ fontSize: 13, color: "var(--g500)" }}>분</span>
          </div>
          <div style={{ ...rowS, borderBottom: "1px solid var(--g100)" }}>
            <span style={labelS}>세션 타임아웃</span>
            <input type="number" value={sessionTimeout} onChange={(e) => setSessionTimeout(Number(e.target.value))} style={inputS} />
            <span style={{ fontSize: 13, color: "var(--g500)" }}>분</span>
          </div>
          <div style={{ ...rowS, borderBottom: "1px solid var(--g100)" }}>
            <span style={labelS}>IP 화이트리스트</span>
            <button type="button" style={ipWhitelist ? toggleOn : toggleOff} onClick={() => setIpWhitelist(!ipWhitelist)}>
              <span style={ipWhitelist ? knobOn : knobOff} />
            </button>
            <span style={{ fontSize: 12.5, color: ipWhitelist ? "#059669" : "var(--g400)" }}>{ipWhitelist ? "ON" : "OFF"}</span>
          </div>
          <div style={rowS}>
            <span style={labelS}>2단계 인증</span>
            <button type="button" style={twoFactor ? toggleOn : toggleOff} onClick={() => setTwoFactor(!twoFactor)}>
              <span style={twoFactor ? knobOn : knobOff} />
            </button>
            <span style={{ fontSize: 12.5, color: twoFactor ? "#059669" : "var(--g400)" }}>{twoFactor ? "ON" : "OFF"}</span>
          </div>
        </div>

        <div style={{ display: "flex", justifyContent: "flex-end" }}>
          <button onClick={() => alert("보안 설정 저장")} style={{ padding: "9px 28px", borderRadius: 6, border: "none", background: "var(--or)", color: "#fff", fontSize: 14, fontWeight: 600, cursor: "pointer" }}>저장</button>
        </div>
      </div>
    </div>
  );
}
