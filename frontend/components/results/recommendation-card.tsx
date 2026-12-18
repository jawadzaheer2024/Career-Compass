"use client";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Briefcase, GraduationCap } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ScoreRing } from "@/components/common/score-ring";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import type { CareerRecommendation } from "@/types";

export function RecommendationCard({ rec, index }: { rec: CareerRecommendation; index: number }) {
  const { t } = useI18n();
  const top = rec.rank === 1;
  const degrees = [...rec.education.bachelors, ...rec.education.masters].slice(0, 3);
  return (
    <motion.article
      initial={{ opacity: 0, y: 22 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.12 + index * 0.1, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      className={cn("relative flex h-full flex-col rounded-3xl border bg-card p-6 shadow-soft transition-shadow hover:shadow-md", top && "border-gold ring-1 ring-gold/40")}
    >
      {top && <span className="absolute -top-3 start-5 rounded-full bg-gold px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#14100a]">{t("Best match")}</span>}
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">#{rec.rank} · {rec.industry_category || t("Career field")}</p>
          <h3 className={cn("mt-2 leading-snug", top ? "text-2xl" : "text-xl")}>{rec.field_name}</h3>
        </div>
        <ScoreRing value={rec.compatibility.overall} size={top ? 80 : 68} stroke={6} label={t("Compatibility")} />
      </div>
      <p className="mt-3 text-sm text-muted-foreground">{rec.short_description}</p>
      <div className="mt-4 border-s-2 border-gold ps-4">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-accent">{t("Why it fits you")}</p>
        <p className="mt-1 text-sm">{rec.why_it_matches}</p>
      </div>
      <div className="mt-5 space-y-3 text-sm">
        {degrees.length > 0 && <div className="flex gap-2.5"><GraduationCap className="mt-0.5 size-4 shrink-0 text-gold" /><div className="flex flex-wrap gap-1.5">{degrees.map((d) => <Badge key={d} variant="muted">{d}</Badge>)}</div></div>}
        <div className="flex gap-2.5"><Briefcase className="mt-0.5 size-4 shrink-0 text-gold" /><p className="text-muted-foreground">{[...rec.opportunities.entry_level, ...rec.opportunities.mid_level].slice(0, 3).join(" · ")}</p></div>
      </div>
      <div className="mt-6 flex-1" />
      <Button asChild variant={top ? "default" : "outline"} className="w-full"><Link href={`/roadmap/${rec.id}#roadmap`}>{t("View Full Roadmap")} <ArrowRight className="rtl:-scale-x-100" /></Link></Button>
    </motion.article>
  );
}
