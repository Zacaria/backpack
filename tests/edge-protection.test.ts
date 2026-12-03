import test from "node:test";
import assert from "node:assert/strict";
import worker, { type Env } from "../worker/index";
import { handleOAuth } from "../worker/oauth";
import { handleApi } from "../worker/api";
import { track } from "../worker/analytics";
import { readFile } from "node:fs/promises";
import { fixture } from "./helpers";

const origin = "https://example.test";
const env = (extra: object = {}) =>
  ({ APP_ORIGIN: origin, AUTH_SECRET: "x".repeat(32), ...extra }) as Env;

test("registration is admitted per client before storage and returns a bounded retry", async () => {
  const keys: string[] = [];
  const limiter = {
    limit: async ({ key }: { key: string }) => {
      keys.push(key);
      return { success: false };
    },
  };
  const response = await worker.fetch(
    new Request(origin + "/oauth/register", {
      method: "POST",
      headers: { "CF-Connecting-IP": "192.0.2.1", "X-Forwarded-For": "198.51.100.2" },
      body: "{}",
    }),
    env({ REGISTRATION_LIMITER: limiter }),
  );
  assert.equal(response.status, 429);
  assert.equal(response.headers.get("retry-after"), "60");
  assert.equal(((await response.json()) as { error: string }).error, "rate_limited");
  assert.deepEqual(keys, ["192.0.2.1"]);
  assert.equal(response.headers.get("referrer-policy"), "no-referrer");
});

test("OAuth body reader bounds actual streamed bytes before parsing", async () => {
  let pulls = 0;
  const stream = new ReadableStream({
    pull(controller) {
      pulls++;
      if (pulls <= 5) controller.enqueue(new Uint8Array(8192));
      else controller.close();
    },
  });
  const request = new Request(origin + "/oauth/token", {
    method: "POST",
    body: stream,
    duplex: "half",
  } as RequestInit);
  const response = await handleOAuth(request, env());
  assert.equal(response.status, 400);
  assert.ok(pulls < 5, `read ${pulls} chunks`);
});

test("OAuth responses keep their no-referrer policy through the wrapper", async () => {
  const response = await worker.fetch(
    new Request(origin + "/.well-known/oauth-authorization-server"),
    env(),
  );
  assert.equal(response.headers.get("referrer-policy"), "no-referrer");
});

test("binding configuration uses two bounded per-location policies", async () => {
  const config = JSON.parse(await readFile(new URL("../wrangler.jsonc", import.meta.url), "utf8"));
  assert.deepEqual(config.ratelimits, [
    { name: "REGISTRATION_LIMITER", namespace_id: "21001", simple: { limit: 10, period: 60 } },
    { name: "AUTH_ATTEMPT_LIMITER", namespace_id: "21002", simple: { limit: 20, period: 60 } },
  ]);
});

test("sign-in and sign-up share an IP-scoped limiter; unrelated routes do not", async () => {
  const keys: string[] = [];
  const limiter = {
    limit: async ({ key }: { key: string }) => {
      keys.push(key);
      return { success: false };
    },
  };
  for (const path of [
    "/api/auth/sign-in/email",
    "/api/auth/sign-up/email",
    "/api/auth/sign-in/social",
  ]) {
    const r = await worker.fetch(
      new Request(origin + path, {
        method: "POST",
        headers: { "CF-Connecting-IP": "2001:db8::1" },
      }),
      env({ AUTH_ATTEMPT_LIMITER: limiter }),
    );
    assert.equal(r.status, 429);
    assert.equal(r.headers.get("retry-after"), "60");
    assert.equal(((await r.json()) as { error: string }).error, "rate_limited");
  }
  const r = await worker.fetch(
    new Request(origin + "/api/auth-providers"),
    env({ AUTH_ATTEMPT_LIMITER: limiter }),
  );
  assert.equal(r.status, 200);
  assert.deepEqual(keys, ["2001:db8::1", "2001:db8::1", "2001:db8::1"]);
});

test("missing IP, missing binding and binding failure fail closed", async () => {
  const good = { limit: async () => ({ success: true }) };
  const bad = {
    limit: async () => {
      throw Error("sensitive");
    },
  };
  for (const [headers, binding] of [
    [{}, good],
    [{ "CF-Connecting-IP": "192.0.2.1" }, undefined],
    [{ "CF-Connecting-IP": "192.0.2.1" }, bad],
  ] as const) {
    const r = await worker.fetch(
      new Request(origin + "/oauth/register", { method: "POST", headers }),
      env({ REGISTRATION_LIMITER: binding }),
    );
    assert.equal(r.status, 503);
    assert.equal(r.headers.get("retry-after"), "60");
    assert.equal(((await r.json()) as { error: string }).error, "service_unavailable");
  }
});

test("public OAuth bodies accept 16 KiB but reject one byte more, including multibyte text", async () => {
  for (const path of ["/oauth/register", "/oauth/token", "/oauth/revoke"]) {
    const payload = JSON.stringify({ pad: "é".repeat(8186) });
    assert.equal(new TextEncoder().encode(payload).length, 16382);
    for (const [suffix, expected] of [
      ["  ", path === "/oauth/revoke" ? 200 : path === "/oauth/token" ? 401 : 400],
      ["   ", 400],
    ] as const) {
      const request = new Request(origin + path, {
        method: "POST",
        headers: { "content-type": "application/json", "content-length": "1" },
        body: payload + suffix,
      });
      const r = await handleOAuth(request, env());
      assert.equal(r.status, expected, `${path}: ${suffix.length}`);
    }
  }
});

test("unexpected API and analytics errors never log the exception", async () => {
  const original = console.error;
  const calls: unknown[][] = [];
  console.error = (...args) => {
    calls.push(args);
  };
  try {
    const e = env({
      DB: {
        prepare() {
          throw Error("private canary");
        },
      },
      EVENTS: {
        writeDataPoint() {
          throw Error("private canary");
        },
      },
    });
    const response = await handleApi(new Request(origin + "/api/connections"), e, {
      id: "1",
      email: "e",
      name: "n",
      emailVerified: true,
    });
    assert.equal(response.status, 500);
    await track(e, "signup", "1");
    assert.deepEqual(calls, [["API error"], ["analytics write failed"]]);
  } finally {
    console.error = original;
  }
});

test("synthetic per-IP registration counts gate actual D1 inserts", async (t) => {
  const f = await fixture(t);
  const counts = new Map<string, number>();
  f.env.REGISTRATION_LIMITER = {
    limit: async ({ key }: { key: string }) => {
      const count = (counts.get(key) ?? 0) + 1;
      counts.set(key, count);
      return { success: count <= 10 };
    },
  } as RateLimit;
  const send = (ip: string) =>
    worker.fetch(
      new Request("http://localhost:8787/oauth/register", {
        method: "POST",
        headers: { "CF-Connecting-IP": ip, "content-type": "application/json" },
        body: JSON.stringify({ redirect_uris: ["https://client.example.test/callback"] }),
      }),
      f.env,
    );
  for (let i = 0; i < 10; i++) assert.equal((await send("192.0.2.1")).status, 201);
  assert.equal((await send("192.0.2.1")).status, 429);
  assert.equal((await send("192.0.2.2")).status, 201);
  const row = await f.DB.prepare("SELECT count(*) AS n FROM oauth_clients").first<{ n: number }>();
  assert.equal(row?.n, 11);
});
