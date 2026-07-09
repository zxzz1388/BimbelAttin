import { Link } from "wouter";
import { useState } from "react";
import { SiteLayout } from "@/components/site-layout";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useListTryouts } from "@workspace/api-client-react";
import { ClipboardList, Clock, FileQuestion, Filter, X } from "lucide-react";
import { motion } from "framer-motion";

const GRADES = [
  "Kelas 1", "Kelas 2", "Kelas 3", "Kelas 4", "Kelas 5", "Kelas 6",
  "Kelas 7", "Kelas 8", "Kelas 9",
  "Kelas 10", "Kelas 11", "Kelas 12", "UTBK/SNBT", "Alumni",
];
const SUBJECTS = [
  "Matematika", "Fisika", "Kimia", "Biologi",
  "TPS", "Literasi", "Bahasa Indonesia", "Bahasa Inggris",
  "PKN", "Sejarah", "Geografi", "Ekonomi", "Lainnya",
];

export default function TryoutListPage() {
  const { data: tryouts = [], isLoading } = useListTryouts();
  const [filterGrade, setFilterGrade] = useState("");
  const [filterSubject, setFilterSubject] = useState("");

  const filtered = tryouts.filter((t) => {
    if (filterGrade && filterGrade !== "all" && t.grade !== filterGrade) return false;
    if (filterSubject && filterSubject !== "all" && t.subject !== filterSubject) return false;
    return true;
  });

  const hasFilter = (filterGrade && filterGrade !== "all") || (filterSubject && filterSubject !== "all");

  return (
    <SiteLayout>
      <section className="container mx-auto px-4 py-16 md:py-24">
        <div className="max-w-3xl mb-8">
          <Badge variant="secondary" className="mb-4">Try Out Online</Badge>
          <h1 className="text-4xl md:text-5xl font-bold mb-4">
            Pilih paket try out untuk dikerjakan.
          </h1>
          <p className="text-lg text-muted-foreground">
            Latihan soal terkurasi dari pengajar Bimbel Attin. Dapatkan skor dan pembahasan langsung setelah selesai.
          </p>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-3 mb-8 p-4 bg-muted/40 rounded-xl border">
          <Filter className="w-4 h-4 text-muted-foreground shrink-0" />
          <span className="text-sm font-medium text-muted-foreground">Filter:</span>
          <Select value={filterGrade} onValueChange={setFilterGrade}>
            <SelectTrigger className="w-40 h-9">
              <SelectValue placeholder="Tingkatan Kelas" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Semua Kelas</SelectItem>
              {GRADES.map((g) => (
                <SelectItem key={g} value={g}>{g}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={filterSubject} onValueChange={setFilterSubject}>
            <SelectTrigger className="w-44 h-9">
              <SelectValue placeholder="Mata Pelajaran" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Semua Mapel</SelectItem>
              {SUBJECTS.map((s) => (
                <SelectItem key={s} value={s}>{s}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          {hasFilter && (
            <Button
              size="sm"
              variant="ghost"
              className="h-9 gap-1.5 text-muted-foreground"
              onClick={() => { setFilterGrade("all"); setFilterSubject("all"); }}
            >
              <X className="w-3.5 h-3.5" /> Reset
            </Button>
          )}
          {hasFilter && (
            <span className="text-xs text-muted-foreground ml-auto">
              {filtered.length} paket ditemukan
            </span>
          )}
        </div>

        {isLoading ? (
          <p className="text-muted-foreground">Memuat...</p>
        ) : filtered.length === 0 ? (
          <div className="text-center py-16 text-muted-foreground">
            <ClipboardList className="w-10 h-10 mx-auto mb-3 opacity-40" />
            <p>Tidak ada paket try out untuk filter yang dipilih.</p>
            {hasFilter && (
              <Button variant="ghost" className="mt-3" onClick={() => { setFilterGrade("all"); setFilterSubject("all"); }}>
                Hapus filter
              </Button>
            )}
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((t, i) => (
              <motion.div
                key={t.id}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: i * 0.05 }}
              >
                <Card className="h-full hover-elevate flex flex-col">
                  <CardContent className="p-6 flex-1 flex flex-col">
                    <div className="w-10 h-10 rounded-md bg-primary/10 text-primary flex items-center justify-center mb-4">
                      <ClipboardList className="w-5 h-5" />
                    </div>
                    <div className="flex flex-wrap gap-1.5 mb-2">
                      {t.grade && (
                        <Badge variant="outline" className="text-xs">{t.grade}</Badge>
                      )}
                      {t.subject && (
                        <Badge variant="secondary" className="text-xs">{t.subject}</Badge>
                      )}
                      {t.cat && !t.subject && (
                        <Badge variant="secondary" className="text-xs">{t.cat}</Badge>
                      )}
                    </div>
                    <h3 className="text-lg font-bold mb-1">{t.title}</h3>
                    {t.description && (
                      <p className="text-sm text-muted-foreground mb-4 flex-1">{t.description}</p>
                    )}
                    <div className="flex items-center gap-4 text-xs text-muted-foreground mb-4">
                      {t.duration != null && (
                        <span className="flex items-center gap-1.5">
                          <Clock className="w-3.5 h-3.5" /> {t.duration} menit
                        </span>
                      )}
                      <span className="flex items-center gap-1.5">
                        <FileQuestion className="w-3.5 h-3.5" /> {t.questionCount} soal
                      </span>
                    </div>
                    <Button asChild className="w-full">
                      <Link href={`/tryout/${t.id}`}>Mulai</Link>
                    </Button>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        )}
      </section>
    </SiteLayout>
  );
}
