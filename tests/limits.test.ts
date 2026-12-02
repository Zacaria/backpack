import test from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { fixture, origin } from "./helpers";

const content = (name: string, body = "x") => `---\nname: ${name}\ndescription: Test\n---\n${body}`;

test("skill count, deletion, usage and MCP limits", async (t) => {
  const f = await fixture(t),
    cookie = await f.account("limits@example.test");
  const save = (name: string, body = "x") =>
    f.call(`/api/skills/${name}`, "PUT", { content: content(name, body) }, cookie);
  for (let i = 1; i <= 25; i++)
    assert.equal((await save(`s${i}`, i === 1 ? "é😀" : "x")).status, 200);
  const rejected = await save("s26");
  assert.equal(rejected.status, 409);
  const failure: any = await rejected.json();
  assert.equal(failure.error, "limit_reached");
  assert.equal(
    failure.message,
    "Your free plan holds 25 skills and you already have 25. Delete a skill or see plans: https://bagaj.io/#pricing",
  );
  const usage: any = await (await f.call("/api/usage", "GET", undefined, cookie)).json();
  assert.deepEqual(usage, {
    plan: "free",
    skills: 25,
    characters: Array.from(
      { length: 25 },
      (_, i) => [...content(`s${i + 1}`, i === 0 ? "é😀" : "x")].length,
    ).reduce((a, b) => a + b, 0),
    limits: { skills: 25, characters: 150000 },
  });
  assert.equal((await save("s1", "updated")).status, 200);

  const redirect_uri = "https://client.example/callback",
    verifier = "x".repeat(43);
  const client: any = await (
    await f.call("/oauth/register", "POST", { client_name: "Test", redirect_uris: [redirect_uri] })
  ).json();
  const p = {
    client_id: client.client_id,
    redirect_uri,
    response_type: "code",
    code_challenge: createHash("sha256").update(verifier).digest("base64url"),
    code_challenge_method: "S256",
    state: "test-state",
    resource: origin + "/mcp",
  };
  const approved: any = await (await f.call("/api/oauth/approve", "POST", p, cookie)).json();
  const tokens: any = await (
    await f.call("/oauth/token", "POST", {
      grant_type: "authorization_code",
      client_id: client.client_id,
      redirect_uri,
      code: new URL(approved.redirect).searchParams.get("code"),
      code_verifier: verifier,
    })
  ).json();
  const rpc = async (name: string, args: object) =>
    (await (
      await f.call(
        "/mcp",
        "POST",
        { jsonrpc: "2.0", id: 1, method: "tools/call", params: { name, arguments: args } },
        undefined,
        {
          authorization: `Bearer ${tokens.access_token}`,
          accept: "application/json, text/event-stream",
        },
      )
    ).json()) as any;
  const mcp = (await rpc("save_skill", { name: "s26", content: content("s26") })).result;
  assert.equal(mcp.isError, true);
  assert.equal(mcp.content[0].text, failure.message);
  assert.equal((await rpc("list_skills", {})).result.structuredContent.usage.skills, 25);
  assert.equal((await f.call("/api/skills/s1", "DELETE", undefined, cookie)).status, 200);
  assert.equal((await save("s26")).status, 200);
});

test("character limits count only current content and allow shrinking above limit", async (t) => {
  const f = await fixture(t),
    cookie = await f.account("characters@example.test");
  const save = (name: string, body: string) =>
    f.call(`/api/skills/${name}`, "PUT", { content: content(name, body) }, cookie);
  assert.equal((await save("a", "a".repeat(60000))).status, 200);
  assert.equal((await save("b", "b".repeat(60000))).status, 200);
  const rejected = await save("c", "c".repeat(60000));
  assert.equal(rejected.status, 409);
  const failure: any = await rejected.json();
  assert.equal(failure.error, "limit_reached");
  const total = [
    ...content("a", "a".repeat(60000)),
    ...content("b", "b".repeat(60000)),
    ...content("c", "c".repeat(60000)),
  ].length;
  assert.equal(
    failure.message,
    `This save would bring your skills to ${total.toLocaleString("en-US")} characters; your free plan holds 150,000. Shorten or delete a skill, or see plans: https://bagaj.io/#pricing`,
  );
  assert.equal((await save("a", "a".repeat(65000))).status, 200);
  assert.equal((await save("b", "b".repeat(65000))).status, 200);
  assert.equal((await save("a", "a".repeat(65500))).status, 200);
  assert.equal((await save("c", "c".repeat(30000))).status, 409);
  assert.equal((await save("a", "a".repeat(100))).status, 200);
  assert.equal((await save("c", "c".repeat(30000))).status, 200);
  assert.equal((await save("a", "a".repeat(60000))).status, 409);
  await f.DB.prepare("UPDATE skills SET content=? WHERE name='b'")
    .bind(content("b", "b".repeat(140000)))
    .run();
  assert.equal((await save("a", "a".repeat(99))).status, 200);
  assert.equal((await save("b", "b".repeat(60000))).status, 200);
  await f.DB.prepare("UPDATE skills SET content=? WHERE name='b'")
    .bind(content("b", "b".repeat(140000)))
    .run();
  assert.equal((await save("a", "a".repeat(101))).status, 409);
  const same: any = await (await save("a", "a".repeat(99))).json();
  assert.equal(same.changed, false);
});
