"use client";

import { useState, type CSSProperties } from "react";

const card: CSSProperties = { background: "#fff", border: "1px solid var(--g200)", borderRadius: 8, overflow: "hidden" };
const secHdr: CSSProperties = { padding: "13px 18px", borderBottom: "1px solid var(--g100)", display: "flex", alignItems: "center", justifyContent: "space-between" };
const secTitle: CSSProperties = { fontSize: 14, fontWeight: 700, color: "var(--g800)" };

/* ── 반원 게이지 ── */
function HalfGauge({ value, label, unit, color, size = 100 }: { value: number; label: string; unit: string; color: string; size?: number }) {
  const r = (size - 10) / 2;
  const cx = size / 2;
  const cy = size / 2 + 4;
  const circ = Math.PI * r;
  const offset = circ - (value / 100) * circ;
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
      <div style={{ position: "relative", width: size, height: size * 0.58 }}>
        <svg width={size} height={size * 0.58} viewBox={`0 0 ${size} ${size * 0.58}`}>
          <path d={`M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`} fill="none" stroke="var(--g200)" strokeWidth="8" strokeLinecap="round" />
          <path d={`M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`} fill="none" stroke={color} strokeWidth="8" strokeLinecap="round"
            strokeDasharray={circ} strokeDashoffset={offset} style={{ transition: "stroke-dashoffset .5s" }} />
        </svg>
        <div style={{ position: "absolute", left: "50%", bottom: 0, transform: "translateX(-50%)", textAlign: "center" }}>
          <div style={{ fontSize: 18, fontWeight: 800, color: "var(--g800)" }}>{unit}</div>
        </div>
      </div>
      <span style={{ fontSize: 12, color: "var(--g500)", marginTop: 4, fontWeight: 500 }}>{label}</span>
    </div>
  );
}

/* ── 미니 라인 차트 ── */
function MiniChart({ data, color, height = 60, fillColor }: { data: number[]; color: string; height?: number; fillColor?: string }) {
  const w = 280, h = height;
  const max = Math.max(...data) * 1.2 || 1;
  const pts = data.map((v, i) => `${(i / (data.length - 1)) * w},${h - (v / max) * (h - 4)}`).join(" ");
  const fillPts = `0,${h} ${pts} ${w},${h}`;
  return (
    <svg width="100%" height={h} viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none" style={{ display: "block" }}>
      {fillColor && <polygon points={fillPts} fill={fillColor} />}
      <polyline points={pts} fill="none" stroke={color} strokeWidth="1.5" strokeLinejoin="round" />
    </svg>
  );
}

/* ── 바 차트 (수평) ── */
function HBar({ value, max, color, label }: { value: number; max: number; color: string; label: string }) {
  const pct = (value / max) * 100;
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }}>
      <span style={{ width: 60, fontSize: 11, color: "var(--g500)", textAlign: "right", fontFamily: "monospace" }}>{label}</span>
      <div style={{ flex: 1, height: 14, background: "var(--g100)", borderRadius: 3, overflow: "hidden" }}>
        <div style={{ width: `${pct}%`, height: "100%", background: color, borderRadius: 3, transition: "width .3s" }} />
      </div>
      <span style={{ width: 45, fontSize: 11, color: "var(--g600)", textAlign: "right", fontWeight: 600 }}>{value}%</span>
    </div>
  );
}

/* ── 시간 라벨 ── */
const TIMES = ["00:00","04:00","08:00","12:00","16:00","20:00","현재"];

