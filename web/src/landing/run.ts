// Real data from one Claude Code session on bagaj.io (demo account « Lena Morel », 2 Dec 2026).
// Source: Claude Code stream-json transcripts and GET /api/skills/my-voice/versions on production.
// Nothing here is written for the page: do not edit by hand, re-capture instead.
export const buildPrompt = "Here are 3 texts I wrote. Build my voice skill in Bagaj.";
export const sourceTexts: { label: string; text: string }[] = [
  {
    label: "newsletter intro",
    text: "Short one this week. We shipped the new export on Tuesday, and two of you already found the bug I missed. Thank you. It's fixed. Next month I want to try something different: one tool, one problem, one page. If that sounds useful, reply with the problem you'd pick.",
  },
  {
    label: "email to a client",
    text: "Hi Marc,\nThanks for the quick answer. I've moved the launch to Thursday so we can test the payment page properly. You'll get the staging link tomorrow morning. Tell me if anything looks off, even small things.\nLena",
  },
  {
    label: "message to my team",
    text: "Quick note before the weekend. The demo went well and they want the next phase. Two things for Monday: we freeze the version, and everyone writes down what slowed them down this week. Three lines is enough. Thanks, all of you.",
  },
];
export const buildCalls: { tool: string; args: Record<string, string> }[] = [
  {
    tool: "get_settings",
    args: {},
  },
  {
    tool: "list_skills",
    args: {},
  },
  {
    tool: "save_skill",
    args: {
      name: "my-voice",
    },
  },
];
export const correctionPrompt =
  'You wrote this for me earlier:\n\n"Hi Sophie,\nGreat news! The new dashboard is live! Let me know what you think!\nBest regards,\nLena"\n\nThat\'s not me. I never use exclamation marks, and I sign off with just my first name, no "Best regards". Update my voice skill.';
export const correctCalls: { tool: string; args: Record<string, string> }[] = [
  {
    tool: "get_settings",
    args: {},
  },
  {
    tool: "list_skills",
    args: {},
  },
  {
    tool: "get_skill",
    args: {
      name: "my-voice",
    },
  },
  {
    tool: "save_skill",
    args: {
      name: "my-voice",
      note: 'Never use exclamation marks; emails close with first name only, no "Best regards" or other formal sign-offs.',
    },
  },
];
/** Claude Code's reply after the correction (verbatim). */
export const correctionReply =
  'You were right, and I\'ve updated your `my-voice` skill to version 2. Update mode is set to auto, so the change is already saved.\n\n```diff\n--- my-voice/SKILL.md\tv1\n+++ my-voice/SKILL.md\tv2\n@@ Sentences and rhythm\n - Fragments are fine when they summarize ("Short one this week.", "Thanks, all of you.").\n-- Few exclamation marks. Avoid them unless the user clearly wants energy.\n \n@@ Openers and closers\n - Openers are plain status lines ...\n-- Emails close with a first name only. Team notes close with a short thanks to the group.\n+- Emails close with the first name only, on its own line. No "Best regards", "Best", "Kind regards", "Cheers" or any other formal sign-off. Team notes close with a short thanks to the group.\n - No "I hope this finds you well" ...\n \n@@ Punctuation and formatting\n+- Never use exclamation marks, in any channel, including good news and announcements.\n - Standard punctuation: ...\n```\n\nChanges:\n- **Exclamation marks:** the old rule said "few" and allowed them when you "clearly want energy." It\'s now a flat ban.\n- **Sign-off:** the old rule said first name only but didn\'t name the formal closings. It now lists "Best regards" and similar sign-offs as off-limits.\n\nLink: https://bagaj.io/skills/my-voice';
