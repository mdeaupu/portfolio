import { LucideIcon } from "lucide-react";
import { ReactNode } from "react";

interface PageHeaderProps {
  badge: {
    icon: LucideIcon;
    label: string;
  };
  title: string;
  description: string;
  decorativeElement?: ReactNode;
}

export function PageHeader({
  badge,
  description,
  title,
  decorativeElement,
}: PageHeaderProps) {
  const Icon = badge.icon;

  return (
    <header className="relative mb-12 md:mb-16" data-enter>
      <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-8">
        <div className="flex-1 max-w-3xl">
          {/* Eyebrow with mono style */}
          <div className="flex items-center gap-3 mb-4">
            <div className="flex items-center gap-2 font-mono text-xs tracking-wider uppercase text-foreground-muted">
              <Icon className="h-4 w-4 text-accent" />
              <span>{badge.label}</span>
            </div>
            <div className="h-px flex-1 bg-border" />
          </div>

          {/* Title */}
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight text-foreground mb-4">
            {title}
          </h1>

          {/* Description */}
          <p className="text-lg md:text-xl text-foreground-secondary leading-relaxed">
            {description}
          </p>
        </div>

        {/* Decorative element */}
        {decorativeElement && (
          <div className="hidden lg:block flex-shrink-0">
            {decorativeElement}
          </div>
        )}
      </div>
    </header>
  );
}
