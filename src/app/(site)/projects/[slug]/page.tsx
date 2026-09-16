import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { ArrowLeft, CalendarDays, MapPin, Tag as TagIcon, Users } from "lucide-react";
import { getProjectBySlug, getPublishedProjects } from "@/lib/public-data";
import { SITE_URL } from "@/lib/site";
import { fmtDate, STATUS } from "@/lib/format";
import { Container, CtaLink, JsonLd, Tag, ChamberRule, isOptimisable } from "@/components/public/primitives";
import { ProjectCard, parseMetrics } from "@/components/public/cards";
import { Markdown } from "@/components/public/Markdown";
import { Reveal } from "@/components/public/Reveal";
import { ShareLinks } from "@/components/public/ShareLinks";

export const revalidate = 300;

export async function generateMetadata({ params }: PageProps<"/projects/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const project = await getProjectBySlug(slug);
  if (!project) return { title: "Project not found" };
  const description = project.summary ?? `${project.title} — an MP LEAD fellow project in ${project.category}.`;
  return {
    title: project.title,
    description,
    alternates: { canonical: `/projects/${project.slug}` },
    openGraph: { title: project.title, description, type: "article", images: project.cover_url ? [project.cover_url] : undefined },
  };
}

export default async function ProjectPage({ params }: PageProps<"/projects/[slug]">) {
  const { slug } = await params;
  const [project, all] = await Promise.all([getProjectBySlug(slug), getPublishedProjects(100)]);
  if (!project) notFound();

  const metrics = parseMetrics(project.metrics);
  const place = [project.district, project.state].filter(Boolean).join(", ");
  const related = [
    ...all.filter((p) => p.id !== project.id && p.category === project.category),
    ...all.filter((p) => p.id !== project.id && p.category !== project.category),
  ].slice(0, 3);
  const url = `${SITE_URL}/projects/${project.slug}`;
  const cover = project.cover_url || "/media/parliament-poster.jpg";
  const status = STATUS.project[project.status];

  const facts = [
    { icon: <TagIcon />, label: "Policy area", value: project.category },
    ...(place ? [{ icon: <MapPin />, label: "Location", value: place }] : []),
    ...(project.batch ? [{ icon: <Users />, label: "Cohort", value: project.batch.name }] : []),
    ...(project.published_at ? [{ icon: <CalendarDays />, label: "Published", value: fmtDate(project.published_at) }] : []),
  ];

  const sections = [
    { id: "methodology", title: "Methodology", body: project.methodology },
    { id: "outcomes", title: "Outcomes", body: project.outcomes },
  ].filter((s): s is { id: string; title: string; body: string } => !!s.body && s.body.trim().length > 0);

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "CreativeWork",
          name: project.title,
          about: project.category,
          abstract: project.summary ?? undefined,
          url,
          image: cover.startsWith("/") ? `${SITE_URL}${cover}` : cover,
          datePublished: project.published_at ?? undefined,
          locationCreated: place || undefined,
          publisher: { "@type": "Organization", name: "MP LEAD Fellowship", url: SITE_URL },
        }}
      />

      <section className="relative isolate overflow-hidden bg-chamber text-paper">
        <Image src={cover} unoptimized={!isOptimisable(cover)} alt="" fill priority sizes="100vw" className="-z-20 object-cover opacity-40" />
        <div aria-hidden className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgba(12,21,18,0.5),rgba(12,21,18,0.85)_60%,#0c1512)]" />
        <Container className="pt-32 pb-12 md:pt-40 md:pb-16">
          <Link href="/projects" className="mb-8 inline-flex items-center gap-2 text-[13px] font-semibold text-paper/70 transition-colors hover:text-paper">
            <ArrowLeft className="size-4" aria-hidden /> All projects
          </Link>
          <div className="mb-5 flex flex-wrap items-center gap-2">
            <Tag tone="gold">{project.category}</Tag>
            {status && project.status === "completed" && <Tag tone="lok">{status.label}</Tag>}
          </div>
          <h1 className="display max-w-4xl text-[clamp(38px,6vw,80px)]">{project.title}</h1>
          {project.summary && <p className="mt-6 max-w-2xl text-[17px] leading-relaxed text-paper/70">{project.summary}</p>}
          {metrics.length > 0 && (
            <dl className="mt-10 grid max-w-3xl grid-cols-2 gap-x-8 gap-y-6 border-t border-chamber-line pt-8 sm:grid-cols-4">
              {metrics.map((m) => (
                <div key={m.label}>
                  <dt className="text-[11px] font-bold tracking-[0.16em] text-paper/55 uppercase">{m.label}</dt>
                  <dd className="serif mt-1 text-[clamp(34px,4vw,48px)] leading-none text-gold-bright tabular">{m.value}</dd>
                </div>
              ))}
            </dl>
          )}
        </Container>
        <ChamberRule />
      </section>

      <section className="py-14 md:py-20">
        <Container className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_320px] lg:gap-16">
          <div className="min-w-0">
            {project.objectives.length > 0 && (
              <Reveal as="section" className="mb-14">
                <h2 className="eyebrow mb-5 text-gold">Objectives</h2>
                <ol className="space-y-4">
                  {project.objectives.map((o, i) => (
                    <li key={i} className="flex gap-4 border-b border-line pb-4 last:border-0">
                      <span className="serif w-8 shrink-0 text-[26px] leading-none text-gold tabular">{String(i + 1).padStart(2, "0")}</span>
                      <span className="text-[16.5px] leading-relaxed text-ink">{o}</span>
                    </li>
                  ))}
                </ol>
              </Reveal>
            )}

            {sections.map((s) => (
                <Reveal as="section" key={s.id} className="mb-14 last:mb-0">
                  <h2 className="display mb-5 text-[clamp(28px,3.2vw,40px)]">{s.title}</h2>
                  <Markdown>{s.body}</Markdown>
                </Reveal>
              ))}

            {sections.length === 0 && project.objectives.length === 0 && (
              <p className="text-[15.5px] text-ink-soft">The full write-up for this project is being prepared for publication.</p>
            )}
          </div>

          <aside className="lg:sticky lg:top-28 lg:self-start">
            <div className="rounded-2xl border border-line bg-card p-6">
              <h2 className="eyebrow mb-5 text-ink-mute">Project file</h2>
              <dl className="space-y-4">
                {facts.map((f) => (
                  <div key={f.label} className="flex gap-3">
                    <span className="mt-0.5 grid size-8 shrink-0 place-items-center rounded-lg bg-lok-soft text-lok [&_svg]:size-4">{f.icon}</span>
                    <div className="min-w-0">
                      <dt className="text-[11px] font-bold tracking-[0.12em] text-ink-mute uppercase">{f.label}</dt>
                      <dd className="text-[14.5px] font-semibold break-words text-ink">{f.value}</dd>
                    </div>
                  </div>
                ))}
              </dl>
              <div className="mt-6 border-t border-line pt-5">
                <ShareLinks url={url} title={project.title} />
              </div>
            </div>
            <div className="mt-4 rounded-2xl bg-chamber p-6 text-paper">
              <p className="serif text-[21px] leading-snug">Work on questions like this one.</p>
              <p className="mt-2 text-[13.5px] leading-relaxed text-paper/60">Fellows pick a focus area when they apply and shape it with a mentor.</p>
              <CtaLink href="/apply" className="mt-5 h-11 w-full">
                Apply now
              </CtaLink>
            </div>
          </aside>
        </Container>
      </section>

      {related.length > 0 && (
        <section className="border-t border-line bg-paper-dim py-14 md:py-20">
          <Container>
            <div className="mb-8 flex items-end justify-between gap-4">
              <h2 className="display text-[clamp(28px,3.6vw,44px)]">More fellow projects</h2>
              <Link href="/projects" className="shrink-0 text-[14px] font-semibold text-lok underline-offset-4 hover:underline">
                View all
              </Link>
            </div>
            <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((p) => (
                <li key={p.id}>
                  <ProjectCard project={p} />
                </li>
              ))}
            </ul>
          </Container>
        </section>
      )}
    </>
  );
}