/* ── 데모 데이터 ── */
const cpuData = [12, 18, 25, 15, 35, 22, 8, 14, 28, 42, 18, 12, 20, 15, 10, 8, 6, 12, 18, 14];
const cpuData2 = [5, 8, 12, 6, 18, 10, 3, 6, 14, 22, 8, 5, 10, 7, 4, 3, 2, 5, 8, 6];
const memData = [62, 63, 65, 64, 68, 72, 70, 68, 66, 64, 63, 62, 65, 68, 70, 72, 71, 69, 67, 65];
const diskIoRead = [2, 5, 3, 8, 4, 12, 6, 3, 15, 4, 2, 5, 3, 8, 4, 2, 3, 5, 4, 3];
const diskIoWrite = [1, 3, 2, 5, 2, 8, 3, 2, 10, 3, 1, 3, 2, 5, 2, 1, 2, 3, 2, 2];
const netIn = [8, 12, 18, 10, 22, 30, 15, 8, 25, 12, 8, 15, 10, 18, 12, 8, 10, 15, 12, 10];
const netOut = [4, 6, 10, 5, 12, 18, 8, 4, 15, 6, 4, 8, 5, 10, 6, 4, 5, 8, 6, 5];
const loadData = [0.5, 0.8, 1.2, 0.6, 1.8, 1.0, 0.4, 0.7, 1.5, 0.9, 0.5, 0.8, 0.6, 1.0, 0.7, 0.4, 0.5, 0.8, 0.6, 0.5];
const processData = [120, 125, 132, 128, 140, 135, 122, 126, 138, 130, 124, 128, 126, 132, 128, 122, 124, 128, 126, 124];

