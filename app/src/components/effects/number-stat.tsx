import * as React from "react";
import NumberFlow from "@number-flow/react";

export function NumberStat({
  value,
  decimals = 0,
  suffix = "",
  display,
}: {
  value: number;
  decimals?: number;
  suffix?: string;
  display?: string;
}) {
  const ref = React.useRef<HTMLSpanElement>(null);
  const [live, setLive] = React.useState(false);
  const [shown, setShown] = React.useState(0);

  React.useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const reduce =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce || typeof IntersectionObserver === "undefined") {
      setLive(true);
      setShown(value);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          io.disconnect();
          setLive(true);
          setShown(value);
        }
      },
      { threshold: 0.4 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [value]);

  return (
    <span ref={ref} className="inline-flex items-baseline tabular-nums">
      {live ? (
        <>
          <NumberFlow
            value={shown}
            format={{ minimumFractionDigits: decimals, maximumFractionDigits: decimals }}
          />
          {suffix ? <span>{suffix}</span> : null}
        </>
      ) : (
        <span>{display ?? `${value}${suffix}`}</span>
      )}
    </span>
  );
}
