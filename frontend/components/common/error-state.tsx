"use client";
import { AlertTriangle, CloudOff, Hourglass, KeyRound, RefreshCw, ShieldCheck, WifiOff } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/lib/i18n";
import type { ApiErrorInfo } from "@/types";

const ICONS: Record<string, typeof AlertTriangle> = { offline: WifiOff, backend_unreachable: CloudOff, ai_busy: Hourglass, ai_quota_exhausted: Hourglass, ai_auth: KeyRound, ai_access: KeyRound };

const TITLE: Record<string, string> = {
  ai_busy: "The AI is busy right now",
  ai_quota_exhausted: "Daily AI limit reached",
  ai_auth: "AI service needs attention",
  ai_access: "AI service needs attention",
  ai_timeout: "The AI took too long",
  offline: "You're offline",
  backend_unreachable: "Can't reach the server",
};

const NEXT_STEP: Record<string, string> = {
  ai_busy: "Wait a moment, then press Retry.",
  ai_quota_exhausted: "Nothing is lost. Come back later today or tomorrow and press Retry. Your report and answers stay on this device.",
  ai_timeout: "Press Retry. A second attempt usually succeeds.",
  ai_invalid_response: "Press Retry to generate a fresh report.",
  ai_auth: "This is a server configuration issue, so retrying won't help. Please let the site administrator know.",
  ai_access: "This is a server configuration issue, so retrying won't help. Please let the site administrator know.",
  backend_unreachable: "Check that the server is running and your connection is working, then retry.",
  offline: "Reconnect to the internet and retry.",
  validation_error: "Review your answers and fill in anything marked required.",
};

export function ErrorState({ error, onRetry, retrying, editHref = "/assessment" }: { error: ApiErrorInfo; onRetry?: () => void; retrying?: boolean; editHref?: string }) {
  const { t } = useI18n();
  const Icon = ICONS[error.code] ?? AlertTriangle;
  const [wait, setWait] = useState(error.code === "ai_busy" ? Math.min(error.retryAfter ?? 0, 90) : 0);
  useEffect(() => {
    if (wait <= 0) return;
    const id = setTimeout(() => setWait((w) => w - 1), 1000);
    return () => clearTimeout(id);
  }, [wait]);

  return (
    <div role="alert" className="mx-auto max-w-xl rounded-3xl border bg-card p-8 text-center shadow-soft">
      <div className="mx-auto grid size-12 place-items-center rounded-full bg-warning/15 text-warning"><Icon className="size-6" /></div>
      <h2 className="mt-5 text-xl">{t(TITLE[error.code] ?? "We hit a snag")}</h2>
      <p className="mt-2 text-muted-foreground">{t(error.message)}</p>
      <p className="mt-4 inline-flex items-center gap-2 rounded-full bg-success/10 px-3 py-1 text-xs font-medium text-success"><ShieldCheck className="size-3.5" /> {t("Your assessment is saved on this device")}</p>
      {NEXT_STEP[error.code] && <p className="mt-4 text-sm"><span className="font-semibold">{t("Next step:")}</span> {t(NEXT_STEP[error.code])}</p>}
      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        {error.retryable && onRetry && (
          <Button onClick={onRetry} disabled={retrying || wait > 0}>
            <RefreshCw className={retrying ? "animate-spin" : ""} /> {wait > 0 ? t("Retry in {n}s", { n: wait }) : t("Retry")}
          </Button>
        )}
        <Button variant="outline" asChild><Link href={editHref}>{t("Review my answers")}</Link></Button>
      </div>
    </div>
  );
}
