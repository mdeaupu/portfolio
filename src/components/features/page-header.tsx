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
    <header className="relative mb-12 md:mb-16">
      {/* Vertical accent line */}
      <div className="absolute left-0 top-0 w-1 h-32 bg-accent rounded-full hidden md:block" />
      
      <div className="md:pl-8 flex flex-col lg:flex-row lg:items-start lg:justify-between gap-8">
        <div className="flex-1 max-w-3xl">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-accent-soft border border-accent/20 text-sm font-medium text-foreground mb-4">
            <Icon className="h-4 w-4" />
            {badge.label}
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
