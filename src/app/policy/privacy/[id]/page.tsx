"use client";

import { useState } from "react";
import { useRouter, useParams } from "next/navigation";
import type { CSSProperties } from "react";

const secBox: CSSProperties = { border: "1px solid var(--g200)", borderRadius: 8, marginBottom: 16, overflow: "hidden", background: "#fff" };
const secHead: CSSProperties = { padding: "14px 20px", background: "var(--g50)", borderBottom: "1px solid var(--g200)", display: "flex", alignItems: "center", justifyContent: "space-between" };
const row: CSSProperties = { display: "flex", alignItems: "center", gap: 16, padding: "14px 20px", borderBottom: "1px solid var(--g100)" };
const label: CSSProperties = { fontSize: 13, color: "var(--g600)", fontWeight: 500, width: 140, flexShrink: 0 };
const inputS: CSSProperties = { height: 36, padding: "0 12px", fontSize: 13, border: "1px solid var(--g300)", borderRadius: 6, background: "#fff", outline: "none" };
const toggleOn: CSSProperties = { width: 36, height: 20, borderRadius: 10, background: "var(--or)", position: "relative" as const, cursor: "pointer", display: "inline-block", transition: "background .15s", flexShrink: 0 };
const toggleOff: CSSProperties = { ...toggleOn, background: "var(--g300)" };
const thumbOn: CSSProperties = { width: 16, height: 16, borderRadius: "50%", background: "#fff", position: "absolute" as const, top: 2, left: 18, boxShadow: "0 1px 3px rgba(0,0,0,.2)", transition: "left .15s" };
const thumbOff: CSSProperties = { ...thumbOn, left: 2 };

interface Pattern {
  id: string;
  name: string;
  category: string;
  catColor: string;
  regex: string;
  desc: string;
  enabled: boolean;
  threshold: number;
  overflowCheck: boolean;
}

const INIT: Pattern[] = [
  { id: "p1", name: "주민등록번호", category: "고유식별정보", catColor: "#16a34a", regex: "\\d{6}-[1-4]\\d{6}", desc: "주민등록번호 13자리", enabled: true, threshold: 0, overflowCheck: false },
  { id: "p2", name: "여권번호", category: "고유식별정보", catColor: "#16a34a", regex: "[A-Z]\\d{8}", desc: "—", enabled: true, threshold: 0, overflowCheck: false },
  { id: "p3", name: "외국인등록번호", category: "고유식별정보", catColor: "#16a34a", regex: "\\d{6}-[5-8]\\d{6}", desc: "—", enabled: false, threshold: 0, overflowCheck: false },
  { id: "p4", name: "운전면허번호", category: "고유식별정보", catColor: "#16a34a", regex: "\\d{2}-\\d{6}-\\d{2}", desc: "—", enabled: true, threshold: 0, overflowCheck: false },
  { id: "p5", name: "방위산업체등록번호", category: "고유식별정보", catColor: "#16a34a", regex: "—", desc: "—", enabled: false, threshold: 0, overflowCheck: false },
  { id: "p6", name: "사업자등록번호", category: "고유식별정보", catColor: "#16a34a", regex: "\\d{3}-\\d{2}-\\d{5}", desc: "—", enabled: true, threshold: 0, overflowCheck: false },
  { id: "p7", name: "휴대전화번호", category: "기타 개인정보", catColor: "#6366f1", regex: "01[016789]-\\d{3,4}-\\d{4}", desc: "—", enabled: true, threshold: 0, overflowCheck: false },
  { id: "p8", name: "이메일", category: "기타 개인정보", catColor: "#6366f1", regex: "[\\w.-]+@[\\w.-]+\\.\\w+", desc: "—", enabled: true, threshold: 0, overflowCheck: false },
  { id: "p9", name: "신용카드번호", category: "기타 개인정보", catColor: "#6366f1", regex: "\\d{4}-\\d{4}-\\d{4}-\\d{4}", desc: "—", enabled: true, threshold: 0, overflowCheck: false },
  { id: "p10", name: "계좌번호", category: "기타 개인정보", catColor: "#6366f1", regex: "\\d{3,4}-\\d{2,6}-\\d{4,6}", desc: "—", enabled: true, threshold: 0, overflowCheck: false },
  { id: "p11", name: "건강보험번호", category: "기타 개인정보", catColor: "#6366f1", regex: "—", desc: "—", enabled: false, threshold: 0, overflowCheck: false },
  { id: "p12", name: "IP주소", category: "기타 개인정보", catColor: "#6366f1", regex: "\\d{1,3}\\.\\d{1,3}\\.\\d{1,3}\\.\\d{1,3}", desc: "—", enabled: false, threshold: 0, overflowCheck: false },
  { id: "kw1", name: "금융결제원코드", category: "사용자정의 패턴", catColor: "#f59e0b", regex: "—", desc: "aaa1, 98, 93 등", enabled: true, threshold: 10, overflowCheck: true },
  { id: "kw2", name: "주민번호12자리", category: "사용자정의 패턴", catColor: "#f59e0b", regex: "Y:\\d{6}\\d{7}", desc: "—", enabled: true, threshold: 0, overflowCheck: false },
  { id: "kw3", name: "주민번호13자리NER", category: "사용자정의 패턴", catColor: "#f59e0b", regex: "RLA3BERT기반", desc: "—", enabled: true, threshold: 0, overflowCheck: false },
  { id: "kw4", name: "특수IP패턴", category: "사용자정의 패턴", catColor: "#f59e0b", regex: "—", desc: "특수 IP 패턴", enabled: false, threshold: 0, overflowCheck: false },
  { id: "kw5", name: "욕설", category: "사용자정의 패턴", catColor: "#f59e0b", regex: "—", desc: "기타", enabled: false, threshold: 0, overflowCheck: false },
];

