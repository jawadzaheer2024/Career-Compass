"use client";
import { Pencil, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useI18n } from "@/lib/i18n";
import { SECTIONS, labelFor, visibleQuestions, visibleScreens, type Question } from "@/lib/questions";
import type { Answers } from "@/types";

const SCALE_WORDS = ["", "Strongly left", "Leaning left", "Balanced", "Leaning right", "Strongly right"];

export function Review({ answers, onEdit, onSubmit, missing, submitting }: { answers: Answers; onEdit: (screenIndex: number) => void; onSubmit: () => void; missing: string[]; submitting: boolean }) {
  const { t } = useI18n();
  const screens = visibleScreens(answers);

  const display = (q: Question): string => {
    const v = answers[q.key];
    if (q.kind === "scale") return v ? `${t(q.low)} ← ${t(SCALE_WORDS[v as number])} → ${t(q.high)}` : "";
    if (Array.isArray(v)) return (v as string[]).map((x) => t(labelFor(q, x, answers))).join(", ");
    return typeof v === "string" && v ? (q.kind === "text" || q.kind === "textarea" ? v : t(labelFor(q, v, answers))) : "";
  };
  const clean = (l: string) => t(l).replace(/\s*[(（][^)）]*[)）]\s*$/, "");

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl sm:text-3xl">{t("Review your answers")}</h2>
        <p className="mt-2 text-muted-foreground">{t("Check everything looks right. You can edit any section before generating your report.")}</p>
      </div>
      {SECTIONS.map((section) => {
        const group = screens.map((s, i) => ({ s, i })).filter(({ s }) => s.section === section);
        if (!group.length) return null;
        return (
          <Card key={section} className="p-5">
            <h3 className="font-sans text-xs font-semibold uppercase tracking-wider text-accent">{t(section)}</h3>
            <div className="mt-3 divide-y">
              {group.map(({ s, i }) => (
                <div key={s.id} className="flex items-start justify-between gap-4 py-3">
                  <dl className="min-w-0 space-y-2">
                    {visibleQuestions(s, answers).map((q) => {
                      const text = display(q);
                      const isMissing = missing.includes(q.key);
                      return (
                        <div key={q.key}>
                          <dt className="text-xs text-muted-foreground">{clean(q.label)}</dt>
                          <dd className={isMissing ? "text-sm font-medium text-destructive" : "break-words text-sm"}>{text || (isMissing ? t("Required: please answer") : <span className="text-muted-foreground">{t("Skipped")}</span>)}</dd>
                        </div>
                      );
                    })}
                  </dl>
                  <Button variant="ghost" size="sm" onClick={() => onEdit(i)} aria-label={`${t("Edit")} ${t(s.title)}`}><Pencil /> {t("Edit")}</Button>
                </div>
              ))}
            </div>
          </Card>
        );
      })}
      <div className="rounded-xl border bg-accent-soft p-5">
        <p className="text-sm text-muted-foreground">{t("When you continue, your answers are sent to our server to be analysed by AI. They are not stored there afterwards.")}</p>
        <Button size="lg" className="mt-4 w-full sm:w-auto" onClick={onSubmit} disabled={submitting}><Sparkles /> {t("Generate my career report")}</Button>
      </div>
    </div>
  );
}
