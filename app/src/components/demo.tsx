import { ArrowUpRight, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Accordion,
  AccordionHeader,
  AccordionItem,
  AccordionPanel,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Reveal } from "@/components/effects/reveal";
import { DEMO_STEPS } from "@/data/content";

const TRANSCRIPT = [
  {
    time: "validate · lint_metadata.py + sigma check.",
    body: "Metadata lint checks UUIDs, tags and required fields; sigma check validates each of the 84 Sigma rules against the schema. 0 errors, 0 issues.",
  },
  {
    time: "convert · sigma-cli / pySigma.",
    body: "Every rule is converted to Splunk SPL, Microsoft Sentinel KQL and Elastic EQL through custom pySigma pipelines — 252 generated query files, 84/84 per dialect.",
  },
  {
    time: "evaluate · dettest.",
    body: "84 rules passed: 97/97 positive fixture events matched, 0/94 negative fixture events matched. A rule with a missing fixture fails the gate.",
  },
  {
    time: "coverage + metrics · CI clean.",
    body: "59 ATT&CK techniques across 13 tactics, 44 rules mapped to 47 Atomic Red Team tests, 5 tuning entries (3 closed with a negative fixture), 25 pytest tests.",
  },
];

export function Demo() {
  return (
    <section id="demo" className="scroll-mt-20 border-b border-line bg-bg-soft/40 py-20 md:py-28">
      <div className="wrap">
        <Reveal className="max-w-2xl">
          <div className="flex items-center gap-3">
            <span className="font-mono text-xs text-primary">00</span>
            <span className="hairline w-12" />
            <span className="mono-label">Detection-as-code flow</span>
          </div>
          <h2 className="mt-4 font-serif text-4xl tracking-tight md:text-5xl">
            One rule, <em className="text-primary">five gates.</em>
          </h2>
          <p className="mt-4 text-[0.95rem] leading-relaxed text-muted">
            An actual run of the detection-as-code pipeline in the repo: validate → convert →
            evaluate → coverage → CI gate. Offline, fixture-tested, no live SIEM needed.
          </p>
        </Reveal>

        <div className="mt-12 grid gap-8 lg:grid-cols-[1.15fr_0.85fr] lg:gap-12">
          <Reveal>
            <figure className="overflow-hidden rounded-2xl border border-line bg-surface shadow-[0_30px_80px_-40px_rgba(0,0,0,0.9)]">
              <div className="flex items-center gap-2 border-b border-line bg-bg/60 px-4 py-2.5">
                <span className="size-2 rounded-full bg-accent/60" aria-hidden="true" />
                <span className="size-2 rounded-full bg-amber-300/50" aria-hidden="true" />
                <span className="size-2 rounded-full bg-primary/50" aria-hidden="true" />
                <span className="ml-2 font-mono text-[0.65rem] tracking-wide text-muted">
                  detection-as-code · rules → queries · offline evaluator
                </span>
              </div>
              <img
                src="/assets/shots/detection-as-code.jpg"
                alt="Detection-as-code terminal showing dettest 84 rules passed, 84 Sigma rules, 59 ATT&CK techniques and 252 converted queries"
                width={1600}
                height={1000}
                className="aspect-[16/10] w-full object-cover"
              />
            </figure>
          </Reveal>

          <Reveal delay={0.08} className="flex flex-col">
            <Tabs defaultValue="0">
              <TabsList className="w-full justify-between">
                {DEMO_STEPS.map((step, i) => (
                  <TabsTrigger key={step.step} value={String(i)} className="flex-1">
                    <span className="font-mono text-[0.62rem] text-primary">{step.step}</span>
                    <span className="hidden sm:inline">{step.label.split(" ")[0]}</span>
                  </TabsTrigger>
                ))}
              </TabsList>
              {DEMO_STEPS.map((step, i) => (
                <TabsContent key={step.step} value={String(i)}>
                  <p className="mono-label">
                    {step.step} · {step.label}
                  </p>
                  <p className="mt-2 text-[0.9rem] leading-relaxed text-fg/80">{step.body}</p>
                </TabsContent>
              ))}
            </Tabs>

            <Accordion className="mt-8">
              <AccordionItem value="transcript">
                <AccordionHeader>
                  <AccordionTrigger>Run details &amp; measured outputs</AccordionTrigger>
                </AccordionHeader>
                <AccordionPanel>
                  <div className="space-y-3 text-[0.82rem] leading-relaxed">
                    {TRANSCRIPT.map((row) => (
                      <p key={row.time}>
                        <strong className="text-fg/90">{row.time}</strong> {row.body}
                      </p>
                    ))}
                  </div>
                </AccordionPanel>
              </AccordionItem>
            </Accordion>

            <div className="mt-6 flex flex-wrap gap-2.5">
              <Button asChild size="sm">
                <a href="/work/detection-as-code/">
                  Read case study <ArrowUpRight className="size-3.5" />
                </a>
              </Button>
              <Button asChild size="sm" variant="outline">
                <a
                  href="https://github.com/0xHarshdeep/detection-as-code"
                  target="_blank"
                  rel="noopener"
                >
                  Source <ExternalLink className="size-3.5" />
                </a>
              </Button>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
