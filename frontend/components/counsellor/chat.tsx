"use client";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUp, Loader2, MessageCircle, RotateCcw, ShieldCheck, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/common/empty-state";
import { ErrorState } from "@/components/common/error-state";
import { Markdown } from "@/components/common/markdown";
import { LogoMark } from "@/components/common/logo";
import { EMPTY_ANALYSIS, EMPTY_ASSESSMENT, KEYS, useStored, type AnalysisStore, type AssessmentStore } from "@/hooks/use-stored";
import { ApiError, askCounsellor, reportContext } from "@/lib/api";
import { useConfirm } from "@/components/common/confirm";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import type { ApiErrorInfo, ChatMessage } from "@/types";

const SUGGESTIONS = [
  "Why was my top path ranked first?",
  "What should I do in the next 30 days?",
  "How can I reduce the cost of studying?",
  "What if I'm not sure about my top choice?",
];

export function Chat() {
  const { t, lang } = useI18n();
  const confirm = useConfirm();
  const [{ analysis }, , aReady] = useStored<AnalysisStore>(KEYS.analysis, EMPTY_ANALYSIS);
  const [{ answers }, , sReady] = useStored<AssessmentStore>(KEYS.assessment, EMPTY_ASSESSMENT);
  const [messages, setMessages, cReady] = useStored<ChatMessage[]>(KEYS.chat, []);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<ApiErrorInfo | null>(null);
  const endRef = useRef<HTMLDivElement>(null);
  const inFlight = useRef(false);

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" }); }, [messages.length, sending]);

  if (!aReady || !sReady || !cReady) return <div className="py-24 text-center text-muted-foreground">{t("Loading")}…</div>;
  if (!analysis) return <EmptyState icon={MessageCircle} title="Generate your report first" text="Your counsellor answers questions about your personalised report. Complete the assessment to unlock the chat." href="/assessment" cta="Start the assessment" />;

  const send = async (history: ChatMessage[]) => {
    if (inFlight.current) return;
    inFlight.current = true; setSending(true); setError(null);
    try {
      const { reply } = await askCounsellor(answers, lang, reportContext(analysis), history);
      setMessages([...history, { role: "assistant" as const, content: reply }].slice(-40));
    } catch (e) {
      setError(e instanceof ApiError ? e.info : { code: "unknown", message: "Something unexpected happened. Your answers are saved.", retryable: true });
    } finally { inFlight.current = false; setSending(false); }
  };

  const submit = (text: string) => {
    const content = text.trim();
    if (!content || sending) return;
    const history = [...messages, { role: "user" as const, content }].slice(-40);
    setMessages(history); setInput(""); void send(history);
  };

  const last = messages[messages.length - 1];
  const top = analysis.recommendations[0];

  return (
    <div className="mx-auto flex min-h-[calc(100dvh-4rem)] max-w-3xl flex-col px-4 py-8 sm:px-6">
      <header className="flex items-start justify-between gap-4 border-b pb-5">
        <div>
          <h1 className="text-2xl sm:text-3xl">{t("Ask your counsellor")}</h1>
          <p className="mt-1.5 text-sm text-muted-foreground">{t("Ask anything about your report. Answers use your profile and recommendations.")}</p>
          <p className="mt-2 inline-flex items-center gap-1.5 text-xs text-muted-foreground"><ShieldCheck className="size-3.5 text-success" /> {t("General guidance, not a guarantee. Verify admissions and costs with institutions.")}</p>
        </div>
        {messages.length > 0 && <Button variant="ghost" size="sm" onClick={async () => { if (await confirm({ title: "Clear this conversation?", message: "This removes the chat history saved on this device. Your report is not affected.", confirmLabel: "Yes, clear", danger: true })) { setMessages([]); setError(null); } }}><Trash2 /> {t("Clear")}</Button>}
      </header>

      <div className="flex-1 space-y-5 py-6" aria-live="polite">
        {messages.length === 0 && (
          <div className="rounded-xl border bg-card p-6">
            <div className="flex items-center gap-3"><LogoMark className="size-9" /><p className="text-sm">{t("Hello {name}. Your best match is {field}. What would you like to explore?", { name: answers.name ?? "", field: top.field_name })}</p></div>
            <div className="mt-5 flex flex-wrap gap-2">
              {SUGGESTIONS.map((s) => <button key={s} type="button" onClick={() => submit(t(s))} className="rounded-lg border bg-background px-3.5 py-2 text-sm transition-colors hover:border-primary/60 hover:bg-accent-soft">{t(s)}</button>)}
            </div>
          </div>
        )}
        <AnimatePresence initial={false}>
          {messages.map((m, i) => (
            <motion.div key={i} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className={cn("flex gap-3", m.role === "user" && "flex-row-reverse")}>
              {m.role === "assistant" && <LogoMark className="mt-0.5 size-8 shrink-0" />}
              <div className={cn("max-w-[88%] rounded-3xl px-5 py-3.5 text-sm leading-relaxed", m.role === "user" ? "whitespace-pre-wrap bg-primary text-primary-foreground" : "border bg-card shadow-soft")}>{m.role === "user" ? m.content : <Markdown>{m.content}</Markdown>}</div>
            </motion.div>
          ))}
        </AnimatePresence>
        {sending && <div className="flex items-center gap-3 text-sm text-muted-foreground" role="status"><LogoMark className="size-8" /><Loader2 className="size-4 animate-spin" /> {t("Your counsellor is thinking")}…</div>}
        {error && <ErrorState error={error} retrying={sending} editHref="/results" onRetry={last?.role === "user" ? () => void send(messages) : undefined} />}
        <div ref={endRef} />
      </div>

      <form onSubmit={(e) => { e.preventDefault(); submit(input); }} className="sticky bottom-4 flex items-end gap-2 rounded-xl border bg-card p-2 shadow-soft">
        <textarea value={input} maxLength={600} rows={1} onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); submit(input); } }} placeholder={t("Type your question…")} aria-label={t("Your question")} className="max-h-32 min-h-10 flex-1 resize-none bg-transparent px-3 py-2.5 text-sm outline-none placeholder:text-muted-foreground/70" />
        <Button type="submit" size="icon" disabled={sending || !input.trim()} aria-label={t("Send")}><ArrowUp /></Button>
      </form>
      {messages.length > 0 && <p className="mt-2 text-center text-xs text-muted-foreground"><RotateCcw className="me-1 inline size-3" />{t("Conversation is saved on this device only.")}</p>}
    </div>
  );
}
