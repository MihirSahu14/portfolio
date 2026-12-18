import type { Metadata } from "next";
import { RetroCanvas } from "@/components/retro-canvas";
import { SiteShell } from "@/components/site-shell";
import { experienceItems } from "@/data/site";

export const metadata: Metadata = { title: "Work | Mihir Sahu" };

export default function Work() {
  return (
    <SiteShell>
      <h1 className="page">work</h1>
      <RetroCanvas game="matrix" height={140} />
      <p className="hint">wake up, neo. the résumé has you.</p>
      {experienceItems.map((e) => (
        <div className="row" key={e.org + e.period}>
          <div className="h">
            <span className="t">
              {e.title} · {e.org}
            </span>
            <span className="when">{e.period}</span>
          </div>
          <ul>
            {e.bullets.map((b) => (
              <li key={b}>{b}</li>
            ))}
          </ul>
        </div>
      ))}
    </SiteShell>
  );
}
