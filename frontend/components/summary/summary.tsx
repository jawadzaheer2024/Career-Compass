"use client";
import Link from "next/link";
import { useState } from "react";
import { Check, Copy, FileText, Printer } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/common/empty-state";
import { Logo } from "@/components/common/logo";
import { EMPTY_ANALYSIS, EMPTY_ASSESSMENT, KEYS, useStored, type AnalysisStore, type AssessmentStore } from "@/hooks/use-stored";
import { useI18n } from "@/lib/i18n";
import { SCREENS, labelFor, type Question } from "@/lib/questions";
import type { Answers, Roadmap } from "@/types";

function findQ(key: string): Question | undefined {
  for (const s of SCREENS) for (const q of s.questions) if (q.key === key) return q;
}

export function Summary() {
  const { t, lang } = useI18n();
  const [{ analysis }, , aReady] = useStored<AnalysisStore>(KEYS.analysis, EMPTY_ANALYSIS);
  const [{ answers }, , sReady] = useStored<AssessmentStore>(KEYS.assessment, EMPTY_ASSESSMENT);
  const [roadmaps, , rReady] = useStored<Record<string, Roadmap>>(KEYS.roadmaps, {});
  const [copied, setCopied] = useState(false);

  if (!aReady || !sReady || !rReady) return <div className="py-24 text-center text-muted-foreground">{t("Loading")}…</div>;
  if (!analysis) return <EmptyState icon={FileText} title="No report to summarise" text="Complete the assessment to generate a summary you can share with a parent, teacher or counsellor." href="/assessment" cta="Start the assessment" />;

  const show = (key: keyof Answers): string => {
    const v = answers[key]; const q = findQ(key);
    if (v === undefined || v === "" || (Array.isArray(v) && !v.length)) return "";
    const one = (x: string) => (q ? t(labelFor(q, x, answers)) : x);
    return Array.isArray(v) ? (v as string[]).map(one).join(", ") : one(String(v));
  };

  const recs = analysis.recommendations;
  const steps = (roadmaps[recs[0].id]?.phases[0]?.tasks ?? []).slice(0, 3);
  const fallbackSteps = ["Shortlist 3–5 programmes or courses for your top path", "Check admission requirements and deadlines on each institution's website", "Talk to someone working in the field and ask what the first year looks like"];
  const nextSteps = steps.length ? steps : fallbackSteps.map((s) => t(s));
  const profile: [string, string][] = [
    ["Education level", show("education_level")], ["Country", show("country")], ["Field of study", show("current_field")],
    ["Favorite subjects", show("favorite_subjects")], ["Interests", show("interests")], ["Strongest skills", show("top_skills")],
    ["Education goal", show("edu_pathway")], ["Study abroad", show("study_abroad")], ["Preferred destinations", show("destinations")],
    ["Budget", show("budget")], ["Scholarship needed", show("scholarship")], ["Career location", show("location_pref")],
  ];
  const discuss = ["Are the top three paths realistic given our budget and location?", "Which entry requirements or exams should we prepare for first?", "What would make the second or third path a better choice?", "Who can we speak to (teacher, graduate, professional) to test these ideas?"];
  const date = new Date().toLocaleDateString(lang === "ur" ? "ur-PK" : "en-GB", { day: "numeric", month: "long", year: "numeric" });

  const asText = () => [
    `${t("Career guidance summary")}: ${answers.name} (${date})`, "",
    ...profile.filter(([, v]) => v).map(([k, v]) => `${t(k)}: ${v}`), "",
    t("Top 3 career paths"),
    ...recs.map((r) => `${r.rank}. ${r.field_name} (${r.compatibility.overall}%): ${r.short_description}`), "",
    `${t("Recommended education direction")}: ${analysis.education_direction}`, "",
    t("Suggested next steps"), ...nextSteps.map((s) => `- ${s}`), "",
    t("Scores are heuristic AI estimates, not predictions. Verify admissions, costs and scholarships with institutions."),
  ].join("\n");

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <div className="no-print mb-6 flex flex-wrap items-center justify-between gap-3">
        <div><h1 className="text-2xl sm:text-3xl">{t("Parent & counsellor summary")}</h1><p className="mt-1 text-sm text-muted-foreground">{t("A one-page overview to print, save as PDF, or copy and share.")}</p></div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={async () => { try { await navigator.clipboard.writeText(asText()); setCopied(true); toast.success(t("Summary copied.")); setTimeout(() => setCopied(false), 2000); } catch { toast.error(t("Couldn't copy. Use Print instead.")); } }}>{copied ? <Check /> : <Copy />} {t("Copy text")}</Button>
          <Button onClick={() => window.print()}><Printer /> {t("Print / Save PDF")}</Button>
        </div>
      </div>

      <article className="rounded-xl border bg-card p-7 shadow-soft sm:p-10">
        <header className="flex items-start justify-between gap-4 border-b pb-5">
          <div><p className="text-xs font-semibold uppercase tracking-wider text-accent">{t("Career guidance summary")}</p><h2 className="mt-1.5 text-2xl">{answers.name}</h2><p className="text-sm text-muted-foreground">{date}</p></div>
          <Logo className="scale-90" />
        </header>

        <section className="avoid-break mt-6"><h3 className="text-lg">{t("Student profile")}</h3>
          <p className="mt-2 text-sm">{analysis.profile_summary}</p>
          <dl className="mt-4 grid gap-x-8 gap-y-2.5 text-sm sm:grid-cols-2">
            {profile.filter(([, v]) => v).map(([k, v]) => <div key={k}><dt className="text-xs text-muted-foreground">{t(k)}</dt><dd>{v}</dd></div>)}
          </dl>
        </section>

        <section className="avoid-break mt-8"><h3 className="text-lg">{t("Top 3 career paths")}</h3>
          <ol className="mt-3 space-y-4">
            {recs.map((r) => (
              <li key={r.id} className="avoid-break rounded-lg border p-4">
                <div className="flex items-baseline justify-between gap-3"><p className="font-semibold">{r.rank}. {r.field_name}</p><p className="font-display text-lg font-semibold text-gold tabular-nums">{r.compatibility.overall}%</p></div>
                <p className="mt-1 text-sm text-muted-foreground">{r.short_description}</p>
                <p className="mt-2 text-sm"><b>{t("Degrees")}:</b> {[...r.education.bachelors, ...r.education.masters].slice(0, 3).join(" · ") || "–"}</p>
                <p className="text-sm"><b>{t("Entry roles")}:</b> {r.opportunities.entry_level.slice(0, 3).join(" · ")}</p>
                {r.challenges.barriers[0] && <p className="text-sm"><b>{t("Main challenge")}:</b> {r.challenges.barriers[0]}</p>}
              </li>
            ))}
          </ol>
        </section>

        <section className="avoid-break mt-8"><h3 className="text-lg">{t("Recommended education direction")}</h3><p className="mt-2 text-sm">{analysis.education_direction}</p></section>

        <section className="avoid-break mt-8 grid gap-8 sm:grid-cols-2">
          <div><h3 className="text-lg">{t("Suggested next steps")}</h3><ul className="mt-2 list-disc space-y-1.5 ps-5 text-sm">{nextSteps.map((s) => <li key={s}>{s}</li>)}</ul></div>
          <div><h3 className="text-lg">{t("Questions to discuss together")}</h3><ul className="mt-2 list-disc space-y-1.5 ps-5 text-sm">{discuss.map((s) => <li key={s}>{t(s)}</li>)}</ul></div>
        </section>

        <footer className="mt-8 border-t pt-4 text-xs text-muted-foreground">{t("Scores are heuristic AI estimates, not predictions. Verify admissions, costs and scholarships with institutions.")} {analysis.meta && `· ${t("Generated live by AI")}`}</footer>
      </article>
      <p className="no-print mt-4 text-center text-sm text-muted-foreground"><Link className="underline" href="/results">{t("Back to my report")}</Link></p>
    </div>
  );
}
