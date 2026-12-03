import assert from "node:assert/strict";
import { readdir, readFile } from "node:fs/promises";
import { Miniflare } from "miniflare";
import type { TestContext } from "node:test";
import worker from "../worker/index";

export const origin = "http://localhost:8787";
export async function fixture(t: TestContext, extraEnv: Record<string, string> = {}) {
  const mf = new Miniflare({
    modules: true,
    script: "export default {fetch(){return new Response('local')}}",
    d1Databases: ["DB"],
    compatibilityDate: "2026-07-01",
  });
  t.after(() => mf.dispose());
  const DB = await mf.getD1Database("DB");
  const dir = new URL("../worker/migrations/", import.meta.url);
  for (const file of (await readdir(dir)).filter((f) => f.endsWith(".sql")).sort()) {
    for (const stmt of (await readFile(new URL(file, dir), "utf8"))
      .split("-- statement-breakpoint")
      .map((s) => s.trim())
      .filter(Boolean))
      await DB.prepare(stmt).run();
  }
  const env = {
    DB,
    REGISTRATION_LIMITER: { limit: async () => ({ success: true }) },
    AUTH_ATTEMPT_LIMITER: { limit: async () => ({ success: true }) },
    ...extraEnv,
    APP_ORIGIN: origin,
    AUTH_SECRET: "synthetic-test-secret-with-at-least-32-characters",
    ASSETS: { fetch: async () => new Response("assets") },
  } as unknown as import("../worker/index").Env;
  async function call(
    path: string,
    method = "GET",
    body?: unknown,
    cookie?: string,
    extra: Record<string, string> = {},
  ) {
    return worker.fetch(
      new Request(origin + path, {
        method,
        headers: {
          origin,
          "CF-Connecting-IP": "192.0.2.1",
          ...(body === undefined ? {} : { "content-type": "application/json" }),
          ...(cookie ? { cookie } : {}),
          ...extra,
        },
        ...(body === undefined ? {} : { body: JSON.stringify(body) }),
      }),
      env,
    );
  }
  async function account(email: string) {
    const r = await call("/api/auth/sign-up/email", "POST", {
      email,
      password: "Synthetic-password-123",
      name: email,
    });
    assert.equal(r.status, 200, await r.clone().text());
    return r.headers
      .getSetCookie()
      .map((s) => s.split(";")[0])
      .join("; ");
  }
  return { DB, env, call, account };
}
