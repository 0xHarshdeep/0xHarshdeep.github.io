import * as React from "react";
import { Progress as BaseProgress } from "@base-ui/react/progress";
import { cn } from "@/lib/utils";

export function Progress({
  value,
  className,
  indicatorClassName,
}: {
  value: number;
  className?: string;
  indicatorClassName?: string;
}) {
  return (
    <BaseProgress.Root value={value} max={100} className={cn("w-full", className)}>
      <BaseProgress.Track className="relative h-full w-full overflow-hidden bg-transparent">
        <BaseProgress.Indicator
          className={cn("h-full bg-primary transition-[width] duration-150 ease-out", indicatorClassName)}
        />
      </BaseProgress.Track>
    </BaseProgress.Root>
  );
}
