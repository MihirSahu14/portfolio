import Link from "next/link";
import { HomeEggs } from "@/components/home-eggs";
import { RetroCanvas } from "@/components/retro-canvas";
import { SiteShell } from "@/components/site-shell";
import { githubPath } from "@/data/site";

const index = [
  { href: "/about", n: "i", t: "about", d: "who i am · skills" },
  { href: "/work", n: "ii", t: "work", d: "reel talk · allneurons · capital one" },
  { href: "/projects", n: "iii", t: "projects", d: "intern · gamegold · shopaholics" },
  { href: "/games", n: "iv", t: "games", d: "haunt · veil · 6 in a day" },
  { href: "/resume", n: "v", t: "resume", d: "view · download" },
];
const konami = ["↑", "↑", "↓", "↓", "←", "→", "←", "→", "B", "A"];

const mailPath =
  "M1.5 3h13a.5.5 0 0 1 .5.5v9a.5.5 0 0 1-.5.5h-13a.5.5 0 0 1-.5-.5v-9a.5.5 0 0 1 .5-.5Zm.5 1.7v7.3h12V4.7L8 8.9 2 4.7ZM2.9 4 8 7.6 13.1 4H2.9Z";
const linkedinPath =
  "M13.6 0H2.4A2.4 2.4 0 0 0 0 2.4v11.2A2.4 2.4 0 0 0 2.4 16h11.2a2.4 2.4 0 0 0 2.4-2.4V2.4A2.4 2.4 0 0 0 13.6 0ZM4.9 13.3H2.6V6h2.3v7.3ZM3.7 5a1.3 1.3 0 1 1 0-2.7 1.3 1.3 0 0 1 0 2.7Zm9.6 8.3H11V9.7c0-.9 0-2-1.2-2s-1.4.9-1.4 1.9v3.7H6.1V6h2.2v1h.1c.3-.6 1.1-1.2 2.2-1.2 2.4 0 2.8 1.6 2.8 3.6v3.9Z";
const socials = [
  { label: "email", href: "mailto:mihirs1410@gmail.com", d: mailPath },
  { label: "github", href: "https://github.com/MihirSahu14", d: githubPath },
  { label: "linkedin", href: "https://www.linkedin.com/in/msahu14/", d: linkedinPath },
];

export default function Home() {
  return (
    <SiteShell home>
      <h1>mihir sahu</h1>
      <p className="tag">
        <span className="typed">building ai agents and game worlds</span>
      </p>
      <p className="bio">
        AI engineer in San Francisco. I build AI agents that do real work, like six games shipped in a day and a small
        open model that beat Claude at 32x lower cost. On the side, I make games.
      </p>

      <RetroCanvas game="invaders" height={230} />
      <p className="hint gamebar">
        ← → space to play
        <span className="keys" title="try it">
          {konami.map((k, i) => (
            <span className="key" key={i}>
              {k}
            </span>
          ))}
        </span>
      </p>

      <ul className="index">
        {index.map((x) => (
          <li key={x.href}>
            <Link href={x.href}>
              <span className="n">{x.n}</span>
              <span className="t">{x.t}</span>
              <span className="d">{x.d}</span>
            </Link>
          </li>
        ))}
      </ul>

      <div className="foot">
        {socials.map((s) => (
          <a key={s.label} href={s.href} target={s.href.startsWith("http") ? "_blank" : undefined} rel="noreferrer">
            <svg className="ico" viewBox="0 0 16 16" aria-hidden="true">
              <path fill="currentColor" d={s.d} />
            </svg>
            {s.label}
          </a>
        ))}
        <span className="catwrap" title="pet me">
          <span className="lbl">pet me →</span>
          <span className="catbox">
            {/* eslint-disable-next-line @next/next/no-img-element -- animated gif, swapped by the eggs script */}
            <img id="cat" src="/ok-cat.gif" alt="a cat giving a thumbs up" width={44} height={44} />
            <span className="lives" title="lives left">♥ 9</span>
          </span>
        </span>
      </div>

      <div className="prompt" aria-live="polite">
        <span className="user">visitor@mihirsahu:~$</span> <span className="typed2" />
        <span className="cur" />
        <div className="out">
          type <b>help</b>, or just say hi.
        </div>
      </div>
      <HomeEggs />
    </SiteShell>
  );
}
