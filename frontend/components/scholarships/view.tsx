"use client";
import { Award } from "lucide-react";
import { EmptyState } from "@/components/common/empty-state";
import { EMPTY_ASSESSMENT, KEYS, useStored, type AssessmentStore } from "@/hooks/use-stored";
import { useI18n } from "@/lib/i18n";
import { ScholarshipPanel } from "./panel";

export function ScholarshipsView() {
  const { t } = useI18n();
  const [{ answers }, , ready] = useStored<AssessmentStore>(KEYS.assessment, EMPTY_ASSESSMENT);
  if (!ready) return <div className="mx-auto max-w-3xl px-4 py-20 text-center text-muted-foreground">{t("Loading")}…</div>;
  if (!answers.edu_pathway && !answers.education_level) {
    return <EmptyState icon={Award} title="Answer a few questions first" text="Scholarship matches depend on your education level, goals and destinations. Answer those questions and we'll show relevant programmes." href="/assessment" cta="Start assessment" />;
  }
  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 sm:py-14">
      <p className="inline-flex items-center gap-2 rounded-full bg-accent-soft px-4 py-1.5 text-sm font-bold text-accent"><Award className="size-4" /> {t("Scholarships")}</p>
      <h1 className="mt-4 text-3xl font-extrabold sm:text-5xl">{t("Scholarship options for you")}</h1>
      <p className="mt-3 max-w-2xl text-muted-foreground">{t("Matched to your education goals, destinations and funding needs. These are well-established programmes, so open the official site to check what is open now.")}</p>
      <div className="mt-8"><ScholarshipPanel answers={answers} /></div>
    </div>
  );
}
