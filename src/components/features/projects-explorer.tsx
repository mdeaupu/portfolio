"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  GitFork,
  LayoutGrid,
  List,
  Search,
  Star,
} from "lucide-react";
import { ProjectCard } from "./project-card";
import { GithubSummary } from "./github-summary";
import {
  formatProjectCategory,
  formatProjectStatus,
} from "@/lib/format";
import { getDisplaySummary, normalizeLanguage } from "@/lib/project-display";
import { cn } from "@/lib/utils";

type Project = {
  id: string;
  slug: string;
  title: string;
  subtitle: string | null;
  description: string;
  imageUrl: string | null;
  techStack: string[];
  category: string;
  status: string;
  isFeatured: boolean;
  githubDescription: string | null;
  githubPrimaryLanguage: string | null;
  githubStars: number | null;
  githubForks: number | null;
  githubFullName: string | null;
};

interface ProjectsExplorerProps {
  projects: Project[];
  githubStats: {
    syncedReposCount: number;
    totalStars: number;
    totalForks: number;
    topLanguages: string[];
    lastSyncedAt: Date | null;
  };
}

type ViewMode = "grid" | "list";

const LANGUAGE_FLAG_ALIASES: Record<string, string> = {
  typescript: "ts",
  ts: "ts",
  javascript: "js",
  js: "js",
  python: "py",
  py: "py",
  go: "go",
  golang: "go",
  "c++": "cpp",
  cpp: "cpp",
  "c#": "csharp",
  csharp: "csharp",
  php: "php",
  blade: "php",
  java: "java",
  kotlin: "kotlin",
  rust: "rust",
  ruby: "ruby",
  swift: "swift",
  dart: "dart",
  c: "c",
  html: "html",
  css: "css",
  scss: "scss",
  shell: "shell",
  bash: "bash",
  sql: "sql",
  lua: "lua",
  r: "r",
  scala: "scala",
  elixir: "elixir",
  haskell: "haskell",
  perl: "perl",
};

function normalizeLanguageFlag(language: string): string {
  const trimmed = language.trim();
  if (!trimmed) return "";

  const key = trimmed.toLowerCase();
  const alias = LANGUAGE_FLAG_ALIASES[key];
  if (alias) return alias;

  return (
    key.replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || key
  );
}

function getProjectLanguageFlags(project: Project): string[] {
  const flags = new Set<string>();

  const primaryLanguage = normalizeLanguage(project.githubPrimaryLanguage);
  if (primaryLanguage) {
    const primaryFlag = normalizeLanguageFlag(primaryLanguage);
    if (primaryFlag) flags.add(primaryFlag);
  }

  for (const tech of project.techStack) {
    const normalizedTech = normalizeLanguage(tech);
    if (!normalizedTech) continue;
    const alias = LANGUAGE_FLAG_ALIASES[normalizedTech.toLowerCase()];
    if (alias) flags.add(alias);
  }

  return Array.from(flags);
}

function getPrimaryLanguageLabel(project: Project): string | null {
  const primaryLanguage = normalizeLanguage(project.githubPrimaryLanguage);
  if (primaryLanguage) {
    return primaryLanguage;
  }

  for (const tech of project.techStack) {
    const normalizedTech = normalizeLanguage(tech);
    if (normalizedTech && LANGUAGE_FLAG_ALIASES[normalizedTech.toLowerCase()]) {
      return normalizedTech;
    }
  }

  return null;
}

