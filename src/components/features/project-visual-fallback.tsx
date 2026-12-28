import { normalizeLanguage } from "@/lib/project-display";
import { cn } from "@/lib/utils";

interface ProjectVisualFallbackProps {
  slug: string;
  category?: string | null;
  githubPrimaryLanguage?: string | null;
  githubStars?: number | null;
  githubForks?: number | null;
  summary?: string | null;
  repoName?: string | null;
  variant?: "card" | "detail";
}

const LANGUAGE_DOT_CLASSES: Record<string, string> = {
  typescript: "bg-accent",
  ts: "bg-accent",
  javascript: "bg-warning",
  js: "bg-warning",
  python: "bg-success",
  py: "bg-success",
  go: "bg-accent",
  golang: "bg-accent",
  php: "bg-accent",
  "c++": "bg-foreground-secondary",
  cpp: "bg-foreground-secondary",
  c: "bg-foreground-secondary",
  java: "bg-warning",
  rust: "bg-accent",
  ruby: "bg-danger",
};

function getLanguageDotClass(language: string): string {
  return LANGUAGE_DOT_CLASSES[language.trim().toLowerCase()] ?? "bg-foreground-muted";
}

export function ProjectVisualFallback({
  slug,
  category,
  githubPrimaryLanguage,
  githubStars,
  githubForks,
  summary,
  repoName,
  variant = "card",
}: ProjectVisualFallbackProps) {
  const normalizedCategory = (category ?? "OTHER").toUpperCase();
  const isWebProject =
    normalizedCategory === "WEB_DEVELOPMENT" ||
    normalizedCategory === "FULL_STACK";

  const language = normalizeLanguage(githubPrimaryLanguage);
  const stars = githubStars ?? 0;
  const forks = githubForks ?? 0;
  const displaySummary = summary?.trim() || null;
  const displayRepo = repoName?.trim() || slug;
  const addressLabel = repoName?.includes("/")
    ? `github.com/${repoName}`
    : `dezan.dev/projects/${slug}`;

  return (
    <div
      className="relative flex h-full w-full items-center justify-center overflow-hidden bg-gradient-to-br from-surface-muted via-surface to-accent-soft/50 p-3 sm:p-5"
      aria-hidden="true"
    >
      <div className="surface-texture pointer-events-none absolute inset-0 opacity-70" />

      {isWebProject ? (
        <div
          className={cn(
            "relative flex h-full w-full flex-col overflow-hidden rounded-lg border border-border-strong bg-surface-elevated shadow-sm",
            variant === "detail" && "mx-auto max-w-lg"
          )}
        >
          <div className="flex items-center gap-1.5 border-b border-border bg-surface-muted px-2.5 py-1.5 sm:py-2">
            <span className="h-1.5 w-1.5 rounded-full bg-accent/70" />
            <span className="h-1.5 w-1.5 rounded-full bg-accent/45" />
            <span className="h-1.5 w-1.5 rounded-full bg-border-strong" />
            <div className="ml-1 min-w-0 flex-1 truncate rounded-sm border border-border bg-surface px-2 py-0.5 font-mono text-[9px] leading-4 text-foreground-muted sm:text-[10px]">
              {addressLabel}
            </div>
          </div>

          <div className="flex flex-1 flex-col gap-2 overflow-hidden p-2.5 sm:p-3">
            <div className="flex items-center justify-between gap-2">
              <div className="h-1.5 w-1/3 rounded-full bg-foreground/10" />
              <div className="h-1.5 w-9 rounded-full bg-accent/30" />
            </div>

            <div className="grid min-h-0 flex-1 grid-cols-[0.8fr_1.4fr] gap-2">
              <div className="space-y-1.5 rounded-md border border-border/80 bg-surface-muted/60 p-2">
                <div className="h-1.5 w-3/4 rounded-full bg-accent/40" />
                <div className="h-1.5 w-full rounded-full bg-border" />
                <div className="h-1.5 w-2/3 rounded-full bg-border" />
              </div>

              <div className="flex min-h-0 flex-col gap-1.5 rounded-md border border-border/80 bg-surface p-2">
                <div className="flex items-center gap-2">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded border border-accent/30 bg-accent-soft font-mono text-[8px] text-accent">
                    &lt;/&gt;
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="h-1.5 w-4/5 rounded-full bg-foreground/15" />
                    <div className="mt-1 h-1.5 w-1/2 rounded-full bg-border" />
                  </div>
                </div>
                <div className="mt-auto grid grid-cols-2 gap-1.5">
                  <div className="h-4 rounded-sm bg-accent-soft" />
                  <div className="h-4 rounded-sm bg-surface-muted" />
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div
          className={cn(
            "relative w-full overflow-hidden rounded-lg border border-border-strong bg-surface-elevated shadow-sm",
            variant === "detail" && "mx-auto max-w-lg"
          )}
        >
          <div className="flex items-center gap-1.5 border-b border-border bg-surface-muted px-2.5 py-1.5">
            <span className="h-1.5 w-1.5 rounded-full bg-accent/70" />
            <span className="h-1.5 w-1.5 rounded-full bg-accent/45" />
            <span className="h-1.5 w-1.5 rounded-full bg-border-strong" />
            <span className="ml-1 truncate font-mono text-[9px] uppercase tracking-wider text-foreground-muted">
              bash — {displayRepo}
            </span>
          </div>

          <div className="space-y-1.5 p-2.5 font-mono sm:space-y-2 sm:p-3">
            <div className="flex min-w-0 items-center gap-1.5 text-[11px] leading-none">
              <span className="text-accent">$_</span>
              <span className="truncate font-medium text-foreground">
                {displayRepo}
              </span>
              <span className="ml-0.5 h-2.5 w-1 shrink-0 bg-accent/60" />
            </div>

            {(language || stars > 0 || forks > 0) && (
              <div className="flex flex-wrap items-center gap-1.5">
                {language && (
                  <span className="inline-flex items-center gap-1.5 rounded border border-border bg-surface-muted px-1.5 py-0.5 text-[9px] uppercase tracking-wide text-foreground-secondary">
                    <span
                      className={cn(
                        "h-1.5 w-1.5 rounded-full",
                        getLanguageDotClass(language)
                      )}
                    />
                    {language}
                  </span>
                )}
                {stars > 0 && (
                  <span className="inline-flex items-center rounded border border-border bg-surface px-1.5 py-0.5 text-[9px] text-foreground-secondary">
                    ★ {stars}
                  </span>
                )}
                {forks > 0 && (
                  <span className="inline-flex items-center rounded border border-border bg-surface px-1.5 py-0.5 text-[9px] text-foreground-secondary">
                    ⑂ {forks}
                  </span>
                )}
              </div>
            )}

            {displaySummary && (
              <p className="line-clamp-2 text-[10px] leading-relaxed text-foreground-muted">
                {displaySummary}
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
