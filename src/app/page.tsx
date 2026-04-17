"use client";
import { useState, useRef, type ReactNode, type CSSProperties } from "react";

/* ═══ DATA ═══ */
const svc = [
  { n: "ChatGPT", c: "#10a37f", req: 8214, ok: 6872, blk: 218, pii: 1124, mask: 742 },
  { n: "Claude", c: "#d97706", req: 5108, ok: 4243, blk: 181, pii: 684, mask: 456 },
  { n: "Gemini", c: "#4285f4", req: 3892, ok: 3210, blk: 115, pii: 567, mask: 378 },
  { n: "Copilot", c: "#0078d4", req: 2116, ok: 1782, blk: 50, pii: 284, mask: 186 },
  { n: "Perplexity", c: "#7c3aed", req: 1102, ok: 752, blk: 118, pii: 232, mask: 152 },
];
const grp = [
  { n: "사업본부", u: 42, req: 6842, ok: 6130, blk: 356, pii: 890, mask: 588, c: "#e84c30" },
  { n: "연구소", u: 38, req: 5218, ok: 4848, blk: 185, pii: 720, mask: 476, c: "#6366f1" },
  { n: "경영관리실", u: 24, req: 4104, ok: 3828, blk: 138, pii: 540, mask: 362, c: "#16a34a" },
  { n: "전략마케팅실", u: 15, req: 2756, ok: 2536, blk: 110, pii: 380, mask: 252, c: "#0078d4" },
  { n: "기타", u: 31, req: 1512, ok: 1417, blk: 95, pii: 210, mask: 136, c: "#9ca3af" },
];
const usr = [
  { n: "김민수", g: "사업수행팀", req: 1842, ok: 1720, blk: 48, pii: 186, mask: 124 },
  { n: "박서준", g: "개발1팀", req: 1536, ok: 1480, blk: 22, pii: 112, mask: 78 },
  { n: "이지은", g: "QC팀", req: 1204, ok: 1068, blk: 56, pii: 218, mask: 146 },
  { n: "최유라", g: "개발2팀", req: 986, ok: 910, blk: 32, pii: 128, mask: 84 },
  { n: "정하늘", g: "영업팀", req: 824, ok: 790, blk: 14, pii: 62, mask: 40 },
];
const pat = [
  { n: "주민등록번호", v: 1824, c: "#ef4444" },
  { n: "휴대전화번호", v: 1348, c: "#f97316" },
  { n: "계좌번호", v: 1024, c: "#eab308" },
  { n: "신용카드번호", v: 876, c: "#22c55e" },
  { n: "이메일", v: 524, c: "#3b82f6" },
];
const patSum = pat.reduce((s, p) => s + p.v, 0);
const spd = [
  { n: "ChatGPT", ms: 1240, c: "#10a37f" }, { n: "Claude", ms: 1092, c: "#d97706" },
  { n: "Gemini", ms: 868, c: "#4285f4" }, { n: "Copilot", ms: 682, c: "#0078d4" },
  { n: "Perplexity", ms: 524, c: "#7c3aed" },
];
const tokM = [
  { n: "ChatGPT", v: "912,000", k: 912, c: "#10a37f" }, { n: "Claude", v: "648,000", k: 648, c: "#d97706" },
  { n: "Gemini", v: "456,000", k: 456, c: "#4285f4" }, { n: "Copilot", v: "264,000", k: 264, c: "#0078d4" },
  { n: "Perplexity", v: "120,000", k: 120, c: "#20b2aa" },
];
const tokG = [
  { n: "사업본부", v: "784,000", k: 784, c: "#e84c30" }, { n: "연구소", v: "612,000", k: 612, c: "#6366f1" },
  { n: "경영관리실", v: "498,000", k: 498, c: "#16a34a" }, { n: "전략마케팅실", v: "312,000", k: 312, c: "#0078d4" },
  { n: "기타", v: "194,000", k: 194, c: "#9ca3af" },
];
const dy = ["4/7","4/8","4/9","4/10","4/11","4/12","4/13"];
const cT = [2680,3120,2890,3450,3210,2980,3102];
const cA = [2210,2580,2380,2870,2650,2440,2560];
const cB = [140,180,160,210,190,170,185];
const cP = [520,640,580,720,680,610,636];
const cM = [340,420,380,480,440,400,418];

