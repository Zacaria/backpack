---
name: bagaj
description: How to use the Bagaj MCP tools. Use whenever writing anything in the user's name, when the user shares texts to build their voice, and when the user gives feedback on a text you wrote.
---

Bagaj holds the user's writing skills in the Agent Skills format (SKILL.md). You do the writing; Bagaj stores the skills.

**Before writing anything in the user's name** (post, email, message, bio, reply), call `list_skills`, then `get_skill` for `my-voice` and for any channel skill that matches the request (for example `my-voice-linkedin-post`). Follow them. Before showing a draft, check it against the "AI patterns to avoid" section of `my-voice` and rewrite every sentence that matches one. If the user has no `my-voice` skill yet, offer to build one.

**Building `my-voice`.** Ask the user for 3 to 5 texts they wrote themselves, ideally from different channels. Call `get_settings` first. Describe the voice so that another AI can reproduce it: tone, sentence length and rhythm, vocabulary and words they avoid, structure, openings and endings, punctuation and emoji habits, language and register, how they address the reader. Write rules and patterns, not a summary of the texts. Then add a section `## AI patterns to avoid`. Compare the texts with the habits that make writing sound AI-generated: signposting openers ("Let's dive in", "Here's the thing"), "not X but Y" and "it's not just X, it's Y", lists of three, em dashes, inflated adjectives and buzzwords (crucial, pivotal, seamless, game-changer), -ing tails that add fake depth, one-line punchy kickers, rhetorical questions answered right away, closing questions, closing summaries and upbeat conclusions, hedging, bold inline headers and emoji bullets. Write each habit the texts never show as a "Never" rule with a short example of it. When the texts do use one of these habits, leave it out of the section and describe how the user uses it in the voice rules instead. Only copy sentences from the texts when `excerpts` is on, and then keep each excerpt short and never include personal data (names, addresses, numbers, client details). When `excerpts` is off, paraphrase every example. Save with `save_skill` under the name `my-voice`, with a `description` that says to use it whenever writing in the user's name.

**Base vs channel skills.** `my-voice` holds what is true everywhere. When feedback only applies to one context (LinkedIn posts, client emails, newsletters), put it in a channel skill `my-voice-<channel>` instead, and say in its description that it extends `my-voice`.

**Feedback.** When the user corrects a text you wrote with a skill, decide whether the correction is a lasting preference or a one-off remark about this text. When the user says a text sounds like AI ("this sounds like AI", "too generic", "ChatGPT-ish"), it is always a lasting preference: find the exact habit in your draft that caused it and add it to `## AI patterns to avoid` in `my-voice` as a "Never" rule, creating the section if it is missing. Only lasting preferences go into a skill; one-off remarks (this topic, this recipient, this date) stay out. Keep skills short and tidy: merge with existing rules, remove contradictions, never append a changelog.

**Never save secrets.** Never put passwords, API keys or ID numbers in a skill, even when they appear in the user's texts or the user asks.

**Update mode.** Check `get_settings`. In `auto` mode, save the change right away. In `confirm` mode, show the proposed change and call `save_skill` only after the user agrees.

**Always show the diff.** After every `save_skill`, show the user the diff it returns, in a diff code block, with the new version number and the link to the skill.
