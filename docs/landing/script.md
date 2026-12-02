# Bagaj landing page: script

Source for the builder. Language: English only (the live site has no other language). Page lives at `https://bagaj.io/` for every visitor. Signed-in users see the same page with one « Open my skills » action (to `/skills`) wherever it offers sign-in or sign-up; only a return with `?next=` skips it. MCP URL everywhere: `https://bagaj.io/mcp`.

Copy rules applied: no catalogue counts, no testimonials or metrics, no reassurance qualifiers, no "example" labels. Strings in `code` are exact. Lines marked **[BUILDER TEST]** must be run by the builder against the live Worker before shipping; if one fails, fix the text and tell copywriter.

---

## 0. Nav

`Bagaj .` · How it works · Install · Sign in · **Create account** (button)

Footer: Privacy · Terms · Support (already live).

---

## 1. Hero

**Title:** Your voice, in every AI you use.

**Sub (two sentences):**
Your AI writes like you, not like an AI. Your style travels with you from one tool to the next.

**Compatibility line:** Works with Claude, ChatGPT, Codex and Gemini.

**Primary button:** Create your account → `/` sign-up form
**Secondary link:** Install in your AI ↓ (anchor `#install`)

**Visual:** the real diff view from the app (`DiffView`), a `my-voice` skill at version 2 with one rule added. Capture it from a real run, do not draw it.

---

## 2. How it works

Section title: How it works

Three screens, one visual each.

### 2.1 Connect your AI
One link, once. Your AI asks Bagaj for your voice every time it writes for you.
*Visual:* the Bagaj connector in the Claude connector list, then the consent page ("Approve").

### 2.2 Share three texts
Send three things you wrote yourself. Your AI turns them into a `my-voice` skill and saves it in Bagaj.
*Visual:* the chat message "Here are 3 texts I wrote. Build my voice skill in Bagaj." and the saved skill in `/skills/my-voice`.

### 2.3 Correct it once, it stays corrected
When you fix a draft, your AI updates the skill and shows you the diff. Every version is kept, so you can go back.
*Visual:* a real diff block with the version number and the link to the skill (this is the exact format `save_skill` returns). Below it, the History tab.

---

## 3. Install

Section title: Install in your AI
Intro line: Pick your tool, copy, paste.

