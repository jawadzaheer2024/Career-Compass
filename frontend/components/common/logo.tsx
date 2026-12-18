import { cn } from "@/lib/utils";

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={cn("size-9", className)} role="img" aria-label="Career Compass logo">
      <defs><linearGradient id="lg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#7d2ae8" /><stop offset="1" stopColor="#00b8c4" /></linearGradient></defs>
      <rect width="40" height="40" rx="12" fill="url(#lg)" />
      <g className="cap-bob">
        <path d="M11 20.5v5.6c0 2.6 4.4 4.9 9 4.9s9-2.3 9-4.9v-5.6L20 25.2z" fill="#fff" fillOpacity=".82" />
        <path d="M20 9 36 16.8 20 24.6 4 16.8z" fill="#fff" />
        <g className="cap-tassel">
          <path d="M32.5 17.8v8" stroke="#ffd36b" strokeWidth="1.5" strokeLinecap="round" fill="none" />
          <circle cx="32.5" cy="27.2" r="1.9" fill="#ffd36b" />
        </g>
      </g>
    </svg>
  );
}

export function Logo({ className }: { className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)} dir="ltr">
      <LogoMark />
      <span className="whitespace-nowrap font-display text-[1.15rem] font-extrabold tracking-tight">Career Compass</span>
    </span>
  );
}
