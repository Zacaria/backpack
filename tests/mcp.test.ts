import test from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { fixture, origin } from "./helpers";

test("OAuth PKCE, MCP tools and rotating refresh", async (t) => {
  const f = await fixture(t),
    cookie = await f.account("alice@example.test");
  const redirect_uri = "https://client.example/callback",
    verifier = "x".repeat(43),
    challenge = createHash("sha256").update(verifier).digest("base64url");
  const reg = await f.call("/oauth/register", "POST", {
    client_name: "Test",
    redirect_uris: [redirect_uri],
  });
  assert.equal(reg.status, 201);
  const client: any = await reg.json();
  const p = {
    client_id: client.client_id,
    redirect_uri,
    response_type: "code",
    code_challenge: challenge,
    code_challenge_method: "S256",
    state: "test-state",
    resource: origin + "/mcp",
  };
  const auth = await f.call("/oauth/authorize?" + new URLSearchParams(p));
  assert.equal(auth.status, 302);
  assert.equal(new URL(auth.headers.get("location")!).pathname, "/authorize");
  const approval = await f.call("/api/oauth/approve", "POST", p, cookie);
  assert.equal(approval.status, 200, await approval.clone().text());
  const approved: any = await approval.json();
  const code = new URL(approved.redirect).searchParams.get("code");
  const tokensResponse = await f.call("/oauth/token", "POST", {
    grant_type: "authorization_code",
    client_id: client.client_id,
    redirect_uri,
    code,
    code_verifier: verifier,
  });
  assert.equal(tokensResponse.status, 200, await tokensResponse.clone().text());
  const tokens: any = await tokensResponse.json();
  const rpc = async (method: string, params: unknown, id = 1) => {
    const r = await f.call("/mcp", "POST", { jsonrpc: "2.0", id, method, params }, undefined, {
      authorization: "Bearer " + tokens.access_token,
      accept: "application/json, text/event-stream",
    });
    assert.equal(r.status, 200, await r.clone().text());
    return (await r.json()) as any;
  };
  const init = await rpc("initialize", {
    protocolVersion: "2025-03-26",
    capabilities: {},
    clientInfo: { name: "test", version: "1" },
  });
  assert.match(init.result.instructions, /Before writing/);
  assert.equal((await rpc("tools/list", {})).result.tools.length, 4);
  const content = (s: string) => `---\nname: my-voice\ndescription: Writing voice\n---\n${s}\n`;
  for (const s of ["first", "second"]) {
    const r = await rpc("tools/call", {
      name: "save_skill",
      arguments: { name: "my-voice", content: content(s) },
    });
    if (s === "second") {
      assert.match(r.result.content[0].text, /```diff/);
      assert.match(r.result.content[0].text, /v2/);
    }
  }
  assert.match(
    (await rpc("tools/call", { name: "get_skill", arguments: { name: "my-voice" } })).result
      .content[0].text,
    /second/,
  );
  const refresh = {
    grant_type: "refresh_token",
    client_id: client.client_id,
    refresh_token: tokens.refresh_token,
  };
  const rotated = await f.call("/oauth/token", "POST", refresh);
  assert.equal(rotated.status, 200);
  const fresh: any = await rotated.json();
  assert.equal((await f.call("/oauth/token", "POST", refresh)).status, 400);
  assert.equal(
    (
      await f.call("/oauth/token", "POST", {
        grant_type: "authorization_code",
        client_id: client.client_id,
        redirect_uri,
        code,
        code_verifier: verifier,
      })
    ).status,
    400,
  );
  const connections: any = await (
    await f.call("/api/connections", "GET", undefined, cookie)
  ).json();
  assert.equal(connections.connections.length, 1);
  assert.ok(connections.connections[0].lastUsedAt);
  await f.call("/api/connections/" + client.client_id, "DELETE", undefined, cookie);
  assert.equal(
    (await f.call("/oauth/token", "POST", { ...refresh, refresh_token: fresh.refresh_token }))
      .status,
    400,
  );
  assert.equal(
    (await f.call("/mcp", "POST", {}, undefined, { authorization: "Bearer " + fresh.access_token }))
      .status,
    401,
  );
  const unauth = await f.call("/mcp", "POST", {});
  assert.equal(unauth.status, 401);
  assert.match(unauth.headers.get("www-authenticate")!, /resource_metadata/);
});
