# Bagaj

Your writing voice, in every AI you use. Bagaj keeps a « my voice » skill (Agent Skills `SKILL.md`) and hands it to Claude, ChatGPT or Gemini through a remote MCP connector. Your AI writes; Bagaj stores, versions and serves the skill.

- Site: https://bagaj.io
- Connector URL: https://bagaj.io/mcp (the old https://backpack.chtatar-zacaria.workers.dev/mcp keeps working)
- Product decisions: [`IDEA.md`](IDEA.md). Architecture and API: [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md).

## Objective

By 31 January 2027, 10 people each have a « my voice » skill and have used it on at least 3 real texts.

## Develop

```sh
npm install
printf 'AUTH_SECRET=%s\n' "$(openssl rand -base64 48)" > .dev.vars
npm run db:migrate:local
npm run worker:dev        # http://localhost:8787
npm run dev               # Vite UI on :5173, proxies the API to :8787
npm test && npm run typecheck
```

## Deploy

Needs a Cloudflare token with Workers Scripts Write, D1 Write and Account Settings Read (`CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`).

```sh
npm run deploy            # build, apply D1 migrations, wrangler deploy
```

`AUTH_SECRET` is a Worker secret (`wrangler secret put AUTH_SECRET`). Optional Worker secrets `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` enable Google sign-in when both are set; register `/api/auth/callback/google` on each served origin with Google.
