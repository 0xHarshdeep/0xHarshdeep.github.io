import * as React from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowRight, Check, RotateCcw, ShieldAlert, ShieldCheck, TriangleAlert } from "lucide-react";
import { ALERTS, VERDICT_LABEL, type Verdict } from "@/data/content";
import { SpotlightCard } from "@/components/effects/spotlight-card";
import { cn } from "@/lib/utils";

const VERDICT_ICON = {
  benign: ShieldCheck,
  suspicious: TriangleAlert,
  malicious: ShieldAlert,
} as const;

const SEV_STYLES = {
  high: "border-accent/40 bg-accent/10 text-accent",
  medium: "border-amber-400/35 bg-amber-400/10 text-amber-300",
  low: "border-primary/35 bg-primary/10 text-primary",
} as const;

export function QueueWidget({ runSignal }: { runSignal: number }) {
  const [index, setIndex] = React.useState(0);
  const [choice, setChoice] = React.useState<Verdict | null>(null);
  const [auto, setAuto] = React.useState(false);
  const [autoDone, setAutoDone] = React.useState(false);
  const alert = ALERTS[index];
  const revealed = auto || autoDone || choice !== null;
  const matched = revealed && VERDICT_LABEL[alert.verdictKey];

  const timers = React.useRef<number[]>([]);
  const clearTimers = React.useCallback(() => {
    timers.current.forEach((id) => window.clearTimeout(id));
    timers.current = [];
  }, []);

  React.useEffect(() => () => clearTimers(), [clearTimers]);

  React.useEffect(() => {
    if (runSignal === 0) return;
    clearTimers();
    setChoice(null);
    setAutoDone(false);
    setIndex(0);
    setAuto(true);
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const hold = reduce ? 3200 : 2800;
    [1, 2].forEach((step) => {
      timers.current.push(window.setTimeout(() => setIndex(step), hold * step));
    });
    timers.current.push(
      window.setTimeout(() => {
        setAuto(false);
        setAutoDone(true);
      }, hold * 3),
    );
    return clearTimers;
  }, [runSignal, clearTimers]);

  function pick(verdict: Verdict) {
    clearTimers();
    setAuto(false);
    setAutoDone(false);
    setChoice(verdict);
  }

  function next() {
    clearTimers();
    setAuto(false);
    setAutoDone(false);
    setChoice(null);
    setIndex((current) => (current + 1) % ALERTS.length);
  }

  return (
    <SpotlightCard className="p-0" aria-label="Play the queue — interactive alert triage">
      <div className="flex items-center justify-between border-b border-line px-5 py-3.5">
        <div className="flex items-center gap-3">
          <div className="flex gap-1.5" aria-hidden="true">
            <span className="size-2 rounded-full bg-accent/70" />
            <span className="size-2 rounded-full bg-amber-300/60" />
            <span className="size-2 rounded-full bg-primary/60" />
          </div>
          <span className="mono-label text-fg/70">Play the queue</span>
        </div>
        <div className="flex items-center gap-3">
          <span className="font-mono text-[0.68rem] tracking-wider text-muted tabular-nums">
            {String(index + 1).padStart(2, "0")} / {String(ALERTS.length).padStart(2, "0")}
          </span>
          {auto ? (
            <span className="flex items-center gap-1.5 rounded-full border border-primary/35 bg-primary/10 px-2 py-0.5 font-mono text-[0.6rem] tracking-wider text-primary uppercase">
              <span className="size-1.5 animate-pulse rounded-full bg-primary" />
              auto-run
            </span>
          ) : null}
        </div>
      </div>

      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={index}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
        >
          <div className="px-5 pt-5">
            <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[0.66rem] tracking-wider text-muted">
              <span>{alert.source}</span>
              <span className="rounded-full border border-line px-2 py-0.5">{alert.level}</span>
            </div>
            <h2 className="mt-3 text-lg leading-snug font-semibold tracking-tight text-fg">
              {alert.rule}
            </h2>
            <p className="mt-2.5 rounded-lg border border-line bg-bg/70 px-3 py-2.5 font-mono text-[0.72rem] leading-relaxed break-words text-fg/70">
              {alert.event}
            </p>
            <dl className="mt-4 grid grid-cols-3 gap-2">
              {[
                ["Source", alert.src],
                ["User", alert.user],
                ["Technique", alert.tech],
              ].map(([label, value]) => (
                <div key={label} className="rounded-lg border border-line bg-bg/40 px-2.5 py-2">
                  <dt className="font-mono text-[0.58rem] tracking-[0.12em] text-muted uppercase">
                    {label}
                  </dt>
                  <dd className="mt-0.5 truncate font-mono text-[0.78rem] text-fg/90">{value}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="px-5 pt-4 pb-5">
            {!revealed ? (
              <>
                <p className="text-sm text-muted">Your call — triage this alert.</p>
                <div className="mt-3 grid grid-cols-3 gap-2" role="group" aria-label="Your triage call">
                  {(Object.keys(VERDICT_LABEL) as Verdict[]).map((verdict) => {
                    const Icon = VERDICT_ICON[verdict];
                    return (
                      <button
                        key={verdict}
                        type="button"
                        onClick={() => pick(verdict)}
                        className="flex flex-col items-center gap-1.5 rounded-xl border border-line bg-bg/40 px-2 py-3 text-xs font-medium text-fg/80 transition-all hover:border-primary/45 hover:bg-primary/10 hover:text-fg focus-visible:ring-2 focus-visible:ring-primary/60 focus-visible:outline-none active:scale-[0.97]"
                      >
                        <Icon className="size-4 text-muted" />
                        {VERDICT_LABEL[verdict]}
                      </button>
                    );
                  })}
                </div>
                <p className="mt-3 font-mono text-[0.63rem] tracking-wide text-muted/70">
                  3 held-out alerts · verdicts captured from the real router + guard
                </p>
              </>
            ) : (
              <div aria-live="polite">
                <div className="grid grid-cols-2 gap-2">
                  <div className="rounded-xl border border-line bg-bg/40 px-3 py-2.5">
                    <span className="mono-label">You called</span>
                    <p className="mt-1 flex items-center gap-1.5 text-sm font-semibold text-fg">
                      {choice ? VERDICT_LABEL[choice] : auto ? "Auto-run" : "—"}
                      {choice && choice === alert.verdictKey ? (
                        <Check className="size-3.5 text-primary" />
                      ) : null}
                    </p>
                  </div>
                  <div className="rounded-xl border border-line bg-bg/40 px-3 py-2.5">
                    <span className="mono-label">Model verdict</span>
                    <p className="mt-1 flex flex-wrap items-center gap-1.5 text-sm font-semibold text-fg">
                      {matched}
                      <span
                        className={cn(
                          "rounded-full border px-1.5 py-0.5 font-mono text-[0.55rem] tracking-wider uppercase",
                          SEV_STYLES[alert.severity],
                        )}
                      >
                        {alert.severity}
                      </span>
                    </p>
                  </div>
                </div>
                <p className="mt-3 text-[0.82rem] leading-relaxed text-fg/75">{alert.reason}</p>
                <div className="mt-2 flex items-center justify-between font-mono text-[0.63rem] tracking-wide text-muted/75">
                  <span>{alert.extra}</span>
                  <span>router latency {alert.latency}</span>
                </div>
                <button
                  type="button"
                  onClick={next}
                  className="mt-4 inline-flex h-9 w-full items-center justify-center gap-2 rounded-full border border-line-strong bg-surface-2 text-xs font-medium text-fg transition-colors hover:border-primary/45 hover:bg-primary/10 focus-visible:ring-2 focus-visible:ring-primary/60 focus-visible:outline-none"
                >
                  {index === ALERTS.length - 1 ? (
                    <>
                      <RotateCcw className="size-3.5" /> Restart the queue
                    </>
                  ) : (
                    <>
                      Next alert <ArrowRight className="size-3.5" />
                    </>
                  )}
                </button>
              </div>
            )}
          </div>
        </motion.div>
      </AnimatePresence>

      <div className="flex items-center gap-1.5 border-t border-line px-5 py-3">
        {ALERTS.map((_, i) => (
          <button
            key={i}
            type="button"
            aria-label={`Show alert ${i + 1}`}
            onClick={() => {
              clearTimers();
              setAuto(false);
              setAutoDone(false);
              setChoice(null);
              setIndex(i);
            }}
            className={cn(
              "h-1 flex-1 rounded-full transition-all duration-300",
              i === index ? "bg-primary" : i < index ? "bg-primary/35" : "bg-fg/10",
            )}
          />
        ))}
      </div>
    </SpotlightCard>
  );
}
