import type { Metadata } from "next";
import { SiteShell } from "@/components/site-shell";

export const metadata: Metadata = { title: "Resume | Mihir Sahu" };

const resumePdf = "/Mihir_Sahu_Resume.pdf";

export default function Resume() {
  return (
    <SiteShell>
      <h1 className="page">resume</h1>
      <p className="hint" style={{ marginTop: 10, marginBottom: 18 }}>
        <a href={resumePdf} download>
          download pdf ↓
        </a>
        {/* ponytail: phone browsers can't show PDFs inline, so this link is their way in */}
        {" · "}
        <a href={resumePdf} target="_blank" rel="noreferrer">
          open in a new tab ↗
        </a>
      </p>
      <iframe className="resume-view" src={`${resumePdf}#navpanes=0&view=FitH`} title="Mihir Sahu resume" />
    </SiteShell>
  );
}
