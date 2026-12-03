import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import worker from "../worker/index";
import { fixture, origin } from "./helpers";

test("Worker API responses carry security headers and cannot be cached", async (t) => {
  const f = await fixture(t);
  for (const path of ["/api/auth-providers", "/api/me", "/api/auth/get-session"]) {
    const response = await f.call(path);
    assert.equal(response.headers.get("cache-control"), "no-store");
    assert.equal(response.headers.get("x-content-type-options"), "nosniff");
    assert.equal(response.headers.get("x-frame-options"), "DENY");
    assert.equal(response.headers.get("referrer-policy"), "strict-origin-when-cross-origin");
    assert.match(response.headers.get("content-security-policy") ?? "", /frame-ancestors 'none'/);
  }
});

test("static assets have security headers independent of Worker routing", async () => {
  const headers = await readFile(new URL("../public/_headers", import.meta.url), "utf8");
  assert.match(headers, /X-Content-Type-Options:\s*nosniff/i);
  assert.match(headers, /X-Frame-Options:\s*DENY/i);
  assert.match(headers, /Referrer-Policy:\s*strict-origin-when-cross-origin/i);
  assert.match(headers, /Content-Security-Policy:.*frame-ancestors 'none'/i);
});

test("state changes require a same-origin request and session", async (t) => {
  const f = await fixture(t);
  const cookie = await f.account("fixture-one@example.test");
  for (const source of ["https://elsewhere.example.test", "null", ""]) {
    const response = await worker.fetch(
      new Request(origin + "/api/settings", {
        method: "PUT",
        headers: {
          cookie,
          ...(source ? { origin: source } : {}),
          "content-type": "application/json",
        },
        body: JSON.stringify({ excerpts: true }),
      }),
      f.env,
    );
    assert.equal(response.status, 403);
  }
  assert.equal((await f.call("/api/settings", "PUT", { excerpts: true })).status, 401);
  assert.equal((await f.call("/api/settings", "GET", undefined, cookie)).status, 200);
});

test("HTTPS session cookies are Secure, HttpOnly and SameSite Lax", async (t) => {
  const f = await fixture(t);
  f.env.APP_ORIGIN = "https://app.example.test";
  const response = await worker.fetch(
    new Request(f.env.APP_ORIGIN + "/api/auth/sign-up/email", {
      method: "POST",
      headers: {
        origin: f.env.APP_ORIGIN,
        "CF-Connecting-IP": "192.0.2.1",
        "content-type": "application/json",
      },
      body: JSON.stringify({
        email: "cookies@example.test",
        password: "Synthetic-password-123",
        name: "Fixture",
      }),
    }),
    f.env,
  );
  assert.equal(response.status, 200);
  const cookie = response.headers.getSetCookie().find((value) => value.includes("session_token="));
  assert.ok(cookie);
  assert.match(cookie, /;\s*Secure(?:;|$)/i);
  assert.match(cookie, /;\s*HttpOnly(?:;|$)/i);
  assert.match(cookie, /;\s*SameSite=Lax(?:;|$)/i);
});

test("skill reads and deletes are scoped to the signed-in user", async (t) => {
  const f = await fixture(t);
  const first = await f.account("first@example.test");
  const second = await f.account("second@example.test");
  const content = "---\nname: fixture\ndescription: inert\n---\nPrivate fixture";
  assert.equal((await f.call("/api/skills/fixture", "PUT", { content }, first)).status, 200);
  assert.equal((await f.call("/api/skills/fixture", "GET", undefined, second)).status, 404);
  assert.equal(
    (await f.call("/api/skills/fixture/versions/1", "GET", undefined, second)).status,
    404,
  );
  assert.equal((await f.call("/api/skills/fixture", "DELETE", undefined, second)).status, 404);
  assert.equal((await f.call("/api/skills/fixture", "GET", undefined, first)).status, 200);
});
