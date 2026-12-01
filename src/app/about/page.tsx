import type { Metadata } from "next";
import { RetroCanvas } from "@/components/retro-canvas";
import { SiteShell } from "@/components/site-shell";
import { skills } from "@/data/site";

export const metadata: Metadata = { title: "About | Mihir Sahu" };

const labels: Record<string, string> = { gameDev: "game dev" };

export default function About() {
  return (
    <SiteShell>
      <h1 className="page">about</h1>
      <RetroCanvas game="term" height={150} />
      <p className="hint">$ whoami</p>
      <p className="bio" style={{ marginTop: 0 }}>
        I&apos;m an AI engineer in San Francisco (UW-Madison, CS + Data Science, 2026). I like building things that feel
        alive, whether that&apos;s an agent that learns from your edits or a game mechanic that lands exactly right. Right
        now that means LLM agents, evals and tooling at Reel Talk, and games on the side.
      </p>
      <p className="label">skills</p>
      <dl className="skills">
        {Object.entries(skills).map(([k, v]) => (
          <div key={k}>
            <dt>{labels[k] ?? k}</dt>
            <dd>{v.join(", ")}</dd>
          </div>
        ))}
      </dl>
    </SiteShell>
  );
}
