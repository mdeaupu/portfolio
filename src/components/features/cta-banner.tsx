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
    <section className="rounded-3xl bg-[#29292D] dark:bg-[#202023] border border-border p-8 md:p-12 text-white">
      <div className="max-w-3xl">
        <h2 className="text-2xl md:text-3xl font-bold mb-3">{title}</h2>
        {description && (
          <p className="text-white/80 text-base md:text-lg mb-6">
            {description}
          </p>
        )}
        
        <div className="flex flex-wrap gap-3">
          <Button
            asChild
            size="lg"
            className="bg-white text-[#29292D] hover:bg-white/90"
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
              className="border-white/20 bg-transparent text-white hover:bg-white/10"
            >
              <Link href={secondaryAction.href} target={secondaryAction.external ? "_blank" : undefined} rel={secondaryAction.external ? "noopener noreferrer" : undefined}>
                {secondaryAction.label}
                {secondaryAction.external && <ExternalLink className="ml-2 h-4 w-4" />}
              </Link>
            </Button>
          )}
        </div>
      </div>
    </section>
  );
}
