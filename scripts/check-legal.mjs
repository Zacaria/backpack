import { readFile } from "node:fs/promises";
import assert from "node:assert/strict";

for (const page of ["privacy", "terms", "support", "legal-notice"]) {
  const markdown = await readFile(`docs/legal/${page}.md`, "utf8");
  const title = markdown.match(/^# (.+)$/m)?.[1];
  assert.ok(title, `Missing heading in ${page}.md`);
  const html = await readFile(`dist/${page}/index.html`, "utf8");
  assert.ok(html.includes(`<h1>${title}</h1>`), `Missing heading in ${page}`);
  assert.doesNotMatch(html, /href=["'][^"']*\.md(?:[?#][^"']*)?["']/i);
}
console.log("Legal HTML: 4 pages verified");
