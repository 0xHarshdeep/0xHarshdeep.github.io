import { ExternalLink } from "lucide-react";
import { Reveal } from "@/components/effects/reveal";
import { SpotlightCard } from "@/components/effects/spotlight-card";
import { FAQ } from "@/data/content";

const REFS = [
  {
    label: "Sigma rule specification",
    href: "https://github.com/SigmaHQ/sigma-specification",
  },
  { label: "MITRE ATT&CK", href: "https://attack.mitre.org/" },
  { label: "OWASP Top 10 for LLM Applications", href: "https://genai.owasp.org/llm-top-10/" },
  { label: "NIST Cybersecurity Framework 2.0", href: "https://www.nist.gov/cyberframework" },
  { label: "AWS CloudTrail User Guide", href: "https://docs.aws.amazon.com/awscloudtrail/latest/userguide/cloudtrail-user-guide.html" },
  { label: "India DPDP Act 2023", href: "https://www.meity.gov.in/data-protection-framework" },
];

export function FaqSection() {
  return (
    <section id="faq" className="scroll-mt-20 border-t border-line py-20 md:py-28">
      <div className="wrap">
        <Reveal className="max-w-2xl">
          <div className="flex items-center gap-3">
            <span className="font-mono text-xs text-primary">04</span>
            <span className="hairline w-12" />
            <span className="mono-label">Questions</span>
          </div>
          <h2 className="mt-4 font-serif text-4xl tracking-tight md:text-5xl">
            Direct <em className="text-primary">answers.</em>
          </h2>
          <p className="mt-4 text-[0.95rem] leading-relaxed text-muted">
            Short, checkable answers about the work, the tools and the way the numbers were
            measured. Standards and primary sources are linked for reference.
          </p>
        </Reveal>

        <div className="mt-10 grid gap-4 md:grid-cols-2">
          {FAQ.map((item, i) => (
            <Reveal key={item.q} delay={i * 0.04}>
              <SpotlightCard className="h-full p-5 md:p-6">
                <h3 className="text-[0.98rem] leading-snug font-semibold tracking-tight text-fg">
                  {item.q}
                </h3>
                <p className="mt-2 text-[0.86rem] leading-relaxed text-muted">{item.a}</p>
              </SpotlightCard>
            </Reveal>
          ))}
        </div>

        <Reveal className="mt-8">
          <span className="mono-label">Standards &amp; primary sources</span>
          <div className="mt-3 flex flex-wrap gap-x-6 gap-y-2 text-[0.82rem]">
            {REFS.map((ref) => (
              <a
                key={ref.href}
                href={ref.href}
                target="_blank"
                rel="noopener"
                className="inline-flex items-center gap-1.5 text-muted underline decoration-line underline-offset-4 transition-colors hover:text-primary"
              >
                {ref.label}
                <ExternalLink className="size-3.5" />
              </a>
            ))}
          </div>
          <p className="mt-4 text-[0.82rem] leading-relaxed text-muted">
            More detail in the <a className="text-primary underline decoration-line underline-offset-4 hover:decoration-primary" href="/about/">about page</a>, the five <a className="text-primary underline decoration-line underline-offset-4 hover:decoration-primary" href="#work">case studies</a> and the <a className="text-primary underline decoration-line underline-offset-4 hover:decoration-primary" href="/blog/">writing section</a>.
          </p>
        </Reveal>
      </div>
    </section>
  );
}
