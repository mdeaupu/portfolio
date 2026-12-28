"use client";

import { useState, useMemo } from "react";
import { formatDateRange, formatExperienceType } from "@/lib/format";
import { sanitizeExternalUrl } from "@/lib/format";
import { normalizeLanguage } from "@/lib/project-display";
import { Briefcase, Building2, Users, Code, ExternalLink, MapPin } from "lucide-react";

type ExperienceType = "EMPLOYMENT" | "INTERNSHIP" | "FREELANCE" | "ORGANIZATION" | "VOLUNTEER" | "COMMITTEE" | "PROJECT_BASED";

interface Experience {
  id: string;
  company: string;
  position: string;
  type: ExperienceType;
  location: string | null;
  startDate: Date;
  endDate: Date | null;
  isCurrent: boolean;
  description: string;
  organizationUrl: string | null;
  responsibilities: string[];
  achievements: string[];
  technologies: string[];
}

interface ExperienceFiltersProps {
  experiences: Experience[];
}

const TYPE_ICONS: Record<ExperienceType, typeof Briefcase> = {
  EMPLOYMENT: Briefcase,
  INTERNSHIP: Briefcase,
  FREELANCE: Code,
  ORGANIZATION: Building2,
  VOLUNTEER: Users,
  COMMITTEE: Users,
  PROJECT_BASED: Code,
};

export function ExperienceFilters({ experiences }: ExperienceFiltersProps) {
  const [selectedType, setSelectedType] = useState<ExperienceType | "ALL">("ALL");

  // Get available types (only types that have entries)
  const availableTypes = useMemo(() => {
    const types = new Set<ExperienceType>();
    experiences.forEach((exp) => types.add(exp.type));
    return Array.from(types).sort();
  }, [experiences]);

  // Filter experiences
  const filteredExperiences = useMemo(() => {
    if (selectedType === "ALL") return experiences;
    return experiences.filter((exp) => exp.type === selectedType);
  }, [experiences, selectedType]);

  // Hide filter bar if only 1 type or less than 2 total entries
  const showFilters = availableTypes.length > 1 && experiences.length > 1;

  return (
    <div>
      {/* Filter chips */}
      {showFilters && (
        <div className="flex flex-wrap gap-2 mb-8">
          <button
            onClick={() => setSelectedType("ALL")}
            className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
              selectedType === "ALL"
                ? "bg-primary text-primary-foreground"
                : "bg-surface-muted text-foreground-secondary hover:bg-surface border border-border"
            }`}
          >
            All Experience
          </button>
          {availableTypes.map((type) => (
            <button
              key={type}
              onClick={() => setSelectedType(type)}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                selectedType === type
                  ? "bg-primary text-primary-foreground"
                  : "bg-surface-muted text-foreground-secondary hover:bg-surface border border-border"
              }`}
            >
              {formatExperienceType(type)}
            </button>
          ))}
        </div>
      )}

      {/* Timeline */}
      <div className="space-y-8">
        {filteredExperiences.map((experience, index) => {
          const TypeIcon = TYPE_ICONS[experience.type];
          const safeUrl = sanitizeExternalUrl(experience.organizationUrl);

          return (
            <div key={experience.id} className="relative">
              {/* Timeline line */}
              {index < filteredExperiences.length - 1 && (
                <div className="absolute left-6 top-16 w-0.5 h-full bg-border" />
              )}

              <div className="flex gap-6">
                {/* Date badge + icon */}
                <div className="flex flex-col items-center gap-2 flex-shrink-0">
                  <div className="px-3 py-1 rounded-full bg-accent-soft text-accent text-xs font-medium whitespace-nowrap">
                    {formatDateRange(experience.startDate, experience.endDate, experience.isCurrent)}
                  </div>
                  <div className="w-12 h-12 rounded-full bg-primary text-primary-foreground flex items-center justify-center z-10">
                    <TypeIcon className="h-5 w-5" />
                  </div>
                </div>

                {/* Content card */}
                <div className="flex-1 bg-surface rounded-2xl border border-border p-6">
                  {/* Header */}
                  <div className="mb-4">
                    <div className="flex flex-wrap items-start justify-between gap-2 mb-2">
                      <h3 className="text-xl font-bold text-foreground">{experience.position}</h3>
                      <span className="px-3 py-1 rounded-full bg-surface-muted text-foreground-secondary text-xs font-medium">
                        {formatExperienceType(experience.type)}
                      </span>
                    </div>
                    
                    <div className="flex flex-wrap items-center gap-3 text-foreground-secondary">
                      {safeUrl ? (
                        <a
                          href={safeUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="font-medium hover:text-foreground inline-flex items-center gap-1"
                        >
                          {experience.company}
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      ) : (
                        <span className="font-medium">{experience.company}</span>
                      )}
                      
                      {experience.location && (
                        <>
                          <span className="text-foreground-muted">•</span>
                          <span className="inline-flex items-center gap-1">
                            <MapPin className="h-3 w-3" />
                            {experience.location}
                          </span>
                        </>
                      )}
                    </div>
                  </div>

                  {/* Description */}
                  <p className="text-foreground-secondary mb-4">{experience.description}</p>

                  {/* Responsibilities */}
                  {experience.responsibilities.length > 0 && (
                    <div className="mb-4">
                      <h4 className="text-sm font-semibold text-foreground mb-2">Key Responsibilities</h4>
                      <ul className="space-y-1 text-sm text-foreground-secondary">
                        {experience.responsibilities.map((item, i) => (
                          <li key={i} className="flex gap-2">
                            <span className="text-accent">•</span>
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Achievements */}
                  {experience.achievements.length > 0 && (
                    <div className="mb-4">
                      <h4 className="text-sm font-semibold text-foreground mb-2">Achievements</h4>
                      <ul className="space-y-1 text-sm text-foreground-secondary">
                        {experience.achievements.map((item, i) => (
                          <li key={i} className="flex gap-2">
                            <span className="text-success">✓</span>
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Technologies */}
                  {experience.technologies.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      {experience.technologies.map((tech, i) => (
                        <span
                          key={i}
                          className="px-3 py-1 rounded-full bg-surface-muted text-foreground-secondary text-xs font-medium"
                        >
                          {normalizeLanguage(tech) ?? tech}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
