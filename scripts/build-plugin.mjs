// Builds dist-plugin/bagaj-<version>.zip from plugin/ (the ChatGPT directory package) and checks it.
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, rmSync } from "node:fs";

const manifest = JSON.parse(readFileSync("plugin/plugin.json", "utf8"));
const oa = manifest.extensions["com.openai"];
const ui = oa.interface;
const fail = (m) => {
  console.error("plugin check failed: " + m);
  process.exit(1);
};
if (ui.displayName.length > 30) fail("displayName over 30 characters");
if (ui.shortDescription.length > 30) fail("shortDescription over 30 characters");
if (ui.longDescription.length > 4000) fail("longDescription over 4000 characters");
for (const p of ui.defaultPrompt) if (p.length > 128) fail(`starter prompt over 128 characters: ${p}`);
for (const [loc, t] of Object.entries(oa.publication?.translations ?? {}))
  if (t.subtitle && t.subtitle.length > 30) fail(`${loc} subtitle over 30 characters`);
const cases = oa.review.test_cases;
if (cases.positive.length !== 5 || cases.negative.length !== 3) fail("need exactly 5 positive and 3 negative cases");
for (const f of [ui.logo, ui.composerIcon]) if (!existsSync("plugin/" + f)) fail(`missing ${f}`);
if (/test_credentials|reviewer_instructions|clientSecret|password/i.test(JSON.stringify(manifest) + readFileSync("plugin/mcp.json", "utf8")))
  fail("credentials must not be in the package");

mkdirSync("dist-plugin", { recursive: true });
const out = `dist-plugin/bagaj-${manifest.version}.zip`;
rmSync(out, { force: true });
execFileSync("python3", ["-I", "-m", "zipfile", "-c", "../" + out, "plugin.json", "mcp.json", "assets"], { cwd: "plugin", stdio: "inherit" });
console.log("Plugin package: " + out);