export default function SystemStatusPage() {
  const [timeRange, setTimeRange] = useState("1시간");

  return (
    <div className="ml-[210px]">
      <div className="p-6">
        {/* Header */}
        <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 20 }}>
          <div style={{ display: "flex", alignItems: "baseline", gap: 12 }}>
            <h1 style={{ fontSize: 19, fontWeight: 700, color: "var(--g800)" }}>자원 현황</h1>
            <p style={{ fontSize: 13, color: "var(--g500)", margin: 0 }}>서버 자원 사용 현황을 실시간으로 모니터링합니다.</p>
          </div>
          <nav style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 12, color: "var(--g400)", flexShrink: 0, marginTop: 4 }}>
            홈 <span style={{ color: "var(--g300)" }}>›</span> 시스템 현황 <span style={{ color: "var(--g300)" }}>›</span>
            <span style={{ color: "var(--g700)", fontWeight: 600 }}>자원 현황</span>
          </nav>
        </div>

        {/* Performance Overview */}
        <div style={{ ...card, marginBottom: 16 }}>
          <div style={secHdr}>
            <span style={secTitle}>Performance Overview</span>
            <div style={{ display: "flex", gap: 3, background: "var(--g50)", border: "1px solid var(--g200)", borderRadius: 6, padding: 2 }}>
              {["1시간","6시간","1일","1주"].map((r) => (
                <button key={r} onClick={() => setTimeRange(r)} style={{ padding: "3px 10px", borderRadius: 4, fontSize: 11, fontWeight: timeRange === r ? 600 : 500, background: timeRange === r ? "var(--or)" : "transparent", color: timeRange === r ? "#fff" : "var(--g500)", border: "none", cursor: "pointer" }}>{r}</button>
              ))}
            </div>
          </div>
          <div style={{ display: "flex", justifyContent: "space-around", padding: "24px 20px" }}>
            <HalfGauge value={1.7} label="CPU" unit="1.7%" color="#6366f1" />
            <HalfGauge value={32.8} label="Memory" unit="32.8%" color="#f59e0b" />
            <HalfGauge value={5} label="Network" unit="96.2 KB/s" color="#10b981" />
            <HalfGauge value={1} label="Load" unit="0.13" color="#ef4444" />
            <HalfGauge value={18.6} label="Disk" unit="18.6%" color="#8b5cf6" />
          </div>
        </div>

        {/* 시스템 현황 차트 */}
        <div style={{ fontSize: 15, fontWeight: 700, color: "var(--g800)", marginBottom: 12 }}>시스템 현황</div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
          {/* CPU */}
          <div style={card}>
            <div style={{ ...secHdr, padding: "10px 16px" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                <span style={{ fontSize: 13, fontWeight: 700, color: "var(--g800)" }}>CPU</span>
                <span style={{ fontSize: 11, color: "var(--g400)" }}>⇅</span>
              </div>
              <span style={{ fontSize: 13, fontWeight: 700, color: "#6366f1" }}>1.7%</span>
            </div>
            <div style={{ padding: "12px 16px" }}>
              <MiniChart data={cpuData} color="#ef4444" fillColor="rgba(239,68,68,.08)" />
              <MiniChart data={cpuData2} color="#10b981" fillColor="rgba(16,185,129,.06)" height={40} />
              <div style={{ display: "flex", justifyContent: "space-between", marginTop: 6 }}>
                {TIMES.map((t) => <span key={t} style={{ fontSize: 9, color: "var(--g400)" }}>{t}</span>)}
              </div>
              <div style={{ display: "flex", gap: 12, marginTop: 8 }}>
                {[["#ef4444","user"],["#10b981","system"],["#6366f1","iowait"],["#f59e0b","nice"],["#8b5cf6","steal"],["#9ca3af","idle"]].map(([c,l]) => (
                  <span key={l} style={{ fontSize: 10, color: "var(--g500)", display: "inline-flex", alignItems: "center", gap: 3 }}>
                    <span style={{ width: 6, height: 6, borderRadius: 1, background: c }} />{l}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Memory */}
          <div style={card}>
            <div style={{ ...secHdr, padding: "10px 16px" }}>
              <span style={{ fontSize: 13, fontWeight: 700, color: "var(--g800)" }}>Memory</span>
              <span style={{ fontSize: 13, fontWeight: 700, color: "#f59e0b" }}>32.8%</span>
            </div>
            <div style={{ padding: "12px 16px" }}>
              <div style={{ height: 80, display: "flex", flexDirection: "column", justifyContent: "center" }}>
                <HBar value={32} max={100} color="#10b981" label="Used" />
                <HBar value={48} max={100} color="#f59e0b" label="Buffers" />
                <HBar value={18} max={100} color="#ef4444" label="Cached" />
                <HBar value={2} max={100} color="#6366f1" label="Free" />
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", marginTop: 8 }}>
                {TIMES.map((t) => <span key={t} style={{ fontSize: 9, color: "var(--g400)" }}>{t}</span>)}
              </div>
            </div>
          </div>

          {/* Disk I/O */}
          <div style={card}>
            <div style={{ ...secHdr, padding: "10px 16px" }}>
              <span style={{ fontSize: 13, fontWeight: 700, color: "var(--g800)" }}>Disk I/O</span>
              <span style={{ fontSize: 13, fontWeight: 700, color: "#10b981" }}>12.4 KB/s</span>
            </div>
            <div style={{ padding: "12px 16px" }}>
              <MiniChart data={diskIoRead} color="#ef4444" fillColor="rgba(239,68,68,.06)" />
              <MiniChart data={diskIoWrite} color="#10b981" fillColor="rgba(16,185,129,.06)" height={40} />
              <div style={{ display: "flex", justifyContent: "space-between", marginTop: 6 }}>
                {TIMES.map((t) => <span key={t} style={{ fontSize: 9, color: "var(--g400)" }}>{t}</span>)}
              </div>
              <div style={{ display: "flex", gap: 12, marginTop: 8 }}>
                {[["#ef4444","Read"],["#10b981","Write"]].map(([c,l]) => (
                  <span key={l} style={{ fontSize: 10, color: "var(--g500)", display: "inline-flex", alignItems: "center", gap: 3 }}>
                    <span style={{ width: 6, height: 6, borderRadius: 1, background: c }} />{l}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Disk Usage */}
          <div style={card}>
            <div style={{ ...secHdr, padding: "10px 16px" }}>
              <span style={{ fontSize: 13, fontWeight: 700, color: "var(--g800)" }}>Disk Usage</span>
            </div>
            <div style={{ padding: "12px 16px" }}>
              <HBar value={18} max={100} color="#10b981" label="/root" />
              <HBar value={45} max={100} color="#f59e0b" label="/data" />
              <HBar value={12} max={100} color="#6366f1" label="/tmp" />
              <HBar value={72} max={100} color="#ef4444" label="/var" />
              <div style={{ display: "flex", justifyContent: "space-between", marginTop: 8 }}>
                {TIMES.map((t) => <span key={t} style={{ fontSize: 9, color: "var(--g400)" }}>{t}</span>)}
              </div>
            </div>
          </div>

          {/* Network */}
          <div style={card}>
            <div style={{ ...secHdr, padding: "10px 16px" }}>
              <span style={{ fontSize: 13, fontWeight: 700, color: "var(--g800)" }}>Network</span>
              <span style={{ fontSize: 13, fontWeight: 700, color: "#10b981" }}>96.2 KB/s</span>
            </div>
            <div style={{ padding: "12px 16px" }}>
              <MiniChart data={netIn} color="#10b981" fillColor="rgba(16,185,129,.08)" />
              <MiniChart data={netOut} color="#6366f1" fillColor="rgba(99,102,241,.06)" height={40} />
              <div style={{ display: "flex", justifyContent: "space-between", marginTop: 6 }}>
                {TIMES.map((t) => <span key={t} style={{ fontSize: 9, color: "var(--g400)" }}>{t}</span>)}
              </div>
              <div style={{ display: "flex", gap: 12, marginTop: 8 }}>
                {[["#10b981","Inbound"],["#6366f1","Outbound"]].map(([c,l]) => (
                  <span key={l} style={{ fontSize: 10, color: "var(--g500)", display: "inline-flex", alignItems: "center", gap: 3 }}>
                    <span style={{ width: 6, height: 6, borderRadius: 1, background: c }} />{l}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Load */}
          <div style={card}>
            <div style={{ ...secHdr, padding: "10px 16px" }}>
              <span style={{ fontSize: 13, fontWeight: 700, color: "var(--g800)" }}>Load</span>
              <span style={{ fontSize: 13, fontWeight: 700, color: "#ef4444" }}>0.13</span>
            </div>
            <div style={{ padding: "12px 16px" }}>
              <MiniChart data={loadData.map(v => v * 50)} color="#ef4444" fillColor="rgba(239,68,68,.06)" />
              <MiniChart data={loadData.map(v => v * 30)} color="#f59e0b" height={40} />
              <div style={{ display: "flex", justifyContent: "space-between", marginTop: 6 }}>
                {TIMES.map((t) => <span key={t} style={{ fontSize: 9, color: "var(--g400)" }}>{t}</span>)}
              </div>
              <div style={{ display: "flex", gap: 12, marginTop: 8 }}>
                {[["#ef4444","1 min"],["#f59e0b","5 min"],["#10b981","15 min"]].map(([c,l]) => (
                  <span key={l} style={{ fontSize: 10, color: "var(--g500)", display: "inline-flex", alignItems: "center", gap: 3 }}>
                    <span style={{ width: 6, height: 6, borderRadius: 1, background: c }} />{l}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Processes */}
          <div style={{ ...card, gridColumn: "span 2" }}>
            <div style={{ ...secHdr, padding: "10px 16px" }}>
              <span style={{ fontSize: 13, fontWeight: 700, color: "var(--g800)" }}>Processes</span>
              <span style={{ fontSize: 13, fontWeight: 700, color: "var(--g600)" }}>128</span>
            </div>
            <div style={{ padding: "12px 16px" }}>
              <MiniChart data={processData} color="#10b981" fillColor="rgba(16,185,129,.08)" height={70} />
              <div style={{ display: "flex", justifyContent: "space-between", marginTop: 6 }}>
                {TIMES.map((t) => <span key={t} style={{ fontSize: 9, color: "var(--g400)" }}>{t}</span>)}
              </div>
              <div style={{ display: "flex", gap: 12, marginTop: 8 }}>
                {[["#10b981","Running"],["#6366f1","Sleeping"],["#f59e0b","Stopped"]].map(([c,l]) => (
                  <span key={l} style={{ fontSize: 10, color: "var(--g500)", display: "inline-flex", alignItems: "center", gap: 3 }}>
                    <span style={{ width: 6, height: 6, borderRadius: 1, background: c }} />{l}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
