import { Code2, Fingerprint, GitBranch, Shield } from "lucide-react";
import {
  Accordion,
  AccordionHeader,
  AccordionItem,
  AccordionPanel,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Reveal } from "@/components/effects/reveal";
import { SpotlightCard } from "@/components/effects/spotlight-card";
import { LEDGER, RECORD } from "@/data/content";

const ICONS = {
  shield: Shield,
  forensics: Fingerprint,
  pipeline: GitBranch,
  code: Code2,
} as const;

export function AboutSection() {
  return (
    <section id="about" className="scroll-mt-20 border-y border-line bg-bg-soft/40 py-20 md:py-28">
      <div className="wrap">
        <Reveal className="max-w-2xl">
          <div className="flex items-center gap-3">
            <span className="font-mono text-xs text-primary">02</span>
            <span className="hairline w-12" />
            <span className="mono-label">Background</span>
          </div>
          <h2 className="mt-4 font-serif text-4xl tracking-tight md:text-5xl">About</h2>
        </Reveal>

        <div className="mt-12 grid gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:gap-14">
          <Reveal>
            <p className="font-serif text-[1.9rem] leading-[1.18] tracking-tight text-fg md:text-[2.15rem]">
              I work where <em className="text-primary">detection engineering</em> meets clear
              reporting: Sigma rule libraries, cloud threat labs, runtime guards, compliance
              mappings and the dashboards operators actually use.
            </p>
            <div className="mt-6 space-y-4 text-[0.92rem] leading-relaxed text-muted">
              <p>
                Final-year B.Tech Computer Science &amp; Engineering student at Lovely
                Professional University (CGPA 7.8, graduating May 2027). I build defensive
                security: detection engineering, cloud security, LLM runtime guards and GRC —
                and write evaluations that state their limits.
              </p>
              <p>
                The Amroha Police Cybersecurity Internship (APCSIP-25, Jun–Jul 2025) was a 30+
                session training programme selected from 4,000+ applicants: evidence handling,
                chain of custody, OSINT, phishing and ransomware case studies. Not a production
                incident-response role.
              </p>
            </div>

            <div className="mt-8">
              <span className="mono-label">The record</span>
              <Accordion className="mt-3" defaultValue={["Education"]}>
                {RECORD.map((row) => (
                  <AccordionItem key={row.key} value={row.key}>
                    <AccordionHeader>
                      <AccordionTrigger>
                        <span className="flex items-center gap-3">
                          <span className="font-mono text-[0.62rem] tracking-wider text-primary uppercase">
                            {row.key.slice(0, 3)}
                          </span>
                          {row.key}
                        </span>
                      </AccordionTrigger>
                    </AccordionHeader>
                    <AccordionPanel>
                      <p className="leading-relaxed">{row.value}</p>
                    </AccordionPanel>
                  </AccordionItem>
                ))}
              </Accordion>
              <a
                href="/certificates/"
                className="mt-4 inline-flex text-sm font-medium text-primary underline-offset-4 transition-colors hover:text-fg hover:underline"
              >
                View hosted certificates (PDF) →
              </a>
            </div>
          </Reveal>

          <Reveal delay={0.08}>
            <span className="mono-label">Toolkit · used in the work above</span>
            <div className="mt-3 flex flex-col gap-3">
              {LEDGER.map((row) => {
                const Icon = ICONS[row.icon as keyof typeof ICONS];
                return (
                  <SpotlightCard key={row.title} className="flex gap-4 p-4.5 md:p-5">
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-primary/25 bg-primary/10 text-primary">
                      <Icon className="size-[1.1rem]" />
                    </span>
                    <div>
                      <h3 className="text-[0.95rem] font-semibold tracking-tight text-fg">
                        {row.title}
                      </h3>
                      <p className="mt-1.5 text-[0.83rem] leading-relaxed text-muted">{row.body}</p>
                    </div>
                  </SpotlightCard>
                );
              })}
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
