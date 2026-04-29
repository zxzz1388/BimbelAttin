import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { AdminLayout } from "@/components/admin-layout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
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
import { ChevronDown, ChevronUp, Pencil, Plus, Trash2 } from "lucide-react";

type Question = { q: string; opts: string[]; ans: number; exp: string };
type FormState = { title: string; description: string; cat: string; duration: number; questions: Question[] };
const emptyQuestion = (): Question => ({ q: "", opts: ["", "", "", ""], ans: 0, exp: "" });
const empty = (): FormState => ({ title: "", description: "", cat: "TPS", duration: 30, questions: [emptyQuestion()] });

function TryoutForm({ initialId, onClose }: { initialId: number | null; onClose: () => void }) {
  const qc = useQueryClient();
  const { data: existing } = useGetTryout(initialId ?? 0, {
    query: { enabled: !!initialId, queryKey: getGetTryoutQueryKey(initialId ?? 0) },
  });
  const createMutation = useCreateTryout();
  const updateMutation = useUpdateTryout();
  const [form, setForm] = useState<FormState>(empty());
  const [loaded, setLoaded] = useState(false);

  if (existing && !loaded && initialId) {
    setForm({
      title: existing.title,
      description: existing.description ?? "",
      cat: existing.cat ?? "TPS",
      duration: existing.duration ?? 30,
      questions: existing.questions.map((q) => ({
        q: q.q, opts: q.opts.length === 4 ? q.opts : [...q.opts, "", "", "", ""].slice(0, 4),
        ans: q.ans, exp: q.exp ?? "",
      })),
    });
    setLoaded(true);
  }

  const setQ = (i: number, patch: Partial<Question>) => {
    const copy = [...form.questions];
    copy[i] = { ...copy[i], ...patch } as Question;
    setForm({ ...form, questions: copy });
  };
  const setOpt = (i: number, j: number, value: string) => {
    const copy = [...form.questions];
    const opts = [...copy[i]!.opts]; opts[j] = value;
    copy[i] = { ...copy[i]!, opts };
    setForm({ ...form, questions: copy });
  };
  const addQ = () => setForm({ ...form, questions: [...form.questions, emptyQuestion()] });
  const removeQ = (i: number) => setForm({ ...form, questions: form.questions.filter((_, idx) => idx !== i) });

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const data = {
      title: form.title,
      description: form.description || null,
      cat: form.cat || null,
      duration: form.duration,
      questions: form.questions.map((q) => ({ q: q.q, opts: q.opts, ans: q.ans, exp: q.exp || null })),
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
      <div className="grid grid-cols-3 gap-3">
        <div className="col-span-2"><Label>Judul</Label><Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required /></div>
        <div><Label>Kategori</Label><Input value={form.cat} onChange={(e) => setForm({ ...form, cat: e.target.value })} /></div>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div><Label>Durasi (menit)</Label><Input type="number" value={form.duration} onChange={(e) => setForm({ ...form, duration: Number(e.target.value) })} /></div>
      </div>
      <div><Label>Deskripsi</Label><Textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={2} /></div>
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <Label>Pertanyaan ({form.questions.length})</Label>
          <Button type="button" size="sm" variant="outline" onClick={addQ}><Plus className="w-3.5 h-3.5 mr-1" />Tambah Soal</Button>
        </div>
        {form.questions.map((q, i) => (
          <Card key={i} className="border-l-4 border-l-primary/40">
            <CardContent className="p-4 space-y-2">
              <div className="flex items-center justify-between">
                <Badge variant="secondary">Soal #{i + 1}</Badge>
                {form.questions.length > 1 && (
                  <Button type="button" size="icon" variant="ghost" onClick={() => removeQ(i)}><Trash2 className="w-3.5 h-3.5" /></Button>
                )}
              </div>
              <Textarea value={q.q} onChange={(e) => setQ(i, { q: e.target.value })} placeholder="Tulis pertanyaan..." rows={2} required />
              <div className="grid grid-cols-2 gap-2">
                {q.opts.map((o, j) => (
                  <div key={j} className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setQ(i, { ans: j })}
                      className={`w-7 h-7 rounded-md flex items-center justify-center text-xs font-bold ${
                        q.ans === j ? "bg-primary text-primary-foreground" : "bg-muted"
                      }`}
                    >{String.fromCharCode(65 + j)}</button>
                    <Input value={o} onChange={(e) => setOpt(i, j, e.target.value)} placeholder={`Opsi ${String.fromCharCode(65 + j)}`} required />
                  </div>
                ))}
              </div>
              <p className="text-xs text-muted-foreground">Klik huruf untuk menandai jawaban benar.</p>
              <Textarea value={q.exp} onChange={(e) => setQ(i, { exp: e.target.value })} placeholder="Pembahasan (opsional)" rows={2} />
            </CardContent>
          </Card>
        ))}
      </div>
      <Button type="submit" className="w-full">{initialId ? "Simpan Perubahan" : "Buat Try Out"}</Button>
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

  const invalidate = () => qc.invalidateQueries({ queryKey: getListTryoutsQueryKey() });
  const startCreate = () => { setEditingId(null); setOpen(true); };
  const startEdit = (t: TryoutSummary) => { setEditingId(t.id); setOpen(true); };
  const remove = (id: number) => { if (confirm("Hapus try out?")) deleteMutation.mutate({ id }, { onSuccess: invalidate }); };

  return (
    <AdminLayout title="Try Out">
      <div className="flex justify-end mb-4"><Button onClick={startCreate}><Plus className="w-4 h-4 mr-1" /> Tambah Try Out</Button></div>
      <div className="space-y-3">
        {tryouts.map((t) => (
          <Card key={t.id}>
            <CardContent className="p-5">
              <div className="flex items-start justify-between gap-3 flex-wrap">
                <div>
                  {t.cat && <Badge variant="secondary" className="mb-2">{t.cat}</Badge>}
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
          <p className="font-medium mb-1">{i + 1}. {q.q}</p>
          <p className="text-xs text-muted-foreground">Jawaban: {String.fromCharCode(65 + q.ans)} — {q.opts[q.ans]}</p>
        </div>
      ))}
    </div>
  );
}
