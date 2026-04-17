"use client";

import { useEffect, useState } from "react";

interface TokenUsage {
  date: string;
  service: string;
  inputTokens: number;
  outputTokens: number;
  cost: number;
}

interface BudgetSetting {
  monthlyBudget: number;
  alertThreshold: number;
}

export default function TokensPage() {
  const [usages, setUsages] = useState<TokenUsage[]>([]);
  const [budget, setBudget] = useState<BudgetSetting>({ monthlyBudget: 0, alertThreshold: 0 });
  const [loading, setLoading] = useState(true);
  const [budgetForm, setBudgetForm] = useState<BudgetSetting>({ monthlyBudget: 0, alertThreshold: 0 });
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    fetch("/api/tokens")
      .then((r) => r.json())
      .then((data) => {
        setUsages(data.usages || []);
        setBudget(data.budget || { monthlyBudget: 0, alertThreshold: 0 });
        setBudgetForm(data.budget || { monthlyBudget: 0, alertThreshold: 0 });
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const totalSpent = usages.reduce((sum, u) => sum + u.cost, 0);
  const budgetPercent = budget.monthlyBudget > 0 ? Math.min((totalSpent / budget.monthlyBudget) * 100, 100) : 0;

  const handleSaveBudget = async () => {
    setSaving(true);
    setSaved(false);
    const res = await fetch("/api/tokens/budget", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(budgetForm),
    });
    if (res.ok) {
      setBudget(budgetForm);
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    }
    setSaving(false);
  };

  const formatCurrency = (value: number) => {
    return `$${value.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  };

  return (
    <div className="ml-[210px]">
      <div className="p-6">
        <div className="flex items-start justify-between mb-5">
          <div>
            <h1 className="text-[19px] font-bold text-[var(--g800)] mb-1">비용 관리</h1>
            <p className="text-[13px] text-[var(--g500)]">토큰 사용량과 월간 예산을 관리합니다.</p>
          </div>
          <nav className="text-[12px] text-[var(--g400)] flex items-center gap-1 shrink-0 mt-1">
            홈 <span className="text-[var(--g300)]">›</span> 모니터링 <span className="text-[var(--g300)]">›</span>
            <span className="text-[var(--g700)] font-semibold">비용 관리</span>
          </nav>
        </div>

        {loading ? (
          <div className="text-[13px] text-text-muted">로딩 중...</div>
        ) : (
          <>
            {/* Monthly Budget Bar */}
            <div className="bg-white rounded border border-border p-5 mb-4">
              <h2 className="text-[14px] font-semibold text-text-primary mb-3">월간 예산 현황</h2>
              <div className="flex items-center justify-between text-[12px] mb-2">
                <span className="text-text-secondary">사용액</span>
                <span className="text-text-primary font-semibold">
                  {formatCurrency(totalSpent)} / {formatCurrency(budget.monthlyBudget)}
                </span>
              </div>
              <div className="w-full h-3 bg-bg-page rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full transition-all"
                  style={{
                    width: `${budgetPercent}%`,
                    backgroundColor: budgetPercent >= 90 ? "#ef4444" : budgetPercent >= 70 ? "#f59e0b" : "#e8513d",
                  }}
                />
              </div>
              <div className="flex items-center justify-between text-[11px] text-text-muted mt-1.5">
                <span>{budgetPercent.toFixed(1)}% 사용</span>
                <span>알림 임계값: {budget.alertThreshold}%</span>
              </div>
            </div>

            {/* Budget Setting Form */}
            <div className="bg-white rounded border border-border p-5 mb-4">
              <h2 className="text-[14px] font-semibold text-text-primary mb-3">예산 설정</h2>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[12px] text-text-secondary mb-1">월간 예산 ($)</label>
                  <input
                    type="number"
                    value={budgetForm.monthlyBudget}
                    onChange={(e) =>
                      setBudgetForm({ ...budgetForm, monthlyBudget: Number(e.target.value) })
                    }
                    className="w-full border border-border rounded px-3 py-1.5 text-[13px] outline-none focus:border-accent"
                  />
                </div>
                <div>
                  <label className="block text-[12px] text-text-secondary mb-1">알림 임계값 (%)</label>
                  <input
                    type="number"
                    value={budgetForm.alertThreshold}
                    onChange={(e) =>
                      setBudgetForm({ ...budgetForm, alertThreshold: Number(e.target.value) })
                    }
                    className="w-full border border-border rounded px-3 py-1.5 text-[13px] outline-none focus:border-accent"
                    min={0}
                    max={100}
                  />
                </div>
              </div>
              <div className="mt-3 flex items-center gap-3">
                <button
                  onClick={handleSaveBudget}
                  disabled={saving}
                  className="px-4 py-1.5 bg-accent text-white text-[13px] rounded hover:bg-accent-hover transition-colors disabled:opacity-50"
                >
                  {saving ? "저장 중..." : "저장"}
                </button>
                {saved && <span className="text-[12px] text-emerald-500">저장되었습니다.</span>}
              </div>
            </div>

            {/* Daily Token Usage Table */}
            <div className="bg-white rounded border border-border overflow-hidden">
              <div className="px-5 py-3 border-b border-border">
                <h2 className="text-[14px] font-semibold text-text-primary">일별 토큰 사용량</h2>
              </div>
              <table className="w-full text-[13px]">
                <thead>
                  <tr className="border-b border-border bg-bg-page">
                    <th className="text-left px-4 py-2.5 font-semibold text-text-secondary">날짜</th>
                    <th className="text-left px-4 py-2.5 font-semibold text-text-secondary">서비스</th>
                    <th className="text-right px-4 py-2.5 font-semibold text-text-secondary">Input 토큰</th>
                    <th className="text-right px-4 py-2.5 font-semibold text-text-secondary">Output 토큰</th>
                    <th className="text-right px-4 py-2.5 font-semibold text-text-secondary">비용</th>
                  </tr>
                </thead>
                <tbody>
                  {usages.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="text-center py-8 text-text-muted">
                        사용 기록이 없습니다.
                      </td>
                    </tr>
                  ) : (
                    usages.map((usage, idx) => (
                      <tr key={idx} className="border-b border-border last:border-b-0 hover:bg-gray-50">
                        <td className="px-4 py-3 text-text-primary">{usage.date}</td>
                        <td className="px-4 py-3 text-text-secondary">{usage.service}</td>
                        <td className="px-4 py-3 text-right text-text-primary font-mono text-[12px]">
                          {usage.inputTokens.toLocaleString()}
                        </td>
                        <td className="px-4 py-3 text-right text-text-primary font-mono text-[12px]">
                          {usage.outputTokens.toLocaleString()}
                        </td>
                        <td className="px-4 py-3 text-right font-semibold text-accent">
                          {formatCurrency(usage.cost)}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
