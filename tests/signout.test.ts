import assert from "node:assert/strict";
import { test } from "node:test";
import { fixture, origin } from "./helpers";
import worker from "../worker/index";
import { api } from "../web/src/lib/api";

test("the web app's Sign out ends the session", async (t) => {
  const f = await fixture(t);
  const cookie = await f.account("a@example.com");
  assert.equal((await f.call("/api/me", "GET", undefined, cookie)).status, 200);
  // The browser sends same-origin requests with the page's origin and cookie, and the Worker
  // sees a bodiless browser POST as an empty body stream (Content-Length: 0).
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async (input, init) => {
    const bodiless = init?.method && init.method !== "GET" && init.body == null;
    const request = new Request(origin + String(input), {
      ...init,
      ...(bodiless ? { body: new Uint8Array(0) } : {}),
    });
    request.headers.set("origin", origin);
    request.headers.set("cookie", cookie);
    return worker.fetch(request, f.env);
  };
  t.after(() => {
    globalThis.fetch = originalFetch;
  });
  await api.signOut();
  assert.equal((await f.call("/api/me", "GET", undefined, cookie)).status, 401);
});
