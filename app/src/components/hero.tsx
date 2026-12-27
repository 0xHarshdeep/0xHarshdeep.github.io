import * as React from "react";
import { ArrowDownRight, Copy, Play } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { GridBackdrop } from "@/components/effects/grid-backdrop";
import { Marquee } from "@/components/effects/marquee";
import { QueueWidget } from "@/components/queue-widget";
import { TOOLKIT_MARQUEE } from "@/data/content";
import { copyText } from "@/lib/utils";

export function Hero() {
  const [runSignal, setRunSignal] = React.useState(0);

  async function handleCopy() {
    const ok = await copyText("harshdeep@harshdeep.me");
    if (ok) toast.success("Email copied", { description: "harshdeep@harshdeep.me" });
    else toast.error("Copy failed — select the address manually");
  }

  function playQueue() {
    setRunSignal((n) => n + 1);
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    document.querySelector("#queue")?.scrollIntoView({
      behavior: reduce ? "auto" : "smooth",
      block: "nearest",
    });
  }

  return (
    <section id="top" className="relative overflow-hidden pt-28 pb-8 md:pt-36">
      <GridBackdrop />
      <div className="wrap">
        <div className="grid items-center gap-12 lg:grid-cols-[1.02fr_0.98fr] lg:gap-10">
          <div>
            <div className="inline-flex flex-wrap items-center gap-2 rounded-full border border-line bg-surface/60 py-1 pr-3 pl-2 text-xs backdrop-blur">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-2 py-0.5 font-mono text-[0.6rem] tracking-wider text-primary uppercase">
                <span className="size-1.5 animate-pulse rounded-full bg-primary" />
                open to roles
              </span>
              <span className="text-muted">SOC · Detection Engineering · Cloud Security internships + entry-level</span>
            </div>

            <h1 className="mt-6 font-serif text-[clamp(2.9rem,7vw,5.1rem)] leading-[0.95] tracking-[-0.02em] text-fg">
              The detection
              <br />
              is the <em className="text-shimmer not-italic">product.</em>
            </h1>

            <p className="mt-6 max-w-xl text-[0.98rem] leading-relaxed text-muted">
              Final-year B.Tech CSE student in Punjab. I build Sigma detection-as-code, CloudTrail
              labs and IAM attack-path analysis, runtime guards for LLM agents, GRC-as-code and
              helpdesk triage — then write down what the numbers cover and what they do not.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Button size="lg" onClick={playQueue}>
                <Play className="size-4 fill-current" />
                Triage the queue
              </Button>
              <Button asChild size="lg" variant="outline">
                <a href="#work">
                  Selected work
                  <ArrowDownRight className="size-4" />
                </a>
              </Button>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button size="icon" variant="outline" className="size-12" onClick={handleCopy} aria-label="Copy email address">
                    <Copy className="size-4" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>Copy harshdeep@harshdeep.me</TooltipContent>
              </Tooltip>
            </div>

            <p className="mt-6 font-mono text-[0.68rem] tracking-wide text-muted/80">
              Phagwara, Punjab · replies within a day ·{" "}
              <a className="text-fg/80 underline decoration-line underline-offset-4 transition-colors hover:text-primary" href="mailto:harshdeep@harshdeep.me">
                harshdeep@harshdeep.me
              </a>
            </p>
          </div>

          <div id="queue" className="scroll-mt-28">
            <QueueWidget runSignal={runSignal} />
          </div>
        </div>
      </div>

      <div className="mt-16 border-y border-line bg-bg-soft/50 py-4">
        <div className="wrap mb-2">
          <span className="mono-label">Toolkit used in the work below</span>
        </div>
        <Marquee items={TOOLKIT_MARQUEE} />
      </div>
    </section>
  );
}
