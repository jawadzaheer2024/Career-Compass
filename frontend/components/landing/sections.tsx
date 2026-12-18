"use client";
import Link from "next/link";
import { ArrowRight, BarChart3, Briefcase, CheckCircle2, ChevronDown, ClipboardList, FileText, GraduationCap, Languages, Lock, MessageCircle, Map as MapIcon, Target, Brain, Shuffle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Reveal } from "@/components/common/motion";
import { useI18n } from "@/lib/i18n";

const TINTS = ["bg-violet-100 dark:bg-violet-500/15", "bg-cyan-100 dark:bg-cyan-500/15", "bg-pink-100 dark:bg-pink-500/15", "bg-amber-100 dark:bg-amber-500/15"];

function Head({ eyebrow, title, text }: { eyebrow: string; title: string; text?: string }) {
  return (
    <Reveal className="max-w-2xl">
      <p className="inline-flex items-center gap-2 rounded-full bg-accent-soft px-4 py-1.5 text-sm font-bold text-accent">{eyebrow}</p>
      <h2 className="mt-4 text-balance text-3xl font-extrabold sm:text-5xl">{title}</h2>
      {text && <p className="mt-4 text-muted-foreground">{text}</p>}
    </Reveal>
  );
}

export function Stats() {
  const { t } = useI18n();
  const items = [["~4", "minutes to complete"], ["12", "short steps"], ["3", "tailored career paths"], ["6", "roadmap phases for each"]];
  return (
    <section aria-label="At a glance" className="bg-card">
      <dl className="mx-auto grid max-w-6xl grid-cols-2 gap-y-6 px-4 py-9 sm:px-6 md:grid-cols-4 md:divide-x md:rtl:divide-x-reverse">
        {items.map(([v, l]) => (
          <div key={l} className="px-4 text-center"><dd className="font-display text-5xl font-extrabold text-gradient">{v}</dd><dt className="mt-1 text-sm text-muted-foreground">{t(l)}</dt></div>
        ))}
      </dl>
    </section>
  );
}

