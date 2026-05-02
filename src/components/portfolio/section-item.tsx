import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

interface SectionItemProps {
  title: string;
  subtitle: string;
  date: string;
  imageUrl?: string | null;
}

export function SectionItem({
  title,
  subtitle,
  date,
  imageUrl,
}: SectionItemProps) {
  return (
    <div className="flex items-center justify-between p-4 border rounded-lg bg-card mb-3 transition-all hover:shadow-sm">
      <div className="flex items-center gap-4">
        <Avatar className="h-10 w-10 rounded-md">
          {imageUrl && (
            <AvatarImage
              src={imageUrl}
              alt={subtitle}
              className="object-contain p-1"
            />
          )}
          <AvatarFallback className="bg-slate-200 font-bold text-[10px]">
            {subtitle.substring(0, 2).toUpperCase()}
          </AvatarFallback>
        </Avatar>
        <div>
          <h4 className="font-semibold leading-tight">{title}</h4>
          <p className="text-sm text-muted-foreground">{subtitle}</p>
        </div>
      </div>
      <span className="text-xs md:text-sm text-slate-700 font-medium tabular-nums shrink-0 ml-4">
        {date}
      </span>
    </div>
  );
}
