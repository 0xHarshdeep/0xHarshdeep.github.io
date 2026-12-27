import { cn } from "@/lib/utils";

export function Marquee({
  items,
  className,
  reverse = false,
}: {
  items: string[];
  className?: string;
  reverse?: boolean;
}) {
  const loop = [...items, ...items];
  return (
    <div className={cn("mask-fade-x group flex overflow-hidden", className)}>
      <div
        className="flex w-max shrink-0 animate-marquee items-center gap-8 pr-8 group-hover:[animation-play-state:paused]"
        style={reverse ? { animationDirection: "reverse" } : undefined}
      >
        {loop.map((item, index) => (
          <span
            key={`${item}-${index}`}
            className="flex items-center gap-8 font-mono text-[0.72rem] tracking-[0.1em] whitespace-nowrap text-muted/80 uppercase"
          >
            {item}
            <span className="size-1 rounded-full bg-primary/50" aria-hidden="true" />
          </span>
        ))}
      </div>
    </div>
  );
}
