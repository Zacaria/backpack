import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { instructions } from "../worker/instructions";

test("ARCHITECTURE.md quotes the served instructions word for word", () => {
  const doc = readFileSync(new URL("../docs/ARCHITECTURE.md", import.meta.url), "utf8");
  const quoted = doc
    .split("the text below is the source:\n\n")[1]
    .split("\n\n## ")[0]
    .split("\n")
    .map((line) => line.replace(/^> ?/, ""))
    .join("\n");
  assert.equal(quoted, instructions);
});
