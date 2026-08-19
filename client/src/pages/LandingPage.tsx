import { useState } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import {
  Sparkles,
  ArrowRight,
  Play,
  CheckCircle2,
  Zap,
  ShieldCheck,
  FileText,
  TrendingDown,
  Target,
  PieChart as PieChartIcon,
  ChevronDown,
  Lock,
  Cpu,
  Award,
  Check,
} from "lucide-react";
import { GalaxyCanvas } from "../components/GalaxyCanvas";
import { AuthModal } from "../components/AuthModal";
import { DemoVideoModal } from "../components/DemoVideoModal";

interface LandingPageProps {
  onLoginSuccess: () => void;
  isAuthenticated: boolean;
  onGoToDashboard: () => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({
  onLoginSuccess,
  isAuthenticated,
  onGoToDashboard,
}) => {
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState<"signin" | "register">("register");
  const [isDemoOpen, setIsDemoOpen] = useState(false);
  const [isAnnual, setIsAnnual] = useState(true);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  // Parallax Scroll Hooks
  const { scrollY } = useScroll();
  const heroY = useTransform(scrollY, [0, 500], [0, 150]);
  const heroOpacity = useTransform(scrollY, [0, 400], [1, 0.2]);
  const featureY = useTransform(scrollY, [200, 800], [40, -40]);

  const openAuthModal = (mode: "signin" | "register") => {
    setAuthMode(mode);
    setIsAuthOpen(true);
  };

  const toggleFaq = (index: number) => {
    setOpenFaq(openFaq === index ? null : index);
  };

  return (
    <div className="min-h-screen bg-[#070913] text-white selection:bg-violet-500 selection:text-white relative overflow-x-hidden font-sans">
      {/* 1. GLASSMORPHIC NAVIGATION HEADER */}
      <header className="fixed top-0 left-0 right-0 z-40 backdrop-blur-md bg-slate-950/60 border-b border-slate-800/50 transition-all duration-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          {/* Logo */}
          <div className="flex items-center gap-2.5 cursor-pointer" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}>
            <div className="relative p-2.5 rounded-xl bg-gradient-to-tr from-violet-600 to-indigo-600 text-white shadow-lg shadow-violet-600/40">
              <Zap className="w-5 h-5 text-white fill-white" />
              <div className="absolute inset-0 rounded-xl bg-violet-400/20 blur-sm -z-10 animate-pulse" />
            </div>
            <div>
              <span className="text-xl sm:text-2xl font-extrabold tracking-tight text-white flex items-center gap-1">
                Spring<span className="text-transparent bg-clip-text bg-gradient-to-r from-violet-400 to-indigo-400">Fi</span>
              </span>
              <span className="text-[10px] text-slate-400 block -mt-1 font-mono tracking-widest uppercase">Financial AI</span>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-slate-300">
            <a href="#about" className="hover:text-violet-400 transition-colors">About Us</a>
            <a href="#features" className="hover:text-violet-400 transition-colors">Features</a>
            <a href="#how-it-works" className="hover:text-violet-400 transition-colors">How It Works</a>
            <a href="#pricing" className="hover:text-violet-400 transition-colors">Pricing</a>
            <a href="#faq" className="hover:text-violet-400 transition-colors">FAQ</a>
          </nav>

          {/* Action Buttons */}
          <div className="flex items-center gap-3">
            {isAuthenticated ? (
              <button
                onClick={onGoToDashboard}
                className="px-5 py-2.5 rounded-full bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 font-semibold text-xs sm:text-sm text-white shadow-lg shadow-violet-600/30 transition flex items-center gap-2 cursor-pointer"
              >
                Go to Dashboard
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <>
                <button
                  onClick={() => openAuthModal("signin")}
                  className="px-4 py-2 text-xs sm:text-sm font-semibold text-slate-300 hover:text-white transition cursor-pointer"
                >
                  Sign In
                </button>
                <button
                  onClick={() => openAuthModal("register")}
                  className="px-5 py-2.5 rounded-full bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 font-semibold text-xs sm:text-sm text-white shadow-lg shadow-violet-500/25 hover:shadow-violet-500/40 transition flex items-center gap-2 cursor-pointer"
                >
                  Start Free Trial
                  <ArrowRight className="w-4 h-4" />
                </button>
              </>
            )}
          </div>
        </div>
      </header>

      {/* 2. GALAXY INTERACTIVE HERO SECTION */}
      <section className="relative min-h-screen pt-32 pb-20 flex flex-col justify-center items-center overflow-hidden">
        {/* Interactive Particle Galaxy Canvas */}
        <GalaxyCanvas />

        {/* Hero Background Radial Glow overlay */}
        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-violet-600/15 rounded-full blur-[140px] pointer-events-none z-0" />
        <div className="absolute top-1/2 left-1/4 w-[400px] h-[400px] bg-indigo-600/10 rounded-full blur-[120px] pointer-events-none z-0" />

        <motion.div
          style={{ y: heroY, opacity: heroOpacity }}
          className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-8"
        >
          {/* AI Badge */}
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="inline-flex items-center gap-2.5 px-4 py-2 rounded-full bg-slate-900/80 border border-violet-500/40 text-violet-300 text-xs sm:text-sm font-medium backdrop-blur-xl shadow-lg shadow-violet-950/40"
          >
            <Sparkles className="w-4 h-4 text-violet-400 animate-spin" style={{ animationDuration: "6s" }} />
            <span>Powered by NVIDIA NIM Llama 3.1 & Gemini 2.5</span>
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
          </motion.div>

          {/* Main Title */}
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.1 }}
            className="text-4xl sm:text-6xl lg:text-7xl font-black text-white tracking-tight leading-[1.1]"
          >
            Elevate your financial clarity to an{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-violet-400 via-indigo-300 to-purple-400 underline decoration-violet-500/40 underline-offset-8">
              art form.
            </span>
          </motion.h1>

          {/* Subtitle */}
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="max-w-3xl mx-auto text-base sm:text-xl text-slate-300 font-normal leading-relaxed"
          >
            Upload bank statements, detect hidden discretionary money leaks, and automate your category budgets with real-time AI intelligence.
          </motion.p>

          {/* Action Buttons */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.3 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4"
          >
            <button
              onClick={() => (isAuthenticated ? onGoToDashboard() : openAuthModal("register"))}
              className="w-full sm:w-auto px-8 py-4 rounded-full bg-gradient-to-r from-violet-600 via-indigo-600 to-purple-600 hover:from-violet-500 hover:to-purple-500 text-white font-bold text-base sm:text-lg shadow-xl shadow-violet-600/35 hover:shadow-violet-500/50 hover:scale-105 transition-all duration-300 flex items-center justify-center gap-3 cursor-pointer group"
            >
              <span>{isAuthenticated ? "Launch AI Dashboard" : "Get Started Free"}</span>
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </button>

            <button
              onClick={() => setIsDemoOpen(true)}
              className="w-full sm:w-auto px-8 py-4 rounded-full bg-slate-900/80 hover:bg-slate-800 border border-slate-700/80 hover:border-violet-500/60 text-slate-200 hover:text-white font-semibold text-base sm:text-lg backdrop-blur-xl transition-all duration-300 flex items-center justify-center gap-3 cursor-pointer group"
            >
              <div className="w-8 h-8 rounded-full bg-violet-500/20 text-violet-400 flex items-center justify-center group-hover:bg-violet-500 group-hover:text-white transition-colors">
                <Play className="w-4 h-4 fill-current ml-0.5" />
              </div>
              <span>Watch AI Demo</span>
            </button>
          </motion.div>

          {/* Hero Live Mockup Floating Card */}
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: 0.4 }}
            className="pt-10 max-w-4xl mx-auto"
          >
            <div className="relative rounded-2xl p-1 bg-gradient-to-b from-violet-500/40 via-slate-800/50 to-slate-900/90 shadow-2xl shadow-violet-950/80 backdrop-blur-2xl">
              <div className="bg-slate-950/90 rounded-xl p-4 sm:p-6 border border-slate-800/80 font-sans text-left space-y-6">
                {/* Mockup Header bar */}
                <div className="flex items-center justify-between border-b border-slate-800/80 pb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-3 h-3 rounded-full bg-rose-500/80" />
                    <div className="w-3 h-3 rounded-full bg-amber-500/80" />
                    <div className="w-3 h-3 rounded-full bg-emerald-500/80" />
                    <span className="text-xs text-slate-400 font-mono ml-2">springfi.ai/dashboard</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-emerald-400 bg-emerald-500/10 border border-emerald-500/30 px-3 py-1 rounded-full font-medium">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    AI Engine Live
                  </div>
                </div>

                {/* Mockup Grid Data */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="bg-slate-900/80 p-4 rounded-xl border border-slate-800">
                    <span className="text-xs text-slate-400 uppercase tracking-wider block mb-1">Financial Health Score</span>
                    <div className="flex items-baseline gap-2">
                      <span className="text-3xl font-extrabold text-emerald-400">88</span>
                      <span className="text-xs text-slate-400">/ 100</span>
                      <span className="text-[11px] text-emerald-400 font-semibold ml-auto">+14% vs last mo</span>
                    </div>
                    <div className="w-full bg-slate-800 h-2 rounded-full mt-3 overflow-hidden">
                      <div className="bg-emerald-400 h-full w-[88%]" />
                    </div>
                  </div>

                  <div className="bg-slate-900/80 p-4 rounded-xl border border-slate-800">
                    <span className="text-xs text-slate-400 uppercase tracking-wider block mb-1">Discretionary Leaks</span>
                    <div className="flex items-baseline gap-2">
                      <span className="text-3xl font-extrabold text-amber-400">₹8,420</span>
                      <span className="text-xs text-amber-400/80 font-medium">3 flagged</span>
                    </div>
                    <div className="w-full bg-slate-800 h-2 rounded-full mt-3 overflow-hidden">
                      <div className="bg-amber-400 h-full w-[35%]" />
                    </div>
                  </div>

                  <div className="bg-slate-900/80 p-4 rounded-xl border border-slate-800">
                    <span className="text-xs text-slate-400 uppercase tracking-wider block mb-1">Active Savings Target</span>
                    <div className="flex items-baseline gap-2">
                      <span className="text-3xl font-extrabold text-indigo-400">₹1,50,000</span>
                    </div>
                    <div className="w-full bg-slate-800 h-2 rounded-full mt-3 overflow-hidden">
                      <div className="bg-indigo-500 h-full w-[65%]" />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      </section>

      {/* TRUST BADGE STRIP */}
      <section className="py-8 bg-slate-950/80 border-y border-slate-800/60 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
            <div className="flex items-center justify-center gap-3 text-slate-400">
              <ShieldCheck className="w-5 h-5 text-violet-400" />
              <span className="text-xs sm:text-sm font-medium text-slate-300">256-Bit SSL Encryption</span>
            </div>
            <div className="flex items-center justify-center gap-3 text-slate-400">
              <Cpu className="w-5 h-5 text-indigo-400" />
              <span className="text-xs sm:text-sm font-medium text-slate-300">NVIDIA NIM Llama 3.1 API</span>
            </div>
            <div className="flex items-center justify-center gap-3 text-slate-400">
              <Lock className="w-5 h-5 text-emerald-400" />
              <span className="text-xs sm:text-sm font-medium text-slate-300">Zero Data Selling Guarantee</span>
            </div>
            <div className="flex items-center justify-center gap-3 text-slate-400">
              <Award className="w-5 h-5 text-amber-400" />
              <span className="text-xs sm:text-sm font-medium text-slate-300">99.4% Parsing Accuracy</span>
            </div>
          </div>
        </div>
      </section>

      {/* 3. PARALLAX SECTION 1: ABOUT SPRINGFI & FEATURES */}
      <section id="about" className="py-24 relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-center max-w-3xl mx-auto space-y-4 mb-16"
          >
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-violet-500/10 border border-violet-500/30 text-violet-300 text-xs font-semibold uppercase tracking-wider">
              About SpringFi Platform
            </div>
            <h2 className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight">
              Intelligent features designed for absolute financial control.
            </h2>
            <p className="text-slate-400 text-base sm:text-lg">
              SpringFi bridges high-precision PDF document parsing with conversational AI model analytics to pinpoint hidden cash drain.
            </p>
          </motion.div>

          {/* Interactive Feature Cards Grid */}
          <motion.div style={{ y: featureY }} id="features" className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {/* Feature 1 */}
            <motion.div
              whileHover={{ y: -8 }}
              className="bg-slate-900/70 border border-slate-800 hover:border-violet-500/60 p-6 rounded-2xl shadow-xl transition-all duration-300 group backdrop-blur-xl relative overflow-hidden"
            >
              <div className="w-12 h-12 rounded-xl bg-violet-500/10 border border-violet-500/30 text-violet-400 flex items-center justify-center mb-5 group-hover:bg-violet-600 group-hover:text-white transition-colors">
                <FileText className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-white mb-2 group-hover:text-violet-300 transition-colors">
                PDF Statement Parsing
              </h3>
              <p className="text-slate-400 text-sm leading-relaxed">
                Upload raw PDF bank statements from HDFC, ICICI, SBI, or Axis. AI cleans merchant strings and extracts debit dates accurately.
              </p>
            </motion.div>

            {/* Feature 2 */}
            <motion.div
              whileHover={{ y: -8 }}
              className="bg-slate-900/70 border border-slate-800 hover:border-violet-500/60 p-6 rounded-2xl shadow-xl transition-all duration-300 group backdrop-blur-xl relative overflow-hidden"
            >
              <div className="w-12 h-12 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-400 flex items-center justify-center mb-5 group-hover:bg-amber-500 group-hover:text-white transition-colors">
                <TrendingDown className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-white mb-2 group-hover:text-amber-300 transition-colors">
                Money Leak Detection
              </h3>
              <p className="text-slate-400 text-sm leading-relaxed">
                Scans discretionary spend patterns (late-night food delivery, micro-subscriptions, impulse buys) and assigns a Money Leak Score.
              </p>
            </motion.div>

            {/* Feature 3 */}
            <motion.div
              whileHover={{ y: -8 }}
              className="bg-slate-900/70 border border-slate-800 hover:border-violet-500/60 p-6 rounded-2xl shadow-xl transition-all duration-300 group backdrop-blur-xl relative overflow-hidden"
            >
              <div className="w-12 h-12 rounded-xl bg-indigo-500/10 border border-indigo-500/30 text-indigo-400 flex items-center justify-center mb-5 group-hover:bg-indigo-600 group-hover:text-white transition-colors">
                <PieChartIcon className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-white mb-2 group-hover:text-indigo-300 transition-colors">
                Automated DB Budgets
              </h3>
              <p className="text-slate-400 text-sm leading-relaxed">
                Category budget limits auto-initialize per active month. Sync modifications to cloud PostgreSQL DB with zero local loss.
              </p>
            </motion.div>

            {/* Feature 4 */}
            <motion.div
              whileHover={{ y: -8 }}
              className="bg-slate-900/70 border border-slate-800 hover:border-violet-500/60 p-6 rounded-2xl shadow-xl transition-all duration-300 group backdrop-blur-xl relative overflow-hidden"
            >
              <div className="w-12 h-12 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 flex items-center justify-center mb-5 group-hover:bg-emerald-500 group-hover:text-white transition-colors">
                <Target className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-white mb-2 group-hover:text-emerald-300 transition-colors">
                Savings Goals Tracker
              </h3>
              <p className="text-slate-400 text-sm leading-relaxed">
                Set target emergency funds, vehicle down payments, or vacation goals with visual progress bars and projection metrics.
              </p>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* 4. PARALLAX SECTION 2: HOW IT WORKS */}
      <section id="how-it-works" className="py-24 bg-slate-950/60 border-y border-slate-800/60 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto space-y-4 mb-16">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/30 text-indigo-300 text-xs font-semibold uppercase tracking-wider">
              Step-by-step Workflow
            </div>
            <h2 className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight">
              From raw statement to actionable advice in 4 simple steps.
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 relative">
            {/* Step 1 */}
            <div className="bg-slate-900/90 p-6 rounded-2xl border border-slate-800 relative z-10">
              <span className="text-4xl font-black text-violet-500/40 block mb-3 font-mono">01</span>
              <h4 className="text-lg font-bold text-white mb-2">Upload Statement PDF</h4>
              <p className="text-xs sm:text-sm text-slate-400">
                Drag and drop your monthly bank PDF statement. Data is decrypted locally in memory.
              </p>
            </div>

            {/* Step 2 */}
            <div className="bg-slate-900/90 p-6 rounded-2xl border border-slate-800 relative z-10">
              <span className="text-4xl font-black text-indigo-500/40 block mb-3 font-mono">02</span>
              <h4 className="text-lg font-bold text-white mb-2">AI Extraction & Cleaning</h4>
              <p className="text-xs sm:text-sm text-slate-400">
                NVIDIA NIM Llama 3.1 cleans raw bank codes into clean merchant names & categorizes debits.
              </p>
            </div>

            {/* Step 3 */}
            <div className="bg-slate-900/90 p-6 rounded-2xl border border-slate-800 relative z-10">
              <span className="text-4xl font-black text-amber-500/40 block mb-3 font-mono">03</span>
              <h4 className="text-lg font-bold text-white mb-2">Money Leak Scan</h4>
              <p className="text-xs sm:text-sm text-slate-400">
                Algorithm scans recurring micro-transactions, unnecessary debits, and calculates leak ratios.
              </p>
            </div>

            {/* Step 4 */}
            <div className="bg-slate-900/90 p-6 rounded-2xl border border-slate-800 relative z-10">
              <span className="text-4xl font-black text-emerald-500/40 block mb-3 font-mono">04</span>
              <h4 className="text-lg font-bold text-white mb-2">Auto Category Budgets</h4>
              <p className="text-xs sm:text-sm text-slate-400">
                Category spending limits update dynamically and auto-copy month-over-month in cloud DB.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 5. PARALLAX SECTION 3: PRICING PLANS */}
      <section id="pricing" className="py-24 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto space-y-4 mb-12">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-violet-500/10 border border-violet-500/30 text-violet-300 text-xs font-semibold uppercase tracking-wider">
              Flexible Plans
            </div>
            <h2 className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight">
              Invest in your financial future today.
            </h2>
            <p className="text-slate-400 text-sm sm:text-base">
              Transparent pricing with no hidden fees. Upgrade or cancel anytime.
            </p>

            {/* Billing Toggle */}
            <div className="flex items-center justify-center gap-3 pt-4">
              <span className={`text-xs sm:text-sm ${!isAnnual ? "text-white font-bold" : "text-slate-400"}`}>
                Monthly Billing
              </span>
              <button
                type="button"
                onClick={() => setIsAnnual(!isAnnual)}
                className="w-14 h-8 rounded-full bg-slate-800 p-1 relative border border-slate-700 transition cursor-pointer"
              >
                <div
                  className={`w-6 h-6 rounded-full bg-gradient-to-r from-violet-600 to-indigo-600 transition-transform ${
                    isAnnual ? "translate-x-6" : "translate-x-0"
                  }`}
                />
              </button>
              <span className={`text-xs sm:text-sm flex items-center gap-1.5 ${isAnnual ? "text-white font-bold" : "text-slate-400"}`}>
                Annual Billing
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 font-semibold border border-emerald-500/30">
                  Save 20%
                </span>
              </span>
            </div>
          </div>

          {/* Pricing Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-stretch">
            {/* Plan 1: Free Starter */}
            <div className="bg-slate-900/80 border border-slate-800 rounded-3xl p-8 flex flex-col justify-between backdrop-blur-xl">
              <div>
                <h3 className="text-xl font-bold text-white mb-2">Starter</h3>
                <p className="text-xs text-slate-400 mb-6">Perfect for manual expense tracking & simple statements.</p>
                <div className="mb-6">
                  <span className="text-4xl font-extrabold text-white">₹0</span>
                  <span className="text-xs text-slate-400"> / forever free</span>
                </div>
                <ul className="space-y-3 text-xs sm:text-sm text-slate-300 mb-8">
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>Upload up to 3 PDF statements / mo</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>Basic merchant classification</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>Savings goal tracker</span>
                  </li>
                </ul>
              </div>
              <button
                onClick={() => openAuthModal("register")}
                className="w-full py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-semibold text-xs sm:text-sm transition cursor-pointer"
              >
                Get Started Free
              </button>
            </div>

            {/* Plan 2: Pro Financial AI (Featured) */}
            <div className="bg-gradient-to-b from-slate-900/90 via-slate-900/95 to-slate-950 border-2 border-violet-500 rounded-3xl p-8 flex flex-col justify-between backdrop-blur-xl relative shadow-2xl shadow-violet-950/80">
              <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 px-4 py-1 rounded-full bg-gradient-to-r from-violet-600 to-indigo-600 text-white text-[11px] font-bold uppercase tracking-wider shadow-md">
                Most Popular
              </div>
              <div>
                <h3 className="text-xl font-bold text-white mb-2">Pro Financial AI</h3>
                <p className="text-xs text-slate-400 mb-6">Full AI statement parsing & automated leak alerts.</p>
                <div className="mb-6">
                  <span className="text-4xl font-extrabold text-white">
                    {isAnnual ? "₹399" : "₹499"}
                  </span>
                  <span className="text-xs text-slate-400"> / month</span>
                </div>
                <ul className="space-y-3 text-xs sm:text-sm text-slate-300 mb-8">
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-violet-400 shrink-0" />
                    <span>Unlimited PDF statement uploads</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-violet-400 shrink-0" />
                    <span>NVIDIA NIM Llama 3.1 Leak Scanner</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-violet-400 shrink-0" />
                    <span>Database-synced Category Budgets</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-violet-400 shrink-0" />
                    <span>Monthly AI Report Generation</span>
                  </li>
                </ul>
              </div>
              <button
                onClick={() => openAuthModal("register")}
                className="w-full py-3 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white font-semibold text-xs sm:text-sm shadow-lg shadow-violet-600/30 transition cursor-pointer"
              >
                Start 14-Day Free Trial
              </button>
            </div>

            {/* Plan 3: Enterprise */}
            <div className="bg-slate-900/80 border border-slate-800 rounded-3xl p-8 flex flex-col justify-between backdrop-blur-xl">
              <div>
                <h3 className="text-xl font-bold text-white mb-2">Enterprise</h3>
                <p className="text-xs text-slate-400 mb-6">Dedicated AI model instances for wealth managers.</p>
                <div className="mb-6">
                  <span className="text-4xl font-extrabold text-white">
                    {isAnnual ? "₹1,199" : "₹1,499"}
                  </span>
                  <span className="text-xs text-slate-400"> / month</span>
                </div>
                <ul className="space-y-3 text-xs sm:text-sm text-slate-300 mb-8">
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>Multi-account statement consolidation</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>Custom tax deductible category tagging</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>Priority AI model throughput</span>
                  </li>
                </ul>
              </div>
              <button
                onClick={() => openAuthModal("register")}
                className="w-full py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-semibold text-xs sm:text-sm transition cursor-pointer"
              >
                Contact Sales
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 6. FAQ ACCORDION SECTION */}
      <section id="faq" className="py-24 bg-slate-950/60 border-t border-slate-800/60">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center space-y-4 mb-16">
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white">Frequently Asked Questions</h2>
            <p className="text-slate-400 text-sm">Everything you need to know about SpringFi security & AI capabilities.</p>
          </div>

          <div className="space-y-4">
            {[
              {
                q: "Is my bank statement data safe and encrypted?",
                a: "Yes. All bank statement PDF parsing occurs in secure ephemeral memory with 256-bit SSL encryption. We never sell user transaction history or share raw bank logs.",
              },
              {
                q: "Which Indian bank statements are supported?",
                a: "SpringFi supports statement PDFs from HDFC Bank, ICICI Bank, State Bank of India (SBI), Axis Bank, Kotak Mahindra, and Paytm Payments Bank.",
              },
              {
                q: "How does the Money Leak detection algorithm work?",
                a: "Our NVIDIA NIM Llama 3.1 AI model evaluates transaction timing, merchant descriptions, and recurring frequencies to identify discretionary spending such as unused OTT subscriptions and late-night food ordering.",
              },
              {
                q: "Are category budget limits saved across sessions?",
                a: "Yes! Budget limits are automatically saved directly into our cloud PostgreSQL database via Prisma, allowing your budget targets to persist across devices and months.",
              },
            ].map((faq, index) => (
              <div
                key={index}
                className="bg-slate-900/80 border border-slate-800 rounded-2xl overflow-hidden transition-all duration-200"
              >
                <button
                  onClick={() => toggleFaq(index)}
                  className="w-full p-5 text-left flex items-center justify-between font-semibold text-sm sm:text-base text-white hover:text-violet-300 transition cursor-pointer"
                >
                  <span>{faq.q}</span>
                  <ChevronDown
                    className={`w-5 h-5 text-slate-400 transition-transform ${
                      openFaq === index ? "rotate-180 text-violet-400" : ""
                    }`}
                  />
                </button>
                {openFaq === index && (
                  <div className="px-5 pb-5 text-xs sm:text-sm text-slate-400 border-t border-slate-800/60 pt-3 leading-relaxed">
                    {faq.a}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 7. FINAL CALL TO ACTION BANNER */}
      <section className="py-20 relative">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="relative rounded-3xl p-8 sm:p-12 bg-gradient-to-r from-violet-900/60 via-indigo-900/60 to-purple-900/60 border border-violet-500/40 shadow-2xl shadow-violet-950/90 text-center overflow-hidden backdrop-blur-2xl">
            <div className="absolute top-0 right-0 w-64 h-64 bg-violet-500/20 rounded-full blur-3xl pointer-events-none" />
            <div className="relative z-10 space-y-6">
              <h2 className="text-3xl sm:text-5xl font-black text-white tracking-tight">
                Ready to eliminate financial leakages?
              </h2>
              <p className="text-slate-300 text-sm sm:text-lg max-w-2xl mx-auto">
                Join thousands of users optimizing their monthly budgets with SpringFi AI. Start your free trial in less than 60 seconds.
              </p>
              <div className="pt-2">
                <button
                  onClick={() => (isAuthenticated ? onGoToDashboard() : openAuthModal("register"))}
                  className="px-8 py-4 rounded-full bg-white text-slate-950 hover:bg-slate-100 font-extrabold text-base sm:text-lg shadow-xl shadow-white/20 hover:scale-105 transition-all duration-300 inline-flex items-center gap-3 cursor-pointer"
                >
                  <span>{isAuthenticated ? "Go to My Dashboard" : "Get Started Now"}</span>
                  <ArrowRight className="w-5 h-5 text-slate-950" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 8. FOOTER */}
      <footer className="bg-slate-950 border-t border-slate-800/80 pt-16 pb-12 text-slate-400 font-sans">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-10 pb-12 border-b border-slate-800/60">
            {/* Brand column */}
            <div className="space-y-4">
              <div className="flex items-center gap-2 cursor-pointer">
                <div className="p-2 rounded-xl bg-violet-600 text-white">
                  <Zap className="w-4 h-4 fill-white" />
                </div>
                <span className="text-xl font-bold text-white">SpringFi</span>
              </div>
              <p className="text-xs text-slate-400 leading-relaxed">
                Next-generation financial intelligence platform powered by NVIDIA NIM Llama 3.1 & Google Gemini API.
              </p>
              <div className="flex items-center gap-2 text-xs text-emerald-400">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                All AI Servers Operational
              </div>
            </div>

            {/* Links column 1 */}
            <div>
              <h4 className="text-sm font-bold text-white mb-4">Product</h4>
              <ul className="space-y-2.5 text-xs">
                <li><a href="#features" className="hover:text-white transition">Statement Parser</a></li>
                <li><a href="#features" className="hover:text-white transition">Money Leak Engine</a></li>
                <li><a href="#features" className="hover:text-white transition">Category Budgets</a></li>
                <li><a href="#pricing" className="hover:text-white transition">Pricing Plans</a></li>
              </ul>
            </div>

            {/* Links column 2 */}
            <div>
              <h4 className="text-sm font-bold text-white mb-4">Company</h4>
              <ul className="space-y-2.5 text-xs">
                <li><a href="#about" className="hover:text-white transition">About Us</a></li>
                <li><a href="#how-it-works" className="hover:text-white transition">Security & Privacy</a></li>
                <li><a href="#faq" className="hover:text-white transition">Help Center</a></li>
                <li><a href="#about" className="hover:text-white transition">Contact Support</a></li>
              </ul>
            </div>

            {/* Newsletter column */}
            <div>
              <h4 className="text-sm font-bold text-white mb-4">Stay Informed</h4>
              <p className="text-xs text-slate-400 mb-3">Get monthly AI financial tips directly to your inbox.</p>
              <div className="flex gap-2">
                <input
                  type="email"
                  placeholder="Enter email"
                  className="bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-violet-500 w-full"
                />
                <button
                  type="button"
                  onClick={() => alert("Thank you for subscribing to SpringFi updates!")}
                  className="bg-violet-600 hover:bg-violet-500 text-white px-3 py-2 rounded-xl text-xs font-semibold cursor-pointer shrink-0"
                >
                  Join
                </button>
              </div>
            </div>
          </div>

          <div className="pt-8 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-4">
            <p>© {new Date().getFullYear()} SpringFi Financial Inc. All rights reserved.</p>
            <div className="flex items-center gap-6">
              <a href="#about" className="hover:text-slate-400 transition">Privacy Policy</a>
              <a href="#about" className="hover:text-slate-400 transition">Terms of Service</a>
              <a href="#about" className="hover:text-slate-400 transition">Security</a>
            </div>
          </div>
        </div>
      </footer>

      {/* Auth Modal Component */}
      <AuthModal
        isOpen={isAuthOpen}
        onClose={() => setIsAuthOpen(false)}
        onLoginSuccess={() => {
          onLoginSuccess();
          onGoToDashboard();
        }}
        initialMode={authMode}
      />

      {/* Demo Video Simulation Modal Component */}
      <DemoVideoModal
        isOpen={isDemoOpen}
        onClose={() => setIsDemoOpen(false)}
        onOpenAuth={() => openAuthModal("register")}
      />
    </div>
  );
};
