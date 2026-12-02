# Backpack privacy policy

Last updated: 2 December 2026

Backpack is published by HaveSomeCode. It stores the skills your AI agent uses, such as a "my voice" skill that describes how you write, and serves them back to your agent through MCP. This page explains what we keep, where it goes, how long we keep it and how to have it removed.

## What we store

- **Your account details:** the email address and the name you gave when you signed up. We use them to sign you in and to contact you about your account.
- **Your skills.** Each skill is a Markdown file, with its version history.
- **Your settings**, for example whether skill updates apply automatically and whether verbatim excerpts are allowed.
- **Sign-in sessions.** For each session we record the IP address and the browser user agent it was opened from. We use them to keep you signed in and to protect your account.
- **Connected AI apps.** For each app you connect to Backpack (Claude, ChatGPT or another), we keep the app name, the date it was connected and the date it was last used. We also keep the access tokens that let the app reach your skills, stored in hashed form.
- **Request logs.** Cloudflare, which hosts Backpack, logs the requests made to the service (see "Who receives your data").

We do not store the texts you paste into your chat or the drafts your agent writes. Those stay in your conversation with your AI provider. A skill only reaches Backpack when your agent saves it.

## How it is protected

Everything travels over HTTPS and is encrypted at rest. Backpack is not zero-knowledge: our service can read your skills in order to serve them to you. Because a skill can contain details about you, avoid putting in it anything you would not want stored on a hosted service.

## What we do with your data

- We use it to run Backpack and nothing else.
- We never train models on your data.
- We do not sell it.

## Your AI provider

When your agent loads a skill, the skill is sent to the AI provider you connected (Claude, ChatGPT, Gemini or another). From that point the provider's own terms and privacy policy apply. We do not control what the provider does with it.

## Who receives your data

- **Cloudflare** hosts Backpack and processes the requests made to it, including the request logs it keeps under its own policy.
- **The AI provider you connect** receives the skills your agent loads.

Nobody else receives it.

## How long we keep it

- Your account, skills, version history and settings are kept until you delete them or ask us to delete your account.
- Sign-in sessions expire. An expired session no longer signs you in.
- Connected-app access tokens last 1 hour. Refresh tokens last 60 days. After that the app has to be connected again.
- Request logs are kept by Cloudflare under its own retention rules.

## Your rights

Under the GDPR you can:

- ask for a copy of the data we hold about you (access);
- have inaccurate data corrected (correction);
- have your data deleted (deletion);
- receive your skills and settings in a portable format (portability);
- object to how we use your data (objection).

To use any of these, write to z@havesomecode.io from the address you signed up with. We answer within one month.

If you think we handled your data badly, you can complain to the CNIL, the French data protection authority (cnil.fr).

## Deleting your data

You can ask us to delete your account at any time. We delete your account email and name, skills, version history, settings and sign-in sessions. See the [support page](support.md) for how.

## Who is responsible

Backpack is published by HaveSomeCode, which is responsible for the data described on this page. Contact: z@havesomecode.io.

## Changes

If this policy changes, we update the date above.

## Contact

z@havesomecode.io