function ProjectListView({ projects }: { projects: Project[] }) {
  return (
    <div className="overflow-hidden rounded-2xl border bg-card card-elevated">
      <div className="flex items-center justify-between gap-3 border-b border-border bg-surface px-3 py-2.5 font-mono text-[10px] text-foreground-muted sm:px-4">
        <span className="truncate">
          <span className="text-accent">$</span> ls -la ./projects
        </span>
        <span className="shrink-0 tabular-nums">
          {projects.length} {projects.length === 1 ? "entry" : "entries"}
        </span>
      </div>

      <div className="hidden border-b border-border bg-surface-muted/60 px-4 py-2.5 font-mono text-[10px] uppercase tracking-wider text-foreground-muted md:grid md:grid-cols-[3rem_minmax(0,1.7fr)_minmax(0,0.85fr)_minmax(0,0.95fr)_minmax(0,0.9fr)_5.5rem_1.25rem] md:items-center md:gap-3">
        <span aria-hidden="true">#</span>
        <span>name</span>
        <span>lang</span>
        <span>category</span>
        <span>status</span>
        <span className="text-right">stats</span>
        <span aria-hidden="true" />
      </div>

      <ul className="divide-y divide-border">
        {projects.map((project, index) => {
          const language = getPrimaryLanguageLabel(project);
          const stars = project.githubStars ?? 0;
          const forks = project.githubForks ?? 0;
          const hasStats = stars > 0 || forks > 0;

          return (
            <li key={project.id}>
              <Link
                href={`/projects/${project.slug}`}
                className={cn(
                  "group grid min-w-0 grid-cols-[2rem_minmax(0,1fr)_auto] items-center gap-x-3 gap-y-2 px-3 py-3.5 transition-colors hover:bg-accent-soft/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring sm:px-4 md:grid-cols-[3rem_minmax(0,1.7fr)_minmax(0,0.85fr)_minmax(0,0.95fr)_minmax(0,0.9fr)_5.5rem_1.25rem] md:gap-3",
                  project.isFeatured && "bg-accent-soft/20"
                )}
              >
                <span className="row-start-1 col-start-1 self-start pt-0.5 font-mono text-[11px] tabular-nums text-foreground-muted md:row-start-1 md:col-start-1 md:self-center md:pt-0">
                  {String(index + 1).padStart(2, "0")}
                </span>

                <div className="row-start-1 col-start-2 min-w-0 md:row-start-1 md:col-start-2">
                  <div className="flex min-w-0 items-center gap-1.5">
                    {project.isFeatured && (
                      <span
                        className="h-3.5 w-0.5 shrink-0 rounded-full bg-accent"
                        aria-hidden="true"
                      />
                    )}
                    <span className="truncate text-sm font-medium text-foreground transition-colors group-hover:text-accent">
                      {project.title}
                    </span>
                    {project.isFeatured && (
                      <>
                        <Star
                          className="h-3 w-3 shrink-0 fill-accent text-accent"
                          aria-hidden="true"
                        />
                        <span className="sr-only">Featured</span>
                      </>
                    )}
                  </div>
                  {project.subtitle && (
                    <p className="mt-0.5 truncate text-xs text-foreground-muted">
                      {project.subtitle}
                    </p>
                  )}
                </div>

                <div className="col-span-3 row-start-2 flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[11px] text-foreground-secondary md:contents">
                  <span className="min-w-0 max-w-full truncate md:row-start-1 md:col-start-3">
                    {language ?? "—"}
                  </span>
                  <span className="min-w-0 max-w-full truncate md:row-start-1 md:col-start-4">
                    {formatProjectCategory(project.category)}
                  </span>
                  <span className="min-w-0 max-w-full truncate md:row-start-1 md:col-start-5">
                    {formatProjectStatus(project.status)}
                  </span>
                  <span className="inline-flex items-center gap-2 tabular-nums md:row-start-1 md:col-start-6 md:justify-end">
                    {hasStats ? (
                      <>
                        {stars > 0 && (
                          <span className="inline-flex items-center gap-1">
                            <Star className="h-3 w-3" aria-hidden="true" />
                            {stars}
                          </span>
                        )}
                        {forks > 0 && (
                          <span className="inline-flex items-center gap-1">
                            <GitFork className="h-3 w-3" aria-hidden="true" />
                            {forks}
                          </span>
                        )}
                      </>
                    ) : (
                      <span className="text-foreground-muted">—</span>
                    )}
                  </span>
                </div>

                <ArrowUpRight
                  className="row-start-1 col-start-3 h-4 w-4 self-start text-foreground-muted transition-colors group-hover:text-accent md:row-start-1 md:col-start-7 md:self-center"
                  aria-hidden="true"
                />
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export function ProjectsExplorer({
  projects,
  githubStats,
}: ProjectsExplorerProps) {
  const [activeFlag, setActiveFlag] = useState<string>("all");
  const [viewMode, setViewMode] = useState<ViewMode>("grid");
  const [searchQuery, setSearchQuery] = useState("");

  const availableFlags = useMemo(() => {
    const flags = new Set<string>();
    projects.forEach((project) => {
      getProjectLanguageFlags(project).forEach((flag) => flags.add(flag));
    });
    return Array.from(flags).sort((a, b) => a.localeCompare(b));
  }, [projects]);

  const projectFlagsMap = useMemo(() => {
    return new Map(
      projects.map((project) => [
        project.id,
        new Set(getProjectLanguageFlags(project)),
      ])
    );
  }, [projects]);

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filteredProjects = useMemo(() => {
    return projects.filter((project) => {
      if (activeFlag !== "all") {
        const flags = projectFlagsMap.get(project.id);
        if (!flags?.has(activeFlag)) return false;
      }

      if (normalizedQuery) {
        const displaySummary = getDisplaySummary(project) ?? "";
        return (
          project.title.toLowerCase().includes(normalizedQuery) ||
          (project.subtitle ?? "").toLowerCase().includes(normalizedQuery) ||
          displaySummary.toLowerCase().includes(normalizedQuery) ||
          project.techStack.some((tech) =>
            (normalizeLanguage(tech) ?? tech)
              .toLowerCase()
              .includes(normalizedQuery)
          )
        );
      }

      return true;
    });
  }, [projects, activeFlag, normalizedQuery, projectFlagsMap]);

  const featuredProjects = useMemo(
    () => projects.filter((project) => project.isFeatured),
    [projects]
  );
  const regularProjects = useMemo(
    () => projects.filter((project) => !project.isFeatured),
    [projects]
  );

  const isDefaultView = activeFlag === "all" && normalizedQuery.length === 0;
  const showFeaturedSection =
    isDefaultView && viewMode === "grid" && featuredProjects.length > 0;
  const gridProjects =
    isDefaultView && viewMode === "grid" ? regularProjects : filteredProjects;

  const showSearch = projects.length >= 4;

  const resetFilters = () => {
    setActiveFlag("all");
    setSearchQuery("");
  };

  const renderCard = (project: Project) => (
    <ProjectCard
      key={project.id}
      slug={project.slug}
      title={project.title}
      subtitle={project.subtitle}
      description={project.description}
      imageUrl={project.imageUrl}
      techStack={project.techStack}
      isFeatured={project.isFeatured}
      status={project.status}
      category={project.category}
      githubDescription={project.githubDescription}
      githubPrimaryLanguage={project.githubPrimaryLanguage}
      githubStars={project.githubStars}
      githubForks={project.githubForks}
      githubFullName={project.githubFullName}
    />
  );

  return (
    <div className="space-y-6 sm:space-y-8">
      {/* CLI-style filter bar + view toggle */}
      <div className="space-y-4 rounded-2xl border bg-card p-4 card-elevated sm:p-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex min-w-0 flex-wrap items-center gap-2">
            <span className="mr-1 font-mono text-[11px] uppercase tracking-wider text-foreground-muted">
              filter
            </span>

            <button
              type="button"
              onClick={() => setActiveFlag("all")}
              aria-pressed={activeFlag === "all"}
              className={cn(
                "inline-flex min-h-9 items-center rounded-lg border px-3 py-1.5 font-mono text-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                activeFlag === "all"
                  ? "border-accent/50 bg-accent-soft text-foreground"
                  : "border-border bg-surface text-foreground-secondary hover:border-border-strong hover:text-foreground"
              )}
            >
              --all
            </button>

            {availableFlags.map((flag) => (
              <button
                key={flag}
                type="button"
                onClick={() => setActiveFlag(flag)}
                aria-pressed={activeFlag === flag}
                className={cn(
                  "inline-flex min-h-9 items-center rounded-lg border px-3 py-1.5 font-mono text-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                  activeFlag === flag
                    ? "border-accent/50 bg-accent-soft text-foreground"
                    : "border-border bg-surface text-foreground-secondary hover:border-border-strong hover:text-foreground"
                )}
              >
                --{flag}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 sm:justify-end lg:shrink-0">
            <span
              className="font-mono text-xs tabular-nums text-foreground-muted"
              role="status"
              aria-live="polite"
            >
              {filteredProjects.length} / {projects.length} shown
            </span>

            <div
              className="inline-flex rounded-lg border border-border bg-surface-muted p-0.5"
              role="group"
              aria-label="View mode"
            >
              <button
                type="button"
                onClick={() => setViewMode("grid")}
                aria-pressed={viewMode === "grid"}
                className={cn(
                  "inline-flex min-h-8 items-center gap-1.5 rounded-md px-2.5 py-1.5 font-mono text-[11px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  viewMode === "grid"
                    ? "bg-surface-elevated text-foreground shadow-sm"
                    : "text-foreground-muted hover:text-foreground"
                )}
              >
                <LayoutGrid className="h-3.5 w-3.5" aria-hidden="true" />
                Grid
              </button>
              <button
                type="button"
                onClick={() => setViewMode("list")}
                aria-pressed={viewMode === "list"}
                className={cn(
                  "inline-flex min-h-8 items-center gap-1.5 rounded-md px-2.5 py-1.5 font-mono text-[11px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  viewMode === "list"
                    ? "bg-surface-elevated text-foreground shadow-sm"
                    : "text-foreground-muted hover:text-foreground"
                )}
              >
                <List className="h-3.5 w-3.5" aria-hidden="true" />
                List
              </button>
            </div>
          </div>
        </div>

        {showSearch && (
          <div className="relative max-w-md">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-foreground-muted"
              aria-hidden="true"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder="grep projects..."
              aria-label="Search projects"
              className="min-h-10 w-full rounded-lg border border-border bg-surface py-2 pl-9 pr-4 font-mono text-sm text-foreground placeholder:text-foreground-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            />
          </div>
        )}
      </div>

      {/* Results */}
      {filteredProjects.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border-strong bg-surface/60 px-6 py-14 text-center">
          <div className="mx-auto mb-4 flex h-10 w-10 items-center justify-center rounded-lg border border-border bg-surface-muted font-mono text-sm text-accent">
            $_
          </div>
          <p className="font-mono text-sm text-foreground">
            No projects match{" "}
            <span className="text-accent">
              {activeFlag !== "all"
                ? `--${activeFlag}`
                : normalizedQuery
                ? `"${searchQuery.trim()}"`
                : "the current filter"}
            </span>
          </p>
          <p className="mx-auto mt-2 max-w-md text-sm text-foreground-muted">
            Try another flag or reset the filter to see every project.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-5 inline-flex min-h-10 items-center justify-center rounded-lg border border-accent/50 bg-accent-soft px-4 py-2 font-mono text-xs text-foreground transition-colors hover:border-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          >
            Reset
          </button>
        </div>
      ) : viewMode === "list" ? (
        <ProjectListView projects={filteredProjects} />
      ) : (
        <div className="space-y-8">
          {showFeaturedSection && (
            <section
              aria-labelledby="featured-projects-heading"
              className="space-y-4"
            >
              <div className="flex items-center gap-3">
                <h2
                  id="featured-projects-heading"
                  className="eyebrow flex items-center gap-2"
                >
                  <Star className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                  Featured selection
                </h2>
                <div className="h-px flex-1 bg-border" />
              </div>

              <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
                <div
                  className={cn(
                    "grid grid-cols-1 gap-6 lg:col-span-2",
                    featuredProjects.length > 1 && "md:grid-cols-2"
                  )}
                >
                  {featuredProjects.map(renderCard)}
                </div>
                <div className="min-w-0">
                  <GithubSummary variant="card" {...githubStats} />
                </div>
              </div>
            </section>
          )}

          {gridProjects.length > 0 && (
            <section className="space-y-4">
              {showFeaturedSection && (
                <div className="flex items-center gap-3">
                  <h2 className="eyebrow">Project index</h2>
                  <div className="h-px flex-1 bg-border" />
                </div>
              )}
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                {gridProjects.map(renderCard)}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
}
