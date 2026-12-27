import { ArrowUpRight, Copy, Mail } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Reveal } from "@/components/effects/reveal";
import { copyText } from "@/lib/utils";

export function ContactSection() {
  async function copyEmail() {
    const ok = await copyText("harshdeep@harshdeep.me");
    if (ok) toast.success("Email copied", { description: "harshdeep@harshdeep.me" });
    else toast.error("Copy failed — select the address manually");
  }

  return (
    <section id="contact" className="scroll-mt-20 pb-20 md:pb-28">
      <div className="wrap">
        <Reveal>
          <div className="relative overflow-hidden rounded-3xl border border-line-strong bg-surface px-6 py-10 md:px-12 md:py-14">
            <div
              className="bg-grid mask-radial pointer-events-none absolute inset-0 opacity-60"
              aria-hidden="true"
            />
            <div
              className="pointer-events-none absolute -top-24 left-1/2 h-64 w-[70%] -translate-x-1/2 rounded-full bg-primary/15 blur-3xl"
              aria-hidden="true"
            />
            <div className="relative grid gap-8 lg:grid-cols-[1.1fr_0.9fr] lg:items-end">
              <div>
                <div className="flex items-center gap-3">
                  <span className="font-mono text-xs text-primary">04</span>
                  <span className="hairline w-12" />
                  <span className="mono-label">Contact</span>
                </div>
                <h2 className="mt-4 font-serif text-[clamp(2.4rem,5vw,3.6rem)] leading-[1.02] tracking-tight">
                  Hiring for a role
                  <br />
                  <em className="text-primary">on this list?</em>
                </h2>
                <p className="mt-4 max-w-md text-[0.95rem] leading-relaxed text-muted">
                  Open to SOC, detection engineering and cloud security internships and entry-level roles. Email is
                  fastest — I reply within a day.
                </p>
              </div>

              <div className="flex flex-col gap-4">
                <a
                  href="mailto:harshdeep@harshdeep.me"
                  className="group flex items-center justify-between gap-3 rounded-2xl border border-line-strong bg-bg/60 px-4 py-3.5 transition-colors hover:border-primary/50 hover:bg-primary/[0.06]"
                >
                  <span className="flex items-center gap-3">
                    <Mail className="size-4 text-primary" />
                    <span className="font-mono text-[0.82rem] break-all text-fg md:text-[0.9rem]">
                      harshdeep@harshdeep.me
                    </span>
                  </span>
                  <Copy className="size-4 shrink-0 text-muted transition-colors group-hover:text-fg" />
                </a>
                <div className="flex flex-wrap gap-2.5">
                  <Button size="lg" onClick={copyEmail}>
                    <Copy className="size-4" />
                    Copy email
                  </Button>
                  <Button asChild size="lg" variant="outline">
                    <a href="https://linkedin.com/in/harshdeep00" target="_blank" rel="noopener">
                      LinkedIn <ArrowUpRight className="size-4" />
                    </a>
                  </Button>
                  <Button asChild size="lg" variant="outline">
                    <a href="https://github.com/0xHarshdeep" target="_blank" rel="noopener">
                      GitHub <ArrowUpRight className="size-4" />
                    </a>
                  </Button>
                </div>
                <p className="font-mono text-[0.68rem] tracking-wide text-muted/75">
                  Phagwara, Punjab, India · UTC+5:30
                </p>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