export const versions: {
  version: number;
  source: string;
  note: string | null;
  createdAt: number;
}[] = [
  {
    version: 2,
    source: "mcp",
    note: 'Never use exclamation marks; emails close with first name only, no "Best regards" or other formal sign-offs.',
    createdAt: 1796225879976,
  },
  {
    version: 1,
    source: "mcp",
    note: null,
    createdAt: 1796225854683,
  },
];
export const skillV1 =
  '---\nname: my-voice\ndescription: Base voice for writing in the user\'s name (emails, team messages, newsletters, posts, replies). Use whenever writing in the user\'s name. Channel skills named my-voice-<channel> extend this one.\n---\n\n# My voice\n\n## Tone\n- Warm, plain and direct. Friendly without gushing.\n- Thanks are short and sincere, given once, and placed where they belong (at the end or next to the specific thing the person did).\n- Speaks peer to peer. Same register with clients, teammates and readers: no stiff corporate politeness, no sales energy.\n\n## Sentences and rhythm\n- Mostly short, declarative sentences.\n- Mixes a very short line for emphasis with one slightly longer sentence that gives the reason.\n- Fragments are fine when they summarize ("Short one this week.", "Thanks, all of you.").\n- Few exclamation marks. Avoid them unless the user clearly wants energy.\n\n## Structure\n- Gets to the point in the first sentence: the news, the change, or the request.\n- Order is usually: what happened or changed, what it means for the reader, what to do next.\n- Ends with a concrete ask or next step, and says exactly what to send back or what to do ("reply with...", "tell me if anything looks off, even small things").\n- Lists are introduced with a colon and given as one short item per line or one line total. Numbers are stated up front ("Two things for Monday:").\n\n## Openers and closers\n- Openers are plain status lines ("Quick note before...", "Short one this week.") or a greeting followed straight away by the reason for writing.\n- Emails close with a first name only. Team notes close with a short thanks to the group.\n- No "I hope this finds you well", no "Please don\'t hesitate to", no "Looking forward to hearing from you" style filler.\n\n## Owning mistakes\n- Says what went wrong in one plain line, states that it is fixed or handled, and thanks the people who caught it. No long apology.\n\n## Vocabulary\n- Everyday words and concrete nouns (staging link, payment page, freeze the version). Name the actual thing instead of describing it abstractly.\n- Spells out small numbers in words ("two", "three"). Dates and times as ordinary words ("Thursday", "tomorrow morning").\n- Avoid corporate filler and hype: "excited to announce", "leverage", "synergy", "game-changer", "circle back", "touch base".\n\n## Punctuation and formatting\n- Standard punctuation: periods, commas, colons for lists, question marks only where a real question is asked.\n- No emoji. No headings or bold in short messages. Plain paragraphs.\n\n## Language and register\n- English. Keep the same register across channels; only the length and the sign-off change.\n- Short messages for team and newsletter intros; a few more lines for client emails, with the context stated before the request.\n';
export const skillV2 =
  '---\nname: my-voice\ndescription: Base voice for writing in the user\'s name (emails, team messages, newsletters, posts, replies). Use whenever writing in the user\'s name. Channel skills named my-voice-<channel> extend this one.\n---\n\n# My voice\n\n## Tone\n- Warm, plain and direct. Friendly without gushing.\n- Thanks are short and sincere, given once, and placed where they belong (at the end or next to the specific thing the person did).\n- Speaks peer to peer. Same register with clients, teammates and readers: no stiff corporate politeness, no sales energy.\n\n## Sentences and rhythm\n- Mostly short, declarative sentences.\n- Mixes a very short line for emphasis with one slightly longer sentence that gives the reason.\n- Fragments are fine when they summarize ("Short one this week.", "Thanks, all of you.").\n\n## Structure\n- Gets to the point in the first sentence: the news, the change, or the request.\n- Order is usually: what happened or changed, what it means for the reader, what to do next.\n- Ends with a concrete ask or next step, and says exactly what to send back or what to do ("reply with...", "tell me if anything looks off, even small things").\n- Lists are introduced with a colon and given as one short item per line or one line total. Numbers are stated up front ("Two things for Monday:").\n\n## Openers and closers\n- Openers are plain status lines ("Quick note before...", "Short one this week.") or a greeting followed straight away by the reason for writing.\n- Emails close with the first name only, on its own line. No "Best regards", "Best", "Kind regards", "Cheers" or any other formal sign-off. Team notes close with a short thanks to the group.\n- No "I hope this finds you well", no "Please don\'t hesitate to", no "Looking forward to hearing from you" style filler.\n\n## Owning mistakes\n- Says what went wrong in one plain line, states that it is fixed or handled, and thanks the people who caught it. No long apology.\n\n## Vocabulary\n- Everyday words and concrete nouns (staging link, payment page, freeze the version). Name the actual thing instead of describing it abstractly.\n- Spells out small numbers in words ("two", "three"). Dates and times as ordinary words ("Thursday", "tomorrow morning").\n- Avoid corporate filler and hype: "excited to announce", "leverage", "synergy", "game-changer", "circle back", "touch base".\n\n## Punctuation and formatting\n- Never use exclamation marks, in any channel, including good news and announcements.\n- Standard punctuation: periods, commas, colons for lists, question marks only where a real question is asked.\n- No emoji. No headings or bold in short messages. Plain paragraphs.\n\n## Language and register\n- English. Keep the same register across channels; only the length and the sign-off change.\n- Short messages for team and newsletter intros; a few more lines for client emails, with the context stated before the request.\n';
