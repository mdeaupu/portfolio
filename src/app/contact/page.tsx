import { Metadata } from "next";
import { Mail, MapPin, Briefcase, Users, FlaskConical, Code2 } from "lucide-react";
import { PageHeader } from "@/components/features/page-header";
import { ContactForm } from "@/components/features/contact-form";
import { CopyButton } from "@/components/features/copy-button";
import { prisma } from "@/lib/prisma";
import Image from "next/image";
import { sanitizeExternalUrl } from "@/lib/format";
import { FaGithub, FaLinkedin, FaInstagram, FaYoutube } from "react-icons/fa";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "Contact",
  description: "Have an idea, project, or opportunity for collaboration? Don't hesitate to reach out for discussions and opportunities.",
  alternates: {
    canonical: "/contact",
  },
  openGraph: {
    title: "Contact | Dezan.dev",
    description: "Have an idea, project, or opportunity for collaboration? Don't hesitate to reach out for discussions and opportunities.",
    url: "/contact",
  },
};

export default async function ContactPage() {
  const profile = await prisma.profile.findFirst({
    include: {
      socialLinks: {
        where: { isVisible: true },
        orderBy: { sortOrder: "asc" },
      },
    },
  });

  if (!profile) {
    return <div>Profile not found</div>;
  }

  // Map social platform to icon
  const socialIcons: Record<string, typeof FaGithub> = {
    github: FaGithub,
    linkedin: FaLinkedin,
    instagram: FaInstagram,
    youtube: FaYoutube,
  };

  return (
    <div className="container mx-auto px-6 py-12 max-w-7xl">
      <PageHeader
        badge={{ icon: Mail, label: "Contact" }}
        title="Let's Collaborate!"
        description="Have an idea, project, or opportunity for collaboration? Don't hesitate to reach out. I'm open to discussions, collaborations, and opportunities to build something impactful together."
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-12">
        {/* Left - Intro section with avatar */}
        <div className="lg:col-span-4">
          <div className="bg-accent-soft/60 dark:bg-accent-soft border border-accent/20 rounded-2xl p-8 relative overflow-hidden">
            {/* Decorative dots pattern */}
            <div className="absolute top-0 right-0 w-32 h-32 opacity-10">
              <div className="grid grid-cols-8 gap-2 p-4">
                {Array.from({ length: 64 }).map((_, i) => (
                  <div key={i} className="w-1 h-1 rounded-full bg-accent" />
                ))}
              </div>
            </div>

            <div className="relative">
              {/* Avatar */}
              <div className="flex justify-center mb-6">
                {profile.avatarUrl ? (
                  <Image
                    src={profile.avatarUrl}
                    alt={profile.name}
                    width={120}
                    height={120}
                    className="rounded-lg pixel-art"
                  />
                ) : (
                  <div className="w-32 h-32 rounded-full bg-surface flex items-center justify-center text-3xl font-bold text-accent">
                    {profile.name.charAt(0)}
                  </div>
                )}
              </div>

              <h3 className="text-xl font-bold text-foreground text-center mb-2">
                {profile.name}
              </h3>
              <p className="text-foreground-secondary text-center mb-6">
                {profile.role}
              </p>

              {profile.headline && (
                <p className="text-sm text-foreground-secondary text-center italic">
                  &ldquo;{profile.headline}&rdquo;
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Middle - Get in Touch */}
        <div className="lg:col-span-4">
          <div className="bg-surface border border-border rounded-2xl p-6">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-full bg-accent-soft flex items-center justify-center">
                <Mail className="h-5 w-5 text-accent" />
              </div>
              <h2 className="text-xl font-bold text-foreground">Get in Touch</h2>
            </div>

            <div className="space-y-4">
              {/* Email - only show if showEmail is true and email exists */}
              {profile.showEmail && profile.email && (
                <div>
                  <label className="text-xs font-medium text-foreground-muted uppercase tracking-wide mb-1 block">
                    Email
                  </label>
                  <div className="flex items-center justify-between bg-surface-muted rounded-lg px-4 py-3 border border-border">
                    <a
                      href={`mailto:${profile.email}`}
                      className="text-foreground hover:text-accent transition-colors font-medium"
                    >
                      {profile.email}
                    </a>
                    <CopyButton text={profile.email} label="Copy" />
                  </div>
                </div>
              )}

              {/* Location */}
              {profile.location && (
                <div>
                  <label className="text-xs font-medium text-foreground-muted uppercase tracking-wide mb-1 block">
                    Location
                  </label>
                  <div className="flex items-center gap-2 text-foreground-secondary">
                    <MapPin className="h-4 w-4 text-accent" />
                    <span>{profile.location}</span>
                  </div>
                </div>
              )}

              {/* Availability */}
              {profile.availabilityStatus && (
                <div>
                  <label className="text-xs font-medium text-foreground-muted uppercase tracking-wide mb-1 block">
                    Availability
                  </label>
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-success animate-pulse" />
                    <span className="text-foreground-secondary">{profile.availabilityStatus}</span>
                  </div>
                </div>
              )}
            </div>

            {/* Find Me Elsewhere */}
            {profile.socialLinks.length > 0 && (
              <div className="mt-8 pt-6 border-t border-border">
                <h3 className="text-sm font-semibold text-foreground mb-4">
                  Find Me Elsewhere
                </h3>
                <div className="grid grid-cols-2 gap-3">
                  {profile.socialLinks.map((link) => {
                    const safeUrl = sanitizeExternalUrl(link.url);
                    if (!safeUrl) return null;

                    const platformKey = link.platform.toLowerCase();
                    const Icon = socialIcons[platformKey] || Mail;

                    return (
                      <a
                        key={link.id}
                        href={safeUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-3 p-3 rounded-lg bg-surface-muted border border-border hover:border-border-strong transition-colors"
                      >
                        <Icon className="h-5 w-5 text-accent" />
                        <span className="text-sm font-medium text-foreground">
                          {link.label || link.platform}
                        </span>
                      </a>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right - Send a Message */}
        <div className="lg:col-span-4">
          <div className="bg-surface border border-border rounded-2xl p-6" id="contact-form">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-full bg-accent-soft flex items-center justify-center">
                <Mail className="h-5 w-5 text-accent" />
              </div>
              <h2 className="text-xl font-bold text-foreground">Send a Message</h2>
            </div>
            <p className="text-sm text-foreground-secondary mb-6">
              Write your message, and I&apos;ll respond as soon as possible.
            </p>
            <ContactForm />
          </div>
        </div>
      </div>

      {/* CTA Banner - Open for Collaboration */}
      <div className="bg-[#29292D] dark:bg-[#202023] border border-border rounded-3xl p-8 md:p-12">
        <div className="max-w-4xl">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-12 h-12 rounded-full bg-white/10 flex items-center justify-center">
              <Code2 className="h-6 w-6 text-white" />
            </div>
            <h2 className="text-2xl md:text-3xl font-bold text-white">
              Open for Collaboration
            </h2>
          </div>
          <p className="text-white/80 text-base md:text-lg mb-6">
            I&apos;m interested in various collaboration opportunities, from freelance projects to research initiatives and open source contributions.
          </p>

          <div className="flex flex-wrap gap-3">
            <a
              href="#contact-form"
              className="px-4 py-2 rounded-full bg-white/10 border border-white/20 text-white text-sm font-medium hover:bg-white/20 transition-colors inline-flex items-center gap-2"
            >
              <Briefcase className="h-4 w-4" />
              Freelance / Project
            </a>
            <a
              href="#contact-form"
              className="px-4 py-2 rounded-full bg-white/10 border border-white/20 text-white text-sm font-medium hover:bg-white/20 transition-colors inline-flex items-center gap-2"
            >
              <Users className="h-4 w-4" />
              Collaboration
            </a>
            <a
              href="#contact-form"
              className="px-4 py-2 rounded-full bg-white/10 border border-white/20 text-white text-sm font-medium hover:bg-white/20 transition-colors inline-flex items-center gap-2"
            >
              <FlaskConical className="h-4 w-4" />
              Research
            </a>
            <a
              href="#contact-form"
              className="px-4 py-2 rounded-full bg-white/10 border border-white/20 text-white text-sm font-medium hover:bg-white/20 transition-colors inline-flex items-center gap-2"
            >
              <Code2 className="h-4 w-4" />
              Open Source
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
