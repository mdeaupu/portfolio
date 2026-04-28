import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { prisma } from "@/lib/prisma";
import { cn } from "@/lib/utils";
import { Education } from "../../../generated/prisma/client";

export default async function EducationsPage() {
  // Ambil data pendidikan, urutkan dari tahun terkecil (seperti di gambar)
  const educations = await prisma.education.findMany({
    orderBy: {
      startDate: "asc",
    },
  });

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

      <h1 className="text-4xl font-bold mb-16">All Educations</h1>

      {/* Timeline Container */}
      <div className="relative">
        {/* Garis Tengah Vertikal */}
        <div className="absolute left-1/2 transform -translate-x-1/2 h-full w-0.5 bg-slate-200" />

        <div className="space-y-12">
          {educations.map((edu, index) => {
            const isEven = index % 2 === 0;

            return (
              <div
                key={edu.id}
                className="relative flex items-center justify-center w-full"
              >
                {/* Konten Kiri (muncul jika index ganjil) */}
                <div className="hidden md:flex w-1/2 justify-end pr-12">
                  {!isEven && <EducationCard edu={edu} align="right" />}
                </div>

                {/* Bulatan Tahun Tengah */}
                <div className="relative z-10 flex flex-col items-center">
                  <div className="h-20 w-20 rounded-full bg-slate-100 border-4 border-white flex items-center justify-center shadow-sm">
                    <span className="font-bold text-sm">
                      {edu.startDate.getFullYear()}
                    </span>
                  </div>
                  {/* Titik penghubung kecil bawah bulatan (opsional sesuai gambar) */}
                  {index !== educations.length - 1 && (
                    <div className="h-4 w-4 rounded-full bg-slate-200 mt-4 border-2 border-white" />
                  )}
                </div>

                {/* Konten Kanan (muncul jika index genap) */}
                <div className="w-full md:w-1/2 pl-8 md:pl-12">
                  {isEven ? (
                    <EducationCard edu={edu} align="left" />
                  ) : (
                    // Fallback untuk mobile agar tetap muncul di kanan jika layar kecil
                    <div className="md:hidden">
                      <EducationCard edu={edu} align="left" />
                    </div>
                  )}
                </div>
              </div>
            );
          })}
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
  return (
    <div
      className={cn(
        "p-8 rounded-[2rem] bg-white shadow-2xl shadow-black/5 w-full max-w-sm border border-white/50 transition-all hover:scale-[1.02]",
        align === "right" ? "md:text-right" : "text-left",
      )}
    >
      <div
        className={cn(
          "flex items-center gap-4 mb-4",
          align === "right" ? "md:flex-row-reverse" : "flex-row",
        )}
      >
        {/* Logo Instansi menggunakan Avatar Shadcn */}
        <Avatar className="h-12 w-12 border rounded-xl bg-slate-50">
          {edu.imageUrl && (
            <AvatarImage src={edu.imageUrl} className="object-contain p-1" />
          )}
          <AvatarFallback className="bg-amber-100 text-amber-700 font-bold text-xs">
            {edu.institution.substring(0, 2).toUpperCase()}
          </AvatarFallback>
        </Avatar>

        <span className="text-[10px] font-black uppercase tracking-[0.2em] text-amber-600 bg-amber-50 px-3 py-1 rounded-full">
          {edu.degree}
        </span>
      </div>

      <h3 className="font-bold text-2xl text-slate-900 leading-tight">
        {edu.institution}
      </h3>

      <div className="mt-3 space-y-1">
        <p className="text-slate-600 font-semibold text-sm">
          {edu.fieldOfStudy}
        </p>
        {edu.description && (
          <p className="text-xs text-slate-400 leading-relaxed italic">
            {edu.description}
          </p>
        )}
      </div>
    </div>
  );
}
