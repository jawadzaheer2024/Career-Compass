"use client";
import { ThemeProvider } from "next-themes";
import { MotionConfig } from "framer-motion";
import { Toaster } from "sonner";
import { ConfirmProvider } from "@/components/common/confirm";
import { FaviconAnimator } from "@/components/common/favicon-animator";
import { I18nProvider, useI18n } from "@/lib/i18n";

function Shell({ children }: { children: React.ReactNode }) {
  const { t, rtl } = useI18n();
  return (
    <>
      <a href="#main" className="sr-only z-[100] rounded-lg bg-card px-4 py-2 focus:not-sr-only focus:fixed focus:start-4 focus:top-4">{t("Skip to content")}</a>
      <FaviconAnimator />
      {children}
      <Toaster position="top-center" closeButton toastOptions={{ classNames: { toast: "!rounded-2xl !border !border-border !bg-card !text-foreground !shadow-soft !font-sans !text-sm", title: "!font-bold", success: "!border-success/40", error: "!border-destructive/40" } }} />
    </>
  );
}

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider attribute="class" defaultTheme="light" enableSystem={false} disableTransitionOnChange>
      <I18nProvider>
        <MotionConfig reducedMotion="user"><ConfirmProvider><Shell>{children}</Shell></ConfirmProvider></MotionConfig>
      </I18nProvider>
    </ThemeProvider>
  );
}
