import { Award, Download, FileText } from "lucide-react";
import { toast } from "sonner";
import {
  Accordion,
  AccordionHeader,
  AccordionItem,
  AccordionPanel,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Reveal } from "@/components/effects/reveal";
import { SpotlightCard } from "@/components/effects/spotlight-card";
import { CERTIFICATES, RESUME_FEATURED, RESUME_OTHER } from "@/data/content";

export function ResumesSection() {
  return (
    <section id="resumes" className="scroll-mt-20 py-20 md:py-28">
      <div className="wrap">
        <Reveal className="max-w-2xl">
          <div className="flex items-center gap-3">
            <span className="font-mono text-xs text-primary">03</span>
            <span className="hairline w-12" />
            <span className="mono-label">One record, seven PDFs</span>
          </div>
          <h2 className="mt-4 font-serif text-4xl tracking-tight md:text-5xl">Resumes</h2>
          <p className="mt-4 text-[0.95rem] leading-relaxed text-muted">
            One record, seven role-tuned PDFs. Start with the three security versions; the rest sit
            under Other roles.
          </p>
        </Reveal>

        <div className="mt-10 grid gap-4 md:grid-cols-3">
          {RESUME_FEATURED.map((resume, i) => (
            <Reveal key={resume.href} delay={i * 0.06}>
              <SpotlightCard
                as="a"
                href={resume.href}
                download
                onClick={() => toast.success(`Downloading ${resume.title}`, { description: resume.file })}
                className="flex h-full flex-col p-5 md:p-6"
              >
                <span className="flex items-center justify-between gap-2">
                  <span className="mono-label text-primary">{resume.tag}</span>
                  <FileText className="size-4 text-muted" />
                </span>
                <h3 className="mt-4 text-xl leading-snug font-semibold tracking-tight text-fg">
                  {resume.title}
                </h3>
                <p className="mt-2.5 flex-1 text-[0.85rem] leading-relaxed text-muted">
                  {resume.body}
                </p>
                <span className="mt-5 inline-flex items-center gap-2 text-sm font-medium text-primary transition-colors group-hover:text-fg">
                  Download PDF <Download className="size-4" />
                </span>
              </SpotlightCard>
            </Reveal>
          ))}
        </div>

        <Reveal delay={0.08} className="mt-8">
          <Accordion>
            <AccordionItem value="other">
              <AccordionHeader>
                <AccordionTrigger>
                  <span className="flex items-center gap-3">
                    Other roles
                    <span className="rounded-full border border-line px-2 py-0.5 font-mono text-[0.58rem] tracking-wider text-muted uppercase">
                      4 resumes
                    </span>
                  </span>
                </AccordionTrigger>
              </AccordionHeader>
              <AccordionPanel>
                <div className="grid gap-2 sm:grid-cols-2">
                  {RESUME_OTHER.map((resume) => (
                    <a
                      key={resume.href}
                      href={resume.href}
                      download
                      onClick={() =>
                        toast.success(`Downloading ${resume.title}`, {
                          description: resume.href.split("/").pop(),
                        })
                      }
                      className="group flex items-start justify-between gap-3 rounded-xl border border-line bg-bg/40 px-4 py-3 transition-colors hover:border-primary/40 hover:bg-primary/[0.06]"
                    >
                      <span>
                        <span className="block text-sm font-medium text-fg">{resume.title}</span>
                        <span className="mt-0.5 block text-xs leading-relaxed text-muted">
                          {resume.body}
                        </span>
                      </span>
                      <Download className="mt-0.5 size-4 shrink-0 text-muted transition-colors group-hover:text-primary" />
                    </a>
                  ))}
                </div>
              </AccordionPanel>
            </AccordionItem>
          </Accordion>
        </Reveal>

        <Reveal delay={0.12} className="mt-10 border-t border-line pt-8">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <span className="mono-label">Certificates</span>
              <h3 className="mt-2 font-serif text-2xl tracking-tight md:text-3xl">
                Hosted copies, linked from the CV
              </h3>
            </div>
            <a
              href="/certificates/"
              className="text-sm font-medium text-primary underline-offset-4 transition-colors hover:text-fg hover:underline"
            >
              All certificates →
            </a>
          </div>
          <div className="mt-5 grid gap-2 sm:grid-cols-2">
            {CERTIFICATES.map((cert) => (
              <a
                key={cert.href}
                href={cert.href}
                target="_blank"
                rel="noopener"
                className="group flex items-start justify-between gap-3 rounded-xl border border-line bg-bg/40 px-4 py-3 transition-colors hover:border-primary/40 hover:bg-primary/[0.06]"
              >
                <span>
                  <span className="block text-sm font-medium text-fg">{cert.title}</span>
                  <span className="mt-0.5 block text-xs leading-relaxed text-muted">
                    {cert.issuer} · {cert.date}
                  </span>
                </span>
                <Award className="mt-0.5 size-4 shrink-0 text-muted transition-colors group-hover:text-primary" />
              </a>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
