import * as React from "react";
import { Menu, Search, Terminal, ArrowUpRight, Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Drawer, DrawerContent, DrawerTitle, DrawerClose } from "@/components/ui/drawer";
import { cn } from "@/lib/utils";

const LINKS = [
  { label: "Work", href: "#work" },
  { label: "Pipeline", href: "#demo" },
  { label: "About", href: "/about/" },
  { label: "Resumes", href: "#resumes" },
  { label: "Writing", href: "/blog/" },
  { label: "Contact", href: "#contact" },
];

export function Navbar({ onOpenCommand }: { onOpenCommand: () => void }) {
  const [scrolled, setScrolled] = React.useState(false);
  const [drawerOpen, setDrawerOpen] = React.useState(false);

  React.useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-40 transition-all duration-300",
        scrolled
          ? "border-b border-line bg-bg/80 backdrop-blur-xl supports-[backdrop-filter]:bg-bg/65"
          : "border-b border-transparent bg-transparent",
      )}
    >
      <div className="wrap flex h-16 items-center justify-between gap-4">
        <a href="#top" className="group flex items-center gap-2.5">
          <span className="flex size-8 items-center justify-center rounded-lg border border-primary/35 bg-primary/10 font-mono text-[0.7rem] font-medium text-primary transition-colors group-hover:bg-primary/20">
            HS
          </span>
          <span className="text-[0.95rem] font-medium tracking-tight">
            Harshdeep Singh<span className="text-primary">.</span>
          </span>
        </a>

        <nav className="hidden items-center gap-1 lg:flex" aria-label="Primary">
          {LINKS.map((link) => (
            <a
              key={link.label}
              href={link.href}
              className="rounded-full px-3.5 py-1.5 text-[0.83rem] text-muted transition-colors hover:bg-fg/5 hover:text-fg"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={onOpenCommand}
            className="hidden h-9 gap-2 border-line bg-surface/60 pr-2 pl-3 text-muted hover:text-fg sm:inline-flex"
            aria-label="Open command palette"
          >
            <Search className="size-3.5" />
            <span className="text-xs">Jump to…</span>
            <kbd className="ml-2 rounded border border-line bg-bg-soft px-1.5 py-0.5 font-mono text-[0.62rem] tracking-wider text-muted">
              ⌘K
            </kbd>
          </Button>

          <Button asChild size="sm" className="hidden h-9 sm:inline-flex">
            <a href="#resumes">
              <Download className="size-3.5" />
              Resume
            </a>
          </Button>

          <Button
            variant="outline"
            size="icon"
            className="size-9 lg:hidden"
            onClick={() => setDrawerOpen(true)}
            aria-label="Open navigation menu"
          >
            <Menu className="size-4" />
          </Button>
        </div>
      </div>

      <Drawer open={drawerOpen} onOpenChange={setDrawerOpen}>
        <DrawerContent>
          <DrawerTitle className="font-mono text-[0.68rem] tracking-[0.14em] text-muted uppercase">
            Navigate
          </DrawerTitle>
          <nav className="mt-4 flex flex-col" aria-label="Mobile">
            {LINKS.map((link) => (
              <DrawerClose asChild key={link.label}>
                <a
                  href={link.href}
                  className="flex items-center justify-between border-b border-line py-3.5 text-base text-fg/90 transition-colors hover:text-primary"
                >
                  {link.label}
                  <ArrowUpRight className="size-4 text-muted" />
                </a>
              </DrawerClose>
            ))}
          </nav>
          <div className="mt-5 grid grid-cols-2 gap-2">
            <DrawerClose asChild>
              <Button asChild>
                <a href="#resumes">
                  <Download className="size-4" />
                  Resumes
                </a>
              </Button>
            </DrawerClose>
            <DrawerClose asChild>
              <Button
                variant="outline"
                onClick={() => {
                  setDrawerOpen(false);
                  window.setTimeout(onOpenCommand, 220);
                }}
              >
                <Terminal className="size-4" />
                Jump to…
              </Button>
            </DrawerClose>
          </div>
        </DrawerContent>
      </Drawer>
    </header>
  );
}