export default function PrivacyPolicyDetail() {
  const router = useRouter();
  const params = useParams();
  const isNew = params.id === "new";

  const [name, setName] = useState(isNew ? "" : "정책 A");
  const [patterns, setPatterns] = useState(INIT);

  const toggleAll = (on: boolean) => setPatterns(p => p.map(x => ({ ...x, enabled: on })));
  const toggle = (id: string) => setPatterns(p => p.map(x => x.id === id ? { ...x, enabled: !x.enabled } : x));
  const setThreshold = (id: string, v: number) => setPatterns(p => p.map(x => x.id === id ? { ...x, threshold: v } : x));
  const setOverflow = (id: string) => setPatterns(p => p.map(x => x.id === id ? { ...x, overflowCheck: !x.overflowCheck } : x));
  const allOn = patterns.every(p => p.enabled);

  return (
    <div className="ml-[210px]">
      <div className="p-6">
        {/* Header */}
        <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 20 }}>
          <div style={{ display: "flex", alignItems: "baseline", gap: 10 }}>
            <h1 style={{ fontSize: 19, fontWeight: 700, color: "var(--g800)" }}>{isNew ? "개인/민감정보 정책 등록" : "개인/민감정보 정책 수정"}</h1>
            <p style={{ fontSize: 13, color: "var(--g500)", margin: 0 }}>개인정보 및 민감정보 검출 패턴을 설정합니다.</p>
          </div>
          <nav style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 12, color: "var(--g400)", flexShrink: 0, marginTop: 4 }}>
            홈 <span style={{ color: "var(--g300)" }}>›</span> 정책 관리 <span style={{ color: "var(--g300)" }}>›</span>
            <span style={{ cursor: "pointer", color: "var(--g500)" }} onClick={() => router.push("/policy/privacy")}>개인/민감정보 정책</span>
            <span style={{ color: "var(--g300)" }}>›</span>
            <span style={{ color: "var(--g700)", fontWeight: 600 }}>{isNew ? "정책 등록" : "정책 수정"}</span>
          </nav>
        </div>

        {/* ① 정책 명 */}
        <div style={secBox}>
          <div style={{ ...row, borderBottom: "none" }}>
            <span style={{ ...label, fontWeight: 700 }}>정책 명 <span style={{ color: "var(--or)", marginLeft: 2 }}>*</span></span>
            <input value={name} onChange={(e) => setName(e.target.value)} placeholder="정책 명을 입력하세요."
              style={{ ...inputS, flex: 1, maxWidth: 360 }} />
            <button style={{ height: 36, padding: "0 16px", borderRadius: 6, border: "1px solid var(--g300)", background: "#fff", fontSize: 13, fontWeight: 500, color: "var(--g600)", cursor: "pointer" }}>중복 확인</button>
          </div>
        </div>

        {/* ② 패턴 설정 */}
        <div style={secBox}>
          <div style={{ padding: "12px 20px", display: "flex", alignItems: "center", gap: 12, borderBottom: "1px solid var(--g200)" }}>
            <span style={{ fontSize: 14, fontWeight: 700, color: "var(--g800)" }}>패턴 설정</span>
            <label style={{ display: "flex", alignItems: "center", gap: 5, cursor: "pointer", fontSize: 13, color: "var(--g700)" }}>
              <input type="checkbox" checked={allOn} onChange={() => toggleAll(!allOn)} style={{ accentColor: "var(--or)" }} />
              전체 ON
            </label>
            {/* 범례 */}
            <div style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 12, padding: "4px 12px", background: "var(--g100)", border: "1px solid var(--g200)", borderRadius: 4, fontSize: 12, color: "var(--g500)" }}>
              <span style={{ display: "flex", alignItems: "center", gap: 3 }}><span style={{ width: 3, height: 14, borderRadius: 2, background: "#16a34a" }} />고유식별정보</span>
              <span style={{ display: "flex", alignItems: "center", gap: 3 }}><span style={{ width: 3, height: 14, borderRadius: 2, background: "#6366f1" }} />기타 개인정보</span>
              <span style={{ display: "flex", alignItems: "center", gap: 3 }}><span style={{ width: 3, height: 14, borderRadius: 2, background: "#f59e0b" }} />사용자정의 패턴</span>
            </div>
          </div>

          {/* 컬럼 헤더 */}
          <div style={{ display: "flex", alignItems: "center", background: "var(--g50)", borderBottom: "1px solid var(--g200)", padding: "8px 0", fontSize: 11, fontWeight: 600, color: "var(--g500)" }}>
            <div style={{ width: 4 }} />
            <div style={{ width: 60, textAlign: "center" }}>사용</div>
            <div style={{ width: 160 }}>패턴 명</div>
            <div style={{ flex: 1, paddingLeft: 8 }}>정규식</div>
            <div style={{ width: 140 }}>설명</div>
            <div style={{ width: 80, textAlign: "center" }}>임계치</div>
            <div style={{ width: 80, textAlign: "center" }}>초과분 검사</div>
            <div style={{ width: 50, textAlign: "center" }}>설정</div>
          </div>

          {/* 패턴 목록 */}
          <div>
            {patterns.map((p) => (
              <div key={p.id} style={{ display: "flex", alignItems: "center", gap: 0, borderBottom: "1px solid var(--g100)", opacity: p.enabled ? 1 : 0.5, transition: "opacity .15s" }}>
                {/* 컬러 바 */}
                <div style={{ width: 4, alignSelf: "stretch", background: p.catColor, flexShrink: 0 }} />
                {/* 토글 */}
                <div style={{ width: 60, display: "flex", justifyContent: "center", flexShrink: 0 }}>
                  <span style={p.enabled ? toggleOn : toggleOff} onClick={() => toggle(p.id)}>
                    <span style={p.enabled ? thumbOn : thumbOff} />
                  </span>
                </div>
                {/* 패턴 명 */}
                <div style={{ width: 160, fontSize: 13, fontWeight: 600, color: "var(--g800)", flexShrink: 0, padding: "12px 0" }}>{p.name}</div>
                {/* 정규식 */}
                <div style={{ flex: 1, fontSize: 12, fontFamily: "monospace", color: "var(--g500)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", padding: "12px 8px" }}>{p.regex}</div>
                {/* 설명 */}
                <div style={{ width: 140, fontSize: 12, color: "var(--g400)", flexShrink: 0, padding: "12px 0" }}>{p.desc}</div>
                {/* 임계치 */}
                <div style={{ width: 80, display: "flex", justifyContent: "center", flexShrink: 0 }}>
                  <input type="number" value={p.threshold} onChange={(e) => setThreshold(p.id, Number(e.target.value))} min={0}
                    style={{ width: 50, height: 28, textAlign: "center", border: "1px solid var(--g300)", borderRadius: 4, fontSize: 12, outline: "none" }} />
                </div>
                {/* 초과분 검사 */}
                <div style={{ width: 80, display: "flex", justifyContent: "center", flexShrink: 0 }}>
                  <input type="checkbox" checked={p.overflowCheck} onChange={() => setOverflow(p.id)} style={{ accentColor: "var(--or)", cursor: "pointer" }} />
                </div>
                {/* 설정 아이콘 */}
                <div style={{ width: 50, display: "flex", justifyContent: "center", flexShrink: 0 }}>
                  <button style={{ background: "none", border: "none", color: "var(--g400)", cursor: "pointer", fontSize: 16 }} title="패턴 설정">⚙</button>
                </div>
              </div>
            ))}
          </div>

        </div>

        {/* 하단 버튼 */}
        <div style={{ display: "flex", justifyContent: "flex-end", gap: 8, paddingTop: 8 }}>
          <button onClick={() => router.push("/policy/privacy")}
            style={{ display: "flex", alignItems: "center", gap: 4, padding: "9px 20px", borderRadius: 6, fontSize: 13.5, fontWeight: 500, border: "1px solid var(--g300)", color: "var(--g600)", background: "#fff", cursor: "pointer" }}>
            <span style={{ fontSize: 14 }}>×</span> 취소
          </button>
          <button onClick={() => router.push("/policy/privacy")}
            style={{ display: "flex", alignItems: "center", gap: 5, padding: "9px 20px", borderRadius: 6, fontSize: 13.5, fontWeight: 600, border: "none", color: "#fff", background: "var(--or)", cursor: "pointer" }}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M20 6L9 17l-5-5"/></svg>
            {isNew ? "등록" : "저장"}
          </button>
        </div>
      </div>
    </div>
  );
}
