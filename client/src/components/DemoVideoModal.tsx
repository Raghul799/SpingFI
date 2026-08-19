import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, CheckCircle2, Cpu, FileText, ArrowRight, ShieldAlert } from "lucide-react";

interface DemoVideoModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenAuth: () => void;
}

export const DemoVideoModal: React.FC<DemoVideoModalProps> = ({
  isOpen,
  onClose,
  onOpenAuth,
}) => {
  const [step, setStep] = useState(0);

  useEffect(() => {
    if (!isOpen) {
      setStep(0);
      return;
    }

    const timer1 = setTimeout(() => setStep(1), 1200);
    const timer2 = setTimeout(() => setStep(2), 2600);
    const timer3 = setTimeout(() => setStep(3), 4000);

    return () => {
      clearTimeout(timer1);
      clearTimeout(timer2);
      clearTimeout(timer3);
    };
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 overflow-y-auto">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-slate-950/85 backdrop-blur-md"
        />

        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 20 }}
          className="relative w-full max-w-2xl bg-slate-900 border border-slate-700/80 rounded-2xl shadow-2xl shadow-violet-950/80 p-6 sm:p-8 z-10 text-white overflow-hidden"
        >
          {/* Close button */}
          <button
            onClick={onClose}
            className="absolute top-5 right-5 p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>

          {/* Header */}
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2.5 rounded-xl bg-violet-500/20 border border-violet-500/30 text-violet-400">
              <Cpu className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-white flex items-center gap-2">
                Live AI Statement Parsing Demo
                <span className="text-xs px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 font-normal">
                  Real-time Simulation
                </span>
              </h3>
              <p className="text-xs text-slate-400">Watch Llama 3.1 & Gemini process HDFC/ICICI PDF statements</p>
            </div>
          </div>

          {/* Terminal / Live Simulation Screen */}
          <div className="bg-slate-950 rounded-xl border border-slate-800 p-5 font-mono text-xs sm:text-sm space-y-4 shadow-inner min-h-[260px]">
            {/* Step 0: Upload simulation */}
            <div className="flex items-center gap-2 text-slate-400">
              <FileText className="w-4 h-4 text-violet-400" />
              <span>[SYSTEM] Ingesting Bank_Statement_June2026.pdf (142 KB)...</span>
            </div>

            {/* Step 1: AI Tokenizing */}
            {step >= 1 && (
              <motion.div
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                className="flex items-center gap-2 text-indigo-300"
              >
                <Cpu className="w-4 h-4 text-indigo-400 animate-spin" />
                <span>[NVIDIA NIM] Running metadata extraction & merchant classification...</span>
              </motion.div>
            )}

            {/* Step 2: Money Leaks Detected */}
            {step >= 2 && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-2 border-l-2 border-amber-500/80 pl-3 my-2"
              >
                <div className="text-amber-400 font-semibold flex items-center gap-2">
                  <ShieldAlert className="w-4 h-4" />
                  <span>3 DISCRETIONARY MONEY LEAKS DETECTED</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 font-sans text-xs">
                  <div className="bg-slate-900/90 p-2.5 rounded-lg border border-amber-500/30">
                    <span className="text-slate-400 block">Swiggy Late Night</span>
                    <span className="text-rose-400 font-bold">₹4,250 / mo</span>
                  </div>
                  <div className="bg-slate-900/90 p-2.5 rounded-lg border border-amber-500/30">
                    <span className="text-slate-400 block">Unused OTT Bundle</span>
                    <span className="text-rose-400 font-bold">₹1,199 / mo</span>
                  </div>
                  <div className="bg-slate-900/90 p-2.5 rounded-lg border border-amber-500/30">
                    <span className="text-slate-400 block">Impulse Gadgets</span>
                    <span className="text-rose-400 font-bold">₹8,900 / mo</span>
                  </div>
                </div>
              </motion.div>
            )}

            {/* Step 3: Complete Analysis */}
            {step >= 3 && (
              <motion.div
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                className="bg-emerald-950/40 border border-emerald-500/30 p-3 rounded-lg text-emerald-300 flex items-center justify-between font-sans"
              >
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                  <div>
                    <div className="font-bold text-xs sm:text-sm">Financial Health Score: 84 / 100</div>
                    <div className="text-[11px] text-emerald-400/80">Potential Monthly Savings: ₹14,349</div>
                  </div>
                </div>
                <span className="text-xs bg-emerald-500/20 text-emerald-300 px-2.5 py-1 rounded-full border border-emerald-500/40">
                  Ready
                </span>
              </motion.div>
            )}
          </div>

          {/* Modal Action CTA */}
          <div className="mt-6 flex flex-col sm:flex-row items-center justify-between gap-4">
            <p className="text-xs text-slate-400">
              Try SpringFi with your own PDF statements in seconds.
            </p>
            <div className="flex items-center gap-3 w-full sm:w-auto">
              <button
                onClick={onClose}
                className="px-4 py-2.5 rounded-xl bg-slate-800 text-slate-300 hover:text-white text-xs font-semibold cursor-pointer"
              >
                Close Demo
              </button>
              <button
                onClick={() => {
                  onClose();
                  onOpenAuth();
                }}
                className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-xs font-semibold text-white shadow-lg shadow-violet-600/30 transition flex items-center gap-2 cursor-pointer w-full sm:w-auto justify-center"
              >
                Start Free Trial
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
