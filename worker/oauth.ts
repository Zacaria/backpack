import { WebStandardStreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js";
import type { Env } from "./index";
import { aiTool, track } from "./analytics";
import { makeServer } from "./mcp";

const headers = {
  "cache-control": "no-store",
  "referrer-policy": "no-referrer",
  "x-content-type-options": "nosniff",
  "access-control-allow-origin": "*",
  "access-control-allow-methods": "GET, POST, OPTIONS",
  "access-control-allow-headers":
    "authorization, content-type, mcp-protocol-version, mcp-session-id, last-event-id",
  "access-control-expose-headers": "www-authenticate, mcp-session-id",
};
const json = (value: unknown, status = 200) => Response.json(value, { status, headers });
const error = (code: string, status = 400) =>
  json({ error: code, message: code.replaceAll("_", " ") }, status);
const mint = () =>
  btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(32))))
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
async function hash(value: string) {
  const result = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  return Array.from(new Uint8Array(result), (b) => b.toString(16).padStart(2, "0")).join("");
}
async function challenge(value: string) {
  const result = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  return btoa(String.fromCharCode(...new Uint8Array(result)))
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
}
const token = (x: unknown): x is string => typeof x === "string" && /^[A-Za-z0-9_-]{43}$/.test(x);
interface Client {
  clientId: string;
  clientName: string;
  redirectUris: string;
}

