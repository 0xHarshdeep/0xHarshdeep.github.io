import * as React from "react";
import { useInView } from "motion/react";
import NumberFlow from "@number-flow/react";

export function NumberStat({
  value,
  decimals = 0,
  suffix,
}: {
  value: number;
  decimals?: number;
  suffix?: string;
}) {
  const ref = React.useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "-40px" });
  const [shown, setShown] = React.useState(0);

  React.useEffect(() => {
    if (!inView) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      setShown(value);
      return;
    }
    const timer = window.setTimeout(() => setShown(value), 80);
    return () => window.clearTimeout(timer);
  }, [inView, value]);

  return (
    <span ref={ref} className="inline-flex items-baseline tabular-nums">
      <NumberFlow
        value={shown}
        format={{ minimumFractionDigits: decimals, maximumFractionDigits: decimals }}
      />
      {suffix ? <span>{suffix}</span> : null}
    </span>
  );
}
