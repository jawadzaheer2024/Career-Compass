"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/lib/i18n";
import { LangToggle } from "./lang-toggle";
import { Logo } from "./logo";
import { ThemeToggle } from "./theme-toggle";

export function Navbar() {
  const [open, setOpen] = useState(false);
  const path = usePathname();
  const { t } = useI18n();
  const links = [
    { href: "/#how-it-works", label: t("How it works") },
    { href: "/#features", label: t("Features") },
    { href: "/scholarships", label: t("Scholarships") },
    { href: "/counsellor", label: t("Ask the counsellor") },
    { href: "/results", label: t("My report") },
  ];
  return (
    <header className="sticky top-0 z-50 border-b bg-background/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link href="/" aria-label="Career Compass"><Logo /></Link>
        <nav className="hidden items-center gap-1 lg:flex" aria-label="Main">
          {links.map((l) => (
            <Link key={l.href} href={l.href} className="rounded-full px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground">{l.label}</Link>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <LangToggle />
          <span className="hidden sm:inline-flex"><ThemeToggle /></span>
          {path !== "/assessment" && <Button asChild size="sm" className="hidden sm:inline-flex"><Link href="/assessment">{t("Start assessment")}</Link></Button>}
          <Button variant="ghost" size="icon" className="lg:hidden" aria-label="Menu" aria-expanded={open} onClick={() => setOpen((o) => !o)}>{open ? <X /> : <Menu />}</Button>
        </div>
      </div>
      {open && (
        <nav className="border-t bg-background px-4 py-3 lg:hidden" aria-label="Mobile">
          {[...links, { href: "/assessment", label: t("Start assessment") }].map((l) => (
            <Link key={l.href} href={l.href} onClick={() => setOpen(false)} className="block rounded-full px-3 py-3 text-sm font-medium hover:bg-muted">{l.label}</Link>
          ))}
          <div className="mt-2 flex items-center justify-between border-t px-3 pt-3 text-sm font-medium sm:hidden"><span>{t("Theme")}</span><ThemeToggle /></div>
        </nav>
      )}
    </header>
  );
}
