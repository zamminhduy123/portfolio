import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUp, ChevronDown, ChevronUp, MessageSquare, RotateCw, Terminal, X } from "lucide-react";
import { useAgentChat } from "@/hooks/useAgentChat";

const EASE = [0.22, 1, 0.36, 1] as const;

export function CornerChat() {
  const [open, setOpen] = useState(false);
  const [pipelineOpen, setPipelineOpen] = useState(false);
  const [archOpen, setArchOpen] = useState(false);
  const [archScale, setArchScale] = useState(1);
  const [inJourney, setInJourney] = useState(false);

  // On phones the button stays out of the way while a scroll story plays
  useEffect(() => {
    const check = () => {
      setInJourney(
        ["journey", "how-i-work"].some((id) => {
          const box = document.getElementById(id)?.getBoundingClientRect();
          return !!box && box.top < window.innerHeight * 0.5 && box.bottom > window.innerHeight * 0.9;
        }),
      );
    };
    check();
    window.addEventListener("scroll", check, { passive: true });
    return () => window.removeEventListener("scroll", check);
  }, []);

  const {
    messages,
    input,
    setInput,
    sendMessage,
    retryConnection,
    agentState,
    processHistory,
    isFlowing,
  } = useAgentChat();

  const messageContainerRef = useRef<HTMLDivElement | null>(null);
  const pipelineContainerRef = useRef<HTMLDivElement | null>(null);

  const visibleMessages = messages.filter((m) => m.role !== "pipeline");
  const pipelineMessages = messages.filter((m) => m.role === "pipeline");
  const stepCount =
    pipelineMessages.reduce((acc, m) => acc + (m.steps?.length ?? 0), 0) +
    processHistory.length;

  useEffect(() => {
    if (!open) return;
    if (messageContainerRef.current) {
      messageContainerRef.current.scrollTop = messageContainerRef.current.scrollHeight;
    }
  }, [open, visibleMessages.length, isFlowing]);

  useEffect(() => {
    if (!pipelineOpen) return;
    if (pipelineContainerRef.current) {
      pipelineContainerRef.current.scrollTop = pipelineContainerRef.current.scrollHeight;
    }
  }, [pipelineOpen, processHistory.length, pipelineMessages.length]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (archOpen) setArchOpen(false);
      else if (open) setOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [archOpen, open]);

  useEffect(() => {
    if (!archOpen) return;
    const updateScale = () => {
      setArchScale(Math.min((window.innerWidth * 0.86) / 1400, (window.innerHeight * 0.84) / 1150, 1));
    };
    updateScale();
    window.addEventListener("resize", updateScale);
    return () => window.removeEventListener("resize", updateScale);
  }, [archOpen]);

  const handleSend = () => {
    if (isFlowing || !input.trim()) return;
    sendMessage();
  };

  return (
    <>
      <div data-corner
        className={`fixed bottom-5 right-5 z-50 flex-col items-end gap-3 ${inJourney && !open ? "hidden md:flex" : "flex"}`}>
        <AnimatePresence>
          {open && (
            <motion.section
              aria-label="Portfolio assistant chat"
              initial={{ opacity: 0, y: 12, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.98 }}
              transition={{ duration: 0.22, ease: EASE }}
              className="w-[min(390px,calc(100vw-2.5rem))] h-[min(540px,calc(100vh-6rem))] rounded-[1.75rem] bg-white shadow-[0_24px_70px_-16px_rgba(20,28,50,0.35)] ring-1 ring-black/[0.06] flex flex-col overflow-hidden"
            >
              {/* Header */}
              <div className="bg-white text-[#0B0B0C] border-b border-black/[0.07] pl-5 pr-3 py-3 flex items-center justify-between gap-2 shrink-0">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-8 h-8 rounded-full overflow-hidden shrink-0 bg-[#F4F5F7]">
                    <img src="/robot.webp" alt="Assistant" className="w-full h-full object-cover" />
                  </div>
                  <span className="text-[15px] font-semibold truncate">Ask Duy’s AI</span>
                  <span
                    className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                      agentState === "offline" ? "bg-[#E11D48]" : "bg-emerald-400"
                    }`}
                    title={agentState === "offline" ? "Offline" : "Connected"}
                  />
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => setArchOpen(true)}
                    className="h-8 px-3 text-xs font-medium bg-[#F2F2F4] hover:bg-[#E8E8EB] rounded-full transition-colors cursor-pointer"
                  >
                    How it works
                  </button>
                  <button
                    type="button"
                    onClick={() => setOpen(false)}
                    aria-label="Close chat"
                    className="w-8 h-8 inline-flex items-center justify-center text-black/60 hover:text-black rounded-full hover:bg-black/[0.05] transition-colors cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Messages */}
              <div
                ref={messageContainerRef}
                className="flex-1 overflow-y-auto p-4 flex flex-col gap-2.5 bg-white"
              >
                {visibleMessages.map((msg, idx) => (
                  <div
                    key={idx}
                    className={`w-full flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
                  >
                    <div
                      className={`max-w-[85%] px-4 py-2.5 text-[14px] leading-relaxed ${
                        msg.role === "user"
                          ? "bg-[#0A66FF] text-white rounded-[1.25rem] rounded-br-md"
                          : "bg-[#F0F2F5] text-black/85 rounded-[1.25rem] rounded-bl-md"
                      }`}
                    >
                      {msg.content}
                    </div>
                  </div>
                ))}

                {isFlowing && (
                  <div className="w-full flex justify-start">
                    <div className="bg-[#F0F2F5] px-4 py-2.5 rounded-[1.25rem] rounded-bl-md text-[14px] text-black/55">
                      Thinking...
                    </div>
                  </div>
                )}
              </div>

              {/* Collapsible Pipeline Trace */}
              <div className="border-t border-black/10 bg-white shrink-0">
                <button
                  type="button"
                  onClick={() => setPipelineOpen((v) => !v)}
                  className="w-full px-4 py-2 flex items-center justify-between text-xs text-black/60 hover:text-black hover:bg-black/[0.02] transition-colors cursor-pointer"
                >
                  <span className="flex items-center gap-2">
                    <Terminal className="w-3.5 h-3.5" />
                    What it’s doing
                    {stepCount > 0 && (
                      <span className="text-black/40 tabular-nums">({stepCount})</span>
                    )}
                  </span>
                  {pipelineOpen ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronUp className="w-3.5 h-3.5" />}
                </button>

                <AnimatePresence initial={false}>
                  {pipelineOpen && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 120 }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.18, ease: EASE }}
                      className="overflow-hidden"
                    >
                      <div
                        ref={pipelineContainerRef}
                        className="h-[120px] bg-[#111113] text-emerald-400 px-3 py-2 font-mono text-[10px] overflow-y-auto space-y-1"
                      >
                        {pipelineMessages.map((msg, idx) => (
                          <div key={idx} className="space-y-0.5">
                            {msg.steps ? (
                              msg.steps.map((step, i) => (
                                <div key={i} className="flex items-start gap-1.5 leading-snug">
                                  <span className="text-emerald-600 shrink-0">&gt;</span>
                                  <span>{step}</span>
                                </div>
                              ))
                            ) : (
                              <div className="text-white/50">{msg.content}</div>
                            )}
                          </div>
                        ))}
                        {processHistory.map((step, i) => (
                          <div key={`live-${i}`} className="flex items-start gap-1.5 leading-snug">
                            <span className="text-emerald-600 shrink-0">&gt;</span>
                            <span>{step}</span>
                          </div>
                        ))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Input */}
              <div className="p-3 border-t border-black/10 bg-white shrink-0">
                <div
                  className={`rounded-full pl-4 pr-1.5 py-1.5 flex items-center gap-2 border transition-colors ${
                    agentState === "offline"
                      ? "bg-red-50/70 border-red-200"
                      : "bg-[#F4F5F7] border-transparent focus-within:border-[#0A66FF]"
                  }`}
                >
                  <input
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    disabled={agentState === "offline"}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && !e.shiftKey) {
                        e.preventDefault();
                        handleSend();
                      }
                    }}
                    placeholder={agentState === "offline" ? "Agent offline" : "Ask about projects or research"}
                    className="flex-1 min-w-0 bg-transparent text-[14px] text-black outline-none placeholder:text-black/40 disabled:cursor-not-allowed"
                  />
                  {agentState === "offline" ? (
                    <button
                      type="button"
                      onClick={retryConnection}
                      aria-label="Retry connection"
                      className="inline-flex items-center gap-1 h-8 px-3 rounded-full bg-[#0B0B0C] text-white text-xs font-medium hover:bg-black/85 transition-colors shrink-0 cursor-pointer"
                    >
                      <RotateCw className="w-3 h-3" />
                      Retry
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={handleSend}
                      disabled={!input.trim() || isFlowing}
                      aria-label="Send message"
                      className="w-8 h-8 inline-flex items-center justify-center rounded-full bg-[#0A66FF] text-white hover:bg-[#0052D9] transition-colors shrink-0 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
                <p className="mt-2 px-1 text-xs text-black/55 text-center">
                  Runs on Gemma 4, wiki style, with no vector database
                </p>
              </div>
            </motion.section>
          )}
        </AnimatePresence>

        {/* Launcher */}
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-label={open ? "Close AI assistant" : "Open AI assistant"}
          title="Ask my AI about me"
          className="relative w-12 h-12 rounded-full bg-[#0B0B0C] text-white shadow-[0_10px_30px_-8px_rgba(20,28,50,0.45)] hover:bg-[#26272B] active:scale-[0.96] transition-[background-color,transform] flex items-center justify-center cursor-pointer"
        >
          {open ? (
            <X className="w-5 h-5" />
          ) : (
            <>
              <MessageSquare className="w-5 h-5" />
              <span
                className={`absolute right-0 top-0 w-3 h-3 rounded-full border-2 border-white ${
                  agentState === "offline" ? "bg-[#E11D48]" : "bg-[#1FA97A]"
                }`}
              />
            </>
          )}
        </button>
      </div>

      {/* Architecture React Modal */}
      <AnimatePresence>
        {archOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={() => setArchOpen(false)}
            className="fixed inset-0 z-[120] bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.2, ease: EASE }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-[88vw] h-[86vh] rounded-2xl bg-[#020617] border border-white/10 overflow-hidden flex items-center justify-center"
            >
              <button
                type="button"
                onClick={() => setArchOpen(false)}
                aria-label="Close architecture viewer"
                className="absolute top-3 right-3 z-10 p-2 rounded-lg bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
              <iframe
                src="/backend.html"
                title="Agent backend architecture"
                style={{
                  width: "1400px",
                  height: "1150px",
                  transform: `scale(${archScale})`,
                  transformOrigin: "center",
                  border: "none",
                }}
                className="shrink-0"
              />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
