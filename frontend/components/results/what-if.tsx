"use client";
import { useMemo, useState } from "react";
import { ArrowDown, ArrowRight, ArrowUp, Check, Loader2, Minus, Shuffle, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ErrorState } from "@/components/common/error-state";
import { ApiError, analyzeCareer } from "@/lib/api";
import { useConfirm } from "@/components/common/confirm";
import { useI18n } from "@/lib/i18n";
import { SCREENS, optLabel, optValue, resolveOptions } from "@/lib/questions";
import type { Answers, ApiErrorInfo, CareerAnalysis } from "@/types";

const KEYS = ["edu_pathway", "budget", "scholarship", "study_abroad", "location_pref", "financial_priority"] as const;

const norm = (s: string) => s.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();

export function WhatIf({ answers, analysis, onAdopt }: { answers: Answers; analysis: CareerAnalysis; onAdopt: (a: Answers, an: CareerAnalysis) => void }) {
  const { t, lang } = useI18n();
  const confirm = useConfirm();
  const [changes, setChanges] = useState<Partial<Answers>>({});
  const [result, setResult] = useState<{ analysis: CareerAnalysis; answers: Answers } | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<ApiErrorInfo | null>(null);

  const questions = useMemo(() => KEYS.map((k) => {
    for (const s of SCREENS) for (const q of s.questions) if (q.key === k && q.kind === "single") return q;
    return null;
  }).filter((q): q is NonNullable<typeof q> => !!q), []);

  const changed = KEYS.filter((k) => changes[k] !== undefined && changes[k] !== answers[k]);

  const run = async () => {
    const merged = { ...answers, ...changes } as Answers;
    if (merged.edu_pathway !== answers.edu_pathway) merged.degree_type = "";
    setLoading(true); setError(null);
    try {
      const an = await analyzeCareer(merged, lang);
      setResult({ analysis: an, answers: merged });
      toast.success(t("Scenario ready. Compare it with your current report below."));
    } catch (e) {
      setError(e instanceof ApiError ? e.info : { code: "unknown", message: "Something unexpected happened. Your answers are saved.", retryable: true });
    } finally { setLoading(false); }
  };

  const original = analysis.recommendations;
  const rows = result?.analysis.recommendations.map((r) => {
    const idx = original.findIndex((o) => norm(o.field_name) === norm(r.field_name));
    return { r, idx, delta: idx >= 0 ? r.compatibility.overall - original[idx].compatibility.overall : null };
  });

  return (
    <section aria-labelledby="whatif-h">
      <Card className="p-6 sm:p-8">
        <div className="flex items-start gap-4">
          <span className="grid size-11 shrink-0 place-items-center rounded-lg bg-accent-soft text-primary"><Shuffle className="size-5" /></span>
          <div>
            <h2 id="whatif-h" className="text-2xl">{t("What if…?")}</h2>
            <p className="mt-1 max-w-2xl text-muted-foreground">{t("Change a few circumstances and see how your top 3 would shift. Your saved report stays untouched unless you choose to keep the scenario.")}</p>
          </div>
        </div>

        <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {questions.map((q) => {
            const cur = (changes[q.key] ?? answers[q.key] ?? "") as string;
            const diff = changes[q.key] !== undefined && changes[q.key] !== answers[q.key];
            return (
              <label key={q.key} className="block text-sm">
                <span className="mb-1.5 flex items-center gap-2 font-medium">{t(q.label)}{diff && <Badge variant="warning">{t("changed")}</Badge>}</span>
                <select value={cur} onChange={(e) => setChanges((c) => ({ ...c, [q.key]: e.target.value }))} className="h-10 w-full rounded-lg border border-input bg-card px-3 text-sm focus-visible:border-ring focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-ring/15">
                  {resolveOptions(q, answers).map((o) => <option key={optValue(o)} value={optValue(o)}>{t(optLabel(o))}{optValue(o) === answers[q.key] ? ` (${t("current")})` : ""}</option>)}
                </select>
              </label>
            );
          })}
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-3">
          <Button onClick={run} disabled={loading || changed.length === 0}>{loading ? <Loader2 className="animate-spin" /> : <Sparkles />} {loading ? t("Running scenario…") : t("Run scenario")}</Button>
          {changed.length > 0 && !loading && <Button variant="ghost" onClick={() => { setChanges({}); setResult(null); }}>{t("Reset")}</Button>}
          {changed.length === 0 && <span className="text-sm text-muted-foreground">{t("Change at least one option to run a scenario.")}</span>}
        </div>

        {error && <div className="mt-6"><ErrorState error={error} retrying={loading} onRetry={run} /></div>}

        {rows && result && (
          <div className="mt-8 border-t pt-6" aria-live="polite">
            <h3 className="text-lg">{t("Scenario results")}</h3>
            <ul className="mt-4 divide-y rounded-lg border">
              {rows.map(({ r, idx, delta }, i) => (
                <li key={r.id} className="flex flex-wrap items-center justify-between gap-3 p-4">
                  <div className="min-w-0"><p className="text-xs text-muted-foreground">#{i + 1}</p><p className="font-medium">{r.field_name}</p><p className="mt-0.5 line-clamp-2 text-sm text-muted-foreground">{r.why_it_matches}</p></div>
                  <div className="flex items-center gap-3 text-sm">
                    <span className="font-display text-xl font-semibold tabular-nums">{r.compatibility.overall}%</span>
                    {idx < 0 ? <Badge variant="warning">{t("New in your top 3")}</Badge> : (
                      <>
                        <Badge variant="muted">{idx === i ? <><Minus className="size-3" /> {t("same rank")}</> : idx > i ? <><ArrowUp className="size-3 text-success" /> {t("from #{n}", { n: idx + 1 })}</> : <><ArrowDown className="size-3 text-warning" /> {t("from #{n}", { n: idx + 1 })}</>}</Badge>
                        {delta !== null && delta !== 0 && <span className={delta > 0 ? "font-semibold text-success" : "font-semibold text-warning"} dir="ltr">{delta > 0 ? "+" : ""}{delta}</span>}
                      </>
                    )}
                  </div>
                </li>
              ))}
            </ul>
            <p className="mt-3 text-xs text-muted-foreground">{t("Scores are heuristic estimates and can vary slightly between runs.")}</p>
            <div className="mt-4 flex flex-wrap gap-3">
              <Button onClick={async () => { if (await confirm({ title: "Replace your report?", message: "Replace your current report with this scenario? Your roadmap progress will reset.", confirmLabel: "Yes, replace it", danger: true })) { onAdopt(result.answers, result.analysis); setResult(null); setChanges({}); } }}><Check /> {t("Keep this scenario as my report")} <ArrowRight className="hidden" /></Button>
              <Button variant="outline" onClick={() => setResult(null)}>{t("Discard")}</Button>
            </div>
          </div>
        )}
      </Card>
    </section>
  );
}
