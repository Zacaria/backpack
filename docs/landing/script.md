# Bagaj landing page: script

Source for the builder. Language: English only (the live site has no other language). Page lives at `https://bagaj.io/` for visitors who are signed out; signed-in users keep today's `/skills`. MCP URL everywhere: `https://bagaj.io/mcp`.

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

**Behaviour for the builder (Zacaria's request):** a row of tool buttons, each with its logo and name (Claude, Claude Code, Codex, ChatGPT, Gemini CLI). The selected tool shows its sentence and one **Copy** button. Copy puts the code block below on the clipboard; the button reads `Copy`, then `Copied` for two seconds. Steps that happen in a screen (Claude app, ChatGPT) are copyable text too, so every tool has the same gesture.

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
1. claude.ai → Settings → Connectors → Add custom connector.
2. Paste the name and URL, then click Add.
3. Click Connect, sign in to Bagaj and approve.
4. In a new chat, check Bagaj is on in the tools menu.

**[BUILDER TEST]** Menu names and order on claude.ai today. Note on plans if custom connectors are not on every plan (see Platform facts: custom connectors are available, plan limits unchecked). If a plan limit exists, add one line: `Custom connectors need <plan>.` with the real plan.

### 3.2 Claude Code

**Sentence:** One command adds Bagaj. Then sign in from `/mcp`.

**Copy block:**
```
claude mcp add --transport http bagaj https://bagaj.io/mcp
```
**Under the button:** Open Claude Code, run `/mcp`, choose bagaj and sign in.

**[BUILDER TEST]** command exits 0; `claude mcp list` shows bagaj; `/mcp` → authenticate completes against the Worker's OAuth (dynamic client registration).

### 3.3 Codex

**Sentence:** One command adds Bagaj. Then sign in once.

**Copy block:**
```
codex mcp add bagaj --url https://bagaj.io/mcp
codex mcp login bagaj
```
**[BUILDER TEST]** both commands with the current Codex CLI. If the CLI needs the experimental remote-MCP flag or a `~/.codex/config.toml` entry instead, replace the block with the real one:
```
[mcp_servers.bagaj]
url = "https://bagaj.io/mcp"
```
Say which of the two worked in the card completion.

### 3.4 ChatGPT

**Sentence:** Add Bagaj as an app in ChatGPT on the web. Business, Enterprise and Edu workspaces can save skills; other plans can read them.

**Copy block:**
```
Name: Bagaj
MCP server URL: https://bagaj.io/mcp
Authentication: OAuth
```
**Steps under the button:**
1. chatgpt.com → Settings → Apps → Advanced settings → turn on Developer mode.
2. Create app, paste the name and URL, choose OAuth.
3. Sign in to Bagaj and approve.
4. Where your plan cannot write, edit your skills on bagaj.io. ChatGPT reads the updated version next time.

**Swap when approved:** once the Bagaj plugin is approved in the ChatGPT directory, replace steps 1 to 3 with `Open the ChatGPT directory, search "Bagaj", click Connect.` and drop the developer-mode lines. Do not publish that wording before approval.

**[BUILDER TEST]** Menu names in ChatGPT today, since they move often. The plan sentence comes from `IDEA.md` platform facts (checked 2 December 2026): Plus is unclear, so it is deliberately not named. Do not add Plus to either group.

### 3.5 Gemini CLI

**Sentence:** One command adds Bagaj to Gemini CLI.

**Copy block:**
```
gemini mcp add --transport http bagaj https://bagaj.io/mcp
```
**Under the button:** Start `gemini`, run `/mcp auth bagaj` and sign in.

**[BUILDER TEST]** command exits 0; `gemini mcp list` shows bagaj; `/mcp auth bagaj` completes the OAuth flow. The Gemini app is not listed on purpose: custom MCP there is limited to US personal accounts in English.

---

## 4. What stays yours

Section title: Your skills stay readable

One sentence: Your voice is a plain `SKILL.md` file in the open Agent Skills format. Read it, edit it, delete it, from your AI or from bagaj.io.

Second line (settings, real options): Choose whether your AI saves changes right away or asks first. Choose whether it may quote short passages from your texts.

**Visual:** the `/settings` page, two toggles.

Footer link row: Privacy · Terms · Support.

---

## 5. Closing band

**Title:** Your words, wherever you work.
**Button:** Create your account
**Link:** Install in your AI

---

## Notes for the builder

- Keep each screen to its title, one sentence and one visual. No paragraphs added.
- All visuals are real captures of the app. If a capture is missing, ask copywriter for a text-only fallback; do not mock UI.
- Replace the `Connect` page's Gemini line (`backpack` server name) with `bagaj` so the page and the landing give the same command.
- Mobile 390 px: tool buttons become a horizontally scrollable row, the code block wraps, the Copy button stays under the block full width.
- Desktop (1280) and mobile (390) screenshots of the live page go on the builder card.
- Facts checked against `IDEA.md` decisions 1 to 12 and `docs/ARCHITECTURE.md` on 2 December 2026. Commands in section 3 are not yet run: that is the builder's test list.
