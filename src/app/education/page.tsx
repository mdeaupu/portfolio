import Link from "next/link";
import { ArrowLeft, GraduationCap, Calendar } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { prisma } from "@/lib/prisma";
import { cn } from "@/lib/utils";
import { Education } from "../../../generated/prisma/client";
import { Container } from "@/components/layout/container";

export const revalidate = 3600;

export default async function EducationsPage() {
  const educations = await prisma.education.findMany({
    orderBy: {
      startDate: "desc",
    },
  });

  if (educations.length === 0) {
    return (
      <main className="w-full py-10">
        <Container>
          <h1 className="text-3xl font-bold mb-6">Education</h1>
          <p className="text-muted-foreground mb-6">
            No education data available yet.
          </p>
          <Link
            href="/"
            className="text-sm font-medium hover:underline transition-colors"
          >
            Back to home
          </Link>
        </Container>
      </main>
    );
  }

  return (
    <main className="max-w-7xl mx-auto px-6 py-10 ">
      {/* Header */}
      <div className="flex items-center gap-2 mb-6">
        <Link
          href="/"
          className="p-2 hover:bg-slate-100 rounded-full transition-colors"
        >
          <ArrowLeft className="h-6 w-6" />
        </Link>
        <span className="text-xl font-medium">mdeaupu</span>
      </div>

      <h1 className="text-4xl font-bold mb-10">All Education</h1>

      {/* Timeline Container */}
      <div className="relative">
        {/* Vertical Line Gradient */}
        <div className="absolute left-4 md:left-1/2 transform md:-translate-x-1/2 h-full w-px bg-linear-to-b from-primary/50 via-border to-transparent" />

        <div className="space-y-16">
          {educations.map((edu, index) => {
            const isEven = index % 2 === 0;

            return (
              <div
                key={edu.id}
                className="relative flex flex-col md:flex-row items-start md:items-center justify-between w-full"
              >
                {/* Left Side (Desktop Only) */}
                <div className="hidden md:flex w-[45%] justify-end pr-12">
                  {!isEven && <EducationCard edu={edu} align="right" />}
                </div>

                {/* Central Icon: Ukuran disamakan dengan Experience agar konsisten */}
                <div className="relative z-10 flex items-center justify-center w-9 md:w-[10%]">
                  <div className="h-9 w-9 rounded-full bg-background border-2 border-primary flex items-center justify-center shadow-sm">
                    <GraduationCap className="h-4 w-4 text-primary" />
                  </div>
                </div>

                {/* Right Side / Mobile Content */}
                <div className="w-full md:w-[45%] pl-12 md:pl-12">
                  {isEven ? (
                    <EducationCard edu={edu} align="left" />
                  ) : (
                    <div className="md:hidden">
                      <EducationCard edu={edu} align="left" />
                    </div>
                  )}
                </div>
              </div>
            );
          })}
          <div className="relative flex flex-col md:flex-row items-start md:items-center justify-between w-full h-8">
            <div className="hidden md:flex w-[45%]" />
            <div className="relative z-10 flex items-center justify-center w-9 md:w-[10%]">
              {/* Titik kecil sebagai penutup yang halus */}
              <div className="h-1.5 w-1.5 rounded-full bg-border/50" />
            </div>
            <div className="w-full md:w-[45%]" />
          </div>
        </div>
      </div>
    </main>
  );
}

// Komponen Kecil untuk Kotak Putih (Card)
function EducationCard({
  edu,
  align,
}: {
  edu: Education;
  align: "left" | "right";
}) {
  const startYear = edu.startDate.getFullYear();
  const endYear = edu.endDate ? edu.endDate.getFullYear() : "Present";

  return (
    <div
      className={cn(
        // Menambahkan 'w-full max-w-sm' agar ukuran di desktop sama terbatasnya seperti di mobile
        "relative p-6 rounded-3xl bg-card/50 backdrop-blur-sm border border-border/50 hover:border-primary/30 transition-all duration-300 hover:shadow-xl shadow-2xs hover:shadow-primary/5 w-full max-w-sm",
        // Mengatur margin auto agar kartu tetap menempel ke arah timeline (kanan atau kiri)
        align === "right" ? "md:text-right md:ml-auto" : "text-left md:mr-auto",
      )}
    >
      {/* Date Badge */}
      <div
        className={cn(
          "flex items-center gap-1.5 text-xs font-bold text-primary mb-4 tracking-widest uppercase",
          align === "right" ? "md:justify-end" : "justify-start",
        )}
      >
        <Calendar className="h-3 w-3" />
        <span>
          {startYear} — {endYear}
        </span>
      </div>

      <div
        className={cn(
          "flex items-start gap-4 mb-4",
          align === "right" ? "md:flex-row-reverse" : "flex-row",
        )}
      >
        <Avatar className="h-14 w-14 rounded-2xl border-2 border-background shadow-sm shrink-0">
          {edu.imageUrl && (
            <AvatarImage src={edu.imageUrl} className="object-cover" />
          )}
          <AvatarFallback className="bg-primary/5 text-primary text-sm font-bold">
            {edu.institution.substring(0, 2).toUpperCase()}
          </AvatarFallback>
        </Avatar>

        <div className="space-y-1">
          <h3 className="font-bold text-xl text-foreground leading-none group-hover:text-primary transition-colors">
            {edu.institution}
          </h3>
          <p className="text-sm font-medium text-muted-foreground uppercase tracking-wider">
            {edu.degree}
          </p>
        </div>
      </div>

      <div className="space-y-3">
        <p className="text-foreground/80 font-semibold text-base leading-relaxed">
          {edu.fieldOfStudy}
        </p>
        {edu.description && (
          <p className="text-sm text-muted-foreground leading-relaxed font-normal">
            {edu.description}
          </p>
        )}
      </div>

      {/* Accent Decoration */}
      <div
        className={cn(
          "absolute top-6 bottom-6 w-1 bg-primary/10 rounded-full opacity-0 group-hover:opacity-100 transition-opacity",
          align === "right" ? "-right-px" : "-left-px",
        )}
      />
    </div>
  );
}
