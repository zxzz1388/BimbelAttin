import { useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { AdminLayout } from "@/components/admin-layout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { FileUpload } from "@/components/file-upload";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  useListTryouts,
  useGetTryout,
  useCreateTryout,
  useUpdateTryout,
  useDeleteTryout,
  getListTryoutsQueryKey,
  getGetTryoutQueryKey,
  type TryoutSummary,
} from "@workspace/api-client-react";
import { ChevronDown, ChevronUp, Filter, Pencil, Plus, Trash2 } from "lucide-react";
import { MathText } from "@/components/math-text";
import { normalizeOpt } from "@/lib/tryout-option";

const GRADES = [
  "Kelas 1", "Kelas 2", "Kelas 3", "Kelas 4", "Kelas 5", "Kelas 6",
  "Kelas 7", "Kelas 8", "Kelas 9", "Kelas 10", "Kelas 11", "Kelas 12",
  "UTBK/SNBT", "Alumni",
];
const SUBJECTS = [
  "Matematika", "Fisika", "Kimia", "Biologi",
  "TPS", "Literasi", "Bahasa Indonesia", "Bahasa Inggris",
  "PKN", "Sejarah", "Geografi", "Ekonomi", "Lainnya",
];
const MATH_SYMBOLS = [
  "²", "³", "√", "∛", "π", "∞", "±", "×", "÷", "≤", "≥", "≠", "≈",
  "∫", "Σ", "∆", "∝", "→", "⇒", "∈", "∉", "∪", "∩",
  "α", "β", "γ", "δ", "θ", "λ", "μ", "σ", "φ", "ω",
];

function MathPalette({ onInsert }: { onInsert: (s: string) => void }) {
  return (
    <div className="flex flex-wrap gap-1 p-2 bg-muted/50 rounded-md border">
      <span className="text-[10px] text-muted-foreground self-center mr-1 w-full">Simbol matematika:</span>
      {MATH_SYMBOLS.map((s) => (
        <button
          key={s}
          type="button"
          onClick={() => onInsert(s)}
          className="w-7 h-7 text-sm font-mono rounded hover:bg-primary hover:text-primary-foreground bg-background border transition-colors"
          title={s}
        >
          {s}
        </button>
      ))}
    </div>
  );
}

function insertAtCursor(textarea: HTMLTextAreaElement | null, symbol: string): string {
  if (!textarea) return symbol;
  const start = textarea.selectionStart ?? 0;
  const end = textarea.selectionEnd ?? 0;
  const val = textarea.value;
  const newVal = val.slice(0, start) + symbol + val.slice(end);
  requestAnimationFrame(() => {
    textarea.focus();
    textarea.setSelectionRange(start + symbol.length, start + symbol.length);
  });
  return newVal;
}

type Option = { text: string; img?: string | null };
type Question = { q: string; img?: string | null; opts: Option[]; ans: number; exp?: string | null; expImg?: string | null };
type FormState = { title: string; description: string; cat: string; grade: string; subject: string; duration: number; questions: Question[] };

const emptyOpts = (): Option[] => [{ text: "", img: "" }, { text: "", img: "" }, { text: "", img: "" }, { text: "", img: "" }, { text: "", img: "" }];
const emptyQuestion = (): Question => ({ q: "", img: "", opts: emptyOpts(), ans: 0, exp: "", expImg: "" });
const empty = (): FormState => ({ title: "", description: "", cat: "", grade: "", subject: "", duration: 30, questions: [emptyQuestion()] });

