"use client";
import { AnimatePresence, motion } from "framer-motion";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Check, RotateCcw, Award } from "lucide-react";
import { toast } from "sonner";
import { ScholarshipPanel } from "@/components/scholarships/panel";
import { useConfirm } from "@/components/common/confirm";
import { useI18n } from "@/lib/i18n";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { EMPTY_ASSESSMENT, KEYS, useStored, type AssessmentStore } from "@/hooks/use-stored";
import { SCREENS, SECTIONS, missingRequired, optValue, resolveOptions, validateScreen, visibleQuestions, visibleScreens } from "@/lib/questions";
import type { Answers } from "@/types";
import { QuestionField } from "./fields";
import { Review } from "./review";

export function Wizard() {
  const router = useRouter();
  const { t } = useI18n();
  const confirm = useConfirm();
  const [store, setStore, ready] = useStored<AssessmentStore>(KEYS.assessment, EMPTY_ASSESSMENT);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [dir, setDir] = useState(1);
  const [missing, setMissing] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [savedAt, setSavedAt] = useState(false);
  const topRef = useRef<HTMLDivElement>(null);
  const welcomed = useRef(false);

  const { answers } = store;
  const screens = visibleScreens(answers);
  const step = Math.min(store.step, screens.length); // screens.length === review step
  const isReview = step >= screens.length;
  const screen = screens[step];

  useEffect(() => {
    if (ready && !welcomed.current) {
      welcomed.current = true;
      if (store.step > 0 || Object.keys(store.answers).length > 0) toast.success(t("Welcome back. We restored your saved progress."));
    }
  }, [ready, store]);

  const patch = useCallback((s: Partial<AssessmentStore>) => {
    setStore((prev) => ({ ...prev, ...s, updatedAt: new Date().toISOString() }));
    setSavedAt(true);
  }, [setStore]);

  useEffect(() => {
    if (!savedAt) return;
    const t = setTimeout(() => setSavedAt(false), 1800);
    return () => clearTimeout(t);
  }, [savedAt]);

  const onChange = (key: string, value: unknown) => {
    const next: Answers = { ...answers, [key]: value };
    // Keep dependent answers consistent.
    if (key === "edu_pathway" && answers.degree_type) {
      const q = SCREENS_BY_KEY("degree_type");
      if (q && !resolveOptions(q, next).some((o) => optValue(o) === answers.degree_type)) next.degree_type = "";
    }
    patch({ answers: next, submitted: false });
    if (errors[key]) setErrors((e) => { const { [key]: _, ...rest } = e; return rest; });
  };

  const go = (to: number, direction: number) => {
    setDir(direction);
    patch({ step: to });
    requestAnimationFrame(() => topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
  };

  const next = () => {
    const errs = validateScreen(screen, answers);
    setErrors(errs);
    if (Object.keys(errs).length) {
      toast.error(t("Please answer the required questions to continue."));
      document.getElementById(`q-${Object.keys(errs)[0]}`)?.focus();
      return;
    }
    go(step + 1, 1);
  };

  const submit = () => {
    const miss = missingRequired(answers);
    if (miss.length) {
      setMissing(miss.map((m) => m.key));
      const idx = screens.findIndex((s) => s.id === miss[0].screenId);
      toast.error(t("{n} required answers are missing.", { n: miss.length }));
      setErrors(validateScreen(screens[idx], answers));
      go(idx, -1);
      return;
    }
    setSubmitting(true);
    patch({ submitted: true });
    toast.success(t("Assessment complete! Preparing your report."));
    router.push("/results");
  };

  const restart = async () => {
    if (!(await confirm({ title: "Start over?", message: "This clears your saved answers and results on this device.", confirmLabel: "Yes, start over", danger: true }))) return;
    setStore(EMPTY_ASSESSMENT);
    ["cc:analysis", "cc:roadmaps", "cc:progress"].forEach((k) => window.localStorage.removeItem(k));
    setErrors({});
    setMissing([]);
    setDir(-1);
  };

  if (!ready) return <div className="mx-auto max-w-3xl px-4 py-20 text-center text-muted-foreground">{t("Preparing your assessment")}…</div>;

  const sectionIdx = isReview ? SECTIONS.length : SECTIONS.indexOf(screen.section as (typeof SECTIONS)[number]);
  const pct = (step / (screens.length + 1)) * 100;
  const remaining = screens.length - step;
  let qNumber = screens.slice(0, step).reduce((n, s) => n + visibleQuestions(s, answers).length, 0);
  const jump = (section: string) => {
    const idx = screens.findIndex((x) => x.section === section);
    if (idx >= 0 && idx <= Math.max(step, store.step)) go(idx, idx > step ? 1 : -1);
  };

  return (
    <div ref={topRef} className="mx-auto grid max-w-5xl scroll-mt-24 gap-10 px-4 py-8 sm:px-6 sm:py-12 lg:grid-cols-[230px_minmax(0,1fr)]">
      <aside className="hidden lg:block">
        <div className="sticky top-24 space-y-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{t("Career assessment")}</p>
            <p className="mt-1 text-sm text-muted-foreground">{isReview ? t("Final review") : t("About {n} min left", { n: Math.max(1, Math.ceil(remaining / 3)) })}</p>
          </div>
          <ol className="space-y-1" aria-label="Sections">
            {SECTIONS.map((sec, i) => {
              const done = i < sectionIdx; const current = i === sectionIdx;
              return (
                <li key={sec}>
                  <button type="button" onClick={() => jump(sec)} aria-current={current ? "step" : undefined} className={`flex w-full items-center gap-3 rounded-lg px-2.5 py-2 text-start text-sm transition-colors ${current ? "bg-accent-soft font-semibold text-primary" : done ? "text-foreground hover:bg-muted" : "text-muted-foreground"}`}>
                    <span className={`grid size-6 shrink-0 place-items-center rounded-full text-xs font-semibold ${done ? "bg-primary text-white" : current ? "border-2 border-primary" : "border border-input"}`}>{done ? <Check className="size-3.5" strokeWidth={3} /> : i + 1}</span>
                    {t(sec)}
                  </button>
                </li>
              );
            })}
          </ol>
          {(step > 0 || Object.keys(answers).length > 0) && <Button variant="ghost" size="sm" onClick={restart}><RotateCcw /> {t("Start over")}</Button>}
        </div>
      </aside>

      <div className="min-w-0">
        <div className="mb-8 space-y-3">
          <div className="flex items-center justify-between gap-3 text-sm">
            <p className="font-semibold">{isReview ? t("Final review") : t("Step {n} of {total}", { n: step + 1, total: screens.length + 1 })}<span className="ms-2 font-normal text-muted-foreground lg:hidden">{!isReview && `· ${t(screen.section)}`}</span></p>
            <div className="flex items-center gap-3">
              <span aria-live="polite" className="flex items-center gap-1 text-xs text-success transition-opacity" style={{ opacity: savedAt ? 1 : 0 }}><Check className="size-3.5" /> {t("Saved")}</span>
              {(step > 0 || Object.keys(answers).length > 0) && <Button variant="ghost" size="sm" className="lg:hidden" onClick={restart}><RotateCcw /> {t("Start over")}</Button>}
            </div>
          </div>
          <Progress value={pct} label="Assessment progress" />
        </div>

        <AnimatePresence mode="wait" custom={dir}>
          <motion.div key={isReview ? "review" : screen.id} custom={dir} initial={{ opacity: 0, x: 40 * dir }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -40 * dir }} transition={{ duration: 0.28, ease: "easeOut" }}>
            {isReview ? (
              <Review answers={answers} missing={missing} submitting={submitting} onEdit={(i) => go(i, -1)} onSubmit={submit} />
            ) : (
              <div className="space-y-6">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-accent">{t(screen.section)}</p>
                  <h1 className="mt-1.5 text-2xl font-bold sm:text-3xl">{t(screen.title)}</h1>
                  <p className="mt-2 text-muted-foreground">{t(screen.subtitle)}</p>
                </div>
                <div className="space-y-9 rounded-xl border bg-card p-5 shadow-soft sm:p-8">
                  {visibleQuestions(screen, answers).map((q) => {
                    qNumber += 1;
                    return <QuestionField key={q.key} q={q} answers={answers} index={qNumber} error={errors[q.key]} onChange={onChange} />;
                  })}
                </div>
                {screen.id === "budget" && answers.edu_pathway && (
                  <div className="rounded-3xl border-2 border-dashed border-primary/30 bg-accent-soft/40 p-5 sm:p-6">
                    <h2 className="flex items-center gap-2 text-lg font-extrabold"><Award className="size-5 text-primary" /> {t("Scholarships you could explore")}</h2>
                    <p className="mb-4 mt-1 text-sm text-muted-foreground">{t("A quick preview based on your answers so far. It updates as you answer.")}</p>
                    <ScholarshipPanel answers={answers} compact />
                  </div>
                )}
              </div>
            )}
          </motion.div>
        </AnimatePresence>

        {!isReview && (
          <div className="mt-8 flex items-center justify-between">
            <Button variant="outline" onClick={() => go(step - 1, -1)} disabled={step === 0}><ArrowLeft className="rtl:-scale-x-100" /> {t("Back")}</Button>
            <Button onClick={next}>{step === screens.length - 1 ? t("Review answers") : t("Next")} <ArrowRight className="rtl:-scale-x-100" /></Button>
          </div>
        )}
        {isReview && <div className="mt-8"><Button variant="outline" onClick={() => go(screens.length - 1, -1)}><ArrowLeft className="rtl:-scale-x-100" /> {t("Back to questions")}</Button></div>}
      </div>
    </div>
  );
}

function SCREENS_BY_KEY(key: string) {
  for (const s of SCREENS) for (const q of s.questions) if (q.key === key && (q.kind === "single" || q.kind === "multi")) return q;
  return null;
}
