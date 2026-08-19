// client/src/components/SavingsGoalsTracker.tsx
import React, { useState, useEffect } from "react";
import API from "../api/axiosClient";
import { PiggyBank, Plus, Trash2, CheckCircle2, TrendingUp, X } from "lucide-react";

export interface SavingsGoal {
  id: string;
  title: string;
  targetAmount: number;
  currentAmount: number;
  targetDate?: string;
}

export const SavingsGoalsTracker = () => {
  const [goals, setGoals] = useState<SavingsGoal[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [form, setForm] = useState({ title: "", targetAmount: "", currentAmount: "" });
  const [depositGoalId, setDepositGoalId] = useState<string | null>(null);
  const [depositAmount, setDepositAmount] = useState("");
  const [loading, setLoading] = useState(false);

  const fetchGoals = async () => {
    try {
      const res = await API.get("/savings");
      setGoals(res.data.goals || []);
    } catch (err) {
      console.error("Failed to load savings goals", err);
    }
  };

  useEffect(() => {
    fetchGoals();
  }, []);

  const handleCreateGoal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title || !form.targetAmount) return;

    setLoading(true);
    try {
      await API.post("/savings", {
        title: form.title,
        targetAmount: parseFloat(form.targetAmount),
        currentAmount: form.currentAmount ? parseFloat(form.currentAmount) : 0,
      });
      setIsModalOpen(false);
      setForm({ title: "", targetAmount: "", currentAmount: "" });
      fetchGoals();
    } catch (err) {
      console.error("Failed to create goal", err);
    } finally {
      setLoading(false);
    }
  };

  const handleAddSavings = async (id: string) => {
    const amt = parseFloat(depositAmount);
    if (isNaN(amt) || amt <= 0) return;

    try {
      await API.put(`/savings/${id}/add`, { addAmount: amt });
      setDepositGoalId(null);
      setDepositAmount("");
      fetchGoals();
    } catch (err) {
      console.error("Failed to add savings", err);
    }
  };

  const handleDeleteGoal = async (id: string) => {
    if (!window.confirm("Are you sure you want to delete this savings goal?")) return;
    try {
      await API.delete(`/savings/${id}`);
      fetchGoals();
    } catch (err) {
      console.error("Failed to delete goal", err);
    }
  };

  return (
    <div className="bg-gray-800 p-6 rounded-xl border border-gray-700 shadow-sm space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <PiggyBank className="text-emerald-400 w-5 h-5" />
          <h3 className="text-lg font-bold text-white">Savings Goals Tracker</h3>
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-semibold transition flex items-center gap-1.5 cursor-pointer"
        >
          <Plus className="w-4 h-4" /> New Goal
        </button>
      </div>

      {goals.length === 0 ? (
        <div className="p-6 text-center text-gray-400 text-xs">
          No savings goals created yet. Set a financial target like "Emergency Fund" or "New Laptop" to track your progress!
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {goals.map((g) => {
            const pct = Math.min(Math.round((g.currentAmount / g.targetAmount) * 100), 100);
            const isCompleted = g.currentAmount >= g.targetAmount;

            return (
              <div
                key={g.id}
                className="bg-gray-900/80 p-4 rounded-xl border border-gray-700/80 space-y-3 relative group"
              >
                <div className="flex justify-between items-start">
                  <div>
                    <h4 className="font-bold text-white text-sm flex items-center gap-1.5">
                      {g.title}
                      {isCompleted && <CheckCircle2 className="w-4 h-4 text-emerald-400" />}
                    </h4>
                    <span className="text-xs text-gray-400">
                      ₹{g.currentAmount.toLocaleString()} of ₹{g.targetAmount.toLocaleString()}
                    </span>
                  </div>
                  <button
                    onClick={() => handleDeleteGoal(g.id)}
                    className="text-gray-500 hover:text-rose-400 transition cursor-pointer"
                    title="Delete goal"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                {/* Progress Bar */}
                <div className="space-y-1">
                  <div className="flex justify-between text-xs text-gray-400">
                    <span>Progress</span>
                    <span className={isCompleted ? "text-emerald-400 font-bold" : "text-indigo-400"}>
                      {pct}%
                    </span>
                  </div>
                  <div className="w-full bg-gray-800 rounded-full h-2.5 overflow-hidden">
                    <div
                      className={`h-2.5 rounded-full transition-all duration-500 ${
                        isCompleted ? "bg-emerald-500" : "bg-indigo-500"
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>

                {/* Quick Add Deposit UI */}
                {depositGoalId === g.id ? (
                  <div className="flex items-center gap-2 pt-1">
                    <input
                      type="number"
                      placeholder="Amount ₹"
                      value={depositAmount}
                      onChange={(e) => setDepositAmount(e.target.value)}
                      className="w-full p-1.5 bg-gray-800 border border-gray-600 rounded text-xs text-white"
                    />
                    <button
                      onClick={() => handleAddSavings(g.id)}
                      className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-500 text-white rounded text-xs font-semibold cursor-pointer"
                    >
                      Save
                    </button>
                    <button
                      onClick={() => setDepositGoalId(null)}
                      className="p-1 text-gray-400 hover:text-white"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={() => setDepositGoalId(g.id)}
                    className="w-full py-1.5 bg-gray-800 hover:bg-gray-700 text-xs font-medium text-gray-200 rounded-lg transition flex items-center justify-center gap-1 cursor-pointer"
                  >
                    <TrendingUp className="w-3.5 h-3.5 text-emerald-400" /> + Add Contribution
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* New Goal Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
          <div className="relative w-full max-w-md rounded-2xl bg-gray-900 border border-gray-700 p-6 shadow-2xl text-gray-100 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-gray-800">
              <h3 className="text-lg font-bold text-white">Create Savings Goal</h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-gray-400 hover:text-white p-1 rounded-lg bg-gray-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateGoal} className="space-y-4 text-xs">
              <div>
                <label className="block text-gray-400 mb-1">Goal Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g., Emergency Fund or New Laptop"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  className="w-full p-2.5 bg-gray-800 border border-gray-700 rounded-lg text-white focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-gray-400 mb-1">Target Amount (₹)</label>
                  <input
                    type="number"
                    required
                    placeholder="20000"
                    value={form.targetAmount}
                    onChange={(e) => setForm({ ...form, targetAmount: e.target.value })}
                    className="w-full p-2.5 bg-gray-800 border border-gray-700 rounded-lg text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-gray-400 mb-1">Initial Saved (₹)</label>
                  <input
                    type="number"
                    placeholder="0"
                    value={form.currentAmount}
                    onChange={(e) => setForm({ ...form, currentAmount: e.target.value })}
                    className="w-full p-2.5 bg-gray-800 border border-gray-700 rounded-lg text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-lg bg-gray-800 text-gray-300 hover:bg-gray-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-medium"
                >
                  Create Goal
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};