"use client";

import { useState, type CSSProperties } from "react";
import { RefreshCw } from "lucide-react";

const card: CSSProperties = { background: "#fff", border: "1px solid var(--g200)", borderRadius: 8, overflow: "hidden" };
const rowS: CSSProperties = { display: "flex", alignItems: "center", padding: "14px 20px", gap: 16 };
const labelS: CSSProperties = { width: 120, fontSize: 13, fontWeight: 500, color: "var(--g600)", flexShrink: 0, display: "flex", alignItems: "center", gap: 4 };
const inputS: CSSProperties = { height: 34, border: "1px solid var(--g300)", borderRadius: 6, padding: "0 12px", fontSize: 13, color: "var(--g800)", outline: "none", textAlign: "center", width: 80 };
const toggleOn: CSSProperties = { position: "relative", width: 42, height: 22, borderRadius: 999, background: "var(--or, #e8513d)", cursor: "pointer", border: "none", padding: 0, transition: "background .2s" };
const toggleOff: CSSProperties = { ...toggleOn, background: "var(--g300)" };
const knobOn: CSSProperties = { position: "absolute", top: 2, left: 22, width: 18, height: 18, borderRadius: "50%", background: "#fff", boxShadow: "0 1px 3px rgba(0,0,0,.18)", transition: "left .2s" };
const knobOff: CSSProperties = { ...knobOn, left: 2 };
const helpDot: CSSProperties = { width: 14, height: 14, borderRadius: "50%", border: "1px solid var(--g300)", display: "inline-flex", alignItems: "center", justifyContent: "center", fontSize: 9, color: "var(--g400)", cursor: "help" };

type SystemTarget = "CPU" | "Memory" | "DISK" | "DB";

interface TargetConfig {
  enabled: boolean;
  interval: number;
  thresholdPct: number;
  thresholdTimeout: number;
  action: "무조치" | "관리자 알림";
}

const DEFAULT_CONFIGS: Record<SystemTarget, TargetConfig> = {
  CPU: { enabled: true, interval: 60, thresholdPct: 90, thresholdTimeout: 9999, action: "무조치" },
  Memory: { enabled: true, interval: 60, thresholdPct: 85, thresholdTimeout: 9999, action: "관리자 알림" },
  DISK: { enabled: false, interval: 120, thresholdPct: 90, thresholdTimeout: 9999, action: "무조치" },
  DB: { enabled: false, interval: 300, thresholdPct: 80, thresholdTimeout: 9999, action: "무조치" },
};

const TARGETS: SystemTarget[] = ["CPU", "Memory", "DISK", "DB"];

