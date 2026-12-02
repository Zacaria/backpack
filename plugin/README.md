# Bagaj ChatGPT plugin package

Source of the package uploaded to the OpenAI plugin dashboard (platform.openai.com/plugins).

- `plugin.json`: listing, 5 positive and 3 negative review cases, release notes, fr-FR translation.
- `mcp.json`: the remote MCP server `https://bagaj.io/mcp`, OAuth with dynamic client registration.
- `assets/`: square 512 px icon.

Build the ZIP with `npm run plugin:zip` (writes `dist-plugin/bagaj-<version>.zip` after checking field limits and the absence of credentials). Bump `version` for every new upload.

Reviewer credentials never go in the package: they are entered in the dashboard's Review details form. The review account holds one `my-voice` skill at version 1; the review cases add versions to it.

The domain challenge for the dashboard is served at `/.well-known/openai-apps-challenge` from the `OPENAI_APPS_CHALLENGE` Worker secret.
