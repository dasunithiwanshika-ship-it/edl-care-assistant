"use client";

import React, { useState, useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { 
  Bot, 
  X, 
  Send, 
  Sparkles, 
  User, 
  RotateCcw, 
  ChevronDown, 
  MessageSquare, 
  Zap,
  Globe,
  Info,
  Shield,
  ShieldCheck,
  Lock,
  Unlock,
  CreditCard,
  FileText,
  AlertTriangle,
  ArrowRight,
  Sun,
  CheckCircle2,
  Table,
  HelpCircle,
  Clock,
  BookOpen,
  Activity,
  Layers
} from "lucide-react";
import { useApp } from "@/components/AppContext";
import { ChatMessage, Language, ChatMode } from "@/types";
import { formatCurrency } from "@/lib/utils";
import { api } from "@/services/api";

export const ChatbotDrawer: React.FC = () => {
  const { 
    isChatOpen, 
    setIsChatOpen, 
    language, 
    setLanguage, 
    t, 
    initialChatQuery, 
    setInitialChatQuery,
    account,
    setPaymentModalOpen,
    setBillModalOpen,
    chatMode,
    setChatMode,
    isLoggedIn
  } = useApp();

  const pathname = usePathname();
  const effectiveMode: ChatMode = isLoggedIn ? "customer" : "guest";

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputValue, setInputValue] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [showMatrixModal, setShowMatrixModal] = useState(false);
  const [orbPos, setOrbPos] = useState<{ x: number; y: number } | null>(null);
  const [isDraggingOrb, setIsDraggingOrb] = useState(false);
  const orbContainerRef = useRef<HTMLDivElement>(null);
  const dragStateRef = useRef({
    active: false,
    moved: false,
    startX: 0,
    startY: 0,
    originX: 0,
    originY: 0,
    width: 64,
    height: 64,
  });
  const sessionIdRef = useRef<string>("sess-" + Math.random().toString(36).substring(2, 9));
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Keep dragged orb within viewport on window resize
  useEffect(() => {
    const handleResize = () => {
      setOrbPos((prev) => {
        if (!prev) return prev;
        const rect = orbContainerRef.current?.getBoundingClientRect();
        const w = rect?.width || 64;
        const h = rect?.height || 64;
        return {
          x: Math.min(Math.max(prev.x, 12), Math.max(12, window.innerWidth - w - 12)),
          y: Math.min(Math.max(prev.y, 12), Math.max(12, window.innerHeight - h - 12)),
        };
      });
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const handleOrbPointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (e.button !== 0 && e.pointerType === "mouse") return;
    const rect = orbContainerRef.current?.getBoundingClientRect();
    if (!rect) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    dragStateRef.current = {
      active: true,
      moved: false,
      startX: e.clientX,
      startY: e.clientY,
      originX: rect.left,
      originY: rect.top,
      width: rect.width,
      height: rect.height,
    };
  };

  const handleOrbPointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    const state = dragStateRef.current;
    if (!state.active) return;
    const dx = e.clientX - state.startX;
    const dy = e.clientY - state.startY;
    if (!state.moved && Math.hypot(dx, dy) < 6) return;
    state.moved = true;
    setIsDraggingOrb(true);
    const maxX = Math.max(12, window.innerWidth - state.width - 12);
    const maxY = Math.max(12, window.innerHeight - state.height - 12);
    const nextX = Math.min(Math.max(state.originX + dx, 12), maxX);
    const nextY = Math.min(Math.max(state.originY + dy, 12), maxY);
    setOrbPos({ x: nextX, y: nextY });
  };

  const handleOrbPointerEnd = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (!dragStateRef.current.active) return;
    dragStateRef.current.active = false;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    setIsDraggingOrb(false);
  };

  const handleOrbClick = () => {
    if (dragStateRef.current.moved) {
      dragStateRef.current.moved = false;
      return;
    }
    setIsChatOpen(!isChatOpen);
  };

  // Initialize welcome message based on active mode and language
  useEffect(() => {
    const welcome = effectiveMode === "guest" 
      ? t.chatbot.guestWelcomeMsg 
      : t.chatbot.customerWelcomeMsg;

    setMessages([
      {
        id: "msg-welcome-" + effectiveMode + "-" + language,
        sender: "assistant",
        content: welcome,
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        language: language,
        mode: effectiveMode,
        isMockResponse: false,
      },
    ]);
  }, [language, effectiveMode, t.chatbot.guestWelcomeMsg, t.chatbot.customerWelcomeMsg]);

  // Handle incoming query from external trigger
  useEffect(() => {
    if (initialChatQuery && isChatOpen) {
      handleUserSend(initialChatQuery);
      setInitialChatQuery(null);
    }
  }, [initialChatQuery, isChatOpen]);

  // Auto-scroll to bottom of chat
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping]);

  // Quick reply questions dynamic to active mode
  const guestQuickReplies = [
    { key: "understandBill", text: t.chatbot.quickReplies.understandBill },
    { key: "tariffExpl", text: t.chatbot.quickReplies.tariffExpl },
    { key: "safetyGuide", text: t.chatbot.quickReplies.safetyGuide },
    { key: "generalOutage", text: t.chatbot.quickReplies.generalOutage },
    { key: "guestBillCheck", text: t.chatbot.quickReplies.guestBillCheck },
  ];

  const customerQuickReplies = [
    { key: "myBill", text: t.chatbot.quickReplies.myBill },
    { key: "myConsumption", text: t.chatbot.quickReplies.myConsumption },
    { key: "trackComplaint", text: t.chatbot.quickReplies.trackComplaint },
    { key: "mySolar", text: t.chatbot.quickReplies.mySolar },
  ];

  const activeQuickReplies = effectiveMode === "guest" ? guestQuickReplies : customerQuickReplies;

  const handleUserSend = async (textToSend?: string) => {
    const text = (textToSend || inputValue).trim();
    if (!text) return;

    const userMsg: ChatMessage = {
      id: "usr-" + Date.now(),
      sender: "user",
      content: text,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      language: language,
      mode: effectiveMode,
    };

    setMessages((prev) => [...prev, userMsg]);
    if (!textToSend) setInputValue("");
    setIsTyping(true);

    try {
      // Send query to FastAPI backend with bearer token, mode, language, and session ID
      const data = await api.sendChat({
        message: text,
        mode: effectiveMode,
        language: language,
        account_number: account?.accountNumber || "0412345678",
        session_id: sessionIdRef.current,
      });

      const assistantMsg: ChatMessage = {
        id: "ast-" + Date.now(),
        sender: "assistant",
        content: data.reply,
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        language: language,
        mode: effectiveMode,
        isMockResponse: data.is_mock,
        actionRequired: data.action_required as any,
        richCard: data.rich_card,
        sources: data.sources || [],
      };
      setMessages((prev) => [...prev, assistantMsg]);
      setIsTyping(false);
      return;
    } catch (err: any) {
      console.error("Chat error from backend:", err);
      const errorMsg: ChatMessage = {
        id: "err-" + Date.now(),
        sender: "assistant",
        content: `⚠️ API Communication Error: Unable to connect to the EDL Care Assistant backend (http://127.0.0.1:8000). ${err.message || "Please ensure the FastAPI service is active."}`,
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        language: language,
        mode: effectiveMode,
        isMockResponse: false,
      };
      setMessages((prev) => [...prev, errorMsg]);
      setIsTyping(false);
      return;
    }
  };

  const handleReset = () => {
    sessionIdRef.current = "sess-" + Math.random().toString(36).substring(2, 9);
    const welcome = effectiveMode === "guest" 
      ? t.chatbot.guestWelcomeMsg 
      : t.chatbot.customerWelcomeMsg;

    setMessages([
      {
        id: "msg-welcome-reset-" + Date.now(),
        sender: "assistant",
        content: welcome,
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        language: language,
        mode: effectiveMode,
        isMockResponse: false,
      },
    ]);
  };

  // Keep floating bot visible on sign-in and portal pages; hide on register & forgot-password
  if (pathname === "/register" || pathname === "/forgot-password") {
    return null;
  }

  // Automatic authentication detection - manual mode switching removed

  return (
    <>
      {/* Draggable Floating Circular Bot Launcher */}
      <div
        ref={orbContainerRef}
        className={`fixed z-50 flex items-center select-none touch-none ${
          orbPos ? "" : "bottom-6 right-6"
        }`}
        style={orbPos ? { left: `${orbPos.x}px`, top: `${orbPos.y}px` } : undefined}
      >
        <button
          type="button"
          onPointerDown={handleOrbPointerDown}
          onPointerMove={handleOrbPointerMove}
          onPointerUp={handleOrbPointerEnd}
          onPointerCancel={handleOrbPointerEnd}
          onClick={handleOrbClick}
          className={`group relative w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-maroon-gradient text-white shadow-[0_8px_28px_rgba(108,0,44,0.45)] flex items-center justify-center ring-[3px] ring-white dark:ring-slate-900 border-2 border-[#6c002c]/80 touch-none ${
            isDraggingOrb
              ? "scale-105 cursor-grabbing"
              : "hover:scale-110 active:scale-95 transition-transform duration-200 cursor-grab"
          }`}
          aria-label={isChatOpen ? "Close AI Assistant" : "Open AI Assistant (drag to move)"}
          title={isChatOpen ? "Close EDL AI Assistant" : "Ask EDL AI Assistant (drag to move)"}
        >
          {/* Subtle animated outer glow ring when closed */}
          {!isChatOpen && !isDraggingOrb && (
            <span className="absolute -inset-1.5 rounded-full bg-[#6c002c]/25 animate-ping pointer-events-none" />
          )}

          {isChatOpen ? (
            <X className="w-6 h-6 text-white relative z-10 transition-transform duration-200 pointer-events-none" />
          ) : (
            <div className="relative z-10 w-full h-full rounded-full overflow-hidden flex items-center justify-center p-0.5 pointer-events-none">
              <img
                src="/edl-robot-orb.png"
                alt="EDL AI Assistant"
                draggable={false}
                className="w-full h-full object-cover rounded-full select-none pointer-events-none"
              />
            </div>
          )}

          {/* Live Online Status Dot */}
          {!isChatOpen && (
            <span className="absolute -top-0.5 -right-0.5 z-20 w-3.5 h-3.5 bg-emerald-400 rounded-full ring-2 ring-white dark:ring-slate-900 pointer-events-none" />
          )}

          {/* Compact hover label */}
          {!isChatOpen && !isDraggingOrb && (
            <span className="pointer-events-none absolute right-[72px] whitespace-nowrap px-3 py-1.5 rounded-full bg-[#6c002c] text-white text-xs font-bold shadow-lg opacity-0 group-hover:opacity-100 translate-x-1 group-hover:translate-x-0 transition-all duration-200 border border-brand-gold/40">
              EDL AI Assistant
            </span>
          )}
        </button>
      </div>

      {/* Pop-up Chatbot Panel anchored cleanly above the circular bot button */}
      {isChatOpen && (
        <div className="fixed bottom-24 right-4 sm:right-6 z-50 w-[94vw] sm:w-[440px] h-[610px] max-h-[calc(100vh-7.5rem)] rounded-3xl bg-white dark:bg-[#161B22] border border-slate-200 dark:border-slate-800 shadow-2xl flex flex-col overflow-hidden animate-slideUp">
          
          {/* 1. Header with Brand & Mode Switcher */}
          <div className="bg-maroon-gradient text-white p-3.5 flex flex-col gap-2.5 shrink-0 shadow-md">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-full bg-white/15 flex items-center justify-center border border-white/30 overflow-hidden shrink-0">
                  <img
                    src="/edl-robot-orb.png"
                    alt="EDL AI"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div>
                  <div className="flex items-center gap-1.5">
                    <h3 className="font-bold text-sm leading-tight">
                      {t.chatbot.title}
                    </h3>
                    <span className="text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded bg-brand-gold text-brand-darkMaroon">
                      Gemini + RAG
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 text-[11px] text-red-200">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    <span>Option C • Dual Access</span>
                  </div>
                </div>
              </div>

              {/* Language, Feature Matrix, Reset & Close */}
              <div className="flex items-center gap-1">
                <button
                  onClick={() => setShowMatrixModal(true)}
                  className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white transition-colors text-[10px] font-semibold flex items-center gap-1"
                  title="View Guest vs Customer Access Matrix"
                >
                  <Table className="w-3.5 h-3.5 text-brand-gold" />
                  <span className="hidden sm:inline">Compare</span>
                </button>

                <select
                  value={language}
                  onChange={(e) => setLanguage(e.target.value as Language)}
                  className="bg-black/30 hover:bg-black/40 text-white text-[11px] font-bold rounded-lg px-2 py-1 border border-white/20 focus:outline-none cursor-pointer"
                  title="Change Chat Language"
                >
                  <option value="en" className="text-black">EN</option>
                  <option value="si" className="text-black">සිංහල</option>
                  <option value="ta" className="text-black">தமிழ்</option>
                </select>

                <button
                  onClick={handleReset}
                  className="p-1.5 rounded-lg text-white/80 hover:text-white hover:bg-white/10 transition-colors"
                  title="Reset conversation"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>

                <button
                  onClick={() => setIsChatOpen(false)}
                  className="p-1.5 rounded-lg text-white/80 hover:text-white hover:bg-white/10 transition-colors"
                  title="Close chat"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {isLoggedIn && (
              <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/15 text-emerald-200 text-[11px] font-semibold">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-300 shrink-0" />
                <span>Verified Account #{account?.accountNumber || "0412345678"}</span>
              </div>
            )}
          </div>

          {/* 3. Conversation Message History */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3.5 text-xs bg-slate-50/50 dark:bg-[#12161f]">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex gap-2.5 ${
                  msg.sender === "user" ? "justify-end" : "justify-start"
                }`}
              >
                {msg.sender === "assistant" && (
                  <div className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 mt-0.5 ${
                    msg.mode === "customer"
                      ? "bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400"
                      : "bg-red-100 dark:bg-red-950/60 text-brand-maroon dark:text-brand-gold"
                  }`}>
                    <Bot className="w-4 h-4" />
                  </div>
                )}

                <div
                  className={`max-w-[88%] rounded-2xl p-3 shadow-xs ${
                    msg.sender === "user"
                      ? "bg-maroon-gradient text-white rounded-tr-none font-medium"
                      : "bg-white dark:bg-[#1A212D] text-slate-800 dark:text-slate-200 rounded-tl-none border border-slate-200/90 dark:border-slate-800"
                  }`}
                >
                  <p className="leading-relaxed whitespace-pre-line text-xs">
                    {msg.content}
                  </p>

                  {/* RICH UI CARD: Bill Summary */}
                  {msg.richCard?.type === "bill" && (
                    <div className="mt-3 p-3 rounded-xl bg-slate-50 dark:bg-[#141922] border border-brand-maroon/20 dark:border-brand-gold/20 shadow-xs space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-bold text-brand-maroon dark:text-brand-gold flex items-center gap-1">
                          <FileText className="w-3.5 h-3.5" />
                          <span>{msg.richCard.data.billing_month || "October 2026"} Bill</span>
                        </span>
                        <span className="text-[10px] font-semibold text-slate-500">
                          Due: {msg.richCard.data.due_date || "2026-11-25"}
                        </span>
                      </div>
                      <div className="flex items-baseline justify-between pt-1 border-t border-slate-200 dark:border-slate-800">
                        <span className="text-xs text-slate-600 dark:text-slate-400">Total Outstanding</span>
                        <span className="text-base font-extrabold text-brand-maroon dark:text-white">
                          {formatCurrency(msg.richCard.data.outstanding_balance || 4850.00)}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 pt-1">
                        <button
                          onClick={() => setPaymentModalOpen(true)}
                          className="flex-1 py-1.5 px-3 rounded-lg bg-maroon-gradient text-white text-[11px] font-bold flex items-center justify-center gap-1.5 hover:opacity-95 shadow-xs"
                        >
                          <CreditCard className="w-3 h-3 text-brand-gold" />
                          <span>Pay Now</span>
                        </button>
                        <button
                          onClick={() => setBillModalOpen(true)}
                          className="py-1.5 px-3 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 text-[11px] font-semibold hover:bg-slate-100 dark:hover:bg-slate-800"
                        >
                          Details
                        </button>
                      </div>
                    </div>
                  )}

                  {/* RICH UI CARD: Consumption History */}
                  {msg.richCard?.type === "consumption" && (
                    <div className="mt-3 p-3 rounded-xl bg-slate-50 dark:bg-[#141922] border border-slate-200 dark:border-slate-700 space-y-2">
                      <div className="flex items-center justify-between text-[11px] font-bold text-slate-700 dark:text-slate-200">
                        <span className="flex items-center gap-1">
                          <Activity className="w-3.5 h-3.5 text-brand-maroon dark:text-brand-gold" />
                          <span>Consumption Overview</span>
                        </span>
                        <span className="text-emerald-600 dark:text-emerald-400 font-bold">
                          142 kWh (Down 11.2%)
                        </span>
                      </div>
                      <p className="text-[10px] text-slate-500">6-Month Average: 154 kWh / month</p>
                      {msg.richCard.data.history && (
                        <div className="flex items-end justify-between gap-1 pt-2 h-14 border-t border-slate-200 dark:border-slate-800">
                          {msg.richCard.data.history.map((h: any, i: number) => (
                            <div key={i} className="flex-1 flex flex-col items-center gap-1">
                              <div 
                                className="w-full rounded-t bg-maroon-gradient"
                                style={{ height: `${Math.min(48, (h.kwh / 200) * 44)}px` }}
                              />
                              <span className="text-[9px] text-slate-400">{h.month}</span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}

                  {/* RICH UI CARD: Complaint Tracking */}
                  {msg.richCard?.type === "complaint" && (
                    <div className="mt-3 p-3 rounded-xl bg-slate-50 dark:bg-[#141922] border border-amber-300 dark:border-amber-800/80 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-bold text-slate-800 dark:text-white flex items-center gap-1">
                          <AlertTriangle className="w-3.5 h-3.5 text-amber-500" />
                          <span>{msg.richCard.data.ticket_id}</span>
                        </span>
                        <span className="px-2 py-0.5 rounded-full text-[9px] font-bold bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border border-amber-300 dark:border-amber-700">
                          {msg.richCard.data.status}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-600 dark:text-slate-300 font-medium">
                        {msg.richCard.data.nature}
                      </p>
                      <div className="text-[10px] text-slate-500 space-y-0.5 border-t border-slate-200 dark:border-slate-800 pt-1.5">
                        <div>Assigned: {msg.richCard.data.assigned_depot}</div>
                        <div>ETA: {msg.richCard.data.estimated_completion}</div>
                      </div>
                    </div>
                  )}

                  {/* RICH UI CARD: Solar Capacity */}
                  {msg.richCard?.type === "solar" && (
                    <div className="mt-3 p-3 rounded-xl bg-slate-50 dark:bg-[#141922] border border-brand-gold/40 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-bold text-slate-800 dark:text-white flex items-center gap-1">
                          <Sun className="w-3.5 h-3.5 text-brand-gold" />
                          <span>Transformer {msg.richCard.data.transformer_code}</span>
                        </span>
                        <span className="px-2 py-0.5 rounded-full text-[9px] font-bold bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300">
                          {msg.richCard.data.status}
                        </span>
                      </div>
                      <div className="text-[11px] text-slate-600 dark:text-slate-300">
                        Available Absorption: <strong>{msg.richCard.data.remaining_capacity_kw} kW</strong>
                      </div>
                      <p className="text-[10px] text-slate-500">
                        Total: {msg.richCard.data.total_capacity_kva} kVA | Feeder: {msg.richCard.data.feeder_name}
                      </p>
                    </div>
                  )}

                  {/* Action Button for Login Gate */}
                  {msg.actionRequired === "login" && (
                    <div className="mt-2.5 pt-2 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center gap-2">
                      <a
                        href="/login"
                        onClick={(e) => {
                          if (pathname === "/login") {
                            e.preventDefault();
                            setIsChatOpen(false);
                          }
                        }}
                        className="px-4 py-2 rounded-xl bg-maroon-gradient text-white text-xs font-bold flex items-center gap-2 shadow-md hover:opacity-95 transition-all"
                      >
                        <Lock className="w-3.5 h-3.5 text-brand-gold" />
                        <span>Sign In to Customer Account</span>
                        <ArrowRight className="w-3.5 h-3.5 ml-1" />
                      </a>
                    </div>
                  )}

                  {/* RAG Source Citations */}
                  {msg.sources && msg.sources.length > 0 && (
                    <div className="mt-2 pt-1.5 border-t border-slate-100 dark:border-slate-800/80 flex items-center gap-1.5 flex-wrap">
                      <span className="text-[9px] font-semibold text-slate-400 flex items-center gap-1">
                        <BookOpen className="w-2.5 h-2.5" />
                        <span>RAG Sources:</span>
                      </span>
                      {msg.sources.map((src, i) => (
                        <span 
                          key={i} 
                          className="text-[9px] px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-medium"
                        >
                          {src}
                        </span>
                      ))}
                    </div>
                  )}

                  <div className="flex items-center justify-between gap-3 mt-1.5 pt-1 border-t border-black/5 dark:border-white/5 text-[9px] text-slate-400">
                    <span className="font-semibold text-brand-maroon dark:text-brand-gold">
                      {msg.mode === "customer" ? "Customer Scoped" : "Guest Scoped"}
                    </span>
                    <span>{msg.timestamp}</span>
                  </div>
                </div>

                {msg.sender === "user" && (
                  <div className="w-7 h-7 rounded-lg bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200 flex items-center justify-center shrink-0 mt-0.5">
                    <User className="w-4 h-4" />
                  </div>
                )}
              </div>
            ))}

            {/* Typing Animation */}
            {isTyping && (
              <div className="flex gap-2.5 items-center text-xs text-slate-500 dark:text-slate-400">
                <div className="w-7 h-7 rounded-lg bg-red-100 dark:bg-red-950/60 text-brand-maroon flex items-center justify-center shrink-0">
                  <Bot className="w-4 h-4" />
                </div>
                <div className="bg-white dark:bg-[#1A212D] px-3.5 py-2.5 rounded-2xl rounded-tl-none border border-slate-200 dark:border-slate-800 flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-brand-maroon animate-bounce [animation-delay:-0.3s]" />
                  <span className="w-2 h-2 rounded-full bg-brand-maroon animate-bounce [animation-delay:-0.15s]" />
                  <span className="w-2 h-2 rounded-full bg-brand-maroon animate-bounce" />
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* 4. Quick-Reply Chips for Active Mode */}
          <div className="px-3 pt-2.5 pb-2 border-t border-slate-100 dark:border-slate-800 bg-white dark:bg-[#161B22] shrink-0">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider flex items-center gap-1">
                <Sparkles className="w-3 h-3 text-brand-gold" />
                <span>{effectiveMode === "guest" ? "Guest Questions" : "Customer Questions"}</span>
              </span>
              <span className="text-[10px] text-slate-400">
                Click chip to test AI
              </span>
            </div>
            
            <div className="flex gap-1.5 overflow-x-auto pb-1 scrollbar-none">
              {activeQuickReplies.map((q) => (
                <button
                  key={q.key}
                  onClick={() => handleUserSend(q.text)}
                  className={`shrink-0 text-[11px] px-3 py-1.5 rounded-xl border transition-all shadow-xs ${
                    q.key === "guestBillCheck"
                      ? "bg-amber-50 dark:bg-amber-950/40 border-amber-300 dark:border-amber-800 text-amber-800 dark:text-amber-300 font-bold"
                      : "bg-slate-50 dark:bg-[#1A212D] border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-brand-maroon hover:text-brand-maroon dark:hover:border-brand-gold dark:hover:text-brand-gold"
                  }`}
                >
                  {q.text}
                </button>
              ))}
            </div>
          </div>

          {/* 5. Chat Input Field */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleUserSend();
            }}
            className="p-3 border-t border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-[#12161f] flex items-center gap-2 shrink-0"
          >
            <input
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder={effectiveMode === "guest" 
                ? "Ask guest questions (e.g. tariffs, safety, outages)..."
                : "Ask customer questions (e.g. my bill, complaints, usage)..."
              }
              className="flex-1 px-3.5 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#1A212D] text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-maroon"
            />
            <button
              type="submit"
              disabled={!inputValue.trim() || isTyping}
              className="p-2 rounded-xl bg-maroon-gradient text-white hover:opacity-95 disabled:opacity-40 disabled:cursor-not-allowed transition-all shadow-md shrink-0"
              title="Send message"
            >
              <Send className="w-4 h-4 text-brand-gold" />
            </button>
          </form>
        </div>
      )}

      {/* 6. Option C Feature Comparison Matrix Modal */}
      {showMatrixModal && (
        <div className="fixed inset-0 z-60 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 animate-fadeIn">
          <div className="bg-white dark:bg-[#161B22] w-full max-w-lg rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xl p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-red-100 dark:bg-red-950/60 text-brand-maroon flex items-center justify-center">
                  <Table className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-bold text-sm text-slate-900 dark:text-white">
                    {t.chatbot.viewFeatureMatrix || "Option C Feature Comparison Matrix"}
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    Option C Architecture — Strict Access Boundary Separation
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowMatrixModal(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 text-[10px] uppercase font-bold">
                    <th className="py-2 px-2">Service Feature</th>
                    <th className="py-2 px-2 text-center">Guest Mode</th>
                    <th className="py-2 px-2 text-center">Customer Mode</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-[11px]">
                  <tr>
                    <td className="py-2 px-2 font-medium">General Electricity FAQs</td>
                    <td className="py-2 px-2 text-center text-emerald-600 font-bold">✅ Yes</td>
                    <td className="py-2 px-2 text-center text-emerald-600 font-bold">✅ Yes</td>
                  </tr>
                  <tr>
                    <td className="py-2 px-2 font-medium">Tariff Explanations</td>
                    <td className="py-2 px-2 text-center text-emerald-600 font-bold">✅ Yes</td>
                    <td className="py-2 px-2 text-center text-emerald-600 font-bold">✅ Yes</td>
                  </tr>
                  <tr>
                    <td className="py-2 px-2 font-medium">Electrical Safety Guidance</td>
                    <td className="py-2 px-2 text-center text-emerald-600 font-bold">✅ Yes</td>
                    <td className="py-2 px-2 text-center text-emerald-600 font-bold">✅ Yes</td>
                  </tr>
                  <tr>
                    <td className="py-2 px-2 font-medium">General Outage Guidance</td>
                    <td className="py-2 px-2 text-center text-emerald-600 font-bold">✅ Yes</td>
                    <td className="py-2 px-2 text-center text-emerald-600 font-bold">✅ Yes</td>
                  </tr>
                  <tr className="bg-red-50/50 dark:bg-red-950/20">
                    <td className="py-2 px-2 font-medium text-brand-maroon dark:text-red-300">Personal Bill Details</td>
                    <td className="py-2 px-2 text-center text-red-600 dark:text-red-400 font-semibold">🔒 Login Req.</td>
                    <td className="py-2 px-2 text-center text-emerald-600 font-bold">✅ Full Access</td>
                  </tr>
                  <tr className="bg-red-50/50 dark:bg-red-950/20">
                    <td className="py-2 px-2 font-medium text-brand-maroon dark:text-red-300">Consumption History</td>
                    <td className="py-2 px-2 text-center text-red-600 dark:text-red-400 font-semibold">🔒 Login Req.</td>
                    <td className="py-2 px-2 text-center text-emerald-600 font-bold">✅ Full Access</td>
                  </tr>
                  <tr className="bg-red-50/50 dark:bg-red-950/20">
                    <td className="py-2 px-2 font-medium text-brand-maroon dark:text-red-300">Complaint Tracking</td>
                    <td className="py-2 px-2 text-center text-red-600 dark:text-red-400 font-semibold">🔒 Login Req.</td>
                    <td className="py-2 px-2 text-center text-emerald-600 font-bold">✅ Full Access</td>
                  </tr>
                  <tr className="bg-red-50/50 dark:bg-red-950/20">
                    <td className="py-2 px-2 font-medium text-brand-maroon dark:text-red-300">Personalized Assistance</td>
                    <td className="py-2 px-2 text-center text-red-600 dark:text-red-400 font-semibold">🔒 Login Req.</td>
                    <td className="py-2 px-2 text-center text-emerald-600 font-bold">✅ Full Access</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex justify-end">
              <button
                onClick={() => setShowMatrixModal(false)}
                className="px-4 py-2 rounded-xl bg-brand-maroon text-white text-xs font-bold hover:bg-brand-darkMaroon"
              >
                Close Comparison
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
