"use client";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Check, GraduationCap, Languages, Map as MapIcon, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/lib/i18n";

function ReportPreview() {
  const { t } = useI18n();
  const rows = [["Educational Technology", 88], ["Data Science & Analytics", 82], ["UX & Product Design", 78]] as const;
  return (
    <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2, duration: 0.7 }} className="relative mx-auto w-full max-w-md" aria-hidden="true">
      <div className="absolute -inset-4 -z-10 rounded-[2rem] bg-primary/15 blur-2xl" />
      <div className="rounded-3xl border bg-card p-6 shadow-[0_30px_70px_-28px_rgb(125_42_232/0.45)]">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">{t("Sample report preview")}</p>
            <p className="mt-0.5 font-display text-lg font-semibold">{t("Your top 3 career fields")}</p>
          </div>
          <span className="rounded-full border px-2.5 py-1 text-[11px] text-muted-foreground">{t("Illustrative")}</span>
        </div>
        <ul className="mt-5 space-y-4">
          {rows.map(([name, v], i) => (
            <li key={name}>
              <div className="flex items-baseline justify-between text-sm"><span className="font-medium"><span className="me-2 text-muted-foreground">0{i + 1}</span>{name}</span><span className="font-display font-semibold tabular-nums">{v}%</span></div>
              <div className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-muted"><motion.div className="h-full rounded-full bg-gradient-to-r from-primary to-gold" initial={{ width: 0 }} animate={{ width: `${v}%` }} transition={{ delay: 0.6 + i * 0.15, duration: 0.9, ease: "easeOut" }} /></div>
            </li>
          ))}
        </ul>
        <div className="mt-6 rounded-2xl bg-muted p-4">
          <div className="flex items-center justify-between text-xs"><span className="flex items-center gap-1.5 font-semibold"><MapIcon className="size-3.5 text-gold" /> {t("Roadmap · Phase 1 Foundation")}</span><span className="text-muted-foreground">2/4</span></div>
          <ul className="mt-2.5 space-y-1.5 text-xs text-muted-foreground">
            <li className="flex items-center gap-2"><Check className="size-3.5 text-success" /> <s>{t("Complete core maths prerequisites")}</s></li>
            <li className="flex items-center gap-2"><Check className="size-3.5 text-success" /> <s>{t("Shortlist 5 programmes")}</s></li>
            <li className="flex items-center gap-2"><span className="size-3.5 rounded-sm border" /> {t("Draft your statement of purpose")}</li>
          </ul>
        </div>
      </div>
      <motion.div animate={{ y: [0, -6, 0] }} transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }} className="absolute -bottom-5 -start-4 hidden items-center gap-2.5 rounded-2xl border bg-card p-3 shadow-soft sm:flex">
        <span className="grid size-8 place-items-center rounded-xl bg-accent-soft text-primary"><MessageCircle className="size-4" /></span>
        <span className="text-xs"><b className="block text-sm">{t("Ask your counsellor")}</b>{t("Follow-up questions, answered")}</span>
      </motion.div>
    </motion.div>
  );
}

export function Hero() {
  const { t } = useI18n();
  return (
    <section className="relative overflow-hidden border-b-0">
      <div className="paper absolute inset-0" aria-hidden="true" />
      <div className="relative mx-auto grid max-w-6xl items-center gap-14 px-4 pb-24 pt-16 sm:px-6 lg:grid-cols-[1.05fr_0.95fr] lg:pt-24">
        <div>
          <motion.p initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="inline-flex items-center gap-2 rounded-full bg-card/80 px-4 py-1.5 text-sm font-bold text-accent shadow-soft ring-1 ring-border">
            <span className="size-2 rounded-full bg-gold" /> {t("Personal AI Career Counsellor")}
          </motion.p>
          <motion.h1 initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.06, duration: 0.6 }} className="mt-5 text-balance text-4xl font-extrabold leading-[1.08] sm:text-5xl lg:text-[3.8rem]">
            {t("Your Future Starts With")} <span className="text-gradient">{t("Understanding Yourself.")}</span>
          </motion.h1>
          <motion.p initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.14, duration: 0.6 }} className="mt-6 max-w-xl text-lg text-muted-foreground">
            {t("Discover the career paths that match your interests, strengths, and ambitions. Let AI help you build a roadmap toward your future.")}
          </motion.p>
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.22, duration: 0.6 }} className="mt-9 flex flex-wrap gap-3">
            <Button asChild size="lg"><Link href="/assessment">{t("Discover My Career")} <ArrowRight className="rtl:-scale-x-100" /></Link></Button>
            <Button asChild size="lg" variant="outline"><Link href="/#how-it-works">{t("Explore How It Works")}</Link></Button>
          </motion.div>
          <motion.ul initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.45 }} className="mt-10 flex flex-wrap gap-x-7 gap-y-2.5 text-sm text-muted-foreground">
            <li className="flex items-center gap-2"><GraduationCap className="size-4 text-gold" /> {t("Bachelor's to PhD pathways")}</li>
            <li className="flex items-center gap-2"><Languages className="size-4 text-gold" /> {t("English and Urdu")}</li>
            <li className="flex items-center gap-2"><Check className="size-4 text-gold" /> {t("About 4 minutes, free")}</li>
          </motion.ul>
        </div>
        <ReportPreview />
      </div>
    </section>
  );
}
