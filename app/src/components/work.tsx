import { ArrowUpRight, ExternalLink } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Reveal } from "@/components/effects/reveal";
import { SpotlightCard } from "@/components/effects/spotlight-card";
import { PROJECTS, type Project } from "@/data/content";
import { cn } from "@/lib/utils";

const STATUS_VARIANT = {
  Shipped: "shipped",
  Lab: "lab",
} as const;

function ProjectVisual({ project, compact = false }: { project: Project; compact?: boolean }) {
  return (
    <figure className="overflow-hidden rounded-xl border border-line bg-bg/60">
      {!compact ? (
        <div className="flex items-center gap-1.5 border-b border-line px-3 py-2">
          <span className="size-1.5 rounded-full bg-fg/20" />
          <span className="size-1.5 rounded-full bg-fg/20" />
          <span className="size-1.5 rounded-full bg-fg/20" />
          <span className="ml-1.5 font-mono text-[0.6rem] tracking-wide text-muted/80">
            {project.id.replace(/-/g, " ")}
          </span>
        </div>
      ) : null}
      <div className="overflow-hidden">
        <img
          src={project.image}
          alt={project.imageAlt}
          width={project.imageWidth}
          height={project.imageHeight}
          loading="lazy"
          className="aspect-[16/10] w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
        />
      </div>
    </figure>
  );
}

function FlowStrip({ project }: { project: Project }) {
  if (!project.flow.length) return null;
  return (
    <div className="mt-4">
      <span className="mono-label">How it runs</span>
      <ol className="mt-2 flex flex-wrap items-center gap-1.5">
        {project.flow.map((step, i) => (
          <li key={step.step} className="flex items-center gap-1.5">
            <span
              className={cn(
                "inline-flex items-center gap-1.5 rounded-lg border px-2 py-1 text-[0.7rem]",
                step.gate
                  ? "border-primary/40 bg-primary/10 text-primary"
                  : "border-line bg-bg/50 text-fg/75",
              )}
              title={step.detail}
            >
              <span className="font-mono text-[0.58rem] text-muted">{step.step}</span>
              {step.name}
            </span>
            {i < project.flow.length - 1 ? (
              <span className="text-muted/50" aria-hidden="true">
                →
              </span>
            ) : null}
          </li>
        ))}
      </ol>
    </div>
  );
}

function FeaturedCard({ project, wide = false }: { project: Project; wide?: boolean }) {
  return (
    <SpotlightCard as="article" className="flex h-full flex-col p-5 md:p-6">
      <div className="flex flex-wrap items-center gap-2">
        <span className="font-mono text-[0.68rem] tracking-widest text-primary">
          {project.index}
        </span>
        <span className="font-mono text-[0.65rem] tracking-wide text-muted">{project.date}</span>
        <Badge variant={STATUS_VARIANT[project.status]}>{project.status}</Badge>
        {project.tags.map((tag) => (
          <Badge key={tag} variant="muted">
            {tag}
          </Badge>
        ))}
      </div>

      <div
        className={cn(
          "mt-5 grid gap-6",
          wide ? "lg:grid-cols-[1.02fr_0.98fr] lg:items-start" : "grid-cols-1",
        )}
      >
        {wide ? (
          <>
            <div className="order-2 lg:order-1">
              <ProjectBody project={project} />
            </div>
            <div className="order-1 lg:order-2">
              <ProjectVisual project={project} />
            </div>
          </>
        ) : (
          <>
            <ProjectVisual project={project} />
            <ProjectBody project={project} />
          </>
        )}
      </div>
    </SpotlightCard>
  );
}

