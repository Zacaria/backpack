import { betterAuth } from "better-auth";
import { handleApi } from "./api";
import { handleOAuth } from "./oauth";

export type Env = {
  DB: D1Database;
  ASSETS: Fetcher;
  APP_ORIGIN: string;
  AUTH_SECRET: string;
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
    if (path.startsWith("/api/")) {
      const auth = betterAuth({
        database: env.DB,
        baseURL: env.APP_ORIGIN,
        secret: env.AUTH_SECRET,
        trustedOrigins: [env.APP_ORIGIN],
        emailAndPassword: { enabled: true, requireEmailVerification: false, minPasswordLength: 8 },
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
