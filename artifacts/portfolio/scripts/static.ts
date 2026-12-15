import { build, type Plugin } from "vite";
import { readFile, writeFile, mkdir } from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";
export function staticPages(root: string): Plugin {
  return {
    name: "portfolio-static-pages",
    apply: "build",
    async closeBundle() {
      const output = path.join(root, "dist/public");
      const render = path.join(root, "dist/render");
      await build({
        configFile: false,
        root,
        publicDir: false,
        logLevel: "error",
        esbuild: { jsx: "automatic" },
        build: {
          ssr: "src/prerender.tsx",
          outDir: render,
          rollupOptions: { output: { entryFileNames: "pages.mjs" } },
        },
      });
      const { pages } = await import(
        pathToFileURL(path.join(render, "pages.mjs")).href
      );
      const records = pages(
        await readFile(path.join(output, "index.html"), "utf8"),
      );
      const links = [];
      for (const page of records) {
        const dir = path.join(output, page.path);
        await mkdir(dir, { recursive: true });
        await writeFile(path.join(dir, "index.html"), page.html);
        links.push("<url><loc>" + page.url + "</loc></url>");
      }
      await writeFile(
        path.join(output, "sitemap.xml"),
        '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
          links.join("\n") +
          "\n</urlset>",
      );
    },
  };
}