**Behaviour for the builder (Zacaria's request):** a row of tool buttons, each with its logo and name (Claude, Claude Code, Codex, ChatGPT, Gemini CLI, GitHub Copilot). The selected tool shows its sentence and one **Copy** button. Copy puts the code block below on the clipboard; the button reads `Copy`, then `Copied` for two seconds. Steps that happen in a screen (Claude app, ChatGPT) are copyable text too, so every tool has the same gesture.

After the install block, one shared line under all of them:
Then send your AI: `Here are 3 texts I wrote. Build my voice skill in Bagaj.` and paste your texts. **[Copy]**

### 3.1 Claude (app, web, desktop, mobile)

**Sentence:** Add Bagaj as a custom connector, then sign in.

**Copy block:**
```
Name: Bagaj
URL: https://bagaj.io/mcp
```
**Steps under the button:**
1. claude.ai → Customize → Connectors → + Add → Add custom connector.
2. Paste the name and URL, click Continue, then Add.
3. Click Connect, sign in to Bagaj and approve.
4. In a new chat, open + → Connectors and check Bagaj is on.

**[BUILDER TEST]** Menu names and order on claude.ai today. Note on plans if custom connectors are not on every plan (see Platform facts: custom connectors are available, plan limits unchecked). If a plan limit exists, add one line: `Custom connectors need <plan>.` with the real plan.

_Builder result, 2 Dec 2026: claude.ai shows automated browsers a human check, so the steps follow the Claude help page "Get started with custom connectors using remote MCP" (updated 1 Dec 2026): Customize → Connectors → + Add → Add custom connector, Continue, Add; per chat via + → Connectors. Every plan has custom connectors (Free: one), so no plan line._

### 3.2 Claude Code

**Sentence:** One command adds Bagaj. Then sign in from `/mcp`.

**Copy block:**
```
claude mcp add --transport http bagaj https://bagaj.io/mcp
```
**Under the button:** Open Claude Code, run `/mcp`, choose bagaj and sign in.

**[BUILDER TEST]** command exits 0; `claude mcp list` shows bagaj; `/mcp` → authenticate completes against the Worker's OAuth (dynamic client registration).

### 3.3 Codex

**Sentence:** One command adds Bagaj and opens the sign-in.

**Copy block:**
```
codex mcp add bagaj --url https://bagaj.io/mcp
```
**[BUILDER TEST]** both commands with the current Codex CLI. If the CLI needs the experimental remote-MCP flag or a `~/.codex/config.toml` entry instead, replace the block with the real one:
```
[mcp_servers.bagaj]
url = "https://bagaj.io/mcp"
```
Say which of the two worked in the card completion.

_Builder result, 2 Dec 2026 (codex-cli 0.167.0): `codex mcp add` starts the OAuth sign-in by itself, so the second line was dropped; it would ask to sign in twice._

### 3.4 ChatGPT

**Sentence:** Add Bagaj as a plugin in ChatGPT on the web. Business, Enterprise and Edu workspaces can save skills; other plans can read them.

**Copy block:**
```
Name: Bagaj
MCP server URL: https://bagaj.io/mcp
Authentication: OAuth
```
**Steps under the button:**
1. chatgpt.com → Plugins → + → Add custom MCP server.
2. Paste the name and URL, choose OAuth, tick I understand and want to continue.
3. Click Create as a plugin, sign in to Bagaj and approve.
4. Where your plan cannot write, edit your skills on bagaj.io. ChatGPT reads the updated version next time.

**Swap when approved:** once the Bagaj plugin is approved in the ChatGPT directory, replace steps 1 to 3 with `Open the ChatGPT directory, search "Bagaj", click Connect.` and drop the developer-mode lines. Do not publish that wording before approval.

**[BUILDER TEST]** Menu names in ChatGPT today, since they move often. The plan sentence comes from `IDEA.md` platform facts (checked 2 December 2026): Plus is unclear, so it is deliberately not named. Do not add Plus to either group.

_Builder result, 2 Dec 2026: chatgpt.com shows automated browsers a human check. OpenAI's help page "Connecting custom MCP servers in ChatGPT" now adds servers from Plugins → + → Add custom MCP server, with no Developer mode step; steps 1–3 follow it. Not clicked through in a real account._

### 3.5 Gemini CLI

**Sentence:** One command adds Bagaj to Gemini CLI.

**Copy block:**
```
gemini mcp add --scope user --transport http bagaj https://bagaj.io/mcp
```
**Under the button:** Start `gemini`, run `/mcp auth bagaj` and sign in.

**[BUILDER TEST]** command exits 0; `gemini mcp list` shows bagaj; `/mcp auth bagaj` completes the OAuth flow. The Gemini app is not listed on purpose: custom MCP there is limited to US personal accounts in English.

_Builder result, 2 Dec 2026 (Gemini CLI 0.72.0): without `--scope user` the command fails in the home folder and in any folder not yet trusted ("Cannot modify settings in an untrusted workspace"); with it, the server lands in `~/.gemini/settings.json` and works from every folder. `/mcp auth bagaj` not run: it needs a Gemini sign-in this VM does not have._

### 3.6 GitHub Copilot

**Sentence:** One command adds Bagaj to Copilot CLI.

**Copy block:**
```
copilot mcp add --transport http bagaj https://bagaj.io/mcp
```
**Under the button:** Start `copilot`, run `/mcp auth bagaj` and sign in.

**[BUILDER TEST]** command exits 0; `copilot mcp list` shows bagaj; `/mcp auth bagaj` completes the OAuth flow; Copilot lists the Bagaj tools.

_Builder result, 2 Dec 2026 (Copilot CLI 1.0.119): the command writes `~/.copilot/mcp-config.json`; `/mcp auth bagaj` printed the Bagaj consent URL (« GitHub Copilot CLI wants to read and update your Bagaj skills »), approval returned « Successfully authenticated with bagaj », and a later `copilot -p` listed `get_settings`, `get_skill`, `list_skills`, `save_skill` and read the account's skills. VS Code (`code --add-mcp`) is not listed: it could not be run with a Copilot sign-in on this VM._

---

## 4. What stays yours

Section title: Your skills stay readable

One sentence: Your voice is a plain `SKILL.md` file in the open Agent Skills format. Read it, edit it, delete it, from your AI or from bagaj.io.

Second line (settings, real options): Choose whether your AI saves changes right away or asks first. Choose whether it may quote short passages from your texts.

**Visual:** the `/settings` page, two toggles.

Footer link row: Privacy · Terms · Support.

---

## 4b. Pricing

Section title: Free for you. Let's talk for your business.

Two cards, side by side on desktop, stacked on mobile.

**Personal**: Free
Your own skills, your own writing, in every AI you use.
Button: Create your account

**Business**: Let's talk
Bagaj for your team or your clients. We set it up with you.
Button: Talk to us → `mailto:z@havesomecode.io`

Link under the cards: Terms → `/terms`.

---

## 5. Closing band

**Title:** Your words, wherever you work.
**Button:** Create your account
**Link:** Install in your AI

---

## Notes for the builder

- Pricing (4b) goes between "What stays yours" and the closing band; no new nav item. The definitions of personal and business use live only in `/terms`.
- Keep each screen to its title, one sentence and one visual. No paragraphs added.
- All visuals are real captures of the app. If a capture is missing, ask copywriter for a text-only fallback; do not mock UI.
- Replace the `Connect` page's Gemini line (`backpack` server name) with `bagaj` so the page and the landing give the same command.
- Mobile 390 px: tool buttons become a horizontally scrollable row, the code block wraps, the Copy button stays under the block full width.
- Desktop (1280) and mobile (390) screenshots of the live page go on the builder card.
- Facts checked against `IDEA.md` decisions 1 to 12 and `docs/ARCHITECTURE.md` on 2 December 2026. Commands in section 3 are not yet run: that is the builder's test list.
