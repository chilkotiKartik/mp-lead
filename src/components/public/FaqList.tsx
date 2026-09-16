import { Plus } from "lucide-react";
import { Markdown } from "./Markdown";

export type FaqItem = { id: string; question: string; answer: string; category: string };

/**
 * FAQ accordion built on native <details>/<summary>: keyboard and screen-reader
 * accessible, works without JavaScript, and animates open where supported.
 * Items within a group behave as an exclusive accordion.
 */
export function FaqList({ items, group }: { items: FaqItem[]; group: string }) {
  return (
    <div className="faq-list divide-y divide-line border-y border-line">
      <style>{`
        .faq-list { interpolate-size: allow-keywords; }
        .faq-list details::details-content { block-size: 0; overflow: clip; transition: block-size .4s cubic-bezier(.16,1,.3,1), content-visibility .4s allow-discrete; }
        .faq-list details[open]::details-content { block-size: auto; }
        @media (prefers-reduced-motion: reduce) { .faq-list details::details-content { transition: none; } }
      `}</style>
      {items.map((f) => (
        <details key={f.id} name={`faq-${group}`} className="group">
          <summary className="flex cursor-pointer list-none items-start justify-between gap-6 py-5 text-left outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-4 focus-visible:ring-offset-paper [&::-webkit-details-marker]:hidden">
            <span className="serif text-[19px] leading-snug font-[450] text-ink md:text-[21px]">{f.question}</span>
            <span className="mt-0.5 grid size-8 shrink-0 place-items-center rounded-full border border-line bg-card text-ink transition-[transform,background-color,color] duration-300 group-open:rotate-45 group-open:bg-ink group-open:text-paper">
              <Plus className="size-4" aria-hidden />
            </span>
          </summary>
          <div className="pr-4 pb-6 md:pr-14">
            <Markdown className="text-[15.5px] text-ink-soft [&_p]:leading-relaxed">{f.answer}</Markdown>
          </div>
        </details>
      ))}
    </div>
  );
}
