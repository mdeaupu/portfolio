import { Button } from "@/components/ui/button";
import Link from "next/link";
import { ArrowRight, ExternalLink } from "lucide-react";

interface CTAAction {
  label: string;
  href: string;
  external?: boolean;
}

interface CTABannerProps {
  title: string;
  description?: string;
  primaryAction: CTAAction;
  secondaryAction?: CTAAction;
}

export function CTABanner({
  title,
  description,
  primaryAction,
  secondaryAction,
}: CTABannerProps) {
  return (
    <section className="terminal-window overflow-hidden">
      <div className="flex items-center justify-between px-4 py-2.5 bg-surface-muted border-b border-border">
        <div className="flex gap-1.5">
          <div className="w-2.5 h-2.5 rounded-full bg-danger/70"></div>
          <div className="w-2.5 h-2.5 rounded-full bg-warning/70"></div>
          <div className="w-2.5 h-2.5 rounded-full bg-success/70"></div>
        </div>
        <span className="font-mono text-xs text-foreground-muted">
          dezan.dev
        </span>
      </div>
      
      <div className="p-8 md:p-12 bg-gradient-to-br from-surface to-surface-elevated">
        <div className="max-w-3xl">
          <h2 className="text-2xl md:text-3xl font-bold mb-3 text-foreground">{title}</h2>
          {description && (
            <p className="text-foreground-secondary text-base md:text-lg mb-6">
              {description}
            </p>
          )}

          <div className="flex flex-wrap gap-3">
            <Button
              asChild
              size="lg"
              className="bg-primary text-primary-foreground hover:bg-primary/90"
            >
              <Link href={primaryAction.href} target={primaryAction.external ? "_blank" : undefined} rel={primaryAction.external ? "noopener noreferrer" : undefined}>
                {primaryAction.label}
                {primaryAction.external ? (
                  <ExternalLink className="ml-2 h-4 w-4" />
                ) : (
                  <ArrowRight className="ml-2 h-4 w-4" />
                )}
              </Link>
            </Button>

            {secondaryAction && (
              <Button
                asChild
                size="lg"
                variant="outline"
              >
                <Link href={secondaryAction.href} target={secondaryAction.external ? "_blank" : undefined} rel={secondaryAction.external ? "noopener noreferrer" : undefined}>
                  {secondaryAction.label}
                  {secondaryAction.external && <ExternalLink className="ml-2 h-4 w-4" />}
                </Link>
              </Button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
