const PLACEHOLDER_SUMMARY_FRAGMENT = "draft imported from github";

/**
 * Normalizes display-only language labels without touching stored data.
 * GitHub sometimes reports "Blade" for Laravel projects; present it as PHP.
 */
export function normalizeLanguage(lang?: string | null): string | null {
  if (!lang) return null;

  const trimmed = lang.trim();
  if (!trimmed) return null;

  if (trimmed.toLowerCase() === "blade") {
    return "PHP";
  }

  return trimmed;
}

export interface ProjectSummarySource {
  description?: string | null;
  githubDescription?: string | null;
}

function getUsableSummary(value: string | null | undefined): string | null {
  if (!value) return null;

  const trimmed = value.trim();
  if (!trimmed) return null;

  const normalized = trimmed.toLowerCase().replace(/\s+/g, " ");
  if (normalized.includes(PLACEHOLDER_SUMMARY_FRAGMENT)) {
    return null;
  }

  return trimmed;
}

/**
 * Returns a public-facing summary without mutating the database value.
 * Falls back to a valid GitHub description when the editorial description
 * is empty or contains the GitHub import placeholder.
 */
export function getDisplaySummary(project: ProjectSummarySource): string | null {
  return (
    getUsableSummary(project.description) ??
    getUsableSummary(project.githubDescription)
  );
}
