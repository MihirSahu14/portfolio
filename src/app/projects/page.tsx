import type { Metadata } from "next";
import { Entry } from "@/components/entry";
import { SiteShell } from "@/components/site-shell";
import { featuredProjects } from "@/data/site";

export const metadata: Metadata = { title: "Projects | Mihir Sahu" };

export default function Projects() {
  return (
    <SiteShell>
      <h1 className="page">projects</h1>
      {featuredProjects.map((p) => (
        <Entry key={p.title} p={p} />
      ))}
    </SiteShell>
  );
}
