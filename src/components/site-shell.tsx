import Link from "next/link";
import { MatrixReveal } from "@/components/matrix-reveal";
import { ThemeToggle } from "@/components/theme-toggle";

// Page frame: home link + theme toggle on top, one narrow column below.
export function SiteShell({ home = false, children }: { home?: boolean; children: React.ReactNode }) {
  return (
    <div className="wrap">
      <header className="top">
        <Link href="/">{home ? "~/mihir" : "← ~/mihir"}</Link>
        <ThemeToggle />
      </header>
      <main>{children}</main>
      <MatrixReveal />
    </div>
  );
}
