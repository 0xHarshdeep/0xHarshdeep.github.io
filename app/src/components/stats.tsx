import { STATS } from "@/data/content";
import { Reveal } from "@/components/effects/reveal";
import { NumberStat } from "@/components/effects/number-stat";

export function Stats() {
  return (
    <section aria-label="Selected numbers" className="border-b border-line py-12">
      <div className="wrap grid gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
        {STATS.map((stat, i) => (
          <Reveal key={stat.label} delay={i * 0.06} className="bg-bg-soft/80 p-6">
            <p className="font-serif text-[2.35rem] leading-none tracking-tight text-fg">
              <NumberStat value={stat.value} decimals={stat.decimals} suffix={stat.suffix} display={stat.display} />
            </p>
            {stat.tag ? (
              <span className="mt-2 inline-block rounded-full border border-line px-2 py-0.5 font-mono text-[0.58rem] tracking-wider text-muted uppercase">
                {stat.tag}
              </span>
            ) : null}
            <p className="mt-3 text-[0.82rem] leading-relaxed text-muted">{stat.label}</p>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