export default function WatchdogPage() {
  const [selectedTarget, setSelectedTarget] = useState<SystemTarget>("CPU");
  const [configs, setConfigs] = useState(DEFAULT_CONFIGS);

  const config = configs[selectedTarget];
  const setConfig = (updates: Partial<TargetConfig>) => {
    setConfigs((prev) => ({ ...prev, [selectedTarget]: { ...prev[selectedTarget], ...updates } }));
  };

  return (
    <div className="ml-[210px]">
      <div className="p-6">
        {/* Header */}
        <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 20 }}>
          <div style={{ display: "flex", alignItems: "baseline", gap: 12 }}>
            <h1 style={{ fontSize: 19, fontWeight: 700, color: "var(--g800)" }}>시스템 장애 대응 설정</h1>
            <p style={{ fontSize: 13, color: "var(--g500)", margin: 0 }}>GenAI 필터 시스템 장애 발생 시 대응 방안을 설정합니다.</p>
          </div>
          <nav style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 12, color: "var(--g400)", flexShrink: 0, marginTop: 4 }}>
            홈 <span style={{ color: "var(--g300)" }}>›</span> 시스템 현황 <span style={{ color: "var(--g300)" }}>›</span> 장애 대응 설정 <span style={{ color: "var(--g300)" }}>›</span>
            <span style={{ color: "var(--g700)", fontWeight: 600 }}>시스템 대응 설정</span>
          </nav>
        </div>

        {/* Content: 좌측 탭 + 우측 설정 */}
        <div style={{ display: "flex", gap: 0, ...card }}>
          {/* 좌측 시스템 목록 */}
          <div style={{ width: 180, borderRight: "1px solid var(--g200)", flexShrink: 0 }}>
            <div style={{ padding: "12px 16px", borderBottom: "1px solid var(--g200)", fontSize: 12, fontWeight: 600, color: "var(--g500)" }}>시스템 목록</div>
            {TARGETS.map((t) => (
              <div key={t} onClick={() => setSelectedTarget(t)}
                style={{
                  padding: "11px 16px", fontSize: 13, cursor: "pointer", borderBottom: "1px solid var(--g100)", transition: "all .15s",
                  fontWeight: selectedTarget === t ? 700 : 400,
                  color: selectedTarget === t ? "var(--or)" : "var(--g700)",
                  background: selectedTarget === t ? "var(--g50)" : undefined,
                  borderLeft: selectedTarget === t ? "3px solid var(--or)" : "3px solid transparent",
                }}
                onMouseEnter={(e) => { if (selectedTarget !== t) e.currentTarget.style.background = "var(--g50)"; }}
                onMouseLeave={(e) => { if (selectedTarget !== t) e.currentTarget.style.background = ""; }}
              >
                {t}
              </div>
            ))}
          </div>

          {/* 우측 설정 영역 */}
          <div style={{ flex: 1, minWidth: 0 }}>
            {/* 타이틀 */}
            <div style={{ padding: "14px 24px", borderBottom: "1px solid var(--g200)", fontSize: 15, fontWeight: 700, color: "var(--g800)" }}>
              {selectedTarget}
            </div>

            <div style={{ padding: "20px 24px" }}>
              {/* 장애 대응 설정 토글 */}
              <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 20 }}>
                <span style={{ fontSize: 14, fontWeight: 700, color: "var(--g800)" }}>장애 대응 설정</span>
                <button type="button" style={config.enabled ? toggleOn : toggleOff} onClick={() => setConfig({ enabled: !config.enabled })}>
                  <span style={config.enabled ? knobOn : knobOff} />
                </button>
              </div>

              {/* 설정 필드들 */}
              <div style={{ border: "1px solid var(--g200)", borderRadius: 8, overflow: "hidden", opacity: config.enabled ? 1 : 0.4, pointerEvents: config.enabled ? "auto" : "none", transition: "opacity .2s" }}>
                {/* 감시 주기 */}
                <div style={{ ...rowS, borderBottom: "1px solid var(--g100)" }}>
                  <span style={labelS}>감시 주기 <span style={helpDot} title="분 간격으로 주기적인 상태 체크">?</span></span>
                  <input type="number" value={config.interval} onChange={(e) => setConfig({ interval: Number(e.target.value) })} style={inputS} />
                  <span style={{ fontSize: 13, color: "var(--g500)" }}>분 간격으로 주기적인 상태 체크</span>
                </div>

                {/* 임계값 설정 */}
                <div style={{ ...rowS, borderBottom: "1px solid var(--g100)" }}>
                  <span style={labelS}>임계값 설정 <span style={helpDot} title="사용률 초과 또는 미응답 시간 기준">?</span></span>
                  <input type="number" value={config.thresholdPct} onChange={(e) => setConfig({ thresholdPct: Number(e.target.value) })} style={inputS} />
                  <span style={{ fontSize: 13, color: "var(--g500)" }}>% 사용률 초과 일 시, 또는</span>
                  <input type="number" value={config.thresholdTimeout} onChange={(e) => setConfig({ thresholdTimeout: Number(e.target.value) })} style={inputS} />
                  <span style={{ fontSize: 13, color: "var(--g500)" }}>분 미응답 일 시</span>
                </div>

                {/* 자동 조치 설정 */}
                <div style={rowS}>
                  <span style={labelS}>자동 조치 설정 <span style={helpDot} title="장애 감지 시 자동 수행할 동작">?</span></span>
                  <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
                    {(["무조치", "관리자 알림"] as const).map((a) => (
                      <label key={a} onClick={() => setConfig({ action: a })}
                        style={{ display: "flex", alignItems: "center", gap: 6, cursor: "pointer", fontSize: 13, color: config.action === a ? "var(--g800)" : "var(--g500)", fontWeight: config.action === a ? 600 : 400 }}>
                        <span style={{
                          width: 18, height: 18, borderRadius: "50%", border: config.action === a ? "2px solid var(--or)" : "2px solid var(--g300)",
                          display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0,
                        }}>
                          {config.action === a && <span style={{ width: 9, height: 9, borderRadius: "50%", background: "var(--or)" }} />}
                        </span>
                        {a}
                      </label>
                    ))}
                  </div>
                </div>
              </div>

              {/* 하단 버튼 */}
              <div style={{ display: "flex", justifyContent: "flex-end", gap: 8, marginTop: 20 }}>
                <button onClick={() => setConfigs((prev) => ({ ...prev, [selectedTarget]: DEFAULT_CONFIGS[selectedTarget] }))}
                  style={{ display: "flex", alignItems: "center", gap: 5, padding: "8px 18px", borderRadius: 6, border: "1px solid var(--g300)", background: "#fff", color: "var(--g600)", fontSize: 13, fontWeight: 500, cursor: "pointer" }}>
                  <RefreshCw style={{ width: 13, height: 13 }} /> 초기화
                </button>
                <button onClick={() => alert(`${selectedTarget} 설정 저장`)}
                  style={{ display: "flex", alignItems: "center", gap: 5, padding: "8px 18px", borderRadius: 6, border: "none", background: "var(--or)", color: "#fff", fontSize: 13, fontWeight: 600, cursor: "pointer" }}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M20 6L9 17l-5-5"/></svg>
                  저장
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
