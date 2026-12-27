import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const sync = () => {
  execFileSync(process.execPath, [fileURLToPath(new URL("./sync-static.mjs", import.meta.url))], {
    stdio: "inherit",
  });
};

export default defineConfig({
  plugins: [
    {
      name: "sync-static-surfaces",
      buildStart() {
        sync();
      },
      configureServer() {
        sync();
      },
    },
    react(),
    tailwindcss(),
  ],
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
    },
  },
  server: { port: 5173 },
  preview: { port: 4173 },
  build: {
    outDir: "dist",
    emptyOutDir: true,
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            { name: "react", test: /node_modules[\\/](react|react-dom|scheduler)[\\/]/ },
            { name: "motion", test: /node_modules[\\/](motion|framer-motion|motion-dom|motion-utils)[\\/]/ },
            {
              name: "ui",
              test: /node_modules[\\/](@base-ui|@radix-ui|@floating-ui|vaul|cmdk|sonner|@number-flow|lucide-react)[\\/]/,
            },
          ],
        },
      },
    },
  },
});
