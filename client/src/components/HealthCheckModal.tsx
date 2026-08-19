// src/components/HealthCheckModal.tsx
import React, { useState } from "react";

interface MoneyLeak {
  merchant: string;
  amount: number;
  reason: string;
}

interface TopCategory {
  category: string;
  amount: number;
}

interface HealthCheckInsight {
  totalSpent: number;
  unnecessarySpent: number;
  healthScore: number;
  topCategories: TopCategory[];
  moneyLeaks: MoneyLeak[];
  actionableTips: string[];
}

interface HealthCheckModalProps {
  isOpen: boolean;
  onClose: () => void;
  token: string;
}

export const HealthCheckModal: React.FC<HealthCheckModalProps> = ({
  isOpen,
  onClose,
  token,
}) => {
  const [loading, setLoading] = useState(false);
  const [insights, setInsights] = useState<HealthCheckInsight | null>(null);
  const [error, setError] = useState<string | null>(null);

  const fetchHealthCheck = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch("http://localhost:5000/api/transactions/health-check", {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to fetch health insights.");
      }

      setInsights(data.insights);
    } catch (err: any) {
      setError(err.message || "An unexpected error occurred.");
    } finally {
      setLoading(false);
    }
  };

  React.useEffect(() => {
    if (isOpen && !insights && !loading) {
      fetchHealthCheck();
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const getScoreColor = (score: number) => {
    if (score >= 80) return "text-emerald-400 border-emerald-500/30 bg-emerald-500/10";
    if (score >= 60) return "text-yellow-400 border-yellow-500/30 bg-yellow-500/10";
    return "text-red-400 border-red-500/30 bg-red-500/10";
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
      <div className="relative w-full max-w-2xl rounded-2xl bg-slate-900 border border-slate-800 p-6 shadow-2xl text-slate-100 max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-800">
          <div>
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              📊 AI Financial Health Check
            </h2>
            <p className="text-sm text-slate-400">
              Personalized insights and leak analysis powered by Llama 3.1
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white transition-colors text-lg font-semibold px-2 py-1 rounded"
          >
            ✕
          </button>
        </div>

        {/* Content States */}
        {loading && (
          <div className="py-16 text-center space-y-4">
            <div className="inline-block h-10 w-10 animate-spin rounded-full border-4 border-emerald-500 border-t-transparent"></div>
            <p className="text-slate-300 font-medium animate-pulse">
              Analyzing monthly transactions and detecting money leaks...
            </p>
          </div>
        )}

        {error && (
          <div className="my-6 p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-sm">
            ⚠️ {error}
          </div>
        )}

        {insights && !loading && (
          <div className="mt-6 space-y-6">
            {/* Score & Summary Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Score Badge */}
              <div
                className={`p-4 rounded-xl border flex flex-col items-center justify-center text-center ${getScoreColor(
                  insights.healthScore
                )}`}
              >
                <span className="text-xs font-semibold uppercase tracking-wider mb-1">
                  Health Score
                </span>
                <span className="text-4xl font-extrabold">{insights.healthScore}</span>
                <span className="text-xs opacity-80 mt-1">out of 100</span>
              </div>

              {/* Total Spent */}
              <div className="p-4 rounded-xl bg-slate-800/60 border border-slate-800 flex flex-col justify-center">
                <span className="text-xs text-slate-400 font-medium">Total Spent</span>
                <span className="text-2xl font-bold text-white mt-1">
                  ₹{insights.totalSpent.toLocaleString()}
                </span>
              </div>

              {/* Discretionary / Leaks */}
              <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 flex flex-col justify-center">
                <span className="text-xs text-red-400 font-medium">Money Leaks</span>
                <span className="text-2xl font-bold text-red-400 mt-1">
                  ₹{insights.unnecessarySpent.toLocaleString()}
                </span>
              </div>
            </div>

            {/* Money Leaks Section */}
            {insights.moneyLeaks && insights.moneyLeaks.length > 0 && (
              <div className="p-4 rounded-xl bg-slate-800/40 border border-slate-800">
                <h3 className="text-sm font-semibold text-slate-200 mb-3 flex items-center gap-2">
                  🚨 Detected Discretionary Leaks
                </h3>
                <div className="space-y-2">
                  {insights.moneyLeaks.map((leak, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between p-2.5 rounded-lg bg-slate-900/80 border border-slate-800 text-xs"
                    >
                      <div>
                        <span className="font-semibold text-slate-200 block">
                          {leak.merchant}
                        </span>
                        <span className="text-slate-400">{leak.reason}</span>
                      </div>
                      <span className="font-bold text-red-400 ml-2">
                        -₹{leak.amount.toLocaleString()}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Actionable AI Advice */}
            <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 space-y-2">
              <h3 className="text-sm font-semibold text-emerald-400 flex items-center gap-2">
                💡 Actionable Recommendations
              </h3>
              <ul className="list-disc list-inside space-y-1 text-xs text-slate-300">
                {insights.actionableTips.map((tip, idx) => (
                  <li key={idx} className="leading-relaxed">
                    {tip}
                  </li>
                ))}
              </ul>
            </div>

            {/* Modal Actions */}
            <div className="flex justify-end pt-2">
              <button
                onClick={onClose}
                className="px-5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-sm font-medium transition-colors"
              >
                Close Insights
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};