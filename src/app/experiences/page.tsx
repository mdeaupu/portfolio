import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { prisma } from "@/lib/prisma";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export default async function ExperiencesPage() {
  // Mengambil semua data experience diurutkan dari yang terbaru
  const experiences = await prisma.experience.findMany({
    orderBy: {
      startDate: "desc",
    },
  });

  return (
    <main className="max-w-7xl mx-auto px-6 py-10">
      {/* Header & Back Button */}
      <div className="flex items-center gap-2 mb-6">
        <Link
          href="/"
          className="p-2 hover:bg-slate-100 rounded-full transition-colors"
        >
          <ArrowLeft className="h-6 w-6" />
        </Link>
        <span className="text-xl font-medium">mdeaupu</span>
      </div>

      <h1 className="text-4xl font-bold mb-10">All Experiences</h1>

      {/* Experience Table */}
      <div className="rounded-md border-t">
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent border-b">
              <TableHead className="w-37.5 font-medium text-slate-900">
                Year
              </TableHead>
              <TableHead className="font-medium text-slate-900">
                Experience
              </TableHead>
              <TableHead className="font-medium text-slate-900">
                Where
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {experiences.length > 0 ? (
              experiences.map((exp) => (
                <TableRow key={exp.id} className="border-b">
                  <TableCell className="text-slate-600">
                    {exp.startDate.getFullYear()} –{" "}
                    {exp.isCurrent ? "Present" : exp.endDate?.getFullYear()}
                  </TableCell>
                  <TableCell className="font-medium text-slate-900">
                    {exp.position}
                  </TableCell>
                  <TableCell className="text-slate-600">
                    {exp.company}
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell
                  colSpan={3}
                  className="text-center py-10 text-muted-foreground"
                >
                  Belum ada data pengalaman.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </main>
  );
}
