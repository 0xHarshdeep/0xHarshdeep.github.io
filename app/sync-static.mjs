// Copies the existing static portfolio surfaces (case studies, blog, resumes,
// shots, video, tokens) into app/public so the Vite dev server and build serve
// them alongside the new React home page. public/ is generated, not committed.
import { cpSync, existsSync, mkdirSync, rmSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const repo = resolve(here, "..");
const out = resolve(here, "public");

rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });

const dirs = ["assets", "about", "work", "blog", "design-system", "certificates"];
const files = ["favicon.svg", "styles.css", "script.js", "sitemap.xml", "CNAME", ".nojekyll", "robots.txt"];

for (const dir of dirs) {
  const src = resolve(repo, dir);
  if (existsSync(src)) cpSync(src, resolve(out, dir), { recursive: true });
}
for (const file of files) {
  const src = resolve(repo, file);
  if (existsSync(src)) cpSync(src, resolve(out, file));
}
console.log("synced static surfaces into app/public");