export function HowItWorks() {
  const { t } = useI18n();
  const steps = [
    { icon: ClipboardList, title: "Tell us about you", text: "A short guided questionnaire on your studies, interests, strengths and goals. Progress saves automatically." },
    { icon: Brain, title: "AI analyses your profile", text: "The AI weighs your whole profile against your education level, budget and ambitions, not just keywords." },
    { icon: Target, title: "Get your top 3 fields", text: "Three ranked career fields, each with the reasoning, honest challenges and compatibility estimates." },
    { icon: MapIcon, title: "Follow your roadmap", text: "A phase-by-phase plan matched to where you are today, with tasks you can tick off." },
  ];
  return (
    <section id="how-it-works" className="scroll-mt-20 py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <Head eyebrow={t("How it works")} title={t("From self-discovery to an action plan in four steps")} />
        <ol className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((s, i) => (
            <li key={s.title} className={`rounded-3xl p-7 ${TINTS[i % 4]}`}>
              <Reveal delay={i * 0.07}>
                <div className="flex items-center justify-between"><span className="font-display text-4xl font-extrabold opacity-30">0{i + 1}</span><span className="grid size-11 place-items-center rounded-2xl bg-white/80 text-primary shadow-soft dark:bg-white/10"><s.icon className="size-5" /></span></div>
                <h3 className="mt-6 text-xl font-extrabold">{t(s.title)}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{t(s.text)}</p>
              </Reveal>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

export function Features() {
  const { t } = useI18n();
  const items = [
    { icon: GraduationCap, title: "Education-aware guidance", text: "High-school students get admission prep; graduates get Master's and specialization routes.", wide: true },
    { icon: MessageCircle, title: "Ask your counsellor", text: "Chat about your report: why a path was ranked, what to do next, what if things change." },
    { icon: Shuffle, title: "What-if scenarios", text: "Change your budget, pathway or study-abroad choice and see how your top 3 would shift." },
    { icon: Briefcase, title: "Live job-market panel", text: "Real, current remote openings for each path, with links to the original listings.", wide: true },
    { icon: FileText, title: "Parent & counsellor summary", text: "A clean one-page summary you can print or share to discuss your plan." },
    { icon: Languages, title: "English and Urdu", text: "Use the whole app and receive your report in English or اردو." },
    { icon: BarChart3, title: "Compare side by side", text: "Fit, effort and challenges for all three fields on one screen." },
    { icon: Lock, title: "Private by design", text: "Your answers live in your browser. Nothing is stored on our servers." },
  ];
  return (
    <section id="features" className="scroll-mt-20 bg-muted py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <Head eyebrow={t("Features")} title={t("Everything a good career counsellor would do")} text={t("Built to feel like a conversation with an experienced advisor, with the speed of AI.")} />
        <div className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {items.map((f, i) => (
            <Reveal key={f.title} delay={(i % 4) * 0.05} className={f.wide ? "lg:col-span-2" : ""}>
              <div className="group h-full rounded-3xl border bg-card p-6 transition-all hover:-translate-y-1 hover:shadow-soft">
                <span className={`grid size-12 place-items-center rounded-2xl ${TINTS[i % 4]}`}><f.icon className="size-6 text-primary" strokeWidth={1.8} /></span>
                <h3 className="mt-5 text-lg font-extrabold">{t(f.title)}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{t(f.text)}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Discovery() {
  const { t } = useI18n();
  const dims = ["Academic background", "Favorite subjects", "Interests & passions", "Skills & strengths", "Work style & personality", "Industry preferences", "Budget & location", "Long-term ambitions"];
  return (
    <section className="py-24">
      <div className="mx-auto grid max-w-6xl items-center gap-14 px-4 sm:px-6 lg:grid-cols-2">
        <Reveal>
          <p className="inline-flex items-center gap-2 rounded-full bg-accent-soft px-4 py-1.5 text-sm font-bold text-accent">{t("Career discovery")}</p>
          <h2 className="mt-4 text-balance text-3xl sm:text-4xl">{t("We look at the whole person, not one test score")}</h2>
          <p className="mt-4 text-muted-foreground">{t("Eight short sections, answered mostly by tapping options, build a rounded picture of you. The AI then weighs how well different career fields fit each part, and explains its reasoning so you can decide for yourself.")}</p>
          <p className="mt-6 border-s-2 border-gold ps-4 text-sm text-muted-foreground">{t("Compatibility scores are heuristic estimates to help you explore. They are not scientific predictions of success or employment.")}</p>
        </Reveal>
        <Reveal delay={0.1} className="grid grid-cols-2 gap-3">
          {dims.map((d) => (
            <div key={d} className="flex items-center gap-2.5 rounded-2xl border bg-card px-4 py-3.5 text-sm font-medium"><CheckCircle2 className="size-4 shrink-0 text-gold" /> {t(d)}</div>
          ))}
        </Reveal>
      </div>
    </section>
  );
}

export function Benefits() {
  const { t } = useI18n();
  const cols = [
    { title: "For students", items: ["Choose the right subjects and degree with confidence", "Understand admission prerequisites before you apply", "Explore scholarships and study-abroad options sensibly", "Avoid choosing a field only because it is popular"] },
    { title: "For graduates & career changers", items: ["Find a specialization that builds on your degree", "Plan a Master's, PhD or reskilling route", "Close skill gaps with a focused plan", "Turn projects and internships into career momentum"] },
  ];
  return (
    <section className="bg-muted py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <Head eyebrow={t("Benefits")} title={t("Guidance that fits your stage")} />
        <div className="mt-12 grid gap-6 md:grid-cols-2">
          {cols.map((c, i) => (
            <Reveal key={c.title} delay={i * 0.08}>
              <div className="h-full rounded-3xl border bg-card p-8">
                <h3 className="text-xl">{t(c.title)}</h3>
                <ul className="mt-5 space-y-3">{c.items.map((it) => <li key={it} className="flex gap-3 text-sm text-muted-foreground"><CheckCircle2 className="mt-0.5 size-4 shrink-0 text-success" /> {t(it)}</li>)}</ul>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Examples() {
  const { t } = useI18n();
  const ex = [
    { field: "Data Science & AI", score: 91, tag: "Technology", why: "Strong maths, love of problem-solving and an interest in social impact.", degrees: ["BSc Data Science", "MSc Artificial Intelligence"] },
    { field: "Public Health", score: 84, tag: "Healthcare", why: "Motivated by helping people, with strengths in research and communication.", degrees: ["BSc Public Health", "MPH"] },
    { field: "UX & Product Design", score: 78, tag: "Creative Tech", why: "Blends creativity with analytical thinking and a people-first mindset.", degrees: ["BDes Interaction Design", "UX certificate"] },
  ];
  return (
    <section id="examples" className="scroll-mt-20 py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <Head eyebrow={t("Example recommendations")} title={t("What your results could look like")} text={t("These are illustrative samples, not live AI output. Your report is generated from your own answers.")} />
        <div className="mt-12 grid gap-5 md:grid-cols-3">
          {ex.map((e, i) => (
            <Reveal key={e.field} delay={i * 0.07}>
              <article className="h-full rounded-3xl border bg-card p-6 shadow-soft">
                <div className="flex items-start justify-between gap-3">
                  <div><Badge variant="muted">{t(e.tag)}</Badge><h3 className="mt-3 text-lg">{t(e.field)}</h3></div>
                  <div className="text-end"><p className="font-display text-3xl font-semibold text-gold tabular-nums">{e.score}%</p><p className="text-[11px] text-muted-foreground">{t("Sample fit")}</p></div>
                </div>
                <p className="mt-4 text-sm text-muted-foreground">{t(e.why)}</p>
                <div className="mt-5 flex flex-wrap gap-2">{e.degrees.map((d) => <Badge key={d}>{t(d)}</Badge>)}</div>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Faq() {
  const { t } = useI18n();
  const qa = [
    ["Is my data stored on your servers?", "No. Your answers and reports are kept in your own browser. They are sent to the AI only when you generate a report or send a chat message, and they are not stored afterwards."],
    ["How accurate are the compatibility scores?", "They are heuristic estimates produced by AI to help you compare options. They are not scientifically validated predictions of success or employment."],
    ["Can I trust the admission and scholarship information?", "Treat it as general guidance. Requirements, fees and deadlines change, so always confirm with the institution or scholarship provider."],
    ["Which languages are supported?", "English and Urdu. Switch at any time from the top bar; your report and chat answers follow your choice."],
    ["Does it cost anything?", "No. Career Compass is free to use."],
  ];
  return (
    <section id="faq" className="scroll-mt-20 border-t bg-card py-24">
      <div className="mx-auto grid max-w-6xl gap-12 px-4 sm:px-6 lg:grid-cols-[1fr_1.6fr]">
        <Head eyebrow={t("FAQ")} title={t("Questions, answered")} />
        <div className="divide-y rounded-3xl border bg-card">
          {qa.map(([q, a]) => (
            <details key={q} className="group p-5">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-medium">{t(q)}<ChevronDown className="size-4 shrink-0 text-muted-foreground transition-transform group-open:rotate-180" /></summary>
              <p className="mt-3 text-sm text-muted-foreground">{t(a)}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

export function FinalCta() {
  const { t } = useI18n();
  return (
    <section className="px-4 py-20 sm:px-6">
      <Reveal className="relative mx-auto max-w-5xl overflow-hidden rounded-[2rem] bg-navy p-10 text-center text-white sm:p-16">
        <div className="paper absolute inset-0 opacity-60" aria-hidden="true" />
        <div className="relative">
          <h2 className="text-balance text-3xl font-extrabold text-white sm:text-5xl">{t("Ready to find a direction you believe in?")}</h2>
          <p className="mx-auto mt-4 max-w-xl text-white/70">{t("Answer a few questions and get three personalised career paths with a roadmap for each. It's free and your answers stay on your device.")}</p>
          <Button asChild size="lg" variant="gold" className="mt-8"><Link href="/assessment">{t("Discover My Career")} <ArrowRight className="rtl:-scale-x-100" /></Link></Button>
        </div>
      </Reveal>
    </section>
  );
}
