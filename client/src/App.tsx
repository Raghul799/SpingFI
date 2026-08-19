import { useState, useEffect } from "react";
import { LandingPage } from "./pages/LandingPage";
import { Dashboard } from "./components/Dashboard";

export default function App() {
  const [token, setToken] = useState<string | null>(
    localStorage.getItem("springfi_token")
  );
  const [view, setView] = useState<"landing" | "dashboard">(
    localStorage.getItem("springfi_token") ? "dashboard" : "landing"
  );

  useEffect(() => {
    const handleStorageChange = () => {
      const storedToken = localStorage.getItem("springfi_token");
      setToken(storedToken);
      if (!storedToken) {
        setView("landing");
      }
    };
    window.addEventListener("storage", handleStorageChange);
    return () => window.removeEventListener("storage", handleStorageChange);
  }, []);

  const handleLoginSuccess = () => {
    const freshToken = localStorage.getItem("springfi_token");
    setToken(freshToken);
    setView("dashboard");
  };

  const handleLogout = () => {
    localStorage.removeItem("springfi_token");
    setToken(null);
    setView("landing");
  };

  // If user is on landing view OR not authenticated, show LandingPage gateway
  if (view === "landing" || !token) {
    return (
      <LandingPage
        onLoginSuccess={handleLoginSuccess}
        isAuthenticated={!!token}
        onGoToDashboard={() => setView("dashboard")}
      />
    );
  }

  // Authenticated user Dashboard view
  return (
    <div className="min-h-screen w-full bg-[#070913] text-white">
      <div className="max-w-7xl mx-auto p-4 sm:p-6">
        <header className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-6 border-b border-slate-800/80">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-black text-indigo-400">SpringFi</h1>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-violet-500/20 text-violet-300 border border-violet-500/40 font-mono font-medium">
                AI Dashboard
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              AI-Powered Personal Financial Intelligence Platform
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setView("landing")}
              className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white rounded-xl text-xs sm:text-sm font-semibold transition cursor-pointer border border-slate-700/60"
            >
              View Landing Page
            </button>
            <button
              onClick={handleLogout}
              className="px-4 py-2 bg-rose-600/80 hover:bg-rose-500 text-white rounded-xl text-xs sm:text-sm font-semibold transition cursor-pointer shadow-lg shadow-rose-950/40"
            >
              Logout
            </button>
          </div>
        </header>

        <main className="mt-8">
          <Dashboard />
        </main>
      </div>
    </div>
  );
}