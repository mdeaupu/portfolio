"use client";

import { useState, useMemo } from "react";
import { formatMonthYear } from "@/lib/format";
import { sanitizeExternalUrl } from "@/lib/format";
import { Award, ExternalLink, Calendar } from "lucide-react";
import Image from "next/image";
import { Button } from "@/components/ui/button";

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

  // Show filters only if 3+ certifications
  const showFilters = certifications.length >= 3;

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

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredCertifications.map((cert) => {
            const verifyUrl = sanitizeExternalUrl(cert.credentialUrl || cert.url);
            const isExpired = cert.expiryDate && cert.expiryDate < new Date();

            return (
              <div
                key={cert.id}
                className="bg-surface rounded-2xl border border-border p-6 hover:border-border-strong transition-colors"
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

                {/* Badges */}
                <div className="flex flex-wrap gap-2 mb-3">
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
                <h3 className="text-lg font-bold text-foreground mb-2 line-clamp-2">
                  {cert.name}
                </h3>

                {/* Date */}
                <div className="flex items-center gap-2 text-sm text-foreground-secondary mb-3">
                  <Calendar className="h-4 w-4" />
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
                {cert.credentialId && (
                  <p className="text-xs text-foreground-muted mb-3">
                    ID: {cert.credentialId}
                  </p>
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

        {/* Empty state */}
        {filteredCertifications.length === 0 && (
          <div className="text-center py-12">
            <Award className="h-16 w-16 text-foreground-muted mx-auto mb-4" />
            <p className="text-foreground-secondary">No certifications found with the selected filters.</p>
          </div>
        )}
      </div>
    </div>
  );
}
