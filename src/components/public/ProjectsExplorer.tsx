"use client";

import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { FolderSearch } from "lucide-react";
import { ProjectCard, type ProjectCardData } from "./cards";
import { FilterChips, SearchField, matches, useQueryState } from "./filters";

export function ProjectGrid({ projects }: { projects: ProjectCardData[] }) {
  return (
    <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {projects.map((p, i) => (
        <li key={p.id}>
          <ProjectCard project={p} priority={i < 3} />
        </li>
      ))}
    </ul>
  );
}

/** Filterable grid of published projects (category chips + search, synced to ?category=&q=). */
export function ProjectsExplorer({ projects }: { projects: ProjectCardData[] }) {
  const [params, setParam] = useQueryState();
  const category = params.get("category") ?? "";
  const [q, setQ] = useState(params.get("q") ?? "");

  useEffect(() => {
    const t = setTimeout(() => setParam("q", q.trim() || null), 250);
    return () => clearTimeout(t);
  }, [q, setParam]);

  const counts = useMemo(() => {
    const c: Record<string, number> = {};
    for (const p of projects) c[p.category] = (c[p.category] ?? 0) + 1;
    return c;
  }, [projects]);
  const categories = useMemo(() => Object.keys(counts).sort(), [counts]);

  const shown = projects.filter(
    (p) => (!category || p.category === category) && matches(q, p.title, p.summary, p.category, p.state, p.district),
  );

  return (
    <div>
      <div className="mb-8 flex flex-col gap-4 border-b border-line pb-6 lg:flex-row lg:items-center lg:justify-between">
        <FilterChips label="Filter by category" options={categories} value={category} onChange={(v) => setParam("category", v || null)} counts={counts} allLabel="All projects" />
        <SearchField value={q} onChange={setQ} placeholder="Search projects, states…" />
      </div>
      <p className="sr-only" aria-live="polite">
        {shown.length} {shown.length === 1 ? "project" : "projects"} shown
      </p>
      {shown.length === 0 ? (
        <div className="flex flex-col items-center rounded-2xl border border-dashed border-line px-6 py-14 text-center">
          <FolderSearch className="mb-3 size-6 text-gold" aria-hidden />
          <p className="serif text-[22px] text-ink">No projects match that search.</p>
          <button
            type="button"
            onClick={() => {
              setQ("");
              setParam("category", null);
            }}
            className="mt-4 text-[14px] font-semibold text-lok underline-offset-4 hover:underline"
          >
            Clear filters
          </button>
        </div>
      ) : (
        <motion.ul layout className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <AnimatePresence initial={false} mode="popLayout">
            {shown.map((p, i) => (
              <motion.li
                key={p.id}
                layout
                initial={{ opacity: 0, scale: 0.97 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.97 }}
                transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
              >
                <ProjectCard project={p} priority={i < 3} />
              </motion.li>
            ))}
          </AnimatePresence>
        </motion.ul>
      )}
    </div>
  );
}