function TryoutForm({ initialId, onClose }: { initialId: number | null; onClose: () => void }) {
  const qc = useQueryClient();
  const { data: existing } = useGetTryout(initialId ?? 0, {
    query: { enabled: !!initialId, queryKey: getGetTryoutQueryKey(initialId ?? 0) },
  });
  const createMutation = useCreateTryout();
  const updateMutation = useUpdateTryout();
  const [form, setForm] = useState<FormState>(empty());
  const [loaded, setLoaded] = useState(false);
  const qRefs = useRef<(HTMLTextAreaElement | null)[]>([]);

  if (existing && !loaded && initialId) {
    setForm({
      title: existing.title,
      description: existing.description ?? "",
      cat: existing.cat ?? "",
      grade: existing.grade ?? "",
      subject: existing.subject ?? "",
      duration: existing.duration ?? 30,
      questions: existing.questions.map((q) => ({
        q: q.q,
        img: q.img ?? "",
        opts: [...q.opts.map(normalizeOpt), { text: "", img: "" }, { text: "", img: "" }, { text: "", img: "" }, { text: "", img: "" }, { text: "", img: "" }].slice(0, 5),
        ans: q.ans,
        exp: q.exp ?? "",
        expImg: q.expImg ?? "",
      })),
    });
    setLoaded(true);
  }

  const setQ = (i: number, patch: Partial<Question>) => {
    const copy = [...form.questions];
    copy[i] = { ...copy[i], ...patch } as Question;
    setForm({ ...form, questions: copy });
  };
  const setOpt = (i: number, j: number, patch: Partial<Option>) => {
    const copy = [...form.questions];
    const opts = [...copy[i]!.opts]; opts[j] = { ...opts[j]!, ...patch };
    copy[i] = { ...copy[i]!, opts };
    setForm({ ...form, questions: copy });
  };
  const addQ = () => setForm({ ...form, questions: [...form.questions, emptyQuestion()] });
  const removeQ = (i: number) => setForm({ ...form, questions: form.questions.filter((_, idx) => idx !== i) });

  const insertMath = (i: number, symbol: string) => {
    const ta = qRefs.current[i];
    const newQ = insertAtCursor(ta, symbol);
    setQ(i, { q: newQ });
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const data = {
      title: form.title,
      description: form.description || null,
      cat: form.cat || null,
      grade: form.grade || null,
      subject: form.subject || null,
      duration: form.duration,
      questions: form.questions.map((q) => ({
        q: q.q,
        img: q.img || null,
        opts: q.opts.map((o) => ({ text: o.text, img: o.img || null })),
        ans: q.ans,
        exp: q.exp || null,
        expImg: q.expImg || null,
      })),
    };
    const onSuccess = () => {
      qc.invalidateQueries({ queryKey: getListTryoutsQueryKey() });
      if (initialId) qc.invalidateQueries({ queryKey: getGetTryoutQueryKey(initialId) });
      onClose();
    };
    if (initialId) updateMutation.mutate({ id: initialId, data }, { onSuccess });
    else createMutation.mutate({ data }, { onSuccess });
  };

  return (
    <form onSubmit={submit} className="space-y-4">
      {/* Header info */}
      <div className="grid grid-cols-2 gap-3">
        <div className="col-span-2">
          <Label>Judul Paket Try Out</Label>
          <Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="mis: TO Matematika SMA Kelas 12" required />
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <Label>Tingkatan Kelas</Label>
          <Select value={form.grade || "none"} onValueChange={(v) => setForm({ ...form, grade: v === "none" ? "" : v })}>
            <SelectTrigger><SelectValue placeholder="Pilih kelas" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="none">Tidak ditentukan</SelectItem>
              {GRADES.map((g) => <SelectItem key={g} value={g}>{g}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label>Mata Pelajaran</Label>
          <Select value={form.subject || "none"} onValueChange={(v) => setForm({ ...form, subject: v === "none" ? "" : v })}>
            <SelectTrigger><SelectValue placeholder="Pilih mapel" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="none">Tidak ditentukan</SelectItem>
              {SUBJECTS.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <Label>Kategori</Label>
          <Input value={form.cat} onChange={(e) => setForm({ ...form, cat: e.target.value })} placeholder="mis: UTBK, Ulangan, dll" />
        </div>
        <div>
          <Label>Durasi (menit)</Label>
          <Input type="number" value={form.duration} onChange={(e) => setForm({ ...form, duration: Number(e.target.value) })} />
        </div>
      </div>
      <div>
        <Label>Deskripsi</Label>
        <Textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={2} placeholder="Deskripsi singkat paket try out..." />
      </div>

      {/* Questions */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <Label>Soal ({form.questions.length})</Label>
          <Button type="button" size="sm" variant="outline" onClick={addQ}><Plus className="w-3.5 h-3.5 mr-1" />Tambah Soal</Button>
        </div>
        {form.questions.map((q, i) => (
          <Card key={i} className="border-l-4 border-l-primary/50">
            <CardContent className="p-4 space-y-3">
              <div className="flex items-center justify-between">
                <Badge variant="secondary">Soal #{i + 1}</Badge>
                {form.questions.length > 1 && (
                  <Button type="button" size="icon" variant="ghost" onClick={() => removeQ(i)}><Trash2 className="w-3.5 h-3.5" /></Button>
                )}
              </div>

              {/* Question text + math palette */}
              <div className="space-y-1.5">
                <Label className="text-xs">Pertanyaan</Label>
                <Textarea
                  ref={(el) => { qRefs.current[i] = el; }}
                  value={q.q}
                  onChange={(e) => setQ(i, { q: e.target.value })}
                  placeholder="Tulis pertanyaan... Klik simbol di bawah untuk menyisipkan."
                  rows={3}
                  required
                />
                <MathPalette onInsert={(s) => insertMath(i, s)} />
                {q.q && (
                  <div className="text-sm p-2 rounded-md bg-muted/40 border">
                    <span className="text-[10px] text-muted-foreground block mb-1">Pratinjau:</span>
                    <MathText text={q.q} />
                  </div>
                )}
              </div>

              {/* Question image */}
              <div className="space-y-1">
                <Label className="text-xs">Gambar Soal (opsional)</Label>
                <FileUpload
                  value={q.img ?? ""}
                  onChange={(url) => setQ(i, { img: url })}
                  label="Upload gambar soal"
                  preview="image"
                />
              </div>

              {/* Options */}
              <div className="grid grid-cols-2 gap-3">
                {q.opts.map((o, j) => (
                  <div key={j} className="space-y-1.5 p-2 rounded-md border bg-muted/20">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setQ(i, { ans: j })}
                        className={`w-7 h-7 shrink-0 rounded-md flex items-center justify-center text-xs font-bold transition-colors ${
                          q.ans === j ? "bg-primary text-primary-foreground" : "bg-muted hover:bg-muted/70"
                        }`}
                      >
                        {String.fromCharCode(65 + j)}
                      </button>
                      <Input value={o.text} onChange={(e) => setOpt(i, j, { text: e.target.value })} placeholder={`Opsi ${String.fromCharCode(65 + j)}`} required />
                    </div>
                    {o.text && (
                      <div className="text-xs pl-9 text-muted-foreground">
                        <MathText text={o.text} />
                      </div>
                    )}
                    <div className="pl-9">
                      <FileUpload
                        value={o.img ?? ""}
                        onChange={(url) => setOpt(i, j, { img: url })}
                        label="Upload gambar opsi (opsional)"
                        preview="image"
                      />
                    </div>
                  </div>
                ))}
              </div>
              <p className="text-xs text-muted-foreground">Klik huruf A/B/C/D/E untuk menandai jawaban benar.</p>

              {/* Explanation */}
              <div className="space-y-2">
                <div>
                  <Label className="text-xs">Pembahasan (opsional)</Label>
                  <Textarea value={q.exp ?? ""} onChange={(e) => setQ(i, { exp: e.target.value })} placeholder="Penjelasan jawaban yang benar..." rows={2} />
                  {q.exp && (
                    <div className="text-sm p-2 mt-1.5 rounded-md bg-muted/40 border">
                      <span className="text-[10px] text-muted-foreground block mb-1">Pratinjau:</span>
                      <MathText text={q.exp} />
                    </div>
                  )}
                </div>
                <div className="space-y-1">
                  <Label className="text-xs">Gambar Pembahasan (opsional)</Label>
                  <FileUpload
                    value={q.expImg ?? ""}
                    onChange={(url) => setQ(i, { expImg: url })}
                    label="Upload gambar pembahasan"
                    preview="image"
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
      <Button type="submit" className="w-full" disabled={createMutation.isPending || updateMutation.isPending}>
        {initialId ? "Simpan Perubahan" : "Buat Try Out"}
      </Button>
    </form>
  );
}

export default function AdminTryout() {
  const qc = useQueryClient();
  const { data: tryouts = [] } = useListTryouts();
  const deleteMutation = useDeleteTryout();
  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [expanded, setExpanded] = useState<Record<number, boolean>>({});
  const [filterGrade, setFilterGrade] = useState("");
  const [filterSubject, setFilterSubject] = useState("");

  const invalidate = () => qc.invalidateQueries({ queryKey: getListTryoutsQueryKey() });
  const startCreate = () => { setEditingId(null); setOpen(true); };
  const startEdit = (t: TryoutSummary) => { setEditingId(t.id); setOpen(true); };
  const remove = (id: number) => { if (confirm("Hapus try out?")) deleteMutation.mutate({ id }, { onSuccess: invalidate }); };

  const filtered = tryouts.filter((t) => {
    if (filterGrade && t.grade !== filterGrade) return false;
    if (filterSubject && t.subject !== filterSubject) return false;
    return true;
  });

  return (
    <AdminLayout title="Try Out">
      {/* Filters */}
      <div className="flex flex-wrap gap-2 mb-4 items-center">
        <Filter className="w-4 h-4 text-muted-foreground" />
        <Select value={filterGrade || "all"} onValueChange={(v) => setFilterGrade(v === "all" ? "" : v)}>
          <SelectTrigger className="w-40 h-8 text-sm"><SelectValue placeholder="Semua Kelas" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Semua Kelas</SelectItem>
            {GRADES.map((g) => <SelectItem key={g} value={g}>{g}</SelectItem>)}
          </SelectContent>
        </Select>
        <Select value={filterSubject || "all"} onValueChange={(v) => setFilterSubject(v === "all" ? "" : v)}>
          <SelectTrigger className="w-44 h-8 text-sm"><SelectValue placeholder="Semua Mapel" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Semua Mapel</SelectItem>
            {SUBJECTS.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}
          </SelectContent>
        </Select>
        {(filterGrade || filterSubject) && (
          <Button size="sm" variant="ghost" className="h-8" onClick={() => { setFilterGrade(""); setFilterSubject(""); }}>
            Reset
          </Button>
        )}
        <div className="flex-1" />
        <Button onClick={startCreate}><Plus className="w-4 h-4 mr-1" /> Tambah Try Out</Button>
      </div>

      <div className="space-y-3">
        {filtered.length === 0 && (
          <Card><CardContent className="p-8 text-center text-muted-foreground">Belum ada try out.</CardContent></Card>
        )}
        {filtered.map((t) => (
          <Card key={t.id}>
            <CardContent className="p-5">
              <div className="flex items-start justify-between gap-3 flex-wrap">
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap gap-1.5 mb-2">
                    {t.grade && <Badge variant="outline" className="text-xs">{t.grade}</Badge>}
                    {t.subject && <Badge variant="secondary" className="text-xs">{t.subject}</Badge>}
                    {t.cat && <Badge variant="outline" className="text-xs border-primary/40 text-primary">{t.cat}</Badge>}
                  </div>
                  <h3 className="font-bold">{t.title}</h3>
                  {t.description && <p className="text-sm text-muted-foreground">{t.description}</p>}
                  <p className="text-xs text-muted-foreground mt-1">{t.questionCount} soal · {t.duration ?? "?"} menit</p>
                </div>
                <div className="flex gap-2">
                  <Button size="sm" variant="outline" onClick={() => startEdit(t)}><Pencil className="w-4 h-4 mr-1" />Edit</Button>
                  <Button size="sm" variant="ghost" onClick={() => remove(t.id)}><Trash2 className="w-4 h-4 mr-1" />Hapus</Button>
                  <Button size="sm" variant="ghost" onClick={() => setExpanded({ ...expanded, [t.id]: !expanded[t.id] })}>
                    {expanded[t.id] ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                  </Button>
                </div>
              </div>
              {expanded[t.id] && <TryoutPreview id={t.id} />}
            </CardContent>
          </Card>
        ))}
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader><DialogTitle>{editingId ? "Edit Try Out" : "Tambah Try Out"}</DialogTitle></DialogHeader>
          {open && <TryoutForm initialId={editingId} onClose={() => setOpen(false)} />}
        </DialogContent>
      </Dialog>
    </AdminLayout>
  );
}

function TryoutPreview({ id }: { id: number }) {
  const { data } = useGetTryout(id, { query: { queryKey: getGetTryoutQueryKey(id) } });
  if (!data) return <p className="text-xs text-muted-foreground mt-3">Memuat...</p>;
  return (
    <div className="mt-4 space-y-2 border-t pt-4">
      {data.questions.map((q, i) => (
        <div key={i} className="text-sm bg-muted/40 p-3 rounded-md">
          <p className="font-medium mb-1"><MathText text={`${i + 1}. ${q.q}`} /></p>
          {q.img && <img src={q.img} alt="soal" className="max-h-32 rounded mb-1 border" />}
          <p className="text-xs text-muted-foreground">
            Jawaban: {String.fromCharCode(65 + q.ans)} — <MathText text={normalizeOpt(q.opts[q.ans] ?? { text: "" }).text} />
          </p>
        </div>
      ))}
    </div>
  );
}
