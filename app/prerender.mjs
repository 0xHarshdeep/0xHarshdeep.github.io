// Prerenders the React home page so the deployed HTML already contains the
// real content (H1, work, about, resumes) before JavaScript runs.
// Runs after `vite build`: builds the SSR bundle, renders <App /> to string,
// injects it into dist/index.html inside #root, then removes the temp bundle.
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync, rmSync } from "node:fs";
import { fileURLToPath, pathToFileURL } from "node:url";
import { resolve } from "node:path";

const here = fileURLToPath(new URL(".", import.meta.url));
const tmp = resolve(here, ".ssr-tmp");
const distIndex = resolve(here, "dist", "index.html");

try {
  execFileSync(
    process.execPath,
    [resolve(here, "node_modules", "vite", "bin", "vite.js"), "build", "--ssr", "src/entry-server.tsx", "--outDir", ".ssr-tmp"],
    { cwd: here, stdio: "inherit" },
  );
  const { render } = await import(pathToFileURL(resolve(tmp, "entry-server.js")).href);
  const html = render();
  const page = readFileSync(distIndex, "utf8");
  const marker = '<div id="root"></div>';
  if (!page.includes(marker)) {
    throw new Error("dist/index.html missing <div id=\"root\"></div> — cannot prerender");
  }
  writeFileSync(distIndex, page.replace(marker, `<div id="root">${html}</div>`));
  console.log(`prerendered ${html.length} chars into dist/index.html`);
} finally {
  rmSync(tmp, { recursive: true, force: true });
}
