import type { Metadata } from "next";
import { PageShell } from "@/components/common/page-shell";
import { ScholarshipsView } from "@/components/scholarships/view";

export const metadata: Metadata = { title: "Scholarships | Career Compass" };

export default function ScholarshipsPage() {
  return (
    <PageShell>
      <ScholarshipsView />
    </PageShell>
  );
}
