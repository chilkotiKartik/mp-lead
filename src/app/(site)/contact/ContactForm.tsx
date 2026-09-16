"use client";

import { useActionState, useEffect, useRef } from "react";
import { Loader2, Send } from "lucide-react";
import { toast } from "sonner";
import { sendContactMessage } from "./actions";
import { PUBLIC_CONTROL } from "@/components/public/form-controls";
import { cn } from "@/lib/utils";

export function ContactForm() {
  const [state, action, pending] = useActionState(sendContactMessage, { ok: false });
  const form = useRef<HTMLFormElement>(null);
  const fe = state.fieldErrors ?? {};
  useEffect(() => {
    if (!state.at) return;
    if (state.ok) {
      toast.success(state.message);
      form.current?.reset();
    } else if (state.error) toast.error(state.error);
  }, [state]);

  const err = (k: string) => (fe[k] ? <p className="mt-1.5 text-[12.5px] font-semibold text-bad">{fe[k]}</p> : null);
  return (
    <form ref={form} action={action} className="grid gap-5 rounded-[26px] border border-line bg-card p-6 md:grid-cols-2 md:p-9">
      <div>
        <label htmlFor="c-name" className="text-[13.5px] font-semibold">Name</label>
        <input id="c-name" name="name" required autoComplete="name" className={cn(PUBLIC_CONTROL, "mt-2 h-12")} aria-invalid={fe.name ? true : undefined} />
        {err("name")}
      </div>
      <div>
        <label htmlFor="c-email" className="text-[13.5px] font-semibold">Email</label>
        <input id="c-email" name="email" type="email" required autoComplete="email" className={cn(PUBLIC_CONTROL, "mt-2 h-12")} aria-invalid={fe.email ? true : undefined} />
        {err("email")}
      </div>
      <div className="md:col-span-2">
        <label htmlFor="c-topic" className="text-[13.5px] font-semibold">Topic</label>
        <select id="c-topic" name="topic" className={cn(PUBLIC_CONTROL, "mt-2 h-12")}>
          {["General", "Applications", "Partnerships", "Media", "Alumni"].map((t) => <option key={t}>{t}</option>)}
        </select>
      </div>
      <div className="md:col-span-2">
        <label htmlFor="c-message" className="text-[13.5px] font-semibold">Message</label>
        <textarea id="c-message" name="message" required rows={6} className={cn(PUBLIC_CONTROL, "mt-2 py-3 leading-relaxed")} aria-invalid={fe.message ? true : undefined} />
        {err("message")}
      </div>
      <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
      <div className="flex items-center justify-between gap-4 md:col-span-2">
        <p className="text-[12.5px] text-ink-mute">We reply within two working days.</p>
        <button disabled={pending} className="inline-flex h-12 items-center gap-2 rounded-full bg-ink px-7 text-[14.5px] font-bold text-paper transition-colors hover:bg-lok disabled:opacity-60">
          {pending ? <Loader2 className="size-4 animate-spin" /> : <Send className="size-4" />} Send message
        </button>
      </div>
    </form>
  );
}
