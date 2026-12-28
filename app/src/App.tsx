import * as React from "react";
import { Progress } from "@/components/ui/progress";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Toaster } from "@/components/ui/toaster";
import { Navbar } from "@/components/navbar";
import { CommandPalette } from "@/components/command-palette";
import { Hero } from "@/components/hero";
import { Stats } from "@/components/stats";
import { Demo } from "@/components/demo";
import { WorkSection } from "@/components/work";
import { AboutSection } from "@/components/about";
import { ResumesSection } from "@/components/resumes";
import { FaqSection } from "@/components/faq";
import { ContactSection } from "@/components/contact";
import { Footer } from "@/components/footer";

export default function App() {
  const [commandOpen, setCommandOpen] = React.useState(false);
  const [scroll, setScroll] = React.useState(0);

  React.useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setCommandOpen((open) => !open);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  React.useEffect(() => {
    const onScroll = () => {
      const doc = document.documentElement;
      const max = doc.scrollHeight - window.innerHeight;
      setScroll(max > 0 ? Math.min(100, Math.max(0, (window.scrollY / max) * 100)) : 0);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return (
    <TooltipProvider delayDuration={200}>
      <div className="noise relative min-h-screen">
        <a
          href="#main"
          className="sr-only z-[70] rounded-full bg-primary px-4 py-2 text-sm font-medium text-bg focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
        >
          Skip to content
        </a>

        <div className="pointer-events-none fixed inset-x-0 top-0 z-[60] h-[2px]">
          <Progress value={scroll} indicatorClassName="bg-primary shadow-[0_0_12px_color-mix(in_srgb,#63d6ad_70%,transparent)]" />
        </div>

        <Navbar onOpenCommand={() => setCommandOpen(true)} />
        <CommandPalette open={commandOpen} onOpenChange={setCommandOpen} />

        <main id="main">
          <Hero />
          <Stats />
          <Demo />
          <WorkSection />
          <AboutSection />
          <ResumesSection />
          <FaqSection />
          <ContactSection />
        </main>
        <Footer />
        <Toaster />
      </div>
    </TooltipProvider>
  );
}
