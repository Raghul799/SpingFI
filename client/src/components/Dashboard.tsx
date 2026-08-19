// client/src/components/Dashboard.tsx
import React, { useState, useEffect, useMemo, useRef } from "react";
import API from "../api/axiosClient";
import ReactMarkdown from "react-markdown";
import { SavingsGoalsTracker } from "./SavingsGoalsTracker";
import {
  Upload,
  FileText,
  AlertTriangle,
  TrendingUp,
  RefreshCw,
  CheckCircle,
  X,
  Lightbulb,
  ShieldAlert,
  Award,
  Search,
  Filter,
  PieChart as PieChartIcon,
  Trash2,
  PlusCircle,
  Download,
  Target,
  Edit2,
  Send,
  Bot,
  Calendar,
  ChevronDown,
} from "lucide-react";
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from "recharts";

interface Transaction {
  id: string;
  cleanMerchant: string;
  category: string;
  amount: number;
  type: "DEBIT" | "CREDIT";
  isUnnecessary: boolean;
  transactionDate: string;
}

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

const CATEGORY_COLORS = ["#6366F1", "#10B981", "#F59E0B", "#EF4444", "#8B5CF6", "#EC4899", "#14B8A6"];


export const Dashboard = () => {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [uploading, setUploading] = useState(false);
  const [generatingReport, setGeneratingReport] = useState(false);
  const [uploadSuccess, setUploadSuccess] = useState("");
  const [error, setError] = useState("");

  // Search & Filter States
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("ALL");
  const [showLeaksOnly, setShowLeaksOnly] = useState(false);
  const [selectedMonth, setSelectedMonth] = useState("ALL");
  const [expandedMonths, setExpandedMonths] = useState<Record<string, boolean>>({});

  const toggleMonth = (monthYear: string) => {
    setExpandedMonths((prev) => ({
      ...prev,
      [monthYear]: !prev[monthYear],
    }));
  };


  // Health Check Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [healthData, setHealthData] = useState<HealthCheckInsight | null>(null);

  // Manual Entry Modal State
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [manualForm, setManualForm] = useState({
    rawDescription: "",
    amount: "",
    type: "DEBIT" as "DEBIT" | "CREDIT",
    transactionDate: new Date().toISOString().split("T")[0],
  });
  const [addLoading, setAddLoading] = useState(false);

  // Budget Tracker States
  const [budgets, setBudgets] = useState<Record<string, number>>({});
  const [editingCategory, setEditingCategory] = useState<string | null>(null);
  const [newBudgetVal, setNewBudgetVal] = useState("");

  // Floating Chat AI Drawer States
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [chatInput, setChatInput] = useState("");
  const [chatMessages, setChatMessages] = useState<Array<{ sender: "user" | "ai"; text: string }>>([
    { sender: "ai", text: "Hello! Ask me anything about your spending, recent transactions, or money leaks." },
  ]);
  const [chatLoading, setChatLoading] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatMessages]);

  const fetchTransactions = async () => {
    try {
      const res = await API.get("/transactions");
      setTransactions(res.data.transactions || []);
    } catch (err: any) {
      console.error("Failed to load transactions", err);
    }
  };

  useEffect(() => {
    fetchTransactions();
  }, []);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append("file", file);

    setUploading(true);
    setError("");
    setUploadSuccess("");

    try {
      const res = await API.post("/transactions/upload", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setUploadSuccess(res.data.message);
      fetchTransactions();
    } catch (err: any) {
      setError(err.response?.data?.error || "Failed to upload statement");
    } finally {
      setUploading(false);
    }
  };

  const generateReport = async () => {
    setGeneratingReport(true);
    setError("");

    try {
      const res = await API.get("/transactions/health-check");
      setHealthData(res.data.insights);
      setIsModalOpen(true);
    } catch (err: any) {
      setError(err.response?.data?.error || "Failed to generate health insights");
    } finally {
      setGeneratingReport(false);
    }
  };

  const handleToggleLeak = async (id: string, currentStatus: boolean) => {
    try {
      await API.put(`/transactions/${id}`, { isUnnecessary: !currentStatus });
      setTransactions((prev) =>
        prev.map((t) => (t.id === id ? { ...t, isUnnecessary: !currentStatus } : t))
      );
    } catch (err) {
      console.error("Failed to update leak status", err);
    }
  };

  const handleDeleteTransaction = async (id: string) => {
    if (!window.confirm("Are you sure you want to delete this transaction?")) return;
    try {
      await API.delete(`/transactions/${id}`);
      setTransactions((prev) => prev.filter((t) => t.id !== id));
    } catch (err) {
      console.error("Failed to delete transaction", err);
    }
  };

  const handleClearMonthData = async (monthYear: string, monthVal: string) => {
    if (
      !window.confirm(
        `WARNING: This will permanently delete all transactions and AI reports for ${monthYear}.\n\nAre you sure you want to delete this month's data?`
      )
    ) {
      return;
    }

    const [year, month] = monthVal.split("-");

    try {
      await API.delete(`/transactions/clear-month?year=${year}&month=${month}`);
      fetchTransactions();
    } catch (err: any) {
      alert(err.response?.data?.error || "Failed to clear month data.");
    }
  };

  const handleManualSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualForm.rawDescription || !manualForm.amount) return;

    setAddLoading(true);
    try {
      await API.post("/transactions", {
        rawDescription: manualForm.rawDescription,
        amount: parseFloat(manualForm.amount),
        type: manualForm.type,
        source: "MANUAL_ENTRY",
        transactionDate: new Date(manualForm.transactionDate).toISOString(),
      });
      setIsAddModalOpen(false);
      setManualForm({
        rawDescription: "",
        amount: "",
        type: "DEBIT",
        transactionDate: new Date().toISOString().split("T")[0],
      });
      fetchTransactions();
    } catch (err: any) {
      console.error("Manual add error:", err);
      alert(err.response?.data?.error || "Failed to add transaction");
    } finally {
      setAddLoading(false);
    }
  };

  const handleExportCSV = () => {
    if (filteredTransactions.length === 0) return;

    const headers = ["Merchant", "Category", "Date", "Type", "Amount (INR)", "Is Leak"];
    const rows = filteredTransactions.map((t) => [
      `"${t.cleanMerchant}"`,
      `"${t.category}"`,
      `"${new Date(t.transactionDate).toLocaleDateString()}"`,
      `"${t.type}"`,
      t.amount,
      t.isUnnecessary ? "Yes" : "No",
    ]);

    const csvContent =
      "data:text/csv;charset=utf-8," +
      [headers.join(","), ...rows.map((e) => e.join(","))].join("\n");

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `SpringFi_Transactions_${new Date().toISOString().split("T")[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleSaveBudget = async (cat: string) => {
    const val = parseFloat(newBudgetVal);
    if (isNaN(val) || val < 0) return;

    const [year, month] = activeBudgetMonth.split("-");

    try {
      await API.put("/budgets", {
        category: cat,
        allocated: val,
        month: parseInt(month),
        year: parseInt(year),
      });
      setBudgets((prev) => ({ ...prev, [cat]: val }));
    } catch (err) {
      console.error("Failed to save budget limit", err);
      alert("Failed to update budget limit.");
    }
    setEditingCategory(null);
    setNewBudgetVal("");
  };

  const handleSendChat = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim() || chatLoading) return;

    const userText = chatInput;
    setChatInput("");
    setChatMessages((prev) => [...prev, { sender: "user", text: userText }]);
    setChatLoading(true);

    try {
      const res = await API.post("/transactions/ask", { query: userText });
      setChatMessages((prev) => [...prev, { sender: "ai", text: res.data.reply }]);
    } catch (err) {
      setChatMessages((prev) => [
        ...prev,
        { sender: "ai", text: "Sorry, I ran into an error retrieving your financial data." },
      ]);
    } finally {
      setChatLoading(false);
    }
  };

  const categories = useMemo(() => {
    const set = new Set(transactions.map((t) => t.category));
    return Array.from(set);
  }, [transactions]);

  const uniqueMonths = useMemo(() => {
    const months = transactions.map((t) => {
      const date = new Date(t.transactionDate);
      const monthName = date.toLocaleString("default", { month: "long" });
      const year = date.getFullYear();
      return {
        label: `${monthName} ${year}`,
        value: `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`,
      };
    });
    const unique = Array.from(new Map(months.map((m) => [m.value, m])).values());
    return unique.sort((a, b) => b.value.localeCompare(a.value));
  }, [transactions]);

  const filteredTransactions = useMemo(() => {
    return transactions.filter((tx) => {
      const matchesSearch =
        tx.cleanMerchant.toLowerCase().includes(searchQuery.toLowerCase()) ||
        tx.category.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesCategory =
        selectedCategory === "ALL" || tx.category === selectedCategory;
      const matchesLeak = showLeaksOnly ? tx.isUnnecessary : true;

      const date = new Date(tx.transactionDate);
      const txMonthVal = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
      const matchesMonth = selectedMonth === "ALL" || txMonthVal === selectedMonth;

      return matchesSearch && matchesCategory && matchesLeak && matchesMonth;
    });
  }, [transactions, searchQuery, selectedCategory, showLeaksOnly, selectedMonth]);

  const groupedTransactions = useMemo(() => {
    const groups: { monthYear: string; monthVal: string; list: Transaction[] }[] = [];
    filteredTransactions.forEach((tx) => {
      const date = new Date(tx.transactionDate);
      const monthName = date.toLocaleString("default", { month: "long" });
      const year = date.getFullYear();
      const monthYear = `${monthName} ${year}`;
      const monthVal = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;

      let group = groups.find((g) => g.monthYear === monthYear);
      if (!group) {
        group = { monthYear, monthVal, list: [] };
        groups.push(group);
      }
      group.list.push(tx);
    });
    return groups;
  }, [filteredTransactions]);

  // Auto-expand the first month when transactions are loaded/grouped
  useEffect(() => {
    if (groupedTransactions.length > 0) {
      const firstMonth = groupedTransactions[0].monthYear;
      setExpandedMonths((prev) => {
        if (Object.keys(prev).length === 0) {
          return { [firstMonth]: true };
        }
        return prev;
      });
    }
  }, [groupedTransactions]);

  const activeBudgetMonth = useMemo(() => {
    if (selectedMonth !== "ALL") {
      return selectedMonth;
    }
    if (groupedTransactions.length > 0) {
      return groupedTransactions[0].monthVal;
    }
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
  }, [selectedMonth, groupedTransactions]);

  // Fetch monthly budgets from database when active month changes
  useEffect(() => {
    const fetchBudgets = async () => {
      const [year, month] = activeBudgetMonth.split("-");
      try {
        const res = await API.get(`/budgets?month=${month}&year=${year}`);
        setBudgets(res.data.budgets || {});
      } catch (err) {
        console.error("Failed to load monthly budgets from server", err);
      }
    };
    fetchBudgets();
  }, [activeBudgetMonth]);

  // For monthly category budgets tracker
  const budgetCategorySpentMap = useMemo(() => {
    const map: Record<string, number> = {};
    transactions
      .filter((t) => {
        if (t.type !== "DEBIT") return false;
        const date = new Date(t.transactionDate);
        const monthVal = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
        return monthVal === activeBudgetMonth;
      })
      .forEach((t) => {
        map[t.category] = (map[t.category] || 0) + Number(t.amount);
      });
    return map;
  }, [transactions, activeBudgetMonth]);

  // For the spending distribution chart (respecting current filters)
  const chartCategorySpentMap = useMemo(() => {
    const map: Record<string, number> = {};
    transactions
      .filter((t) => {
        if (t.type !== "DEBIT") return false;

        // Month filter
        if (selectedMonth !== "ALL") {
          const date = new Date(t.transactionDate);
          const monthVal = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
          if (monthVal !== selectedMonth) return false;
        }

        // Leak filter
        if (showLeaksOnly && !t.isUnnecessary) return false;

        // Search filter
        if (searchQuery) {
          const query = searchQuery.toLowerCase();
          const matchesSearch =
            t.cleanMerchant.toLowerCase().includes(query) ||
            t.category.toLowerCase().includes(query);
          if (!matchesSearch) return false;
        }

        return true;
      })
      .forEach((t) => {
        map[t.category] = (map[t.category] || 0) + Number(t.amount);
      });
    return map;
  }, [transactions, selectedMonth, showLeaksOnly, searchQuery]);

  const categoryChartData = useMemo(() => {
    return Object.keys(chartCategorySpentMap).map((cat) => ({
      name: cat,
      value: Math.round(chartCategorySpentMap[cat]),
    }));
  }, [chartCategorySpentMap]);

  const getScoreBadgeClass = (score: number) => {
    if (score >= 80) return "text-emerald-400 bg-emerald-500/10 border-emerald-500/30";
    if (score >= 60) return "text-yellow-400 bg-yellow-500/10 border-yellow-500/30";
    return "text-rose-400 bg-rose-500/10 border-rose-500/30";
  };

  return (
    <div className="space-y-8 relative">
      {/* Top Banner Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-gray-800 p-6 rounded-xl border border-gray-700 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center space-x-3 mb-2">
              <Upload className="text-indigo-400 w-6 h-6" />
              <h3 className="text-lg font-bold text-white">Upload Bank Statement</h3>
            </div>
            <p className="text-sm text-gray-400 mb-4">
              Upload your bank statement PDF. Llama 3.1 will automatically extract, clean, and categorize every transaction.
            </p>
          </div>

          <div>
            <label className="flex items-center justify-center px-4 py-3 bg-indigo-600 hover:bg-indigo-500 rounded-lg cursor-pointer text-sm font-semibold transition">
              {uploading ? (
                <RefreshCw className="animate-spin w-5 h-5 mr-2" />
              ) : (
                <FileText className="w-5 h-5 mr-2" />
              )}
              {uploading ? "Parsing with AI..." : "Select Statement PDF"}
              <input
                type="file"
                accept=".pdf"
                onChange={handleFileUpload}
                disabled={uploading}
                className="hidden"
              />
            </label>
            {uploadSuccess && (
              <p className="mt-2 text-xs text-green-400 flex items-center">
                <CheckCircle className="w-4 h-4 mr-1" /> {uploadSuccess}
              </p>
            )}
            {error && <p className="mt-2 text-xs text-red-400">{error}</p>}
          </div>
        </div>

        <div className="bg-gray-800 p-6 rounded-xl border border-gray-700 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center space-x-3 mb-2">
              <TrendingUp className="text-emerald-400 w-6 h-6" />
              <h3 className="text-lg font-bold text-white">AI Financial Health Check</h3>
            </div>
            <p className="text-sm text-gray-400 mb-4">
              Analyze monthly discretionary spending, detect money leaks, and get personalized advice.
            </p>
          </div>

          <button
            onClick={generateReport}
            disabled={generatingReport || transactions.length === 0}
            className="w-full py-3 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 disabled:cursor-not-allowed rounded-lg text-sm font-semibold transition flex items-center justify-center cursor-pointer"
          >
            {generatingReport ? (
              <>
                <RefreshCw className="animate-spin w-5 h-5 mr-2" />
                Analyzing Transactions...
              </>
            ) : (
              "Generate Monthly AI Insights"
            )}
          </button>
        </div>
      </div>

      {/* Category Spending Breakdown Chart */}
      {categoryChartData.length > 0 && (
        <div className="bg-gray-800 p-6 rounded-xl border border-gray-700 shadow-sm space-y-4">
          <div className="flex items-center space-x-2">
            <PieChartIcon className="text-indigo-400 w-5 h-5" />
            <h3 className="text-lg font-bold text-white">Spending Distribution by Category</h3>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={categoryChartData}
                  cx="50%"
                  cy="50%"
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                  label={({ name, percent }: { name?: string; percent?: number }) => {
                    const pct = (percent || 0) * 100;
                    return pct >= 1 ? `${name || ""} ${pct.toFixed(0)}%` : "";
                  }}
                >
                  {categoryChartData.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={CATEGORY_COLORS[index % CATEGORY_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value: any) => [
                    `₹${(Number(value) || 0).toLocaleString()}`,
                    "Amount Spent",
                  ]}
                  contentStyle={{
                    backgroundColor: "#1F2937",
                    borderColor: "#374151",
                    borderRadius: "8px",
                    color: "#fff",
                  }}
                />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* Savings Goals Tracker */}
      <SavingsGoalsTracker />

      {/* Monthly Budget Limits & Progress Bars */}
      {categories.length > 0 && (
        <div className="bg-gray-800 p-6 rounded-xl border border-gray-700 shadow-sm space-y-4">
          <div className="flex items-center space-x-2">
            <Target className="text-indigo-400 w-5 h-5" />
            <h3 className="text-lg font-bold text-white">Monthly Category Budgets</h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {categories.map((cat) => {
              const spent = budgetCategorySpentMap[cat] || 0;
              const limit = budgets[cat] || 3000;
              const percentage = Math.min(Math.round((spent / limit) * 100), 100);
              const isOver = spent > limit;
              const isNear = spent >= limit * 0.8 && !isOver;

              return (
                <div key={cat} className="bg-gray-900/70 p-4 rounded-xl border border-gray-700/80 space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-white">{cat}</span>
                    {editingCategory === cat ? (
                      <div className="flex items-center gap-1">
                        <input
                          type="number"
                          placeholder="Limit"
                          value={newBudgetVal}
                          onChange={(e) => setNewBudgetVal(e.target.value)}
                          className="w-16 p-1 bg-gray-800 border border-gray-600 rounded text-xs text-white"
                        />
                        <button
                          onClick={() => handleSaveBudget(cat)}
                          className="px-2 py-0.5 bg-indigo-600 text-white rounded font-medium"
                        >
                          Save
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={() => {
                          setEditingCategory(cat);
                          setNewBudgetVal(String(limit));
                        }}
                        className="text-gray-400 hover:text-white flex items-center gap-1 cursor-pointer"
                        title="Set budget limit"
                      >
                        <Edit2 className="w-3 h-3" />
                        <span>₹{limit.toLocaleString()}</span>
                      </button>
                    )}
                  </div>

                  <div className="flex justify-between items-center text-xs text-gray-400">
                    <span>Spent: ₹{Math.round(spent).toLocaleString()}</span>
                    <span
                      className={`font-semibold ${
                        isOver ? "text-rose-400" : isNear ? "text-yellow-400" : "text-emerald-400"
                      }`}
                    >
                      {isOver ? "Over Budget!" : `${percentage}%`}
                    </span>
                  </div>

                  <div className="w-full bg-gray-800 rounded-full h-2 overflow-hidden">
                    <div
                      className={`h-2 rounded-full transition-all duration-500 ${
                        isOver ? "bg-rose-500" : isNear ? "bg-yellow-400" : "bg-emerald-500"
                      }`}
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Transactions Table & Filters Header */}
      <div className="bg-gray-800 rounded-xl border border-gray-700 p-6 shadow-sm space-y-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h3 className="text-lg font-bold text-white">Recent Transactions</h3>
            <span className="text-xs text-gray-400">
              Showing {filteredTransactions.length} of {transactions.length} Total
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="relative">
              <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search merchant..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9 pr-3 py-2 bg-gray-900 border border-gray-700 rounded-lg text-xs text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500 transition w-40 sm:w-48"
              />
            </div>

            <div className="relative flex items-center">
              <Filter className="w-4 h-4 text-gray-400 absolute left-3 pointer-events-none" />
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="pl-9 pr-8 py-2 bg-gray-900 border border-gray-700 rounded-lg text-xs text-white focus:outline-none focus:border-indigo-500 transition cursor-pointer appearance-none"
              >
                <option value="ALL">All Categories</option>
                {categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div className="relative flex items-center">
              <Filter className="w-4 h-4 text-gray-400 absolute left-3 pointer-events-none" />
              <select
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(e.target.value)}
                className="pl-9 pr-8 py-2 bg-gray-900 border border-gray-700 rounded-lg text-xs text-white focus:outline-none focus:border-indigo-500 transition cursor-pointer appearance-none"
              >
                <option value="ALL">All Months</option>
                {uniqueMonths.map((m) => (
                  <option key={m.value} value={m.value}>
                    {m.label}
                  </option>
                ))}
              </select>
            </div>

            <button
              onClick={() => setShowLeaksOnly(!showLeaksOnly)}
              className={`px-3 py-2 rounded-lg border text-xs font-medium transition flex items-center gap-1.5 cursor-pointer ${
                showLeaksOnly
                  ? "bg-rose-500/20 text-rose-400 border-rose-500/40"
                  : "bg-gray-900 text-gray-400 border-gray-700 hover:text-white"
              }`}
            >
              <AlertTriangle className="w-3.5 h-3.5" />
              {showLeaksOnly ? "Showing Leaks" : "Filter Leaks"}
            </button>

            <button
              onClick={() => setIsAddModalOpen(true)}
              className="px-3 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-medium transition flex items-center gap-1.5 cursor-pointer"
            >
              <PlusCircle className="w-3.5 h-3.5" /> Add
            </button>

            <button
              onClick={handleExportCSV}
              disabled={filteredTransactions.length === 0}
              className="px-3 py-2 bg-gray-700 hover:bg-gray-600 disabled:opacity-50 text-gray-200 rounded-lg text-xs font-medium transition flex items-center gap-1.5 cursor-pointer"
              title="Export displayed transactions to CSV"
            >
              <Download className="w-3.5 h-3.5" /> CSV
            </button>
          </div>
        </div>

        {filteredTransactions.length === 0 ? (
          <div className="p-8 text-center text-gray-400 text-sm">
            {transactions.length === 0
              ? "No transactions found. Upload a bank statement PDF above or add one manually!"
              : "No transactions match your current search and filter criteria."}
          </div>
        ) : (
          <div className="space-y-4">
            {groupedTransactions.map((group) => {
              const isExpanded = !!expandedMonths[group.monthYear];
              const monthlyDebits = group.list.filter(t => t.type === 'DEBIT').reduce((s, t) => s + t.amount, 0);
              const monthlyCredits = group.list.filter(t => t.type === 'CREDIT').reduce((s, t) => s + t.amount, 0);

              return (
                <div key={group.monthYear} className="bg-gray-900/60 rounded-xl border border-gray-700/70 overflow-hidden transition-all duration-300">
                  {/* Box Header (Clickable) */}
                  <div
                    onClick={() => toggleMonth(group.monthYear)}
                    className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 cursor-pointer hover:bg-gray-800/40 select-none transition-colors"
                  >
                    <div className="flex items-center space-x-3">
                      <div className="p-2 bg-indigo-500/10 text-indigo-400 rounded-lg">
                        <Calendar className="w-5 h-5" />
                      </div>
                      <div>
                        <h4 className="font-bold text-white text-base">{group.monthYear}</h4>
                        <span className="text-xs text-gray-400">
                          {group.list.length} {group.list.length === 1 ? 'transaction' : 'transactions'}
                        </span>
                      </div>
                    </div>

                    {/* Stats & Actions */}
                    <div className="flex flex-wrap items-center gap-4 text-xs">
                      <div className="flex items-center gap-3 bg-gray-900/80 px-3 py-1.5 rounded-lg border border-gray-800">
                        <span className="text-rose-400 font-medium">Out: ₹{monthlyDebits.toLocaleString()}</span>
                        <span className="text-gray-600">|</span>
                        <span className="text-emerald-400 font-medium">In: ₹{monthlyCredits.toLocaleString()}</span>
                      </div>

                      <div className="flex items-center space-x-2">
                        <button
                          onClick={(e) => {
                            e.stopPropagation(); // prevent expanding/collapsing
                            handleClearMonthData(group.monthYear, group.monthVal);
                          }}
                          className="text-red-400 hover:text-red-300 font-semibold flex items-center gap-1.5 cursor-pointer hover:bg-red-500/10 px-2.5 py-1.5 rounded-lg border border-transparent hover:border-red-500/20 transition-all"
                          title={`Clear all transactions for ${group.monthYear}`}
                        >
                          <Trash2 className="w-3.5 h-3.5" /> Clear Month
                        </button>
                        
                        <div className={`text-gray-400 transition-transform duration-300 ${isExpanded ? 'rotate-180' : ''}`}>
                          <ChevronDown className="w-5 h-5" />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Expanded Table */}
                  {isExpanded && (
                    <div className="border-t border-gray-850 overflow-x-auto">
                      <table className="w-full text-left text-sm text-gray-300">
                        <thead className="bg-gray-900/40 text-xs text-gray-400 uppercase border-b border-gray-800/80">
                          <tr>
                            <th className="px-6 py-3.5">Merchant</th>
                            <th className="px-6 py-3.5">Category</th>
                            <th className="px-6 py-3.5">Date</th>
                            <th className="px-6 py-3.5">Amount</th>
                            <th className="px-6 py-3.5">Leak Flag</th>
                            <th className="px-6 py-3.5 text-right">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-800/50">
                          {group.list.map((tx) => (
                            <tr key={tx.id} className="hover:bg-gray-850/30 transition-colors">
                              <td className="px-6 py-4 font-medium text-white">{tx.cleanMerchant}</td>
                              <td className="px-6 py-4">
                                <span className="bg-gray-700 text-indigo-300 px-2.5 py-1 rounded text-xs font-medium">
                                  {tx.category}
                                </span>
                              </td>
                              <td className="px-6 py-4 text-gray-400">
                                {new Date(tx.transactionDate).toLocaleDateString()}
                              </td>
                              <td
                                className={`px-6 py-4 font-semibold ${
                                  tx.type === "DEBIT" ? "text-rose-400" : "text-emerald-400"
                                }`}
                              >
                                {tx.type === "DEBIT" ? "-" : "+"}₹{tx.amount}
                              </td>
                              <td className="px-6 py-4">
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleToggleLeak(tx.id, tx.isUnnecessary);
                                  }}
                                  className="cursor-pointer transition hover:opacity-80"
                                  title="Click to toggle Money Leak status"
                                >
                                  {tx.isUnnecessary ? (
                                    <span className="inline-flex items-center text-xs bg-rose-500/10 text-rose-400 border border-rose-500/20 px-2 py-0.5 rounded">
                                      <AlertTriangle className="w-3 h-3 mr-1" /> Money Leak
                                    </span>
                                  ) : (
                                    <span className="text-xs text-gray-500 hover:text-gray-300">Essential</span>
                                  )}
                                </button>
                              </td>
                              <td className="px-6 py-4 text-right">
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleDeleteTransaction(tx.id);
                                  }}
                                  className="text-gray-500 hover:text-rose-400 p-1 rounded transition cursor-pointer"
                                  title="Delete Transaction"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Floating AI Chat Assistant Toggle Button (Bottom Right) */}
      <div className="fixed bottom-6 right-6 z-50">
        <button
          onClick={() => setIsChatOpen(!isChatOpen)}
          className="p-4 bg-indigo-600 hover:bg-indigo-500 text-white rounded-full shadow-2xl transition-transform hover:scale-105 flex items-center justify-center cursor-pointer"
          title="Ask SpringFi AI Assistant"
        >
          {isChatOpen ? <X className="w-6 h-6" /> : <Bot className="w-6 h-6" />}
        </button>
      </div>

      {/* Floating AI Chat Assistant Drawer */}
      {isChatOpen && (
        <div className="fixed bottom-24 right-6 w-96 max-w-[90vw] h-120 bg-gray-900 border border-gray-700 rounded-2xl shadow-2xl flex flex-col z-50 overflow-hidden">
          <div className="p-4 bg-gray-800 border-b border-gray-700 flex justify-between items-center">
            <div className="flex items-center space-x-2">
              <Bot className="w-5 h-5 text-indigo-400" />
              <h4 className="font-bold text-white text-sm">SpringFi AI Financial Assistant</h4>
            </div>
            <button onClick={() => setIsChatOpen(false)} className="text-gray-400 hover:text-white">
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="flex-1 p-4 overflow-y-auto space-y-3 text-xs">
            {chatMessages.map((msg, i) => (
              <div
                key={i}
                className={`flex ${msg.sender === "user" ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-[85%] p-3 rounded-xl leading-relaxed ${
                    msg.sender === "user"
                      ? "bg-indigo-600 text-white rounded-br-none"
                      : "bg-gray-800 text-gray-200 border border-gray-700 rounded-bl-none"
                  }`}
                >
                  {msg.sender === "user" ? (
                    msg.text
                  ) : (
                    <div className="prose prose-invert text-xs max-w-none space-y-1">
                      <ReactMarkdown>{msg.text}</ReactMarkdown>
                    </div>
                  )}
                </div>
              </div>
            ))}
            {chatLoading && (
              <div className="flex justify-start">
                <div className="bg-gray-800 p-3 rounded-xl text-gray-400 flex items-center gap-2">
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" /> Thinking...
                </div>
              </div>
            )}
            <div ref={chatEndRef} />
          </div>

          <form onSubmit={handleSendChat} className="p-3 bg-gray-800 border-t border-gray-700 flex gap-2">
            <input
              type="text"
              placeholder="Ask about your spending..."
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              className="flex-1 p-2 bg-gray-900 border border-gray-700 rounded-lg text-xs text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500"
            />
            <button
              type="submit"
              disabled={chatLoading}
              className="p-2 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white rounded-lg transition cursor-pointer"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}

      {/* Add Manual Transaction Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
          <div className="relative w-full max-w-md rounded-2xl bg-gray-900 border border-gray-700 p-6 shadow-2xl text-gray-100 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-gray-800">
              <h3 className="text-lg font-bold text-white">Log Manual Transaction</h3>
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="text-gray-400 hover:text-white p-1 rounded-lg bg-gray-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleManualSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block text-gray-400 mb-1">Description / Merchant</label>
                <input
                  type="text"
                  required
                  placeholder="e.g., Starbucks Coffee or Grocery Purchase"
                  value={manualForm.rawDescription}
                  onChange={(e) => setManualForm({ ...manualForm, rawDescription: e.target.value })}
                  className="w-full p-2.5 bg-gray-800 border border-gray-700 rounded-lg text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-gray-400 mb-1">Amount (₹)</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    placeholder="0.00"
                    value={manualForm.amount}
                    onChange={(e) => setManualForm({ ...manualForm, amount: e.target.value })}
                    className="w-full p-2.5 bg-gray-800 border border-gray-700 rounded-lg text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-gray-400 mb-1">Type</label>
                  <select
                    value={manualForm.type}
                    onChange={(e) => setManualForm({ ...manualForm, type: e.target.value as "DEBIT" | "CREDIT" })}
                    className="w-full p-2.5 bg-gray-800 border border-gray-700 rounded-lg text-white focus:outline-none focus:border-indigo-500 cursor-pointer"
                  >
                    <option value="DEBIT">Expense (DEBIT)</option>
                    <option value="CREDIT">Income (CREDIT)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-gray-400 mb-1">Date</label>
                <input
                  type="date"
                  required
                  value={manualForm.transactionDate}
                  onChange={(e) => setManualForm({ ...manualForm, transactionDate: e.target.value })}
                  className="w-full p-2.5 bg-gray-800 border border-gray-700 rounded-lg text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2 rounded-lg bg-gray-800 text-gray-300 hover:bg-gray-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={addLoading}
                  className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-medium flex items-center"
                >
                  {addLoading ? <RefreshCw className="animate-spin w-4 h-4 mr-1" /> : "AI Categorize & Save"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* AI Financial Health Check Modal */}
      {isModalOpen && healthData && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
          <div className="relative w-full max-w-2xl rounded-2xl bg-gray-900 border border-gray-700 p-6 shadow-2xl text-gray-100 max-h-[90vh] overflow-y-auto space-y-6">
            <div className="flex items-center justify-between pb-4 border-b border-gray-800">
              <div className="flex items-center space-x-2">
                <Award className="text-emerald-400 w-6 h-6" />
                <div>
                  <h2 className="text-xl font-bold text-white">AI Financial Health Report</h2>
                  <p className="text-xs text-gray-400">Powered by Llama 3.1 Inference</p>
                </div>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-gray-400 hover:text-white transition p-1 rounded-lg bg-gray-800 hover:bg-gray-700 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div
                className={`p-4 rounded-xl border flex flex-col items-center justify-center text-center ${getScoreBadgeClass(
                  healthData.healthScore
                )}`}
              >
                <span className="text-xs font-semibold uppercase tracking-wider mb-1">
                  Health Score
                </span>
                <span className="text-4xl font-extrabold">{healthData.healthScore}</span>
                <span className="text-xs opacity-80 mt-1">out of 100</span>
              </div>

              <div className="p-4 rounded-xl bg-gray-800 border border-gray-700 flex flex-col justify-center">
                <span className="text-xs text-gray-400 font-medium">Total Spending</span>
                <span className="text-2xl font-bold text-white mt-1">
                  ₹{healthData.totalSpent?.toLocaleString() || 0}
                </span>
              </div>

              <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/20 flex flex-col justify-center">
                <span className="text-xs text-rose-400 font-medium">Detected Money Leaks</span>
                <span className="text-2xl font-bold text-rose-400 mt-1">
                  ₹{healthData.unnecessarySpent?.toLocaleString() || 0}
                </span>
              </div>
            </div>

            {healthData.moneyLeaks && healthData.moneyLeaks.length > 0 && (
              <div className="p-4 rounded-xl bg-gray-800/80 border border-gray-700 space-y-3">
                <h3 className="text-sm font-semibold text-gray-200 flex items-center gap-2">
                  <ShieldAlert className="w-4 h-4 text-rose-400" /> Discretionary Leak Details
                </h3>
                <div className="space-y-2">
                  {healthData.moneyLeaks.map((leak, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between p-3 rounded-lg bg-gray-900 border border-gray-800 text-xs"
                    >
                      <div>
                        <span className="font-semibold text-gray-200 block">{leak.merchant}</span>
                        <span className="text-gray-400">{leak.reason}</span>
                      </div>
                      <span className="font-bold text-rose-400 ml-2">
                        -₹{leak.amount?.toLocaleString()}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 space-y-2">
              <h3 className="text-sm font-semibold text-emerald-400 flex items-center gap-2">
                <Lightbulb className="w-4 h-4 text-emerald-400" /> Key Actionable Advice
              </h3>
              <ul className="list-disc list-inside space-y-1 text-xs text-gray-300">
                {healthData.actionableTips?.map((tip, idx) => (
                  <li key={idx} className="leading-relaxed">
                    {tip}
                  </li>
                ))}
              </ul>
            </div>

            <div className="flex justify-end pt-2">
              <button
                onClick={() => setIsModalOpen(false)}
                className="px-5 py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium transition cursor-pointer"
              >
                Close Insights
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};