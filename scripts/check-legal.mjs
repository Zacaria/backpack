import { readFile } from "node:fs/promises";
import assert from "node:assert/strict";

const pages = ["privacy", "terms", "support", "legal-notice"];
let count = 0;
for (const lang of ["en", "fr"]) {
  for (const page of pages) {
    const source = lang === "fr" ? `docs/legal/fr/${page}.md` : `docs/legal/${page}.md`;
    const out = lang === "fr" ? `dist/fr/${page}/index.html` : `dist/${page}/index.html`;
    const markdown = await readFile(source, "utf8");
    const title = markdown.match(/^# (.+)$/m)?.[1];
    assert.ok(title, `Missing heading in ${source}`);
    const html = await readFile(out, "utf8");
    const escaped = title.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/'/g, "&#x27;");
    assert.ok(html.includes(`<h1>${escaped}</h1>`), `Missing heading in ${out}`);
    assert.ok(html.includes(`<html lang="${lang}">`), `Wrong language in ${out}`);
    assert.doesNotMatch(html, /href=["'][^"']*\.md(?:[?#][^"']*)?["']/i);
    assert.ok(html.includes('href="https://github.com/Zacaria/backpack"'), `Missing source code link in ${out}`);
    count += 1;
  }
}
// Every terms page carries the model withdrawal form.
for (const [file, form] of [
  ["dist/terms/index.html", "Model withdrawal form"],
  ["dist/fr/terms/index.html", "Modèle de formulaire de rétractation"],
]) {
  const html = await readFile(file, "utf8");
  assert.ok(html.includes(form), `Missing withdrawal form in ${file}`);
}
console.log(`Legal HTML: ${count} pages verified (en + fr)`);
