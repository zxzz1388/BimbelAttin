import { useEffect, useState, useMemo } from "react";
import { Link, useRoute } from "wouter";
import { SiteLayout } from "@/components/site-layout";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { useGetTryout, getGetTryoutQueryKey } from "@workspace/api-client-react";
import { Check, ChevronLeft, ChevronRight, Clock, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { MathText } from "@/components/math-text";
import { normalizeOpt } from "@/lib/tryout-option";

export default function TryoutRunnerPage() {
  const [, params] = useRoute<{ id: string }>("/tryout/:id");
  const id = Number(params?.id);

  const { data: tryout, isLoading } = useGetTryout(id, {
    query: { enabled: !!id, queryKey: getGetTryoutQueryKey(id) },
  });

  const [current, setCurrent] = useState(0);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [finished, setFinished] = useState(false);
  const [timeLeft, setTimeLeft] = useState<number | null>(null);

  useEffect(() => {
    if (tryout?.duration && timeLeft === null) {
      setTimeLeft(tryout.duration * 60);
    }
  }, [tryout, timeLeft]);

  useEffect(() => {
    if (timeLeft === null || finished) return;
    if (timeLeft <= 0) {
      setFinished(true);
      return;
    }
    const t = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
    return () => clearTimeout(t);
  }, [timeLeft, finished]);

  const questions = tryout?.questions ?? [];
  const score = useMemo(() => {
    let correct = 0;
    questions.forEach((q, i) => {
      if (answers[i] === q.ans) correct += 1;
    });
    return correct;
  }, [answers, questions]);

  if (isLoading) {
    return (
      <SiteLayout>
        <section className="container mx-auto px-4 py-24">
          <p className="text-muted-foreground">Memuat...</p>
        </section>
      </SiteLayout>
    );
  }

  if (!tryout) {
    return (
      <SiteLayout>
        <section className="container mx-auto px-4 py-24 text-center">
          <h1 className="text-2xl font-bold mb-2">Try Out tidak ditemukan</h1>
          <Button asChild variant="outline" className="mt-4">
            <Link href="/tryout">Kembali ke daftar</Link>
          </Button>
        </section>
      </SiteLayout>
    );
  }

  if (finished) {
    const total = questions.length;
    const pct = total > 0 ? Math.round((score / total) * 100) : 0;
    return (
      <SiteLayout>
        <section className="container mx-auto px-4 py-16 md:py-24 max-w-3xl">
          <Card className="border-2 mb-8">
            <CardContent className="p-8 text-center">
              <Badge variant="secondary" className="mb-3">Hasil Try Out</Badge>
              <h1 className="text-2xl font-bold mb-2">{tryout.title}</h1>
              <div className="my-8 flex justify-center">
                <div className="relative w-40 h-40">
                  <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
                    <circle cx="50" cy="50" r="45" stroke="hsl(var(--muted))" strokeWidth="8" fill="none" />
                    <circle
                      cx="50" cy="50" r="45"
                      stroke="hsl(var(--primary))" strokeWidth="8" fill="none"
                      strokeDasharray={`${pct * 2.827} 282.7`}
                      strokeLinecap="round"
                      className="transition-all duration-700"
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <div className="text-4xl font-bold">{pct}%</div>
                    <div className="text-xs text-muted-foreground">{score}/{total} benar</div>
                  </div>
                </div>
              </div>
              <div className="flex flex-wrap justify-center gap-3">
                <Button asChild variant="outline">
                  <Link href="/tryout">Coba paket lain</Link>
                </Button>
                <Button onClick={() => { setAnswers({}); setCurrent(0); setFinished(false); setTimeLeft(tryout.duration ? tryout.duration * 60 : null); }}>
                  Ulangi
                </Button>
              </div>
            </CardContent>
          </Card>

          <div className="space-y-4">
            <h2 className="text-xl font-bold">Pembahasan</h2>
            {questions.map((q, i) => {
              const selected = answers[i];
              const correct = selected === q.ans;
              return (
                <Card key={i} className={`border-l-4 ${correct ? "border-l-primary" : "border-l-destructive"}`}>
                  <CardContent className="p-5">
                    <div className="flex items-start gap-3 mb-3">
                      <Badge variant={correct ? "default" : "destructive"} className="mt-0.5">
                        {correct ? <Check className="w-3 h-3" /> : <X className="w-3 h-3" />}
                      </Badge>
                      <div className="flex-1">
                        <p className="font-medium"><MathText text={`${i + 1}. ${q.q}`} /></p>
                        {q.img && (
                          <img
                            src={q.img}
                            alt={`Gambar soal ${i + 1}`}
                            className="mt-2 max-h-48 rounded-lg border object-contain"
                          />
                        )}
                      </div>
                    </div>
                    <div className="space-y-1.5 ml-9 mb-3">
                      {q.opts.map((o, j) => {
                        const opt = normalizeOpt(o);
                        return (
                          <div
                            key={j}
                            className={`text-sm px-3 py-1.5 rounded-md ${
                              j === q.ans ? "bg-primary/10 text-primary font-medium" :
                              j === selected ? "bg-destructive/10 text-destructive" : "text-muted-foreground"
                            }`}
                          >
                            <span>{String.fromCharCode(65 + j)}. <MathText text={opt.text} /></span>
                            {opt.img && (
                              <img src={opt.img} alt={`Opsi ${String.fromCharCode(65 + j)}`} className="mt-1.5 max-h-32 rounded-md border object-contain" />
                            )}
                          </div>
                        );
                      })}
                    </div>
                    {(q.exp || q.expImg) && (
                      <div className="ml-9 text-sm bg-muted/50 rounded-md p-3">
                        {q.exp && (
                          <p><span className="font-semibold">Pembahasan: </span><MathText text={q.exp} /></p>
                        )}
                        {q.expImg && (
                          <img
                            src={q.expImg}
                            alt="Gambar pembahasan"
                            className="mt-2 max-h-48 rounded-lg border object-contain"
                          />
                        )}
                      </div>
                    )}
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </section>
      </SiteLayout>
    );
  }

  const q = questions[current];
  if (!q) return null;
  const minutes = timeLeft != null ? Math.floor(timeLeft / 60) : null;
  const seconds = timeLeft != null ? timeLeft % 60 : null;

  return (
    <SiteLayout>
      <section className="container mx-auto px-4 py-12 md:py-16 max-w-3xl">
        <div className="flex items-center justify-between mb-4">
          <div>
            <Badge variant="secondary" className="mb-2">{tryout.cat}</Badge>
            <h1 className="text-xl md:text-2xl font-bold">{tryout.title}</h1>
          </div>
          {timeLeft != null && (
            <div className={`flex items-center gap-2 px-4 py-2 rounded-md font-mono text-lg font-bold ${
              timeLeft < 60 ? "bg-destructive text-destructive-foreground" : "bg-muted"
            }`}>
              <Clock className="w-5 h-5" />
              {String(minutes).padStart(2, "0")}:{String(seconds).padStart(2, "0")}
            </div>
          )}
        </div>

        <div className="mb-6">
          <div className="flex items-center justify-between text-sm text-muted-foreground mb-2">
            <span>Soal {current + 1} dari {questions.length}</span>
            <span>{Object.keys(answers).length} terjawab</span>
          </div>
          <Progress value={((current + 1) / questions.length) * 100} />
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={current}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.25 }}
          >
            <Card className="overflow-hidden">
              <CardContent className="p-6 md:p-8">
                <p className="text-base md:text-lg font-medium mb-4 leading-relaxed break-words"><MathText text={q.q} /></p>
                {q.img && (
                  <div className="mb-5">
                    <img
                      src={q.img}
                      alt="Gambar soal"
                      className="max-h-56 w-auto rounded-xl border object-contain mx-auto block"
                    />
                  </div>
                )}
                <div className="space-y-2">
                  {q.opts.map((o, j) => {
                    const opt = normalizeOpt(o);
                    const selected = answers[current] === j;
                    return (
                      <button
                        key={j}
                        type="button"
                        onClick={() => setAnswers({ ...answers, [current]: j })}
                        className={`w-full text-left px-4 py-3 rounded-md border-2 transition-all flex items-start gap-3 ${
                          selected
                            ? "border-primary bg-primary/5"
                            : "border-border hover:border-primary/40"
                        }`}
                      >
                        <span className={`w-7 h-7 rounded-full flex items-center justify-center text-sm font-semibold flex-shrink-0 ${
                          selected ? "bg-primary text-primary-foreground" : "bg-muted text-foreground"
                        }`}>
                          {String.fromCharCode(65 + j)}
                        </span>
                        <span className="flex-1 min-w-0 break-words">
                          <MathText text={opt.text} />
                          {opt.img && (
                            <img src={opt.img} alt={`Opsi ${String.fromCharCode(65 + j)}`} className="mt-1.5 max-h-32 rounded-md border object-contain" />
                          )}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </AnimatePresence>

        <div className="flex justify-between mt-6">
          <Button variant="outline" onClick={() => setCurrent(Math.max(0, current - 1))} disabled={current === 0}>
            <ChevronLeft className="w-4 h-4 mr-1" /> Sebelumnya
          </Button>
          {current === questions.length - 1 ? (
            <Button onClick={() => setFinished(true)}>Selesai</Button>
          ) : (
            <Button onClick={() => setCurrent(Math.min(questions.length - 1, current + 1))}>
              Berikutnya <ChevronRight className="w-4 h-4 ml-1" />
            </Button>
          )}
        </div>

        <div className="mt-6 flex flex-wrap gap-1.5">
          {questions.map((_, i) => (
            <button
              key={i}
              onClick={() => setCurrent(i)}
              className={`w-9 h-9 rounded-md text-sm font-medium transition-colors ${
                i === current ? "bg-primary text-primary-foreground" :
                answers[i] !== undefined ? "bg-primary/15 text-primary" :
                "bg-muted hover:bg-muted/70"
              }`}
            >
              {i + 1}
            </button>
          ))}
        </div>
      </section>
    </SiteLayout>
  );
}