const $ = (v: number) => v.toLocaleString();

/* ── 공용 스타일 ── */
const card: CSSProperties = { background: "#fff", border: "1px solid var(--g200)", borderRadius: 8, overflow: "hidden" };
const secHdr: CSSProperties = { padding: "13px 18px", borderBottom: "1px solid var(--g100)", display: "flex", alignItems: "center", justifyContent: "space-between" };
const secTitle: CSSProperties = { fontSize: 14, fontWeight: 700, color: "var(--g800)" };
const thS: CSSProperties = { padding: "9px 12px", fontWeight: 600, fontSize: 12, textAlign: "center", borderBottom: "1px solid var(--g200)", whiteSpace: "nowrap", color: "var(--g600)" };
const tdS: CSSProperties = { padding: "9px 12px", textAlign: "center", borderBottom: "1px solid var(--g100)", fontSize: 13 };

/* ── 툴팁 ── */
function T({ children, t }: { children: ReactNode; t: string }) {
  const [s, setS] = useState(false);
  const [p, setP] = useState({ x: 0, y: 0 });
  const r = useRef<HTMLDivElement>(null);
  return (
    <div ref={r} style={{ position: "relative", display: "flex", width: "100%" }}
      onMouseEnter={(e) => { const b = r.current?.getBoundingClientRect(); if (b) setP({ x: e.clientX - b.left, y: -6 }); setS(true); }}
      onMouseLeave={() => setS(false)}>
      {children}
      {s && <div style={{ position: "absolute", left: p.x, top: p.y, transform: "translate(-50%,-100%)", background: "#1f2937", color: "#fff", fontSize: 11, fontWeight: 500, padding: "6px 10px", borderRadius: 6, whiteSpace: "pre-line", zIndex: 100, pointerEvents: "none", boxShadow: "0 4px 14px rgba(0,0,0,.25)", lineHeight: 1.55, minWidth: 90, textAlign: "center" }}>
        {t}<div style={{ position: "absolute", left: "50%", bottom: -4, transform: "translateX(-50%)", borderLeft: "5px solid transparent", borderRight: "5px solid transparent", borderTop: "5px solid #1f2937" }} />
      </div>}
    </div>
  );
}

/* ── 도넛 ── */
function D({ d, lb, sz, h, ct }: { d: { v: number; c: string }[]; lb: string[]; sz: number; h: number; ct: [string, string] }) {
  const tot = d.reduce((s, x) => s + x.v, 0);
  const cx = sz / 2, cy = sz / 2, r = sz / 2 - 2;
  let a = -90;
  return (
    <div style={{ position: "relative", width: sz, height: sz, flexShrink: 0 }}>
      <svg width={sz} height={sz} viewBox={`0 0 ${sz} ${sz}`}>
        <circle cx={cx} cy={cy} r={h} fill="#fff" />
        <text x={cx} y={cy - 1} textAnchor="middle" fontSize={sz * .095} fontWeight="800" fill="#1f2937">{ct[0]}</text>
        <text x={cx} y={cy + sz * .06} textAnchor="middle" fontSize={sz * .048} fill="#9ca3af">{ct[1]}</text>
      </svg>
      {d.map((x, i) => {
        const an = (x.v / tot) * 360, st = a; a += an;
        const rd = Math.PI / 180;
        const pa = `M${cx},${cy} L${cx + r * Math.cos(st * rd)},${cy + r * Math.sin(st * rd)} A${r},${r} 0 ${an > 180 ? 1 : 0},1 ${cx + r * Math.cos((st + an) * rd)},${cy + r * Math.sin((st + an) * rd)} Z`;
        return (
          <svg key={i} width={sz} height={sz} viewBox={`0 0 ${sz} ${sz}`} style={{ position: "absolute", top: 0, left: 0, cursor: "pointer" }}>
            <title>{`${lb[i]}: ${$(x.v)} (${Math.round((x.v / tot) * 100)}%)`}</title>
            <path d={pa} fill={x.c} opacity=".82" stroke="#fff" strokeWidth="2.5" />
          </svg>
        );
      })}
    </div>
  );
}

