import React, { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence, useScroll, useTransform } from "framer-motion";
import gsap from "gsap";
import {
  Sparkles,
  ArrowRight,
  FileText,
  TrendingDown,
  Cloud,
  ChevronDown,
  Check,
  Mail,
  Phone,
} from "lucide-react";
import { AuthModal } from "../components/AuthModal";
import { DemoVideoModal } from "../components/DemoVideoModal";

const MAX_VISIBLE_SLOTS = 7;

const FAN_POSITIONS = [
  { rot: -21, scale: 0.7756, x: -30, y: 7.3, zIndex: 1 },
  { rot: -14, scale: 0.8498, x: -22, y: 4.0, zIndex: 2 },
  { rot: -7,  scale: 0.9346, x: -11, y: 1.3, zIndex: 3 },
  { rot: 0,   scale: 1.0,    x: 0,   y: 0.0, zIndex: 10 },
  { rot: 7,   scale: 0.9346, x: 11,  y: 1.3, zIndex: 3 },
  { rot: 14,  scale: 0.8498, x: 22,  y: 4.0, zIndex: 2 },
  { rot: 21,  scale: 0.7756, x: 30,  y: 7.3, zIndex: 1 },
];

function getResponsiveMultiplier(width: number) {
  if (width < 480) return 0.28;
  if (width < 640) return 0.38;
  if (width < 768) return 0.5;
  if (width < 1024) return 0.75;
  return 1.0;
}

function getHeightMultiplier(width: number) {
  let idealPx: number;
  if (width < 480) idealPx = 22 * 16;
  else if (width < 640) idealPx = 26 * 16;
  else if (width < 768) idealPx = 28 * 16;
  else if (width < 1024) idealPx = 34 * 16;
  else idealPx = 38 * 16;

  const available = typeof window !== "undefined" ? window.innerHeight * 0.7 : idealPx;
  if (available >= idealPx) return 1;
  return available / idealPx;
}

function getSlotConfig(totalCards: number, slot: number) {
  if (totalCards >= MAX_VISIBLE_SLOTS) return FAN_POSITIONS[slot];
  const center = totalCards >> 1;
  const distance = totalCards > 1 ? (slot - center) / center : 0;
  const absDistance = Math.abs(distance);
  return {
    rot: distance * 14,
    scale: 1.0 - 0.12 * absDistance * absDistance,
    x: distance * 22,
    y: absDistance * absDistance * 4.0,
    zIndex: 10 - Math.abs(slot - center),
  };
}

interface LandingPageProps {
  onLoginSuccess: () => void;
  isAuthenticated: boolean;
  onGoToDashboard: () => void;
}

export interface TestimonialItem {
  text: string;
  image: string;
  name: string;
  role: string;
}

const TestimonialsColumn = (props: {
  className?: string;
  testimonials: TestimonialItem[];
  duration?: number;
}) => {
  return (
    <div className={props.className}>
      <motion.div
        animate={{
          translateY: "-50%",
        }}
        transition={{
          duration: props.duration || 10,
          repeat: Infinity,
          ease: "linear",
          repeatType: "loop",
        }}
        className="flex flex-col gap-6 pb-6"
      >
        {[
          ...new Array(2).fill(0).map((_, index) => (
            <React.Fragment key={index}>
              {props.testimonials.map(({ text, image, name, role }, i) => (
                <div
                  className="p-7 rounded-2xl border border-slate-200/90 bg-white shadow-lg shadow-slate-900/5 max-w-xs sm:max-w-sm w-full space-y-3.5 text-left"
                  key={i}
                >
                  <div className="flex items-center gap-1 text-amber-400">
                    {[...Array(5)].map((_, sIndex) => (
                      <span key={sIndex} className="text-sm">★</span>
                    ))}
                  </div>
                  <p className="text-xs sm:text-sm text-slate-600 font-normal leading-relaxed">
                    "{text}"
                  </p>
                  <div className="flex items-center gap-3 pt-2.5 border-t border-slate-100">
                    <img
                      width={40}
                      height={40}
                      src={image}
                      alt={name}
                      className="h-10 w-10 rounded-full object-cover border border-slate-200 shrink-0"
                    />
                    <div className="flex flex-col">
                      <div className="font-bold text-slate-900 text-xs sm:text-sm tracking-tight">{name}</div>
                      <div className="text-[11px] text-slate-500 font-medium">{role}</div>
                    </div>
                  </div>
                </div>
              ))}
            </React.Fragment>
          )),
        ]}
      </motion.div>
    </div>
  );
};

const testimonialsList = [
  {
    text: "SpringFi flagged ₹12,000 in monthly late-night food deliveries I never realized I was making. My savings score jumped in 30 days!",
    image: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
    name: "Aarav Sharma",
    role: "Software Engineer",
  },
  {
    text: "Uploading my HDFC PDF statements takes 5 seconds. The AI cleans up all those messy UPI transaction codes perfectly.",
    image: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80",
    name: "Priya Patel",
    role: "Product Designer",
  },
  {
    text: "The monthly category budget auto-sync to PostgreSQL means my targets persist smoothly across devices.",
    image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80",
    name: "Rohan Mehta",
    role: "Financial Analyst",
  },
  {
    text: "I set a savings goal for a vehicle down payment and reached it 3 months early thanks to the money leak alerts.",
    image: "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150&auto=format&fit=crop&q=80",
    name: "Neha Kapoor",
    role: "Marketing Lead",
  },
  {
    text: "The interactive AI advisor chat answers questions directly from my uploaded statement. It's like having a private CFO.",
    image: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80",
    name: "Vikram Nair",
    role: "Startup Founder",
  },
  {
    text: "Zero privacy concerns because PDF statements are parsed in encrypted memory. Unmatched financial tool!",
    image: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&auto=format&fit=crop&q=80",
    name: "Ananya Iyer",
    role: "Data Scientist",
  },
  {
    text: "Swiggy and Zomato spending used to eat 30% of my income. SpringFi's Leak Scanner opened my eyes completely.",
    image: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=150&auto=format&fit=crop&q=80",
    name: "Kabir Verma",
    role: "Fullstack Developer",
  },
  {
    text: "Exporting clean CSV statements directly into my accounting software saved me hours during tax season.",
    image: "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=150&auto=format&fit=crop&q=80",
    name: "Simran Kaur",
    role: "Chartered Accountant",
  },
  {
    text: "The cleanest UI I've ever seen for personal finance. Syncing my monthly expenses to Notion happens seamlessly.",
    image: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=150&auto=format&fit=crop&q=80",
    name: "Devendra Singh",
    role: "Engineering Manager",
  },
];

