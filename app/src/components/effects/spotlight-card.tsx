import * as React from "react";
import { cn } from "@/lib/utils";

type SpotlightCardProps = React.HTMLAttributes<HTMLDivElement> & {
  as?: "div" | "article" | "a";
  href?: string;
  target?: string;
  rel?: string;
  download?: boolean | string;
};

/**
 * 21st.dev / Aceternity-style spotlight card: pointer position feeds two CSS
 * variables; the radial fill and 1px border gradient read from them.
 */
export function SpotlightCard({
  className,
  children,
  as = "div",
  ...props
}: SpotlightCardProps) {
  const ref = React.useRef<HTMLElement | null>(null);

  function handleMove(event: React.PointerEvent<HTMLElement>) {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    el.style.setProperty("--spot-x", `${event.clientX - rect.left}px`);
    el.style.setProperty("--spot-y", `${event.clientY - rect.top}px`);
  }

  const Comp = as as React.ElementType;
  return (
    <Comp
      ref={ref as never}
      onPointerMove={handleMove}
      className={cn(
        "spotlight-card spotlight-card-border group relative overflow-hidden rounded-2xl border border-line transition-colors duration-300",
        className,
      )}
      {...props}
    >
      {children}
    </Comp>
  );
}
