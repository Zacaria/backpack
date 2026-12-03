import assert from "node:assert/strict";
import { test } from "node:test";
import { fixture } from "./helpers";
import worker from "../worker/index";

const callbackURL =
  "/authorize?client_id=x&redirect_uri=https%3A%2F%2Fclaude.ai%2Fapi%2Fmcp%2Fauth_callback&state=s&code_challenge=c&resource=http%3A%2F%2Flocalhost%3A8787%2Fmcp";

test("Google is unavailable without both secrets", async (t) => {
  const f = await fixture(t);
  let r = await f.call("/api/auth-providers");
  assert.deepEqual(await r.json(), { google: false });
  Object.assign(f.env, { GOOGLE_CLIENT_ID: "synthetic-client" });
  r = await f.call("/api/auth-providers");
  assert.deepEqual(await r.json(), { google: false });
});

test("Google authorization accepts an OAuth consent callback path", async (t) => {
  const f = await fixture(t);
  Object.assign(f.env, {
    GOOGLE_CLIENT_ID: "synthetic-client",
    GOOGLE_CLIENT_SECRET: "synthetic-secret",
  });
  assert.deepEqual(await (await f.call("/api/auth-providers")).json(), { google: true });
  const r = await f.call("/api/auth/sign-in/social", "POST", { provider: "google", callbackURL });
  assert.equal(r.status, 200, await r.clone().text());
  const body = (await r.json()) as { url: string; redirect: boolean };
  const url = new URL(body.url);
  assert.equal(url.origin, "https://accounts.google.com");
  assert.equal(
    url.searchParams.get("redirect_uri"),
    "http://localhost:8787/api/auth/callback/google",
  );
  assert.equal(url.searchParams.get("prompt"), "select_account");
  assert.equal(body.redirect, true);
  const alternate = "https://backpack.chtatar-zacaria.workers.dev";
  f.env.ALT_ORIGINS = alternate;
  const alt = await worker.fetch(
    new Request(`${alternate}/api/auth/sign-in/social`, {
      method: "POST",
      headers: {
        origin: alternate,
        "CF-Connecting-IP": "192.0.2.1",
        "content-type": "application/json",
      },
      body: JSON.stringify({ provider: "google", callbackURL }),
    }),
    f.env,
  );
  assert.equal(alt.status, 200, await alt.clone().text());
  const altBody = (await alt.json()) as { url: string };
  assert.equal(
    new URL(altBody.url).searchParams.get("redirect_uri"),
    `${alternate}/api/auth/callback/google`,
  );
});
