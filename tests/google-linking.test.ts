import assert from "node:assert/strict";
import { test } from "node:test";
import { createSign, generateKeyPairSync } from "node:crypto";
import { fixture } from "./helpers";

for (const verified of [true, false])
  test(`Google email verified=${verified} ${verified ? "links and starts a session" : "does not link"}`, async (t) => {
    const f = await fixture(t);
    Object.assign(f.env, {
      GOOGLE_CLIENT_ID: "synthetic-client",
      GOOGLE_CLIENT_SECRET: "synthetic-secret",
    });
    const passwordCookie = await f.account("a@example.com");
    const owner = await f.DB.prepare("SELECT id FROM user WHERE email=?")
      .bind("a@example.com")
      .first<{ id: string }>();
    await f.DB.prepare("INSERT INTO oauth_clients VALUES(?,?,?,?)")
      .bind("fixture", "Fixture", "[]", 1)
      .run();
    await f.DB.prepare(
      "INSERT INTO oauth_codes(codeHash,userId,clientId,redirectUri,codeChallenge,resource,expiresAt) VALUES(?,?,?,?,?,?,?)",
    )
      .bind("inert-code", owner!.id, "fixture", "x", "x", "x", 9999999999999)
      .run();
    await f.DB.prepare(
      "INSERT INTO oauth_tokens(id,userId,clientId,resource,accessTokenHash,refreshTokenHash,accessExpiresAt,refreshExpiresAt,createdAt) VALUES(?,?,?,?,?,?,?,?,?)",
    )
      .bind("inert-token", owner!.id, "fixture", "x", "access", "refresh", 1, 1, 1)
      .run();
    const start = await f.call("/api/auth/sign-in/social", "POST", {
      provider: "google",
      callbackURL: "/skills",
    });
    assert.equal(start.status, 200, await start.clone().text());
    const { url } = (await start.json()) as { url: string };
    const state = new URL(url).searchParams.get("state");
    assert.ok(state);
    const cookie = start.headers
      .getSetCookie()
      .map((s) => s.split(";")[0])
      .join("; ");
    assert.ok(cookie);
    const { privateKey, publicKey } = generateKeyPairSync("rsa", { modulusLength: 2048 });
    const encode = (v: unknown) => Buffer.from(JSON.stringify(v)).toString("base64url");
    const now = Math.floor(Date.now() / 1000);
    const unsigned = `${encode({ alg: "RS256", kid: "synthetic", typ: "JWT" })}.${encode({ iss: "https://accounts.google.com", aud: "synthetic-client", sub: "google-subject", email: "a@example.com", email_verified: verified, name: "A", iat: now, exp: now + 3600 })}`;
    const sign = createSign("RSA-SHA256");
    sign.update(unsigned);
    const token = `${unsigned}.${sign.sign(privateKey).toString("base64url")}`;
    const originalFetch = globalThis.fetch;
    globalThis.fetch = async (input, init) => {
      const url = typeof input === "string" ? input : input instanceof URL ? input.href : input.url;
      if (url === "https://oauth2.googleapis.com/token")
        return Response.json({
          access_token: "synthetic-access",
          token_type: "Bearer",
          expires_in: 3600,
          id_token: token,
        });
      if (url === "https://www.googleapis.com/oauth2/v3/certs")
        return Response.json({
          keys: [
            { ...publicKey.export({ format: "jwk" }), kid: "synthetic", alg: "RS256", use: "sig" },
          ],
        });
      return originalFetch(input, init);
    };
    t.after(() => {
      globalThis.fetch = originalFetch;
    });
    const callback = await f.call(
      `/api/auth/callback/google?code=synthetic-code&state=${encodeURIComponent(state)}`,
      "GET",
      undefined,
      cookie,
    );
    assert.equal(callback.status, 302, await callback.clone().text());
    if (!verified) {
      assert.equal((await f.DB.prepare("SELECT * FROM oauth_codes").all()).results.length, 1);
      assert.equal((await f.DB.prepare("SELECT * FROM oauth_tokens").all()).results.length, 1);
      assert.notEqual(callback.headers.get("location"), "/skills");
      const accounts = await f.DB.prepare("SELECT providerId FROM account").all();
      assert.deepEqual(
        accounts.results.map((a) => a.providerId),
        ["credential"],
      );
      const cookie = callback.headers
        .getSetCookie()
        .map((s) => s.split(";")[0])
        .join("; ");
      assert.equal((await f.call("/api/me", "GET", undefined, cookie)).status, 401);
      return;
    }
    assert.equal(callback.headers.get("location"), "/skills");
    assert.equal((await f.DB.prepare("SELECT * FROM oauth_codes").all()).results.length, 0);
    assert.equal((await f.DB.prepare("SELECT * FROM oauth_tokens").all()).results.length, 0);
    const sessionCookie = callback.headers
      .getSetCookie()
      .map((s) => s.split(";")[0])
      .join("; ");
    const me = await f.call("/api/me", "GET", undefined, sessionCookie);
    assert.equal(me.status, 200, await me.clone().text());
    assert.equal(((await me.json()) as { user: { email: string } }).user.email, "a@example.com");
    const users = await f.DB.prepare("SELECT id FROM user").all();
    const accounts = await f.DB.prepare("SELECT providerId, userId FROM account").all();
    assert.equal(users.results.length, 1);
    // The unproven password (and its sessions) is dropped once Google proves the address.
    assert.deepEqual(
      accounts.results.map((a) => a.providerId),
      ["google"],
    );
    assert.ok(accounts.results.every((a) => a.userId === users.results[0].id));
    assert.equal((await f.call("/api/me", "GET", undefined, passwordCookie)).status, 401);
    const signIn = await f.call("/api/auth/sign-in/email", "POST", {
      email: "a@example.com",
      password: "Synthetic-password-123",
    });
    assert.equal(signIn.status, 401);
    const row = await f.DB.prepare("SELECT emailVerified FROM user").first<{
      emailVerified: number;
    }>();
    assert.equal(row?.emailVerified, 1);
  });
