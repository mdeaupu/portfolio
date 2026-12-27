import { cn } from "@/lib/utils";

export function Container({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div
      className={cn(
        "w-full mx-auto max-w-[1320px] px-5 sm:px-6 md:px-7 lg:px-8 xl:px-10",
        className
      )}
    >
      {children}
    </div>
  );
}
