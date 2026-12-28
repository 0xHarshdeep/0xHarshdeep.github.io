import { ArrowUp } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t border-line py-8">
      <div className="wrap flex flex-wrap items-center justify-between gap-4 text-xs text-muted">
        <p>
          © {new Date().getFullYear()} Harshdeep Singh · React + shadcn/ui on GitHub Pages. No
          trackers.
        </p>
        <div className="flex items-center gap-5">
          <a href="/about/" className="transition-colors hover:text-fg">
            About
          </a>
          <a href="/blog/feed.xml" className="transition-colors hover:text-fg">
            RSS
          </a>
          <a href="/sitemap.xml" className="transition-colors hover:text-fg">
            Sitemap
          </a>
          <a href="#top" className="inline-flex items-center gap-1.5 transition-colors hover:text-fg">
            Back to top <ArrowUp className="size-3.5" />
          </a>
        </div>
      </div>
    </footer>
  );
}
