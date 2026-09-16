import type { Metadata } from "next";
import { Suspense } from "react";
import { FolderOpen } from "lucide-react";
import { getLiveStats, getPublishedProjects } from "@/lib/public-data";
import { Container, CtaLink, PageHero, PublicEmpty } from "@/components/public/primitives";
import { ProjectGrid, ProjectsExplorer } from "@/components/public/ProjectsExplorer";
import { Reveal } from "@/components/public/Reveal";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "Fellow Projects",
  description: "Field projects by MP LEAD fellows — policy research carried out in districts across India, from question to recommendation.",
  alternates: { canonical: "/projects" },
};

export default async function ProjectsPage() {
  const [projects, stats] = await Promise.all([getPublishedProjects(100), getLiveStats()]);
  const categories = new Set(projects.map((p) => p.category)).size;

  const figures = [
    { label: "Published case studies", value: projects.length },
    { label: "Policy areas", value: categories },
    ...(stats ? [{ label: "Completed research outputs", value: stats.research_outputs }] : []),
  ];

  return (
    <>
      <PageHero
        eyebrow="Fellow projects"
        title={
          <>
            Research that starts <em className="text-gold-bright">in the district.</em>
          </>
        }
        lead="Every fellow carries one question from the classroom to the field — interviews, site visits and data — and returns with findings a public office can act on. These are the projects cleared for publication."
        image="/images/mplead-fellows-listening.jpg"
      >
        <dl className="grid max-w-2xl grid-cols-2 gap-x-8 gap-y-5 sm:grid-cols-3">
          {figures.map((f) => (
            <div key={f.label} className="border-l border-gold-bright/40 pl-4">
              <dt className="text-[11px] font-bold tracking-[0.16em] text-paper/55 uppercase">{f.label}</dt>
              <dd className="serif mt-1 text-[40px] leading-none text-paper tabular">{f.value}</dd>
            </div>
          ))}
        </dl>
      </PageHero>

      <section className="py-14 md:py-20">
        <Container>
          {projects.length === 0 ? (
            <PublicEmpty
              title="Case studies are on their way"
              icon={<FolderOpen />}
              action={<CtaLink href="/fellows" variant="ink">Meet the cohort</CtaLink>}
            >
              Projects are published here once the fellow and their mentor have signed off the final report.
            </PublicEmpty>
          ) : (
            <Suspense fallback={<ProjectGrid projects={projects} />}>
              <ProjectsExplorer projects={projects} />
            </Suspense>
          )}
        </Container>
      </section>

      <section className="border-t border-line bg-paper-dim py-14 md:py-20">
        <Container>
          <Reveal className="grid items-center gap-8 md:grid-cols-[1fr_auto]">
            <div>
              <p className="eyebrow mb-3 text-gold">From question to recommendation</p>
              <h2 className="display max-w-2xl text-[clamp(28px,3.8vw,48px)]">Bring a question you want answered on the ground.</h2>
              <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-ink-soft">
                Fellows choose their focus area when they apply, then refine it with a mentor before field engagement begins.
              </p>
            </div>
            <CtaLink href="/apply" variant="ink">
              Apply to the fellowship
            </CtaLink>
          </Reveal>
        </Container>
      </section>
    </>
  );
}
