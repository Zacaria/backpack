import test from "node:test";
import assert from "node:assert/strict";
import { fixture, origin } from "./helpers";
import worker from "../worker/index";

test("Each allowed origin advertises its own OAuth metadata; others get the canonical one", async (t) => {
  const f = await fixture(t);
  const alt = "https://old.example.test";
  f.env.ALT_ORIGINS = alt;
  const meta = async (base: string) =>
    (await (
      await worker.fetch(new Request(base + "/.well-known/oauth-protected-resource/mcp"), f.env)
    ).json()) as { resource: string; authorization_servers: string[] };
  assert.deepEqual(await meta(origin), {
    ...(await meta(origin)),
    resource: origin + "/mcp",
    authorization_servers: [origin + "/"],
  });
  const fromAlt = await meta(alt);
  assert.equal(fromAlt.resource, alt + "/mcp");
  assert.deepEqual(fromAlt.authorization_servers, [alt + "/"]);
  const fromUnknown = await meta("https://evil.example.test");
  assert.equal(fromUnknown.resource, origin + "/mcp");
});
