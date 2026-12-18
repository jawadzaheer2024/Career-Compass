import { Navbar } from "./navbar";
import { Footer } from "./footer";

export function PageShell({ children, footer = true }: { children: React.ReactNode; footer?: boolean }) {
  return (
    <div className="flex min-h-dvh flex-col">
      <Navbar />
      <main id="main" className="flex-1">{children}</main>
      {footer && <Footer />}
    </div>
  );
}
