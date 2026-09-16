"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowUp, Loader2, MessageCircle, X } from "lucide-react";
import { Chakra } from "./brand";

type Msg = { role: "user" | "assistant"; content: string; links?: { label: string; href: string }[] };

const START: Msg = {
  role: "assistant",
  content: "Namaste! I'm the MP LEAD assistant. Ask me anything about the fellowship — applying, eligibility, the programme or certificates.",
};
const STARTERS = ["How do I apply?", "Who can apply?", "What happens during the fellowship?", "How do I track my application?"];

/** Floating help assistant for the public site. */
export function Assistant() {
  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState<Msg[]>([START]);
  const [suggestions, setSuggestions] = useState<string[]>(STARTERS);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const list = useRef<HTMLDivElement>(null);
  const field = useRef<HTMLInputElement>(null);

  useEffect(() => {
    list.current?.scrollTo({ top: list.current.scrollHeight, behavior: "smooth" });
  }, [msgs, busy]);

  useEffect(() => {
    if (open) setTimeout(() => field.current?.focus(), 250);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  async function ask(text: string) {
    const q = text.trim();
    if (!q || busy) return;
    const next = [...msgs, { role: "user" as const, content: q }];
    setMsgs(next);
    setInput("");
    setBusy(true);
    try {
      const res = await fetch("/api/assistant", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ messages: next.slice(1).map(({ role, content }) => ({ role, content })) }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Something went wrong");
      setMsgs((m) => [...m, { role: "assistant", content: data.text, links: data.links }]);
      setSuggestions(data.suggestions ?? []);
    } catch (e) {
      setMsgs((m) => [...m, { role: "assistant", content: e instanceof Error ? e.message : "I couldn't answer just now. Please try again." }]);
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <motion.button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-label={open ? "Close the MP LEAD assistant" : "Ask the MP LEAD assistant"}
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ delay: 1.6, type: "spring", stiffness: 260, damping: 20 }}
        className="fixed right-4 bottom-4 z-[70] flex items-center gap-2.5 rounded-full bg-lok py-3 pr-5 pl-3.5 text-[14px] font-bold text-paper shadow-[0_18px_40px_-12px_rgba(12,21,18,0.6)] transition-colors hover:bg-[#185843] sm:right-6 sm:bottom-6"
      >
        <span className="relative grid size-8 place-items-center rounded-full bg-paper/15">
          {open ? <X className="size-4" /> : <MessageCircle className="size-4" />}
          {!open && <span className="absolute -top-0.5 -right-0.5 size-2.5 animate-pulse rounded-full bg-gold-bright" />}
        </span>
        <span className="hidden sm:inline">{open ? "Close" : "Ask MP LEAD"}</span>
      </motion.button>

      <AnimatePresence>
        {open && (
          <motion.div
            role="dialog"
            aria-label="MP LEAD assistant"
            initial={{ opacity: 0, y: 24, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.97 }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            data-lenis-prevent
            className="fixed inset-x-3 top-20 bottom-24 z-[70] flex flex-col overflow-hidden rounded-[26px] border border-chamber-line bg-paper shadow-[0_40px_100px_-30px_rgba(12,21,18,0.6)] sm:inset-auto sm:right-6 sm:bottom-24 sm:h-[600px] sm:max-h-[calc(100vh-140px)] sm:w-[400px]"
          >
            <div className="chamber-pattern flex items-center gap-3 bg-chamber px-5 py-4 text-paper">
              <Chakra className="size-9 text-gold-bright" />
              <div className="min-w-0 flex-1">
                <p className="serif text-[19px] leading-tight">MP LEAD Assistant</p>
                <p className="text-[12px] text-paper/60">Answers from the programme office&apos;s published information</p>
              </div>
              <button onClick={() => setOpen(false)} aria-label="Close" className="rounded-full p-1.5 text-paper/70 hover:bg-paper/10 hover:text-paper">
                <X className="size-5" />
              </button>
            </div>

            <div ref={list} className="flex flex-1 flex-col gap-3 overflow-y-auto px-4 py-5">
              {msgs.map((m, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={m.role === "user" ? "ml-auto max-w-[85%]" : "mr-auto max-w-[90%]"}
                >
                  <div className={`rounded-2xl px-4 py-2.5 text-[14.5px] leading-relaxed ${m.role === "user" ? "rounded-br-md bg-ink text-paper" : "rounded-bl-md border border-line bg-card text-ink"}`}>
                    {m.content}
                  </div>
                  {m.links && m.links.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {m.links.map((l) => (
                        <Link key={l.href} href={l.href} onClick={() => setOpen(false)} className="rounded-full bg-gold-soft px-3 py-1 text-[12.5px] font-semibold text-[#7a561b] hover:bg-gold-bright hover:text-ink">
                          {l.label} →
                        </Link>
                      ))}
                    </div>
                  )}
                </motion.div>
              ))}
              {busy && (
                <div className="mr-auto flex items-center gap-2 rounded-2xl rounded-bl-md border border-line bg-card px-4 py-3 text-[13px] text-ink-soft">
                  <Loader2 className="size-3.5 animate-spin" /> Thinking…
                </div>
              )}
            </div>

            {suggestions.length > 0 && !busy && (
              <div className="flex gap-1.5 overflow-x-auto px-4 pb-2 [scrollbar-width:none]">
                {suggestions.map((s) => (
                  <button key={s} onClick={() => ask(s)} className="shrink-0 rounded-full border border-line bg-card px-3 py-1.5 text-[12.5px] font-semibold text-ink-soft hover:border-lok hover:text-lok">
                    {s}
                  </button>
                ))}
              </div>
            )}

            <form
              onSubmit={(e) => {
                e.preventDefault();
                ask(input);
              }}
              className="flex items-center gap-2 border-t border-line bg-card p-3"
            >
              <label htmlFor="assistant-input" className="sr-only">Your question</label>
              <input
                id="assistant-input"
                ref={field}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                maxLength={500}
                placeholder="Ask about the fellowship…"
                className="h-11 min-w-0 flex-1 rounded-full border border-line bg-paper px-4 text-[14.5px] outline-none focus:border-lok"
              />
              <button disabled={!input.trim() || busy} aria-label="Send" className="grid size-11 shrink-0 place-items-center rounded-full bg-lok text-paper transition-opacity disabled:opacity-40">
                <ArrowUp className="size-5" />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
