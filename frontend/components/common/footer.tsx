"use client";
import Link from "next/link";
import { useI18n } from "@/lib/i18n";
import { Logo } from "./logo";

export function Footer() {
  const { t } = useI18n();
  return (
    <footer className="border-t bg-card">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-[1.6fr_1fr_1fr_1fr]">
        <div>
          <Logo />
          <p className="mt-4 max-w-xs text-sm text-muted-foreground">{t("AI-assisted career guidance for students and graduates. General guidance only, not a guarantee of admission, employment or income.")}</p>
        </div>
        <div>
          <h4 className="text-sm">{t("Product")}</h4>
          <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
            <li><Link className="hover:text-foreground" href="/assessment">{t("Career assessment")}</Link></li>
            <li><Link className="hover:text-foreground" href="/results">{t("My report")}</Link></li>
            <li><Link className="hover:text-foreground" href="/counsellor">{t("Ask the counsellor")}</Link></li>
            <li><Link className="hover:text-foreground" href="/summary">{t("Parent summary")}</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="text-sm">{t("Learn more")}</h4>
          <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
            <li><Link className="hover:text-foreground" href="/#how-it-works">{t("How it works")}</Link></li>
            <li><Link className="hover:text-foreground" href="/#features">{t("Features")}</Link></li>
            <li><Link className="hover:text-foreground" href="/#faq">{t("FAQ")}</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="text-sm">{t("Your data")}</h4>
          <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
            <li>{t("Answers stay on your device.")}</li>
            <li>{t("Scores are heuristic estimates.")}</li>
            <li>{t("Verify admissions with the institution.")}</li>
          </ul>
        </div>
      </div>
      <div className="flex flex-col items-center justify-center gap-1 border-t py-5 text-center text-xs text-muted-foreground sm:flex-row sm:gap-3">
        <span>© {new Date().getFullYear()} Career Compass</span>
        <span className="hidden sm:inline" aria-hidden="true">·</span>
        <span><a href="https://www.linkedin.com/in/qazijawadzaheer/" target="_blank" rel="noopener noreferrer" className="font-bold text-primary underline-offset-4 hover:underline">Qazi Jawad Zaheer</a></span>
      </div>
    </footer>
  );
}
