"use client";

import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";

type PatternType = "keyword" | "regex";

interface Pattern {
  id: string;
  name: string;
  type: PatternType;
  value: string;
}

const DEMO_DATA: Record<string, {
  name: string;
  patterns: Pattern[];
}> = {
  "1": {
    name: "정책 A",
    patterns: [
      { id: "p-1", name: "사내 프로젝트명", type: "keyword", value: "프로젝트-알파, 프로젝트-베타" },
      { id: "p-2", name: "고객사명", type: "keyword", value: "A전자, B금융, C통신" },
      { id: "p-3", name: "내부 코드명", type: "regex", value: "\\b(PRJ|INT|SEC)-\\d{4,6}\\b" },
    ],
  },
};

export default function UserPatternPolicyDetailPage() {
  const router = useRouter();
  const params = useParams();
  const id = params.id as string;
  const isNew = id === "new";

  const [name, setName] = useState("");
  const [patterns, setPatterns] = useState<Pattern[]>([]);

  useEffect(() => {
    if (!isNew && DEMO_DATA[id]) {
      const d = DEMO_DATA[id];
      setName(d.name);
      setPatterns(d.patterns.map((p) => ({ ...p })));
    }
  }, [id, isNew]);

  const addPattern = () => {
    setPatterns((prev) => [
      ...prev,
      { id: `p-${Date.now()}`, name: "", type: "keyword", value: "" },
    ]);
  };

  const removePattern = (pid: string) => {
    setPatterns((prev) => prev.filter((p) => p.id !== pid));
  };

  const updatePattern = (pid: string, field: keyof Pattern, value: string) => {
    setPatterns((prev) =>
      prev.map((p) => (p.id === pid ? { ...p, [field]: value } : p))
    );
  };

  const handleSave = () => {
    router.push("/policy/user-pattern");
  };

  return (
    <div className="ml-[210px]">
      <div className="p-[22px_24px]">
        {/* Header */}
        <div className="flex items-start justify-between mb-5">
          <div>
            <h3 className="text-[19px] font-bold text-[var(--g800)] mb-1">
              {isNew ? "사용자 패턴 정책 등록" : "사용자 패턴 정책 상세"}
            </h3>
            <p className="text-[13px] text-[var(--g500)]">사용자 정의 키워드 및 정규표현식 패턴을 관리합니다.</p>
          </div>
          <div className="text-[12px] text-[var(--g500)] flex items-center gap-1.5">
            <span>홈</span>
            <span>&gt;</span>
            <span>정책 관리</span>
            <span>&gt;</span>
            <span>사용자 패턴 정책</span>
            <span>&gt;</span>
            <span className="text-[var(--g800)] font-medium">{isNew ? "정책 등록" : "정책 상세"}</span>
          </div>
        </div>

        {/* Card: 정책 기본 정보 */}
        <div className="bg-white border border-[var(--g200)] rounded-lg p-5 mb-4">
          <h4 className="text-[14px] font-semibold text-[var(--g800)] mb-4">정책 기본 정보</h4>
          <div>
            <label className="block text-[12.5px] font-medium text-[var(--g600)] mb-1.5">정책명</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="정책명을 입력하세요"
              className="w-full max-w-md px-3 py-2 border border-[var(--g200)] rounded-[var(--r)] text-[13px] text-[var(--g700)] bg-white focus:outline-none focus:ring-1 focus:ring-[var(--or)]"
            />
          </div>
        </div>

        {/* Card: 패턴 목록 */}
        <div className="bg-white border border-[var(--g200)] rounded-lg p-5 mb-6">
          <div className="flex items-center justify-between mb-4">
            <h4 className="text-[14px] font-semibold text-[var(--g800)]">패턴 목록</h4>
            <button
              onClick={addPattern}
              className="bg-[var(--or)] text-white rounded-[var(--r)] px-3.5 h-8 text-[13.5px] font-medium hover:bg-[var(--or-dk)] transition-colors"
            >
              패턴 추가
            </button>
          </div>

          {patterns.length === 0 ? (
            <p className="text-[12.5px] text-[var(--g500)] text-center py-8">등록된 패턴이 없습니다. &quot;패턴 추가&quot; 버튼을 클릭하세요.</p>
          ) : (
            <div className="border border-[var(--g200)] rounded-[var(--r)] overflow-hidden">
              <table className="w-full text-[13px]">
                <thead>
                  <tr className="bg-[var(--g50)]">
                    <th className="text-[12.5px] font-semibold text-center text-[var(--g600)] py-2.5 px-3 border-b border-[var(--g200)]">패턴명</th>
                    <th className="text-[12.5px] font-semibold text-center text-[var(--g600)] py-2.5 px-3 border-b border-[var(--g200)] w-40">유형</th>
                    <th className="text-[12.5px] font-semibold text-center text-[var(--g600)] py-2.5 px-3 border-b border-[var(--g200)]">패턴값</th>
                    <th className="text-[12.5px] font-semibold text-center text-[var(--g600)] py-2.5 px-3 border-b border-[var(--g200)] w-20">삭제</th>
                  </tr>
                </thead>
                <tbody>
                  {patterns.map((p) => (
                    <tr key={p.id} className="border-b border-[var(--g200)] last:border-b-0">
                      <td className="py-2 px-3">
                        <input
                          type="text"
                          value={p.name}
                          onChange={(e) => updatePattern(p.id, "name", e.target.value)}
                          placeholder="패턴명"
                          className="w-full px-2.5 py-1.5 border border-[var(--g200)] rounded-[var(--r)] text-[13px] text-[var(--g700)] bg-white focus:outline-none focus:ring-1 focus:ring-[var(--or)]"
                        />
                      </td>
                      <td className="py-2 px-3">
                        <select
                          value={p.type}
                          onChange={(e) => updatePattern(p.id, "type", e.target.value)}
                          className="w-full px-2.5 py-1.5 border border-[var(--g200)] rounded-[var(--r)] text-[13px] text-[var(--g700)] bg-white focus:outline-none focus:ring-1 focus:ring-[var(--or)]"
                        >
                          <option value="keyword">키워드</option>
                          <option value="regex">정규표현식</option>
                        </select>
                      </td>
                      <td className="py-2 px-3">
                        <input
                          type="text"
                          value={p.value}
                          onChange={(e) => updatePattern(p.id, "value", e.target.value)}
                          placeholder={p.type === "keyword" ? "쉼표로 구분" : "정규표현식 입력"}
                          className={`w-full px-2.5 py-1.5 border border-[var(--g200)] rounded-[var(--r)] text-[13px] text-[var(--g700)] bg-white focus:outline-none focus:ring-1 focus:ring-[var(--or)] ${
                            p.type === "regex" ? "font-mono" : ""
                          }`}
                        />
                      </td>
                      <td className="py-2 px-3 text-center">
                        <button
                          onClick={() => removePattern(p.id)}
                          className="bg-white border border-[var(--g300)] text-[var(--g600)] rounded-[var(--r)] px-2.5 h-7 text-[12.5px] hover:bg-[var(--g100)] transition-colors"
                        >
                          삭제
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Bottom buttons */}
        <div className="flex items-center gap-2">
          <button
            onClick={handleSave}
            className="bg-[var(--or)] text-white rounded-[var(--r)] px-3.5 h-8 text-[13.5px] font-medium hover:bg-[var(--or-dk)] transition-colors"
          >
            저장
          </button>
          <button
            onClick={() => router.back()}
            className="bg-white border border-[var(--g300)] text-[var(--g600)] rounded-[var(--r)] px-3.5 h-8 text-[13.5px] hover:bg-[var(--g100)] transition-colors"
          >
            취소
          </button>
        </div>
      </div>
    </div>
  );
}
