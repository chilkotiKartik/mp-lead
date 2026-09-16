import ReactMarkdown, { type Components } from "react-markdown";
import { cn } from "@/lib/utils";

const components: Components = {
  a: ({ href, children, ...rest }) => {
    const external = !!href && /^https?:\/\//.test(href);
    return (
      <a href={href} {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})} {...rest}>
        {children}
      </a>
    );
  },
  img: ({ src, alt }) =>
    typeof src === "string" && src ? (
      <figure className="my-8">
        {/* eslint-disable-next-line @next/next/no-img-element -- CMS images have unknown dimensions */}
        <img src={src} alt={alt ?? ""} loading="lazy" className="w-full rounded-xl" />
        {alt && <figcaption className="mt-2 text-[13px] text-ink-mute">{alt}</figcaption>}
      </figure>
    ) : null,
  // One h1 per page: demote headings authored as h1.
  h1: ({ children }) => <h2>{children}</h2>,
};

/** Renders CMS markdown (raw HTML is ignored) into the editorial prose style. */
export function Markdown({ children, className }: { children: string; className?: string }) {
  return (
    <div className={cn("prose-mp", className)}>
      <ReactMarkdown components={components} skipHtml>
        {children}
      </ReactMarkdown>
    </div>
  );
}
