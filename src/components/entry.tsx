import type { FeatureCard } from "@/data/site";

// One project/game row: title, stack, description, demo + code links.
export function Entry({ p }: { p: FeatureCard }) {
  return (
    <div className="row">
      <div className="h">
        <span className="t">{p.title}</span>
        {p.when && <span className="when">{p.when}</span>}
      </div>
      <div className="sub">{p.subtitle}</div>
      <p>{p.description}</p>
      {(p.href || p.code) && (
        <div className="go">
          {p.href && (
            <a href={p.href} target="_blank" rel="noreferrer">
              ▶ demo
            </a>
          )}
          {p.code && (
            <a href={p.code} target="_blank" rel="noreferrer">
              code ↗
            </a>
          )}
        </div>
      )}
    </div>
  );
}