/* ═══ PAGE ═══ */
export default function Dashboard() {
  const [per, setPer] = useState("일주일");
  const [promptType, setPromptType] = useState("전체");
  const [tt, setTt] = useState<"m" | "g">("m");
  const ti = tt === "m" ? tokM : tokG;
  const tMax = ti[0].k;
  const tTot = ti.reduce((s, x) => s + x.k, 0);

  return (
    <div style={{ padding: "20px 22px", display: "flex", flexDirection: "column", gap: 14 }}>

      {/* ── 헤더 ── */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
        <div>
          <h3 style={{ fontSize: 19, fontWeight: 700, color: "var(--g800)", marginBottom: 3 }}>생성형 AI 대시보드</h3>
          <p style={{ fontSize: 13, color: "var(--g500)", margin: 0 }}>생성형 AI 서비스 활용 현황 및 사용량을 조회합니다.</p>
        </div>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 5, flexShrink: 0 }}>
          <nav style={{ fontSize: 12, color: "var(--g400)", display: "flex", gap: 4 }}>
            홈 <span style={{ color: "var(--g300)" }}>›</span>
            <span style={{ color: "var(--g700)", fontWeight: 600 }}>생성형 AI 대시보드</span>
          </nav>
        </div>
      </div>

      {/* ── 필터 ── */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          {/* 기간 필터 */}
          <div style={{ display: "flex", gap: 3, background: "#fff", border: "1px solid var(--g200)", borderRadius: 8, padding: 3 }}>
            {["오늘","일주일","한달","3개월"].map((p) => (
              <button key={p} onClick={() => setPer(p)} style={{ padding: "5px 14px", borderRadius: 5, fontSize: 12.5, fontWeight: per === p ? 600 : 500, background: per === p ? "var(--or)" : "transparent", color: per === p ? "#fff" : "var(--g500)", border: "none", cursor: "pointer", transition: "all .15s" }}>{p}</button>
            ))}
          </div>
          {/* 프롬프트 유형 필터 */}
          <div style={{ display: "flex", gap: 3, background: "#fff", border: "1px solid var(--g200)", borderRadius: 8, padding: 3 }}>
            {["전체","입력 프롬프트","출력 프롬프트"].map((t) => (
              <button key={t} onClick={() => setPromptType(t)} style={{ padding: "5px 14px", borderRadius: 5, fontSize: 12.5, fontWeight: promptType === t ? 600 : 500, background: promptType === t ? "#1f2937" : "transparent", color: promptType === t ? "#fff" : "var(--g500)", border: "none", cursor: "pointer", transition: "all .15s" }}>{t}</button>
            ))}
          </div>
        </div>
        <span />
      </div>

      {/* ── ① 현황 카드 ── */}
      {(() => {
        const isOut = promptType === "출력 프롬프트";
        const cards = [
          { l: "총 프롬프트 처리", v: "20,432", s: "▲ 8.3% 전기간 대비", bc: "var(--g300)", vc: "var(--g800)" },
          { l: "허용 프롬프트", v: "16,859", s: "82.5% 처리율", bc: "#16a34a", vc: "#16a34a" },
          { l: "개인정보 검출", v: "4,386", s: "검출율 21.5%", bc: "#6366f1", vc: "#6366f1" },
          { l: "차단 프롬프트", v: "1,284", s: "6.3% 처리율", bc: "#ef4444", vc: "#dc2626" },
          ...(!isOut ? [{ l: "마스킹 처리", v: "2,914", s: "검출 대비 66.4%", bc: "#f59e0b", vc: "#d97706" }] : []),
        ];
        return (
          <div style={{ display: "grid", gridTemplateColumns: `repeat(${cards.length},1fr)`, gap: 12 }}>
            {cards.map((c) => (
              <div key={c.l} style={{ padding: "16px 18px", background: "#fff", border: "1px solid var(--g200)", borderRadius: 8, borderTop: `3px solid ${c.bc}` }}>
                <p style={{ fontSize: 11, color: "var(--g500)", fontWeight: 600, marginBottom: 7, letterSpacing: .3 }}>{c.l}</p>
                <p style={{ fontSize: 26, fontWeight: 800, color: c.vc, lineHeight: 1 }}>{c.v}</p>
                <p style={{ fontSize: 11, color: "var(--g400)", marginTop: 5 }}>{c.s}</p>
              </div>
            ))}
          </div>
        );
      })()}

      {/* ── ② 기간별 처리 건수 ── */}
      <div style={card}>
        <div style={secHdr}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <h5 style={secTitle}>기간 별 처리 건수</h5>
            <span style={{ fontSize: 11, color: "var(--g400)", background: "var(--g100)", padding: "2px 8px", borderRadius: 20 }}>최근 7일</span>
          </div>
          <div style={{ display: "flex", gap: 12 }}>
            {[["#6366f1","총 처리"],["#16a34a","허용"],["#8b5cf6","검출"],["#ef4444","차단"],...(promptType !== "출력 프롬프트" ? [["#d97706","마스킹"]] : [])].map(([c,l]) => (
              <span key={l} style={{ fontSize: 11, color: "var(--g600)", display: "inline-flex", alignItems: "center", gap: 4, fontWeight: 500 }}>
                <span style={{ width: 8, height: 8, borderRadius: 2, background: c }} />{l}
              </span>
            ))}
          </div>
        </div>
        <div style={{ display: "flex" }}>
          {/* 차트 */}
          <div style={{ flex: "0 0 50%", padding: "12px 16px 6px", position: "relative" }}>
            <svg viewBox="0 0 360 52" style={{ width: "100%", display: "block" }}>
              <defs><linearGradient id="gT" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#6366f1" stopOpacity=".10" /><stop offset="100%" stopColor="#6366f1" stopOpacity="0" /></linearGradient></defs>
              {[3,13,23,33].map(y => <line key={y} x1="5" y1={y} x2="355" y2={y} stroke="#f3f4f6" strokeWidth=".3" />)}
              <line x1="5" y1="40" x2="355" y2="40" stroke="#e5e7eb" strokeWidth=".3" />
              <polygon points="5,20 63,15 121,24 180,7 238,17 296,18 355,12 355,40 5,40" fill="url(#gT)" />
              <polyline points="5,20 63,15 121,24 180,7 238,17 296,18 355,12" fill="none" stroke="#6366f1" strokeWidth="1" strokeLinejoin="round" strokeLinecap="round" opacity=".9" />
              <polyline points="5,22 63,17 121,26 180,10 238,19 296,20 355,15" fill="none" stroke="#16a34a" strokeWidth=".8" strokeLinejoin="round" strokeLinecap="round" opacity=".8" />
              <polyline points="5,37 63,36 121,37 180,35 238,37 296,36 355,35" fill="none" stroke="#ef4444" strokeWidth=".7" strokeLinejoin="round" strokeLinecap="round" opacity=".75" />
              <polyline points="5,32 63,30 121,33 180,28 238,31 296,32 355,29" fill="none" stroke="#8b5cf6" strokeWidth=".7" strokeLinejoin="round" strokeLinecap="round" opacity=".7" strokeDasharray="1.5 1" />
              {promptType !== "출력 프롬프트" && <polyline points="5,34 63,32 121,35 180,30 238,33 296,34 355,31" fill="none" stroke="#d97706" strokeWidth=".7" strokeLinejoin="round" strokeLinecap="round" opacity=".7" strokeDasharray="2 1" />}
              {[5,63,121,180,238,296,355].map((x, i) => <circle key={i} cx={x} cy={[20,15,24,7,17,18,12][i]} r="1.3" fill="#fff" stroke="#6366f1" strokeWidth=".8" />)}
              {dy.map((d, i) => <text key={d} x={[5,63,121,180,238,296,355][i]} y="49" textAnchor="middle" fontSize="4" fill="#bbb">{d}</text>)}
            </svg>
            <div style={{ position: "absolute", inset: "12px 16px 6px 16px", display: "flex" }}>
              {dy.map((d, i) => <T key={d} t={`${d}\n처리 ${$(cT[i])}  허용 ${$(cA[i])}\n검출 ${$(cP[i])}  차단 ${$(cB[i])}${promptType !== "출력 프롬프트" ? `\n마스킹 ${$(cM[i])}` : ""}`}><div style={{ flex: 1, cursor: "crosshair" }} /></T>)}
            </div>
          </div>
          <div style={{ width: 1, background: "var(--g200)" }} />
          {/* 테이블 */}
          <div style={{ flex: 1, display: "flex", alignItems: "center", padding: "0 4px" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12.5 }}>
              <thead><tr>
                {[{l:"날짜",c:"var(--g500)"},{l:"총 프롬프트 처리 수",c:"#6366f1"},{l:"개인정보 검출 프롬프트 수",c:"#8b5cf6"},{l:"허용 프롬프트 수",c:"#16a34a"},{l:"차단 프롬프트 수",c:"#dc2626"},...(promptType !== "출력 프롬프트" ? [{l:"마스킹 처리 수",c:"#d97706"}] : [])].map(h => (
                  <th key={h.l} style={{ padding: "8px 10px", fontWeight: 600, fontSize: 11, color: h.c, textAlign: "center", borderBottom: "1px solid var(--g200)", whiteSpace: "nowrap" }}>{h.l}</th>
                ))}
              </tr></thead>
              <tbody>{dy.map((d, i) => (
                <tr key={d}>
                  <td style={{ padding: "7px 10px", textAlign: "center", color: "var(--g600)", fontWeight: 500, borderBottom: "1px solid var(--g100)" }}>{d}</td>
                  <td style={{ padding: "7px 10px", textAlign: "center", fontWeight: 700, color: "var(--g800)", borderBottom: "1px solid var(--g100)" }}>{$(cT[i])}</td>
                  <td style={{ padding: "7px 10px", textAlign: "center", fontWeight: 600, color: "#8b5cf6", borderBottom: "1px solid var(--g100)" }}>{$(cP[i])}</td>
                  <td style={{ padding: "7px 10px", textAlign: "center", fontWeight: 600, color: "#16a34a", borderBottom: "1px solid var(--g100)" }}>{$(cA[i])}</td>
                  <td style={{ padding: "7px 10px", textAlign: "center", fontWeight: 600, color: "#dc2626", borderBottom: "1px solid var(--g100)" }}>{$(cB[i])}</td>
                  {promptType !== "출력 프롬프트" && <td style={{ padding: "7px 10px", textAlign: "center", fontWeight: 600, color: "#d97706", borderBottom: "1px solid var(--g100)" }}>{$(cM[i])}</td>}
                </tr>
              ))}</tbody>
            </table>
          </div>
        </div>
      </div>

      {/* ── ③ AI 서비스 별 현황 + 평균 처리 속도 ── */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
      <div style={card}>
        <div style={secHdr}><h5 style={secTitle}>AI 서비스 별 현황</h5></div>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead><tr style={{ background: "var(--g50)" }}>
            {["AI 서비스","총 프롬프트 처리 수","개인정보 검출 프롬프트 수","허용 프롬프트 수","차단 프롬프트 수",...(promptType !== "출력 프롬프트" ? ["마스킹 처리 수"] : [])].map(h => <th key={h} style={thS}>{h}</th>)}
          </tr></thead>
          <tbody>{svc.map(s => (
            <tr key={s.n} style={{ cursor: "default" }} onMouseOver={e => (e.currentTarget.style.background = "var(--g50)")} onMouseOut={e => (e.currentTarget.style.background = "")}>
              <td style={{ ...tdS, fontWeight: 600 }}>{s.n}</td>
              <td style={tdS}>{$(s.req)}</td>
              <td style={{ ...tdS, color: "#6366f1" }}>{$(s.pii)}</td>
              <td style={{ ...tdS, color: "#16a34a", fontWeight: 600 }}>{$(s.ok)}</td>
              <td style={{ ...tdS, color: "#dc2626" }}>{$(s.blk)}</td>
              {promptType !== "출력 프롬프트" && <td style={{ ...tdS, color: "#d97706" }}>{$(s.mask)}</td>}
            </tr>
          ))}</tbody>
        </table>
      </div>

      {/* ── AI 서비스 별 평균 처리 속도 ── */}
      <div style={card}>
        <div style={secHdr}><h5 style={secTitle}>AI 서비스 별 평균 처리 속도</h5></div>
        <div style={{ padding: "10px 18px" }}>
          {spd.map(s => (
            <T key={s.n} t={`${s.n}\n평균 ${$(s.ms)}ms`}>
              <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "9px 0", borderBottom: "1px solid var(--g100)", cursor: "pointer", width: "100%" }}>
                <span style={{ fontSize: 12.5, color: "var(--g700)", fontWeight: 500, width: 84, flexShrink: 0 }}>{s.n}</span>
                <div style={{ flex: 1, height: 7, background: "var(--g100)", borderRadius: 4, overflow: "hidden" }}>
                  <div style={{ width: `${(s.ms / spd[0].ms) * 100}%`, height: "100%", background: s.c, borderRadius: 4, transition: "width .3s" }} />
                </div>
                <span style={{ fontSize: 12.5, fontWeight: 700, color: "var(--g800)", width: 56, textAlign: "right", flexShrink: 0 }}>{$(s.ms)}ms</span>
              </div>
            </T>
          ))}
        </div>
      </div>
      </div>

      {/* ── 그룹별 사용량 Top 5 + 사용자별 Top 5 ── */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
      <div style={card}>
        <div style={secHdr}><h5 style={secTitle}>그룹별 사용량 Top 5</h5></div>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead><tr style={{ background: "var(--g50)" }}>
            {["순위","그룹","사용자 수","총 프롬프트 처리 수","개인정보 검출 프롬프트 수","허용 프롬프트 수","차단 프롬프트 수",...(promptType !== "출력 프롬프트" ? ["마스킹 처리 수"] : [])].map(h => <th key={h} style={thS}>{h}</th>)}
          </tr></thead>
          <tbody>{grp.map((g, i) => (
            <tr key={g.n} style={{ cursor: "default" }} onMouseOver={e => (e.currentTarget.style.background = "var(--g50)")} onMouseOut={e => (e.currentTarget.style.background = "")}>
              <td style={{ ...tdS, fontWeight: 700, color: i < 3 ? "var(--or)" : "var(--g500)" }}>{i + 1}</td>
              <td style={{ ...tdS, fontWeight: 600 }}>{g.n}</td>
              <td style={{ ...tdS, color: "var(--g500)" }}>{g.u}</td>
              <td style={tdS}>{$(g.req)}</td>
              <td style={{ ...tdS, color: "#6366f1" }}>{$(g.pii)}</td>
              <td style={{ ...tdS, color: "#16a34a", fontWeight: 600 }}>{$(g.ok)}</td>
              <td style={{ ...tdS, color: "#dc2626" }}>{$(g.blk)}</td>
              {promptType !== "출력 프롬프트" && <td style={{ ...tdS, color: "#d97706" }}>{$(g.mask)}</td>}
            </tr>
          ))}</tbody>
        </table>
      </div>

      {/* ── 사용자별 사용량 Top 5 ── */}
      <div style={card}>
        <div style={secHdr}><h5 style={secTitle}>사용자별 사용량 Top 5</h5></div>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead><tr style={{ background: "var(--g50)" }}>
            {["순위","사용자","소속","총 프롬프트 처리 수","개인정보 검출 프롬프트 수","허용 프롬프트 수","차단 프롬프트 수",...(promptType !== "출력 프롬프트" ? ["마스킹 처리 수"] : [])].map(h => <th key={h} style={thS}>{h}</th>)}
          </tr></thead>
          <tbody>{usr.map((u, i) => (
            <tr key={u.n} style={{ cursor: "default" }} onMouseOver={e => (e.currentTarget.style.background = "var(--g50)")} onMouseOut={e => (e.currentTarget.style.background = "")}>
              <td style={{ ...tdS, fontWeight: 700, color: i < 3 ? "var(--or)" : "var(--g500)" }}>{i + 1}</td>
              <td style={{ ...tdS, fontWeight: 600 }}>{u.n}</td>
              <td style={{ ...tdS, color: "var(--g500)" }}>{u.g}</td>
              <td style={tdS}>{$(u.req)}</td>
              <td style={{ ...tdS, color: "#6366f1" }}>{$(u.pii)}</td>
              <td style={{ ...tdS, color: "#16a34a", fontWeight: 600 }}>{$(u.ok)}</td>
              <td style={{ ...tdS, color: "#dc2626" }}>{$(u.blk)}</td>
              {promptType !== "출력 프롬프트" && <td style={{ ...tdS, color: "#d97706" }}>{$(u.mask)}</td>}
            </tr>
          ))}</tbody>
        </table>
      </div>
      </div>

      {/* ── 패턴 현황 ── */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
        <div style={card}>
          <div style={secHdr}><h5 style={secTitle}>패턴 분류 별 현황</h5></div>
          <div style={{ padding: "20px 24px", display: "flex", alignItems: "center", gap: 30 }}>
            {(() => {
              const cats = [
                { n: "고유식별번호", v: 2, c: "#3b82f6" },
                { n: "기타개인정보", v: 96, c: "#f59e0b" },
                { n: "유해정보", v: 1.5, c: "#ef4444" },
                { n: "사용자 정의 패턴", v: 0.5, c: "#374151" },
              ];
              const sz = 160, cx = sz/2, cy = sz/2, r = sz/2 - 4;
              let a = -90;
              return (
                <>
                  <div style={{ position: "relative", width: sz, height: sz, flexShrink: 0 }}>
                    <svg width={sz} height={sz} viewBox={`0 0 ${sz} ${sz}`}>
                      {cats.map((c, i) => {
                        const an = (c.v / 100) * 360; const st = a; a += an;
                        const rd = Math.PI / 180;
                        if (an < 0.5) return null;
                        const pa = `M${cx},${cy} L${cx + r * Math.cos(st * rd)},${cy + r * Math.sin(st * rd)} A${r},${r} 0 ${an > 180 ? 1 : 0},1 ${cx + r * Math.cos((st + an) * rd)},${cy + r * Math.sin((st + an) * rd)} Z`;
                        return <path key={i} d={pa} fill={c.c} stroke="#fff" strokeWidth="2" />;
                      })}
                      <text x={cx} y={cy + 5} textAnchor="middle" fontSize="22" fontWeight="800" fill="var(--g800)">96%</text>
                    </svg>
                  </div>
                  <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                    {cats.map((c) => (
                      <div key={c.n} style={{ display: "flex", alignItems: "center", gap: 8 }}>
                        <span style={{ width: 12, height: 12, borderRadius: 2, background: c.c, flexShrink: 0 }} />
                        <span style={{ fontSize: 13, color: "var(--g700)" }}>{c.n}</span>
                      </div>
                    ))}
                  </div>
                </>
              );
            })()}
          </div>
        </div>
        <div style={card}>
          <div style={secHdr}><h5 style={secTitle}>패턴 TOP5</h5></div>
          <div style={{ padding: "20px 24px" }}>
            {(() => {
              const items = [
                { n: "일반전화번호", v: 44522 },
                { n: "이메일", v: 35941 },
                { n: "사업자등록번호", v: 13067 },
                { n: "건강보험번호", v: 8718 },
                { n: "광고", v: 3960 },
              ];
              const max = 60000;
              return (
                <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                  {items.map((it) => (
                    <div key={it.n} style={{ display: "flex", alignItems: "center", gap: 10 }}>
                      <span style={{ width: 90, fontSize: 12.5, color: "var(--g600)", textAlign: "right", flexShrink: 0 }}>{it.n}</span>
                      <div style={{ flex: 1, height: 22, background: "var(--g100)", borderRadius: 3, overflow: "hidden", position: "relative" }}>
                        <div style={{ width: `${(it.v / max) * 100}%`, height: "100%", background: "#ef6b5b", borderRadius: 3 }} />
                        <span style={{ position: "absolute", right: -(it.v / max > 0.85 ? 0 : -50), top: "50%", transform: "translateY(-50%)", fontSize: 11.5, fontWeight: 700, color: it.v / max > 0.85 ? "#fff" : "var(--g700)", padding: "0 6px" }}>{it.v.toLocaleString()}</span>
                      </div>
                    </div>
                  ))}
                  <div style={{ display: "flex", justifyContent: "space-between", marginTop: 4, paddingLeft: 100 }}>
                    {[0, 10000, 20000, 30000, 40000, 50000, 60000].map((v) => (
                      <span key={v} style={{ fontSize: 10, color: "var(--g400)" }}>{v === 0 ? "0" : (v / 1000).toLocaleString() + ",000"}</span>
                    ))}
                  </div>
                </div>
              );
            })()}
          </div>
        </div>
      </div>

      {/* ── ⑤ 토큰량 ── */}
      <div style={card}>
        <div style={secHdr}>
          <h5 style={secTitle}>사용 토큰량 조회</h5>
          <div style={{ display: "flex", gap: 2, background: "var(--g100)", borderRadius: 6, padding: 2 }}>
            {(["m","g"] as const).map(k => (
              <button key={k} onClick={() => setTt(k)} style={{ padding: "4px 12px", borderRadius: 4, fontSize: 12, fontWeight: tt === k ? 600 : 500, background: tt === k ? "#fff" : "transparent", color: tt === k ? "var(--g800)" : "var(--g500)", border: "none", cursor: "pointer", boxShadow: tt === k ? "0 1px 3px rgba(0,0,0,.08)" : "none", transition: "all .15s" }}>
                {k === "m" ? "모델 별" : "그룹 별"}
              </button>
            ))}
          </div>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", borderBottom: "1px solid var(--g100)" }}>
          {[{ l: "총 사용 토큰량", v: "2,400,000", u: "tokens" }, { l: "전기간 대비", v: "▲ 11.2%", vc: "#16a34a" }, { l: "일 평균 사용량", v: "80,000", u: "tokens/day" }].map((s, i) => (
            <div key={s.l} style={{ padding: "14px 18px", borderRight: i < 2 ? "1px solid var(--g100)" : "none" }}>
              <p style={{ fontSize: 11, color: "var(--g500)", fontWeight: 500, marginBottom: 5 }}>{s.l}</p>
              <span style={{ fontSize: 24, fontWeight: 800, color: s.vc || "var(--g800)" }}>{s.v}</span>
              {s.u && <span style={{ fontSize: 11, color: "var(--g400)", marginLeft: 4 }}>{s.u}</span>}
            </div>
          ))}
        </div>
        <div style={{ display: "flex", alignItems: "center", padding: "16px 18px", gap: 24 }}>
          <D d={ti.map(t => ({ v: t.k, c: t.c }))} lb={ti.map(t => t.n)} sz={150} h={40} ct={[`${(tTot / 1000).toFixed(1)}M`, "총 토큰"]} />
          <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 10 }}>
            {ti.map(t => (
              <T key={t.n} t={`${t.n}\n${t.v} (${Math.round((t.k / tTot) * 100)}%)`}>
                <div style={{ display: "flex", alignItems: "center", gap: 10, cursor: "pointer", width: "100%" }}>
                  <span style={{ fontSize: 12.5, color: "var(--g700)", fontWeight: 500, width: 80, flexShrink: 0 }}>{t.n}</span>
                  <div style={{ flex: 1, height: 7, background: "var(--g100)", borderRadius: 4, overflow: "hidden" }}>
                    <div style={{ width: `${(t.k / tMax) * 100}%`, height: "100%", background: t.c, borderRadius: 4, transition: "width .3s" }} />
                  </div>
                  <span style={{ fontSize: 12.5, fontWeight: 700, color: "var(--g800)", width: 46, textAlign: "right", flexShrink: 0 }}>{t.v}</span>
                  <span style={{ fontSize: 11, color: "var(--g400)", width: 32, textAlign: "right", flexShrink: 0 }}>{Math.round((t.k / tTot) * 100)}%</span>
                </div>
              </T>
            ))}
          </div>
        </div>
      </div>

    </div>
  );
}
