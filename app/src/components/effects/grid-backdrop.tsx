import * as React from "react";

/** Hero backdrop: grid paper, two slow beams and a pointer-following halo. */
export function GridBackdrop() {
  const haloRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    const halo = haloRef.current;
    if (!halo) return;
    let frame = 0;
    const onMove = (event: PointerEvent) => {
      if (frame) return;
      frame = window.requestAnimationFrame(() => {
        frame = 0;
        halo.style.setProperty("--mx", `${(event.clientX / window.innerWidth) * 100}%`);
        halo.style.setProperty("--my", `${(event.clientY / window.innerHeight) * 100}%`);
      });
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onMove);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden" aria-hidden="true">
      <div className="bg-grid mask-radial absolute inset-0 opacity-70" />
      <div
        ref={haloRef}
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(600px circle at var(--mx, 50%) var(--my, 30%), color-mix(in srgb, #63d6ad 8%, transparent), transparent 70%)",
        }}
      />
      <div className="animate-beam absolute -top-40 left-[15%] h-[520px] w-[220px] bg-gradient-to-b from-primary/20 via-primary/5 to-transparent blur-3xl" />
      <div
        className="animate-beam absolute -top-32 right-[18%] h-[460px] w-[180px] bg-gradient-to-b from-accent/15 via-accent/5 to-transparent blur-3xl"
        style={{ animationDelay: "-4s" }}
      />
      <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-bg to-transparent" />
    </div>
  );
}