function ProjectBody({ project }: { project: Project }) {
  return (
    <>
      <h3 className="text-xl leading-snug font-semibold tracking-tight text-fg md:text-2xl">
        {project.title}
      </h3>
      <dl className="mt-4 space-y-2.5 text-[0.86rem] leading-relaxed">
        <div className="grid grid-cols-[4.2rem_1fr] gap-3">
          <dt className="mono-label pt-0.5">Problem</dt>
          <dd className="text-muted">{project.problem}</dd>
        </div>
        <div className="grid grid-cols-[4.2rem_1fr] gap-3">
          <dt className="mono-label pt-0.5">Built</dt>
          <dd className="text-muted">{project.built}</dd>
        </div>
        <div className="grid grid-cols-[4.2rem_1fr] gap-3">
          <dt className="mono-label pt-0.5">Result</dt>
          <dd className="text-fg/85">{project.result}</dd>
        </div>
      </dl>
      <p className="mt-4 flex gap-2.5 rounded-lg border border-accent/20 bg-accent/[0.06] px-3 py-2.5 text-[0.82rem] leading-relaxed text-fg/75">
        <span className="mt-0.5 shrink-0 font-mono text-[0.6rem] tracking-wider text-accent uppercase">
          Limit
        </span>
        <span>{project.limit}</span>
      </p>
      <FlowStrip project={project} />
      <div className="mt-5 flex flex-wrap items-center gap-4">
        <a
          href={project.href}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-primary transition-colors hover:text-fg"
        >
          Read case study <ArrowUpRight className="size-4" />
        </a>
        {project.source ? (
          <a
            href={project.source}
            target="_blank"
            rel="noopener"
            className="inline-flex items-center gap-1.5 text-sm text-muted transition-colors hover:text-fg"
          >
            Source on GitHub <ExternalLink className="size-3.5" />
          </a>
        ) : null}
      </div>
    </>
  );
}

function CompactCard({ project }: { project: Project }) {
  return (
    <SpotlightCard as="article" className="flex h-full flex-col gap-5 p-5 sm:flex-row md:p-6">
      <a href={project.href} className="block shrink-0 sm:w-52" aria-label={`${project.title} case study`}>
        <ProjectVisual project={project} compact />
      </a>
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-mono text-[0.68rem] tracking-widest text-primary">
            {project.index}
          </span>
          <span className="font-mono text-[0.65rem] tracking-wide text-muted">{project.date}</span>
          <Badge variant={STATUS_VARIANT[project.status]}>{project.status}</Badge>
        </div>
        <h3 className="mt-2 text-lg leading-snug font-semibold tracking-tight text-fg">
          {project.title}
        </h3>
        <p className="mt-2 text-[0.84rem] leading-relaxed text-muted">
          {project.built}{" "}
          <span className="text-fg/65">{project.limit}</span>
        </p>
        <div className="mt-3 flex flex-wrap items-center gap-4">
          <a
            href={project.href}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-primary transition-colors hover:text-fg"
          >
            Case study <ArrowUpRight className="size-4" />
          </a>
          {project.source ? (
            <a
              href={project.source}
              target="_blank"
              rel="noopener"
              className="inline-flex items-center gap-1.5 text-sm text-muted transition-colors hover:text-fg"
            >
              Source on GitHub <ExternalLink className="size-3.5" />
            </a>
          ) : null}
        </div>
      </div>
    </SpotlightCard>
  );
}

export function WorkSection() {
  const [p1, p2, p3, p4, p5] = PROJECTS;
  return (
    <section id="work" className="scroll-mt-20 py-20 md:py-28">
      <div className="wrap">
        <Reveal className="max-w-2xl">
          <div className="flex items-center gap-3">
            <span className="font-mono text-xs text-primary">01</span>
            <span className="hairline w-12" />
            <span className="mono-label">Case studies</span>
          </div>
          <h2 className="mt-4 font-serif text-4xl tracking-tight md:text-5xl">Selected work</h2>
          <p className="mt-4 text-[0.95rem] leading-relaxed text-muted">
            Five security builds with full case studies. Each project states its limits once, up
            front.
          </p>
        </Reveal>

        <div className="mt-10 grid grid-cols-1 gap-5 lg:grid-cols-12">
          <Reveal className="lg:col-span-12">
            <FeaturedCard project={p1} wide />
          </Reveal>
          <Reveal delay={0.05} className="lg:col-span-7">
            <FeaturedCard project={p2} />
          </Reveal>
          <Reveal delay={0.1} className="lg:col-span-5">
            <FeaturedCard project={p3} />
          </Reveal>
          <Reveal delay={0.05} className="lg:col-span-6">
            <CompactCard project={p4} />
          </Reveal>
          <Reveal delay={0.1} className="lg:col-span-6">
            <CompactCard project={p5} />
          </Reveal>
        </div>
      </div>
    </section>
  );
}
