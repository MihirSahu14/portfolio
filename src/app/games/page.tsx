import type { Metadata } from "next";
import { Entry } from "@/components/entry";
import { RetroCanvas } from "@/components/retro-canvas";
import { SiteShell } from "@/components/site-shell";
import { featuredGames } from "@/data/site";

export const metadata: Metadata = { title: "Games | Mihir Sahu" };

export default function Games() {
  return (
    <SiteShell>
      <h1 className="page">games</h1>
      <RetroCanvas game="snake" height={120} />
      <p className="hint">snake, playing itself. arrow keys to take over.</p>
      <div className="row">
        <div className="h">
          <span className="t">six games in one day</span>
          <span className="when">oct 2026</span>
        </div>
        <div className="sub">built with GameGold</div>
        <p>
          Ripple, Dockside, Ember Hop, Last Light, Ember Ledger and Core Breach: six genres, built in Unity, playtested by
          AI agents and published to itch.io in one day.
        </p>
        <div className="go">
          <a href="https://mihirsahu14.itch.io" target="_blank" rel="noreferrer">
            ▶ play on itch.io
          </a>
        </div>
      </div>
      {featuredGames.map((p) => (
        <Entry key={p.title} p={p} />
      ))}
    </SiteShell>
  );
}
