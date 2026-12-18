"use client";
import Link from "next/link";
import { motion } from "framer-motion";
import { AlertCircle, Download, FileText, GraduationCap, MessageCircle, RefreshCw, Sparkles, Award } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useI18n } from "@/lib/i18n";
import type { Answers, CareerAnalysis } from "@/types";
import { Comparison } from "./comparison";
import { RecommendationCard } from "./recommendation-card";
import { WhatIf } from "./what-if";

export function Dashboard({ analysis, answers, name, stale, onRegenerate, onAdopt }: { analysis: CareerAnalysis; answers: Answers; name?: string; stale: boolean; onRegenerate: () => void; onAdopt: (a: Answers, an: CareerAnalysis) => void }) {
  const { t } = useI18n();
  const recs = analysis.recommendations;
  return (
    <div className="mx-auto max-w-6xl space-y-14 px-4 py-10 sm:px-6 sm:py-14">
      {stale && (
        <div role="status" className="no-print flex flex-wrap items-center justify-between gap-3 rounded-lg border border-warning/40 bg-warning/10 p-4 text-sm">
          <span className="flex items-center gap-2"><AlertCircle className="size-4 text-warning" /> {t("Your answers or language changed since this report was created.")}</span>
          <Button size="sm" onClick={onRegenerate}><RefreshCw /> {t("Regenerate report")}</Button>
        </div>
      )}

      <motion.header initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} className="relative overflow-hidden rounded-3xl bg-navy p-7 text-white sm:p-10">
        <div className="paper absolute inset-0 opacity-50" aria-hidden="true" />
        <div className="relative grid gap-8 lg:grid-cols-[1.5fr_1fr]">
          <div>
            <p className="flex items-center gap-3 text-sm font-semibold text-gold">{t("Your personalised career report")}</p>
            <h1 className="mt-4 text-3xl text-white sm:text-4xl">{name ? t("{name}, here's what we found", { name }) : t("Here's what we found")}</h1>
            <p className="mt-4 text-white/80">{analysis.profile_summary}</p>
            <div className="mt-6 flex gap-3 rounded-lg border border-white/10 bg-white/5 p-4 text-sm"><GraduationCap className="mt-0.5 size-5 shrink-0 text-gold" /><div><p className="font-semibold">{t("Recommended education direction")}</p><p className="mt-1 text-white/75">{analysis.education_direction}</p></div></div>
          </div>
          <div className="space-y-6">
            <div><p className="text-xs font-semibold uppercase tracking-wider text-gold">{t("Main strengths")}</p><div className="mt-2.5 flex flex-wrap gap-2">{analysis.key_strengths.map((s) => <span key={s} className="rounded-full border border-white/25 px-3 py-1 text-xs">{s}</span>)}</div></div>
            <div><p className="text-xs font-semibold uppercase tracking-wider text-gold">{t("Key interests")}</p><div className="mt-2.5 flex flex-wrap gap-2">{analysis.key_interests.map((s) => <span key={s} className="rounded-full border border-white/25 px-3 py-1 text-xs">{s}</span>)}</div></div>
          </div>
        </div>
      </motion.header>

      <div className="no-print -mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Link href="/counsellor" className="group flex items-center gap-3 rounded-xl border bg-card p-4 transition-colors hover:border-gold"><span className="grid size-10 place-items-center rounded-lg bg-accent-soft text-primary"><MessageCircle className="size-5" /></span><span className="text-sm"><b className="block">{t("Ask your counsellor")}</b><span className="text-muted-foreground">{t("Chat about your report")}</span></span></Link>
        <Link href="/scholarships" className="group flex items-center gap-3 rounded-xl border bg-card p-4 transition-colors hover:border-gold"><span className="grid size-10 place-items-center rounded-lg bg-accent-soft text-primary"><Award className="size-5" /></span><span className="text-sm"><b className="block">{t("Scholarship options for you")}</b><span className="text-muted-foreground">{t("Programmes matched to your goals")}</span></span></Link>
        <Link href="/summary" className="group flex items-center gap-3 rounded-xl border bg-card p-4 transition-colors hover:border-gold"><span className="grid size-10 place-items-center rounded-lg bg-accent-soft text-primary"><FileText className="size-5" /></span><span className="text-sm"><b className="block">{t("Parent & counsellor summary")}</b><span className="text-muted-foreground">{t("One page to print or share")}</span></span></Link>
        <button type="button" onClick={() => window.print()} className="group flex items-center gap-3 rounded-xl border bg-card p-4 text-start transition-colors hover:border-gold"><span className="grid size-10 place-items-center rounded-lg bg-accent-soft text-primary"><Download className="size-5" /></span><span className="text-sm"><b className="block">{t("Download PDF")}</b><span className="text-muted-foreground">{t("Save this report")}</span></span></button>
      </div>

      <section aria-labelledby="top3-h">
        <div className="mb-8"><h2 id="top3-h" className="text-2xl">{t("Your top 3 career fields")}</h2><p className="mt-1 text-muted-foreground">{t("Ranked by overall fit with your profile. Open any to see the full pathway and roadmap.")}</p></div>
        <div className="grid gap-6 pt-1 lg:grid-cols-3">{recs.map((r, i) => <RecommendationCard key={r.id} rec={r} index={i} />)}</div>
      </section>

      <Comparison recs={recs} />
      <div className="no-print"><WhatIf answers={answers} analysis={analysis} onAdopt={onAdopt} /></div>

      <Card className="flex flex-col items-start justify-between gap-4 p-6 sm:flex-row sm:items-center">
        <p className="max-w-3xl text-sm text-muted-foreground">
          {analysis.disclaimer || t("Compatibility scores are heuristic estimates to support your thinking, not scientific predictions.")}{" "}
          {t("This report is general guidance. It doesn't guarantee admission, scholarships, employment or income. Always verify requirements with institutions.")}
          {analysis.meta && <span className="mt-1 block text-xs">{t("Generated live by AI")} ({analysis.meta.model}{analysis.meta.fallback_used ? ` · ${t("automatic fallback")}` : ""}).</span>}
        </p>
        <div className="no-print flex shrink-0 gap-2">
          <Button variant="outline" asChild><Link href="/assessment">{t("Edit answers")}</Link></Button>
          <Button variant="soft" onClick={onRegenerate}><RefreshCw /> {t("Regenerate")}</Button>
        </div>
      </Card>
    </div>
  );
}
