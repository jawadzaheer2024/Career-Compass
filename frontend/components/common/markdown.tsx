import * as React from "react";

/** Minimal, dependency-free, XSS-safe Markdown: headings, lists, paragraphs, **bold**, *italic*, `code`. */
function inline(text: string, key: string): React.ReactNode[] {
  const out: React.ReactNode[] = [];
  const re = /(\*\*[^*]+\*\*|`[^`]+`|(?<![*\w])\*[^*\s][^*]*\*(?![*\w]))/g;
  let last = 0, i = 0, m: RegExpExecArray | null;
  while ((m = re.exec(text))) {
    if (m.index > last) out.push(text.slice(last, m.index));
    const tok = m[0];
    if (tok.startsWith("**")) out.push(<strong key={`${key}b${i}`} className="font-bold">{tok.slice(2, -2)}</strong>);
    else if (tok.startsWith("`")) out.push(<code key={`${key}c${i}`} className="rounded bg-muted px-1 py-0.5 text-[0.9em]">{tok.slice(1, -1)}</code>);
    else out.push(<em key={`${key}i${i}`}>{tok.slice(1, -1)}</em>);
    last = m.index + tok.length; i++;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

type Block = { t: "h"; level: number; text: string } | { t: "p"; text: string } | { t: "ul" | "ol"; items: string[] };

function parse(src: string): Block[] {
  const blocks: Block[] = [];
  let para: string[] = [];
  const flush = () => { if (para.length) { blocks.push({ t: "p", text: para.join(" ") }); para = []; } };
  for (const raw of src.replace(/\r/g, "").split("\n")) {
    const line = raw.trim();
    let m: RegExpMatchArray | null;
    if (!line) { flush(); continue; }
    if ((m = line.match(/^(#{1,4})\s+(.*)$/))) { flush(); blocks.push({ t: "h", level: m[1].length, text: m[2] }); continue; }
    if ((m = line.match(/^(?:[-*•])\s+(.*)$/))) {
      flush();
      const last = blocks[blocks.length - 1];
      if (last?.t === "ul") last.items.push(m[1]); else blocks.push({ t: "ul", items: [m[1]] });
      continue;
    }
    if ((m = line.match(/^\d+[.)]\s+(.*)$/))) {
      flush();
      const last = blocks[blocks.length - 1];
      if (last?.t === "ol") last.items.push(m[1]); else blocks.push({ t: "ol", items: [m[1]] });
      continue;
    }
    // a line that is only **Bold text** or ends with ":" acts like a small heading
    if (/^\*\*[^*]+\*\*:?$/.test(line)) { flush(); blocks.push({ t: "h", level: 4, text: line.replace(/^\*\*|\*\*:?$/g, "") }); continue; }
    para.push(line);
  }
  flush();
  return blocks;
}

export function Markdown({ children, className }: { children: string; className?: string }) {
  const blocks = parse(children);
  return (
    <div className={className}>
      {blocks.map((b, i) => {
        const k = `k${i}`;
        if (b.t === "h") return <h4 key={k} className={`font-extrabold ${i ? "mt-4" : ""} mb-1.5 ${b.level <= 2 ? "text-base" : "text-[0.95rem] text-primary"}`}>{inline(b.text, k)}</h4>;
        if (b.t === "ul") return <ul key={k} className="my-2 space-y-1.5">{b.items.map((it, j) => <li key={j} className="flex gap-2.5"><span className="mt-[0.6em] size-1.5 shrink-0 rounded-full bg-gold" /><span>{inline(it, `${k}-${j}`)}</span></li>)}</ul>;
        if (b.t === "ol") return <ol key={k} className="my-2 space-y-1.5">{b.items.map((it, j) => <li key={j} className="flex gap-2.5"><span className="grid size-5 shrink-0 place-items-center rounded-full bg-accent-soft text-[11px] font-bold text-primary">{j + 1}</span><span>{inline(it, `${k}-${j}`)}</span></li>)}</ol>;
        if (b.t !== "p") return null;
        return <p key={k} className={i ? "mt-2.5" : ""}>{inline(b.text, k)}</p>;
      })}
    </div>
  );
}
