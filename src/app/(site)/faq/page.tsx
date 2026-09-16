import type { Metadata } from "next";
import { getFaqs } from "@/lib/public-data";
import { Container, CtaLink, JsonLd, PageHero, PublicEmpty } from "@/components/public/primitives";
import { FaqList } from "@/components/public/FaqList";

export const revalidate = 300;
export const metadata: Metadata = { title: "Frequently asked questions", description: "Eligibility, selection, the programme and certificates." };

export default async function FaqPage() {
  const faqs = await getFaqs();
  const groups = [...new Set(faqs.map((f) => f.category))];
  return (
    <>
      <JsonLd data={{ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.question, acceptedAnswer: { "@type": "Answer", text: f.answer } })) }} />
      <PageHero size="sm" eyebrow="FAQ" hindi="सामान्य प्रश्न" title={<>Questions, <em className="text-gold-bright">answered.</em></>} lead="Eligibility, selection, what the two months look like, and what you leave with." />
      <Container className="py-14 md:py-20">
        {faqs.length === 0 ? (
          <PublicEmpty title="No questions published yet">The programme office is preparing this page.</PublicEmpty>
        ) : (
          <div className="grid gap-14 lg:grid-cols-[220px_1fr]">
            <nav className="hidden lg:block" aria-label="FAQ sections">
              <ul className="sticky top-28 flex flex-col gap-2">
                {groups.map((g) => (
                  <li key={g}><a href={`#${g.toLowerCase()}`} className="text-[15px] font-semibold text-ink-soft hover:text-ink">{g}</a></li>
                ))}
              </ul>
            </nav>
            <div className="flex flex-col gap-14">
              {groups.map((g) => (
                <section key={g} id={g.toLowerCase()} className="scroll-mt-28">
                  <h2 className="eyebrow mb-4 text-gold">{g}</h2>
                  <FaqList group={g} items={faqs.filter((f) => f.category === g)} />
                </section>
              ))}
              <div className="flex flex-wrap items-center justify-between gap-4 rounded-[22px] bg-paper-dim p-7">
                <p className="serif text-[22px]">Still have a question?</p>
                <CtaLink href="/contact" variant="ink">Contact the office</CtaLink>
              </div>
            </div>
          </div>
        )}
      </Container>
    </>
  );
}
