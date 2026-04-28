import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { FaGithub, FaLinkedin } from "react-icons/fa";

// Definisikan tipe data sesuai skema Prisma
interface HeroProps {
  name: string;
  role: string;
  bio: string;
  avatarUrl?: string | null;
  socialLinks: {
    platform: string;
    url: string;
  }[];
}

export function Hero({ name, role, bio, avatarUrl, socialLinks }: HeroProps) {
  return (
    <section className="py-10 flex flex-col-reverse md:flex-row justify-between items-start gap-6">
      <div className="space-y-4 max-w-2xl">
        <h1 className="text-4xl font-bold tracking-tight">
          Hi, I&apos;m {name}
        </h1>
        <p className="text-xl text-muted-foreground">{role}</p>
        <p className="text-base leading-relaxed text-slate-600">{bio}</p>
        <div className="flex gap-2">
          {socialLinks.map((link) => (
            <Button key={link.platform} variant="outline" size="icon" asChild>
              <a href={link.url} target="_blank" rel="noopener noreferrer">
                {link.platform.toLowerCase() === "github" && (
                  <FaGithub className="h-5 w-5" />
                )}
                {link.platform.toLowerCase() === "linkedin" && (
                  <FaLinkedin className="h-5 w-5" />
                )}
              </a>
            </Button>
          ))}
        </div>
      </div>
      <Avatar className="h-32 w-32 border-2 border-slate-100">
        <AvatarImage src={avatarUrl || ""} alt={name} />
        <AvatarFallback>{name.substring(0, 2).toUpperCase()}</AvatarFallback>
      </Avatar>
    </section>
  );
}
