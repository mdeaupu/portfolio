/**
 * URL sanitization and formatting utilities
 */
export function sanitizeExternalUrl(url: string | null | undefined): string | null {
  if (!url) return null;
  const trimmed = url.trim();
  if (!trimmed) return null;
  
  try {
    const parsed = new URL(trimmed);
    // Only allow http and https protocols
    if (parsed.protocol === "http:" || parsed.protocol === "https:") {
      return trimmed;
    }
    return null;
  } catch {
    return null;
  }
}

/**
 * Date formatting utilities using UTC to avoid timezone shifts
 */
export function formatMonthYear(date: Date): string {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}

export function formatDateRange(
  start: Date,
  end: Date | null,
  isCurrent: boolean
): string {
  const startFormatted = formatMonthYear(start);
  
  if (isCurrent || !end) {
    return `${startFormatted} - Present`;
  }
  
  const endFormatted = formatMonthYear(end);
  return `${startFormatted} - ${endFormatted}`;
}

/**
 * Enum label mappings to clean English
 */
export function formatProjectCategory(category: string): string {
  const map: Record<string, string> = {
    WEB_DEVELOPMENT: "Web Development",
    BACKEND: "Backend",
    FULL_STACK: "Full Stack",
    AI_ML: "AI / ML",
    ACADEMIC: "Academic",
    OPEN_SOURCE: "Open Source",
    OTHER: "Other",
  };
  return map[category] || category;
}

export function formatProjectStatus(status: string): string {
  const map: Record<string, string> = {
    IN_PROGRESS: "In Progress",
    COMPLETED: "Completed",
    ARCHIVED: "Archived",
  };
  return map[status] || status;
}

export function formatExperienceType(type: string): string {
  const map: Record<string, string> = {
    EMPLOYMENT: "Employment",
    INTERNSHIP: "Internship",
    FREELANCE: "Freelance",
    ORGANIZATION: "Organization",
    VOLUNTEER: "Volunteer",
    COMMITTEE: "Committee",
    PROJECT_BASED: "Project Based",
  };
  return map[type] || type;
}
