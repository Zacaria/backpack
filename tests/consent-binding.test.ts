import assert from "node:assert/strict";
import { test } from "node:test";
import { oauthDecisionBody } from "../web/src/lib/api";
import { handleApi } from "../worker/api";
import type { Env } from "../worker/index";
import { fixture, origin } from "./helpers";

test("decision body binds the displayed account, never the URL account", () => {
  const body = oauthDecisionBody(
    "?client_id=client&expectedUserId=url-account",
    "displayed-account",
  );
  assert.equal(body.expectedUserId, "displayed-account");
});

test("decisions reject a changed or absent displayed account and permit a reviewed account", async (t) => {
  const f = await fixture(t);
  const first = await f.account("first@example.test");
  const second = await f.account("second@example.test");
  const firstUser = (await (await f.call("/api/me", "GET", undefined, first)).json()) as {
    user: { id: string };
  };
  const secondUser = (await (await f.call("/api/me", "GET", undefined, second)).json()) as {
    user: { id: string };
  };
  const reg = (await (
    await f.call("/oauth/register", "POST", {
      client_name: "Fixture",
      redirect_uris: ["https://client.example/cb"],
    })
  ).json()) as { client_id: string };
  const params = {
    client_id: reg.client_id,
    redirect_uri: "https://client.example/cb",
    response_type: "code",
    code_challenge: "a".repeat(43),
    code_challenge_method: "S256",
    state: "state",
    resource: origin + "/mcp",
  };
  assert.equal(
    (await f.call("/api/oauth/request?" + new URLSearchParams(params), "GET", undefined, first))
      .status,
    200,
  );
  for (const decision of ["approve", "deny"]) {
    for (const expected of [undefined, "", null, 42, firstUser.user.id]) {
      const response = await f.call(
        "/api/oauth/" + decision,
        "POST",
        { ...params, ...(expected === undefined ? {} : { expectedUserId: expected }) },
        second,
      );
      assert.equal(response.status, 409, `${decision}: ${await response.clone().text()}`);
      const body = (await response.json()) as { message: string; redirect?: string };
      assert.match(body.message, /reload/i);
      assert.match(body.message, /review/i);
      assert.equal(body.redirect, undefined);
      assert.equal(response.headers.get("location"), null);
      const codes = await f.DB.prepare("SELECT * FROM oauth_codes").all();
      assert.equal(codes.results.length, 0);
    }
  }
  assert.equal(
    (await f.call("/api/oauth/request?" + new URLSearchParams(params), "GET", undefined, second))
      .status,
    200,
  );
  for (const decision of ["deny", "approve"]) {
    const response = await f.call(
      "/api/oauth/" + decision,
      "POST",
      { ...params, expectedUserId: secondUser.user.id },
      second,
    );
    assert.equal(response.status, 200, await response.clone().text());
    const body = (await response.json()) as { redirect: string };
    const url = new URL(body.redirect);
    assert.equal(url.searchParams.get("state"), "state");
    if (decision === "deny") {
      assert.equal(url.searchParams.get("error"), "access_denied");
      assert.equal(url.searchParams.get("code"), null);
    } else {
      assert.ok(url.searchParams.get("code"));
      const code = await f.DB.prepare("SELECT userId FROM oauth_codes").first<{ userId: string }>();
      assert.equal(code?.userId, secondUser.user.id);
    }
  }
});

test("account conflicts stop before consent queries", async () => {
  let queries = 0;
  const env = {
    APP_ORIGIN: origin,
    DB: {
      prepare() {
        queries++;
        throw new Error("unexpected consent query");
      },
    },
  } as unknown as Env;
  const user = { id: "account-b", email: "b@example.test", name: "B", emailVerified: true };
  for (const decision of ["approve", "deny"]) {
    for (const body of [{}, { expectedUserId: "account-a" }]) {
      const request = new Request(`${origin}/api/oauth/${decision}`, {
        method: "POST",
        headers: { origin, "content-type": "application/json" },
        body: JSON.stringify(body),
      });
      assert.equal((await handleApi(request, env, user)).status, 409);
      assert.equal(queries, 0);
    }
  }
});
