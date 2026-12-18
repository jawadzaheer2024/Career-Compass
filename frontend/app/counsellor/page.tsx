import type { Metadata } from "next";
import { PageShell } from "@/components/common/page-shell";
import { Chat } from "@/components/counsellor/chat";

export const metadata: Metadata = { title: "Ask your counsellor | Career Compass" };

export default function CounsellorPage() {
  return (
    <PageShell footer={false}>
      <Chat />
    </PageShell>
  );
}
