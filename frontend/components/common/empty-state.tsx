"use client";
import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/lib/i18n";

export function EmptyState({ icon: Icon, title, text, href, cta }: { icon: LucideIcon; title: string; text: string; href: string; cta: string }) {
  const { t } = useI18n();
  return (
    <div className="mx-auto max-w-md px-6 py-24 text-center">
      <div className="mx-auto grid size-14 place-items-center rounded-full bg-accent-soft text-primary"><Icon className="size-7" /></div>
      <h1 className="mt-6 text-2xl">{t(title)}</h1>
      <p className="mt-3 text-muted-foreground">{t(text)}</p>
      <Button asChild className="mt-7"><Link href={href}>{t(cta)}</Link></Button>
    </div>
  );
}
