import { betterAuth } from "better-auth";
import { track } from "./analytics";
import { handleApi } from "./api";
import { billingEnabled, webhook } from "./billing";
import { handleOAuth } from "./oauth";

export type Env = {
  DB: D1Database;
  ASSETS: Fetcher;
  /** Workers Analytics Engine dataset `bagaj_events` (product events, see worker/analytics.ts). */
  EVENTS?: AnalyticsEngineDataset;
  APP_ORIGIN: string;
  AUTH_SECRET: string;
  STRIPE_SECRET_KEY?: string;
  STRIPE_WEBHOOK_SECRET?: string;
  PLUS_TESTERS?: string;
  GOOGLE_CLIENT_ID?: string;
  GOOGLE_CLIENT_SECRET?: string;
  OPENAI_APPS_CHALLENGE?: string;
  /** Comma-separated extra origins served with their own OAuth metadata (e.g. the old workers.dev URL). */
  ALT_ORIGINS?: string;
};
export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const { pathname: path, origin: here } = new URL(request.url);
    if (here !== env.APP_ORIGIN && (env.ALT_ORIGINS ?? "").split(",").includes(here))
      env = { ...env, APP_ORIGIN: here };
    if (path === "/.well-known/openai-apps-challenge") {
      if ((request.method !== "GET" && request.method !== "HEAD") || !env.OPENAI_APPS_CHALLENGE)
        return new Response(null, { status: 404 });
      return new Response(request.method === "HEAD" ? null : env.OPENAI_APPS_CHALLENGE, {
        headers: { "content-type": "text/plain" },
      });
    }
    if (path === "/api/stripe/webhook" && request.method === "POST") return webhook(request, env);
    if (path === "/api/plus" && request.method === "GET")
      return Response.json({
        available:
          billingEnabled(env) && !(env.PLUS_TESTERS ?? "").split(",").some((s) => s.trim()),
      });
    if (path === "/api/auth-providers" && request.method === "GET")
      return Response.json({ google: !!(env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET) });
    if (path.startsWith("/api/")) {
      const auth = betterAuth({
        database: env.DB,
        baseURL: env.APP_ORIGIN,
        secret: env.AUTH_SECRET,
        trustedOrigins: [env.APP_ORIGIN],
        emailAndPassword: { enabled: true, requireEmailVerification: false, minPasswordLength: 8 },
        account: {
          accountLinking: {
            enabled: true,
            trustedProviders: ["google"],
            requireLocalEmailVerified: false,
          },
        },
        user: {
          validateUserInfo: ({ user, source }) => {
            if (source.oauth?.providerId === "google" && user.emailVerified !== true)
              return { error: "google_email_not_verified" };
          },
        },
        databaseHooks: {
          user: {
            create: {
              after: async (user, ctx) =>
                track(env, "signup", user.id, {
                  detail: ctx?.path?.startsWith("/sign-up")
                    ? "email"
                    : String(ctx?.params?.id ?? "other"),
                }),
            },
          },
          account: {
            create: {
              // Password sign-up never proves the email. When Google proves it for an existing
              // unverified user, whoever set that password may not own the address: drop the
              // password, the sessions and the AI connections, so only the Google owner keeps access.
              after: async (account) => {
                if (account.providerId !== "google") return;
                const owner = await env.DB.prepare("SELECT emailVerified FROM user WHERE id = ?")
                  .bind(account.userId)
                  .first<{ emailVerified: number }>();
                if (!owner || owner.emailVerified) return;
                await env.DB.batch([
                  env.DB.prepare(
                    "DELETE FROM account WHERE userId = ? AND providerId = 'credential'",
                  ).bind(account.userId),
                  env.DB.prepare("DELETE FROM session WHERE userId = ?").bind(account.userId),
                  env.DB.prepare("DELETE FROM oauth_tokens WHERE userId = ?").bind(account.userId),
                ]);
              },
            },
          },
        },
        ...(env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET
          ? {
              socialProviders: {
                google: {
                  clientId: env.GOOGLE_CLIENT_ID,
                  clientSecret: env.GOOGLE_CLIENT_SECRET,
                  prompt: "select_account" as const,
                },
              },
            }
          : {}),
        advanced: { useSecureCookies: new URL(env.APP_ORIGIN).protocol === "https:" },
      });
      if (path.startsWith("/api/auth/")) return auth.handler(request);
      const session = await auth.api.getSession({ headers: request.headers });
      return handleApi(request, env, session?.user ?? null);
    }
    if (path.startsWith("/.well-known/oauth-") || path.startsWith("/oauth/") || path === "/mcp")
      return handleOAuth(request, env);
    return env.ASSETS.fetch(request);
  },
};