const firstColumn = testimonialsList.slice(0, 3);
const secondColumn = testimonialsList.slice(3, 6);
const thirdColumn = testimonialsList.slice(6, 9);

export const LandingPage: React.FC<LandingPageProps> = ({
  onLoginSuccess,
  isAuthenticated,
  onGoToDashboard,
}) => {
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState<"signin" | "register">("register");
  const [isDemoOpen, setIsDemoOpen] = useState(false);
  const [isAnnual, setIsAnnual] = useState(true);
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  // Interactive 3D Card Position Swap State & GSAP Fan Refs
  const [activeCardIndex, setActiveCardIndex] = useState(1); // 1 = Center card initially
  const [isCardPaused, setIsCardPaused] = useState(false);

  const featureContainerRef = useRef<HTMLDivElement>(null);
  const isAnimating = useRef(false);
  const hasEntered = useRef(false);
  const directionRef = useRef<"left" | "right" | null>(null);
  const prevVisible = useRef<Set<number>>(new Set());

  const getVisibleMap = useCallback((center: number) => {
    const map = new Map<number, number>();
    for (let slot = 0; slot < 3; slot++) {
      map.set(((center + slot - 1) % 3 + 3) % 3, slot);
    }
    return map;
  }, []);

  const cycleFeatureCard = useCallback((direction: "left" | "right") => {
    if (isAnimating.current) return;
    isAnimating.current = true;
    directionRef.current = direction;
    setActiveCardIndex((prev) =>
      direction === "right" ? (prev + 1) % 3 : (prev - 1 + 3) % 3
    );
  }, []);

  useEffect(() => {
    if (isCardPaused) return;
    const timer = setInterval(() => {
      cycleFeatureCard("right");
    }, 2200);
    return () => clearInterval(timer);
  }, [isCardPaused, cycleFeatureCard]);

  useEffect(() => {
    const container = featureContainerRef.current;
    if (!container) return;

    const cardElements = Array.from(container.querySelectorAll<HTMLElement>(".fan-card"));
    if (!cardElements.length) return;

    const visibleMap = getVisibleMap(activeCardIndex);
    const previouslyVisible = prevVisible.current;
    const direction = directionRef.current;
    const isFirstMount = !hasEntered.current;
    const multiplier = getResponsiveMultiplier(window.innerWidth);
    const hMult = getHeightMultiplier(window.innerWidth);
    const config = (slot: number) => getSlotConfig(3, slot);

    if (isFirstMount) isAnimating.current = true;

    let completedCount = 0;
    const visibleCount = visibleMap.size;
    const onCardDone = () => {
      if (++completedCount >= visibleCount) {
        isAnimating.current = false;
        if (isFirstMount) hasEntered.current = true;
      }
    };

    cardElements.forEach((card, cardIndex) => {
      const slot = visibleMap.get(cardIndex);
      const wasVisible = previouslyVisible.has(cardIndex);

      if (slot !== undefined) {
        const { x, y, rot, scale, zIndex } = config(slot);
        const target = {
          x: `${x * multiplier}rem`,
          y: `${y * hMult}rem`,
          rotation: rot,
          scale,
          opacity: 1,
          zIndex,
        };

        if (isFirstMount) {
          gsap.set(card, { x: 0, y: `${10 * hMult}rem`, rotation: 0, scale: 0.5, opacity: 0 });
          gsap.to(card, { ...target, duration: 0.8, ease: "elastic.out(1.05,.78)", delay: 0.08 + slot * 0.04, onComplete: onCardDone });
        } else if (!wasVisible) {
          const enterX = direction === "right" ? 35 : -35;
          gsap.set(card, { x: `${enterX}rem`, y: `${y * hMult}rem`, rotation: direction === "right" ? 25 : -25, scale: 0.5, opacity: 0 });
          gsap.to(card, { ...target, duration: 0.35, ease: "power2.out", onComplete: onCardDone });
        } else {
          gsap.to(card, { ...target, duration: 0.35, ease: "power2.out", onComplete: onCardDone });
        }
      } else if (wasVisible) {
        const exitX = direction === "right" ? -35 : 35;
        gsap.to(card, { x: `${exitX}rem`, opacity: 0, scale: 0.5, rotation: direction === "right" ? -25 : 25, duration: 0.4, ease: "power2.in", zIndex: 0 });
      } else if (isFirstMount) {
        gsap.set(card, { opacity: 0, scale: 0.3, x: 0, y: 0, zIndex: 0 });
      }
    });

    prevVisible.current = new Set(visibleMap.keys());

    // Interactive Hover Layout Push
    const visibleEntries: { el: HTMLElement; slot: number }[] = [];
    cardElements.forEach((el, i) => {
      const slot = visibleMap.get(i);
      if (slot !== undefined) visibleEntries.push({ el, slot });
    });
    visibleEntries.sort((a, b) => a.slot - b.slot);

    let activeSlot: number | null = null;
    let leaveTimer: ReturnType<typeof setTimeout> | null = null;
    const centerSlot = 1;

    const updateHoverLayout = (hoveredSlot: number | null) => {
      const mult = getResponsiveMultiplier(window.innerWidth);
      const hM = getHeightMultiplier(window.innerWidth);

      visibleEntries.forEach(({ el, slot }) => {
        const base = config(slot);
        let targetX = base.x * mult;
        let targetY = base.y * hM;
        let targetRot = base.rot;
        let targetScale = base.scale;
        let delay = 0;

        if (hoveredSlot !== null) {
          const distance = Math.abs(slot - hoveredSlot);
          delay = distance * 0.02;

          if (slot === hoveredSlot) {
            targetY -= 2.2 * hM;
            targetScale *= 1.06;
          } else {
            const pushStrength = 7 * (1 + 0.2 * Math.max(0, 2 - distance));

            if (slot < hoveredSlot) {
              targetX -= pushStrength * mult;
              targetRot -= 2.5 / (distance + 1);
            } else {
              targetX += pushStrength * mult;
              targetRot += 2.5 / (distance + 1);
            }
          }
        } else {
          delay = Math.abs(slot - centerSlot) * 0.02;
        }

        gsap.to(el, {
          x: `${targetX}rem`, y: `${targetY}rem`, rotation: targetRot, scale: targetScale,
          duration: 0.5, delay, ease: "elastic.out(1,.75)", overwrite: "auto",
        });
        gsap.set(el, { zIndex: base.zIndex });
      });
    };

    const enterHandlers = visibleEntries.map(({ el, slot }) => {
      const handler = () => {
        if (isAnimating.current) return;
        if (leaveTimer) { clearTimeout(leaveTimer); leaveTimer = null; }
        if (activeSlot !== slot) { activeSlot = slot; updateHoverLayout(slot); }
      };
      el.addEventListener("mouseenter", handler);
      return { el, handler };
    });

    const onMouseLeave = () => {
      if (isAnimating.current) return;
      if (leaveTimer) clearTimeout(leaveTimer);
      leaveTimer = setTimeout(() => { activeSlot = null; updateHoverLayout(null); }, 50);
    };
    container.addEventListener("mouseleave", onMouseLeave);

    const onResize = () => { if (!isAnimating.current) updateHoverLayout(activeSlot); };
    window.addEventListener("resize", onResize);

    return () => {
      enterHandlers.forEach(({ el, handler }) => el.removeEventListener("mouseenter", handler));
      container.removeEventListener("mouseleave", onMouseLeave);
      window.removeEventListener("resize", onResize);
      if (leaveTimer) clearTimeout(leaveTimer);
    };
  }, [activeCardIndex, getVisibleMap]);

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

          {/* GSAP Interactive Fan Carousel Deck */}
          <div
            className="relative max-w-6xl mx-auto py-4 min-h-[460px] flex flex-col items-center justify-center px-4"
            onMouseEnter={() => setIsCardPaused(true)}
            onMouseLeave={() => setIsCardPaused(false)}
          >
            {/* Cards Container */}
            <div className="flex items-center justify-center w-full relative">
              <div ref={featureContainerRef} className="fan-layout flex relative justify-center items-center w-full max-w-5xl h-[440px]">
                {[
                  {
                    id: 0,
                    cardClass: "bg-white bg-gradient-to-b from-blue-50 via-white to-indigo-50 text-slate-900 border border-blue-200 shadow-xl text-left",
                    badgeClass: "w-14 h-14 rounded-2xl bg-blue-100 border border-blue-200 text-blue-600 flex items-center justify-center shadow-2xs",
                    titleClass: "text-2xl text-slate-900 font-bold tracking-tight",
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
                    titleClass: "text-2xl text-white font-bold tracking-tight",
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
                    titleClass: "text-2xl text-slate-900 font-bold tracking-tight",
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
                          <span className="font-bold text-teal-700 bg-teal-50 border border-teal-200 px-2 py-0.5 rounded-md">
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
                ].map((card) => (
                  <div
                    key={card.id}
                    onClick={() => {
                      if (!isAnimating.current && activeCardIndex !== card.id) {
                        const dir = (card.id > activeCardIndex && !(activeCardIndex === 0 && card.id === 2)) || (activeCardIndex === 2 && card.id === 0) ? "right" : "left";
                        cycleFeatureCard(dir);
                      }
                    }}
                    className={`fan-card absolute w-[360px] sm:w-[375px] h-[410px] flex flex-col justify-between p-7 rounded-3xl cursor-pointer shadow-xl transition-shadow duration-300 ${card.cardClass}`}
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
                  </div>
                ))}
              </div>
            </div>

            {/* Interactive Navigation Indicator Dots */}
            <div className="flex items-center justify-center gap-2 pt-6">
              {[0, 1, 2].map((i) => (
                <button
                  key={i}
                  onClick={() => {
                    if (activeCardIndex !== i && !isAnimating.current) {
                      const dir = i > activeCardIndex ? "right" : "left";
                      cycleFeatureCard(dir);
                    }
                  }}
                  className={`h-2.5 rounded-full transition-all duration-300 cursor-pointer ${
                    activeCardIndex === i ? "w-8 bg-blue-600 shadow-sm" : "w-2.5 bg-slate-300 hover:bg-blue-400"
                  }`}
                  aria-label={`Switch to feature card ${i + 1}`}
                />
              ))}
            </div>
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

      {/* 5. INTEGRATIONS GRID SECTION (Matching Reference Image 1:1) */}
      <section id="integrations" className="py-20 bg-slate-50/50 border-b border-slate-200/80">
        <div className="max-w-6xl mx-auto px-6 sm:px-10">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-[11px] font-bold uppercase tracking-wider text-blue-600 bg-blue-50 px-3 py-1 rounded-full border border-blue-200 mb-3.5 inline-block shadow-2xs">
              Integrations
            </span>
            <h2 className="text-3xl sm:text-4xl font-bold text-slate-900 tracking-tight mb-2.5">
              Automate Financial Workflows with 50+ Integrations
            </h2>
            <p className="text-slate-500 text-sm font-normal">
              Connect SpringFi with your essential productivity tools, databases, and export formats.
            </p>
          </div>

          {/* 6 Clean Card Grid matching reference image layout */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
            {[
              {
                title: "Google Workspace",
                desc: "Automatically fetch PDF statements from Gmail and sync parsed financial reports to Google Sheets.",
                icon: (
                  <svg className="w-8 h-8" viewBox="0 0 24 24">
                    <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                    <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                    <path fill="#FBBC05" d="M5.84 14.1c-.22-.66-.35-1.36-.35-2.1s.13-1.44.35-2.1V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.62z"/>
                    <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"/>
                  </svg>
                ),
              },
              {
                title: "Slack Finance Alerts",
                desc: "Receive real-time Slack notifications whenever discretionary money leaks or monthly budget limits are flagged.",
                icon: (
                  <img src="/Slack logo.webp" alt="Slack" className="w-8 h-8 object-contain" />
                ),
              },
              {
                title: "Zapier Workflows",
                desc: "Connect SpringFi with 5,000+ apps to automate custom accounting and bookkeeping workflows without coding.",
                icon: (
                  <img src="/Zapier logo.webp" alt="Zapier" className="w-8 h-8 object-contain" />
                ),
              },
              {
                title: "Notion Workspace Sync",
                desc: "Stream clean categorized transactions and monthly expense totals directly into your personal Notion workspace.",
                icon: (
                  <img src="/Notion Logo.webp" alt="Notion" className="w-8 h-8 object-contain" />
                ),
              },
              {
                title: "PostgreSQL & Cloud DB",
                desc: "Direct high-performance sync to your cloud PostgreSQL database with strict end-to-end user encryption.",
                icon: (
                  <img src="/PostgreSQL & Cloud DB logo.webp" alt="PostgreSQL" className="w-8 h-8 object-contain" />
                ),
              },
              {
                title: "Excel & CSV Data Export",
                desc: "Export standardized financial reports in CSV, XLSX, or JSON formats ready for audit and tax reporting.",
                icon: (
                  <img src="/Excel logo.webp" alt="Excel" className="w-8 h-8 object-contain" />
                ),
              },
            ].map((card, idx) => (
              <motion.div
                key={idx}
                whileHover={{ y: -4 }}
                className="bg-slate-50/80 border border-slate-200/90 rounded-2xl p-7 text-center shadow-xs hover:shadow-md hover:border-slate-300 transition-all duration-300 flex flex-col items-center justify-between space-y-4"
              >
                <div className="w-14 h-14 rounded-2xl bg-white border border-slate-200/80 shadow-xs flex items-center justify-center mx-auto shrink-0">
                  {card.icon}
                </div>
                <div className="space-y-2">
                  <h3 className="text-lg font-bold text-slate-900 tracking-tight">
                    {card.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-500 font-normal leading-relaxed">
                    {card.desc}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>



      {/* 6. TESTIMONIALS SECTION (Infinite Vertical Marquee Columns) */}
      <section className="py-20 bg-slate-50 border-b border-slate-200/80 overflow-hidden relative">
        <div className="max-w-6xl mx-auto px-6 sm:px-10 z-10 relative">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <span className="text-[11px] font-bold uppercase tracking-wider text-blue-600 bg-blue-50 px-3 py-1 rounded-full border border-blue-200 mb-3.5 inline-block shadow-2xs">
              Testimonials
            </span>
            <h2 className="text-3xl sm:text-4xl font-bold text-slate-900 tracking-tight mb-2.5">
              See What Our Customers Are Saying
            </h2>
            <p className="text-slate-500 text-sm font-normal">
              Read how thousands of professionals optimized their monthly budgets with SpringFi.
            </p>
          </div>

          {/* Animated 3-Column Vertical Infinite Scroll with Gradient Mask Fade */}
          <div className="flex justify-center gap-6 mt-8 [mask-image:linear-gradient(to_bottom,transparent,black_15%,black_85%,transparent)] max-h-[620px] overflow-hidden">
            <TestimonialsColumn testimonials={firstColumn} duration={16} />
            <TestimonialsColumn testimonials={secondColumn} className="hidden md:block" duration={21} />
            <TestimonialsColumn testimonials={thirdColumn} className="hidden lg:block" duration={18} />
          </div>

          <div className="text-center pt-8">
            <button
              onClick={() => openAuthModal("register")}
              className="px-6 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs sm:text-sm shadow-md transition cursor-pointer hover:scale-105 active:scale-95"
            >
              See All Reviews
            </button>
          </div>
        </div>
      </section>

      {/* 7. PRICING SECTION (Matching Reference Image 1:1 with Premium Polish & Sizing) */}
      <section id="pricing" className="py-20 sm:py-24 bg-slate-50/50 border-b border-slate-200/80">
        <div className="max-w-6xl mx-auto px-6 sm:px-10">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-[11px] font-bold uppercase tracking-wider text-blue-600 bg-blue-50 px-3 py-1 rounded-full border border-blue-200 mb-3.5 inline-block shadow-2xs">
              Pricing
            </span>
            <h2 className="text-4xl sm:text-5xl font-bold text-slate-900 tracking-tight mb-3">
              Plans and Pricing
            </h2>
            <p className="text-slate-500 text-sm sm:text-base font-normal max-w-lg mx-auto leading-relaxed">
              Receive unlimited credits when you pay yearly, and save on your plan.
            </p>

            {/* Pill Billing Toggle matching reference image 1:1 */}
            <div className="inline-flex items-center bg-slate-200/80 p-1.5 rounded-full border border-slate-300/80 shadow-inner mt-8 relative">
              <button
                type="button"
                onClick={() => setIsAnnual(false)}
                className={`relative px-6 py-2 rounded-full text-xs sm:text-sm font-semibold transition-colors duration-200 cursor-pointer ${
                  !isAnnual ? "text-white" : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {!isAnnual && (
                  <motion.div
                    layoutId="pricingTab"
                    className="absolute inset-0 bg-slate-900 rounded-full shadow-xs"
                    transition={{ type: "spring", stiffness: 400, damping: 30 }}
                  />
                )}
                <span className="relative z-10">Monthly</span>
              </button>

              <button
                type="button"
                onClick={() => setIsAnnual(true)}
                className={`relative px-6 py-2 rounded-full text-xs sm:text-sm font-semibold transition-colors duration-200 cursor-pointer flex items-center gap-1.5 ${
                  isAnnual ? "text-white" : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {isAnnual && (
                  <motion.div
                    layoutId="pricingTab"
                    className="absolute inset-0 bg-slate-900 rounded-full shadow-xs"
                    transition={{ type: "spring", stiffness: 400, damping: 30 }}
                  />
                )}
                <span className="relative z-10 flex items-center gap-1.5">
                  Annual
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500 text-white font-bold">
                    -20%
                  </span>
                </span>
              </button>
            </div>
          </div>

          {/* 3 Main Cards Grid matching reference image layout 1:1 with Ultra-Smooth Hardware-Accelerated Animations */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8 items-stretch pt-2">
            
            {/* Card 1: Free */}
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-30px" }}
              transition={{ duration: 0.4, delay: 0.05, ease: "easeOut" }}
              className="bg-white border border-slate-200/90 rounded-3xl p-7 sm:p-8 flex flex-col justify-between shadow-xs hover:shadow-xl hover:border-slate-300 transition-all duration-300 ease-out transform-gpu hover:-translate-y-2 relative group cursor-pointer"
            >
              <div>
                <h3 className="text-xl font-bold text-slate-900 mb-2 group-hover:text-blue-600 transition-colors">Free</h3>
                <div className="flex items-baseline gap-1 mb-1">
                  <span className="text-4xl font-bold text-slate-900 tracking-tight">₹0</span>
                  <span className="text-xs sm:text-sm text-slate-500 font-normal">per user/month</span>
                </div>
                <p className="text-xs sm:text-sm text-slate-500 font-normal mb-7">
                  For your hobby
                </p>

                <ul className="space-y-3.5 text-xs sm:text-sm text-slate-600 font-normal mb-8">
                  <li className="flex items-center gap-3">
                    <div className="w-4.5 h-4.5 rounded-full bg-slate-100 text-slate-700 flex items-center justify-center shrink-0 group-hover:bg-blue-50 group-hover:text-blue-600 transition-colors">
                      <Check className="w-3 h-3 stroke-[3]" />
                    </div>
                    <span>Basic design tools</span>
                  </li>
                  <li className="flex items-center gap-3">
                    <div className="w-4.5 h-4.5 rounded-full bg-slate-100 text-slate-700 flex items-center justify-center shrink-0 group-hover:bg-blue-50 group-hover:text-blue-600 transition-colors">
                      <Check className="w-3 h-3 stroke-[3]" />
                    </div>
                    <span>Limited statement & color options</span>
                  </li>
                  <li className="flex items-center gap-3">
                    <div className="w-4.5 h-4.5 rounded-full bg-slate-100 text-slate-700 flex items-center justify-center shrink-0 group-hover:bg-blue-50 group-hover:text-blue-600 transition-colors">
                      <Check className="w-3 h-3 stroke-[3]" />
                    </div>
                    <span>Standard customer support</span>
                  </li>
                  <li className="flex items-center gap-3">
                    <div className="w-4.5 h-4.5 rounded-full bg-slate-100 text-slate-700 flex items-center justify-center shrink-0 group-hover:bg-blue-50 group-hover:text-blue-600 transition-colors">
                      <Check className="w-3 h-3 stroke-[3]" />
                    </div>
                    <span>Access to community forums</span>
                  </li>
                </ul>
              </div>

              <button
                onClick={() => openAuthModal("register")}
                className="w-full py-3 rounded-2xl border border-slate-300 bg-white hover:bg-slate-900 hover:text-white font-semibold text-xs sm:text-sm text-slate-900 shadow-2xs transition-all duration-200 cursor-pointer text-center"
              >
                Get Started
              </button>
            </motion.div>

            {/* Card 2: Pro (Center Card with Most Popular Badge) */}
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-30px" }}
              transition={{ duration: 0.4, delay: 0.15, ease: "easeOut" }}
              className="bg-white border-2 border-blue-600 rounded-3xl p-7 sm:p-8 flex flex-col justify-between shadow-xl shadow-blue-600/12 hover:shadow-2xl hover:shadow-blue-600/25 hover:border-blue-500 transition-all duration-300 ease-out transform-gpu hover:-translate-y-2 relative group cursor-pointer"
            >
              {/* Floating Pill Badge matching reference image 1:1 */}
              <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 px-3.5 py-1 rounded-full bg-slate-900 text-white text-[11px] font-bold shadow-md flex items-center gap-1.5 z-20">
                <span className="text-blue-400 font-bold">•</span> Most Popular
              </div>

              <div>
                <h3 className="text-xl font-bold text-slate-900 mb-2 group-hover:text-blue-600 transition-colors">Pro</h3>
                <div className="flex items-baseline gap-1 mb-1">
                  <span className="text-4xl font-bold text-slate-900 tracking-tight">
                    {isAnnual ? "₹499" : "₹599"}
                  </span>
                  <span className="text-xs sm:text-sm text-slate-500 font-normal">per user/month</span>
                </div>
                <p className="text-xs sm:text-sm text-slate-500 font-normal mb-7">
                  For small business
                </p>

                <ul className="space-y-3.5 text-xs sm:text-sm text-slate-700 font-medium mb-8">
                  <li className="flex items-center gap-3">
                    <div className="w-4.5 h-4.5 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center shrink-0">
                      <Check className="w-3 h-3 stroke-[3]" />
                    </div>
                    <span>Advanced AI statement tools</span>
                  </li>
                  <li className="flex items-center gap-3">
                    <div className="w-4.5 h-4.5 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center shrink-0">
                      <Check className="w-3 h-3 stroke-[3]" />
                    </div>
                    <span>Unlimited PDF & color options</span>
                  </li>
                  <li className="flex items-center gap-3">
                    <div className="w-4.5 h-4.5 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center shrink-0">
                      <Check className="w-3 h-3 stroke-[3]" />
                    </div>
                    <span>Priority customer support</span>
                  </li>
                  <li className="flex items-center gap-3">
                    <div className="w-4.5 h-4.5 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center shrink-0">
                      <Check className="w-3 h-3 stroke-[3]" />
                    </div>
                    <span>Access to exclusive AI advisor chat</span>
                  </li>
                  <li className="flex items-center gap-3">
                    <div className="w-4.5 h-4.5 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center shrink-0">
                      <Check className="w-3 h-3 stroke-[3]" />
                    </div>
                    <span>High resolution 2D previews</span>
                  </li>
                  <li className="flex items-center gap-3">
                    <div className="w-4.5 h-4.5 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center shrink-0">
                      <Check className="w-3 h-3 stroke-[3]" />
                    </div>
                    <span>Feedback and adjustment tools</span>
                  </li>
                </ul>
              </div>

              <button
                onClick={() => openAuthModal("register")}
                className="w-full py-3 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs sm:text-sm shadow-md hover:shadow-blue-600/30 transition-all duration-200 cursor-pointer text-center"
              >
                Upgrade to Pro
              </button>
            </motion.div>

            {/* Card 3: Enterprise */}
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-30px" }}
              transition={{ duration: 0.4, delay: 0.25, ease: "easeOut" }}
              className="bg-white border border-slate-200/90 rounded-3xl p-7 sm:p-8 flex flex-col justify-between shadow-xs hover:shadow-xl hover:border-slate-300 transition-all duration-300 ease-out transform-gpu hover:-translate-y-2 relative group cursor-pointer"
            >
              <div>
                <h3 className="text-xl font-bold text-slate-900 mb-2 group-hover:text-blue-600 transition-colors">Enterprise</h3>
                <div className="flex items-baseline gap-1 mb-1">
                  <span className="text-4xl font-bold text-slate-900 tracking-tight">Custom</span>
                  <span className="text-xs sm:text-sm text-slate-500 font-normal">/ month</span>
                </div>
                <p className="text-xs sm:text-sm text-slate-500 font-normal mb-7">
                  For multiple teams
                </p>

                <ul className="space-y-3.5 text-xs sm:text-sm text-slate-600 font-normal mb-8">
                  <li className="flex items-center gap-3">
                    <div className="w-4.5 h-4.5 rounded-full bg-slate-100 text-slate-700 flex items-center justify-center shrink-0 group-hover:bg-blue-50 group-hover:text-blue-600 transition-colors">
                      <Check className="w-3 h-3 stroke-[3]" />
                    </div>
                    <span>All pro features</span>
                  </li>
                  <li className="flex items-center gap-3">
                    <div className="w-4.5 h-4.5 rounded-full bg-slate-100 text-slate-700 flex items-center justify-center shrink-0 group-hover:bg-blue-50 group-hover:text-blue-600 transition-colors">
                      <Check className="w-3 h-3 stroke-[3]" />
                    </div>
                    <span>Custom branding options</span>
                  </li>
                  <li className="flex items-center gap-3">
                    <div className="w-4.5 h-4.5 rounded-full bg-slate-100 text-slate-700 flex items-center justify-center shrink-0 group-hover:bg-blue-50 group-hover:text-blue-600 transition-colors">
                      <Check className="w-3 h-3 stroke-[3]" />
                    </div>
                    <span>Dedicated account manager</span>
                  </li>
                  <li className="flex items-center gap-3">
                    <div className="w-4.5 h-4.5 rounded-full bg-slate-100 text-slate-700 flex items-center justify-center shrink-0 group-hover:bg-blue-50 group-hover:text-blue-600 transition-colors">
                      <Check className="w-3 h-3 stroke-[3]" />
                    </div>
                    <span>Enterprise level support</span>
                  </li>
                  <li className="flex items-center gap-3">
                    <div className="w-4.5 h-4.5 rounded-full bg-slate-100 text-slate-700 flex items-center justify-center shrink-0 group-hover:bg-blue-50 group-hover:text-blue-600 transition-colors">
                      <Check className="w-3 h-3 stroke-[3]" />
                    </div>
                    <span>Custom integrations</span>
                  </li>
                  <li className="flex items-center gap-3">
                    <div className="w-4.5 h-4.5 rounded-full bg-slate-100 text-slate-700 flex items-center justify-center shrink-0 group-hover:bg-blue-50 group-hover:text-blue-600 transition-colors">
                      <Check className="w-3 h-3 stroke-[3]" />
                    </div>
                    <span>Bulk design options</span>
                  </li>
                </ul>
              </div>

              <button
                onClick={() => openAuthModal("register")}
                className="w-full py-3 rounded-2xl border border-slate-300 bg-white hover:bg-slate-900 hover:text-white font-semibold text-xs sm:text-sm text-slate-900 shadow-2xs transition-all duration-200 cursor-pointer text-center"
              >
                Start with Enterprise
              </button>
            </motion.div>

          </div>
        </div>
      </section>

      {/* 8. FAQ ACCORDION SECTION */}
      <section id="faq" className="py-24 bg-slate-50 border-b border-slate-200/80">
        <div className="max-w-4xl mx-auto px-4 sm:px-6">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-[11px] font-bold uppercase tracking-wider text-blue-600 bg-blue-50 px-3 py-1 rounded-full border border-blue-200 mb-3.5 inline-block shadow-2xs">
              FAQ
            </span>
            <h2 className="text-3xl sm:text-4xl font-bold text-slate-900 tracking-tight mb-2.5">
              Frequently Asked Questions
            </h2>
            <p className="text-slate-500 text-sm font-normal">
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
              <motion.div
                key={index}
                whileHover={{ y: -3 }}
                transition={{ duration: 0.2, ease: "easeOut" }}
                className={`bg-white border rounded-xl overflow-hidden transform-gpu transition-all duration-300 group cursor-pointer ${
                  openFaq === index
                    ? "border-blue-500 shadow-md ring-1 ring-blue-100"
                    : "border-slate-200/90 shadow-2xs hover:border-blue-300 hover:shadow-lg"
                }`}
              >
                <button
                  onClick={() => toggleFaq(index)}
                  className="w-full p-5 text-left flex items-center justify-between font-bold text-sm sm:text-base transition-colors cursor-pointer"
                >
                  <span className={`transition-colors duration-200 ${openFaq === index ? "text-blue-600" : "text-slate-900 group-hover:text-blue-600"}`}>
                    {faq.q}
                  </span>
                  <motion.div
                    animate={{ rotate: openFaq === index ? 180 : 0 }}
                    transition={{ duration: 0.3, ease: "easeInOut" }}
                    className="shrink-0 ml-3 w-8 h-8 rounded-lg bg-slate-50 group-hover:bg-blue-50 flex items-center justify-center transition-colors duration-200"
                  >
                    <ChevronDown
                      className={`w-4 h-4 transition-colors duration-200 ${
                        openFaq === index ? "text-blue-600" : "text-slate-400 group-hover:text-blue-600"
                      }`}
                    />
                  </motion.div>
                </button>

                <AnimatePresence initial={false}>
                  {openFaq === index && (
                    <motion.div
                      key="faq-answer"
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                      className="overflow-hidden"
                    >
                      <div className="px-5 pb-5 text-xs sm:text-sm text-slate-600 font-normal border-t border-slate-100 pt-3.5 leading-relaxed">
                        {faq.a}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* 9. PRE-FOOTER CALL TO ACTION BANNER (Animated Glowing Ambient Background) */}
      <section className="py-14 sm:py-18 bg-slate-50 border-b border-slate-200/80 relative overflow-hidden">
        <div className="max-w-6xl mx-auto px-6 sm:px-10">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.4, ease: "easeOut" }}
            className="relative rounded-[32px] p-10 sm:p-14 lg:p-16 bg-gradient-to-r from-[#090d16] via-[#0f172a] to-[#1e1b4b] text-white shadow-2xl border border-slate-800/80 text-center overflow-hidden"
          >
            {/* 1. Right-Side Vibrant White Glowing Spotlight (Matching Reference Image 2:1 & Animated) */}
            <motion.div
              animate={{
                opacity: [0.6, 0.9, 0.6],
                scale: [1, 1.15, 1],
                x: [0, 25, 0],
              }}
              transition={{
                duration: 5,
                repeat: Infinity,
                ease: "easeInOut",
              }}
              className="absolute -right-16 -top-20 -bottom-20 w-[55%] bg-gradient-to-l from-white/75 via-blue-200/45 via-indigo-400/25 to-transparent blur-[75px] pointer-events-none"
            />

            {/* 2. Left-Side Deep Royal Sapphire Ambient Glow */}
            <motion.div
              animate={{
                opacity: [0.2, 0.5, 0.2],
                scale: [1.15, 0.95, 1.15],
              }}
              transition={{
                duration: 7,
                repeat: Infinity,
                ease: "easeInOut",
              }}
              className="absolute -left-20 -top-20 w-[450px] h-[450px] bg-blue-700/35 rounded-full blur-[95px] pointer-events-none"
            />

            {/* 3. Subtle Tech Pattern Grid Overlay */}
            <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff0a_1px,transparent_1px),linear-gradient(to_bottom,#ffffff0a_1px,transparent_1px)] bg-[size:28px_28px] pointer-events-none" />

            <div className="relative z-10 max-w-2xl mx-auto space-y-5">
              {/* Pill Badge with Animated Rotating Sparkles */}
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/15 text-blue-200 text-[11px] font-bold tracking-widest uppercase shadow-xs">
                <motion.div
                  animate={{ rotate: [0, 180, 360] }}
                  transition={{ duration: 6, repeat: Infinity, ease: "linear" }}
                >
                  <Sparkles className="w-3.5 h-3.5 text-blue-400" />
                </motion.div>
                <span>SPRINGFI INTELLIGENCE</span>
              </div>

              {/* Headline with Website Theme Blue Highlight on 'full' */}
              <h2 className="text-3xl sm:text-5xl font-bold text-white tracking-tight leading-tight">
                Realize your <span className="text-blue-500">full</span> potential
              </h2>

              {/* Subtitle with Website Blue Accent Highlight */}
              <p className="text-slate-300 text-xs sm:text-sm font-normal max-w-lg mx-auto leading-relaxed">
                Take full control of your money with <span className="text-blue-400 font-semibold">SpringFi AI</span> statement parsing & money leak scanner.
              </p>

              {/* Pill Action Buttons with Interactive Framer Motion Hover Effects */}
              <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-3">
                {/* Primary Button */}
                <motion.button
                  whileHover={{ scale: 1.06, y: -2 }}
                  whileTap={{ scale: 0.95 }}
                  transition={{ type: "spring", stiffness: 400, damping: 25 }}
                  onClick={() => (isAuthenticated ? onGoToDashboard() : openAuthModal("register"))}
                  className="w-full sm:w-auto px-7 py-3 rounded-full bg-white hover:bg-slate-100 text-slate-900 font-bold text-xs sm:text-sm shadow-lg hover:shadow-2xl hover:shadow-white/30 transition-shadow duration-300 cursor-pointer text-center transform-gpu"
                >
                  {isAuthenticated ? "Go to Dashboard" : "Start Free Trial"}
                </motion.button>

                {/* Secondary Button */}
                <motion.a
                  whileHover={{ scale: 1.06, y: -2 }}
                  whileTap={{ scale: 0.95 }}
                  transition={{ type: "spring", stiffness: 400, damping: 25 }}
                  href="#features"
                  className="w-full sm:w-auto px-7 py-3 rounded-full bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/20 hover:border-white/50 text-white font-semibold text-xs sm:text-sm shadow-md hover:shadow-xl hover:shadow-blue-500/25 transition-all duration-300 cursor-pointer text-center transform-gpu"
                >
                  Explore Features
                </motion.a>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* 10. DARK FOOTER BLOCK (Matching Reference Image 1:1 - Shadcnblocks Layout) */}
      <footer className="bg-slate-950 border-t border-slate-800/80 text-slate-400 font-sans pt-16 pb-12">
        <div className="max-w-6xl mx-auto px-6 sm:px-10">
          <div className="grid grid-cols-1 md:grid-cols-5 gap-10 lg:gap-12 pb-12 border-b border-slate-800/80">
            
            {/* Brand Info Column (Left 2 cols) */}
            <div className="md:col-span-2 space-y-4">
              <div className="flex items-center gap-3 cursor-pointer">
                <img
                  src="/logo.png"
                  alt="SpringFi Logo"
                  className="h-8 w-auto object-contain brightness-0 invert"
                />
                <span className="text-xl font-bold text-white tracking-tight">SpringFi</span>
              </div>

              <p className="text-xs sm:text-sm text-slate-400 font-normal leading-relaxed max-w-sm">
                Next-generation financial intelligence platform powered by SpringFi AI & PostgreSQL DB.
              </p>

              {/* Social Icons matching reference image 1:1 */}
              <div className="flex items-center gap-4 pt-2 text-slate-400">
                <a href="#about" aria-label="Instagram" className="hover:text-white transition-colors">
                  <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
                    <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
                  </svg>
                </a>
                <a href="#about" aria-label="Facebook" className="hover:text-white transition-colors">
                  <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
                    <path d="M9 8H6v4h3v12h5V12h3.642L18 8h-4V6.333C14 5.374 14.5 5 15.5 5H18V0h-3.808C10.592 0 9 1.583 9 4.615V8z"/>
                  </svg>
                </a>
                <a href="#about" aria-label="Twitter" className="hover:text-white transition-colors">
                  <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
                    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
                  </svg>
                </a>
                <a href="#about" aria-label="LinkedIn" className="hover:text-white transition-colors">
                  <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
                    <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.241-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z"/>
                  </svg>
                </a>
              </div>
            </div>

            {/* Product Links */}
            <div>
              <h4 className="text-sm font-bold text-white mb-4">Product</h4>
              <ul className="space-y-3 text-xs sm:text-sm font-normal">
                <li><a href="#features" className="hover:text-white transition-colors">Statement Parser</a></li>
                <li><a href="#features" className="hover:text-white transition-colors">Money Leak Engine</a></li>
                <li><a href="#features" className="hover:text-white transition-colors">Category Budgets</a></li>
                <li><a href="#pricing" className="hover:text-white transition-colors">Pricing Plans</a></li>
              </ul>
            </div>

            {/* Company Links */}
            <div>
              <h4 className="text-sm font-bold text-white mb-4">Company</h4>
              <ul className="space-y-3 text-xs sm:text-sm font-normal">
                <li><a href="#about" className="hover:text-white transition-colors">About Us</a></li>
                <li><a href="#integrations" className="hover:text-white transition-colors">Supported Banks</a></li>
                <li><a href="#faq" className="hover:text-white transition-colors">Help Center</a></li>
                <li><a href="#about" className="hover:text-white transition-colors">Contact Support</a></li>
              </ul>
            </div>

            {/* Resources / Legal Links */}
            <div>
              <h4 className="text-sm font-bold text-white mb-4">Resources</h4>
              <ul className="space-y-3 text-xs sm:text-sm font-normal">
                <li><a href="#about" className="hover:text-white transition-colors">Privacy Policy</a></li>
                <li><a href="#about" className="hover:text-white transition-colors">Terms of Service</a></li>
                <li><a href="#about" className="hover:text-white transition-colors">Security Architecture</a></li>
                <li><a href="#faq" className="hover:text-white transition-colors">Documentation</a></li>
              </ul>
            </div>

          </div>

          {/* Bottom Bar matching reference image 1:1 */}
          <div className="pt-8 flex flex-col sm:flex-row items-center justify-between text-xs sm:text-sm text-slate-400 gap-4 font-normal">
            <p>© {new Date().getFullYear()} SpringFi Financial Inc. All rights reserved.</p>
            <div className="flex items-center gap-6">
              <a href="#about" className="hover:text-white transition-colors">Terms and Conditions</a>
              <a href="#about" className="hover:text-white transition-colors">Privacy Policy</a>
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
