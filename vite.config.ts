import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { fileURLToPath, URL } from "node:url";
import { readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import ReactMarkdown, { defaultUrlTransform } from "react-markdown";
import remarkGfm from "remark-gfm";

/** Cloudflare Web Analytics (cookieless); the same tag is in index.html. */
const webAnalytics = `<script defer src="https://static.cloudflareinsights.com/beacon.min.js" data-cf-beacon='{"token": "91b701c5f0cb49c9a0fa2e7164acdd5a"}'></script>`;

function legalPages(): Plugin {
  return {
    name: "legal-pages",
    generateBundle() {
      for (const page of ["privacy", "terms", "support", "legal-notice"]) {
        const markdown = readFileSync(new URL(`./docs/legal/${page}.md`, import.meta.url), "utf8");
        const title = markdown.match(/^# (.+)$/m)?.[1];
        if (!title) throw new Error(`Missing heading in ${page}.md`);
        const body = renderToStaticMarkup(
          createElement(ReactMarkdown, {
            remarkPlugins: [remarkGfm],
            urlTransform: (url: string) =>
              defaultUrlTransform(url.replace(/^(privacy|terms|support|legal-notice)\.md$/, "/$1")),
            children: markdown,
          }),
        );
        const titleTag = renderToStaticMarkup(createElement("title", null, title));
        const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">${titleTag}<style>body{box-sizing:border-box;max-width:680px;margin:0 auto;padding:24px;font:17px/1.65 system-ui,sans-serif;color:#252525;overflow-wrap:anywhere}h1,h2{line-height:1.2}a{color:#315c59}footer{border-top:1px solid #ddd;margin-top:3rem;padding-top:1rem}footer a{margin-right:1rem;white-space:nowrap}</style></head><body><nav><a href="/">← Bagaj</a></nav><main>${body}</main><footer><a href="/privacy">Privacy</a><a href="/terms">Terms</a><a href="/support">Support</a><a href="/legal-notice">Legal notice</a></footer>${webAnalytics}</body></html>`;
        this.emitFile({ type: "asset" as const, fileName: `${page}/index.html`, source: html });
      }
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), legalPages()],
  resolve: { alias: { "@": fileURLToPath(new URL("./web/src", import.meta.url)) } },
  build: { outDir: "dist" },
  server: {
    proxy: Object.fromEntries(
      ["/api", "/mcp", "/oauth", "/.well-known"].map((path) => [path, "http://localhost:8787"]),
    ),
  },
});
