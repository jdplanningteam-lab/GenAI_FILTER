"use client";

import { useState } from "react";

interface LicenseOption {
  id: string;
  name: string;
  description: string;
  enabled: boolean;
  alwaysOn?: boolean;
}

export default function LicensePage() {
  const [options, setOptions] = useState<LicenseOption[]>([
    { id: "prompt-filter", name: "프롬프트 필터링", description: "프롬프트 입출력 필터링 기본 기능", enabled: true, alwaysOn: true },
    { id: "image-deident", name: "이미지 비식별", description: "이미지 내 개인정보 비식별 처리", enabled: false },
    { id: "doc-deident", name: "문서 비식별", description: "문서 파일 내 개인정보 비식별 처리", enabled: true },
    { id: "ai-ner", name: "AI NER", description: "AI 기반 개체명 인식(NER) 엔진", enabled: true },
    { id: "ai-learn", name: "AI 학습 툴", description: "AI 모델 학습 데이터 관리 도구", enabled: false },
  ]);

  const toggleOption = (id: string) => {
    setOptions((prev) =>
      prev.map((opt) =>
        opt.id === id && !opt.alwaysOn ? { ...opt, enabled: !opt.enabled } : opt
      )
    );
  };

  return (
    <div className="ml-[210px]">
      <div className="p-6">
        <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 20 }}>
          <div>
            <h1 style={{ fontSize: 19, fontWeight: 700, color: "var(--g800)", marginBottom: 4 }}>라이선스 관리</h1>
            <p style={{ fontSize: 13, color: "var(--g500)", margin: 0 }}>라이선스 옵션을 관리하고 현재 라이선스 정보를 확인합니다.</p>
          </div>
          <nav style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 12, color: "var(--g400)", flexShrink: 0, marginTop: 4 }}>
            홈 <span style={{ color: "var(--g300)" }}>›</span> 환경 설정 <span style={{ color: "var(--g300)" }}>›</span>
            <span style={{ color: "var(--g700)", fontWeight: 600 }}>라이선스 관리</span>
          </nav>
        </div>

        {/* License Options */}
        <div className="mb-6">
          <h2 className="text-[14px] font-semibold text-text-primary mb-3">라이선스 옵션</h2>
          <div className="grid grid-cols-3 gap-3">
            {options.map((opt) => (
              <div
                key={opt.id}
                className={`bg-white rounded border p-4 transition-colors ${
                  opt.enabled ? "border-accent/40" : "border-border"
                }`}
              >
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <div className="text-[13px] font-semibold text-text-primary">{opt.name}</div>
                    <div className="text-[12px] text-text-muted mt-0.5">{opt.description}</div>
                  </div>
                  <button
                    onClick={() => toggleOption(opt.id)}
                    disabled={opt.alwaysOn}
                    className={`relative w-10 h-5 rounded-full transition-colors shrink-0 ml-3 ${
                      opt.enabled ? "bg-accent" : "bg-gray-300"
                    } ${opt.alwaysOn ? "opacity-60 cursor-not-allowed" : "cursor-pointer"}`}
                  >
                    <span
                      className={`absolute top-0.5 w-4 h-4 rounded-full bg-white shadow transition-transform ${
                        opt.enabled ? "left-5" : "left-0.5"
                      }`}
                    />
                  </button>
                </div>
                <div className="flex items-center gap-2">
                  <span
                    className={`text-[11px] px-2 py-0.5 rounded-full font-medium ${
                      opt.enabled
                        ? "bg-emerald-50 text-emerald-600"
                        : "bg-gray-100 text-text-muted"
                    }`}
                  >
                    {opt.enabled ? "활성" : "비활성"}
                  </span>
                  {opt.alwaysOn && (
                    <span className="text-[11px] px-2 py-0.5 rounded-full font-medium bg-blue-50 text-blue-600">
                      Default
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
}
