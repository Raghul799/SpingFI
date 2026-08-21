import React, { useState } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import {
  Sparkles,
  ArrowRight,
  FileText,
  TrendingDown,
  Cloud,
  ChevronDown,
  Check,
  Star,
  Building2,
  Mail,
  Phone,
} from "lucide-react";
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
  // Interactive 3D Card Position Swap State
  const [activeCardIndex, setActiveCardIndex] = useState(1); // 1 = Center card initially
  const [isCardPaused, setIsCardPaused] = useState(false);

  React.useEffect(() => {
    if (isCardPaused) return;
    const timer = setInterval(() => {
      setActiveCardIndex((prev) => (prev + 1) % 3);
    }, 4500);
    return () => clearInterval(timer);
  }, [isCardPaused]);

  // Parallax Scroll Hooks
  const { scrollY } = useScroll();
  const heroY = useTransform(scrollY, [0, 500], [0, 40]);
  const heroOpacity = useTransform(scrollY, [0, 400], [1, 0.95]);

  const openAuthModal = (mode: "signin" | "register") => {
    setAuthMode(mode);
    setIsAuthOpen(true);
  };

  const toggleFaq = (index: number) => {
    setOpenFaq(openFaq === index ? null : index);
  };

  return (
    <div className="min-h-screen bg-white text-slate-900 selection:bg-blue-600 selection:text-white relative overflow-x-hidden font-sans">
      {/* 1. GLASSMORPHIC WHITE NAVIGATION HEADER (Wider full-width layout matching Image 1) */}
      <header className="fixed top-0 left-0 right-0 z-40 backdrop-blur-md bg-white/90 border-b border-slate-200/70 transition-all duration-300 shadow-2xs">
        <div className="max-w-[1400px] mx-auto px-6 sm:px-10 h-16 flex items-center justify-between relative">
          {/* Logo & Brand Name */}
          <div
            className="flex items-center gap-2.5 cursor-pointer group z-10"
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          >
            <img
              src="/logo.png"
              alt="SpringFi Logo"
              className="h-8 w-auto object-contain transition-transform duration-200 group-hover:scale-105"
            />
            <span className="text-xl font-bold tracking-tight text-slate-900 leading-none transition-colors duration-200 group-hover:text-blue-600">
              Spring<span className="text-blue-600">Fi</span>
            </span>
          </div>

          {/* Navigation Links Perfectly Centered in Navbar */}
          <nav className="hidden md:flex items-center gap-1.5 text-sm font-semibold text-slate-600 absolute left-1/2 -translate-x-1/2">
            {[
              { label: "About Us", href: "#about" },
              { label: "Features", href: "#features" },
              { label: "Bank Integrations", href: "#integrations" },
              { label: "Pricing", href: "#pricing" },
              { label: "FAQ", href: "#faq" },
            ].map((link, idx) => (
              <a
                key={idx}
                href={link.href}
                className="px-3.5 py-1.5 rounded-lg hover:bg-slate-100/90 text-slate-600 hover:text-blue-600 transition-all duration-200 relative group"
              >
                <span>{link.label}</span>
                <span className="absolute bottom-0.5 left-3.5 right-3.5 h-0.5 bg-blue-600 rounded-full scale-x-0 group-hover:scale-x-100 transition-transform duration-200 origin-left" />
              </a>
            ))}
          </nav>

          {/* Header Action Buttons with Hover Animation Effect */}
          <div className="flex items-center gap-3.5 z-10">
            {isAuthenticated ? (
              <button
                onClick={onGoToDashboard}
                className="px-5 py-2.5 rounded-full bg-blue-600 hover:bg-blue-700 font-semibold text-sm text-white shadow-xs hover:shadow-lg hover:shadow-blue-500/30 hover:scale-105 active:scale-95 transition-all duration-200 flex items-center gap-2 cursor-pointer group"
              >
                Dashboard
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform duration-200" />
              </button>
            ) : (
              <>
                <button
                  onClick={() => openAuthModal("signin")}
                  className="px-4 py-2 text-sm font-semibold text-slate-700 hover:text-blue-600 hover:bg-slate-100 rounded-lg transition-all duration-200 cursor-pointer"
                >
                  Sign In
                </button>
                <button
                  onClick={() => openAuthModal("register")}
                  className="px-5 py-2.5 rounded-full bg-blue-600 hover:bg-blue-700 font-semibold text-sm text-white shadow-xs hover:shadow-lg hover:shadow-blue-500/30 hover:scale-105 active:scale-95 transition-all duration-200 flex items-center gap-2 cursor-pointer group"
                >
                  Get Started
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform duration-200" />
                </button>
              </>
            )}
          </div>
        </div>
      </header>

      {/* 2. HERO SECTION (Refined Sizing & Bottom Baseline Alignment matching Reference Image) */}
      <section className="relative pt-28 pb-0 overflow-hidden bg-gradient-to-b from-blue-50/30 via-slate-50/50 to-white border-b border-slate-300">
        {/* Soft Radial Ambient Aura */}
        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[380px] bg-blue-400/8 rounded-full blur-[130px] pointer-events-none z-0" />

        <motion.div
          style={{ y: heroY, opacity: heroOpacity }}
          className="relative z-10 w-full max-w-[1400px] mx-auto px-6 sm:px-10 text-center space-y-6"
        >
          {/* Sleek Hero Announcement Pill Badge */}
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-blue-50/80 border border-blue-200/80 text-blue-700 text-xs sm:text-sm font-semibold shadow-2xs hover:bg-blue-100/80 transition-all cursor-pointer group"
            onClick={() => openAuthModal("register")}
          >
            <span className="flex h-2 w-2 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-blue-600"></span>
            </span>
            <span>AI-Powered Personal Financial Intelligence</span>
            <ArrowRight className="w-3.5 h-3.5 text-blue-600 group-hover:translate-x-1 transition-transform duration-200" />
          </motion.div>

          {/* Hero Main Title (Matching Reference Image Title Structure) */}
          <motion.h1
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="text-4xl sm:text-5xl lg:text-6xl font-bold text-slate-900 tracking-tight leading-[1.12] max-w-4xl mx-auto"
          >
            Welcome to <span className="text-blue-600">financial intelligence</span> & clarity.
          </motion.h1>

          {/* Subtitle (Matching Image 1 Subtitle Font & Width) */}
          <motion.p
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.15 }}
            className="max-w-xl mx-auto text-sm sm:text-base text-slate-500 font-normal leading-relaxed"
          >
            Parse PDF bank statements automatically, isolate discretionary money leaks, enforce database-backed category budgets, and compound your monthly savings.
          </motion.p>

          {/* Action CTAs with Linear/Vercel Gradient & Inversion Hover Effects */}
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="flex flex-row items-center justify-center gap-3 pt-1"
          >
            <a
              href="#features"
              className="px-4 py-2 rounded-lg bg-white border border-slate-300 hover:bg-slate-900 hover:border-slate-900 hover:text-white font-semibold text-xs sm:text-sm shadow-2xs hover:shadow-lg transition-all duration-300 flex items-center gap-2 cursor-pointer group"
            >
              <Sparkles className="w-3.5 h-3.5 text-blue-600 group-hover:text-white group-hover:rotate-12 transition-all duration-300" />
              <span>See How It Works</span>
            </a>

            <button
              onClick={() => (isAuthenticated ? onGoToDashboard() : openAuthModal("register"))}
              className="px-4.5 py-2 rounded-lg bg-slate-900 hover:bg-gradient-to-r hover:from-blue-600 hover:to-indigo-600 text-white font-semibold text-xs sm:text-sm shadow-2xs hover:shadow-xl hover:shadow-indigo-500/25 hover:-translate-y-0.5 active:translate-y-0 transition-all duration-300 flex items-center gap-2 cursor-pointer group"
            >
              <span>{isAuthenticated ? "Launch Dashboard" : "Start for free"}</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover:-rotate-45 group-hover:translate-x-0.5 transition-transform duration-300" />
            </button>
          </motion.div>

          {/* Hero App Visual Architecture (Tasteful Premium SaaS Color Accents matching Reference Layout) */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.3 }}
            className="pt-4 w-full mx-auto relative px-0"
          >
            {/* 3-Part Architecture Layout - Aligned to Navbar Logo (Left) & Get Started (Right) */}
            <div className="flex flex-col lg:flex-row items-center justify-between gap-3 relative w-full">
              
              {/* 1. LEFT FLOATING BANK INTEGRATIONS CARD (Butter-Smooth GPU Entrance Animation) */}
              <motion.div
                initial={{ opacity: 0, x: -16 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.5, ease: "easeOut" }}
                className="hidden lg:flex flex-col items-center shrink-0 z-20 relative self-start mt-16"
              >
                <div className="bg-white border border-slate-900 rounded-md w-40 overflow-hidden shadow-2xs relative">
                  
                  {/* 2x3 Grid with 1px Interior Divider Borders matching Reference Image */}
                  <div className="grid grid-cols-2 text-center text-xs font-bold text-slate-800">
                    
                    {/* Row 1 Col 1: HDFC */}
                    <div className="h-14 flex items-center justify-center p-1.5 border-b border-r border-slate-900 select-none overflow-hidden">
                      <img src="/HDFC logo.png" alt="HDFC Bank" className="h-9 max-w-[90%] object-contain scale-125" />
                    </div>

                    {/* Row 1 Col 2: ICICI */}
                    <div className="h-14 flex items-center justify-center p-1.5 border-b border-slate-900 select-none overflow-hidden">
                      <img src="/ICICI logo.png" alt="ICICI Bank" className="h-8 max-w-[90%] object-contain scale-115" />
                    </div>

                    {/* Row 2 Col 1: SBI */}
                    <div className="h-14 flex items-center justify-center p-1.5 border-b border-r border-slate-900 select-none overflow-hidden">
                      <img src="/SBI logo.png" alt="SBI Bank" className="h-10 max-w-[95%] object-contain scale-150" />
                    </div>

                    {/* Row 2 Col 2: AXIS */}
                    <div className="h-14 flex items-center justify-center p-1.5 border-b border-slate-900 select-none overflow-hidden">
                      <img src="/AXIS logo.png" alt="AXIS Bank" className="h-8 max-w-[90%] object-contain scale-115" />
                    </div>

                    {/* Row 3 Col 1: Paytm */}
                    <div className="h-14 flex items-center justify-center p-1.5 border-r border-slate-900 select-none overflow-hidden">
                      <img src="/Paytm.png" alt="Paytm" className="h-8 max-w-[90%] object-contain scale-115" />
                    </div>

                    {/* Row 3 Col 2: +50 Banks */}
                    <div className="h-14 flex flex-col items-center justify-center p-1.5 bg-slate-50/50 select-none">
                      <span className="text-sm font-extrabold text-slate-900 leading-tight">+50</span>
                      <span className="text-[11px] text-slate-600 font-semibold leading-tight">Banks</span>
                    </div>

                  </div>
                </div>

                {/* Sketched Connector Arrow (● ○ ○ ○ ►) with Traveling Wave Animation */}
                <div className="absolute right-[-48px] top-[84px] -translate-y-1/2 z-30 pointer-events-none hidden lg:block">
                  <svg className="w-14 h-6 overflow-visible" viewBox="0 0 56 24" fill="none">
                    {/* 1. Solid starting dot on left bank card border */}
                    <motion.circle
                      cx="3"
                      cy="12"
                      r="3"
                      fill="#0f172a"
                      animate={{ scale: [1, 1.25, 1] }}
                      transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
                    />

                    {/* 2. Three sketched hollow outline circles with traveling wave animation */}
                    <motion.circle
                      cx="16"
                      cy="10"
                      r="2.5"
                      stroke="#0f172a"
                      strokeWidth="1.5"
                      fill="white"
                      animate={{ opacity: [0.3, 1, 0.3], scale: [0.9, 1.15, 0.9] }}
                      transition={{ duration: 1.8, repeat: Infinity, delay: 0 }}
                    />
                    <motion.circle
                      cx="28"
                      cy="9"
                      r="2.5"
                      stroke="#0f172a"
                      strokeWidth="1.5"
                      fill="white"
                      animate={{ opacity: [0.3, 1, 0.3], scale: [0.9, 1.15, 0.9] }}
                      transition={{ duration: 1.8, repeat: Infinity, delay: 0.3 }}
                    />
                    <motion.circle
                      cx="40"
                      cy="10"
                      r="2.5"
                      stroke="#0f172a"
                      strokeWidth="1.5"
                      fill="white"
                      animate={{ opacity: [0.3, 1, 0.3], scale: [0.9, 1.15, 0.9] }}
                      transition={{ duration: 1.8, repeat: Infinity, delay: 0.6 }}
                    />

                    {/* 3. Solid arrowhead triangle with subtle x-pulse pointing to PDF Statements */}
                    <motion.polygon
                      points="56,12 48,7 48,17"
                      fill="#0f172a"
                      animate={{ x: [0, 3, 0] }}
                      transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
                    />
                  </svg>
                </div>
              </motion.div>

              {/* 2. CENTRAL SPRINGFI APPLICATION WORKSPACE (Sits Flush on Bottom Baseline Line) */}
              <div className="grow w-full max-w-full lg:max-w-[900px] bg-white border border-slate-900 border-b-0 rounded-t-md shadow-md z-10 text-left overflow-hidden">
                
                {/* Top Navigation Header Bar */}
                <div className="flex items-center justify-between border-b border-slate-300 px-4 py-2.5 bg-white select-none">
                  <div className="flex items-center gap-2">
                    <img src="/logo.png" alt="SpringFi Logo" className="h-5 w-auto object-contain" />
                    <span className="text-xs font-bold text-slate-900 flex items-center gap-0.5">
                      Spring<span className="text-blue-600">Fi</span> <span className="text-[10px] text-slate-500 ml-0.5">▾</span>
                    </span>
                  </div>
                  <div className="text-xs font-bold text-slate-900 font-sans tracking-tight hidden sm:block">
                    Financial Intelligence Feed
                  </div>
                  <div className="flex items-center gap-1.5 px-2 py-1 rounded-md bg-slate-100/90 border border-slate-200/90 text-slate-700 text-xs font-semibold">
                    <div className="w-4 h-4 rounded-full bg-gradient-to-tr from-blue-600 to-indigo-600 text-white text-[9px] font-extrabold flex items-center justify-center">
                      R
                    </div>
                    <span>Raghul's Workspace</span>
                    <span className="text-[10px] text-slate-400">▾</span>
                  </div>
                </div>

                {/* 3 Unified Columns Split by Thin 1px Vertical Slate Borders */}
                <div className="grid grid-cols-1 md:grid-cols-12 divide-y md:divide-y-0 md:divide-x divide-slate-300 bg-white min-h-[400px]">
                  
                  {/* Column 1: Navigation Sidebar (col-span-2.5) */}
                  <div className="md:col-span-3 lg:col-span-2.5 p-3.5 bg-white space-y-3 select-none">
                    <div className="px-2.5 py-1 bg-slate-100 rounded text-xs text-slate-500 flex items-center justify-between border border-slate-200">
                      <span>Search...</span>
                      <span className="text-[10px] font-mono">⌘K</span>
                    </div>

                    <div className="space-y-1 text-xs font-medium text-slate-600">
                      <div className="px-2.5 py-1.5 rounded flex items-center justify-between">
                        <span>Inbox</span>
                      </div>
                      <div className="px-2.5 py-1.5 rounded bg-blue-600 text-white font-bold flex items-center justify-between shadow-2xs">
                        <span>PDF Statements</span>
                        <span className="w-2 h-2 rounded-full bg-white animate-pulse" />
                      </div>
                      <div className="px-2.5 py-1.5 rounded flex items-center justify-between text-rose-600 font-semibold">
                        <span>Money Leaks</span>
                        <span className="text-[10px] bg-rose-100 text-rose-700 px-1.5 py-0.5 rounded-full font-bold">3 Flagged</span>
                      </div>
                      <div className="px-2.5 py-1.5 rounded flex items-center justify-between">
                        <span>Category Budgets</span>
                      </div>
                      <div className="px-2.5 py-1.5 rounded flex items-center justify-between">
                        <span>Savings Goals</span>
                      </div>
                      <div className="px-2.5 py-1.5 rounded flex items-center justify-between">
                        <span>Partners</span>
                      </div>
                    </div>
                  </div>

                  {/* Column 2: Central Pipeline / Kanban Stream */}
                  <div className="md:col-span-6 lg:col-span-6.5 p-4 space-y-4 bg-white select-none">
                    <div className="flex items-center justify-between border-b border-slate-200 pb-2.5">
                      <span className="text-xs font-bold text-slate-900 text-sm">Parsed Statements</span>
                      <div className="flex items-center gap-3 text-xs font-sans">
                        <span className="bg-rose-50 text-rose-700 border border-rose-200 px-2 py-0.5 rounded-md font-semibold">Flagged ₹8,420</span>
                        <span className="bg-emerald-50 text-emerald-700 border border-emerald-200 px-2 py-0.5 rounded-md font-semibold">Cleared ₹45,200</span>
                      </div>
                    </div>

                    {/* 2 Wide Side-by-Side Sub-Columns */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      
                      {/* Sub-Column 1: Discretionary Leaks */}
                      <div className="space-y-2.5">
                        <div className="p-3 bg-white border border-slate-300 rounded text-left space-y-1.5 shadow-2xs">
                          <div className="flex justify-between items-center text-xs">
                            <span className="font-bold text-slate-900 flex items-center gap-1.5">
                              <img src="/Swigi.webp" alt="Swiggy" className="h-3.5 w-3.5 object-contain shrink-0" />
                              Swiggy Bangalore
                            </span>
                            <span className="font-bold text-rose-600">₹480</span>
                          </div>
                          <div className="flex justify-between items-center text-[10px] text-slate-500">
                            <span className="bg-amber-50 text-amber-800 border border-amber-200 px-1.5 py-0.5 rounded font-semibold">Food & Dining</span>
                            <span className="text-amber-600 font-semibold">Micro Leak</span>
                          </div>
                        </div>

                        <div className="p-3 bg-white border border-slate-300 rounded text-left space-y-1.5 shadow-2xs">
                          <div className="flex justify-between items-center text-xs">
                            <span className="font-bold text-slate-900">Netflix Premium</span>
                            <span className="font-bold text-rose-600">₹649</span>
                          </div>
                          <div className="flex justify-between items-center text-[10px] text-slate-500">
                            <span className="bg-rose-50 text-rose-800 border border-rose-200 px-1.5 py-0.5 rounded font-semibold">Subscriptions</span>
                            <span className="text-rose-600 font-semibold">Unused Sub</span>
                          </div>
                        </div>
                      </div>

                      {/* Sub-Column 2: Verified Expenses */}
                      <div className="space-y-2.5">
                        <div className="p-3 bg-white border border-slate-300 rounded text-left space-y-1.5 shadow-2xs">
                          <div className="flex justify-between items-center text-xs">
                            <span className="font-bold text-slate-900">Uber India</span>
                            <span className="font-bold text-slate-900">₹320</span>
                          </div>
                          <div className="flex justify-between items-center text-[10px] text-slate-500">
                            <span className="bg-slate-100 px-1.5 py-0.5 rounded text-slate-700 font-semibold">Transport</span>
                            <span className="text-emerald-600 font-semibold">Budget OK</span>
                          </div>
                        </div>

                        <div className="p-3 bg-white border border-slate-300 rounded text-left space-y-1.5 shadow-2xs">
                          <div className="flex justify-between items-center text-xs">
                            <span className="font-bold text-slate-900">Amazon Pay</span>
                            <span className="font-bold text-slate-900">₹1,250</span>
                          </div>
                          <div className="flex justify-between items-center text-[10px] text-slate-500">
                            <span className="bg-slate-100 px-1.5 py-0.5 rounded text-slate-700 font-semibold">Shopping</span>
                            <span className="text-emerald-600 font-semibold">Cleared</span>
                          </div>
                        </div>
                      </div>

                    </div>
                  </div>

                  {/* Column 3: SpringFi Record Detail with Color Accent Metrics */}
                  <div className="md:col-span-3 lg:col-span-3 p-4 space-y-3.5 bg-white select-none">
                    <div className="flex items-center justify-between border-b border-slate-200 pb-2.5">
                      <span className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full bg-blue-600" />
                        SpringFi Personal
                      </span>
                      <span className="text-xs text-slate-400 font-mono">✕</span>
                    </div>

                    {/* Communication / Action Icons Row matching Reference Image 1:1 */}
                    <div className="flex items-center gap-2 pb-2.5 border-b border-slate-100">
                      {/* 1. Mail */}
                      <div className="w-5 h-5 rounded-full border border-slate-300 flex items-center justify-center bg-white shadow-2xs">
                        <Mail className="w-3 h-3 text-slate-600" />
                      </div>

                      {/* 2. Phone */}
                      <div className="w-5 h-5 rounded-full border border-slate-300 flex items-center justify-center bg-white shadow-2xs">
                        <Phone className="w-3 h-3 text-slate-600" />
                      </div>

                      {/* 3. Gmail (Official 4-Color Logo) */}
                      <div className="w-5 h-5 rounded-full border border-slate-300 flex items-center justify-center bg-white shadow-2xs overflow-hidden">
                        <svg className="w-3 h-3" viewBox="0 0 24 24">
                          <path fill="#EA4335" d="M20 4H4c-1.1 0-2 .9-2 2v.8l10 6.25L22 6.8V6c0-1.1-.9-2-2-2z"/>
                          <path fill="#4285F4" d="M2 6.8V18c0 1.1.9 2 2 2h3V10.5L2 6.8z"/>
                          <path fill="#34A853" d="M22 6.8l-5 3.7V20h3c1.1 0 2-.9 2-2V6.8z"/>
                          <path fill="#FBBC04" d="M7 20h10v-9.5L12 14 7 10.5V20z"/>
                        </svg>
                      </div>

                      {/* 4. LinkedIn (Official Solid Blue Circle with white 'in') */}
                      <div className="w-5 h-5 rounded-full bg-[#0a66c2] text-white flex items-center justify-center font-bold text-[9px] shadow-2xs leading-none">
                        in
                      </div>

                      {/* 5. X / Twitter (Official Solid Black Circle with white 'X') */}
                      <div className="w-5 h-5 rounded-full bg-slate-900 text-white flex items-center justify-center font-bold text-[9px] shadow-2xs leading-none">
                        𝕏
                      </div>
                    </div>

                    {/* Color Metric Cards */}
                    <div className="space-y-2 text-xs">
                      <div className="p-2.5 bg-emerald-50/80 border border-emerald-200 rounded-lg space-y-0.5">
                        <span className="text-[10px] text-emerald-800 uppercase font-bold tracking-wider block">Financial Health Score</span>
                        <div className="text-base font-bold text-emerald-900">88 / 100 <span className="text-[10px] text-emerald-700 font-normal">(Top 5%)</span></div>
                      </div>

                      <div className="p-2.5 bg-amber-50/80 border border-amber-200 rounded-lg space-y-0.5">
                        <span className="text-[10px] text-amber-800 uppercase font-bold tracking-wider block">Discretionary Leaks</span>
                        <div className="text-sm font-bold text-amber-900">₹8,420 / mo</div>
                      </div>

                      <div className="p-2.5 bg-blue-50/80 border border-blue-200 rounded-lg space-y-0.5">
                        <span className="text-[10px] text-blue-800 uppercase font-bold tracking-wider block">PostgreSQL DB Sync</span>
                        <div className="text-xs font-bold text-blue-900">✓ Auto-synchronized</div>
                      </div>
                    </div>
                  </div>

                </div>
              </div>

              {/* 3. RIGHT FLOATING QUICK ACTIONS CARD (Butter-Smooth GPU Entrance Animation) */}
              <motion.div
                initial={{ opacity: 0, x: 16 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.5, ease: "easeOut", delay: 0.15 }}
                className="hidden lg:flex flex-col items-center shrink-0 z-20 relative self-start mt-20 -ml-2"
              >
                <div className="bg-white border border-slate-900 rounded-md p-4 shadow-2xs w-44 text-left space-y-2.5 relative">
                  
                  {/* Color checkmark list */}
                  <div className="space-y-2.5 text-xs font-semibold text-slate-800 select-none">
                    <div className="flex items-center gap-1.5">
                      <span className="text-blue-600 font-bold">✓</span> 1-Click PDF Parser
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span className="text-blue-600 font-bold">✓</span> Clean Merchant Names
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span className="text-amber-500 font-bold">✓</span> Detect Money Leaks
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span className="text-emerald-600 font-bold">✓</span> Sync Budgets to DB
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span className="text-purple-600 font-bold">✓</span> Real-time AI Chat
                    </div>
                  </div>

                  {/* Sketched Speech Bubble Pointer Tip Pointing Left */}
                  <div className="absolute -left-[7px] top-1/2 -translate-y-1/2 w-3 h-3 bg-white border-l border-b border-slate-900 rotate-45" />
                </div>
              </motion.div>

            </div>
          </motion.div>
        </motion.div>
      </section>

      {/* 3. FEATURE COLLAGE SECTION */}
      <section id="features" className="py-12 sm:py-14 bg-white border-b border-slate-200/80">
        <div className="max-w-6xl mx-auto px-6 sm:px-10">
          <div className="text-center max-w-2xl mx-auto mb-6">
            <span className="text-[11px] font-bold uppercase tracking-wider text-blue-600 bg-blue-50 px-3 py-1 rounded-full border border-blue-200 mb-3.5 inline-block shadow-2xs">
              Features
            </span>
            <h2 className="text-3xl sm:text-4xl font-bold text-slate-900 tracking-tight mb-2.5">
              Everything You Need to Run & Grow Your Money
            </h2>
            <p className="text-slate-500 text-sm font-normal">
              SpringFi bridges high-precision PDF document parsing with conversational AI model analytics to pinpoint hidden cash drain.
            </p>
          </div>

          {/* 3D Perspective Conveyor Deck Carousel with Smooth Spring Glide Animation */}
          <div
            className="relative max-w-6xl mx-auto py-4 min-h-[460px] flex items-center justify-center px-4"
            onMouseEnter={() => setIsCardPaused(true)}
            onMouseLeave={() => setIsCardPaused(false)}
          >
            {/* Left & Right Interactive Control Arrows */}
            <button
              onClick={() => setActiveCardIndex((activeCardIndex + 2) % 3)}
              className="absolute left-2 lg:left-8 z-40 w-11 h-11 rounded-full bg-white/90 shadow-md border border-slate-200 text-slate-700 hover:text-blue-600 hover:bg-white flex items-center justify-center transition-all duration-200 cursor-pointer hover:scale-110"
              aria-label="Previous Feature"
            >
              <ChevronDown className="w-6 h-6 rotate-90" />
            </button>
            
            <button
              onClick={() => setActiveCardIndex((activeCardIndex + 1) % 3)}
              className="absolute right-2 lg:right-8 z-40 w-11 h-11 rounded-full bg-white/90 shadow-md border border-slate-200 text-slate-700 hover:text-blue-600 hover:bg-white flex items-center justify-center transition-all duration-200 cursor-pointer hover:scale-110"
              aria-label="Next Feature"
            >
              <ChevronDown className="w-6 h-6 -rotate-90" />
            </button>

            {/* 3D Track Container */}
            <div className="relative w-full max-w-5xl h-[450px] flex items-center justify-center perspective-[1200px]">
              {[
                {
                  id: 0,
                  cardClass: "bg-white bg-gradient-to-b from-blue-50 via-white to-indigo-50 text-slate-900 border border-blue-200 shadow-xl text-left",
                  badgeClass: "w-14 h-14 rounded-2xl bg-blue-100 border border-blue-200 text-blue-600 flex items-center justify-center shadow-2xs",
                  titleClass: "text-2xl text-slate-900 font-extrabold tracking-tight",
                  descClass: "text-xs sm:text-sm text-slate-600 font-normal leading-relaxed mt-1",
                  icon: <FileText className="w-7 h-7 text-blue-600" />,
                  title: "1-Click Statement Parser",
                  description: "Upload raw PDF statements from HDFC, ICICI, SBI, or Axis. AI instantly turns cryptic transaction codes into clean readable items.",
                  innerPreview: (
                    <div className="bg-slate-50 border border-blue-200/90 p-4 rounded-xl space-y-3 shadow-sm text-left">
                      <div className="flex justify-between items-center text-xs">
                        <span className="font-sans text-xs font-semibold text-slate-700 tracking-tight bg-slate-200/70 px-2 py-0.5 rounded border border-slate-300/80">
                          POS SWIGGY BANGALORE-IN
                        </span>
                        <span className="font-bold text-rose-600 bg-rose-50 border border-rose-200 px-2 py-0.5 rounded-md">₹480</span>
                      </div>
                      <div className="flex items-center justify-between pt-2 border-t border-slate-200 text-xs">
                        <span className="text-slate-500 font-medium flex items-center gap-1">
                          <Sparkles className="w-3.5 h-3.5 text-blue-600" />
                          AI Categorized:
                        </span>
                        <span className="font-bold text-blue-700 bg-blue-50 border border-blue-200 px-2.5 py-1 rounded-md flex items-center gap-1.5 shadow-2xs">
                          <img src="/Swigi.webp" alt="Swiggy" className="h-4 w-4 object-contain shrink-0" />
                          <span>Swiggy Food & Dining</span>
                        </span>
                      </div>
                    </div>
                  )
                },
                {
                  id: 1,
                  cardClass: "bg-blue-700 bg-gradient-to-b from-blue-600 via-blue-700 to-indigo-800 text-white shadow-2xl shadow-blue-600/35 border border-blue-400/40 text-center",
                  badgeClass: "w-14 h-14 rounded-2xl bg-white/20 backdrop-blur-md text-white border border-white/25 flex items-center justify-center mx-auto shadow-inner",
                  titleClass: "text-2xl text-white font-extrabold tracking-tight",
                  descClass: "text-xs sm:text-sm text-blue-100 font-normal leading-relaxed mt-1",
                  icon: <TrendingDown className="w-7 h-7 text-white" />,
                  title: "SpringFi AI Leak Scanner",
                  description: "Scans recurring micro-transactions, unused subscription charges, and impulse dining to assign your personal Money Leak Score.",
                  innerPreview: (
                    <div className="bg-slate-900/50 backdrop-blur-md p-4 rounded-xl border border-white/20 text-left space-y-3 shadow-lg">
                      <div className="flex justify-between items-center text-xs">
                        <span className="font-bold text-white flex items-center gap-1.5">
                          <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
                          Discretionary Leak Alert
                        </span>
                        <span className="bg-amber-400/20 text-amber-300 border border-amber-400/40 font-extrabold px-2.5 py-0.5 rounded-full text-[10px] uppercase tracking-wider shadow-2xs">
                          Flagged
                        </span>
                      </div>
                      <div className="text-3xl font-black text-white tracking-tight flex items-baseline gap-1">
                        ₹8,420 <span className="text-xs font-semibold text-blue-200">/ month</span>
                      </div>
                      <div className="flex items-center justify-between text-xs text-blue-100 font-medium pt-2 border-t border-white/15">
                        <span className="flex items-center gap-1.5 text-slate-200">
                          <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                          Annual Savings Potential
                        </span>
                        <span className="font-extrabold text-emerald-300 bg-emerald-500/20 border border-emerald-400/40 px-2.5 py-0.5 rounded-md">
                          ₹1,01,040
                        </span>
                      </div>
                    </div>
                  )
                },
                {
                  id: 2,
                  cardClass: "bg-white bg-gradient-to-b from-teal-50 via-white to-emerald-50 text-slate-900 border border-teal-200 shadow-xl text-left",
                  badgeClass: "w-14 h-14 rounded-2xl bg-teal-100 border border-teal-200 text-teal-700 flex items-center justify-center shadow-2xs",
                  titleClass: "text-2xl text-slate-900 font-extrabold tracking-tight",
                  descClass: "text-xs sm:text-sm text-slate-600 font-normal leading-relaxed mt-1",
                  icon: <Cloud className="w-7 h-7 text-teal-700" />,
                  title: "Smart Category Budgets",
                  description: "Spending limits auto-initialize per active month. Sync updates instantly with cloud PostgreSQL database.",
                  innerPreview: (
                    <div className="bg-slate-50 border border-teal-200/90 p-4 rounded-xl space-y-3 shadow-sm text-left">
                      <div className="flex justify-between items-center text-xs">
                        <span className="font-bold text-slate-900 flex items-center gap-1.5">
                          <span className="w-2 h-2 rounded-full bg-teal-500" />
                          Shopping Budget
                        </span>
                        <span className="font-extrabold text-teal-700 bg-teal-50 border border-teal-200 px-2 py-0.5 rounded-md">
                          ₹3,000 / ₹5,000
                        </span>
                      </div>
                      <div className="w-full bg-slate-200 h-2.5 rounded-full overflow-hidden p-0.5 border border-slate-300">
                        <div className="bg-gradient-to-r from-teal-500 to-emerald-400 h-full w-[60%] rounded-full shadow-xs" />
                      </div>
                      <div className="flex justify-between text-[11px] text-slate-500 font-medium pt-0.5">
                        <span>60% Limit Used</span>
                        <span className="text-teal-700 font-bold">✓ Synced to DB</span>
                      </div>
                    </div>
                  )
                }
              ].map((card, idx) => {
                // Position relative to active center: 0 = CENTER, 1 = RIGHT, 2 = LEFT
                const rel = (idx - activeCardIndex + 3) % 3;
                const isCenter = rel === 0;
                const isLeft = rel === 2;
                const isRight = rel === 1;

                return (
                  <motion.div
                    key={card.id}
                    onClick={() => setActiveCardIndex(card.id)}
                    initial={false}
                    animate={{
                      x: isCenter ? "0%" : isLeft ? "-56%" : "56%",
                      scale: 1,
                      rotateY: isLeft ? 8 : isRight ? -8 : 0,
                      rotateZ: isLeft ? -3 : isRight ? 3 : 0,
                      y: isCenter ? 0 : 6,
                      zIndex: isCenter ? 30 : 10,
                      opacity: 1,
                    }}
                    transition={{
                      type: "spring",
                      stiffness: 200,
                      damping: 24,
                      mass: 0.8,
                    }}
                    className={`absolute w-[360px] sm:w-[375px] h-[410px] flex flex-col justify-between p-7 rounded-3xl cursor-pointer shadow-xl ${card.cardClass}`}
                  >
                    <div className={card.badgeClass}>
                      {card.icon}
                    </div>
                    <div>
                      <h3 className={card.titleClass}>
                        {card.title}
                      </h3>
                      <p className={card.descClass}>
                        {card.description}
                      </p>
                    </div>

                    {card.innerPreview}
                  </motion.div>
                );
              })}
            </div>
          </div>

          {/* Interactive Navigation Indicator Dots */}
          <div className="flex items-center justify-center gap-2 pt-2">
            {[0, 1, 2].map((i) => (
              <button
                key={i}
                onClick={() => setActiveCardIndex(i)}
                className={`h-2.5 rounded-full transition-all duration-300 cursor-pointer ${
                  activeCardIndex === i ? "w-8 bg-blue-600 shadow-sm" : "w-2.5 bg-slate-300 hover:bg-blue-400"
                }`}
                aria-label={`Switch to feature card ${i + 1}`}
              />
            ))}
          </div>
        </div>
      </section>

      {/* 4. OUR STORY SO FAR SECTION */}
      <section id="about" className="py-16 bg-slate-100/70 border-b border-slate-200/80 overflow-hidden">
        <div className="max-w-7xl mx-auto px-6 text-center space-y-4">
          <span className="text-[11px] font-bold uppercase tracking-wider text-blue-600 bg-blue-50 px-3 py-1 rounded-full border border-blue-200">
            About Us
          </span>
          <h2 className="text-3xl sm:text-4xl font-bold text-slate-900 tracking-tight">
            Our story so far
          </h2>
          <p className="text-slate-600 text-sm sm:text-base font-normal leading-relaxed max-w-2xl mx-auto">
            SpringFi was born from a simple realization: manual budgeting spreadsheets are tedious, while typical banking apps only look backward. We built an intelligent AI engine that extracts raw bank PDF data securely and gives users actionable daily clarity.
          </p>
          <div className="pt-1">
            <button
              onClick={() => openAuthModal("register")}
              className="px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs sm:text-sm shadow-md transition cursor-pointer hover:scale-105 active:scale-95"
            >
              Explore Our Platform
            </button>
          </div>

          {/* 5-Photo Fan Collage (100% Responsive, Clean Static Display, NO Hover Distortion) */}
          <div className="pt-2 pb-2 max-w-6xl mx-auto flex items-center justify-center relative px-2 overflow-visible">
            <div className="flex items-center justify-center relative w-full py-2">
              
              {/* Photo 1 (Far Left Polaroid): Team Celebration */}
              <div
                className="relative w-28 sm:w-44 lg:w-52 h-40 sm:h-56 lg:h-64 rounded-2xl overflow-hidden shadow-xl shadow-slate-900/15 border-2 sm:border-4 border-white -rotate-6 lg:-rotate-12 z-10 shrink-0 bg-slate-900"
              >
                <img
                  src="/story1.jpg"
                  alt="Team Celebration"
                  className="w-full h-full object-cover"
                />
              </div>

              {/* Photo 2 (Inner Left Photo): Tech Office */}
              <div
                className="relative w-32 sm:w-52 lg:w-60 h-44 sm:h-60 lg:h-70 rounded-2xl overflow-hidden shadow-xl shadow-slate-900/20 border-2 sm:border-4 border-slate-900 -rotate-3 lg:-rotate-6 z-15 -ml-6 sm:-ml-10 lg:-ml-12 shrink-0 bg-slate-900"
              >
                <img
                  src="/story2.jpg"
                  alt="Tech Office Workstation"
                  className="w-full h-full object-cover"
                />
              </div>

              {/* Photo 3 (Center Main Image Card): Platform Dashboard */}
              <div
                className="relative w-[240px] sm:w-[420px] lg:w-[520px] h-[200px] sm:h-[300px] lg:h-[340px] rounded-2xl overflow-hidden shadow-2xl shadow-slate-900/30 border-2 sm:border-4 border-white bg-slate-900 z-20 shrink-0 mx-[-12px] sm:mx-[-20px] lg:mx-[-24px]"
              >
                <img
                  src="/story3.jpg"
                  alt="SpringFi Financial Dashboard"
                  className="w-full h-full object-cover"
                />
              </div>

              {/* Photo 4 (Inner Right Photo): Co-Working Workspace */}
              <div
                className="relative w-32 sm:w-52 lg:w-60 h-44 sm:h-60 lg:h-70 rounded-2xl overflow-hidden shadow-xl shadow-slate-900/20 border-2 sm:border-4 border-white rotate-3 lg:rotate-6 z-15 -mr-6 sm:-mr-10 lg:-mr-12 shrink-0 bg-slate-900"
              >
                <img
                  src="/story4.jpg"
                  alt="Co-Working Space"
                  className="w-full h-full object-cover"
                />
              </div>

              {/* Photo 5 (Far Right Polaroid): Founders Group Selfie */}
              <div
                className="relative w-28 sm:w-44 lg:w-52 h-40 sm:h-56 lg:h-64 rounded-2xl overflow-hidden shadow-xl shadow-slate-900/15 border-2 sm:border-4 border-white rotate-6 lg:rotate-12 z-10 shrink-0 bg-slate-900"
              >
                <img
                  src="/story5.jpg"
                  alt="Founders Selfie"
                  className="w-full h-full object-cover"
                />
              </div>

            </div>
          </div>
        </div>
      </section>

      {/* 5. INTEGRATIONS GRID SECTION */}
      <section id="integrations" className="py-20 bg-white border-b border-slate-200/80">
        <div className="max-w-6xl mx-auto px-6 sm:px-10">
          <div className="text-center max-w-2xl mx-auto space-y-3 mb-12">
            <span className="text-[11px] font-bold uppercase tracking-wider text-blue-600 bg-blue-50 px-3 py-1 rounded-full border border-blue-200">
              Integrations
            </span>
            <h2 className="text-3xl sm:text-4xl font-bold text-slate-900 tracking-tight">
              Make Statement Tracking Seamless with 50+ Integrations
            </h2>
            <p className="text-slate-500 text-sm font-normal">
              Seamless statement parsing support for all major Indian banks and payment channels.
            </p>
          </div>

          {/* 6 Grid Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {[
              {
                title: "HDFC Bank Statements",
                desc: "Full PDF table parsing for savings, current & credit card accounts.",
                bg: "bg-emerald-50/70 border-emerald-200/70 text-emerald-950",
                iconBg: "bg-emerald-600 text-white",
              },
              {
                title: "ICICI Bank Statements",
                desc: "Instant merchant cleaning and debit/credit segregation.",
                bg: "bg-blue-50/70 border-blue-200/70 text-blue-950",
                iconBg: "bg-blue-600 text-white",
              },
              {
                title: "State Bank of India (SBI)",
                desc: "Extract multi-page PDF statements with 99.4% accuracy.",
                bg: "bg-amber-50/70 border-amber-200/70 text-amber-950",
                iconBg: "bg-amber-600 text-white",
              },
              {
                title: "Axis Bank Statements",
                desc: "Automated subscription detection for credit card debits.",
                bg: "bg-purple-50/70 border-purple-200/70 text-purple-950",
                iconBg: "bg-purple-600 text-white",
              },
              {
                title: "Paytm & Digital Wallets",
                desc: "Classify micro-transactions and fast-tag food delivery costs.",
                bg: "bg-teal-50/70 border-teal-200/70 text-teal-950",
                iconBg: "bg-teal-600 text-white",
              },
              {
                title: "UPI & NetBanking Logs",
                desc: "Extract clean recipient names from complex VPA transaction lines.",
                bg: "bg-indigo-50/70 border-indigo-200/70 text-indigo-950",
                iconBg: "bg-indigo-600 text-white",
              },
            ].map((card, idx) => (
              <motion.div
                key={idx}
                whileHover={{ y: -3 }}
                className={`p-5 rounded-xl border ${card.bg} shadow-2xs transition-all duration-200 space-y-3`}
              >
                <div className={`w-9 h-9 rounded-lg ${card.iconBg} flex items-center justify-center font-bold text-xs shadow-2xs`}>
                  <Building2 className="w-4.5 h-4.5" />
                </div>
                <h3 className="text-base font-bold">{card.title}</h3>
                <p className="text-xs sm:text-sm text-slate-600 font-normal leading-relaxed">{card.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. TESTIMONIALS SECTION */}
      <section className="py-20 bg-slate-50 border-b border-slate-200/80">
        <div className="max-w-6xl mx-auto px-6 sm:px-10">
          <div className="text-center max-w-2xl mx-auto space-y-3 mb-12">
            <span className="text-[11px] font-bold uppercase tracking-wider text-blue-600 bg-blue-50 px-3 py-1 rounded-full border border-blue-200">
              Testimonials
            </span>
            <h2 className="text-3xl sm:text-4xl font-bold text-slate-900 tracking-tight">
              See What Our Customers Are Saying
            </h2>
            <p className="text-slate-500 text-sm font-normal">
              Read how thousands of professionals optimized their monthly budgets with SpringFi.
            </p>
          </div>

          {/* 6 Review Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {[
              {
                quote: "SpringFi flagged ₹12,000 in monthly late-night food deliveries I never realized I was making. My savings score jumped in 30 days!",
                name: "Aarav Sharma",
                role: "Software Engineer",
              },
              {
                quote: "Uploading my HDFC PDF statements takes 5 seconds. The NVIDIA AI cleans up all those messy UPI transaction codes perfectly.",
                name: "Priya Patel",
                role: "Product Designer",
              },
              {
                quote: "The monthly category budget auto-sync to PostgreSQL means my targets persist smoothly across devices.",
                name: "Rohan Mehta",
                role: "Financial Analyst",
              },
              {
                quote: "I set a savings goal for a vehicle down payment and reached it 3 months early thanks to the money leak alerts.",
                name: "Neha Kapoor",
                role: "Marketing Lead",
              },
              {
                quote: "The interactive AI advisor chat answer questions directly from my uploaded statement. It's like having a private CFO.",
                name: "Vikram Nair",
                role: "Startup Founder",
              },
              {
                quote: "Zero privacy concerns because PDF statements are parsed in encrypted memory. Unmatched financial tool!",
                name: "Ananya Iyer",
                role: "Data Scientist",
              },
            ].map((rev, idx) => (
              <div
                key={idx}
                className="bg-white p-5 rounded-xl border border-slate-200 shadow-2xs space-y-3 flex flex-col justify-between"
              >
                <div className="space-y-2">
                  <div className="flex gap-0.5 text-amber-400">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className="w-3.5 h-3.5 fill-current" />
                    ))}
                  </div>
                  <p className="text-xs sm:text-sm text-slate-600 font-normal leading-relaxed">
                    "{rev.quote}"
                  </p>
                </div>
                <div className="flex items-center gap-2.5 pt-2.5 border-t border-slate-100">
                  <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-700 font-bold text-xs flex items-center justify-center">
                    {rev.name[0]}
                  </div>
                  <div>
                    <div className="text-xs sm:text-sm font-semibold text-slate-900">{rev.name}</div>
                    <div className="text-[11px] text-slate-400 font-normal">{rev.role}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="text-center pt-8">
            <button
              onClick={() => openAuthModal("register")}
              className="px-5 py-2.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs sm:text-sm shadow-2xs transition cursor-pointer"
            >
              See All Reviews
            </button>
          </div>
        </div>
      </section>

      {/* 7. PRICING SECTION */}
      <section id="pricing" className="py-20 bg-white border-b border-slate-200/80">
        <div className="max-w-6xl mx-auto px-6 sm:px-10">
          <div className="text-center max-w-2xl mx-auto space-y-3 mb-10">
            <h2 className="text-3xl sm:text-4xl font-bold text-slate-900 tracking-tight">
              Upgrade your SpringFi account
            </h2>
            <p className="text-slate-500 text-sm font-normal">
              Transparent pricing with no hidden fees. Upgrade or cancel anytime.
            </p>

            {/* Billing Cycle Toggle */}
            <div className="flex items-center justify-center gap-3 pt-2">
              <span className={`text-xs sm:text-sm font-semibold ${!isAnnual ? "text-slate-900" : "text-slate-400"}`}>
                Monthly Billing
              </span>
              <button
                type="button"
                onClick={() => setIsAnnual(!isAnnual)}
                className="w-12 h-6 rounded-full bg-slate-200 p-0.5 relative border border-slate-300 transition cursor-pointer"
              >
                <div
                  className={`w-5 h-5 rounded-full bg-blue-600 transition-transform ${
                    isAnnual ? "translate-x-6" : "translate-x-0"
                  }`}
                />
              </button>
              <span className={`text-xs sm:text-sm font-semibold flex items-center gap-1.5 ${isAnnual ? "text-slate-900" : "text-slate-400"}`}>
                Annual Billing
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 font-bold border border-emerald-200">
                  Save 20%
                </span>
              </span>
            </div>
          </div>

          {/* 4 Pricing Cards Side-by-Side */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 items-stretch">
            {/* Tier 1: Free */}
            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5 flex flex-col justify-between">
              <div>
                <h3 className="text-lg font-bold text-slate-900 mb-0.5">Free</h3>
                <p className="text-xs sm:text-sm text-slate-500 font-normal mb-5 min-h-[32px]">
                  Perfect for manual tracking & small statements.
                </p>
                <div className="mb-5">
                  <span className="text-3xl font-bold text-slate-900">₹0</span>
                  <span className="text-xs text-slate-400 font-normal"> / forever</span>
                </div>
                <button
                  onClick={() => openAuthModal("register")}
                  className="w-full py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs shadow-2xs transition cursor-pointer mb-5"
                >
                  Get Started Free
                </button>
                <ul className="space-y-2.5 text-xs sm:text-sm text-slate-600 font-normal">
                  <li className="flex items-center gap-2">
                    <Check className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                    <span>3 PDF statements / mo</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                    <span>Basic merchant cleaning</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                    <span>Savings goal tracker</span>
                  </li>
                </ul>
              </div>
            </div>

            {/* Tier 2: Plus */}
            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5 flex flex-col justify-between">
              <div>
                <h3 className="text-lg font-bold text-slate-900 mb-0.5">Plus</h3>
                <p className="text-xs sm:text-sm text-slate-500 font-normal mb-5 min-h-[32px]">
                  Enhanced budget limits & category auto-sync.
                </p>
                <div className="mb-5">
                  <span className="text-3xl font-bold text-slate-900">
                    {isAnnual ? "₹199" : "₹249"}
                  </span>
                  <span className="text-xs text-slate-400 font-normal"> / month</span>
                </div>
                <button
                  onClick={() => openAuthModal("register")}
                  className="w-full py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs shadow-2xs transition cursor-pointer mb-5"
                >
                  Start 14-Day Trial
                </button>
                <ul className="space-y-2.5 text-xs sm:text-sm text-slate-600 font-normal">
                  <li className="flex items-center gap-2">
                    <Check className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                    <span>15 PDF statements / mo</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                    <span>PostgreSQL budget sync</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                    <span>CSV Data Exporting</span>
                  </li>
                </ul>
              </div>
            </div>

            {/* Tier 3: Pro AI */}
            <div className="bg-white border-2 border-blue-600 rounded-2xl p-5 flex flex-col justify-between shadow-lg shadow-blue-600/10 relative">
              <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-0.5 rounded-full bg-blue-600 text-white text-[9px] font-bold uppercase tracking-wider shadow-2xs">
                Most Popular
              </div>
              <div>
                <h3 className="text-lg font-bold text-slate-900 mb-0.5">Pro AI</h3>
                <p className="text-xs sm:text-sm text-slate-500 font-normal mb-5 min-h-[32px]">
                  Full AI statement parsing & money leak scanner.
                </p>
                <div className="mb-5">
                  <span className="text-3xl font-bold text-slate-900">
                    {isAnnual ? "₹499" : "₹599"}
                  </span>
                  <span className="text-xs text-slate-400 font-normal"> / month</span>
                </div>
                <button
                  onClick={() => openAuthModal("register")}
                  className="w-full py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs shadow-2xs transition cursor-pointer mb-5"
                >
                  Start 14-Day Trial
                </button>
                <ul className="space-y-2.5 text-xs sm:text-sm text-slate-600 font-normal">
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-blue-600 shrink-0" />
                    <span>Unlimited PDF statements</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-blue-600 shrink-0" />
                    <span>SpringFi AI Leak Scanner</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-blue-600 shrink-0" />
                    <span>Monthly AI PDF Reports</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-blue-600 shrink-0" />
                    <span>Interactive AI Advisor Chat</span>
                  </li>
                </ul>
              </div>
            </div>

            {/* Tier 4: Enterprise */}
            <div className="bg-slate-50 border border-slate-200 rounded-3xl p-6 flex flex-col justify-between">
              <div>
                <h3 className="text-xl font-bold text-slate-900 mb-1">Enterprise</h3>
                <p className="text-xs sm:text-sm text-slate-500 font-normal mb-6 min-h-[36px]">
                  Multi-account consolidation for wealth managers.
                </p>
                <div className="mb-6">
                  <span className="text-4xl font-extrabold text-slate-900">
                    {isAnnual ? "₹999" : "₹1,199"}
                  </span>
                  <span className="text-xs sm:text-sm text-slate-500 font-normal"> / month</span>
                </div>
                <button
                  onClick={() => openAuthModal("register")}
                  className="w-full py-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-sm shadow-md transition cursor-pointer mb-6"
                >
                  Contact Sales
                </button>
                <ul className="space-y-3 text-xs sm:text-sm text-slate-600 font-normal">
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-blue-600 shrink-0" />
                    <span>Multi-account consolidation</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-blue-600 shrink-0" />
                    <span>Tax category auto-tagging</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-blue-600 shrink-0" />
                    <span>Dedicated model throughput</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 8. FAQ ACCORDION SECTION */}
      <section id="faq" className="py-24 bg-slate-50 border-b border-slate-200/80">
        <div className="max-w-4xl mx-auto px-4 sm:px-6">
          <div className="text-center space-y-4 mb-16">
            <span className="text-xs font-bold uppercase tracking-wider text-blue-600 bg-blue-50 px-3.5 py-1.5 rounded-full border border-blue-200">
              FAQ
            </span>
            <h2 className="text-3xl sm:text-4xl font-bold text-slate-900 tracking-tight">
              Frequently Asked Questions
            </h2>
            <p className="text-slate-600 text-sm sm:text-base font-normal max-w-xl mx-auto">
              Everything you need to know about SpringFi security & AI capabilities.
            </p>
          </div>

          <div className="space-y-4">
            {[
              {
                q: "Is my bank statement data safe and encrypted?",
                a: "Yes. All bank statement PDF parsing occurs in secure ephemeral memory buffers with 256-bit SSL encryption. We never store raw bank PDFs or sell user transaction history.",
              },
              {
                q: "Which Indian bank statements are supported?",
                a: "SpringFi supports statement PDFs from HDFC Bank, ICICI Bank, State Bank of India (SBI), Axis Bank, Kotak Mahindra, and Paytm Payments Bank.",
              },
              {
                q: "How does the Money Leak detection algorithm work?",
                a: "Our intelligent AI engine evaluates transaction timing, merchant descriptions, and recurring frequencies to identify discretionary spending such as unused OTT subscriptions and late-night food ordering.",
              },
              {
                q: "Are category budget limits saved across devices?",
                a: "Yes! Budget limits are automatically saved directly into our cloud PostgreSQL database via Prisma, allowing your budget targets to persist across devices and months.",
              },
            ].map((faq, index) => (
              <div
                key={index}
                className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-2xs transition-all duration-200"
              >
                <button
                  onClick={() => toggleFaq(index)}
                  className="w-full p-5 text-left flex items-center justify-between font-bold text-sm sm:text-base text-slate-900 hover:text-blue-600 transition cursor-pointer"
                >
                  <span>{faq.q}</span>
                  <ChevronDown
                    className={`w-5 h-5 text-slate-400 transition-transform ${
                      openFaq === index ? "rotate-180 text-blue-600" : ""
                    }`}
                  />
                </button>
                {openFaq === index && (
                  <div className="px-5 pb-5 text-xs sm:text-sm text-slate-600 font-normal border-t border-slate-100 pt-3.5 leading-relaxed">
                    {faq.a}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 9. PRE-FOOTER CALL TO ACTION BANNER */}
      <section className="py-20 bg-gradient-to-b from-white to-slate-100 relative overflow-hidden">
        <div className="max-w-5xl mx-auto px-4 sm:px-6">
          <div className="relative rounded-3xl p-10 sm:p-14 bg-blue-600 text-white shadow-xl shadow-blue-600/25 text-center overflow-hidden">
            <div className="relative z-10 space-y-6">
              <h2 className="text-3xl sm:text-5xl font-black tracking-tight">
                Ready to get started?
              </h2>
              <p className="text-blue-100 text-base sm:text-lg max-w-2xl mx-auto font-normal">
                Join thousands of smart savers optimizing their monthly budgets with SpringFi AI. Start your trial in under 60 seconds.
              </p>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-3">
                <button
                  onClick={() => (isAuthenticated ? onGoToDashboard() : openAuthModal("register"))}
                  className="w-full sm:w-auto px-8 py-4 rounded-xl bg-white text-slate-900 hover:bg-slate-100 font-bold text-base sm:text-lg shadow-md transition-all flex items-center justify-center gap-3 cursor-pointer"
                >
                  <span>{isAuthenticated ? "Go to Dashboard" : "Start Free Trial"}</span>
                  <ArrowRight className="w-5 h-5 text-slate-900" />
                </button>

                <a
                  href="#features"
                  className="w-full sm:w-auto px-8 py-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-base sm:text-lg shadow-md transition-all flex items-center justify-center gap-3 cursor-pointer"
                >
                  <span>Explore Features</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 10. DARK FOOTER BLOCK */}
      <footer className="bg-slate-950 border-t border-slate-800 text-slate-400 font-sans pt-16 pb-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-5 gap-10 pb-12 border-b border-slate-800">
            {/* Brand Info Column */}
            <div className="md:col-span-2 space-y-4">
              <div className="flex items-center gap-3.5 cursor-pointer">
                <img
                  src="/logo.png"
                  alt="SpringFi Logo"
                  className="h-9 w-auto object-contain brightness-0 invert"
                />
                <span className="text-2xl font-bold text-white">SpringFi</span>
              </div>
              <p className="text-xs sm:text-sm text-slate-400 font-normal leading-relaxed max-w-sm">
                Next-generation financial intelligence platform powered by SpringFi AI & PostgreSQL DB.
              </p>
              <div className="flex items-center gap-2 text-xs text-emerald-400 font-mono">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                All AI Engine Clusters Operational
              </div>
            </div>

            {/* Product Links */}
            <div>
              <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-3.5 font-mono">
                Product
              </h4>
              <ul className="space-y-2.5 text-xs sm:text-sm font-normal">
                <li>
                  <a href="#features" className="hover:text-white transition">
                    Statement Parser
                  </a>
                </li>
                <li>
                  <a href="#features" className="hover:text-white transition">
                    Money Leak Engine
                  </a>
                </li>
                <li>
                  <a href="#features" className="hover:text-white transition">
                    Category Budgets
                  </a>
                </li>
                <li>
                  <a href="#pricing" className="hover:text-white transition">
                    Pricing Plans
                  </a>
                </li>
              </ul>
            </div>

            {/* Company Links */}
            <div>
              <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-3.5 font-mono">
                Company
              </h4>
              <ul className="space-y-2.5 text-xs sm:text-sm font-normal">
                <li>
                  <a href="#about" className="hover:text-white transition">
                    About Us
                  </a>
                </li>
                <li>
                  <a href="#integrations" className="hover:text-white transition">
                    Supported Banks
                  </a>
                </li>
                <li>
                  <a href="#faq" className="hover:text-white transition">
                    Help Center
                  </a>
                </li>
                <li>
                  <a href="#about" className="hover:text-white transition">
                    Contact Support
                  </a>
                </li>
              </ul>
            </div>

            {/* Legal Links */}
            <div>
              <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-3.5 font-mono">
                Legal
              </h4>
              <ul className="space-y-2.5 text-xs font-medium">
                <li>
                  <a href="#about" className="hover:text-white transition">
                    Privacy Policy
                  </a>
                </li>
                <li>
                  <a href="#about" className="hover:text-white transition">
                    Terms of Service
                  </a>
                </li>
                <li>
                  <a href="#about" className="hover:text-white transition">
                    Security Architecture
                  </a>
                </li>
              </ul>
            </div>
          </div>

          <div className="pt-8 flex flex-col sm:flex-row items-center justify-between text-xs sm:text-sm text-slate-500 gap-4 font-normal">
            <p>© {new Date().getFullYear()} SpringFi Financial Inc. All rights reserved.</p>
            <div className="flex items-center gap-6">
              <span className="hover:text-slate-400 transition cursor-pointer">
                256-Bit SSL Encrypted
              </span>
              <span className="hover:text-slate-400 transition cursor-pointer">
                Neon DB Cloud
              </span>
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
