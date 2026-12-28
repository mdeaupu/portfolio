"use client";

import { useState, useMemo, useEffect, useRef } from "react";
import { formatMonthYear } from "@/lib/format";
import { sanitizeExternalUrl } from "@/lib/format";
import { Award, ExternalLink, Calendar, Copy, Check } from "lucide-react";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import {
  CERTIFICATION_TRACKS,
  getCertificationTrack,
  type CertificationTrackId,
} from "@/lib/certification-groups";

interface Certification {
  id: string;
  name: string;
  issuingOrg: string;
  issueDate: Date;
  expiryDate: Date | null;
  description: string | null;
  url: string | null; // legacy
  credentialId: string | null;
  credentialUrl: string | null;
  image: string | null;
  credentialType: string | null;
  category: string | null;
  skills: string[];
}

interface CertificationFiltersProps {
  certifications: Certification[];
}

type SortOption = "newest" | "oldest";

export function CertificationFilters({ certifications }: CertificationFiltersProps) {
  const [selectedIssuer, setSelectedIssuer] = useState<string>("all");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [sortBy, setSortBy] = useState<SortOption>("newest");
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const copyTimeoutRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimeoutRef.current !== null) {
        window.clearTimeout(copyTimeoutRef.current);
      }
    };
  }, []);

  // Show filters only if 3+ certifications
  const showFilters = certifications.length >= 3;

  const handleCopyCredential = async (
    certId: string,
    credentialId: string
  ) => {
    try {
      await navigator.clipboard.writeText(credentialId);
      setCopiedId(certId);
      if (copyTimeoutRef.current !== null) {
        window.clearTimeout(copyTimeoutRef.current);
      }
      copyTimeoutRef.current = window.setTimeout(() => {
        copyTimeoutRef.current = null;
        setCopiedId(null);
      }, 2000);
    } catch {
      setCopiedId(null);
    }
  };

  // Get available issuers and categories
  const { issuers, categories } = useMemo(() => {
    const issuerSet = new Set<string>();
    const categorySet = new Set<string>();
    
    certifications.forEach((cert) => {
      issuerSet.add(cert.issuingOrg);
      if (cert.category) categorySet.add(cert.category);
    });
    
    return {
      issuers: Array.from(issuerSet).sort(),
      categories: Array.from(categorySet).sort(),
    };
  }, [certifications]);

  // Filter and sort certifications
  const filteredCertifications = useMemo(() => {
    let filtered = certifications;

    if (selectedIssuer !== "all") {
      filtered = filtered.filter((cert) => cert.issuingOrg === selectedIssuer);
    }

    if (selectedCategory !== "all") {
      filtered = filtered.filter((cert) => cert.category === selectedCategory);
    }

    // Sort
    const sorted = [...filtered].sort((a, b) => {
      if (sortBy === "newest") {
        return b.issueDate.getTime() - a.issueDate.getTime();
      } else {
        return a.issueDate.getTime() - b.issueDate.getTime();
      }
    });

    return sorted;
  }, [certifications, selectedIssuer, selectedCategory, sortBy]);

  const groupedCertifications = useMemo(() => {
    const groups = new Map<
      CertificationTrackId,
      { cert: Certification; index: number }[]
    >();

    filteredCertifications.forEach((cert, index) => {
      const trackId = getCertificationTrack(cert);
      const entry = { cert, index: index + 1 };
      const existing = groups.get(trackId);
      if (existing) {
        existing.push(entry);
      } else {
        groups.set(trackId, [entry]);
      }
    });

    return CERTIFICATION_TRACKS.map((track) => ({
      track,
      items: groups.get(track.id) ?? [],
    })).filter((group) => group.items.length > 0);
  }, [filteredCertifications]);

  // Count certifications per issuer and category
  const issuerCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    certifications.forEach((cert) => {
      counts[cert.issuingOrg] = (counts[cert.issuingOrg] || 0) + 1;
    });
    return counts;
  }, [certifications]);

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    certifications.forEach((cert) => {
      if (cert.category) {
        counts[cert.category] = (counts[cert.category] || 0) + 1;
      }
    });
    return counts;
  }, [certifications]);

  // Show sidebar only if there are filters to show (multiple issuers or categories)
  const showSidebar = showFilters && (issuers.length > 1 || categories.length > 0);

  return (
    <div className="flex flex-col lg:flex-row gap-8">
      {/* Sidebar filters - only show if there are actual filters */}
      {showSidebar && (
        <aside className="lg:w-64 flex-shrink-0">
          <div className="sticky top-24 space-y-6">
            {/* Sort */}
            <div>
              <label htmlFor="sort" className="block text-sm font-semibold text-foreground mb-2">
                Sort By
              </label>
              <select
                id="sort"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                className="w-full px-3 py-2 rounded-lg border border-border bg-surface focus:outline-none focus:ring-2 focus:ring-primary/20 text-sm"
              >
                <option value="newest">Newest First</option>
                <option value="oldest">Oldest First</option>
              </select>
            </div>

            {/* Issuer filter */}
            {issuers.length > 1 && (
              <div>
                <h3 className="text-sm font-semibold text-foreground mb-3">Issuer</h3>
                <div className="space-y-2">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="issuer"
                      value="all"
                      checked={selectedIssuer === "all"}
                      onChange={() => setSelectedIssuer("all")}
                      className="w-4 h-4"
                    />
                    <span className="text-sm text-foreground-secondary">
                      All ({certifications.length})
                    </span>
                  </label>
                  {issuers.map((issuer) => {
                    const count = issuerCounts[issuer] || 0;
                    // Hide options with 0 count
                    if (count === 0) return null;
                    
                    return (
                      <label key={issuer} className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="radio"
                          name="issuer"
                          value={issuer}
                          checked={selectedIssuer === issuer}
                          onChange={() => setSelectedIssuer(issuer)}
                          className="w-4 h-4"
                        />
                        <span className="text-sm text-foreground-secondary">
                          {issuer} ({count})
                        </span>
                      </label>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Category filter */}
            {categories.length > 0 && (
              <div>
                <h3 className="text-sm font-semibold text-foreground mb-3">Category</h3>
                <div className="space-y-2">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="category"
                      value="all"
                      checked={selectedCategory === "all"}
                      onChange={() => setSelectedCategory("all")}
                      className="w-4 h-4"
                    />
                    <span className="text-sm text-foreground-secondary">
                      All ({certifications.length})
                    </span>
                  </label>
                  {categories.map((category) => {
                    const count = categoryCounts[category] || 0;
                    // Hide options with 0 count
                    if (count === 0) return null;
                    
                    return (
                      <label key={category} className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="radio"
                          name="category"
                          value={category}
                          checked={selectedCategory === category}
                          onChange={() => setSelectedCategory(category)}
                          className="w-4 h-4"
                        />
                        <span className="text-sm text-foreground-secondary">
                          {category} ({count})
                        </span>
                      </label>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </aside>
      )}

      {/* Certifications grid */}
      <div className="flex-1">
        {/* Sort control - show as horizontal bar if no sidebar */}
        {!showSidebar && showFilters && (
          <div className="mb-6 flex items-center gap-3">
            <label htmlFor="sort-top" className="text-sm font-semibold text-foreground">
              Sort By:
            </label>
            <select
              id="sort-top"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="px-3 py-2 rounded-lg border border-border bg-surface focus:outline-none focus:ring-2 focus:ring-primary/20 text-sm"
            >
              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
            </select>
          </div>
        )}

        {groupedCertifications.length > 0 ? (
          <div className="space-y-8">
            {groupedCertifications.map(({ track, items }) => (
              <section
                key={track.id}
                aria-labelledby={`cert-track-${track.id}`}
                className="space-y-4"
              >
                <div className="flex items-center justify-between gap-3 border-b border-border pb-2">
                  <h2
                    id={`cert-track-${track.id}`}
                    className="text-base font-bold text-foreground sm:text-lg"
                  >
                    {track.label}
                  </h2>
                  <span className="shrink-0 font-mono text-xs tabular-nums text-foreground-muted">
                    {String(items.length).padStart(2, "0")}
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {items.map(({ cert, index }) => {
                    const verifyUrl = sanitizeExternalUrl(cert.credentialUrl || cert.url);
                    const isExpired = cert.expiryDate && cert.expiryDate < new Date();
                    const credentialId = cert.credentialId;

                    return (
                      <div
                        key={cert.id}
                        className="bg-surface rounded-2xl border border-border p-5 sm:p-6 hover:border-border-strong transition-colors"
                      >
                        {/* Image/Thumbnail */}
                        <div className="mb-4 aspect-video rounded-lg overflow-hidden bg-surface-muted flex items-center justify-center">
                          {cert.image ? (
                            <Image
                              src={cert.image}
                              alt={cert.name}
                              width={400}
                              height={225}
                              className="object-contain w-full h-full p-4 bg-surface-muted"
                            />
                          ) : (
                            <Award className="h-16 w-16 text-foreground-muted" />
                          )}
                        </div>

                        {/* Index & Badges */}
                        <div className="flex flex-wrap items-center gap-2 mb-3">
                          <span className="font-mono text-[11px] tabular-nums text-foreground-muted">
                            {String(index).padStart(2, "0")}
                          </span>
                          <span className="px-3 py-1 rounded-full bg-accent-soft text-accent text-xs font-medium">
                            {cert.issuingOrg}
                          </span>
                          {cert.credentialType && (
                            <span className="px-3 py-1 rounded-full bg-surface-muted text-foreground-secondary text-xs font-medium">
                              {cert.credentialType}
                            </span>
                          )}
                        </div>

                        {/* Title */}
                        <h3 className="text-base font-bold text-foreground mb-2 line-clamp-2 sm:text-lg">
                          {cert.name}
                        </h3>

                        {/* Date */}
                        <div className="flex items-center gap-2 text-sm text-foreground-secondary mb-3">
                          <Calendar className="h-4 w-4 shrink-0" />
                          <span>
                            {formatMonthYear(cert.issueDate)}
                            {cert.expiryDate && (
                              <>
                                {" - "}
                                {formatMonthYear(cert.expiryDate)}
                                {isExpired && <span className="text-warning ml-1">(Expired)</span>}
                              </>
                            )}
                          </span>
                        </div>

                        {/* Description (legacy field - only show if not empty) */}
                        {cert.description && cert.description.trim() && (
                          <p className="text-sm text-foreground-secondary mb-3 line-clamp-2">
                            {cert.description}
                          </p>
                        )}

                        {/* Credential ID */}
                        {credentialId && (
                          <div className="mb-3 flex flex-wrap items-center gap-2">
                            <p className="min-w-0 flex-1 break-all font-mono text-xs text-foreground-muted">
                              ID: {credentialId}
                            </p>
                            <button
                              type="button"
                              onClick={() =>
                                handleCopyCredential(cert.id, credentialId)
                              }
                              aria-label={
                                copiedId === cert.id
                                  ? "Credential ID copied"
                                  : `Copy credential ID for ${cert.name}`
                              }
                              className="inline-flex h-7 shrink-0 items-center gap-1.5 rounded-md border border-border bg-surface-muted px-2 font-mono text-[11px] text-foreground-secondary transition-colors hover:border-border-strong hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none"
                            >
                              {copiedId === cert.id ? (
                                <>
                                  <Check
                                    className="h-3.5 w-3.5 text-success"
                                    aria-hidden="true"
                                  />
                                  Copied
                                </>
                              ) : (
                                <>
                                  <Copy
                                    className="h-3.5 w-3.5"
                                    aria-hidden="true"
                                  />
                                  Copy ID
                                </>
                              )}
                            </button>
                          </div>
                        )}

                        {/* Skills */}
                        {cert.skills.length > 0 && (
                          <div className="flex flex-wrap gap-2 mb-4">
                            {cert.skills.map((skill, i) => (
                              <span
                                key={i}
                                className="px-2 py-1 rounded-md bg-surface-muted text-foreground-secondary text-xs"
                              >
                                {skill}
                              </span>
                            ))}
                          </div>
                        )}

                        {/* Verify button - only if valid URL exists */}
                        {verifyUrl && (
                          <Button asChild variant="outline" size="sm" className="w-full">
                            <a href={verifyUrl} target="_blank" rel="noopener noreferrer">
                              Verify Credential
                              <ExternalLink className="ml-2 h-3 w-3" />
                            </a>
                          </Button>
                        )}
                      </div>
                    );
                  })}
                </div>
              </section>
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <Award className="h-16 w-16 text-foreground-muted mx-auto mb-4" />
            <p className="text-foreground-secondary">No certifications found with the selected filters.</p>
          </div>
        )}
      </div>
    </div>
  );
}