async function body(req: Request): Promise<Record<string, unknown>> {
  const reader = req.body?.getReader();
  const decoder = new TextDecoder();
  let text = "",
    size = 0;
  if (reader) {
    try {
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        size += value.byteLength;
        if (size > 16384) {
          void reader.cancel().catch(() => {});
          throw Error();
        }
        text += decoder.decode(value, { stream: true });
      }
      text += decoder.decode();
    } finally {
      reader.releaseLock();
    }
  }
  const v =
    req.headers.get("content-type")?.split(";")[0] === "application/json"
      ? JSON.parse(text)
      : Object.fromEntries(new URLSearchParams(text));
  if (!v || typeof v !== "object" || Array.isArray(v)) throw Error();
  return v;
}
export async function validateRequest(env: Env, p: Record<string, unknown>) {
  if (
    typeof p.client_id !== "string" ||
    typeof p.redirect_uri !== "string" ||
    typeof p.code_challenge !== "string" ||
    !token(p.code_challenge) ||
    typeof p.state !== "string" ||
    !p.state ||
    p.state.length > 512 ||
    /[\p{Cc}\p{Cf}]/u.test(p.state) ||
    (p.resource !== undefined && p.resource !== env.APP_ORIGIN + "/mcp") ||
    (p.scope !== undefined && p.scope !== "skills") ||
    p.response_type !== "code" ||
    p.code_challenge_method !== "S256"
  )
    return null;
  const client = await env.DB.prepare("SELECT * FROM oauth_clients WHERE clientId=?")
    .bind(p.client_id)
    .first<Client>();
  if (!client || !JSON.parse(client.redirectUris).includes(p.redirect_uri)) return null;
  return client;
}
export async function consent(
  env: Env,
  userId: string,
  p: Record<string, unknown>,
  approved: boolean,
) {
  const client = await validateRequest(env, p);
  if (!client) return null;
  const target = new URL(p.redirect_uri as string);
  target.searchParams.set("state", p.state as string);
  target.searchParams.set("iss", env.APP_ORIGIN + "/");
  if (!approved) target.searchParams.set("error", "access_denied");
  else {
    const code = mint();
    await env.DB.prepare(
      "INSERT INTO oauth_codes(codeHash,userId,clientId,redirectUri,codeChallenge,resource,expiresAt) VALUES(?,?,?,?,?,?,?)",
    )
      .bind(
        await hash(code),
        userId,
        client.clientId,
        p.redirect_uri,
        p.code_challenge,
        env.APP_ORIGIN + "/mcp",
        Date.now() + 600000,
      )
      .run();
    target.searchParams.set("code", code);
  }
  return target.href;
}
export async function handleOAuth(request: Request, env: Env) {
  const path = new URL(request.url).pathname,
    origin = env.APP_ORIGIN,
    resource = origin + "/mcp",
    now = Date.now();
  if (request.method === "OPTIONS") return new Response(null, { status: 204, headers });
  if (
    request.method === "GET" &&
    (path === "/.well-known/oauth-protected-resource" ||
      path === "/.well-known/oauth-protected-resource/mcp")
  )
    return json({ resource, authorization_servers: [origin + "/"], scopes_supported: ["skills"] });
  if (request.method === "GET" && path === "/.well-known/oauth-authorization-server")
    return json({
      issuer: origin + "/",
      authorization_endpoint: origin + "/oauth/authorize",
      token_endpoint: origin + "/oauth/token",
      registration_endpoint: origin + "/oauth/register",
      revocation_endpoint: origin + "/oauth/revoke",
      response_types_supported: ["code"],
      grant_types_supported: ["authorization_code", "refresh_token"],
      code_challenge_methods_supported: ["S256"],
      token_endpoint_auth_methods_supported: ["none"],
      scopes_supported: ["skills"],
      authorization_response_iss_parameter_supported: true,
    });
  if (request.method === "POST" && path === "/oauth/register") {
    let data: Record<string, unknown>;
    try {
      data = await body(request);
    } catch {
      return error("invalid_client_metadata");
    }
    if (
      !Array.isArray(data.redirect_uris) ||
      !data.redirect_uris.length ||
      data.redirect_uris.length > 20 ||
      (data.token_endpoint_auth_method !== undefined && data.token_endpoint_auth_method !== "none")
    )
      return error("invalid_client_metadata");
    for (const u of data.redirect_uris) {
      try {
        if (typeof u !== "string" || u.length > 2048) return error("invalid_redirect_uri");
        const v = new URL(u);
        if (
          v.hash ||
          v.username ||
          v.password ||
          !(
            v.protocol === "https:" ||
            (v.protocol === "http:" && ["localhost", "127.0.0.1"].includes(v.hostname))
          )
        )
          return error("invalid_redirect_uri");
      } catch {
        return error("invalid_redirect_uri");
      }
    }
    if (
      data.client_name !== undefined &&
      (typeof data.client_name !== "string" ||
        !data.client_name.trim() ||
        data.client_name.length > 200)
    )
      return error("invalid_client_metadata");
    const id = crypto.randomUUID(),
      name = data.client_name ?? "MCP client";
    await env.DB.prepare("INSERT INTO oauth_clients VALUES(?,?,?,?)")
      .bind(id, name, JSON.stringify(data.redirect_uris), now)
      .run();
    return json(
      {
        client_id: id,
        client_name: name,
        redirect_uris: data.redirect_uris,
        token_endpoint_auth_method: "none",
        client_id_issued_at: Math.floor(now / 1000),
      },
      201,
    );
  }
  if (request.method === "GET" && path === "/oauth/authorize") {
    const p = Object.fromEntries(new URL(request.url).searchParams);
    const client = await validateRequest(env, p);
    if (!client) return error("invalid_request");
    const target = new URL(origin + "/authorize");
    for (const [k, v] of Object.entries(p)) target.searchParams.set(k, v);
    target.searchParams.set("resource", resource);
    return new Response(null, { status: 302, headers: { ...headers, location: target.href } });
  }
  if (request.method === "POST" && (path === "/oauth/token" || path === "/oauth/revoke")) {
    let data: Record<string, unknown>;
    try {
      data = await body(request);
    } catch {
      return error("invalid_request");
    }
    if (path === "/oauth/revoke") {
      if (token(data.token)) {
        const h = await hash(data.token);
        await env.DB.prepare(
          "DELETE FROM oauth_tokens WHERE (accessTokenHash=? OR refreshTokenHash=?) AND clientId=?",
        )
          .bind(h, h, typeof data.client_id === "string" ? data.client_id : "")
          .run();
      }
      return new Response(null, { status: 200, headers });
    }
    const client =
      typeof data.client_id === "string"
        ? await env.DB.prepare("SELECT clientName FROM oauth_clients WHERE clientId=?")
            .bind(data.client_id)
            .first<{ clientName: string }>()
        : null;
    if (!client) return error("invalid_client", 401);
    if (
      (data.resource !== undefined && data.resource !== resource) ||
      (data.scope !== undefined && data.scope !== "skills")
    )
      return error("invalid_grant");
    const access = mint(),
      refresh = mint(),
      accessHash = await hash(access),
      refreshHash = await hash(refresh);
    if (data.grant_type === "authorization_code") {
      if (
        !token(data.code) ||
        typeof data.redirect_uri !== "string" ||
        typeof data.code_verifier !== "string" ||
        !/^[A-Za-z0-9._~-]{43,128}$/.test(data.code_verifier)
      )
        return error("invalid_grant");
      const h = await hash(data.code),
        id = crypto.randomUUID();
      // Grant and consumption share a transaction with respect to credential invalidation.
      const [grant] = await env.DB.batch<{ userId: string }>([
        env.DB.prepare(
          "INSERT INTO oauth_tokens(id,userId,clientId,resource,accessTokenHash,refreshTokenHash,accessExpiresAt,refreshExpiresAt,createdAt) SELECT ?,userId,clientId,resource,?,?,?,?,? FROM oauth_codes WHERE codeHash=? AND consumedAt IS NULL AND expiresAt>? AND clientId=? AND redirectUri=? AND resource=? AND codeChallenge=? RETURNING userId",
        ).bind(
          id,
          accessHash,
          refreshHash,
          now + 3600000,
          now + 60 * 86400000,
          now,
          h,
          now,
          data.client_id,
          data.redirect_uri,
          resource,
          await challenge(data.code_verifier),
        ),
        env.DB.prepare(
          "UPDATE oauth_codes SET consumedAt=? WHERE codeHash=? AND EXISTS (SELECT 1 FROM oauth_tokens WHERE id=?)",
        ).bind(now, h, id),
      ]);
      const userId = grant.results[0]?.userId;
      if (!userId) return error("invalid_grant");
      await track(env, "connect", userId, { tool: aiTool(client.clientName) });
    } else if (data.grant_type === "refresh_token") {
      if (!token(data.refresh_token)) return error("invalid_grant");
      const changed = await env.DB.prepare(
        "UPDATE oauth_tokens SET accessTokenHash=?,refreshTokenHash=?,accessExpiresAt=?,refreshExpiresAt=? WHERE refreshTokenHash=? AND clientId=? AND resource=? AND refreshExpiresAt>? RETURNING id",
      )
        .bind(
          accessHash,
          refreshHash,
          now + 3600000,
          now + 60 * 86400000,
          await hash(data.refresh_token),
          data.client_id,
          resource,
          now,
        )
        .first();
      if (!changed) return error("invalid_grant");
    } else return error("unsupported_grant_type");
    return json({
      access_token: access,
      refresh_token: refresh,
      token_type: "Bearer",
      expires_in: 3600,
      scope: "skills",
    });
  }
  if (path === "/mcp") {
    const bearer = request.headers.get("authorization")?.match(/^Bearer ([A-Za-z0-9_-]{43})$/)?.[1];
    const h = bearer ? await hash(bearer) : "";
    const grant = bearer
      ? await env.DB.prepare(
          "UPDATE oauth_tokens SET lastUsedAt=? WHERE accessTokenHash=? AND resource=? AND accessExpiresAt>? AND refreshExpiresAt>? RETURNING userId,(SELECT clientName FROM oauth_clients c WHERE c.clientId=oauth_tokens.clientId) clientName",
        )
          .bind(now, h, resource, now, now)
          .first<{ userId: string; clientName: string | null }>()
      : null;
    if (!grant)
      return new Response("Account connection required", {
        status: 401,
        headers: {
          ...headers,
          "www-authenticate": `Bearer resource_metadata="${origin}/.well-known/oauth-protected-resource/mcp", scope="skills"`,
        },
      });
    if (request.method !== "POST") return new Response("POST required", { status: 405, headers });
    let parsedBody: unknown;
    try {
      parsedBody = await request.json();
    } catch {
      return error("invalid_request");
    }
    const server = makeServer(env, grant.userId, aiTool(grant.clientName)),
      transport = new WebStandardStreamableHTTPServerTransport({
        sessionIdGenerator: undefined,
        enableJsonResponse: true,
      });
    try {
      await server.connect(transport);
      const res = await transport.handleRequest(request, { parsedBody });
      const h = new Headers(res.headers);
      for (const [k, v] of Object.entries(headers)) h.set(k, v);
      return new Response(res.body, { status: res.status, headers: h });
    } finally {
      await transport.close();
      await server.close();
    }
  }
  return error("invalid_request", 404);
}
